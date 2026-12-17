/* Standalone demonstrations from the area panels. These do not release a lot. */
function makeShiftInstruments(btn){
  const steps={
    gate:[['刷工牌','生产班 · 小芯','工牌 0518 与早班名单匹配。授权范围为装配区。'],['查访客','设备服务 · V08','查看厂商预约单。维修间负责人栗毛已接单。'],['看分流','人走风淋，物走传递口','洁净服与物料的路径独立。保安记录的进厂时间用于追溯。']],
    clean:[['更衣','准备进入','分开存放内外衣物。由同伴复核穿戴，按分区要求确认静电防护。'],['风淋','入口与出口互锁','画面里的气流带走部分松散颗粒。不同厂房的入区设施和次序有差异。'],['交班','入区确认','接班人先看设备状态、冻结批和未关闭的维修单。']],
    store:[['晶圆','W07 · 已验收入库','读取盒号和晶圆号，工单会引用这一版晶圆图。'],['框架','LF12 · 预镀框架','确认引脚形式与载片台尺寸，避免相似料号错发。'],['固晶胶','A06 · 状态可用','核对储存履历和可用时限。退库时保留开封记录。']],
    agv:[['派单','任务 T17 · C17 载具','仓管确认移交，调度检查通道和 CP-01 的空闲缓存位。'],['移载','核对物料与站点','设备反馈就绪后接收料盒。收发两侧分别确认占位变化。'],['回写','批次履历更新','软件关闭 T17。若接收超时，保留载具与站点上一次确认的位置。']],
    dice:[['减薄','正面保护 · 背面磨削','检查厚度和翘曲。较薄的晶圆需要足够支撑。'],['切割','刀片沿切割道移动','切割膜托住分离的芯片，晶圆环保持阵列位置。'],['检验','切口边缘检查','把崩边位置标回图中。切割前后若发生旋转，要做坐标转换。']],
    bond:[['换线','DB-02 · 机台待确认','技术员对照吸嘴编号、载具、程序版本。工装不符则冻结。'],['贴片','胶点 → 拾片 → 对准','视觉系统关联焊盘与芯片基准，吸嘴在指定位置控力下压。'],['固化','固化炉 · 独立批处理','晶粒在炉内按胶材规范固化。下一批可同时在另一台固晶机准备。']],
    wire:[['一焊','形成球焊点','毛细管将线端小球压到芯片焊盘，施加超声能量。'],['成弧','线弧跨越芯片边缘','相邻弧线需要留出间距。太高可能触碰模具，太低可能碰到芯片。'],['二焊','压焊并断线','检查框架上的第二焊点。抽检试片的拉力和断裂位置。']],
    mold:[['合模','引线框架定位','型腔覆盖芯片与焊线。夹持面若有异物，易在边缘产生溢料。'],['充填','从流道进入型腔','关注树脂流动造成的线弧偏移和未填满区域。'],['脱模','后固化与抽检','后固化与电老化用途不同。前者使封装材料进一步固化，后者施加电应力筛选器件。']],
    finish:[['切筋','切除引脚间连筋','连筋在塑封之前维持几何关系，随后需要分开电连接。'],['成型','冲压弯出引脚','检查引脚位置和共面度。外形合格也需要后续电测。'],['打标','核对方向与追溯码','核对一脚方向、产品识别和批次编码。工序次序视产品路线调整。']],
    burn:[['入箱','BIB-04 · 记录槽位','将器件与老化板槽位绑定，核对接触和通道状态。'],['应力','温度稳定 · 施加偏置','温度、供电与异常通道分别记录。各产品的应力条件和时长由筛选计划决定。'],['复测','关联应力前后数据','按同一器件标识比较结果。集中在单块板的异常还要核对板卡与接触。']],
    service:[['报修','工单 M-02 · 技术员 → EE','冻结受影响批次，记录报警、吸嘴编号、最近合格首件和配方版本。'],['厂商协查','EE ↔ 厂商 FSE','厂商确认备件修订差异。工厂工程师检查更换记录与机台适配，不直接复制外部配方。'],['复工','EE → PE → QA','设备复核标定，工艺签首件结果，质量确认隔离范围。主管安排重新投入。']],
    ship:[['终检','外观与方向','抽查封装体、标记与引脚，按批次核对数量平衡。'],['包装','编带或装盘','根据产品包装规范选择载带、托盘及防潮措施。'],['交付','QA → 仓库 → 客户','发运号关联历史测试文件，便于按客户退回的批号反查机台。']]
  };
  const stage={},fail=new Set(Array.from({length:20},(_,i)=>(17+i*47)%1000));
  let page=0,cell=17,improved=false;
  const maps=()=>{
    const base=page*100;
    return '<section class="facilityRead"><div class="instTitle">W07 · 晶圆图局部 <small>示例坐标</small></div><div class="waferDemo"><div class="waferGrid">'+Array.from({length:100},(_,i)=>{
      const k=base+i;
      return btn('sitecell-'+k,'', (fail.has(k)?'red ':'')+(k===cell?'on':''),'aria-label="位置 '+k+'"');
    }).join('')+'</div><div><b>'+(fail.has(cell)?'失效 · 跳过':'合格 · 可拾取')+'</b><p>位置 '+cell+' / 999<br>全图 980 颗通过</p>'+btn('sitepage','下一区 →')+'</div></div></section>';
  };
  const test=()=>'<section class="facilityRead"><div class="instTitle">接触复核试验 <small>独立样本 · 每组 400 颗</small></div>'+
    [1,2,3,4].map((k,i)=>{const n=(improved?[1,1,2,2]:[1,1,8,2])[i];return '<div class="facLoss">座 '+k+'<span><i style="width:'+n*11+'%;background:'+(n>3?'#ec735f':'#1a9c94')+'"></i></span><b>'+n+' 颗</b></div>'}).join('')+
    '<p>未通过数如上。'+(improved?'复核后通过 394 颗，首过率 98.5%。提高了 1.5 个百分点，还要比较更多批次。':'对照组通过 388 颗，首过率 97%。测试座 3 值得优先核对。')+'</p>'+btn('improve',improved?'回看对照组':'对比接触复核后样本','soft')+'</section>';
  function draw(id){
    if(id==='probe')return maps();
    if(id==='test')return test();
    const list=steps[id];if(!list)return '';
    const i=stage[id]||0;
    return '<section class="facilityRead"><div class="instTitle">现场拆解 <small>0'+(i+1)+' / 03</small></div><div class="facStrip">'+list.map(([s],j)=>btn('micro-'+j,s,'','aria-pressed="'+(j===i)+'"')).join('')+'</div><b>'+list[i][1]+'</b><p>'+list[i][2]+'</p></section>';
  }
  function handle(key,arg,id){
    if(key==='sitepage'){page=(page+1)%10;cell=page*100}
    else if(key==='sitecell')cell=+arg;
    else if(key==='improve')improved=!improved;
    else if(key==='micro')stage[id]=+arg;
    else return false;
    return true;
  }
  return {draw,handle};
}
