/* A teaching lot. Times, names, sample sizes and outcomes are synthetic. */
(function(root){
'use strict';
const areas={
 gate:['门岗','早班报到','保安 · 阿岗','门禁闸机 / 访客证','先核对当班名单和权限。设备厂商来支援，需要厂内联系人接待，门禁记录只代表进厂。','核验工牌','接待单 V08 已登记，设备工程师接洽厂商。','人流'],
 clean:['风淋室','换装进洁净区','技术员 · 小芯','更衣柜 / 风淋通道','本厂示例先更鞋、更衣并检查穿戴和静电防护，再按分区要求风淋。物料经独立传递口，和人员分道。','完成入区检查','人员入区，洁净区权限已核对。','人流'],
 store:['原料仓','按工单备料','仓管 · 栗子','立体货架 / 条码终端','收料检验放行后，仓库按有效期拣料。晶圆盒、预镀引线框架和固晶胶分别绑定批号，按各自存储规范周转。','扫描备料单','晶圆 W07、框架 LF12、固晶胶 A06 已绑定。','物流'],
 agv:['物流车','把料送对站','物流调度 · 飞驰','AGV / 缓存架 / 对接台','生产系统派单。小车到站、确认台面空闲，对接移载后机台才接收。没有自动接口的设备由值班员扫码交接。','确认到站','载具 C17 已交接，待晶圆测试。','物流'],
 probe:['晶圆测试','先画一张好坏图','测试工程师 TE · 桃乐','探针台 / 探针卡 / ATE','探针接触焊盘，测试机逐点测量。晶圆图记录每颗的坐标和分档，后站据图跳过不良。此例先做晶圆测试再减薄。','生成晶圆图','1,000 个位置中 980 颗通过晶圆测试。','测试'],
 dice:['减薄切割','整片变成裸片','技术员 · 小芯','背磨机 / 贴膜机 / 划片机','保护正面、背磨减薄、贴膜上框。沿切割道分开芯片，清洗检查崩边，把坐标和晶圆图重新对准。','检查切割道','剔除 4 颗崩边裸片，转入固晶。','装配'],
 bond:['固晶','把裸片固定在框架上','工艺工程师 PE · 薄荷','固晶机 / 固化炉','本批在引线框架的载片台点胶，按晶圆图拾片、对位贴装，再按胶材要求固化。看胶层覆盖、偏移和空洞。','检查首件','首件复验通过，2 颗偏移品隔离。','装配'],
 wire:['引线键合','把电路接出来','键合技术员 · 麦穗','金线球焊机 / 拉力机','先在芯片焊盘打第一焊点，抬升拉出弧线，再落到框架内引脚。检验焊点、弧高，另用试片做破坏性拉力检验。','抽查焊线','检测到 3 颗异常，已分开标记。','装配'],
 mold:['塑封','树脂把细线护起来','塑封技术员 · 紫苏','转移模塑机 / 后固化炉','装框合模，将树脂压入型腔，脱模后按材料规范后固化。检查溢料、缺封，必要时用 X 光或声学扫描复核。','检查封装体','4 颗外观异常，转质量隔离区。','装配'],
 finish:['成型打标','露出整齐的引脚','设备工程师 EE · 栗毛','切筋成型机 / 激光打标机','本例使用预镀框架。去除溢料、切断连筋，弯脚成型后核对共面度与追溯码。其他产品可能另有电镀或切单。','校验追溯码','剔除 2 颗脚形异常，良品装盘。','装配'],
 burn:['老化室','带电应力筛选','可靠性工程师 · 青禾','老化板 / 老化箱 / 监控系统','只有指定订单进入。先做入箱前筛查，装入老化板，在批准条件下施加温度与电偏置，再做应力后复测。动画压缩等待过程。','核对复测记录','本批应力后复测隔离 3 颗，保留槽位履历。','测试'],
 test:['成品测试','让每颗都有去向','测试工程师 TE · 桃乐','分选机 / 测试座 / ATE','分选机把器件压入测试座，测试机按程序测参数和功能，回传分档。先查接触问题，再判断异常是否随产品走。','读取分档','首测 12 颗未通过，保留失效档，禁止混回好品。','测试'],
 ship:['成品仓','账物一致才出货','质量工程师 QA · 岚','外观检测 / 编带机 / 包装线','终检外观、方向、标签和数量。按产品要求编带或装盘，必要时防潮包装。质量放行后，成品仓根据出货单发运。','核对出货单','质量签核完成，已过账发运。','物流'],
 service:['维修间','换线与设备支援','设备工程师 EE · 栗毛','备件柜 / 工装台 / 维修工单','先锁定影响范围，挂起故障设备。技术员核对工装，EE 查报警与维护履历，厂商协助复核备件版本。工艺和质量按流程确认首件。','签署维修工单','更换匹配工装，复核标定，PE 签首件，QA 复核。','工程'],
 lab:['研发室','新胶能直接量产吗','整合工程师 PIE · 琥珀','试验固晶机 / 推力计 / 声学扫描','独立工程批 E09 比较旧胶与新胶。固定其余条件，用试片对比空洞、剪切和可靠性。新材料需要变更审核，试片不并入量产。','登记试验','小批结果已存档，新胶待可靠性验证。','工程'],
 meeting:['交班室','把异常交给下一班','值班主管 · 曼波','制造看板 / 良率分析 / 交接簿','生产班长汇总在制与停机。良率工程师按批次、机台与失效档拆分损失。主管把措施、责任人与复核时间写入交接簿并向制造经理汇报。','完成交接','交接完成，下一班已领取复核任务。','工程']
};
const sources={
 probe:['ACCRETECH AP3000','https://www.accretech.com/en/product/semicon/semi/probe_semi/probingmachine_ap3000ap3000e.html'],
 agv:['日月光 · 智慧工厂','https://www.aseglobal.com/csr/sustainability-governance/smart-factory'],
 dice:['DISCO DFG8540 背磨机','https://www.disco.co.jp/jp/products/grinder/dfg8540.html'],
 bond:['Besi Datacon 2200 evo plus','https://www.besi.com/products-technology/product-details/product/datacon-2200-evo-plus/'],
 wire:['K&S RAPID 球焊机','https://www.kns.com/products-services/products/ball-bonder/rapid'],
 mold:['TOWA 模塑设备','https://www.towajapan.co.jp/en/products/molding/'],
 finish:['Besi Fico Trim & Form','https://www.besi.com/products-technology/product-details/productgroup/packaging/'],
 burn:['ESPEC 老化箱','https://www.espec.co.jp/english/products/measure-semicon/rbc/'],
 test:['Advantest T2000','https://www.advantest.com/en/products/semiconductor-test-system/soc/t2000/'],
 ship:['Amkor 测试服务','https://amkor.com/test-services/'],
 meeting:['日月光 · 工程岗位','https://asekh.aseglobal.com/about-us/join-us.html']
};
const roles=[
 ['生产运营','值班主管 · 曼波','向制造经理汇报产出、停机、交期和待决问题。生产班长组织交接，分派技术员。','meeting'],
 ['生产运营','班长与技术员 · 小芯','核对工单、上料、首件和巡检。报警时保留现场批号，通知班长与相关工程师。','clean'],
 ['生产运营','物流与仓管 · 飞驰','按物料批号发料，核对车队任务、料盒和目的站，交接记录送回制造系统。','agv'],
 ['工程支援','EE 设备 · 栗毛','接收技术员报修，区分配方与硬件故障，负责保养、备件、标定复核和厂商对接。','service'],
 ['工程支援','PE 工艺 · 薄荷','管理单道工序的参数窗口、首件和控制图。与设备工程师复判异常，提出试验。','bond'],
 ['工程支援','PIE 工艺整合 · 琥珀','判断变更对前后站的影响，协调新产品试跑与可靠性验证，汇总跨工序风险。','lab'],
 ['工程支援','TE 测试 · 桃乐','维护测试程序、测试座和分档规则，复核接触及测试相关性。','test'],
 ['良率与质量','YE 良率 · 星野','按机台、批号、坐标和失效档分层，追踪改善前后相同口径的良率。','probe'],
 ['良率与质量','QA 质量 · 岚','独立审查隔离与放行依据，确认追溯和出货记录。未满足条件时继续冻结。','ship'],
 ['良率与质量','可靠性 · 青禾','管理应力计划和应力后验证，区分生产筛选与新材料资格认证。','burn'],
 ['外部协作','设备厂商 FSE','由 EE 协调入厂，按授权范围提供维护和版本建议，交付服务报告。由厂内责任人复核。','gate']
];
const routes={dice:'dicing',bond:'bonding',wire:'wire',mold:'encap',test:'test'};
const counts={probe:20,dice:4,bond:2,wire:3,mold:4,finish:2,burn:3,test:12};
const minutes={gate:3,clean:6,store:8,agv:4,probe:24,dice:22,bond:35,service:18,wire:32,mold:45,finish:21,burn:100,test:28,ship:10,meeting:8,lab:0};
const path=['gate','clean','store','agv','probe','dice','bond','wire','mold','finish','burn','test','ship','meeting'];
const questions={
 gate:['设备厂商带着备件到了，谁来接？',['保安直接放行','核对预约，由 EE 接待'],1,'访客登记后，仍要由厂内联系人确认权限。'],
 clean:['晶圆盒如何进洁净区？',['经物料传递口核对','随身穿过人员风淋室'],0,'人流和物流分开管理，避免把外包装带入洁净区。'],
 store:['两支相同型号的胶，一支已过期。',['隔离过期胶，扫描有效批','先用过期胶清库存'],0,'过期物料应隔离，按厂内流程处理。'],
 agv:['料盒 C17 到站，机台仍显示占用。',['直接上料','等待空位，再核对交接'],1,'机台未准备好，调度保留任务，防止错投。'],
 probe:['晶圆图中有 20 颗失效，怎样传给下站？',['只报合格总数','上传含坐标和分档的图'],1,'总数不能告诉固晶机应该跳过哪些位置。'],
 dice:['切后发现边缘缺口，先做什么？',['标记受影响坐标，复查刀路','全部转给固晶再说'],0,'先识别受影响范围，防止疑似不良继续加工。'],
 service:['EE 更正吸嘴工装，能立刻复产吗？',['直接跑整批','复核标定，联合确认首件'],1,'换线后还要核对产品、工具和配方版本，确认首件。'],
 bond:['换线后，首件复验通过。偏移的两颗呢？',['隔离并绑定工单','更换批号后放回'],0,'修好设备不能改变已出现的产品偏移。'],
 wire:['试片拉力异常时先找谁？',['PE 与 EE 会同检查','只通知成品仓'],0,'需要检查焊点形貌、配方和劈刀状态。'],
 mold:['包封后外观正常，能排除内部空洞吗？',['可以','按检验计划复核内部'],1,'外观不能直接说明内部质量，可用合适的无损检测。'],
 finish:['打标与流转卡不一致。',['按外形补标签','暂停，核查批次履历'],1,'外形相同的产品可能属于不同批号和版本。'],
 burn:['老化时没有报错，接下来呢？',['按计划复测并关联槽位','直接出货'],0,'应力暴露之后仍要验证电性能。'],
 test:['首测失效集中在测试座 3，如何判断？',['放宽电测规格','隔离失效品，核对接触与分档'],1,'保留首测数据和失效品。测试接触与器件异常需要区分。'],
 ship:['出货标签打印好了，还缺什么？',['质量放行与数量核对','直接装车'],0,'标签只是识别，仍要核对工单和质量记录。'],
 lab:['新胶空洞减少，能立即替换量产胶吗？',['签发量产配方','保留试验批，提交可靠性验证'],1,'单项改善无法替代可靠性和工程变更审核。'],
 meeting:['交接单上应该留下什么？',['批号、异常、责任人和期限','只写产出数'],0,'下一班要知道哪一批需要谁在何时复核。']
};
function fresh(setup={}){
 return {mode:setup.mode==='manual'?'manual':'agv',burn:setup.burn!==false,done:[],hold:false,qty:1000,mins:0,log:[],loss:{},errors:0,trial:null,plan:'contact',ftIn:0,transferAt:null,qaChecked:false};
}
const itinerary=s=>path.filter(k=>s.burn||k!=='burn');
const next=s=>s.hold?'service':itinerary(s).find(k=>!s.done.includes(k));
const timestamp=s=>String(8+Math.floor(s.mins/60)).padStart(2,'0')+':'+String(s.mins%60).padStart(2,'0');
const record=(s,k,text)=>s.log.push({time:timestamp(s),id:k,qty:s.qty,text});
// A previous shift's tray occupies another rack. It advances with the same
// clock but has independent permissions, test time and unit accounting.
function parallel(s){
 if(s.mins<55)return ['burn','老化架 B 运行中','离应力段结束还有 '+(55-s.mins)+' 分钟，自动记录通道状态。'];
 if(s.transferAt===null)return ['burn','等待人工下板','应力段结束，核对板号 BIB-18 与载具后转至复测台。','核对板号并转复测'];
 if(s.mins<s.transferAt+32)return ['test','复测台 2 自动测量','剩余 '+(s.transferAt+32-s.mins)+' 分钟。120 颗独立计数。'];
 if(!s.qaChecked)return ['test','等待质量复核','118 颗通过，2 颗待判。冻结失效档并把结果转给 QA。','隔离 2 颗并移交 QA'];
 return ['ship','质量复核已受理','118 颗候选品和 2 颗隔离品分别存放，等待本批独立放行。'];
}
function transfer(s){
 const [id,status,,action]=parallel(s);if(!action)return;
 if(s.transferAt===null)s.transferAt=s.mins;else s.qaChecked=true;
 record(s,id,'并行批 R18 · '+status+' → '+action+'。');
}
function act(s,k,answer){
 if(!areas[k]||s.done.includes(k))return '已经记录过这次交接。';
 if(k!==next(s)&&k!=='lab')return '请先回到当前任务。';
 if(k==='bond'&&!s.done.includes('service')){
   s.hold=true;record(s,k,'DB-02 换线后工装版本不符。冻结生产批，通知 EE。');
   return '换线暂停 · 请转维修间核对工装。';
 }
 if(answer!==questions[k][2]){
   s.errors++;return questions[k][3];
 }
 if(k==='test')s.ftIn=s.qty;
 if(k==='service')s.hold=false;
 if(k==='lab'&&!s.trial)return '先选一组工程试验。';
 s.mins+=k==='agv'&&s.mode==='manual'?9:minutes[k];
 if(counts[k]){s.loss[k]=counts[k];s.qty-=counts[k]}
 s.done.push(k);
 let msg=areas[k][6];
 if(k==='agv')msg=(s.mode==='agv'?'自动移载 · ':'人工扫码 · ')+msg;
 if(k==='ship')msg+=' '+s.qty+' 颗。';
 if(k==='lab')msg+=' 方案 '+s.trial+'。';
 if(k==='meeting')msg+=s.plan==='contact'?' TE 桃乐 16:00 复核测试座 3。':' YE 星野 16:00 复核首测分档。';
 record(s,k,msg);return msg;
}
root.FactoryModel={parallel,transfer,areas,sources,roles,routes,counts,questions,path,fresh,itinerary,next,timestamp,act};
})(globalThis);
