"""ドキュメント（doc.md）と図（svg/）から、読者の目的ごとに分けた4ページを作る。"""
import re, html, json, pathlib, markdown
import vocab
ROOT = pathlib.Path(__file__).resolve().parent
SITE = ROOT.parent / 'docs'
md = (ROOT / 'doc.md').read_text(encoding='utf-8')
md = re.sub(r'^Dec 20, 2026 · @\S+\s*$', '最終更新：2026年12月22日', md, flags=re.M)
pat = re.compile(r'^\*Diagram\[(\w+)\]: (.*) \((.*)\)\*\s*$', re.M)
# 見出しの文字列から id を作る規則。markdown の toc 拡張に渡すものと同じものを使う。
def slug(v): return 'h-' + re.sub(r'\W+', '-', re.sub(r'^\d+\.\s*', '', v)).strip('-')
used = []
def strip_html(svg, cap):
    """体の場所を示す帯状の図は、人体の絵だけSVGに残し、文字はHTMLにする（狭い画面で折り返せるように）。"""
    texts = re.findall(r'<text[^>]*>([^<]*)</text>', svg)
    label = re.search(r'aria-label="([^"]*)"', svg).group(1)
    body = re.sub(r'<text[^>]*>[^<]*</text>', '', svg)
    body = re.sub(r'<svg[^>]*>', f'<svg viewBox="40 8 88 154" role="img" aria-label="{label}">', body, count=1)
    lines = ''.join(f'<p class="{"m" if i == len(texts) - 2 else ""}">{t}</p>' for i, t in enumerate(texts[1:], 1))
    return (f'\n<figure class="dia strip"><div class="strip-in"><div class="strip-body">{body}</div>'
            f'<div class="strip-text"><p class="t">{texts[0]}</p>{lines}</div></div>'
            f'<figcaption>{html.escape(cap)}</figcaption></figure>\n')
def fig(m):
    key = m.group(1); used.append(key)
    path = ROOT / 'svg' / (key + '.svg')
    assert path.exists(), f'図のファイルがありません: {path}'
    svg = path.read_text(encoding='utf-8')
    if 'scale(0.34)' in svg and svg.count('<text') == 3:
        return strip_html(svg, m.group(3))
    vb = re.search(r'viewBox="[\d.]+ [\d.]+ ([\d.]+)', svg); wide = ' wide' if vb and float(vb.group(1)) >= 600 else ''
    mob = ROOT / 'svg_m' / (key + '.svg')
    if mob.exists():
        # スマートフォン用に縦長で組み直した図があれば、両方を入れて画面幅で切り替える
        msvg = mob.read_text(encoding='utf-8')
        return (f'\n<figure class="dia{wide} has-m"><div class="fig-scroll">{svg}</div><div class="fig-m">{msvg}</div>'
                f'<figcaption>{html.escape(m.group(3))}</figcaption></figure>\n')
    return f'\n<figure class="dia{wide}"><div class="fig-scroll">{svg}</div><figcaption>{html.escape(m.group(3))}</figcaption></figure>\n'
md = pat.sub(fig, md)
# *Include: name* を、別に作った表（make_cheatsheet.py の出力など）で置き換える
def include(m):
    f = ROOT / (m.group(1) + '.md')
    assert f.exists(), f'差し込むファイルがありません: {f}'
    return f.read_text(encoding='utf-8')
md = re.sub(r'^\*Include: ([\w-]+)\*\s*$', include, md, flags=re.M)
# *Widget: name* を、JavaScript が中身を入れる入れ物に置き換える
md = re.sub(r'^\*Widget: ([\w-]+)\*\s*$', lambda m: f'<div class="widget" data-widget="{m.group(1)}"></div>', md, flags=re.M)
have = {p.stem for p in (ROOT / 'svg').glob('*.svg')}
assert len(used) == len(set(used)), '図の名前が重複しています'
unused = sorted(have - set(used))
assert not unused, f'doc.md から参照されていない図: {unused}'
body = markdown.markdown(md, extensions=['tables', 'toc', 'sane_lists'], extension_configs={'toc': {'toc_depth': '2-3', 'slugify': lambda v, _s: slug(v)}})
conv = markdown.Markdown(extensions=['toc'], extension_configs={'toc': {'toc_depth': '2-3', 'slugify': lambda v, _s: slug(v)}})
conv.convert(md); toc = conv.toc
body = re.sub(r'<table>', '<div class="tw"><table>', body).replace('</table>', '</table></div>')
# 表のセルに列名を持たせる（狭い画面で、行ごとのカードとして表示するため）
def label_table(m):
    t = m.group(0)
    heads = [re.sub(r'<[^>]+>', '', h).strip() for h in re.findall(r'<th[^>]*>(.*?)</th>', t.split('</thead>')[0], flags=re.S)]
    def row(r):
        i = [0]
        def cell(c):
            lab = heads[i[0]] if i[0] < len(heads) else ''; i[0] += 1
            return f'<td data-label="{html.escape(lab)}"' 
        return re.sub(r'<td(?=[\s>])', cell, r.group(0))
    return re.sub(r'<tr>.*?</tr>', row, t, flags=re.S)
body = re.sub(r'<table>.*?</table>', label_table, body, flags=re.S)
# 箇条書きや段落の先頭の太字（小タイトル）のあとで改行する。
# 「太字：本文」の形と、「太字の1文。」のあとに本文が続く形だけを対象にする（文の途中で太字が終わるものは除く）
def lead(m):
    tag, label, sep = m.group(1), m.group(2), m.group(3)
    if sep.strip() == '' and not label.rstrip().endswith('。'):
        return m.group(0)
    return f'<{tag} class="lead"><strong>{label}</strong>'
body = re.sub(r'<(li|p)><strong>([^<]*)</strong>(：|:|\s+(?=\S))', lead, body)
# 太字が文の途中で終わる形（「<b>〜</b>です。続き」）は、その1文を小タイトルとして扱う
body = re.sub(r'<li><strong>([^<]*)</strong>([^<。]{1,12}。)\s*(?=\S)', r'<li class="lead"><span class="lt"><strong>\1</strong>\2</span>', body)
# 太字だけの段落は小見出し（h4）にする
body = re.sub(r'<p><strong>([^<]*)</strong></p>', r'<h4>\1</h4>', body)
# 「前半① 体の不調を知る」のような部見出しは、ラベルと題名に分ける
eb = lambda m: f'{m.group(1)}<span class="eyebrow">{m.group(2)}</span>{m.group(3)}{m.group(4)}'
body = body.replace('<a href="http', '<a target="_blank" rel="noopener" href="http')

# ── ページ分割 ────────────────────────────────────────────────
# 「どこから読むか」は読者の目的で決まる。部をそのままページにする。
PAGES = [
    ('index.html',    'まず読む',     '今日の買い物に必要なことだけ'),
    ('symptoms.html', '不調別に選ぶ', '症状が決まっているとき'),
    ('how.html',      '仕組みを知る', 'なぜそうなっているのか'),
    ('notes.html',    '注意と制度',   '注意事項と、裏付けの一覧'),
]
H2 = re.compile(r'<h2 id="(h-[^"]+)">([^<]+)</h2>')
marks = [(m.start(), m.group(1), m.group(2)) for m in H2.finditer(body)]
chunks = {}
for i, (pos, hid, label) in enumerate(marks):
    end = marks[i + 1][0] if i + 1 < len(marks) else len(body)
    chunks[label] = body[pos:end]
intro = body[:marks[0][0]] + chunks.pop('この資料の読み方', '')

def sections_of(part_html):
    """そのページに入っている節の見出しを拾う"""
    return re.findall(r'<h3 id="(h-[^"]+)">([^<]+)</h3>', part_html)

def build_toc(current):
    out = ['<ul class="pagenav">']
    for f, label, note in PAGES:
        on = ' class="on"' if f == current else ''
        out.append(f'<li{on}><a href="{f}">{html.escape(label)}</a>'
                   f'<span class="note">{html.escape(note)}</span>')
        if f == current:
            secs = sections_of(chunks.get(label, ''))
            if secs:
                out.append('<ul>' + ''.join(
                    f'<li><a href="#{sid}">{html.escape(st)}</a></li>' for sid, st in secs) + '</ul>')
        out.append('</li>')
    out.append('</ul>')
    return ''.join(out)

# 1ページ目の冒頭に、4ページの案内を本文と同じ組みで置く
index_cards = '<nav class="pageindex" aria-label="ページの案内"><ul>' + ''.join(
    f'<li><a href="{f}">{html.escape(label)}</a><span>{html.escape(note)}</span></li>'
    for f, label, note in PAGES) + '</ul></nav>'

tpl = (ROOT / 'template.html').read_text(encoding='utf-8')
foot = ('<p class="doc-foot">この資料は個人の学習用のまとめです。'
        '飲む量や使ってよいかどうかは、必ず各製品の説明書と薬剤師・医師の説明で確かめてください。</p>')
# 本文の中の「#見出し」リンクは、節が別のページへ移ったぶんだけ行き先を書き足す
page_of = {}
for f, label, _ in PAGES:
    for sid, _t in sections_of(chunks.get(label, '')):
        page_of[sid] = f
for sid in re.findall(r'<h2 id="(h-[^"]+)">', intro):
    page_of[sid] = 'index.html'

def fix_links(htm, current):
    def rep(m):
        sid = m.group(1)
        tgt = page_of.get(sid)
        return f'href="#{sid}"' if (not tgt or tgt == current) else f'href="{tgt}#{sid}"'
    return re.sub(r'href="#(h-[^"]+)"', rep, htm)

for i, (f, label, note) in enumerate(PAGES):
    part = chunks.get(label, '')
    inner = (intro + index_cards + part) if f == 'index.html' else part
    inner = fix_links(inner, f)
    # 前後のページへの行き先を末尾に置く
    links = []
    if i: links.append(f'<a class="prev" href="{PAGES[i-1][0]}">← {html.escape(PAGES[i-1][1])}</a>')
    if i + 1 < len(PAGES): links.append(f'<a class="next" href="{PAGES[i+1][0]}">{html.escape(PAGES[i+1][1])} →</a>')
    if links: inner += '<nav class="pageturn">' + ''.join(links) + '</nav>'
    page = (tpl.replace('{{TOC}}', build_toc(f))
               .replace('{{BODY}}', inner)
               .replace('{{TITLE}}', html.escape(label)))
    (SITE / f).write_text(page, encoding='utf-8')
# 節がどのページにあるかを書き出す。「薬を調べる」からの解説リンクはこれを見る
import json
where = {}
for f, label, _ in PAGES:
    for sid, _t in sections_of(chunks.get(label, '')):
        where[sid] = f
for sid in re.findall(r'<h2 id="(h-[^"]+)">', intro):
    where[sid] = 'index.html'
# 節の呼び名（vocab.SECTIONS）を、実際の見出しの id に解決してから書き出す。
# 見出しを書き直すとここで止まるので、リンクが黙って切れることがない。
named = {}
for key, (heading, label) in vocab.SECTIONS.items():
    hid = slug(heading)
    if hid not in where:
        raise SystemExit(f'vocab.SECTIONS の "{key}" が指す見出し「{heading}」が doc.md にありません。'
                         f'\n見出しを変えたなら vocab.py も直してください。')
    named[key] = {'id': hid, 'label': label, 'page': where[hid]}
(SITE / 'data' / 'sections.json').write_text(
    json.dumps({'where': where, 'named': named}, ensure_ascii=False, separators=(',', ':')),
    encoding='utf-8')
print('figures:', len(used), '／ページ:', ', '.join(f for f, _, _ in PAGES),
      f'／見出しの対応 {len(where)}件（うち名前付き {len(named)}件）')
