// Run with "node tools/pack-relay.mjs" from the project root.
// No network, build dependencies or browser runtime needed to produce the distributable.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { Script } from 'node:vm';
import { extname } from 'node:path';
import assert from 'node:assert/strict';

const entry = new URL('../relay/index.html', import.meta.url);
const published = process.argv.includes('--public');
const output = new URL(published?'../dist/index.html':'../曼波封测厂仿真和数字孪生.html', import.meta.url);
const readSource=file=>readFileSync(file,'utf8').replace(/\r\n?/g,'\n');
const license = readSource(new URL('vendor/LICENSE-three.txt', entry)).trim();
const markup = readSource(entry);
const scriptFiles = [], styleFiles = [], images = new Map();
const mimeTypes = {
  '.png':'image/png', '.svg':'image/svg+xml', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp'
};

function local(path,base) {
  const file = new URL(path,base);
  assert(file.protocol==='file:' && file.href.startsWith(new URL('../',entry).href), 'Expected a local project file: '+path);
  return file;
}

function embedImage(path, base) {
  if (path.startsWith('data:') || path.startsWith('#')) return path;
  const file = local(path,base);
  const mime = mimeTypes[extname(file.pathname).toLowerCase()];
  assert(mime,'Unsupported image: '+path);
  if(!images.has(file.href)){
    const bytes=mime==='image/svg+xml'?Buffer.from(readSource(file)):readFileSync(file);
    assert(bytes.length>0,'Empty image: '+path);
    const url='data:'+mime+';base64,'+bytes.toString('base64');
    images.set(file.href,url);
  }
  return images.get(file.href);
}

function embedStyle(path) {
  const file=local(path,entry);
  let css=readSource(file);
  assert(!/<\/style|@import\b/i.test(css),'Stylesheet requires manual bundling: '+path);
  css=css.replace(/\burl\(\s*(["']?)([^"')]+)\1\s*\)/gi,(_,quote,ref)=>'url("'+embedImage(ref.trim(),file)+'")');
  styleFiles.push(path);
  return '<style>\n'+css+'\n</style>';
}

function embedScript(path) {
  const file=local(path,entry);
  let code=readSource(file);
  // Also cover HTML fragments and expressions in UI code. Resolve these paths
  // relative to index.html, the document context used by the browser.
  code=code.replace(/\.\.\/assets\/[\w./-]+\.(?:svg|png|jpe?g|webp)\b/gi,ref=>embedImage(ref,entry));
  assert(!/\.\.\/assets\//.test(code),'Unresolved dynamic asset in '+path);
  code=code.replace(/<\/script/gi,match=>'<\\/'+match.slice(2));
  scriptFiles.push(path);
  return '<script>\n'+code+'\n</script>';
}

// Keep the exact order and placement of the entry page's blocking scripts.
// Explicit callbacks prevent $ characters in minified code being interpreted
// as replacement directives.
assert(license.includes('MIT License') && !license.includes('-->'),'Invalid Three.js license');
const html=markup
  .replace(/<meta\s+charset="utf-8">/i,meta=>meta+'\n<meta name="release-channel" content="'+(published?'public':'local')+'">\n<!--\n'+license+'\n-->')
  .replace(/<link\s+rel="stylesheet"\s+href="([^"]+)"\s*\/?>/gi,(_,path)=>embedStyle(path))
  .replace(/(<link\s+rel="icon"\s+href="|<img\b[^>]*?\bsrc=")([^"]+)"/gi,
    (_,prefix,path)=>prefix+embedImage(path,entry)+'"')
  .replace(/<script\s+src="([^"]+)"\s*>\s*<\/script>/gi,(_,path)=>embedScript(path));

const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)];
assert(scripts.length===scriptFiles.length && scripts.length>0,'Unexpected script count');
for(let i=0;i<scripts.length;i++)new Script(scripts[i][1],{filename:scriptFiles[i]});
// SVG animation styles inside script templates are not document stylesheets.
const staticMarkup=html.replace(/<script>[\s\S]*?<\/script>/gi,'');
assert((staticMarkup.match(/<style>/gi)??[]).length===styleFiles.length && styleFiles.length>0,'Unexpected stylesheet count');
assert(!/<script[^>]+\bsrc=|<link[^>]+rel="stylesheet"|<img\b[^>]*?\bsrc="(?!data:)|\.\.\/assets\/|\uFFFD/i.test(html),'Unresolved resource or invalid text in output');
assert(html.includes(license),'Missing Three.js license');
assert(html.slice(0,1024).includes('<meta charset="utf-8">'),'Charset must be in the first kilobyte');
for(const path of ['logo.svg','xiaoxin.png','happy.png']){
  const embedded=images.get(new URL('../assets/'+path,entry).href);
  assert(embedded && html.includes(embedded),'Missing embedded image: '+path);
}
assert(!/data:audio\/wav;base64,[a-z0-9+/]{30}/i.test(html),'Unexpected recording');
const guide=JSON.parse(readSource(new URL('narrator-pack.js',entry)).trim().slice('window.FACTORY_LINES='.length,-1));
const dialogue=JSON.parse(readSource(new URL('dialogue-pack.js',entry)).trim().slice('window.WALK_LINES='.length,-1));
const voices=Object.values(dialogue);
assert(voices.length===20 && voices.every(v=>v.text&&v.duration>0&&v.levels.length&&html.includes(v.url)));
const count=Object.keys(guide).length;
assert(count>=38 && Object.values(guide).every(v=>v.text&&v.duration>0&&v.levels.length&&html.includes(v.url)));
assert.equal((html.match(/data:audio\/mpeg;base64,[a-z0-9+/]{30}/gi)??[]).length,7+count+voices.length,'Missing MamboTTS or MamboAudio');
if(published){
  assert(!/voice-local\.js|[A-Z]:[\\/]Users[\\/]|[A-Z]:[\\/]Tool[\\/]/i.test(html),'Local-only resource in public release');
  mkdirSync(new URL('.',output),{recursive:true});
  writeFileSync(new URL('.nojekyll',output),'');
}
assert(!/(?:mambo|bond)-voice\/\w+\.wav|voice\/reference\.mp3|试听样本/.test(html),'Check speech assets before release');
writeFileSync(output,html,'utf8');
// Existing desktop shortcuts point to the previous offline build.
if(!published)writeFileSync(new URL('../曼波封测厂网页交互动画.html',import.meta.url),html,'utf8');
console.log((published?'dist/index.html':'曼波封测厂仿真和数字孪生.html')+' · '+Buffer.byteLength(html)+' bytes · '+scripts.length+' scripts parsed · '+styleFiles.length+' styles · '+images.size+' images · '+count+' guide + '+voices.length+' dialogue + 7 MP3 · MIT license included');
