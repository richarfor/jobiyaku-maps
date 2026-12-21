"""PMDAの「一般用医薬品・要指導医薬品 情報検索」からユーザーが書き出したCSVを読み、
市販薬の製品名の索引（docs/data/products.json）を作る。

PMDAの添付文書は製造販売業者が著作権を持ち、無断の複製・転載・頒布と、
自動で巡回してダウンロードすることが禁じられている。
そのため、添付文書の本文は一切持たず、PMDA自身が用意しているCSV出力から、
販売名・製造販売業者と「どの検索で出てきたか」だけを取る。

使い方：
  tools/pmda_csv/ にCSVを置いて  python3 tools/make_products.py
CSVの1行目に検索条件が入っているので、成分名で検索したものか、
薬効分類で検索したものかを自動で見分ける。
"""
import csv, json, re, pathlib, sys, unicodedata

ROOT = pathlib.Path(__file__).resolve().parent
SRC  = ROOT / 'pmda_csv'
OUT  = ROOT.parent / 'docs' / 'data' / 'products.json'

def norm(s):
    """全角英数をそろえ、記号と空白を落として、名前を突き合わせやすくする"""
    s = unicodedata.normalize('NFKC', s or '')
    return re.sub(r'[\s\u3000・，,．.（）()「」『』【】\-－—–~〜/／]', '', s).lower()

COND = re.compile(r'(成分名|薬効分類|販売名（医薬品の名称）|効能・効果（適応症、症状）)\s*[:：]\s*(.+?)(?:を含む|（部分一致）|（前方一致）|$)')

def read_csv(path):
    """1ファイルを読み、(検索条件の種類, 検索語, [(販売名, 製造販売業者), ...]) を返す"""
    rows = list(csv.reader(path.read_text(encoding='utf-8-sig').splitlines()))
    kind = term = ''
    body = []
    header_seen = False
    for r in rows:
        if not r or not any(c.strip() for c in r):
            continue
        if not header_seen:
            m = COND.search('|'.join(r))
            if m and not kind:
                kind, term = m.group(1), m.group(2).strip().rstrip('/ ').strip()
            if r[0].strip() == '販売名':
                header_seen = True
            continue
        if len(r) >= 2 and r[0].strip():
            body.append((r[0].strip(), r[1].strip()))
    return kind, term, body

def main():
    files = sorted(SRC.glob('*.csv')) if SRC.is_dir() else []
    if not files:
        print(f'CSVがありません：{SRC} に置いてください'); return 1
    prods = {}   # 正規化した販売名 -> レコード
    ing_set, cls_set = [], []
    for f in files:
        kind, term, body = read_csv(f)
        if kind == '成分名' and term not in ing_set: ing_set.append(term)
        if kind == '薬効分類' and term not in cls_set: cls_set.append(term)
        for name, maker in body:
            k = norm(name)
            r = prods.setdefault(k, {'name': name, 'maker': maker, 'ing': [], 'cls': []})
            if kind == '成分名' and term not in r['ing']: r['ing'].append(term)
            if kind == '薬効分類' and term not in r['cls']: r['cls'].append(term)
        print(f'{f.name}: {kind or "条件不明"}={term or "-"} / {len(body)}件')

    items = sorted(prods.values(), key=lambda r: r['name'])
    data = {
        'source': 'PMDA 一般用医薬品・要指導医薬品 情報検索（検索結果のCSV出力）',
        'note': '販売名と製造販売業者のみ。添付文書の本文は含みません。',
        'ingredients': ing_set, 'classes': cls_set,
        'products': [[r['name'], r['maker'],
                      [ing_set.index(x) for x in r['ing']],
                      [cls_set.index(x) for x in r['cls']]] for r in items],
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(f'→ {OUT.relative_to(ROOT.parent)}  製品{len(items)}件／成分{len(ing_set)}／分類{len(cls_set)}')
    return 0

if __name__ == '__main__':
    sys.exit(main())
