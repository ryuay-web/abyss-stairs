/* 심연의 계단 — 저장·자동 이동·스킬·각성·턴·보스 패턴
 * js 파일들은 index.html 순서대로 읽히며 최상위 선언을 서로 공유한다 (빌드 단계 없음). */
/* ================= 저장 · 자동 이동 ================= */
/* 진행 저장 v2: abyss_save_v2 = {v:2, slots:[{diff, run}|null ×3], last}. 판(run) 형식 v:2
 * v1(abyss_save_v1) 진행 판은 새 규칙과 맞지 않아 처음 실행 때 도달 층만큼 심연석으로 정산하고 끝낸다 */
const SAVE_KEY='abyss_save_v2';let curOpen=null,travel=null,SLOT=0;
function slotsLoad(){try{const d=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(d&&d.v===2&&Array.isArray(d.slots)){while(d.slots.length<BAL.slots)d.slots.push(null);return d;}}catch(e){}return{v:2,slots:Array(BAL.slots).fill(null),last:0};}
function slotsPut(S){try{localStorage.setItem(SAVE_KEY,JSON.stringify(S));}catch(e){}}
function slotRun(i){const s=slotsLoad().slots[i];return s&&s.run&&s.run.v===2&&s.run.P?s.run:null;}
function firstEmptySlot(){const S=slotsLoad();for(let i=0;i<S.slots.length;i++)if(!slotRun(i))return i;return -1;}
function clearSlot(i){const S=slotsLoad();S.slots[i]=null;slotsPut(S);}
(function migrateV1(){if(META.v1Run)return;try{const s=localStorage.getItem('abyss_save_v1');const d=s?JSON.parse(s):null;
 if(d&&d.v===1&&d.P){const g=Math.round((d.floor||1)*BAL.migrate.floorStone);META.stone=(META.stone||0)+g;META.v1Run={f:d.floor,job:d.job||'',stone:g,shown:false};}else META.v1Run={none:1};saveMeta();}catch(e){}})();
const b64=a=>{let s='';for(let i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s);};
const unb64=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a;};
function saveGame(){if(!P||dead)return;try{
 const strip=e=>Object.assign({},e,{anim:null,lunge:null,flash:0,hitT:0,dx:e.x,dy:e.y,kx:0,ky:0});
 const pend=[...(curOpen?[curOpen]:[]),...pending].filter(p=>typeof p==='string'||(p&&(p.t==='combo'||p.t==='promo'||p.t==='bless'||p.t==='wpick')));
 const d={v:2,diff:P.diff||'normal',job:jobName(),floor,turn,P:Object.assign({},P,{anim:null,dx:P.x,dy:P.y,hurtT:0}),map:b64(map),seen:b64(seen),rooms,props,enemies:enemies.filter(e=>!e.dead).map(strip),items,torches,traps,haz:[...haz],stairs,stairsLocked,tele,bossDoors,bossState,pending:pend,log:LOG.slice(-30),seenFoes:[...seenFoes],t:Date.now()};
 /* 판은 자기 슬롯(P.slot)에만 저장 — 화면에서 다른 슬롯을 고르는 중에도 섞이지 않게 */const k=P.slot??SLOT,S=slotsLoad();S.slots[k]={diff:d.diff,run:d};S.last=k;slotsPut(S);}catch(e){}}
function loadSave(i=SLOT){return slotRun(i);}
function clearSave(){clearSlot(P&&P.slot!=null?P.slot:SLOT);}
function resumeRun(){covNewSession();menuMode=false;$('cv').classList.remove('dead');hideTitle();const d=loadSave();if(!d){startRun(META.lastDiff);return;}
 stopTravel();$('cv').classList.remove('dead');$('modal').classList.remove('on');modalOpen=false;MK={};dead=false;fx=[];parts=[];fts=[];projs=[];banners=[];corpses=[];curOpen=null;
 floor=d.floor;turn=d.turn;P=d.P;if(!P.diff)P.diff=d.diff||'normal';P.slot=SLOT;map=unb64(d.map);seen=unb64(d.seen);vis=new Uint8Array(MW*MH);dist=new Int32Array(MW*MH);noise=new Float32Array(MW*MH).map(()=>Math.random());
 rooms=d.rooms;props=d.props||[];enemies=d.enemies;items=d.items;torches=d.torches;traps=d.traps;haz=new Map(d.haz);stairs=d.stairs;stairsLocked=d.stairsLocked;tele=d.tele||[];bossDoors=d.bossDoors||[];bossState=d.bossState||'none';
 pending=d.pending||[];LOG.length=0;LOG.push(...(d.log||[]));seenFoes=new Set(d.seenFoes||[]);stairHint=true;
 for(const it of items)if(it.kind==='weapon'&&it.x===P.x&&it.y===P.y&&!it.asked){it.asked=1;pending.push({t:'weapon',it});}
 if(typeof onResume==='function')onResume();
 bfs();computeFOV();renderLog();log(`이어하기 — B${floor} · ${turn}걸음`,'floor');banner(`B${floor}`,'이어하기','#c4b4ff');updateUI();openNext();}
function onResume(){FA.key='';bandsLegacy();if(!P.laws)P.laws=[];if(!P.relics)P.relics=[];if(!('el' in P)){/* 4단계 이전 판: 가장 높은 원소·속성으로 고정 */const top=a=>{let b=null,v=0;for(const s of a){const r=rt(s);if(r>v){v=r;b=s;}}return b;};P.el=top(ELEM);P.at=top(ATTR);}
if(!P.res)Object.assign(P,{res:{},hid:{},jobMax:0,jobHp:0,reacts:0,lastMove:-9});
 /* 무기 슬롯: 저장에서 불러오면 P.weapon과 슬롯이 다른 객체가 되므로 다시 묶음 */if(!P.wM&&!P.wR&&P.weapon){P[wSlotOf(P.weapon)]=P.weapon;P.wAct=wSlotOf(P.weapon);}P.wAct=P.wAct&&P[P.wAct]?P.wAct:(P.wM?'wM':'wR');P.weapon=P[P.wAct];checkJobs(true);}
/* 적 발견: 방향을 글과 화살표로 알림 */
let foeHint=null;const DIRN=(dx,dy)=>{const h=dx>0?'오른쪽':dx<0?'왼쪽':'',v=dy>0?'아래':dy<0?'위':'';return(h&&v)?`${h} ${v}`:(h||v);};
function foeAlert(){const fs=visFoes();if(!fs.length)return;fs.sort((a,b)=>cheb(a.x,a.y,P.x,P.y)-cheb(b.x,b.y,P.x,P.y));const e=fs[0],d=cheb(e.x,e.y,P.x,P.y);
 for(const f of fs){if(!f.alertT||f.alertT<=0)f.alertT=1.4;}foeHint={t:2.4,list:fs.slice(0,3).map(f=>f)};
 log(`적 발견 — ${DIRN(e.x-P.x,e.y-P.y)} ${d}칸 · ${e.name}${fs.length>1?` 외 ${fs.length-1}`:''}`,'warn');sfx('trap');}
function stopTravel(){if(travel){clearInterval(travel.h);travel=null;}const b=$('bExplore');if(b)b.classList.remove('on');if(typeof autoMenuFold==='function')autoMenuFold();}
const knownDanger=(x,y)=>{const t=trapAt(x,y);return(t&&!t.hidden)||haz.has(idx(x,y))||tgDanger(x,y);};
/* 달아오른 화염 분사구: 다음 걸음에 자기 칸 + 상하좌우를 태움 */
const ventHot=(x,y)=>traps.some(t=>t.type==='vent'&&t.hot&&!t.hidden&&Math.abs(t.x-x)+Math.abs(t.y-y)<=1);
function nextStep(goal){const N=MW*MH,prev=new Int32Array(N).fill(-1),q=new Int32Array(N),s=idx(P.x,P.y);prev[s]=s;let h=0,t=0;q[t++]=s;
 while(h<t){const c=q[h++],cx=c%MW,cy=(c/MW)|0;if(c!==s&&goal(cx,cy)){let k=c;while(prev[k]!==s)k=prev[k];return[(k%MW)-P.x,((k/MW)|0)-P.y];}
  for(const[a,b]of DIR4){const nx=cx+a,ny=cy+b;if(!walk(nx,ny))continue;const n=idx(nx,ny);if(prev[n]>=0||!seen[n]||enemyAt(nx,ny))continue;if(knownDanger(nx,ny)&&!goal(nx,ny))continue;prev[n]=c;q[t++]=n;}}
 return null;}
const isFront=(x,y)=>DIR4.some(([a,b])=>{const nx=x+a,ny=y+b;return nx>=0&&ny>=0&&nx<MW&&ny<MH&&!seen[idx(nx,ny)]&&map[idx(nx,ny)]!==0;});
function nextStepLoose(goal,traps=false){/* 지형 위험(늪·용암·서리)은 지나가되 드러난 함정은 피하는 경로(마지막 수단, HP 50% 초과일 때만) */const N=MW*MH,prev=new Int32Array(N).fill(-1),q=new Int32Array(N),s=idx(P.x,P.y);prev[s]=s;let h=0,t=0;q[t++]=s;
 while(h<t){const c=q[h++],cx=c%MW,cy=(c/MW)|0;if(c!==s&&goal(cx,cy)){let k=c;while(prev[k]!==s)k=prev[k];return[(k%MW)-P.x,((k/MW)|0)-P.y];}
  for(const[a,b]of DIR4){const nx=cx+a,ny=cy+b;if(!walk(nx,ny))continue;const n=idx(nx,ny);if(prev[n]>=0||!seen[n])continue;const e=enemyAt(nx,ny);if(e&&!e.dormant)continue;const tr=trapAt(nx,ny);if(!traps&&tr&&!tr.hidden&&!goal(nx,ny))continue;prev[n]=c;q[t++]=n;}}
 return null;}
function exploreStep(){
 /* 샘은 씻을 저주·상태이상이 있을 때만 목표(없으면 밟아도 그대로 남아 같은 곳을 오감). 가는 도중 조건이 바뀌면 걸음마다 다시 계산 */
 const AU=autoCfg(),needSpring=AU.spring&&springNeed(),want=(x,y)=>isFront(x,y)||items.some(i=>i.x===x&&i.y===y&&i.kind!=='weapon'&&(i.kind==='spring'?needSpring:AU.item));
 let d=nextStep(want);if(d)return d;
 /* 안전한 길이 없으면: 1) 계단을 이미 봤다면 계단으로 가서 멈춤 2) 계단을 못 봤을 때만 함정·지형 위험을 지나서라도 안 가본 곳으로 */
 const onSt=P.x===stairs.x&&P.y===stairs.y;
 if(seen[idx(stairs.x,stairs.y)]&&!stairsLocked){
  if(onSt){if(AU.stairs){log('탐색 완료 — 자동으로 내려간다','floor');descend();return'cont';}log(isMobile()?'탐색 완료 — 계단 위. 「내려가기」를 누르세요':'탐색 완료 — 계단 위. Enter로 내려간다','floor');return null;}
  d=nextStep((x,y)=>x===stairs.x&&y===stairs.y)||nextStepLoose((x,y)=>x===stairs.x&&y===stairs.y);if(d){if(!travel.note){travel.note=1;log('탐색 완료 — 계단으로 이동','dim');}return d;}}
 const hpOk=P.hp>S().maxHp*.6;
 if(hpOk){d=nextStepLoose(want);if(d){if(!travel.loose){travel.loose=1;log('안전한 길이 없어 위험 지대를 지나 남은 곳으로 이동','warn');}return d;}
  /* 그래도 막히면 드러난 함정을 건너서라도(밟으면 멈춤) */
  d=nextStepLoose(want,true)||(seen[idx(stairs.x,stairs.y)]&&!stairsLocked&&!(P.x===stairs.x&&P.y===stairs.y)?nextStepLoose((x,y)=>x===stairs.x&&y===stairs.y,true):null);
  if(d){if(!travel.trapNote){travel.trapNote=1;log('남은 길에 함정이 있다 — 건너간다','warn');}return d;}}
 else if(nextStepLoose(want,true)){log('남은 곳은 위험 지대·함정을 지나야 한다 — HP를 회복한 뒤 다시 누르세요','dim');return null;}
 if(seen[idx(stairs.x,stairs.y)]&&!stairsLocked){if(P.x===stairs.x&&P.y===stairs.y){if(AU.stairs){descend();return'cont';}log(isMobile()?'탐색 완료 — 계단 위. 「내려가기」를 누르세요':'탐색 완료 — 계단 위. Enter로 내려간다','floor');return null;}d=nextStep((x,y)=>x===stairs.x&&y===stairs.y);if(d){if(!travel.note){travel.note=1;log('탐색 완료 — 계단으로 이동','dim');}return d;}}
 if(bossState==='closed'&&bossDoors.some(o=>seen[idx(o.x,o.y)])){if(adjDoor()){log(isMobile()?'보스 문 앞 — 「문 열기」를 누르세요':'보스 문 앞 — Enter로 연다','floor');return null;}d=nextStep((x,y)=>bossDoors.some(o=>Math.abs(o.x-x)+Math.abs(o.y-y)===1));if(d)return d;}
 log('더 탐색할 곳이 없다','dim');return null;}
function travelStep(){if(!travel)return;if(!P||dead){stopTravel();return;}if(modalOpen){if(travel.mode!=='explore')stopTravel();return;}
 /* 처치 연출 뒤 카드 창을 기다리는 동안은 쉰다 (움직이지 못한 걸음이 '같은 곳 반복'으로 잡혀 자동이 꺼지던 문제) */
 if(pending.length&&(performance.now()<holdUntil||performance.now()<chestHold))return;
 if(performance.now()-lastAct<85)return;
 /* 자동 메뉴(js/auto.js): 일반 전투·물약·멈춤 조건(정예·보스, 공격 예고 범위, HP 30%) */
 const fs=visFoes(),AU=autoCfg(),ex=travel.mode==='explore';
 if(ex&&autoGuard(fs,AU))return;
 if(fs.length){if(!ex||!AU.fight){stopTravel();foeAlert();return;}autoFight(fs);return;}
 if(P.hp<travel.hp&&!(ex&&AU.fight&&travel.fought)){stopTravel();return;}
 travel.fought=0;
 let d;if(travel.mode==='go'){if(P.x===travel.x&&P.y===travel.y){stopTravel();return;}d=nextStep((x,y)=>x===travel.x&&y===travel.y);}else d=exploreStep();
 if(d==='cont')return;
 if(!d){stopTravel();return;}
 /* 같은 칸을 오가는 반복 감지: 최근 16걸음 중 같은 칸 4번 이상이면 멈춤 */
 /* 다음 칸이 달아오른 분사구 범위면 한 걸음 기다림 (지금 칸도 범위면 그냥 지나감) */
 if(ventHot(P.x+d[0],P.y+d[1])&&!ventHot(P.x,P.y)&&(travel.waits=(travel.waits||0)+1)<=3){const tr=travel;waitTurn();if(travel===tr)travel.hp=P.hp;return;}
 travel.waits=0;
 const k=idx(P.x,P.y),tl=travel.trail||(travel.trail=[]);tl.push(k);if(tl.length>16)tl.shift();
 if(tl.filter(v=>v===k).length>=4){stopTravel();log('같은 곳을 오가고 있어 자동 이동을 멈췄다','dim');return;}
 const tr=travel;tryMove(d[0],d[1]);if(travel===tr)travel.hp=P.hp;}
function startTravel(mode,x,y){stopTravel();if(!P||dead||modalOpen)return;{const fs=visFoes();if(fs.length&&!(mode==='explore'&&autoCfg().fight)){log('적이 보이는 동안은 자동 이동할 수 없다','dim');sfx('deny');return;}if(fs.some(e=>e.elite||e.boss)){log('정예·보스가 보이는 동안은 자동으로 싸우지 않는다','dim');sfx('deny');return;}}
 travel={mode,x,y,hp:P.hp,h:setInterval(travelStep,115)};if(mode==='explore'){const b=$('bExplore');if(b)b.classList.add('on');if(typeof autoMenuShow==='function')autoMenuShow(true);}travelStep();}
function toggleExplore(){if(travel&&travel.mode==='explore'){stopTravel();return;}startTravel('explore');}
function waitTurn(){if(!canAct())return;search();endTurn();}
function usePot(k){if(!canAct())return;const st=S();if(P.pot[k]<=0){log(k==='hp'?'회복약이 없다':'마나약이 없다','dim');sfx('deny');return;}
 if(k==='hp'&&!cursePotOK()){log('갈증의 저주 — 회복약을 마실 수 없다','warn');sfx('deny');return;}
 if(k==='hp'){if(P.hp>=st.maxHp&&!P.pst.burn&&!P.pst.poison&&!P.pst.bleed){log('HP가 가득 차 있다','dim');return;}P.pot.hp--;P.potUsed=true;healP(Math.round(st.maxHp*(P.potBoost?BAL.heal.potionSkilled:BAL.heal.potion)*(P.eggPot?1+BAL.egg.bless.statue:1)*lawPot()*relicPot()));if(P.eggPot){P.eggPot=0;ft(P.x,P.y,'성상','#ffd36a');}P.pst.burn=0;P.pst.bleed=0;P.pst.poison=Math.floor(P.pst.poison/2);burst(P.x,P.y,'#7be36a',12,2,1);}
 else{if(P.mp>=st.maxMp){log('MP가 가득 차 있다','dim');return;}P.pot.mp--;P.potUsed=true;P.mp=Math.min(st.maxMp,P.mp+Math.round(st.maxMp*BAL.heal.mpPotion*lawMpPot()));ft(P.x,P.y,'MP','#6aa3ff');burst(P.x,P.y,'#6aa3ff',12,2,1);}
 sfx('pick');endTurn();}
function nearestVisible(){let b=null,bd=1e9;for(const e of enemies){if(e.dead||e.dormant||!vis[idx(e.x,e.y)])continue;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<bd){bd=d;b=e;}}return b;}
const visFoes=()=>enemies.filter(e=>!e.dead&&!e.dormant&&vis[idx(e.x,e.y)]);
/* 연계 스킬: 조합의 보상으로 크게 강화 (피해·MP·대기, 재료 스킬 대기 단축) — BAL.comboSk */
const isCombo=id=>!!(id&&SK[id]&&SK[id].combo);
const comboDmg=id=>isCombo(id)?BAL.comboSk.dmg:1;
function comboAfterCast(id){if(!isCombo(id))return;const C=BAL.comboSk;for(const r of SK[id].req)if(P.cds[r]>0)P.cds[r]=Math.max(0,P.cds[r]-C.feed);
 ring(P.x,P.y,1.4,'#ffd36a');addFx({type:'ring',x:P.x,y:P.y,r:2.4,color:'#fff2c0',life:.6,max:.6,delay:.08});ft(P.x,P.y,'연계 스킬','#ffd36a',true);}
const spellMul=()=>brDmg(castingId)*comboDmg(castingId)*uqSpell(castingId)*curseSpell()*hidWpnMul()*(hasR('abyssh')?1+BAL.relic.abyssh:1)*(castingId&&(CARD_SCH[castingId]||[]).includes(P.el)?riderSpell():1)*(1+(WT[P.weapon.type].spell||0))*(1+.15*P.combo)*(1+(CT.SKILL_POW||.12)*(castingId?Math.max(0,...(CARD_SCH[castingId]||[]).map(rt)):0))*(1+.06*rt('void'));
/* 절대 규칙: 보호막 상한은 최대 HP의 60% 고정 (수호 단계로 늘지 않음) */
const shieldCap=()=>Math.round(S().maxHp*BAL.cap.shield);
function castAnim(t){const ang=t?Math.atan2(t.y-P.y,t.x-P.x):-PI/2;if(t)P.face=Math.cos(ang)<0?-1:1;P.anim={kind:'cast',ang,t:0,dur:.24};}
const CAST={
 fireball(l){const t=nearestVisible();if(!t)return false;const D=fxDelay,dur=.1+Math.hypot(t.x-P.x,t.y-P.y)*.04;castAnim(t);sfx('fire');proj(P.x,P.y,t.x,t.y,'fire',dur,D);fxDelay=D+dur;
  addSt(t,'burn',3+l);for(const n of near(t.x,t.y,1,t))addSt(n,'burn',l>=3?2:1);ring(t.x,t.y,1.3,'#ff8a3a');burst(t.x,t.y,'#ffa040',16,4,.5);lightAt(t.x,t.y,3.2,'#ff8a3a');
  hitEnemy(t,(8+3*l+S().atk*.6)*spellMul(),{canCrit:true,silent:true});fxDelay=D;return true;},
 whirl(l){const ts=near(P.x,P.y,1).filter(e=>!e.dormant);if(!ts.length)return false;const D=fxDelay;P.anim={kind:'spin',ang:0,t:0,dur:.3};sfx('swing');fxDelay=D+.1;ring(P.x,P.y,1.5,'#e6e0f0');const st=S();
  for(const t of ts)hitEnemy(t,st.atk*(1+.25*l)*spellMul(),{melee:true,canCrit:true,silent:true});if(u('rage'))P.rage=Math.min(P.rage+1,4*u('rage'));fxDelay=D;return true;},
 guard(l){if(P.shield>=shieldCap()){log('보호막이 이미 최대다','dim');return false;}addShield(10+6*l);sfx('guard');castAnim(null);ring(P.x,P.y,1.2,'#7cc7ff');ft(P.x,P.y,'보호막','#7cc7ff');lightAt(P.x,P.y,2.5,'#7cc7ff');return true;},
 toxic(l){const t=nearestVisible();if(!t)return false;const D=fxDelay;castAnim(t);sfx('poison');proj(P.x,P.y,t.x,t.y,'poison',.18,D);fxDelay=D+.18;const r=1+Math.floor(l/3);addFx({type:'cloud',x:t.x,y:t.y,r:r+.7,color:'#7be36a',life:1});
  for(const e of[t,...near(t.x,t.y,r,t)]){addElemSt(e,2+l);hitEnemy(e,(4+2*l)*spellMul(),{pierce:true,silent:true});}fxDelay=D;return true;},
 nova(l){const r=2+(l>>1);const ts=visFoes().filter(e=>Math.hypot(e.x-P.x,e.y-P.y)<=r+.5);if(!ts.length)return false;const D=fxDelay;castAnim(null);sfx('ice');ring(P.x,P.y,r+.5,'#8fe0ff');burst(P.x,P.y,'#cfefff',24,6);lightAt(P.x,P.y,r+2,'#8fe0ff');fxDelay=D+.12;
  for(const t of ts){addSt(t,'chill',2+l);hitEnemy(t,(4+2*l)*spellMul(),{pierce:true,silent:true});}fxDelay=D;return true;},
 chain(l){let cur=nearestVisible();if(!cur)return false;const D=fxDelay;castAnim(cur);sfx('zap');const hit=new Set();let from={x:P.x,y:P.y};const dmg=(6+3*l+S().atk*.5)*spellMul();
  for(let i=0;i<2+l&&cur;i++){fxDelay=D+i*.06;hit.add(cur);zapfx(from.x,from.y,cur.x,cur.y);lightAt(cur.x,cur.y,2,'#fff6a0',.25);hitEnemy(cur,dmg,{canCrit:true,silent:true,noChain:true});addSt(cur,'shock',2);from={x:cur.x,y:cur.y};const f=from;cur=enemies.filter(e=>!e.dead&&!e.dormant&&!hit.has(e)&&cheb(e.x,e.y,f.x,f.y)<=4).sort((a,b)=>cheb(a.x,a.y,f.x,f.y)-cheb(b.x,b.y,f.x,f.y))[0];}
  fxDelay=D;return true;},
 dash(l){const t=nearestVisible();let dx,dy;if(t){const ax=t.x-P.x,ay=t.y-P.y;if(Math.abs(ax)>=Math.abs(ay)){dx=Math.sign(ax);dy=0;}else{dx=0;dy=Math.sign(ay);}}else[dx,dy]=P.fdir;
  const R=3+(l>>1);let last=null;const hits=[];for(let i=1;i<=R;i++){const nx=P.x+dx*i,ny=P.y+dy*i;if(!walk(nx,ny))break;const e=enemyAt(nx,ny);if(e){hits.push(e);continue;}last=[nx,ny];}
  if(!last&&!hits.length)return false;const D=fxDelay,sx=P.x,sy=P.y;if(dx)P.face=dx;if(last){P.x=last[0];P.y=last[1];}
  addFx({type:'ghost',x0:sx,y0:sy,x1:P.x,y1:P.y,face:P.face,life:.4});sfx('dash');fxDelay=D+.08;
  for(const e of hits){addSt(e,'bleed',2+l);hitEnemy(e,S().atk*(1+.3*l)*spellMul(),{melee:true,canCrit:true,silent:true});burst(e.x,e.y,'#c9a0ff',8,3);}
  fxDelay=D;if(last){pickup();playerEnter();}return true;},
 meteor(l){const vs=visFoes();if(!vs.length)return false;const t=vs.sort((a,b)=>near(b.x,b.y,2).length-near(a.x,a.y,2).length)[0];const D=fxDelay;castAnim(t);
  addFx({type:'meteor',x:t.x,y:t.y,life:.42,delay:D});fxDelay=D+.42;sfx('boom');ring(t.x,t.y,2.6,'#ff7a3a');ring(t.x,t.y,1.6,'#ffd36a');burst(t.x,t.y,'#ff8a3a',40,7,1);flash('#ff9a5a',.35);crackFx(t.x,t.y,2.2,'#ff7a3a',true);crackDebris(t.x,t.y,'#3a2418',8);lightAt(t.x,t.y,5,'#ff7a3a',.6);
  setTimeout(()=>{shake=Math.max(shake,1.3);},(D+.42)*1000);
  const dmg=(25+10*l+S().atk)*spellMul();for(const e of vs)if(Math.hypot(e.x-t.x,e.y-t.y)<=2.3){addSt(e,'burn',5+l);hitEnemy(e,dmg,{pierce:true,silent:true});}fxDelay=D;return true;},
 quake(l){const ts=near(P.x,P.y,2).filter(e=>!e.dormant);if(!ts.length)return false;const D=fxDelay;P.anim={kind:'cast',ang:PI/2,t:0,dur:.3};sfx('heavy');shake=Math.max(shake,1);ring(P.x,P.y,2.6,'#c8a46a');burst(P.x,P.y,'#a88a5a',26,5,.3);crackFx(P.x,P.y,2.2,'#c8a46a',false);crackDebris(P.x,P.y,'#7a6448',8);fxDelay=D+.12;
  for(const t of ts){hitEnemy(t,S().atk*(.9+.2*l)*spellMul(),{canCrit:true,silent:true});if(!t.dead&&Math.random()<.4+.05*l)stunE(t,1);}fxDelay=D;return true;},
 gust(l){const t=nearestVisible();if(!t)return false;let dx,dy;const ax=t.x-P.x,ay=t.y-P.y;if(Math.abs(ax)>=Math.abs(ay)){dx=Math.sign(ax);dy=0;}else{dx=0;dy=Math.sign(ay);}
  const hits=[];for(let i=1;i<=4;i++){const x=P.x+dx*i,y=P.y+dy*i;if(!walk(x,y))break;const e=enemyAt(x,y);if(e&&!e.dormant)hits.push(e);}if(!hits.length)return false;
  const D=fxDelay;castAnim(t);sfx('dash');addFx({type:'beam',x0:P.x,y0:P.y,x1:P.x+dx*4,y1:P.y+dy*4,color:'#9ff0d0',life:.3});fxDelay=D+.08;
  for(const e of hits.reverse()){const wall=pushE(e,dx,dy,2);e.dx=e.x;e.dy=e.y;burst(e.x,e.y,'#9ff0d0',8,3);hitEnemy(e,(6+3*l+S().atk*.4)*spellMul()*(wall?1.5:1),{silent:true});if(wall&&!e.dead){stunE(e,1);ft(e.x,e.y,'충돌','#9ff0d0');}}fxDelay=D;return true;},
 cyclone(l){const ts=near(P.x,P.y,2).filter(e=>!e.dormant);P.cycl=3;const D=fxDelay;P.anim={kind:'spin',ang:0,t:0,dur:.34};sfx('swing');ring(P.x,P.y,2.6,'#bff7e4');addFx({type:'cloud',x:P.x,y:P.y,r:2.4,color:'#bff7e4',life:.7});fxDelay=D+.1;
  for(const t of ts){hitEnemy(t,S().atk*(.9+.25*l)*spellMul(),{canCrit:true,silent:true});if(!t.dead){pushE(t,Math.sign(t.x-P.x),Math.sign(t.y-P.y),1);}}ft(P.x,P.y,'회피 +25%','#9ff0d0');fxDelay=D;return true;},
 prayer(l){if(P.hp>=S().maxHp&&!P.pst.burn&&!P.pst.poison&&!P.pst.bleed){log('회복할 것이 없다','dim');return false;}castAnim(null);sfx('level');ring(P.x,P.y,1.6,'#ffe9a8');lightAt(P.x,P.y,3,'#ffe9a8',.6);burst(P.x,P.y,'#fff3c4',18,2,1);healP(18+7*l);P.pst.burn=0;P.pst.poison=0;P.pst.bleed=0;return true;},
 smite(l){const t=nearestVisible();if(!t)return false;const D=fxDelay;castAnim(t);sfx('zap');addFx({type:'bolt',x:t.x,y:t.y,life:.35});lightAt(t.x,t.y,3,'#fff3c4',.5);ring(t.x,t.y,1.2,'#fff3c4');fxDelay=D+.1;
  hitEnemy(t,(10+4*l+S().atk*.7)*spellMul()*(undead(t)?2:1),{canCrit:true,silent:true,pierce:undead(t)});if(undead(t))ft(t.x,t.y,'정화','#fff3c4');fxDelay=D;return true;},
 bloodrite(l){const ts=near(P.x,P.y,2).filter(e=>!e.dormant);if(!ts.length)return false;const cost=Math.max(1,Math.round(S().maxHp*.08));if(P.hp<=cost+1){log('HP가 부족하다','dim');return false;}hurtRaw(cost,'#ff4d6a','피의 의식');
  const D=fxDelay;castAnim(null);sfx('heavy');ring(P.x,P.y,2.5,'#ff4d6a');burst(P.x,P.y,'#ff4d6a',22,4,.5);fxDelay=D+.1;
  for(const t of ts){addElemSt(t,2+l);hitEnemy(t,S().atk*(.8+.2*l)*spellMul(),{silent:true,type:DT.SPELL});}fxDelay=D;return true;},
 voidrift(l){const vs=visFoes();if(!vs.length)return false;const c=vs.sort((a,b)=>near(b.x,b.y,2).length-near(a.x,a.y,2).length)[0];const D=fxDelay;castAnim(c);sfx('boom');flash('#7a5cff',.3);addFx({type:'cloud',x:c.x,y:c.y,r:2.6,color:'#7a5cff',life:1});ring(c.x,c.y,2.6,'#7a5cff');lightAt(c.x,c.y,4,'#7a5cff',.6);fxDelay=D+.15;
  const ts=[c,...near(c.x,c.y,2,c)].filter(e=>!e.dormant);for(const t of ts){if(t!==c)pushE(t,Math.sign(c.x-t.x),Math.sign(c.y-t.y),1);hitEnemy(t,(18+7*l+S().atk)*spellMul(),{pierce:true,silent:true});}fxDelay=D;return true;},
 chaosbolt(l){const vs=visFoes();if(!vs.length)return false;const D=fxDelay;castAnim(vs[0]);const n=3+(l>>1),cols={burn:'fire',poison:'poison',chill:'ice',bleed:'blood',shock:'bolt'};
  for(let i=0;i<n;i++){const t=pick(vs);if(t.dead)continue;const k=pick(RAND_ST),dur=.1+Math.hypot(t.x-P.x,t.y-P.y)*.04;proj(P.x,P.y,t.x,t.y,cols[k],dur,D+i*.07);fxDelay=D+i*.07+dur;sfx('zap');addSt(t,k,3);hitEnemy(t,(8+3*l+S().atk*.5)*spellMul(),{canCrit:true,silent:true});burst(t.x,t.y,STC[k],8,3);}fxDelay=D;return true;},
 steam(l){const t=nearestVisible();if(!t)return false;const D=fxDelay;castAnim(t);sfx('fire');fxDelay=D+.1;addFx({type:'cloud',x:t.x,y:t.y,r:2.6,color:'#eef6ff',life:1});ring(t.x,t.y,2.4,'#e8f4ff');lightAt(t.x,t.y,3,'#e8f4ff');
  for(const e of[t,...near(t.x,t.y,2,t)].filter(e=>!e.dormant)){const both=e.st.burn>0&&(e.st.chill>0||e.st.frozen>0);hitEnemy(e,(12+5*l)*spellMul()*(both?2:1),{pierce:true,silent:true});if(both)ft(e.x,e.y,'×2','#eef6ff');addSt(e,'chill',2);addSt(e,'burn',2);}fxDelay=D;return true;},
 plasma(l){const t=nearestVisible();if(!t)return false;const D=fxDelay;castAnim(t);sfx('zap');const vx=t.x-P.x,vy=t.y-P.y,m=Math.hypot(vx,vy);let ex=P.x,ey=P.y;const hit=new Set();
  for(let s=.5;s<=10;s+=.5){const x=Math.round(P.x+vx/m*s),y=Math.round(P.y+vy/m*s);if(!walk(x,y))break;ex=x;ey=y;const e=enemyAt(x,y);if(e&&!e.dormant)hit.add(e);}
  addFx({type:'beam',x0:P.x,y0:P.y,x1:ex,y1:ey,color:'#ff9ae8',life:.35});lightAt((P.x+ex)/2,(P.y+ey)/2,4,'#ff9ae8',.4);fxDelay=D+.05;
  for(const e of hit){addSt(e,'burn',2+l);addSt(e,'shock',2+l);hitEnemy(e,(14+6*l+S().atk*.8)*spellMul(),{pierce:true,silent:true,canCrit:true});}fxDelay=D;return true;},
 thunderspin(l){const ts=near(P.x,P.y,2).filter(e=>!e.dormant);if(!ts.length)return false;const D=fxDelay;P.anim={kind:'spin',ang:0,t:0,dur:.34};sfx('zap');ring(P.x,P.y,2.5,'#fff09a');lightAt(P.x,P.y,4,'#fff09a');fxDelay=D+.12;
  for(const t of ts){zapfx(P.x,P.y,t.x,t.y);hitEnemy(t,S().atk*(1.2+.3*l)*spellMul(),{canCrit:true,silent:true});addSt(t,'shock',3);}fxDelay=D;return true;},
 toxicfire(l){const ts=visFoes().filter(e=>e.st.burn>0);if(!ts.length)return false;const D=fxDelay;castAnim(null);sfx('boom');fxDelay=D+.1;
  for(const e of ts){const d=e.st.burn*(3+l)*spellMul();e.st.burn=Math.floor(e.st.burn/2);ring(e.x,e.y,1.4,'#c6ff5a');burst(e.x,e.y,'#ffb040',14,4);lightAt(e.x,e.y,2.5,'#c6ff5a');for(const n of near(e.x,e.y,1,e))addSt(n,'burn',2);hitEnemy(e,d,{pierce:true,silent:true});}fxDelay=D;return true;},
 icecage(l){addShield(15+6*l);const D=fxDelay;castAnim(null);sfx('ice');ring(P.x,P.y,2.5,'#bfefff');lightAt(P.x,P.y,3.5,'#bfefff');fxDelay=D+.1;
  for(const t of near(P.x,P.y,2).filter(e=>!e.dormant)){if(freeze(t,2))addFx({type:'ice',x:t.x,y:t.y,life:.7});hitEnemy(t,(6+3*l)*spellMul(),{pierce:true,silent:true});}fxDelay=D;return true;},
 bladestorm(l){P.storm=3+(l>>1);P.stormLv=l;P.stormSkip=true;sfx('swing');castAnim(null);ring(P.x,P.y,1.6,'#ffd0e0');stormTick();return true;},
 cataclysm(l){const vs=visFoes();if(!vs.length)return false;const D=fxDelay;castAnim(null);sfx('boom');flash('#ffffff',.55);shake=Math.max(shake,1.5);fxDelay=D+.15;
  const dmg=(20+8*l+S().atk)*spellMul();for(const e of vs){ring(e.x,e.y,1.3,pick(['#ff8a3a','#8fe0ff','#ffe14d']));lightAt(e.x,e.y,2.5,'#ffd36a');hitEnemy(e,dmg,{pierce:true,silent:true});addSt(e,'burn',4);addSt(e,'chill',3);addSt(e,'shock',4);}fxDelay=D;return true;}
};
function stormTick(){if(!(P.storm>0))return;const ts=near(P.x,P.y,1).filter(e=>!e.dormant);if(!ts.length)return;P.anim={kind:'spin',ang:0,t:0,dur:.28};const D=fxDelay;fxDelay=D+.08;for(const t of ts)hitEnemy(t,S().atk*(.6+.2*P.stormLv),{melee:true,silent:true});fxDelay=D;sfx('swing');}
const skCost=id=>Math.max(1,Math.round(SK[id].mp*brMp(id)*(mj('m_void')?1-BAL.myth.mp:1)*(isCombo(id)?1-BAL.comboSk.mp:1)*(1-.08*rt('arcane'))*(hasLaw('mpcost')?1+BAL.law.mpcost:1)*curseCost()));
const skCd=id=>Math.max(1,SK[id].cd+brCd(id)-(isCombo(id)?BAL.comboSk.cd:0)-u('focus')-(hasM('arcane')?1:0)-(hasR('pactring')?1:0));

/* ================= 직업 각성 스킬 (주 계열 III단계) ================= */
const awkLv=()=>Math.max(1,rt(P.awk)-2);
function awkHit(ts,raw,o={}){for(const t of ts){hitEnemy(t,raw*spellMul(),Object.assign({silent:true},o));}}
Object.assign(AWK,{
 fire:{n:'업화 강림',g:'業',cd:12,d:'시야 안 모든 적에게 화상 +8, 15+공격력×1.2 피해',dm:(l,a)=>(15+a*1.2)*(1+.25*(l-1)),cast(){const vs=visFoes();if(!vs.length)return false;flash('#ff7a2f',.4);shake=Math.max(shake,1.2);sfx('boom');for(const e of vs){addFx({type:'meteor',x:e.x,y:e.y,life:.35});ring(e.x,e.y,1.3,'#ff8a3a');addSt(e,'burn',8);}awkHit(vs,AWK.fire.dm(awkLv(),S().atk),{canCrit:true});return true;}},
 frost:{n:'절대영도',g:'零',cd:13,d:'반경 3 모든 적 3걸음 빙결(면역 무시, 보스 1걸음), 10+공격력×0.8 피해',dm:(l,a)=>(10+a*.8)*(1+.25*(l-1)),cast(){const ts=near(P.x,P.y,3).filter(e=>!e.dormant);if(!ts.length)return false;flash('#bfefff',.45);sfx('ice');ring(P.x,P.y,3.6,'#bfefff');for(const e of ts){if(!hasTr(e,'unstoppable')){e.st.frozen=e.boss?1:3;e.st.fimm=e.st.frozen+3;addFx({type:'ice',x:e.x,y:e.y,life:.8});}}awkHit(ts,AWK.frost.dm(awkLv(),S().atk),{pierce:true});return true;}},
 storm:{n:'뇌신 강림',g:'神',cd:12,d:'시야 안 적 최대 8명에게 낙뢰, 공격력×1.4 피해, 감전 +5',dm:(l,a)=>a*1.4*(1+.25*(l-1)),cast(){const vs=visFoes().slice(0,8);if(!vs.length)return false;flash('#fff6a0',.4);sfx('zap');for(const e of vs){addFx({type:'bolt',x:e.x,y:e.y,life:.35});lightAt(e.x,e.y,2.5,'#fff6a0',.4);addSt(e,'shock',5);}awkHit(vs,AWK.storm.dm(awkLv(),S().atk),{canCrit:true,pierce:true});return true;}},
 venom:{n:'역병의 숨결',g:'疫',cd:12,d:'시야 안 모든 적에게 독 +12, 공격력×0.5 피해',dm:(l,a)=>a*.5*(1+.25*(l-1)),cast(){const vs=visFoes();if(!vs.length)return false;sfx('poison');for(const e of vs){addFx({type:'cloud',x:e.x,y:e.y,r:1.4,color:'#7be36a',life:1});addSt(e,'poison',12);}awkHit(vs,AWK.venom.dm(awkLv(),S().atk),{pierce:true});return true;}},
 blood:{n:'피의 축제',g:'祭',cd:12,d:'주변 2칸 적에게 공격력×1.6 피해, 준 피해의 30% 회복 (최대 HP 25%까지)',dm:(l,a)=>a*1.6*(1+.25*(l-1)),cast(){const ts=near(P.x,P.y,2).filter(e=>!e.dormant);if(!ts.length)return false;sfx('heavy');ring(P.x,P.y,2.6,'#ff4d6a');burst(P.x,P.y,'#ff4d6a',30,5,.5);let sum=0;for(const t of ts)sum+=hitEnemy(t,AWK.blood.dm(awkLv(),S().atk)*spellMul(),{silent:true,canCrit:true});healP(Math.min(Math.round(sum*.3),Math.round(S().maxHp*.25)));return true;}},
 steel:{n:'천검',g:'劍',cd:11,d:'주변 8칸 적을 세 번 연속 벤다 (각 공격력×0.8)',dm:(l,a)=>a*.8*(1+.25*(l-1)),cast(){const ts=near(P.x,P.y,1).filter(e=>!e.dormant);if(!ts.length)return false;const D=fxDelay;for(let i=0;i<3;i++){fxDelay=D+i*.12;P.anim={kind:'spin',ang:i,t:0,dur:.3};sfx('swing');awkHit(ts.filter(e=>!e.dead),AWK.steel.dm(awkLv(),S().atk),{melee:true,canCrit:true});}fxDelay=D;return true;}},
 shadow:{n:'그림자 처형',g:'刑',cd:11,d:'가장 가까운 적 옆으로 이동해 확정 치명 공격력×2.5. 일반 적은 HP 30% 이하면 즉사',dm:(l,a)=>a*2.5*(1+.25*(l-1)),cast(){const t=nearestVisible();if(!t)return false;const spot=DIR4.map(([a,b])=>[t.x+a,t.y+b]).filter(([x,y])=>walk(x,y)&&!enemyAt(x,y)).sort((a,b)=>Math.hypot(a[0]-P.x,a[1]-P.y)-Math.hypot(b[0]-P.x,b[1]-P.y))[0];if(spot){addFx({type:'ghost',x0:P.x,y0:P.y,x1:spot[0],y1:spot[1],face:P.face,life:.4});P.x=spot[0];P.y=spot[1];}sfx('dash');if(!t.boss&&t.hp<=t.maxHp*.3){ft(t.x,t.y,'처형','#c9a0ff',true);dmgEnemy(t,t.hp,'#c9a0ff',true);}else hitEnemy(t,AWK.shadow.dm(awkLv(),S().atk)*S().critM*spellMul(),{silent:true});burst(t.x,t.y,'#c9a0ff',20,4);return true;}},
 ward:{n:'불괴',g:'壁',cd:14,d:'3걸음 동안 받는 피해 0, 보호막 최대치',cast(){P.invul=3;P.shield=shieldCap();sfx('guard');ring(P.x,P.y,2,'#7cc7ff');flash('#7cc7ff',.35);ft(P.x,P.y,'불괴','#7cc7ff',true);return true;}},
 arcane:{n:'시간 왜곡',g:'時',cd:15,d:'다른 스킬 재사용 대기 초기화, MP 50% 회복',cast(){for(const k in P.cds)P.cds[k]=0;P.mp=Math.min(S().maxMp,P.mp+Math.round(S().maxMp*.5));sfx('level');ring(P.x,P.y,2.2,'#b8a0ff');flash('#b8a0ff',.35);ft(P.x,P.y,'시간 왜곡','#b8a0ff',true);return true;}},
 light:{n:'성역',g:'域',cd:14,d:'HP 40% 회복, 상태이상 해제, 주변 3칸 언데드에게 공격력×2 피해',dm:(l,a)=>a*2*(1+.25*(l-1)),cast(){healP(Math.round(S().maxHp*.4));P.pst={burn:0,poison:0,bleed:0,chill:0,pT:0};sfx('level');ring(P.x,P.y,3.5,'#ffe9a8');flash('#fff3c4',.4);lightAt(P.x,P.y,5,'#ffe9a8',.8);awkHit(near(P.x,P.y,3).filter(e=>!e.dormant&&undead(e)),AWK.light.dm(awkLv(),S().atk),{pierce:true});return true;}},
 earth:{n:'대지 붕괴',g:'崩',cd:13,d:'반경 3 적 2걸음 기절(면역 무시, 보스 1걸음), 공격력×1.2 피해',dm:(l,a)=>a*1.2*(1+.25*(l-1)),cast(){const ts=near(P.x,P.y,3).filter(e=>!e.dormant);if(!ts.length)return false;sfx('heavy');shake=Math.max(shake,1.4);ring(P.x,P.y,3.6,'#c8a46a');burst(P.x,P.y,'#a88a5a',40,6,.3);for(const e of ts)if(!hasTr(e,'unstoppable')){e.st.stun=e.boss?1:2;e.st.simm=e.st.stun+4;}awkHit(ts,AWK.earth.dm(awkLv(),S().atk),{canCrit:true});return true;}},
 wind:{n:'폭풍의 눈',g:'眼',cd:13,d:'4걸음 동안 회피 75%',cast(){P.eye=4;sfx('dash');ring(P.x,P.y,2,'#9ff0d0');addFx({type:'cloud',x:P.x,y:P.y,r:2,color:'#bff7e4',life:.8});ft(P.x,P.y,'폭풍의 눈','#9ff0d0',true);return true;}},
 void:{n:'소멸',g:'滅',cd:14,d:'시야 안 적에게 최대 HP의 15% 피해 (보스 5%)',cast(){const vs=visFoes();if(!vs.length)return false;sfx('boom');flash('#7a5cff',.4);for(const e of vs){addFx({type:'cloud',x:e.x,y:e.y,r:1.2,color:'#7a5cff',life:.8});dmgEnemy(e,e.maxHp*(e.boss?.05:.15),'#b8a0ff',true);}return true;}},
 chaos:{n:'혼돈 폭주',g:'暴',cd:12,d:'시야 안 적에게 모든 상태이상 +4 (원소 반응 유발)',cast(){const vs=visFoes();if(!vs.length)return false;sfx('react');flash('#ff5ac8',.35);for(const e of vs){for(const k of RAND_ST)addSt(e,k,4);burst(e.x,e.y,'#ff5ac8',10,3);}return true;}}
});
function castAwk(){if(dead||modalOpen||!P||!P.awk)return;const a=AWK[P.awk];if(!a)return;if((P.awkCd||0)>0){log(`${a.n} 재사용 대기 ${P.awkCd}걸음`,'dim');sfx('deny');return;}if(!canAct())return;
 castingId=null;const ok=a.cast();if(!ok){log('대상이 없다','dim');sfx('deny');return;}awkCut(P.awk,a.n,SCH[P.awk].job[Math.min(4,rt(P.awk))-1]);P.awkCd=a.cd+1;endTurn();}
function awkCheck(silent){const p=primary();if(!P.awk&&p&&rt(p)>=3){P.awk=p;metaFind('awk_'+p);if(!silent){log(`각성 스킬 해금: ${AWK[p].n} (7번 칸)`,'gold');banner('각성',AWK[p].n,SCH[p].c);}}}
/* 승급 보상: 그 계열 카드 3장 중 1장 */
function promoCards(sc,t){const ids=Object.keys(CARDS).filter(id=>(CARD_SCH[id]||[]).includes(sc)&&cardAvail(id)&&uqOK(id)&&(P.ups[id]||0)<CARDS[id].max&&!(CARDS[id].req&&!CARDS[id].req())&&!(CARDS[id].skill&&!P.ups[id]&&P.skills.length>=SLOTS));
 const out=[];/* 이번 단계에 열린 고유 카드는 반드시 포함 */{const q=uqId(sc,t);if(q&&ids.includes(q))out.push(ids.splice(ids.indexOf(q),1)[0]);}while(out.length<3&&ids.length){out.push(ids.splice(Math.floor(Math.random()*ids.length),1)[0]);}return out;}
const jobArt=(sc,t)=>{const L=CT.JOB_ART||[];for(let i=t;i>=1;i--)if(L.includes(sc+'_'+i))return AS(`assets/job/${sc}_${i}.webp`);return null;};
function showPromo(p){const sc=p.s,t=p.tier,SCx=SCH[sc],ids=promoCards(sc,t),art=jobArt(sc,t);sfx('level');flash(SCx.c,.25);
 openModal(`<div class="promo" style="--c:${SCx.c}"><div class="pa">${art?`<img class="pj" src="${art}" alt="">`:`<img class="pj hero" src="${AS('assets/hero/hero.webp')}" alt="">`}${emb(sc,'pe')}</div><div class="pb"><div class="plab">PROMOTION · ${CT.TIER_NAME[t]}</div><h2>${esc(SCx.job[t-1])}</h2><p class="sub">${esc(SCx.n)} ${CT.TIER_NAME[t]}단계 · 최대 HP +${CT.PROMOTE?CT.PROMOTE.hp:6}${t===3?` · 각성 「${esc(AWK[sc].n)}」`:''}${t===4?` · ${esc(SCx.master)}`:''}</p>${ids.length?`<div class="plab">승급 보상 · 1장 선택</div><div class="cards">${ids.map((id,i)=>cardHTML(id,i)).join('')}</div>`:''}<div class="mrow"><button class="btn pri" id="promoOk">${ids.length?'보상 없이 계속 (Esc)':'계속 (Enter)'}</button></div></div></div>`,
  {num:ids.map(id=>()=>takeCard(id)),esc:()=>closeModal(),enter:ids.length?null:()=>closeModal()});
 bindPicks(takeCard);$('promoOk').onclick=()=>closeModal();}
function castSkill(i){if(dead||modalOpen||!P)return;const id=P.skills[i];if(!id)return;const def=SK[id],l=P.ups[id];
 if((P.cds[id]||0)>0){log(`${def.n} 재사용 대기 ${P.cds[id]}걸음`,'dim');sfx('deny');return;}
 const staffCut=P.swapBuff==='staff'&&P.weapon.type==='staff',cost=Math.max(1,Math.round(skCost(id)*(staffCut?1-BAL.swap.staffMp:1)));if(P.mp<cost){log('MP가 부족하다','dim');sfx('deny');return;}
 if(!canAct())return;
 const prev=P.combo;P.combo=(P.lastSkill&&P.lastSkill!==id&&P.comboT<=2)?Math.min(4,P.combo+1):0;
 castingId=id;moCast(id);const ok=CAST[id](l);castingId=null;if(ok)moRune();
 if(!ok){P.combo=prev;if(id!=='guard')log(id==='whirl'||id==='thunderspin'?'주변에 적이 없다':id==='toxicfire'?'독에 걸린 적이 보이지 않는다':'시야에 적이 없다','dim');sfx('deny');return;}
 if(P.combo>0){ft(P.x,P.y,`연계 ×${P.combo+1}`,'#ffd36a',true);sfx('combo');}
 P.lastSkill=id;P.comboT=0;if(hasM('void')&&Math.random()<.25)ft(P.x,P.y,'공허: MP 0','#7a5cff',true);else P.mp-=cost;if(staffCut)P.swapBuff=null;P.cds[id]=skCd(id)+1;P.sbReady=true;brAfterCast(id);comboAfterCast(id);
 if(u('echo')&&id!=='bladestorm'&&id!=='guard'&&id!=='icecage'&&Math.random()<.2*u('echo')){fxDelay=.4;ft(P.x,P.y,'메아리','#ffb43a',true);castingId=id;CAST[id](l);castingId=null;fxDelay=0;}
 endTurn();}

/* 테마 일러스트(THEMES 순서). 던전 안 배경에는 쓰지 않고, 구간 진입 연출·층 법칙 창·쓰러짐 화면에 쓴다. null = 그림 없음 */
const THEME_IMG=['assets/theme/crypt.webp','assets/theme/swamp.webp','assets/theme/lava.webp','assets/theme/ice.webp','assets/theme/library.webp','assets/theme/spider.webp','assets/theme/sunken.webp','assets/theme/ossuary.webp'];
/* 모바일(세로 9:16) 전용 배경. 없으면 THEME_IMG를 씀. 파일: assets/theme/m_<이름>.webp */
const THEME_IMG_M=['assets/theme/m_crypt.webp','assets/theme/m_swamp.webp','assets/theme/m_lava.webp','assets/theme/m_ice.webp','assets/theme/m_library.webp','assets/theme/m_spider.webp','assets/theme/m_sunken.webp','assets/theme/m_ossuary.webp'];
/* 화면에 맞는 테마 그림(모바일은 세로판 우선) */
const themeArt=(ti=tIdx())=>{const s=(isMobile()&&THEME_IMG_M[ti])||THEME_IMG[ti];return s?AS(s):'';};
let fcT=0;
function showFloorCut(cb){const ti=tIdx(),src=themeArt(ti);if(!src||!(floor%5===1)||UI.cut===false){cb&&cb();return;}
 const el=$('floorCut'),deep=floor>20,th=THEMES[ti],bt=bandOf(floor),bf=bossDef(Math.ceil(floor/5)*5),lore=(CT.THEME_LORE||[])[ti]||'';
 el.classList.toggle('deep',deep);el.style.setProperty('--lt',th.lt);$('fcImg').src=src;
 $('fcFloor').innerHTML=`<span class="fcbd"><b>B${floor}</b></span><small>지하 ${floor}층${deep?' · 심층':''}</small>`;$('fcName').textContent=th.name;$('fcLore').textContent=lore;
 const bfl=Math.ceil(floor/5)*5,lw=P.laws||[];
 $('fcRule').innerHTML=bt.ty!=='base'?`<span class="fcband b-${bt.ty}">${BAND_TY[bt.ty].n} 구간</span>`:'';
 $('fcInfo').innerHTML=`<div class="fcboss k-${bf.kind}${bf.evo?' evo':''}"><i><img src="${sIcon(bf.spr)}" alt=""></i><div><small>B${bfl}의 봉인${bf.evo?' · <em>진화체</em>':''}</small><b>${esc(bf.n)}</b></div></div>`
  +(lw.length?`<div class="fclaw"><h4>층 법칙</h4><div class="fcll">${lw.map(id=>`<div>${gImg('law',id,`<em>${esc((CT.LAWS[id]||{}).g||'法')}</em>`)}<p><b>${esc(lawN(id))}</b><small>${esc(lawD(id))}</small></p></div>`).join('')}</div></div>`:'');
 modalOpen=true;el.classList.remove('on','out','ready');void el.offsetWidth;el.classList.add('on');sfx('stairs');
 /* 자동으로 넘어가지 않는다: 그림이 뜬 뒤 최소 시간이 지나면 '눌러서 진입' (렉으로 화면이 스쳐 지나가는 문제) */
 let go=0;const minMs=(BAL.view||{}).cutMin||1400,ready=()=>{clearTimeout(fcT);fcT=setTimeout(()=>{go=performance.now();el.classList.add('ready');},minMs);};
 const im=$('fcImg');(im.decode?im.decode():Promise.resolve()).catch(()=>{}).then(ready);
 const done=force=>{if(!el.classList.contains('on')||el.classList.contains('out')||(!go&&force!==true))return;clearTimeout(fcT);el.classList.add('out');setTimeout(()=>{el.classList.remove('on','out','ready');modalOpen=false;MK={};cb&&cb();},380);};
 MK={enter:()=>done(),esc:()=>done(true)};el.onclick=()=>done();}/* Esc는 바로 넘김(의도한 건너뛰기), 탭·Enter는 최소 시간 뒤 */
function descend(){if(dead||modalOpen||!P)return;if(P.x!==stairs.x||P.y!==stairs.y){log('계단 위에서만 내려갈 수 있다','dim');sfx('deny');return;}
 if(stairsLocked){log('봉인된 계단이다. 보스를 쓰러뜨려야 한다.','warn');sfx('deny');return;}
 hidOnDescend();floor++;riderFloorReset();const st=S();if(!hasR('abysspact'))healP(Math.round(st.maxHp*((hasM('light')?.3:.15)+BAL.shared.aid*u('c_aid'))),false);P.cycl=0;if(!hasR('abyssh'))P.mp=Math.min(st.maxMp,P.mp+Math.round(st.maxMp*.4));P.pst={burn:0,poison:0,bleed:0,chill:0,pT:0};P.storm=0;P.shield=0;P.regUsed=0;P.mpUsed=0;P.skip=0;
 gainStone((CT.STONE||{}).floor||1);if(floor>=10)earnPerk('deep10');if(floor>=20)earnPerk('deep20');if(floor>=10&&!P.potUsed)earnPerk('ascetic');
 genFloor();relicFloor();curseFloor();floorTrans();sfx('stairs');const bf=floor%5===0?bossDef(floor):null,bt=bandOf(floor),nb=floor%5===1&&bt.ty!=='base'?` · ${BAND_TY[bt.ty].n} 구간`:'';banner(`B${floor}`,theme().name+nb+(bf?' · '+bf.n:'')+(P.laws.length?' · 법칙 '+P.laws.map(lawN).join(', '):''),bf?'#ff6a5a':nb?BAND_TY[bt.ty].c:'#c4b4ff');log(`B${floor} · ${theme().name}${nb}${bf?` — ${bf.n}${bf.evo?'(진화체)':''}의 기운이 느껴진다`:''}`,'floor');if(P.laws.length)log('층 법칙 — '+P.laws.map(id=>`${lawN(id)}: ${lawD(id)}`).join(' / '),'warn');updateUI();showFloorCut(()=>{updateUI();openNext();});}

/* ================= 턴 ================= */
/* 원거리 공격은 플레이어가 볼 수 있는 칸에서만 (보이지 않는 곳에서 날아오는 공격 없음) */
const canShootP=e=>vis[idx(e.x,e.y)]&&los(e.x,e.y,P.x,P.y);
function cycle(){turn++;computeFOV();playerUpkeep();if(!dead)tickHazards();if(!dead)resolveTele();if(!dead)enemyPhase();computeFOV();}
function endTurn(){cycle();let g=0;while(!dead&&P.skip>0&&g++<2){P.skip--;P.skipImm=3;log('몸이 움직이지 않는다!','warn');ft(P.x,P.y,'행동 불가','#8fe0ff');cycle();}updateUI();openNext();saveGame();}
function playerUpkeep(){P.leechStep=0;hidUpkeep();curseUpkeep();if(P.reload>0)P.reload--;if(P.guardT>0)P.guardT--;if(P.awkCd>0)P.awkCd--;if(P.invul>0)P.invul--;if(P.eye>0)P.eye--;if((P.turnKills||0)>=4)earnPerk('slayer');P.turnKills=0;if(P.cycl>0)P.cycl--;const st=S();
 for(const k in P.cds)if(P.cds[k]>0)P.cds[k]--;
 P.comboT++;if(P.comboT>2)P.combo=0;
 if(P.skipImm>0)P.skipImm--;
 if(P.shield>0)P.shield=Math.max(0,P.shield-Math.max(1,Math.ceil(P.shield*(hasLaw('brittle')?BAL.law.brittle:BAL.cap.shieldDecay))));
 if(hasLaw('coldair')&&turn%BAL.law.coldEvery===0&&inCombat()){addPSt('chill',1);ft(P.x,P.y,'냉기','#9fe6ff');}
 if(P.mpUsed<mpCap()&&P.mp<st.maxMp){P.acc.mp+=.5;if(P.acc.mp>=1){const g=Math.min(Math.floor(P.acc.mp),mpCap()-P.mpUsed);P.acc.mp-=Math.floor(P.acc.mp);P.mp=Math.min(st.maxMp,P.mp+g);P.mpUsed+=g;}}
 if(u('regen')&&P.hp<st.maxHp&&P.regUsed<regenCap()&&inCombat()){P.acc.hp+=.5*u('regen');if(P.acc.hp>=1){const g=Math.min(Math.floor(P.acc.hp),regenCap()-P.regUsed);P.acc.hp-=Math.floor(P.acc.hp);P.regUsed+=healP(g,false);}}
 if(P.storm>0){if(P.stormSkip)P.stormSkip=false;else{P.storm--;stormTick();}}
 if(P.pst.burn>0){hurtRaw(P.pst.burn,'#ff8a3a','화상');P.pst.burn--;}
 if(!dead&&P.pst.poison>0){hurtRaw(P.pst.poison,'#7be36a','독');if(++P.pst.pT>=2){P.pst.pT=0;P.pst.poison--;}}
 if(P.pst.bleed>0&&turn%2===0)P.pst.bleed--;
 if(P.pst.chill>0&&turn%2===0)P.pst.chill--;}
function resolveTele(){if(!tele.length)return;sfx('boom');shake=Math.max(shake,.8);for(const t of tele){burst(t.x,t.y,t.chill?'#bfefff':'#ff5a2a',6,2.5,1);lightAt(t.x,t.y,1.5,t.chill?'#bfefff':'#ff5a2a',.4);if(t.x===P.x&&t.y===P.y){hurtPlayer(t.dmg,null,t.src);if(t.chill)addPSt('chill',t.chill);else addPSt('burn',3);log(t.chill?'냉기 폭발에 휩쓸렸다':'화염진에 휩싸였다','warn');}}tele=[];}
function enemyPhase(){bfs();
 for(const e of enemies){if(dead)break;if(e.dead)continue;const s=e.st;
  DOTCTX=1;if(s.burn>0){uqOnBurn(dmgEnemy(e,s.burn*(1+.2*rt('fire'))*(hasM('fire')?1.5:1)*hidDot('burn'),STC.burn));s.burn--;}if(e.dead){DOTCTX=0;continue;}
  if(s.poison>0){dmgEnemy(e,s.poison*(1+.2*rt('venom'))*hidDot('poison'),STC.poison);if(!hasM('venom')&&++s.pT>=(rt('venom')>=2?5:3)+(hasR('rottooth')?1:0)){s.pT=0;s.poison--;}}DOTCTX=0;
  if(u('neuro')&&hasElemSt(e)&&!e.boss&&!e.dead&&Math.random()<.08*u('neuro')&&stunE(e,1))ft(e.x,e.y,'마비','#7be36a');if(e.dead)continue;
  if(hasTr(e,'regen')&&e.hp<e.maxHp&&!e.dormant)e.hp=Math.min(e.maxHp,e.hp+Math.ceil(e.maxHp*.06));
  if(s.shock>0)s.shock--;
  if(s.chill>0&&++s.cT>=2){s.cT=0;s.chill--;}
  if(s.simm>0)s.simm--;if(s.kimm>0)s.kimm--;if(s.wind>0)s.wind--;
  if(s.stun>0){s.stun--;tgCancel(e);continue;}
  if(s.frozen>0){s.frozen--;tgCancel(e);continue;}
  if(s.fimm>0)s.fimm--;
  act(e);
  if(s.bleed>0)s.bleed--;}
 enemies=enemies.filter(e=>!e.dead);}
function stepTo(e,nx,ny){const ox=e.x,oy=e.y;e.x=nx;e.y=ny;if(e.ai==='imp'&&walk(ox,oy)&&!haz.has(idx(ox,oy)))haz.set(idx(ox,oy),{type:'fire',life:3});if(e.st.bleed>0)dmgEnemy(e,e.st.bleed*2*(1+.2*rt('steel'))*(hasR('hone')?1+BAL.relic.hone:1)*hidDot('bleed'),STC.bleed);}
const occ=(x,y,e)=>{if(x===P.x&&y===P.y)return true;if(enemyAt(x,y))return true;if(e&&e.ai==='phase')return!inb(x,y);if(!walk(x,y))return true;if(e&&!e.fly){if(trapAt(x,y))return true;const h=haz.get(idx(x,y));if(h&&h.type!=='frost')return true;}return false;};
function stepRandom(e){const opts=DIR4.map(([a,b])=>[e.x+a,e.y+b]).filter(([x,y])=>!occ(x,y,e));if(opts.length){const[x,y]=pick(opts);stepTo(e,x,y);}}
function stepToward(e){if(e.ai==='phase'){const opts=DIR4.map(([a,b])=>[e.x+a,e.y+b]).filter(([x,y])=>!occ(x,y,e)).sort((a,b)=>Math.abs(a[0]-P.x)+Math.abs(a[1]-P.y)-Math.abs(b[0]-P.x)-Math.abs(b[1]-P.y));if(opts.length&&Math.abs(opts[0][0]-P.x)+Math.abs(opts[0][1]-P.y)<Math.abs(e.x-P.x)+Math.abs(e.y-P.y))stepTo(e,...opts[0]);return;}
 const cd=walk(e.x,e.y)?dist[idx(e.x,e.y)]:9999;if(cd>=60){stepRandom(e);return;}let b=null,bd=cd;for(const[a,c]of DIR4){const x=e.x+a,y=e.y+c;if(occ(x,y,e))continue;const d=dist[idx(x,y)];if(d<bd){bd=d;b=[x,y];}}if(b)stepTo(e,b[0],b[1]);}
function stepAway(e){let b=null,bd=-1;for(const[a,c]of DIR4){const x=e.x+a,y=e.y+c;if(occ(x,y,e))continue;const d=Math.abs(x-P.x)+Math.abs(y-P.y);if(d>bd){bd=d;b=[x,y];}}if(b)stepTo(e,b[0],b[1]);}
function wake(e){if(!e.dormant)return;e.dormant=false;e.alert=true;ft(e.x,e.y,e.ai==='mimic'?'미믹!':'깨어났다!','#ff6a5a',true);sfx('trap');shake=Math.max(shake,.4);log(e.ai==='mimic'?'보물상자가 이빨을 드러냈다!':`${e.name}이(가) 움직이기 시작했다!`,'warn');}
function act(e){const d=Math.abs(e.x-P.x)+Math.abs(e.y-P.y),c=cheb(e.x,e.y,P.x,P.y),seenBy=vis[idx(e.x,e.y)];
 if(e.dormant){if((e.ai==='mimic'&&c<=1)||(e.ai==='statue'&&c<=2))wake(e);return;}
 if(!e.alert&&((seenBy&&d<=8)||d<=3)){e.alert=true;e.alertT=1.1;}
 if(e.boss)return bossAct(e,d);
 if(!e.alert){if(Math.random()<.3)stepRandom(e);return;}
 e.tc++;
 if(hasTr(e,'blink')&&e.tc%4===0&&d>2){const spots=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[P.x+a,P.y+b]).filter(([x,y])=>!occ(x,y,e));if(spots.length){const[x,y]=pick(spots);burst(e.x,e.y,'#b86cff',10,2);e.x=e.dx=x;e.y=e.dy=y;burst(x,y,'#b86cff',10,2);ft(x,y,'순간이동','#b86cff');return;}}
 if(tgAct(e,d,c))return;
 switch(e.ai){
  case'bomb':if(e.fuse){e.fuse=0;ft(e.x,e.y,'펑!','#ff8a3a',true);e.hp=0;kill(e);return;}if(c<=1){e.fuse=1;ft(e.x,e.y,'치익…','#ffb040');sfx('trap');return;}break;
  case'thief':if(e.stolen.length){stepAway(e);stepAway(e);return;}if(d===1){e.lunge={dx:P.x-e.x,dy:P.y-e.y,t:0};const k=P.pot.hp>0?'hp':P.pot.mp>0?'mp':null;if(k){P.pot[k]--;e.stolen.push(k);ftIcon(P.x,P.y,'steal',true);log(`${e.name}이(가) ${k==='hp'?'회복약':'마나약'}을 훔쳐 달아난다!`,'warn');sfx('pick');return;}enemyMelee(e);return;}break;
  case'spear':if(e.charge){const hit=e.charge.some(([x,y])=>x===P.x&&y===P.y);e.lunge={dx:Math.sign(e.charge[0][0]-e.x),dy:Math.sign(e.charge[0][1]-e.y),t:0};if(hit){fxDelay=.08;const dl=hurtPlayer(enemyDmg(e,1.4),e);onEnemyHit(e,dl);fxDelay=0;}else ftIcon(e.x,e.y,'miss');e.charge=null;return;}
   if((e.x===P.x||e.y===P.y)&&d<=2&&los(e.x,e.y,P.x,P.y)){const dx=Math.sign(P.x-e.x),dy=Math.sign(P.y-e.y);e.charge=[[e.x+dx,e.y+dy],[e.x+2*dx,e.y+2*dy]].filter(([x,y])=>walk(x,y));ft(e.x,e.y,'!','#ff6a5a',true);return;}break;
  case'healer':if(e.tc%3===0){const hurt=near(e.x,e.y,3,e).filter(t=>t.hp<t.maxHp&&!t.dormant);if(hurt.length){ring(e.x,e.y,3,'#7be36a');for(const t of hurt){const h=Math.ceil(t.maxHp*.25);t.hp=Math.min(t.maxHp,t.hp+h);ft(t.x,t.y,'+'+h,'#7be36a');}log(`${e.name}이(가) 주변 적을 치유했다`,'warn');sfx('poison');return;}}break;}
 const moves=(e.speed===2||hasTr(e,'swift'))?2:1;if(e.speed<1&&!hasTr(e,'swift')){e.acc=!e.acc;if(!e.acc)return;}
 for(let i=0;i<moves&&!e.dead;i++){const dd=Math.abs(e.x-P.x)+Math.abs(e.y-P.y);
  if(dd===1&&e.ai!=='bomb'){enemyMelee(e);return;}
  if(e.range&&dd<=e.range&&canShootP(e)){enemyShoot(e);return;}
  if(e.erratic&&Math.random()<.35){stepRandom(e);continue;}
  stepToward(e);if(e.ai==='bomb'&&cheb(e.x,e.y,P.x,P.y)<=1){e.fuse=1;ft(e.x,e.y,'치익…','#ffb040');return;}}}
function enemyMelee(e,mul=1){e.lunge={dx:P.x-e.x,dy:P.y-e.y,t:0};fxDelay=.13;vfxEnemySwing(e);const dl=hurtPlayer(enemyDmg(e,mul),e);onEnemyHit(e,dl);fxDelay=0;}
function enemyShoot(e,mul=1){const ang=Math.atan2(P.y-e.y,P.x-e.x),dd=Math.hypot(P.x-e.x,P.y-e.y),draw=e.proj==='arrow'?.14:.08,dur=.07+dd*.04;
 e.anim={kind:e.proj==='arrow'?'bow':'cast',ang,t:0,dur:.3};proj(e.x,e.y,P.x,P.y,e.proj||'efire',dur,draw);fxDelay=draw+dur;const dl=hurtPlayer(enemyDmg(e,mul),e);onEnemyHit(e,dl);fxDelay=0;}

/* ================= 보스 2페이즈 ================= */
function bossPhase2(e){e.ph2=true;e.atk=Math.round(e.atk*(e.evo?1.15:1.1));const L=(CT.BOSS_P2||{})[e.spr]||{};
 shake=Math.max(shake,1.6);flash(L.c||'#ff3a2a',.55);ring(e.x,e.y,3,L.c||'#ff5a3a');burst(e.x,e.y,L.c||'#ff5a3a',50,6,1);sfx('boom');
 log(`${e.name} — 「${L.line||'...'}」`,'warn');if(e.kind==='king'&&e.evo)e.revives+=0;
 const el=$('bossP2');if(!el)return;const art=(CT.BOSS_P2_ART||[]).includes(e.spr)?AS(`assets/boss/${e.spr}_p2.webp`):(window.BOSSIMG||{})[e.spr]||'';
 $('p2Img').src=art;el.classList.toggle('raw',!(CT.BOSS_P2_ART||[]).includes(e.spr));el.style.setProperty('--c',L.c||'#ff3a2a');$('p2Name').textContent=e.name+(e.evo?' · 진화체':'');$('p2Line').textContent=L.line||'';$('p2Sub').textContent=e.evo?'2페이즈 — 패턴이 바뀐다':'2페이즈 — 공격이 거세진다';
 const wasOpen=modalOpen;modalOpen=true;el.classList.remove('on','out');void el.offsetWidth;el.classList.add('on');
 const done=()=>{if(!el.classList.contains('on'))return;clearTimeout(el._t);el.classList.add('out');setTimeout(()=>{el.classList.remove('on','out');if(!wasOpen){modalOpen=false;MK={};}updateUI&&updateUI();},260);};
 MK={enter:done,esc:done};el.onclick=done;el._t=setTimeout(done,1900);}
function bossAct(e,d){if(!e.alert)return;e.tc++;const live=enemies.filter(x=>!x.dead).length;
 switch(e.kind){
  case'lord':
   if(e.tc%(e.ph2?3:4)===0&&d<=8){const cs=[[P.x,P.y]];if(e.evo){const os=[[3,0],[-3,0],[0,3],[0,-3]].sort(()=>Math.random()-.5);cs.push([P.x+os[0][0],P.y+os[0][1]]);if(e.ph2)cs.push([P.x+os[1][0],P.y+os[1][1]]);}for(const[cx,cy]of cs)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(walk(cx+a,cy+b)&&!tele.some(t=>t.x===cx+a&&t.y===cy+b))tele.push({x:cx+a,y:cy+b,dmg:Math.round(e.atk*1.6),src:'화염진'});log(e.evo?'화염왕이 두 곳에 화염진을 그린다 — 피하라!':'군주가 발밑에 화염진을 그린다 — 피하라!','warn');e.anim={kind:'cast',ang:0,t:0,dur:.4};return;}
   if(e.tc%6===3&&live<12){let n=0;for(let i=0;i<2+bossMul(floor).summon;i++)if(spawnNear(pick(e.ph2&&e.evo?['imp','imp','skel']:['skel','archer']),e.x,e.y,{summoned:true}))n++;if(n){log('군주가 망자를 불러냈다','warn');return;}}break;
  case'queen':
   if(e.tc%4===0&&d<=8){let n=0;if(e.ph2&&e.evo)for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const x=P.x+a,y=P.y+b;if(walk(x,y)&&Math.random()<.35&&!haz.has(idx(x,y)))haz.set(idx(x,y),{type:'gas',life:5});}
   for(let i=0;i<30&&n<(e.evo?(e.ph2?8:5):3);i++){const x=P.x+ri(-2,2),y=P.y+ri(-2,2);if(walk(x,y)&&!(x===P.x&&y===P.y)&&!trapAt(x,y)&&!enemyAt(x,y)){traps.push({x,y,type:'web',hidden:false,cd:0,hot:false,fx:0});n++;}}log('여왕이 거미줄을 뿌렸다','warn');e.anim={kind:'cast',ang:0,t:0,dur:.4};return;}
   if(e.tc%5===2&&live<12){for(let i=0;i<(e.evo?(e.ph2?4:3):2)+bossMul(floor).summon;i++)spawnNear('spider',e.x,e.y,{summoned:true});log('새끼 거미들이 쏟아져 나온다','warn');return;}break;
  case'giant':
   e.acc=!e.acc;if(!e.acc&&d>1&&!(e.ph2&&e.evo))return;
   if(e.tc%(e.ph2&&e.evo?2:3)===0){const rr=e.evo?3:2;for(let a=-rr;a<=rr;a++)for(let b=-rr;b<=rr;b++)if(walk(e.x+a,e.y+b)&&!(a===0&&b===0))tele.push({x:e.x+a,y:e.y+b,dmg:Math.round(e.atk*1.4),chill:2,src:'냉기 폭발'});log(e.evo?'거신이 냉기를 모은다 — 3칸 밖으로 피하라!':'거인이 냉기를 모은다 — 2칸 밖으로 피하라!','warn');e.anim={kind:'cast',ang:0,t:0,dur:.4};return;}break;
  case'king':
   if(e.tc%5===0&&live<14){for(let i=0;i<(e.evo?(e.ph2?6:4):3)+bossMul(floor).summon;i++)spawnNear(pick(['skel','archer','spear']),e.x,e.y,{summoned:true});log('해골 왕이 군단을 불러낸다','warn');e.anim={kind:'cast',ang:0,t:0,dur:.4};return;}break;}
 if(d===1){enemyMelee(e,1.2);return;}
 if(e.range&&d<=e.range&&canShootP(e)&&Math.random()<.6){enemyShoot(e);return;}
 stepToward(e);}


