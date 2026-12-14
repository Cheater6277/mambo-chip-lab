// Seven original electronic gestures. The distributable needs no media server.
// A local build can install a user's MP3 pack before the score is created.
const MAMBO_BANK=(()=>{
  'use strict';
  const files={mambo:'曼波.mp3',yay:'曼波欧耶.mp3',laugh:'曼波傻笑.mp3',wow:'曼波wow.mp3',
    duang:'曼波duang.mp3',dou:'曼波我嘞个豆.mp3',aminos:'曼波啊米诺斯.mp3'};
  const words={mambo:'曼波！',yay:'欧耶！',laugh:'嘿嘿嘿～',wow:'哇哦！',duang:'Duang！',dou:'我嘞个豆！',aminos:'啊米诺斯！'};
  const keys=Object.keys(files),fps=30;
  // The event key remains distinct for the director and diagnostics.
  const cues={
    haji:'yay',ah:'dou',go:'mambo',take:'duang',check:'wow',cut:'duang',hold:'yay',
    send:'mambo',coat:'duang',test:'yay',trill:'laugh',reference:'laugh',
    swap:'mambo',dot:'duang',trace:'laugh',pick:'mambo',press:'duang',stop:'aminos',
    retry:'mambo',vision:'wow',leak:'dou',skew:'aminos',dry:'dou',mark:'wow',
    mismatch:'aminos',stuck:'duang',ninth:'dou',pitch:'duang',force:'dou',bend:'duang',
    glare:'wow',pin:'duang',valve:'aminos',flow:'dou'
  };
  const bank={source:'芯片拟声',files,keys,fps,cues,urls:{},levels:{},lengths:{},starts:{},volumes:{},labels:{}};
  function base64(bytes){
    let bits='';
    for(let i=0;i<bytes.length;i+=8192)bits+=String.fromCharCode(...bytes.subarray(i,i+8192));
    return btoa(bits);
  }
  // One envelope implementation for typed PCM from JS, FFmpeg and Web Audio.
  // Skip lead-in silence without editing the original compressed waveform.
  function analyze(samples,rate){
    const frames=[];
    for(let i=0;i<Math.ceil(samples.length*fps/rate);i++){
      const lo=Math.floor(i*rate/fps),hi=Math.min(samples.length,Math.floor((i+1)*rate/fps));
      let sum=0;
      for(let j=lo;j<hi;j++)sum+=samples[j]*samples[j];
      frames.push(Math.sqrt(sum/Math.max(1,hi-lo)));
    }
    const norm=[...frames].sort((a,b)=>a-b)[Math.floor(frames.length*.91)];
    if(!Number.isFinite(norm)||norm<.003)throw Error('音频过轻或没有声音');
    const active=frames.filter(n=>n>.15*norm);
    const rms=Math.sqrt(active.reduce((n,v)=>n+v*v,0)/active.length);
    const lo=Math.max(0,frames.findIndex(n=>n>norm*.045)-1);
    let hi=frames.length;
    while(hi>lo&&frames[hi-1]<norm*.025)hi--;
    hi=Math.min(frames.length,hi+2);
    const levels=frames.slice(lo,hi).map((r,i)=>Math.min(100,Math.round((r*.76+(frames[lo+i+1]||0)*.24)/norm*96)));
    return {start:lo/fps,duration:Math.min(hi/fps,samples.length/rate)-lo/fps,
      volume:Math.min(.98,.091/rms),levels};
  }
  function recording(bytes,samples,rate){
    if(samples.length/rate<.08||samples.length/rate>6)throw Error('请使用 0.08 到 6 秒的短音效');
    return {url:'data:audio/mpeg;base64,'+base64(bytes),...analyze(samples,rate)};
  }
  // [onset, length, pitch start, pitch end, timbre]. Pitch bends, a tuned
  // overtone and short plucked attacks give the chimes their own silhouettes.
  const motifs={
    mambo:['啵啵！',[[0,.19,370,587,.4],[.18,.32,466,311,.63]]],
    yay:['耶～♪',[[0,.21,392,523,.2],[.16,.17,523,659,.25],[.29,.34,784,880,.33]]],
    laugh:['嘻嘻嘻～',[[0,.088,745,605,.65],[.1,.09,678,540,.55],[.23,.109,783,545,.69],
      [.32,.12,755,498,.57],[.51,.144,880,492,.7],[.63,.2,690,392,.63]]],
    wow:['哇哦！',[[0,.31,294,890,.31],[.24,.41,784,392,.16]]],
    duang:['嘟昂！',[[0,.19,226,72,.73],[.029,.53,785,270,.84]]],
    dou:['咦？！',[[0,.118,585,379,.37],[.17,.125,462,381,.35],[.29,.30,392,790,.56]]],
    aminos:['咚咚哒！',[[0,.184,622,440,.56],[.203,.14,523,459,.41],[.35,.12,440,328,.44],[.50,.26,367,208,.52]]]
  };
  function chime([label,notes]){
    const rate=16000,tau=2*Math.PI,count=Math.ceil(rate*(Math.max(...notes.map(n=>n[0]+n[1]))+.04));
    const samples=new Float32Array(count);
    for(const [at,dur,start,end,color] of notes){
      let angle=0;
      for(let i=0;i<rate*dur;i++){
        const t=i/rate,u=t/dur;
        const pitch=start*(end/start)**(1-(1-u)**2)*(1+.017*Math.sin(48*t));
        angle+=tau*pitch/rate;
        const env=Math.min(1,t/.008)*(1-u**2)*Math.exp(-1.35*u);
        const wave=Math.sin(angle+color*Math.sin(angle*2.004)*Math.exp(-5*t))+.19*Math.sin(2*angle+.36);
        samples[Math.round(rate*at)+i]+=.38*env*wave;
      }
    }
    const data=new Uint8Array(44+count*2),view=new DataView(data.buffer);
    const tag=(i,s)=>data.set([...s].map(c=>c.charCodeAt(0)),i);
    const word=(i,n)=>view.setUint16(i,n,true),dword=(i,n)=>view.setUint32(i,n,true);
    tag(0,'RIFF');dword(4,36+count*2);tag(8,'WAVEfmt ');dword(16,16);word(20,1);word(22,1);
    dword(24,rate);dword(28,rate*2);word(32,2);word(34,16);tag(36,'data');dword(40,count*2);
    samples.forEach((v,i)=>view.setInt16(44+i*2,Math.round(v*32767),true));
    return {label,url:'data:audio/wav;base64,'+base64(data),...analyze(samples,rate)};
  }
  const tones=Object.fromEntries(keys.map(k=>[k,chime(motifs[k])]));
  let bundled={},imported={};
  function refresh(){
    const tracks={...tones,...bundled,...imported},count=Object.keys(imported).length;
    bank.source=count?'本地音效 '+count+'/'+keys.length:bundled.mambo?'MamboAudio':'芯片拟声';
    for(const id of [...keys,...Object.keys(cues)]){
      const k=cues[id]||id,a=tracks[k];
      bank.urls[id]=a.url;bank.levels[id]=a.levels;bank.starts[id]=a.start;
      bank.lengths[id]=a.duration;bank.volumes[id]=a.volume;bank.labels[id]=a.label||words[k];
    }
    return count;
  }
  bank.recording=recording;
  bank.install=tracks=>{bundled=tracks;imported={};refresh()};
  bank.extend=tracks=>{Object.assign(imported,tracks);return refresh()};
  bank.reset=()=>{imported={};refresh()};
  refresh();
  return bank;
})();
