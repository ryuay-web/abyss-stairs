/* 심연의 계단 — 입력과 시작
 * js 파일들은 index.html 순서대로 읽히며 최상위 선언을 서로 공유한다 (빌드 단계 없음). */
/* ================= 입력 ================= */
const KM={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
document.addEventListener('keydown',ev=>{const k=ev.key.toLowerCase();
 if(titleOn()){titleKey(k,ev);return;}
 if(travel&&!modalOpen&&k!=='shift'){stopTravel();if(k==='x')return;}
 if(modalOpen){if(k===' '&&$('bossIntro').classList.contains('on')){ev.preventDefault();closeBossIntro();return;}if(/^[1-9]$/.test(k)&&MK.num&&MK.num[+k-1]){ev.preventDefault();MK.num[+k-1]();return;}if(k==='enter'&&MK.enter){ev.preventDefault();MK.enter();return;}if(k==='r'&&MK.r){MK.r();return;}if(k==='m'&&MK.m){MK.m();return;}if(k==='escape'&&MK.esc){MK.esc();}return;}
 if(!P)return;
 if(KM[k]){ev.preventDefault();tryMove(...KM[k]);return;}
 if(/^[1-6]$/.test(k)){castSkill(+k-1);return;}
 if(k==='7'){castAwk();return;}
 if(k===' '||k==='.'){ev.preventDefault();waitTurn();return;}
 if(k==='f'){attackAct();return;}if(k==='tab'||k==='r'){ev.preventDefault();swapWeapon();return;}if(k==='q'){usePot('hp');return;}if(k==='e'){usePot('mp');return;}
 if(k==='enter'||k==='>'){ev.preventDefault();if(!openBossDoor())descend();return;}
 if(k==='m'){SND.mute=!SND.mute;sndApply();banner(SND.mute?'소리 끔':'소리 켬','M','#c9a25c');return;}
 if(k==='escape'&&$('side').classList.contains('open')){$('side').classList.remove('open');return;}
 if(k==='g'){const ch=$('wChip');if(ch&&ch.classList.contains('on'))ch.click();return;}if(k==='x'){toggleExplore();return;}
 if(k==='c'){if(!modalOpen)showCodex();return;}
 if(k==='?'||k==='h'){showHelp();}});
$('skills').addEventListener('click',ev=>{if(ev.target.closest('.sk[data-awk]')){castAwk();return;}const b=ev.target.closest('.sk[data-i]');if(b)castSkill(+b.dataset.i);});
$('wSwap').onclick=()=>swapWeapon();$('bHp').onclick=()=>usePot('hp');$('bMp').onclick=()=>usePot('mp');$('bWait').onclick=waitTurn;$('bDown').onclick=()=>{if(!openBossDoor())descend();};$('bossIntro').addEventListener('click',closeBossIntro);for(const k in(window.BOSSIMG||{})){const im=new Image();im.src=BOSSIMG[k];}$('bShoot').onclick=attackAct;$('bExplore').onclick=toggleExplore;$('bSwap').onclick=()=>swapWeapon();$('hMenu').onclick=showMenu;$('hInfo').onclick=()=>{$('side').classList.toggle('open');updateUI();};
window.addEventListener('pagehide',saveGame);$('cxBack').onclick=()=>MK.esc&&MK.esc();window.addEventListener('resize',()=>{if($('codexScr').classList.contains('on'))fitCodex();});$('shopBack').onclick=()=>MK.esc&&MK.esc();window.addEventListener('resize',()=>{if($('shopScr').classList.contains('on'))fitShop();});$('tMenu').addEventListener('click',ev=>{const b=ev.target.closest('.t-mi');if(b)titleAct(+b.dataset.i);});$('tYes').onclick=()=>{tConfirm=false;hideTitle();startRun(META.lastDiff);};$('tNo').onclick=()=>{tConfirm=false;renderTitle();};document.addEventListener('visibilitychange',()=>{if(document.hidden)saveGame();});
$('helpBtn').onclick=showHelp;$('drawerBtn').onclick=()=>{$('side').classList.toggle('open');updateUI();};$('closeD').onclick=()=>$('side').classList.remove('open');
$('sndBtn').onclick=()=>showSettings();$('menuBtn').onclick=showMenu;applyDpad();$('sndBtn').classList.toggle('mute',!!SND.mute);$('tCfg').onclick=()=>{hideTitle();showSettings(showTitle);};
const DP={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]};let hold=null;const stopHold=()=>{if(hold){clearInterval(hold);hold=null;}};
document.querySelectorAll('[data-d]').forEach(b=>{b.addEventListener('pointerdown',ev=>{ev.preventDefault();stopTravel();const d=b.dataset.d;const go=()=>{if(d==='w')waitTurn();else tryMove(...DP[d]);};go();stopHold();if(d!=='w')hold=setInterval(go,170);});['pointerup','pointerleave','pointercancel'].forEach(t=>b.addEventListener(t,stopHold));});
function cvAct(ev){if(!P||modalOpen)return;$('side').classList.remove('open');const[tx,ty]=tileAt(ev);{const dd=adjDoor();if(dd&&dd.x===tx&&dd.y===ty&&bossState==='closed'){openBossDoor();return;}}if(travel){stopTravel();return;}const dx=tx-P.x,dy=ty-P.y;if(cheb(tx,ty,P.x,P.y)>1&&tx>=0&&ty>=0&&tx<MW&&ty<MH&&seen[idx(tx,ty)]&&walk(tx,ty)&&!enemyAt(tx,ty)&&!visFoes().length){startTravel('go',tx,ty);return;}if(!dx&&!dy){if(P.x===stairs.x&&P.y===stairs.y)descend();else waitTurn();return;}if(Math.abs(dx)>=Math.abs(dy))tryMove(Math.sign(dx),0);else tryMove(0,Math.sign(dy));}
let cvPress=null;cv.addEventListener('pointerdown',ev=>{if(ev.pointerType==='mouse'){cvAct(ev);return;}cvPress={x:ev.clientX,y:ev.clientY,ev};joyStart(ev);});
/* 투명 조이스틱(모바일): 화면을 누르면 그 자리에 반투명하게 뜨고, 끌면 그 방향으로 이동(누르고 있으면 반복). 짧게 누르면 기존처럼 그 칸으로 이동 */
const JOY={id:null,x:0,y:0,dir:null,t:null,on:false},joyEl=$('joy'),joyK=joyEl.firstElementChild;
function joyStart(ev){if(!isMobile()||UI.dpad===false||!P||modalOpen||dead)return;joyEnd();JOY.id=ev.pointerId;JOY.x=ev.clientX;JOY.y=ev.clientY;JOY.dir=null;JOY.on=false;
 joyEl.style.left=JOY.x+'px';joyEl.style.top=JOY.y+'px';joyK.style.transform='';joyEl.classList.add('on');}
function joyEnd(){if(JOY.t){clearInterval(JOY.t);JOY.t=null;}JOY.id=null;JOY.dir=null;joyEl.classList.remove('on','act');}
window.addEventListener('pointermove',ev=>{if(ev.pointerId!==JOY.id)return;const dx=ev.clientX-JOY.x,dy=ev.clientY-JOY.y,d=Math.hypot(dx,dy),m=Math.min(d,40);
 joyK.style.transform=d>0?`translate(${dx/d*m}px,${dy/d*m}px)`:'';if(d<16)return;if(!JOY.on){JOY.on=true;stopTravel();joyEl.classList.add('act');}
 const dir=Math.abs(dx)>=Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)];if(JOY.dir&&JOY.dir[0]===dir[0]&&JOY.dir[1]===dir[1])return;JOY.dir=dir;
 const go=()=>{if(!JOY.dir||modalOpen||dead){return;}tryMove(...JOY.dir);};go();if(JOY.t)clearInterval(JOY.t);JOY.t=setInterval(go,170);});
['pointerup','pointercancel'].forEach(t=>window.addEventListener(t,ev=>{if(ev.pointerId===JOY.id)joyEnd();}));
/* 누름 효과: 버튼이 살짝 작아지고 바깥으로 얇은 고리 하나 */
document.addEventListener('pointerdown',ev=>{const b=ev.target.closest&&ev.target.closest('#bar .sk,#bar .act,#hud button');if(!b||b.disabled)return;const r=document.createElement('i');r.className='rip';b.appendChild(r);setTimeout(()=>r.remove(),320);},true);
cv.addEventListener('pointerup',ev=>{const p=cvPress,jo=JOY.on;cvPress=null;if(!p||lpFired||jo)return;if(Math.hypot(ev.clientX-p.x,ev.clientY-p.y)>14)return;cvAct(p.ev);});
window.addEventListener('resize',resize);new ResizeObserver(resize).observe(stage);
resize();requestAnimationFrame(draw);showTitle();renderLog();
window.__abyss={nextStepLoose:(g,t)=>nextStepLoose(g,t),die:c=>die(c),awkCut:(...a)=>awkCut(...a),floorTrans:()=>floorTrans(),get P(){return P},get enemies(){return enemies},get items(){return items},get traps(){return traps},get haz(){return haz},get floor(){return floor},get dead(){return dead},get modalOpen(){return modalOpen},get stairs(){return stairs},get stairsLocked(){return stairsLocked},get MK(){return MK},get bossDoors(){return bossDoors},get bossState(){return bossState},get travel(){return travel},get pending(){return pending},get META(){return META},buyShop:id=>{const x=shopNodes().find(o=>o.id===id);const ok=!!(x&&shopBuy(x));if($('shopScr').classList.contains('on'))renderShop();return ok;},bossPhase2,dmgE:(e,d)=>dmgEnemy(e,d,"#fff"),showShop,showSettings,get SND(){return SND},bgmState:()=>({want:bgmWant,cur:bgmCur&&bgmCur.k,el:!!(bgmCur&&bgmCur.el),gestured}),gainStone,renderShop,castAwk,AWK,showPromo,makeCode,readCode,mergeMeta,showExport,showImport,showCodex,showTitle,titleAct,titleOn,nextStep,visFoes,skCost,adjDoor,usePot,isFront,get SK(){return SK},get CARD_SCH(){return CARD_SCH},get turn(){return turn},openNext,jobName,rt:k=>rt(k),rc:k=>rc(k),checkJobs,saveGame,loadSave,resumeRun,startTravel,toggleExplore,openBossDoor,closeBossIntro,tryMove,castSkill,descend,shoot,waitTurn,startRun,applyCard,makeWeapon,makeEnemy,setFloor:f=>{floor=f;genFloor();updateUI();},walk,updateUI,S,regenCap,mpCap};
