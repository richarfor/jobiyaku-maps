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
import vocab
import csv, json, re, pathlib, sys, unicodedata
import yakka_unit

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
RISK = vocab.LEGAL          # 法律上の区分名 → 確認レベル（定義は vocab.py）
# 甘草（カンゾウ）とその成分グリチルリチン酸は、飲み薬で重なると偽アルドステロン症の原因になる。
# 外用薬は関係が薄いので、薬効分類で絞って取った行だけを飲み薬と見なす。
KANZO = {'カンゾウ', 'グリチルリチン酸'}

def parse_cond(text):
    """検索条件の文字列から {薬効分類, リスク区分, 剤形, 検索語} を取り出す"""
    out = {}
    for part in re.split(r'[／/]', text or ''):
        m = re.match(r'\s*(薬効分類|リスク区分|剤形|検索語)\s*[:：]\s*(.+?)\s*$', part)
        if m: out[m.group(1)] = m.group(2)
    return out

def read_merged(path):
    """まとめ済みCSVを読む。列は 分類 / 検索成分名 / 検索条件 / 販売名 / 製造販売業者等。
       「取得時の分割条件」という古い列名にも対応する。"""
    rows = list(csv.DictReader(path.read_text(encoding='utf-8-sig').splitlines()))
    if not rows or '検索成分名' not in rows[0] or '販売名' not in rows[0]:
        return None
    ckey = '検索条件' if '検索条件' in rows[0] else '取得時の分割条件'
    out = []
    for r in rows:
        name = (r.get('販売名') or '').strip()
        if not name: continue
        c = parse_cond(r.get(ckey) or '')
        out.append({
            'ing':   (r.get('検索成分名') or '').strip(),
            'maker': (r.get('製造販売業者等') or '').strip(),
            'name':  name,
            'cls':   c.get('薬効分類', ''),
            'rtier': RISK.get(c.get('リスク区分', ''), ''),
            'term':  c.get('検索語', ''),
        })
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
            for m in merged:
                ing, cls = m['ing'], m['cls']
                if ing and ing not in ing_set: ing_set.append(ing)
                if cls and cls not in cls_set: cls_set.append(cls)
                k = norm(m['name'])
                r = prods.setdefault(k, {'name': m['name'], 'maker': m['maker'],
                                         'ing': [], 'cls': [], 'rtier': '', 'flags': set(), 'warn': set()})
                if ing and ing not in r['ing']: r['ing'].append(ing)
                if cls and cls not in r['cls']: r['cls'].append(cls)
                if m['rtier'] and not r['rtier']: r['rtier'] = m['rtier']
                # 甘草由来の印は、薬効分類で絞って取った行（＝飲み薬）だけに立てる
                if ing in KANZO and cls: r['flags'].add('kanzo')
                if ing == 'マオウ': r['flags'].add('maou')
                if '漢方' in cls: r['flags'].add('kampo')
                # ビタミンB1は部分一致でB12を拾いうる。化学名で裏が取れない製品は印を付ける
                if ing == 'ビタミンB1':
                    r['warn'].add('b1' if 'チアミン' in m['term'] else 'b1?')
            print(f"{f.name}: まとめ済みCSV / {len(merged)}行・製品{len({m['name'] for m in merged})}件"
                  f"・成分{len({m['ing'] for m in merged})}種")
            continue
        cond, body = read_csv(f)
        ing, cls = cond.get('成分名', ''), cond.get('薬効分類', '')
        if ing and ing not in ing_set: ing_set.append(ing)
        if cls and cls not in cls_set: cls_set.append(cls)
        for name, maker in body:
            k = norm(name)
            r = prods.setdefault(k, {'name': name, 'maker': maker, 'ing': [], 'cls': [], 'rtier': '', 'flags': set(), 'warn': set()})
            if ing and ing not in r['ing']: r['ing'].append(ing)
            if cls and cls not in r['cls']: r['cls'].append(cls)
        label = '／'.join(f'{k}={v}' for k, v in cond.items()) or '条件不明'
        print(f'{f.name}: {label} / {len(body)}件')
        if len(body) >= 1000:
            print(f'  ※1000件に達しています。PMDA側の上限なので、薬効分類を足して分けて出し直してください。')

    # 中身を処方の薬価に換算する（できる範囲で）
    yk = ROOT.parent / 'docs' / 'data' / 'yakka.json'
    ing_json = ROOT.parent / 'docs' / 'data' / 'ingredients.json'
    unit, dose = {}, {}
    if yk.exists() and ing_json.exists():
        unit = yakka_unit.build(json.loads(yk.read_text(encoding='utf-8'))['rows'])
        ID = json.loads(ing_json.read_text(encoding='utf-8'))
        alias = {}
        for i in ID['ingredients']:
            for a in [i['name']] + list(i.get('alias') or []):
                alias[yakka_unit.base(a)] = i
        for n in ing_set:
            i = alias.get(yakka_unit.base(n))
            d = yakka_unit.dose_mg(i['max1d']) if i else None
            u = yakka_unit.lookup(unit, n)
            if d and u: dose[n] = (d, u[0], u[1])
        print(f'中身の処方換算：{len(dose)}/{len(ing_set)}成分で単価と1日量がそろいました')
    for r in prods.values():
        # チアミンで裏が取れなかったビタミンB1は、B12の可能性を残す
        if 'b1?' in r['warn'] and 'b1' not in r['warn']: r['flags'].add('b1-unsure')
        yen, got, ng = 0.0, 0, []
        for n in r['ing']:
            if n in dose:
                yen += dose[n][0] * dose[n][1]; got += 1
            else:
                ng.append(n)
        r['yen'] = round(yen, 1) if got else None
        r['ycov'] = [got, len(r['ing'])]
    if not any(r.get("yen") is not None for r in prods.values()):
        raise SystemExit('docs/data/yakka.json がありません（または読めません）。\n'
                         '薬価が無いと「中身の処方換算」が全部 null になるので、ここで止めます。\n'
                         'GitHub の Actions で薬価を取ってから、もう一度動かしてください。')

    items = sorted(prods.values(), key=lambda r: r['name'])
    data = {
        'source': 'PMDA 一般用医薬品・要指導医薬品 情報検索（検索結果のCSV出力）',
        'note': '販売名と製造販売業者のみ。添付文書の本文は含みません。',
        'ingredients': ing_set, 'classes': cls_set,
        'yakka_note': '中身の処方換算額は、各成分を国の承認基準の1日最大分量でそろえ、'
                      '同じ成分の処方薬（単味）のうち最も安いものの薬価で計算した1日分の金額です。'
                      '実際の配合量は箱の添付文書にしかないため、全製品を同じ条件でそろえた比較になります。',
        'products': [[r['name'], r['maker'],
                      [ing_set.index(x) for x in r['ing']],
                      [cls_set.index(x) for x in r['cls']],
                      r.get('rtier', ''), r.get('yen'), r.get('ycov'),
                      sorted(r.get('flags') or [])] for r in items],
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    import collections as _c
    fc = _c.Counter(f for r in items for f in (r.get('flags') or []))
    print('印:', dict(fc))
    nr = sum(1 for r in items if r.get('rtier'))
    print(f'→ {OUT.relative_to(ROOT.parent)}  製品{len(items)}件／成分{len(ing_set)}／分類{len(cls_set)}'
          f'／実際のリスク区分が分かる製品{nr}件')
    return 0

if __name__ == '__main__':
    sys.exit(main())
