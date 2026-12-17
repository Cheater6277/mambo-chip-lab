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

function checkVoicePack(html) {
  const ids = ['mambo', 'yay', 'laugh', 'wow', 'duang', 'dou', 'aminos'];
  // Inspect the embedded JSON as data. Never execute a script from the build.
  const packs = [...html.matchAll(/\bMAMBO_BANK\.install\(\s*(\{[\s\S]*?\})\s*\);/g)];
  assert.equal(packs.length, 1, '应内置且仅内置一个曼波声库');
  const clips = JSON.parse(packs[0][1]);
  assert.deepEqual(Object.keys(clips).sort(), ids.slice().sort(), '曼波声库的七个声音标识不完整');
  const guide=JSON.parse(html.match(/window\.FACTORY_LINES=(\{[^\n]+\});/)?.[1]??'{}');
  const dialogue=JSON.parse(html.match(/window\.WALK_LINES=(\{[^\n]+\});/)?.[1]??'{}');
  for(const key of 'hello card pass gown shower wind call send loaded dock in out fault hold check fix ok first release done'.split(' ')){
    const d=dialogue[key],id='walk_'+key;
    assert(d?.text&&d.duration>0&&Math.abs(d.levels.length-d.duration*30)<2&&d.levels.some(x=>x>40),key+' 现场对白缺失');
    ids.push(id);clips[id]=d;
  }
  const keys='gate clean store agv probe dice bond wire mold finish burn test ship service lab meeting swap cal glue pick press alarm gel trace force height align inspect cobwire encap boardtest flatpick manual relay0 relay1 relay2 relay3 relay4'.split(' ');
  for(const k of keys){
    const r=guide[k];
    assert(r?.text && r.duration>0 && Math.abs(r.levels.length-r.duration*30)<2 && r.levels.some(x=>x>50),k+' 解说缺失');
  }
  for(const [id,r] of Object.entries(guide)){ids.push('guide_'+id);clips['guide_'+id]=r}
  // The bank's startsWith check uses a literal MP3 prefix without any audio.
  assert.equal((html.match(/data:audio\/(?!mpeg;base64,["'\x60])/gi) || []).length,
    ids.length, '解说与七段音效的总数不符');
  const digests = new Set();
  for (const id of ids) {
    const match = /^data:audio\/mpeg;base64,([A-Za-z0-9+/]+={0,2})$/.exec(clips[id]?.url);
    assert(match, id + ' 必须为内嵌 MP3');
    const bytes = Buffer.from(match[1], 'base64');
    assert(bytes.length > 128 && bytes.toString('base64') === match[1], id + ' 的音频数据不完整');
    // Skip the optional ID3v2 tag, whose size uses seven bits per byte.
    const offset = bytes.toString('ascii', 0, 3) === 'ID3'
      ? 10 + bytes.subarray(6, 10).reduce((size, part) => size * 128 + part, 0) : 0;
    assert(bytes[offset] === 0xff && (bytes[offset + 1] & 0xe6) === 0xe2,
      id + ' 缺少 MP3 帧头');
    digests.add(hash(bytes));
  }
  assert.equal(digests.size, ids.length, '存在重复的音频数据');
}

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
  checkVoicePack(html);
  assert(!/voice-local\.js|["'\x60][^"'\x60<>\s]{0,512}[\\/][^"'\x60<>\s\\/]+\.(?:mp3|wav|ogg|m4a|flac)\b/i.test(html),
    '声库含有外部音频路径或旧版引用');
  assert(!/file:\/\/|(?:^|[^a-z0-9_.-])[a-z]:[\\/]|["'\x60](?:\\\\[a-z0-9_.-]+\\|\/(?:Users|home|mnt|tmp)\/)/i.test(html),
    '发现本地绝对路径');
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
  console.log('通过 · 20 句现场对白、38 段工厂解说和七段独立原声');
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
