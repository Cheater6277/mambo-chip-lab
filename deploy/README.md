# 曼波值班手册 · 发布曼波封测厂仿真和数字孪生

## 线上成品

[打开跟班进厂](https://cheater6277.github.io/mambo-chip-lab/) · [直接进入固晶工位](https://cheater6277.github.io/mambo-chip-lab/#bonding) · [试听剧场音效](https://cheater6277.github.io/mambo-chip-lab/#mambo)

![曼波在侧台操作固晶机，右下角为针尖划胶特写](../docs/bonder.png)

<img src="../assets/happy.png" width="86" align="right" alt="穿无尘服的小芯举拳欢呼">

> “曼波，准备好了吗？” “欧耶！” 链接末尾加上 `#bonding`，大家就在固晶机旁集合。

网页、Three.js、图片、样式、20 句现场对白、38 句曼波中文解说和 7 段原声 都在 `dist/index.html` 里。点击播放即可听到角色配音和设备拟音。服务器只负责送出静态文件，无需数据库、Node 服务或音频接口。

[静态托管](#静态空间或对象存储) · [GitHub Pages](#github-pages) · [Docker Compose](#docker-compose) · [Nginx](#已有-nginx-服务器) · [检查与回退](#上线验收与回退)

## 先在本机试一圈

仓库已附公开版，下载后可以直接打开 `dist/index.html`。要测试服务器路径，建议用 Node.js 22 或更新版本，从**仓库根目录**执行以下命令。无需安装 npm 包。

```sh
node deploy/check.mjs --serve
```

打开 [跟班进厂](http://127.0.0.1:4173/) 和 [子目录下的固晶机](http://127.0.0.1:4173/mambo-chip-lab/#bonding)。两个地址应该都能显示 3D 场景。点播放，切换一次工位，再刷新页面。按 Ctrl+C 停止预览。端口被占用时可以指定 `--serve 4174`。

改过源码时，先停止预览，再重新构建和检查。

```sh
node tools/pack-relay.mjs --public
node deploy/check.mjs
```

检查脚本会核对公开标记、文件清单和内联资源，确认 20 句对白、38 句解说的口型帧、时长及 7 段短声效都完整，并检查音频唯一性，再临时启动本机服务测试两种路径。它会输出 SHA-256，便于对照发布版本。单独保留同级的 `dist/` 和 `deploy/` 就能运行检查。浏览器里的动画、声音和交互仍需实际体验。

**只发布 `dist/` 里面的 `index.html` 和空文件 `.nojekyll`。** 无需另传音频。直接运行 `node tools/pack-relay.mjs` 会在仓库根目录生成 `曼波封测厂仿真和数字孪生.html`，与部署版使用同一份内置声库，并同时更新旧文件名以兼容已有快捷方式。需要更换录音时，请先确认使用与分发权限，再按[维护说明](../README.md#听声辨工序)更新声库。

## 选一种部署方式

### 静态空间或对象存储

1. 将 `dist/` 的内容上传到网站根目录或独立目录，例如 `/lab/`。若平台可从源码构建，构建命令填 `node tools/pack-relay.mjs --public && node deploy/check.mjs`，输出目录填 `dist`。
2. 设置默认文档为 `index.html`，响应类型为 `text/html; charset=utf-8`。建议启用 HTTPS、gzip 或 Brotli，允许浏览器重新验证首页缓存。
3. 分享 `https://example.com/lab/#bonding` 或 `https://example.com/lab/#twin/glue`。工位由浏览器读取网址中的 `#` 片段，服务器无需把其他路径改写为首页。

| 地图 | 切割 | 固晶 | 引线键合 | 包封 | 测试 |
| --- | --- | --- | --- | --- | --- |
| `#campus` | `#dicing` | `#bonding` | `#wire` | `#encap` | `#test` |

### GitHub Pages

发布仓库和启用 Pages 是两个独立操作。GitHub 的[分支发布设置](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)可选分支根目录或 `/docs`。这里使用单独的 `gh-pages` 分支，只发布已经提交的 `dist/`。

1. 在自己的仓库中确认 `origin` 指向正确地址、`gh-pages` 没有其他用途，且要发布的版本已提交。以下命令需要 [git subtree](https://github.com/git/git/blob/master/contrib/subtree/git-subtree.adoc)。`git status` 若列出变动，请先核对并提交公开构建。最后一条命令会向远端推送。

   ```sh
   node deploy/check.mjs
   git status --short -- dist
   git subtree push --prefix dist origin gh-pages
   ```

2. 在仓库进入 **Settings → Pages**。选择 **Deploy from a branch → gh-pages → / (root) → Save**。保留分支根目录中的 [`.nojekyll`](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)，以原样提供 HTML。
3. 等发布完成，再打开 Pages 显示的地址。项目网址通常为 `https://你的账号.github.io/mambo-chip-lab/#bonding`。更新时重新执行第 1 步即可。

### Docker Compose

主机需有 Docker 和 Compose v2。[compose.yaml](compose.yaml) 使用 [Nginx 官方镜像](https://hub.docker.com/_/nginx)，只读挂载单个公开网页和配置文件。没有镜像构建步骤，项目目录不会作为构建上下文发送。

```sh
node deploy/check.mjs
docker compose -f deploy/compose.yaml config
docker compose -f deploy/compose.yaml up -d
docker compose -f deploy/compose.yaml exec web nginx -t
node deploy/check.mjs --url http://127.0.0.1:8080/mambo-chip-lab/
```

访问 [本机首页](http://127.0.0.1:8080/) 或 [固晶工位](http://127.0.0.1:8080/mambo-chip-lab/#bonding)。容器[绑定到主机回环地址](https://docs.docker.com/engine/network/port-publishing/)。对外发布时可让现有 HTTPS 反向代理转发到 `127.0.0.1:8080`，保留 `/mambo-chip-lab/` 前缀或将自定前缀映射到 `/`。

更新网页或配置后，用 `docker compose -f deploy/compose.yaml up -d --force-recreate` [重新创建容器](https://docs.docker.com/reference/cli/docker/compose/up/)，使新文件重新挂载。停止并移除本项目容器用 `docker compose -f deploy/compose.yaml down`。

### 已有 Nginx 服务器

将公开的 `index.html` 放在 `/srv/mambo-chip-lab/index.html` 并允许 Nginx 读取。按服务器用途二选一。

- **已有 HTTPS 站点**。只想增加 `/lab/` 时，在现有 `server` 中加入下面三个精确匹配的规则，保留原首页和其他应用。[`try_files`](https://nginx.org/en/docs/http/ngx_http_core_module.html#try_files) 读取指定文件，文件缺失时返回 404。

```nginx
location = /lab { return 308 /lab/$is_args$args; }
location = /lab/ {
    root /srv/mambo-chip-lab;
    try_files /index.html =404;
}
location = /lab/index.html {
    root /srv/mambo-chip-lab;
    try_files /index.html =404;
}
```

- **独立站点**。将 [nginx.conf](nginx.conf) 作为一整个 `server` 块放在 `http` 内，例如由主配置引入的 `conf.d/mambo-chip-lab.conf`。它同时处理 `/` 与 `/mambo-chip-lab/`。在同机 HTTPS 代理后运行时，把 `listen 8080;` 改为 `listen 127.0.0.1:8080;`。如需自定义子目录，修改三条 `location` 和重定向目标，保留磁盘目录设置。

执行 [`nginx -t`](https://nginx.org/en/docs/switches.html) 检查配置，成功后按主机的服务管理方式重载 Nginx。

## 上线验收与回退

在保存有同版 `dist/` 的电脑上，把下面的网址换成真实发布地址。

```sh
node deploy/check.mjs --url https://example.com/lab/
```

脚本用 GET 读取指定入口并跟随重定向，核对 HTTP 200、HTML 类型和解压后的文件摘要。浏览器中再打开 `#bonding`，观察整机、动作特写和一次异常响应。最后用手机横屏试一次。

要逐段核对语音，可在桌面版 Edge 或 Chrome 打开[音轨自检](https://cheater6277.github.io/mambo-chip-lab/?soundcheck=1#mambo)，或在自己的站点入口加上 `?soundcheck=1#mambo`。点「欠欠偷笑」，再切到固晶工位，选择「排障 → 第九点误识别 → 重看反应」。底部显示当前录音的采样峰值，以及检测到人声信号的动画帧中，有多少帧给出了张口指令。辅音和换气时可以闭嘴。这个读数用于发现整段静音或口型缺失，不能测量扬声器延迟。

自检只读取当前页面正在播放的角色音轨，不使用麦克风，不上传数据。删除 `?soundcheck=1` 并重新打开页面即可关闭。普通访问不启用检测。

| 现象 | 排查办法 |
| --- | --- |
| 链接 404 | 确认目录末尾有 `/`，`index.html` 就在该目录下。检查是否多套了一层 `dist/`。 |
| 摘要不符 | 对比构建版本，检查缓存、平台自动改写 HTML、换行符转换及代理路径。 |
| 有页面却没动画 | 检查 WebGL、硬件加速和浏览器控制台。单文件使用内联脚本和样式，若内容安全策略拦截，请在独立站点针对该构建配置相应哈希。 |
| 角色没有声音 | 先点击播放，检查页面音效开关和浏览器标签页是否静音。再用 `--url` 对照服务器与本地摘要，排除缓存旧版的情况。 |

更新前请在公开目录之外保存上一个通过检查的 `dist/`。回退时重新发布这两个文件。若用 Pages，将两份旧文件作为新提交恢复，再按上面的分支发布流程更新。
