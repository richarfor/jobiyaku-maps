export default () => {
  const ink = 'var(--cds-text-primary)', quiet = 'var(--cds-text-secondary)', edge = 'var(--cds-chart-axis)',
        tint = 'var(--cds-chart-reference-tint)', k1 = 'var(--cds-chart-categorical-1)',
        k2 = 'var(--cds-chart-categorical-2)', good = 'var(--cds-chart-status-good)';
  // ①フラスコ ②培養槽 ③植物 ④細胞
  const flask = <g stroke={ink} strokeWidth='1.6' fill='none'>
    <path d='M28 6V30L8 70Q4 78 12 78H52Q60 78 56 70L36 30V6'/><path d='M24 4H40'/>
    <path d='M14 60H50Q54 68 50 72Q40 78 32 78Q20 78 14 72Q10 68 14 60Z' fill={k1} fillOpacity='0.2' stroke='none'/>
    <circle cx='26' cy='66' r='2.5' fill={k1} stroke='none'/><circle cx='38' cy='70' r='2' fill={k1} stroke='none'/></g>;
  const tank = <g><path d='M8 8H56V56Q56 76 32 76Q8 76 8 56Z' fill={tint} stroke={ink} strokeWidth='1.6'/>
    <path d='M8 40H56V56Q56 76 32 76Q8 76 8 56Z' fill={good} fillOpacity='0.18' stroke='none'/><path d='M8 40H56' stroke={good} strokeWidth='1.25'/>
    <rect x='2' y='0' width='60' height='9' rx='3' fill={tint} stroke={ink} strokeWidth='1.6'/>
    {[[22, 54], [38, 62], [30, 48]].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r='5' fill={good} fillOpacity='0.5' stroke={good} strokeWidth='1'/>)}</g>;
  const plant = <g stroke={ink} strokeWidth='1.6' fill='none'>
    <path d='M32 78V30'/><path d='M32 48Q14 44 10 26Q30 26 32 48' fill={good} fillOpacity='0.2'/>
    <path d='M32 40Q50 36 54 18Q34 18 32 40' fill={good} fillOpacity='0.2'/>
    <path d='M32 30Q22 20 26 6Q38 14 32 30' fill={good} fillOpacity='0.2'/>
    <path d='M18 78H46' /></g>;
  const cell = <g><circle cx='32' cy='42' r='26' fill={k2} fillOpacity='0.12' stroke={ink} strokeWidth='1.6'/>
    <circle cx='32' cy='42' r='11' fill={k2} fillOpacity='0.3' stroke={k2} strokeWidth='1.4'/>
    <path d='M24 38Q28 32 34 36Q40 40 38 46' fill='none' stroke={k2} strokeWidth='1.6'/>
    {[[18, 26], [48, 30], [20, 60], [46, 58]].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r='3' fill={k2} fillOpacity='0.6'/>)}</g>;
  const PAN = [
    ['① 化学合成', '化学原料をつなぎ変える', 'アスピリンなど多くの飲み薬', flask, k1],
    ['② 発酵と半合成', '微生物に作らせて、作り変える', 'ペニシリン系の抗菌薬', tank, good],
    ['③ 天然物から取り出す', '植物などから溶かし出す', '漢方の生薬・センノシド', plant, good],
    ['④ 細胞に作らせる', '遺伝子を入れた細胞を育てる', 'インスリン・抗体医薬品', cell, k2],
  ];
  return <svg viewBox='0 0 760 232' role='img' aria-label='薬の成分の作り方は大きく4つ' fontSize='13'>
    <text x='24' y='30' fontSize='15' fontWeight='600' fill={ink}>薬の成分の作り方は、大きく4つ。どれも、できあがるのは生き物ではなく分子</text>
    {PAN.map((p, i) => { const x = 24 + i * 180;
      return <g key={i}>
        <rect x={x} y='50' width='168' height='166' rx='10' fill='none' stroke={edge} strokeWidth='1.25'/>
        <g transform={`translate(${x + 52} 62)`}>{p[3]}</g>
        <text x={x + 84} y='170' textAnchor='middle' fontSize='13.5' fontWeight='700' fill={ink}>{p[0]}</text>
        <text x={x + 84} y='190' textAnchor='middle' fontSize='11' fill={quiet}>{p[1]}</text>
        <text x={x + 84} y='207' textAnchor='middle' fontSize='11' fill={p[4]}>{p[2]}</text>
      </g>; })}
  </svg>;
};
