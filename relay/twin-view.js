/* In-line instrument views. Every sample is a complete still; motion is
   optional, and no timers or document-wide selectors survive a scene cut. */
(function(scope){
'use strict';
let serial=0;
const ink='#183858',muted='#496787',blue='#2161d3',orange='#e6681a',teal='#08796b',warn='#b94028';
const rect=(x,y,w,h,r,fill,stroke='none',width=1.5)=>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const dot=(x,y,r,fill,stroke='none',width=1.5)=>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const path=(d,fill='none',stroke='none',w=2,extra='')=>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${extra}/>`;
const line=(d,c=muted,w=2,extra='')=>path(d,'none',c,w,extra);
const label=(x,y,s,size=23,c=ink,align='middle',weight=650)=>
  `<text x="${x}" y="${y}" text-anchor="${align}" fill="${c}" font-size="${Math.max(23,size)}" font-weight="${weight}">${s}</text>`;
const dash='stroke-dasharray="7 6"';
const bolt=(x,y)=>dot(x,y,6,'#e9f3ff','#47678b',2)+line(`M${x-2} ${y+2}l4 -4`,'#7796b7',1.7);
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const states={
  glue:['胶量','μL',.35,.65,.5,'试点胶中'],
  wire:['弧高','μm',95,215,150,'试焊中'],
  test:['S3 接触电阻','mΩ',30,210,40,'复测中']
};
scope.twinView=function(kind,frame={}){
  if(!Object.hasOwn(states,kind))kind='glue';
  const [name,unit,min,max,nominal,testing]=states[kind];
  const value=Number.isFinite(frame.value)?Math.max(min,Math.min(max,frame.value)):nominal;
  const {trial,checked,good,swapped,stage}=frame;
  const measured=checked&&!trial,scanning=trial&&stage==='trace'&&kind!=='test';
  const color=measured?(good?teal:warn):blue;
  const pale=measured?(good?'#dff6ee':'#ffede5'):'#e6f1ff';
  const id='twv'+(++serial);
  const paint=k=>'url(#'+id+k+')';
  const steel=paint('steel'),gold=paint('gold'),resin=paint('resin');
  const gradient=(key,colors,vertical=false)=>
    `<linearGradient id="${id+key}" x2="${vertical?0:1}" y2="${vertical?1:0}">`+
      colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')+'</linearGradient>';
  const defs=`<defs>
    ${gradient('steel',['#809bbc','#daeaff','#ffffff','#c2d6ec','#7b96b8'])}
    ${gradient('gold',['#a96a23','#f1af41','#ffed91','#edb034','#ad671d'])}
    ${gradient('resin',['#ffc568','#ff9736','#ef671b'],true)}
    ${gradient('board',['#6dd0ca','#34918c'],true)}
    ${gradient('plate',['#f4faff','#c7dbef'],true)}
    ${gradient('die',['#496693','#223d66'],true)}
    <pattern id="${id}grid" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M0 24V0H24" stroke="#dce9f8" fill="none" stroke-width="1.2"/>
    </pattern>
    <marker id="${id}arrow" orient="auto-start-reverse" markerUnits="userSpaceOnUse"
      refX="12" refY="5" markerWidth="12" markerHeight="10">
      <path d="M12 5L0 0V10Z" fill="${ink}"/>
    </marker>
  </defs>`;
  const dimension=d=>line(d,ink,2,`marker-start="${paint('arrow')}" marker-end="${paint('arrow')}"`);
  const motion=trial?`<style>@media (prefers-reduced-motion:no-preference){
    @keyframes ${id}press{0%,100%{transform:translateY(0)}36%,62%{transform:translateY(var(--travel))}}
    @keyframes ${id}draw{0%,10%{stroke-dashoffset:1}58%,100%{stroke-dashoffset:0}}
    @keyframes ${id}chip{0%,100%{transform:translateY(0)}35%,60%{transform:translateY(10px)}}
    @keyframes ${id}flash{0%,100%{opacity:0}36%,70%{opacity:.95}}
    @keyframes ${id}scan{0%,100%{opacity:0}12%,86%{opacity:1}100%{transform:translateX(var(--travel))}}
    #${id} .tw-scan{animation:${id}scan .85s ease both}
    #${id} .tw-chip{animation:${id}chip .85s ease both}
    #${id} .tw-flash{animation:${id}flash .85s ease both}
    @keyframes ${id}read{0%,100%{opacity:.22}45%,66%{opacity:1}}
    #${id} .tw-press{animation:${id}press .85s ease-in-out both}
    ${scanning?'':`#${id} .tw-trace{stroke-dasharray:1;animation:${id}draw .85s ease-in-out both}`}
    #${id} .tw-read{animation:${id}read .85s ease-in-out both}
  }</style>`:'';
  const laser=(x,y,h,travel)=>scanning?`<g class="tw-scan" opacity="0" style="--travel:${travel}px">
    ${rect(x-9,y,18,h,8,'#08d7ff3b')}${rect(x-1.5,y,3,h,1,'#0788cc')}
    ${dot(x,y,5,'#15bdd9','#fff',2)}${dot(x,y+h,5,'#15bdd9','#fff',2)}
  </g>`:'';
  const lift=(travel,content)=>scanning?content:`<g class="tw-press" style="--travel:${travel}px">${content}</g>`;
  const signal=(x,y,c,ok=good)=>`<g class="tw-read">${dot(x,y,11,c,'#fff',2)}`+
    (measured?line(ok?`M${x-5} ${y}l4 4 7 -8`:`M${x} ${y-5}v6m0 4v.2`,'white',3):dot(x,y,3,'white'))+'</g>';
  let note,description;

  function glue(){
    // Same track length. Both height and width respond to the dispensed
    // amount. The schematic dimensions are not a volume measurement.
    const k=value/nominal,half=87*Math.pow(k,.46),rise=69*Math.pow(k,.54);
    const top=263-rise,lo=216-half,hi=216+half;
    const section=(r,h)=>`M${216-r} 263 C${216-.9*r} ${263-h*.69} ${216-.53*r} ${263-h} 216 ${263-h} S${216+.9*r} ${263-h*.69} ${216+r} 263`;
    note='宽、高为示意，胶量另测';
    description='点胶针下的胶线截面与基板上的十字胶路。蓝色虚线表示目标轮廓。';
    // A local gap can coexist with an in-window integral, so the specimen
    // controls continuity separately from the total volume.
    const defect=frame.intact===false||(frame.intact==null&&!good&&Math.abs(value-nominal)>.02);
    const gap=defect&&value<=nominal,excess=defect&&!gap;
    if(measured&&defect)description+=gap?'右端断胶。':'右端越界。';
    const cross='M527 157H'+(gap?640:excess?716:691)+'M609 88V226';
    const outline='M527 132H584V88a25 25 0 0 1 50 0V132H691a25 25 0 0 1 0 50H634V226a25 25 0 0 1 -50 0V182H527a25 25 0 0 1 0 -50Z';
    const tool=rect(161,-90,110,139,9,'#406494',ink,2)+rect(169,-90,94,128,8,steel)+
      rect(153,28,126,21,5,'#2668c8',ink,2)+rect(158,30,116,4,2,'#70b0f7')+
      bolt(167,39)+bolt(265,39)+rect(184,49,64,28,3,steel,muted)+
      repeat(3,i=>line('M186 '+(54+i*6)+'h60','#6f8daa',1.5))+
      path('M188 77H244L226 102H206Z',steel,muted)+rect(209,102,14,38,1,steel,muted)+
      rect(207,137,18,5,2,muted)+
      path('M211 142H221Q225 154 216 156Q207 154 211 142Z',resin,'#c75710',1.2);
    return line('M429 17V311','#c7dbef')+
      label(22,35,'胶线截面',24,ink,'start')+
      label(24,122,'点胶针',22,muted,'start')+line('M102 115H173L202 127')+dot(202,127,3.4,muted)+
      lift(Math.max(8,top-155),tool)+
      rect(22,266,384,46,7,paint('board'),'#256c71',2)+
      rect(24,263,380,11,3,'#f3bf62','#bc813c')+
      path('M42 279H99L114 295H165M334 281H361M323 302H377','none','#8eddd3',4)+
      dot(52,290,7,'#bededc','#297c7c',2)+dot(377,290,7,'#bededc','#297c7c',2)+
      label(215,302,'基板',21,'#0c464e')+
      path(section(half,rise)+'Z',resin,'#cb621d',2.5)+
      line(`M${216-.6*half} ${263-.65*rise}Q${216-.4*half} ${263-.89*rise} 209 ${263-.89*rise}`,'#ffe4a9',5)+
      line(section(87,69),blue,3,dash)+
      line(`M221 ${top}H355M322 263H355`,muted,1.5,'stroke-dasharray="4 4"')+
      (trial&&!scanning?'':line(`M${lo} 258V164M${hi} 258V164`,muted,1.5,'stroke-dasharray="4 4"')+
        dimension(`M${lo} 169H${hi}`)+rect(197,155,38,26,5,'#f6faff')+label(216,176,'宽',21))+
      dimension(`M346 ${top}V263`)+label(372,(top+263)/2+7,'高',21)+
      label(449,35,'俯视胶路',24,ink,'start')+
      rect(459,48,302,226,14,'#294c68')+rect(458,44,302,225,13,paint('board'),'#296e76',2)+
      repeat(2,i=>repeat(2,j=>dot(474+i*270,60+j*193,7,'#cde7eb','#296d75',2)))+
      repeat(2,i=>repeat(8,j=>rect(466+i*267,79+j*20,19,11,2,'#f4cd7d','#a67231',1)))+
      rect(491,49,236,216,10,'#eed1a2','#ce9950')+
      rect(495,53,228,208,8,'#fff3d7','#fff9ec',2)+
      line(cross,orange,50*Math.pow(k,.46),'class="tw-trace" pathLength="1"')+
      line(cross,'#ff9e40',42*Math.pow(k,.46),'class="tw-trace" pathLength="1"')+
      line('M523 146H577M599 88V121M599 198V226'+(gap?'':'M650 146H689'),'#ffd28a',5,'class="tw-read"')+
      (gap?dot(697,157,10,resin,orange,2):'')+
      line(outline,blue,3,dash)+laser(492,49,215,234)+
      (measured&&defect?label(704,35,gap?'右端断胶':'胶路越界',22,warn)+
        line(gap?'M706 42V93L675 139':'M706 42V86L739 128',warn,2.3)+
        dot(gap?675:739,156,16,'none',warn,2.7):'')+
      line('M473 302h43',blue,3,dash)+label(552,310,'目标',22)+
      line('M607 302h41',orange,10)+label(704,310,'当前胶形',22);
  }

  function wire(){
    const apex=228-.8*value,ref=228-.8*nominal;
    const arc=y=>`M165 211C166 ${y+18} 227 ${y} 330 ${y}C469 ${y} 518 240 613 282`;
    note='从芯片焊盘表面量至弧顶';
    description='球焊侧视图，第一焊点在芯片焊盘上，金线跨过芯片边缘，第二焊点位于引脚。蓝色虚线表示标称弧高。';
    const tool=rect(577,-90,80,110,5,'#47719f',ink,2)+
      path('M582 20H652V118L633 174L627 222H607L601 174L582 118Z',steel,muted,2)+
      rect(582,45,70,18,2,'#4279ba')+line('M585 68H649','#fff',3)+
      line('M617 22V221','#966526',6)+line('M617 22V221','#ffda76',3)+
      path('M600 173H634L627 222H607Z','#f4ece0',muted,1.5)+line('M617 175V221','#f2ae44',4);
    return label(23,35,'球焊侧视',24,ink,'start')+
      lift(55,tool)+label(722,86,'毛细管',22,muted)+line('M674 103H654')+
      rect(28,288,401,27,4,'#e7ae56','#906434')+
      rect(53,275,340,13,2,'#dd8059')+
      rect(50,237,346,43,4,paint('die'),'#1f3d62',2)+
      repeat(5,i=>line('M'+(274+i*20)+' 243l16 30','#5376a1',2))+
      label(165,268,'芯片',23,'#fff')+
      rect(122,228,87,10,2,'#f0bb62','#a16824')+
      path('M536 289H773V313H536L521 301Z','#e6ad54','#99652a')+
      line('M545 293H664','#ffe5a0',3)+label(699,310,'引脚',22,'#543b1d')+
      line('M21 228H122',muted,1.6,dash)+
      line(`M36 ${apex}H330`,muted,1.6,dash)+
      dimension(`M49 ${apex}V228`)+label(87,(apex+228)/2+7,'弧高',22)+
      line(`M212 ${ref}H562`,blue,2.7,dash)+
      label(502,96,'标称弧顶',22,blue)+
      line(arc(apex),'#97521d',10)+line(arc(apex),'#ffbb46',6.5)+
      line(arc(apex),'#fff0a6',2.8,'class="tw-trace" pathLength="1"')+
      path('M139 228Q139 214 154 211Q165 205 178 211Q191 214 191 228Z',gold,'#985d1b')+
      path('M586 289L595 277Q610 272 621 278L647 282L654 289Z',gold,'#985d1b')+
      dot(330,apex,6.8,color,'white',2.5)+laser(153,52,179,395)+
      line('M193 211L221 186H248')+label(307,195,'一焊 · 球焊',21)+
      line('M631 276L662 250H680')+label(706,238,'二焊 · 压焊',21);
  }

  function test(){
    const exchanged=!!swapped;
    note=exchanged?'参考件 01 与 03 已互换':'探针接触参考件底部焊盘';
    description='四个测试座的接触剖面。'+note+'。测试座编号固定，器件编号跟随样品。';
    const seat=i=>{
      const site=i+1,part=exchanged&&site%2?4-site:site;
      const bad=measured&&site===3&&!good;
      const tone=measured?(bad?warn:teal):blue;
      const swap=part!==site;
      const chip=rect(26,59,132,66,10,'#1e334e','#142b49',2)+
        rect(29,61,126,54,8,paint('die'))+dot(40,73,4,'#a0c0e5')+
        label(92,100,'参考件 0'+part,21,swap?'#ffe593':'white')+
        repeat(3,j=>rect(46+34*j,123,24,9,2,'#f6c269','#845220'));
      const pin=j=>{
        const x=58+34*j,focus=bad&&j===1;
        return rect(x-9,169,18,70,4,gold,'#85501c')+
          `<g class="tw-chip">${path(`M${x-5} 173V142L${x} 132L${x+5} 142V173Z`,steel,'#586782',1.5)}</g>`+
          rect(x-11,164,22,8,2,gold,'#996935')+
          rect(x-7,179,14,42,2,'#694825')+
          line(`M${x} 181l5 4 -10 5 10 5 -10 5 10 5 -10 5 10 5 -5 4`,'#ffcf67',2.8)+
          (focus?`<g class="tw-read">${dot(x,133,15,'#ffd0b17a',warn,3)}${line(`M${x-5} 133l11 -2`,warn,4)}</g>`:'');
      };
      const result=trial?(stage==='trace'?'测量中':'复测中'):!measured?'待测':bad?'接触异常':'正常';
      return `<g transform="translate(${14+193*i} 0)">`+
        rect(0,13,184,302,14,bad?'#fff7f3':'#fff',bad?'#db6648':'#bed4ed',bad?3:1.6)+
        label(20,46,'S'+site,26,ink,'start',750)+signal(153,37,tone,!bad)+
        rect(16,143,152,89,5,paint('plate'),'#93b2d2')+
        repeat(2,j=>path(`M${16+j*132} 113h20v115h-20Z`,'#6282a7','#355574'))+
        repeat(2,j=>bolt(26+j*132,168))+
        rect(10,224,164,16,4,'#8da9c9',muted)+
        rect(14,239,156,17,4,paint('board'),'#2c746f')+
        repeat(3,j=>rect(45+j*34,236,26,7,2,'#e8ad41','#94652c'))+
        repeat(3,pin)+`<g class="tw-chip">${chip}</g>`+
        (trial?`<g class="tw-flash" opacity="0">${repeat(3,j=>dot(58+34*j,142,11,'#fff5a0','#e6a018',2))}</g>`:'')+
        rect(15,268,154,37,9,bad?'#ffe4da':measured?'#dff6ee':'#e8f2ff')+
        label(92,294,result,22,tone)+'</g>';
    };
    return repeat(4,seat);
  }
  const scene=kind==='glue'?glue():kind==='wire'?wire():test();
  // The displayed reading is the centre sample. The model checks all three
  // readings and, for glue, the independently inspected shape as well.
  const job=scope.TwinModel?.jobs?.[kind];
  const [lo,hi]=job?[job.lo,job.hi]:({glue:[.46,.54],wire:[140,160],test:[0,65]})[kind];
  const windowOK=value>=lo&&value<=hi;
  const delta=kind==='glue'?.01:3;
  const edge=windowOK&&(value-delta<lo-1e-6||value+delta>hi+1e-6);
  const number=(kind==='glue'?value.toFixed(2):Math.round(value))+' '+unit;
  let result;
  if(trial)result=stage==='trace'?({glue:'扫描胶路',wire:'扫描弧顶',test:'测量四座接触电阻'})[kind]:
    stage==='action'?(kind==='test'?'换位复测中':'对照试片检测中'):testing;
  else if(!measured)result=stage==='verify'||stage==='action'?'等待复验':'等待检测';
  else if(!good&&edge)result=`${name} ${number} · 1 次超限`;
  else if(!good&&kind==='glue'&&windowOK)result=`${number} 合格 · ${value<=nominal?'断胶':'越界'}`;
  else result=`${name} ${number} · ${good?'合格':value<nominal?'偏低':'偏高'}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 390" width="100%" role="img"
    aria-labelledby="${id}title" id="${id}" style="display:block;font-family:inherit;font-variant-numeric:tabular-nums"
    stroke-linecap="round" stroke-linejoin="round">
    <title id="${id}title">${description}${result}</title>${defs}${motion}
    ${rect(0,0,800,390,0,'#f6faff')}${rect(0,0,800,330,0,paint('grid'))}
    ${scene}
    ${rect(0,329,800,61,0,'#fff')}${line('M0 329H800','#cedff2',1.6)}
    ${rect(14,339,390,41,10,pale)}${signal(36,359,color)}
    ${label(57,368,result,24,color,'start',700)}${label(774,368,note,22,muted,'end',550)}
  </svg>`;
};
})(window);
