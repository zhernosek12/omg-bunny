let state='menu',T=0,freeze=0,shake=0,score=0,best=0,wave=0,timePlayed=0,kills=0,lostCnt=0;
try{best=+localStorage.getItem('omgbunny_best')||0}catch(e){}
let bunnies=[],bullets=[],parts=[],efx=[],beds=[],pickups=[],returning=[],boss=null,spawnQ=[],spawnT=0,banner=null,betweenT=0,uid=0,trail=[];
const P={};
let paused=false,overT=0;
