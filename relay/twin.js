// An independent engineering-lot notebook. Restore commands, not trusted HTML.
function makeTwinApp({score,icon,panel}){
 const M=TwinModel,root=document.getElementById('twin'),nav=document.getElementById('twinHome');
 const find=sel=>root.querySelector(sel),visible=()=>!root.hidden;
 const jobs=M.jobs,keys=M.keys,storage='mambo.engineering.v1';
 let current='glue',tab='scope',preview=null,timer=0,reset=false,desk='office',viewAt=-1;
 const states={};
 for(const k of keys)states[k]=M.fresh(k);
 try{
   const save=JSON.parse(sessionStorage.getItem(storage));
   for(const k of keys){
     const tape=save?.[k];
     if(!tape||!Array.isArray(tape.actions)||tape.actions.length>512)continue;
     const replay=M.fresh(k,tape.cause);
     if(tape.actions.every(([op,n])=>M.run(replay,op,n)))states[k]=replay;
   }
 }catch{} // Local offline files may not have session storage.
 function persist(){
   const data={};
   for(const k of keys){
     const s=states[k];
     data[k]={cause:s.cause,actions:s.events.filter(e=>e.op!=='receipt').map(e=>[
       e.op,e.op==='route'?jobs[k].partners.findIndex(p=>p[1]===e.task):e.setting])};
   }
   try{sessionStorage.setItem(storage,JSON.stringify(data))}catch{}
 }
 const status=s=>s.stage==='done'?'已交接':s.stage==='inspect'?'待检测':s.passed?'待签核':'已挂起';
 const summary=()=>keys.filter(k=>states[k].events.length).map(k=>{
   const s=states[k],j=jobs[k];
   return '工程批 '+j.lot+' · '+j.title+' · '+status(s)+' · '+s.mins+' 分钟。'+s.message;
 });
 const toFactory=id=>'#factory/'+id;
 const url=(key,where='scope')=>'#twin/'+key+(where==='scope'?'':'/'+where);
 function link(id){
   const k=keys.find(k=>jobs[k].place===id);
   if(k)return `<a class="twLink" href="${url(k)}">${icon(jobs[k].icon)}挑战 · ${jobs[k].title}<span>${status(states[k])} ↗</span></a>`;
   const chain={store:'supplier',lab:'lab',service:'vendor',meeting:'office',ship:'client'};
   if(chain[id])return `<a class="twLink" href="${url(current,'chain')}/${chain[id]}">${icon('twin')}查看厂内外协作<span>进入 ↗</span></a>`;
   return '';
 }
 const links=()=>'<h3>独立工程批 · 仿真挑战</h3>'+keys.map(k=>link(jobs[k].place)).join('');
 function show(k,page,place){
   clearTimeout(timer);timer=0;score.stop();reset=false;
   if(keys.includes(k))current=k;
   tab=['chain','records'].includes(page)?page:'scope';
   desk=['supplier','vendor','client','office','lab','line','quality'].includes(place)?place:'office';
   preview=null;viewAt=-1;
   document.body.classList.add('inTwin');
   root.hidden=false;
   for(const b of document.querySelectorAll('.mast nav button'))b.removeAttribute('aria-current');
   nav.setAttribute('aria-current','page');
   document.getElementById('lab').innerHTML=icon('pulse')+'固晶工位';
   document.title=jobs[current].title+' · 曼波封测厂仿真和数字孪生';
   render();window.scrollTo({top:0});
 }
 function hide(){
   clearTimeout(timer);timer=0;score.stop();
   root.hidden=true;nav.removeAttribute('aria-current');document.body.classList.remove('inTwin');
 }
 const clock=s=>String(Math.floor(s.mins/60)+8).padStart(2,'0')+':'+String(s.mins%60).padStart(2,'0');
 const button=(op,txt,type='primary',extra='')=>`<button type="button" class="twBtn ${type}" data-op="${op}" ${extra}>${txt}</button>`;
 const read=(j,v)=>M.fmt(j,v)+' '+j.unit;
 function diagram(s){
   const f=M.frame(s),j=jobs[s.kind];
   if(preview!=null&&preview!==s.setting){
     f.value=M.predict(s,preview);f.checked=false;f.good=false;
     f.intact=current!=='glue'||preview>=96&&preview<=104;
   }
   if(timer){f.trial=true;f.checked=false}
   return twinView(s.kind,f);
 }
 function readings(s,j){
   const observed=s.history.length,values=s.history.slice(-9);
   const points=values.map((v,i)=>[values.length===1?40:40+i*642/(values.length-1),v]);
   const min=Math.min(j.bad,j.lo,...values),max=Math.max(j.bad,j.hi,...values);
   const y=v=>76-48*(v-min)/(max-min);
   const color=v=>M.within(j,v)?'#0b9484':'#d95238';
   return `<div class="twMeter">
     <div><b>${j.metric}</b><span>教学窗口　${M.fmt(j,j.lo)} – ${read(j,j.hi)}</span></div>
     ${!observed?`<p>${j.method}</p>`:`<svg viewBox="0 0 766 97" role="img" aria-label="最近的实测模拟读数 ${values.join('、')} ${j.unit}">
      <rect x="6" y="${y(j.hi)}" width="712" height="${y(j.lo)-y(j.hi)}" rx="5" fill="#e0f6ef"/>
      ${[j.lo,j.hi].map(v=>`<path stroke="#8ac2b9" d="M6 ${y(v)}h712" stroke-dasharray="4 5"/><text x="763" y="${5+y(v)}" fill="#517e78" font-size="14" text-anchor="end">${M.fmt(j,v)}</text>`).join('')}
      <polyline fill="none" stroke="#6089c9" stroke-width="2.5" points="${points.map(([x,v])=>x+','+y(v)).join(' ')}"/>
      ${points.map(([x,v])=>`<circle cx="${x}" cy="${y(v)}" r="6" fill="${color(v)}" stroke="white" stroke-width="2"/><text x="${x}" y="${y(v)-11}" text-anchor="middle" font-size="16" font-weight="650" fill="#234368">${M.fmt(j,v)}</text>`).join('')}
     </svg><small>按测量顺序 · ${observed>9?'最近 9 次':'共 '+observed+' 次'}　绿色区间仅表示数值窗口</small>`}
   </div>`;
 }
 function instrument(s,j){
   return `<div class="twScope" data-kind="${s.kind}">${diagram(s)}</div>${readings(s,j)}`;
 }
 function command(s,j){
   const v=preview??s.setting;
   switch(s.stage){
    case 'inspect':return button('measure',icon('sensor')+j.measure+'　3 分钟');
    case 'trace':return button('compare',icon('rotate')+j.compare+'　5 分钟');
    case 'action':return `<h4>派发模拟工单</h4>${j.partners.map(([team,task,who],i)=>button('route',`<span><small>${who}　→　${team}</small>${task}</span>${icon('right')}`,'routeBtn','data-arg="'+i+'" '+(s.attempted.includes(i)?'disabled':''))).join('')}`;
    case 'verify':return `${j.param?`<label class="twSetting"><span>${j.param}<output id="twSetting">${v+j.suffix}</output></span>
      <input type="range" min="${j.min}" max="${j.max}" value="${v}" id="twSlider" aria-label="${j.param}"></label>`:''}
     <p class="twHint">${j.tip}</p>
     <div id="twSubmit">${trialButton(s)}</div>`;
    case 'done':{
     const {stars,budget}=M.grade(s),next=keys.find(k=>states[k].stage!=='done');
     return `<div class="twStars"><b>${'★'.repeat(stars)}${'☆'.repeat(3-stars)}</b><span>${s.mins} 分钟 · 三星目标 ≤ ${budget} 分</span></div>
       ${next?button('next','下一单 · '+jobs[next].title+icon('right')):button('export','三单完成 · 导出记录 '+icon('down'))}
       ${button('again',current==='test'?'重新挑战':'换一种故障再试','quiet')}`;
    }
   }
 }
 function trialButton(s){
   if(s.passed&&(preview==null||preview===s.setting))return button('sign',icon('check')+'QA 签核工程批　3 分钟');
   return button('trial',icon('play')+(current==='test'?'连续复测三轮':'试跑三片')+'　6 分钟');
 }
 function control(s,j){
   const i=M.stages.indexOf(s.stage);
   const who=['值班主管 · 曼波','技术员 · 小芯',current==='test'?'TE · 桃乐':'PE · 薄荷',s.passed?'待 QA 复核':'工程试验室','值班主管 · 曼波'][i];
   const portrait=[0,1,current==='test'?3:2,s.passed?0:4,5][i];
   return `<aside class="twControl">
     <div class="twKicker"><span>${j.lot}　工程批</span><em class="${s.stage}">${status(s)}</em></div>
     <ol>${M.labels.map((label,n)=>`<li class="${n<i?'past':n===i?'now':''}"><i>${n<i?icon('check'):n+1}</i>${label}</li>`).join('')}</ol>
     <div class="twSpeech" aria-live="polite"><span class="twPortrait" style="background-position:${portrait*20}% center" aria-hidden="true"></span><strong>${who}</strong><p>${timer?'正在采集测量数据…':s.message}</p></div>
     ${s.stage==='action'?`<div class="twDiff"><span>初测 <b>${M.fmt(j,j.bad)}</b></span>${icon('right')}<span>${j.controlName} <b>${read(j,s.events[1].values[0])}</b></span></div>`:''}
     ${s.stage==='verify'&&s.series.length?`<div class="twDiff">上次复验　${s.series.map(v=>M.fmt(j,v)).join(' / ')} ${j.unit}</div>`:''}
     ${command(s,j)}
     <div class="twBottom"><p>已用 ${s.mins} 分 · 三星 ≤ ${M.grade(s).budget} 分</p>${button('reset',icon('reset')+'重开本单','plain')}</div>
     ${reset?`<div class="twConfirm">清空本单的试片和记录？${button('again','确认重开','quiet')}${button('reset','保留','plain')}</div>`:''}
    </aside>`;
 }

 // Office, line and external counterparties share the same engineering order.
 const desks={
   supplier:['胶材厂商','技术支持 · 物料商','按供方批号查留样、运输温度和有效期。若材料发生变化，提供变更说明，申请验证。厂内由供应商质量工程师跟踪处置。','材料批号 / 留样记录','store'],
   vendor:['设备厂商','现场服务工程师 · FSE','根据设备序列号、报警时间、履历和问题复现结果判断支援范围。需要到厂时，由 EE 发起访客预约。服务回执交给厂内工程师复核。','服务单 / 备件版本','service'],
   client:['产品客户','客户工程 · CQE','提供产品图纸、试验要求和验收版本。厂内质量部门评估影响范围，按协议反馈隔离批次、复验数据和交付影响。','验收版本 / 异常反馈','ship'],
   office:['运营办公室','值班主管 · 曼波','与计划、采购、质量团队确认设备占用和替代物料。工程单与生产批分别记账，影响交付时向制造经理汇报。','工单 / 交接记录','meeting'],
   lab:['工艺研发室','工艺整合 · PIE','建立独立工程批，保持无关因素不变，设置对照组。复验成功也要按产品要求完成后续验证和变更评审。','对照试验 / 版本记录','lab'],
   line:['封测车间','技术员 / PE / EE','发现异常先记录机台和时间，保留异常样本。PE 检查工艺配方，EE 检查硬件和维护履历，涉及终测时由 TE 参与。','设备编号 / 测量记录','bond'],
   quality:['质量办公室','供应商质量 · SQE / QA','SQE 追踪来料异常和供方回复，QA 审查试验结果及隔离范围。工程单签核只确认本次验证，生产批另行处置。','隔离单 / 复验签核','meeting']
 };
 function reply(s,who){
   const e=s.events.find(r=>r.op==='receipt'&&r.team===who);
   return e?e.ticket+' · '+e.note:'尚未向'+who+'派发本单。';
 }
 function chain(s,j){
   const [name,owner,job,files,area]=desks[desk];
   const ticket=s.events.filter(e=>e.op==='route').at(-1);
   const scene=desk==='line'?j.place:area;
   const caseFile={
     line:j.asset+' · '+status(s)+(s.history.length?' · 最近测量 '+s.events.findLast(e=>e.sampleIds).sampleIds.at(-1)+'　'+read(j,s.history.at(-1)):''),
     office:'工程时钟 '+clock(s)+' · 已用 '+s.mins+' 分钟，累计 '+s.attempts+' 次复验',
     lab:s.series.length?'最近试验　'+s.series.map(n=>M.fmt(j,n)).join(' / ')+' '+j.unit:'计划　'+j.control,
     quality:s.stage==='done'?'工程单已签核，量产批仍需独立评估。':s.passed?'证据已提交 QA，等待签核。':'暂不签核，需补齐处置和复验结果。',
     client:'仅为工程试验，未触发客户出货或外部通知。',
     vendor:reply(s,'设备商'),supplier:reply(s,'物料商')
   };
   return `<div class="twChain"><p>厂外伙伴</p><div class="twSites">
   ${Object.entries(desks).map(([k,[title,role]],i)=>`<button data-desk="${k}" aria-pressed="${desk===k}" class="${i<3?'outside':'inside'}">
    ${twinSite(k)}<b>${title}</b><small>${role.split(' · ')[0]}</small></button>`).join('')}
    <div class="twBoundary">↓　供料、服务与需求　　　↑　证据与反馈</div></div>
   <div class="twDesk"><a href="#factory/${scene}">去${FactoryModel.areas[scene][0]} ↗</a><strong>${name}　·　${owner}</strong><p>${job}</p>
   <small>交接文件　${files}</small><p class="twDeskState">${caseFile[desk]}</p></div>
   <p class="twNote">${j.lot}　${ticket?ticket.ticket+' · '+ticket.actor+' → '+ticket.team+' · '+ticket.task:'尚未派单。完成工位对照后，可在工单中选择协作方。'}</p></div>`;
 }
 function evidence(e,j){
   const c=e.conditions;
   if(!c)return '<p class="twTraceNote">本步没有新增测量。画面保留该时刻的工位状态。</p>';
   const test=!!c.site;
   const labels=c.cartridge?['胶筒 '+c.cartridge,'针头 '+c.needle,'配方 '+c.recipe,'时长 '+c.durationPct+'%']:
     test?['测试座 '+c.site,'参考件 '+c.reference,'接触件 '+c.contactSet,'程序 '+c.program]:
     ['劈刀 '+c.capillary,'线材 '+c.wireLot,'程序 '+c.program,'零位记录 '+c.zReference,'偏置 '+c.offsetUm+' μm'];
   return '<div class="twTrace"><p>'+j.asset+'　·　'+labels.join('　·　')+'</p><div>'+
     e.sampleIds.map((id,i)=>'<span><small>'+(test?'接触轮次 ':'试片 ')+id+'</small><strong>'+read(j,e.values[i])+'</strong></span>').join('')+
     '</div></div>';
 }
 function records(s,j){
   const selected=s.events[viewAt];
   return `<section class="twRecords">
     <div class="twRecordHead"><b>${j.lot}　·　点选事件回看</b>${button('export','导出 JSON '+icon('down'),'quiet')}</div>
     ${!s.events.length?'<p>首次测量会留下时间、试片或轮次编号、设备条件与读数。</p>':s.events.map((e,n)=>`<button data-at="${n}" aria-pressed="${n===viewAt}"><time>${clock({mins:e.minute})}</time><span><b>${e.actor}　${e.ticket||''}</b>${e.values.length?'　'+e.values.map(v=>M.fmt(j,v)).join(' / ')+' '+j.unit:''}<small>${e.note}</small></span>${icon('right')}</button>`).join('')}
     ${selected?`<div class="twReplay"><b>只读回看 · ${selected.actor}　${clock({mins:selected.minute})}</b>${evidence(selected,j)}${twinView(current,M.frame(M.replay(s,viewAt+1)))}</div>`:''}
     <small>浏览器允许时，本标签页按单保存进度。导出包含三张工程单的记录，不包含真实生产数据。</small>
    </section>`;
 }
 function render(){
   const s=states[current],j=jobs[current],n=keys.filter(k=>states[k].stage==='done').length;
   root.innerHTML=`<div class="twHead"><div><h1>首件保卫战</h1><small>仿真挑战 · 仅使用模拟数据</small></div>
     <div class="twCount">${icon('gauge')} 已交接 ${n} / 3</div>
     <div class="twJobs">${keys.map(k=>`<a href="${url(k)}" ${k===current?'aria-current="step"':''}>${icon(states[k].stage==='done'?'check':jobs[k].icon)}<span><small>${jobs[k].asset}　/　${jobs[k].station}</small>${jobs[k].title}</span></a>`).join('')}</div></div>
    <div class="twGrid"><section class="twMain"><div class="twTabs">
      ${['scope','chain','records'].map((k,i)=>`<a href="${url(current,k)}" ${k===tab?'aria-current="page"':''}>${['工位视窗','协作地图','追溯记录'][i]}</a>`).join('')}
      <span>${j.asset}　·　${clock(s)}</span></div>
      ${tab==='scope'?instrument(s,j):tab==='chain'?chain(s,j):records(s,j)}
     </section>${control(s,j)}</div>
     <footer class="twFoot"><span>独立工程试验 · 所有处置均为模拟，不直接放行生产批</span>
       <a href="${toFactory(j.place)}">厂区现场 ↗</a><a href="#${j.detail}">三维工艺 ↗</a>
       <a href="${j.source[1]}" target="_blank" rel="noopener noreferrer">${j.source[0]} ↗</a></footer>`;
 }
 function exportBook(){
   const report=keys.map(k=>M.report(states[k]));
   const a=document.createElement('a');
   a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
   a.download='曼波封测厂-模拟工程批.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
 }
 function instrumentTab(){
   if(tab!=='scope'){
     history.replaceState(null,'',url(current));tab='scope';
   }
 }
 root.addEventListener('input',e=>{
   if(e.target.id!=='twSlider'||timer)return;
   const s=states[current],j=jobs[current];
   preview=Number(e.target.value);
   find('#twSetting').textContent=preview+j.suffix;
   find('#twSubmit').innerHTML=trialButton(s);
   if(find('.twScope'))find('.twScope').innerHTML=diagram(s);
 });
 root.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b||timer)return;
   const {op,desk:target,at}=b.dataset,s=states[current],j=jobs[current];
   if(target){desk=target;history.replaceState(null,'',url(current,'chain')+'/'+desk);render();return}
   if(at!=null){viewAt=+at===viewAt?-1:+at;render();find('.twReplay')?.scrollIntoView({block:'nearest'});return}
   if(op==='export'){exportBook();return}
   if(op==='next'){location.hash=url(keys.find(k=>states[k].stage!=='done'));return}
   if(op==='reset'){reset=!reset;render();return}
   instrumentTab();
   if(op==='again'){
     states[current]=M.fresh(current,reset?s.cause:1-s.cause);
     reset=false;viewAt=-1;preview=null;persist();render();return;
   }
   const arg=op==='route'?Number(b.dataset.arg):preview??s.setting;
   if(!M.run(s,op,arg))return;
   reset=false;preview=null;viewAt=-1;persist();
   if(score.enabled)score.unlock();
   if(op==='trial'||op==='measure'||op==='compare'){
     score.stop();score.fx('focus');
     timer=setTimeout(()=>{
       timer=0;render();
       if(visible()&&score.enabled&&!document.hidden&&!document.getElementById('panel').open)score.fx(s.passed?'done':'click');
     },900);
     render();
     find('.twControl').setAttribute('aria-busy','true');
     find('.twControl').querySelectorAll('button,input').forEach(el=>el.disabled=true);
   }else{
     if(op==='sign'&&score.enabled)score.speak('yay',0,true)?.catch(()=>{});
     else if(op==='route'&&s.stage==='action'&&score.enabled)score.speak('dou',0,true)?.catch(()=>{});
     else score.fx('click');
     render();
   }
   if(innerWidth<851)find('.twMain').scrollIntoView({block:'start'});
 });
 return {visible,show,hide,link,links,summary,current:()=>current};
}
