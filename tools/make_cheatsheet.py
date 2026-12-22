"""チートシート（棚ごとの成分一覧）を doc.md に差し込む形で書き出す。

棚の中での「中身の値段」は、その成分を承認基準の1日最大分量でそろえ、
同じ成分の処方薬（単味）のうち最も安いものの薬価で1日分に換算した金額。
成分どうしの効き目を比べる数字ではなく、同じ棚の中での中身の厚みを見るための数字。
"""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import yakka_unit

ROOT = pathlib.Path(__file__).resolve().parent
D = json.loads((ROOT.parent / 'docs' / 'data' / 'ingredients.json').read_text(encoding='utf-8'))
YK = ROOT.parent / 'docs' / 'data' / 'yakka.json'
PR = ROOT.parent / 'docs' / 'data' / 'products.json'
TIER = {'Y': '要指導', 'S': '確認S', 'A': '確認A', 'B': '確認B', 'C': '確認C', 'rx': '処方のみ'}

unit = yakka_unit.build(json.loads(YK.read_text(encoding='utf-8'))['rows']) if YK.exists() else {}
byname = {i['name']: i for i in D['ingredients']}
# 製品索引に出てきた成分を「棚で実際に見かけるもの」とみなす
seen = set(json.loads(PR.read_text(encoding='utf-8'))['ingredients']) if PR.exists() else set()
ALIAS = {'グリチルリチン酸': 'グリチルリチン酸二カリウム'}

def yen_per_day(i):
    d = yakka_unit.dose_mg(i['max1d'])
    u = yakka_unit.lookup(unit, i['name'])
    return round(d * u[0], 1) if (d and u) else None

rows = []
for n in sorted(seen):
    i = byname.get(ALIAS.get(n, n))
    if i: rows.append((n, i, yen_per_day(i)))

# 棚（比較グループ）ごとにまとめる
groups = []
for k, g in D['compare'].items():
    mem = [r for r in rows if r[0] in g['members'] or r[1]['name'] in g['members']]
    if mem: groups.append((g['short'], g['title'], mem))
inshelf = {r[0] for _, _, m in groups for r in m}
rest = [r for r in rows if r[0] not in inshelf]
if rest: groups.append(('そのほか', 'どの棚にも入れていない成分', rest))

out = []
for short, title, mem in groups:
    ys = sorted(y for _, _, y in mem if y is not None)
    def pos(y):
        if y is None or len(ys) < 3: return '―'
        lo, hi = ys[len(ys) // 3], ys[len(ys) * 2 // 3]
        return '安い' if y < lo else ('高い' if y >= hi else '中くらい')
    out.append(f'**{short}**（{title}）\n')
    out.append('| 成分 | 確認レベル | 1日に使える上限 | 中身の値段（1日分） | 棚の中での位置 |')
    out.append('| --- | --- | --- | --- | --- |')
    for n, i, y in sorted(mem, key=lambda r: (-(r[2] or -1), r[0])):
        mx = i['max1d'] or ('基準の対象外' if '対象外' in (i['std'] or '') else '―')
        out.append(f'| {n} | {TIER.get(i["tier"], i["tier"])}'
                   + (f'※{i["tiercond"]}' if i['tiercond'] else '')
                   + f' | {mx} | ' + (f'約{y}円' if y is not None else '―')
                   + f' | {pos(y)} |')
    out.append('')
(ROOT / 'cheatsheet.md').write_text('\n'.join(out), encoding='utf-8')

# ── 中身の値段のヒートマップ（棚 × 成分）────────────────────────
# 値段は薬価から計算したものなので、薬価が変われば図も変わる。手で描かずにデータから起こす。
def esc(t): return (t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;'))

def heatmap(groups, width, per_row, fname, title):
    use = [(sh, [(n, y) for n, _i, y in sorted(m, key=lambda r: -(r[2] or -1)) if y is not None])
           for sh, _t, m in groups]
    use = [(sh, m) for sh, m in use if len(m) >= 2]
    PAD, LBL, GAP, CH = 24, 104, 6, 44
    rows_h, lines = [], []
    y = 54
    for sh, mem in use:
        mx = max(v for _n, v in mem) or 1
        nrow = (len(mem) + per_row - 1) // per_row
        h = nrow * (CH + GAP) - GAP
        lines.append(f'<text x="{PAD}" y="{y + 15}" font-size="12.5" font-weight="700" '
                     f'fill="var(--cds-text-primary)">{esc(sh)}</text>')
        bw = (width - PAD * 2 - LBL) / per_row
        # 名前は長いものがあるので2行まで折る。金額は小さい値ほど小数を残す
        per_line = max(6, int((bw - 16) / 11))
        for i, (n, v) in enumerate(mem):
            cx = PAD + LBL + (i % per_row) * bw
            cy = y + (i // per_row) * (CH + GAP)
            op = 0.10 + 0.55 * (v / mx)
            nm = [n[:per_line], n[per_line:per_line * 2]] if len(n) > per_line else [n]
            amt = f'{v:.0f}円' if v >= 10 else (f'{v:.1f}円' if v >= 1 else f'{v:.2f}円')
            txt = ''.join(f'<text x="{cx + 7:.1f}" y="{cy + 14 + j * 12}" font-size="11" '
                          f'fill="var(--cds-text-primary)">{esc(t)}</text>'
                          for j, t in enumerate(nm) if t)
            lines.append(
                f'<rect x="{cx:.1f}" y="{cy}" width="{bw - 4:.1f}" height="{CH}" rx="5" '
                f'fill="var(--cds-chart-categorical-1)" fill-opacity="{op:.2f}" '
                f'stroke="var(--cds-chart-axis)" stroke-width="0.8"/>' + txt +
                f'<text x="{cx + 7:.1f}" y="{cy + CH - 8}" font-size="11.5" font-weight="700" '
                f'fill="var(--cds-text-primary)">{amt}</text>')
        y += h + 20
    svg = (f'<svg viewBox="0 0 {width} {y + 10}" role="img" aria-label="{esc(title)}" '
           f'xmlns="http://www.w3.org/2000/svg" font-family="inherit">'
           f'<text x="{PAD}" y="26" font-size="15" font-weight="600" '
           f'fill="var(--cds-text-primary)">{esc(title)}</text>'
           f'<text x="{PAD}" y="44" font-size="11.5" fill="var(--cds-text-secondary)">'
           f'色が濃いほど、その棚の中で中身の値段が高い成分です。効き目の順位ではありません。</text>'
           + ''.join(lines) + '</svg>')
    (ROOT / fname).write_text(svg, encoding='utf-8')

heatmap(groups, 760, 4, 'svg/x10.svg', '棚ごとの「中身の値段」（1日分・処方薬の薬価に換算）')
heatmap(groups, 340, 2, 'svg_m/x10.svg', '棚ごとの「中身の値段」')

# 成分ごとの値段と棚の中での位置を、辞書にも書き戻す（「薬を調べる」で使う）
ING = ROOT.parent / 'docs' / 'data' / 'ingredients.json'
d2 = json.loads(ING.read_text(encoding='utf-8'))
pos_of, yen_of = {}, {}
for sh, _t, mem in groups:
    ys = sorted(y for _n, _i, y in mem if y is not None)
    for n, i, y in mem:
        yen_of[i['name']] = y
        if y is None or len(ys) < 3: continue
        lo, hi = ys[len(ys) // 3], ys[len(ys) * 2 // 3]
        pos_of[i['name']] = '安い' if y < lo else ('高い' if y >= hi else '中くらい')
for i in d2['ingredients']:
    if i['name'] in yen_of and yen_of[i['name']] is not None:
        i['yen'] = yen_of[i['name']]
        i['yenpos'] = pos_of.get(i['name'], '')
ING.write_text(json.dumps(d2, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print(f'チートシート：{len(rows)}成分／{len(groups)}棚／値段を入れた成分 {sum(1 for v in yen_of.values() if v is not None)}')
