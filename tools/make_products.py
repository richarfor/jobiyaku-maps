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

# 検索条件の行は「薬効分類（医薬品の種類）：かぜ薬（内用）　/　成分名: クロルフェニラミンを含む　/」
# のように、条件を「/」で区切って並べる。1行に複数の条件が入るので、全部拾う。
COND = re.compile(r'(成分名|薬効分類(?:（医薬品の種類）)?|販売名（医薬品の名称）)\s*[:：]\s*(.+?)(?:を含む|（部分一致）|（前方一致）|\s*$)')

def read_csv(path):
    """1ファイルを読み、({条件の種類: 検索語}, [(販売名, 製造販売業者), ...]) を返す"""
    rows = list(csv.reader(path.read_text(encoding='utf-8-sig').splitlines()))
    cond, body, header_seen = {}, [], False
    for r in rows:
        if not r or not any(c.strip() for c in r):
            continue
        if not header_seen:
            for part in '|'.join(r).split('/'):
                m = COND.search(part)
                if m:
                    k = '薬効分類' if m.group(1).startswith('薬効分類') else m.group(1)
                    v = m.group(2).strip().rstrip('/ ').strip()
                    if v: cond.setdefault(k, v)
            if r[0].strip() == '販売名':
                header_seen = True
            continue
        if len(r) >= 2 and r[0].strip():
            body.append((r[0].strip(), r[1].strip()))
    return cond, body

# ユーザーが自分でまとめた1枚のCSVも読む。
# 列：分類, 検索成分名, 取得時の分割条件, 販売名, 製造販売業者等, ...
# 「取得時の分割条件」にリスク区分が入っている行からは、その製品の実際の区分が分かる。
RISK = {'要指導医薬品': 'Y', '第１類医薬品': 'S', '第1類医薬品': 'S',
        '第「２」類医薬品': 'A', '第「2」類医薬品': 'A',
        '第２類医薬品': 'B', '第2類医薬品': 'B', '第３類医薬品': 'C', '第3類医薬品': 'C'}

def read_merged(path):
    """まとめ済みCSVを読み、[(成分, 薬効分類, 販売名, 製造販売業者, 実際のリスク区分)] を返す"""
    rows = list(csv.DictReader(path.read_text(encoding='utf-8-sig').splitlines()))
    if not rows or '検索成分名' not in rows[0] or '販売名' not in rows[0]:
        return None
    out = []
    for r in rows:
        name = (r.get('販売名') or '').strip()
        if not name: continue
        cond = (r.get('取得時の分割条件') or '').strip()
        out.append(((r.get('検索成分名') or '').strip(), (r.get('分類') or '').strip(),
                    name, (r.get('製造販売業者等') or '').strip(), RISK.get(cond, '')))
    return out

def main():
    files = sorted(SRC.glob('*.csv')) if SRC.is_dir() else []
    if not files:
        print(f'CSVがありません：{SRC} に置いてください'); return 1
    prods = {}   # 正規化した販売名 -> レコード
    ing_set, cls_set = [], []
    for f in files:
        merged = read_merged(f)
        if merged is not None:
            for ing, grp, name, maker, rtier in merged:
                if ing and ing not in ing_set: ing_set.append(ing)
                k = norm(name)
                r = prods.setdefault(k, {'name': name, 'maker': maker, 'ing': [], 'cls': [], 'rtier': ''})
                if ing and ing not in r['ing']: r['ing'].append(ing)
                if rtier and not r['rtier']: r['rtier'] = rtier
            got = len({m[2] for m in merged})
            print(f'{f.name}: まとめ済みCSV / {len(merged)}行・製品{got}件・成分{len({m[0] for m in merged})}種')
            continue
        cond, body = read_csv(f)
        ing, cls = cond.get('成分名', ''), cond.get('薬効分類', '')
        if ing and ing not in ing_set: ing_set.append(ing)
        if cls and cls not in cls_set: cls_set.append(cls)
        for name, maker in body:
            k = norm(name)
            r = prods.setdefault(k, {'name': name, 'maker': maker, 'ing': [], 'cls': [], 'rtier': ''})
            if ing and ing not in r['ing']: r['ing'].append(ing)
            if cls and cls not in r['cls']: r['cls'].append(cls)
        label = '／'.join(f'{k}={v}' for k, v in cond.items()) or '条件不明'
        print(f'{f.name}: {label} / {len(body)}件')
        if len(body) >= 1000:
            print(f'  ※1000件に達しています。PMDA側の上限なので、薬効分類を足して分けて出し直してください。')

    items = sorted(prods.values(), key=lambda r: r['name'])
    data = {
        'source': 'PMDA 一般用医薬品・要指導医薬品 情報検索（検索結果のCSV出力）',
        'note': '販売名と製造販売業者のみ。添付文書の本文は含みません。',
        'ingredients': ing_set, 'classes': cls_set,
        'products': [[r['name'], r['maker'],
                      [ing_set.index(x) for x in r['ing']],
                      [cls_set.index(x) for x in r['cls']],
                      r.get('rtier', '')] for r in items],
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    nr = sum(1 for r in items if r.get('rtier'))
    print(f'→ {OUT.relative_to(ROOT.parent)}  製品{len(items)}件／成分{len(ing_set)}／分類{len(cls_set)}'
          f'／実際のリスク区分が分かる製品{nr}件')
    return 0

if __name__ == '__main__':
    sys.exit(main())
