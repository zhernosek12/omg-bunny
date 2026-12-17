function spawnBoss(){const side=Math.random()<.5?-1:1;boss={x:side<0?-120:W+120,y:(GY0+GY1)/2,hp:70+wave*10,face:-side,walk:0,state:'enter',target:null,eat:0,roarT:3.5,roar:0,flash:0,kx:0,ky:0,jaw:0,ears:0,earsV:0,stepAcc:0,sc:.95,dead:false,chomps:0,enterT:0};boss.maxhp=boss.hp;banner={t:0,text:'БОСС!',sub:'Большой злой кролик',boss:1};SFX.roar();shake=Math.max(shake,8);boss.roar=1.2}

function updBoss(dt){const B=boss;B.flash-=dt;B.x+=B.kx*dt;B.y+=B.ky*dt;const dmp=Math.pow(.01,dt);B.kx*=dmp;B.ky*=dmp;B.y=clamp(B.y,GY0+10,GY1);B.roar=Math.max(0,B.roar-dt);B.roarT-=dt;
let moving=false;
if(B.roarT<=0&&B.state!=='eat'){B.roarT=rnd(6,9);B.roar=1.3;SFX.roar();shake=Math.max(shake,9);for(let i=0;i<2+Math.min(3,wave/5|0);i++){spawnBunny(Math.random()<.4?'fast':'normal')}efx.push({type:'ring',x:B.x,y:B.y-60,life:.6,max:.6})}
if(B.roar>0){}
else if(B.state==='enter'){if(!B.target||B.target.state!=='ok'){B.target=chooseBed(B.x,B.y,B)}
if(B.target){const tx=B.target.x+(B.x<B.target.x?-48:48),ty=B.target.y+3,dx=tx-B.x,dy=ty-B.y,d=Math.hypot(dx,dy);if(Math.abs(dx)>3)B.face=dx>0?1:-1;if(d>6){const sp=70*dt;B.x+=dx/d*Math.min(d,sp);B.y+=dy/d*Math.min(d,sp)*.8;moving=true}else{B.state='eat';B.eat=0;B.target.tugger=B;B.target.state='tug';B.face=B.target.x>B.x?1:-1}}
else{const tx=lerp(B.x,P.x,.5),dx=P.x-B.x;if(Math.abs(dx)>80){B.x+=Math.sign(dx)*60*dt;moving=true;B.face=Math.sign(dx)}}}
else if(B.state==='eat'){const bd=B.target;if(!bd||bd.tugger!==B){B.state='enter';B.target=null}else{B.eat+=dt/1.9;bd.rise=Math.min(.7,B.eat*.9);bd.shake=1;B.jaw=.5+.5*Math.sin(T*18);if(B.eat>=1){bd.state='lost';bd.tugger=null;bd.rise=0;lostCnt++;SFX.chomp();SFX.lost();B.chomps++;B.state='enter';B.target=null;efx.push({type:'lostc',x:bd.x,y:bd.y-40,life:1.4,max:1.4});for(let i=0;i<14;i++)parts.push({type:'dirt',x:bd.x,y:bd.y,z:30,vx:rnd(-160,160),vy:rnd(-30,30),vz:rnd(80,240),life:rnd(.5,1),max:1,size:rnd(2,5),col:i%2?'#f07a1c':'#6b4226'});if(bedsLeft()===0)gameOver()}}}
if(B.state!=='eat')B.jaw=lerp(B.jaw,B.roar>0?1:.15+Math.sin(T*3)*.08,dt*10);
if(moving){const pw=B.walk;B.walk+=dt*5.5;if(Math.floor(pw/Math.PI)!==Math.floor(B.walk/Math.PI)){SFX.stomp();shake=Math.max(shake,3.5);dust(B.x+B.face*10,B.y,6,1.2)}}
const tgt=(moving?.25:0)+(B.roar>0?-.35+Math.sin(T*30)*.1:0);B.earsV+=(tgt-B.ears)*90*dt;B.earsV*=Math.pow(.01,dt);B.ears+=B.earsV*dt}

function hurtBoss(dmg,kx,ky){const B=boss;if(!B||B.dead)return;B.hp-=dmg;B.flash=.08;B.kx+=kx*.15;B.ky+=ky*.1;SFX.hit();for(let i=0;i<3;i++)efx.push({type:'puff',x:B.x+rnd(-30,30),y:B.y-110+rnd(-40,40),vx:rnd(-90,90),vy:rnd(-90,30),life:.35,max:.35,size:rnd(5,10)});
if(B.state==='eat'&&dmg>=3){if(B.target){B.target.tugger=null;B.target.state='ok'}B.state='enter';B.target=null;B.eat=0}
if(B.hp<=0)killBoss()}

function killBoss(){const B=boss;B.dead=true;score+=500;kills++;freeze=.15;shake=22;SFX.roar();SFX.poof();const k=B.sc*ds(B.y),set=SETS.boss,fx=B.face>0?-1:1;
if(B.target&&B.target.tugger===B){B.target.tugger=null;B.target.state='ok'}
for(const p of KPARTS){const im=set[p];parts.push({type:'debris',img:im,x:B.x+rnd(-30,30)*k,y:B.y+rnd(-8,8),z:rnd(30,160)*k,vx:rnd(-380,380),vy:rnd(-60,60),vz:rnd(260,560),rot:0,vr:rnd(-12,12),ax:im.width/2,ay:im.height/2,k,fx,life:3,max:3,bounces:0})}
for(let i=0;i<40;i++)efx.push({type:'puff',x:B.x+rnd(-60,60),y:B.y-100+rnd(-70,70),vx:rnd(-300,300),vy:rnd(-300,100),life:rnd(.4,.9),max:.9,size:rnd(8,22)});
for(let i=0;i<14;i++)efx.push({type:'star',x:B.x,y:B.y-120,vx:rnd(-420,420),vy:rnd(-520,-150),rot:rnd(0,6),vr:rnd(-10,10),life:1.3,max:1.3,size:rnd(.25,.45)});
efx.push({type:'text',x:B.x,y:B.y-200,text:'+500',col:'#ffe14a',life:1.6,max:1.6,vy:-60,size:44});
pickups.push({x:clamp(B.x-30,60,W-60),y:B.y,kind:2,t:0,life:20});pickups.push({x:clamp(B.x+30,60,W-60),y:B.y,kind:3,t:0,life:20});
banner={t:0,text:'БОСС ПОВЕРЖЕН!',sub:'+500 очков'};SFX.wave()}

function drawBoss(B){const k=B.sc*ds(B.y);const set=B.flash>0?SETS.bossW:SETS.boss;shadow(B.x,B.y+2,80*k,.32);
ctx.save();ctx.translate(B.x,B.y);const fx=B.face>0?-1:1;ctx.scale(fx*k,k);
const st=Math.sin(B.walk),sb=Math.abs(Math.cos(B.walk));const rock=B.state==='enter'?st*.06:0;const roarSh=B.roar>0?Math.sin(T*45)*2:0;ctx.rotate(rock);
const o=(n,x,y)=>[n,x-57,y-204];
const l1=Math.max(0,st)*10,l2=Math.max(0,-st)*10;
dp(set.k_arm2,-57+-5+26+roarSh,-204+128+25-sb*4,26,10,B.roar>0?-.9:Math.sin(B.walk)*.3);
dp(set.k_leg2,-57+10+30,-204+160+38-l2,30,38,0);dp(set.k_foot1,-57+8+26-st*6,-l2,26,22,0);
dp(set.k_leg1,-57+48+34,-204+146+52-l1,34,52,0);dp(set.k_foot2,-57+58+29+st*6,-l1,29,24,0);
const by=-sb*5;dp(set.k_body,-57+26+44,-204+102+41+by,44,41,0,1+Math.sin(T*4)*.015,1-Math.sin(T*4)*.015);
const hy=by*1.2+(B.roar>0?-6:0);
dp(set.k_ears,-57+38+18,-204+70+hy,18,70,B.ears);
const jo=B.jaw*10;dp(set.k_jaw,-57+18+33+roarSh,-204+88+17+hy+jo,33,17,B.jaw*.12);
dp(set.k_head,-57+20+32+roarSh,-204+55+27+hy,32,27,B.roar>0?-.08:0);
const eat=B.state==='eat';const ar=B.roar>0?-1.2:(eat?-.5+Math.sin(T*18)*.2:-Math.sin(B.walk)*.25);
dp(set.k_paw2,-57+2+13,-204+152+17+by+(B.roar>0?-30:0),13,17,0);
ctx.save();ctx.translate(-57+50+14,-204+118+8+by);ctx.rotate(ar);dp(set.k_arm1,0,0,14,8);dp(set.k_paw1,-8+12+3,35+5,17,18,0);ctx.restore();
ctx.restore();
const w=200;txt('БОСС',W/2,82,18,'#ffd1dc','center');ctx.fillStyle='rgba(30,10,30,.6)';rr(W/2-w,96,w*2,16,8);ctx.fill();ctx.fillStyle='#ff3d6b';rr(W/2-w+3,99,(w*2-6)*Math.max(0,B.hp/B.maxhp),10,5);ctx.fill()}
