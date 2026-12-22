'use strict';
// ---- 薬効分類（日本標準商品分類番号の上3桁）→ 体の領域 ----
const CLASS3 = {
  '111':['brain','全身麻酔剤'],'112':['brain','催眠鎮静剤・抗不安剤'],'113':['brain','抗てんかん剤'],'114':['pain','解熱鎮痛消炎剤'],'116':['brain','抗パーキンソン剤'],'117':['brain','精神神経用剤'],'119':['brain','その他の中枢神経系用薬'],
  '121':['other','局所麻酔剤'],'122':['muscle','骨格筋弛緩剤'],'124':['stomach','鎮けい剤'],'131':['nose','眼科用剤'],'132':['nose','耳鼻科用剤'],'133':['nose','鎮暈剤（めまい・酔い止め）'],
  '211':['heart','強心剤'],'212':['heart','不整脈用剤'],'213':['heart','利尿剤'],'214':['heart','血圧降下剤'],'217':['heart','血管拡張剤'],'218':['heart','高脂血症用剤'],'219':['heart','その他の循環器官用薬'],
  '222':['lung','鎮咳剤'],'223':['lung','去たん剤'],'224':['lung','鎮咳去たん剤'],'225':['lung','気管支拡張剤'],'229':['lung','その他の呼吸器官用薬'],
  '231':['gut','止しゃ剤・整腸剤'],'232':['stomach','消化性潰瘍用剤'],'233':['stomach','健胃消化剤'],'234':['stomach','制酸剤'],'235':['gut','下剤・浣腸剤'],'236':['gut','利胆剤'],'239':['stomach','その他の消化器官用薬'],
  '241':['hormone','脳下垂体ホルモン剤'],'243':['hormone','甲状腺・副甲状腺ホルモン剤'],'245':['hormone','副腎ホルモン剤'],'247':['hormone','卵胞・黄体ホルモン剤'],'249':['hormone','その他のホルモン剤'],
  '255':['urinary','痔疾用剤'],'259':['urinary','その他の泌尿生殖器官及び肛門用薬'],
  '261':['skin','外皮用殺菌消毒剤'],'263':['skin','化膿性疾患用剤'],'264':['skin','鎮痛・鎮痒・収れん・消炎剤（湿布・ステロイド外用など）'],'265':['skin','寄生性皮ふ疾患用剤（水虫など）'],'269':['skin','その他の外皮用薬'],
  '311':['vitamin','ビタミンA・D剤'],'313':['vitamin','ビタミンB剤'],'317':['vitamin','混合ビタミン剤'],'321':['vitamin','カルシウム剤'],'322':['vitamin','無機質製剤'],'325':['vitamin','たん白アミノ酸製剤'],
  '332':['heart','止血剤'],'333':['heart','血液凝固阻止剤'],'339':['heart','その他の血液・体液用薬'],
  '392':['other','解毒剤'],'394':['heart','痛風治療剤'],'395':['other','酵素製剤'],'396':['heart','糖尿病用剤'],'399':['hormone','他に分類されない代謝性医薬品'],
  '421':['hormone','アルキル化剤'],'422':['hormone','代謝拮抗剤'],'423':['hormone','抗腫瘍性抗生物質製剤'],'424':['hormone','抗腫瘍性植物成分製剤'],'429':['hormone','その他の腫瘍用薬'],
  '441':['nose','抗ヒスタミン剤'],'449':['nose','その他のアレルギー用薬'],
  '520':['kampo','漢方製剤'],'510':['kampo','生薬'],
  '611':['infection','抗生物質（グラム陽性菌）'],'612':['infection','抗生物質（グラム陰性菌）'],'613':['infection','抗生物質（グラム陽性・陰性菌）'],'614':['infection','抗生物質（グラム陽性菌・マイコプラズマ）'],'615':['infection','抗生物質（リケッチア・クラミジアなど）'],'617':['infection','抗生物質（カビ）'],
  '621':['infection','サルファ剤'],'622':['infection','抗結核剤'],'624':['infection','合成抗菌剤'],'625':['infection','抗ウイルス剤'],'629':['infection','その他の化学療法剤'],'631':['infection','ワクチン類'],'634':['hormone','血液製剤類'],'639':['hormone','その他の生物学的製剤'],
  '811':['pain','あへんアルカロイド系麻薬'],'821':['pain','合成麻薬'],
};
const CLASS2 = {'11':'brain','12':'other','13':'nose','21':'heart','22':'lung','23':'stomach','24':'hormone','25':'urinary','26':'skin','27':'other','31':'vitamin','32':'vitamin','33':'heart','39':'heart','42':'hormone','44':'nose','52':'kampo','61':'infection','62':'infection','63':'hormone','81':'pain','82':'pain'};
// 領域の並びは辞書（ingredients.json の areas）の順そのもの。ここでは持たない。
let AREA_ORDER = [];

// ---- 解説ページの節（index.html の見出しID） ----
// 節へのリンクは、ビルド時に doc.md の見出しと突き合わせて data/sections.json に書き出している。
// ここで見出し名を持たないので、本文の見出しを書き換えてもリンクは切れない（切れるならビルドが止まる）。
let SEC = {}, SECPAGE = {};
const secLink = k => SEC[k] ? `<a href="${SEC[k].page}#${encodeURI(SEC[k].id)}">解説「${esc(SEC[k].label)}」</a>` : '';
// 領域名がそのまま節の呼び名になっているものだけリンクする（pain/cold/lung/… は本文の章と対応）
const AREA_SEC = ['pain', 'cold', 'lung', 'nose', 'stomach', 'gut', 'skin', 'muscle'];
const secForArea = (area, group) => group === 'combo-cold' ? 'cold' : (AREA_SEC.includes(area) ? area : 'rx');

let MAKERS = new Map(), MAKERMETA = null;
let D = null, YAKKA = [], YMETA = null, byAlias = new Map(), yByIng = new Map(), ALIASES = [];
const $ = s => document.querySelector(s);
const norm = s => (s || '').normalize('NFKC').replace(/[\s　・（）()「」]/g, '').replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60)).toLowerCase();
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const yen = v => { const n = parseFloat(String(v).replace(/,/g, '')); return isFinite(n) ? n : null; };
const fmt = n => n.toLocaleString('ja-JP', {maximumFractionDigits: 2});

function classOf(code) {
  const c3 = String(code || '').slice(0, 3), c2 = c3.slice(0, 2);
  if (CLASS3[c3]) return {area: CLASS3[c3][0], label: CLASS3[c3][1]};
  if (CLASS2[c2]) return {area: CLASS2[c2], label: '薬効分類 ' + c3};
  return {area: 'other', label: '薬効分類 ' + c3};
}
const stripName = n => n.replace(/（.*?）/g, '');
function findIng(name) {
  const n = norm(name); if (!n) return null;
  if (byAlias.has(n)) return byAlias.get(n);
  // 塩や水和物の違い（〜ナトリウム水和物、〜塩酸塩）を吸収：辞書の成分名で始まるものを探す
  let best = null, bl = 0;
  for (const ing of D.ingredients) { const k = norm(stripName(ing.name)); if (k.length >= 3 && n.startsWith(k) && k.length > bl) { best = ing; bl = k.length; } }
  return best;
}
// 確認レベルの名前・並び順は tools/vocab.py が唯一の出所。辞書の tiers として届く。
let TIERNAME = {}, TORDER = {}, TIERDESC = {};
const tierBadge = (t, cond) => `<span class="tier t-${t}"${cond ? ` title="${esc(cond)}の製品のみ"` : ''}>${esc(TIERNAME[t] || t)}${cond ? '※' : ''}</span>`;
const flagList = fs => fs.length ? fs.map(f => `<li><span class="flag">【${esc(f)}】</span>${esc(D.flags[f] || '')}</li>`).join('') : '';

async function boot() {
  D = await (await fetch('data/ingredients.json')).json();
  AREA_ORDER = Object.keys(D.areas);
  // 会社の型（tools/make_makers.py が作る）。無ければ会社欄は今までどおり名前だけ出す
  try { const mk = await (await fetch('data/makers.json')).json();
        MAKERS = new Map(mk.makers.map(m => [m.name, m])); MAKERMETA = mk; }
  catch { MAKERS = new Map(); }
  for (const t of D.tiers) { TIERNAME[t.code] = t.label; TORDER[t.code] = t.rank; TIERDESC[t.code] = t.desc; }
  for (const ing of D.ingredients) for (const a of [ing.name, ...ing.otc, ...ing.rx, ...(ing.alias || [])]) if (a) byAlias.set(norm(a), ing);
  // 「（外用）」などを外した名前は、先に出てくる成分（飲み薬）を優先する
  for (const ing of D.ingredients) { const k = norm(stripName(ing.name)); if (!byAlias.has(k)) byAlias.set(k, ing); }
  // 箱の成分欄から探すときの照合語（成分名だけ。製品名は使わない）
  const am = new Map(); for (const i of D.ingredients) { const k = norm(stripName(i.name)); if (k.length >= 3 && !am.has(k)) am.set(k, i); }
  ALIASES = [...am].sort((a, b) => b[0].length - a[0].length);
  if (await Yakka.load()) { YAKKA = Yakka.rows; YMETA = Yakka.meta; }
  if (window.Products) await Products.load();
  try { const sx = await (await fetch('data/sections.json')).json(); SEC = sx.named; SECPAGE = sx.where; }
  catch { SEC = {}; SECPAGE = {}; }
  for (const r of YAKKA) { const k = norm(r[2]); if (!yByIng.has(k)) yByIng.set(k, []); yByIng.get(k).push(r); }
  const nProd = window.Products && Products.ready ? Products.count : 0;
  $('#dbinfo').textContent =
    `成分辞書 ${D.ingredients.length}成分（市販薬の成分と処方薬の成分の両方）`
    + (YAKKA.length ? ` ＋ 国の薬価基準収載品目 ${YAKKA.length.toLocaleString()}件（${YMETA?.source_date || ''}）` : '')
    + (nProd ? ` ＋ 市販薬の製品名 ${nProd.toLocaleString()}件` : '')
    + 'から探します。'
    + (YAKKA.length ? '' : '（国の薬価リスト data/yakka.json がまだ入っていないので、処方薬の製品名は探せません）')
    + (nProd ? '' : '（市販薬の製品名の索引 data/products.json はまだ入っていません）');
  document.querySelectorAll('input[name=world]').forEach(r => r.addEventListener('change', () => { $('#detail').hidden = true; search(); }));
  $('#q').addEventListener('input', search);
  $('#boxtext').addEventListener('input', boxScan);
  document.querySelectorAll('.tab').forEach(b => b.onclick = () => {
    document.querySelectorAll('.tab').forEach(x => x.classList.toggle('on', x === b));
    $('#tab-name').hidden = b.dataset.tab !== 'name'; $('#tab-box').hidden = b.dataset.tab !== 'box';
    $('#tab-shelf').hidden = b.dataset.tab !== 'shelf';
    $('#tab-maker').hidden = b.dataset.tab !== 'maker'; $('#detail').hidden = true;
  });
  symInit();
  initTrayAdd();
  makerInit();
  renderTray();
  const q = new URLSearchParams(location.search).get('q'); if (q) { $('#q').value = q; search(); }
}

// ---- 名前で調べる ----
let OUT = [];
// 市販薬を探しているときに処方薬の品名が混ざると邪魔になるので、世界を分ける
function world() { const r = document.querySelector('input[name=world]:checked'); return r ? r.value : 'otc'; }
// 候補探しと、候補1件の見た目。「名前で調べる」と「並べて確かめる」で同じものを使う。
// 以前は比較リストだけが製品名しか探せず、成分名を入れても何も出なかった。
function candidates(raw, opt) {
  opt = opt || {};
  const q = norm(raw), W = opt.world || world(), out = [];
  if (q.length < 2) return out;
  for (const ing of D.ingredients) {
    if (W === 'otc' && ing.tier === 'rx') continue;
    const names = W === 'otc' ? [ing.name, ...ing.otc] : [ing.name, ...ing.rx, ...ing.otc];
    const hit = names.find(a => norm(a).includes(q));
    if (hit) out.push({type: 'dict', ing, hit});
  }
  let total = out.length;
  if (W === 'otc' && window.Products && Products.ready) {
    const got = Products.find(raw, opt.prodLimit || 30);
    const seen = new Set();
    for (const pr of got) { out.push({type: 'prod', prod: pr, why: 'name'}); seen.add(pr.name); }
    total += (got.total || got.length);
    // 成分名で当たったときは、その成分が入っている製品も出す。
    // 製品名の一致だけだと、ロキソプロフェンと入れてもロキソニンSが出てこない。
    const ings = out.filter(o => o.type === 'dict').map(o => o.ing.name);
    if (ings.length) {
      const has = Products.find('', 0, p2 => !seen.has(p2.name) && (p2.ing || []).some(i => ings.includes(i)));
      // 製品名が成分名そのままのもの（ジェネリック的な名前）は後ろに回す。
      // 先に出すべきなのは、棚で名前を見かけるブランド製品のほう。
      const brandish = p2 => ings.some(i => norm(p2.name).includes(norm(i))) ? 1 : 0;
      has.sort((a, b) => brandish(a) - brandish(b)
                         || (a.ing || []).length - (b.ing || []).length
                         || a.name.localeCompare(b.name, 'ja'));
      // 何十件もあるので、任意の数件を並べるより「何件ある」と伝えて成分の画面へ送る
      for (const o of out.filter(x => x.type === 'dict')) {
        // 名前でも当たった製品を除くと詳細画面の件数とずれるので、総数で数える
        const b2 = stripName(o.ing.name);
        const n = Products.find('', 0, p2 => (p2.ing || []).some(x => x === o.ing.name || x === b2)).length;
        if (n) o.prodCount = n;
      }
    }
  }
  if (W === 'rx') {
    const seen = new Set(); let n = 0;
    total = out.length;
    for (const r of YAKKA) {
      if (n >= (opt.rxLimit || 50)) break;
      if (!(norm(r[1]).includes(q) || norm(r[2]).includes(q))) continue;
      const k = r[1] + '|' + r[3]; if (seen.has(k)) continue;
      seen.add(k); out.push({type: 'yakka', row: r}); n++;
    }
  }
  const res = opt.limit ? out.slice(0, opt.limit) : out;
  res.total = Math.max(total, out.length);
  return res;
}
function rowHtml(o) {
  if (o.type === 'dict')
    return `${tierBadge(o.ing.tier, o.ing.tiercond)}<b>${esc(o.hit)}</b>`
      + `<span class="sub">成分：${esc(o.ing.name)}｜${esc(D.areas[o.ing.area])}｜${esc(o.ing.purpose)}`
      + `${o.prodCount ? `｜<b>この成分が入っている市販薬 ${o.prodCount}件</b>` : ''}</span>`;
  if (o.type === 'prod')
    return `${tierBadge(prodTier(o.prod))}<b>${esc(o.prod.name)}</b>`
      + `<span class="sub">${o.why === 'ing' ? 'この成分が入っている市販薬' : '市販薬の製品'}`
      + `｜${esc(o.prod.maker)}`
      + `${o.prod.ing.length ? '｜成分：' + esc(o.prod.ing.join('、')) : ''}</span>`;
  return `${tierBadge('rx')}<b>${esc(o.row[1])}</b>`
    + `<span class="sub">${esc(o.row[3])}｜成分：${esc(o.row[2])}｜${esc(classOf(o.row[0]).label)}</span>`;
}
// 候補1件を、比較リストに入れられる形に直す
const trayItemOf = o => o.type === 'prod'
  ? {name: o.prod.name, ings: prodIngs(o.prod).map(i => i.name), kind: 'otc', prod: o.prod}
  : o.type === 'dict'
  ? {name: o.hit, ings: [o.ing.name], kind: o.ing.tier === 'rx' ? 'rx' : 'otc'}
  : {name: o.row[1], ings: [o.row[2]], kind: 'rx'};

function search() {
  const raw = $('#q').value.trim();
  const q = norm(raw); const W = world();
  if (q.length < 2) { $('#results').innerHTML = ''; const p0 = $('#pmda'); if (p0) { p0.innerHTML = ''; p0.hidden = true; } OUT = []; return; }
  OUT = candidates(raw);
  const capped = OUT.filter(o => o.type === 'yakka').length >= 50;
  $('#results').innerHTML = OUT.length
    ? OUT.map((o, i) => `<button class="row" data-i="${i}">${rowHtml(o)}</button>`).join('')
      + (capped ? '<p class="hint">候補が多いので50件まで表示しています。名前を長めに入れると絞り込めます。</p>' : '')
    : (W === 'otc'
        ? '<p class="hint">市販薬の中では見つかりませんでした。病院でもらった薬を調べるなら、上の「処方薬」に切り替えてください。製品名の索引に無い市販薬は、下の案内からPMDAで探せます。</p>'
        : '<p class="hint">処方薬の中では見つかりませんでした。ドラッグストアで買った薬なら、上の「市販薬」に切り替えてください。</p>');
  $('#results').querySelectorAll('.row').forEach(b => b.onclick = () => showDetail(OUT[+b.dataset.i]));
  const pm = $('#pmda');
  if (pm) {
    const showPmda = !OUT.length && W === 'otc';
    pm.innerHTML = showPmda ? pmdaBlock(raw, '入れた言葉が市販薬の製品名なら、国の検索ページでその製品の添付文書を開けます。成分・分量の欄を読めば、ここで続きを調べられます。') : '';
    pm.hidden = !showPmda;
    bindPmdaCopy(pm);
  }
}

// 市販薬の製品名は、この資料では持っていない。
// PMDA の添付文書は製造販売業者に著作権があり、無断の複製・頒布と自動巡回が禁じられているため、
// こちらへコピーして持つことはせず、国の検索ページへ渡す。
const PMDA_OTC = 'https://www.pmda.go.jp/PmdaSearch/otcSearch/';
function pmdaBlock(term, lead) {
  const t = (term || '').trim();
  return `<section class="panel pmda">
    <h2>市販薬の製品名から調べる（国のページへ）</h2>
    <p class="hint">${esc(lead)}</p>
    <p class="pmda-row">
      ${t ? `<code class="pmda-term">${esc(t)}</code><button class="ghost pmda-copy" data-term="${esc(t)}">この言葉をコピー</button>` : ''}
      <a class="btn" href="${PMDA_OTC}" target="_blank" rel="noopener noreferrer">PMDA「一般用医薬品・要指導医薬品 情報検索」を開く</a>
    </p>
    <ol class="pmda-steps">
      <li>開いたページの検索欄に、箱に書かれた製品名${t ? '（または上の言葉）' : ''}を入れて検索します。</li>
      <li>結果から製品を選び、添付文書を開きます。</li>
      <li>「成分・分量」の欄に、入っている有効成分と1箱あたりの量が書かれています。</li>
      <li>その成分名を、このページの「箱の成分から調べる」に入れると、確認レベルと同じ棚の成分の比較表が出ます。</li>
    </ol>
    <p class="hint">PMDAの添付文書は製造販売業者が著作権を持っていて、無断で複製・転載・頒布することと、自動で巡回してダウンロードすることが禁じられています。この資料が製品名のデータを持たず、国のページへ案内しているのはそのためです。</p>
  </section>`;
}
function bindPmdaCopy(root) {
  (root || document).querySelectorAll('.pmda-copy').forEach(b => b.onclick = async () => {
    try { await navigator.clipboard.writeText(b.dataset.term); b.textContent = 'コピーしました'; }
    catch { b.textContent = '手でコピーしてください'; }
    setTimeout(() => { b.textContent = 'この言葉をコピー'; }, 2000);
  });
}

// 同じ目的の成分を並べて比べる。「結局どれを選ぶか」はここで見る
// 「中身の値段」が出せないときに、なぜ出せないのかを書く。
// 空欄のままだと「安い」とも「高い」とも読めてしまう。
// 判定は tools/make_cheatsheet.py が成分ごとに noyen として書き出している（ここでは判定しない）
const NOYEN = {
  std: 'かぜ薬の承認基準の対象外で、1日に使える上限が成分ごとに決まっていないため、'
     + '同じ条件でそろえた計算ができません。箱の用法・用量を見てください',
  dose: 'この資料が1日に使える上限を持っていない成分です。箱の用法・用量を見てください',
  rx: '同じ成分の処方薬（配合剤でない単味のもの）が薬価リストに無いため、処方薬の値段に換算できません',
  other: '計算に必要な値がそろいませんでした',
};
const noYenReason = i => NOYEN[i.noyen] || NOYEN.other;

// この成分が入っている市販薬の一覧。成分を調べたときの着地点になる
const INGPROD_MAX = 60;
function ingProducts(ing) {
  if (!window.Products || !Products.ready || !ing) return '';
  // 「ロキソプロフェン（外用）」のように括弧で剤形を分けている成分は、索引側が括弧なしなのでそこも見る
  const base = stripName(ing.name);
  const hit = Products.find('', 0, p2 => (p2.ing || []).some(n => n === ing.name || n === base));
  if (!hit.length) {
    // 索引は成分をひとつずつ指定して集めたもの。未収集の成分は0件になる。
    // 黙って何も出さないと「この成分の市販薬は無い」と読まれてしまう
    const cov = (Products.meta && Products.meta.ings) ? Products.meta.ings.length : 0;
    return `<section class="panel"><h2>${esc(ing.name)}が入っている市販薬</h2>
      <p class="hint">この資料の製品索引には、${esc(ing.name)}で集めた製品がありません。
      索引は成分をひとつずつ指定してPMDAの検索結果から作っており、いまは${cov}成分ぶんしか入っていないためです。
      「入っている市販薬が無い」という意味ではありません。下の案内から国のページで探せます。</p></section>`;
  }
  const brandish = p2 => norm(p2.name).includes(norm(base)) ? 1 : 0;
  hit.sort((a, b) => brandish(a) - brandish(b)
                     || (TORDER[prodTier(b)] || 0) - (TORDER[prodTier(a)] || 0)
                     || (a.ing || []).length - (b.ing || []).length
                     || a.name.localeCompare(b.name, 'ja'));
  INGHITS = hit;
  return `<section class="panel"><h2>${esc(ing.name)}が入っている市販薬（${hit.length}件）</h2>
    <p class="hint">この資料の索引にあるものだけです。成分の数が少ない製品（＝この成分が主役の製品）から並べています。
    製品名を押すと、その製品の中身と、中身が近い製品を見られます。</p>
    <input id="ingq" type="search" placeholder="製品名で絞り込む（例：ロキソニン、テープ）" autocomplete="off">
    <div id="ingprods"></div></section>`;
}
// 一覧の描画。絞り込みのたびに呼ぶ
function renderIngProds() {
  const box = $('#ingprods'); if (!box) return;
  const q = norm(($('#ingq') || {}).value || '');
  const list = q ? INGHITS.filter(p2 => norm(p2.name).includes(q)) : INGHITS;
  box.innerHTML = list.slice(0, INGPROD_MAX)
      .map(pr => `<button class="row ip" data-n="${esc(pr.name)}">${rowHtml({type: 'prod', prod: pr})}</button>`).join('')
    + (list.length > INGPROD_MAX
        ? `<p class="hint">${list.length}件のうち${INGPROD_MAX}件を表示しています。製品名を入れると絞り込めます。</p>`
        : (q ? `<p class="hint">${list.length}件が当てはまりました。</p>` : ''))
    + (!list.length ? '<p class="hint">当てはまる製品がありませんでした。</p>' : '');
  box.querySelectorAll('.ip').forEach(b => b.onclick = () => {
    const pr = INGHITS.find(x => x.name === b.dataset.n);
    if (pr) showDetail({type: 'prod', prod: pr});
  });
}
let INGHITS = [];

function compareBlock(ing) {
  if (!ing || !D.compare) return '';
  const key = Object.keys(D.compare).find(k => D.compare[k].members.includes(ing.name));
  if (!key) return '';
  const C = D.compare[key];
  const rows = C.members.map(n => D.ingredients.find(i => i.name === n)).filter(Boolean);
  const price = i => { const rs = Yakka.forIngredient(i.name, '内用薬'); const su = Yakka.summary(rs);
    return su ? `${Yakka.yen(su.min)}〜${Yakka.yen(su.max)}` : '処方なし'; };
  return `<section class="panel"><h2>同じ目的の成分をくらべる：${esc(C.title)}</h2>
    <p class="hint">${esc(C.lead)}</p>
    <div class="cmp-wrap"><table class="cmp">
      <thead><tr><th>成分</th><th>確認レベル</th><th>中身の値段<br>（1日分）</th>${C.cols.map(c => `<th>${esc(c)}</th>`).join('')}<th>処方での薬価</th></tr></thead>
      <tbody>${rows.map(i => `<tr${i.name === ing.name ? ' class="me"' : ''}>
        <th>${esc(i.name)}${i.otc.length ? `<span class="sub">${esc(i.otc[0])}</span>` : ''}</th>
        <td>${tierBadge(i.tier, i.tiercond)}${i.tiercond ? `<span class="sub">${esc(i.tiercond)}の製品のみ。ほかは第2類か第3類</span>` : ''}</td>
        <td>${i.yen != null
          ? `約${i.yen < 1 ? i.yen.toFixed(2) : i.yen < 10 ? i.yen.toFixed(1) : Math.round(i.yen)}円`
            + (i.yenpos ? `<span class="sub">棚の中では${esc(i.yenpos)}</span>` : '')
          : `―<span class="sub">${esc(noYenReason(i))}</span>`}</td>
        ${C.cols.map((_, k) => `<td>${esc(i.cmp[k] || '―')}</td>`).join('')}
        <td>${YAKKA.length ? esc(price(i)) : '<span class="sub">データ未取得</span>'}</td></tr>`).join('')}</tbody>
    </table></div>
    <p class="hint">「中身の値段」は、その成分を承認基準の1日最大分量まで使ったとき、同じ成分の処方薬（いちばん安い単味のもの）の薬価でいくらになるかです。`
    + `国が決めた値段なのでブランド料は入っていません。金額の大小は効き目の順位ではありません。${secLink('cheat')}に全成分の表があります。<br>`
    + `${esc(C.src)}。最終的には、手元の箱の「してはいけないこと」で確かめてください。</p></section>`;
}

// 同じ効果群（薬効分類の上3桁）の中で、この成分がどのあたりの値段かを示す
function distRow(ing, kind) {
  if (!ing || !YAKKA.length) return '';
  const mine = Yakka.forIngredient(ing.name).filter(r => !kind || r[5] === kind);
  if (!mine.length) return '';
  const s = Yakka.summary(mine);
  if (!s || !s.cls) return '';
  const peers = Yakka.inClass(s.cls).filter(r => r[5] === mine[0][5]);
  if (peers.length < 4) return '';
  return `<tr><th>薬価の位置</th><td>同じ薬効分類 ${esc(s.cls)} の${peers.length}品目の中で、この成分の薬価がどこにあるか${distMap(peers, mine, ing.name)}` +
    `<span class="sub">これは<b>値段の位置だけ</b>を示す図です。効き目の順位ではありません。どちらを選ぶかは、下の「同じ目的の成分をくらべる」で見てください。${secLink('price')}</span></td></tr>`;
}

// 同じ成分の処方薬を国のリストから集める
function rxSiblings(ing) {
  if (!ing || !YAKKA.length) return [];
  const k = norm(stripName(ing.name)), out = [];
  for (const [key, rows] of yByIng) if (key.startsWith(k)) out.push(...rows);
  return out;
}
function rxSummary(rows, kindFilter) {
  const rs = kindFilter ? rows.filter(r => r[5] === kindFilter) : rows;
  if (!rs.length) return '';
  const prices = rs.map(r => yen(r[4])).filter(v => v != null);
  const names = [...new Set(rs.map(r => r[1].replace(/[\d.]+(mg|g|μg|%|ｍｇ).*/, '').replace(/「.*?」/g, '').trim()))];
  return `国の薬価リストに同じ成分の処方薬が ${rs.length}品目（先発品と後発品＝ジェネリックを含む）。` +
    (prices.length ? (Math.min(...prices) === Math.max(...prices) ? `薬価は ${fmt(prices[0])}円。` : `薬価は ${fmt(Math.min(...prices))}〜${fmt(Math.max(...prices))}円（規格ごとに違う）。`) : '') +
    `<span class="sub">例：${esc(names.slice(0, 6).join('、'))}${names.length > 6 ? ' ほか' : ''}</span>`;
}

// ---- 棚マップ：症状（比較グループ）で製品を並べる ----
function groupKeys() { return Object.keys(D.compare || {}); }
function groupOf(ing) { return groupKeys().find(k => D.compare[k].members.includes(ing.name)) || ''; }
function prodGroups(pr) {
  const out = [];
  for (const i of prodIngs(pr)) { const g = groupOf(i); if (g && !out.includes(g)) out.push(g); }
  return out;
}
// 製品を並べて、症状ごとにどの成分で手当てしているかを示す。
// 横長の表はスマホで切れるので、1製品を1枚のカードにして縦に積む。
// 列（症状）は、並べた製品のどれかが埋めているものだけに絞る。そうすると空欄だらけにならず、
// どのカードも同じ行を同じ順で持つので、目で突き合わせられる。
// くらべるカードの製品名から、その製品の詳細へ移る
function bindOpenCard(root) {
  if (!root) return;
  root.querySelectorAll('.opencard').forEach(b => b.onclick = () => {
    const pr = (window.Products && Products.ready) ? Products.find(b.dataset.n, 1, p2 => p2.name === b.dataset.n)[0] : null;
    if (pr) showDetail({type: 'prod', prod: pr});
  });
}

function prodCards(list, opt) {
  opt = opt || {};
  const ks = groupKeys().filter(k => list.some(pr => prodGroups(pr).includes(k)));
  if (!ks.length) return '';
  // 各製品の、棚ごとの成分を先に出す
  const cells = list.map(pr => {
    const by = {};
    for (const i of prodIngs(pr)) { const g = groupOf(i); if (g) (by[g] = by[g] || []).push(i.name); }
    for (const k of ks) by[k] = (by[k] || []).slice().sort().join('、');
    return by;
  });
  // 基準は、いま見ている製品（指定が無ければ先頭）。各欄は基準と比べて同じか違うかで出し分ける。
  // 一覧全体で割れているかで決めると、並んでいる2つが同じでも濃い字になり、読み手が混乱する。
  let ri = opt.ref ? list.findIndex(pr => pr.name === opt.ref) : 0;
  if (ri < 0) ri = 0;
  const base = cells[ri], refName = list[ri] && list[ri].name;
  const diffKeys = ks.filter(k => cells.some((c, n) => n !== ri && c[k] !== base[k]));
  const note = list.length > 1
    ? `<p class="hint difflegend">${diffKeys.length
        ? `<b>${esc(refName)}</b> とくらべて<b>違うところが濃い字</b>、同じところは薄い字です。`
          + `ここで違いが出るのは${diffKeys.map(k => esc(D.compare[k].short)).join('、')}の欄です。`
        : `分かっている範囲では、並べた製品の成分の顔ぶれは <b>${esc(refName)}</b> と同じでした。`}</p>`
    : '';
  return note + `<div class="pcards">${list.map((pr, n) => {
    const by = cells[n], isRef = n === ri;
    const yenOK = pr.yen != null && pr.ycov && pr.ycov[0] >= 2 && pr.ycov[0] / pr.ycov[1] >= 0.5;
    return `<article class="pcard${isRef ? ' me' : ''}">
      <header><h3>${pr.cls !== undefined
        ? `<button class="linkish opencard" data-n="${esc(pr.name)}">${esc(pr.name)}</button>`
        : esc(pr.name)}</h3>${isRef && list.length > 1 ? '<span class="refmark">基準</span>' : ''}${tierBadge(prodTier(pr), pr.rtier ? '' : null)}</header>
      ${pr.maker ? `<p class="maker">${esc(pr.maker.replace(/^製造販売元／/, ''))}</p>` : ''}
      <dl>${ks.map(k => {
        const sameAsRef = isRef || by[k] === base[k];
        return `<dt${sameAsRef ? ' class="same"' : ''}>${esc(D.compare[k].short)}</dt>`
          + `<dd class="${sameAsRef ? 'same' : 'diff'}${by[k] ? '' : ' none'}">${by[k] ? esc(by[k]) : '—'}</dd>`;
      }).join('')}</dl>
      ${yenOK ? `<p class="yen">中身の処方換算　<b>1日分 約${pr.yen.toLocaleString()}円</b></p>` : ''}
      ${opt.remove ? `<button class="ghost del" data-id="${opt.remove(pr)}">外す</button>` : ''}
    </article>`;
  }).join('')}</div>`;
}
function shelfBlock(pr) {
  if (!window.Products || !Products.ready) return '';
  const mine = new Set(pr.ing || []);
  if (!mine.size) return '';
  const myCls = new Set(pr.cls || []);
  // 候補は「成分が1つでも重なるもの」。並べる順は、中身がどれだけ近いかで決める。
  // 以前は「棚が1つでも重なるか」だけで拾い、同点は五十音順だったので、
  // ロキソプロフェンの製品にアセトアミノフェンの製品が並ぶことがあった。
  const peers = Products.find('', 0, p2 => p2.name !== pr.name && (p2.ing || []).some(i => mine.has(i)));
  if (!peers.length) return '';
  const sim = p2 => {
    const b = new Set(p2.ing || []);
    let sh = 0; for (const i of b) if (mine.has(i)) sh++;
    return sh / (mine.size + b.size - sh);     // 共通の成分 ÷ どちらかに入っている成分
  };
  const sameCls = p2 => (p2.cls || []).some(c => myCls.has(c)) ? 1 : 0;
  peers.sort((a, b) => sameCls(b) - sameCls(a) || sim(b) - sim(a)
                       || a.name.localeCompare(b.name, 'ja'));
  const top = peers.slice(0, 14);
  const list = [pr, ...top];
  const cards = prodCards(list, {ref: pr.name});
  // 棚に当てはまる成分が1つも無いと、カードが1枚も作れない。
  // 漢方製剤のように索引が甘草の有無しか持っていない製品がこれに当たる。
  // 見出しだけ出すと「比較したが差が無い」と読めてしまうので、理由を書く。
  if (!cards) {
    const kampo = (pr.cls || []).includes('漢方製剤') || (pr.flags || []).includes('kampo');
    return `<section class="panel"><h2>中身が近い製品をくらべる</h2>
      <p class="hint">${kampo
        ? `漢方製剤は、この索引が甘草（カンゾウ）を含むかどうかしか記録していないため、中身を並べて比べられません。`
          + `漢方薬は処方そのもので中身が決まるので、箱に書かれた処方名で選ぶことになります。${secLink('kampo')}`
        : `この製品について索引が持っている成分（${esc((pr.ing || []).join('、') || 'なし')}）は、`
          + `症状別の棚のどれにも当てはまらないため、並べて比べられません。`}
      下の案内から、国のページで成分・分量を確かめられます。</p></section>`;
  }
  const worst = sim(top[top.length - 1]);
  return `<section class="panel"><h2>中身が近い製品をくらべる</h2>
    <p class="hint">成分の重なりが大きい順に、${esc(myCls.size ? [...myCls].join('・') : 'この製品')}と同じ種類の製品を並べました。
    いちばん近いもので成分の${Math.round(sim(top[0]) * 100)}％、${top.length}番目で${Math.round(worst * 100)}％が重なります。
    成分は索引で分かっている範囲だけなので、空欄は「入っていない」ではなく「この索引では分からない」です。箱の成分欄で確かめてください。</p>
    ${cards}
    <p class="hint">症状がいくつも重なっているときは、埋まっている欄が多い製品のほうが1箱で足ります。症状が1つだけなら、その欄だけ埋まっている製品のほうが余計な成分を飲まずに済みます。${secLink('tier')}</p></section>`;
}
// 症状から製品を探す
function symInit() {
  const btn = $('#tab-shelf-btn');
  if (!window.Products || !Products.ready) { if (btn) btn.hidden = true; return; }
  if (btn) btn.hidden = false;
  $('#symbox').innerHTML = `<p class="wsub">いまの症状にチェック</p><div class="syms">`
    + groupKeys().map(k => `<label class="sym"><input type="checkbox" value="${k}"> ${esc(D.compare[k].short)}</label>`).join('')
    + `</div><input id="shelfq" type="search" placeholder="製品名でさらに絞る（例：パブロン、ルル、棚にあった名前）" autocomplete="off">`;
  $('#symbox').querySelectorAll('input[type=checkbox]').forEach(c => c.onchange = symRun);
  $('#shelfq').addEventListener('input', symRun);
  symRun();
}
const SHELF_MAX = 50;
function symRun() {
  const want = [...$('#symbox').querySelectorAll('input[type=checkbox]:checked')].map(c => c.value);
  const nameq = Products.norm($('#shelfq') ? $('#shelfq').value : '');
  const box = $('#shelfresult');
  if (!want.length) { box.innerHTML = '<p class="hint">症状を1つ以上選んでください。</p>'; return; }
  const hit = Products.find('', 0, pr => {
    if (nameq && !Products.norm(pr.name).includes(nameq)) return false;
    const g = prodGroups(pr);
    return want.every(w => g.includes(w));
  });
  if (!hit.length) {
    box.innerHTML = `<p class="hint">選んだ症状をすべてカバーする製品は、この索引の中にはありませんでした。`
      + `索引に入っている成分は ${esc(Products.meta?.ings?.join('、') || '―')} です。ほかの成分の製品は、まだ取り込まれていません。</p>`;
    return;
  }
  hit.sort((a, b) => prodGroups(a).length - prodGroups(b).length || a.name.localeCompare(b.name, 'ja'));
  box.innerHTML = `<p class="hint">${hit.length}件`
    + (hit.length > SHELF_MAX ? `。多いので上から${SHELF_MAX}件だけ出します。棚にあった製品名を上の欄に入れて絞ってください` : '')
    + `。上にあるものほど、選んだ症状に絞られた（よけいな成分が少ない）製品です。`
    + `空欄は「入っていない」ではなく「この索引では分からない」です。買う前に箱の成分欄で確かめてください。</p>`
    + prodCards(hit.slice(0, SHELF_MAX));
}

// ---- 市販薬の製品名（PMDAの検索結果CSVから作った索引） ----
// 成分は「その成分で検索したCSVを取り込んだ範囲」でしか分からない。箱の成分欄が正解。
function prodIngs(pr) {
  const out = [];
  for (const n of pr.ing || []) {
    const i = byAlias.get(norm(stripName(n))) || findIng(n);
    if (i && !out.includes(i)) out.push(i);
  }
  return out;
}
// 製品の確認レベル。PMDAの検索をリスク区分で分けて集めた製品は、実際の区分が分かっている。
// 分かっていない製品だけ、入っている成分のうちいちばん高いものから推定する。
// ただし「睡眠改善薬に限る」のような条件つきの指定は、用途が違えば当てはまらないので計算から外す。
function prodTier(pr) {
  if (pr.rtier) return pr.rtier;
  let best = '';
  for (const i of prodIngs(pr)) {
    if (i.tiercond) continue;
    if ((TORDER[i.tier] || 0) > (TORDER[best] || 0)) best = i.tier;
  }
  return best || '?';
}
function prodHasCond(pr) { return prodIngs(pr).some(i => i.tiercond); }
// 入っている成分の顔ぶれが同じ製品。ブランドの差を見るための節
function sameBlock(pr) {
  if (!window.Products || !Products.ready) return '';
  const same = Products.sameFormula(pr, 60);
  if (!same.length) return '';
  const known = prodIngs(pr).length;
  return `<section class="panel"><h2>入っている成分の顔ぶれが同じ製品（${same.length}件）</h2>
    <p class="hint">この索引で分かっている${known}成分の顔ぶれが、この製品と一致する製品です。`
    + `ただし<b>配合量までは一致を確かめられません</b>。1錠あたり何mg入っているかは箱の中の説明書にしかないので、`
    + `同じ中身だと決めつけず、最後は箱で確かめてください。それでも、名前と値段がまったく違う製品が同じ顔ぶれで並ぶことはよくあります。</p>
    <ul class="samelist">${same.map(s2 =>
      `<li>${tierBadge(s2.rtier || '?')}<b>${esc(s2.name)}</b><span class="sub">${esc((s2.maker || '').replace(/^製造販売元／/, ''))}</span></li>`).join('')}</ul>
    </section>`;
}

// 箱の表記「製造販売元／○○（株），販売会社／△△」から、作っている会社だけを取り出す
const makerKey = m => (m || '').replace(/^製造販売元／/, '').split(/[,，]/)[0]
  .replace(/（株）|\(株\)|株式会社|有限会社|\s/g, '').trim();

// ───────── 会社を調べる ─────────
// 索引から数えた値（makers.json の makers）と、出典のある外部情報（direct）、
// 型ごとの儲け方の説明（models）を合わせて1枚にする。

// 型の地図。押すとその会社が開く
function makerMap() {
  const M = MAKERMETA; if (!M || !M.types) return '';
  const COL = ['good', 'k1', 'k3', 'k2'];
  return `<div class="mmap">${M.types.map((t, ti) => {
    const mem = M.makers.filter(x => x.type === t).sort((a, b) => b.n - a.n);
    if (!mem.length) return '';
    return `<section class="mgroup c-${COL[ti]}">
      <h3>${esc(t)}<span>${mem.length}社</span></h3>
      <div class="mchips">${mem.map(x =>
        `<button class="mchip" data-n="${esc(x.name)}">${esc(x.name)}`
        + `<span>${x.n}製品${x.switch ? '・★' : ''}</span></button>`).join('')}</div>
    </section>`;
  }).join('')}</div>
  <p class="hint">丸数字は索引にある製品数、★は要指導医薬品（スイッチOTC）を持つ会社です。
  製品数が${M.min_products}件以上の${M.makers.length}社だけを載せています。</p>`;
}

// この会社だけの事実を、索引の数字から文にする（型の説明とは別にする）
function makerFacts(info) {
  const f = [];
  if (info.oem >= 50)
    f.push(`索引の${info.n}製品のうち${info.oemn}製品（${info.oem}%）が、他社のブランドで売られています。`
      + `箱に出ている名前と、作っている会社が違うということです。`);
  else if (info.oemn)
    f.push(`索引の${info.n}製品のうち、他社のブランドで売られているのは${info.oemn}製品（${info.oem}%）です。`
      + `自社のブランドが中心で、一部を請け負っています。`);
  else
    f.push(`索引の${info.n}製品はすべて、自社または同じ系列の名前で売られています。`
      + `他社のブランドを請け負っている製品は、索引の中にはありません。`);
  if (info.nclients)
    f.push(`依頼主は${info.nclients}社。多い順に${info.clients.slice(0, 3)
      .map(([k, v]) => `${k}（${v}製品）`).join('、')}です。`
      + (info.nclients >= 20 ? '取引先が多く、特定の1社に売上を握られにくい形です。'
         : info.clients.length && info.clients[0][1] / info.oemn >= 0.5
         ? `${info.clients[0][0]}向けが半分以上を占めます。` : ''));
  if (info.sameformula >= 10)
    f.push(`成分の顔ぶれが同じ製品を、最大${info.sameformula}件まとめて持っています。`
      + `同じ中身を、名前を変えて複数の棚に出している形です。`);
  const clsKnown = (info.cls || []).reduce((a, [, v]) => a + v, 0);
  if (info.top && clsKnown >= Math.max(5, info.n * 0.3))
    f.push(`いちばん多いのは${info.top}です。`
      + (info.width >= 5 ? `索引の${info.width}分類に製品があり、扱う幅は広いほうです。`
         : info.width <= 1 ? 'この分類にほぼ集中しています。' : ''));
  if (info.yen)
    f.push(`中身の処方換算は${info.ycount}製品の平均で約${Math.round(info.yen)}円です。`);
  return f;
}

function makerCard(info) {
  const M = MAKERMETA || {};
  const model = (M.models || {})[info.type] || {};
  const direct = (M.direct || {})[info.name];
  const num = (lab, val, sub) =>
    `<div class="mnum"><dt>${esc(lab)}</dt><dd>${val}${sub ? `<span>${esc(sub)}</span>` : ''}</dd></div>`;
  const shelves = (info.cls || []).slice(0, 6)
    .map(([k, v]) => `<li><b>${esc(k)}</b><span>${v}</span></li>`).join('');
  const clsSum = (info.cls || []).reduce((a, [, v]) => a + v, 0);
  const clsNote = clsSum < info.n
    ? `<p class="hint">分類が分かっているのは${clsSum}製品ぶんです。残り${info.n - clsSum}製品は、`
      + `索引を作ったときに薬効分類で絞らずに取ったため、どの棚のものか記録がありません。</p>` : '';
  const sw = (info.switch_items || []).map(i =>
    `<li>${esc(i.name)}${i.rx ? `　<span class="sub2">${esc(i.rx.replace(/\*$/, ''))}（処方薬）から</span>` : ''}</li>`).join('');
  const clients = (info.clients || []).length
    ? `<section><h3>誰のために作っているか（上位${Math.min(6, info.clients.length)}社）</h3>
       <ul class="mshelf">${info.clients.map(([k, v]) =>
         `<li><b>${esc(k)}</b><span>${v}製品</span></li>`).join('')}</ul>
       ${info.nclients > info.clients.length
         ? `<p class="hint">ほかに${info.nclients - info.clients.length}社あります。</p>` : ''}</section>` : '';
  return `<article class="mcard">
    <header><h2>${esc(info.name)}</h2><span class="mtype">${esc(info.type)}</span>
      ${info.switch ? '<span class="mtype">要指導医薬品あり</span>' : ''}</header>
    ${direct ? `<p class="mlisted">${esc(direct.listed)}</p>` : ''}
    <dl class="mnums">
      ${num('索引にある製品', info.n + '<small>件</small>')}
      ${num('他社ブランド向け', info.oem + '<small>%</small>',
            info.oem >= 50 ? '受託（OEM）が中心' : info.oemn ? '一部を請け負っている' : '請け負いは索引に無い')}
      ${num('依頼主の数', (info.nclients || 0) + '<small>社</small>',
            info.nclients >= 20 ? '幅広く受けている' : info.nclients ? '' : '―')}
      ${num('中身の処方換算', info.yen ? '約' + Math.round(info.yen) + '<small>円/日</small>' : '―',
            info.yen ? `${info.ycount}製品の平均` : `算出できた製品が${info.ycount}件のみ`)}
    </dl>
    <section><h3>この会社について（索引から分かること）</h3>
      <ul class="mfacts">${makerFacts(info).map(t => `<li>${esc(t)}</li>`).join('')}</ul></section>
    ${clients}
    ${shelves ? `<section><h3>どの棚に製品があるか</h3><ul class="mshelf">${shelves}</ul>${clsNote}</section>`
      : `<section><h3>どの棚に製品があるか</h3><p class="hint">索引を作ったときに薬効分類で絞らずに取ったため、どの棚のものか記録がありません。</p></section>`}
    ${sw ? `<section><h3>持っている要指導医薬品（スイッチOTC）</h3><ul class="mlist">${sw}</ul>
      <p class="hint">処方薬の成分を市販に下ろせる立場にある、ということです。${secLink('makers')}</p></section>` : ''}
    ${model.earn ? `<section class="mmodelbox"><h3>${esc(info.type)}という型に共通すること</h3>
      <p class="hint">ここから下は、この会社だけの話ではなく、同じ型の会社に当てはまる一般的な説明です。</p>
      <dl class="mmodel">
        <dt>稼ぎ方</dt><dd>${esc(model.earn)}</dd>
        <dt>守りになっているもの</dt><dd>${esc(model.moat)}</dd>
        <dt>弱いところ</dt><dd>${esc(model.risk)}</dd>
        <dt>見るとしたら</dt><dd>${esc(model.watch)}</dd>
      </dl></section>` : ''}
    ${direct ? `<section><h3>外から分かること（資本・上場）</h3><p>${esc(direct.note)}</p>
      <p class="hint">${M.asof || ''}。出典：${direct.src.map(([t, u]) =>
        `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join('／')}</p></section>`
      : `<p class="hint">この会社の資本や上場についての情報は、この資料では持っていません。上の数字は索引から数えたものだけです。</p>`}
    <section><h3>索引にあるこの会社の製品</h3><div id="mprods"></div></section>
  </article>`;
}
function showMaker(info) {
  $('#makerout').innerHTML = makerCard(info);
  const mine = Products.find('', 0, p2 => makerKey(p2.maker) === info.name)
    .sort((a, b) => a.name.localeCompare(b.name, 'ja'));
  $('#mprods').innerHTML = mine.length
    ? mine.slice(0, 60).map((p2, i) => `<button class="row mp" data-i="${i}">${rowHtml({type: 'prod', prod: p2})}</button>`).join('')
      + (mine.length > 60 ? `<p class="hint">ほかに${mine.length - 60}件あります。</p>` : '')
    : '<p class="hint">索引にこの会社の製品が見つかりませんでした。</p>';
  $('#mprods').querySelectorAll('.mp').forEach(b => b.onclick = () => {
    document.querySelector('.tab[data-tab="name"]').click();
    showDetail({type: 'prod', prod: mine[+b.dataset.i]});
  });
  $('#makerout').scrollIntoView?.({block: 'nearest', behavior: 'smooth'});
}
function makerInit() {
  const btn = $('#tab-maker-btn'), inp = $('#makerq');
  if (!btn || !inp) return;
  if (!MAKERS.size) { btn.hidden = true; return; }
  btn.hidden = false;
  const all = [...MAKERS.values()];
  // 型の地図から選べるようにする
  const map = $('#makermap');
  if (map) {
    map.innerHTML = makerMap();
    map.querySelectorAll('.mchip').forEach(b => b.onclick = () => {
      const info = MAKERS.get(b.dataset.n);
      if (!info) return;
      inp.value = info.name; $('#makersug').innerHTML = ''; showMaker(info);
    });
  }
  inp.addEventListener('input', () => {
    const q = norm(inp.value.trim()), box = $('#makersug');
    if (q.length < 1) { box.innerHTML = ''; return; }
    let hits = all.filter(m => norm(m.name).includes(q));
    if (!hits.length && window.Products && Products.ready) {
      const seen = new Set();
      for (const pr of Products.find(inp.value.trim(), 40)) {
        const k = makerKey(pr.maker);
        if (seen.has(k) || !MAKERS.has(k)) continue;
        seen.add(k); hits.push(MAKERS.get(k));
      }
    }
    hits = hits.slice(0, 12);
    box.innerHTML = hits.length
      ? hits.map((m, i) => `<button class="row msug" data-i="${i}"><b>${esc(m.name)}</b>`
          + `<span class="sub">${esc(m.type)}｜索引に${m.n}製品｜他社ブランド向け${m.oem}%`
          + `${m.switch ? '｜要指導医薬品あり' : ''}</span></button>`).join('')
      : `<p class="hint">この索引に、製品数${MAKERMETA ? MAKERMETA.min_products : 40}件以上の会社として載っていません。小さな会社や、索引が持っていない領域の会社は出てきません。</p>`;
    box.querySelectorAll('.msug').forEach(b => b.onclick = () => {
      inp.value = hits[+b.dataset.i].name; box.innerHTML = ''; showMaker(hits[+b.dataset.i]);
    });
  });
}
function makerNote(m) {
  const k = makerKey(m), info = MAKERS.get(k);
  if (!info) return '';
  const bits = [`この索引では${info.n}製品`,
                info.oem >= 50 ? `うち${info.oem}%が他社ブランド向け（受託）` : `他社ブランド向けは${info.oem}%`];
  if (info.kampo >= 50) bits.push(`漢方製剤が${info.kampo}%`);
  if (info.yen) bits.push(`中身の処方換算の平均は約${Math.round(info.yen)}円`);
  if (info.switch) bits.push('要指導医薬品（スイッチOTC）を持つ');
  return `<span class="sub"><b>${esc(info.type)}</b>の会社です。${esc(bits.join('、'))}。`
       + ` <button class="linkish gomaker" data-maker="${esc(k)}">この会社を詳しく見る</button>`
       + `｜${secLink('makers')}</span>`;
}

function prodDetail(pr) {
  const ings = prodIngs(pr), tier = prodTier(pr);
  // 開いた製品を比較の起点にする。これで「もとの薬」が常に手元にある
  TRAY = TRAY.filter(x => x.origin !== true);
  TRAY.unshift({name: pr.name, ings: ings.map(i => i.name), kind: 'otc', prod: pr,
                origin: true, id: Date.now() + Math.random()});
  const trayItem = {name: pr.name, ings: ings.map(i => i.name), kind: 'otc'};
  let t = '';
  const yenOK = pr.yen != null && pr.ycov[0] >= 2 && pr.ycov[0] / pr.ycov[1] >= 0.5;
  if (yenOK)
    t += `<tr><th>中身の処方換算</th><td><b>1日分 約${pr.yen.toLocaleString()}円</b>`
       + (pr.ycov[0] < pr.ycov[1] ? `（分かっている${pr.ycov[1]}成分のうち${pr.ycov[0]}成分）` : '')
       + `<span class="sub">この製品に入っている成分を、国が値段を決めている処方薬の世界でそろえたら1日いくらか、という金額です。`
       + `店頭価格の1日分と並べると、差額がブランド・製剤・流通の取り分だと分かります。`
       + `実際の配合量は箱の中の説明書にしかないので、全製品を同じ条件（承認基準の1日最大分量）でそろえた比較です。`
       + `金額の大小は効き目の順位ではありません。${secLink('price')}</span></td></tr>`;
  t += `<tr><th>種類</th><td>市販薬（製品名）</td></tr>`
        + `<tr><th>製造販売業者</th><td>${esc(pr.maker || '―')}${makerNote(pr.maker)}</td></tr>`;
  const FLAG = {
    kanzo: ['甘草由来の成分が入っています', '漢方薬やほかのかぜ薬と一緒に飲むと、甘草の成分が重なります。むくみ、血圧の上昇、手足の脱力やこむら返りが出たら、これを疑ってください。'],
    maou:  ['マオウが入っています', '麻黄にはエフェドリン類が含まれます。動悸や不眠が出ることがあり、心臓や甲状腺の病気がある人は注意が要ります。'],
    kampo: ['漢方製剤です', '効能・効果が体質の条件つきで書かれています。症状だけでは選べません。'],
    'b1-unsure': ['ビタミンB1かB12か未確認', '索引の作り方の都合で、どちらか判別できていません。箱の成分欄で確かめてください。'],
  };
  const fl = (pr.flags || []).filter(f => FLAG[f]);
  if (fl.length)
    t += `<tr><th>この製品の印</th><td><ul class="flags">${fl.map(f =>
        `<li><b>${esc(FLAG[f][0])}</b><span class="sub">${esc(FLAG[f][1])}</span></li>`).join('')}</ul></td></tr>`;
  if (pr.cls.length)
    t += `<tr><th>薬効分類</th><td>${esc(pr.cls.join('、'))}<span class="sub">PMDAの検索で使われている市販薬の分類です。</span></td></tr>`;
  if (ings.length) {
    t += `<tr><th>入っている成分</th><td><ul class="flags">${ings.map(i =>
        `<li>${tierBadge(i.tier, i.tiercond)}<b>${esc(i.name)}</b>：${esc(i.purpose)}</li>`).join('')}</ul>`
      + `<span class="sub">この索引で分かっている成分だけです。ほかにも入っていることがあるので、箱の成分欄で確かめてください。</span></td></tr>`;
    t += pr.rtier
      ? `<tr><th>確認レベル</th><td>${tierBadge(tier)}この製品そのもののリスク区分です。`
        + `<span class="sub">PMDAの検索をリスク区分で分けて集めたときに分かったものです。推定ではありません。${secLink('box')}</span></td></tr>`
      : `<tr><th>確認レベル（推定）</th><td>${tierBadge(tier)}入っている成分のうち、いちばん高いものを製品の確認レベルとしています。`
        + (prodHasCond(pr) ? '条件つきの指定がある成分（「○○に限る」）は、用途が違えば当てはまらないので、この計算から外しています。' : '')
        + `<span class="sub">配合の量によって区分が変わることもあるので、箱の表示が正解です。${secLink('box')}</span></td></tr>`;
    const seen = new Set();
    for (const i of ings) {
      const key = D.compare && Object.keys(D.compare).find(k => D.compare[k].members.includes(i.name));
      if (key && !seen.has(key)) seen.add(key);
    }
  } else {
    t += `<tr><th>入っている成分</th><td>この索引では分かりません。<span class="sub">製品名で取り込んだCSVには成分が入っていません。下の案内からPMDAの添付文書を開くと、成分・分量の欄が読めます。</span></td></tr>`;
  }
  moveTrayInto(null);   // 枠を外に出してから描き直す。中に入れたままだと消えてしまう
  $('#detail').innerHTML = `<h2>${tierBadge(tier)}${esc(pr.name)}</h2>`
    + `<p class="what">${ings.length ? esc(ings.map(i => i.purpose).join(' ／ ')) : '市販薬の製品です。'}</p>`
    + `<table class="kv">${t}</table>`
    + `<div id="trayslot"></div>`
    + (ings.length ? ings.map((i, k) => {
        const c = compareBlock(i);
        if (!c) return '';
        const key = Object.keys(D.compare).find(x => D.compare[x].members.includes(i.name));
        return `<details class="cmpfold"${k === 0 ? ' open' : ''}><summary>${esc(i.name)}と同じ目的の成分をくらべる：${esc(D.compare[key].title)}</summary>${c}</details>`;
      }).join('') : '')
    + sameBlock(pr)
    + shelfBlock(pr)
    + pmdaBlock(pr.name, `「${pr.name}」の添付文書は、国の検索ページで開けます。成分・分量の欄に、入っている成分と量がすべて書かれています。`);
  $('#detail').hidden = false;
  bindPmdaCopy($('#detail'));
  bindOpenCard($('#detail'));
  $('#detail').querySelectorAll('.gomaker').forEach(b => b.onclick = () => {
    const info = MAKERS.get(b.dataset.maker);
    if (!info) return;
    document.querySelector('.tab[data-tab="maker"]').click();
    $('#makerq').value = info.name; $('#makersug').innerHTML = '';
    showMaker(info);
  });
  moveTrayInto($('#trayslot'));   // 比較の枠を、いま読んでいる位置へ持ってくる
  renderTray();
  $('#detail').scrollIntoView?.({behavior: 'smooth', block: 'start'});
}

function showDetail(o) {
  if (o.type === 'prod') return prodDetail(o.prod);
  let h = '', ing, title, world, tier, area, areaLabel, trayItem, rxClassLabel = '';
  if (o.type === 'dict') {
    ing = o.ing; title = o.hit;
    const isRxName = ing.rx.includes(o.hit), isOtcName = ing.otc.includes(o.hit);
    world = isRxName ? '処方薬（病院で処方される薬）' : isOtcName ? '市販薬（店で買える薬）' : '成分名';
    tier = isRxName ? 'rx' : ing.tier; area = ing.area; areaLabel = D.areas[area];
    trayItem = {name: title, ings: [ing.name], kind: isRxName ? 'rx' : 'otc'};
  } else {
    const [code, name, ingName, spec, price, kind] = o.row, c = classOf(code);
    ing = findIng(ingName); title = name; world = '処方薬（病院で処方される薬）'; tier = 'rx';
    area = ing ? ing.area : c.area; areaLabel = D.areas[area]; rxClassLabel = c.label;
    trayItem = {name, ings: [ing ? ing.name : ingName], kind: 'rx'};
    const p = yen(price);
    h += `<tr><th>成分・規格</th><td>${esc(ingName)}｜${esc(spec)}｜${esc(kind)}</td></tr>`;
    if (p != null) h += `<tr><th>薬価</th><td>${esc(spec)}あたり ${fmt(p)}円。3割負担なら薬代は約${fmt(Math.round(p * 3) / 10)}円<span class="sub">診察代や薬局の調剤料などは別にかかります。${secLink('line')}</span></td></tr>`;
  }
  const g = ing ? D.groups[ing.group] : null;
  const top = `<h2>${tierBadge(tier, tier === 'rx' ? '' : (ing && ing.tiercond))}${esc(title)}</h2>
    <p class="what">${ing ? esc(ing.purpose) : '成分辞書に載っていない成分です。領域は国の薬効分類から表示しています。'}</p>`;
  let t = `<tr><th>種類</th><td>${esc(world)}</td></tr>`;
  t += `<tr><th>体の領域</th><td>${esc(areaLabel)}<span class="sub">${secLink(secForArea(area, ing?.group))}</span></td></tr>`;
  if (ing && ing.uses && ing.uses.length)
    t += `<tr><th>使われ方</th><td><ul class="flags">${ing.uses.map(u => `<li>・${esc(u)}</li>`).join('')}</ul>`
       + `<span class="sub">1つの分子が、量や使う場所によっていくつもの目的に使われます。</span></td></tr>`;
  if (rxClassLabel)
    t += `<tr><th>国の届出上の分類</th><td>${esc(rxClassLabel)}（薬価リストの薬効分類）`
       + `<span class="sub">${ing && ing.rxclass ? esc(ing.rxclass) : 'この分類は、その製品を届け出たときの主な目的で付けられます。成分が何をするかの説明ではありません。'}</span></td></tr>`;
  t += h;
  if (ing) {
    t += `<tr><th>有効成分</th><td>${esc(ing.name)}${g ? `<span class="sub">分類：${esc(g)}</span>` : ''}</td></tr>`;
    const tierTxt = tier === 'rx'
      ? (ing.tier === 'rx' ? '処方のみ。同じ成分の市販薬はありません（この資料の辞書の範囲で）。' : `処方薬。同じ成分の市販薬もあります（${esc(TIERDESC[ing.tier] || ing.tier)}）。`)
      : esc(TIERDESC[ing.tier] || ing.tier)
        + (ing.tiercond ? `。ただしこの区分は<b>${esc(ing.tiercond)}</b>という条件つきで、条件から外れる製品は第2類か第3類になります。` : '');
    t += `<tr><th>確認レベル</th><td>${tierTxt}`
       + `<span class="sub">確認レベルは効き目の強さではなく、買うときに確かめることの多さです。${secLink('tier')}`
       + (ing.tiersrc ? `<br>判定の根拠：${esc(ing.tiersrc)}` : '') + '</span></td></tr>';
    if (ing.max1d)
      t += `<tr><th>1日に使える上限</th><td>${esc(ing.max1d)}<span class="sub">${esc(ing.std || '国の承認基準')}で、1日に配合できる最大の量として定められている値です。`
         + '成分ごとに桁が違いますが、これは効き目の順位ではなく、その分子が効く量が違うというだけです。</span></td></tr>';
    t += `<tr><th>市販薬の例</th><td>${esc(ing.otc.join('、') || 'なし')}</td></tr>`;
    t += `<tr><th>処方での薬名</th><td>${esc(ing.rx.join('、') || 'なし')}</td></tr>`;
    const sib = rxSummary(rxSiblings(ing));
    if (sib) t += `<tr><th>国のリスト</th><td>${sib}</td></tr>`;
    t += distRow(ing, o.type === 'yakka' ? o.row[5] : null);
    if (ing.flags.length) t += `<tr><th>注意の印</th><td><ul class="flags">${flagList(ing.flags)}</ul><span class="sub">${secLink('caution')}</span></td></tr>`;
    if (ing.note) t += `<tr><th>補足</th><td>${esc(ing.note)}</td></tr>`;
  }
  moveTrayInto(null);
  $('#detail').innerHTML = top + `<table class="kv">${t}</table><p><button id="totray" class="ghost">並べて確かめるに入れる</button></p>`
    + (ing ? compareBlock(ing) : '')
    + (ing ? ingProducts(ing) : '')
    + (ing ? pmdaBlock(ing.name, `「${ing.name}」が入っている市販薬の製品名は、国の検索ページで探せます。`) : '');
  $('#detail').hidden = false;
  bindPmdaCopy($('#detail'));
  moveTrayInto(null);
  bindOpenCard($('#detail'));
  if ($('#ingq')) { $('#ingq').addEventListener('input', renderIngProds); renderIngProds(); }
  $('#totray').onclick = () => addTray(trayItem);
  $('#detail').scrollIntoView?.({behavior: 'smooth', block: 'start'});
}

// ---- 箱の成分から調べる ----
function scanText(text) {
  const n = norm(text), used = new Array(n.length).fill(false), hits = [];
  for (const [k, ing] of ALIASES) {           // 長い成分名から順に照合し、短い名前の重複ヒットを防ぐ
    let i = n.indexOf(k);
    while (i >= 0) {
      if (!used.slice(i, i + k.length).some(Boolean)) { used.fill(true, i, i + k.length); if (!hits.includes(ing)) hits.push(ing); }
      i = n.indexOf(k, i + 1);
    }
  }
  return hits;
}
let BOXHITS = [];
function boxScan() {
  const text = $('#boxtext').value; BOXHITS = scanText(text);
  if (!text.trim()) { $('#boxresult').innerHTML = ''; return; }
  if (!BOXHITS.length) { $('#boxresult').innerHTML = '<p class="hint">辞書にある成分が見つかりませんでした。成分名の書き間違いがないか、または「名前で調べる」で成分名を探してください。</p>'; return; }
  const ranked = BOXHITS.filter(d => TORDER[d.tier]).sort((a, b) => TORDER[b.tier] - TORDER[a.tier]);
  const tier = ranked.length ? ranked[0].tier : (BOXHITS.some(d => d.tier === 'box') ? 'box' : 'rx');
  const areas = [...new Set(BOXHITS.map(d => d.area))], flags = [...new Set(BOXHITS.flatMap(d => d.flags))];
  const secs = [...new Set(BOXHITS.map(d => secForArea(d.area, d.group)))];
  const areas0 = [...new Set(BOXHITS.map(d => d.area))];
  let h = `<h3>この箱の見立て</h3>
    <p class="wkind">狙い撃ち度を見る　症状：<select id="box-sym"><option value="">選ぶ…</option>${areas0.map(a => `<option value="${a}">${esc(D.areas[a])}</option>`).join('')}</select></p>
    <div id="box-aim"></div>
    <table class="kv">
    <tr><th>確認レベル（推定）</th><td>${tierBadge(tier)}${ranked.length ? `いちばん高いのは「${esc(ranked[0].name)}」の${TIERNAME[tier]}です。` : ''}<span class="sub">このページでは、入っている成分のうちいちばん高い確認レベルを、箱の確認レベルとして推定しています。配合の量によって区分が変わることもあるので、箱の表示が正解です。${secLink('box')}</span></td></tr>
    <tr><th>体の領域</th><td>${areas.map(a => esc(D.areas[a])).join('、')}<span class="sub">${secs.map(secLink).join('　')}</span></td></tr>
    <tr><th>何をする成分か</th><td><ul class="flags">${BOXHITS.map(d => `<li>${tierBadge(d.tier, d.tiercond)}<b>${esc(d.name)}</b>：${esc(d.purpose)}</li>`).join('')}</ul></td></tr>
    ${flags.length ? `<tr><th>注意の印</th><td><ul class="flags">${flagList(flags)}</ul><span class="sub">${secLink('caution')}</span></td></tr>` : ''}
  </table>
  <p class="hint">辞書にない成分（ビタミンや生薬など）はここには出ません。</p>
  <p><label>製品名（任意）<input id="boxname" placeholder="例：〇〇かぜ薬"></label> <button id="boxtray" class="ghost">並べて確かめるに入れる</button></p>`;
  $('#boxresult').innerHTML = h;
  const sym = $('#box-sym');
  sym.onchange = () => {
    const a = sym.value, el = $('#box-aim');
    if (!a) { el.innerHTML = ''; return; }
    const hit = BOXHITS.filter(d => d.area === a || (d.group === 'combo-cold'));
    const pct = Math.round(hit.length / BOXHITS.length * 100);
    el.innerHTML = `<div class="alert${pct <= 40 ? ' crit' : ''}" style="border-color:var(--line-strong);background:var(--soft)">`
      + `辞書で分かった${BOXHITS.length}成分のうち、<b>${esc(D.areas[a])}</b>に対応するのは <b>${hit.length}成分</b>（${pct}%）です。`
      + (pct < 100 ? `残りの${BOXHITS.length - hit.length}成分（${esc(BOXHITS.filter(d => !hit.includes(d)).map(d => d.name).join('、'))}）は、この症状には関係しません。` : '')
      + `<span class="sub">症状がこれ1つなら、単味の薬のほうが無駄がありません。${secLink('tier')}</span></div>`;
  };
  $('#boxtray').onclick = () => addTray({name: $('#boxname').value.trim() || '名前なしの市販薬', ings: BOXHITS.map(d => d.name), kind: 'otc'});
}

// ---- 並べて確かめる（保存しない） ----
let TRAY = [];
function addTray(it, opt) {
  if (TRAY.some(x => x.name === it.name)) return;   // 同じ製品は二度入れない
  TRAY.push({...it, id: Date.now() + Math.random()});
  renderTray();
  if (!(opt && opt.quiet)) $('#traypanel').scrollIntoView?.({block: 'nearest', behavior: 'smooth'});
}
// 比較の枠は1つしかない。詳細を開いているあいだは詳細の中へ、閉じたら元の位置へ戻す。
// DOM ごと動かすので、中身や処理が二重にならない。
let TRAYHOME = null;
function moveTrayInto(el) {
  const panel = $('#traypanel');
  if (!panel) return;
  if (!TRAYHOME) TRAYHOME = {parent: panel.parentNode, next: panel.nextSibling};
  if (el) el.prepend(panel);
  else if (TRAYHOME.parent) TRAYHOME.parent.insertBefore(panel, TRAYHOME.next);
}
// 製品名を入れて、その場で比較リストに足す。
// 候補はボタンで出す。datalist は日本語入力中に出ないことがあり、押せる確信が持てない。
function renderTraySug() {
  const inp = $('#trayq'), box = $('#traysug');
  if (!box || !inp) return;
  const all = candidates(inp.value.trim(), {limit: 20, prodLimit: 20});
  const hits = all.filter(o => !TRAY.some(t => t.name === (o.type === 'prod' ? o.prod.name : o.type === 'dict' ? o.hit : o.row[1])));
  hits.total = all.total;
  const more = (hits.total || hits.length) - hits.length;
  box.innerHTML = hits.length
    ? hits.map((o, i) => `<button class="row sug" data-i="${i}">${rowHtml(o)}</button>`).join('')
      + (more > 0 ? `<p class="hint">ほかに${more}件あります。名前を長めに入れると絞り込めます。</p>` : '')
    : (inp.value.trim().length >= 2 ? `<p class="hint">当てはまるものがありませんでした。</p>` : '');
  box.querySelectorAll('.sug').forEach(b => b.onclick = () => {
    addTray(trayItemOf(hits[+b.dataset.i]));
    inp.value = ''; box.innerHTML = '';
  });
}
function initTrayAdd() {
  const box = $('#trayadd'), inp = $('#trayq');
  if (!box || !inp) return;
  box.hidden = !(window.Products && Products.ready);
  inp.addEventListener('input', renderTraySug);
  inp.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const first = $('#traysug .sug');
    if (first) first.click();
  });
}
function renderTray() {
  // 製品名で足せるなら、空でもパネルを出しておく（入口が見えないと使われない）
  const panel = $('#traypanel');
  if (!panel) return;
  panel.hidden = !TRAY.length && !(window.Products && Products.ready);
  const inDetail = !!panel.closest('#detail');
  const h = panel.querySelector('h2');
  if (h) h.textContent = inDetail ? 'この製品と、ほかの薬をくらべる' : '並べて確かめる';
  const lab = panel.querySelector('label[for="trayq"]');
  if (lab) lab.textContent = inDetail ? 'くらべたい薬の名前（製品名でも成分名でも）' : '薬の名前を入れて足す（製品名でも成分名でも）';
  const infos = TRAY.map(it => { const known = it.ings.map(findIng).filter(Boolean); const groups = new Set(known.map(d => d.group)); if (groups.has('combo-cold')) ['apap', 'antihist', 'nsaid'].forEach(x => groups.add(x)); return {known, groups}; });
  const alerts = [], ingCount = {}, seen = new Set();
  TRAY.forEach((it, i) => it.ings.forEach(n => { const k = findIng(n)?.name || n; (ingCount[k] ||= new Set()).add(it.name); }));
  for (const [k, v] of Object.entries(ingCount)) if (v.size > 1) { seen.add([...v].sort().join('|')); alerts.push(['crit', `同じ成分「${k}」が ${[...v].join('、')} に入っています。一緒に使うと、その成分を二重にとることになります。`]); }
  for (const [g, label] of Object.entries(D.groups)) { if (g === 'combo-cold') continue; const v = TRAY.filter((it, i) => infos[i].groups.has(g)).map(it => it.name); if (v.length > 1 && !seen.has([...v].sort().join('|'))) alerts.push(['warn', `${label}が複数の薬（${v.join('、')}）に入っています。同じ働きの成分が重なるので、一緒に使う前に薬剤師に確認を。`]); }
  const anti = TRAY.filter((it, i) => infos[i].groups.has('anticoagulant')), nsa = TRAY.filter((it, i) => infos[i].groups.has('nsaid'));
  if (anti.length && nsa.length) alerts.push(['crit', `血栓を防ぐ薬（${anti.map(x => x.name).join('、')}）と痛み止め（${nsa.map(x => x.name).join('、')}）があります。自己判断で併用せず、医師・薬剤師に相談を。`]);
  // 並べる目的は2つある。「どれを買うか選ぶ」ときと「一緒に飲んでよいか確かめる」ときで、
  // 重なりの意味が逆になる。選んでいる途中で警告を先頭に積むと誤解を招くので、
  // 比較は上に出し、重なりの注意はたたんで下に置く。
  $('#alerts').innerHTML = alerts.length
    ? `<details class="overlap"><summary>2つ以上を<b>一緒に飲む</b>場合の注意（${alerts.length}件）</summary>`
      + `<p class="hint">どれか1つを選ぶために並べているなら、成分が重なっているのは当たり前です。`
      + `下の注意は、2つ以上を同時に飲もうとしている場合にだけ当てはまります。</p>`
      + alerts.map(([c, t]) => `<div class="alert ${c === 'crit' ? 'crit' : ''}">${esc(t)}</div>`).join('')
      + `</details>`
    : (TRAY.length > 1 ? '<p class="hint">この辞書で分かる範囲では、成分の重なりは見つかりませんでした。</p>' : '');
  // 症状の手当てが分かるものはカードで並べ、それ以外は一覧で出す
  const asCards = TRAY.filter(it => prodGroups(it.prod || {ing: it.ings}).length);
  $('#traycards').innerHTML = asCards.length > 1
    ? prodCards(asCards.map(it => ({...(it.prod || {}), name: it.name, ing: it.ings})),
                {ref: (TRAY.find(x => x.origin) || asCards[0] || {}).name,
                 remove: pr => (TRAY.find(x => x.name === pr.name) || {}).id})
    : '';
  bindOpenCard($('#traycards'));
  $('#traycards').querySelectorAll('.del').forEach(b => b.onclick = () => {
    TRAY = TRAY.filter(x => String(x.id) !== b.dataset.id); renderTray();
  });
  const rest = TRAY.filter(it => !asCards.includes(it));
  $('#tray').innerHTML = rest.map(it => `<div class="item"><div class="top"><b>${esc(it.name)}</b><span class="sub">${it.kind === 'rx' ? '処方薬' : '市販薬'}｜${it.ings.map(n => esc(n) + (findIng(n) ? '' : '（辞書外）')).join('、')}</span><button class="ghost del" data-id="${it.id}">外す</button></div></div>`).join('');
  $('#tray').querySelectorAll('.del').forEach(b => b.onclick = () => { TRAY = TRAY.filter(x => String(x.id) !== b.dataset.id); renderTray(); });
}
boot();
