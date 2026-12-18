// Separate engineering lots. All timings, controls, limits and readings below
// are fictional. No network, real equipment, or production release authority.
(function(scope){
'use strict';
const jobs={
 glue:{
  title:'点胶断线',station:'固晶',asset:'DB-02',lot:'E31',place:'bond',detail:'bonding',icon:'drop',
  metric:'单次胶量',unit:'μL',digits:2,lo:.46,hi:.54,target:.50,bad:.39,other:.40,
  source:['KEYENCE · 三维胶路检测','https://www.keyence.com/products/measure/resources/measurement-sensors-resources/3d-quality-control-of-dispensing-processes.jsp'],
  briefing:'换上 A07 胶筒后，十字胶路的一端变细了。先取试片，看看是总量偏低，还是局部断胶。',
  method:'先取基板高度作基准，再对胶路的三维高度差积分。总量合格仍可能有断点，必须另看胶路连续性。',
  measure:'扫描胶路',compare:'换 A06 留样点胶',control:'同机、同针、同程序，仅换回已验证的 A06 留样。',controlName:'A06 留样',
  partners:[
   ['物料商','隔离 A07，调入 A06','SQE 岚','按胶筒追溯码锁定在库和线边料。把冷链、回温和对照数据附在异常单，向胶材商申请同批留样复核。','A07 保持隔离。物料商受理留样复核，仓库发出合格替代批 A06。','A06 留样在对照时也断胶。两批都受影响，回到设备端检查针路。'],
   ['设备商','复查针路并更换针头','EE 栗毛','核对针头规格、阀体报警和保养记录。请设备服务工程师确认备件版本，在工程机更换并复查针高。','针头通路异常，已换匹配备件并复核针高。原胶材继续按批号追踪。','针头规格和保养记录无异常。A06 留样表现不同，先让质量和物料商核对 A07。']
  ],
  diagnosis:['留样恢复，差异随胶筒变化。先围堵 A07，不能单凭一次试验判定供应商责任。','留样也断胶。两次共用同一条针路，先排查设备，再考虑材料。'],
  param:'试片点胶时长',min:80,max:120,init:92,suffix:'%',tip:'相对已验证配方的模拟时长。短脉冲会留下断点，过长可能越界。',
  evidence:'胶路连续且未越界',next:'转贴装与固化验证。后续仍要验证胶层、空洞和剪切强度。'
 },
 wire:{
  title:'焊线弧高',station:'焊线',asset:'WB-04',lot:'E32',place:'wire',detail:'wire',icon:'pulse',
  metric:'线弧高度',unit:'μm',digits:0,lo:140,hi:160,target:150,bad:108,other:110,
  source:['Mahr · 焊线三维计量','https://metrology.mahr.com/en-int/industries/electronics/wire-bonding-package-inspection/'],
  briefing:'换线后第一排金线偏低。先量芯片焊盘到弧顶的高度，确认是否还有足够的离边间隙。',
  method:'以焊盘面为零位，取三维轮廓最高点。低弧要关注芯片边缘，高弧需检查模腔净空。拉力和焊点质量另检。',
  measure:'测量弧顶',compare:'加载基准线弧程序',control:'同一台机、同一劈刀和线材，在独立试片上只切换程序版本。',controlName:'基准程序',
  partners:[
   ['研发室','核对版本，回退程序','PIE 琥珀','对照产品图号、跨距和变更记录，由工艺整合工程师撤回未签核的试验版本，恢复基准程序。','试验版本已撤回，基准版本与产品绑定。隔离先前的低弧试片。','对照时使用基准程序仍偏低。程序切换没有消除偏差，查设备的高度基准。'],
   ['设备商','复查焊头高度基准','EE 栗毛','发出带机号、劈刀更换记录和高度差的服务单。厂商协助核对测高机构，EE 在停机状态复核零位。','设备端发现基准偏差，已在工程机恢复参考零位。','设备零位复核正常。基准程序曾恢复弧高，回到研发室查版本。']
  ],
  diagnosis:['同机换程序后弧高恢复。先核对量产版本是否被试验版本替换。','切回基准程序仍然偏低。两个版本都依赖同一焊头高度基准。'],
  param:'试片抬升偏置',min:-40,max:40,init:-19,suffix:' μm',tip:'相对基准轨迹的教学偏置。观察线弧与芯片边缘和模腔的间隙。',
  evidence:'弧高与示例净空合格',next:'转焊点外观和破坏性拉力抽检，再由质量部门评估塑封风险。'
 },
 test:{
  title:'测试座误判',station:'终测',asset:'FT-03',lot:'E33',place:'test',detail:'test',icon:'gauge',
  metric:'S3 接触电阻',unit:'mΩ',digits:0,lo:0,hi:65,target:40,bad:176,other:181,
  source:['Cohu · Kelvin 测试座','https://www.cohu.com/kelvin'],
  briefing:'四工位终测中，S3 的失效数突然上升。保留首测分档，用参考件单独检查接触路径。',
  method:'对参考通路施加测试电流，独立采样电压降。比较工位和器件编号，接触恢复不代表失效产品自动合格。',
  measure:'测四座接触电阻',compare:'交换 S1 与 S3 参考件',control:'保持程序和测试座不变，交换参考件 1 与 3。观察异常跟着器件走，还是留在原工位。',controlName:'交换参考件',
  partners:[
   ['研发室','复核参考件证书','TE 桃乐','计量室比对参考件编号和校验履历，使用独立夹具复核参考件。首测数据只读。','参考件核对完成。','两颗参考件在独立夹具上都正常。异常始终留在 S3，排查接触路径。'],
   ['设备商','检查 S3 并更换接触件','EE 栗毛','交给测试座厂商 S3 位置图、接触次数和交换结果。EE 复核接触件与负载板，隔离磨损件。','检查发现 S3 接触件磨损。已更换，装回原参考件顺序。','复查接触路径。']
  ],
  diagnosis:['','异常仍在 S3，器件 1 在这里也超限。先查 S3 的接触路径，不能把首测失效全改判为好品。'],
  tip:'按原顺序依次跑三次独立接触循环，检查重复性。首测失效档继续隔离。',
  evidence:'三轮接触复测通过',next:'交 TE 审查受影响时段，按批准规则复测产品，保留首次失效分档。'
 }
};
const keys=Object.keys(jobs);
const labels=['测量','对照','处置','复验','交接'];
const stages=['inspect','trace','action','verify','done'];
const round=(j,n)=>Number(n.toFixed(j.digits));
const fmt=(j,n)=>n.toFixed(j.digits);
const within=(j,v)=>v>=j.lo&&v<=j.hi;
function fresh(kind,variant=0){
 if(!Object.hasOwn(jobs,kind))throw Error('Unknown job');
 const j=jobs[kind],cause=kind==='test'?1:Number(!!variant);
 return {kind,cause,stage:'inspect',mins:0,attempts:0,setting:j.init??null,history:[],events:[],passed:false,
  vendor:null,attempted:[],message:j.briefing,swapped:false,reading:j.bad,geometry:false,series:[]};
}
// Trace only observed samples. A service reply cannot invent a new reading.
// Keep previously measured conditions unchanged after a later intervention.
function trace(s,op,count){
 if(!count)return {};
 const check=op==='compare',run=op==='trial',test=s.kind==='test';
 const prefix=jobs[s.kind].lot+(test?'-C':'-P');
 const sampleIds=Array.from({length:count},(_,i)=>prefix+String(s.history.length+1+i).padStart(3,'0'));
 let conditions;
 if(s.kind==='glue'){
   conditions={cartridge:check||run&&s.vendor==='物料商'?'A06':'A07',
    needle:run&&s.vendor==='设备商'?'N18':'N17',recipe:'DP-04',durationPct:run?s.setting:100};
 }else if(s.kind==='wire'){
   conditions={capillary:'CP-12',wireLot:'W09',program:op==='measure'?'WB-08':'WB-07',
    zReference:run&&s.vendor==='设备商'?'Z03':'Z02',offsetUm:run?s.setting:0};
 }else{
   conditions={site:'S3',reference:check?'01':'03',contactSet:run?'K12':'K11',program:'FT-06'};
 }
 return {sampleIds,conditions};
}
function log(s,op,who,minutes,message,values=[],extra={}){
 s.mins+=minutes;s.message=message;
 const j=jobs[s.kind];
 const samples=trace(s,op,values.length);
 s.history.push(...values);
 s.events.push({seq:s.events.length+1,minute:s.mins,op,actor:who,asset:j.asset,lot:j.lot,unit:j.unit,
  values:[...values],note:message,...samples,...extra});
}
function frame(s){
 return {stage:s.stage,value:s.reading,good:s.geometry&&within(jobs[s.kind],s.reading),
  checked:s.stage!=='inspect'&&(s.stage!=='verify'||s.attempts>0),trial:false,swapped:s.swapped,
  intact:s.kind!=='glue'||(s.stage==='verify'||s.stage==='done'?s.setting>=96&&s.setting<=104:s.geometry)};
}
function predict(s,v){
 const j=jobs[s.kind];
 return round(j,s.kind==='glue'?j.target*v/100:s.kind==='wire'?j.target+v:j.target);
}
function grade(s){
 const budget=s.kind==='test'?25:31;
 return {stars:s.stage!=='done'?0:s.mins<=budget?3:s.mins<=budget+12?2:1,budget};
}
function run(s,op,arg){
 const j=jobs[s.kind],glue=s.kind==='glue',test=s.kind==='test';
 if(!j)return false;
 if(s.stage==='inspect'&&op==='measure'){
  s.stage='trace';
  const msg=[glue?'胶路右端断开。':test?'其余三座接触正常。':'第一排金线弧顶偏低。',
    '暂停 '+j.asset+'，隔离 '+j.lot+' 试样。'+j.control].join('');
  log(s,op,'技术员 · 小芯',3,msg,[j.bad],{hold:true});
 }else if(s.stage==='trace'&&op==='compare'){
  s.stage='action';s.swapped=test;
  s.reading=test?j.other:s.cause?j.other:j.target;
  s.geometry=!s.cause;
  log(s,op,test?'TE · 桃乐':'PE · 薄荷',5,j.diagnosis[s.cause],[s.reading],{control:j.control});
 }else if(s.stage==='action'&&op==='route'&&[0,1].includes(arg)&&!s.attempted.includes(arg)){
  const [team,task,who,send,ok,miss]=j.partners[arg];
  s.attempted.push(arg);
  const ticket=j.lot+'-'+String(s.attempted.length).padStart(2,'0');
  log(s,op,who,2,send,[],{ticket,team,task});
  if(arg===s.cause){
   s.stage='verify';s.vendor=team;s.swapped=false;
   s.reading=predict(s,s.setting);s.geometry=false;
   log(s,'receipt',team,6,ok,[],{ticket,team,accepted:true});
  }else{
   log(s,'receipt',team,10,miss,[],{ticket,team,accepted:false});
  }
 }else if(s.stage==='verify'&&op==='trial'){
  if(!test&&(!Number.isInteger(arg)||arg<j.min||arg>j.max))return false;
  if(!test)s.setting=arg;
  s.attempts++;
  const center=predict(s,s.setting);
  const delta=glue?.01:3;
  s.series=[-1,1,0].map(i=>round(j,center+delta*i));
  s.reading=center;
  const inSpec=s.series.every(v=>within(j,v));
  // Independent shape gate. Even a nominal total cannot clear a local void.
  const intact=!glue||s.setting>=96&&s.setting<=104;
  s.passed=s.geometry=inSpec&&intact;
  const msg=!inSpec?'有读数超出窗口。试片已隔离，调整后重新测三次。':
   !intact?'总量合格，但'+(s.setting<96?'胶路末端仍有断点。':'胶路超出边界。')+'请调整时长。':j.evidence+'。请 QA 复核本次记录。';
  log(s,op,test?'TE · 桃乐':'PE · 薄荷',6,msg,s.series,{setting:s.setting,pass:s.passed,geometry:intact});
 }else if(s.stage==='verify'&&s.passed&&op==='sign'){
  s.stage='done';
  log(s,op,'QA · 岚',3,'试片复核完成。'+j.next,[],{engineeringOnly:true});
 }else return false;
 return true;
}
// Only replay allowed operations; never load rendered markup, scores or
// release decisions from persisted data.
function replay(s,n=s.events.length){
 const out=fresh(s.kind,s.cause);
 for(const e of s.events.slice(0,n)){
   if(e.op==='receipt')continue;
   if(e.op==='route'&&e.seq===n){
     // Dispatch and reply are separate timestamps. Do not reveal a
     // future result when the viewer selects the outbound ticket.
     out.events.push({...e,values:[...e.values]});
     out.mins=e.minute;out.message=e.note;
     break;
   }
   const j=jobs[s.kind];
   const arg=e.op==='route'?j.partners.findIndex(r=>r[1]===e.task):e.setting;
   if(!run(out,e.op,arg))throw Error('Invalid sequence');
 }
 return out;
}
function report(s){
 const j=jobs[s.kind];
 return {schema:'mambo.training/1',synthetic:true,job:s.kind,exercise:j.title,lot:j.lot,asset:j.asset,
   metric:j.metric,unit:j.unit,range:[j.lo,j.hi],state:s.stage,elapsedMinutes:s.mins,stars:grade(s).stars,
   events:s.events.map(e=>({...e,values:[...e.values],
    ...(e.conditions?{sampleIds:[...e.sampleIds],conditions:{...e.conditions}}:{})}))};
}
scope.TwinModel={keys,jobs,labels,stages,fresh,within,fmt,frame,grade,predict,run,replay,report};
})(globalThis);
