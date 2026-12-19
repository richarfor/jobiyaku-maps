"""ドキュメント（doc.md）と図（svg/）から site/index.html を作る。"""
import re, html, pathlib, markdown
ROOT = pathlib.Path(__file__).resolve().parent
SITE = ROOT.parent / 'docs'
md = (ROOT / 'doc.md').read_text(encoding='utf-8')
md = re.sub(r'^Dec 20, 2026 · @\S+\s*$', '最終更新：2026年12月20日', md, flags=re.M)
svgs = sorted((ROOT / 'svg').glob('w*.svg'))
pat = re.compile(r'^\*Diagram: (.*) \((.*)\)\*\s*$', re.M)
count = [0]
def fig(m):
    i = count[0]; count[0] += 1
    svg = svgs[i].read_text(encoding='utf-8')
    return f'\n<figure class="dia">{svg}<figcaption>{html.escape(m.group(2))}</figcaption></figure>\n'
md = pat.sub(fig, md)
assert count[0] == len(svgs), (count[0], len(svgs))
body = markdown.markdown(md, extensions=['tables', 'toc', 'sane_lists'], extension_configs={'toc': {'toc_depth': '2-3', 'slugify': lambda v, s: 'h-' + re.sub(r'\W+', '-', v).strip('-')}})
conv = markdown.Markdown(extensions=['toc'], extension_configs={'toc': {'toc_depth': '2-3', 'slugify': lambda v, s: 'h-' + re.sub(r'\W+', '-', v).strip('-')}})
conv.convert(md); toc = conv.toc
body = re.sub(r'<table>', '<div class="tw"><table>', body).replace('</table>', '</table></div>')
body = body.replace('<a href="http', '<a target="_blank" rel="noopener" href="http')
tpl = (ROOT / 'template.html').read_text(encoding='utf-8')
(SITE / 'index.html').write_text(tpl.replace('{{TOC}}', toc).replace('{{BODY}}', body), encoding='utf-8')
print('figures:', count[0])
