function dust(x,y,n,k){for(let i=0;i<n;i++)parts.push({type:'dust',x:x+rnd(-12,12)*k,y:y+rnd(-3,3),z:rnd(0,6),vx:rnd(-50,50),vy:rnd(-8,8),vz:rnd(5,30),life:rnd(.35,.6),max:.6,size:rnd(5,11)*k})}

function spark(x,y,vx,vy){const n=Math.hypot(vx,vy);for(let i=0;i<4;i++){const a=Math.atan2(-vy,-vx)+rnd(-1,1);efx.push({type:'spark',x,y,vx:Math.cos(a)*rnd(150,380),vy:Math.sin(a)*rnd(150,380),life:rnd(.1,.22),max:.22})}}

function updParticles(dt){shake=Math.max(0,shake-dt*30);
for(const p of parts){p.life-=dt;if(p.type==='dust'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.size+=dt*14}
else{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vz-=1300*dt;p.z+=p.vz*dt;if(p.rot!==undefined)p.rot+=p.vr*dt;if(p.z<0){p.z=0;if(Math.abs(p.vz)>80){p.vz=-p.vz*.42;p.vx*=.6;p.vy*=.6;p.vr*=.6;if(p.type==='debris'&&p.bounces++<1)dust(p.x,p.y,2,.7)}else{p.vz=0;p.vx*=Math.pow(.01,dt);p.vy*=Math.pow(.01,dt);if(p.vr)p.vr*=Math.pow(.01,dt)}}}}
parts=parts.filter(p=>p.life>0);
for(const p of efx){p.life-=dt;if(p.type==='puff'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=Math.pow(.05,dt);p.vy=p.vy*Math.pow(.05,dt)-20*dt}else if(p.type==='star'){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=900*dt;p.rot+=p.vr*dt}else if(p.type==='spark'){p.x+=p.vx*dt;p.y+=p.vy*dt}else if(p.type==='text'){p.y+=p.vy*dt;p.vy*=Math.pow(.2,dt)}}
efx=efx.filter(p=>p.life>0)}

function drawDebris(p){const a=Math.min(1,p.life/.5);dp(p.img,p.x,p.y-p.z,p.ax,p.ay,p.rot,p.fx*p.k,p.k,a)}
