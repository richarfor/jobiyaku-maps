"""ドキュメント（doc.md）と図（svg/）から site/index.html を作る。"""
import re, html, pathlib, markdown
ROOT = pathlib.Path(__file__).resolve().parent
SITE = ROOT.parent / 'docs'
md = (ROOT / 'doc.md').read_text(encoding='utf-8')
md = re.sub(r'^Dec 20, 2026 · @\S+\s*$', '最終更新：2026年12月21日', md, flags=re.M)
pat = re.compile(r'^\*Diagram\[(\w+)\]: (.*) \((.*)\)\*\s*$', re.M)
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
# *Widget: name* を、JavaScript が中身を入れる入れ物に置き換える
md = re.sub(r'^\*Widget: ([\w-]+)\*\s*$', lambda m: f'<div class="widget" data-widget="{m.group(1)}"></div>', md, flags=re.M)
have = {p.stem for p in (ROOT / 'svg').glob('*.svg')}
assert len(used) == len(set(used)), '図の名前が重複しています'
unused = sorted(have - set(used))
assert not unused, f'doc.md から参照されていない図: {unused}'
body = markdown.markdown(md, extensions=['tables', 'toc', 'sane_lists'], extension_configs={'toc': {'toc_depth': '2-3', 'slugify': lambda v, s: 'h-' + re.sub(r'\W+', '-', re.sub(r'^\d+\.\s*', '', v)).strip('-')}})
conv = markdown.Markdown(extensions=['toc'], extension_configs={'toc': {'toc_depth': '2-3', 'slugify': lambda v, s: 'h-' + re.sub(r'\W+', '-', re.sub(r'^\d+\.\s*', '', v)).strip('-')}})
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
part = r'((?:前半|後半)[①-⑨]?)\s+'
body = re.sub(r'(<h2 id="[^"]+">)' + part + r'([^<]+)(</h2>)', eb, body)
toc = re.sub(r'(<a href="#[^"]+">)' + part + r'([^<]+)(</a>)', eb, toc)
body = body.replace('<a href="http', '<a target="_blank" rel="noopener" href="http')
tpl = (ROOT / 'template.html').read_text(encoding='utf-8')
(SITE / 'index.html').write_text(tpl.replace('{{TOC}}', toc).replace('{{BODY}}', body), encoding='utf-8')
print('figures:', len(used))
