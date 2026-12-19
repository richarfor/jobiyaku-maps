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
const LS_KEY = 'jobiyaku-cabinet-v1';
let D = null, YAKKA = [], YMETA = null, byAlias = new Map();
const $ = s => document.querySelector(s);
const norm = s => (s || '').normalize('NFKC').replace(/[\s　・（）()「」]/g, '').replace(/[ぁ-ん]/g, c => String.fromCharCode(c.charCodeAt(0) + 0x60)).toLowerCase();
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

function classOf(code) {
  const c3 = String(code || '').slice(0, 3), c2 = c3.slice(0, 2);
  if (CLASS3[c3]) return {area: CLASS3[c3][0], label: CLASS3[c3][1]};
  if (CLASS2[c2]) return {area: CLASS2[c2], label: '薬効分類 ' + c3};
  return {area: 'other', label: '薬効分類 ' + c3};
}
function findIng(name) {
  const n = norm(name); if (!n) return null;
  if (byAlias.has(n)) return byAlias.get(n);
  // 塩や水和物の違いを吸収：辞書の成分名で始まるものを探す（長い名前を優先）
  let best = null;
  for (const ing of D.ingredients) { const k = norm(ing.name.replace(/（.*?）/g, '')); if (k.length >= 3 && n.startsWith(k) && (!best || k.length > norm(best.name).length)) best = ing; }
  return best;
}
const tierBadge = t => `<span class="tier t-${t}">${esc({S:'Tier S',A:'Tier A',B:'Tier B',C:'Tier C',box:'市販あり・箱で確認',rx:'処方のみ'}[t] || t)}</span>`;
const flagChips = fs => fs.map(f => `<span class="flag" title="${esc(D.flags[f] || '')}">【${esc(f)}】</span>`).join('');

async function boot() {
  D = await (await fetch('data/ingredients.json')).json();
  for (const ing of D.ingredients) for (const a of [ing.name, ...ing.otc, ...ing.rx]) if (a) byAlias.set(norm(a), ing);
  $('#inglist').innerHTML = D.ingredients.map(i => `<option value="${esc(i.name)}">`).join('');
  try { const r = await fetch('data/yakka.json'); if (r.ok) { const j = await r.json(); YAKKA = j.rows || []; YMETA = j.meta || null; } } catch (e) {}
  $('#dbinfo').textContent = YAKKA.length ? `成分辞書 ${D.ingredients.length}件 ＋ 国の薬価基準収載品目 ${YAKKA.length.toLocaleString()}件（${YMETA?.source_date || ''}）で検索します。` : `成分辞書 ${D.ingredients.length}件で検索します（国の薬価リストのデータ data/yakka.json はまだ入っていません）。`;
  $('#q').addEventListener('input', search); bindForm(); render();
}

function search() {
  const q = norm($('#q').value), out = [];
  if (q.length < 2) { $('#results').innerHTML = ''; return; }
  for (const ing of D.ingredients) {
    const hit = [ing.name, ...ing.otc, ...ing.rx].find(a => norm(a).includes(q));
    if (hit) out.push({type: 'dict', ing, hit});
  }
  let n = 0;
  for (const r of YAKKA) { if (n >= 40) break; if (norm(r[1]).includes(q) || norm(r[2]).includes(q)) { out.push({type: 'yakka', row: r}); n++; } }
  $('#results').innerHTML = out.length ? out.slice(0, 60).map((o, i) => resultCard(o, i)).join('') : '<p class="hint">見つかりませんでした。成分名でも試してください。辞書にない市販薬は、下の登録欄で成分を選んで登録できます。</p>';
  $('#results').querySelectorAll('button[data-i]').forEach(b => b.onclick = () => prefill(out[+b.dataset.i]));
}
function resultCard(o, i) {
  if (o.type === 'dict') {
    const g = o.ing;
    return `<div class="res"><h3>${tierBadge(g.tier)}${esc(g.name)}</h3>
      <div class="meta">${esc(D.areas[g.area])}｜${esc(g.purpose)} ${flagChips(g.flags)}</div>
      <div class="meta">市販の例：${esc(g.otc.join('、') || '―')}／処方での薬名：${esc(g.rx.join('、') || '―')}${g.note ? '／' + esc(g.note) : ''}</div>
      <button data-i="${i}" class="ghost">この成分で登録欄に入れる</button></div>`;
  }
  const [code, name, ingName, spec, price, kind] = o.row, c = classOf(code), m = findIng(ingName);
  const otcInfo = m && m.tier !== 'rx' ? `同じ成分の市販薬あり（${tierBadge(m.tier)}）` : '市販薬には同じ成分なし（辞書の範囲で）';
  return `<div class="res"><h3>${tierBadge('rx')}${esc(name)}</h3>
    <div class="meta">成分：${esc(ingName)}｜${esc(spec)}｜薬価 ${esc(price)}円｜${esc(kind)}</div>
    <div class="meta">${esc(D.areas[c.area])}（${esc(c.label)}）｜${otcInfo}${m ? '｜' + esc(m.purpose) : ''}</div>
    <button data-i="${i}" class="ghost">この薬を登録欄に入れる</button></div>`;
}
let chips = [];
function prefill(o) {
  if (o.type === 'dict') { $('#f-name').value = o.hit; $('#f-kind').value = o.ing.rx.includes(o.hit) || o.ing.tier === 'rx' ? 'rx' : 'otc'; chips = [o.ing.name]; $('#f-purpose').value = o.ing.purpose; }
  else { const [code, name, ingName] = o.row, m = findIng(ingName); $('#f-name').value = name; $('#f-kind').value = 'rx'; chips = [m ? m.name : ingName]; $('#f-purpose').value = m ? m.purpose : classOf(code).label; $('#f-name').dataset.code = code; }
  drawChips(); $('#addpanel').scrollIntoView?.({behavior: 'smooth'});
}
function drawChips() { $('#f-chips').innerHTML = chips.map((c, i) => `<span class="chip">${esc(c)}${findIng(c) ? '' : '（辞書外）'}<b data-x="${i}">×</b></span>`).join(''); $('#f-chips').querySelectorAll('b').forEach(b => b.onclick = () => { chips.splice(+b.dataset.x, 1); drawChips(); }); }
function bindForm() {
  $('#f-ing').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.value.trim()) { e.preventDefault(); chips.push(e.target.value.trim()); e.target.value = ''; drawChips(); } });
  $('#f-ing').addEventListener('change', e => { if (e.target.value.trim() && findIng(e.target.value)) { chips.push(e.target.value.trim()); e.target.value = ''; drawChips(); } });
  $('#f-clear').onclick = clearForm;
  $('#f-add').onclick = () => {
    const name = $('#f-name').value.trim(); if (!name) { alert('製品名を入れてください'); return; }
    if (!chips.length && findIng(name)) chips = [findIng(name).name];
    const items = load();
    items.push({id: Date.now(), name, kind: $('#f-kind').value, tier: $('#f-tier').value, exp: $('#f-exp').value, purpose: $('#f-purpose').value.trim(), ings: [...chips], note: $('#f-note').value.trim(), code: $('#f-name').dataset.code || '', added: new Date().toISOString().slice(0, 10)});
    save(items); clearForm(); render();
  };
  $('#exp').onclick = () => { const b = new Blob([JSON.stringify(load(), null, 1)], {type: 'application/json'}); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'jobiyaku-backup.json'; a.click(); };
  $('#imp').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const j = JSON.parse(await f.text()); if (Array.isArray(j)) { save(j); render(); } } catch (x) { alert('読み込めませんでした'); } };
  $('#wipe').onclick = () => { if (confirm('登録した薬をすべて削除します。元に戻せません。よろしいですか？')) { save([]); render(); } };
}
function clearForm() { ['#f-name', '#f-exp', '#f-purpose', '#f-note', '#f-ing'].forEach(s => $(s).value = ''); $('#f-tier').value = ''; $('#f-name').dataset.code = ''; chips = []; drawChips(); }
function load() { try { return JSON.parse(localStorage.getItem(LS_KEY)) || []; } catch (e) { return []; } }
function save(v) { try { localStorage.setItem(LS_KEY, JSON.stringify(v)); } catch (e) { alert('このブラウザでは保存できませんでした'); } }

function itemInfo(it) {
  const ings = it.ings.map(n => ({n, d: findIng(n)}));
  const known = ings.filter(x => x.d).map(x => x.d);
  let tier = it.kind === 'rx' ? 'rx' : (it.tier || null);
  if (!tier) { const r = known.filter(d => TIER_RANK[d.tier]).sort((a, b) => TIER_RANK[b.tier] - TIER_RANK[a.tier]); tier = r.length ? r[0].tier : 'box'; }
  const area = it.code ? classOf(it.code).area : (known[0]?.area || 'other');
  const flags = [...new Set(known.flatMap(d => d.flags))];
  const groups = new Set(known.map(d => d.group)); if (groups.has('combo-cold')) ['apap', 'antihist', 'nsaid'].forEach(g => groups.add(g));
  return {ings, tier, area, flags, groups};
}
function render() {
  const items = load(), infos = items.map(itemInfo), alerts = [], today = new Date().toISOString().slice(0, 10);
  const soon = new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10);
  const ingCount = {}; items.forEach((it, i) => infos[i].ings.forEach(x => { const k = x.d ? x.d.name : x.n; (ingCount[k] ||= []).push(it.name); }));
  const seen = new Set();
  for (const [k, v] of Object.entries(ingCount)) if (v.length > 1) { seen.add([...v].sort().join('|')); alerts.push(['crit', `同じ成分「${k}」が ${v.join('、')} に入っています。同時に飲まないでください。`]); }
  for (const [g, label] of Object.entries(D.groups)) { if (g === 'combo-cold') continue; const v = items.filter((it, i) => infos[i].groups.has(g)).map(it => it.name); if (v.length > 1 && !seen.has([...v].sort().join('|'))) alerts.push(['warn', `${label}が複数の薬（${v.join('、')}）に入っています。同じ働きの成分が重なるので、一緒に飲む前に薬剤師に確認を。`]); }
  const anti = items.filter((it, i) => infos[i].groups.has('anticoagulant')), nsa = items.filter((it, i) => infos[i].groups.has('nsaid'));
  if (anti.length && nsa.length) alerts.push(['crit', `血栓を防ぐ薬（${anti.map(x => x.name).join('、')}）と痛み止め（${nsa.map(x => x.name).join('、')}）があります。自己判断で併用せず、医師・薬剤師に相談を。`]);
  items.forEach(it => { if (it.exp && it.exp < today) alerts.push(['warn', `「${it.name}」は使用期限（${it.exp}）を過ぎています。`]); else if (it.exp && it.exp < soon) alerts.push(['warn', `「${it.name}」の使用期限（${it.exp}）が近づいています。`]); });
  const fl = new Set(infos.flatMap(x => x.flags));
  if (fl.has('15')) alerts.push(['warn', '15歳未満に使えない成分を含む薬があります（【15】の印）。子どもに使う前に確認を。']);
  if (fl.has('妊')) alerts.push(['warn', '妊娠後期に使えない成分を含む薬があります（【妊】の印）。']);
  $('#alerts').innerHTML = alerts.map(([c, t]) => `<div class="alert ${c === 'crit' ? 'crit' : ''}">${esc(t)}</div>`).join('');
  if (!items.length) { $('#cabinet').innerHTML = '<p class="hint">まだ登録がありません。上の検索から登録してください。</p>'; return; }
  let html = '';
  for (const a of AREA_ORDER) {
    const list = items.map((it, i) => [it, infos[i]]).filter(([, f]) => f.area === a); if (!list.length) continue;
    html += `<div class="area">${esc(D.areas[a])}</div>`;
    for (const [it, f] of list) html += `<div class="item"><div class="top">${tierBadge(f.tier)}<b>${esc(it.name)}</b>${flagChips(f.flags)}<button class="ghost del" data-id="${it.id}">削除</button></div>
      <div class="sub">目的：${esc(it.purpose || '（未入力）')}</div>
      <div class="sub">成分：${f.ings.map(x => esc(x.n) + (x.d ? '' : '（辞書外）')).join('、') || '（未入力）'}</div>
      <div class="sub">${it.kind === 'rx' ? '処方薬' : '市販薬'}${it.exp ? '｜使用期限 ' + esc(it.exp) : ''}${it.note ? '｜' + esc(it.note) : ''}</div></div>`;
  }
  $('#cabinet').innerHTML = html;
  $('#cabinet').querySelectorAll('.del').forEach(b => b.onclick = () => { save(load().filter(x => String(x.id) !== b.dataset.id)); render(); });
}
boot();
