#!/bin/sh
# 全部を正しい順序で作り直す。1つでも失敗したらそこで止める。
# ① 成分辞書 → ② 市販薬の索引 → ③ チートシートと図 → ④ 会社の地図 → ⑤ ページ
set -e
cd "$(dirname "$0")/.."
python3 tools/make_ingredients.py
python3 tools/make_products.py
python3 tools/make_cheatsheet.py
python3 tools/make_makers.py
python3 tools/switch_otc.py
cd tools && python3 build_site.py
