export default () => {
  const ink='var(--cds-text-primary)', quiet='var(--cds-text-secondary)', edge='var(--cds-chart-axis)',
        tint='var(--cds-chart-reference-tint)', k1='var(--cds-chart-categorical-1)';
  const card=(x,y,w,q,t,lines)=> <g>
    <rect x={x} y={y} width={w} height='140' rx='10' fill='none' stroke={edge} strokeWidth='1.2'/>
    <text x={x+16} y={y+28} fontSize='11.5' fill={quiet}>{q}</text>
    <text x={x+16} y={y+54} fontSize='15' fontWeight='700' fill={ink}>{t}</text>
    <line x1={x+16} y1={y+68} x2={x+w-16} y2={y+68} stroke={edge} strokeWidth='1'/>
    {lines.map((l,i)=><text key={i} x={x+16} y={y+90+i*18} fontSize='11.5' fill={quiet}>{l}</text>)}
  </g>;
  return <svg viewBox='0 0 760 200' role='img' aria-label='4つのページと、それぞれの使いどき' fontSize='13'>
    <text x='24' y='24' fontSize='15' fontWeight='600' fill={ink}>いま知りたいことから入る</text>
    {card(24,40,172,'今日、薬を買う','まず読む',['不調の地図','3つの軸','チートシート'])}
    {card(212,40,172,'症状が決まっている','不調別に選ぶ',['熱・痛み／かぜ','咳・鼻・胃・腸','皮膚・筋肉'])}
    {card(400,40,172,'なぜそうなのか','仕組みを知る',['国の決まりごと','漢方・値段','成分の作り方'])}
    {card(588,40,148,'確かめたい','注意と制度',['注意事項','法律上の区分','出典'])}
  </svg>;
};
