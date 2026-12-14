// The following voice-pack.js installs the same seven MP3s in every build.
// Each spoken cue shares its source clip's onset, volume and 30 Hz envelope.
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
  const bank={source:'MamboAudio',files,keys,fps,cues,urls:{},levels:{},lengths:{},starts:{},volumes:{},labels:{}};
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
  bank.recording=recording;
  bank.install=tracks=>{
    for(const key of keys){
      const a=tracks[key];
      if(!a?.url?.startsWith('data:audio/mpeg;base64,')||!a.levels?.length||a.duration<=0)
        throw Error('缺少内置音效 · '+files[key]);
    }
    for(const id of [...keys,...Object.keys(cues)]){
      const k=cues[id]||id,a=tracks[k];
      bank.urls[id]=a.url;bank.levels[id]=a.levels;bank.starts[id]=a.start;
      bank.lengths[id]=a.duration;bank.volumes[id]=a.volume;bank.labels[id]=words[k];
    }
  };
  return bank;
})();
