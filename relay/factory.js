function makeFactoryApp({score,enter,icon,panel}){

  const M=FactoryModel,A=M.areas,root=document.getElementById('factory');
  const ids=['gate','clean','store','agv','probe','dice','bond','service','wire','mold','finish','burn','test','lab','ship','meeting'];
  const $f=id=>document.getElementById('fac'+id),visible=()=>!root.hidden;
  const btn=(key,txt,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-action="'+key+'" '+attrs+'>'+txt+'</button>';
  const instruments=makeShiftInstruments(btn);
  let lot=M.fresh(),id='gate',scene=null,zoom=false,notice='',tab='work',tour=false,timer,paused=false,spoken=null,setup=false,batch=1;
  const lines=window.FACTORY_LINES||{},fmt=n=>String(n).padStart(2,'0');
  const lotId=()=> 'MB-07'+fmt(batch);
  const label=k=>k==='agv'&&lot.mode==='manual'?'人工配送':A[k][0];
  const explain=k=>k==='agv'&&lot.mode==='manual'?'本批由仓管发料，人员推车送到指定缓存位。收料员核对批号与目的机台后扫码接收。':A[k][4];
  const sw=(key,txt,on)=>btn(key,txt,'','aria-pressed="'+on+'"');
  const name=k=>k?label(k):'交班完成';
  const title=k=>A[k][1];
  const report=()=>[
    '曼波封测厂 · 早班交接单 / 教学模拟',lotId()+' · SOP 引线框架 · '+(lot.burn?'含老化筛选':'常规订单')+' · '+(lot.mode==='manual'?'人工配送':'AGV 配送'),
    '当班主管 曼波 → 制造经理 / 下一班班长',
    '并行批 R18 · '+M.parallel(lot)[1]+'。'+M.parallel(lot)[2],
    '批次状态 '+(lot.hold?'冻结待复核':M.next(lot)?'待办 '+name(M.next(lot)):'已交班'),
    '初始位置 1000，当前合格候选或已发运 '+lot.qty+'，分离 '+(1000-lot.qty),
    '终测首次通过率 '+(lot.ftIn?((lot.ftIn-12)/lot.ftIn*100).toFixed(2)+'%':'待测'),
    ...lot.log.map(r=>r.time+'  '+name(r.id)+'  '+r.text+'  余 '+r.qty),
    lot.trial?'工程批 E09 方案 '+lot.trial+'，与量产批隔离，待可靠性验证。':'工程批 E09 未试跑。',
    '下班跟进 '+(lot.plan==='contact'?'TE 桃乐于 16:00 复核测试座 3。':'YE 星野于 16:00 对比分档分布。'),
    ...twin.summary(),
    '本页数字、岗位与时间均为教学示例。'
  ].join('\n');
  root.innerHTML=`
  <div class="facScene">
    <div class="facBar">
      <div class="facTitle"><strong>全厂鸟瞰</strong><small>拖动旋转 · 点建筑走近看</small></div>
      <div class="facTools">${btn('home',icon('center')+'全景')}${btn('freeze',icon('pause'),'','aria-label="暂停厂区动画"')}${btn('tour',icon('play')+'跟班巡厂','primary')}</div>
    </div>
    <div class="facGlass">
      <canvas id="factoryCanvas" aria-label="三维封测厂，可拖动旋转或滚轮缩放"></canvas>
      <div id="facPins">${ids.map(k=>btn('go-'+k,label(k),'pin','data-place="'+k+'"')).join('')}</div>
      <p id="facMissing" hidden>当前环境无法显示三维厂区。下方路线仍可选区、跟班与听讲解。</p>
      <div id="facTour" hidden></div>
    </div>
    <div class="facRoute"><div><b>厂区索引</b><span id="facIndex"></span><small>早班模拟　·　人员 / 物流 / 工艺 / 质量</small></div><div id="facStops"></div></div>
  </div>
  <aside class="facAside">
    <div class="facTabs">${['现场','当班任务','组织分工','值班簿'].map((v,i)=>btn('tab-'+['work','task','org','log'][i],v)).join('')}</div>
    <div id="facBody"></div>
    <div class="facFooter" id="facFoot"></div>
  </aside>`;
  const pins=[...root.querySelectorAll('[data-place]')],pin=Object.fromEntries(pins.map(e=>[e.dataset.place,e]));
  function onLabel(k,x,y,show){
    const el=pin[k];if(!el)return;
    const hide=!show||!Number.isFinite(x+y);
    if(el.hidden!==hide)el.hidden=hide;
    if(!hide)el.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-100%)';
  }
  const state=()=>scene?.setState({active:id,done:[...lot.done],mode:lot.mode,hold:lot.hold,speed:1,paused:paused||!visible()||document.hidden||document.getElementById('panel').open});
  function show(key){

    if(key&&ids.includes(key)){id=key;zoom=true;tab='work'}
    score.stop();root.hidden=false;document.body.classList.add('inFactory');
    document.getElementById('factoryHome').setAttribute('aria-current','page');
    for(const b of ['lab','map'])document.getElementById(b).removeAttribute('aria-current');
    document.title='曼波封测厂仿真和数字孪生';document.getElementById('lab').innerHTML=icon('pulse')+'固晶工位';
    if(!scene){
      try{scene=window.makeFactoryWorld({canvas:document.getElementById('factoryCanvas'),onSelect:k=>select(k),onLabel})}
      catch(e){console.warn('厂区三维视图未启动',e);$f('Missing').hidden=false;$f('Pins').hidden=true}
    }
    render();scene?.resize();scene?.focus(id,zoom);
    if(!zoom)scene?.reset();
    if(location.hash==='#factory')window.scrollTo({top:0});
  }
  const cancel=()=>{clearTimeout(timer);tour=false;$f('Tour').hidden=true;root.querySelector('[data-action="tour"]').innerHTML=icon('play')+'跟班巡厂'};
  function interrupt(){cancel();score.stop()}
  function hide(){
    interrupt();root.hidden=true;document.body.classList.remove('inFactory');document.getElementById('factoryHome').removeAttribute('aria-current');state();
  }
  function resetView(){interrupt();zoom=false;scene?.reset();render()}
  function voiceKey(){return id==='agv'&&lot.mode==='manual'&&lines.manual?'manual':id}
  function read(){
    if(!score.enabled)return;
    score.unlock();score.narrate(voiceKey(),1);
  }
  function select(k,keepTour=false,readAloud=true){
    if(!ids.includes(k))return;
    if(!keepTour)cancel();score.stop();notice='';id=k;zoom=true;paused=false;
    if(!keepTour&&tab!=='task')tab='work';
    render();scene?.focus(k,true);
    if(!keepTour&&location.hash.startsWith('#factory/'))history.replaceState(null,'','#factory/'+k);
    if(readAloud)read();
  }
  function visit(k){
    if(!k){cancel();return}
    tour=true;tab='work';select(k,true);
    const i=ids.indexOf(k),d=Math.max(5100,(lines[voiceKey()]?.duration||4)*1000+1500);
    $f('Tour').hidden=false;
    $f('Tour').innerHTML='<b>巡厂 '+fmt(i+1)+' / 16</b> '+A[k][2]+'　'+btn('next','下一站 '+icon('right'));
    root.querySelector('[data-action="tour"]').innerHTML=icon('pause')+'结束巡厂';
    timer=setTimeout(()=>visit(ids[i+1]),d);
  }
  window.onGuideChange=k=>{
    spoken=k;
    const text=document.getElementById('mc');
    if(!visible()&&text&&!document.getElementById('ribbon').hidden){
      if(k){text.dataset.previous=text.textContent;text.textContent=lines[k]?.text||text.textContent}
      else if(text.dataset.previous){text.textContent=text.dataset.previous;delete text.dataset.previous}
    }
    if(!visible())return;
    const el=$f('Voice');if(el){el.classList.toggle('talking',!!k);el.setAttribute('aria-label',k?'停止讲解':'听曼波讲解')}
  };
  function itinerary(){
    return ids.map((k,i)=>btn('go-'+k,'<i>'+(lot.done.includes(k)?'✓':fmt(i+1))+'</i>'+label(k),'stop '+(k===id?'here ':'')+(lot.done.includes(k)?'past ':'')+(k===M.next(lot)?'due':''),'aria-pressed="'+(k===id)+'"')).join('');
  }
  function head(){
    const a=A[id];
    return '<div class="facKicker">'+a[7]+'　/　'+label(id)+'<small>'+fmt(ids.indexOf(id)+1)+'　·　16</small></div><h2>'+title(id)+'</h2>';
  }
  function sceneCard(){
    const a=A[id],src=M.sources[id],line=lines[voiceKey()];
    const detail=explain(id);
    return head()+`<div class="facWho"><div class="facFace"><img src="../assets/xiaoxin.png" alt=""></div><div><b>曼波讲解</b><p>${line?.text||detail}</p></div>
    ${btn('voice','<i></i><i></i><i></i><i></i>','wave '+(spoken?'talking':''),'id="facVoice" aria-label="听曼波讲解"')}</div>
    <div class="facBy">${icon('hand')}${a[2]}</div>
    <p class="facCopy">${detail}</p>
    <div class="facEquip"><small>现场设备</small><b>${id==='agv'&&lot.mode==='manual'?'周转推车 / 扫码终端 / 缓存位':a[3]}</b>
    ${src?'<a target="_blank" rel="noopener noreferrer" href="'+src[1]+'">'+src[0]+' ↗</a>':''}</div>
    ${M.routes[id]?btn('deep',icon('cube')+({mold:'对照板上滴胶包封',test:'对照板级电测',bond:'看板上固晶特写',wire:'看板上焊线特写',dice:'看划片机特写'})[id]+' ↗','soft'):''}
    ${twin.link(id)}
    <div id="facInstrument">${id==='agv'&&lot.mode==='manual'?'':instruments.draw(id)}</div>
    ${id==='lab'?trial():id==='test'?yieldData():id==='meeting'?meeting():id==='agv'?shippingMode():''}`;
  }
  function shippingMode(){
    return lot.done.includes('agv')?'<p>已交接 · '+(lot.mode==='agv'?'AGV 4 分钟':'人工 9 分钟')+'</p>':'<h3>选择本批配送</h3><div class="facChoices">'+sw('mode-agv','AGV · 4 分',lot.mode==='agv')+sw('mode-manual','人工 · 9 分',lot.mode==='manual')+'</div>';
  }
  function trial(){
    return '<h3>工程批 E09 · 对照试验</h3><p>同批试片分组，各 30 颗。对照胶 A 的空洞超限 3 颗，平均剪切力 21 N。</p>'+
    (lot.done.includes('lab')?'':('<div class="facChoices">'+sw('trial-B','试验胶 B',lot.trial==='B')+sw('trial-C','试验胶 C',lot.trial==='C')+'</div>'))+
    (lot.trial?'<p class="facAlert">'+(lot.trial==='B'?'B 组 1 颗超限，平均 22 N。继续验证热循环后的表现。':'C 组 2 颗超限，平均 15 N。剪切力下降，先查界面。')+' 数据为模拟值。</p>':'')+
    (!lot.done.includes('lab')&&tab==='work'?btn('doLab','转到工程试验任务','soft'):'');
  }
  function yieldData(){
    const order=Object.entries(lot.loss).sort((a,b)=>b[1]-a[1]);
    return '<h3>分站损失 · 颗</h3>'+(order.length?order.map(([k,n])=>'<div class="facLoss">'+name(k)+'<span><i style="width:'+n*5+'%"></i></span><b>'+n+'</b></div>').join(''):'<p>晶圆测试后更新，点击「当班任务」开始。</p>')+
    (lot.ftIn?'<p>终测首过 '+(lot.ftIn-12)+' / '+lot.ftIn+' = '+((lot.ftIn-12)*100/lot.ftIn).toFixed(2)+'%。12 颗失败中，8 颗来自测试座 3。先按座位分层验证，不能直接归因。</p>':'');
  }
  function meeting(){
    return '<h3>改善提案 · 下一班 16:00</h3><p>测试座 3 的异常集中。主管向制造经理汇报，安排下一班复查。</p>'+(lot.done.includes('meeting')?'<p>'+lot.log.find(r=>r.id==='meeting').text+'</p>':'<div class="facChoices">'+sw('plan-contact','TE 复核接触',lot.plan==='contact')+sw('plan-yield','YE 比较分档',lot.plan==='yield')+'</div>')+
    '<p>同一班次若有 12 次配送，单次 9 分钟改为 4 分钟可少占用 60 分钟搬运时间。产量是否增加还取决于瓶颈机台。</p>';
  }
  function workOrder(){
    const k=M.next(lot),active=k===id||id==='lab'&&!lot.done.includes('lab'),q=M.questions[id],blocked=id==='bond'&&!lot.done.includes('service');
    return '<div class="facKicker">'+lotId()+'　/　'+(lot.hold?'冻结':'早班')+' <small>'+M.timestamp(lot)+'</small></div><h2>'+(active?title(id):k?'待办 · '+label(k):'交接完成')+'</h2>'+
      '<p>预镀引线框架 · '+(lot.burn?'含老化':'常规')+'订单 · '+lot.qty+' / 1,000</p>'+
      (notice?'<p role="status" class="facAlert">'+notice+'</p>':'')+
      (!active?(k?'<p>当前查看'+label(id)+'。回到待办位置继续办理，参观其他区域不会改变批次状态。</p>':yieldData()):`
      <div class="facBy">${icon('hand')}${A[id][2]}</div><p>${explain(id)}</p>
      ${id==='agv'?shippingMode():id==='lab'?trial():id==='meeting'?meeting():id==='test'?yieldData():''}
      ${blocked?'<p class="facAlert">工装记录显示 DB-02 还装着上一产品的吸嘴。当前批次需要先换线。</p>'+btn('hold','暂停并通知 EE','primary'):`<h3>${q[0]}</h3><div class="facAnswer">${q[1].map((v,i)=>btn('answer-'+i,'<b>'+('AB'[i])+'</b>'+v)).join('')}</div>`}`)+
      (id==='gate'&&!lot.done.includes('gate')?settings():'')+dispatch();
  }
  function settings(){
    return '<h3>本批筛选计划</h3><div class="facChoices">'+sw('order-burn','指定老化',lot.burn)+sw('order-normal','常规订单',!lot.burn)+'</div><p>由工单决定是否老化，接班后锁定。</p>';
  }
  function org(){
    let last='';
    return '<h2>早班通讯录</h2><div class="facOrgChart"><b>厂长</b><div><span>制造经理<small>主管 · 班长</small></span><span>工程经理<small>工艺 · 设备</small></span><span>质量经理<small>质量 · 可靠性</small></span></div></div><p>本厂示例。制造经理下设值班主管和生产班长。工程、质量各向本部门经理汇报，跨部门问题由主管协调。</p>'+
    M.roles.map(([group,n,desc,k])=>{const h=last===group?'':'<h3>'+group+'</h3>';last=group;
      return h+btn('person-'+k,'<span><b>'+n+' ↗</b><small>'+desc+'</small></span>','facPerson')}).join('');
  }
  function dispatch(){
    const [where,status,info,action]=M.parallel(lot);
    return '<section class="facilityRead facSecond"><div class="instTitle">并行批 R18 · '+name(where)+'<small>上班移交 / 独立计数</small></div><b>'+status+'</b><p>'+info+'</p>'+
      (action?btn('parallel',action,'soft'):'')+'</section>';
  }
  function logBook(){
    return '<div class="facKicker">'+lotId()+' / 值班记录 <small>模拟数据</small></div><h2>'+M.timestamp(lot)+'　'+(lot.hold?'暂停待处理':name(M.next(lot)))+'</h2>'+
    '<p>从 1,000 个晶圆位置开始，'+(lot.done.includes('ship')?'已出货':'当前剩余')+' '+lot.qty+' 颗，累计分离 '+(1000-lot.qty)+' 颗。'+(lot.done.includes('ship')?'总产出率 '+(lot.qty/10).toFixed(1)+'%。':'')+'</p>'+yieldData()+
    dispatch()+twin.links()+'<h3>当班履历</h3>'+(lot.log.length?[...lot.log].reverse().map(r=>'<div class="facEntry"><b>'+r.time+'　'+name(r.id)+'</b><p>'+r.text+'</p></div>').join(''):'<p>通过当班任务生成记录。巡厂不会更改工单。</p>')+
    (setup?'<div class="facAlert">开新批会清空本页进度，建议先导出交接单。<div class="facChoices">'+btn('confirm','开新批')+btn('reset','取消')+'</div></div>':btn('reset','开始另一批','soft'));
  }
  function render(){
    const k=M.next(lot);
    root.querySelector('.facTitle strong').textContent=zoom?label(id):'全厂鸟瞰';
    root.querySelector('.facTitle small').textContent=zoom?'拖动旋转 · 滚轮缩放':'拖动旋转 · 点建筑走近看';
    const freeze=root.querySelector('[data-action=freeze]');freeze.innerHTML=icon(paused?'play':'pause');freeze.setAttribute('aria-label',paused?'继续厂区动画':'暂停厂区动画');
    for(const e of pins){const i=e.dataset.place;e.textContent=label(i);e.classList.toggle('current',i===id);e.classList.toggle('past',lot.done.includes(i));e.dataset.zone=A[i][7]}
    root.querySelectorAll('.facTabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.action==='tab-'+tab));
    $f('Index').textContent=lotId()+' · '+M.timestamp(lot)+'　'+(lot.hold?'冻结':lot.done.length+' 项完成');
    $f('Stops').innerHTML=itinerary();
    $f('Body').innerHTML=({work:sceneCard,task:workOrder,org,log:logBook})[tab]();$f('Body').scrollTop=0;
    $f('Foot').innerHTML=tab==='work'?btn('focus',icon('center')+(zoom?'回到全厂':'走近看看'),'soft')+btn('forward',(id==='meeting'?'回门岗':('下一站 · '+label(ids[(ids.indexOf(id)+1)%ids.length])))+icon('right'),'primary'):
       tab==='log'?btn('export','导出交接单','primary')+btn('tab-task','当班任务','soft'):
       tab==='org'?btn('tab-task','回当班任务','primary'):
       btn('tab-work','看现场','soft')+(k?btn('current',icon('center')+'待办 · '+name(k),'primary'):btn('tab-log','查看交接单','primary'));
    if(innerWidth<=760){const sc=$f('Stops'),b=sc.querySelector('.here');sc.scrollLeft=b.offsetLeft-sc.offsetLeft-8}
    state();
  }
  function doTask(answer){
    const n=lot.log.length;
    notice=M.act(lot,id,answer);
    if(lot.log.length===n){render();return}
    const msg=notice,next=M.next(lot);select(next||'meeting',false,false);notice=msg;render();
    if(lot.hold)score.narrate('alarm',1);else if(next)read();else score.speak('wow',1,true)?.catch(()=>{});
  }
  root.addEventListener('click',ev=>{
    const b=ev.target.closest('[data-action]');if(!b)return;
    const [action,arg]=b.dataset.action.split('-');
    if(instruments.handle(action,arg,id)){
      if(tour)cancel();
      $f('Instrument').innerHTML=instruments.draw(id);return;
    }
    if(action==='tour'){if(tour){interrupt();return}visit('gate');return}
    if(action==='next'){interrupt();visit(ids[ids.indexOf(id)+1]);return}
    if(action==='voice'){if(spoken)interrupt();else if(!score.enabled)document.getElementById('sound').click();else read();return}
    if(action==='freeze'){paused=!paused;if(paused)interrupt();render();return}
    if(action==='home'||(action==='focus'&&zoom)){resetView();return}
    if(action==='go'||action==='focus'){if(tab!=='task')tab='work';select(arg||id);return}
    if(action==='person'){tab='work';select(arg);return}
    if(action==='forward'){select(ids[(ids.indexOf(id)+1)%ids.length]);return}
    if(action==='deep'){const target=M.routes[id];if(target)enter(target);return}
    if(action==='tab'||action==='doLab'){
      interrupt();tab=arg||'task';setup=false;notice='';
      if(arg==='task'&&M.next(lot))select(M.next(lot));else render();return;
    }
    if(action==='current'){select(M.next(lot));return}
    if(action==='answer'||action==='hold'){doTask(+arg);return}
    if(action==='mode'){lot.mode=arg;interrupt();render();read();return}
    if(action==='order')lot.burn=arg==='burn';
    if(action==='trial'){lot.trial=arg;notice='';}
    if(action==='plan')lot.plan=arg;
    if(action==='parallel'){
      M.transfer(lot);
      b.closest('.facSecond').outerHTML=dispatch();if(tab==='log')render();
      return;
    }
    if(action==='reset')setup=!setup;
    if(action==='confirm'){setup=false;lot=M.fresh();tab='task';batch++;select('gate');return}
    if(action==='export'){
      const a=document.createElement('a');a.download=lotId()+'-交接单.txt';
      a.href=URL.createObjectURL(new Blob(['\ufeff'+report()],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);return;
    }
    render();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();state()});
  document.getElementById('panel').addEventListener('close',state);
  return {show,hide,visible,interrupt,resetView,sound:on=>{if(on&&visible())read()}};
}
