"""チートシート（棚ごとの成分一覧）を doc.md に差し込む形で書き出す。

棚の中での「中身の値段」は、その成分を承認基準の1日最大分量でそろえ、
同じ成分の処方薬（単味）のうち最も安いものの薬価で1日分に換算した金額。
成分どうしの効き目を比べる数字ではなく、同じ棚の中での中身の厚みを見るための数字。
"""
import vocab
from svgtext import esc, wrap, textw, lines as svglines
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import yakka_unit

ROOT = pathlib.Path(__file__).resolve().parent
D = json.loads((ROOT.parent / 'docs' / 'data' / 'ingredients.json').read_text(encoding='utf-8'))
YK = ROOT.parent / 'docs' / 'data' / 'yakka.json'
PR = ROOT.parent / 'docs' / 'data' / 'products.json'
TIER = vocab.LABEL          # 定義は vocab.py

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

# 同じ中身を、画面でも開けるように JSON でも出す。
# 解説ページの表とモーダルで2つの出所を持たないよう、ここで一緒に作る。
sheet = []
for short, title, mem in groups:
    ys = sorted(y for _, _, y in mem if y is not None)
    def pos2(y, ys=ys):
        if y is None or len(ys) < 3: return ''
        lo, hi = ys[len(ys) // 3], ys[len(ys) * 2 // 3]
        return '安い' if y < lo else ('高い' if y >= hi else '中くらい')
    sheet.append(dict(short=short, title=title, rows=[
        dict(name=n, tier=i['tier'], tiercond=i['tiercond'], max1d=i['max1d'] or '',
             std=i['std'] or '', yen=y, pos=pos2(y), purpose=i['purpose'])
        for n, i, y in sorted(mem, key=lambda r: (-(r[2] or -1), r[0]))]))
(ROOT.parent / 'docs' / 'data' / 'cheatsheet.json').write_text(
    json.dumps(dict(shelves=sheet), ensure_ascii=False, separators=(',', ':')), encoding='utf-8')

# ── 中身の値段のヒートマップ（棚 × 成分）────────────────────────
# 値段は薬価から計算したものなので、薬価が変われば図も変わる。手で描かずにデータから起こす。

def heatmap(groups, width, per_row, fname, title):
    use = [(sh, [(n, y) for n, _i, y in sorted(m, key=lambda r: -(r[2] or -1)) if y is not None])
           for sh, _t, m in groups]
    use = [(sh, m) for sh, m in use if len(m) >= 2]
    PAD, LBL, GAP, CH = 24, 104, 6, 48
    rows_h, lines = [], []
    HH = 19 * len(wrap(title, width - PAD * 2, 15))
    SH = 14 * len(wrap('色が濃いほど、その棚の中で中身の値段が高い成分です。効き目の順位ではありません。',
                       width - PAD * 2, 11.5))
    y = 16 + HH + SH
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
                f'<text x="{cx + 7:.1f}" y="{cy + CH - 7}" font-size="11.5" font-weight="700" '
                f'fill="var(--cds-text-primary)">{amt}</text>')
        y += h + 20
    head, _h = svglines(title, PAD, 26, width - PAD * 2, 15, 19,
                        fill='var(--cds-text-primary)', fw=600)
    sub, _sh = svglines('色が濃いほど、その棚の中で中身の値段が高い成分です。効き目の順位ではありません。',
                        PAD, 26 + HH, width - PAD * 2, 11.5, 14)
    svg = (f'<svg viewBox="0 0 {width} {y + 10}" role="img" aria-label="{esc(title)}" '
           f'xmlns="http://www.w3.org/2000/svg" font-family="inherit">'
           + head + sub + ''.join(lines) + '</svg>')
    (ROOT / fname).write_text(svg, encoding='utf-8')

若 = sum(1 for sh, _t, mem in groups for _n, _i, y in mem if y is not None)
if 若 == 0:
    raise SystemExit('docs/data/yakka.json がありません（または読めません）。\n'
                     '薬価が無いとチートシートの値段とヒートマップが作れないので、ここで止めます。\n'
                     'GitHub の Actions で「薬価を取ってくる」を実行してから、もう一度動かしてください。')


def howto(example, width, fname):
    """「中身の値段」が何の数字なのかを、1成分の実際の計算で示す図。
    金額も製品名も薬価表から取るので、薬価が変われば図の中身も変わる。"""
    name, mx, per, src, spec, yenv = example
    steps = [
        ('①　市販のかぜ薬で、この成分を1日に使える上限',
         f'{name}　{mx}',
         '厚生労働省「かぜ薬の製造販売承認基準」による。全成分を同じ条件でそろえるため上限を使う'),
        ('②　同じ成分の処方薬のうち、いちばん安いもの',
         f'{src}（{spec}）　1mgあたり {per:.4f}円',
         '国が決めた公定価格（薬価）。ブランド料や流通の取り分は入っていない'),
        ('③　かけ算する',
         f'{mx} × {per:.4f}円 ＝ 約{yenv:.0f}円',
         'この成分を上限まで使ったとき、処方薬の値段でいくらになるか'),
    ]
    PAD, GAP, AR = 24, 10, 22
    T1 = wrap(f'「中身の値段」は、こうやって出している（例：{name}）', width - PAD * 2, 15)
    T2 = wrap('市販薬の成分を、同じ成分の処方薬の値段に置き換えると1日いくらか、という計算です。',
              width - PAD * 2, 11.5)
    lines, y = [], 14 + 19 * len(T1) + 14 * len(T2) + 10
    IW = width - PAD * 2 - 26
    for h, big, note in steps:
        a, ah = svglines(h, PAD + 13, y + 19, IW, 11.5, 14)
        bb, bh2 = svglines(big, PAD + 13, y + 19 + ah + 4, IW, 13.5, 17,
                           fill='var(--cds-text-primary)', fw=700)
        c, ch2 = svglines(note, PAD + 13, y + 19 + ah + 4 + bh2 + 2, IW, 11, 13)
        bh = 14 + ah + 4 + bh2 + 2 + ch2
        lines.append(
            f'<rect x="{PAD}" y="{y}" width="{width - PAD * 2}" height="{bh}" rx="9" fill="none" '
            f'stroke="var(--cds-chart-axis)" stroke-width="1.25"/>' + a + bb + c)
        y += bh
        lines.append(f'<path d="M{width / 2} {y + 3}V{y + AR - 4}" fill="none" stroke="var(--cds-chart-axis)" '
                     f'stroke-width="1.5" marker-end="url(#how-a)"/>')
        y += AR
    res, rh = svglines(f'{name}の「中身の値段」＝ 1日分 約{yenv:.0f}円', PAD + 13, y + 27, IW, 13.5, 17,
                       fill='var(--cds-text-primary)', fw=700)
    box = 16 + rh
    lines.append(
        f'<rect x="{PAD}" y="{y}" width="{width - PAD * 2}" height="{box}" rx="9" '
        f'fill="var(--cds-chart-categorical-1)" fill-opacity="0.14" '
        f'stroke="var(--cds-chart-categorical-1)" stroke-width="1.75"/>' + res)
    y += box + 8
    fin, fh = svglines('店頭でいくらで売られているかとは別の数字です。金額の大小は効き目の順位でもありません。',
                       PAD, y + 14, width - PAD * 2, 11, 13)
    lines.append(fin); y += fh - 13
    svg = (f'<svg viewBox="0 0 {width} {y + 26}" role="img" aria-label="中身の値段の出し方" '
           f'xmlns="http://www.w3.org/2000/svg" font-family="inherit">'
           f'<defs><marker id="how-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" '
           f'orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--cds-chart-axis)"/></marker></defs>'
           + svglines(f'「中身の値段」は、こうやって出している（例：{name}）', PAD, 26,
                      width - PAD * 2, 15, 19, fill='var(--cds-text-primary)', fw=600)[0]
           + svglines('市販薬の成分を、同じ成分の処方薬の値段に置き換えると1日いくらか、という計算です。',
                      PAD, 26 + 19 * len(T1), width - PAD * 2, 11.5, 14)[0]
           + ''.join(lines) + '</svg>')
    (ROOT / fname).write_text(svg, encoding='utf-8')

EX = next((sh, r) for sh, _t, m in groups for sh, r in [(sh, r) for r in m] if r[0] == 'イブプロフェン')[1]
_n, _i, _y = EX
_per, _src, _spec = yakka_unit.lookup(unit, _n)
howto((_n, _i['max1d'], _per, _src, _spec, _y), 760, 'svg/x12.svg')
howto((_n, _i['max1d'], _per, _src, _spec, _y), 340, 'svg_m/x12.svg')

heatmap(groups, 760, 4, 'svg/x10.svg', '棚ごとの「中身の値段」（1日分・処方薬の薬価に換算）')
heatmap(groups, 340, 2, 'svg_m/x10.svg', '棚ごとの「中身の値段」')
# 画面のモーダルでも同じ図を出すので、サイトから読める場所にも置く
import shutil
shutil.copyfile(ROOT / 'svg' / 'x10.svg', ROOT.parent / 'docs' / 'data' / 'cheat-heat.svg')
shutil.copyfile(ROOT / 'svg_m' / 'x10.svg', ROOT.parent / 'docs' / 'data' / 'cheat-heat-m.svg')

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
# 棚に入っていない成分も、1日最大分量と処方薬の単価がそろえば同じ式で計算できる。
# 以前は棚の中だけで計算していたので、辞書の大半が理由もなく空欄になっていた。
extra = 0
for i in d2['ingredients']:
    if i['name'] in yen_of and yen_of[i['name']] is not None:
        i['yen'] = yen_of[i['name']]
        i['yenpos'] = pos_of.get(i['name'], '')          # 位置は棚の中での比較なので棚の成分だけ
        continue
    y = yen_per_day(i)
    if y is not None:
        i['yen'] = y
        extra += 1

# なぜ計算できなかったのかを、成分ごとに記録する（画面で理由を出すため）
for i in d2['ingredients']:
    if i.get('yen') is not None:
        i.pop('noyen', None); continue
    d = yakka_unit.dose_mg(i.get('max1d') or '')
    if not d:
        i['noyen'] = 'std' if '対象外' in (i.get('std') or '') else 'dose'
    elif not yakka_unit.lookup(unit, i['name']):
        i['noyen'] = 'rx'
    else:
        i['noyen'] = 'other'

ING.write_text(json.dumps(d2, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
inshelf = sum(1 for v in yen_of.values() if v is not None)
import collections as _c
why = _c.Counter(i['noyen'] for i in d2['ingredients'] if i.get('noyen'))
print(f'チートシート：{len(rows)}成分／{len(groups)}棚／値段を入れた成分 {inshelf + extra}'
      f'（棚の中 {inshelf}・棚の外 {extra}）／出せない理由 {dict(why)}')
