let AC=null,muted=false,master=null;
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=.55;master.connect(AC.destination)}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function noise(dur,freq,q,vol,type){const a=AC;if(!a||muted)return;const n=a.sampleRate*dur|0,b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type=type||'bandpass';f.frequency.value=freq;f.Q.value=q;const g=a.createGain();g.gain.value=vol;s.connect(f);f.connect(g);g.connect(master);s.start()}
function tone(f0,f1,dur,vol,type,delay){const a=AC;if(!a||muted)return;const t=a.currentTime+(delay||0);const o=a.createOscillator(),g=a.createGain();o.type=type||'square';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(1,f1),t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(master);o.start(t);o.stop(t+dur+.02)}
const SFX={
pistol(){noise(.12,1700,.8,.5);tone(220,60,.08,.15)},
shotgun(){noise(.35,800,.5,.9);tone(130,35,.25,.35)},
smg(){noise(.06,2300,1,.3);tone(300,120,.04,.06)},
swing(){noise(.16,500,1.5,.35,'lowpass')},
whack(){tone(320,70,.14,.35,'triangle');noise(.09,1300,1,.4)},
hit(){tone(500,250,.06,.08,'triangle')},
hop(){tone(420+Math.random()*120,800,.06,.025,'sine')},
poof(){noise(.3,650,.7,.4);tone(800,180,.22,.14,'triangle')},
pull(){tone(260,780,.16,.14,'sine')},
lost(){tone(420,110,.55,.16,'sawtooth')},
pick(){tone(600,1200,.12,.15,'triangle');tone(900,1700,.1,.12,'triangle',.07)},
empty(){tone(160,150,.05,.12)},
wave(){[523,659,784,1046].forEach((f,i)=>tone(f,f,.2,.11,'triangle',i*.11))},
over(){[392,330,262,196].forEach((f,i)=>tone(f,f*.98,.32,.13,'triangle',i*.2))},
roar(){noise(1.1,220,.6,.9,'lowpass');tone(110,55,1,.3,'sawtooth');tone(90,45,1.1,.25,'square')},
stomp(){tone(90,30,.25,.4,'sine');noise(.2,200,.5,.4,'lowpass')},
chomp(){noise(.12,900,1.2,.5);tone(180,90,.1,.2,'square')},
returnC(){tone(700,1400,.1,.1,'sine')},
boom(){noise(.6,300,.4,1,'lowpass');tone(80,30,.5,.4,'square');tone(180,45,.35,.25,'sawtooth')},
revolver(){noise(.18,1500,.7,.65);tone(240,70,.12,.2)},
ak(){noise(.08,2100,1,.35);tone(280,110,.05,.07)},
sniper(){noise(.25,1100,.8,.9);tone(180,60,.2,.3,'sawtooth')},
bow(){noise(.12,900,2,.2,'bandpass');tone(900,500,.09,.12,'triangle')}
};
