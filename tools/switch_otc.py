# -*- coding: utf-8 -*-
"""スイッチOTC（要指導医薬品）から、会社の「成分の調達力」を層に分ける。

出所は厚生労働省「要指導医薬品一覧」（令和8年10月22日更新）。
https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/yoshidoiyakuhin.html
販売名・製造販売業者・承認年月日はこの一覧のとおり。rx は、その製品が
処方薬の商品名をそのまま引き継いでいる場合に、その処方薬の商品名を書く。
rx に書いた名前は、薬価基準収載品目リスト（docs/data/yakka.json）に
実在することを下で必ず確かめる。実在しなければビルドを止める。
末尾に '*' を付けた名前は、処方薬としては売られているが保険が使えないため
薬価リストに載らないもの（緊急避妊薬など）。この分だけは機械で裏が取れないので、
図でもその旨を書き添える。
"""
import json, pathlib, unicodedata, collections
from svgtext import esc, wrap, textw

ROOT = pathlib.Path(__file__).resolve().parent
SRC = '厚生労働省「要指導医薬品一覧」令和8年10月22日更新'
SRC_URL = 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/yoshidoiyakuhin.html'

# (有効成分, 販売名, 製造販売業者, 承認年月日, 引き継いだ処方薬の商品名 or None)
LIST = [
 ('ビラスチン', 'ビラノアN', '大鵬薬品工業', '2026-10-22', 'ビラノア'),
 ('タダラフィル', 'シアリス', 'エスエス製薬', '2026-05-20', 'シアリス'),
 ('ラメルテオン', 'ロゼレムS', 'アリナミン製薬', '2026-05-20', 'ロゼレム'),
 ('エピナスチン塩酸塩', 'アレジオン点眼薬', '参天製薬', '2026-10-08', 'アレジオン点眼液'),
 ('エピナスチン塩酸塩', 'ロートアルガードエピナスチン点眼薬', 'ロート製薬', '2026-01-19', None),
 ('デキストロメトルファン臭化水素酸塩水和物／クレゾールスルホン酸カリウム',
  'メジコンこどもせき止めシロップPro', 'シオノギヘルスケア', '2025-10-30', 'メジコン'),
 ('レボノルゲストレル', 'ノルレボ', 'あすか製薬', '2025-10-20', 'ノルレボ錠*'),
 ('レボノルゲストレル', 'レソエル72', '富士製薬工業', '2026-02-10', None),
 ('ランソプラゾール', 'タケプロンs', 'アリナミン製薬', '2025-07-10', 'タケプロン'),
 ('オメプラゾール', 'オメプラールS', '佐藤製薬', '2025-06-27', 'オメプラール'),
 ('メロキシカム', 'メロキシン', 'エスエス製薬', '2025-03-21', None),
 ('ラベプラゾールナトリウム', 'パリエットS', 'エーザイ', '2025-03-21', 'パリエット'),
 ('モメタゾンフランカルボン酸エステル水和物', 'ナゾネックス点鼻薬＜季節性アレルギー専用＞',
  '佐藤製薬', '2025-02-25', 'ナゾネックス点鼻液'),
 ('ブリモニジン酒石酸塩', 'マイティアルミファイ', '千寿製薬', '2024-09-03', None),
 ('フルルビプロフェン', 'ヤクバン', 'トクホン', '2024-03-28', 'ヤクバンテープ'),
 ('ロキソプロフェンナトリウム水和物ほか4成分', 'パブロンLX錠', '大正製薬', '2024-03-18', None),
 ('ロキソプロフェンナトリウム水和物ほか5成分', 'コルゲンコーワLX錠', '興和', '2023-08-22', None),
 ('ロキソプロフェンナトリウム水和物ほか4成分', 'ルルアタックLX', '第一三共ヘルスケア', '2023-08-22', None),
 ('ロキソプロフェンナトリウム水和物ほか4成分', 'ロキソニン総合かぜ薬', '第一三共ヘルスケア', '2023-08-22', 'ロキソニン'),
 ('フェキソフェナジン塩酸塩／塩酸プソイドエフェドリン', 'アレグラFXプレミアム', 'サノフィ', '2023-03-27', 'アレグラ'),
 ('オキシコナゾール硝酸塩', 'オキナゾールL600', '田辺三菱製薬', '2023-03-27', 'オキナゾール'),
 ('オルリスタット', 'アライ', '大正製薬', '2023-02-17', None),
 ('ポリカルボフィルカルシウム', 'ギュラック', '小林製薬', '2022-09-16', None),
 ('ヨウ素／ポリビニルアルコール（部分けん化物）', 'サンヨード', '参天製薬', '2022-06-03', None),
 ('ナプロキセン', 'モートリンNX', 'JNTLコンシューマーヘルス', '2021-08-31', None),
]

def check():
    """rx に書いた処方薬の商品名が、薬価リストに実在するかを確かめる。"""
    yk = ROOT.parent / 'docs' / 'data' / 'yakka.json'
    if not yk.exists():
        raise SystemExit('docs/data/yakka.json がありません。処方薬ブランドの裏取りができないので止めます。')
    norm = lambda s: unicodedata.normalize('NFKC', s or '').replace('・', '').replace(' ', '')
    names = [norm(r[1]) for r in json.loads(yk.read_text(encoding='utf-8'))['rows']]
    miss = [rx for *_, rx in LIST if rx and not rx.endswith('*')
            and not any(n.startswith(norm(rx)) for n in names)]
    if miss:
        raise SystemExit('薬価リストに見つからない処方薬の商品名があります：' + '、'.join(miss)
                         + '\nswitch_otc.py の rx を確かめてください。')
    return len([1 for *_, rx in LIST if rx and not rx.endswith('*')])

def companies():
    """会社ごとに、要指導医薬品の数と、ブランドを引き継いだ数を数える。"""
    agg = collections.defaultdict(lambda: dict(items=[], inherit=0))
    for ing, name, mk, day, rx in LIST:
        a = agg[mk]; a['items'].append((name, rx, day, ing))
        a['inherit'] += bool(rx)
    out = []
    for mk, a in agg.items():
        out.append(dict(name=mk, n=len(a['items']), inherit=a['inherit'],
                        tier='S' if a['inherit'] else 'A',
                        items=[dict(name=n2, rx=rx, day=d, ing=ig)
                               for n2, rx, d, ig in a['items']]))
    out.sort(key=lambda r: (r['tier'], -r['inherit'], -r['n']))
    return out



# (記号, 見出し, 狭い画面での短い見出し, 説明)
# (記号, 見出し, 狭い画面での短い見出し, 説明, 表の列の見出し)
TIERS = [
    ('S', '処方薬の商品名を、そのまま市販に持ち込んでいる', '処方薬のブランドごと下ろす',
     'グループの中に処方薬があるか、そのブランドを使える立場にある会社。'
     '箱の名前を見れば、どの処方薬から来たかが分かる',
     ('会社', 'もとになった処方薬', 'その名前で出した市販薬')),
    ('A', 'スイッチされた成分を、自社ブランドの新しい製品にしている', '成分だけを使い、自社ブランドで出す',
     '成分そのものは他社が処方薬として育てたもの。処方薬の名前は引き継がず、自社の名前で出している',
     ('会社', '市販薬の製品名', '中に入っているスイッチ成分')),
]

def shorten(t, n=26):
    return t if len(t) <= n else t[:n - 1] + '…'


def rows_for(kind):
    """品目ごとに分ける。会社ではなく品目で分けないと、同じ表の中で列の意味が変わってしまう。
    kind='S' は処方薬の名前を引き継いだ品目、'A' は自社の名前で出した品目。"""
    out = []
    for ing, name, mk, day, rx in LIST:
        if (kind == 'S') != bool(rx): continue
        out.append(dict(maker=mk, name=name, rx=rx, ing=ing, day=day))
    out.sort(key=lambda r: (r['maker'], r['name']))
    return out


def draw(width, fname):
    """矢印だけだと何と何をつないでいるのか分からないので、列の見出しを置く。"""
    PAD = 24
    narrow = width < 500
    TITLE = wrap('スイッチOTC（要指導医薬品）は、2つの出し方に分かれる', width - PAD * 2, 15)
    SUBL = wrap('処方薬の成分を市販に下ろすとき、処方薬の商品名ごと下ろすか、'
                '成分だけを使って自社の名前で出すか。全25品目を分けています。',
                width - PAD * 2, 11.5)
    g, y = [], 26
    for i, t in enumerate(TITLE):
        g.append(f'<text x="{PAD}" y="{y + i * 19}" font-size="15" font-weight="600" '
                 f'fill="var(--cds-text-primary)">{esc(t)}</text>')
    y += 19 * len(TITLE) - 1
    for i, t in enumerate(SUBL):
        g.append(f'<text x="{PAD}" y="{y + i * 14}" font-size="11.5" '
                 f'fill="var(--cds-text-secondary)">{esc(t)}</text>')
    y += 14 * len(SUBL) + 16

    C1 = PAD
    C2 = PAD + 122
    C3 = PAD + 122 + (width - PAD * 2 - 122) * 0.47

    for code, head_t, short, note, cols in TIERS:
        mem = rows_for(code)
        if not mem: continue
        col = 'var(--cds-chart-categorical-2)' if code == 'S' else 'var(--cds-chart-status-good)'
        g.append(f'<rect x="{PAD}" y="{y}" width="24" height="21" rx="6" fill="{col}" fill-opacity="0.18"/>'
                 f'<text x="{PAD + 12}" y="{y + 15}" text-anchor="middle" font-size="12" '
                 f'font-weight="700" fill="var(--cds-text-primary)">{code}</text>')
        hl = wrap((short if narrow else head_t) + f'（{len(mem)}品目）', width - PAD * 2 - 32, 13)
        for i, t in enumerate(hl):
            g.append(f'<text x="{PAD + 32}" y="{y + 15 + i * 17}" font-size="13" font-weight="700" '
                     f'fill="var(--cds-text-primary)">{esc(t)}</text>')
        y += max(28, 17 * len(hl) + 11)
        for i, t in enumerate(wrap(note, width - PAD * 2, 11)):
            g.append(f'<text x="{PAD}" y="{y + i * 14}" font-size="11" '
                     f'fill="var(--cds-text-secondary)">{esc(t)}</text>')
        y += 14 * len(wrap(note, width - PAD * 2, 11)) + 10

        if narrow:
            for i, t in enumerate(wrap(f'{cols[0]}／{cols[1]}　→　{cols[2]}', width - PAD * 2, 11)):
                g.append(f'<text x="{PAD}" y="{y + 10 + i * 13}" font-size="11" font-weight="700" '
                         f'fill="var(--cds-text-secondary)">{esc(t)}</text>')
            y += 13 * len(wrap(f'{cols[0]}／{cols[1]}　→　{cols[2]}', width - PAD * 2, 11)) + 8
        else:
            for cx, lab in ((C1, cols[0]), (C2, cols[1]), (C3, cols[2])):
                g.append(f'<text x="{cx:.1f}" y="{y + 10}" font-size="11" font-weight="700" '
                         f'fill="var(--cds-text-secondary)">{esc(lab)}</text>')
            g.append(f'<path d="M{PAD} {y + 16}H{width - PAD}" stroke="var(--cds-chart-axis)" stroke-width="1"/>')
            y += 24

        prev = None
        for r in mem:
            if prev is not None:
                g.append(f'<path d="M{PAD} {y - 4}H{width - PAD}" stroke="var(--cds-chart-axis)" '
                         f'stroke-width="0.8" stroke-opacity="0.45"/>')
            if code == 'S':
                left, right = r['rx'].rstrip('*'), r['name']
                mark = '　※この処方薬は薬価リストには未収載' if r['rx'].endswith('*') else ''
            else:
                left, right = r['name'], shorten(r['ing'].split('／')[0])
                mark = 'ほか' if '／' in r['ing'] else ''
            mk_rows = []
            if r['maker'] != prev:
                mk_rows = wrap(r['maker'], (C2 - C1 - 10) if not narrow else width - PAD * 2, 12)
                for i, t in enumerate(mk_rows):
                    g.append(f'<text x="{C1}" y="{y + 12 + i * 15}" font-size="12" font-weight="700" '
                             f'fill="var(--cds-text-primary)">{esc(t)}</text>')
            prev = r['maker']
            if narrow:
                ty = y + 28
                for t in wrap(f'{left}　→　{right}{mark}', width - PAD * 2 - 10, 11.5):
                    g.append(f'<text x="{PAD + 10}" y="{ty}" font-size="11.5" '
                             f'fill="var(--cds-text-primary)">{esc(t)}</text>')
                    ty += 16
                y = max(ty + 4, y + 15 * len(mk_rows) + 6)
            else:
                rl = wrap(left, C3 - C2 - 24, 11.5)
                rr = wrap(right + mark, width - PAD - C3, 11.5)
                for i, t in enumerate(rl):
                    g.append(f'<text x="{C2:.1f}" y="{y + 12 + i * 15}" font-size="11.5" '
                             f'fill="var(--cds-text-primary)">{esc(t)}</text>')
                g.append(f'<text x="{C3 - 16:.1f}" y="{y + 12}" font-size="11.5" '
                         f'fill="var(--cds-text-secondary)">→</text>')
                for i, t in enumerate(rr):
                    g.append(f'<text x="{C3:.1f}" y="{y + 12 + i * 15}" font-size="11.5" '
                             f'fill="var(--cds-text-primary)">{esc(t)}</text>')
                y += 15 * max(len(rl), len(rr), len(mk_rows)) + 7
        y += 16

    note = [t for n in
            ['読み方：S層は「処方薬　→　その名前で出した市販薬」、A層は「市販薬　→　中に入っているスイッチ成分」です。',
             f'出所：{SRC}。国が公表している要指導医薬品の一覧から作っています。',
             'S層の処方薬の商品名は、薬価基準収載品目リストに実在することを確かめています。',
             'S・Aは成分をどこから持ってくるかの違いで、効き目や品質の順位ではありません。']
            for t in wrap(n, width - PAD * 2, 11)]
    g.append(f'<path d="M{PAD} {y - 8}H{width - PAD}" stroke="var(--cds-chart-axis)" stroke-width="1"/>')
    for i, t in enumerate(note):
        g.append(f'<text x="{PAD}" y="{y + 10 + i * 14}" font-size="11" '
                 f'fill="var(--cds-text-secondary)">{esc(t)}</text>')
    H = y + 14 + 14 * len(note)
    svg = (f'<svg viewBox="0 0 {width} {H:.0f}" role="img" aria-label="スイッチOTCの2つの出し方" '
           f'xmlns="http://www.w3.org/2000/svg" font-family="inherit">' + ''.join(g) + '</svg>')
    (ROOT / fname).write_text(svg, encoding='utf-8')


if __name__ == '__main__':
    n = check()
    draw(760, 'svg/x14.svg')
    draw(340, 'svg_m/x14.svg')
    cs = companies()
    (ROOT.parent / 'docs' / 'data' / 'switch_otc.json').write_text(
        json.dumps(dict(source=SRC, url=SRC_URL, companies=cs,
                        items=[dict(ing=a, name=b, maker=c, day=d, rx=e) for a, b, c, d, e in LIST]),
                   ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f'スイッチOTC：{len(LIST)}品目（S {len(rows_for("S"))}／A {len(rows_for("A"))}）'
          f'／{len(cs)}社／処方薬ブランドの裏取り {n}件')
