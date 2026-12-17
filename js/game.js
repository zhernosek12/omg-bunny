function startGame(){for(const w of WEP){if(w.max){w.ammo=w.lvl<=1?w.max*.3|0:0}else if(w.ammo!==Infinity){w.ammo=0}}WEP[2].ammo=14;WEP[3].ammo=90;score=0;wave=0;timePlayed=0;kills=0;lostCnt=0;bunnies=[];bullets=[];parts=[];efx=[];pickups=[];returning=[];boss=null;spawnQ=[];bombs=[];fires=[];mines=[];makeBeds();resetPlayer();state='between';betweenT=1.2;nextWave()}

function nextWave(){wave++;const n=wave;const list=[];const total=5+n*3;for(let i=0;i<total;i++){let t='normal';const r=Math.random();if(n>=2&&r<Math.min(.38,.08+n*.05))t='fast';else if(n>=3&&r>1-Math.min(.28,.05*n))t='big';list.push(t)}
spawnQ=list;spawnT=1.4;const isBoss=n%5===0;if(isBoss)spawnQ.splice(2,0,'boss');
const newW=[];for(const w of WEP){if(w.lvl===n){if(w.max&&w.ammo<=0)w.ammo=Math.max(w.ammo,Math.ceil(w.max*.6));newW.push(w.name)}}
let sub=isBoss?'БОСС ИДЁТ!':(n===1?'Защити грядки!':'Кроликов: '+total);if(newW.length)sub='НОВОЕ: '+newW.join(', ');
banner={t:0,text:'ВОЛНА '+n,sub,boss:isBoss};SFX.wave();if(newW.length)SFX.pick()}

function gameOver(){if(state==='over')return;state='over';overT=0;SFX.over();if(score>best){best=score;try{localStorage.setItem('omgbunny_best',best)}catch(e){}}}

function explode(x,y,r,dmg,fiery){shake=Math.max(shake,8);SFX.boom&&SFX.boom();efx.push({type:'ring',x,y,life:.6,max:.6});efx.push({type:'flash',x,y,a:0,life:.18,max:.18,size:2.5});for(let i=0;i<22;i++){const a=Math.random()*7,sp=rnd(80,320);parts.push({type:'debris',x,y,z:0,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*.4,vz:rnd(160,340),life:rnd(.5,.9),max:.9,size:rnd(2,5),col:fiery?'#ff9a3c':'#5e3619'})}
for(const b of bunnies){if(b.dead)continue;const d=Math.hypot(b.x-x,(b.y-y)*1.3);if(d<r){const k=1-d/r;hurtBunny(b,dmg*(.5+k*.5),(b.x-x)/d*420*k,(b.y-y)/d*140*k)}}
if(boss&&!boss.dead){const d=Math.hypot(boss.x-x,boss.y-y);if(d<r*1.2)hurtBoss(dmg,0,0)}
if(fiery){fires.push({x,y,r:r*.9,t:0,life:4,dmg:fiery})}}

function updBombs(dt){for(const b of bombs){b.t+=dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.vz-=900*dt;b.rot+=b.vr*dt;if(b.z<=0){b.z=0;b.vz*=-.45;b.vx*=.6;b.vy*=.6;if(Math.abs(b.vz)<40)b.vz=0}
b.fuse-=dt;if(b.fuse<=0){if(b.kind==='molotov')explode(b.x,b.y,110,3,.9);else explode(b.x,b.y,140,b.dmg);b.dead=true}}
bombs=bombs.filter(b=>!b.dead);
for(const f of fires){f.t+=dt;if(f.t>f.life){f.dead=true;continue}for(const b of bunnies){if(b.dead)continue;const d=Math.hypot(b.x-f.x,(b.y-f.y)*1.3);if(d<f.r){b.hp-=f.dmg*dt;b.flash=.1;if(b.hp<=0)killBunny(b,0,0)}}
if(Math.random()<dt*14){const a=Math.random()*7,rr=Math.random()*f.r;efx.push({type:'spark',x:f.x+Math.cos(a)*rr,y:f.y+Math.sin(a)*rr*.5-rnd(0,30),vx:rnd(-10,10),vy:-rnd(60,120),life:.4,max:.4})}}
fires=fires.filter(f=>!f.dead);
for(const m of mines){if(m.armed<2){m.armed+=dt;continue}for(const b of bunnies){if(b.dead)continue;if(Math.hypot(b.x-m.x,(b.y-m.y)*1.3)<34){explode(m.x,m.y,130,m.dmg);m.dead=true;break}}}
mines=mines.filter(m=>!m.dead)}

function drawBombs(){for(const b of bombs){shadow(b.x,b.y,16,.3);const im=I[b.img];const s=.22+b.z*.0003;ctx.save();ctx.translate(b.x,b.y-b.z);ctx.rotate(b.rot);ctx.drawImage(im,-im.width*s/2,-im.height*s/2,im.width*s,im.height*s);ctx.restore();if(b.kind==='grenade'&&Math.sin(b.t*30)>0){ctx.fillStyle='#ff6b2c';ctx.beginPath();ctx.arc(b.x,b.y-b.z-20,3,0,7);ctx.fill()}}
for(const f of fires){const a=Math.min(1,(f.life-f.t)/1);ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<10;i++){const an=i/10*7+T*2,rr=f.r*(.4+Math.sin(an+f.t*4)*.25);const g=ctx.createRadialGradient(f.x,f.y,2,f.x,f.y,rr);g.addColorStop(0,`rgba(255,220,100,${.25*a})`);g.addColorStop(.5,`rgba(255,120,30,${.18*a})`);g.addColorStop(1,'rgba(255,60,0,0)');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(f.x,f.y,rr,rr*.42,0,0,7);ctx.fill()}ctx.restore()}
for(const m of mines){shadow(m.x,m.y,22,.3);const im=I.w_mine;const s=.18;dp(im,m.x,m.y-6,im.width/2,im.height/2,0,s);if(Math.sin(T*8)>.3){ctx.fillStyle='#ff4040';ctx.beginPath();ctx.arc(m.x,m.y-16,3,0,7);ctx.fill()}}}

function update(dt){T+=dt;if(state==='menu'){menuUpd(dt);updParticles(dt);return}
if(state==='over'){overT+=dt;updParticles(dt);for(const b of bunnies)if(!b.dead&&b.state==='flee'){hopToward(b,b.fleeDir<0?-200:W+200,b.y,dt,1.2)}return}
if(paused)return;
if(freeze>0){freeze-=dt;return}
timePlayed+=dt;updPlayer(dt);
if(spawnQ.length&&state==='play'){spawnT-=dt;if(spawnT<=0){const t=spawnQ.shift();if(t==='boss')spawnBoss();else{spawnBunny(t);if(wave>3&&Math.random()<.25&&spawnQ.length&&spawnQ[0]!=='boss')spawnBunny(spawnQ.shift())}spawnT=Math.max(.3,1.5-wave*.12)*rnd(.6,1.3)}}
for(const b of bunnies)if(!b.dead)updBunny(b,dt);bunnies=bunnies.filter(b=>!b.dead);if(boss){if(!boss.dead)updBoss(dt);else boss=null}
updBombs(dt);
for(const bl of bullets){const steps=3;for(let s=0;s<steps&&bl.life>0;s++){bl.px=bl.x;bl.py=bl.y;bl.x+=bl.vx*dt/steps;bl.y+=bl.vy*dt/steps;
for(const b of bunnies){if(b.dead||(bl.hits&&bl.hits.has(b.id)))continue;const k=b.sc*ds(b.y);if(Math.abs(bl.x-b.x)<42*k&&bl.y<b.y-b.z-8*k&&bl.y>b.y-b.z-225*k){const n=Math.hypot(bl.vx,bl.vy);hurtBunny(b,bl.dmg,bl.vx/n*280,bl.vy/n*80);spark(bl.x,bl.y,bl.vx,bl.vy);if(bl.pierce){bl.hits=bl.hits||new Set();bl.hits.add(b.id);bl.pierce--;if(bl.pierce<=0)bl.life=0}else{bl.life=0;break}}}
if(bl.life>0&&boss&&!boss.dead){const k=boss.sc*ds(boss.y);if(Math.abs(bl.x-boss.x)<62*k*1.3&&bl.y<boss.y-10&&bl.y>boss.y-200*k){bl.life=0;hurtBoss(bl.dmg,bl.vx*.3,0);spark(bl.x,bl.y,bl.vx,bl.vy)}}}
bl.life-=dt;if(bl.x<-40||bl.x>W+40||bl.y<-40||bl.y>H+40)bl.life=0}
bullets=bullets.filter(b=>b.life>0);
for(const r of returning){r.t+=dt/.55;const t=Math.min(1,r.t);r.x=lerp(r.sx,r.bed.x,t);r.y=lerp(r.sy,r.bed.y,t);r.z=lerp(r.sz,0,t)+Math.sin(Math.PI*t)*90;if(r.t>=1){r.bed.state='ok';r.bed.pop=1;r.done=true;SFX.returnC();dust(r.bed.x,r.bed.y,5,1)}}returning=returning.filter(r=>!r.done);
for(const bd of beds){bd.shake=Math.max(0,bd.shake-dt*4);bd.pop=Math.max(0,bd.pop-dt*3);if(bd.state==='ok')bd.rise=Math.max(0,bd.rise-dt*.8)}
updParticles(dt);
if(state==='play'&&!spawnQ.length&&!bunnies.length&&!boss){state='between';betweenT=3.2;P.thumbs=2.2;const bonus=bedsLeft()*5;score+=bonus;banner={t:0,text:'ВОЛНА ПРОЙДЕНА!',sub:'Бонус за морковку +'+bonus};SFX.wave()}
if(state==='between'){betweenT-=dt;if(betweenT<=0){state='play';if(!spawnQ.length)nextWave()}}
if(banner){banner.t+=dt;if(banner.t>2.6)banner=null}}

let last=performance.now();
function frame(now){let dt=Math.min(1/30,(now-last)/1000);last=now;update(dt);
ctx.setTransform(DPR,0,0,DPR,0,0);ctx.fillStyle='#1b1020';ctx.fillRect(0,0,VW,VH);
if(I.bg){const cs=Math.max(VW/W,VH/H);ctx.save();ctx.globalAlpha=.55;ctx.drawImage(I.bg,(VW-W*cs)/2,(VH-H*cs)/2,W*cs,H*cs);ctx.restore()}
ctx.setTransform(DPR*S,0,0,DPR*S,DPR*OX,DPR*OY);ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();
const sx=shake?rnd(-shake,shake):0,sy=shake?rnd(-shake,shake):0;ctx.save();ctx.translate(sx,sy);drawWorld();drawBombs();ctx.restore();
if(state==='menu')drawMenu();else{drawHUD();if(state==='over')drawOver()}drawCrosshair();ctx.restore();requestAnimationFrame(frame)}

window.__g={get P(){return P},get bunnies(){return bunnies},get beds(){return beds},get boss(){return boss},spawnBunny,spawnBoss,startGame,M,WEP,fire,setWave(n){wave=n-1;spawnQ=[];bunnies=[];nextWave()},set state(v){state=v},get state(){return state},step(dt,n){for(let i=0;i<n;i++)update(dt)}};

loadAssets().then(()=>{buildSets();makeBeds();resetPlayer();requestAnimationFrame(frame)});
