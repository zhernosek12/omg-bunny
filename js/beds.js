function makeBeds(){beds=[];const cols=5,rows=3;for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const x=480+c*80+(r%2?18:0),y=318+r*52;const dots=[];for(let i=0;i<7;i++)dots.push([rnd(-26,26),rnd(-7,7),rnd(1.2,2.6)]);beds.push({x,y,state:'ok',rise:0,shake:0,ph:rnd(0,6),dots,tugger:null,pop:0})}}
function bedsLeft(){return beds.filter(b=>b.state!=='lost').length}

function drawBed(bd){const k=ds(bd.y),x=bd.x,y=bd.y;ctx.save();ctx.fillStyle='rgba(60,35,15,.25)';ctx.beginPath();ctx.ellipse(x,y+3*k,38*k,13*k,0,0,7);ctx.fill();
ctx.fillStyle='#7a4a26';ctx.beginPath();ctx.ellipse(x,y,34*k,12*k,0,0,7);ctx.fill();ctx.fillStyle='#8f5a30';ctx.beginPath();ctx.ellipse(x,y-2*k,28*k,8*k,0,0,7);ctx.fill();
if(bd.state==='gone'||bd.state==='lost'||bd.state==='returning'){ctx.fillStyle='#3b2111';ctx.beginPath();ctx.ellipse(x,y-1*k,12*k,5*k,0,0,7);ctx.fill()}
ctx.fillStyle='#5e3619';for(const d of bd.dots){ctx.beginPath();ctx.arc(x+d[0]*k,y+d[1]*k,d[2]*k,0,7);ctx.fill()}
if(bd.state==='ok'||bd.state==='tug'){const sh=bd.shake?Math.sin(T*55)*3*k*bd.shake:0;const pop=bd.pop?Math.sin(bd.pop*Math.PI)*.25:0;const sway=Math.sin(T*1.7+bd.ph)*.07+(bd.shake?Math.sin(T*40)*.12:0);
ctx.save();ctx.beginPath();ctx.rect(x-60,y-200,120,200-2*k);ctx.clip();dp(I.Morkovka,x+sh,y-3*k-bd.rise*44*k,50,58,sway,.5*k*(1+pop),.5*k*(1+pop));ctx.restore();
ctx.fillStyle='#8f5a30';ctx.beginPath();ctx.ellipse(x,y-1*k,13*k,4*k,0,0,Math.PI);ctx.fill()}
ctx.restore()}
