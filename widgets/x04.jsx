export default () => {
  const ink = 'var(--cds-text-primary)', quiet = 'var(--cds-text-secondary)', edge = 'var(--cds-chart-axis)',
        k1 = 'var(--cds-chart-categorical-1)', tint = 'var(--cds-chart-reference-tint)';
  const R = 36;
  const V = (cx, cy) => [90, 30, -30, -90, -150, 150].map(d => [cx + R * Math.cos(d * Math.PI / 180), cy - R * Math.sin(d * Math.PI / 180)]);
  const ring = (cx, cy) => { const v = V(cx, cy);
    return <g><polygon points={v.map(p => p.join(',')).join(' ')} fill='none' stroke={ink} strokeWidth='1.6'/>
      <circle cx={cx} cy={cy} r={R * 0.58} fill='none' stroke={ink} strokeWidth='1.4'/></g>; };
  // 環の頂点から外へ伸びる結合
  const bond = (cx, cy, i, len, c) => { const v = V(cx, cy)[i], d = [Math.cos([90,30,-30,-90,-150,150][i] * Math.PI/180), -Math.sin([90,30,-30,-90,-150,150][i] * Math.PI/180)];
    return {line: <line x1={v[0]} y1={v[1]} x2={v[0] + d[0]*len} y2={v[1] + d[1]*len} stroke={c || ink} strokeWidth='1.6'/>, end: [v[0] + d[0]*len, v[1] + d[1]*len]}; };
  const cooh = (cx, cy) => { const b = bond(cx, cy, 1, 24); return <g>{b.line}<text x={b.end[0] + 4} y={b.end[1] + 1} fontSize='14' fill={ink}>COOH</text></g>; };

  const salicyl = (cx, cy) => { const b = bond(cx, cy, 2, 24); return <g>{ring(cx, cy)}{cooh(cx, cy)}
    {b.line}<text x={b.end[0] + 4} y={b.end[1] + 10} fontSize='14' fontWeight='700' fill={k1}>OH</text>
    <text x={b.end[0] + 8} y={b.end[1] + 28} fontSize='11' fill={k1}>水酸基</text></g>; };

  const aspirin = (cx, cy) => { const b = bond(cx, cy, 2, 22, k1), o = b.end;
    const c1 = [o[0] + 26, o[1] + 16], m = [c1[0] + 28, c1[1]];
    return <g>{ring(cx, cy)}{cooh(cx, cy)}
      {b.line}<text x={o[0] + 2} y={o[1] + 14} fontSize='14' fontWeight='700' fill={k1}>O</text>
      <line x1={o[0] + 10} y1={o[1] + 16} x2={c1[0] - 2} y2={c1[1] + 4} stroke={k1} strokeWidth='1.6'/>
      <line x1={c1[0]} y1={c1[1] + 2} x2={c1[0]} y2={c1[1] - 18} stroke={k1} strokeWidth='1.6'/>
      <line x1={c1[0] + 4} y1={c1[1] + 2} x2={c1[0] + 4} y2={c1[1] - 18} stroke={k1} strokeWidth='1.6'/>
      <text x={c1[0] + 2} y={c1[1] - 22} textAnchor='middle' fontSize='14' fontWeight='700' fill={k1}>O</text>
      <line x1={c1[0] + 4} y1={c1[1] + 6} x2={m[0] - 6} y2={m[1] + 6} stroke={k1} strokeWidth='1.6'/>
      <text x={m[0] - 2} y={m[1] + 12} fontSize='14' fontWeight='700' fill={k1}>CH₃</text>
      <line x1={m[0] - 4} y1={m[1] + 18} x2={m[0] + 6} y2={m[1] + 32} stroke={k1} strokeWidth='1'/>
      <text x={m[0] + 10} y={m[1] + 36} fontSize='11.5' fontWeight='700' fill={k1}>アセチル基</text></g>; };

  return <svg viewBox='0 0 760 300' role='img' aria-label='アスピリンはサリチル酸にアセチル基を1つ付けた分子' fontSize='13'>
    <defs><marker id='x04a' viewBox='0 0 10 10' refX='9' refY='5' markerWidth='7' markerHeight='7' orient='auto-start-reverse'><path d='M0 0L10 5L0 10z' fill={ink}/></marker></defs>
    <text x='24' y='30' fontSize='15' fontWeight='600' fill={ink}>アスピリンは、サリチル酸に「アセチル基」を1つ付けた分子</text>
    {salicyl(112, 150)}
    <text x='112' y='252' textAnchor='middle' fontSize='14' fontWeight='700' fill={ink}>サリチル酸</text>
    <text x='112' y='272' textAnchor='middle' fontSize='11.5' fill={quiet}>出発物質</text>

    <text x='258' y='126' textAnchor='middle' fontSize='13' fill={ink}>＋ 無水酢酸</text>
    <line x1='214' y1='152' x2='312' y2='152' stroke={ink} strokeWidth='1.6' markerEnd='url(#x04a)'/>
    <text x='258' y='176' textAnchor='middle' fontSize='12.5' fontWeight='700' fill={k1}>アセチル化</text>
    <text x='258' y='194' textAnchor='middle' fontSize='11.5' fill={quiet}>− 酢酸</text>

    {aspirin(408, 150)}
    <text x='430' y='252' textAnchor='middle' fontSize='14' fontWeight='700' fill={ink}>アセチルサリチル酸（アスピリン）</text>
    <text x='430' y='272' textAnchor='middle' fontSize='11.5' fill={quiet}>原薬</text>

    <rect x='580' y='78' width='156' height='148' rx='9' fill={tint} stroke={edge} strokeWidth='1.25'/>
    <text x='596' y='102' fontSize='12.5' fontWeight='700' fill={ink}>何が変わったか</text>
    <text x='596' y='126' fontSize='11.5' fill={quiet}>水酸基（OH）1か所が</text>
    <text x='596' y='144' fontSize='11.5' fill={quiet}>アセチル基に変わった</text>
    <text x='596' y='162' fontSize='11.5' fill={quiet}>だけ。残りの骨組みは</text>
    <text x='596' y='180' fontSize='11.5' fill={quiet}>そのまま。</text>
    <text x='596' y='212' fontSize='11.5' fill={k1}>胃への刺激がやわらぐ</text>
  </svg>;
};
