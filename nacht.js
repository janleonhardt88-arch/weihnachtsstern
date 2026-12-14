'use strict';
(()=>{
 const sky=document.getElementById('sky'), c=sky.getContext('2d');
 function draw(){
  const w=sky.clientWidth, h=sky.clientHeight, px=Math.min(2,window.devicePixelRatio||1);
  sky.width=Math.round(w*px);sky.height=Math.round(h*px);
  c.scale(px,px);
  let seed=127;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  function dot(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
  function polygon(color,points){c.fillStyle=color;c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.closePath();c.fill()}
  function glow(x,y,r,color){
    let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#93b7d500');
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
  const bg=c.createLinearGradient(0,0,0,h);
  [[0,'#061126'],[.4,'#102748'],[.76,'#1c4062'],[.97,'#6991a6'],[1,'#152c40']].forEach(([t,col])=>bg.addColorStop(t,col));
  c.fillStyle=bg;c.fillRect(0,0,w,h);
  glow(.12*w,.74*h,.5*w,'#578da042');glow(.52*w,.88*h,h*.42,'#eec69333');
  const star=document.querySelector('.star').getBoundingClientRect();
  const sy=star.top+scrollY+star.height/2;
  for(let i=0;i<w*h/1150;i++){
   const x=w*rand(),y=h*rand();
   c.globalAlpha=(.28+.7*rand())*(y>h*.25&&Math.abs(x-.5*w)<230?.24:.93);
   dot(x,y,.23+1.04*rand()**3,rand()<.25?'#ffd89c':'#f1f5ff');
  }
  c.globalAlpha=1;
  if(!document.body.classList.contains('playing')){
   const dx=Math.min(.46*w,455),lift=Math.min(h*.10,sy*.8);
   const arc=t=>sy+lift*(.94*t-1.82*t*t);
   for(let i=0;i<500;i++){
    const t=rand();c.globalAlpha=(1-t**1.5)*(.22+.64*rand());
    dot(w*.5+dx*t,arc(t)+(rand()+rand()-1)*(2+t*18),.25+.94*rand(),rand()<.4?'#ffe5b2':'#dfaa5b')
   }
   c.globalAlpha=1;
   let line=c.createLinearGradient(w*.5,0,w*.5+dx,0);
   line.addColorStop(0,'#ffe6ad');line.addColorStop(1,'#ffd08e00');
   c.strokeStyle=line;c.lineWidth=.85;c.beginPath();
   for(let j=0;j<=80;j++)c.lineTo(w*.5+dx*j/80,arc(j/80));
   c.stroke();
  }
  const height=Math.min(145,h*.149);
  function tree(x,y,H,col){
   const b=.14+rand()*.10;
   c.fillStyle=col;c.fillRect(x-H*.017,y-.5*H,.034*H,.54*H);
   for(let j=1;j<=10;j++){
    const a=H*j/11;
    const spread=a*b*(.71+.38*rand());
    const yy=y-H+a;
    polygon(col,[[x,yy-H*(.1+j*.016)],[x-spread*.68,yy-H*.032],[x-spread,yy+.03*H],[x-.2*spread,yy],[x,yy+.045*H],[x+.34*spread,yy],[x+spread,yy+H*.024],[x+spread*.64,yy-H*.028]]);
   }
  }
  for(const [j,color] of ['#365676','#213d5c','#132e49','#0a1c31','#061326'].entries()){
   for(let x=-32;x<w+40;x+=2+rand()*(3+j*2)){
    const outer=Math.abs(x/w-.5)*2;
    const y=h-height*(.45-.122*j+.086*Math.sin(10*x/w+2*j)+.42*outer**3);
    const H=height*(.18+rand()*.36+j*.047)*(.93+.97*outer**5);
    c.fillStyle=color;c.fillRect(x,y-1,18,h-y+8);
    tree(x,y,H,color);
   }
  }
  const x=w*(w<550?.23:.205), y=h-height*.21, s=Math.min(height/110,w/440);
  c.save();c.translate(x,y);c.scale(s,s);
  function rect(x,y,a,b,col){c.fillStyle=col;c.fillRect(x,y,a,b)}
  glow(0,-24,67,'#ffc07538');
  polygon('#102338',[[-94,28],[-50,3],[-16,-3],[31,-1],[78,13],[104,30]]);
  rect(-31,-31,65,33,'#0b182a');polygon('#122234',[[-31,-29],[-12,-49],[9,-29],[9,0],[-31,0]]);
  rect(18,-56,7,18,'#0b182a');rect(17,-57,9,3,'#9bb6cb');
  polygon('#45637d',[[-12,-49],[22,-49],[41,-29],[9,-29]]);
  polygon('#d3dee6',[[-38,-27],[-13,-53],[21,-53],[41,-32],[8,-32],[-12,-48],[-35,-26]]);
  for(const [u,v] of [[-25,-19],[-4,-19],[19,-22]]){
   glow(u+3,v+5,16,'#ffb44d70');rect(u,v,7,10,'#ffc96b');rect(u+3,v,1,10,'#573723');rect(u,v+5,7,1,'#573723')
  }
  rect(8,-16,6,16,'#594635');dot(-12,-34,2.4,'#ffd27d');
  tree(-46,8,66,'#07182c');tree(52,12,75,'#07182c');tree(35,11,45,'#0b2031');
  polygon('#071527',[[-90,32],[-48,8],[6,0],[56,6],[110,32]]);
  c.restore();
 }
 let frame;
 function resize(){cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}
 new ResizeObserver(resize).observe(document.querySelector('main'));
 window.addEventListener('resize',resize);
 document.fonts.ready.then(resize);
 draw();
})();
