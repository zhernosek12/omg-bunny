const W=1280,H=580,GY0=282,GY1=466;
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
let S=1,OX=0,OY=0,DPR=1,VW=0,VH=0;
function resize(){DPR=Math.min(window.devicePixelRatio||1,2);VW=innerWidth;VH=innerHeight;S=Math.min(VW/W,VH/H);cv.width=Math.round(VW*DPR);cv.height=Math.round(VH*DPR);cv.style.width=VW+'px';cv.style.height=VH+'px';OX=(VW-W*S)/2;OY=(VH-H*S)/2}
addEventListener('resize',resize);resize();
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,pick=a=>a[Math.random()*a.length|0];
const ds=y=>0.8+(clamp(y,GY0,GY1)-GY0)/(GY1-GY0)*0.3;
const easeOutBack=t=>{const c=1.70158;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
const I={};
function loadAssets(){return fetch('assets/manifest.json').then(r=>r.json()).then(m=>Promise.all(Object.entries(m).map(([k,v])=>new Promise(r=>{const im=new Image();im.onload=()=>{I[k]=im;r()};im.onerror=r;im.src=v}))))}
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function tint(img,col){const c=mk(img.width,img.height),g=c.getContext('2d');g.drawImage(img,0,0);g.globalCompositeOperation='multiply';g.fillStyle=col;g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='destination-in';g.drawImage(img,0,0);return c}
function white(img){const c=mk(img.width,img.height),g=c.getContext('2d');g.drawImage(img,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);return c}
const BPARTS=['b_earL','b_earR','b_face','b_body','b_paw1','b_paw2','b_foot1','b_foot2','b_head'];
const KPARTS=['k_ears','k_head','k_jaw','k_body','k_paw1','k_paw2','k_arm1','k_arm2','k_leg1','k_leg2','k_foot1','k_foot2'];
const SETS={};
function buildSets(){
const mkset=(parts,f)=>{const o={};parts.forEach(p=>o[p]=f(I[p]));return o};
SETS.normal=mkset(BPARTS,i=>i);SETS.fast=mkset(BPARTS,i=>tint(i,'#e8c49a'));SETS.big=mkset(BPARTS,i=>tint(i,'#a9b0bb'));SETS.white=mkset(BPARTS,white);
SETS.boss=mkset(KPARTS,i=>i);SETS.bossW=mkset(KPARTS,white);
}
function dp(img,x,y,ax,ay,r,sx,sy,a){ctx.save();ctx.translate(x,y);if(r)ctx.rotate(r);if(sx!==undefined)ctx.scale(sx,sy===undefined?sx:sy);if(a!==undefined&&a<1)ctx.globalAlpha*=a;ctx.drawImage(img,-ax,-ay);ctx.restore()}
const FONT='"Arial Black","Segoe UI Black","Trebuchet MS",Impact,sans-serif';
function txt(s,x,y,size,fill,align,stroke,lw){ctx.font=`900 ${size}px ${FONT}`;ctx.textAlign=align||'left';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=lw||size*.24;ctx.strokeStyle=stroke||'#2a1430';ctx.strokeText(s,x,y);ctx.fillStyle=fill||'#fff';ctx.fillText(s,x,y)}
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function shadow(x,y,w,a){ctx.fillStyle=`rgba(40,28,10,${a})`;ctx.beginPath();ctx.ellipse(x,y,w,w*.28,0,0,7);ctx.fill()}
