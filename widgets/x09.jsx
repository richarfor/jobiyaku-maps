export default () => {
  const ink='var(--cds-text-primary)', quiet='var(--cds-text-secondary)', edge='var(--cds-chart-axis)',
        tint='var(--cds-chart-reference-tint)', k1='var(--cds-chart-categorical-1)',
        warn='var(--cds-chart-status-warning)', bad='var(--cds-chart-status-critical)',
        good='var(--cds-chart-status-good)', surf='var(--cds-bg-surface)';
  const dots=(cx,y,n,c)=>Array.from({length:n},(_,i)=>
    <circle key={i} cx={cx-(n-1)*9+i*18} cy={y} r='6.5' fill={c} fillOpacity='0.75' stroke={c} strokeWidth='1.1'/>);
  const arrow=(x,y1,y2,c)=><path d={`M${x} ${y1}V${y2}`} fill='none' stroke={c||edge} strokeWidth='1.6' markerEnd='url(#x09a)'/>;
  // くぼみのある受け口
  const mr=(cx,y,label,c)=><g>
    <path d={`M${cx-100} ${y+10}Q${cx-100} ${y} ${cx-90} ${y}H${cx-18}L${cx-10} ${y+24}H${cx+10}L${cx+18} ${y}H${cx+90}Q${cx+100} ${y} ${cx+100} ${y+10}V${y+52}H${cx-100}Z`}
      fill={tint} stroke={edge} strokeWidth='1.4'/>
    <text x={cx} y={y+44} textAnchor='middle' fontSize='12' fontWeight='700' fill={ink}>{label}</text>
    <circle cx={cx} cy={y+12} r='7' fill={c} fillOpacity='0.8' stroke={c} strokeWidth='1.2'/></g>;
  const panel=(x,cx,head,hc,isB)=><g>
    <rect x={x} y='58' width='344' height='286' rx='10' fill={isB?'none':tint} stroke={isB?hc:edge} strokeWidth={isB?'1.5':'1'}/>
    <text x={cx} y='80' textAnchor='middle' fontSize='13' fontWeight='700' fill={hc}>{head}</text>
    <text x={cx} y='104' textAnchor='middle' fontSize='11.5' fill={quiet}>コルチゾール（血中にたくさんある）</text>
    {dots(cx,122,4,k1)}
    {arrow(cx,134,150)}
    <rect x={cx-100} y='154' width='200' height='34' rx='7' fill={surf} stroke={isB?bad:good} strokeWidth='1.5'/>
    <text x={cx} y='176' textAnchor='middle' fontSize='12.5' fontWeight='700' fill={ink}>11β-HSD2（酵素）</text>
    {isB
      ? <g><rect x={cx-100} y='196' width='200' height='26' rx='6' fill={bad} fillOpacity='0.12' stroke={bad} strokeWidth='1.3'/>
          <text x={cx} y='214' textAnchor='middle' fontSize='11.5' fontWeight='700' fill={bad}>グリチルリチン酸が働きを抑える</text>
          <path d={`M${cx-16} ${156}l32 30M${cx+16} ${156}l-32 30`} stroke={bad} strokeWidth='2' fill='none'/></g>
      : <text x={cx} y='212' textAnchor='middle' fontSize='11.5' fill={quiet}>コルチゾールを壊して、届かなくする</text>}
    {arrow(cx,isB?228:222,240,isB?bad:edge)}
    <text x={cx} y='258' textAnchor='middle' fontSize='11.5' fontWeight={isB?700:400} fill={isB?bad:quiet}>
      {isB?'壊されずに、そのまま受け口へ届く':'ほとんど届かない'}</text>
    {mr(cx,270,isB?'MRにコルチゾールが結合':'MRにアルドステロンだけが結合',isB?k1:warn)}
  </g>;
  return <svg viewBox='0 0 760 400' role='img' aria-label='甘草の成分が酵素を1つ抑える仕組み' fontSize='13'>
    <defs><marker id='x09a' viewBox='0 0 10 10' refX='9' refY='5' markerWidth='6' markerHeight='6' orient='auto-start-reverse'><path d='M0 0L10 5L0 10z' fill={edge}/></marker></defs>
    <text x='24' y='26' fontSize='15' fontWeight='600' fill={ink}>甘草の成分は、腎臓の酵素を1つ抑える（偽アルドステロン症）</text>
    <text x='24' y='46' fontSize='11.5' fill={quiet}>MR＝ミネラルコルチコイド受容体。腎臓の尿細管にある、ホルモンの受け口です。</text>
    {panel(24,196,'ふだん',good,false)}
    {panel(392,564,'甘草の成分が入ると',bad,true)}
    <text x='24' y='368' fontSize='12' fontWeight='700' fill={bad}>結果：アルドステロンが出ていないのに、出たのと同じ状態になる。</text>
    <text x='24' y='388' fontSize='12' fill={quiet}>血圧が上がる／むくむ／血中のカリウムが下がる。進むと筋力の低下、不整脈に至ることがある。</text>
  </svg>;
};
