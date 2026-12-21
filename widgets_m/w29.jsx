const front = (x, y, w) => { const bw = 260, bx = x + (w - bw) / 2; return <g>
  <rect x={bx} y={y} width={bw} height='250' rx='6' fill='none' stroke={EDGE} strokeWidth='1.5'/>
  <rect x={bx + 16} y={y + 16} width='120' height='28' fill='none' stroke={INK} strokeWidth='1.5'/><text x={bx + 76} y={y + 35} textAnchor='middle' fontSize='14' fontWeight='700' fill={INK}>第②類医薬品</text>
  {Badge(bx + 154, y + 30, 1)}
  <text x={bx + bw / 2} y={y + 104} textAnchor='middle' fontSize='14' fill={QUIET}>解熱鎮痛薬</text>
  <text x={bx + bw / 2} y={y + 140} textAnchor='middle' fontSize='24' fontWeight='700' fill={INK}>サンプル鎮痛錠</text>{Badge(bx + 2, y + 132, 2)}
  <text x={bx + bw / 2} y={y + 168} textAnchor='middle' fontSize='13' fill={QUIET}>頭痛・生理痛・発熱に</text>
  <text x={bx + bw - 16} y={y + 232} textAnchor='end' fontSize='15' fontWeight='700' fill={INK}>12錠</text>{Badge(bx + bw - 76, y + 227, 3)}
</g>; };
const Sec = (n, h, ls, o = {}) => w => { const pad = o.box ? 10 : 0, L = layout({h, hs: 14, q: ls, fs: 13}, w - 34 - 2 * pad); const hh = L.h + 2 * pad + (o.box ? 2 : 0); return {h: hh, d: (x, y) => <g key={k()}>{o.box ? <rect x={x + 26} y={y} width={w - 26} height={hh} fill='none' stroke={INK} strokeWidth='1' strokeDasharray={o.dash ? '4 3' : undefined}/> : null}{Badge(x + 11, y + 12 + pad, n)}{lines(L.rows, x + 34 + pad, y + pad, 'start')}</g>}; };
export default () => Svg('box', '市販薬の箱で見る場所', [
  T('市販薬の箱：番号の場所を見れば、選ぶための情報がそろう（架空の製品例）'),
  Txt('表面', {fs: 13}),
  Raw(250, front),
  Txt('裏面・側面', {fs: 13}),
  Raw(0, () => null),
  Sec(4, '成分・分量（○錠中）', ['イブプロフェン ○○mg', 'アリルイソプロピルアセチル尿素 ○○mg', '無水カフェイン ○○mg']),
  Sec(5, '効能・効果', ['頭痛・生理痛・歯痛…、悪寒・発熱時の解熱']),
  Sec(6, '用法・用量', ['15歳以上 1回○錠、1日○回まで。15歳未満は服用しない']),
  Sec(7, 'してはいけないこと', ['本剤を服用中は他の解熱鎮痛薬・かぜ薬を飲まない', '服用後、乗物または機械類の運転操作をしない'], {box: true}),
  Sec(8, '製造販売元', ['○○製薬株式会社 東京都○○区…']),
  Sec(9, '製造番号・使用期限', ['製造番号 ○○○○', '使用期限 20○○.○○'], {box: true, dash: true}),
], {gap: 12});
