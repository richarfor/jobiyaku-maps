# -*- coding: utf-8 -*-
"""製造販売会社の地図を、この資料が持っている市販薬の索引そのものから作る。

外から会社のシェアを持ってこない。PMDA の検索結果に出ている「製造販売元」と
「販売会社」の書かれ方を数えるだけなので、索引を増やせば図も自動で変わる。
"""
import json, pathlib, re, collections
from svgtext import esc, wrap, textw, lines as svglines
import switch_otc
import companies as COMP

ROOT = pathlib.Path(__file__).resolve().parent
P = json.loads((ROOT.parent / 'docs' / 'data' / 'products.json').read_text(encoding='utf-8'))
CLASSES = P['classes']

CLEAN = re.compile(r'（株）|\(株\)|株式会社|有限会社|（名）|\(名\)|合名会社|合資会社|\s')
TAIL = re.compile(r'(製薬工業|薬品工業|ヘルスケア|ファーマ|製薬|薬品|薬業|工業|販売|グループ|・グループ)$')

def clean(x):
    return CLEAN.sub('', x or '').strip()

def stem(n):
    """同じ系列かどうかを見るための幹。「クラシエ薬品」と「クラシエ」を同じものとして扱う。"""
    return TAIL.sub('', n)

def split(rec):
    """「製造販売元／A，販売会社／B」から、作った会社と、他社ブランドの依頼主を取り出す。

    PMDA の表示では、作って責任を負う会社が製造販売元、店に並ぶブランドを持つ会社が
    販売会社として別に書かれることがある。ただし「クラシエ／クラシエ薬品」のように
    同じ系列の中で分けているだけのこともあるので、名前の幹が一致するものは他社に数えない。
    数えないと、グループ内の分業まで受託に見えてしまう。
    """
    m = (rec[1] or '').replace('製造販売元／', '')   # 先に外さないと「販売元／」に誤爆する
    mk = clean(re.split(r'[,，]', m)[0])
    sellers = [clean(x) for x in re.findall(r'(?:販売会社|発売元|販売元)／([^,，]+)', m)]
    sm = stem(mk)
    other = [x for x in sellers
             if x and not (stem(x) == sm or sm.startswith(stem(x)) or stem(x).startswith(sm))]
    return mk, other

SWITCH = {c['name'] for c in switch_otc.companies()}
def has_switch(name):
    return any(name.startswith(x) or x.startswith(name) for x in SWITCH)

agg = collections.defaultdict(lambda: dict(n=0, oem=0, yens=[], cls=collections.Counter(),
                                           kampo=0, clients=collections.Counter(),
                                           formula=collections.Counter()))
for rec in P['products']:
    mk, other = split(rec)
    if not mk: continue
    a = agg[mk]; a['n'] += 1
    if other: a['oem'] += 1
    for x in other: a['clients'][x] += 1
    for c in rec[3]: a['cls'][CLASSES[c]] += 1
    a['kampo'] += 'kampo' in (rec[7] or [])
    if rec[2]: a['formula'][tuple(sorted(rec[2]))] += 1
    if rec[5] is not None and rec[6] and rec[6][0] >= 2 and rec[6][0] / rec[6][1] >= 0.5:
        a['yens'].append(rec[5])

MIN = 40    # 索引での製品数がこれ以上の会社だけを扱う
YMIN = 5    # 中身の平均は、これ以上の製品で出せたときだけ示す

rows = []
for mk, a in agg.items():
    if a['n'] < MIN: continue
    rows.append(dict(
        name=mk, n=a['n'],
        oem=round(a['oem'] / a['n'] * 100),               # 他社ブランド向けに作っている割合
        oemn=a['oem'],
        clients=[[k, v] for k, v in a['clients'].most_common(6)],
        nclients=len(a['clients']),
        kampo=round(a['kampo'] / a['n'] * 100),
        cls=[[k, v] for k, v in a['cls'].most_common()],
        width=len(a['cls']),
        top=a['cls'].most_common(1)[0][0] if a['cls'] else '',
        sameformula=(a['formula'].most_common(1)[0][1] if a['formula'] else 0),
        switch=has_switch(mk),
        switch_items=[dict(name=i['name'], rx=i['rx'], day=i['day'])
                      for c in switch_otc.companies()
                      if mk.startswith(c['name']) or c['name'].startswith(mk)
                      for i in c['items']],
        yen=round(sum(a['yens']) / len(a['yens']), 1) if len(a['yens']) >= YMIN else None,
        ycount=len(a['yens'])))
rows.sort(key=lambda r: -r['n'])

# 2つの軸で4つの型に分ける。しきい値は50%（半分より多いか少ないか）
def archetype(r):
    if r['oem'] < 50 and r['kampo'] < 50:  return 0
    if r['oem'] < 50 and r['kampo'] >= 50: return 1
    if r['oem'] >= 50 and r['kampo'] >= 50: return 2
    return 3

TYPES = [
    ('自社ブランドの西洋薬', 'var(--cds-chart-status-good)',
     '自分のブランドで、かぜ薬や痛み止めを売る会社。広告で名前を見るのはここ'),
    ('自社ブランドの漢方・生薬', 'var(--cds-chart-categorical-1)',
     '自分のブランドで、漢方薬を売る会社。扱う棚はせまいが、そこでは深い'),
    ('漢方・生薬の受託（OEM）', 'var(--cds-chart-categorical-3)',
     '漢方薬を、他社のブランドで作る会社。箱に出ているのは依頼主の名前'),
    ('西洋薬の受託（OEM）', 'var(--cds-chart-categorical-2)',
     'かぜ薬や外用薬を、他社のブランドで作る会社。製品数は大手より多いことがある'),
]

TITLE = '市販薬の会社は、「誰のために作るか」と「何を作るか」で4つに分かれる'

def draw(width, fname):
    """会社ごとの数値を、型でまとめて並べる。
    散布図にすると自社ブランドの西洋薬が右下に固まって名前が読めないので、
    棒の長さで見比べる形にしている。"""
    PAD = 24
    narrow = width < 500
    # 列：(見出し, 値を取る関数, 最大値, 表示文字, 色)
    COLS = ([('製品数', lambda r: r['n'], max(r['n'] for r in rows), lambda r: str(r['n'])),
             ('他社ブランド向け', lambda r: r['oem'], 100, lambda r: f"{r['oem']}%"),
             ('漢方製剤', lambda r: r['kampo'], 100, lambda r: f"{r['kampo']}%"),
             ('中身の処方換算（1日）', lambda r: r['yen'] or 0, 60,
              lambda r: (f"約{r['yen']:.0f}円" if r['yen'] else '―'))]
            if not narrow else
            [('製品数', lambda r: r['n'], max(r['n'] for r in rows), lambda r: str(r['n'])),
             ('他社ブランド向け', lambda r: r['oem'], 100, lambda r: f"{r['oem']}%"),
             ('漢方製剤', lambda r: r['kampo'], 100, lambda r: f"{r['kampo']}%")])
    NW = 112 if not narrow else 92
    CW = (width - PAD * 2 - NW - 14) / len(COLS)
    BW = CW - (58 if not narrow else 44)      # 棒の長さにあてる幅
    RH = 19

    HEAD, hh = svglines(TITLE, PAD, 26, width - PAD * 2, 15, 19,
                        fill='var(--cds-text-primary)', fw=600)
    SUB, sh = svglines('棒の長さは、その列のいちばん大きい会社を目いっぱいとしたときの割合です。'
                       '★は要指導医薬品（スイッチOTC）を持つ会社。',
                       PAD, 26 + hh, width - PAD * 2, 11.5, 14)
    y = 20 + hh + sh
    g = []
    # 列の見出し
    for ci, (lab, *_r) in enumerate(COLS):
        cx = PAD + NW + 14 + ci * CW
        g.append(f'<text x="{cx:.1f}" y="{y + 10}" font-size="11" '
                 f'fill="var(--cds-text-secondary)">{esc(lab)}</text>')
    y += 18
    for ti, (tlab, col, tnote) in enumerate(TYPES):
        mem = sorted([r for r in rows if archetype(r) == ti], key=lambda r: -r['n'])
        if not mem: continue
        hd, h1 = svglines(f'{tlab}（{len(mem)}社）', PAD + 13, y + 11, width - PAD * 2 - 13, 12,
                          16, fill='var(--cds-text-primary)', fw=700)
        nt, h2 = svglines(tnote, PAD + 13, y + 11 + h1, width - PAD * 2 - 13, 11, 14)
        g.append(f'<rect x="{PAD}" y="{y}" width="5" height="{h1 + h2 + 4:.0f}" rx="2.5" '
                 f'fill="{col}"/>' + hd + nt)
        y += h1 + h2 + 8
        for r in mem:
            g.append(f'<text x="{PAD}" y="{y + 13}" font-size="11" '
                     f'fill="var(--cds-text-primary)">{esc(r["name"][:8])}</text>')
            if r['switch']:
                g.append(f'<text x="{PAD + NW - 10}" y="{y + 13}" font-size="11" '
                         f'fill="{col}">★</text>')
            for ci, (_l, get, mx, fmt) in enumerate(COLS):
                cx = PAD + NW + 14 + ci * CW
                v = get(r)
                g.append(f'<rect x="{cx:.1f}" y="{y + 4}" width="{BW:.1f}" height="10" rx="3" '
                         f'fill="var(--cds-chart-axis)" fill-opacity="0.13"/>')
                if v:
                    g.append(f'<rect x="{cx:.1f}" y="{y + 4}" width="{BW * min(v, mx) / mx:.1f}" '
                             f'height="10" rx="3" fill="{col}" fill-opacity="0.55"/>')
                g.append(f'<text x="{cx + BW + 6:.1f}" y="{y + 13}" font-size="11" '
                         f'fill="var(--cds-text-secondary)">{esc(fmt(r))}</text>')
            y += RH
        y += 10
    note = [t for n in
            [f'この資料の市販薬の索引（{len(P["products"]):,}製品）で、製品数が{MIN}以上の{len(rows)}社。'
             f'索引はかぜ薬まわりの成分で集めたものなので、各社の事業全体ではありません。',
             '「他社ブランド向け」は、PMDAの表示に別会社の販売会社・発売元が書かれている製品の割合です。'
             'クラシエとクラシエ薬品のように同じ系列の中で分けているものは、他社に数えていません。',
             '「漢方製剤」の割合は、索引を作るときに薬効分類で絞って取った行から数えています。'
             '分類の記録がない製品は0として扱うので、実際より低く出る会社があります。',
             f'「中身の処方換算」は、算出できた製品が{YMIN}件以上ある会社だけに書いています。'
             '金額の大小は効き目の順位ではありません。']
            for t in wrap(n, width - PAD * 2, 11)]
    foot = ''.join(f'<text x="{PAD}" y="{y + 12 + i * 14}" font-size="11" '
                   f'fill="var(--cds-text-secondary)">{esc(t)}</text>' for i, t in enumerate(note))
    H = y + 16 + 14 * len(note)
    svg = (f'<svg viewBox="0 0 {width} {H:.0f}" role="img" aria-label="市販薬の会社の立ち位置" '
           f'xmlns="http://www.w3.org/2000/svg" font-family="inherit">'
           + HEAD + SUB + ''.join(g) + foot + '</svg>')
    (ROOT / fname).write_text(svg, encoding='utf-8')


draw(760, 'svg/x13.svg')
draw(340, 'svg_m/x13.svg')
for r in rows: r['type'] = TYPES[archetype(r)][0]
(ROOT.parent / 'docs' / 'data' / 'makers.json').write_text(
    json.dumps(dict(min_products=MIN, min_yen_samples=YMIN,
                    types=[t[0] for t in TYPES], makers=rows, **COMP.as_json()),
               ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print('会社の地図：{}社／型ごとの数 {}／スイッチOTCあり {}社'.format(
    len(rows), '/'.join(str(sum(1 for r in rows if archetype(r) == t)) for t in range(4)),
    sum(1 for r in rows if r['switch'])))
