const WEP=[
{key:'bat',name:'БИТА',img:'w_bat',lvl:1,melee:1,reach:135,arc:58,cd:.4,dmg:3,ws:.95,grip:[24,44],muz:[172,22],rot:.17,ammo:Infinity,fg:[36,-2]},
{key:'pistol',name:'ПИСТОЛЕТ',img:'w_pistol',lvl:1,cd:.24,dmg:1,ws:.72,grip:[34,46],muz:[120,17],rot:0,spread:.03,pellets:1,speed:1150,ammo:Infinity,recoil:.55,shake:2.5,flash:1},
{key:'shotgun',name:'ДРОБОВИК',img:'w_shotgun',lvl:1,cd:.72,dmg:1,ws:.62,grip:[92,42],muz:[238,15],rot:0,spread:.3,pellets:7,speed:1000,ammo:14,max:60,recoil:1,shake:10,flash:1.6,fg:[118,-6],drop:14},
{key:'smg',name:'АВТОМАТ',img:'w_smg',lvl:1,cd:.075,dmg:1,ws:.66,grip:[50,58],muz:[127,30],rot:0,spread:.09,pellets:1,speed:1250,ammo:90,max:400,recoil:.35,shake:1.8,flash:.8,fg:[70,-2],drop:70},
{key:'knife',name:'НОЖ',img:'w_knife',lvl:2,melee:1,reach:100,arc:48,cd:.22,dmg:2,ws:.6,grip:[70,60],muz:[400,60],rot:.05,ammo:Infinity},
{key:'cleaver',name:'ТЕСАК',img:'w_cleaver',lvl:3,melee:1,reach:120,arc:56,cd:.36,dmg:4,ws:.62,grip:[60,70],muz:[380,70],rot:.1,ammo:Infinity},
{key:'revolver',name:'РЕВОЛЬВЕР',img:'w_revolver',lvl:3,cd:.38,dmg:3,ws:.68,grip:[50,110],muz:[280,70],rot:0,spread:.02,pellets:1,speed:1400,ammo:36,max:72,recoil:.85,shake:5,flash:1.3,drop:6},
{key:'axe',name:'ТОПОР',img:'w_axe',lvl:4,melee:1,reach:150,arc:70,cd:.55,dmg:8,ws:.7,grip:[40,90],muz:[380,70],rot:.1,ammo:Infinity},
{key:'bow',name:'ЛУК',img:'w_bow',lvl:4,cd:.6,dmg:5,ws:.9,grip:[210,58],muz:[420,58],rot:0,spread:.01,pellets:1,speed:900,ammo:30,max:60,recoil:.3,shake:2,flash:0,pierce:2,silent:1,drop:10,arrow:1},
{key:'ak',name:'АК-47',img:'w_ak',lvl:6,cd:.09,dmg:2,ws:.7,grip:[90,120],muz:[560,55],rot:0,spread:.07,pellets:1,speed:1350,ammo:60,max:240,recoil:.5,shake:2.2,flash:1,drop:50},
{key:'grenade',name:'ГРАНАТА',img:'w_grenade',lvl:5,bomb:'grenade',cd:.9,dmg:12,ws:.52,grip:[55,170],muz:[55,170],rot:0,ammo:5,max:12,recoil:.2,shake:1,drop:3},
{key:'sniper',name:'СНАЙПЕРКА',img:'w_sniper',lvl:7,cd:1.05,dmg:15,ws:.72,grip:[90,110],muz:[580,50],rot:0,spread:0,pellets:1,speed:2200,ammo:10,max:20,recoil:1.2,shake:9,flash:1.3,pierce:3,drop:3},
{key:'molotov',name:'МОЛОТОВ',img:'w_molotov',lvl:8,bomb:'molotov',cd:1.1,dmg:3,ws:.5,grip:[70,200],muz:[70,200],rot:0,ammo:4,max:10,recoil:.2,shake:1,drop:2},
{key:'mine',name:'МИНА',img:'w_mine',lvl:10,bomb:'mine',cd:.8,dmg:14,ws:.55,grip:[110,100],muz:[110,100],rot:0,ammo:3,max:8,recoil:.15,shake:1,drop:2}
];
const BT={
normal:{hp:2,spd:165,sc:.44,hopH:30,rate:2.3,score:10,tug:2.2},
fast:{hp:1,spd:290,sc:.37,hopH:24,rate:3.5,score:15,tug:1.4},
big:{hp:9,spd:105,sc:.62,hopH:20,rate:1.5,score:40,tug:2.8}
};
let bombs=[],fires=[],mines=[];
function unlockedIdx(w){const r=[];for(let i=0;i<WEP.length;i++)if(w>=WEP[i].lvl)r.push(i);return r}
