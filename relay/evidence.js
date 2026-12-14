// Original diagrams of the teaching geometry. Sizes and trajectories are illustrative.
(function(){
  'use strict';
  const ink='#1b3851',steel='#6d899f',pale='#d5e4ed',mint='#148274',gold='#f4b340',blue='#2972da',aqua='#44c7d8',navy='#263b60',violet='#6b5cc4',white='#ffffff';
  const r=(x,y,w,h,c,s=2,line='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${s}" fill="${c}" stroke="${line}"/>`;
  const o=(x,y,r,c,line='none',w=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${line}" stroke-width="${w}"/>`;
  const p=(d,s=ink,w=2,c='none',more='')=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
  const label=(x,y,text,c=ink,fs=13)=>`<text x="${x}" y="${y}" fill="${c}" text-anchor="middle" font-size="${fs}" font-weight="650">${text}</text>`;
  const times=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const arrow=(d,c=blue)=>p(d,c,2,'none','class="mr-flow" stroke-dasharray="5 5"');
  const line=(d,c=steel)=>p(d,c,1.35);
  function dicing(){
    let a=label(90,22,'主轴与刀片')+label(347,22,'显微镜');
    a+=r(45,34,352,13,steel)+r(47,35,347,6,pale)+r(76,42,62,27,ink)+r(82,54,50,31,steel);
    a+=o(107,97,35,white,ink,1.7)+o(107,97,29,pale,steel,1.5)+o(107,97,19,steel)+o(107,97,11,ink)+o(107,97,6,gold);
    a+=p('M68 97A39 39 0 0 1 146 97',blue,8)+p('M63 81L53 105L64 111M151 81L161 105L150 111',ink,6);
    a+=p('M64 111L93 128M150 111L121 128',aqua,3);
    a+=r(322,42,50,34,ink)+r(332,76,30,23,steel)+r(327,95,40,10,navy)+r(330,105,34,4,aqua);
    a+=p('M333 110L321 129H373L361 110Z','none',0,'#8ddaf37a');
    a+=r(233,48,8,75,pale)+line('M237 76H261')+label(281,81,'隔板');
    a+=r(18,163,404,8,ink)+r(22,165,397,2,steel)+r(251,141,159,17,steel)+r(245,134,171,8,blue)+r(257,128,147,6,violet);
    a+=times(7,i=>r(268+20*i,128,1.9,5,pale,0))+r(263,158,27,5,navy)+r(368,158,27,5,navy);
    a+=arrow('M235 142H75')+p('M84 137L75 142L84 147',blue);
    return a+label(126,193,'X 轴进给方向',blue)+label(330,193,'可旋转吸盘');
  }
  function bonding(){
    let a=label(39,21,'后方',steel,12)+r(13,30,415,158,'#e4ecf1',8,'#bdd0de');
    for(const x of [20,413])a+=r(x,39,7,140,steel)+r(x+2,40,2,138,pale);
    a+=r(171,37,234,7,steel)+r(171,80,234,7,steel)+r(186,44,136,36,ink)+r(192,47,124,30,mint);
    a+=o(202,53,3,gold)+o(305,71,3,gold)+label(253,67,'贴装位 · PCB',white,12);
    a+=arrow('M395 61H333')+p('M342 56L333 61L342 66',blue)+label(358,21,'载具进板',blue,12);
    a+=r(37,48,40,27,navy)+o(57,61,10,steel)+o(57,61,7,white)+label(55,42,'测力台',steel,11);
    a+=r(102,44,41,33,white,3,steel)+times(9,i=>o(112+(i%3)*10,50+Math.floor(i/3)*10,2.2,ink))+label(122,21,'标定片',steel,12);
    a+=r(38,96,113,24,navy)+times(7,i=>o(49+i*15,108,5.6,i===0||i===2||i===4?gold:pale))+label(94,138,'七位工具库');
    a+=o(224,148,36,white,steel,2)+o(224,148,30,blue)+times(5,i=>line(`M${204+i*10} 132v32 M205 ${128+i*10}h38`,pale));
    a+=o(320,126,20,ink)+o(320,126,13,aqua)+o(320,126,9,navy)+o(317,123,3,white)+label(357,166,'上视相机');
    a+=arrow('M247 149Q273 149 296 132M317 100Q300 84 270 84');
    a+=p('M287 132L296 132L293 141M279 79L270 84L279 89',blue);
    return a+label(39,204,'前方',steel,12)+label(224,204,'取料位 · 蓝膜盘 / VR 盘',blue,13);
  }
  function wire(){
    let a=r(21,171,398,19,mint)+r(101,144,138,25,navy)+r(102,169,136,2,gold);
    a+=r(183,138,28,6,gold)+r(312,165,40,6,gold)+label(141,161,'裸片',white,12)+label(365,185,'PCB',white,12);
    a+=o(68,44,26,pale,ink,2)+o(68,44,20,gold)+o(68,44,9,navy)+o(68,44,4,white)+label(68,91,'供线卷轴');
    a+=p('M80 29Q143 -2 197 19V131','#cf8617',3);
    for(const x of [163,201])a+=r(x,34,29,11,ink)+r(x+3,34,22,4,steel);
    a+=label(291,32,'线夹')+line('M269 28H246L224 40');
    a+=p('M184 60H210V92L201 124H193L184 92Z',steel,1.5,'#fff9e4')+line('M197 58V132','#d68416');
    a+=label(290,75,'瓷嘴')+line('M269 71H211');
    a+=o(197,133,6,gold,'#c88014',1.4)+p('M197 133Q210 79 263 108Q306 128 330 165','#eaa01f',4);
    a+=arrow('M224 90Q286 61 338 138')+p('M329 134L338 138L338 128',blue);
    a+=label(83,126,'第一焊点')+line('M116 122H154L188 134');
    a+=label(372,107,'第二焊点')+line('M371 114V140L337 162');
    return a;
  }
  function encap(){
    let a=r(26,25,390,15,ink)+r(32,27,376,5,steel);
    a+=r(67,39,42,28,navy)+r(74,65,28,24,steel)+r(70,83,36,8,ink)+r(73,91,30,4,aqua);
    a+=p('M74 95L62 157H115L100 95Z','none',0,'#52b7cc35');
    a+=r(144,40,29,44,ink)+r(148,48,21,14,blue)+p('M159 84V121','#e14e4b',1.8);
    a+=o(159,120,3,'#f24444')+r(216,40,23,33,blue)+r(219,66,17,17,steel)+r(223,80,9,9,gold)+p('M227 88V108',steel,3);
    a+=r(250,37,22,41,'#a895d5',4,ink)+p('M261 78V83H238',navy,3);
    a+=r(26,159,390,21,mint)+r(176,134,102,25,navy)+r(41,154,24,5,gold)+r(322,154,30,5,gold);
    a+=p('M143 157Q148 105 193 134M299 157Q290 105 261 134','#eea218',3);
    a+=p('M116 158Q115 103 179 111Q221 107 275 111Q316 111 316 158Z',violet,1.5,'#7864e350');
    a+=label(87,14,'相机',steel,12)+label(158,14,'测高头',steel,12)+label(236,14,'针阀',steel,12);
    a+=label(352,70,'线弧上方留空')+line('M346 78H314L273 123');
    a+=label(361,198,'测试点露出')+line('M337 181V159');
    return a+label(111,198,'包封胶覆盖裸片与金线',violet);
  }
  function test(){
    let a='';
    [0,1].forEach(i=>{
      const x=107+226*i,y=i?53:22;
      a+=r(x-69,167,138,14,mint)+r(x-21,161,42,6,gold);
      a+=r(x-62,y-3,124,16,navy)+r(x-26,y+12,52,78,pale,4,steel);
      a+=r(x-15,y+12,30,70,white,0);
      const down=i?12:0;
      a+=r(x-7,y+66-down,14,52,steel,1)+p(`M${x-8} ${y+116-down}h16l-8 4Z`,gold,1.2,gold);
      a+=r(x-14,y+62-down,28,7,steel);
      a+=p(`M${x} ${y+15}`+times(11,k=>`L${x+(k%2?10:-10)} ${y+16+k*(44-down)/10}`), '#d7981b',2.6);
      a+=r(x-26,y+82,52,8,ink);
      a+=label(x,200,i?'接触后 · 弹簧压缩':'接触前 · 针尖悬空',i?mint:ink);
    });
    a+=label(223,73,'弹簧')+line('M197 69H123M246 69H274L320 88');
    a+=label(223,136,'针尖')+line('M200 133L115 142M246 133L326 159');
    a+=arrow('M333 10V41')+p('M327 34L333 41L339 34',blue);
    return a;
  }
  const pages={
    dicing:{
      n:'01',model:'DISCO  DAD3350',title:'刀片在转，谁带着晶圆走？',art:dicing,
      caption:'切割区与显微对准区 · 正面示意',
      lines:[
        ['先看右侧','显微镜识别切割道。吸盘微转，让切割道与左右进给方向平行。'],
        ['再看左侧','吸盘带晶圆从刀片下方通过。每切完一道，抬刀换位。整组切完再转 90°。']
      ],
      note:'只画两组各五条切割道。第一刀放慢，后续进给加速。喷流示意切割用水的位置。',
      links:[['DISCO 产品说明','https://www.disco.co.jp/eg/products/dicer/dad3350.html'],['实机分区照片 · 第 1 页','https://www.disco.co.jp/eg/support/condition/doc/TNL2024-0017e.pdf#page=1']],
      term:'cut',go:'晶圆切割'
    },
    bonding:{
      n:'02',model:'Besi  Datacon 2200 evo plus',title:'镜头看准了，针尖为什么还要移？',art:bonding,
      caption:'工作台俯视 · 虚线标出载具与裸片的去向',
      lines:[
        ['共用滑座','从左到右依次是拾放头、下视相机、点胶针和测高头。相机看准焊盘后，滑座要移过镜头与针尖的间距。'],
        ['先换吸嘴','夹头在左侧工具库归还旧嘴，抬起后移到新槽。留意空夹头横移时，两个吸嘴都在库里。'],
        ['再看物料','后方轨道从右送板。吸嘴到前方取料，经过右侧上视相机修正角度，最后回到后方贴装。']
      ],
      note:'产品册展示 7 个拾放工具的配置，另有 14 位选项。图 6 是 2200 evo 系列的应用实拍。教学模型用单滑座依次演示多种工具，实机可有独立运动单元。测高、测力、工站坐标和四笔胶路由本课设定。',
      links:[['点胶与固晶 · 现场','https://player.vimeo.com/video/158414034'],['2200 apm+ · TI DLP','https://player.vimeo.com/video/158414052#t=10s'],['2200 evo · 整机','https://player.vimeo.com/video/158414024#t=59s'],['Besi 产品册 · 第 2 页','https://www.besi.com/fileadmin/data/Products/datacon_2200_evo_plus/Datacon_2200evo__-2022_NEU.pdf#page=2'],['Wolfspeed 实拍 · 图 6','https://assets.wolfspeed.com/uploads/2024/05/Wolfspeed_PRD-07969_Sintering_Considerations_and_the_Die_Top_System_Application_Note.pdf#page=9']],
      term:'offset',go:'工具偏置'
    },
    wire:{
      n:'03',model:'Palomar  8000i · 金线球焊',title:'一根金线怎样跨过芯片边缘？',art:wire,
      caption:'金线从上方穿过瓷嘴 · 蓝色虚线表示抬头方向',
      lines:[
        ['第一个焊点','放电电极靠近线尾，金丝末端熔成球。电极撤开，瓷嘴把小球压到裸片焊盘上。'],
        ['第二个焊点','线夹松开，瓷嘴抬起放线，再把金线压到板上焊盘。线夹闭合，焊头抬起扯断尾丝。']
      ],
      note:'图中把瓷嘴起点和最终线弧画在一起。动画放大金线和成球过程，线弧高度仅用于观察。',
      links:[['Palomar 金球键合','https://www.palomartechnologies.com/processes/wire-bonding/gold-wire'],['放电成球原理','https://www.palomartechnologies.com/blog/ball-bonding-and-the-electronic-flame-off-process']],
      term:'wire',go:'引线键合'
    },
    encap:{
      n:'04',model:'Nordson ASYMTEK  Spectrum II S2-900',title:'胶要盖住哪里，又要避开哪里？',art:encap,
      caption:'包封区剖面 · 紫色示意胶层，金色表示导电部位',
      lines:[
        ['从左向右看','相机先找板上标记，测高头读取表面高度。滑座再把针阀送到裸片上方，避开线弧。'],
        ['看胶的边缘','胶层覆盖裸片、焊点和金线。板边金色测试点保持露出，下一站的探针才碰得到。']
      ],
      note:'本课采用单通道输送和针式点胶。半透明胶层方便看清内部结构，动画省略到固化设备的转运。',
      links:[['S2-900 平台配置','https://www.nordson.com/en/products/electronics-solutions-products/asymtek-spectrum-ii-s2-900-precision-fluid-dispensing-system'],['Nordson 包封应用','https://www.nordson.com/en/divisions/electronics-solutions/your-process/fluid-types/encapsulant']],
      term:'encap',go:'包封保护'
    },
    test:{
      n:'05',model:'INGUN 弹簧探针 · 板级电测夹具',title:'针尖已经停住，夹具为什么还在动？',art:test,
      caption:'右前方探针剖面 · 金色为针尖、弹簧与测试点',
      lines:[
        ['先看右前方','针尖接触板上的测试点后，针筒随压板继续下降，弹簧缩短，接触力随之建立。'],
        ['再看后屏','测试仪逐路施测，浅蓝游标表示读回值。三个示例读数都落在绿色区间内，夹具随后松开。']
      ],
      note:'本例演示板级接触测试。针筒做成透明剖面，三个通道使用模拟读数，结果只表示本次示例通过。',
      links:[['INGUN 探针图纸','https://ingun.com/media/56/a3/27/1752253195/INGUN_GKS-135_291_090_A_2000_GKS-135-0115_EN_Datasheet.pdf?ts=1766332020#page=1'],['Keysight 板级测试','https://www.keysight.com/content/dam/keysight/en/doc/gate/application-notes/In-Circuit-Testplans.pdf#page=4']],
      term:'test',go:'电气测试'
    }
  };
  const icon=(d)=>`<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const sources=links=>`<div class="mr-sources">${links.map(([k,v])=>`<a href="${v}" rel="noopener noreferrer" target="_blank">${k}${icon('M10 6H4v14h14v-6M13 4h7v7M20 4 9 15')}</a>`).join('')}</div>`;
  function structure(id,page){
    return `<h3>${page.title}</h3>
      <figure><svg viewBox="0 0 440 214" role="img" aria-label="${page.caption}">${page.art()}</svg>
        <figcaption>${page.caption}</figcaption>
      </figure>
      <dl>${page.lines.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <p class="mr-note"><b>教学简化</b>${page.note}</p>
      ${id==='bonding'?'<h3>跟着实机影片找工站</h3><dl><div><dt>00:01–08</dt><dd>点胶与固晶短片中，沿后方板轨找到左侧点胶单元，再看右侧拾放头往返前方料盘与板轨。</dd></div><div><dt>00:10–14</dt><dd>2200 apm+ 的 TI DLP 片段可看到针尖走线。回到演示点「星形划胶」，对照开阀出胶与换向关阀。</dd></div><div><dt>00:59–01:04</dt><dd>2200 evo 影片从机外操作台切到机内的板轨和环形照明。值班员在机外发指令，实际贴装由运动轴完成。</dd></div></dl>':''}
      ${sources(page.links)}`;
  }

  // Diagrams show working principles, not the OEM's mechanical layout.
  function spindles(){
    return label(100,23,'主轴 1')+label(340,23,'主轴 2')+
      r(27,43,103,40,navy)+r(130,54,49,18,steel)+r(179,29,8,89,blue)+
      r(310,43,103,40,navy)+r(261,54,49,18,steel)+r(253,29,8,89,blue)+
      arrow('M143 42H173 M297 42H267')+p('M166 37L173 42L166 47M274 37L267 42L274 47',blue)+
      r(56,118,328,8,aqua)+r(42,126,356,13,navy)+
      label(220,102,'刀片',blue,14)+label(109,109,'晶圆',mint,14)+
      label(70,170,'料盒')+label(220,170,'对准与切割')+label(370,170,'清洗与干燥')+
      arrow('M97 165H165 M275 165H315')+p('M159 160L165 165L159 170M309 160L315 165L309 170',blue);
  }
  function turret(){
    const tip=(x,y,color=steel)=>r(x-8,y,16,21,color)+r(x-4,y+21,8,9,color===steel?ink:gold);
    return label(94,23,'教学模型 · 直排库')+label(331,23,'3880-II · 转塔')+
      line('M209 10V172',pale)+r(19,111,161,14,navy)+
      times(5,i=>i===2||i===3?'':tip(37+31*i,84))+
      `<g class="mr-clamp">${r(87,34,24,19,ink)}</g>
       <g class="mr-old">${tip(99,53,blue)}</g>
       <g class="mr-new">${tip(130,84,mint)}</g>
       <g class="mr-guide">${arrow('M99 85V105')+p('M94 98L99 105L104 98',blue)}</g>`+
      o(327,91,55,pale,steel)+o(327,91,19,navy)+
      '<g class="mr-turret">'+
      times(8,i=>`<g transform="rotate(${i*45} 327 91)">${o(327,130,11,white,steel)}${o(327,130,7,[blue,mint][i]||steel)}${o(327,130,3,i>1?ink:gold)}</g>`)+
      '</g>'+
      arrow('M386 127A71 71 0 0 0 373 38')+p('M382 39L373 38L374 48',blue)+
      label(100,165,'回库换嘴',blue,15)+label(327,165,'转到工作位',blue,15);
  }
  function wedge(){
    return label(92,22,'圆线 · 球焊')+label(334,22,'扁带 · 楔焊')+line('M214 10V174',pale)+
      r(19,137,168,10,mint)+r(38,117,53,20,ink)+r(53,112,27,5,gold)+r(154,132,20,5,gold)+
      p('M54 37H79V70L70 99H63L54 70Z',steel,1.6,white)+p('M66 33V100',gold,3)+
      o(66,106,7,gold,'#a86b0b')+p('M66 106Q92 44 164 132',gold,3)+
      r(239,137,179,10,ink)+r(258,125,54,12,gold)+r(370,125,35,12,gold)+
      p('M267 34H297L295 76L305 113H275L267 77Z',steel,2,pale)+
      p('M274 120H303Q335 69 376 120H399',steel,10)+p('M274 116H303Q335 65 376 116H399',pale,5)+
      label(103,169,'第一点先成球',blue,15)+label(329,169,'楔形工具压带',blue,15);
  }
  function mold(){
    return label(100,22,'板上局部点胶')+label(332,22,'模腔压缩成型')+line('M211 10V174',pale)+
      r(83,33,32,25,blue)+r(94,58,10,22,steel)+o(99,91,4,violet)+
      r(16,132,170,13,mint)+r(66,109,67,23,navy)+p('M42 132Q43 94 98 99Q157 94 157 132Z',violet,2,'#997ce771')+
      r(23,128,14,4,gold)+r(163,128,14,4,gold)+
      r(239,41,181,19,navy)+r(252,60,155,8,steel)+times(3,i=>r(261+51*i,68,35,16,ink))+
      r(239,131,181,14,navy)+r(239,98,13,34,steel)+r(407,98,13,34,steel)+
      r(252,109,155,22,'#997ce7')+times(3,i=>arrow(`M${278+i*51} 87v17`)+p(`M${273+i*51} 99l5 5l5 -5`,blue))+
      label(100,169,'按轨迹覆盖',blue,15)+label(332,169,'树脂填充模腔',blue,15);
  }
  function handler(){
    return label(66,23,'分选机')+label(218,23,'测试座')+label(371,23,'测试仪')+
      r(14,38,104,77,pale,7,steel)+times(6,i=>r(23+(i%3)*31,48+Math.floor(i/3)*31,24,24,navy))+
      arrow('M124 61H191')+p('M184 56L191 61L184 66',blue)+
      r(197,52,42,21,ink)+times(6,i=>o(201+i*7,75,2.5,gold))+
      r(170,94,96,21,navy)+times(6,i=>r(200+i*7,85,3,10,gold))+
      r(323,38,96,77,ink,7)+r(332,46,78,51,pale)+p('M339 78H350V60H368V78H384V60H402',mint,3)+
      arrow('M319 101H270',mint)+p('M276 96L270 101L276 106',mint)+
      arrow('M215 117V140H65V119')+p('M60 126L65 119L70 126',blue)+
      label(135,167,'按结果归类',blue,15)+label(343,167,'施测并判定',mint,15);
  }
  const comparisons={
    dicing:{
      question:'多一根主轴，进出料也会变吗？',draw:spindles,
      caption:'DFD6363 · 上图是对向主轴，下图是框架流向',
      a:['DISCO DAD3350','单主轴，标准对应直径 200 mm 晶圆。看完切割，再到显微镜下检查切缝。','https://www.disco.co.jp/eg/products/dicer/dad3350.html'],
      b:['DISCO DFD6363','两根主轴相向布置，可处理直径 300 mm 晶圆。机械臂在料盒、工作台和清洗单元之间传递框架，甩干后送回料盒。','https://www.disco.co.jp/eg/products/dicer/dfd6363.html'],
      cue:'切割节拍还受换道、定位和上下料影响。数一数，一片晶圆离开刀片后还要经过几个动作？'
    },
    bonding:{
      question:'同样要换嘴，为什么看不到头部回库？',draw:turret,
      caption:'蓝色为旧嘴，绿色为新嘴 · 左图截取部分库位，右图俯视转塔',
      a:['Besi Datacon 2200 evo plus','可配 7 个拾放工具，另有 14 位选项。晶圆、格盘和 Gel-Pak 都能供料。本课用直排工具库展示归还旧嘴、移位、夹紧新嘴。','https://www.besi.com/products-technology/product-details/product/datacon-2200-evo-plus/'],
      b:['Palomar 3880-II','转塔能预装最多 8 个工具。切换时只需把目标工具转到工作位，也可预装备份工具，减少回库动作。','https://www.palomartechnologies.com/product/3880-ii-die-bonder'],
      cue:'左侧夹头先归还蓝色吸嘴，空着移到相邻槽，再提走绿色吸嘴。右侧转塔转一格就能把新嘴送到下方工作位。'
    },
    wire:{
      question:'所有引线都得先烧成小球吗？',draw:wedge,
      caption:'对照首个焊点的形状 · 右侧用扁带示意一种楔焊应用',
      a:['Palomar 8000i','金丝从瓷嘴中穿过，线尾放电成球。热、压力与超声振动共同帮助形成第一个球形焊点。','https://www.palomartechnologies.com/blog/photonic-packages-are-on-the-surge'],
      b:['K&S Asterion','楔焊机有粗线、细线和 PowerRibbon 扁带等配置。功率模块中可以让楔形工具把扁带直接焊到焊盘上。','https://www.kns.com/products-services/wedge-bonder/asterion'],
      cue:'回看动画的开头。换成右图的扁带工艺，放电成球这一幕就会消失。'
    },
    encap:{
      question:'想一次覆盖整片产品，怎样让胶铺开？',draw:mold,
      caption:'左侧为本课 PCB，右侧为晶圆或面板级封装的合模示意',
      a:['Nordson ASYMTEK S2-900','设备可配置视觉和非接触式激光测高。板上局部包封时，点胶阀沿设定路径出胶，给周围的测试点留出空间。',pages.encap.links[0][1]],
      b:['TOWA CPM1080','晶圆或面板级压缩成型机，支持颗粒或液态树脂的计量供给。合模时树脂铺满模腔，多个位置一起完成包封。','https://www.towajapan.co.jp/en/products/molding/cpm/'],
      cue:'两条路线处理的工件不同。本课的板子只需要保护局部线弧，换到整面成型时还要设计模腔。'
    },
    test:{
      question:'谁读电信号，谁把成品分进不同料盘？',draw:handler,
      caption:'单颗封装器件的终测分工 · 测试仪和分选机各有任务',
      a:['Keysight i3070 Series 5','本课展示板级接触测试。在线测试仪通过夹具连接电路板上的测试点，可检查开路、短路和元件参数。','https://www.keysight.com/content/dam/keysight/en/doc/ungate/data-sheets/5990-4344.pdf#page=6'],
      b:['Advantest M4841','换到单颗封装器件的终测线，分选机负责搬运、温度管理和分类。测试仪通过测试座施加信号，读回数据并给出判定。','https://www.advantest.com/en/products/component-test-system/test-handler/m4841/'],
      cue:'板上已包封的裸片随板一起测试。图中的分选机服务于另一条产品路线。',extra:[['分选机的任务','https://www.advantest.com/en/products/component-test-system/test-handler/']]
    }
  };
  function comparison(id){
    const {question,draw,caption,a,b,cue,extra=[]}=comparisons[id];
    return `<h3>${question}</h3>
      <figure><svg viewBox="0 0 440 182" role="img" aria-label="${caption}">${draw()}</svg><figcaption>${caption}</figcaption>
        ${id==='bonding'?'<button type="button" class="mr-swap" data-mr-swap>演示两种换嘴动作</button>':''}
      </figure>
      <div class="mr-compare">${[a,b].map(([model,description,url])=>`<div>${sources([[model,url]])}<p>${description}</p></div>`).join('')}</div>
      <p class="mr-note"><b>观察要点</b>${cue}</p>${extra.length?sources(extra):''}`;
  }

  // Fictional hold tickets. The exercise never changes machine state or releases a lot.
  const shifts={
    dicing:{
      symptom:'同一片晶圆上，连续三道切缝只有一侧出现崩边。',
      role:'切割操作员',question:'暂停后，交哪一组记录最有用？',
      options:[
        ['发整片照片，标出晶圆缺口方向','整片照能定方向，还需带比例尺的局部图来分辨崩边和切缝。'],
        ['把切道编号、进给方向和显微图交给切割工艺工程师'],
        ['把清洗时间和水痕照片交给清洗岗位','水痕可以帮助查清洗问题。崩边固定在一侧，先要把缺陷定位到具体切道。']
      ],
      explain:'工艺工程师把缺陷位置同刀片和切割记录对齐。质量人员再依据检验标准确认受影响范围。',
      ticket:'晶圆 W03 · 第 14–16 道 · 右缘显微图与进给方向'
    },
    bonding:{
      symptom:'刚换上 3 号吸嘴。取料真空正常，相机识别稳定，试贴的三颗芯片却都向右偏。',
      role:'固晶操作员',question:'先请谁查哪一项？',
      options:[
        ['请供料员调高顶针，改善蓝膜剥离','顶针参与脱膜。这里三颗都已吸起，先追查与换嘴同步出现的同向偏移。'],
        ['请工艺工程师增加胶量，防止芯片滑动','胶层可能影响贴后位置。先用换嘴前后的坐标记录辨别偏移从哪一步开始。'],
        ['请设备工程师复核夹紧状态及相机到新嘴的偏置']
      ],
      explain:'相机认准标记后，控制器还要把镜头中心换算到吸嘴中心。设备工程师核对装夹与工具偏置，工艺工程师再比对首件试贴位置。',
      ticket:'工具 T03 · 换嘴时间 · 前后偏置表与三张贴后图'
    },
    wire:{
      symptom:'电测导通，侧面看却有两根金线几乎碰在一起。',
      role:'键合巡检员',question:'用什么证据判断包封前的风险？',
      options:[
        ['请键合工艺工程师对照线号、侧视弧形与最小间距'],
        ['请测试工程师重复一次通断测试','此刻导通，仍可能在线弧受力后发生碰线。先固定侧视证据。'],
        ['仅记录第一焊点的球径','球径能帮助判断第一焊点的成形情况，线弧最接近的位置还需要侧视检查。']
      ],
      explain:'工艺工程师对照线弧程序和实际间距，质量人员复核该批受影响的器件。包封后很难再从外侧看清线弧。',
      ticket:'板 B07 · 线号 12 / 13 · 顶视图、侧视图及最小间距'
    },
    encap:{
      symptom:'包封胶盖住了板边一枚金色测试点，下一站的探针要在这里接触。',
      role:'包封操作员',question:'怎样让上下游一起定位问题？',
      options:[
        ['请测试岗位加大探针行程','多压一点仍可能接触到胶层，也会改变探针负荷。先查清测试点被覆盖的范围。'],
        ['标出点位和胶边，通知包封工艺与测试岗位共同核对'],
        ['只把固化炉温曲线交给设备岗位','温度记录可用于进一步排查。当前先要让两站看到胶边和测试点的位置关系。']
      ],
      explain:'包封工艺工程师对照出胶路径和禁涂区。测试岗位确认夹具落针位置，质量人员评估受影响的板。',
      ticket:'板 B07 · 测试点 TP6 · 胶边照片及禁涂区图纸版本'
    },
    test:{
      symptom:'多块板都在通道 6 显示开路。换上已验证的参考板，同一通道仍然失败。',
      role:'测试技术员',question:'第一步该把线索交给谁？',
      options:[
        ['请键合岗位检查这批产品是否断线','参考板也出现了同样的失效，先排查所有样品共用的测试路径。'],
        ['请包封岗位检查这批板的胶量','参考板独立于这批产品。它在同一通道失败，是定位共同原因的重要线索。'],
        ['请测试工程师对照通道映射、探针接触和夹具连线']
      ],
      explain:'测试工程师复核从测试仪到参考板的整条路径，设备人员检查夹具。确认测试系统有效后，质量人员再界定需要复测的记录。',
      ticket:'夹具 F02 · 通道 CH6 · 参考板编号与两次测试日志'
    }
  };
  const passed=new Set();
  window.shiftProgress=()=>passed.size;
  const updateBadge=()=>{
    const badge=document.getElementById?.('shiftScore');
    if(badge)badge.textContent='交接班 '+passed.size+'/5 ↗';
  };
  function handoff(id){
    const shift=shifts[id];
    return `<div class="mr-ticket"><strong>模拟交接单 · ${shift.role}</strong><p>${shift.symptom}</p></div>
      <h3>${shift.question}</h3>
      <div class="mr-answers">${shift.options.map(([name],i)=>`<button type="button" data-mr-answer="${i}" aria-pressed="false"><span>${'ABC'[i]}</span>${name}</button>`).join('')}</div>
      <div class="mr-answer" role="status" aria-live="polite" aria-atomic="true"></div>
      <p class="mr-note">练习中该批已暂停流转。岗位分工与记录为教学示例，实际放行按工厂流程执行。</p>
      ${sources([['日月光 · 岗位介绍','https://asekh.aseglobal.com/about-us/join-us.html'],['Amkor · 工程岗位','https://amkor.com/careers/portugal/']])}`;
  }
  const views={structure:'看结构',compare:'比实机',handoff:'交接班'};
  window.machineReport=(id,view='structure')=>{
    if(!Object.hasOwn(pages,id))id='bonding';
    if(!Object.hasOwn(views,view))view='structure';
    const page=pages[id];
    return `<article class="mr-sheet" data-mr-station="${id}">
      <header><span>工位 ${page.n}</span>${page.model}</header>
      <div class="mr-tabs" role="group" aria-label="设备学习方式">${Object.entries(views).map(([key,name])=>`<button type="button" data-mr-view="${key}" aria-pressed="${key===view}">${name}</button>`).join('')}</div>
      <section data-mr-page="structure" ${view==='structure'?'':'hidden'}>${structure(id,page)}</section>
      <section data-mr-page="compare" ${view==='compare'?'':'hidden'}>${comparison(id)}</section>
      <section data-mr-page="handoff" ${view==='handoff'?'':'hidden'}>${handoff(id)}</section>
      <button class="mr-book" type="button" data-term="${page.term}">${icon('M12 6C8 3 5 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-3-1-6-2-10 1v14')}查阅手册 · ${page.go}${icon('m9 5 7 7-7 7')}</button>
    </article>`;
  };
  if(typeof document!=='undefined')document.addEventListener('click',event=>{
    const button=event.target.closest('[data-mr-view],[data-mr-answer],[data-mr-swap]');
    if(!button)return;
    const sheet=button.closest('[data-mr-station]');
    if(!sheet)return;
    if(button.hasAttribute('data-mr-swap')){
      const switched=button.closest('figure').classList.toggle('mr-switched');
      button.textContent=switched?'重置换嘴演示':'演示两种换嘴动作';
      return;
    }
    if(button.dataset.mrView){
      sheet.querySelectorAll('[data-mr-view]').forEach(b=>b.setAttribute('aria-pressed',b===button));
      sheet.querySelectorAll('[data-mr-page]').forEach(s=>s.hidden=s.dataset.mrPage!==button.dataset.mrView);
      return;
    }
    const shift=shifts[sheet.dataset.mrStation];
    const [,hint]=shift.options[Number(button.dataset.mrAnswer)];
    sheet.querySelectorAll('[data-mr-answer]').forEach(b=>b.setAttribute('aria-pressed',b===button));
    const status=sheet.querySelector('.mr-answer');
    status.classList.toggle('mr-solved',!hint);
    status.innerHTML=hint?`<strong>再想一步</strong>${hint}`:`<strong>交接线索齐了</strong>${shift.explain}<div>随单记录 · ${shift.ticket}</div>`;
    if(!hint){
      const id=sheet.dataset.mrStation,ids=Object.keys(shifts),index=ids.indexOf(id);
      const first=!passed.has(id);
      passed.add(id);updateBadge();
      const next=ids.slice(index+1).concat(ids.slice(0,index)).find(k=>!passed.has(k));
      const go=document.createElement('button');
      go.className='mr-next';
      go.textContent=next?'已交接 '+passed.size+' / 5 · 下一单 → '+shifts[next].role:'五站交接完成 · 回到现场 ✓';
      go.onclick=()=>{
        if(!next){document.getElementById('panel').close();return}
        const host=panel('五站交接班 · '+passed.size+' / 5',true);
        host.innerHTML=window.machineReport(next,'handoff');
        host.querySelector('[data-mr-view="handoff"]').focus({preventScroll:true});
      };
      status.append(go);
      if(first&&typeof score!=='undefined')score.speak(next?'check':'test',index);
    }
    status.scrollIntoView({block:'nearest'});
  });
})();
