export default () => {
  const ink = 'var(--cds-text-primary)', quiet = 'var(--cds-text-secondary)', edge = 'var(--cds-chart-axis)',
        tint = 'var(--cds-chart-reference-tint)', k1 = 'var(--cds-chart-categorical-1)',
        k2 = 'var(--cds-chart-categorical-2)', good = 'var(--cds-chart-status-good)';
  // くぼみのあるたんぱく質と、はまり込んだ分子
  const prot = (x, y) => <g>
    <path d={`M${x} ${y + 12}Q${x} ${y} ${x + 12} ${y}H${x + 46}L${x + 54} ${y + 28}H${x + 78}L${x + 86} ${y}H${x + 120}Q${x + 132} ${y} ${x + 132} ${y + 12}V${y + 72}H${x}Z`}
      fill={tint} stroke={edge} strokeWidth='1.4'/>
    <path d={`M${x + 47} ${y - 14}H${x + 85}L${x + 77} ${y + 26}H${x + 55}Z`} fill={k1} fillOpacity='0.35' stroke={k1} strokeWidth='1.6'/>
    <text x={x + 66} y={y + 56} textAnchor='middle' fontSize='12.5' fontWeight='700' fill={ink}>プラスミン</text>
    <text x={x + 66} y={y + 72 + 18} textAnchor='middle' fontSize='11' fill={quiet}>（酵素）</text>
  </g>;
  const box = (x, y, w, h, c, title, body, tag) => <g>
    <rect x={x} y={y} width={w} height={h} rx='9' fill={c} fillOpacity='0.08' stroke={c} strokeWidth='1.4'/>
    <text x={x + 14} y={y + 24} fontSize='13.5' fontWeight='700' fill={ink}>{title}</text>
    {body.map((t, i) => <text key={i} x={x + 14} y={y + 44 + i * 18} fontSize='11.5' fill={quiet}>{t}</text>)}
    {tag ? <text x={x + w - 14} y={y + 24} textAnchor='end' fontSize='11.5' fontWeight='700' fill={c}>{tag}</text> : null}
  </g>;
  return <svg viewBox='0 0 760 290' role='img' aria-label='1つの分子がいくつもの目的に使われる' fontSize='13'>
    <defs><marker id='x07a' viewBox='0 0 10 10' refX='9' refY='5' markerWidth='6' markerHeight='6' orient='auto-start-reverse'><path d='M0 0L10 5L0 10z' fill={edge}/></marker></defs>
    <text x='24' y='30' fontSize='15' fontWeight='600' fill={ink}>1つの分子が、いくつもの目的に使われる（トラネキサム酸の例）</text>

    <rect x='24' y='124' width='116' height='54' rx='9' fill={k1} fillOpacity='0.12' stroke={k1} strokeWidth='1.5'/>
    <text x='82' y='156' textAnchor='middle' fontSize='13.5' fontWeight='700' fill={ink}>トラネキサム酸</text>
    <text x='82' y='196' textAnchor='middle' fontSize='11.5' fill={quiet}>1種類の分子</text>
    <path d='M144 151H180' fill='none' stroke={edge} strokeWidth='1.5' markerEnd='url(#x07a)'/>

    {prot(190, 116)}
    <text x='256' y='84' textAnchor='middle' fontSize='12' fontWeight='700' fill={k1}>くぼみにはまって働きを抑える</text>
    <path d='M256 92V100' fill='none' stroke={k1} strokeWidth='1.25'/>

    <text x='396' y='70' fontSize='12' fontWeight='700' fill={quiet}>プラスミンが止まると、2つのことが同時に起きる</text>
    <path d='M330 151H364V120H392' fill='none' stroke={edge} strokeWidth='1.5' markerEnd='url(#x07a)'/>
    <path d='M330 151H364V226H392' fill='none' stroke={edge} strokeWidth='1.5' markerEnd='url(#x07a)'/>

    {box(396, 82, 340, 76, k2, '血の固まりが溶けるのを防ぐ',
      ['→ 出血を止める（処方）', '薬価リストでは「止血剤」に分類される'], '処方')}
    {box(396, 188, 340, 76, good, '炎症が進むのを抑える',
      ['→ のど・扁桃の痛み、はれ／口内炎（処方・市販）', '→ 湿疹・じんましんの赤み、かゆみ（処方）'], '市販にもある')}
  </svg>;
};
