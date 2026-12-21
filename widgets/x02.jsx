export default () => {
  const ink = 'var(--cds-text-primary)', quiet = 'var(--cds-text-secondary)', edge = 'var(--cds-chart-axis)',
        tint = 'var(--cds-chart-reference-tint)', grid = 'var(--cds-chart-grid)',
        good = 'var(--cds-chart-status-good)', rx = 'var(--cds-chart-categorical-2)', k1 = 'var(--cds-chart-categorical-1)';
  // 値札の形
  const tag = (x, y, s, c) => <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d='M0 14Q0 0 14 0H62L96 34L62 68H14Q0 68 0 54Z' fill={c} fillOpacity='0.12' stroke={c} strokeWidth='1.75'/>
    <circle cx='20' cy='34' r='6' fill='none' stroke={c} strokeWidth='1.75'/>
  </g>;
  const causes = ['配合されている成分の数', '剤形（顆粒・液体・徐放）', 'ブランドと広告', '1箱に入っている数'];
  return <svg viewBox='0 0 760 360' role='img' aria-label='市販薬と処方薬では値段の決まり方が違う' fontSize='13'>
    <defs><marker id='x02a' viewBox='0 0 10 10' refX='9' refY='5' markerWidth='6' markerHeight='6' orient='auto-start-reverse'><path d='M0 0L10 5L0 10z' fill={edge}/></marker></defs>
    <text x='24' y='30' fontSize='15' fontWeight='600' fill={ink}>市販薬と処方薬では、値段の決まり方がまったく違う</text>

    <rect x='24' y='52' width='344' height='286' rx='10' fill='none' stroke={edge} strokeWidth='1.25'/>
    <text x='44' y='80' fontSize='14.5' fontWeight='700' fill={good}>市販薬：店が決める（自由価格）</text>
    {causes.map((t, i) => <g key={t}>
      <rect x='44' y={98 + i * 40} width='168' height='30' rx='6' fill={tint} stroke={edge} strokeWidth='1'/>
      <text x='56' y={118 + i * 40} fontSize='11.5' fill={ink}>{t}</text>
      <path d={`M216 ${113 + i * 40}H256`} fill='none' stroke={edge} strokeWidth='1.25' markerEnd='url(#x02a)'/>
    </g>)}
    {tag(264, 140, 0.95, good)}
    <text x='316' y='186' textAnchor='middle' fontSize='18' fontWeight='700' fill={ink}>値段</text>
    <text x='206' y='316' textAnchor='middle' fontSize='11.5' fill={quiet}>成分の強さは、ここに入っていない</text>

    <rect x='392' y='52' width='344' height='286' rx='10' fill='none' stroke={edge} strokeWidth='1.25'/>
    <text x='412' y='80' fontSize='14.5' fontWeight='700' fill={rx}>処方薬：国が決める（薬価）</text>
    <g transform='translate(412 96)'>
      <rect x='0' y='0' width='74' height='54' rx='5' fill={tint} stroke={edge} strokeWidth='1.25'/>
      <path d='M12 16H62M12 28H62M12 40H44' stroke={edge} strokeWidth='1.25'/>
      <circle cx='62' cy='46' r='11' fill={rx} fillOpacity='0.2' stroke={rx} strokeWidth='1.5'/>
    </g>
    <text x='500' y='118' fontSize='11.5' fill={ink}>品目ごとに国が値段を決める</text>
    <text x='500' y='136' fontSize='11.5' fill={quiet}>病院や薬局は変えられない</text>
    <g transform='translate(412 172)'>
      <path d='M0 0V104H300' fill='none' stroke={grid} strokeWidth='1.25'/>
      <path d='M8 14L70 20L132 38L194 52L256 60L294 64' fill='none' stroke={rx} strokeWidth='2'/>
      <path d='M140 70L194 74L256 78L294 80' fill='none' stroke={k1} strokeWidth='2' strokeDasharray='5 4'/>
      <path d='M140 42V66' fill='none' stroke={grid} strokeWidth='1.25'/><text x='144' y='38' fontSize='11' fill={quiet}>特許が切れる</text>
      <text x='300' y='18' textAnchor='end' fontSize='11' fill={rx}>先発品</text>
      <text x='300' y='95' textAnchor='end' fontSize='11' fill={k1}>後発品（同じ分子）</text>
      <text x='-4' y='-6' fontSize='11' fill={quiet}>薬価</text>
      <text x='300' y='120' textAnchor='end' fontSize='11' fill={quiet}>発売からの年数</text>
    </g>
    <text x='564' y='316' textAnchor='middle' fontSize='11.5' fill={quiet}>年数がたつほど下がる。古い＝効かない、ではない</text>
  </svg>;
};
