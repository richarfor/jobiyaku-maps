export default () => {
  const ink = 'var(--cds-text-primary)', quiet = 'var(--cds-text-secondary)', edge = 'var(--cds-chart-axis)',
        tint = 'var(--cds-chart-reference-tint)', k1 = 'var(--cds-chart-categorical-1)',
        k2 = 'var(--cds-chart-categorical-2)', good = 'var(--cds-chart-status-good)';
  // ベータラクタム環（四角）と、それにつながる五角形の芯
  const core = (x, y, side) => <g transform={`translate(${x} ${y})`}>
    <polygon points='0,0 26,0 26,26 0,26' fill={tint} stroke={ink} strokeWidth='1.8'/>
    <polygon points='26,0 48,-9 64,11 48,32 26,26' fill={tint} stroke={ink} strokeWidth='1.8'/>
    <text x='13' y='17' textAnchor='middle' fontSize='12' fill={quiet}>β</text>
    <text x='47' y='15' textAnchor='middle' fontSize='12' fill={quiet}>S</text>
    <line x1='0' y1='4' x2='-16' y2='-5' stroke={side === 'none' ? edge : ink} strokeWidth='1.8' strokeDasharray={side === 'none' ? '3 3' : undefined}/>
    {side === 'G' ? <circle cx='-30' cy='-13' r='15' fill={k2} fillOpacity='0.25' stroke={k2} strokeWidth='1.8'/>
     : side === 'A' ? <rect x='-46' y='-28' width='31' height='31' rx='6' fill={good} fillOpacity='0.25' stroke={good} strokeWidth='1.8'/>
     : <circle cx='-28' cy='-12' r='10' fill='none' stroke={edge} strokeWidth='1.4' strokeDasharray='3 3'/>}
  </g>;
  const cap = (x, y, t, s) => <g><text x={x} y={y} textAnchor='middle' fontSize='13' fontWeight='700' fill={ink}>{t}</text>
    <text x={x} y={y + 18} textAnchor='middle' fontSize='11' fill={quiet}>{s}</text></g>;
  const arrow = (x1, x2, y, label) => <g>
    <line x1={x1} y1={y} x2={x2} y2={y} stroke={edge} strokeWidth='1.6' markerEnd='url(#x05a)'/>
    <text x={(x1 + x2) / 2} y={y - 12} textAnchor='middle' fontSize='12' fontWeight='700' fill={k1}>{label}</text></g>;
  return <svg viewBox='0 0 760 344' role='img' aria-label='ペニシリン系はカビが作った分子の側鎖を付け替えて作る' fontSize='13'>
    <defs><marker id='x05a' viewBox='0 0 10 10' refX='9' refY='5' markerWidth='7' markerHeight='7' orient='auto-start-reverse'><path d='M0 0L10 5L0 10z' fill={edge}/></marker></defs>
    <text x='24' y='28' fontSize='15' fontWeight='600' fill={ink}>ペニシリン系は、カビが作った分子の「側鎖」を付け替えて作る</text>

    <text x='24' y='62' fontSize='13.5' fontWeight='700' fill={good}>① 発酵：カビに作らせる</text>
    <g transform='translate(66 74)'>
      <path d='M8 0H80V62Q80 82 44 82Q8 82 8 62Z' fill={tint} stroke={edge} strokeWidth='1.5'/>
      <path d='M8 36H80V62Q80 82 44 82Q8 82 8 62Z' fill={good} fillOpacity='0.12' stroke='none'/>
      <path d='M8 36H80' stroke={good} strokeWidth='1.25'/>
      <rect x='0' y='-8' width='88' height='10' rx='3' fill={tint} stroke={edge} strokeWidth='1.5'/>
      {[[26, 52], [48, 64], [62, 48], [36, 70]].map((p, i) => <g key={i}>
        <circle cx={p[0]} cy={p[1]} r='6.5' fill={good} fillOpacity='0.4' stroke={good} strokeWidth='1.2'/>
        {[0, 1, 2, 3].map(j => <line key={j} x1={p[0]} y1={p[1]} x2={p[0] + 10 * Math.cos(j * 1.57 + 0.6)} y2={p[1] + 10 * Math.sin(j * 1.57 + 0.6)} stroke={good} strokeWidth='1'/>)}</g>)}
    </g>
    {cap(110, 182, '培養槽で青カビを育てる', '栄養を与えると分子を作る')}
    {arrow(196, 300, 122, 'カビが作る')}
    <text x='248' y='142' textAnchor='middle' fontSize='11' fill={quiet}>培養液から取り出す</text>
    {core(362, 108, 'G')}
    {cap(380, 182, 'ペニシリンG', 'カビが作ったままの分子')}
    <text x='462' y='117' fontSize='11.5' fontWeight='700' fill={k2}>側鎖</text>
    <line x1='456' y1='112' x2='444' y2='102' stroke={k2} strokeWidth='1'/>
    <rect x='516' y='92' width='220' height='56' rx='8' fill={tint} stroke={edge} strokeWidth='1.25'/>
    <text x='532' y='114' fontSize='11.5' fill={quiet}>β＝ベータラクタム環。</text>
    <text x='532' y='134' fontSize='11.5' fill={quiet}>細菌の細胞壁づくりを邪魔する部分</text>

    <line x1='24' y1='214' x2='736' y2='214' stroke='var(--cds-chart-grid)'/>
    <text x='24' y='240' fontSize='13.5' fontWeight='700' fill={k1}>② 半合成：側鎖を付け替える</text>
    {core(100, 276, 'G')}
    {cap(118, 332, 'ペニシリンG', '')}
    {arrow(206, 308, 290, '側鎖を外す')}
    {core(372, 276, 'none')}
    {cap(386, 332, '6-APA（母核）', '')}
    {arrow(458, 560, 290, '別の側鎖を付ける')}
    {core(628, 276, 'A')}
    {cap(646, 332, 'アモキシシリンなど', '')}
  </svg>;
};
