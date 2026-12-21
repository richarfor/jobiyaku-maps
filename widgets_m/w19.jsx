const axis = w => ({h: 74, d: (x, y) => { const xs = [x + 10, x + w / 2, x + w - 10]; return <g key={k()}>
  <path d={`M${x + 4} ${y + 52}H${x + w - 4}`} fill='none' stroke={EDGE} strokeWidth='1.5' markerStart={`url(#${ID}-a)`} markerEnd={`url(#${ID}-a)`}/>
  {[x + 34, x + w / 2, x + w - 34].map((cx, i) => Badge(cx, y + 52, i + 1, EDGE))}
  <text x={x} y={y + 16} fontSize='14.5' fontWeight='700' fill={INK}>下痢</text><text x={x} y={y + 34} fontSize='12.5' fill={QUIET}>動きすぎ・水分が多い</text>
  <text x={x + w} y={y + 16} textAnchor='end' fontSize='14.5' fontWeight='700' fill={INK}>便秘</text><text x={x + w} y={y + 34} textAnchor='end' fontSize='12.5' fill={QUIET}>動かない・便が硬い</text>
  <text x={x + w / 2} y={y + 72} textAnchor='middle' fontSize='12.5' fill={QUIET}>ちょうどよい状態</text></g>; }});
export default () => Svg('gut', '腸の薬は動きすぎと動かないの両側から整える', [
  T('腸の薬は「動きすぎ」と「動かない」の両側から整える'),
  axis,
  Txt('線の上の番号が、下の薬の番号に対応する', {fs: 12.5}),
  Bx({h: '1 下痢止め（止瀉薬）', l: ['腸の動きを抑える'], q: ['例：ロペラミド']}),
  Bx({h: '2 整腸薬', l: ['腸内細菌のバランスを整える'], q: ['例：乳酸菌・ビフィズス菌']}),
  Bx({h: '3 便秘薬', l: ['刺激性：腸を動かす', '浸透圧性：水分で便を柔らかく'], q: ['例：センノシド、酸化マグネシウム']}),
]);
