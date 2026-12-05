/* 심연의 계단 — 히든 계열 6 (7단계)
 * 공허·혼돈·역병·심판·용암·폭풍. 한 도전 안의 실적으로 해금(P.cnt), 첫 히든 카드를 가지면 그 히든으로 고정(P.hs).
 * 혼돈을 가지면 원소 둘 이상이 섞인 카드도 나온다(elements.js cardLockOK).
 * 히든 계열이 II단계에 처음 닿으면 전용 무기가 발밑에 떨어진다(한 도전 1회). 전용 무기를 들면 그 히든 스킬 피해 +30%.
 * 수치 BAL.hid, 이름·설명 CT.SCH / data.js CARDS·SK
 */
const HIDK=['void','chaos','plague','judge','magma','tempest'];
const HID_WPN={void:{type:'dagger',n:'공허의 송곳'},chaos:{type:'staff',n:'혼돈의 홀'},plague:{type:'scythe',n:'부패한 대낫'},judge:{type:'hammer',n:'심판의 망치'},magma:{type:'gauntlet',n:'용암 건틀릿'},tempest:{type:'chakram',n:'폭풍 차크람'}};
const cnt=()=>(P.cnt=P.cnt||{skillKill:0,lawFl:0,dotKill:0,eliteKill:0,burnKill:0,tgDodge:0});
let DOTCTX=0;
/* 해금 진행: [현재, 목표] */
function hidProg(k){const c=cnt(),U=BAL.hid.unlock;return[{void:c.skillKill,chaos:c.lawFl,plague:c.dotKill,judge:c.eliteKill,magma:c.burnKill,tempest:c.tgDodge}[k]||0,U[k]];}
function hidCheck(silent){if(!P)return;P.hid=P.hid||{};for(const k of HIDK){if(P.hid[k])continue;const[v,need]=hidProg(k);if(v>=need){P.hid[k]=true;metaFind('sch_'+k);if(!silent){banner('히든 계열 해금',SCH[k].n+' — 이제 카드에 등장합니다',SCH[k].c,EMB_HAVE.has(k)?AS('assets/emblem/'+k+'.webp'):'');log(`히든 계열 「${SCH[k].n}」 해금 (${SCH[k].unlock})`,'gold');sfx('r3');}}}}
/* 처치 실적 */
function hidOnKill(e){if(e.summoned||e.evtOnly)return;const c=cnt();if(castingId)c.skillKill++;if(DOTCTX)c.dotKill++;if(e.elite||e.boss)c.eliteKill++;if(e.st.burn>0)c.burnKill++;
 /* 역병 II·IV: 처치 시 주변 1칸 원소 상태 / 독기 카드 */
 const pl=(rt('plague')>=2?1:0)+(rt('plague')>=4?1:0)+u('miasma');if(pl>0)for(const t of near(e.x,e.y,1,e)){if(P.el)addElemSt(t,pl);else addSt(t,'poison',pl);}
 /* 심판: 체력 낮은 적 처치 MP +1 */
 if(rt('judge')&&e.lowKill)P.mp=Math.min(S().maxMp,P.mp+1);
 /* 용암: 분화핵 */
 if(u('eruptcore')&&e.st.burn>0){ring(e.x,e.y,1.4,'#ff7a2a');for(const t of near(e.x,e.y,1,e)){addSt(t,'burn',u('eruptcore'));hitEnemy(t,3*u('eruptcore'),{pierce:true,silent:true,type:DT.PROC});}}
 if(hj('magmalord')&&onPyre(e))P.mp=Math.min(S().maxMp,P.mp+2);
 hidCheck();hidWeaponCheck();}
/* 층 법칙이 있는 층을 내려감 */
function hidOnDescend(){if(P.laws&&P.laws.length)cnt().lawFl++;hidCheck();P.verdictUsed=0;}
/* 예고 공격 피하기 */
function hidOnDodge(){cnt().tgDodge++;if(hasM('tempest'))P.tdodge=1;hidCheck();}
/* 주는 피해 보정 */
function hidDmg(e,o){const R=BAL.hid;let m=1;if(e.hp<=e.maxHp*.3)e.lowKill=1;
 if((e.elite||e.boss)&&rt('judge'))m*=1+R.judgeDmg*rt('judge');
 if(e.sin)m*=1+.03*u('sentence')*e.sin;
 if(u('penance')&&e.hp<=e.maxHp*.3)m*=1+.1*u('penance');
 if(rt('magma')&&onPyre(e))m*=1+R.magmaFire*rt('magma');
 if(o.melee&&!o.ranged&&rt('tempest')&&turn===P.lastMove+1)m*=1+R.tempMove*rt('tempest');
 if(P.tdodge&&(o.melee||o.ranged)){m*=1.5;P.tdodge=0;}
 return m;}
const hidCrit=e=>hj('inquisitor')&&(e.elite||e.boss)?.10:0;
/* 맞힌 뒤: 죄 · 돌풍 걸음 */
function hidOnHit(e,o){if(e.dead)return;if(u('sentence')&&(e.elite||e.boss))e.sin=Math.min(BAL.hid.sinMax,(e.sin||0)+1);
 if(o.melee&&!o.ranged&&P.gale){P.gale=0;if(P.el)addElemSt(e,u('galestep'));}
 if(e.hp<=e.maxHp*.3)e.lowKill=1;}
/* 지속 피해 배율 (화상·독·출혈) */
const hidDot=k=>(1+BAL.hid.dot*rt('plague'))*(mj('m_plague')?BAL.myth.dot:1)*(k==='burn'?1+BAL.hid.magmaBurn*rt('magma'):1);
/* 지속 피해의 방어: 부식 */
const hidDefCut=e=>u('decay')&&(e.st.burn>0||e.st.poison>0||e.st.bleed>0)?u('decay'):0;
/* 능력치: 폭풍 회피 */
function hidStat(s){if(!((P.eye||0)>0)&&(rt('tempest')||(P.typhoon||0)>0))s.evade=Math.min(BAL.cap.evade,s.evade+BAL.hid.tempEvd*rt('tempest')+((P.typhoon||0)>0?.25:0));return s;}
/* 불길(적만) */
const onPyre=e=>{const h=haz.get(idx(e.x,e.y));return!!(h&&h.type==='pyre');};
function putPyre(x,y,t){if(!walk(x,y))return;const k=idx(x,y),h=haz.get(k);if(h&&h.type!=='pyre')return;haz.set(k,{type:'pyre',life:t+(hasM('magma')?1:0)});}
/* 이동 */
function hidOnMove(ox,oy){if((P.typhoon||0)>0)for(const t of near(P.x,P.y,1))if(!t.dormant)hitEnemy(t,S().atk*.6*(1+.25*(awkLv()-1))*spellMul(),{pierce:true,silent:true,type:DT.SPELL});if(u('galestep'))P.gale=1;if(u('moltenstep')&&Math.random()<.25*u('moltenstep'))putPyre(ox,oy,BAL.hid.fireT);}
/* 회피 성공 */
function hidOnEvade(src){if(u('stormeye'))for(const t of near(P.x,P.y,1))if(!t.dormant)hitEnemy(t,S().atk*.4*u('stormeye'),{pierce:true,silent:true,type:DT.PROC});}
/* 걸음마다: 부패 영역, 불길 */
function hidUpkeep(){const Z=P.zones||[];for(let i=Z.length-1;i>=0;i--){const z=Z[i];z.t--;addFx({type:'cloud',x:z.x,y:z.y,r:z.r+.6,color:'#9ad04a',life:.9});
  DOTCTX=1;for(const e of enemies){if(e.dead||Math.max(Math.abs(e.x-z.x),Math.abs(e.y-z.y))>z.r)continue;const n=2+(hasM('plague')?1:0);if(P.el)addElemSt(e,n);else addSt(e,'poison',n);if(!e.dead)hitEnemy(e,z.dmg,{pierce:true,silent:true,type:DT.DOT});}DOTCTX=0;
  if(z.t<=0)Z.splice(i,1);}
 for(const e of enemies)if(!e.dead&&onPyre(e))addSt(e,'burn',2);
 if(P.typhoon>0)P.typhoon--;}
/* 전용 무기: 히든 II단계 첫 도달 */
function hidWeaponCheck(){if(!P.hs||P.hidWpn||rt(P.hs)<2)return;const H=HID_WPN[P.hs];if(!H)return;P.hidWpn=1;
 const w=makeWeapon(H.type,3);w.name=H.n;w.hid=P.hs;w.atk=Math.round(w.atk*1.15);items.push({x:P.x,y:P.y,kind:'weapon',w});banner('전용 무기',`${H.n} — ${SCH[P.hs].n} 스킬 피해 +30%`,SCH[P.hs].c);log(`${SCH[P.hs].n}의 전용 무기 「${H.n}」가 발밑에 떨어졌다`,'gold');sfx('r3');}
const hidWpnMul=()=>P.weapon&&P.weapon.hid&&P.weapon.hid===P.hs&&castingId&&(CARD_SCH[castingId]||[]).includes(P.hs)?1+BAL.hid.weaponMul:1;

/* ---------- 스킬 ---------- */
const clusterOf=vs=>vs.slice().sort((a,b)=>near(b.x,b.y,1).length-near(a.x,a.y,1).length)[0];
Object.assign(CAST,{
 rotfield(l){const vs=visFoes();if(!vs.length)return false;const c=clusterOf(vs),r=l>=3?2:1;castAnim(c);sfx('poison');ring(c.x,c.y,r+.8,'#9ad04a');addFx({type:'cloud',x:c.x,y:c.y,r:r+.8,color:'#9ad04a',life:1});
  P.zones=P.zones||[];P.zones.push({x:c.x,y:c.y,r,t:BAL.hid.rotT,dmg:(BAL.hid.rotDmg[0]+BAL.hid.rotDmg[1]*l)*spellMul()});return true;},
 verdict(l){const vs=visFoes();if(!vs.length)return false;const t=vs.slice().sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];castAnim(t);sfx('crit');flash('#ffd86a',.25);
  addFx({type:'bolt',x:t.x,y:t.y,color:'#ffe9a0',life:.4});ring(t.x,t.y,1.4,'#ffd86a');
  if(!t.boss&&t.hp<=t.maxHp*.25){ft(t.x,t.y,'선고','#ffd86a',true);dmgEnemy(t,t.hp,'#ffd86a',true);return true;}
  if(t.boss&&hasM('judge')&&!P.verdictUsed&&t.hp<=t.maxHp*.1){/* 보스 즉사 금지 → 피해 ×3 */P.verdictUsed=1;ft(t.x,t.y,'최후 선고','#ffd86a',true);shake=Math.max(shake,1.2);flash('#ffd86a',.4);hitEnemy(t,S().atk*(1.8+.3*l)*(1+.15*(t.sin||0))*spellMul()*BAL.hid.verdictBoss,{canCrit:true,silent:true});return true;}
  hitEnemy(t,S().atk*(1.8+.3*l)*(1+.15*(t.sin||0))*spellMul(),{canCrit:true,silent:true});return true;},
 eruption(l){const vs=visFoes();if(!vs.length)return false;const c=clusterOf(vs),r=1+(hj('magmalord')?1:0);castAnim(c);sfx('boom');shake=Math.max(shake,1);flash('#ff7a2a',.3);ring(c.x,c.y,r+.8,'#ff7a2a');lightAt(c.x,c.y,4,'#ff7a2a',.6);
  for(let y=c.y-r;y<=c.y+r;y++)for(let x=c.x-r;x<=c.x+r;x++){burst(x,y,'#ffb040',4,2,.6);putPyre(x,y,BAL.hid.fireT);const e=enemyAt(x,y);if(e&&!e.dead){addSt(e,'burn',4);hitEnemy(e,S().atk*(1.2+.2*(l-1))*spellMul(),{silent:true});}}return true;},
 stormlane(l){const[dx,dy]=P.fdir||[1,0];let x=P.x,y=P.y,last=null;const hit=[];for(let i=0;i<BAL.hid.lane;i++){const nx=x+dx,ny=y+dy;if(!walk(nx,ny))break;x=nx;y=ny;const e=enemyAt(x,y);if(e&&!e.dead)hit.push(e);else last=[x,y];}
  if(!last&&!hit.length){log('돌진할 공간이 없다','dim');return false;}sfx('dash');castAnim(null);
  if(last){const ox=P.x,oy=P.y;P.x=last[0];P.y=last[1];P.lastMove=turn;for(let i=0;i<5;i++)burst(ox+(P.x-ox)*i/4,oy+(P.y-oy)*i/4,'#8ad8ff',3,1.5,.5);}
  for(const e of hit){hitEnemy(e,S().atk*(1+.25*l)*spellMul(),{melee:true,silent:true});if(!e.dead&&P.el)addElemSt(e,2);}return true;},
});
Object.assign(SKDM,{rotfield:(l,a)=>4+2*l,verdict:(l,a)=>a*(1.8+.3*l),eruption:(l,a)=>a*(1.2+.2*(l-1)),stormlane:(l,a)=>a*(1+.25*l)});
/* 각성 (IV단계) */
Object.assign(AWK,{
 plague:{n:'대역병',g:'疫',cd:13,d:'시야 안 적에게 독 +6·원소 상태 +4, 지속 피해 2번 즉시',dm:(l,a)=>a*.6*(1+.25*(l-1)),cast(){const vs=visFoes();if(!vs.length)return false;sfx('poison');flash('#9ad04a',.35);DOTCTX=1;for(const e of vs){addFx({type:'cloud',x:e.x,y:e.y,r:1.3,color:'#9ad04a',life:1});addSt(e,'poison',6);if(P.el)addElemSt(e,4);for(let i=0;i<2&&!e.dead;i++)dmgEnemy(e,(e.st.poison+e.st.burn+e.st.bleed)*hidDot('poison'),'#9ad04a');}DOTCTX=0;return true;}},
 judge:{n:'심판의 날',g:'審',cd:13,d:'시야 안 적에게 공격력×1.5, 정예·보스는 ×2',dm:(l,a)=>a*1.5*(1+.25*(l-1)),cast(){const vs=visFoes();if(!vs.length)return false;sfx('crit');flash('#ffd86a',.4);for(const e of vs){addFx({type:'bolt',x:e.x,y:e.y,color:'#ffe9a0',life:.4});awkHit([e],S().atk*(e.elite||e.boss?2:1.5)*(1+.25*(awkLv()-1)),{canCrit:true});}return true;}},
 magma:{n:'심층 분출',g:'淵',cd:13,d:'반경 3 적에게 공격력×1.6, 화상 +6, 발밑마다 불길',dm:(l,a)=>a*1.6*(1+.25*(l-1)),cast(){const ts=near(P.x,P.y,3).filter(e=>!e.dormant);if(!ts.length)return false;sfx('boom');shake=Math.max(shake,1.3);flash('#ff7a2a',.4);ring(P.x,P.y,3.5,'#ff7a2a');for(const e of ts){putPyre(e.x,e.y,BAL.hid.fireT+1);addSt(e,'burn',6);}awkHit(ts,S().atk*1.6*(1+.25*(awkLv()-1)));return true;}},
 tempest:{n:'태풍의 눈',g:'颱',cd:12,d:'3걸음 동안 회피 +25%p(상한 안)·이동할 때 주변 적에게 공격력×0.6',dm:(l,a)=>a*.6*(1+.25*(l-1)),cast(){P.typhoon=3;sfx('dash');ring(P.x,P.y,2,'#8ad8ff');addFx({type:'cloud',x:P.x,y:P.y,r:2,color:'#cfefff',life:.8});return true;}}
});
