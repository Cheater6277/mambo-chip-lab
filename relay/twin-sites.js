/* Tiny workstation vignettes for the collaboration map. Each is complete
   without external symbols, fonts, images, or document-scoped paint IDs. */
(function(scope){
'use strict';
const ink='#19375d',slate='#42628c',blue='#2364d1',sky='#79b6f7',snow='#fff',ice='#e0f2ff',
  steel='#89acd1',mint='#37d2af',jade='#087d78',sun='#ffb328',amber='#ce651d',violet='#7551d1';
const rect=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
const oval=(x,y,w,h,c)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}"/>`;
const dot=(x,y,r,c)=>oval(x,y,r,r,c);
const path=(d,c)=>`<path d="${d}" fill="${c}"/>`;
const line=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const group=(transform,content)=>`<g transform="${transform}">${content}</g>`;
const row=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
// Receding edges head up to the right. The front stays broad enough for
// a recognisable silhouette when the entire map uses 60 px thumbnails.
function block(x,y,w,h,d,front,side,top){
  const a=d*.52;
  return path(`M${x} ${y}l${d} -${a}h${w}l-${d} ${a}Z`,top)+
    path(`M${x+w} ${y}l${d} -${a}v${h}l-${d} ${a}Z`,side)+
    rect(x,y,w,h,1,front);
}
function chip(x,y,size,c){
  return group(`translate(${x} ${y}) scale(${size/32})`,
    row(4,i=>group('rotate('+i*90+')',line('M-8 -12V-19M0 -12V-19M8 -12V-19',sun,4)))+
    rect(-15,-15,30,30,4,ink)+rect(-9,-9,18,18,2,c)+dot(-10,-10,2,snow));
}
const tile=path('M7 71L45 54H167V63Q167 66 163 68L126 91H10Q7 91 7 87Z','#89acd7')+
  path('M7 75L47 52H164Q170 52 165 57L125 83H11Q5 83 7 75Z','#cce3fb')+
  path('M7 76L46 49H164Q170 49 165 54L125 80H11Q5 80 7 76Z','#eef7ff')+
  oval(84,72,63,7,'#a7c7ec');
const scenes={
  supplier(){
    // Prefilled adhesive cartridges and a taped material case.
    const barrel=(x,y,c)=>group(`translate(${x} ${y})`,
      rect(-5,-2,10,7,2,slate)+rect(-12,-5,24,5,2,steel)+
      rect(-15,8,30,47,4,'#7093ba')+rect(-13,9,26,44,3,ice)+
      rect(-12,17,24,33,3,c)+rect(-10,17,4,31,2,'#ffefa5')+
      path('M-14 51H14L6 59H-6Z',steel)+rect(-5,58,10,7,2,ink)+
      rect(-18,3,36,9,3,slate)+oval(0,3,18,3,'#94bee9')+
      rect(-13,24,26,20,2,snow)+path('M0 26C-2 31 -7 34 -6 37A6 6 0 0 0 6 37C7 34 2 31 0 26Z',amber));
    return block(22,63,67,13,17,slate,ink,steel)+barrel(77,4,sun)+barrel(42,9,'#ff9a20')+
      block(77,45,56,34,21,'#f6a03d','#d66d25','#ffcc70')+
      path('M98 45L119 34H131L110 45V59H98Z','#fff0be')+
      rect(84,62,24,12,2,snow)+row(4,i=>rect(87+i*5,64,2,8,0,ink))+
      line('M119 66V57M115 61L119 57L123 61',amber,3);
  },
  vendor(){
    // A service bay with a drive unit, a tool case and an open-end spanner.
    return block(46,17,80,49,11,slate,ink,'#79a3d7')+
      row(4,i=>row(7,j=>dot(54+11*j,24+11*i,1.5,steel)))+
      block(22,51,109,11,22,steel,slate,ice)+
      block(25,60,11,17,6,slate,ink,steel)+block(113,60,11,17,6,slate,ink,steel)+
      block(23,29,44,28,12,blue,ink,sky)+dot(45,43,15,ink)+dot(45,43,11,steel)+
      dot(45,43,6,snow)+rect(29,38,15,10,3,ice)+dot(29,43,5,slate)+
      line('M53 60V52H75V60',ink,5)+block(37,63,52,18,7,'#f19024',amber,'#ffce57')+
      rect(37,63,52,6,1,sun)+rect(58,66,10,7,1,ink)+
      group('rotate(36 108 42)',
        path('M101 31Q84 16 102 1V17H115V1Q133 16 116 31L116 70A8 8 0 0 1 100 70Z',ink)+
        path('M103 30Q90 20 99 8V20H118V8Q127 20 113 30L113 69A5 5 0 0 1 103 69Z',ice)+
        rect(106,31,4,27,2,steel)+dot(108,68,3,slate));
  },
  client(){
    // Customer products, with the package being qualified on the display.
    return block(34,17,93,51,7,'#403375','#2c275d','#a196f8')+
      rect(39,21,83,40,3,'#9578f0')+path('M39 50L76 21H100L49 61H39Z','#b5a1ff')+
      chip(81,41,25,'#80e9f4')+block(15,78,93,4,19,'#8d9ecb','#596296','#e7e5ff')+
      path('M34 69H117L108 74H25Z','#8277c8')+rect(51,75,21,2,1,'#a0a4cc')+
      rect(117,31,31,50,6,ink)+rect(120,34,25,43,4,'#c6adfa')+
      rect(127,35,12,3,1,ink)+rect(123,53,19,16,3,violet)+
      path('M124 53L132 45L141 53Z',violet)+rect(129,59,7,10,1,snow)+
      path('M98 24V13Q98 3 107 3H140Q149 3 149 13V19Q149 27 140 27H118L108 33V27Q98 27 98 24Z',violet)+
      row(3,i=>dot(113+i*10,15,2.8,snow));
  },
  office(){
    // Shift planning desk, trend display and swivel chair.
    return block(37,48,9,28,13,steel,slate,ice)+block(125,48,10,26,12,steel,slate,ice)+
      block(26,47,112,8,18,'#c18a5f','#90674a','#ffd597')+
      rect(81,38,27,5,2,slate)+rect(90,28,9,13,1,ink)+
      rect(59,4,72,34,5,ink)+rect(63,8,64,25,2,'#e4f6ff')+
      row(4,i=>rect(68+i*6,27-4*i,4,4+4*i,1,sky))+
      line('M95 25L102 18L109 22L120 12',blue,3.4)+dot(120,12,3,mint)+
      path('M73 43H109L105 47H69Z',slate)+
      path('M41 32Q16 28 19 12Q36 12 41 32M42 32Q39 15 55 11Q59 28 42 32',jade)+
      path('M40 34Q27 14 39 5Q50 14 40 34',mint)+path('M28 28H53L49 44H32Z',blue)+
      rect(116,36,13,10,2,snow)+oval(122.5,36,6.5,2.3,amber)+
      line('M77 66V76M62 80L77 76L93 80',ink,5)+
      rect(52,58,51,9,4,ink)+rect(48,55,50,9,4,blue)+
      rect(44,33,41,27,9,'#194caa')+rect(46,33,35,23,8,'#438afb')+
      rect(51,37,25,4,2,sky)+rect(62,50,8,15,2,slate);
  },
  lab(){
    // Optical microscope, objective turret, slide and sample flask.
    return block(27,71,79,10,12,jade,'#10576f','#96ebe5')+
      path('M84 70V58Q106 50 97 33Q93 27 78 25V11Q117 12 118 41Q118 63 100 71Z','#286c8e')+
      path('M80 14Q111 15 112 41Q112 52 100 60Q112 31 80 24Z','#4ed0d0')+
      line('M62 67L76 56H100',slate,9)+
      rect(31,50,56,6,2,ink)+rect(41,47,29,4,1,'#65d8e9')+rect(51,45,10,4,1,'#e96c89')+
      group('rotate(25 65 25)',rect(57,3,16,16,2,slate)+rect(54,0,22,7,2,ink)+
        rect(52,12,27,24,4,'#9bbfe2')+rect(56,12,13,24,3,snow)+
        rect(48,31,35,7,3,ink)+rect(54,37,11,7,1,jade)+rect(70,37,9,5,1,steel))+
      dot(97,44,12,ink)+dot(97,44,7,'#a4c6ef')+dot(97,44,3,snow)+
      path('M124 35H139V48L154 70Q157 78 149 78H114Q106 78 109 70L124 48Z','#71b7d7')+
      path('M128 37H135V50L150 73H113L128 50Z',snow)+
      path('M121 60Q127 57 141 60L150 73H113Z','#14baab')+
      rect(121,31,21,6,2,slate)+dot(132,65,2.5,snow)+dot(126,70,2,snow);
  },
  line(){
    // Windowed equipment, a stack light and a roller transfer port.
    return block(23,24,92,52,16,'#9abce0','#648ab4','#e6f5ff')+
      block(32,15,79,11,14,sky,slate,'#bcdeff')+rect(30,18,84,7,2,blue)+
      rect(28,28,61,34,3,ink)+rect(32,31,53,27,2,'#24638c')+
      line('M35 36H81M42 38V54M77 38V54','#adcbe6',4)+rect(51,35,16,11,2,snow)+
      rect(57,44,5,8,1,sun)+rect(45,53,28,4,1,mint)+
      rect(92,28,20,34,2,snow)+rect(95,31,14,15,2,ink)+rect(97,33,10,9,1,sky)+
      dot(102,53,4,'#ef614f')+rect(30,65,79,8,2,'#5881b4')+
      rect(118,1,10,21,3,ink)+rect(117,2,12,5,1,'#ef6054')+
      rect(117,8,12,5,1,sun)+rect(117,14,12,6,1,mint)+
      block(85,65,64,17,14,blue,slate,ice)+
      row(6,i=>line('M'+(89+10*i)+' 63l9 -5',steel,4))+
      block(108,52,21,11,9,'#faac2b','#bf6425','#ffe089')+
      rect(91,70,16,5,2,mint)+rect(137,70,6,5,2,snow);
  },
  quality(){
    // Inspection sheet beside a package under a magnifying glass.
    return block(38,11,62,68,6,slate,ink,steel)+rect(42,15,54,60,3,snow)+
      rect(53,7,31,11,3,jade)+dot(68,9,7,jade)+dot(68,9,3,ice)+
      row(3,i=>group('translate(0 '+15*i+')',
        line('M49 30l4 4 7 -8',jade,3.5)+rect(65,28,23,5,2,'#90b4d5')))+
      line('M115 52L139 76',ink,13)+line('M128 64L140 76',jade,13)+
      dot(107,44,29,ink)+dot(107,44,24,'#a0f0e5')+dot(107,44,21,'#eafffd')+
      chip(107,44,25,mint)+path('M91 47Q88 30 109 25L107 29Q95 31 91 47','#fff');
  }
};
scope.twinSite=function(key){
  const scene=Object.hasOwn(scenes,key)?scenes[key]:scenes.office;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -6 176 100" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round">'+tile+scene()+'</svg>';
};
})(window);
