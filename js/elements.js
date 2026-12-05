/* 심연의 계단 — 원소 1 + 속성 1 빌드 (4단계)
 * - 첫 원소 카드를 고르면 원소 고정, 첫 속성 카드를 고르면 속성 고정. 이후 다른 원소·속성 카드는 나오지 않는다.
 * - 원소가 상태이상을 정하고, 속성은 그 상태가 걸린 적에게 부가효과를 붙인다 (조합 36, 원소 II + 속성 II부터).
 * - 부가효과 단계: 둘 다 II = 1, 둘 다 III = 2, 둘 다 IV = 3.
 * - 속성은 자기 상태이상이 없다. 원소 반응은 무기 옵션·혼돈 히든·연계 스킬에서만.
 * 수치: balance.js BAL.rider · BAL.st · 이름: content.js COMBO_NAMES
 */
const ELEM=['fire','frost','storm','earth','wind','steel'],ATTR=['venom','blood','shadow','light','arcane','ward'];
const ERO=['venom','blood','shadow'];/* 침식 그룹 (나머지는 질서) */
const schKind=s=>ELEM.includes(s)?'el':ATTR.includes(s)?'at':null;
/* 카드가 고정 규칙에 맞는지: 원소·속성이 둘 이상 섞인 카드는 히든(혼돈) 전에는 안 나옴 */
function cardLockOK(id){const hs=(CARDS[id]||{}).hs;if(hs&&P.hs&&hs!==P.hs)return false;const ss=(CARD_SCH[id]||[]).filter(s=>schKind(s));if(!ss.length)return true;
 const els=ss.filter(s=>schKind(s)==='el'),ats=ss.filter(s=>schKind(s)==='at');
 if(els.length>1&&!(P.hid&&P.hid.chaos))return false;if(ats.length>1)return false;
 if(P.el&&els.some(s=>s!==P.el))return false;if(P.at&&ats.some(s=>s!==P.at))return false;return true;}
/* 카드를 가지면 고정 */
function lockOn(id){const ss=CARD_SCH[id]||[];let msg='';const hs=(CARDS[id]||{}).hs;if(hs&&!P.hs){P.hs=hs;msg+=`히든 ${SCH[hs].n}`;}
 for(const s of ss){const k=schKind(s);if(k==='el'&&!P.el){P.el=s;msg+=`원소 ${SCH[s].n}`;}if(k==='at'&&!P.at){P.at=s;msg+=(msg?' · ':'')+`속성 ${SCH[s].n}`;}}
 if(msg){banner('빌드 고정',msg+' — 다른 '+(msg.startsWith('히든')?'히든':P.el&&P.at?'원소·속성':P.el?'원소':'속성')+' 카드는 더 나오지 않습니다','#d9b46a');log(`빌드 고정: ${msg}`,'gold');}}
/* 부가효과 단계 0~3 */
const riderLv=()=>{if(!P.el||!P.at)return 0;const m=Math.min(rt(P.el),rt(P.at));return m>=2?m-1:0;};
const comboName=()=>P.el&&P.at?(((CT.COMBO_NAMES||{})[P.el]||{})[P.at]||''):'';
/* 원소 상태가 걸린 적인가 */
function hasElemSt(e){if(!e||!P.el)return false;const s=e.st;switch(P.el){case'fire':return s.burn>0;case'frost':return s.chill>0||s.frozen>0;case'storm':return s.shock>0;case'earth':return s.stun>0||s.simm>0;case'wind':return(s.wind||0)>0;case'steel':return s.bleed>0;}return false;}
/* 내 원소 상태를 n만큼 걸기 (속성 스킬·퍼짐에서 사용) */
function addElemSt(e,n){if(!P.el||!e||e.dead||n<=0)return;n+=curseElem();switch(P.el){case'fire':addSt(e,'burn',n);break;case'frost':addSt(e,'chill',n);break;case'storm':addSt(e,'shock',n);break;case'steel':addSt(e,'bleed',n);break;
 case'earth':if(Math.random()<Math.min(.9,.12*n))stunE(e,1);break;case'wind':knockE(e,1);break;}}
/* 바람: 넉백. 넉백당한 적은 1걸음 넉백 면역, 벽에 부딪히면 추가 피해 + 기절(기절 면역 공유) */
function knockE(e,n){if(hasLaw('heavy'))n--;if(n<=0||!e||e.dead||e.boss||(e.st.kimm||0)>0||hasTr(e,'unstoppable'))return false;const dx=Math.sign(e.x-P.x),dy=Math.sign(e.y-P.y);if(!dx&&!dy)return false;
 e.st.kimm=2;e.st.wind=2;const hw=pushE(e,dx,dy,n);uqOnKnock(e,hw);if(hw){hitEnemy(e,S().atk*BAL.st.windWall,{pierce:true,silent:true,type:DT.PROC});if(e.st.simm<=0&&!e.dead){stunE(e,1);}}return true;}
/* 공격 적중 뒤 (hitEnemy에서 melee일 때): 바람 넉백, 수호 보호막 */
function elemOnHit(e,o){if(e.dead)return;const B=BAL.st;
 if(P.el==='wind'&&o.melee&&Math.random()<B.windKnock+B.windKnockTier*rt('wind'))knockE(e,1);
 riderOnApply(e);}
/* 수호: 원소 상태를 걸 때 보호막 (걸음당 1번, 상한 60%) */
function riderOnApply(e){if(P.at!=='ward'||!hasElemSt(e))return;const L=riderLv();if(!L||P.wardTurn===turn)return;P.wardTurn=turn;addShield(BAL.rider.ward[L-1]);}
/* 공격 피해 배수·치명 보정: 어둠 */
const riderCrit=e=>P.at==='shadow'&&hasElemSt(e)&&riderLv()?BAL.rider.shadowCrit[riderLv()-1]:0;
/* 흡혈 추가: 피 (근접·사격만, 호출하는 쪽에서 유형 확인) */
const riderLeech=e=>P.at==='blood'&&hasElemSt(e)&&riderLv()?BAL.rider.bloodLeech[riderLv()-1]:0;
/* 어둠 IV: 처형 (보스·엘리트 제외) */
function riderExecute(e,o){if(P.at!=='shadow'||riderLv()<3||e.boss||e.elite||e.dead||!o.melee)return false;if(e.hp>e.maxHp*BAL.rider.execute)return false;if(!hasElemSt(e))return false;ft(e.x,e.y,'처형','#ff3b3b',true);dmgEnemy(e,e.hp,'#ff3b3b',true);return true;}
/* 처치 때: 독 퍼짐, 빛 회복, 마력 MP. 소환 적은 효과 절반·퍼짐 없음. 퍼진 상태는 다시 퍼지지 않는다(e.spread 표시) */
function riderOnKill(e){const L=riderLv();if(!hasElemSt(e))return;const R=BAL.rider,half=e.summoned?.5:1;
 /* 독: 조합 퍼짐 + 전염·역병 카드 (조합 전에도 카드만으로 퍼짐) */
 const vPct=(L?R.venomPct[L-1]:0)+.1*u('venom')+.2*u('plague');
 if(P.at==='venom'&&vPct>0&&!e.spread&&!e.summoned){const pct=vPct,rad=(L?R.venomRad[L-1]:1)+(u('plague')?1:0)+(hasM('venom')?1:0),s=e.st;
  const amt=P.el==='fire'?s.burn:P.el==='frost'?Math.max(s.chill,s.frozen?2:0):P.el==='storm'?s.shock:P.el==='steel'?s.bleed:P.el==='earth'?3:2;const n=Math.max(1,Math.round(amt*pct));
  ring(e.x,e.y,rad+.6,'#9be36a');for(const t of near(e.x,e.y,rad,e)){if(t.dormant)continue;t.spread=true;addElemSt(t,n);burst(t.x,t.y,'#9be36a',5,1.5);}}
 if(!L)return;
 if(P.at==='light'){const cap=Math.round(S().maxHp*R.lightCap),used=P.lightUsed||0,g=Math.min(Math.round(R.light[L-1]*half),cap-used);if(g>0){P.lightUsed=used+g;healP(g);}}
 if(P.at==='arcane'){const cap=Math.round(S().maxMp*R.arcaneCap),used=P.arcUsed||0,g=Math.min(Math.round(R.arcaneMp[L-1]*half),cap-used);if(g>0){P.arcUsed=used+g;P.mp=Math.min(S().maxMp,P.mp+g);ft(P.x,P.y,'MP','#6aa3ff');}}}
/* 마력: 원소 스킬 위력 (spellMul에서 곱함) */
const riderSpell=()=>P.at==='arcane'&&riderLv()?1+BAL.rider.arcaneSkill[riderLv()-1]:1;
/* 층을 옮길 때 층 예산 초기화 */
function riderFloorReset(){P.lightUsed=0;P.arcUsed=0;}
