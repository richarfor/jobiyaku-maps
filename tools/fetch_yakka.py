"""厚生労働省の「薬価基準収載品目リスト」（Excel）を取得し、site/data/yakka.json を作る。

使い方:
  python tools/fetch_yakka.py                # 厚労省のページから最新のExcelを探して取得
  python tools/fetch_yakka.py --files a.xlsx b.xlsx   # 手元にダウンロードしたExcelから作る
  YAKKA_PAGE_URL=<リストのページURL> python tools/fetch_yakka.py  # ページを指定する
"""
import argparse, io, json, os, re, sys, datetime, pathlib, urllib.parse
import openpyxl

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'docs' / 'data' / 'yakka.json'
INDEX = 'https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000078916.html'
UA = {'User-Agent': 'Mozilla/5.0 (personal study site; contact via GitHub)'}

KINDS = {'1': '内用薬', '2': '注射薬', '3': '外用薬', '4': '歯科用薬剤'}

def get(url):
    import requests
    r = requests.get(url, headers=UA, timeout=120)
    r.raise_for_status()
    return r

def find_list_page():
    """厚労省の案内ページから、いちばん新しい「薬価基準収載品目リスト」のページを探す。"""
    if os.environ.get('YAKKA_PAGE_URL'):
        return os.environ['YAKKA_PAGE_URL']
    h = get(INDEX); h.encoding = h.apparent_encoding
    cands = sorted(set(re.findall(r'href="([^"]*/topics/(\d{4})/\d{2}/tp\d{8}-01\.html)"', h.text)), key=lambda x: x[1], reverse=True)
    if not cands:
        sys.exit('リストのページが見つかりませんでした。YAKKA_PAGE_URL に、厚労省の「薬価基準収載品目リスト」のページのURLを指定してください。')
    page = urllib.parse.urljoin(INDEX, cands[0][0])
    print('list page:', page)
    return page

def download_excels(page):
    """リンクの文字は「Excel」だけなので、ファイル名の末尾（-01_01〜-01_04）で区分を見分ける。
    _01_01=内用薬、_01_02=注射薬、_01_03=外用薬、_01_04=歯科用薬剤。_05 と _06 は別の資料なので使わない。"""
    h = get(page); h.encoding = h.apparent_encoding
    found, seen = [], set()
    for href, n in re.findall(r'href="([^"]*-01_0([1-4])\.xlsx)"', h.text):
        if n in seen:
            continue
        seen.add(n)
        url = urllib.parse.urljoin(page, href)
        print('download:', KINDS[n], url)
        found.append((KINDS[n] + '_' + url.rsplit('/', 1)[-1], get(url).content))
    if not found:
        sys.exit('Excelのリンクが見つかりませんでした。ページの構成が変わった可能性があります。--files で手元のファイルを指定してください。')
    return page, found

def parse(name, data):
    wb = openpyxl.load_workbook(io.BytesIO(data), read_only=True, data_only=True)
    kind = next((k for k in ('内用薬', '注射薬', '外用薬', '歯科用薬剤') if k in name), '')
    rows = []
    for ws in wb.worksheets:
        head = None
        for r in ws.iter_rows(values_only=True):
            cells = ['' if c is None else str(c).strip() for c in r]
            if head is None:
                if any('成分名' in c for c in cells) and any('品名' in c for c in cells):
                    head = cells
                    col = lambda key: next((i for i, c in enumerate(head) if key in c), None)
                    ic, iing, ispec, iname = col('コード'), col('成分名'), col('規格'), col('品名')
                    iprice = next((i for i, c in enumerate(head) if c == '薬価'), next((i for i, c in enumerate(head) if '薬価' in c and 'コード' not in c and '基準' not in c), None))
                    ikind = col('区分')
                continue
            if iname is None or len(cells) <= iname or not cells[iname]:
                continue
            code = cells[ic] if ic is not None else ''
            if not re.match(r'^\d{4}', code):
                continue
            price = cells[iprice] if iprice is not None and len(cells) > iprice else ''
            k = kind or (cells[ikind] if ikind is not None and len(cells) > ikind else '')
            rows.append([code, cells[iname], cells[iing], cells[ispec] if ispec is not None else '', price, k])
    if not rows:
        print('  見出し行（成分名・品名）が見つかりませんでした。先頭の行:', file=sys.stderr)
        for ws in wb.worksheets[:1]:
            for i, r in enumerate(ws.iter_rows(values_only=True)):
                print('   ', r, file=sys.stderr)
                if i > 6: break
    return rows

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--files', nargs='*')
    a = ap.parse_args()
    if a.files:
        src = 'local files'; files = [(pathlib.Path(f).name, pathlib.Path(f).read_bytes()) for f in a.files]
    else:
        src, files = download_excels(find_list_page())
    rows = []
    for n, d in files:
        part = parse(n, d); print(n, len(part)); rows += part
    if not rows:
        sys.exit('行を読み取れませんでした。Excelの列名が変わった可能性があります。')
    OUT.parent.mkdir(parents=True, exist_ok=True)
    meta = {'source': src, 'source_date': datetime.date.today().isoformat() + ' 取得', 'count': len(rows)}
    OUT.write_text(json.dumps({'meta': meta, 'rows': rows}, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print('wrote', OUT, len(rows))

if __name__ == '__main__':
    main()
