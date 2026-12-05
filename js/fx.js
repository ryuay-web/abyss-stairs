/* 심연의 계단 — 효과음·연출 도구·기록
 * js 파일들은 index.html 순서대로 읽히며 최상위 선언을 서로 공유한다 (빌드 단계 없음). */
/* ================= 소리 ================= */
let AC=null,SG=null;
function actx(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();}catch(e){return null;}}if(AC.state==='suspended'&&!document.hidden)AC.resume().catch(()=>{});return AC;}
function ac(){if(SND.mute||!SND.sfxOn||SND.sfx<=0)return null;return actx();}
function sfxOut(a){if(!SG){SG=a.createGain();SG.connect(a.destination);}SG.gain.value=SND.sfx*SND.sfx;return SG;}
function tone(f0,f1,dur,type='square',vol=.05,delay=0){const a=ac();if(!a)return;const t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(sfxOut(a));o.start(t);o.stop(t+dur+.02);}
function hiss(dur,vol=.07,freq=1200,delay=0,type='lowpass'){const a=ac();if(!a)return;const t=a.currentTime+delay,len=Math.floor(a.sampleRate*dur),b=a.createBuffer(1,len,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type=type;f.frequency.value=freq;const g=a.createGain();g.gain.value=vol;s.connect(f).connect(g).connect(sfxOut(a));s.start(t);}
const SFX={door:()=>{tone(90,55,.6,'sawtooth',.05);hiss(.5,.06,500);tone(160,120,.2,'square',.03,.45)},intro:()=>{hiss(1.4,.08,380);tone(58,38,1.6,'sine',.13);tone(116,80,1.2,'triangle',.05,.1)},slam:()=>{tone(190,55,.4,'square',.07);hiss(.45,.13,900);tone(880,860,.9,'triangle',.03,.05);tone(1320,1300,.7,'sine',.02,.08)},hit:()=>tone(240,110,.07,'square',.04),crit:()=>{tone(520,180,.12,'sawtooth',.05);hiss(.08,.05,3000)},kill:()=>{tone(330,60,.18,'triangle',.07);hiss(.12,.05,900)},hurt:()=>tone(150,70,.15,'sawtooth',.055),pick:()=>tone(660,990,.09,'sine',.06),
 level:()=>[523,659,784,1047].forEach((f,i)=>tone(f,f,.12,'square',.04,i*.07)),fire:()=>hiss(.25,.08,1400),ice:()=>{tone(1200,600,.2,'sine',.05);hiss(.15,.03,6000,0,'highpass')},zap:()=>{tone(900,200,.12,'square',.04);tone(1400,300,.1,'sawtooth',.03,.03)},
 poison:()=>tone(300,520,.18,'triangle',.05),guard:()=>tone(400,800,.2,'sine',.06),swing:()=>hiss(.12,.06,2600,0,'bandpass'),heavy:()=>{hiss(.18,.08,900,0,'bandpass');tone(110,50,.2,'sine',.08,.05)},bow:()=>{tone(320,180,.12,'triangle',.06);hiss(.08,.03,4000,.02,'highpass')},
 stairs:()=>[392,330,262,196].forEach((f,i)=>tone(f,f,.14,'triangle',.05,i*.09)),card:()=>tone(880,1320,.1,'sine',.05),boom:()=>{hiss(.35,.1,700);tone(120,40,.3,'sine',.09)},deny:()=>tone(160,140,.1,'square',.03),
 dash:()=>hiss(.2,.07,1800,0,'bandpass'),beat:()=>{tone(70,45,.11,'sine',.09);setTimeout(()=>tone(60,40,.1,'sine',.06),160);},combo:()=>tone(660+P.combo*120,990+P.combo*160,.12,'square',.04),react:()=>{tone(880,440,.15,'triangle',.05);hiss(.15,.05,2500)},trap:()=>{tone(200,90,.2,'square',.06);hiss(.1,.05,2000)},alarm:()=>[880,660,880,660].forEach((f,i)=>tone(f,f,.1,'square',.05,i*.12)),found:()=>tone(500,900,.1,'triangle',.05),
 r1:()=>tone(700,1050,.12,'sine',.05),r2:()=>[660,880,1100].forEach((f,i)=>tone(f,f*1.01,.1,'triangle',.05,i*.06)),r3:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,f,.16,'square',.045,i*.08)),equip:()=>{tone(300,600,.08,'square',.04);tone(900,900,.1,'triangle',.04,.07)}};
function sfx(k){const d=fxDelay;try{if(d>0)setTimeout(()=>{try{SFX[k]&&SFX[k]();}catch(e){}},d*1000);else SFX[k]&&SFX[k]();}catch(e){}}

/* ================= 연출 ================= */
function burst(x,y,color,n=10,spd=3,up=0){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=rnd(.35,1)*spd;parts.push({x:x+.5,y:y+.5,vx:Math.cos(a)*v,vy:Math.sin(a)*v-up,life:rnd(.3,.65),color,delay:fxDelay});}}
function ft(x,y,text,color,big=false){const n=Math.min(3,fts.filter(f=>f.tx===x&&f.ty===y&&f.life>.6).length);fts.push({tx:x,ty:y,x:x+.5,y:y+.1-n*.32,text:String(text),color,life:.95,big,delay:fxDelay});}
function proj(x0,y0,x1,y1,kind,dur=.16,delay=0){projs.push({x0,y0,x1,y1,kind,t:0,dur,delay:delay+(fxDelay&&!delay?fxDelay:0)});}
function addFx(o){o.delay=o.delay??fxDelay;o.max=o.max||o.life;fx.push(o);}
function ring(x,y,r,color){addFx({type:'ring',x,y,r,color,life:.38});}
function zapfx(x0,y0,x1,y1){addFx({type:'zap',x0,y0,x1,y1,life:.26,seed:Math.random()*1000});}
function flash(color='#fff',a=.5){addFx({type:'flash',color,a,life:.25});}
function lightAt(x,y,r,col,life=.4){addFx({type:'light',x,y,r,col,life});}
function banner(text,sub,color,ic){banners.push({text,sub,color,ic:ic||'',t:0,dur:ic?2.6:2.2});}
/* 가운데 알림판(DOM): 금 명판 + 한 줄 설명. 시간은 banners(dt·느린 동작 반영)를 따른다 */
let BNR=null;function bnrDom(bn){const el=$('bnr');if(!el)return;if(!bn){if(BNR){BNR=null;el.classList.remove('on');el.style.opacity=0;}return;}
 if(BNR!==bn){BNR=bn;el.style.setProperty('--bc',bn.color||'#c4b4ff');el.querySelector('b').textContent=bn.text;el.querySelector('span').textContent=bn.sub||'';const bi=el.querySelector('.bi');if(bi){if(bn.ic)bi.src=bn.ic;bi.style.display=bn.ic?'':'none';}el.classList.remove('on');void el.offsetWidth;el.classList.add('on');}
 const f=bn.t/bn.dur;el.style.opacity=(f<.1?f/.1:f>.78?(1-f)/.22:1).toFixed(3);}

/* ================= 기록 ================= */
function log(t,cls=''){LOG.push({t,cls});if(LOG.length>80)LOG.shift();renderLog();}
function renderLog(){const el=$('log');el.innerHTML=LOG.slice(-40).map(l=>`<div class="${l.cls?'l-'+l.cls:''}">${esc(l.t)}</div>`).join('');el.scrollTop=el.scrollHeight;$('toast').innerHTML=LOG.slice(-3).map(l=>`<div class="${l.cls?'l-'+l.cls:''}">${esc(l.t)}</div>`).join('');}

