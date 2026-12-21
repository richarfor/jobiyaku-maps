const edge = EDGE, tint = TINT, api = K1, exc = EDGE, dis = INK, lub = QUIET, coat = EDGE;
const ex = [[130, 120], [170, 110], [210, 125], [110, 160], [150, 150], [195, 160], [235, 165], [125, 200], [165, 195], [205, 205], [140, 235], [185, 235], [225, 215]];
const ap = [[150, 128], [190, 135], [128, 180], [178, 175], [218, 185], [150, 215], [195, 220], [240, 190], [115, 140], [165, 252], [212, 145], [100, 195]];
const ds = [[140, 165], [200, 180], [170, 222], [225, 140], [120, 215], [185, 125]];
const lb = [[160, 98], [232, 202], [104, 176], [190, 252], [252, 170], [135, 252], [216, 106], [92, 168]];
const pill = () => <g><circle cx='170' cy='175' r='96' fill={tint} stroke={coat} strokeWidth='9'/><g stroke={edge} strokeWidth='1.5'><line x1='130' y1='125' x2='150' y2='155'/><line x1='195' y1='165' x2='205' y2='210'/><line x1='125' y1='205' x2='165' y2='200'/><line x1='170' y1='115' x2='210' y2='130'/></g>{ex.map(p => <circle key={p.join('-')} cx={p.at(0)} cy={p.at(1) + 5} r='10' fill='var(--cds-chart-grid)' stroke={exc} strokeWidth='0.8'/>)}{ap.map(p => <circle key={p.join('-')} cx={p.at(0)} cy={p.at(1) + 5} r='5' fill={api}/>)}{ds.map(p => <rect key={p.join('-')} x={p.at(0) - 4} y={p.at(1) + 1} width='8' height='8' fill={dis}/>)}{lb.map(p => <circle key={p.join('-')} cx={p.at(0)} cy={p.at(1) + 5} r='2' fill={lub}/>)}</g>;
const Item = (sym, h, q) => w => { const L = layout({h, hs: 14.5, q: [q], fs: 13.5}, w - 34); return {h: L.h + 6, d: (x, y) => <g key={k()}><g transform={`translate(${x + 10} ${y + 14})`}>{sym}</g>{lines(L.rows, x + 30, y, 'start')}</g>}; };
export default () => Svg('pill', '錠剤は効く成分と形や溶け方を作る材料でできている', [
  T('錠剤の断面：効く成分と、形や溶け方を作る材料でできている'),
  Raw(212, (x, y, w) => <g transform={`translate(${x + w / 2 - 170} ${y + 6 - 79})`}>{pill()}</g>),
  Item(<circle r='6' fill={api}/>, '原薬（有効成分）', '実際に効く成分。英語でAPI（Active Pharmaceutical Ingredient）'),
  Item(<circle r='8' fill='var(--cds-chart-grid)' stroke={exc}/>, '賦形剤（ふけいざい）', '錠剤の量と形をつくる。乳糖・デンプン・結晶セルロースなど'),
  Item(<line x1='-8' x2='8' stroke={edge} strokeWidth='1.5'/>, '結合剤', '粉と粉をくっつける「のり」の役'),
  Item(<rect x='-4' y='-4' width='8' height='8' fill={dis}/>, '崩壊剤（ほうかいざい）', '飲んだ後に水を吸ってふくらみ、錠剤をばらばらにする'),
  Item(<circle r='3' fill={lub}/>, '滑沢剤（かったくざい）', '粒が機械にくっつかないよう、滑りをよくする'),
  Item(<circle r='7' fill='none' stroke={coat} strokeWidth='4'/>, 'コーティング', '苦みを隠す・湿気から守る・溶ける場所を決める'),
], {gap: 12});
