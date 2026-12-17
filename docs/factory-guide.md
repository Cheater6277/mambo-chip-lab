# 曼波封测厂 · 早班值班手册

[跟班进厂](https://cheater6277.github.io/mambo-chip-lab/#walk)　[厂区总览](https://cheater6277.github.io/mambo-chip-lab/#factory)　[老化室](https://cheater6277.github.io/mambo-chip-lab/#factory/burn)　[换线维修](https://cheater6277.github.io/mambo-chip-lab/#factory/service)　[工程试验](https://cheater6277.github.io/mambo-chip-lab/#factory/lab)

## 新人先跟班

首页的「跟班进厂」用近景讲一个送引线框架和处理真空报警的故事。可以连续跟拍，也可以切换「亲手操作」点现场目标。这里的 07 批和下方厂区工单分别模拟，不互相改写数量。风淋和设备处置时长已压缩，现场须按适用的厂内规范操作。

想看全部 16 个区域，先打开「厂区总览」再点「跟班巡厂」。镜头依次走近 16 处现场，点击「下一站」可以跳过正在讲解的区域。也能从建筑标签或厂区索引进入。设备原理可从现场卡里的链接继续查看。厂区只画教学用的示意机构。人员、停机时间、良率、设备编号、载具号、班表和区域布置均为模拟数据。

「当班任务」负责改变工单状态。参观、切镜头和查资料不会让产品自动过站。工单保存在当前页面，刷新后从头开始。要留档，在「值班簿」里导出交接单。

## 三件同时发生的事

| 任务 | 谁来做 | 怎么知道完成 |
| --- | --- | --- |
| MB-0701 量产批 | 技术员扫码交接，设备和工艺工程师处理换线，质量员确认放行 | 值班簿逐站记录剩余数量、失效档和出货数 |
| R18 上一班的老化板 | 老化架 B 自动运行，下一班人工下板后转到独立复测台 | 第 55 个模拟分钟后可以下板，再经过 32 个模拟分钟，需人工隔离 2 颗待判品并移交 QA |
| E09 工程批 | PIE 设计试验，PE 固定工艺条件，可靠性工程师安排后续验证 | 研发室选胶 B 或 C，进入试验任务。工程批独立记录，不计入量产出货 |

系统在办理任务时推进模拟时钟。各区机构会循环演示，不能据此推算实际节拍和稼动率。上班移交的 R18 若暂未处理，会随交接单传到下一班。

## 两种路线怎么区分

厂区演示一个使用预镀引线框架的小外形封装订单。晶圆测试输出带坐标的分档图，背磨、贴膜、切割后送固晶，接着固化、键合、塑封、后固化、切筋成型和打标。老化由筛选计划决定，随后进入终测、外观复核、包装和出货。单个厂房可以把其中几步合并、拆开或外包。可对照 [Amkor 测试服务](https://amkor.com/test-services/) 和 [产品老化案例](https://amkor.com/wp-content/uploads/2021/07/Amkor-Product-Burn-In-Test-Services-Article_EN.pdf)。

「五站演示」是独立的板上芯片例子。裸片贴到电路板，金线连到板上，再局部滴胶保护、压合探针测试。通过厂区进特写时保留工单，点「厂区总览」即可返回。不要把板上滴胶等同于引线框架的转移模塑。

## 一次换线谁负责

1. 班长收到换线工单，技术员发现 DB-02 的工装和当前产品不匹配，挂起批次。
2. EE 查报警、版本与保养履历。需要厂商支援时由 EE 接洽现场服务工程师，访客经过授权与入区手续。
3. EE 复核标定，PE 检查首件。QA 核实影响范围与隔离记录。产品偏移品即使设备恢复也不能直接回到良品中。
4. YE 按站点、机台和分档对比，TE 复核测试接触。值班主管选择跟进方案，注明下一班责任人与时间并向制造经理汇报。

这里按工艺、整合、设备、良率与质量职能分工。不同公司的 PE 和 PIE 缩写、签核权和汇报关系可能不同。参考 [日月光工程岗位](https://asekh.aseglobal.com/about-us/join-us.html) 与 [智慧工厂](https://www.aseglobal.com/csr/sustainability-governance/smart-factory)。

## 把三组数字分开

- 含老化的示例订单从 1,000 个位置开始，终测投入 962 颗，首次通过 950 颗。首过率是 950 ÷ 962，约 98.75%。从晶圆位置到出货的总产出率是 95.0%。
- 常规示例订单跳过老化，终测投入 965 颗、通过 953 颗。两条路线故意设置了不同的筛选损失。出货量差异不能用来证明省略筛选更好。
- 「成品测试」中的接触复核是两组各 400 颗的教学试验。首过率从 97% 变为 98.5%，提高 1.5 个百分点。它不修改当前工单，仍需更多批次确认因果。

## 实机资料索引

| 区域 | 可以核对的设备 |
| --- | --- |
| 晶圆测试与减薄 | [ACCRETECH AP3000 探针台](https://www.accretech.com/en/product/semicon/semi/probe_semi/probingmachine_ap3000ap3000e.html) · [DISCO DFG8540 背磨机](https://www.disco.co.jp/jp/products/grinder/dfg8540.html) |
| 固晶与键合 | [Besi Datacon 2200 evo plus](https://www.besi.com/products-technology/product-details/product/datacon-2200-evo-plus/) · [K&S RAPID 球焊机](https://www.kns.com/products-services/products/ball-bonder/rapid) |
| 塑封与成型 | [TOWA 模塑设备](https://www.towajapan.co.jp/en/products/molding/) · [Besi Fico Trim & Form](https://www.besi.com/products-technology/product-details/productgroup/packaging/) |
| 老化与终测 | [ESPEC 老化箱](https://www.espec.co.jp/english/products/measure-semicon/rbc/) · [Advantest T2000](https://www.advantest.com/en/products/semiconductor-test-system/soc/t2000/) |

实际厂区的门禁、无尘服、风淋、维护隔离和质量放行以所在工厂规程为准。动画不提供实机操作参数。
