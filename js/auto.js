/* 영겁의 계단 — 자동 메뉴 (자동 탐색 버튼 아래로 펼쳐지는 항목)
 * - 버튼: 누르면 자동 시작/멈춤. 시작하면 항목이 펼쳐졌다가 잠시 뒤 접힘. ▾ 손잡이로 언제든 펼침.
 * - 항목(켜고 끔, UI.auto에 저장): 일반 전투 · 아이템 줍기 · 정화의 샘 · 회복약 · 계단 내려가기
 * - 항상 직접: 카드·갈래·무기 선택, 보스. 정예·보스가 보이면 멈춤.
 * - 공격 예고 범위 안이면 옆의 안전한 칸으로 비켜섬(없으면 멈춤). 다가갈 때도 예고 칸은 밟지 않음.
 * - 멈춤: 정예·보스 발견, 피할 칸이 없는 예고 범위, HP가 BAL.auto.hp(30%) 이하(회복약 항목이 켜져 있고 약이 있으면 마심)
 */
const AUTO_ITEMS=[
 {k:'fight',n:'일반 전투',d:'보이는 일반 적에게 다가가 공격·사격'},
 {k:'item',n:'아이템 줍기',d:'물약·상자 등을 주우러 감 (무기 제외)'},
 {k:'spring',n:'정화의 샘',d:'저주·상태이상이 있을 때만'},
 {k:'pot',n:'회복약',d:`HP ${Math.round(BAL.auto.hp*100)}% 이하에서 마심`},
 {k:'stairs',n:'계단 내려가기',d:'탐색을 마치면 내려감'}];
const AUTO_DEF={fight:true,item:true,spring:true,pot:true,stairs:false};
function autoCfg(){const a=Object.assign({},AUTO_DEF,(typeof UI==='object'&&UI.auto)||{});return a;}
/* 멈춤 조건 — true면 이번 걸음은 처리됨(멈췄거나 약을 마심) */
function autoGuard(fs,AU){
 if(fs.some(e=>e.elite||e.boss)){stopTravel();foeAlert();log('정예·보스 발견 — 자동 멈춤','warn');return true;}
 if(inDangerTile(P.x,P.y)){/* 옆에 안전한 칸이 있으면 비켜서고, 없으면 멈춤 */
  const sp=DIR4.map(([a,b])=>[a,b]).filter(([a,b])=>walk(P.x+a,P.y+b)&&!enemyAt(P.x+a,P.y+b)&&!inDangerTile(P.x+a,P.y+b)&&!knownDanger(P.x+a,P.y+b));
  if(sp.length){const tr=travel;tryMove(sp[0][0],sp[0][1]);if(travel===tr){travel.hp=P.hp;travel.fought=1;}return true;}
  stopTravel();log('공격 예고 범위 — 피할 칸이 없어 자동 멈춤','warn');return true;}
 const st=S();if(P.hp<=st.maxHp*BAL.auto.hp){
  if(AU.pot&&P.pot.hp>0&&cursePotOK()){usePot('hp');if(travel)travel.hp=P.hp;return true;}
  stopTravel();log(`HP ${Math.round(BAL.auto.hp*100)}% 이하 — 자동 멈춤`,'warn');return true;}
 return false;}
const inDangerTile=(x,y)=>tgDanger(x,y)||tele.some(t=>t.x===x&&t.y===y);
/* 일반 전투: 붙어 있으면 공격, 원거리 무기면 사격, 아니면 다가감. 다가갈 길이 없으면 몇 걸음 기다렸다 멈춤 */
function autoFight(fs){const tr=travel;tr.fought=1;
 fs.sort((a,b)=>Math.abs(a.x-P.x)+Math.abs(a.y-P.y)-(Math.abs(b.x-P.x)+Math.abs(b.y-P.y)));const e=fs[0],md=Math.abs(e.x-P.x)+Math.abs(e.y-P.y);
 const done=()=>{if(travel===tr)travel.hp=P.hp;};
 if(md===1){tr.fw=0;tryMove(Math.sign(e.x-P.x),Math.sign(e.y-P.y));done();return;}
 if(WT[P.weapon.type].range&&!(P.reload>0)&&shotPick().t){tr.fw=0;shoot();done();return;}
 const d=nextStep((x,y)=>Math.abs(x-e.x)+Math.abs(y-e.y)===1);
 if(d&&!inDangerTile(P.x+d[0],P.y+d[1])){tr.fw=0;tryMove(d[0],d[1]);done();return;}
 if((tr.fw=(tr.fw||0)+1)>BAL.auto.waitMax){stopTravel();log('적에게 다가갈 길이 없다 — 자동 멈춤','dim');return;}
 waitTurn();done();}
/* ---------- 메뉴 ---------- */
let autoFoldT=0;
function autoMenuBuild(){if($('autoMenu'))return;const b=$('bExplore');if(!b)return;
 const m=document.createElement('div');m.id='autoMenu';m.setAttribute('role','group');m.setAttribute('aria-label','자동 항목');
 const h=document.createElement('button');h.id='autoTab';h.type='button';h.setAttribute('aria-label','자동 항목 펼치기');h.innerHTML='<i></i>';
 const host=$('bar')||document.body;host.appendChild(m);host.appendChild(h);
 h.onclick=ev=>{ev.stopPropagation();autoMenuShow(!m.classList.contains('on'),true);};
 m.onclick=ev=>ev.stopPropagation();
 autoMenuRender();}
function autoMenuRender(){const m=$('autoMenu');if(!m)return;const A=autoCfg();
 m.innerHTML=AUTO_ITEMS.map(o=>`<button type="button" class="am${A[o.k]?' on':''}" data-k="${o.k}" title="${o.d}"><i></i><span>${o.n}</span></button>`).join('')
  +`<p class="amx">멈춤: 정예·보스 · 예고 범위 · HP ${Math.round(BAL.auto.hp*100)}%↓</p>`;
 m.querySelectorAll('.am').forEach(x=>x.onclick=ev=>{ev.stopPropagation();const k=x.dataset.k,A2=autoCfg();A2[k]=!A2[k];UI.auto=A2;saveUI();autoMenuRender();autoMenuShow(true,true);sfx('pick');});}
/* keep=true: 손으로 연 것 → 자동으로 접지 않음 */
function autoMenuShow(on,keep){autoMenuBuild();const m=$('autoMenu'),h=$('autoTab');if(!m)return;clearTimeout(autoFoldT);
 m.classList.toggle('on',on);h.classList.toggle('on',on);
 if(on&&!keep)autoFoldT=setTimeout(()=>autoMenuShow(false),BAL.auto.foldMs);}
function autoMenuFold(){autoMenuShow(false);}
document.addEventListener('click',ev=>{const m=$('autoMenu');if(m&&m.classList.contains('on')&&!m.contains(ev.target)&&ev.target.id!=='autoTab'&&!(ev.target.closest&&ev.target.closest('#bExplore')))autoMenuShow(false);});
/* 버튼 위치: 층 법칙 표시(#lawBar) 바로 아래. 법칙 수·미니맵 크기에 따라 바뀌므로 변할 때마다 다시 잼 */
function autoPlace(){const mob=isMobile(),lb=$('lawBar');let y=mob?124:190;
 if(lb&&lb.children.length){const r=lb.getBoundingClientRect();if(r.height>0)y=Math.max(y,Math.round(r.bottom+(mob?6:14)));}
 document.documentElement.style.setProperty('--autoY',y+'px');}
autoMenuBuild();autoPlace();
addEventListener('resize',autoPlace);
{const lb=$('lawBar');if(lb&&window.MutationObserver)new MutationObserver(autoPlace).observe(lb,{childList:true,subtree:true});}
setInterval(()=>{if(P&&!dead)autoPlace();},1000);
