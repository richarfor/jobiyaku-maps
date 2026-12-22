export default () => {
  const ink = 'var(--cds-text-primary)', quiet = 'var(--cds-text-secondary)', edge = 'var(--cds-chart-axis)',
        rx = 'var(--cds-chart-categorical-2)', otc = 'var(--cds-chart-status-good)';
  const ROWS = [
    ['値段を決めるのは', '国（公定価格の薬価）', '会社と店（自由価格）'],
    ['使う薬を選ぶのは', '医師', '使う本人'],
    ['だから競争は', '新しい成分を出すことへ', '棚の前で選ばれることへ'],
    ['お金のかかる先', '研究開発・医師への情報提供', '広告・パッケージ・棚の確保'],
  ];
  const LX = 24, LW = 146, AX = 180, BX = 472, CW = 280, H = 46, Y0 = 70, GAP = 8;
  const cell = (x, y, c, t) => <g key={x + '-' + y}>
    <rect x={x} y={y} width={CW} height={H} rx='8' fill={c} fillOpacity='0.1' stroke={c} strokeWidth='1.25'/>
    <text x={x + CW / 2} y={y + H / 2 + 5} textAnchor='middle' fontSize='12.5' fill={ink}>{t}</text></g>;
  return <svg viewBox='0 0 760 322' role='img' aria-label='市販薬と処方薬は値段の決め方も選ぶ人も逆向き' fontSize='12.5'>
    <text x={LX} y='28' fontSize='15' fontWeight='600' fill={ink}>市販薬と処方薬は、値段の決め方も、選ぶ人も逆向き</text>
    <text x={AX + CW / 2} y='58' textAnchor='middle' fontSize='13' fontWeight='700' fill={rx}>処方薬</text>
    <text x={BX + CW / 2} y='58' textAnchor='middle' fontSize='13' fontWeight='700' fill={otc}>市販薬</text>
    {ROWS.map((r, i) => { const y = Y0 + i * (H + GAP); return <g key={r[0]}>
      <text x={LX + LW} y={y + H / 2 + 5} textAnchor='end' fontSize='12.5' fontWeight='600' fill={quiet}>{r[0]}</text>
      {cell(AX, y, rx, r[1])}{cell(BX, y, otc, r[2])}</g>; })}
    <text x={LX} y='304' fontSize='11.5' fill={quiet}>生産金額は処方薬が9兆3,154億円、市販薬が9,331億円（厚生労働省「薬事工業生産動態統計」令和6年）</text>
  </svg>;
};
