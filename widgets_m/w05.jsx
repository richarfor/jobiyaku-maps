const L = (h, a, ex, foot, c) => Bx({h, l: [a], q: ex, c, op: 0.1, extra: (x, y, w, hh) => <g><line x1={x + 14} x2={x + w - 14} y1={y + hh - 40} y2={y + hh - 40} stroke={GRID}/><text x={x + 14} y={y + hh - 15} fontSize='14' fontWeight='700' fill={INK}>{foot}</text></g>, minH: 0, pad: 14});
const Lx = (...a) => (w, H) => { const n = L(...a)(w); return Bx({...{h: a[0], l: [a[1]], q: a[2], c: a[4], op: 0.1, minH: n.h + 40, extra: (x, y, ww, hh) => <g><line x1={x + 14} x2={x + ww - 14} y1={y + hh - 40} y2={y + hh - 40} stroke={GRID}/><text x={x + 14} y={y + hh - 15} fontSize='14' fontWeight='700' fill={INK}>{a[3]}</text></g>}})(w, H); };
export default () => Svg('layer', '薬は3層に分かれ、真ん中の層は病院でも店でも手に入る', [
  T('薬は3層。真ん中の層は病院でも店でも手に入る'),
  Lx('処方薬だけ', '病院でしか手に入らない', ['例：抗菌薬・抗ウイルス薬', '例：新しい花粉症の薬'], '保険が使える（多くは3割）', K2),
  Lx('両方にある', '処方薬の成分が市販にも', ['例：ロキソニン、アレグラ', '例：ガスター、カロナール'], '病院なら保険、店なら自費', K1),
  Lx('市販薬だけ', '店でだけ買える組み合わせ', ['例：多くのかぜ薬・配合薬', '例：ビタミン入りの薬'], '全額自分で払う', GOOD),
  N('2027年3月から：真ん中の層のうち77成分は、処方でも薬代の4分の1が追加負担に'),
]);
