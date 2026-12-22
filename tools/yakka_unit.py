"""処方薬の薬価から「成分1mgあたりの単価」を出す。

市販薬の中身を、国が値段を決めている世界の金額に置き換えるために使う。
単味（1成分だけ）の品目に限り、そのうち最も安いものを採る。
配合剤は、値段をどの成分に割り振るか決められないので除く。
"""
import re, unicodedata

def nz(s): return unicodedata.normalize('NFKC', s or '')
def base(s): return re.sub(r'^(dl|d|l|dextro|levo)-', '', nz(s), flags=re.I)

def per_mg(spec, price):
    """規格と薬価から1mgあたりの円を出す。出せなければ None。
       '200mg1錠' / '10%1g' / '1g' / '10g' の形に対応する。"""
    s, p = nz(spec), float(price)
    m = re.match(r'^([\d.]+)\s*(mg|g|μg)\s*1\s*(錠|カプセル|包|個|g|mL)', s)
    if m:
        v, u = float(m.group(1)), m.group(2)
        mg = v * 1000 if u == 'g' else v / 1000 if u == 'μg' else v
        return p / mg if mg else None
    m = re.match(r'^([\d.]+)\s*%\s*([\d.]+)?\s*(g|mL)', s)
    if m:
        mg = float(m.group(1)) * 10 * float(m.group(2) or 1)
        return p / mg if mg else None
    m = re.match(r'^([\d.]+)\s*(g|mL)$', s)
    if m:
        return p / (float(m.group(1)) * 1000)
    return None

def build(rows):
    """薬価リストから {成分名の正規形: (1mgあたりの円, 品名, 規格)} を作る"""
    out = {}
    for r in rows:
        n = base(r[2])
        if '・' in n or '配合' in n:   # 配合剤は除く
            continue
        v = per_mg(r[3], r[4])
        if not v:
            continue
        if n not in out or v < out[n][0]:
            out[n] = (v, r[1], r[3])
    return out

def lookup(table, name):
    """成分名から単価を引く。塩や水和物の付いた名前にも前方一致で当てる。"""
    k = base(name)
    if k in table: return table[k]
    best = None
    for n, v in table.items():
        if n.startswith(k) and (best is None or v[0] < best[0]):
            best = v
    return best

MG = re.compile(r'([\d.]+)\s*(mg|g)')
def dose_mg(text):
    """「900mg」「5g」などの1日最大分量をmgに直す"""
    m = MG.match(nz(text or ''))
    if not m: return None
    return float(m.group(1)) * (1000 if m.group(2) == 'g' else 1)
