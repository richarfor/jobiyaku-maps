const sideArrow = (x, y, ws, H, gap) => <path d={`M${x + ws[0] + gap - 3} ${y + H / 2}H${x + ws[0] + 3}`} fill='none' stroke={EDGE} strokeWidth='1.5' markerEnd={`url(#${ID}-a)`}/>;
export default () => Svg('nsaid', '痛み止めは痛みの信号物質を作らせないことで効く', [
  T('痛み止めは「痛みの信号物質」を作らせないことで効く'),
  Row([Bx({h: '傷・炎症', q: ['体のどこかで起きる'], al: 'c'}), Sp(0)], {r: [1.2, 1], gap: 26}),
  A({at: 0.27}),
  Row([Bx({h: 'COX（作る係）', q: ['信号物質を作る酵素'], al: 'c'}), Bx({h: 'NSAIDsが', l: ['ここを止める'], c: K1, al: 'c'})], {r: [1.2, 1], gap: 26, arrows: sideArrow}),
  A({at: 0.27}),
  Row([Bx({h: 'プロスタグランジン', q: ['痛みの信号物質'], al: 'c'}), Sp(0)], {r: [1.2, 1], gap: 26}),
  Fork(2),
  Row([Bx({l: ['痛みを感じやすく'], al: 'c', pad: 11}), Bx({l: ['体温を上げる'], al: 'c', pad: 11})]),
  Row([Bx({l: ['腫れ・赤みを起こす'], al: 'c', pad: 11}), Bx({l: ['胃の壁を守る'], lw: 700, c: WARN, al: 'c', pad: 11})]),
  Txt('COXを止めると、胃を守る力も弱まる', {al: 'r', fs: 13}),
  Sp(2),
  Bx({h: 'もう一つの系統：アセトアミノフェン', q: ['主に脳で熱と痛みを抑える。腫れを引かせる力は弱いが、胃への負担は少なめ'], fill: TINT}),
]);
