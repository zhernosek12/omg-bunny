function resetPlayer(){Object.assign(P,{x:640,y:470-90,vx:0,vy:0,face:1,walk:0,moving:0,blink:0,blinkT:2,recoil:0,swing:-1,hitSet:null,weapon:1,cd:0,thumbs:0,la:0,stepAcc:0})}

function shoulderLocal(){const bob=P.moving?Math.abs(Math.sin(P.walk))*6:0;return[16,-112-bob]}
function armChain(lx,ly){const[sx,sy]=shoulderLocal();const la=P.la-P.recoil*.35*(WEP[P.weapon].recoil||0);const c=Math.cos(la),s=Math.sin(la);return[sx+c*lx-s*ly,sy+s*lx+c*ly]}
function toWorld(l){const s=.5*ds(P.y);return[P.x+P.face*s*l[0],P.y+s*l[1]]}
function muzzleWorld(){const w=WEP[P.weapon];const ox=(w.muz[0]-w.grip[0])*w.ws,oy=(w.muz[1]-w.grip[1])*w.ws;const c=Math.cos(w.rot),s=Math.sin(w.rot);return toWorld(armChain(78-P.recoil*10+c*ox-s*oy,s*ox+c*oy))}

function aimTarget(){if(touchMode){let best=null,bd=1e9;const cands=bunnies.filter(b=>!b.dead);for(const b of cands){const d=Math.hypot(b.x-P.x,(b.y-P.y)*1.3)-(b.carry?250:0)-(b.state==='tug'?120:0);if(d<bd){bd=d;best=b}}
if(boss&&!boss.dead){const d=Math.hypot(boss.x-P.x,boss.y-P.y)-60;if(d<bd){bd=d;best={x:boss.x,y:boss.y,z:0,sc:1.1,boss:1}}}
if(best){const k=best.sc*ds(best.y);return[best.x,best.y-(best.z||0)-(best.boss?110:85*k)]}return[P.x+P.face*300,P.y-60]}return[M.x,M.y]}

function fire(){const w=WEP[P.weapon];if(w.ammo<=0){SFX.empty();P.cd=.3;cycleW(1);return}
if(w.melee){P.swing=0;P.hitSet=new Set();P.cd=w.cd;SFX.swing();trail=[];return}
if(w.bomb){if(w.ammo!==Infinity)w.ammo--;P.cd=w.cd;P.recoil=.4;const[mx,my]=muzzleWorld();const[tx,ty]=aimTarget();
if(w.bomb==='mine'){mines.push({x:P.x+P.face*22,y:P.y+8,dmg:w.dmg,armed:0});SFX.pick();efx.push({type:'text',x:P.x,y:P.y-70,text:'МИНА',col:'#ff6b6b',life:.9,max:.9,vy:-40,size:18});return}
const dx=tx-mx,dy=ty-my,dd=Math.max(80,Math.hypot(dx,dy));const airT=clamp(dd/700,.45,1.1);const vx=dx/airT,vy=dy/airT,vz=900*airT*.5+80;bombs.push({x:mx,y:my-40,z:80,vx,vy,vz,rot:0,vr:rnd(-7,7),fuse:airT+(w.bomb==='grenade'?.3:.15),kind:w.bomb,dmg:w.dmg,img:w.img,t:0});
SFX.swing();shake=Math.max(shake,w.shake);return}
if(w.ammo!==Infinity)w.ammo--;P.cd=w.cd;P.recoil=1;const[mx,my]=muzzleWorld();const[tx,ty]=aimTarget();const[sx,sy]=toWorld(shoulderLocal());const base=Math.atan2(ty-sy,tx-sx);
for(let i=0;i<w.pellets;i++){const a=base+(w.pellets>1?rnd(-w.spread,w.spread):rnd(-w.spread,w.spread)*.6);const sp=w.speed*rnd(.9,1.08);const bl={x:mx,y:my,px:mx,py:my,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,life:1.1,dmg:w.dmg,hit:null};if(w.pierce){bl.pierce=w.pierce;bl.hits=new Set()}if(w.arrow)bl.arrow=1;bullets.push(bl)}
if(w.flash)efx.push({type:'flash',x:mx,y:my,a:base,life:.07,max:.07,size:w.flash});
if(!w.silent){const[hx,hy]=toWorld(armChain(70,-6));parts.push({type:'shell',x:hx,y:P.y+rnd(-4,6),z:P.y-hy,vx:-P.face*rnd(60,150),vy:rnd(-10,20),vz:rnd(160,260),rot:rnd(0,6),vr:rnd(-20,20),life:1.6,max:1.6,big:w.key==='shotgun'})}
shake=Math.max(shake,w.shake);(SFX[w.key]||SFX.pistol)()}

function batHits(){const s=ds(P.y),w=WEP[P.weapon],R=(w.reach||135),A=(w.arc||58);for(const b of bunnies){if(b.dead||P.hitSet.has(b.id))continue;const dx=(b.x-P.x)*P.face,dy=b.y-P.y;if(dx>-25&&dx<R*s&&Math.abs(dy)<A*s){P.hitSet.add(b.id);hurtBunny(b,w.dmg,P.face*rnd(650,800),dy*4);SFX.whack();shake=Math.max(shake,6);freeze=Math.max(freeze,.035);efx.push({type:'bang',x:b.x,y:b.y-b.z-70*b.sc*ds(b.y),life:.25,max:.25})}}
if(boss&&!boss.dead&&!P.hitSet.has('boss')){const dx=(boss.x-P.x)*P.face,dy=boss.y-P.y;if(dx>-30&&dx<(R+40)*s&&Math.abs(dy)<70){P.hitSet.add('boss');hurtBoss(w.dmg+1,P.face*500,dy*2);SFX.whack();shake=Math.max(shake,7);efx.push({type:'bang',x:boss.x-P.face*20,y:boss.y-100,life:.25,max:.25})}}}

function updPlayer(dt){let ix=0,iy=0;if(keys.KeyA||keys.ArrowLeft)ix--;if(keys.KeyD||keys.ArrowRight)ix++;if(keys.KeyW||keys.ArrowUp)iy--;if(keys.KeyS||keys.ArrowDown)iy++;if(joy.id!==null){ix=joy.dx;iy=joy.dy}
const l=Math.hypot(ix,iy);if(l>1){ix/=l;iy/=l}const SP=260;P.vx=lerp(P.vx,ix*SP,Math.min(1,dt*14));P.vy=lerp(P.vy,iy*SP*.72,Math.min(1,dt*14));P.x=clamp(P.x+P.vx*dt,50,W-50);P.y=clamp(P.y+P.vy*dt,GY0,GY1);
const sp=Math.hypot(P.vx,P.vy);P.moving=sp>25;if(P.moving){const pw=P.walk;P.walk+=dt*(5+sp*.035);if(Math.floor(pw/Math.PI)!==Math.floor(P.walk/Math.PI))dust(P.x-P.face*8,P.y,2,.7)}else P.walk=lerp(P.walk,Math.round(P.walk/Math.PI)*Math.PI,dt*8);
const[tx,ty]=aimTarget();if(P.swing<0||P.swing>1)P.face=tx>=P.x?1:-1;const[sx,sy]=toWorld(shoulderLocal());const la=Math.atan2(ty-sy,(tx-sx)*P.face);P.la=lerp(P.la,clamp(la,-1.35,1.25),Math.min(1,dt*25));
P.cd-=dt;P.recoil=lerp(P.recoil,0,Math.min(1,dt*(P.recoil<0?8:16)));P.blinkT-=dt;if(P.blinkT<=0){P.blink=.14;P.blinkT=rnd(1.8,4.5)}P.blink-=dt;P.thumbs=Math.max(0,P.thumbs-dt);
const firing=(M.down&&!touchMode)||keys.Space||atk.id!==null;if(state==='play'&&firing&&P.cd<=0&&P.swing<0)fire();
if(P.swing>=0){const mw=WEP[P.weapon];P.swing+=dt/.26;const[bx,by]=toWorld(armChain(78+Math.cos(mw.rot||0)*150*mw.ws,Math.sin(mw.rot||0)*150*mw.ws));trail.push({x:bx,y:by,t:0});if(P.swing>.25&&P.swing<.8)batHits();if(P.swing>1.15){P.swing=-1}}
for(const t of trail)t.t+=dt;trail=trail.filter(t=>t.t<.14);
for(const pk of pickups){pk.t+=dt;pk.life-=dt;if(Math.hypot(pk.x-P.x,(pk.y-P.y)*1.3)<46){const w=WEP[pk.kind];w.ammo=Math.min(w.max,w.ammo+(pk.kind===2?10:70));pk.life=-1;SFX.pick();efx.push({type:'text',x:pk.x,y:pk.y-50,text:(pk.kind===2?'+10 ':'+70 ')+w.name,col:'#9ff3ff',life:1.1,max:1.1,vy:-55,size:20});if(P.weapon<2)switchW(pk.kind)}}
pickups=pickups.filter(p=>p.life>0)}

function drawPlayer(){const s=.5*ds(P.y),f=P.face,mv=P.moving,ph=P.walk;const bob=mv?Math.abs(Math.sin(ph))*6:Math.sin(T*2.4)*1.4;
const sh=I.p_shadow;dp(sh,P.x,P.y+2,sh.width/2,sh.height/2,0,s*.78,s*.62,.6);
ctx.save();ctx.translate(P.x,P.y);ctx.scale(f*s,s);const lean=mv?clamp(P.vx*f,-260,260)*.00028:0;
const sw=mv?Math.sin(ph)*.6:Math.sin(T*2.4)*.05;
ctx.save();ctx.translate(-32,-128-bob);ctx.rotate(sw*.7+.1+lean);dp(I.p_upperarm,0,0,25,8);dp(I.p_hand1,2,74,23,12);ctx.restore();
const l1=mv?Math.sin(ph):0,l2=-l1,lf1=mv?Math.max(0,Math.cos(ph))*13:0,lf2=mv?Math.max(0,-Math.cos(ph))*13:0;
dp(I.p_boot2,-14+l2*15,10-lf2,28,68,l2*.18);dp(I.p_boot1,16+l1*15,10-lf1,36,65,l1*.18);
ctx.save();ctx.rotate(lean);const br=mv?0:Math.sin(T*2.4)*.015;dp(I.p_body,0,-38-bob,62,116,0,(1+br)*f,1-br);
const hy=-122-bob*1.15+(P.recoil>0?P.recoil*2*(WEP[P.weapon].recoil||0):0);const ht=(mv?Math.sin(ph*2)*.03:Math.sin(T*1.3)*.03)+P.la*.12;
ctx.save();ctx.translate(6,hy);ctx.rotate(ht);dp(I.p_head,0,0,57,120);if(P.blink>0){dp(I.p_lid1,1,-46,28,14,0,.62,.6);dp(I.p_lid2,40,-46,28,13,0,.42,.6)}ctx.restore();
const[sx,sy]=shoulderLocal();const w=WEP[P.weapon];
if(P.thumbs>0&&P.swing<0){ctx.save();ctx.translate(sx,sy);const a=-1.25+Math.sin(T*10)*.08;ctx.rotate(a);dp(I.p_arm,0,0,10,21);dp(I.p_thumb,80,0,27,30,-a);ctx.restore()}
else{let la=P.la-P.recoil*.35*(w.recoil||0);if(w.melee){if(P.swing>=0){const t=Math.min(1,P.swing);if(t<.35){const u=t/.35;la=lerp(-1.0,-2.1,u*u)}else{const u=(t-.35)/.65;const e=1-Math.pow(1-u,3);la=lerp(-2.1,1.2,e)}}else la=-1.0+Math.sin(T*2)*.05+P.la*.25}
const hx=78-Math.max(0,P.recoil)*10;
ctx.save();ctx.translate(sx,sy+bob*0);ctx.rotate(la);dp(I.p_arm,0,0,10,21);ctx.save();ctx.translate(hx,0);ctx.rotate(w.rot+(P.recoil<0?P.recoil*.8:0));dp(I[w.img],0,0,w.grip[0],w.grip[1],0,w.ws);ctx.restore();dp(I.p_hand2,hx,0,22,26);ctx.restore();
if(w.fg){const[fax,fay]=w.fg;const fgx=hx+fax,fgy=fay;const cla=Math.cos(la),sla=Math.sin(la);const flx=sx+cla*fgx-sla*fgy,fly=sy+sla*fgx+cla*fgy;const sh2x=-sx,sh2y=sy;const ddx=flx-sh2x,ddy=fly-sh2y;const dd=Math.hypot(ddx,ddy),a2=Math.atan2(ddy,ddx);const armL=85,scX=clamp(dd/armL,.55,1.25);ctx.save();ctx.translate(sh2x,sh2y);ctx.rotate(a2);dp(I.p_arm,0,0,10,21,0,scX,.9);dp(I.p_hand2,dd,0,22,26,w.rot+Math.PI);ctx.restore()}}
ctx.restore();ctx.restore()}
