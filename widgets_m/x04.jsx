const R = 32;
const VX = (cx, cy) => [90, 30, -30, -90, -150, 150].map(d => [cx + R * Math.cos(d * Math.PI / 180), cy - R * Math.sin(d * Math.PI / 180)]);
const ringAt = (cx, cy) => <g><polygon points={VX(cx, cy).map(p => p.join(',')).join(' ')} fill='none' stroke={INK} strokeWidth='1.6'/><circle cx={cx} cy={cy} r={R * 0.58} fill='none' stroke={INK} strokeWidth='1.4'/></g>;
const bondAt = (cx, cy, i, len, c) => { const A = [90, 30, -30, -90, -150, 150][i] * Math.PI / 180, v = VX(cx, cy)[i], d = [Math.cos(A), -Math.sin(A)];
  return {line: <line x1={v[0]} y1={v[1]} x2={v[0] + d[0] * len} y2={v[1] + d[1] * len} stroke={c || INK} strokeWidth='1.6'/>, end: [v[0] + d[0] * len, v[1] + d[1] * len]}; };
const coohAt = (cx, cy) => { const b = bondAt(cx, cy, 1, 22); return <g>{b.line}<text x={b.end[0] + 4} y={b.end[1] + 1} fontSize='13' fill={INK}>COOH</text></g>; };
const salicylM = (cx, cy) => { const b = bondAt(cx, cy, 2, 22); return <g>{ringAt(cx, cy)}{coohAt(cx, cy)}{b.line}
  <text x={b.end[0] + 4} y={b.end[1] + 10} fontSize='13' fontWeight='700' fill={K1}>OH</text>
  <text x={b.end[0] + 2} y={b.end[1] + 28} fontSize='11' fill={K1}>水酸基</text></g>; };
const aspirinM = (cx, cy) => { const b = bondAt(cx, cy, 2, 20, K1), o = b.end, c1 = [o[0] + 24, o[1] + 15], m = [c1[0] + 26, c1[1]];
  return <g>{ringAt(cx, cy)}{coohAt(cx, cy)}{b.line}
    <text x={o[0] + 2} y={o[1] + 14} fontSize='13' fontWeight='700' fill={K1}>O</text>
    <line x1={o[0] + 9} y1={o[1] + 15} x2={c1[0] - 2} y2={c1[1] + 4} stroke={K1} strokeWidth='1.6'/>
    <line x1={c1[0]} y1={c1[1] + 2} x2={c1[0]} y2={c1[1] - 16} stroke={K1} strokeWidth='1.6'/>
    <line x1={c1[0] + 4} y1={c1[1] + 2} x2={c1[0] + 4} y2={c1[1] - 16} stroke={K1} strokeWidth='1.6'/>
    <text x={c1[0] + 2} y={c1[1] - 20} textAnchor='middle' fontSize='13' fontWeight='700' fill={K1}>O</text>
    <line x1={c1[0] + 4} y1={c1[1] + 6} x2={m[0] - 6} y2={m[1] + 6} stroke={K1} strokeWidth='1.6'/>
    <text x={m[0] - 2} y={m[1] + 12} fontSize='13' fontWeight='700' fill={K1}>CH₃</text>
    <text x={m[0] + 4} y={m[1] - 10} fontSize='11' fontWeight='700' fill={K1}>アセチル基</text></g>; };
export default () => Svg('asp', 'アスピリンはサリチル酸にアセチル基を1つ付けた分子', [
  T('アスピリンは、サリチル酸に「アセチル基」を1つ付けた分子'),
  Raw(118, (x, y, w) => <g>{salicylM(x + 56, y + 44)}<text x={x + 56} y={y + 108} textAnchor='middle' fontSize='13.5' fontWeight='700' fill={INK}>サリチル酸</text></g>),
  Raw(56, (x, y, w) => <g><line x1={x + 56} y1={y} x2={x + 56} y2={y + 40} stroke={INK} strokeWidth='1.6' markerEnd={`url(#${ID}-a)`}/>
    <text x={x + 72} y={y + 16} fontSize='12.5' fontWeight='700' fill={K1}>アセチル化</text>
    <text x={x + 72} y={y + 34} fontSize='11.5' fill={QUIET}>＋無水酢酸　−酢酸</text></g>),
  Raw(136, (x, y, w) => <g>{aspirinM(x + 56, y + 40)}<text x={x + 10} y={y + 124} fontSize='13.5' fontWeight='700' fill={INK}>アセチルサリチル酸（アスピリン）</text></g>),
  N(['水酸基（OH）1か所がアセチル基に変わっただけ。残りの骨組みはそのまま。これで胃への刺激がやわらぐ']),
], {gap: 6});
