(() => {
  'use strict';
  const areas={dicing:'晶圆切割',bonding:'固晶',wire:'引线键合',encap:'包封',test:'电气测试'};
  const shelves=['全部','工序','物料','取料','控制','标定'];
  const sources={
    ti:['TI · 固晶工艺','https://www.ti.com/lit/wp/sboa148/sboa148.pdf'],
    besi:['Besi · 固晶机','https://www.besi.com/products-technology/product-details/product/datacon-2200-evo-plus/'],
    gel:['Gel-Pak · VR 料盘','https://www.gelpak.com/vacuum-release-tray-user-guide/'],
    pin:['SPT · 顶针','https://www.smallprecisiontools.com/file/bonding/die_bonding/Die_Attachment_Fluid_Dispensing%20-%20Catalogue%20-%20English%20-%202022.pdf#page=45'],
    tip:['SPT · 取料工具','https://www.smallprecisiontools.com/file/bonding/die_bonding/Die_Attachment_Fluid_Dispensing%20-%20Catalogue%20-%20English%20-%202022.pdf#page=9'],
    collet:['SPT · 夹头','https://www.smallprecisiontools.com/file/bonding/die_bonding/Die_Attachment_Fluid_Dispensing%20-%20Catalogue%20-%20English%20-%202022.pdf#page=26'],
    vr:['SMC · 真空回路','https://ca01.smcworld.com/catalog/en/vacuum/ZX-E/zx-web_en/data/zx-web_en.pdf#page=40'],
    smc:['SMC · 真空检测','https://www.smcworld.com/catalog/BEST-technical-data-en/pdf/Vacuum-Common_en.pdf#page=12'],
    flow:['Bronkhorst · 流量控制','https://products.bronkhorst.com/media/rzvko1td/917061-manual-el-flow-base.pdf#page=6'],
    ion:['Simco-Ion · 除静电','https://technology-ionization.simco-ion.com/documents?Command=Core_Download&EntryId=148#page=1'],
    assembly:['Amkor · 封装流程','https://amkor.com/blog/automotive-chip-shortages-an-assembly-perspective/'],
    stack:['Amkor · 芯片堆叠','https://amkor.com/technology/chip-on-chip/'],
    carrier:['Hamamatsu · 光器件','https://www.hamamatsu.com/us/en/news/events/2026/OFC-conference.html'],
    passive:['Palomar · 贴装对象','https://www.palomartechnologies.com/blog/bid/117936/understanding-the-relationship-between-semiconductors-smt-and-microelectronics'],
    fiber:['光耦合器专利','https://patents.google.com/patent/US20210223487A1/en'],
    encap:['Henkel · 板级包封','https://next.henkel-adhesives.com/us/en/applications/electronic-component-protection-solutions/board-level-encapsulants.html'],
    final:['Advantest · 芯片测试','https://www.advantest.com/en/investors/ir-library/glossary/'],
    pallet:['ASMPT · PCB 治具','https://smt.asmpt.com/en/products/process-support-products/pcb-support-solutions/'],
    motion:['PI · 多轴机构','https://www.pi-usa.us/en/products/multi-axis-positioning-systems'],
    datum:['Cognex · 工件坐标','https://docs.cognex.com/vpromx_1000/web/en/visionpro/Content/Topics/users-guide/vision-tools-guide/fixtures-calibration/fixture-tool-finding-pose.htm'],
    camera:['欧洲专利 · 图 1','https://data.epo.org/publication-server/rest/v1.2/publication-dates/2025-12-03/patents/EP4657511NWA1/document.pdf#page=2'],
    upward:['欧洲专利 · 取放对准','https://patents.google.com/patent/EP2521635B1/en'],
    changer:['美国专利 · 换嘴机构','https://patents.google.com/patent/US20220102187A1/en'],
    pixel:['NI · 换算物理尺寸','https://knowledge.ni.com/KnowledgeArticleDetails?id=kA00Z0000019NtLSAU&l=en-US'],
    npoint:['Cognex · 九点标定','https://docs.cognex.com/is_630/web/EN/ezb/Content/EasyBuilder/Image_Calibration_9Point.htm'],
    contact:['KEYENCE · 接触测量','https://www.keyence.com/ss/products/sensor/sensorbasics/contact/info/'],
    optical:['KEYENCE · 三角测量','https://www.keyence.com/ss/products/sensor/sensorbasics/laser_location/info/'],
    force:['Instron · 力标定','https://www.instron.com/en/resources/glossary/calibration/'],
    pressure:['SMC · 压力开关','https://ca01.smcworld.com/catalog/BEST-5-6-en/pdf/6-p0767-0778-z-ise30a_en.pdf#page=5']
  };
  // Stable term keys are also the cross references between leaves of the book.
  const pages=[];
  function add(key,group,name,en,description,observation,source,links,aliases='',station='bonding'){
    pages.push({key,group,name,en,description,observation,source,links:links.split(' '),aliases,station,index:pages.length});
  }
  add('bond',1,'固晶','Die bonding / Die attach',
    '固晶机把裸片取起、对准，再固定在载体上。本课用胶贴装，裸片背面接触胶层，有源面朝上。',
    '留意吸嘴离开的时刻。裸片已贴合，胶层还需要按材料要求固化。',
    'ti','tool cure','贴片 晶片粘接 贴装');
  add('cut',1,'晶圆切割','Wafer dicing',
    '同一片晶圆上做出了许多电路单元。切割机沿单元之间预留的切割道将它们分开。',
    '切割后的裸片仍按原顺序留在切割膜上，方便后续逐颗拾取。',
    'assembly','wafer tape','划片 切片 分割','dicing');
  add('glue',1,'点胶','Adhesive dispensing',
    '点胶系统按预定位置和胶量把固晶胶放在载体上。贴装时，裸片把胶压成薄层。',
    '看同一个胶点在贴装前后的形状。胶量过多可能溢到周围的焊盘上。',
    'ti','blt needle','环氧胶 固晶胶');
  add('align',1,'基准标记','Fiducial mark',
    '基准标记是相机容易识别的图形。机器先找出标记位置，再把设计坐标换算成工作台上的实际位置。',
    '比较两个标记的连线方向，就能理解机器怎样发现电路板的旋转偏差。',
    'besi','datum down','基准点 视觉定位 对准 视觉系统 视觉对准 Mark');
  add('blt',1,'胶层厚度','BLT · Bond line thickness',
    '裸片背面与贴装面之间的胶层厚度简称 BLT。胶量、材料流动性和贴装动作都会影响厚度。',
    '从截面看两侧的胶层。厚度不一致时，裸片可能倾斜。',
    'ti','glue cure','胶厚');
  add('cure',1,'固化','Curing',
    '胶材发生反应后形成稳定连接。本例采用热固化胶，电路板贴好裸片后进入加热工位。',
    '热固化条件由胶材和产品决定。演示压缩了实际固化时间。',
    'ti','blt wire','烘箱 热固化');
  add('wire',1,'引线键合','Wire bonding',
    '引线键合机用细金属丝连接裸片焊盘和载体焊盘，形成电信号或电源通路。',
    '沿一根线看过去，找到两端的焊点和中间拱起的线弧。',
    'assembly','bond encap','焊线 打线 金线','wire');
  add('encap',1,'包封保护','Encapsulation / Glob top',
    '本课的板上包封用胶材覆盖裸片及键合线，固化后为它们提供机械保护，并减少环境影响。',
    '包封材料需要覆盖脆弱的线弧。固晶胶则位于裸片下方，两者位置和任务不同。',
    'encap','wire test','包封 灌封 黑胶','encap');
  add('test',1,'电气测试','Electrical test',
    '测试仪通过接触端连接待测器件，施加规定的信号并测量响应。通过与否取决于产品的测试要求。',
    '先看测试端有没有接触，再看测量结果。接触不良也可能让测试失败。',
    'final','wire encap','测试机 开短路 探针 功能测试','test');
  add('wafer',2,'晶圆与裸片','Wafer / Die',
    '晶圆是一整片用于制造芯片的半导体材料。切割后分离出来的每个独立小单元叫裸片。',
    '蓝膜上的一个小方块对应一颗裸片。吸嘴取走它，原位置就会留下空位。',
    'assembly','cut tape','晶圆 裸片 晶片 芯片 die wafer','dicing');
  add('carry',2,'入料载具','Carry · PCB carrier / pallet',
    '本项目把带着 PCB 进入工位的治具称为 Carry，英文资料中也常见 carrier 或 pallet。它在传送和定位时支撑电路板。',
    '看板边的定位结构。点胶落在板上，治具随板进站，之后还可回用。其他项目的同名字段可能指不同对象。',
    'pallet','material carrier','Carry 载盘 载板治具 载具 进料治具 入料治具 夹具 托盘 fixture');
  add('material',2,'被贴物料','Material · Part to place',
    '本项目把吸嘴从料源拾起、随后贴到板上的零件称为 Material。它可以是裸片，也可以是片式电容等元件。',
    '换成电容时，物料的外形和接触面变了，吸嘴和胶点也要匹配。只换供料盘不一定改变物料。',
    'besi','feed tip','Material 贴装料 待贴物料 被贴料 晶片 芯片 元件 物料');
  add('carrier',2,'载体','Bonding substrate / carrier',
    '这里的载体指直接承接被贴物料的对象。封装基板、引线框架和电路板都可承担这个角色。本例中裸片贴在 PCB 上。',
    '跟着工件出站。PCB 会留下来构成产品，下面用于进料的 Carry 治具可移走。读英文资料要结合上下文理解 carrier。',
    'besi','carry coc','封装基板 贴装基板 引线框架 substrate');
  add('pcb',2,'印制电路板','PCB · Printed circuit board',
    '电路板承托元件，并用导电线路连接各个位置。裸片可以直接贴在专门设计的贴装区。',
    '本例中央的大块金色区域用于贴片，周围的小焊盘供键合线连接。',
    'besi','cob align','PCB 电路板 板子 线路板');
  add('cob',2,'板上芯片','COB · Chip on board',
    '把裸片直接贴在电路板上，这种装配结构称为 COB。本例采用正装，裸片正面的焊盘朝上。',
    '从下往上依次找到 PCB、胶层和裸片，再观察焊盘如何连接到电路板。',
    'ti','pcb stack','COB');
  add('coc',2,'芯片贴载体','CoC · Chip on carrier',
    '在光器件资料中，CoC 可指把激光器等芯片贴到专用载体上。载体为芯片提供支承和安装位置。',
    '先看英文全称里的最后一个词。Carrier 指载体，Chip 则指下方还有一颗芯片。',
    'carrier','stack fiber','CoC 激光器 光器件');
  add('stack',2,'芯片叠芯片','CoC · Chip on chip',
    '在堆叠封装中，CoC 也可以指一颗芯片安装在另一颗芯片上。两层之间可以通过微小凸点互连。',
    '看上层芯片下面的连接点。两层芯片的相对位置决定了这些连接点能否对上。',
    'stack','coc cob','CoC 堆叠 微凸点');
  add('passive',2,'无源器件','Passive components',
    '电阻、电容等无源器件也可以是精密贴装的对象。部分多用途固晶平台可以同时处理裸片和这类元件。',
    '换料时观察外形和可接触的顶面。吸嘴口径、供料方式也需要配合。',
    'passive','tip wafer','电阻 电容 阻容 片式');
  add('fiber',2,'光纤阵列单元','FAU · Fiber array unit',
    '光纤阵列把多根光纤按规定间距排成一组。部分方案利用配套定位结构，让固晶机把阵列放到光芯片上。',
    '光纤端面要对准光芯片上的通道。能抓取这件物料，只满足了其中一个条件。',
    'fiber','coc tip','FAU 光纤 光纤阵列');
  add('tool',3,'固晶机','Die bonder',
    '固晶机负责从料源取出裸片并精确放到载体上。Besi 的 Datacon 2200 evo plus 集成了点胶、视觉对准和拾放功能。',
    '沿着裸片的移动方向找出供料台、拾放头与目标板。示意图省略了机壳。',
    'besi','gantry feed','Datacon Besi 拾放头');
  add('feed',3,'供料方式','Component presentation',
    '供料机构把待贴物料送到可拾取的位置。蓝膜盘保留切割后的排布，VR 盘借助弹性膜保持物料。两者需要的释放动作不同。',
    '用同一颗裸片做对比。蓝膜盘从下方顶起，VR 盘从下方抽气。吸嘴真空只说明拾取端的状态。',
    'besi','tape gel','来料 料源 供料台 送料 供料器 feeder');
  add('tape',3,'蓝膜盘','Dicing tape frame',
    '环形框架张紧切割膜，膜上保留切开后的裸片。取料时，顶针从膜下辅助顶起目标裸片，上方吸嘴接住它。',
    '顶针与吸嘴要对准同一颗裸片。图中的膜用蓝色表示，实际膜材和颜色有多种。',
    'pin','pin gel','蓝膜 晶圆盘 蓝膜取料 膜框 wafer frame');
  add('gel',3,'Gel-Pak','Vacuum release tray · VR',
    'Gel-Pak 有多种料盘。此处展示 VR 系列。盘底抽真空时，弹性膜顺着网格下凹，与裸片的接触面积变小，便于吸嘴取走裸片。',
    '盘底真空帮助松开物料，吸嘴真空负责拾取。解除盘底真空后，膜面恢复，未取走的物料重新贴紧。',
    'gel','tape tip','Gelpak gel pak VR 凝胶盘 凝胶托盘 真空释放盘');
  add('pin',3,'顶针','Die ejector pin',
    '顶针在切割膜下方抬起选中的裸片，辅助裸片从膜面剥离。顶针数量和布置会随产品而变化。',
    '看上方吸嘴与膜下顶针的位置关系。切换到 VR 料盘时，释放动作由盘底真空完成。',
    'pin','tape tip','顶晶针 顶出器 顶针台');
  add('tip',3,'真空吸嘴','Vacuum pick-up tool',
    '吸嘴利用压差拾取物料。有平整接触面的裸片可选矩形软头，小元件可选合适口径的圆头。顶面敏感时可考虑接触边缘的夹头。',
    '吸嘴要能形成有效吸附，同时避开敏感结构。选型还要看外形、材料和允许接触的区域。',
    'tip','collet magazine','吸嘴 圆嘴 方嘴 平嘴 陶瓷吸嘴 橡胶吸嘴 真空头');
  add('collet',3,'边缘接触夹头','Die collet',
    '夹头内侧的斜面接触裸片边缘，给敏感的顶面留出空间。常见设计有两边接触和四边接触。',
    '从截面看，夹头中间留空。尺寸需要与裸片匹配，避免接触不该受力的位置。',
    'collet','tip wafer','夹头 吸嘴 倒金字塔 开槽');
  add('needle',3,'点胶针头','Dispensing needle',
    '点胶针头把胶材引到目标位置。胶液从细小出口离开，落在贴装区。供胶系统配合控制出胶量。',
    '这支针头位于载体上方。顶针则藏在切割膜下方，两者作用不同。',
    'besi','glue pin','点胶针 点胶头');
  add('magazine',3,'换嘴工具库','Automatic tool changer',
    '工具库用独立槽位存放不同吸嘴。本例中拾放头先把旧嘴退回原位，再到目标槽取新嘴，抬起后确认工具状态。',
    '从平面吸嘴换到边缘夹头，留意哪个槽变空。新工具的中心和长度可能改变，换嘴后还需按机型复核。',
    'changer','tip offset','换嘴 换吸嘴 更换吸嘴 自动换嘴 工具盘 吸嘴库 吸嘴座 ATC changer');
  add('gantry',4,'龙门与运动轴','Gantry · X / Y / Z / θ',
    '本例的龙门与滑座配合完成 XY 平面移动。拾放头还可独立沿 Z 轴升降，并绕竖直轴转动 θ，修正物料方向。',
    '从供料盘移到贴装台需要平移。到达上方时，裸片若仍有转角，单靠 XY 移动无法把四条边同时对齐。各机型分轴方式有差别。',
    'motion','up offset','龙门 龙门架 XY联动 XY轴 Z轴 独立Z θ轴 旋转轴 Theta 联动 X轴 Y轴');
  add('sensor',4,'传感器','Sensors',
    '传感器把机器状态转成可读取的信号。相机观察位置，真空压力传感器测量气路压力，流量传感器测量流过的气体。',
    '吸嘴抬升前可以根据真空信号判断吸附状态。贴装位置是否正确还要看视觉检测结果。',
    'smc','switch force','传感器 视觉传感器');
  add('switch',4,'真空压力与开关','Pressure sensor / vacuum switch',
    '压力传感器给出随时间变化的测量值。真空开关依据阈值输出通或断，部分型号兼有两种输出。回差可防止临界点附近反复跳变。',
    '模拟漏气时，阀已开，真空度却没升到吸取门槛。阀指令、压力读数和开关信号应分开观察。示意图纵轴为真空度。',
    'pressure','vacuum valve','真空传感器 真空检测 压力传感器 真空开关 压力开关 压力值 负压 回差 迟滞');
  add('vacuum',4,'真空回路','Vacuum circuit',
    '真空源通过管路连接吸嘴。吸嘴与工件贴合后形成压差，产生吸附力。阀控制气路切换，传感器反馈压力。',
    '取料与放料对应不同的气路状态。吸嘴放开时，系统先解除吸附，部分回路还会短暂送气辅助释放。',
    'vr','switch flow','真空 真空泵 破真空 真空源 气路');
  add('fan',4,'离子风机','Ionizing blower',
    '离子风机产生正、负离子，风扇把离子送到工作区。带电表面吸引异号离子，表面静电逐渐减小。',
    '扇叶转动说明有送风动作。实际除静电效果还与离子平衡和电荷衰减时间有关。',
    'ion','sensor vacuum','离子风扇 风扇 静电消除器 ESD 静电');
  add('flow',4,'流量控制器','Flow controller',
    '流量控制器调节单位时间内通过的气体量。以质量流量控制器为例，传感器测量实际流量，控制器据此调整阀的开度。',
    '压力和流量描述不同的状态。气路也可采用节流针阀手动调节，实际配置由设备决定。',
    'flow','valve sensor','流量计 质量流量控制器 MFC 气流 流控阀');
  add('valve',4,'电磁阀','Solenoid valve',
    '电磁阀把电信号转成阀的动作。真空回路中，开关型电磁阀可控制吸附或释放气路的通断。',
    '把阀门指令和压力读数分开看。发出切换指令后，要等实际气路状态发生变化。',
    'vr','vacuum sensor','真空阀 破真空阀 阀门');
  add('datum',5,'载具基准坐标','Fixture coordinates',
    '在治具上选一个原点 A，再用从 A 指向 B 的方向建立局部 X 轴。定位后，机器可以把治具内的位置换算成设备坐标。',
    '治具旋转，局部坐标也跟着转。若板在治具里还有间隙，定位治具后仍要识别板上的标记。',
    'datum','carry align','工件坐标系 基准坐标 原点 局部坐标 载具坐标 坐标系 基准定位');
  add('down',5,'下视相机','Down-looking camera',
    '本例的下视相机从上方观察板面，识别基准标记和目标贴装位。相机与吸嘴并排安装，随滑座一起移动。',
    '相机十字线对准标记时，吸嘴还在旁边。确定目标后，滑座还需移动一段已标定的距离。',
    'camera','offset datum','相机 向下相机 向下看 下视镜头 下照相机 下视相机 DLC downlook');
  add('up',5,'上视相机','Up-looking camera',
    '上视相机向上观察吸嘴已拾取的物料。本例从轮廓估计物料相对于拾放头的偏心和转角，供后续位置补偿使用。',
    '留意物料经过镜头时的朝向。轮廓对齐未必代表正面图形也对齐，取决于产品选用的定位特征。',
    'upward','down gantry','上视 向上相机 仰视相机 上照相机 芯片对中 角度补偿 uplook ULC');
  add('offset',5,'工具偏置','Camera-to-tool offset',
    '相机视野中心和吸嘴工作中心通常不重合。本例在同一参考平面确定两者的相对位移，把相机找到的目标换算为拾放头的落点。',
    '同一标记先由相机居中，再由工具中心对准。若换嘴后出现固定方向的偏差，可检查偏置。补偿正负取决于坐标约定。',
    'camera','down magazine','工具偏移 相机偏置 吸嘴偏置 工具偏心 偏移量 offset 标定偏置');
  add('pixel',5,'像素当量','Image scale · µm/px',
    '在同一测量平面上，用已知长度除以它在图像中跨越的像素数，就得到这个方向的像素当量。例如 1 mm 跨 200 px，结果为 5 µm/px。',
    '按图中比例，偏 3 px 对应 15 µm。这个比例不能代表贴装精度。改变倍率、物距或测量方向后要重新核对。',
    'pixel','nine down','像素比例 标尺 像素尺寸 像素标定 pixel 像素当量 μm/px um/px');
  add('nine',5,'九点标定与复核','Nine-point calibration',
    '将 3 × 3 的九个图像点与同一平面上的已知物理坐标逐一配对，拟合二维坐标变换。九点是本例选用的布点方式。',
    '另选未参与拟合的点，比较预测坐标与实测坐标。拟合残差小，仍可能有局部误差。普通平面映射也不能自动消除镜头畸变。',
    'npoint','pixel offset','九点标定 9点标定 九点校准 独立复核 检查点 残差 9-point calibration');
  add('touch',5,'接触式测高针','Contact height probe',
    '测高针轻触参考面与待测面，利用探针位移或触发时的 Z 轴位置差，求出两者的高度差。它和蓝膜盘下方的顶针用途不同。',
    '同一块板的两端可能不等高。薄板受压会弯曲，先看支撑是否稳定，并避免触碰敏感区域。',
    'contact','optical force','接触测高 测高针 探高针 高度针 接触探针 测高传感器 Z高度');
  add('optical',5,'光学测高传感器','Optical displacement sensor',
    '以激光三角测量为例，表面高度变化会使反射光在感光元件上的成像位置发生变化，传感器由此算出位移。测量头无需压住表面。',
    '比较同一束光落在板面和台阶上时的回光方向。透明层、镜面反射和倾斜角度都可能影响读数。',
    'optical','touch blt','光学测高 非接触测高 激光测高 光学传感器 激光位移传感器 三角测量');
  add('force',5,'力传感器与力控标定','Force sensing and calibration',
    '力传感器测量贴装时的接触力。标定时核对零点，用已知参考力在多个载荷点比对仪表示值。闭环力控依据测量结果调整施力。',
    '压到相同高度，板厚不同，接触力也可能不同。调校后再用参考力复核。吸嘴气路的真空读数不能代替贴装力。',
    'force','touch switch','力控 力标定 力控标定 压力标定 力传感器 接触力 荷重元 贴装力 固晶力 校准 load cell');

  const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
  const path=(d,color='#38558a',width=2,fill='none',attrs='')=>`<path d="${d}" stroke="${color}" stroke-width="${width}" fill="${fill}" ${attrs}/>`;
  const box=(x,y,w,h,fill,r=3,stroke='none')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>`;
  const dot=(x,y,r,fill,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="1.8"/>`;
  const text=(x,y,s,color='#294979',size=14)=>`<text x="${x}" y="${y}" fill="${color}" text-anchor="middle" font-size="${size}" font-weight="600">${s}</text>`;
  const label=(x,y,s,tx,ty,color='#365b9a')=>path(`M${tx} ${ty}L${x} ${y+3}`,color,1.45)+dot(tx,ty,2.6,color)+text(x,y,s,color);
  const arrow=(x,y,dx,dy,color='#3978ed')=>`<g transform="translate(${x} ${y}) rotate(${Math.atan2(dy,dx)*180/Math.PI})">${path(`M0 0H${Math.hypot(dx,dy)-3}m-5 -5 6 5-6 5`,color,3)}</g>`;
  const at=(x,y,content,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})">${content}</g>`;
  function drawing(key) {
    const blue='#467bea', navy='#274779', gold='#ffbe45', mint='#169d8d', dark='#203c63';
    const copper='#bf6a14', green='#007967', silver='url(#hb-metal)', silicon='url(#hb-silicon)';
    const slab=(x,y,w,h)=>box(x,y,w,h,silicon,2,navy)+box(x+3,y+2,w-6,3,'#bbdcff',1)+box(x,y+h-4,w,4,'#284da4',1);
    const plate=box(76,100,268,18,mint,3,green)+box(77,114,266,4,'#197372',1)+repeat(2,i=>box(101+i*191,94,28,7,gold,1,copper))+box(143,94,134,7,gold,1,copper);
    const layer=box(149,84,122,10,'#ff9b41',3,'#ce6819');
    const die=slab(155,58,110,26)+box(161,54,13,5,gold,1)+box(246,54,13,5,gold,1);
    const wires=path('M167 55Q141 -1 113 93M253 55Q279 -1 307 93',copper,5)+path('M167 55Q141 -1 113 93M253 55Q279 -1 307 93',gold,2.6)+dot(167,54,3.8,gold,copper)+dot(253,54,3.8,gold,copper);
    const bonded=plate+layer+die;
    const head=box(-13,0,26,24,silver,3,navy)+box(-19,6,38,10,'#3262c3',2,navy)+box(-8,23,16,11,silver,2,navy)+box(-15,32,30,7,dark,2,navy);
    const needle=box(-17,0,34,34,'#d4e9ff',4,navy)+box(-12,6,24,25,gold,2)+box(-21,0,42,7,silver,2,navy)+path('M-16 34H16L6 46H-6Z',navy,1.5,silver)+box(-2,46,4,13,navy,0);
    const cam=box(-23,0,46,24,blue,4,navy)+box(-15,23,30,13,silver,2,navy)+box(-18,35,36,6,navy,1)+box(-11,41,22,3,'#59dced',1);
    const mark=(x,y,r=8)=>dot(x,y,r,'#f7fbff',navy)+path('M'+(x-r-3)+' '+y+'h'+(2*r+6)+'M'+x+' '+(y-r-3)+'v'+(2*r+6),navy,1.6);
    const frame=box(58,60,304,65,silver,5,navy)+box(72,71,276,43,'#a0badb',4,navy)+repeat(2,j=>box(87+220*j,49,27,39,silver,3,navy)+dot(100+220*j,60,5,navy));
    const work=box(82,63,256,20,mint,3,green)+box(166,56,88,8,gold,1,copper)+repeat(2,j=>box(127+145*j,57,20,6,gold,1,copper));
    const dashed='stroke-dasharray="4 4"';
    const film=path('M63 82H144L194 63H226L276 82H357','#1772cc',5);
    const flowpath=path('M58 92H364','#3c83d7',10)+path('M58 91H364','#a1effa',4)+arrow(68,92,39,0)+arrow(321,92,35,0);
    let art='';
    switch(key){
      case 'carry':
        art=frame+work+label(77,29,'定位夹块',101,50)+label(216,27,'PCB',194,69)+label(342,31,'贴装区',244,60,copper)+text(210,143,'Carry  ·  入料载具');
        break;
      case 'material':{
        const cap=box(162,43,85,32,silver,4,navy)+box(179,42,51,34,'#dd9742',2,copper);
        art=slab(35,43,82,28)+repeat(4,i=>box(42+18*i,39,10,5,gold,1,copper))+cap+
          box(300,27,86,61,'#eef8ff',5,navy)+repeat(5,i=>path('M262 '+(20+i*20)+'Q282 '+(20+i*20)+' 303 '+(35+i*11)+'H377',blue,4))+
          text(76,106,'裸片')+text(204,106,'片式电容')+text(341,106,'光纤阵列')+text(210,136,'外形和接触区决定拾取方式',green);
        break;
      }
      case 'feed':
        art=box(18,61,27,15,silver,3,navy)+box(153,61,27,15,silver,3,navy)+path('M32 67H63L83 52H115L135 67H165',blue,5)+
          slab(70,33,58,16)+path('M91 102L99 53L107 102Z',navy,1.8,silver)+arrow(72,100,0,-26)+text(99,19,'蓝膜盘')+text(99,133,'顶针辅助剥离')+
          path('M210 16V135','#a8b9d1',1.5,'none',dashed)+box(241,93,150,15,silver,3,navy)+repeat(7,i=>box(253+20*i,55,6,40,'#819bbd',1))+
          path('M255 54'+repeat(6,()=>'q10 29 20 0'),blue,5)+slab(282,33,66,16)+arrow(306,72,0,18,green)+arrow(326,72,0,18,green)+text(315,19,'Gel-Pak VR')+text(315,133,'盘底真空释放');
        break;
      case 'magazine': {
        const socket=at(0,72,box(42,20,336,22,silver,5,navy)+repeat(3,i=>box(71+i*110,9,58,21,navy,3)+box(79+i*110,9,42,16,'#7f9bc4',3)));
        art=socket+at(100,52,head,.87)+at(320,53,head,.85)+
          path('M191 78H229L219 89H201Z',navy,1.5,silver)+path('M195 76V66H225V76','#627ea6',2,'none',dashed)+
          box(77,9,46,26,blue,4,navy)+box(88,34,24,10,silver,1,navy)+arrow(134,28,122,0)+text(206,16,'换嘴顺序')+
          arrow(60,48,0,26)+arrow(249,72,0,-27)+text(100,137,'归还旧嘴')+text(210,137,'取新嘴',green)+text(320,137,'备用嘴');
        break;
      }
      case 'gantry':
        art=path('M49 111L103 45H309L255 111Z',navy,1.5,'#d8e8f9')+
          path('M54 101L101 46M244 101L291 46',navy,9)+path('M54 101L101 46M244 101L291 46','#a2c0de',5)+
          box(70,37,14,43,silver,2,navy)+box(261,37,14,43,silver,2,navy)+box(63,27,218,17,blue,3,navy)+
          at(185,31,head,1.07)+arrow(126,15,93,0)+text(105,20,'X')+arrow(281,109,45,-55)+text(331,51,'Y')+
          arrow(222,54,0,38,green)+text(239,82,'Z',green)+path('M163 84C119 99 244 108 203 83M211 82l-9 1 5 7',copper,2.6)+text(135,96,'θ',copper)+
          text(104,137,'XY  平面定位')+text(233,137,'Z  升降',green)+text(333,137,'θ  转角',copper);
        break;
      case 'switch':
        art=path('M82 17V84H385M82 98V131H385',navy,1.4)+text(42,28,'真空度')+text(41,113,'开关')+
          path('M82 36H380M82 54H380',copper,1.4,'none',dashed)+text(53,47,'接通',copper,12)+text(53,65,'复位',copper,12)+
          path('M85 78H130L172 36L190 18H265L301 54L325 78H376',blue,3.5)+
          path('M172 36V127M301 54V127','#819fc7',1.6,'none',dashed)+
          path('M85 126H172V99H301V126H376',green,3.5)+dot(172,36,4,blue)+dot(301,54,4,blue)+
          text(235,116,'已接通',green,13)+text(355,146,'时间 →',navy,12);
        break;
      case 'datum': {
        const fixture=box(0,-57,223,75,'#d1e2fa',6,navy)+box(21,-49,178,55,mint,2,green)+box(86,-35,43,24,gold,2,copper)+
          arrow(11,6,225,0,green)+arrow(11,6,0,-73,green)+mark(11,6,5)+mark(206,6,5)+text(11,34,'A')+text(206,34,'B')+
          text(246,10,'X',green)+text(-4,-66,'Y',green);
        art=arrow(32,123,348,0,blue)+arrow(32,123,0,-99,blue)+text(55,22,'设备 Y',blue,13)+text(356,140,'设备 X',blue,13)+
          '<g transform="translate(98 92) rotate(-9)">'+fixture+'</g>'+text(282,21,'治具随入料偏转',green,13);
        break;
      }
      case 'down':
        art=box(94,8,223,13,silver,3,navy)+at(140,20,cam)+at(274,21,head,1.21)+
          path('M131 65L102 109H178L149 65Z','#5fbcf2',1.4,'#91dafa6b')+box(75,109,269,14,mint,3,green)+
          mark(140,105,6)+mark(301,105,6)+label(61,53,'下视相机',115,34)+label(356,54,'吸嘴',297,39)+
          text(140,142,'识别板上标记')+text(299,142,'PCB');
        break;
      case 'up':
        art=at(119,6,head)+slab(75,46,88,15)+path('M108 95L76 63H162L130 95Z','#5fbcf2',1.4,'#91dafa6b')+
          '<g transform="translate(119 139) rotate(180)">'+cam+'</g>'+label(45,108,'上视',98,114)+
          box(229,13,136,99,'#edf5ff',4,navy)+path('M297 15V110M231 62H363','#88a1cb',1.7,'none',dashed)+
          '<g transform="translate(308 54) rotate(-12)">'+box(-38,-23,76,46,'#69a4ec70',1,blue)+mark(0,0,5)+'</g>'+
          text(297,135,'偏心与转角');
        break;
      case 'offset':
        art=box(84,7,252,13,silver,2,navy)+at(138,20,cam)+at(282,21,head,1.15)+
          path('M138 66V119M282 68V119',blue,1.6,'none',dashed)+arrow(208,87,-69,0,copper)+arrow(210,87,70,0,copper)+
          text(209,75,'偏置 D',copper)+mark(138,116,5)+mark(282,116,5)+text(138,143,'视野中心')+text(282,143,'工具中心');
        break;
      case 'pixel':
        art=box(69,51,282,37,'#daeaff',4,navy)+repeat(21,i=>path('M'+(80+13*i)+' 53v'+(i%5?10:22),navy,2))+
          arrow(210,31,-130,0)+arrow(210,31,130,0)+text(210,20,'已知间距 1 mm')+
          path('M80 30V98M340 30V98',blue,1.36,'none',dashed)+dot(80,85,5,mint)+dot(340,85,5,mint)+
          text(210,107,'图像间距 200 px',green)+text(210,137,'1 000 µm ÷ 200 px = 5 µm/px',navy,15);
        break;
      case 'nine':
        art=box(42,10,141,129,'#ffffff',7,navy)+repeat(3,i=>path('M65 '+(31+42*i)+'H161M'+(65+i*48)+' 31V115','#cadbf4',1.6))+
          repeat(9,i=>dot(65+i%3*48,31+Math.floor(i/3)*42,7,blue,navy))+mark(136,94,6)+
          dot(222,37,6,blue)+text(303,42,'九个拟合点')+mark(222,75,6)+text(303,80,'独立复核点')+
          text(301,117,'比较预测和实测位置',green,13);
        break;
      case 'touch':
        art=box(46,109,328,17,mint,2,green)+box(209,85,165,24,blue,2,navy)+
          repeat(2,i=>at(123+162*i,12,box(-20,0,40,40,silver,4,navy)+box(-9,39,18,12,blue,2,navy)+
            box(-4,51,8,39-i*24,silver,2,navy)+dot(0,90-i*24,6,'#db4f64',navy)))+
          path('M186 85H367M352 109H377',copper,1.4,'none',dashed)+text(391,101,'ΔZ',copper)+
          text(119,143,'参考面')+text(283,143,'待测面')+text(206,28,'测高针');
        break;
      case 'optical':
        art=box(87,10,240,39,navy,5)+box(110,17,22,24,'#96c4fd',3)+box(233,17,78,11,silver,2)+
          dot(255,22,4,gold)+dot(281,22,4,mint)+dot(221,46,10,'#aecbf5',blue)+
          path('M121 41V117L255 22','#ee733c',2.5)+path('M121 86L281 22',green,2.5)+
          box(43,118,297,10,silver,2,navy)+path('M43 87H333',green,2.3,'none',dashed)+
          text(55,35,'发射端')+text(370,30,'感光元件')+text(282,80,'较高表面',green,13)+text(262,112,'参考面',copper,13);
        break;
      case 'force':
        art=box(69,10,114,21,blue,4,navy)+box(94,31,64,20,silver,3,navy)+box(117,51,18,20,navy,2)+
          arrow(126,72,0,24,copper)+box(65,95,122,23,mint,4,green)+box(51,118,150,9,navy,2)+
          text(126,26,'待校传感器','#fff',13)+text(126,112,'参考力传感器','#fff',13)+
          path('M237 22V113H379',navy,2)+path('M241 109L363 32','#80a8dc',2,'none',dashed)+
          repeat(4,i=>dot(247+i*35,103-i*22,4.5,blue,navy))+text(264,18,'示值')+text(317,135,'参考力');
        break;
      case 'cut':
      case 'wafer': {
        const disk=dot(109,68,51,silicon,navy)+repeat(7,i=>{
          const d=(i-3)*14,r=Math.sqrt(2500-d*d);
          return path(`M${109+d} ${68-r}v${2*r}M${109-r} ${68+d}h${2*r}`,'#cedfff',1.4);
        });
        const ic=box(272,38,61,60,navy,3)+box(272,32,61,60,blue,2,navy)+box(282,42,41,40,'#94c1ff',2)+box(286,46,16,32,'#3b5fab',1)+repeat(4,i=>box(305,46+i*8,14,5,navy,1))+repeat(6,i=>box(278+i*9,35,5,4,gold,1)+box(278+i*9,85,5,4,gold,1));
        art=disk+box(124,55,13,13,gold,2,'#fef0b7')+arrow(176,65,74,0)+text(214,52,'切割')+ic+text(109,139,'晶圆')+text(303,139,'裸片');
        break;
      }
      case 'tape':
      case 'pin':
        art=at(210,6,head)+slab(178,46,64,14)+slab(87,63,51,15)+slab(280,63,51,15)+film+box(45,73,34,20,silver,3,navy)+box(341,73,34,20,silver,3,navy)+path('M205 125V79L210 65L215 79V125Z',navy,1.5,silver)+box(192,117,36,14,navy,2)+arrow(175,121,0,-35)+label(125,36,'吸嘴',193,38)+label(307,24,'目标裸片',234,50)+label(103,119,'切割膜',139,84)+text(258,110,'顶针');
        break;
      case 'gel': {
        const grid=repeat(7,i=>box(0+i*20,60,5,23,'#8aa6c8',1));
        const vr=box(-12,75,148,15,silver,3,navy)+grid;
        const a=vr+box(-2,52,129,9,'#77cdf4',3,blue)+slab(21,33,83,18);
        const b=vr+path('M0 54'+repeat(6,()=>'q10 26 20 0'),blue,5)+slab(21,26,83,18)+arrow(69,92,0,21)+text(108,111,'抽真空',green,12);
        art=at(35,4,a)+at(263,4,b)+arrow(182,58,54,0)+text(96,135,'保持 · 贴合膜面')+text(324,135,'释放 · 膜面下凹')+text(321,19,'裸片')+text(96,25,'裸片');
        break;
      }
      case 'tool':
        art=box(52,93,316,30,silver,6,navy)+box(70,103,56,6,navy,2)+box(268,104,80,5,blue,2)+box(95,12,237,14,silver,3,navy)+at(128,20,head,1.18)+at(179,22,cam,.72)+box(68,80,122,12,blue,2,navy)+repeat(4,i=>slab(72+i*29,70,26,9))+box(231,82,116,10,mint,2,green)+dot(292,79,5,gold,copper)+arrow(208,46,91,0)+text(129,142,'物料供料')+text(286,142,'贴装台')+text(247,68,'移载方向');
        break;
      case 'tip':
      case 'collet': {
        const nozzle=(i,shape,name,part)=>at(79+i*131,12,box(-14,1,28,33,silver,2,navy)+box(-19,8,38,8,blue,2,navy)+shape+part+text(0,116,name));
        art=nozzle(0,box(-29,34,58,19,dark,2), '矩形软头',slab(-37,54,74,22))+nozzle(1,path('M-15 34H15L7 58H-7Z',navy,1.7,silver),'小口径圆头',box(-18,58,36,17,silver,2,navy)+box(-10,58,20,17,'#ae7442',1))+nozzle(2,path('M-30 34H30L41 71H33L21 49H-21L-33 71H-41Z',navy,1.7,silver),'边缘夹头',slab(-30,66,60,15)+box(-13,56,26,9,gold,2,copper));
        break;
      }
      case 'fan':
        art=box(32,16,110,111,silver,10,navy)+dot(87,71,46,navy,dark)+repeat(6,i=>`<g transform="rotate(${i*60} 87 71)">${path('M86 62Q58 44 85 30Q106 32 91 62Z','#b9ecff',1,'#8fcdff')}</g>`)+dot(87,71,11,silver,navy)+repeat(3,i=>arrow(151,33+i*38,104,0,'#68b9cf'))+repeat(6,i=>dot(171+i*17,49+i%2*39,10,i%2?'#2760c6':'#da6b1e')+text(171+i*17,54+i%2*39,i%2?'−':'+','#fff',16))+box(305,22,18,95,blue,3,navy)+repeat(3,i=>text(283,38+i*36,'+','#c45a11',19))+text(355,77,'工件')+text(212,139,'正负离子');
        break;
      case 'flow':
        art=flowpath+box(141,44,139,74,silver,8,navy)+box(167,17,87,42,'#204368',5,navy)+path('M176 46H190L196 30L203 45L210 34L215 40H245','#64efc9',2.5)+box(147,78,127,29,'#e8faff',4,'#7fa7cb')+path('M155 92H262',blue,4)+dot(178,91,8,mint,green)+path('M219 81L247 102V81L219 102Z',navy,1.5,gold)+label(103,35,'测流',177,84)+label(329,35,'调节',232,81)+text(210,141,'测量值与目标值比较');
        break;
      case 'valve':
        art=flowpath+box(154,65,111,54,silver,5,navy)+box(160,83,99,18,'#bde9ff',2)+box(175,15,70,50,navy,4,navy)+repeat(5,i=>box(181,20+i*8,58,5,gold,2))+box(201,14,18,66,silver,2,navy)+box(190,73,40,11,dark,2)+arrow(188,93,45,0)+label(102,36,'电磁线圈',179,37)+label(314,47,'阀芯',221,68)+text(210,141,'通路打开');
        break;
      case 'sensor':
      case 'vacuum':
        art=box(32,45,96,56,silver,6,navy)+box(41,54,78,27,'#213c5d',5)+path('M48 67h61','#71ead4',3)+dot(106,91,4,mint)+path('M128 72H335V94','#5587d5',7)+box(165,55,54,33,blue,3,navy)+path('M181 63L203 80V63L181 80Z','white',1.8)+path('M266 72V31',navy,4)+dot(266,33,21,'#fff',navy)+path('M251 36A15 15 0 0 1 281 36',mint,4)+path('M266 33l9 -7',navy,2.5)+dot(266,33,3,navy)+arrow(306,72,-25,0)+at(335,81,head,.72)+slab(307,110,56,13)+text(83,122,'真空源')+text(191,110,'阀')+text(338,37,'压力检测')+text(335,141,'吸嘴');
        break;
      case 'align':
      case 'pcb':
        art=box(75,20,270,106,'#107969',10,navy)+box(75,13,270,106,mint,10,green)+box(170,47,80,38,gold,4,copper)+repeat(9,i=>box(169+i*9.3,34,6,9,gold,1)+box(169+i*9.3,90,6,9,gold,1))+repeat(4,i=>path(`M165 ${50+i*10}h-20l-15 14h-27M255 ${50+i*10}h20l15 -14h27`,'#8ee1b5',2))+dot(102,35,8,gold,navy)+dot(318,99,8,gold,navy);
        if(key==='align')art+=path('M102 35L318 99','white',1.8,'none','stroke-dasharray="4 4"')+dot(102,35,15,'none','white')+dot(318,99,15,'none','white')+text(210,144,'两个圆点用于视觉定位');
        else art+=text(210,71,'贴装区','#703b01')+text(210,144,'周围的小金属块是焊盘');
        break;
      case 'passive':
        art=box(45,49,122,51,navy,6,dark)+box(45,41,122,51,'#353b5a',6,dark)+box(43,40,24,60,silver,5,navy)+box(146,40,24,60,silver,5,navy)+path('M76 63H133','#a2acc2',2)+box(252,49,122,51,'#a46936',6,'#804b28')+box(252,41,122,51,'#efba74',6,'#934d27')+box(249,40,24,60,silver,5,navy)+box(351,40,24,60,silver,5,navy)+text(106,127,'片式电阻')+text(312,127,'片式电容');
        break;
      case 'fiber':
        art=box(127,14,110,116,silver,4,navy)+box(269,21,110,102,silicon,3,navy)+repeat(5,i=>path(`M39 ${17+i*27}Q83 ${27+i*20} 135 ${30+i*21}H241`,blue,7)+path(`M39 ${16+i*27}Q83 ${26+i*20} 135 ${29+i*21}H241`,'#99f2fa',2)+path(`M244 ${30+i*21}H308`,gold,3,'none','stroke-dasharray="4 3"'))+text(338,77,'光芯片','#fff')+text(176,146,'光纤阵列');
        break;
      case 'stack':
        art=plate+slab(135,72,150,22)+repeat(6,i=>dot(161+20*i,64,7,gold,copper))+slab(149,34,122,22)+text(210,49,'上层芯片','#fff',13)+text(210,87,'下层芯片','#fff',13)+label(335,49,'微凸点',262,64);
        break;
      case 'coc':
        art=box(87,91,246,31,silver,4,navy)+box(110,81,198,10,gold,2,copper)+slab(146,51,111,30)+arrow(260,65,104,0,'#ef7043')+label(136,24,'激光器芯片',190,53)+text(310,48,'出光')+text(209,112,'载体');
        break;
      case 'glue':
      case 'needle':
        art=plate+at(210,6,needle)+path('M189 94Q210 64 231 94Z',copper,1.5,gold)+label(303,34,'针头',213,58)+label(116,48,'固晶胶',199,86);
        break;
      case 'test':
        art=box(77,83,266,26,silver,5,navy)+box(110,63,200,21,dark,5,navy)+repeat(5,i=>at(135+i*37,44,box(-9,14,18,6,gold,2,copper)+box(-5,-12,10,14,silver,1,navy)+path('M0 3V14',navy,3)))+box(83,9,254,24,blue,4,navy)+text(210,26,'测试夹具','#fff',14)+text(210,133,'接触端连接待测器件');
        break;
      case 'wire':
      case 'encap':
        art=bonded+wires+(key==='encap'?path('M85 99Q80 7 171 14H249Q340 7 335 99Z','#5879bc',2,'#88b5f594')+text(210,38,'包封层'):text(210,27,'键合线')+label(66,61,'焊点',113,92));
        break;
      case 'cure':
        art=bonded+repeat(3,i=>path(`M${174+i*37} 42q-8 -8 0 -16t0 -16`,'#f58033',3))+label(321,39,'加热',252,21);
        break;
      case 'blt':
        art=bonded+path('M268 84H313M268 94H313',copper,1.5)+arrow(302,60,0,24,copper)+arrow(302,125,0,-31,copper)+text(343,94,'BLT',copper);
        break;
      default:
        art=bonded+label(150,24,'裸片',184,59)+label(322,48,'胶层',267,88)+text(210,138,key==='carrier'?'载体':key==='cob'?'PCB 电路板':'承载裸片的电路板');
    }
    return `<svg viewBox="0 0 420 150" class="hb-plate" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round"><defs>
      <linearGradient id="hb-metal" x2="1" y2="0"><stop stop-color="#8eaede"/><stop offset=".36" stop-color="#f9fcff"/><stop offset=".71" stop-color="#d6e6fa"/><stop offset="1" stop-color="#9fbada"/></linearGradient>
      <linearGradient id="hb-silicon" x2=".7" y2="1"><stop stop-color="#62adfd"/><stop offset="1" stop-color="#345bd1"/></linearGradient>
    </defs>${art}</svg>`;
  }

  const normalize=value=>String(value||'').normalize('NFKC').toLowerCase().replace(/[\s\-·/()（）®]/g,'');
  const pageNo=i=>String(i+1).padStart(2,'0');
  const byKey=key=>pages.find(p=>p.key===key);
  const glyph=name=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2" aria-hidden="true">${{
    search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
    arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
    prev:'<path d="m15 5-7 7 7 7"/>',
    next:'<path d="m9 5 7 7-7 7"/>',
    ext:'<path d="M10 4H4v16h16v-6M13 3h8v8M10 14 21 3"/>',
    list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5"/>',
    clear:'<path d="m6 6 12 12M18 6 6 18"/>',
    eye:'<path d="M2 12Q12-3 22 12 12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>'
  }[name]}</svg>`;
  window.makeHandbook=function makeHandbook(host,initialTerm,onEnter,actions={}){
    const previous=host.querySelector('.hb-library');
    if(previous)previous.remove();
    const key=normalize(initialTerm);
    let current=key&&(
      pages.find(p=>[p.key,p.name,p.en,...p.aliases.split(' ')].some(a=>normalize(a)===key))||
      pages.find(p=>normalize(p.name+' '+p.en+' '+p.aliases).includes(key))||
      pages.filter(p=>key.includes(normalize(p.name))).sort((a,b)=>b.name.length-a.name.length)[0]
    )||pages[0];
    let group=0,found=pages;
    const root=document.createElement('div');
    root.className='hb-library';
    root.innerHTML=`<div class="hb-cover">
      <div class="hb-pages">
        <section class="hb-directory" aria-label="术语索引">
          <div class="hb-caption"><h3>目录</h3><small class="hb-counter"></small><button type="button" class="hb-toLeaf hb-mobile" data-hb="read">返回阅读${glyph('next')}</button></div>
          <div class="hb-search">${glyph('search')}<input aria-label="检索中文或英文术语" type="text" autocomplete="off" spellcheck="false" placeholder="搜索中文、英文或缩写"><button type="button" data-hb="clear" aria-label="清空检索" hidden>${glyph('clear')}</button></div>
          <div class="hb-tabs" role="group" aria-label="术语分类">${shelves.map((g,i)=>`<button type="button" data-group="${i}">${g}</button>`).join('')}</div>
          <div class="hb-index"></div>
        </section>
        <section class="hb-reading" aria-label="词条正文">
          <span class="hb-ribbon" aria-hidden="true"></span>
          <div class="hb-chapter"><button type="button" data-hb="index" class="hb-mobile">${glyph('list')}目录与搜索</button><span class="hb-desktop">芯片封装实验室</span><small></small></div>
          <article class="hb-leaf"></article>
          <div class="hb-footer"><a target="_blank" rel="noopener noreferrer"></a>
            <div class="hb-turn"><button type="button" data-hb="prev" aria-label="上一页" title="上一页">${glyph('prev')}</button>
              <span class="hb-counter-page"></span>
              <button type="button" data-hb="next" aria-label="下一页" title="下一页">${glyph('next')}</button>
            </div>
          </div>
        </section>
      </div>
    </div>`;
    host.replaceChildren(root);
    const get=q=>root.querySelector(q);
    const list=get('.hb-index'),input=get('input'),leaf=get('.hb-leaf');
    function updateDirectory(){
      const query=normalize(input.value);
      found=pages.filter(p=>(!group||p.group===group)&&
        [p.key,p.name,p.en,p.aliases].some(v=>normalize(v).includes(query)));
      for(const tab of root.querySelectorAll('[data-group]')){
        tab.setAttribute('aria-pressed',Number(tab.dataset.group)===group);
      }
      get('[data-hb="clear"]').hidden=!input.value;
      get('.hb-counter').textContent=`共 ${found.length} 条`;
      list.innerHTML=found.length?found.map(p=>`<button type="button" data-page="${p.key}">
        <span>${p.name}</span><i></i><b>${pageNo(p.index)}</b></button>`).join(''):
        `<div class="hb-empty"><p>没有匹配的词条</p><button type="button" data-hb="all">显示全部术语</button></div>`;
      if(found.length&&!found.includes(current))current=found[0];
    }
    function showCurrent(animate=false){
      const p=current, idx=found.indexOf(p);
      root.dataset.chapter=String(p.group);
      get('.hb-chapter small').textContent=shelves[p.group];
      const [name,url]=sources[p.source];
      const source=get('.hb-footer a');
      source.href=url;
      source.innerHTML=`${name}${glyph('ext')}`;
      source.title='查看来源 · '+name;
      leaf.innerHTML=`<div><h3 aria-live="polite">${p.name}</h3><small lang="en">${p.en}</small></div>
        <figure aria-label="${p.name}原理图">${drawing(p.key)}</figure>
        <p>${p.description}</p>
        <p class="hb-observe">${glyph('eye')}<span>${p.observation}</span></p>
        <div class="hb-further">
          <div><span>参阅</span>${p.links.map(k=>`<button type="button" data-link="${k}">${byKey(k).name}</button>`).join('')}</div>
          <button type="button" class="hb-go" data-hb="visit">${actions[p.key]?.label||'去'+areas[p.station]+'工位'}${glyph('arrow')}</button>
        </div>`;
      get('.hb-counter-page').innerHTML=`<strong>${pageNo(p.index)}</strong> / ${pages.length}`;
      leaf.scrollTop=0;
      get('[data-hb="prev"]').disabled=idx<=0;
      get('[data-hb="next"]').disabled=idx<0||idx===found.length-1;
      for(const item of list.querySelectorAll('[data-page]')){
        if(item.dataset.page===p.key){
          item.setAttribute('aria-current','page');
          if(item.offsetTop<list.scrollTop||item.offsetTop+item.offsetHeight>list.scrollTop+list.clientHeight){
            list.scrollTop=Math.max(0,item.offsetTop-list.clientHeight*.45);
          }
        }else item.removeAttribute('aria-current');
      }
      if(animate){
        leaf.classList.remove('hb-flip');
        void leaf.offsetWidth;
        leaf.classList.add('hb-flip');
      }
    }
    function resetIndex(){
      group=0; input.value='';updateDirectory();
    }
    function select(p){
      if(!p)return;
      current=p;
      root.classList.remove('hb-browsing');
      if(!found.includes(current))resetIndex();
      showCurrent(true);
      if(root.offsetWidth<730)host.scrollTop=0;
    }
    const turn=delta=>{
      const idx=found.indexOf(current);
      if(idx>=0)select(found[idx+delta]);
    };
    root.addEventListener('click',e=>{
      const btn=e.target.closest('button');
      if(!btn||btn.disabled)return;
      const {hb,page,group:category,link}=btn.dataset;
      if(page||link)select(byKey(page||link));
      else if(category!==undefined){
        group=Number(category);
        input.value='';
        list.scrollTop=0;
        updateDirectory();showCurrent();
      } else if(hb==='next')turn(1);
      else if(hb==='prev')turn(-1);
      else if(hb==='visit')onEnter?.(current.station,current.key);
      else if(hb==='index'){
        root.classList.add('hb-browsing');host.scrollTop=0;
        const active=list.querySelector('[aria-current]');
        if(active)list.scrollTop=Math.max(0,active.offsetTop-list.clientHeight*.45);
      } else if(hb==='read')root.classList.remove('hb-browsing');
      else if(hb==='all'||hb==='clear'){
        resetIndex();showCurrent();input.focus();
      }
    });
    input.addEventListener('input',()=>{
      group=0;list.scrollTop=0;updateDirectory();showCurrent();
    });
    root.addEventListener('keydown',e=>{
      if(e.isComposing||e.altKey||e.ctrlKey||e.metaKey)return;
      if(e.target===input){
        if(e.key==='Enter'&&found.length){e.preventDefault();select(found[0]);}
        else if(e.key==='Escape'&&input.value){e.stopPropagation();e.preventDefault();resetIndex();showCurrent()}
        return;
      }
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
        e.preventDefault();e.stopPropagation();
        turn(e.key==='ArrowRight'?1:-1);
      }
    });
    updateDirectory();showCurrent();
    // The dialog can be opened after the page is constructed, so wait for layout.
    const frame=requestAnimationFrame(()=>{
      const active=list.querySelector('[aria-current]');
      if(active&&list.clientHeight&&active.offsetTop+active.offsetHeight>list.clientHeight){
        list.scrollTop=Math.max(0,active.offsetTop-list.clientHeight*.45);
      }
    });
    return ()=>{cancelAnimationFrame(frame);root.remove()};
  };
})();
