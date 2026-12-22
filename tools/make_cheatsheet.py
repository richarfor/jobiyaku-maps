"""チートシート（棚ごとの成分一覧）を doc.md に差し込む形で書き出す。

棚の中での「中身の値段」は、その成分を承認基準の1日最大分量でそろえ、
同じ成分の処方薬（単味）のうち最も安いものの薬価で1日分に換算した金額。
成分どうしの効き目を比べる数字ではなく、同じ棚の中での中身の厚みを見るための数字。
"""
import json, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import yakka_unit

ROOT = pathlib.Path(__file__).resolve().parent
D = json.loads((ROOT.parent / 'docs' / 'data' / 'ingredients.json').read_text(encoding='utf-8'))
YK = ROOT.parent / 'docs' / 'data' / 'yakka.json'
PR = ROOT.parent / 'docs' / 'data' / 'products.json'
TIER = {'Y': '要指導', 'S': '確認S', 'A': '確認A', 'B': '確認B', 'C': '確認C', 'rx': '処方のみ'}

unit = yakka_unit.build(json.loads(YK.read_text(encoding='utf-8'))['rows']) if YK.exists() else {}
byname = {i['name']: i for i in D['ingredients']}
# 製品索引に出てきた成分を「棚で実際に見かけるもの」とみなす
seen = set(json.loads(PR.read_text(encoding='utf-8'))['ingredients']) if PR.exists() else set()
ALIAS = {'グリチルリチン酸': 'グリチルリチン酸二カリウム'}

def yen_per_day(i):
    d = yakka_unit.dose_mg(i['max1d'])
    u = yakka_unit.lookup(unit, i['name'])
    return round(d * u[0], 1) if (d and u) else None

rows = []
for n in sorted(seen):
    i = byname.get(ALIAS.get(n, n))
    if i: rows.append((n, i, yen_per_day(i)))

# 棚（比較グループ）ごとにまとめる
groups = []
for k, g in D['compare'].items():
    mem = [r for r in rows if r[0] in g['members'] or r[1]['name'] in g['members']]
    if mem: groups.append((g['short'], g['title'], mem))
inshelf = {r[0] for _, _, m in groups for r in m}
rest = [r for r in rows if r[0] not in inshelf]
if rest: groups.append(('そのほか', 'どの棚にも入れていない成分', rest))

out = []
for short, title, mem in groups:
    ys = sorted(y for _, _, y in mem if y is not None)
    def pos(y):
        if y is None or len(ys) < 3: return '―'
        lo, hi = ys[len(ys) // 3], ys[len(ys) * 2 // 3]
        return '安い' if y < lo else ('高い' if y >= hi else '中くらい')
    out.append(f'**{short}**（{title}）\n')
    out.append('| 成分 | 確認レベル | 1日に使える上限 | 中身の値段（1日分） | 棚の中での位置 |')
    out.append('| --- | --- | --- | --- | --- |')
    for n, i, y in sorted(mem, key=lambda r: (-(r[2] or -1), r[0])):
        mx = i['max1d'] or ('基準の対象外' if '対象外' in (i['std'] or '') else '―')
        out.append(f'| {n} | {TIER.get(i["tier"], i["tier"])}'
                   + (f'※{i["tiercond"]}' if i['tiercond'] else '')
                   + f' | {mx} | ' + (f'約{y}円' if y is not None else '―')
                   + f' | {pos(y)} |')
    out.append('')
(ROOT / 'cheatsheet.md').write_text('\n'.join(out), encoding='utf-8')
print(f'チートシート：{len(rows)}成分／{len(groups)}棚')
