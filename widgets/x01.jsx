export default () => {
  const ink = 'var(--cds-text-primary)', quiet = 'var(--cds-text-secondary)', edge = 'var(--cds-chart-axis)',
        tint = 'var(--cds-chart-reference-tint)', k1 = 'var(--cds-chart-categorical-1)',
        good = 'var(--cds-chart-status-good)', warn = 'var(--cds-chart-status-warning)',
        crit = 'var(--cds-chart-status-critical)', rx = 'var(--cds-chart-categorical-2)';
  const panel = (x, n, title, sub, inner, foot) => <g key={n}>
    <rect x={x} y='54' width='232' height='254' rx='10' fill='none' stroke={edge} strokeWidth='1.25'/>
    <text x={x + 16} y='78' fontSize='12' fontWeight='700' fill={quiet}>{'軸' + n}</text>
    <text x={x + 16} y='100' fontSize='15' fontWeight='700' fill={ink}>{title}</text>
    <text x={x + 16} y='119' fontSize='11.5' fill={quiet}>{sub}</text>
    {inner(x)}
    <text x={x + 16} y='296' fontSize='11' fill={quiet}>{foot}</text>
  </g>;
  // 軸1：4段の階段。上の段ほど、買う前に確かめることが多い
  const steps = x => <g>
    {['C', 'B', 'A', 'S'].map((t, i) => { const c = [good, edge, warn, crit][i], h = 24 + i * 24;
      return <g key={t}>
        <rect x={x + 20 + i * 34} y={250 - h} width='34' height={h} rx='3' fill={c} fillOpacity='0.16' stroke={c} strokeWidth='1.25'/>
        <text x={x + 37 + i * 34} y='266' textAnchor='middle' fontSize='13' fontWeight='700' fill={ink}>{t}</text>
      </g>; })}
    <g transform={`translate(${x + 186} 186)`}>
      <circle cx='0' cy='0' r='9' fill={tint} stroke={edge} strokeWidth='1.25'/>
      <path d='M-12 28V16Q-12 9 0 9Q12 9 12 16V28Z' fill={tint} stroke={edge} strokeWidth='1.25'/>
      <path d='M-9 14H9' stroke={edge} strokeWidth='1.25'/>
    </g>
    <text x={x + 186} y='234' textAnchor='middle' fontSize='11' fill={quiet}>薬剤師</text>
    <text x={x + 186} y='250' textAnchor='middle' fontSize='11' fill={quiet}>の説明</text>
  </g>;
  // 軸2：処方の世界と市販の世界の重なり
  const venn = x => <g>
    <text x={x + 62} y='148' textAnchor='middle' fontSize='11.5' fontWeight='700' fill={rx}>処方の世界</text>
    <text x={x + 174} y='148' textAnchor='middle' fontSize='11.5' fontWeight='700' fill={good}>市販の世界</text>
    <circle cx={x + 90} cy='208' r='48' fill={rx} fillOpacity='0.12' stroke={rx} strokeWidth='1.5'/>
    <circle cx={x + 146} cy='208' r='48' fill={good} fillOpacity='0.12' stroke={good} strokeWidth='1.5'/>
    <circle cx={x + 118} cy='208' r='8' fill={k1}/>
    <circle cx={x + 176} cy='208' r='7' fill={edge} fillOpacity='0.5' stroke={edge}/>
    <g fontSize='11' fill={quiet}>
      <circle cx={x + 20} cy='272' r='5' fill={k1}/><text x={x + 30} y='276'>両方にある</text>
      <circle cx={x + 112} cy='272' r='5' fill={edge} fillOpacity='0.5' stroke={edge}/><text x={x + 122} y='276'>市販だけ</text>
    </g>
  </g>;
  // 軸3：箱の中の成分のうち、症状に対応するのは何個か
  const dots = x => <g>
    <text x={x + 20} y='146' fontSize='11' fill={quiet}>1箱の成分</text>
    <rect x={x + 20} y='154' width='118' height='92' rx='8' fill={tint} stroke={edge} strokeWidth='1.25'/>
    {[[50, 186, 0], [78, 186, 0], [108, 192, 1], [62, 216, 0], [92, 216, 0]].map((p, i) =>
      <circle key={i} cx={x + p[0]} cy={p[1]} r='9' fill={p[2] ? k1 : edge} fillOpacity={p[2] ? 1 : 0.35} stroke={p[2] ? k1 : edge} strokeWidth='1.25'/>)}
    <path d={`M${x + 120} 192H${x + 160}`} stroke={k1} strokeWidth='1.5' strokeDasharray='4 3' fill='none' markerEnd='url(#x01a)'/>
    <g transform={`translate(${x + 188} 192)`}>
      <circle r='20' fill='none' stroke={k1} strokeWidth='1.5'/><circle r='11' fill='none' stroke={k1} strokeWidth='1.5'/><circle r='4' fill={k1}/>
    </g>
    <text x={x + 188} y='234' textAnchor='middle' fontSize='11' fill={ink}>自分の症状</text>
  </g>;
  return <svg viewBox='0 0 760 324' role='img' aria-label='市販薬は3つの軸で見る' fontSize='13'>
    <defs><marker id='x01a' viewBox='0 0 10 10' refX='9' refY='5' markerWidth='6' markerHeight='6' orient='auto-start-reverse'><path d='M0 0L10 5L0 10z' fill={k1}/></marker></defs>
    <text x='24' y='30' fontSize='15' fontWeight='600' fill={ink}>市販薬は3つの軸で見る。1本の順位にはまとまらない</text>
    {panel(24, 1, '確認レベル', '箱の「第◯類医薬品」', steps, '段が高いほど確かめることが多い')}
    {panel(264, 2, '中身', '処方でも使われる成分か', venn, '重なりにある成分は医療でも現役')}
    {panel(504, 3, '狙い撃ち度', '自分に関係する成分の割合', dots, '5成分のうち対応するのは1成分')}
  </svg>;
};
