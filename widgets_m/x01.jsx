const panel = (n, title, sub, h, draw, foot) => w => ({h: h + 76, d: (x, y) => <g key={k()}>
  <rect x={x} y={y} width={w} height={h + 76} rx='10' fill='none' stroke={EDGE} strokeWidth='1.25'/>
  <text x={x + 14} y={y + 22} fontSize='12' fontWeight='700' fill={QUIET}>{'軸' + n}</text>
  <text x={x + 14} y={y + 43} fontSize='15' fontWeight='700' fill={INK}>{title}</text>
  <text x={x + 14} y={y + 61} fontSize='11.5' fill={QUIET}>{sub}</text>
  <g transform={`translate(${x} ${y + 68})`}>{draw(w)}</g>
  <text x={x + 14} y={y + h + 66} fontSize='11.5' fill={QUIET}>{foot}</text>
</g>});
const steps = w => <g>
  {['C', 'B', 'A', 'S'].map((t, i) => { const c = [GOOD, EDGE, WARN, CRIT][i], hh = 22 + i * 22;
    return <g key={t}><rect x={20 + i * 32} y={96 - hh} width='32' height={hh} rx='3' fill={c} fillOpacity='0.16' stroke={c} strokeWidth='1.25'/>
      <text x={36 + i * 32} y='112' textAnchor='middle' fontSize='13' fontWeight='700' fill={INK}>{t}</text></g>; })}
  <g transform={`translate(${w - 68} 40)`}><circle r='9' fill={TINT} stroke={EDGE} strokeWidth='1.25'/><path d='M-12 28V16Q-12 9 0 9Q12 9 12 16V28Z' fill={TINT} stroke={EDGE} strokeWidth='1.25'/><path d='M-9 14H9' stroke={EDGE} strokeWidth='1.25'/></g>
  <text x={w - 68} y='88' textAnchor='middle' fontSize='11' fill={QUIET}>薬剤師の説明</text>
</g>;
const venn = w => <g>
  <text x={w / 2 - 62} y='14' textAnchor='middle' fontSize='11.5' fontWeight='700' fill={K2}>処方の世界</text>
  <text x={w / 2 + 62} y='14' textAnchor='middle' fontSize='11.5' fontWeight='700' fill={GOOD}>市販の世界</text>
  <circle cx={w / 2 - 28} cy='70' r='46' fill={K2} fillOpacity='0.12' stroke={K2} strokeWidth='1.5'/>
  <circle cx={w / 2 + 28} cy='70' r='46' fill={GOOD} fillOpacity='0.12' stroke={GOOD} strokeWidth='1.5'/>
  <circle cx={w / 2} cy='70' r='8' fill={K1}/><circle cx={w / 2 + 56} cy='70' r='7' fill={EDGE} fillOpacity='0.5' stroke={EDGE}/>
  <g fontSize='11' fill={QUIET}><circle cx='20' cy='132' r='5' fill={K1}/><text x='30' y='136'>両方にある</text>
  <circle cx='118' cy='132' r='5' fill={EDGE} fillOpacity='0.5' stroke={EDGE}/><text x='128' y='136'>市販だけ</text></g>
</g>;
const dots = w => <g>
  <text x='20' y='10' fontSize='11' fill={QUIET}>1箱の成分</text>
  <rect x='20' y='18' width='118' height='92' rx='8' fill={TINT} stroke={EDGE} strokeWidth='1.25'/>
  {[[50, 50, 0], [78, 50, 0], [108, 56, 1], [62, 80, 0], [92, 80, 0]].map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r='9' fill={p[2] ? K1 : EDGE} fillOpacity={p[2] ? 1 : 0.35} stroke={p[2] ? K1 : EDGE} strokeWidth='1.25'/>)}
  <path d={`M120 56H${w - 92}`} stroke={K1} strokeWidth='1.5' strokeDasharray='4 3' fill='none' markerEnd={`url(#${ID}-a)`}/>
  <g transform={`translate(${w - 62} 56)`}><circle r='20' fill='none' stroke={K1} strokeWidth='1.5'/><circle r='11' fill='none' stroke={K1} strokeWidth='1.5'/><circle r='4' fill={K1}/></g>
  <text x={w - 62} y='98' textAnchor='middle' fontSize='11' fill={INK}>自分の症状</text>
</g>;
export default () => Svg('ax', '市販薬は3つの軸で見る', [
  T('市販薬は3つの軸で見る。1本の順位にはまとまらない'),
  panel(1, '確認レベル', '箱の「第◯類医薬品」', 134, steps, '段が高いほど確かめることが多い'),
  panel(2, '中身', '処方でも使われる成分か', 162, venn, '重なりにある成分は医療でも現役'),
  panel(3, '狙い撃ち度', '自分に関係する成分の割合', 118, dots, '5成分のうち対応するのは1成分'),
], {gap: 10});
