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
const AREA_ORDER = ['brain','pain','nose','lung','stomach','gut','skin','muscle','heart','infection','hormone','kampo','urinary','vitamin','other'];
const TIER_RANK = {S:4,A:3,B:2,C:1};
// ---- 解説ページの節（index.html の見出しID） ----
const SEC = {
  line: ['h-市販薬-処方薬-保険-3割負担-の境目', '市販薬・処方薬・保険の境目'],
  tier: ['h-市販薬を見る3つの軸', '市販薬を見る3つの軸'],
  price: ['h-高いほど効く-は本当か', '「高いほど効く」は本当か'],
  pain: ['h-熱-痛み-頭痛-生理痛-歯痛-発熱', '熱・痛み'],
  cold: ['h-かぜ', 'かぜ'],
  lung: ['h-咳-痰', '咳・痰'],
  nose: ['h-鼻-目のアレルギー-花粉症など', '鼻・目のアレルギー'],
  stomach: ['h-胃-胸やけ-胃痛-胃もたれ', '胃'],
  gut: ['h-腸-下痢-便秘', '腸'],
  skin: ['h-皮膚-湿疹-かぶれ-虫さされ-水虫', '皮膚'],
  muscle: ['h-筋肉-関節の痛み-湿布-塗り薬', '筋肉・関節の痛み'],
  rx: ['h-処方薬の世界', '処方薬の世界'],
  box: ['h-薬はどう届くか-箱の読み方', '箱の読み方'],
  caution: ['h-注意事項のまとめ', '注意事項のまとめ'],
};
const secLink = k => SEC[k] ? `<a href="index.html#${encodeURI(SEC[k][0])}">解説「${esc(SEC[k][1])}」</a>` : '';
const secForArea = (area, group) => group === 'combo-cold' ? 'cold' : (SEC[area] && !['line','tier','price','rx','box','caution'].includes(area) ? area : 'rx');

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
const TIERNAME = {S:'確認S',A:'確認A',B:'確認B',C:'確認C',box:'市販あり・箱で確認',rx:'処方のみ'};
const tierBadge = t => `<span class="tier t-${t}">${esc(TIERNAME[t] || t)}</span>`;
const flagList = fs => fs.length ? fs.map(f => `<li><span class="flag">【${esc(f)}】</span>${esc(D.flags[f] || '')}</li>`).join('') : '';

async function boot() {
  D = await (await fetch('data/ingredients.json')).json();
  for (const ing of D.ingredients) for (const a of [ing.name, ...ing.otc, ...ing.rx]) if (a) byAlias.set(norm(a), ing);
  // 「（外用）」などを外した名前は、先に出てくる成分（飲み薬）を優先する
  for (const ing of D.ingredients) { const k = norm(stripName(ing.name)); if (!byAlias.has(k)) byAlias.set(k, ing); }
  // 箱の成分欄から探すときの照合語（成分名だけ。製品名は使わない）
  const am = new Map(); for (const i of D.ingredients) { const k = norm(stripName(i.name)); if (k.length >= 3 && !am.has(k)) am.set(k, i); }
  ALIASES = [...am].sort((a, b) => b[0].length - a[0].length);
  if (await Yakka.load()) { YAKKA = Yakka.rows; YMETA = Yakka.meta; }
  for (const r of YAKKA) { const k = norm(r[2]); if (!yByIng.has(k)) yByIng.set(k, []); yByIng.get(k).push(r); }
  $('#dbinfo').textContent = YAKKA.length
    ? `成分辞書 ${D.ingredients.length}件 ＋ 国の薬価基準収載品目 ${YAKKA.length.toLocaleString()}件（${YMETA?.source_date || ''}）から探します。`
    : `成分辞書 ${D.ingredients.length}件から探します（国の薬価リスト data/yakka.json がまだ入っていないので、処方薬の製品名は探せません）。`;
  $('#q').addEventListener('input', search);
  $('#boxtext').addEventListener('input', boxScan);
  document.querySelectorAll('.tab').forEach(b => b.onclick = () => {
    document.querySelectorAll('.tab').forEach(x => x.classList.toggle('on', x === b));
    $('#tab-name').hidden = b.dataset.tab !== 'name'; $('#tab-box').hidden = b.dataset.tab !== 'box'; $('#detail').hidden = true;
  });
  const q = new URLSearchParams(location.search).get('q'); if (q) { $('#q').value = q; search(); }
}

// ---- 名前で調べる ----
let OUT = [];
function search() {
  const q = norm($('#q').value); OUT = [];
  if (q.length < 2) { $('#results').innerHTML = ''; return; }
  for (const ing of D.ingredients) {
    const hit = [ing.name, ...ing.otc, ...ing.rx].find(a => norm(a).includes(q));
    if (hit) OUT.push({type: 'dict', ing, hit});
  }
  const seenName = new Set(); let n = 0;
  for (const r of YAKKA) {
    if (n >= 50) break;
    if (norm(r[1]).includes(q) || norm(r[2]).includes(q)) { const k = r[1] + '|' + r[3]; if (seenName.has(k)) continue; seenName.add(k); OUT.push({type: 'yakka', row: r}); n++; }
  }
  $('#results').innerHTML = OUT.length
    ? OUT.map((o, i) => `<button class="row" data-i="${i}">${o.type === 'dict'
        ? `${tierBadge(o.ing.tier)}<b>${esc(o.hit)}</b><span class="sub">成分：${esc(o.ing.name)}｜${esc(D.areas[o.ing.area])}｜${esc(o.ing.purpose)}</span>`
        : `${tierBadge('rx')}<b>${esc(o.row[1])}</b><span class="sub">${esc(o.row[3])}｜成分：${esc(o.row[2])}｜${esc(classOf(o.row[0]).label)}</span>`}</button>`).join('')
      + (n >= 50 ? '<p class="hint">候補が多いので50件まで表示しています。名前を長めに入れると絞り込めます。</p>' : '')
    : '<p class="hint">見つかりませんでした。成分名でも試してください。市販薬は「箱の成分から調べる」で、箱の成分欄から調べられます。</p>';
  $('#results').querySelectorAll('.row').forEach(b => b.onclick = () => showDetail(OUT[+b.dataset.i]));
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
  return `<tr><th>同じ効果群の中</th><td>薬効分類 ${esc(s.cls)} の${peers.length}品目の中での位置${distMap(peers, mine, ing.name)}` +
    `<span class="sub">値段が高い成分ほど効く、とはかぎりません。${secLink('price')}</span></td></tr>`;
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

function showDetail(o) {
  let h = '', ing, title, world, tier, area, areaLabel, trayItem;
  if (o.type === 'dict') {
    ing = o.ing; title = o.hit;
    const isRxName = ing.rx.includes(o.hit), isOtcName = ing.otc.includes(o.hit);
    world = isRxName ? '処方薬（病院で処方される薬）' : isOtcName ? '市販薬（店で買える薬）' : '成分名';
    tier = isRxName ? 'rx' : ing.tier; area = ing.area; areaLabel = D.areas[area];
    trayItem = {name: title, ings: [ing.name], kind: isRxName ? 'rx' : 'otc'};
  } else {
    const [code, name, ingName, spec, price, kind] = o.row, c = classOf(code);
    ing = findIng(ingName); title = name; world = '処方薬（病院で処方される薬）'; tier = 'rx';
    area = c.area; areaLabel = `${D.areas[area]}（薬効分類：${c.label}）`;
    trayItem = {name, ings: [ing ? ing.name : ingName], kind: 'rx'};
    const p = yen(price);
    h += `<tr><th>成分・規格</th><td>${esc(ingName)}｜${esc(spec)}｜${esc(kind)}</td></tr>`;
    if (p != null) h += `<tr><th>薬価</th><td>${esc(spec)}あたり ${fmt(p)}円。3割負担なら薬代は約${fmt(Math.round(p * 3) / 10)}円<span class="sub">診察代や薬局の調剤料などは別にかかります。${secLink('line')}</span></td></tr>`;
  }
  const g = ing ? D.groups[ing.group] : null;
  const top = `<h2>${tierBadge(tier)}${esc(title)}</h2>
    <p class="what">${ing ? esc(ing.purpose) : '成分辞書に載っていない成分です。領域は国の薬効分類から表示しています。'}</p>`;
  let t = `<tr><th>種類</th><td>${esc(world)}</td></tr>`;
  t += `<tr><th>体の領域</th><td>${esc(areaLabel)}<span class="sub">${secLink(secForArea(area, ing?.group))}</span></td></tr>`;
  t += h;
  if (ing) {
    t += `<tr><th>有効成分</th><td>${esc(ing.name)}${g ? `<span class="sub">分類：${esc(g)}</span>` : ''}</td></tr>`;
    const tierTxt = tier === 'rx'
      ? (ing.tier === 'rx' ? '処方のみ。同じ成分の市販薬はありません（この資料の辞書の範囲で）。' : `処方薬。同じ成分の市販薬もあります（${esc(D.tiers[ing.tier])}）。`)
      : esc(D.tiers[ing.tier]) + (ing.tier === 'box' ? '。製品ごとに第2類か第3類かが違うので、箱の表示が正解です。' : '');
    t += `<tr><th>確認レベル</th><td>${tierTxt}<span class="sub">確認レベルは効き目の強さではなく、買うときに確かめることの多さです。${secLink('tier')}</span></td></tr>`;
    t += `<tr><th>市販薬の例</th><td>${esc(ing.otc.join('、') || 'なし')}</td></tr>`;
    t += `<tr><th>処方での薬名</th><td>${esc(ing.rx.join('、') || 'なし')}</td></tr>`;
    const sib = rxSummary(rxSiblings(ing));
    if (sib) t += `<tr><th>国のリスト</th><td>${sib}</td></tr>`;
    t += distRow(ing, o.type === 'yakka' ? o.row[5] : null);
    if (ing.flags.length) t += `<tr><th>注意の印</th><td><ul class="flags">${flagList(ing.flags)}</ul><span class="sub">${secLink('caution')}</span></td></tr>`;
    if (ing.note) t += `<tr><th>補足</th><td>${esc(ing.note)}</td></tr>`;
  }
  $('#detail').innerHTML = top + `<table class="kv">${t}</table><p><button id="totray" class="ghost">並べて確かめるに入れる</button></p>`;
  $('#detail').hidden = false;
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
  const ranked = BOXHITS.filter(d => TIER_RANK[d.tier]).sort((a, b) => TIER_RANK[b.tier] - TIER_RANK[a.tier]);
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
    <tr><th>何をする成分か</th><td><ul class="flags">${BOXHITS.map(d => `<li>${tierBadge(d.tier)}<b>${esc(d.name)}</b>：${esc(d.purpose)}</li>`).join('')}</ul></td></tr>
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
function addTray(it) { TRAY.push({...it, id: Date.now() + Math.random()}); renderTray(); $('#traypanel').scrollIntoView?.({behavior: 'smooth'}); }
function renderTray() {
  $('#traypanel').hidden = !TRAY.length;
  const infos = TRAY.map(it => { const known = it.ings.map(findIng).filter(Boolean); const groups = new Set(known.map(d => d.group)); if (groups.has('combo-cold')) ['apap', 'antihist', 'nsaid'].forEach(x => groups.add(x)); return {known, groups}; });
  const alerts = [], ingCount = {}, seen = new Set();
  TRAY.forEach((it, i) => it.ings.forEach(n => { const k = findIng(n)?.name || n; (ingCount[k] ||= new Set()).add(it.name); }));
  for (const [k, v] of Object.entries(ingCount)) if (v.size > 1) { seen.add([...v].sort().join('|')); alerts.push(['crit', `同じ成分「${k}」が ${[...v].join('、')} に入っています。一緒に使うと、その成分を二重にとることになります。`]); }
  for (const [g, label] of Object.entries(D.groups)) { if (g === 'combo-cold') continue; const v = TRAY.filter((it, i) => infos[i].groups.has(g)).map(it => it.name); if (v.length > 1 && !seen.has([...v].sort().join('|'))) alerts.push(['warn', `${label}が複数の薬（${v.join('、')}）に入っています。同じ働きの成分が重なるので、一緒に使う前に薬剤師に確認を。`]); }
  const anti = TRAY.filter((it, i) => infos[i].groups.has('anticoagulant')), nsa = TRAY.filter((it, i) => infos[i].groups.has('nsaid'));
  if (anti.length && nsa.length) alerts.push(['crit', `血栓を防ぐ薬（${anti.map(x => x.name).join('、')}）と痛み止め（${nsa.map(x => x.name).join('、')}）があります。自己判断で併用せず、医師・薬剤師に相談を。`]);
  $('#alerts').innerHTML = alerts.length ? alerts.map(([c, t]) => `<div class="alert ${c === 'crit' ? 'crit' : ''}">${esc(t)}</div>`).join('') : (TRAY.length > 1 ? '<p class="hint">この辞書で分かる範囲では、成分の重なりは見つかりませんでした。</p>' : '');
  $('#tray').innerHTML = TRAY.map((it, i) => `<div class="item"><div class="top"><b>${esc(it.name)}</b><span class="sub">${it.kind === 'rx' ? '処方薬' : '市販薬'}｜${it.ings.map(n => esc(n) + (findIng(n) ? '' : '（辞書外）')).join('、')}</span><button class="ghost del" data-id="${it.id}">外す</button></div></div>`).join('');
  $('#tray').querySelectorAll('.del').forEach(b => b.onclick = () => { TRAY = TRAY.filter(x => String(x.id) !== b.dataset.id); renderTray(); });
}
boot();
