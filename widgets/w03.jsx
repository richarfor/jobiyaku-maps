export default () => {
  const ink = 'var(--cds-text-primary)', quiet = 'var(--cds-text-secondary)', edge = 'var(--cds-chart-axis)',
        body = 'var(--cds-chart-reference-tint)', otcC = 'var(--cds-chart-status-good)', rxC = 'var(--cds-chart-categorical-2)';
  // [題名, 市販, 処方だけ, 見出しのid, ラベルのy, 引き出し線, 市販でも対応できるか]
  const L = [
    ['脳・神経・こころ', '睡眠改善薬・酔い止め', '抗うつ薬・睡眠薬・認知症の薬', 'h-処方薬の世界', 64, 'M232 68H362', false],
    ['のど・気管支・肺', '咳止め・痰切り・かぜ薬', '吸入ステロイド・ぜんそくの薬', 'h-咳-痰', 166, 'M232 170H348', true],
    ['心臓・血管', 'ほとんどない（EPAなど一部）', '血圧・血栓・不整脈の薬', 'h-処方薬の世界', 268, 'M232 272H386V204', false],
    ['筋肉（肩・腰）', '湿布・塗り薬', '筋肉のこわばりをとる薬', 'h-筋肉-関節の痛み-湿布-塗り薬', 370, 'M232 374H300V148H326', true],
  ];
  const R = [
    ['目・鼻', 'アレルギーの薬・点眼・点鼻', '緑内障の点眼薬・舌下免疫療法', 'h-鼻-目のアレルギー-花粉症など', 80, 'M528 84H397', true],
    ['胃', '制酸剤・H2ブロッカー', '強い胃酸の薬（PPI）・ピロリ菌の除菌', 'h-胃-胸やけ-胃痛-胃もたれ', 180, 'M528 184H424V222', true],
    ['腸', '整腸薬・下痢止め・便秘薬', '潰瘍性大腸炎の薬・新しい便秘薬', 'h-腸-下痢-便秘', 272, 'M528 276H412', true],
    ['皮膚', 'III群以下のステロイド・水虫薬', 'I・II群のステロイド・アトピーの薬', 'h-皮膚-湿疹-かぶれ-虫さされ-水虫', 364, 'M528 368H500V254H486', true],
    ['関節（ひざなど）', '湿布・塗り薬', '関節リウマチ・骨粗しょう症の薬', 'h-筋肉-関節の痛み-湿布-塗り薬', 456, 'M528 460H420V392H365', true],
  ];
  // 1行あたり約18文字で折り返す（英数字は幅が狭いので0.6文字ぶんとして数える）
  const wrap = (s, max) => {
    const out = []; let cur = '', n = 0;
    for (const ch of s) { const w = /[\x20-\x7e]/.test(ch) ? 0.6 : 1;
      if (n + w > max && !'、。）」・'.includes(ch)) { out.push(cur); cur = ''; n = 0; }
      cur += ch; n += w; }
    out.push(cur); return out;
  };
  const block = (d, right) => {
    const x = right ? 536 : 24;
    const rows = [...wrap('市販：' + d[1], 18).map(t => [t, otcC]), ...wrap('処方だけ：' + d[2], 18).map(t => [t, rxC])];
    return <a key={d[3] + d[4]} href={'#' + d[3]} className='hot'>
      <rect x={x - 10} y={d[4] - 20} width='216' height={28 + rows.length * 16} rx='7' fill='transparent'/>
      <text x={x} y={d[4]} fontWeight='600' fill={ink}>{d[0]}<tspan fontSize='11' fill={quiet} dx='6'>›</tspan></text>
      {rows.map((r, i) => <text key={i} x={x} y={d[4] + 19 + i * 16} fontSize='11' fill={r[1]}>{r[0]}</text>)}
    </a>;
  };
  return <svg viewBox='0 0 760 560' role='img' aria-label='薬が効く場所の地図' fontSize='13'>
    <text x='24' y='30' fontSize='15' fontWeight='600' fill={ink}>薬が効く場所の地図：どの領域にも、市販薬と処方だけの薬の両方がある</text>
    <g fill={body} stroke={edge} strokeWidth='1.25'><circle cx='380' cy='88' r='30'/><rect x='370' y='116' width='20' height='14'/><path d='M330 132Q380 122 430 132L446 150L440 300L320 300L314 150Z'/><path d='M318 138L290 150L268 292L284 295L306 178Z'/><path d='M442 138L470 150L492 292L476 295L454 178Z'/><path d='M324 300L376 300L370 476L344 476Z'/><path d='M384 300L436 300L416 476L390 476Z'/></g>
    <g fill={otcC} fillOpacity='0.35' stroke={otcC} strokeWidth='1.25'>
      <ellipse cx='380' cy='78' rx='18' ry='11' fill={rxC} stroke={rxC}/><circle cx='392' cy='97' r='5'/><circle cx='380' cy='128' r='5'/>
      <ellipse cx='362' cy='176' rx='14' ry='22'/><ellipse cx='398' cy='176' rx='14' ry='22'/>
      <circle cx='392' cy='196' r='8' fill={rxC} stroke={rxC}/><ellipse cx='400' cy='226' rx='18' ry='11'/>
      <rect x='352' y='248' width='56' height='36' rx='12'/><circle cx='332' cy='142' r='6'/><circle cx='357' cy='392' r='8'/><circle cx='480' cy='248' r='6'/>
    </g>
    <g fill='none' stroke={edge} strokeWidth='1'>{[...L, ...R].map(d => <path key={d[5]} d={d[5]}/>)}</g>
    {L.map(d => block(d, false))}{R.map(d => block(d, true))}
    <g><circle cx='32' cy='530' r='6' fill={otcC} fillOpacity='0.35' stroke={otcC}/><text x='44' y='534' fontSize='11.5' fill={quiet}>軽い症状なら市販薬でも対応できる場所</text>
    <circle cx='302' cy='530' r='6' fill={rxC} fillOpacity='0.35' stroke={rxC}/><text x='314' y='534' fontSize='11.5' fill={quiet}>主な薬が処方だけの場所</text>
    <text x='560' y='534' fontSize='11.5' fill={quiet}>領域名を押すと、その節に移動します</text></g>
  </svg>;
};
