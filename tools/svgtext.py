# -*- coding: utf-8 -*-
"""自動生成するSVGの図で使う、文字まわりの共通処理。

図ごとに折り返しを書いていたせいで、スマートフォン用の幅で文字がはみ出していた。
幅の見積もりと折り返しはここだけに置き、各図はこれを呼ぶ。
"""

def esc(t):
    return (t or '').replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')

def chw(c, fs):
    """1文字の幅の見積もり。和文は文字サイズと同じ、英数字は約0.58倍。"""
    return fs * (0.58 if c.isascii() and c.isprintable() else 1)

def textw(t, fs):
    return sum(chw(c, fs) for c in t or '')

NOHEAD = '、。）」』，．・ー〜！？％)]：:'

def wrap(t, maxw, fs):
    """maxw に収まる行に折る。行頭に来てはいけない文字は前の行に残す。"""
    out, cur, acc = [], '', 0.0
    for c in str(t or ''):
        if acc + chw(c, fs) > maxw and cur and c not in NOHEAD:
            out.append(cur); cur, acc = '', 0.0
        cur += c; acc += chw(c, fs)
    if cur: out.append(cur)
    return out or ['']

def lines(t, x, y, maxw, fs, lh=None, fill='var(--cds-text-secondary)', fw=None, anchor=None):
    """折り返した <text> を並べて返す。(svg文字列, 使った高さ) を返す。"""
    lh = lh or fs * 1.3
    rows = wrap(t, maxw, fs)
    out = ''.join(
        f'<text x="{x}" y="{y + i * lh:.1f}" font-size="{fs}"'
        + (f' font-weight="{fw}"' if fw else '')
        + (f' text-anchor="{anchor}"' if anchor else '')
        + f' fill="{fill}">{esc(r)}</text>' for i, r in enumerate(rows))
    return out, lh * len(rows)
