// Verify the publishable artifact, then smoke-test it behind two base paths.
// Requests never map to arbitrary filesystem paths. No npm installation.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { lstatSync, readdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { once } from 'node:events';

const dist = new URL('../dist/', import.meta.url);
const prefix = '/mambo-chip-lab/';
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

function readPublicPage() {
  assert(lstatSync(new URL('../dist', import.meta.url), {throwIfNoEntry: false})?.isDirectory(),
    '未找到独立的 dist 目录，请先运行 node tools/pack-relay.mjs --public');
  const files = readdirSync(dist).sort();
  assert.deepEqual(files, ['.nojekyll', 'index.html'], 'dist 中只能有公开入口和空白 .nojekyll');
  for (const name of files) {
    const info = lstatSync(new URL(name, dist));
    assert(info.isFile(), '拒绝发布链接或目录 ' + name);
    if (name === '.nojekyll') assert.equal(info.size, 0, '.nojekyll 应为空文件');
  }
  const bytes = readFileSync(new URL('index.html', dist));
  const html = bytes.toString('utf8');
  // Guard against accidentally deploying the local single-file build.
  assert(/<meta\s+name=["']release-channel["']\s+content=["']public["']/i.test(html),
    '缺少公开版标记，请重新生成公开构建');
  // The synthesizer constructs data URLs at runtime, so the bare prefix is valid.
  assert(!/data:audio\/[\w.+-]+(?:;[^,]{0,60})?,[a-z0-9+/]{30}|(?:mambo-voice|bond-voice|voice)\/[\w.-]+\.(?:mp3|wav)|voice-local\.js/i.test(html),
    '页面仍引用录音文件，请核对公开版的配音来源');
  assert(!/file:\/\/\/|[A-Z]:[\\/](?:Users|Tool|Codexproj)[\\/]/i.test(html), '发现本地绝对路径');
  assert(html.includes('MIT License') && html.includes('THREE'), '缺少 Three.js 或许可证声明');
  assert(html.includes('hashchange') && html.includes('bonding'), '缺少工位路由');
  const body = html.replace(/<script>[^]*?<\/script>/gi, '');
  assert(!/<base\b|<script\b[^>]*\bsrc\s*=|<link\b[^>]*\bhref\s*=\s*["'](?!data:)|<(?:img|audio|video|source)\b[^>]*\bsrc\s*=\s*["'](?!data:)/i.test(body),
    '静态页面引用了外部文件或指定了固定的 base');
  for (const [,css] of body.matchAll(/<style>([^]*?)<\/style>/gi)) {
    assert(!/@import\b|url\((?!\s*["']?(?:data:|#))/i.test(css), '样式使用了非内联资源');
  }
  return bytes;
}

function preview(bytes) {
  const paths = new Set(['/', '/index.html', prefix, prefix+'index.html']);
  return createServer((req, res) => {
    const [path, query] = req.url.split(/\?(.*)/s);
    if (!['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    } else if (path === prefix.slice(0, -1)) {
      res.writeHead(308, { Location: prefix + (query ? '?' + query : '') }).end();
    } else if (paths.has(path)) {
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Length': bytes.length,
        'Cache-Control': 'no-cache',
        'X-Content-Type-Options': 'nosniff'
      }).end(req.method === 'HEAD' ? undefined : bytes);
    } else {
      res.writeHead(404).end();
    }
  });
}

async function checkEntry(url, digest) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) });
  assert.equal(response.status, 200, '入口返回状态码有误');
  assert(/^text\/html\b/i.test(response.headers.get('content-type')), '入口未以 text/html 返回');
  const bytes = Buffer.from(await response.arrayBuffer());
  assert.equal(hash(bytes), digest, '网页内容与 dist/index.html 不一致，请检查路径、缓存或平台转写');
}

async function run() {
  const [mode, value, ...extra] = process.argv.slice(2);
  assert(!extra.length && (!mode || mode === '--serve' || (mode === '--url' && value)),
    '用法 node deploy/check.mjs [--serve [端口] | --url 完整网址]');
  const bytes = readPublicPage(), digest = hash(bytes);
  console.log('公开构建', bytes.length, 'bytes · SHA-256', digest);
  if (mode === '--url') {
    const url = new URL(value);
    assert(['http:', 'https:'].includes(url.protocol) && !url.username && !url.password,
      '请输入无账户信息的 HTTP 或 HTTPS 地址');
    await checkEntry(url, digest);
    console.log('通过 · 服务器返回了与本地公开版相同的 HTML');
    return;
  }
  const port = mode === '--serve' ? Number(value || 4173) : 0;
  assert(Number.isInteger(port) && port >= 0 && port < 65536, '无效端口');
  const server = preview(bytes);
  server.listen(port, '127.0.0.1');
  await once(server, 'listening');
  const origin = 'http://127.0.0.1:' + server.address().port;
  let keep = false;
  try {
    for (const base of ['/', prefix]) {
      await checkEntry(origin + base + '#bonding', digest);
      await checkEntry(origin + base + 'index.html?preview=1', digest);
      const head = await fetch(origin + base, {method:'HEAD'});
      assert.equal(head.status, 200);
      assert.equal(Number(head.headers.get('content-length')), bytes.length);
      assert.equal((await fetch(origin + base + 'missing.txt')).status, 404);
    }
    const redir = await fetch(origin + prefix.slice(0,-1) + '?v=1', {redirect:'manual'});
    assert.equal(redir.status, 308);
    assert.equal(redir.headers.get('location'), prefix + '?v=1');
    console.log('通过 · 根目录、项目子目录、查询参数、HEAD、308、404');
    keep = mode === '--serve';
    if (keep) console.log('本机预览', origin + '/', origin + prefix + '#bonding', '· 按 Ctrl+C 停止');
  } finally {
    if (!keep) server.close();
  }
}

run().catch(error => {
  console.error('部署检查未通过', error.message);
  process.exitCode = 1;
});
