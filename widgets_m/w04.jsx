// 段階の箱の中に「ここに効く薬」を入れる
const Stage = (main, drug) => w => {
  const pad = 12, top = Bx({...main, pad: 0, stroke: 'none'})(w - 2 * pad), inner = drug ? Bx({...drug, pad: 12})(w - 2 * pad) : null;
  const h = pad + top.h + (inner ? 10 + 22 + inner.h : 0) + pad;
  return {h, d: (x, y) => <g key={k()}><rect x={x} y={y} width={w} height={h} rx='10' fill='none' stroke={EDGE} strokeWidth='1.25'/>
    {top.d(x + pad, y + pad)}
    {inner ? <g><text x={x + pad} y={y + pad + top.h + 26} fontSize='12.5' fontWeight='700' fill={QUIET}>ここに効く薬</text>{inner.d(x + pad, y + pad + top.h + 32)}</g> : null}</g>};
};
export default () => Svg('why', '市販薬の多くは原因ではなく体の反応を和らげる', [
  T('市販薬の多くは「原因」ではなく「体の反応」を和らげる'),
  Stage({h: '原因', q: ['ウイルス・細菌・花粉、ケガ・こり・食べすぎ']}, {h: '処方薬の一部', l: ['原因そのものを退治する'], q: ['抗菌薬・抗ウイルス薬など'], c: K2}),
  A(),
  Stage({h: '体の反応', q: ['「信号物質」が出る', '例：プロスタグランジン、ヒスタミン']}, {h: '市販薬の多く（対症療法）', l: ['信号物質を止めて、症状を和らげる'], q: ['解熱鎮痛薬・アレルギーの薬・胃酸を抑える薬など'], c: GOOD}),
  A(),
  Stage({h: '症状（つらさ）', q: ['熱・痛み・腫れ、鼻水・くしゃみ・かゆみ']}),
  N('治すのは体自身の力。薬はつらさを減らして、体を休めやすくする'),
], {gap: 6});
