# 常備薬マップ（個人用）

市販薬・処方薬を体系的に理解するための解説ページと、手元の薬をその解説の基準（確認レベル・中身・狙い撃ち度）で調べるページです。GitHub Pages で公開します。

## ファイル構成

| 場所 | 中身 |
| --- | --- |
| `docs/index.html`, `docs/style.css`, `docs/site.js` | 解説ページ（図36点入り）。`site.js` は目次の強調、狭い画面での目次の開閉、図の拡大表示 |
| `docs/yakka.js` | 薬価データを読んで計算する共通部分（解説ページと「薬を調べる」の両方で使う） |
| `docs/price.js` | 解説ページの「値段を確かめる道具」。`yakka.json` がなければ、その旨を表示するだけ |
| `docs/lookup.html`, `docs/lookup.js`, `docs/lookup.css` | 薬を調べるページ（名前で調べる／箱の成分から調べる／並べて確かめる） |
| `docs/cabinet.html` | 旧ページ。`lookup.html` に移動するだけ |
| `docs/data/ingredients.json` | 成分辞書（113成分。確認レベル・体の領域・印・市販例・処方薬名） |
| `docs/data/yakka.json` | 厚労省の薬価基準収載品目リストを変換したデータ（GitHub Actions が作る） |
| `tools/fetch_yakka.py` | 薬価リストのExcelを取得して `yakka.json` を作るスクリプト |
| `tools/official.py` | 国の区分リスト。確認レベルの判定 |
| `tools/make_ingredients.py` | 成分辞書を作り直すスクリプト（成分を足すときはここを編集） |
| `tools/build_site.py` | `tools/doc.md` と `tools/svg/` から `docs/index.html` を作り直すスクリプト |

## 公開の手順

1. GitHub で新しいリポジトリを作り、このフォルダの中身をすべて push する。
2. リポジトリの Settings → Pages で、Source を「Deploy from a branch」、Branch を `main`、フォルダを `/docs` にして保存する。
3. Actions タブで「薬価リストを更新」を選び、「Run workflow」を押す。成功すると `docs/data/yakka.json` が追加され、以後は毎月2日に自動で更新される。

書き込みの権限は、ワークフローの設定ファイル（`.github/workflows/update-yakka.yml`）の中で、このワークフローだけに与えています。リポジトリ全体の「Workflow permissions」は初期設定（読み取りのみ）のままで構いません。

自動取得がうまくいかないとき（厚労省のページ構成が変わったときなど）は、厚労省の「薬価基準収載品目リスト」のページからExcelを手動でダウンロードし、次のように変換して push する。

```
pip install openpyxl requests
python tools/fetch_yakka.py --files 内用薬.xlsx 外用薬.xlsx 注射薬.xlsx
```

## 注意

- 無料プランの GitHub Pages では、リポジトリとページは誰でも見られる状態になります。ページには `noindex` を付けていますが、URLを知っている人は閲覧できます。
- 「薬を調べる」ページに入力した内容は、どこにも送信・保存されません。ページを閉じると消えます。
- 確認レベル（S〜C）は市販薬のリスク区分をそのまま言い換えた呼び方です。区分は見直されることがあるので、箱の表示を最終的な正解としてください。

## 確認レベルの決め方

確認レベルS〜Cは手で書いていません。`tools/official.py` が、厚生労働省の一般用医薬品の区分リスト
（別紙1＝第一類、別紙2＝第二類と指定第二類）を持っていて、成分名から機械的に決めます。
どのリストにも載っていない市販の成分は第3類とします。条件つきの指定（「睡眠改善薬に限る」など）は
条件の文言ごと保持し、画面では「※」と但し書きで出します。

区分リストが改正されたら、`tools/official.py` の RISK1 / RISK2S / RISK2 を更新して
`python3 tools/make_ingredients.py` を実行し直してください。

## 市販薬の製品名について

この資料は製品名のデータを持ちません。PMDAの添付文書は製造販売業者が著作権を持ち、無断の複製・転載・頒布と
自動巡回によるダウンロードが禁じられているためです。かわりに「薬を調べる」から PMDA の
一般用医薬品・要指導医薬品 情報検索へ渡し、成分・分量の欄を読んで戻ってくる導線を用意しています。
