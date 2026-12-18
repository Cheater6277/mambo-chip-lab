# 曼波封测厂仿真和数字孪生

> “曼波，设备厂商到了，谁去门岗接？”
> “找栗毛！还有，上一班的老化板别忘了下板复测。”

早上八点，曼波在闸机前掏出工牌。穿好无尘服，转身过风淋，刚走到固晶机旁，红灯亮了。技术员、设备工程师和工艺工程师怎样把这批料接回来？

**[在线体验](https://cheater6277.github.io/mambo-chip-lab/)** · [直达固晶机](https://cheater6277.github.io/mambo-chip-lab/#bonding) · [曼波剧场](https://cheater6277.github.io/mambo-chip-lab/#mambo) · **[下载单文件版](https://raw.githubusercontent.com/Cheater6277/mambo-chip-lab/main/dist/index.html)** · [服务器部署](deploy/README.md) · [标定与术语](relay/标定与术语依据.md) · [设备资料](relay/设备依据-四站.md)

![跟曼波进厂，早班门禁](docs/walk.png)

## 首件保卫战

「曼波，三片的胶量都对了，为什么还不能签？」

打开 [DB-02 点胶](https://cheater6277.github.io/mambo-chip-lab/#twin/glue)，扫描胶路，再换 A06 留样做对照。根据读数派单，拿到回执后把点胶时长调到 **94%**，点 **试跑三片**。三次读数都落在示例范围内，放大十字胶路却会发现末端断胶。再试试 **100%**，对比胶量与胶形，看看这次是否可以交给 QA。

![E31 三片胶量合格，模拟点胶图上的断点仍然阻止签核](docs/twin-challenge.png)

另外两张工程单各有一组对照。在 [WB-04 引线键合](https://cheater6277.github.io/mambo-chip-lab/#twin/wire) 换回基准程序，找出弧高变化来自程序还是焊头零位。在 [FT-03 成品测试](https://cheater6277.github.io/mambo-chip-lab/#twin/test) 对调参考件，判断接触异常跟着参考件走，还是留在测试座。派错单会占用模拟工时，完成后可以回看记录、再试其他故障。

去 [协作地图](https://cheater6277.github.io/mambo-chip-lab/#twin/glue/chain/office) 看办公室如何安排工程试验，研发室怎样保留对照，设备商和胶材厂商各需要哪些记录。打开 **追溯记录** 点选测量事件，核对试片或接触轮次编号、当时的胶筒与针头、程序版本或参考件，再导出三张工程单的 JSON。派单和回执各有时间戳，不会生成额外读数。

![办公室、研发室、封测车间、质量办公室及三家厂外伙伴的协作地图](docs/twin-offices.png)

**当前范围**　工程单使用模拟数据，浏览器允许时按标签页保存。它们与厂区生产批独立，签核只结束本次工程试验。页面不接入生产系统，也不向客户或厂商发送消息。参见 [项目路线图与资料出处](docs/twin-roadmap.md)。

## 一起上早班

打开首页，点 **开始跟拍**。102 秒的故事从门岗开始，经过更衣柜和双门互锁风淋室，跟随 AGV 到 DB-02。蓝盒装着引线框架，橙盒是机台上一批用完的空盒。红灯亮起后，跟着三位值班员看真空曲线、换嘴试吸和首件签核。

选 **亲手操作**，在画面里刷卡、换装、确认风淋、呼叫送料车、确认移载、挂起批次、执行换嘴、签核首件。拖动画面可环看，滚轮可缩放，下一镜恢复跟拍。下方九个章节和进度条都能回看。

**几个值得暂停的瞬间**　1 秒看曼波转身起步，4.3 秒看拇指和食指夹着工牌，读卡器亮绿灯。12 秒看曼波抱着无尘服转身，32 秒看仓管用平板复核批号，70 秒看小芯按下蓝键挂起批次。拖回去时，鞋底、工牌、拉链和按钮都会回到对应的位置。

**听听曼波的反应**　刚见面先来一声「曼波」，闸门打开接上「Duang」。换好衣服偷笑，风淋转圈喊「啊米诺斯」，跟上小车时来一声「哇」。听见「我嘞个豆」就看看 DB-02 的灯，等首件签核、交接完再一起喊「欧耶」。这七段原声都穿插在对白之间。

![复机后，曼波和技术员、EE、PE 当面交接](docs/walk-team.png)

## 再去看全厂

[打开厂区总览](https://cheater6277.github.io/mambo-chip-lab/#factory) 后，可以自由分配模拟工单。跟拍故事用于演示到场顺序与职责，独立于值班簿。镜头采用剖面和时间压缩，角色服饰、报警处置与放行权限均为教学示例。

![曼波封测厂三维全景，沿厂区通道参观门岗、风淋、原料仓、装配、测试和工程区](docs/factory.png)

**[早班值班手册](docs/factory-guide.md)** · [看老化室](https://cheater6277.github.io/mambo-chip-lab/#factory/burn) · [去研发室](https://cheater6277.github.io/mambo-chip-lab/#factory/lab) · [角色动作观察笔记](docs/mambo-study.md)

## 第一次进厂，从这里开始

直接打开[在线封测厂](https://cheater6277.github.io/mambo-chip-lab/)，或用桌面浏览器打开 [dist/index.html](dist/index.html) 的本地副本。如果 GitHub 显示源码，点文件右上角的 **Download raw file**，保存为 `index.html` 再双击。3D 场景需要 WebGL，首次点击播放后可以听到声音。动画和图解离线可用，查看厂商原文需要联网。

1. 在 **厂区总览** 点 **跟班巡厂**，听曼波带你逛 16 处现场。也可以拖动厂区、点击建筑，切换自动引导车和人工推车。
2. 点 **当班任务**，选择常规或指定老化订单。把 DB-02 的换线问题交给设备工程师，复核首件后再生产。别忘了查看上一班留下的 R18 复测任务。
3. 去 **研发室**，给独立工程批选试验胶。去 **成品测试**，比较接触复核前后样本。用 **组织分工** 找责任人，最后从 **值班簿** 导出交接单。刷新页面会重置厂区值班簿。

![曼波在交接看板前和两位值班员对照分站损失，右侧可导出交接记录](docs/shift.png)

## 板上芯片的五站接力

厂区模拟预镀引线框架订单。[五站演示](https://cheater6277.github.io/mambo-chip-lab/#campus)单独展示板上芯片，方便看清同一颗芯片如何固定、接线和保护。

![五站接力](docs/campus.png)

1. **先点「封装入门」**，拆开成品的四层截面，看看裸片怎么固定，焊盘怎么引出，胶又保护了哪里。
2. **用 30 秒看一遍接力**，再试「亲手接力」。把工件交给正确的下一站。留意接完金线以后，哪些位置还需要露在外面。
3. **点击「交接班」**，处理五份模拟记录。选错会收到一条线索。选对会显示需要交给设备、工艺、测试或质量人员的记录，进度只保留在当前页面。

## 让我看看，吸嘴跑哪儿去了？

![曼波穿无尘服站在侧面控制台，画面右下角放大星形划胶的针尖](docs/bonder.png)

进「固晶工位」打开 **逐步确认**。换嘴、点胶、取料、贴装分别等你下指令。用「整机联动」看人和设备的位置，再用「动作特写」跟踪龙门、相机和针尖。拖动旋转，滚轮或双指缩放，左右方向键切换步骤。

| 想搞懂什么 | 在实验室里试一试 | 观察哪里 |
| --- | --- | --- |
| 为什么镜头对准了，针尖还要移？ | 先看标定，再复现「针尖偏置填错」 | 下视相机与工具中心相隔一段距离，比较复拍胶点和目标 |
| 九点拟合成功就一定准吗？ | 把标准片间距改为故意填错的数值 | 对比拟合点和未参与拟合的独立复核点 |
| 换料为什么还要换工具？ | 切换标准裸片、片式电容和光敏裸片，比较蓝膜盘与 Gel-Pak 真空释放托盘 | 看夹头接触区域、顶针和托盘膜的动作 |
| 触针和光学测高各怕什么？ | 换柔性板或高反光板，再切换探头 | 区分接触时板子下挠和光学回波不稳定 |
| 真空建立慢，和完全没吸住有什么差别？ | 在气路里调流量，再到排障区复现泄漏 | 对照阀状态、压力变化和取料时刻 |

**14 种故障情境**配有不同的观察位置、动作和排查线索。报警时点「重看反应」，再看仪表和测量回看。角色的惊呼只提示你注意现场，判断要靠读数。

### 同一道工序，换一台机器会怎样？

点击工位标题下方的 **实机与交接**。在「比实机」里，试着让直排工具库和转塔同时换一次嘴。每站都能查阅厂商资料。

| 工位 | 本课的观察点 | 对照实机 |
| --- | --- | --- |
| 晶圆切割 | 显微对准、切道、移位和清洗 | [DISCO DFD6363](https://www.disco.co.jp/eg/products/dicer/dfd6363.html) |
| 固晶 | 同一组归还、选择、夹紧动作怎样被不同机构实现 | [Besi Datacon 2200 evo plus](https://www.besi.com/products-technology/product-details/product/datacon-2200-evo-plus/) · [Palomar 3880-II](https://www.palomartechnologies.com/product/3880-ii-die-bonder) |
| 引线键合 | 金线球焊的首焊点与楔焊扁带的形状 | [K&S Asterion](https://www.kns.com/products-services/wedge-bonder/asterion) |
| 包封 | 板上局部覆盖和晶圆或面板级压缩成型 | [TOWA CPM](https://www.towajapan.co.jp/en/products/molding/cpm/) |
| 电气测试 | 区分板级探针接触、单颗器件测试与搬运分选 | [Advantest M4841](https://www.advantest.com/en/products/component-test-system/test-handler/m4841/) |

术语手册有 **58 个词条**，新增厂区和电测两章，可从图解直达现场。从 Carry（入料载具）、Material（被贴物料）查到像素当量、工具偏置、力控标定。读到 CoC 时，先看上下文指向 Chip on Carrier 还是 Chip on Chip。

五站演示沿用一条板上芯片（COB）教学路线。设备内部布局、时间、信号和阈值经过简化。图中的直排库为演示机构，厂商资料用于对照。现场流程、洁净区着装及设备操作应遵循所在工厂的规范。本项目不连接生产设备。

## 曼波剧场 · 今天谁带班？

![曼波偷笑，小芯操作，薄荷比耶，麦穗踏步，紫苏摇摆，桃乐欢呼](docs/crew.png)

点右上角「曼波剧场」，试试 **曼波摇摆** 的收拳和展臂，或让麦穗踏着 **哈吉米步** 拉长最后一拍。点角色会换动作，可以暂停、旋转，拖动时间轴看嘴型。选好带班人再点「去固晶」，她就会换上无尘服到机台旁。报警时，演出让位给现场观察。

演出节奏参考 B 站的[曼波全身舞](https://www.bilibili.com/video/BV1X84y197B2/)、[东海帝王蜂蜜歌](https://www.bilibili.com/video/BV1hK4y1d7vn/)和[Minimax 演示](https://www.bilibili.com/video/BV1AbWb6JE8w/)，交互灵感来自[排序小剧场](https://sort.umasort.top/?algo=free&n=6&a=3.6.2.5.4.1)。角色用三维几何、关节和动态表情绘制。

连点舞台角色三下，试试能不能接住「芯片雨」。[动作观察笔记](docs/mambo-study.md)记录了静音观看的片段和角色表现选择。

![曼波剧场的星瞳与芯片雨](docs/prize.png)

### 听声辨工序

两个版本都内置 **20 句早班现场对白**、**38 句 [MamboTTS](https://github.com/Tsukimisaka/MamboTTS) 中文解说** 和 **7 段角色短音效**。讲解会随厂区、工单和固晶配方切换。直接打开网站无需安装语音工具或导入音频。点击声波重听，页面右上角可静音。试试在固晶站对比正常贴装和真空泄漏。贴装成功时听到「曼波欧耶」，泄漏时听到「我嘞个豆」，再看真空曲线，找到吸嘴没能抓稳芯片的时刻。角色的嘴型跟着录音音量变化，设备动作另有拟音。

| 文件名 | 出场示例 |
| --- | --- |
| 曼波.mp3 | 剧场摇摆、纠正后重试 |
| 曼波欧耶.mp3 | 成功欢呼、芯片雨 |
| 曼波傻笑.mp3 | 偷笑、接力收尾 |
| 曼波wow.mp3 | 吐舌比耶、视觉异常 |
| 曼波duang.mp3 | 哈吉米步、测高异常 |
| 曼波我嘞个豆.mp3 | 九点复核、真空泄漏 |
| 曼波啊米诺斯.mp3 | 吸嘴不匹配、电磁阀异常 |

<details>
<summary>维护者如何更新内置录音</summary>

更新中文解说时，先启动本地 MamboTTS 服务，按环境替换路径和端口。生成需要 MamboTTS 自带的 Python 运行时与 FFmpeg。脚本按台词缓存音频。早班对白按角色设置声区和语速，再按句子里的重音和收尾调整音高。厂区解说按讲解内容调整语调，七段录音保留原来的音高。可用 `--verify` 在无声环境下逐段核验。脚本和配音表见 [build-narrator.py](tools/build-narrator.py)。

```sh
python -B -X utf8 tools/build-narrator.py --home E:/Tool/MamboTTS --port 9880
python -B -X utf8 tools/build-narrator.py --verify
python -B -X utf8 tools/build-dialogue.py --home E:/Tool/MamboTTS --port 9880
python -B -X utf8 tools/build-dialogue.py --verify
```

确认拥有录音的使用和分发权限后，将七段 MP3 按上表命名并放入同一目录。安装 Node.js 和 FFmpeg，在项目根目录执行下列命令，将引号中的示例路径替换为素材目录。

```sh
node tools/build-speech.cjs "/path/to/MamboAudio"
node tools/pack-relay.mjs --public
node deploy/check.mjs
node tools/pack-relay.mjs
```

第一条命令生成 [内置声库](relay/voice-pack.js)，包含 MP3 数据和驱动口型的音量信息。带 `--public` 时输出 `dist/index.html`，不带参数时输出 `曼波封测厂仿真和数字孪生.html`。离线版同时写入旧文件名，便于继续使用原有书签。两种构建使用同一份声库。常规构建直接读取仓库中的声库，无需 FFmpeg 或原始 MP3 文件。
</details>

## 部署与开发

最简单的发布方式是把 **`dist/` 里的文件**复制到静态网站目录。可用站点根路径或项目子路径，无需后端或 CDN。网址末尾加 `#bonding` 直达固晶，`#mambo` 直达剧场。[部署手册](deploy/README.md)包含 GitHub Pages、Nginx、Docker Compose、静态托管和回退步骤。

修改源码后，使用 Node.js 22 或更新版本执行以下命令。基础构建和检查不需要安装 npm 包。

```sh
node tools/pack-relay.mjs --public
node deploy/check.mjs
node tools/test-walk.cjs
node tools/test-twin.cjs
node tools/test-factory.cjs
node tools/test-mambo-reveal.cjs
node tools/test-relay.cjs
node tools/test-scores.cjs
node deploy/check.mjs --serve
```

打开 [本机预览](http://127.0.0.1:4173/mambo-chip-lab/)，按 Ctrl+C 结束。角色和手臂接触测试使用可选的离线绘图依赖。

```sh
npm ci --prefix tools/mambo-export
node tools/test-mambo.cjs
node tools/test-operator.cjs
node tools/test-walk-rig.cjs
node tools/test-factory-rig.cjs
```

- **改跟拍**　[时间与走位](relay/walk-plan.js)、[入口](relay/walk-entry.js)、[车间](relay/walk-line.js)、[角色](relay/walk-cast.js)、[分镜](relay/walk-world.js)、[交互](relay/walk.js) 和 [对白生成](tools/build-dialogue.py) 共用时间轴。
- **改厂区**　[岗位与批次](relay/factory-model.js)、[场景](relay/factory-world.js)、[交互](relay/factory.js) 和 [现场拆解](relay/shift-instruments.js) 分开维护。
- **改工艺**　从 [固晶计算模型](relay/model.js)、[工位机构](relay/bond.js) 和 [其他四站](relay/other-stages.js) 开始。调整动作后检查正播、倒拖和异常复位。
- **改演出**　[角色与服装](relay/cast.js)、[面部与节奏](relay/mambo.js)、[现场调度](relay/bond-director.js) 和 [声音事件](relay/voice-data.js) 分开维护。
- **补课程**　[图解与交接单](relay/evidence.js) 和 [术语手册](relay/handbook.js) 保存技术内容与原始资料链接。[海报工作台](tools/relay-review/posters.html) 和 [角色合影](tools/relay-review/team.html) 可在本地重新渲染本页插图。

Three.js 及 RoundedBoxGeometry 使用 [MIT 许可](relay/vendor/LICENSE-three.txt)。设备名称、作品名称和角色相关权益归各自权利人。本项目为非官方教学演示，与设备厂商及原作方无隶属关系。
