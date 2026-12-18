/* Hand modelled from the supplied 1280x720 frame. Landmark coordinates
   are in the reference's orthographic plane with depth towards the viewer. */
(function(scope){
'use strict';
const P=Math.PI,tau=P*2,cos=Math.cos,sin=Math.sin,pow=Math.pow,abs=Math.abs;
// Two four-second phrases, evaluated from the playhead so scrubbing does
// not accumulate errors. The long third syllable holds the smile.
function mamboStep(t,action,k=1){
  if(action!=='mambo'&&action!=='honey')return null;
  const honey=action==='honey',u=(t%2+2)%2,phase=u*P;
  const sway=sin(phase*2)*k,step=s=>Math.max(0,s*sway);
  const beat=(delay,width)=>Math.exp(-(((u-delay)/width)**2));
  const syllable=beat(.19,.093)+beat(.47,.09)+beat(.82,.19)+beat(1.45,.22);
  const open=honey?.12+.21*syllable:.5-.5*cos(phase*2+.22);
  const rise=k*(honey?.42*syllable:sway*sway);
  const smile=honey?u>.70&&u<1.64:u>.84&&u<1.15;
  return {sway,step,open,rise,face:smile?'cheer':u<.10?'blink':honey?'small':u<.79?'glance':'smug'};
}
scope.mamboStep=mamboStep;
// One short pantomime shared by the stage outfit and the coveralls.
// Sample from the clock so an arbitrary seek is as stable as a forward take.
function dieReveal(time){
  const u=Math.max(0,Math.min(4,time));
  const ramp=(a,b)=>{const t=Math.max(0,Math.min(1,(u-a)/(b-a)));return t*t*(3-2*t)};
  const jump=(a,b)=>{const t=(u-a)/(b-a);return Math.max(0,4*t*(1-t))};
  const preload=jump(0,.15),land=jump(.79,1.05);
  const air=jump(.15,.79)+.49*jump(1.05,1.54);
  return {air,dip:preload+.77*land,stretch:ramp(.07,.27)*(1-ramp(1.48,1.97)),
    tilt:(ramp(.08,.38)-ramp(.38,.94))*.22-(ramp(.83,1.13)-ramp(1.25,1.75))*.19,
    look:sin(3.57*u)*ramp(.05,.25)*(1-ramp(1.56,2.3)),shine:ramp(.1,.31)*(1-ramp(1.57,2.13)),
    face:u<.12?'blink':u<.83?'spark':u<.96?'squeeze':u<1.58?'spark':u<2.04?'wink':'smug'};
}
scope.dieReveal=dieReveal;
function portrait(T,low,suit){
  const helper=Number.isInteger(suit)&&suit!==5;
  const iris=helper?[
    ['#233473','#0269ba','#29c1de','#62f2ea'],['#174354','#028573','#1bc490','#98fdd8'],
    ['#6e3441','#c96314','#f9a013','#ffdf54'],['#402361','#7540a7','#bc74ff','#ffbdfb'],
    ['#602347','#ba365a','#ff7b93','#ffc8c7']
  ][suit]:null;
  if(typeof document==='undefined')return null;
  const surface=document.createElement('canvas'),ctx=surface.getContext('2d');
  if(!ctx||!ctx.bezierCurveTo||typeof Path2D==='undefined')return null;
  const s=low?1.5:3;
  surface.width=surface.height=360*s;
  const tex=new T.CanvasTexture(surface);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  tex.name='Amber eyes • hand-painted expression';
  const path=(d,fill,stroke,w=1)=>{const p=new Path2D(d);if(fill){ctx.fillStyle=fill;ctx.fill(p)}if(stroke){ctx.lineWidth=w;ctx.strokeStyle=stroke;ctx.stroke(p)}};
  function oval(x,y,rx,ry,c,r=0){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,r,0,tau);ctx.fill()}
  function grad(y,h,stops){const g=ctx.createLinearGradient(0,y,0,y+h);stops.forEach(([t,c])=>g.addColorStop(t,c));return g}
  // Mambo's eyes lean together, with a single reflected light and a round
  // yellow lower iris. The rest of the cast keeps its own faceted irises.
  function amberEye(side,dx,dy,face){
    const smug=face==='smug',glance=face==='glance',wink=face==='wink';
    const startled=face==='oops',alert=face==='worried'||face==='dazzled';
    const narrow=smug||glance||face==='puff'||(face==='puzzled'&&side<0);
    const ink='#442523';
    if(narrow)ctx.rotate(side===1?-.055:.045);
    if(face==='focus')ctx.scale(1,.93);
    const socket=narrow?'M-31 -8Q-5 -1 30 -13C39 10 25 26 9 28C-15 33 -30 20 -31 -8Z':
      'M-30 -11C-23 -33 3 -40 23 -22C34 -11 38 8 25 22Q15 33 -6 30C-25 28 -35 11 -30 -11Z';
    path(socket,grad(narrow?-9:-30,48,[[0,'#cba999'],[.31,'#f9e6d8'],[.69,'#fffaf1']]));
    ctx.save();ctx.clip(new Path2D(socket));
    const glanceX=dx||(smug?5:glance?-7:wink?3:0);
    ctx.translate(-5.8+side*glanceX,dy+(narrow?1:0));
    if(startled)ctx.scale(.75,.83);
    if(face==='spark')ctx.scale(1.06,1.04);
    oval(0,-.7,20.3,32.4,'#40211f');
    oval(0,.1,18.1,31.1,grad(-28,57,[[0,'#19172b'],[.38,'#27304c'],[.54,'#443139'],[1,'#633227']]));
    path('M-17.9 -2C-10 -12 9 -12 17.9 -2C18 15 11 30 0 31C-10 31 -17 16 -17.9 -2Z',
      grad(-9,40,[[0,'#a85c40'],[.48,'#d38a49'],[1,'#e5a249']]));
    oval(0,1,4.3,8.6,'#481f25',.045);
    oval(0,20.2,9.8,11.4,'#f4d438');
    if(face==='spark'){
      path('M9 -20Q11 -10 19 -9Q11 -7 9 2Q7 -7 -1 -9Q7 -10 9 -20Z','#fffce8');
    }else oval(side*10.7,narrow?1:-8.2,6.7,5.5,'#fff',.25*side);
    ctx.restore();
    if(narrow){
      path('M-32 -11Q-1 -5 35 -18L31 -14L37 -15Q32 -11 33 -6Q38 13 24 21Q33 10 29 -8Q-8 -1 -32 -7Z',ink);
      path('M-29 -16Q-11 -10 17 -19Q-7 -9 -29 -14Z','#a36151');
    }else{
      path('M-31 -12C-22 -33 -3 -40 15 -31Q32 -22 38 -4L34 -8Q41 10 25 24Q34 4 24 -11C12 -30 -14 -31 -31 -12Z',ink);
      path('M-32 -17Q-22 -39 7 -34Q-14 -35 -32 -17Z','#542721');
      path('M-28 -39Q-17 -50 8 -39Q-11 -45 -28 -36Z','#a56458');
    }
    oval(20,31,2.3,1.12,'#7f4d40',.6);
    if(alert){
      path('M5 29Q17 28 25 20Q29 30 21 33Q12 34 5 29Z','#b5ecfa','#79abc4',1.1);
      oval(20,27,2.4,1.5,'#fff');
    }
  }
  // Keep the soft, scalloped outline of the supplied portrait at each
  // speech amplitude. Lip closure, vowels and listening are separate poses.
  function pinkSmile(face,mouth){
    const surprise=face==='oops'||face==='squeeze',quiet=face==='idle'||face==='blink'||face==='small';
    const vowel=mouth==='vowel'||(!mouth&&face==='vowel');
    const width=mouth==='small'?.62:vowel?.76:mouth==='open'?1:
      surprise?.67:quiet?.79:face==='soft'?.94:1;
    const height=mouth==='small'?.41:vowel?.83:mouth==='open'?1.04:
      surprise?1.1:quiet?.61:face==='soft'?.86:1;
    ctx.save();ctx.translate(655,343);ctx.rotate(.048);
    if(mouth==='rest'){
      path('M-19 -3Q-3 6 19 -4',null,'#a45d56',2.8);
    }else{
      ctx.scale(width,height);
      path('M-32 -10 C-27 -25 -14 -17 -5 -14 C10 -9 25 -22 32 -9 C39 6 31 18 14 19 C-6 20 -22 19 -29 10 Q-36 1 -32 -10Z',
        grad(-18,38,[[0,'#f3afab'],[.36,'#f9b9b6'],[1,'#ffc5c2']]),'#a95e58',2.2/Math.sqrt(width*height));
    }
    ctx.restore();
  }
  let old='',oldX=0,oldY=0;
  function draw(expression,gazeX=0,gazeY=0){
    // Offset both irises inside their original sockets. Quantize in portrait
    // pixels, so a held gaze needn't upload a new texture on every frame.
    const dx=Math.round(Math.max(-1,Math.min(1,gazeX))*10);
    const dy=Math.round(Math.max(-1,Math.min(1,gazeY))*7);
    if(old===expression&&oldX===dx&&oldY===dy)return;
    old=expression;oldX=dx;oldY=dy;
    const [face,mouth]=expression.split('/'),grin=face==='smug',wink=face==='wink',glance=face==='glance',oops=face==='oops',
      excited=face==='cheer',blink=face==='blink',squint=face==='squeeze',sassy=grin||wink||glance;
    const soft=face==='soft',focus=face==='focus',breeze=face==='breeze';
    const snuggle=face==='snuggle',spark=face==='spark',puzzled=face==='puzzled',firm=face==='firm',worried=face==='worried',
      search=face==='search',puff=face==='puff',dazzled=face==='dazzled';
    ctx.setTransform(s,0,0,s,-474*s,-35*s);
    ctx.lineCap='round';ctx.lineJoin='round';
    ctx.fillStyle=grad(104,280,[[0,'#e1a487'],[.33,'#fff1db'],[.68,'#ffe9d1'],[.97,'#ffe8cf'],[1,'#edb6a7']]);
    ctx.fillRect(470,30,376,370);
    for(const x of [582,732]){
      const y=x===582?307:311;
      const z=ctx.createRadialGradient(x,y,0,x,y,38);
      const blush=helper?(snuggle?'#ff6d71e8':sassy||excited?'#ff7679af':'#ff967459'):
        (snuggle?'#ff898377':sassy||excited?'#f18e7969':'#ff956f36');
      z.addColorStop(0,blush);z.addColorStop(1,'#ffa89a00');
      if(snuggle&&helper)z.addColorStop(.56,'#ff868196');
      oval(x,y,41,snuggle?34:29,z);
      if(helper&&!blink){
        for(let i=-1;i<2;i++)oval(x+i*6,y,1.04,4,sassy?'#e76470aa':'#e6837394',.47);
        oval(x-8,y-7,3.2,1.38,'#fff6e6e6',-.12);
        oval(x-14,y-5,1.25,1.25,'#fff8f8da');
      }
    }
    ctx.save();ctx.translate(helper?655:661,275);ctx.rotate(helper?.024:.104);
    for(const side of [-1,1]){
      ctx.save();ctx.translate(side*(helper?61:64.5),0);ctx.scale(side,1);
      if(helper)ctx.scale(1.09,1.085);
      if(grin)ctx.translate(0,side===1?-2.2:1.1);
      const ink='#371c29',rim='#29131f';
      const closed=excited||snuggle||blink||breeze||squint||((wink||search)&&side>0);
      const brow=firm||puff?'M-34 -40Q-6 -50 21 -67Q1 -47 -34 -34Z':
        worried||dazzled?'M-32 -74Q-10 -55 17 -59Q-17 -46 -32 -67Z':
        sassy||puzzled?side===1?'M-33 -63Q-13 -84 9 -69Q-15 -80 -33 -59Z':'M-29 -53Q-7 -50 13 -62Q-9 -55 -29 -57Z':
        oops?'M-32 -61Q-19 -76 9 -72Q-18 -71 -32 -58Z':'M-28 -73Q-9 -84 10 -73Q-9 -80 -28 -71Z';
      path(brow,'#85433e','#8f4b45',.7);
      if(closed){
        if(squint||((wink||search)&&side>0)){
          path('M25 -16Q14 -10 -20 3Q3 4 26 18M20 1L-16 3',null,ink,6.1);
          path('M13 -8L24 -25L22 -10Z',ink);
        }else if(blink)path('M-27 2Q5 18 31 -6L28 4L35 6Q9 22 -27 4Z',ink);
        else path('M-27 10Q-6 -22 26 1L32 -5L30 6L36 7Q32 12 26 10Q-3 -6 -27 14Z',ink);
      }else if(!helper){
        amberEye(side,dx,dy,face);
      }else{
        const narrow=grin||glance||dazzled||puff||(puzzled&&side<0);
        if(narrow)ctx.rotate(side===1?-.09:.07);
        if(soft)ctx.scale(1,.925);
        if(focus)ctx.scale(.985,.93);
        path(narrow?'M-27 -14 Q-8 -11 18 -18Q-5 -9 -27 -11Z':'M-26 -39Q-12 -50 13 -39Q-13 -45 -26 -36Z','#aa6359');
        const socket=narrow?'M-28 -5Q-3 0 31 -9Q32 27 5 29Q-21 31 -28 -5Z':
          'M-28 -12 Q-13 -37 9 -28 Q39 -15 30 14 C27 26 16 31 -2 30 C-21 30 -27 16 -28 -12Z';
        path(socket,grad(narrow?-7:-26,49,[[0,'#a796ad'],[.25,'#fff5ee'],[.54,'#fffdfa']]));
        ctx.save();ctx.clip(new Path2D(socket));
        ctx.translate(-2+side*(dx||(grin?7:glance?-9:wink?4:0)),dy+(narrow?2:0));
        ctx.scale(oops?.55:firm?.83:wink||worried?1.09:1,oops?.66:firm?.86:spark?1.06:1);
        oval(0,-1,21.1,32,rim);
        oval(0,.2,19.4,30.4,grad(-28,59,[[0,'#121432'],[.40,iris[0]],[.73,iris[1]],[1,iris[2]]]));
        path('M-19 3 Q-17 -7 -3 -9Q11 -13 18 -3L9 -14L-6 -25L-15 -12Z','#172853');
        oval(0,1,5.1,10.1,'#003b65');oval(0,1,3.7,8.5,'#14538b');
        path('M-17 12Q-7 19 0 14Q11 6 16 13Q12 26 2 29Q-11 30 -17 12Z',iris[2]);
        oval(0,20,10.6,9.7,iris[3]);oval(-2,24,6.5,4.3,'#fffdd7');
        // Faceted light in the lower iris. The upper rim stays in lash shadow.
        path('M-18 1Q-15 13 -6 13L-14 19L-17 13Z M16 3L18 11L12 19L10 15Z','#93feff88');
        path('M-13 3L-11 7L-13 10L-14 6Z M8 12L10 15L8 18L7 14Z','#fff6c9c7');
        path('M-9 -6Q-8 -17 4 -18Q-3 -14 -9 -6Z','#7774cdb0');
        oval(11*side,narrow?5:-11,narrow?4:6.5,narrow?3.6:6,'#fffeff');
        oval(5*side,narrow?10:-6,1.9,2.1,'#fff8eb');oval(-12*side,9,2.2,3,'#ffe8ac');
        if(wink)path('M-10 -14L-8 -5L-1 -3L-8 0L-10 8L-12 0L-18 -3L-12 -5Z','#fff5ce');
        if(spark){
          path('M0 -23Q3 -4 17 0Q3 4 0 20Q-3 4 -17 0Q-3 -4 0 -23Z','#fffde8','#ffcf58',2.7);
          path('M-11 -22L-9 -17L-5 -15L-10 -13L-11 -8L-13 -13L-18 -15L-13 -17Z','#fff');
        }
        ctx.restore();
        if(narrow){
          path('M-32 -9Q0 -7 29 -14L37 -20L35 -12L40 -13Q35 -5 31 -4Q31 16 23 19Q31 6 27 -3Q1 2 -32 -5Z',ink,rim,.9);
          path('M-23 18Q-16 29 -4 29',null,'#99554c',1.65);
          path('M-29 -9Q2 -8 24 -14L14 -10Z','#833b50');
        }else{
          path('M-30 -11 Q-17 -46 13 -34 Q30 -28 37 -10 L32 -14 Q40 2 31 19L23 26 Q34 4 21 -14 Q3 -35 -30 -11Z',ink,rim,1.1);
          path('M-27 -16Q-19 -40 4 -37Q-15 -35 -27 -16Z','#31160f');
          path('M29 -14l11 4 -7 2 M33 -6l6 4 -5 1',ink);
          path('M8 -35L19 -41L16 -34L29 -36L24 -29Z',ink);
          path('M-17 -28Q-4 -37 13 -33L16 -30Q-2 -34 -17 -28Z','#7d3c50');
          path('M-15 28Q-2 33 12 28',null,'#b95e5e',1.4);
        }
        oval(20,32,2.4,1.05,'#854136',.58);
        if(worried||dazzled){
          path('M-7 26Q6 31 25 18Q34 29 21 33Q5 36 -7 26Z','#9de7fc','#6197cb',1.35);
          oval(19,26,4,2,'#fff');
        }
      }
      ctx.restore();
    }
    ctx.restore();
    if(helper)oval(655,311,1.48,1.13,'#c2665a96');
    if(oops||squint||puzzled){
      path('M570 232C565 243 554 252 557 261C560 272 572 271 576 263Q580 257 570 232Z','#a1e6ff','#6385a7',1.5);
      oval(563,258,2,4,'#fff',.38);
    }
    // Keep the small smile and neutral listening mouth within the cheek line.
    // The large emote shapes below remain available on the theater stage.
    if(!helper&&!(focus||firm||worried||puzzled||search||puff||dazzled||snuggle)&&(!sassy||mouth)){
      pinkSmile(face,mouth);
    }else if((soft||breeze||focus)&&(!mouth||mouth==='rest')){
      if(focus)path('M642 340Q654 342 666 340',null,'#954b47',3.1);
      else path('M635 337Q653 352 673 336',null,'#893e40',3.3);
    }else if((soft||breeze||focus)&&mouth==='open'){
      path('M637 335Q655 340 672 334Q670 356 654 355Q639 354 637 335Z','#843643','#743042',1.9);
      path('M642 348Q655 340 668 347Q654 360 642 348Z','#ff9d99');
    }else if((puzzled||firm||puff||worried||dazzled||search)&&(!mouth||mouth==='rest')){
      if(firm)path('M630 345Q651 333 677 345',null,'#7e363f',4.8);
      else if(puff){
        path('M637 338Q650 339 651 346Q653 339 667 339',null,'#8d3d48',4);
        for(const s of [-1,1])oval(653+s*44,335,17,9,'#f5797859');
      }else if(worried||dazzled)path('M630 349Q635 334 646 341Q652 345 658 340Q667 333 677 350',null,'#8b414b',4);
      else if(search)path('M638 339L667 345',null,'#783b3e',3.5);
      else {oval(652,344,10,8,'#873842');oval(653,348,6,3,'#ff9a99')}
    }
    // Keep the eye expression independent of the phonation. A glance or
    // blink must not close the mouth while a loud syllable is playing.
    else if(snuggle&&(!mouth||mouth==='rest'))path('M633 336Q644 351 653 338Q662 351 676 336',null,'#8d3d48',3.7);
    else if(mouth==='rest'||(!mouth&&(blink||face==='idle')))path('M636 338Q651 350 673 342',null,'#8e4f49',2.9);
    else if(mouth==='small'){oval(654,343,9,6,'#80373e');oval(655,346,6,2,'#ff9c97')}
    else if(!mouth&&glance)path('M634 336Q649 351 657 337Q670 348 681 333',null,'#77363c',3.4);
    else if(mouth==='vowel'||(!mouth&&oops)){oval(654,344,14,17,'#813b42');oval(654,351,10,7,'#fc9190')}
    else if((mouth==='open'&&!grin&&!squint)||spark){
      path('M626 330Q652 339 680 328C684 374 625 374 626 330Z','#883247','#692235',2.5);
      path('M634 351Q655 337 674 350Q656 372 634 351Z','#ff8e90');
      path('M631 332Q653 338 675 330Q654 347 631 332Z','#fff4e6');
      oval(647,351,5,1.9,'#ffc9c1',-.19);
    }
    else if(grin){
      path('M630 335Q648 345 657 334Q673 341 688 327Q686 352 660 355Q640 356 630 335Z','#812b43','#682637',2.5);
      path('M644 348Q663 339 677 346Q662 359 644 348Z','#ff8689');
      path('M666 337Q680 336 684 332L678 344Z','#fffdec');
      path('M629 337l3 -5M687 327l3 2',null,'#76313d',2.3);
    }else if(wink){
      path('M622 328Q647 340 681 325C686 358 657 364 637 346Z','#8e3446','#632339',2.6);
      path('M642 346Q655 333 680 339Q686 361 668 364Q650 363 642 346Z','#ff868b','#af414d',1.9);
      path('M662 343l4 8',null,'#e15c6b',1.8);
    }else if(squint){
      path('M625 348Q627 318 637 322Q648 329 657 323Q670 315 680 337Q691 363 675 364Q652 358 636 363Q622 365 625 348Z','#943847','#7d3843',2.4);
      path('M628 353Q648 337 680 351Q686 364 671 361Q646 357 632 361Z','#fc8e89');
    }else{
      ctx.save();ctx.translate(654,344);if(!excited&&face==='small')ctx.scale(.67,.59);
      path('M-32 -10 C-28 -27 -13 -18 -2 -14 C12 -10 28 -21 33 -8 C39 8 31 18 13 19 C-6 20 -19 17 -26 11 C-32 5 -34 -2 -32 -10Z',excited?'#aa4151':'#f9b8b2','#95454a',2.3);
      path('M-27 6Q-8 -3 7 5Q20 12 30 8Q19 21 -4 16Q-23 14 -27 6Z',excited?'#ff9291':'#ffc5bd');ctx.restore();
    }
    tex.needsUpdate=true;
  }
  draw('reference');
  return {texture:tex,draw};
}
function makeMambo(parent,opts={}){
  const T=scope.THREE,low=!!opts.low;
  const lead=!Number.isInteger(opts.suit)||opts.suit===5;
  const group=(parent,name,x=0,y=0,z=0)=>{const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g};
  const root=group(parent,'Matikanetannhauser'),pixels=group(root,'Rig');
  pixels.scale.setScalar(1/346);
  const body=group(pixels,'Balance'),neck=group(body,'Neck',0,331,0),pivot=group(neck,'Head',0,119,0);
  const head=group(pivot,'Crown',0,-450,0);
  const pal=new Map(),art=portrait(T,low,opts.suit);
  const get=c=>{
    if(c?.isColor)return c;
    if(!pal.has(c))pal.set(c,new T.Color(c));return pal.get(c);
  };
  const linear=(a,b,s)=>a+(b-a)*s;
  const tint=(a,b,s)=>get(a).clone().lerp(get(b),Math.min(1,Math.max(0,s)));
  const paint=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  const style=art?new T.MeshBasicMaterial({map:art.texture,vertexColors:true,side:T.DoubleSide}):paint;
  const V=(x,y,z)=>new T.Vector3(x-644,692-y,z);
  const count=(n)=>low?Math.max(5,Math.round(n*.53)):n;
  function profile(rows,t){
    const v=t*(rows.length-1),i=Math.floor(v),s=v-i;
    if(s<1e-7)return rows[i];
    const a=rows[Math.max(0,i-1)],b=rows[i],c=rows[i+1],d=rows[Math.min(rows.length-1,i+2)];
    return b.map((z,j)=>z+.5*s*(c[j]-a[j]+s*(2*a[j]-5*z+4*c[j]-d[j]+s*(-a[j]+3*z-3*c[j]+d[j]))));
  }
  function skin(base,name,n,m,point,mat=paint){
    const positions=[],rgb=[],uv=[],faces=[];
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const [x,y,z,c]=point(i/n,j/m),a=get(c);
      positions.push(x-644,692-y,z);rgb.push(a.r,a.g,a.b);
      if(mat===style&&art){
        // A softly flattened facial plane keeps the far eye readable at
        // three-quarter angles. Do not mirror the iris on the rear shell.
        const frontness=cos((i/n-.5)*tau);
        const faceX=frontness>0?x:655+(i/n<.5?-162:162);
        uv.push((faceX-474)/360,1-(y-35)/360);
      }
      if(j&&i){const w=n+1,k=j*w+i;faces.push(k-w-1,k-1,k,k-w-1,k,k-w)}
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(faces);g.computeVertexNormals();
    const part=new T.Mesh(g,mat);part.name=name;part.castShadow=!low||name==='Bob • back';base.add(part);return part;
  }
  function line(parent,name,rows,r,c){
    const curve=new T.CatmullRomCurve3(rows.map(p=>V(...p)));
    const mesh=new T.Mesh(new T.TubeGeometry(curve,count(rows.length*6),r,low?4:7,false),new T.MeshBasicMaterial({color:c}));
    mesh.name=name;parent.add(mesh);return mesh;
  }
  const shell=(name,rows,color,mat,base=head,ns=64)=>skin(base,name,count(ns),count(rows.length*4),(u,t)=>{
    const [x,y,z,rx,rz]=profile(rows,t),a=(u-.5)*tau,front=cos(a);
    const plane=name==='Face • eyes and mouth'&&front>0?
      .45*Math.min(1,Math.max(0,(y-159)/72),Math.max(0,(374-y)/69)):0;
    const depth=front+plane*front*front*(1-front);
    return [x+rx*sin(a),y,z+rz*depth,color(t,front,u)];
  },mat);
  shell('Face • eyes and mouth',[
    [653,74,-5,1,1],[654,94,-1,77,70],[655,146,-1,119,110],[655,204,-2,135,133],
    [656,255,-3,136,143],[655,296,-2,126,138],[654,327,3,110,122],
    [651,352,12,91,103],[647,371,24,65,75],[645,382,33,36,42],[644,386,38,.3,.3]
  ],(t,f)=>t>.94?tint('#fff1e5','#b56f5e',(t-.94)*15):tint('#ffdfc7','#ffffff',f*2.8),style);
  const hairDark='#673044',hairLight='#ce817b';
  shell('Bob • back',[
    [653,55,-21,1,1],[653,64,-23,65,66],[654,104,-27,118,103],[658,173,-39,152,114],
    [660,234,-47,159,109],[661,291,-49,162,99],[664,328,-51,153,86],[667,353,-53,133,65],[668,370,-56,107,49],[669,381,-60,76,26],[669,385,-62,2,1]
  ],(t,f,u)=>tint('#753e50','#bd7d7d',.28+.72*cos(3.54*t-.79)+.08*sin(u*tau*14)+Math.max(0,-f)*.04));
  // Broken cel highlights and tapered ink follow the curved surface of each lock.
  // A brush stroke is a sequence of [height, transverse coordinate, half width].
  function brush(base,name,sample,rows,col,bias=1.1,sharp=false){
    const m=sharp?rows.length-1:count((rows.length-1)*5);
    skin(base,name,low?2:4,m,(s,t)=>{
      const [v,w,r]=sharp?rows[Math.round(t*m)]:profile(rows,t);
      const a=Math.asin(Math.max(-.995,Math.min(.995,w+(s*2-1)*r)));
      const [x,y,z]=sample(.5+a/tau,v);
      return [x+bias*sin(a),y,z+bias*cos(a),col];
    });
  }
  function strand(name,rows,from=hairLight,to=hairDark,base=head){
    const contour=rows.map(a=>a.length===5?[...a,0]:a);
    const back=name.startsWith('Nape'),outer=name.includes('outer')||name.includes('flyaway');
    const sideLock=name==='Right • curl'||name==='Left • curl',right=name.includes('Right');
    const sample=(u,t)=>{
      const a=(u-.5)*tau,[x,y,z,w,h,tilt]=profile(contour,t),side=sin(a),f=cos(a);
      const arc=t+.027*cos(2.9*side+.2)+.037*side;
      let dd=(arc<.29?.06:arc<.47?.13:arc<.6?.27:arc<.75?.45:.68)+.09*side+.09*(1-f)+.10*t;
      if(back)dd=.06+.14*(1+f)+.52*pow(t,1.53)+.13*pow(abs(side),6);
      else if(name==='Bob • volume')dd=.03+.67*t*t+.21*pow(abs(side),6)+.09*sin(t*5+side);
      if(!back&&f>.12)dd+=.06*cos(9*side+6*t)+.08*pow(abs(sin(5.37*side+2.7*t)),9);
      const shade=tint(from,to,dd);
      // Muted rose locks and a softer contour match the supplied bob.
      // Keep secondary streaks on the crew's more faceted hairstyles.
      if(lead)shade.lerp(get(t<.44?'#c78d8c':t<.62?'#b77579':'#915262'),.36);
      const c=abs(side)>.961?tint(shade,'#592637',lead?.32:.67):f<-.05?tint(shade,to,.4):shade;
      return [x+w*side*cos(tilt),y+w*side*sin(tilt),z+h*f,c];
    };
    const mesh=skin(base,name,count(back?22:28),count((rows.length-1)*6),sample);
    const stroke=(rows,c,d,sharp)=>brush(base,name+' • stroke',sample,rows,c,d,sharp);
    if(sideLock&&lead){
      const d=right?1:-1;
      stroke([[.08,.38*d,0],[.31,.45*d,.032],[.52,.41*d,.025],[.66,.21*d,0]],'#de9a91');
      stroke([[.37,.11*d,0],[.53,-.08*d,.035],[.66,-.4*d,.022],[.72,-.64*d,0]],'#975260');
    }else if(sideLock){
      const dir=right?1:-1,k=right?.301:.221;
      const mark=(r,c,d=1.55,b=false)=>stroke(r.map(([a,v,w])=>[a,v*dir,w]),c,d,b);
      mark([[.14,-.53,0],[.32,-.56,.079],[.49,-.54,.104],[.63,-.39,.087],[.76,-.53,.01]],'#87414f');
      mark([[.21,.75,0],[.38,.65,.034],[.56,.56,.017],[.68,.32,0]],'#87414f');
      mark([[.36,.72,0],[.53,.62,.083],[.64,.55,.11],[.73,.43,.084],[.815,.17,0]],'#9b4b59');
      mark([[.53,.14,0],[.65,-.05,.038],[.732,-.3,.024],[.82,-.66,0]],'#743146');
      mark([[.48,.28,0],[.64,.13,.069],[.74,-.21,0]],'#d48a86');
      mark([[k-.052,.36,0],[k-.014,.236,.245],[k+.025,.19,.199],[k+.061,.02,0]],'#efad99',1.8,true);
      mark([[k-.036,.54,0],[k,.56,.07],[k+.047,.45,0]],'#fbc5a5',1.85,true);
      mark([[k-.018,-.151,0],[k+.01,-.18,.067],[k+.034,-.23,0]],'#fab699',2,true);
      mark([[.06,.47,0],[.245,.2,.022],[.418,.19,.009],[.527,.02,0]],'#f8c3a8',2.12);
      mark([[.46,-.79,0],[.55,-.76,.058],[.671,-.59,.048],[.755,-.64,0]],'#6a2f45',1.9);
      mark([[.45,.315,0],[.54,.11,.044],[.626,-.15,0]],'#f0a08d',2.1);
    }else if(outer&&!lead){
      stroke([[.08,.05,0],[.35,.18,.19],[.52,.09,.08],[.78,-.35,0]],'#f3b29c',1.3);
      stroke([[.28,.87,0],[.59,.87,.092],[.86,.8,0]],'#8b4050');
     }else if(name==='Bob • volume'){
      const outside=rows[0][0]>644?1:-1;
      skin(base,'Spin • sheen',4,count(22),(u,t)=>{
        const a=outside*(.247+.06*t-.05*cos(5*t)+(u-.5)*.039*sin(P*t));
        const [x,y,z]=sample(.5+a,.155+t*.57);
        return [x+1.58*sin(tau*a),y,z+1.58*cos(tau*a),'#854251'];
      });
    }else if(back){
      const streak=Number(name.at(-1));
      const decorate=(rows,col,sharp)=>brush(base,'Nape • silk', (u,t)=>{const [x,y,z]=sample(u+.5,t);return [x,y,z-.24*cos(tau*(u-.5)),col]},rows,col,-1.7,sharp);
      const k=.326+.016*cos(1.36*streak),sw=[.6,.9,.6,1.27,.44,1.02,.58][streak-1];
      decorate([[k-.041*sw,-.27,0],[k-.012*sw,-.20,.26*sw],[k+.018*sw,-.16,.21*sw],[k+.042*sw,-.074,0]],'#dc887b',true);
      if(streak%2===0)decorate([[k-.029,.08,0],[k,.175,.091],[k+.034,.294,0]],'#f6b798',true);
      decorate([[.25,.76,0],[.48,.65,.03],[.59,.33,.052],[.77,-.16,0]],'#994652');
      skin(base,'Nape • tapered fold',2,count(18),(s,t)=>{
        const [x,y,z]=sample(1.036+.031*sin(3*t)+.01*sin(P*t)*(s-.5),.16+.76*t);
        return [x,y,z-1.13,'#763846'];
      });
    }
    return mesh;
  }
  const locks=[];
  for(const s of [-1,1]){
    const g=group(head,s<0?'Curl L':'Curl R',s*126,494,0);
    locks.push(g);
    const join=group(g,'Curl',-s*126,-494,0);
    const rows=s===-1?[
      [558,121,-4,9,24],[546,177,8,30,55],[527,243,12,28,72],[516,306,19,23,61],[516,349,24,35,54],[554,380,26,31,37],[557,406,28,23,24],[527,428,28,6,10],[517,442,24,1,1]
    ]:[
      [763,102,-4,6,18],[784,159,8,30,57],[795,229,8,32,68],[801,307,16,32,76],[797,364,18,42,59],[782,398,19,50,48],[738,421,22,24,25],[746,437,28,7,9],[756,444,28,.4,.4]
    ];
    strand('Bob • volume',rows,'#bd7b7d','#793f53',join);
    if(s<0){
      strand('Left • curl',[[565,149,54,14,12],[544,214,61,18,40],[533,268,68,23,39],[527,310,72,27,34],[543,347,75,35,25,-.1],[569,369,78,26,18,-.2],[580,393,65,13,15],[560,413,58,12,8],[545,421,49,.3,.2]],'#c77570','#68273f',join);
      strand('Left • inner curl',[[571,183,79,.2,.2],[550,232,85,9,17],[546,279,93,12,17],[552,317,91,10,12],[568,342,89,9,10],[592,359,77,.5,.5]],'#cb8d88','#884752',join);
      strand('Left • flyaway',[[562,140,42,1,1],[531,194,53,4,6],[499,251,57,6,8],[476,298,60,6,7],[481,332,66,7,10],[513,353,73,19,12,-.51],[551,371,81,14,11,-.37],[573,398,79,6,6],[563,416,76,.4,.5]],'#d3908c','#723a53',join);
    }else{
      strand('Right • curl',[[738,92,57,1,2],[775,141,59,26,38],[791,204,62,30,48],[797,264,65,31,42],[788,325,69,39,43],[774,359,73,47,40,.14],[759,383,68,48,35,.16],[743,403,59,41,30,.22],[716,419,50,11,21],[736,442,51,.1,.1]],'#cb7a74','#67283d',join);
      strand('Right • wisp',[[756,134,82,2,1],[777,176,90,13,19],[779,229,94,13,23],[777,270,95,11,15],[768,314,98,10,14],[756,331,88,6,10],[742,341,78,.2,.2]],'#ca8a87','#844250',join);
      strand('Right • outer curl',[[778,123,24,2,2],[812,186,33,7,11],[834,254,36,9,12],[854,325,40,6,9],[852,374,42,6,11],[829,395,48,14,12,.19],[769,410,59,30,18,.13],[737,421,63,12,14],[742,435,62,.1,.1]],'#dd9d94','#874758',join);
      strand('Right • inner thread',[[797,280,92,1,1],[785,316,99,6,9],[761,354,109,6,8,.42],[726,370,100,9,8,.84],[713,381,86,3,4],[712,392,76,.1,.1]],'#ae6369','#8c4b5b',join);
    }
    if(s===-1){
      swept('Bob • feather L',[[507,294,103],[516,323,108],[547,353,106],[568,378,99],[563,395,94],[539,407,87]],[[507,294,103],[535,314,108],[566,343,110],[585,373,95],[578,395,88],[539,407,87]],0,'#be676c','#63263b',7,6,join);
      swept('Framing lock L',[[561,200,95],[542,247,103],[542,289,110],[558,325,106],[586,350,98]],[[561,200,95],[560,253,96],[559,292,106],[572,329,106],[586,350,98]],0,'#be6c67','#6e2c41',7,7,join);
      swept('Wispy tip L',[[492,334,75],[513,375,91],[537,400,79],[530,426,58],[514,437,51]],[[492,334,75],[530,365,96],[552,399,77],[540,422,57],[514,437,51]],0,'#a55360','#6e293d',8,7,join);
      line(join,'Bob • contour L',[[558,220,98],[553,264,105],[558,305,109],[568,330,106],[585,350,99]],1.37,'#763043');
      swept('Bob • loose tip L',[[542,262,106],[540,293,112],[547,323,116],[565,345,113],[592,354,98]],
        [[542,262,106],[546,291,114],[554,320,119],[572,343,112],[592,354,98]],0,'#de9282','#713345',3,3,join);
      swept('Bob • rim L',[[499,246,62],[480,285,74],[475,316,82],[490,345,87],[526,365,104]],
        [[499,246,62],[483,285,74],[479,316,82],[495,345,87],[526,365,104]],0,'#ffc3a1','#a05260',2,2,join);
      if(!lead)swept('Bob • broken tip L',[[519,346,111],[542,373,120],[554,390,119],[548,409,105],[524,421,86]],
        [[519,346,111],[550,367,120],[560,390,119],[552,410,105],[524,421,86]],0,'#ca7775','#632941',4,4,join);
    }else{
      swept('Bob • feather R',[[814,288,106],[796,330,111],[760,358,114],[728,375,111],[705,396,101]],[[814,288,106],[818,337,104],[787,369,116],[741,381,112],[705,396,101]],0,'#b56267','#68243e',8,7,join);
      swept('Bob • turn R',[[826,335,99],[798,372,108],[751,390,110],[714,405,92],[710,427,84]],[[826,335,99],[809,379,100],[768,402,100],[726,412,91],[710,427,84]],0,'#9e4d5a','#61223b',6,8,join);
      swept('Framing lock R',[[771,243,109],[770,283,108],[759,316,110],[731,341,102]],[[771,243,109],[787,289,103],[772,326,108],[731,341,102]],0,'#c97570','#753043',8,10,join);
      line(join,'Bob • contour R',[[774,248,109],[769,287,111],[759,316,111],[746,333,109],[731,341,102]],1.33,'#763043');
      swept('Bob • loose tip R',[[787,264,104],[781,302,114],[758,335,117],[731,355,113],[710,358,99]],
        [[787,264,104],[788,302,113],[769,337,116],[738,355,113],[710,358,99]],0,'#d9877d','#6d2c42',4,3,join);
      swept('Bob • rim R',[[828,234,46],[847,295,51],[852,349,57],[841,383,63],[811,399,76]],
        [[828,234,46],[850,295,51],[855,349,57],[845,383,63],[811,399,76]],0,'#ffd2ab','#b36269',2,2,join);
      if(!lead)swept('Bob • broken tip R',[[796,351,117],[769,374,124],[737,383,119],[712,401,98],[717,422,83]],
        [[796,351,117],[774,381,124],[741,390,118],[717,401,98],[717,422,83]],0,'#c87271','#692840',4,4,join);
    }
  }
  for(let i=0;i<7;i++){
    const a=(i-3)*.42,side=sin(a),front=cos(a),x=655+side*139,z=-40-front*90,v=[17,-3,10,1,-10,8,24][i],curl=[-23,27,39,18,-19,-34,21][i];
    strand('Nape lock '+(i+1),[[654+side*82,78,-27-69*front,6,9],[x-side*17+curl*.18,165+v,z-7,43,33],[x+side*8+curl*.44,294+v,z-5+sin(i*4)*7,46,35],[x+side*11+curl*.65,340+v,z-5,38,27],[x+side*6+curl*.38,379+v,z-5,23,19],[x-side*18-curl*.54,418+v,z+22,.4,.4]],i%2?'#bc716c':'#c97972','#66273e');
  }
  // Separate raised fringe and cream streak, each with its own left/right edge.
  function swept(name,left,right,depth,light,shade,bulge,back=12,base=head){
    const white=name==='White forelock',front=name==='Fringe • main',temple=name.startsWith('Part');
    const sample=(u,t)=>{
      const a=(u-.5)*tau,f=cos(a),s=.5+.5*sin(a),v=profile(left,t),w=profile(right,t);
      const x=linear(v[0],w[0],s),y=linear(v[1],w[1],s);
      const z=linear(v[2],w[2],s)+depth+f*(f<0?back:bulge)*Math.sin(P*t)**.36;
      const lit=(f<.08?.92:f<.42?.43:.05)+.13*abs(2*s-1)+.115*t+(white?0:t<(front?.37-.16*s:.26)?.5:0);
      const tone=tint(light,shade,lit);
      if(lead&&!white)tone.lerp(get(front||temple?'#c18486':'#a35e67'),front||temple?.29:.35);
      return [x,y,z,tone];
    };
    const narrow=/loose tip|broken tip|rim [LR]|Feather|Ear •|spun/.test(name);
    const mesh=skin(base,name,count(narrow?10:36),count(left.length*(narrow?3:6)),sample);
    const mark=(rows,c,d=1.42,sharp=false)=>brush(base,name+' • light',sample,rows,c,d,sharp);
    if(front&&lead){
      mark([[.21,-.61,0],[.4,-.67,.19],[.64,-.61,.1],[.93,-.43,0]],'#995461');
      mark([[.45,.6,0],[.63,.52,.024],[.78,.16,.018],[.91,-.25,0]],'#a55e65');
    }else if(front){
      mark([[.26,-.94,0],[.39,-.82,.147],[.58,-.71,.153],[.79,-.66,0]],'#a35a62');
      mark([[.23,.64,0],[.39,.69,.024],[.56,.67,.021],[.69,.42,0]],'#ab5c60');
      mark([[.34,.74,0],[.48,.78,.034],[.59,.69,0]],'#eda797');
      mark([[.31,.35,0],[.369,.284,.088],[.382,.299,.126],[.446,.26,.086],[.43,.20,.041],[.468,.161,0]],'#f3b39d',1.93,true);
      mark([[.329,.48,0],[.383,.445,.037],[.422,.39,0]],'#ffd2ac',2,true);
      mark([[.36,.12,0],[.405,.066,.04],[.45,.025,0]],'#ffcca7',2,true);
      mark([[.32,.854,0],[.47,.906,.022],[.62,.887,.032],[.77,.8,0]],'#894049');
      mark([[.54,.642,0],[.69,.42,.048],[.822,.183,.021],[.94,.026,0]],'#f1a792');
      mark([[.21,-.21,0],[.35,-.29,.025],[.53,-.38,.028],[.7,-.51,0]],'#f0a797',1.78);
      mark([[.43,.50,0],[.525,.43,.034],[.625,.28,.018],[.75,-.08,0]],'#a65761',1.73);
      mark([[.405,.075,0],[.49,.01,.034],[.56,-.069,0]],'#ffd0b1',2.22,true);
    }
    if(temple&&!lead){
      mark([[.07,-.56,0],[.32,-.29,.044],[.58,-.21,.026],[.83,-.15,0]],'#98434f');
      mark([[.207,.139,0],[.278,.29,.15],[.328,.35,.136],[.387,.45,0]],'#efaa92',2,true);
      mark([[.23,.52,0],[.274,.584,.075],[.345,.65,0]],'#ffcfad',2,true);
      mark([[.222,.008,0],[.307,.047,.031],[.35,.133,0]],'#f9c19e',2,true);
    }
    if(white&&!lead)mark([[.149,.41,0],[.292,.46,.129],[.619,.35,.068],[.72,.3,0]],'#fff6e5',1.4);
    return mesh;
  }
  swept('Part • right temple',[[716,84,74],[718,130,108],[731,178,116],[750,211,111],[761,244,109],[766,271,95]],[[730,83,67],[763,117,85],[791,167,82],[799,208,83],[786,252,87],[766,271,95]],0,'#d38b80','#7c384c',22,35);
  const leftFringe=[[689,64,48],[624,90,88],[589,128,105],[556,173,108],[541,219,102],[558,232,111],[567,238,113]];
  const rightFringe=[[721,85,68],[733,127,111],[728,166,121],[702,205,139],[651,233,148],[611,238,144],[567,238,113]];
  swept('Fringe • main',leftFringe,rightFringe,0,'#cf867c','#7b3648',32,34);
  swept('Fringe • inner fold',[[717,101,100],[706,156,142],[676,198,150],[636,223,159],[575,237,128]],[[723,101,100],[712,166,142],[684,206,151],[641,231,154],[575,237,128]],1,'#e7ada0','#a96465',5,7);
  if(!lead)swept('Fringe • spun tip',[[710,147,139],[694,184,156],[668,214,163],[629,231,159],[585,235,133]],
    [[710,147,139],[699,187,156],[675,219,163],[630,235,159],[585,235,133]],.8,'#e49b8c','#87434e',3,4);
  if(!lead)swept('Fringe • spun undercurl',[[718,151,127],[704,189,143],[684,216,154],[654,237,156],[622,243,144]],
    [[718,151,127],[710,190,143],[689,218,154],[657,236,156],[622,243,144]],0,'#c97d72','#813747',3,3);
  if(!lead)line(head,'Bangs • eyelid shadow',[[569,237,124],[613,237,144],[658,230,150],[703,202,141],[727,169,124]],1.3,'#985960');
  swept('White forelock',[[678,82,121],[658,123,151],[627,164,162],[590,193,161],[547,201,146],[521,194,125],[514,185,99]],[[700,87,121],[685,133,151],[647,183,164],[605,208,163],[553,215,146],[524,204,127],[514,185,99]],1,'#fff0e2','#e8b9b7',6,7);
  line(head,'Forelock • tip',[[514,186,101],[523,204,128],[554,215,147],[602,209,164],[631,194,167]],1.2,'#be8182');
  line(head,'Temple • part',[[726,89,105],[758,124,115],[778,168,118],[780,211,122],[767,264,105]],2.4,'#8a4854');
  for(let k=0;k<2;k++){
    const x=755+k*5,y=213+k*21;
    const pts=[[x,y,126],[x+13,y-4,131],[x+28,y-7,126],[799+k,y-12+k*2,102]];
    line(head,'Red clip shadow',pts,4.95,'#94283c');
    line(head,'Red clip',pts.map(([x,y,z])=>[x,y-1,z+2]),3.52,'#c8434c');
    line(head,'Enamel glint',[[787,y-10,121],[792,y-11,116]],1.55,'#ee9d9b');
  }
  const ears=[];
  for(const side of [-1,1]){
    const x=side<0?583:772,y=side<0?102:131,base=group(head,'Horse ear',x-644,692-y,-20);
    ears.push(base);
    const ear=group(base,'Auricle',644-x,y-692,20);
    const rows=side===1?[[766,151,-7,20,14],[783,125,-8,40,24],[791,98,-12,36,26],[798,70,-14,25,19],[808,36,-14,7,6],[810,32,-14,1,1]]:
      [[584,116,-43,21,22],[577,86,-45,34,26],[564,46,-44,25,21],[552,16,-41,10,8],[547,7,-40,1,1]];
    shell('Ear • velvet',rows,(t,f,u)=>tint('#4f2336','#c17b76',1-t*.97-.21*abs(sin(tau*u))),paint,ear,36);
    if(side<0){
      skin(ear,'Ear • inner left',count(24),count(26),(u,t)=>{
        const [cx,cy,cz,rx,rz]=profile(rows,.28+t*.61);
        const a=(u-.5)*1.79*Math.sin(t*P)**.59;
        return [cx+rx*sin(a),cy,cz+cos(a)*rz+1.34,tint('#693745','#e9a6a0',.83-t*.69+sin(3*u)*.08)];
      });
    }
    if(side===1){
      skin(ear,'Ear • concha',count(24),count(26),(u,t)=>{
        const [cx,cy,cz,rx,rz]=profile(rows,.153+t*.722);
        const a=(u-.5)*1.838*Math.sin(t*P)**.51;
        return [cx+rx*sin(a),cy,cz+cos(a)*rz+1,tint('#422236','#e4a09a',.85-t*.78+sin(3*u)*.08-.24*cos(a*3))];
      });
      line(ear,'Ear rim',[[771,104,9],[784,73,3],[806,41,-5]],1.6,'#834451');
      // Curved inner nap, dark root below the cream tips.
      if(!lead)for(const [x,y,w,h] of [[779,96,15,29],[785,83,17,42],[795,89,14,34],[803,97,8,23]]){
        swept('Ear • tuft',[[x+7,y,15],[x-2,y+h*.51,16],[x-5,y+h,12]],
          [[x+7,y,15],[x+w,y+h*.57,17],[x-2,y+h,12]],0,'#ecb6a7','#ab6066',3,9,ear);
      }
      line(ear,'Ear • velvet rim',[[808,38,-6],[815,53,-3],[822,79,-1],[824,98,-1],[819,116,-1]],1.5,'#d89584');
    }
  }
  const hat=group(head,'Slouch beret');
  if(lead){
    // Pivot the brim around its contact with the fringe, keeping the patch
    // and gold trim together when the head turns.
    hat.rotation.z=-.027;
    hat.position.set(-8,5,1);
    ears[0].scale.set(.82,.96,1);
    ears[0].position.x+=10;
  }
  const beret=(xr,localY,z,c)=>{
    const shift=(localY<0?-localY:0)*.043;
    const rear=Math.max(0,-z/145);
    localY-=rear*55;z-=rear*36;
    return [628+xr*.9115+localY*.411-shift,153-xr*.411+localY*.9115-.221*(z-4),z,c];
  };
  function rim(name,sections,shade,ns=72){
    return skin(hat,name,count(ns),count(sections.length*3),(u,t)=>{
      const a=(u-.5)*tau,[y,w,d,x,z]=profile(sections,t),f=cos(a),v=sin(a);
      return beret(x+v*w,y,z+d*f,shade(t,f,v));
    });
  }
  rim('White brim',[[7,1,1,0,14],[6,119,138,0,17],[3,125,145,0,17],[-8,125,145,0,17],[-11,122,141,0,17]],(t,f)=>tint('#846280','#fcfaff',t>.4?.95-.35*abs(1-f):.1));
  rim('Satin binding',[[-9,125,146,0,17],[-13,126,147,0,17],[-20,127,147,0,17],[-24,123,146,0,17]],(t,f,v)=>tint('#433965','#9d98cf',.24+.65*t+.21*f-.15*v));
  const cap=rim('Beret • crown',[[-19,117,116,0,9],[-19,132,152,-5,16],[-30,143,153,-9,9],[-58,137,144,-6,3],[-81,116,114,-1,6],[-103,91,95,6,9],[-115,48,57,10,11],[-119,2,1,12,12]],(t,f,v)=>{
    const fade=t<.265?.16+.36*t+.12*v:.88+.12*v-.21*(1-f)-.085*cos(v*7);
    return tint('#534978','#928cc3',fade);
  });
  // The white cloth patch wraps the curved crown, with a shaded fold at the lip.
// Project the ivory cloth panel onto the forward surface of the beret.
  // Barycentric sampling also works with the coarser in-map geometry.
  const triangles=[];
  const p=cap.geometry.attributes.position.array,ids=cap.geometry.index.array;
  for(let j=0;j<ids.length;j+=3){
    const a=3*ids[j],b=3*ids[j+1],c=3*ids[j+2];
    if(Math.max(p[a+2],p[b+2],p[c+2])<0)continue;
    const ax=p[a],ay=p[a+1],bx=p[b]-ax,by=p[b+1]-ay,cx=p[c]-ax,cy=p[c+1]-ay;
    const det=bx*cy-by*cx;
    if(abs(det)>.001)triangles.push([ax+644,692-ay,bx,by,cx,cy,det,p[a+2],p[b+2]-p[a+2],p[c+2]-p[a+2]]);
  }
  function capZ(x,y){
    let z=-1;
    for(const [ax,ay,bx,by,cx,cy,det,az,bz,cz]of triangles){
      const u=((x-ax)*cy-(ay-y)*cx)/det,v=(bx*(ay-y)-by*(x-ax))/det;
      if(u>=-.0001&&v>=-.0001&&u+v<=1.0001)z=Math.max(z,az+u*bz+v*cz);
    }
    return z;
  }
  const patchA=[[555,55],[537,75],[524,105],[528,109]];
  const patchB=[[598,60],[584,85],[575,104],[574,111]];
  skin(hat,'Ivory beret patch',count(14),count(15),(u,t)=>{
    const l=profile(patchA,t),r=profile(patchB,t);
    const x=linear(l[0],r[0],u),y=linear(l[1],r[1],u),z=capZ(x,y);
    return [x,y,z+(low?3.3:1.48),tint('#fafaff','#cac7e8',Math.max(0,t-.56)*1.4)];
  });
  line(hat,'Gold stitch',[[725,76,89],[730,83,89]],3.2,'#dbac63');
  line(hat,'Gold stitch shine',[[725,74,92],[728,80,92]],1.4,'#fff2be');
  for(const [left,right,col] of [
    [[[598,31],[643,19],[674,23],[698,33]],[[598,31],[642,23],[673,26],[698,33]],'#b9b4e4'],
    [[[510,104],[495,128],[491,146]],[[510,104],[500,127],[491,146]],'#b9b3e9'],
    [[[652,47],[676,50],[701,59],[725,67]],[[652,47],[675,52],[705,64],[725,67]],'#766da9']
  ])skin(hat,'Beret • soft fold',2,12,(u,t)=>{
    const [x1,y1]=profile(left,t),[x2,y2]=profile(right,t),x=linear(x1,x2,u),y=linear(y1,y2,u);
    return [x,y,capZ(x,y)+2,col];
  });
  if(Number.isInteger(opts.suit)){
    const rear=group(head,'Nape • hood liner');
    for(const o of [...head.children])if(o!==rear&&/^(Bob • back|Nape)/.test(o.name))rear.add(o);
    hat.visible=false;ears.forEach(e=>e.visible=false);
    if(opts.suit!==5)head.children.forEach(o=>{if(/Red clip|Enamel glint/.test(o.name))o.visible=false});
    const dye=[0xcf9280,0x5176a6,0xf3bf79,0x947798,0xff9cbc,0xffffff][opts.suit];
    if(opts.suit>0&&opts.suit!==5){
      // Individual hairlines remain under the common protective visor.
      for(const o of head.children)if(o.name.startsWith('White forelock')||o.name==='Forelock • tip')o.visible=opts.suit===4;
      if(opts.suit===1){
        swept('Part • layered bangs',[[705,124,156],[682,156,178],[644,190,178],[606,212,169],[577,222,141]],
          [[737,133,149],[718,173,168],[680,204,178],[624,218,169],[577,222,141]],0,'#f3dcef','#632d4a',6,8);
        swept('Part • secondary bangs',[[697,164,168],[676,203,178],[649,222,172],[629,242,161]],
          [[727,152,143],[709,195,166],[681,221,166],[629,242,161]],1,'#ebb7c6','#68263c',9,6);
      }
      if(opts.suit===3){
        swept('Part • center bangs',[[633,140,173],[640,182,189],[647,207,181],[660,236,155]],
          [[713,140,154],[696,190,177],[678,216,171],[660,236,155]],1,'#cd87c2','#512d56',6,8);
        swept('Part • straight fringe',[[623,140,170],[621,179,189],[614,207,171],[602,235,150]],
          [[650,140,158],[650,188,180],[635,217,171],[602,235,150]],0,'#d491ca','#512d56',6,6);
      }
      if(opts.suit===2||opts.suit===3){
        const colour=opts.suit===2?'#ffca72':'#efc1ff';
        for(let n=0;n<(opts.suit===2?2:1);n++){
          const a=n*22;
          swept('Silk • '+n,[[682+a,136,163],[670+a,166,178],[647+a,202,184],[615+a,231,163]],
            [[693+a,136,161],[684+a,175,178],[663+a,208,183],[615+a,231,163]],2,colour,'#dc978a',5,6);
        }
      }
      if(opts.suit===2){
        swept('Part • amber peak',[[612,147,170],[620,179,179],[615,205,169],[588,226,148]],
          [[649,146,156],[641,181,182],[634,209,168],[588,226,148]],0,'#fbc090','#995454',7,8);
      }
    }
    head.traverse(o=>{
      if(!o.isMesh||!o.geometry.attributes.color||o.material===style||o.name.includes('White forelock'))return;
      const a=o.geometry.attributes.color,tone=new T.Color(dye);
      for(let i=0;i<a.count;i++)a.setXYZ(i,a.getX(i)*tone.r,a.getY(i)*tone.g,a.getZ(i)*tone.b);
    });
  }
// Batch static patches per pivot for the five-person campus. Keep the
  // animated eyelids, ears, side curls and their separate pivots intact.
  if(low){
    const groups=new Map();
    head.traverseVisible(o=>{
      if(!o.isMesh||o.material===style||!o.geometry.index||!o.matrix.equals(new T.Matrix4()))return;
      if(!groups.has(o.parent))groups.set(o.parent,[]);
      groups.get(o.parent).push(o);
    });
    for(const [parent,items] of groups){
      if(items.length<2)continue;
      const pos=[],rgb=[],indices=[];
      for(const part of items){
        const geom=part.geometry,{position,color}=geom.attributes,first=pos.length/3;
        for(let i=0;i<position.array.length;i++)pos.push(position.array[i]);
        if(color)for(let i=0;i<color.array.length;i++)rgb.push(color.array[i]);
        else for(let j=0;j<position.count;j++)rgb.push(...part.material.color.toArray());
        for(const index of geom.index.array)indices.push(first+index);
        geom.dispose();parent.remove(part);
      }
      const merged=new T.BufferGeometry();
      merged.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      merged.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      merged.setIndex(indices);merged.computeVertexNormals();
      const mesh=new T.Mesh(merged,paint);
      mesh.name=parent.name+' • painted locks';mesh.castShadow=parent===head;
      parent.add(mesh);
    }
  }
  const outfit=opts.headOnly?null:scope.makeMamboOutfit?.(body,opts);
  const smooth=(x)=>{const a=Math.min(1,Math.max(0,x));return a*a*(3-2*a)};
  const bump=(q,when,d)=>Math.exp(-(((q-when)/d)**2));
  function pose(seconds=0,action='reference',strength=1,speech=null,deferFace=false){
    const t=seconds,s=strength,ref=action==='reference',swing=sin(t*3.42);
    const reveal=action==='jackpot'?dieReveal(t):null;
    const amount=a=>a===action?s:0;
    const cheer=amount('cheer'),work=amount('work'),oops=amount('oops'),wave=amount('wave');
    const active=amount('give')+amount('take'),call=amount('call');
    const beat=sin(t*19.5),hop=(t*1.31)%1,h=Math.max(0,1-((hop-.45)/.37)**2);
    const q=t%4,smug=amount('smug'),wink=amount('wink'),act=smug+wink;
    const phase=(u)=>smooth((u-.05)/.33)*smooth((3.97-u)/.35);
    const time=(u)=>phase(u)*(1+.14*bump(u,.42,.09)-.09*bump(u,.56,.11));
    const nod=(u)=>bump(u,.9,.072)+.85*bump(u,1.12,.078)+.7*bump(u,2.69,.09);
    const lift=nod(q),a=time(q),snatch=bump(q,1.87,.19);
    const lean=(u)=>(.118*smug-.143*wink)*time(u)+smug*(.034*nod(u)-.28*bump(u,1.87,.23))+.028*act*sin(5.5*u)*time(u);
    const j=ref||act?0:1,level=speech?.level||0;
    body.position.y=cheer*h*60+call*(1+beat)*4+act*lift*6+level*3;
    body.position.x=act*a*4*sin(t*4);
    pivot.rotation.set(j*(-.045+.04*work-.055*cheer+.024*swing+.033*call*beat+.10*oops*cos(t*16))+
        a*(.077*smug-.055*wink)-act*(.055*lift+.022*sin(6*t))-.064*level,
      j*(sin(t*1.92)*.095+.08*active)+a*(.10*wink-.123*smug+.04*sin(t*2))+.24*smug*snatch,
      j*(.033*swing+.09*wave-.135*oops+.067*call*sin(9*t))+lean(q));
    neck.position.y=331+j*sin(3.2*t)*2.5+act*(lift*2-5*bump(q,.19,.12));
    const flick=(u)=>bump(u,.73,.057)-.54*bump(u,.83,.072)+bump(u,2.47,.081)-.4*bump(u,2.58,.065);
    ears.forEach((ear,i)=>{
      const twitch=flick(q-.093*i);
      ear.rotation.set(.094*twitch+.094*level,.052*twitch,(i===0?1:-1)*(
        j*(.084*sin(4*t+i)+.16*oops+.07*call*beat)+.153*twitch+
        a*act*(.07*sin(6*t+i)+.23*nod(q-.053*i)-.16*snatch)+.105*level));
    });
    locks.forEach((g,i)=>{
      const side=i===0?-1:1;
      g.rotation.z=side*(j*(.022*sin(3*t+i)+.065*cheer*sin((hop-.17)*tau)+.042*call*beat+.047*oops*sin(t*13))+
        act*a*(.016*sin(t*5+i)+.047*nod(q-.09))+.013*level)+.54*(lean(q-.12)-lean(q));
      g.rotation.x=act*a*.04*sin(t*5+i)+.06*cheer*sin(t*8-.57);
    });
    outfit?.pose(t,call?'reference':action,strength);
    let expr=ref?'reference':oops>.3?(t%.83<.49?'squeeze':'oops'):cheer>.4?'cheer':call?(beat>.2?'reference':beat<-.5?'small':'vowel'):
      (t+1.3)%3.35<.123?'blink':work+active+wave>.4?'small':'idle';
    if(act)expr=q<.14||q>3.84?'reference':q<.235||q>3.71?'blink':
      wink?(q<.43||q>3.37?'small':q>2.32&&q<2.54?'cheer':'wink'):
      q<.58||q>3.39?'glance':q>1.74&&q<2.23?'wink':q>2.23&&q<2.34?'blink':'smug';
    const dance=mamboStep(t,action,s);
    if(dance){
      if(!opts.headOnly){body.position.x=22*dance.sway;body.position.y+=17*dance.rise}
      pivot.rotation.z+=.146*dance.sway;
      pivot.rotation.y+=.17*dance.sway;
      pivot.rotation.x-=.092*dance.rise;
      // Sweep the lower curls behind the open hands as the palms pass
      // cheek height. The roots stay on their original hairline pivots.
      const sweep=!opts.headOnly&&lead?smooth(dance.open/.29)*smooth((1-dance.open)/.32):0;
      locks.forEach(g=>{
        g.rotation.z-=.087*s*cos(t*tau);
        g.rotation.x+=.29*sweep;
      });
      ears.forEach((ear,i)=>ear.rotation.z+=(i?1:-1)*.23*dance.rise);
      expr=dance.face;
    }
    if(reveal){
      if(!opts.headOnly)body.position.y+=74*reveal.air;
      neck.position.y-=reveal.dip*12;
      pivot.rotation.x-=.145*reveal.stretch;
      pivot.rotation.z+=reveal.tilt;
      pivot.rotation.y+=.16*reveal.look;
      ears.forEach((ear,i)=>ear.rotation.z+=(i?1:-1)*(.11*reveal.air+.32*reveal.dip));
      locks.forEach((g,i)=>g.rotation.z+=(i?1:-1)*(.12*reveal.air+.094*reveal.dip));
      expr=reveal.face;
    }
    if(opts.headOnly)for(const g of locks){g.rotation.z*=.18;g.rotation.x*=.2}
    if(ref){
      const press=bump(q,.59,.275)+.83*bump(q,2.38,.3);
      pivot.rotation.z+=.081*press*sin(2*q+1.8);
      pivot.rotation.x+=.089*press;
      neck.position.y-=5.5*press;
      if(press>.43)expr='snuggle';
    }
    // Anticipation from eye movement precedes the tilt. Reuse gaze steps
    // on a held pose to avoid uploading a whole face texture every tick.
    const eyeX=reveal?.look??(smug?.72-.34*bump(q,.82,.1)-1.24*bump(q,1.62,.13):wink?.39:0);
    const eyeY=reveal?-.7*reveal.shine:smug?-.23*lift:0;
    if(speech)expr=expr+'/'+speech.mouth;
    if(!deferFace)art?.draw(expr,eyeX,eyeY);
  }
  pose(0,'reference',1);
  return {root,pose,outfit,head:pivot,expression:(name,x,y)=>art?.draw(name,x,y)};
}
scope.makeMambo=makeMambo;
})(typeof window==='undefined'?globalThis:window);
