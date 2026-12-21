export default () => {
  const ink = 'var(--cds-text-primary)', quiet = 'var(--cds-text-secondary)', edge = 'var(--cds-chart-axis)',
        tint = 'var(--cds-chart-reference-tint)', good = 'var(--cds-chart-status-good)', rx = 'var(--cds-chart-categorical-2)';
  const ROWS = [
    ['自分の体の信号を一時的に止める', '痛み止め・鼻炎薬・胃酸を抑える薬', '症状で効いたか分かる。やめれば戻る', 0],
    ['外から来た相手を叩く', '抗菌薬・抗ウイルス薬', '相手が何かを自分では特定できない', 1],
    ['数値を動かす', '血圧・血糖・コレステロールの薬', '自覚症状がなく、測らないと分からない', 1],
    ['体の調節の仕組みそのものを変える', 'ホルモン・免疫・脳に働く薬', '効き始めも、やめ方にも手順が要る', 1],
  ];
  return <svg viewBox='0 0 760 306' role='img' aria-label='仕組みのちがいが市販と処方の線を決めている' fontSize='13'>
    <defs><marker id='x06a' viewBox='0 0 10 10' refX='9' refY='5' markerWidth='6' markerHeight='6' orient='auto-start-reverse'><path d='M0 0L10 5L0 10z' fill={edge}/></marker></defs>
    <text x='24' y='30' fontSize='15' fontWeight='600' fill={ink}>線は「効き目の強さ」ではなく、「自分だけで安全に使い切れるか」で引かれている</text>
    <text x='24' y='62' fontSize='12' fontWeight='700' fill={quiet}>薬のはたらき方</text>
    <text x='392' y='62' fontSize='12' fontWeight='700' fill={quiet}>自分で判断できるか</text>
    <text x='736' y='62' textAnchor='end' fontSize='12' fontWeight='700' fill={quiet}>区分</text>
    {ROWS.map((r, i) => { const y = 78 + i * 54, c = r[3] ? rx : good;
      return <g key={i}>
        <rect x='24' y={y} width='712' height='46' rx='8' fill={c} fillOpacity='0.07' stroke={c} strokeWidth='1.25'/>
        <text x='40' y={y + 20} fontSize='13.5' fontWeight='700' fill={ink}>{r[0]}</text>
        <text x='40' y={y + 37} fontSize='11.5' fill={quiet}>{r[1]}</text>
        <text x='392' y={y + 28} fontSize='11.5' fill={ink}>{r[2]}</text>
        <text x={724} y={y + 28} textAnchor='end' fontSize='12.5' fontWeight='700' fill={c}>{r[3] ? '処方' : '市販になりやすい'}</text>
      </g>; })}
    <path d='M24 300H736' stroke='none'/>
  </svg>;
};
