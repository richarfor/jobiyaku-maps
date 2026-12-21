export default () => {
  const ink='var(--cds-text-primary)', quiet='var(--cds-text-secondary)', edge='var(--cds-chart-axis)',
        tint='var(--cds-chart-reference-tint)', k1='var(--cds-chart-categorical-1)',
        k2='var(--cds-chart-categorical-2)', good='var(--cds-chart-status-good)';
  const B=(x,y,w,h,t,sub,c,fill)=> <g>
    <rect x={x} y={y} width={w} height={h} rx='8' fill={fill||'var(--cds-bg-surface)'} stroke={c} strokeWidth='1.4'/>
    <text x={x+w/2} y={y+(sub?20:h/2+5)} textAnchor='middle' fontSize='13' fontWeight='700' fill={ink}>{t}</text>
    {sub?<text x={x+w/2} y={y+37} textAnchor='middle' fontSize='11' fill={quiet}>{sub}</text>:null}</g>;
  const ar=d=> <path d={d} fill='none' stroke={edge} strokeWidth='1.5' markerEnd='url(#x08a)'/>;
  const dash=d=> <path d={d} fill='none' stroke={k2} strokeWidth='1.4' strokeDasharray='4 3' markerEnd='url(#x08b)'/>;
  const use=(x,y,w,t)=> <g>
    <rect x={x} y={y} width={w} height='34' rx='7' fill={k2} fillOpacity='0.10' stroke={k2} strokeWidth='1.2'/>
    <text x={x+w/2} y={y+22} textAnchor='middle' fontSize='11.5' fontWeight='700' fill={ink}>{t}</text></g>;
  return <svg viewBox='0 0 760 424' role='img' aria-label='国の決まりごとから売り場の箱までの流れ' fontSize='13'>
    <defs>
      <marker id='x08a' viewBox='0 0 10 10' refX='9' refY='5' markerWidth='6' markerHeight='6' orient='auto-start-reverse'><path d='M0 0L10 5L0 10z' fill={edge}/></marker>
      <marker id='x08b' viewBox='0 0 10 10' refX='9' refY='5' markerWidth='6' markerHeight='6' orient='auto-start-reverse'><path d='M0 0L10 5L0 10z' fill={k2}/></marker>
    </defs>
    <text x='24' y='26' fontSize='15' fontWeight='600' fill={ink}>国の決まりごとから、売り場の箱まで</text>

    <rect x='16' y='42' width='728' height='168' rx='10' fill={tint} stroke={edge} strokeWidth='1'/>
    <text x='30' y='62' fontSize='12' fontWeight='700' fill={quiet}>① 国が決める（厚生労働省）</text>
    {B(30,72,92,44,'薬機法','国会が決める',k1)}
    {ar('M126 94H152')}
    {B(156,72,92,44,'告示','大臣が決める',k1)}
    {ar('M252 94H278')}
    {B(282,72,104,44,'通知','役所が配る',k1)}
    {ar('M390 94H416')}
    {B(420,56,312,30,'承認基準の別表（かぜ薬など）',null,k1)}
    {B(420,92,312,30,'区分リスト（別紙1・別紙2）',null,k1)}
    {B(420,128,312,30,'薬価基準収載品目リスト',null,k1)}
    <path d='M386 94H404V71H416' fill='none' stroke={edge} strokeWidth='1.5' markerEnd='url(#x08a)'/>
    <path d='M386 94H404V143H416' fill='none' stroke={edge} strokeWidth='1.5' markerEnd='url(#x08a)'/>

    {dash('M576 160V168')}
    <text x='30' y='180' fontSize='11.5' fill={quiet}>別表・別紙とは、通知や告示の本文の</text>
    <text x='30' y='198' fontSize='11.5' fill={quiet}>うしろに付いている表のことです。</text>
    {use(420,170,312,'この資料の成分辞書・確認レベル・薬価')}

    <text x='30' y='230' fontSize='11.5' fill={k1}>↓ 承認基準の枠に収まる申請は、手続きが軽くなる</text>
    <text x='732' y='230' textAnchor='end' fontSize='11.5' fill={k1}>区分リストが、箱の「第◯類」を決める ↓</text>
    <rect x='16' y='244' width='728' height='164' rx='10' fill='var(--cds-bg-surface)' stroke={edge} strokeWidth='1'/>
    <text x='30' y='264' fontSize='12' fontWeight='700' fill={quiet}>② 1つの製品が売り場に並ぶまで</text>
    {B(30,274,124,44,'会社が申請','この成分をこの量で',good)}
    {ar('M158 296H184')}
    {B(188,274,134,44,'審査して承認','国が1品目ずつ認める',good)}
    {ar('M326 296H352')}
    {B(356,274,150,44,'添付文書ができる','PMDAが公開する',good)}
    {ar('M510 296H536')}
    {B(540,274,192,44,'売り場の箱','第◯類の表示と成分欄',good)}


    <text x='30' y='344' fontSize='11.5' fill={quiet}>箱の中の紙＝添付文書。成分・分量、効能・効果、用法・用量、</text>
    <text x='30' y='362' fontSize='11.5' fill={quiet}>使用上の注意が書かれ、国の承認を受けた内容です。</text>
    <text x='30' y='390' fontSize='11.5' fontWeight='700' fill={k2}>この資料は①の表を取り込み、②の添付文書へはリンクで案内します。</text>
  </svg>;
};
