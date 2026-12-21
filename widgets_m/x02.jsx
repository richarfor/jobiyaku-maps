const causes = ['配合されている成分の数', '剤形（顆粒・液体・徐放）', 'ブランドと広告', '1箱に入っている数'];
const otcPanel = w => ({h: 268, d: (x, y) => <g key={k()}>
  <rect x={x} y={y} width={w} height='268' rx='10' fill='none' stroke={EDGE} strokeWidth='1.25'/>
  <text x={x + 14} y={y + 26} fontSize='14.5' fontWeight='700' fill={GOOD}>市販薬：店が決める（自由価格）</text>
  {causes.map((t, i) => <g key={t}><rect x={x + 14} y={y + 42 + i * 36} width={w - 28} height='28' rx='6' fill={TINT} stroke={EDGE} strokeWidth='1'/>
    <text x={x + 26} y={y + 61 + i * 36} fontSize='11.5' fill={INK}>{t}</text></g>)}
  <path d={`M${x + w / 2} ${y + 190}V${y + 206}`} fill='none' stroke={EDGE} strokeWidth='1.5' markerEnd={`url(#${ID}-a)`}/>
  <g transform={`translate(${x + w / 2 - 48} ${y + 210}) scale(0.9)`}>
    <path d='M0 14Q0 0 14 0H62L96 34L62 68H14Q0 68 0 54Z' fill={GOOD} fillOpacity='0.12' stroke={GOOD} strokeWidth='1.75'/>
    <circle cx='20' cy='34' r='6' fill='none' stroke={GOOD} strokeWidth='1.75'/>
    <text x='56' y='42' textAnchor='middle' fontSize='18' fontWeight='700' fill={INK}>値段</text>
  </g>
</g>});
const rxPanel = w => ({h: 224, d: (x, y) => <g key={k()}>
  <rect x={x} y={y} width={w} height='224' rx='10' fill='none' stroke={EDGE} strokeWidth='1.25'/>
  <text x={x + 14} y={y + 26} fontSize='14.5' fontWeight='700' fill={K2}>処方薬：国が決める（薬価）</text>
  <text x={x + 14} y={y + 48} fontSize='11.5' fill={INK}>品目ごとに国が値段を決める</text>
  <text x={x + 14} y={y + 66} fontSize='11.5' fill={QUIET}>病院や薬局は変えられない</text>
  <g transform={`translate(${x + 30} ${y + 86})`}>
    <path d={`M0 0V96H${w - 70}`} fill='none' stroke={GRID} strokeWidth='1.25'/>
    <path d={`M8 12L${(w - 70) * 0.3} 20L${(w - 70) * 0.6} 40L${w - 76} 56`} fill='none' stroke={K2} strokeWidth='2'/>
    <path d={`M${(w - 70) * 0.45} 62L${(w - 70) * 0.7} 68L${w - 76} 72`} fill='none' stroke={K1} strokeWidth='2' strokeDasharray='5 4'/>
    <path d={`M${(w - 70) * 0.45} 2V96`} fill='none' stroke={GRID} strokeWidth='1.25'/>
    <text x={(w - 70) * 0.45 + 4} y='-6' fontSize='11' fill={QUIET}>特許が切れる</text>
    <text x={w - 76} y='48' textAnchor='end' fontSize='11' fill={K2}>先発品</text>
    <text x={w - 76} y='90' textAnchor='end' fontSize='11' fill={K1}>後発品（同じ分子）</text>
    <text x='-4' y='-6' fontSize='11' fill={QUIET}>薬価</text>
    <text x={w - 76} y='112' textAnchor='end' fontSize='11' fill={QUIET}>発売からの年数</text>
  </g>
</g>});
export default () => Svg('pr', '市販薬と処方薬では値段の決まり方が違う', [
  T('市販薬と処方薬では、値段の決まり方がまったく違う'),
  otcPanel,
  Txt('成分の強さは、ここに入っていない', {fs: 11.5, al: 'c'}),
  rxPanel,
  Txt('年数がたつほど下がる。古い＝効かない、ではない', {fs: 11.5, al: 'c'}),
], {gap: 10});
