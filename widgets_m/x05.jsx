const coreM = (x, y, side) => <g transform={`translate(${x} ${y})`}>
  <polygon points='0,0 26,0 26,26 0,26' fill={TINT} stroke={INK} strokeWidth='1.8'/>
  <polygon points='26,0 48,-9 64,11 48,32 26,26' fill={TINT} stroke={INK} strokeWidth='1.8'/>
  <text x='13' y='17' textAnchor='middle' fontSize='12' fill={QUIET}>β</text>
  <text x='47' y='15' textAnchor='middle' fontSize='12' fill={QUIET}>S</text>
  <line x1='0' y1='4' x2='-16' y2='-5' stroke={side === 'none' ? EDGE : INK} strokeWidth='1.8' strokeDasharray={side === 'none' ? '3 3' : undefined}/>
  {side === 'G' ? <circle cx='-30' cy='-13' r='14' fill={K2} fillOpacity='0.25' stroke={K2} strokeWidth='1.8'/>
   : side === 'A' ? <rect x='-44' y='-27' width='29' height='29' rx='6' fill={GOOD} fillOpacity='0.25' stroke={GOOD} strokeWidth='1.8'/>
   : <circle cx='-28' cy='-12' r='10' fill='none' stroke={EDGE} strokeWidth='1.4' strokeDasharray='3 3'/>}</g>;
const mol = (side, name, sub) => Raw(74, (x, y, w) => <g>{coreM(x + 54, y + 22, side)}
  <text x={x + 136} y={y + 28} fontSize='13.5' fontWeight='700' fill={INK}>{name}</text>
  <text x={x + 136} y={y + 46} fontSize='11.5' fill={QUIET}>{sub}</text></g>);
const down = label => Raw(40, (x, y, w) => <g><line x1={x + 68} y1={y} x2={x + 68} y2={y + 30} stroke={EDGE} strokeWidth='1.6' markerEnd={`url(#${ID}-a)`}/>
  <text x={x + 84} y={y + 20} fontSize='12' fontWeight='700' fill={K1}>{label}</text></g>);
export default () => Svg('pen', 'ペニシリン系はカビが作った分子の側鎖を付け替えて作る', [
  T('ペニシリン系は、カビが作った分子の「側鎖」を付け替えて作る'),
  Txt('① 発酵：カビに作らせる', {fw: 700, fill: GOOD, fs: 13.5}),
  Raw(104, (x, y, w) => <g transform={`translate(${x + 26} ${y + 10})`}>
    <path d='M8 0H80V62Q80 82 44 82Q8 82 8 62Z' fill={TINT} stroke={EDGE} strokeWidth='1.5'/>
    <path d='M8 36H80V62Q80 82 44 82Q8 82 8 62Z' fill={GOOD} fillOpacity='0.12' stroke='none'/>
    <path d='M8 36H80' stroke={GOOD} strokeWidth='1.25'/>
    <rect x='0' y='-8' width='88' height='10' rx='3' fill={TINT} stroke={EDGE} strokeWidth='1.5'/>
    {[[26, 52], [48, 64], [62, 48], [36, 70]].map((p, i) => <g key={i}><circle cx={p[0]} cy={p[1]} r='6.5' fill={GOOD} fillOpacity='0.4' stroke={GOOD} strokeWidth='1.2'/>
      {[0, 1, 2, 3].map(j => <line key={j} x1={p[0]} y1={p[1]} x2={p[0] + 10 * Math.cos(j * 1.57 + 0.6)} y2={p[1] + 10 * Math.sin(j * 1.57 + 0.6)} stroke={GOOD} strokeWidth='1'/>)}</g>)}
    <text x='112' y='34' fontSize='13' fontWeight='700' fill={INK}>培養槽で青カビを育てる</text>
    <text x='112' y='52' fontSize='11.5' fill={QUIET}>栄養を与えると分子を作る</text></g>),
  down('カビが作る'),
  mol('G', 'ペニシリンG', 'カビが作ったままの分子'),
  N(['β＝ベータラクタム環。細菌の細胞壁づくりを邪魔する部分'], {fs: 12}),
  Sp(4),
  Txt('② 半合成：側鎖を付け替える', {fw: 700, fill: K1, fs: 13.5}),
  down('側鎖を外す'),
  mol('none', '6-APA（母核）', '芯の部分だけ'),
  down('別の側鎖を付ける'),
  mol('A', 'アモキシシリンなど', '飲み薬として使える'),
], {gap: 4});
