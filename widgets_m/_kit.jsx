// ---- スマートフォン用の図を作るための共通部品（各図の先頭に連結して使う） ----
const INK = 'var(--cds-text-primary)', QUIET = 'var(--cds-text-secondary)', EDGE = 'var(--cds-chart-axis)', GRID = 'var(--cds-chart-grid)', TINT = 'var(--cds-chart-reference-tint)';
const K1 = 'var(--cds-chart-categorical-1)', K2 = 'var(--cds-chart-categorical-2)', K3 = 'var(--cds-chart-categorical-3)', K4 = 'var(--cds-chart-categorical-4)', K5 = 'var(--cds-chart-categorical-5)';
const GOOD = 'var(--cds-chart-status-good)', WARN = 'var(--cds-chart-status-warning)', CRIT = 'var(--cds-chart-status-critical)';
let W = 340, M = 10, IW = W - 2 * M;
// 文字幅の見積もり（和文は1文字＝文字サイズ、英数字は約0.6）
const cw = ch => /[\x20-\x7e]/.test(ch) ? (ch === ' ' ? 0.32 : /[A-Z]/.test(ch) ? 0.68 : 0.58) : 1;
const tw = (s, fs) => [...s].reduce((a, c) => a + cw(c), 0) * fs;
const NOHEAD = '、。）」』，．・ー〜！？％)]：:';
const wrap = (s, fs, maxW) => {
  const out = [];
  String(s).split('\n').forEach(para => {
    const toks = para.match(/[A-Za-z0-9.\-+/%（）()]+(?=[A-Za-z0-9])|[A-Za-z0-9.\-+/%]+|./gu) || [''];
    let cur = '';
    toks.forEach(t => {
      if (cur && tw(cur + t, fs) > maxW && !NOHEAD.includes(t)) { out.push(cur); cur = t.trimStart(); }
      else cur += t;
    });
    out.push(cur);
  });
  // 最後の行が2文字以下にならないよう、前の行から文字を回す
  for (let i = out.length - 1; i > 0; i--) { const a = [...out[i - 1]], b = [...out[i]]; if (b.length <= 2 && a.length > 4) { let m = 2; while (m < a.length - 2 && (NOHEAD.includes(a[a.length - m]) || (/[A-Za-z0-9]/.test(a[a.length - m]) && /[A-Za-z0-9]/.test(a[a.length - m - 1] || '')))) m++; out[i - 1] = a.slice(0, a.length - m).join(''); out[i] = a.slice(a.length - m).join('') + out[i]; } }
  return out;
};
let KEY = 0;
const k = () => 'k' + (KEY++);
// 文字の行を描く
const lines = (rows, x, y, anchor) => rows.map((r, i) => <text key={k()} x={x} y={y + r.dy} fontSize={r.fs} fontWeight={r.fw || 400} fill={r.fill} textAnchor={anchor}>{r.t}</text>);
// 見出し・本文・補足を、幅wに合わせて行に分ける
const layout = (spec, w) => {
  const rows = []; let y = 0;
  const add = (t, fs, fw, fill, lh) => wrap(t, fs, w * 0.97).forEach(s => { y += lh; rows.push({t: s, fs, fw, fill, dy: y - lh * 0.28}); });
  if (spec.h) [].concat(spec.h).forEach(t => add(t, spec.hs || 14.5, 700, spec.hc || INK, 21));
  if (spec.h && (spec.l || spec.q)) y += 4;
  (spec.l || []).forEach(t => add(t, spec.fs || 13.5, spec.lw || 400, INK, 20));
  (spec.q || []).forEach(t => add(t, spec.fs || 13.5, 400, QUIET, 20));
  return {rows, h: y};
};
// 部品は「幅を受け取って {h, d(x,y)} を返す関数」
const T = s => w => { const L = layout({h: s, hs: 16}, w); return {h: L.h + 4, d: (x, y) => <g key={k()}>{lines(L.rows, x, y, 'start')}</g>}; };
const Bx = o => (w, H) => {
  const pad = o.pad ?? 14, L = layout(o, w - 2 * pad), h = Math.max(H || 0, L.h + 2 * pad - 2, o.minH || 0);
  const c = o.c, center = o.al === 'c';
  return {h, d: (x, y) => <g key={k()}>
    <rect x={x} y={y} width={w} height={h} rx='9' fill={o.fill || (c ? c : 'none')} fillOpacity={o.fill ? 1 : (c ? (o.op ?? 0.12) : 1)} stroke={o.stroke || c || EDGE} strokeWidth={c ? 1.75 : 1.25} strokeDasharray={o.dash ? '5 4' : undefined}/>
    {lines(L.rows, center ? x + w / 2 : x + pad, y + pad - 2 + (center && H ? (h - L.h - 2 * pad + 2) / 2 : 0), center ? 'middle' : 'start')}
    {o.extra ? o.extra(x, y, w, h) : null}
  </g>};
};
const N = (s, o = {}) => Bx({l: [].concat(s), fill: TINT, stroke: EDGE, al: o.al || 'l', fs: 13, ...o});
const Txt = (s, o = {}) => w => { const L = layout({l: [].concat(s), fs: o.fs || 13.5}, w); const rows = L.rows.map(r => ({...r, fill: o.fill || QUIET, fw: o.fw})); return {h: L.h, d: (x, y) => <g key={k()}>{lines(rows, o.al === 'c' ? x + w / 2 : o.al === 'r' ? x + w : x, y, o.al === 'c' ? 'middle' : o.al === 'r' ? 'end' : 'start')}</g>}; };
const Sp = h => () => ({h, d: () => null});
const Raw = (h, f) => w => ({h, d: (x, y) => <g key={k()}>{f(x, y, w)}</g>});
// 下向きの矢印（at：横位置の割合、label：横に添える文字）
const A = (o = {}) => w => ({h: o.h || 26, d: (x, y) => { const ax = x + w * (o.at ?? 0.5), h = o.h || 26; return <g key={k()}><path d={`M${ax} ${y + 2}V${y + h - 3}`} fill='none' stroke={o.c || EDGE} strokeWidth='1.5' markerEnd={`url(#${ID}-a)`}/>{o.label ? <text x={ax + 10} y={y + h / 2 + 5} fontSize='12.5' fill={QUIET}>{o.label}</text> : null}</g>; }});
const Row = (els, o = {}) => (w, Hf) => {
  const gap = o.gap ?? 10, r = o.r || els.map(() => 1), tot = r.reduce((a, b) => a + b, 0), avail = w - gap * (els.length - 1);
  const ws = r.map(v => avail * v / tot), first = els.map((e, i) => e(ws[i])), H = Math.max(Hf || 0, ...first.map(n => n.h));
  const nodes = els.map((e, i) => e(ws[i], o.noStretch ? undefined : H));
  return {h: H, ws, d: (x, y) => { let cx = x; return <g key={k()}>{nodes.map((n, i) => { const g = n.d(cx, y); cx += ws[i] + gap; return g; })}{o.arrows ? o.arrows(x, y, ws, H, gap) : null}{o.drop ? nodes.map((n, i) => { const cx2 = x + ws.slice(0, i).reduce((p, q) => p + q + gap, 0) + ws[i] / 2, b = y + first[i].h + 4; return b < y + H ? <path key={k()} d={`M${cx2} ${b}V${y + H}`} fill='none' stroke={EDGE} strokeWidth='1.5'/> : null; }) : null}</g>; }};
};
const Col = (els, o = {}) => (w, Hf) => {
  const gap = o.gap ?? 10, nodes = els.map(e => e(w));
  let h = nodes.reduce((a, n) => a + n.h, 0) + gap * (nodes.length - 1);
  return {h: Math.max(h, Hf || 0), d: (x, y) => { let cy = y; return <g key={k()}>{nodes.map(n => { const g = n.d(x, cy); cy += n.h + gap; return g; })}</g>; }};
};
// 枝分かれ・合流の矢印（n列の中心へ）
const colCenters = (x, w, n, gap = 10) => { const cw2 = (w - gap * (n - 1)) / n; return [...Array(n)].map((_, i) => x + i * (cw2 + gap) + cw2 / 2); };
const Fork = (n, o = {}) => w => ({h: 34, d: (x, y) => { const cs = colCenters(x, w, n, o.gap), mx = x + w / 2; return <g key={k()} fill='none' stroke={EDGE} strokeWidth='1.5'>{cs.map(c => <path key={k()} d={`M${mx} ${y + 2}V${y + 14}H${c}V${y + 31}`} markerEnd={`url(#${ID}-a)`}/>)}</g>; }});
const Join = (n, o = {}) => w => ({h: 34, d: (x, y) => { const cs = colCenters(x, w, n, o.gap), mx = x + w / 2; return <g key={k()} fill='none' stroke={EDGE} strokeWidth='1.5'>{cs.map(c => <path key={k()} d={`M${c} ${y + 2}V${y + 16}H${mx}`}/>)}<path d={`M${mx} ${y + 16}V${y + 31}`} markerEnd={`url(#${ID}-a)`}/></g>; }});
// 番号の丸
const Badge = (x, y, n, c = K1) => <g key={k()}><circle cx={x} cy={y} r='11' fill={c} fillOpacity='0.18' stroke={c} strokeWidth='1.5'/><text x={x} y={y + 4.5} textAnchor='middle' fontSize='12.5' fontWeight='700' fill={INK}>{n}</text></g>;
let ID = 'm';
const Svg = (id, label, els, o = {}) => {
  ID = id; KEY = 0; W = o.width || 340; M = o.width ? 24 : 10; IW = W - 2 * M;
  const gap = o.gap ?? 10, nodes = els.map(e => e(IW));
  let y = 14; const parts = nodes.map(n => { const g = n.d(M, y); y += n.h + gap; return g; });
  const H = Math.ceil(y - gap + 14);
  return <svg viewBox={`0 0 ${W} ${H}`} role='img' aria-label={label} fontSize='13.5'><defs><marker id={`${id}-a`} viewBox='0 0 10 10' refX='9' refY='5' markerWidth='6' markerHeight='6' orient='auto-start-reverse'><path d='M0 0L10 5L0 10z' fill={EDGE}/></marker>{o.defs || null}</defs>{parts}</svg>;
};
