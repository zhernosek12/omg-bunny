const keys={};const M={x:900,y:330,down:false,on:false};let touchMode=false;const joy={id:null,cx:0,cy:0,dx:0,dy:0},atk={id:null};

function visibleWeapons(){return unlockedIdx(wave||1)}
function switchW(n){if(n===P.weapon)return;if(!WEP[n]||WEP[n].lvl>wave||WEP[n].ammo<=0){SFX.empty();return}P.weapon=n;P.swing=-1;P.cd=Math.max(P.cd,.12);P.recoil=-.6}
function cycleW(d){const vis=visibleWeapons();if(!vis.length)return;let i=vis.indexOf(P.weapon);if(i<0)i=0;for(let k=1;k<=vis.length;k++){const n=vis[((i+d*k)%vis.length+vis.length)%vis.length];if(WEP[n].ammo>0){switchW(n);return}}}

function toL(e){return{x:(e.clientX-OX)/S,y:(e.clientY-OY)/S}}
const SLOT_W=76,SLOT_H=54,SLOT_GAP=6;
function slotCount(){return visibleWeapons().length||1}
function slotRect(i){const n=slotCount(),tw=n*SLOT_W+(n-1)*SLOT_GAP;return{x:W/2-tw/2+i*(SLOT_W+SLOT_GAP),y:H-62,w:SLOT_W,h:SLOT_H}}
const btnPlay={x:W/2-130,y:392,w:260,h:70};const btnRestart={x:W/2-146,y:400,w:292,h:66};
const inR=(p,r)=>p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h;
const ATK={x:W-120,y:H-150,r:66};

function uiClick(p){if(state==='menu'){if(inR(p,btnPlay)){startGame();return true}return false}
if(state==='over'){if(overT>1&&inR(p,btnRestart)){startGame();return true}return true}
const vis=visibleWeapons();for(let i=0;i<vis.length;i++)if(inR(p,slotRect(i))){switchW(vis[i]);return true}
if(p.x>W-70&&p.y<60){muted=!muted;return true}
return false}

addEventListener('keydown',e=>{ac();keys[e.code]=true;if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
const dn={Digit1:0,Digit2:1,Digit3:2,Digit4:3,Digit5:4,Digit6:5,Digit7:6,Digit8:7,Digit9:8}[e.code];if(dn!==undefined){const vis=visibleWeapons();if(vis[dn]!==undefined)switchW(vis[dn])}if(e.code==='KeyQ')cycleW(-1);if(e.code==='KeyE')cycleW(1);if(e.code==='KeyM')muted=!muted;
if((e.code==='Enter'||e.code==='Space')&&(state==='menu'||(state==='over'&&overT>1)))startGame();if(e.code==='KeyP'||e.code==='Escape'){if(state==='play'||state==='between'){paused=!paused}}});
addEventListener('keyup',e=>{keys[e.code]=false});
cv.addEventListener('wheel',e=>{e.preventDefault();cycleW(e.deltaY>0?1:-1)},{passive:false});
cv.addEventListener('pointerdown',e=>{ac();const p=toL(e);if(e.pointerType==='touch'||e.pointerType==='pen'){touchMode=true}else{touchMode=false;M.on=true;M.x=p.x;M.y=p.y}
if(uiClick(p))return;if(paused){paused=false;return}
if(touchMode){if(p.x<W*.5){joy.id=e.pointerId;joy.cx=p.x;joy.cy=p.y;joy.dx=0;joy.dy=0}else atk.id=e.pointerId}else if(e.button===0)M.down=true;try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{const p=toL(e);if(e.pointerType==='mouse'){M.x=p.x;M.y=p.y;M.on=true;touchMode=false}if(e.pointerId===joy.id){let dx=p.x-joy.cx,dy=p.y-joy.cy;const d=Math.hypot(dx,dy),R=55;if(d>R){dx*=R/d;dy*=R/d}joy.dx=dx/R;joy.dy=dy/R}});
const pup=e=>{if(e.pointerId===joy.id){joy.id=null;joy.dx=joy.dy=0}if(e.pointerId===atk.id)atk.id=null;if(e.pointerType==='mouse')M.down=false};
cv.addEventListener('pointerup',pup);cv.addEventListener('pointercancel',pup);cv.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;M.down=false;if(state==='play')paused=true});
