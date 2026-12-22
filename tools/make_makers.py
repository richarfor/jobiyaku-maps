# -*- coding: utf-8 -*-
"""製造販売会社の地図を、この資料が持っている市販薬の索引そのものから作る。

外から会社のシェアを持ってこない。PMDA の検索結果に出ている「製造販売元」と
「販売会社」の書かれ方を数えるだけなので、索引を増やせば図も自動で変わる。
"""
import json, pathlib, re, collections

ROOT = pathlib.Path(__file__).resolve().parent
P = json.loads((ROOT.parent / 'docs' / 'data' / 'products.json').read_text(encoding='utf-8'))
CLASSES = P['classes']

def split(rec):
    """「製造販売元／A，販売会社／B」から、作った会社と、他社名義かどうかを取り出す。"""
    m = (rec[1] or '').replace('製造販売元／', '')   # 先に外さないと「販売元／」に誤って当たる
    mk = re.split(r'[,，]', m)[0]
    other = bool(re.search(r'(販売会社|発売元|販売元)／', m))
    return re.sub(r'（株）|\(株\)|株式会社|有限会社|\s', '', mk).strip(), other

agg = collections.defaultdict(lambda: dict(n=0, other=0, yens=[], cls=collections.Counter()))
for rec in P['products']:
    mk, other = split(rec)
    if not mk: continue
    a = agg[mk]; a['n'] += 1; a['other'] += other
    for c in rec[3]: a['cls'][CLASSES[c]] += 1
    if rec[5] is not None and rec[6] and rec[6][0] >= 2 and rec[6][0] / rec[6][1] >= 0.5:
        a['yens'].append(rec[5])

MIN = 40    # 索引での製品数がこれ以上の会社だけを図に出す
YMIN = 5    # 中身の平均は、これ以上の製品で出せたときだけ示す
rows = []
for mk, a in agg.items():
    if a['n'] < MIN: continue
    rows.append(dict(name=mk, n=a['n'], other=round(a['other'] / a['n'] * 100),
                     yen=round(sum(a['yens']) / len(a['yens']), 1) if len(a['yens']) >= YMIN else None,
                     ycount=len(a['yens']),
                     top=a['cls'].most_common(1)[0][0] if a['cls'] else ''))
rows.sort(key=lambda r: (-r['other'], -r['n']))

# 他社名義の割合で3つの層に分ける。しきい値は、分布に実際に空きがあるところに置く
def tier_of(r): return 0 if r['other'] >= 50 else (1 if r['other'] >= 10 else 2)
TIERS = [
    ('他社の名前で売られる製品が半分以上',
     '受託製造が主な会社。箱のブランドと作っている会社が違うことが多い'),
    ('一部が他社の名前で売られる',
     '自社ブランドを持ちながら、他社の製品も請け負っている会社'),
    ('ほぼ自社の名前で売る',
     '自社ブランドで売り切る会社。広告で名前を見るのはたいていここ'),
]

def esc(t): return t.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')

def draw(width, per_row, fname):
    PAD, GAP, CH = 24, 8, 54
    bw = (width - PAD * 2 - (per_row - 1) * GAP) / per_row
    lines, y = [], 56
    for ti, (head, note) in enumerate(TIERS):
        mem = [r for r in rows if tier_of(r) == ti]
        if not mem: continue
        lines.append(f'<text x="{PAD}" y="{y + 13}" font-size="13" font-weight="700" '
                     f'fill="var(--cds-text-primary)">{esc(head)}</text>'
                     f'<text x="{PAD}" y="{y + 30}" font-size="11" '
                     f'fill="var(--cds-text-secondary)">{esc(note)}</text>')
        y += 40
        for i, r in enumerate(mem):
            cx = PAD + (i % per_row) * (bw + GAP)
            cy = y + (i // per_row) * (CH + GAP)
            # 色は層ごと。濃さは他社名義の割合
            col = ('var(--cds-chart-categorical-2)', 'var(--cds-chart-categorical-1)',
                   'var(--cds-chart-status-good)')[ti]
            sub = f'製品{r["n"]}　他社名義{r["other"]}%'
            amt = (f'中身平均 約{r["yen"]:.0f}円（{r["ycount"]}製品）' if r['yen']
                   else f'中身の平均は出していない（{r["ycount"]}製品のみ）')
            lines.append(
                f'<rect x="{cx:.1f}" y="{cy}" width="{bw:.1f}" height="{CH}" rx="8" fill="{col}" '
                f'fill-opacity="0.11" stroke="{col}" stroke-width="1.25"/>'
                f'<text x="{cx + 10:.1f}" y="{cy + 18}" font-size="12.5" font-weight="700" '
                f'fill="var(--cds-text-primary)">{esc(r["name"][:11])}</text>'
                f'<text x="{cx + 10:.1f}" y="{cy + 33}" font-size="11" '
                f'fill="var(--cds-text-secondary)">{esc(sub)}</text>'
                f'<text x="{cx + 10:.1f}" y="{cy + 48}" font-size="11" '
                f'fill="var(--cds-text-secondary)">{esc(amt)}</text>')
        y += ((len(mem) + per_row - 1) // per_row) * (CH + GAP) + 10
    note = [f'この資料の市販薬の索引（{len(P["products"]):,}製品）で、製品数が{MIN}以上の{len(rows)}社。',
            '「他社名義」は、PMDAの表示に販売会社・発売元が別に書かれている製品の割合です。',
            '「中身平均」は、中身の処方換算が出せた製品だけの平均で、出せない漢方などは除いています。']
    if per_row == 1: note = [t for n in note for t in (n[:30], n[30:]) if t]
    svg = (f'<svg viewBox="0 0 {width} {y + 14 + len(note) * 14}" role="img" aria-label="製造販売会社の地図" '
           f'xmlns="http://www.w3.org/2000/svg" font-family="inherit">'
           f'<text x="{PAD}" y="26" font-size="15" font-weight="600" fill="var(--cds-text-primary)">'
           f'箱の「製造販売元」に出てくる会社を、売り方で分けると3つの層になる</text>'
           f'<text x="{PAD}" y="44" font-size="11.5" fill="var(--cds-text-secondary)">'
           f'規模の順位ではありません。会社の立ち位置の違いです。</text>'
           + ''.join(lines)
           + ''.join(f'<text x="{PAD}" y="{y + 16 + i * 14}" font-size="11" '
                     f'fill="var(--cds-text-secondary)">{esc(t)}</text>' for i, t in enumerate(note))
           + '</svg>')
    (ROOT / fname).write_text(svg, encoding='utf-8')

draw(760, 3, 'svg/x13.svg')
draw(340, 1, 'svg_m/x13.svg')
(ROOT.parent / 'docs' / 'data' / 'makers.json').write_text(
    json.dumps(dict(min_products=MIN, makers=rows), ensure_ascii=False, separators=(',', ':')),
    encoding='utf-8')
print(f'会社の地図：{len(rows)}社（索引の製品数{MIN}以上）／層ごとの数 '
      + '/'.join(str(sum(1 for r in rows if tier_of(r) == t)) for t in range(3)))
