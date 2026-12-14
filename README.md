# 小芯接力站 · 曼波的芯片封测实验室

> “曼波，三颗芯片都贴偏了，先加胶吗？”<br>
> “等一下！三颗都往右偏，刚才是不是换过吸嘴？”

从一整片晶圆出发，跟着五个工位把一颗裸片装上电路板。你可以转动固晶机、给操作员下指令，也可以拿着一张异常记录，判断该请谁接手。

**[在线体验](https://cheater6277.github.io/mambo-chip-lab/)** · [直达固晶机](https://cheater6277.github.io/mambo-chip-lab/#bonding) · [曼波剧场](https://cheater6277.github.io/mambo-chip-lab/#mambo) · **[下载单文件版](https://raw.githubusercontent.com/Cheater6277/mambo-chip-lab/main/dist/index.html)** · [服务器部署](deploy/README.md) · [标定与术语](relay/标定与术语依据.md) · [设备资料](relay/设备依据-四站.md)

![五个工位用一条线路连接，裸片从切割、固晶、键合、包封走到电气测试](docs/campus.png)

## 第一次进厂，从这里开始

直接打开[在线工序地图](https://cheater6277.github.io/mambo-chip-lab/)，或用桌面浏览器打开 [dist/index.html](dist/index.html) 的本地副本。如果 GitHub 显示源码，点文件右上角的 **Download raw file**，保存为 `index.html` 再双击。3D 场景需要 WebGL，首次点击播放后可以听到声音。动画和图解离线可用，查看厂商原文需要联网。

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

术语手册有 **44 个词条**。从 Carry（入料载具）、Material（被贴物料）查到像素当量、工具偏置、力控标定。读到 CoC 时，先看上下文指向 Chip on Carrier 还是 Chip on Chip。

本课沿用一条板上芯片（COB）教学路线。设备内部布局、时间、信号和阈值经过简化。图中的直排库为演示机构，厂商资料用于对照。现场流程、洁净区着装及设备操作应遵循所在工厂的规范。本项目不连接生产设备。

## 曼波剧场 · 今天谁带班？

![曼波偷笑，小芯操作，薄荷比耶，麦穗踏步，紫苏摇摆，桃乐欢呼](docs/crew.png)

点右上角「曼波剧场」，试试 **曼波摇摆** 的收拳和展臂，或让麦穗踏着 **哈吉米步** 拉长最后一拍。点角色会换动作，可以暂停、旋转，拖动时间轴看嘴型。选好带班人再点「去固晶」，她就会换上无尘服到机台旁。报警时，演出让位给现场观察。

演出节奏参考 B 站的[曼波全身舞](https://www.bilibili.com/video/BV1X84y197B2/)、[东海帝王蜂蜜歌](https://www.bilibili.com/video/BV1hK4y1d7vn/)和[排序演示](https://www.bilibili.com/video/BV1AbWb6JE8w/)，交互灵感来自[排序小剧场](https://sort.umasort.top/?algo=free&n=6&a=3.6.2.5.4.1)。角色用三维几何、关节和动态表情绘制。

### 听声辨工序

在线版和离线版都内置七段曼波 MP3，点击播放就能听。试试在固晶站对比正常贴装和真空泄漏。贴装成功时听到「曼波欧耶」，泄漏时听到「我嘞个豆」，再看真空曲线，找到吸嘴没能抓稳芯片的时刻。角色的嘴型跟着录音音量变化，设备动作另有拟音。

| 文件名 | 出场示例 |
| --- | --- |
| 曼波.mp3 | 出发、换嘴、取料 |
| 曼波欧耶.mp3 | 贴装、测试通过 |
| 曼波傻笑.mp3 | 星形划胶、接力收尾 |
| 曼波wow.mp3 | 对位、视觉观察 |
| 曼波duang.mp3 | 点胶、压合 |
| 曼波我嘞个豆.mp3 | 九点复核、真空泄漏 |
| 曼波啊米诺斯.mp3 | 吸嘴不匹配、电磁阀异常 |

<details>
<summary>维护者如何更新内置录音</summary>

确认拥有录音的使用和分发权限后，将七段 MP3 按上表命名并放入同一目录。安装 Node.js 和 FFmpeg，在项目根目录执行下列命令，将引号中的示例路径替换为素材目录。

```sh
node tools/build-speech.cjs "/path/to/MamboAudio"
node tools/pack-relay.mjs --public
node deploy/check.mjs
node tools/pack-relay.mjs
```

第一条命令生成 [内置声库](relay/voice-pack.js)，包含 MP3 数据和驱动口型的音量信息。带 `--public` 时输出 `dist/index.html`，不带参数时输出 `小芯接力站.html`。两种构建使用同一份声库。常规构建直接读取仓库中的声库，无需 FFmpeg 或原始 MP3 文件。
</details>

## 部署与开发

最简单的发布方式是把 **`dist/` 里的文件**复制到静态网站目录。可用站点根路径或项目子路径，无需后端或 CDN。网址末尾加 `#bonding` 直达固晶，`#mambo` 直达剧场。[部署手册](deploy/README.md)包含 GitHub Pages、Nginx、Docker Compose、静态托管和回退步骤。

修改源码后，使用 Node.js 22 或更新版本执行以下命令。基础构建和检查不需要安装 npm 包。

```sh
node tools/pack-relay.mjs --public
node deploy/check.mjs
node tools/test-relay.cjs
node tools/test-scores.cjs
node deploy/check.mjs --serve
```

打开 [本机预览](http://127.0.0.1:4173/mambo-chip-lab/)，按 Ctrl+C 结束。角色和手臂接触测试使用可选的离线绘图依赖。

```sh
npm ci --prefix tools/mambo-export
node tools/test-mambo.cjs
node tools/test-operator.cjs
```

- **改工艺**　从 [固晶计算模型](relay/model.js)、[工位机构](relay/bond.js) 和 [其他四站](relay/other-stages.js) 开始。调整动作后检查正播、倒拖和异常复位。
- **改演出**　[角色与服装](relay/cast.js)、[面部与节奏](relay/mambo.js)、[现场调度](relay/bond-director.js) 和 [声音事件](relay/voice-data.js) 分开维护。
- **补课程**　[图解与交接单](relay/evidence.js) 和 [术语手册](relay/handbook.js) 保存技术内容与原始资料链接。[海报工作台](tools/relay-review/posters.html) 和 [角色合影](tools/relay-review/team.html) 可在本地重新渲染本页插图。

Three.js 及 RoundedBoxGeometry 使用 [MIT 许可](relay/vendor/LICENSE-three.txt)。设备名称、作品名称和角色相关权益归各自权利人。本项目为非官方教学演示，与设备厂商及原作方无隶属关系。
