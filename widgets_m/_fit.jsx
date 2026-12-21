// たんぱく質のくぼみと、形が合う分子・合わない分子の模式図（d26・w26 共通）
const Fit = (h = 132) => w => ({h, d: (x, y) => {
  const pw = Math.min(150, (w - 40) / 2 - 10), ph = 58;
  const panel = (cx, fit) => { const px = cx - pw / 2, py = y + 82, nx = cx - 20;
    const prot = `M${px} ${py + 10}Q${px} ${py} ${px + 10} ${py}H${nx}L${nx + 8} ${py + 26}H${nx + 32}L${nx + 40} ${py}H${px + pw - 10}Q${px + pw} ${py} ${px + pw} ${py + 10}V${py + ph}H${px}Z`;
    return <g key={k()}>
      <path d={prot} fill={TINT} stroke={EDGE} strokeWidth='1.25'/>
      <text x={cx} y={py + 46} textAnchor='middle' fontSize='12.5' fill={QUIET}>たんぱく質</text>
      {fit ? <path d={`M${nx + 1} ${py - 12}H${nx + 39}L${nx + 31} ${py + 24}H${nx + 9}Z`} fill={K1} fillOpacity='0.35' stroke={K1} strokeWidth='1.5'/>
           : <g><circle cx={cx} cy={py - 24} r='15' fill={TINT} stroke={EDGE} strokeWidth='1.25'/></g>}
      <text x={cx} y={y + 16} textAnchor='middle' fontSize='14' fontWeight='700' fill={INK}>{fit ? '形が合う分子' : '形が合わない分子'}</text>
      <text x={cx} y={y + 34} textAnchor='middle' fontSize='12.5' fill={fit ? INK : QUIET}>{fit ? 'くぼみにはまり、働きを止める' : 'くぼみに入れず、何も起きない'}</text>
    </g>; };
  return <g key={k()}>{panel(x + w / 4, true)}{panel(x + 3 * w / 4, false)}</g>;
}});
// 狭い画面用：模式図を左、説明を右に置いて、2段に積む
const FitNarrow = () => w => ({h: 210, d: (x, y) => {
  const row = (yy, fit) => { const pw = 120, px = x, py = yy + 44, nx = px + pw / 2 - 20;
    const prot = `M${px} ${py + 10}Q${px} ${py} ${px + 10} ${py}H${nx}L${nx + 8} ${py + 26}H${nx + 32}L${nx + 40} ${py}H${px + pw - 10}Q${px + pw} ${py} ${px + pw} ${py + 10}V${py + 50}H${px}Z`;
    return <g key={k()}><path d={prot} fill={TINT} stroke={EDGE} strokeWidth='1.25'/>
      <text x={px + pw / 2} y={py + 44} textAnchor='middle' fontSize='12.5' fill={QUIET}>たんぱく質</text>
      {fit ? <path d={`M${nx + 1} ${py - 12}H${nx + 39}L${nx + 31} ${py + 24}H${nx + 9}Z`} fill={K1} fillOpacity='0.35' stroke={K1} strokeWidth='1.5'/> : <circle cx={px + pw / 2} cy={py - 24} r='15' fill={TINT} stroke={EDGE} strokeWidth='1.25'/>}
      <text x={x + 140} y={yy + 46} fontSize='14' fontWeight='700' fill={INK}>{fit ? '形が合う分子' : '形が合わない分子'}</text>
      <text x={x + 140} y={yy + 68} fontSize='13' fill={fit ? INK : QUIET}>{fit ? 'くぼみにはまり、' : 'くぼみに入れず、'}</text>
      <text x={x + 140} y={yy + 88} fontSize='13' fill={fit ? INK : QUIET}>{fit ? '働きを止める' : '何も起きない'}</text></g>; };
  return <g key={k()}>{row(y, true)}{row(y + 108, false)}</g>;
}});
const CARDS = [
  ['症状を和らげる薬', '自分の体の酵素・受容体', 'NSAIDsは、痛みの信号物質を作る酵素（COX）をふさぐ', '例：ロキソプロフェン'],
  ['抗菌薬', '細菌だけが持つ仕組み', 'ペニシリン系は、細菌が外壁（細胞壁）を作るのを妨げる', '例：アモキシシリン'],
  ['抗ウイルス薬', 'ウイルスが使う酵素', 'オセルタミビルは、増えたウイルスが細胞から離れるときに使う酵素をふさぐ', '例：タミフル'],
  ['抗体医薬品', '病気にかかわる特定のたんぱく質', '免疫が作る「抗体」を、薬として作ったもの', '例：ヒュミラ、キイトルーダ'],
];
const Card = c => Bx({h: c[0], l: ['くっつく相手：' + c[1]], q: [c[2], c[3]], pad: 13, fs: 13});
