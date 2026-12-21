const cell = TINT, sero = QUIET, accent = K1;
const dots = [[96, 64], [130, 84], [164, 62], [198, 90], [232, 66], [114, 104], [150, 106], [186, 110]];
const syn = (x, y, w) => <g>
  <rect x={x + 30} y={y} width={w - 30} height='58' rx='26' fill={cell} stroke={EDGE} strokeWidth='1.25'/>
  <text x={x + 30 + (w - 30) / 2 - 30} y={y + 35} textAnchor='middle' fontSize='14' fontWeight='700' fill={INK}>信号を送る神経細胞</text>
  <rect x={x + w - 86} y={y + 50} width='40' height='16' rx='4' fill={accent} fillOpacity='0.3' stroke={accent} strokeWidth='1.5'/>
  <path d={`M${x + w - 74} ${y + 54}L${x + w - 58} ${y + 62}M${x + w - 58} ${y + 54}L${x + w - 74} ${y + 62}`} stroke={accent} strokeWidth='2.5'/>
  <path d={`M${x + w - 66} ${y + 112}V${y + 70}`} fill='none' stroke={EDGE} strokeWidth='1.25' strokeDasharray='4 3' markerEnd={`url(#${ID}-a)`}/>
  <g fill={sero} fillOpacity='0.6' stroke={sero}>{dots.map(d => <circle key={d.join('-')} cx={x + d[0]} cy={y + d[1] + 16} r='6'/>)}</g>
  <text x={x} y={y + 92} fontSize='13.5' fontWeight='700' fill={INK}>すき間</text>
  <text x={x} y={y + 110} fontSize='12.5' fill={QUIET}>（シナプス）</text>
  <rect x={x + 30} y={y + 142} width={w - 30} height='52' rx='22' fill={cell} stroke={EDGE} strokeWidth='1.25'/>
  {[70, 150, 230].map(rx2 => <rect key={rx2} x={x + rx2} y={y + 136} width='24' height='10' rx='3' fill={EDGE}/>)}
  <text x={x + 30 + (w - 30) / 2} y={y + 174} textAnchor='middle' fontSize='14' fontWeight='700' fill={INK}>信号を受け取る神経細胞</text>
</g>;
export default () => Svg('ssri', 'SSRIはセロトニンの回収を止めて信号を届きやすくする', [
  T('SSRIは、セロトニンの「回収」を止めて、信号を届きやすくする'),
  Raw(196, syn),
  Raw(24, (x, y) => <g><circle cx={x + 8} cy={y + 10} r='6' fill={sero} fillOpacity='0.6' stroke={sero}/><text x={x + 20} y={y + 15} fontSize='13' fill={INK}>セロトニン</text><path d={`M${x + 120} ${y + 18}V${y + 2}`} stroke={EDGE} strokeDasharray='4 3'/><text x={x + 130} y={y + 15} fontSize='13' fill={QUIET}>点線＝ポンプによる回収</text></g>),
  Bx({h: 'SSRI', l: ['回収ポンプ（青い×の場所）をふさぐ'], c: accent, al: 'c'}),
  N('回収が止まると、すき間のセロトニンが増え、受け取る側に信号が届きやすくなる'),
]);
