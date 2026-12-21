const flask = <g stroke={INK} strokeWidth='1.6' fill='none'><path d='M28 6V30L8 70Q4 78 12 78H52Q60 78 56 70L36 30V6'/><path d='M24 4H40'/><path d='M14 60H50Q54 68 50 72Q40 78 32 78Q20 78 14 72Q10 68 14 60Z' fill={K1} fillOpacity='0.2' stroke='none'/><circle cx='26' cy='66' r='2.5' fill={K1} stroke='none'/><circle cx='38' cy='70' r='2' fill={K1} stroke='none'/></g>;
const tank = <g><path d='M8 8H56V56Q56 76 32 76Q8 76 8 56Z' fill={TINT} stroke={INK} strokeWidth='1.6'/><path d='M8 40H56V56Q56 76 32 76Q8 76 8 56Z' fill={GOOD} fillOpacity='0.18' stroke='none'/><path d='M8 40H56' stroke={GOOD} strokeWidth='1.25'/><rect x='2' y='0' width='60' height='9' rx='3' fill={TINT} stroke={INK} strokeWidth='1.6'/>{[[22,54],[38,62],[30,48]].map((p,i)=><circle key={i} cx={p[0]} cy={p[1]} r='5' fill={GOOD} fillOpacity='0.5' stroke={GOOD} strokeWidth='1'/>)}</g>;
const plant = <g stroke={INK} strokeWidth='1.6' fill='none'><path d='M32 78V30'/><path d='M32 48Q14 44 10 26Q30 26 32 48' fill={GOOD} fillOpacity='0.2'/><path d='M32 40Q50 36 54 18Q34 18 32 40' fill={GOOD} fillOpacity='0.2'/><path d='M32 30Q22 20 26 6Q38 14 32 30' fill={GOOD} fillOpacity='0.2'/><path d='M18 78H46'/></g>;
const cell = <g><circle cx='32' cy='42' r='26' fill={K2} fillOpacity='0.12' stroke={INK} strokeWidth='1.6'/><circle cx='32' cy='42' r='11' fill={K2} fillOpacity='0.3' stroke={K2} strokeWidth='1.4'/><path d='M24 38Q28 32 34 36Q40 40 38 46' fill='none' stroke={K2} strokeWidth='1.6'/>{[[18,26],[48,30],[20,60],[46,58]].map((p,i)=><circle key={i} cx={p[0]} cy={p[1]} r='3' fill={K2} fillOpacity='0.6'/>)}</g>;
const PAN = [['① 化学合成','化学原料をつなぎ変える','アスピリンなど多くの飲み薬',flask,K1],
  ['② 発酵と半合成','微生物に作らせて、作り変える','ペニシリン系の抗菌薬',tank,GOOD],
  ['③ 天然物から取り出す','植物などから溶かし出す','漢方の生薬・センノシド',plant,GOOD],
  ['④ 細胞に作らせる','遺伝子を入れた細胞を育てる','インスリン・抗体医薬品',cell,K2]];
const row = p => w => { const L = layout({h: p[0], hs: 14, q: [p[1]], fs: 12.5}, w - 104);
  const h = Math.max(94, L.h + 40);
  return {h, d: (x, y) => <g key={k()}><rect x={x} y={y} width={w} height={h} rx='10' fill='none' stroke={EDGE} strokeWidth='1.25'/>
    <g transform={`translate(${x + 10} ${y + 8})`}>{p[3]}</g>
    {lines(L.rows, x + 92, y + 16, 'start')}
    <text x={x + 92} y={y + h - 16} fontSize='12' fill={p[4]}>{p[2]}</text></g>}; };
export default () => Svg('make4', '薬の成分の作り方は大きく4つ', [
  T('薬の成分の作り方は、大きく4つ。どれも、できあがるのは生き物ではなく分子'),
  ...PAN.map(row),
], {gap: 10});
