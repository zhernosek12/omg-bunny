function spawnBunny(type,x,y){const t=BT[type];const side=x!==undefined?(x<W/2?-1:1):(Math.random()<.5?-1:1);const b={id:++uid,type,x:x!==undefined?x:(side<0?-60:W+60),y:y!==undefined?y:rnd(GY0+5,GY1-5),hp:t.hp+(wave>6&&type!=='fast'?Math.floor((wave-6)/3):0),z:0,vz:0,ph:rnd(0,1),air:false,face:-side,flash:0,kx:0,ky:0,state:'enter',target:null,tug:0,carry:null,eL:0,eLv:0,eR:0,eRv:0,sq:0,lean:0,dest:null,sc:t.sc,wait:0};b.maxhp=b.hp;bunnies.push(b);return b}

function chooseBed(x,y,self){let best=null,bd=1e9;for(const bd_ of beds){if(bd_.state!=='ok')continue;if(bd_.tugger&&bd_.tugger!==self)continue;const d=Math.hypot(bd_.x-x,(bd_.y-y)*1.4)+(bd_.claim&&bd_.claim!==self?140:0);if(d<bd){bd=d;best=bd_}}return best}

function hopToward(b,tx,ty,dt,mul){const t=BT[b.type];const prev=b.ph;b.ph+=dt*t.rate*mul;const p=b.ph%1,pp=prev%1;const AIR=.72;let arrived=false;const dx=tx-b.x,dy=ty-b.y,d=Math.hypot(dx,dy);if(Math.abs(dx)>3)b.face=dx>0?1:-1;
if(p<AIR){const a=p/AIR;b.z=Math.sin(Math.PI*a)*t.hopH*(mul>1?1.15:1);b.vz=Math.cos(Math.PI*a);b.air=true;if(d>1){const st=Math.min(d,t.spd*mul*dt);b.x+=dx/d*st;b.y+=dy/d*st*.8}}
else{if(b.air){b.sq=1;b.air=false;dust(b.x,b.y,3+(b.type==='big'?4:0),b.sc*ds(b.y));if(Math.random()<.25)SFX.hop()}b.z=0;b.vz=0}
if(pp>p&&false)arrived=false;if(d<7)arrived=true;return arrived}

function settle(b,dt){b.ph=0;b.z=Math.max(0,b.z-dt*300);if(b.z===0&&b.air){b.air=false;b.sq=1;dust(b.x,b.y,3,b.sc*ds(b.y))}}

function updBunny(b,dt){const t=BT[b.type];b.flash-=dt;b.sq=Math.max(0,b.sq-dt*5);b.x+=b.kx*dt;b.y+=b.ky*dt;const dmp=Math.pow(.004,dt);b.kx*=dmp;b.ky*=dmp;if(b.state!=='flee')b.y=clamp(b.y,GY0,GY1);else b.y=clamp(b.y,GY0-20,GY1+10);
let moving=false;
if(b.state==='enter'){if(!b.target||b.target.state!=='ok'||(b.target.tugger&&b.target.tugger!==b)){if(b.target&&b.target.claim===b)b.target.claim=null;b.target=chooseBed(b.x,b.y,b);if(b.target)b.target.claim=b;b.side=b.x<(b.target?b.target.x:640)?-1:1}
if(!b.target){if(!b.dest||Math.hypot(b.dest.x-b.x,b.dest.y-b.y)<10)b.dest={x:rnd(380,900),y:rnd(GY0,GY1)};hopToward(b,b.dest.x,b.dest.y,dt,1);moving=true}
else{const tx=b.target.x+b.side*30*ds(b.target.y),ty=b.target.y+2;moving=true;if(hopToward(b,tx,ty,dt,1)&&!b.air){b.state='tug';b.tug=0;b.target.tugger=b;b.target.state='tug';b.face=b.target.x>b.x?1:-1}}}
else if(b.state==='tug'){settle(b,dt);const bd=b.target;if(!bd||bd.tugger!==b){b.state='enter';return}b.tug+=dt/t.tug;bd.rise=Math.min(.55,b.tug*.55);bd.shake=1;b.lean=.14+Math.sin(T*16+b.id)*.09;
if(b.tug>=1){bd.state='gone';bd.tugger=null;bd.claim=null;bd.rise=0;b.carry=bd;b.state='flee';b.fleeDir=b.x<640?-1:1;SFX.pull();for(let i=0;i<8;i++)parts.push({type:'dirt',x:bd.x,y:bd.y,z:4,vx:rnd(-120,120),vy:rnd(-20,20),vz:rnd(120,260),life:rnd(.5,.9),max:.9,size:rnd(2,4)});top.push({type:'text',x:bd.x,y:bd.y-40,text:'ОЙ!',col:'#ff7a3a',life:.9,max:.9,vy:-50,size:22})}}
else if(b.state==='flee'){hopToward(b,b.fleeDir<0?-120:W+120,b.y,dt,1.18);moving=true;if(b.x<-90||b.x>W+90){b.carry.state='lost';b.dead=true;lostCnt++;SFX.lost();shake=Math.max(shake,5);top.push({type:'lostc',x:clamp(b.x,60,W-60),y:b.y-30,life:1.4,max:1.4});if(bedsLeft()===0)gameOver()}}
if(b.state!=='tug')b.lean*=Math.pow(.001,dt);
const tgtE=(b.air?(-b.vz*.55+.25):(b.state==='tug'?.35+Math.sin(T*16)*.15:.05))+(moving?.12:0);
b.eLv+=(tgtE-b.eL)*160*dt;b.eLv*=Math.pow(.006,dt);b.eL+=b.eLv*dt;
b.eRv+=(tgtE*1.15-b.eR)*110*dt;b.eRv*=Math.pow(.01,dt);b.eR+=b.eRv*dt}

function hurtBunny(b,dmg,kx,ky){b.hp-=dmg;b.flash=.1;b.kx+=kx;b.ky+=ky;SFX.hit();const k=b.sc*ds(b.y);
for(let i=0;i<5;i++)top.push({type:'puff',x:b.x+rnd(-15,15)*k,y:b.y-b.z-110*k+rnd(-20,20)*k,vx:rnd(-80,80)+kx*.1,vy:rnd(-80,40),life:rnd(.25,.45),max:.45,size:rnd(4,9)});
if(b.state==='tug'){if(b.target){b.target.tugger=null;b.target.state='ok';b.target.claim=null}b.state='enter';b.target=null;b.tug=0}
if(b.hp<=0)killBunny(b,kx,ky)}

function killBunny(b,kx,ky){b.dead=true;kills++;const t=BT[b.type];score+=t.score;freeze=.045;SFX.poof();const k=b.sc*ds(b.y),set=SETS[b.type],y0=b.y,z0=b.z;
const pl=[['b_head',0,-150,51,80],['b_body',0,-66,55,48],['b_paw1',-4,-53,22,19],['b_paw2',35,-52,20,17],['b_foot1',-23,-36,29,36],['b_foot2',26,-27,21,27]];
const fx=b.face>0?1:-1;
for(const[p,lx,ly,ax,ay]of pl){parts.push({type:'debris',img:set[p],x:b.x+lx*k*fx,y:y0+rnd(-6,6),z:z0-ly*k,vx:kx*rnd(.25,.6)+rnd(-160,160),vy:ky*.3+rnd(-50,50),vz:rnd(160,420),rot:0,vr:rnd(-14,14),ax,ay,k,fx,life:2.2,max:2.2,bounces:0})}
for(let i=0;i<14;i++)top.push({type:'puff',x:b.x+rnd(-25,25)*k,y:b.y-z0-90*k+rnd(-40,40)*k,vx:rnd(-160,160),vy:rnd(-200,60),life:rnd(.35,.7),max:.7,size:rnd(6,16)});
for(let i=0;i<4;i++)top.push({type:'star',x:b.x,y:b.y-z0-100*k,vx:rnd(-260,260),vy:rnd(-380,-120),rot:rnd(0,6),vr:rnd(-10,10),life:.9,max:.9,size:rnd(.18,.3)});
top.push({type:'text',x:b.x,y:b.y-z0-150*k,text:'+'+t.score,col:'#ffe14a',life:1,max:1,vy:-70,size:24});
if(b.carry){const bd=b.carry;returning.push({x:b.x,y:b.y,z:z0+170*k,bed:bd,t:0,sx:b.x,sy:b.y,sz:z0+170*k});bd.state='returning';top.push({type:'text',x:b.x,y:b.y-z0-200*k,text:'СПАСЕНА!',col:'#7dff6a',life:1.1,max:1.1,vy:-50,size:22})}
if(b.target&&b.target.claim===b)b.target.claim=null;
const chance=b.type==='big'?.6:(b.carry?.35:.12);if(Math.random()<chance)pickups.push({x:clamp(b.x,60,W-60),y:clamp(b.y,GY0,GY1),kind:Math.random()<.5?2:3,t:0,life:14})}

function drawBunny(b){const k=b.sc*ds(b.y);const set=b.flash>0?SETS.white:SETS[b.type];shadow(b.x,b.y+1,48*k*(1-Math.min(.5,b.z/90)),.28);
ctx.save();ctx.translate(b.x,b.y-b.z);const fx=b.face>0?1:-1;ctx.scale(fx*k,k);ctx.rotate(b.lean);const sq=b.air?-Math.max(0,b.vz)*.12:b.sq*.2;ctx.scale(1+sq,1-sq);
const air=b.air?1:0,tugging=b.state==='tug',carry=!!b.carry;const ft=air?(.35+b.vz*.25):0;
dp(set.b_foot1,-23+air*10,-air*6,29,73,ft);dp(set.b_foot2,26+air*8,-air*4,21,54,ft*.8);
const br=Math.sin(T*6+b.id)*.02;dp(set.b_body,0,-18,55,96,0,1+br,1-br);
const hb=air?b.vz*-4:(tugging?Math.sin(T*16)*3:Math.sin(T*5+b.id)*1.5);
dp(set.b_earL,-23,-183+hb,32,56,b.eL);dp(set.b_earR,16,-183+hb,20,56,b.eR*1.05+.04);
dp(set.b_face,0,-79+hb,51,110,b.state==='flee'?Math.sin(T*20)*.05:0);
if(carry)dp(I.Morkovka,6,-205+hb,50,50,1.45+Math.sin(T*12)*.1,1.45);
let p1=[-4,-53],p2=[35,-51],pr=0;if(air){p1=[-12,-62-b.vz*8];p2=[30,-60-b.vz*8];pr=-.5*b.vz}if(tugging){p1=[-44,-62+Math.sin(T*16)*4];p2=[-20,-58+Math.sin(T*16)*4];pr=-.3}if(carry){p1=[-18,-200+hb];p2=[28,-196+hb];pr=2.6}
dp(set.b_paw1,p1[0],p1[1],22,19,pr);dp(set.b_paw2,p2[0],p2[1],20,17,-pr*.7);ctx.restore();
if(b.maxhp>2&&b.hp<b.maxhp){const w=60*k*2;ctx.fillStyle='rgba(0,0,0,.45)';rr(b.x-w/2,b.y-b.z-250*k,w,6,3);ctx.fill();ctx.fillStyle='#ff4d6d';rr(b.x-w/2,b.y-b.z-250*k,w*b.hp/b.maxhp,6,3);ctx.fill()}}
