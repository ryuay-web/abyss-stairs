/* 심연의 계단 — 전투·함정·지형·플레이어 행동
 * js 파일들은 index.html 순서대로 읽히며 최상위 선언을 서로 공유한다 (빌드 단계 없음). */
/* ================= 전투 ================= */
const frozenOK=e=>!hasTr(e,'unstoppable')&&e.st.fimm<=0;
function freeze(e,turns){if(e.dead||!frozenOK(e))return false;e.st.frozen=Math.max(e.st.frozen,e.boss?1:turns+(rt('frost')>=3?1:0)+(hasM('frost')?1:0)+uqFreeze());e.st.chill=0;e.st.fimm=Math.max(e.st.frozen+2,e.st.frozen+3+(hasLaw('immune')?BAL.law.immune:0)-(hasR('earth')?1:0));ft(e.x,e.y,'빙결','#8fe0ff');return true;}
function addSt(e,k,n){if(!e||e.dead||n<=0)return;if(hj('chaoslord'))n+=1;n=lawResist(e,k,n);if(k==='poison'&&hasR('serpent'))n=Math.max(1,Math.round(n*(1-BAL.relic.serpentOut)));if(n<=0)return;const B=BAL.st;
 if(k==='chill'){if(!frozenOK(e)){e.st.chill=Math.min(2,e.st.chill+n);}else{e.st.chill+=n;if(e.st.chill>=3)freeze(e,2);}}else{e.st[k]+=n;/* 상한 */const mx=k==='burn'?(rt('fire')>=3?B.burnMaxFire3:B.burnMax)+(hasR('emberjar')?BAL.relic.emberjar:0):k==='bleed'?B.bleedMax:k==='poison'?B.poisonMax:k==='shock'?BAL.status.shockMax+BAL.status.shockMaxPerStorm*rt('storm')+(hasR('rod')?BAL.relic.rod:0):0;if(mx)e.st[k]=Math.min(mx,e.st[k]);}react(e,k);}
function react(e,k){if(reacting||e.dead)return;const s=e.st;reacting=true;
 try{
 if((k==='burn'||k==='chill')&&s.burn>=2&&(s.chill>=2||s.frozen)){const d=(s.burn+s.chill+(s.frozen?4:0))*3*reactMul();s.burn=0;s.chill=0;s.frozen=0;ft(e.x,e.y,'증발!','#e8f4ff',true);addFx({type:'cloud',x:e.x,y:e.y,r:1.2,color:'#e8f4ff',life:.8});sfx('react');onReact();hitEnemy(e,d,{pierce:true,silent:true,spell:true});}
 else if(k==='burn'&&s.poison>=3){const d=s.poison*2*reactMul();s.poison=Math.floor(s.poison/2);ft(e.x,e.y,'점화!','#c6ff5a',true);ring(e.x,e.y,1.5,'#c6ff5a');sfx('react');onReact();for(const t of[e,...near(e.x,e.y,1,e)])hitEnemy(t,d,{pierce:true,silent:true,spell:true});}
 else if(k==='shock'&&s.frozen){s.frozen+=1;s.shock+=2;ft(e.x,e.y,'초전도!','#d9f4ff',true);zapfx(e.x,e.y-1,e.x,e.y);sfx('react');onReact();}
 else if(k==='shock'&&s.poison>=3&&!e.corroded){e.corroded=true;e.def=Math.max(0,e.def-2);ft(e.x,e.y,'부식!','#b5f07a',true);sfx('react');onReact();}
 }finally{reacting=false;}}
function dmgEnemy(e,d,color,big=false){if(e.dead)return 0;if(DOTCTX)d*=dmgRoll();/* 지속 피해도 범위 안에서 */d=Math.max(1,Math.round(d));e.hp-=d;e.flash=.07;e.flashD=fxDelay;e.hitT=.18;e.hitD=fxDelay;const dx=e.x-P.x,dy=e.y-P.y,m=Math.hypot(dx,dy)||1;e.kx=dx/m;e.ky=dy/m;ft(e.x,e.y,d,color,big);if(big&&!fxDelay&&UI.shake!==false)hitStop=Math.max(hitStop,.06);if(e.dormant)wake(e);if(e.hp<=0)kill(e);else if(e.boss&&!e.ph2&&e.hp<=e.maxHp*.5)bossPhase2(e);return d;}
function hitEnemy(e,raw,o={}){
 if(!e||e.dead)return 0;
 if(e.ai==='phase'&&o.melee&&Math.random()<.3){ftIcon(e.x,e.y,'miss');return 0;}
 if(o.melee&&u('execute')&&!e.boss&&e.hp<=e.maxHp*(.08+.04*u('execute'))){ft(e.x,e.y,'처형','#ff3b3b',true);sfx('crit');burst(e.x,e.y,'#ff3b3b',14);return dmgEnemy(e,e.hp,'#ff3b3b',true);}
 let m=relicDmg(e)*hidDmg(e,o)*curseDmg()*uqDmg(e,o),crit=false;
 if(riderExecute(e,o))return e.hp;
 if(o.canCrit&&Math.random()<S().crit+(o.critAdd||0)+riderCrit(e)+hidCrit(e)+uqCrit(e,o)){crit=true;m*=S().critM;}
 if(e.st.shock)m*=1+(BAL.status.shockPer+BAL.status.shockPerStorm*rt('storm'))*(hasM('storm')?1.5:1)*Math.min(e.st.shock,BAL.status.shockMax+BAL.status.shockMaxPerStorm*rt('storm'));
 if((e.st.chill>0||e.st.frozen>0)&&rt('frost'))m*=1+.08*rt('frost');
 if(e.st.stun>0)m*=1+.1*rt('earth')+.25*u('aftershock')+(hasM('earth')?.5:0);
 if(undead(e)){if(o.melee)m*=1+.2*u('holy');if(hj('paladin'))m*=1.5;}
 if(hj('bloodknight')&&e.st.bleed>0)m*=1.25;
 if(o.melee&&!o.ranged){m*=1+.04*rt('steel');if(turn===P.lastMove+1)m*=1+.15*u('tailwind')+.08*rt('wind');if(P.sbReady&&hj('spellblade'))m*=1.4;}
 if(o.melee&&u('voidtouch'))raw+=e.maxHp*.015*u('voidtouch')*(e.boss?.5:1);
 if(e.st.frozen&&u('shatter'))m*=1+.5*u('shatter');
 if(u('reso')){const kinds=['burn','poison','chill','bleed','shock'].filter(k=>e.st[k]>0).length+(e.st.frozen?1:0);m*=1+.12*u('reso')*kinds;}
 if(!o.melee&&hasTr(e,'armored'))m*=.7;
 if(o.melee&&u('hemo')&&e.st.bleed)raw+=e.st.bleed*u('hemo');
 const shockBefore=e.st.shock;
 const d=Math.max(1,Math.round(raw*dmgRoll()*m-(o.pierce?0:Math.max(0,e.def-hidDefCut(e)-uqDefCut(e))*(hasLaw('shell')?1+BAL.law.shell:1)*BAL.dmg.defMul*(rt('steel')>=3?1-BAL.st.steelPierce3:1))));
 if(o.melee){const fb=(rt('fire')>=2?1:0)+(rt('fire')>=4?1:0);const rs=u('entropy')+(rt('chaos')>=2?1:0)+(rt('chaos')>=4?1:0);if(rs>0)addSt(e,pick(RAND_ST),rs);if(!e.dead&&Math.random()<.06*u('stone')+.04*rt('earth'))stunE(e,1);addSt(e,'burn',u('ember')+aff('burn')+fb);addSt(e,'poison',aff('poison'));addSt(e,'chill',u('frost')+aff('chill'));addSt(e,'bleed',u('serrate')+aff('bleed'));addSt(e,'shock',u('static')+aff('shock'));elemOnHit(e,o);}
 if(e.dead)return 0;
 const dealt=dmgEnemy(e,d,crit?'#ffe14d':'#ffffff',crit);if(dealt){moImpact(e);if(o.melee&&!castingId)vfxHit(e,crit?'#ffe14d':o.ranged?'#d8f0ff':'#fff2c8',crit,P.weapon&&P.weapon.type);}
 if(!o.silent)sfx(crit?'crit':'hit');
 if(crit){burst(e.x,e.y,'#ffe14d',8,4);if(hj('poisoner')&&!e.dead)addSt(e,'poison',4);}
 if(o.melee){const st=S(),lee=Math.min(leechCap(),st.leech+riderLeech(e)+uqLeech(e))*(hasLaw('boilblood')?1-BAL.law.boilblood:1);if(lee&&dealt&&BAL.dtype.leech.includes(dtypeOf(o))){/* 한 걸음 흡혈 회복 상한 */const room=Math.max(0,Math.round(S().maxHp*BAL.cap.leechStep)-(P.leechStep||0));P.acc.leech+=Math.min(dealt*lee,room);if(P.acc.leech>=1){const g=Math.floor(P.acc.leech);P.acc.leech-=g;P.leechStep=(P.leechStep||0)+g;healP(g,false);uqLeechShield(g);}}
  if(hasTr(e,'thorny')&&dealt&&!o.ranged){const r=Math.max(1,Math.round(dealt*.25));hurtPlayer(r,null,'가시 반사');}}
 hidOnHit(e,o);uqOnHit(e,o,shockBefore,dealt);
 if(u('conduct')&&shockBefore>0&&!o.noChain&&Math.random()<.3*u('conduct')){const t=near(e.x,e.y,3,e).sort((a,b)=>cheb(a.x,a.y,e.x,e.y)-cheb(b.x,b.y,e.x,e.y))[0];if(t){zapfx(e.x,e.y,t.x,t.y);hitEnemy(t,shockBefore*2+2,{noChain:true,pierce:true,silent:true});addSt(t,'shock',1);}}
 return dealt;}
function legendThunder(t){if(P.weapon.spec!=='thunder'||!t||t.dead||Math.random()>=.25)return;addFx({type:'bolt',x:t.x,y:t.y,life:.3});lightAt(t.x,t.y,3,'#fff6a0',.3);sfx('zap');hitEnemy(t,S().atk*.8,{pierce:true,silent:true});for(const n of[t,...near(t.x,t.y,1,t)])addSt(n,'shock',3);}
function spawnNear(type,x,y,opts={}){for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1],[2,0],[0,2],[-2,0],[0,-2]]){const nx=x+a,ny=y+b;if(walk(nx,ny)&&!enemyAt(nx,ny)&&!(nx===P.x&&ny===P.y)){const m=makeEnemy(type,nx,ny);Object.assign(m,opts);if(m.summoned){const S=BAL.boss.minion;m.maxHp=m.hp=Math.max(1,Math.round(m.hp*S.hp));m.atk=Math.max(1,Math.round(m.atk*S.atk));}m.alert=true;m.dormant=false;enemies.push(m);burst(nx,ny,'#b06ce0',10,2,1);return m;}}return null;}
let KILLH=0;
/* 처치 중 회복 표시 (층 법칙 「피의 대가」) — 레벨업 회복은 제외 */
function kill(e){KILLH=1;try{return killBody(e);}finally{KILLH=0;}}
function killBody(e){
 if(e.dead)return;
 if(e.kind==='king'&&e.revives>0){e.revives--;if(e.ph2&&e.evo)for(let i=0;i<2;i++)spawnNear('skel',e.x,e.y,{summoned:true});e.ph2=false;e.hp=Math.round(e.maxHp*.5);ring(e.x,e.y,2,'#f8d455');burst(e.x,e.y,'#f8d455',30,4,1);banner(e.name+' 부활',e.revives?'한 번 더 되살아날 수 있다':'더는 되살아나지 못한다','#f8d455');log(`${e.name}이(가) 되살아났다!`,'warn');return;}
 e.dead=true;P.kills++;sfx('kill');burst(e.x,e.y,e.boss?'#ff4a3a':'#e8e0f0',e.boss?34:12,3.5);
 corpses.push({spr:e.dormant?'chest':e.spr,dx:e.dx,dy:e.dy,t:0,delay:fxDelay,flip:e.x>P.x,sc:sprSc(e.dormant?'chest':e.spr)});
 const st=e.st,w=P.weapon,summoned=e.summoned;
 if(!summoned){if(rt('void'))P.mp=Math.min(S().maxMp,P.mp+rt('void'));if(hj('voidwalker'))for(const k in P.cds)if(P.cds[k]>1)P.cds[k]--;if(hasM('blood')&&hasElemSt(e)){const cap=Math.round(S().maxHp*BAL.rider.lightCap),g=Math.min(5,cap-(P.lightUsed||0));if(g>0){P.lightUsed=(P.lightUsed||0)+g;healP(g);}}if(hj('plaguedoc')&&st.poison>0)healP(3);P.turnKills=(P.turnKills||0)+1;if(u('manaflow'))P.mp=Math.min(S().maxMp,P.mp+3*u('manaflow'));if(aff('mana'))P.mp=Math.min(S().maxMp,P.mp+aff('mana'));if(w.spec==='vamp')healP(4);if(w.spec==='frenzy')for(const k in P.cds)if(P.cds[k]>1)P.cds[k]--;}
 if(w.spec==='nova'){ring(e.x,e.y,1.6,'#fff2c0');for(const t of near(e.x,e.y,1,e))hitEnemy(t,S().atk*.6,{pierce:true,silent:true});}
 if(u('combust')&&st.burn>0){const dmg=st.burn*2*u('combust'),tr=Math.ceil(st.burn/2);ring(e.x,e.y,1.6,'#ff8a3a');burst(e.x,e.y,'#ff8a3a',18,5);crackFx(e.x,e.y,1.3,'#ff8a3a',true);crackDebris(e.x,e.y,'#4a3a38',5);lightAt(e.x,e.y,3,'#ff8a3a');sfx('boom');shake=Math.max(shake,.6);for(const t of near(e.x,e.y,1,e)){addSt(t,'burn',tr);hitEnemy(t,dmg,{pierce:true,silent:true,spell:true});}}
 riderOnKill(e);hidOnKill(e);uqOnKill(e);
 if(u('shatter')&&st.frozen>0){ring(e.x,e.y,1.6,'#8fe0ff');burst(e.x,e.y,'#cfefff',14,4);crackFx(e.x,e.y,1.1,'#8fe0ff',true);crackDebris(e.x,e.y,'#dff6ff',6);for(const t of near(e.x,e.y,1,e))addSt(t,'chill',2);}
 if(hasTr(e,'volatile')||e.ai==='bomb')explodeAt(e.x,e.y,Math.round(e.atk*(e.ai==='bomb'?1.4:1)),e.name);
 if(hasTr(e,'split')&&!e.isSplit){for(let i=0;i<2;i++){const m=spawnNear(e.type,e.x,e.y,{isSplit:true,summoned:true});if(m){m.hp=m.maxHp=Math.max(4,Math.round(e.maxHp*.35));m.tr=e.tr.filter(t=>t!=='split');m.name=e.name.replace('정예 ','')+' 조각';m.xp=Math.round(e.xp*.25);m.summoned=false;m.noDrop=true;}}log(`${e.name}이(가) 둘로 갈라졌다`,'warn');}
 if(e.stolen.length){for(const k of e.stolen)P.pot[k]++;log(`도둑에게서 물약 ${e.stolen.length}개를 되찾았다`,'good');}
 if(!summoned)gainXP(e.xp*(e.elite&&hasR('horn')?BAL.relic.hornXp:1));
 if(e.boss&&!summoned){pending.push({t:'relic'});curseOnBoss();heirCheck();}else if(e.elite&&!summoned)relicDrop('elite');
 const[dx,dy]=dropSpot(e.x,e.y);
 if(e.boss){cnt().bossKill=(cnt().bossKill||0)+1;slowMo=.5;crackFx(e.x,e.y,3,'#ffd36a',true);crackDebris(e.x,e.y,'#5a5068',10);fx.push({type:'ring',x:e.x,y:e.y,r:7,color:'#ffd36a',life:1.1,max:1.1,delay:0});fx.push({type:'ring',x:e.x,y:e.y,r:4,color:'#fff2c0',life:.8,max:.8,delay:.15});gainStone(e.evo?(CT.STONE||{}).bossEvo||20:(CT.STONE||{}).boss||10,'boss');if(floor>=5)earnPerk('boss1');if(P.bossFight&&!P.bossHit)earnPerk('flawless');P.bossFight=false;P.bossKills=(P.bossKills||0)+1;stairsLocked=false;for(const d of bossDoors)map[idx(d.x,d.y)]=1;bossState='open';items.push({x:dx,y:dy,kind:'chest'});dropWeapon(dx,dy,1,floor>=BAL.wdrop.mythFrom);log(`${e.name}을(를) 쓰러뜨렸다. 계단의 봉인이 풀렸다.`,'gold');banner('봉인 해제',e.name+' 처치','#ffb43a');}
 else if(e.ai==='mimic'){items.push({x:dx,y:dy,kind:'chest'});log('미믹이 진짜 보물을 남겼다','gold');}
 else if(summoned||e.noDrop){}
 else if(e.elite){gainStone(((CT.STONE||{}).elite||2)*(P.mark?2:1),'elite');items.push({x:dx,y:dy,kind:'chest'});if(Math.random()<BAL.elite.weaponDrop)dropWeapon(dx,dy,Math.random()<BAL.wdrop.eliteBonusRate?1:0);log(`${e.name} 처치 — 전리품이 떨어졌다`,'gold');}
 else{const r=Math.random(),D=BAL.drop;if(r<D.hp)items.push({x:dx,y:dy,kind:'hp'});else if(r<D.hp+D.mp)items.push({x:dx,y:dy,kind:'mp'});else if(r<D.hp+D.mp+D.weapon)dropWeapon(dx,dy,0);}}
/* 벽 안(망령 등)에서 죽으면 가장 가까운 바닥 칸에 떨어뜨린다 */
function dropSpot(x,y){if(walk(x,y))return[x,y];const seen=new Set([idx(x,y)]),q=[[x,y]];while(q.length){const[a,b]=q.shift();for(const[ox,oy]of DIR4){const nx=a+ox,ny=b+oy;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const k=idx(nx,ny);if(seen.has(k))continue;seen.add(k);if(walk(nx,ny))return[nx,ny];q.push([nx,ny]);}}return[P.x,P.y];}
function explodeAt(x,y,dmg,src){ring(x,y,1.6,'#ff8a3a');burst(x,y,'#ffa040',22,5,.5);crackFx(x,y,1.5,'#ff8a3a',true);crackDebris(x,y,'#4a3a38',7);lightAt(x,y,3,'#ff8a3a');sfx('boom');shake=Math.max(shake,.7);
 if(cheb(P.x,P.y,x,y)<=1){hurtPlayer(dmg,null,src+' 폭발');}
 for(const t of near(x,y,1))if(!(t.x===x&&t.y===y))hitEnemy(t,dmg*.6,{pierce:true,silent:true});}
function gainXP(x){const kh=KILLH;KILLH=0;try{return gainXP0(x);}finally{KILLH=kh;}}
const xpNeed=l=>{const LV=BAL.level;return Math.round(LV.xpBase+LV.xpPerLv*l+(LV.xpSq||0)*l*l);};
function gainXP0(x){x=Math.round(x*curseXp()*(META.perks.secret?1.1:1)*(1+.05*((META.shop||{}).xp||0)));P.xp+=x;while(P.xp>=P.xpNext){P.xp-=P.xpNext;P.lv++;const LV=BAL.level;P.xpNext=xpNeed(P.lv);P.lvHp+=LV.hp;P.lvAtk+=LV.atk;if(P.lv%LV.defEvery===0)P.lvDef+=1;healP(Math.round(S().maxHp*LV.heal),false);addFx({type:'lvup',x:P.x,y:P.y,life:1.1,delay:0});pending.push('level');sfx('level');banner(`LEVEL ${P.lv}`,'강화 카드를 고르세요','#c4b0ff');log(`레벨 ${P.lv} 달성`,'gold');}}
function healP(n,show=true){if(KILLH&&hasLaw('nokillheal'))return 0;n=Math.round(n*(1+.1*rt('light'))*lawHeal()*curseHeal());const before=P.hp;P.hp=Math.min(S().maxHp,P.hp+n);if(show&&P.hp>before)ft(P.x,P.y,'+'+(P.hp-before),'#7be36a');return P.hp-before;}
function hurtPlayer(d,src,cause){
 lastDodge=false;if(dead)return 0;if(!src)d*=dmgRoll();/* 함정·폭발·지형·반사도 범위 안에서 흔들림(적 공격은 enemyDmg에서) */
 if(src&&!src.dead&&S().evade>0&&Math.random()<S().evade-(hasLaw('heavy')?BAL.law.heavyEvade:0)){lastDodge=true;ftIcon(P.x,P.y,'miss');hidOnEvade(src);if(hasM('wind')&&cheb(src.x,src.y,P.x,P.y)<=1)hitEnemy(src,S().atk,{melee:true,silent:true});return 0;}
 if((P.invul||0)>0){ft(P.x,P.y,'불괴','#7cc7ff');return 0;}
 if(src&&P.bossFight)P.bossHit=true;
 /* 이스터에그 축복: 마지막 촛불(다음 피해 절반) · 따뜻한 망토(층 첫 함정·지형 피해 절반) */
 if(P.eggCut){d*=1-BAL.egg.bless.candle;P.eggCut=0;ft(P.x,P.y,'촛불','#ffd36a');}else if(P.envCut&&!src&&cause!=='가시 반사'){d*=1-BAL.egg.bless.cloak;P.envCut=0;ft(P.x,P.y,'망토','#ffb08a');}
 if(hasLaw('pressure'))d*=1+BAL.law.pressure;
 d=relicHurt(d,src,cause);if(d<=0)return 0;d*=curseTaken()*uqTaken(src);
 let dmg=Math.max(1,Math.round(d*(hasM('ward')?.85:1)*(hj('fortress')?.88:1)*(mj('m_bastion')?1-BAL.myth.cut:1)*((P.guardT||0)>0?1-BAL.swap.guardCut:1)));
 const sh0=P.shield;if(P.shield>0){const a=Math.min(P.shield,dmg);P.shield-=a;dmg-=a;if(a)ft(P.x,P.y,'막음 '+a,'#7cc7ff');}
 if(dmg>0){if(u('voidshell'))P.mp=Math.min(S().maxMp,P.mp+Math.round(dmg*.1*u('voidshell')));P.hp-=dmg;P.hurtT=.2;P.hurtD=fxDelay;if(src&&src.x!=null){P.hkx=Math.sign(P.x-src.x);P.hky=Math.sign(P.y-src.y);}else P.hkx=P.hky=0;ft(P.x,P.y,'-'+dmg,'#ff5a5a',dmg>=12);sfx('hurt');shake=Math.max(shake,Math.min(1,dmg/12));if(u('rage'))P.rage=Math.floor(P.rage/2);}
 if(src&&!src.dead&&u('thorns')&&cheb(src.x,src.y,P.x,P.y)<=1)hitEnemy(src,3*u('thorns')*(hj('fortress')?2:1)*(mj('m_bastion')?BAL.myth.thorns:1),{pierce:true,silent:true});
 uqReflect(src,sh0);
 if(P.hp<=0)die(cause||(src?src.name:''));
 return dmg;}
function hurtRaw(d,color,cause){if(dead)return;d=Math.max(1,Math.round(d*dmgRoll()));if(cause==='독'){if(hasLaw('poisonfog'))d*=1+BAL.law.poisonfog;d=Math.max(1,Math.round(d*relicPoisonIn()));}P.hp-=d;ft(P.x,P.y,'-'+d,color);if(P.hp<=0)die(cause);}
function addPSt(k,n){if(n<=0||dead)return;if(k==='chill'){if(P.skipImm>0){P.pst.chill=Math.min(2,P.pst.chill+n);return;}P.pst.chill+=n;if(P.pst.chill>=3){P.pst.chill=0;P.skip=Math.min(1,(P.skip||0)+1);ft(P.x,P.y,'빙결!','#8fe0ff',true);addFx({type:'ice',x:P.x,y:P.y,life:.8});}}else P.pst[k]=(P.pst[k]||0)+n;}
function die(cause){if(dead)return;
 if(P.feather){P.feather=0;P.hp=Math.round(S().maxHp*.3);burst(P.x,P.y,'#e0b8ff',30,4,1);flash('#e0b8ff',.4);banner('부활','부활 깃털','#e0b8ff');log('부활 깃털로 되살아났다','gold');return;}
 if(u('phoenix')&&!P.phoenixUsed){P.phoenixUsed=true;P.hp=Math.round(S().maxHp*.5);P.pst={burn:0,poison:0,bleed:0,chill:0,pT:0};burst(P.x,P.y,'#ffb43a',40,4,1);flash('#ffb43a',.45);ring(P.x,P.y,2.5,'#ffb43a');banner('부활','불사조의 깃털이 타올랐다','#ffb43a');log('불사조의 깃털로 되살아났다','gold');return;}
 dead=true;P.hp=0;deathCause=cause||'';stopTravel();clearSave();try{(META.hist=META.hist||[]).unshift({f:floor,lv:P.lv,job:jobName(),k:P.kills,t:turn,c:cause||'',d:Date.now()});META.hist=META.hist.slice(0,12);saveMeta();}catch(e){}burst(P.x,P.y,'#ff5a5a',30,4);burst(P.x,P.y,'#4f7fd0',22,3);burst(P.x,P.y,'#e8d6b0',14,2.5);$('cv').classList.add('dead');slowMo=.8;log(`쓰러졌다${cause?' — '+cause:''}`,'warn');{const dk=P.diff||'normal';if(floor>bestOf(dk)){META.best[dk]=floor;saveMeta();}}setTimeout(showDeath,1000);}
function enemyDmg(e,mul=1){const a=e.atk*mul*(hasTr(e,'berserk')&&e.hp<e.maxHp*.4?1.5:1),def=S().def;return Math.max(1,Math.round(a*rnd(.85,1.15)*BAL.dmg.enemyK/(BAL.dmg.enemyK+def)));}
let lastDodge=false;
function onEnemyHit(e,dealt){if(dead||lastDodge)return;if(e.poison||hasTr(e,'venomous'))addPSt('poison',e.poison||2);if(e.burn||hasTr(e,'fiery'))addPSt('burn',e.burn||2);if(e.chill||hasTr(e,'frosty'))addPSt('chill',e.chill||1);if(hasTr(e,'vamp')&&dealt){e.hp=Math.min(e.maxHp,e.hp+Math.ceil(dealt*.4));}}

/* ================= 함정·지형 ================= */
function playerEnter(){const t=trapAt(P.x,P.y);if(t)triggerTrap(t);const h=haz.get(idx(P.x,P.y));if(h&&!dead)hazHit(h);}
function triggerTrap(t){t.hidden=false;const nm=TRAPS[t.type].n;
 switch(t.type){
  case'spike':t.fx=.5;sfx('trap');log(`${nm}을 밟았다!`,'warn');hurtPlayer(5+floor*1.6,null,nm);addPSt('bleed',2);break;
  case'dart':{const dirs=DIR4.map(([a,b])=>{let x=P.x,y=P.y;for(let i=0;i<8;i++){if(!walk(x+a,y+b)||!vis[idx(x+a,y+b)])break;x+=a;y+=b;}return{x,y,d:Math.abs(x-P.x)+Math.abs(y-P.y)};}).sort((a,b)=>b.d-a.d)[0];sfx('bow');proj(dirs.x,dirs.y,P.x,P.y,'arrow',.15);fxDelay=.15;log(`${nm}! 화살이 날아왔다`,'warn');hurtPlayer(4+floor*1.3,null,nm);fxDelay=0;break;}
  case'gas':sfx('poison');log(`${nm}! 독가스가 퍼진다`,'warn');for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(walk(P.x+a,P.y+b))haz.set(idx(P.x+a,P.y+b),{type:'gas',life:4});addPSt('poison',2);traps.splice(traps.indexOf(t),1);break;
  case'alarm':sfx('alarm');banner('경보!','층의 적이 몰려온다','#ff6a5a');log('경보가 울렸다! 적이 몰려온다','warn');for(const e of enemies)if(!e.dormant)e.alert=true;for(let i=0;i<2;i++){const r=pick(rooms);const x=ri(r.x,r.x+r.w-1),y=ri(r.y,r.y+r.h-1);if(walk(x,y)&&!enemyAt(x,y)&&cheb(x,y,P.x,P.y)>4){const m=makeEnemy(pickType(),x,y);m.alert=true;enemies.push(m);}}traps.splice(traps.indexOf(t),1);break;
  case'web':log('거미줄에 걸렸다! 1걸음 움직일 수 없다','warn');sfx('trap');if(!(P.skipImm>0))P.skip=Math.min(1,(P.skip||0)+1);traps.splice(traps.indexOf(t),1);break;
  case'vent':break;}}
function hazHit(h){switch(h.type){case'lava':addPSt('burn',4);hurtRaw(3+Math.floor(floor/2),'#ff8a3a','용암');ft(P.x,P.y,'용암','#ff8a3a');break;case'mire':addPSt('poison',3);ft(P.x,P.y,'독늪','#7be36a');break;case'frost':addPSt('chill',1);break;case'fire':addPSt('burn',3);ft(P.x,P.y,'불길','#ff8a3a');break;case'gas':addPSt('poison',2);break;}}
function tickHazards(){
 for(const t of traps)if(t.type==='vent'){t.cd++;if(t.hot){t.hot=false;const tiles=[[0,0],...DIR4];addFx({type:'vent',x:t.x,y:t.y,life:.5});lightAt(t.x,t.y,2.5,'#ff7a2a');sfx('fire');
   for(const[a,b]of tiles){const x=t.x+a,y=t.y+b;if(P.x===x&&P.y===y){hurtPlayer(4+floor,null,'화염 분사구');addPSt('burn',3);}const e=enemyAt(x,y);if(e){addSt(e,'burn',3);hitEnemy(e,4+floor,{pierce:true,silent:true});}}}
  else if(t.cd%3===0)t.hot=true;}
 for(const[k,h]of haz){if(h.life<1e8){h.life--;if(h.life<=0){haz.delete(k);continue;}}}
 const hp=haz.get(idx(P.x,P.y));if(hp&&(hp.type==='gas'||hp.type==='fire'))hazHit(hp);
 for(const e of enemies){if(e.dead||e.fly)continue;const h=haz.get(idx(e.x,e.y));if(h&&h.type==='gas')addSt(e,'poison',2);}
 const det=.3+.1*u('luck')+BAL.shared.trap*u('c_trap');for(const t of traps)if(t.hidden&&cheb(t.x,t.y,P.x,P.y)<=1&&Math.random()<det){t.hidden=false;ft(t.x,t.y,'함정!','#ffd23a');log(`${TRAPS[t.type].n}을 발견했다`,'good');sfx('found');}}
function search(){let n=0;for(const t of traps)if(t.hidden&&cheb(t.x,t.y,P.x,P.y)<=2&&Math.random()<.8+.05*u('luck')){t.hidden=false;n++;ft(t.x,t.y,'함정!','#ffd23a');}if(n){log(`주변을 살펴 함정 ${n}개를 찾았다`,'good');sfx('found');}}

/* ================= 플레이어 행동 ================= */
let lastAct=0;
function canAct(){if(dead||modalOpen||!P)return false;const n=performance.now();if(pending.length&&n<holdUntil)return false;if(n-lastAct<85)return false;lastAct=n;return true;}
function tryMove(ox,oy){if(!canAct())return;if(ox)P.face=ox;P.fdir=[ox,oy];const nx=P.x+ox,ny=P.y+oy;const e=enemyAt(nx,ny);
 if(e){playerMelee(e,ox,oy);endTurn();return;}
 /* 사슬추: 사이가 비어 있으면 2칸(전환 효과 3칸) 앞의 적을 치고 1칸 끌어옴 */
 {const wt=WT[P.weapon.type];if(wt.reach&&walk(nx,ny)){const sb=P.swapBuff===P.weapon.type?BAL.swap.reach[P.weapon.type]||0:0;for(let r=2;r<=wt.reach+sb;r++){const tx=P.x+ox*r,ty=P.y+oy*r;if(!walk(tx,ty))break;const t=enemyAt(tx,ty);if(t){if(t.dormant)break;const S2=takeSwap(P.weapon.type);playerMelee(t,ox,oy,S2||{crit:0,dmg:0});if(!t.dead){const px=t.x-ox,py=t.y-oy;if(walk(px,py)&&!enemyAt(px,py)&&!(px===P.x&&py===P.y)){t.x=px;t.y=py;}}endTurn();return;}}}}
 {const dr=bossDoors.find(d=>d.x===nx&&d.y===ny);if(dr&&map[idx(nx,ny)]===2){if(bossState==='closed'){log(isMobile()?'거대한 문이 앞을 막고 있다. 「문 열기」를 누르세요':'거대한 문이 앞을 막고 있다. Enter로 연다','floor');ft(nx,ny,'Enter','#f7d98e');}else log('문이 봉인되어 있다. 보스를 쓰러뜨려야 열린다','dim');return;}}
 if(!walk(nx,ny))return;const ox0=P.x,oy0=P.y;P.x=nx;P.y=ny;P.lastMove=turn;hidOnMove(ox0,oy0);if(P.trapSense&&trapSenseOK())for(const t of traps)if(t.hidden&&cheb(t.x,t.y,P.x,P.y)<=1&&Math.random()<.25){t.hidden=false;ft(t.x,t.y,'함정!','#ffd23a');}if(hj('stormblade'))for(const t of near(P.x,P.y,1))if(!t.dormant&&Math.random()<.3){addFx({type:'bolt',x:t.x,y:t.y,life:.3});sfx('zap');hitEnemy(t,S().atk*.5,{pierce:true,silent:true});addSt(t,'shock',2);}if(P.pst.bleed>0)hurtRaw(P.pst.bleed,'#ff4d6a','출혈');pickup();if(!dead)playerEnter();endTurn();}
/* ===== 무기 슬롯 (3단계): 근접 칸 wM + 원거리 칸 wR, 들고 있는 칸 wAct ===== */
const wSlotOf=w=>wCls(w.type)==='ranged'?'wR':'wM';
function setActive(k){if(!P[k])return;P.wAct=k;P.weapon=P[k];}
/* 장착: 같은 분류 칸에 넣고 원래 무기를 돌려줌. 들고 있던 칸이면 바로 손에 듦 */
function equipWeapon(w,activate){const k=wSlotOf(w),old=P[k]||null;P[k]=w;if(activate||!P.wAct||P.wAct===k||!P[P.wAct])setActive(k);P.hp=Math.min(P.hp,S().maxHp);return old;}
const swapReady=()=>turn-(P.swapAt??-99)>=Math.max(1,BAL.swap.rearm-u('c_hand'));
/* 바꾸기: 적이 보이면 1걸음, 아니면 무료. 준비된 상태(rearm 걸음 지남)면 다음 유효 공격에 무기별 효과 */
function swapWeapon(){if(dead||modalOpen||!P)return;const k=P.wAct==='wR'?'wM':'wR';if(!P[k]){log(k==='wR'?'원거리 칸이 비어 있다 — 활·석궁 같은 무기를 찾아보자':'근접 칸이 비어 있다','dim');sfx('deny');return;}
 const fight=visFoes().length>0;if(fight&&!canAct())return;const ready=swapReady();setActive(k);P.swapAt=turn;P.swapBuff=ready?P.weapon.type:null;
 sfx('equip');ft(P.x,P.y,P.weapon.name.length>8?WT[P.weapon.type].n:P.weapon.name,ready?'#ffe9a8':'#c9c2d6');addFx({type:'ring',x:P.x,y:P.y,r:1.1,color:ready?'#ffe9a8':'#9a96a6',life:.35,delay:0});
 if(ready)log(`${WT[P.weapon.type].n}(으)로 전환 — 다음 공격 강화`,'good');updateUI();if(fight)endTurn();}
/* 전환 효과를 이번 공격에 쓰기 (유효 공격일 때만 호출) */
function takeSwap(type){if(!P.swapBuff||P.swapBuff!==type)return null;P.swapBuff=null;const B=BAL.swap;return{crit:(B.crit||{})[type]||0,dmg:(B.dmg||{})[type]||0,reach:(B.reach||{})[type]||0,type};}
function playerMelee(e,ox,oy,sbIn){const st=S(),w=P.weapon,wt=WT[w.type],kind=wt.range?'bash':wt.anim,sb=sbIn||(!wt.range?takeSwap(w.type):null),cA=sb?sb.crit:0;
 P.anim={kind,ang:Math.atan2(oy,ox),t:0,dur:{swing:.2,cleave:.26,stab:.2,thrust:.2,slam:.26,bash:.18}[kind]};
 sfx(kind==='slam'||kind==='cleave'?'heavy':'swing');fxDelay=kind==='slam'?.14:.07;
 if(e.dormant){wake(e);}
 const base=st.atk*(wt.range?.6:1)*(1+(sb?sb.dmg:0));
 /* 연타(단검·건틀릿): 두 번째 타격은 추가 발동(PROC) — 흡혈·상태이상은 첫 타만 */
 if(w.type==='dagger'||w.type==='gauntlet'){const m=w.type==='dagger'?.65:.6;hitEnemy(e,base*m,{melee:true,canCrit:true,critAdd:cA});fxDelay=.15;if(!e.dead)hitEnemy(e,base*m,{canCrit:true,critAdd:cA,silent:true,type:DT.PROC,noChain:true});
  if(w.type==='gauntlet'&&!e.dead&&(sb||Math.random()<.10)&&!hasTr(e,'unstoppable')&&e.st.simm<=0&&!(e.boss&&Math.random()<.5)){e.st.stun=1;e.st.simm=4;ft(e.x,e.y,'기절','#ffe9a0');tgCancel(e);}}
 else hitEnemy(e,base,{melee:true,canCrit:true,critAdd:cA});
 if(w.type==='axe')for(const t of near(P.x,P.y,1,e))if(cheb(t.x,t.y,e.x,e.y)<=1&&!t.dormant)hitEnemy(t,base*(sb?1:.5),{melee:true,silent:true});
 if(w.type==='scythe'){const side=ox?[[e.x,e.y-1],[e.x,e.y+1]]:[[e.x-1,e.y],[e.x+1,e.y]];if(sb)side.push(...(ox?[[P.x,P.y-1],[P.x,P.y+1]]:[[P.x-1,P.y],[P.x+1,P.y]]));for(const[x,y]of side){const t=enemyAt(x,y);if(t&&!t.dormant)hitEnemy(t,base*.7,{melee:true,silent:true});}}
 if(w.type==='shield'){P.guardT=sb?2:1;ft(P.x,P.y,'막기','#c9c2d6');}
 if(w.type==='spear'){const t=enemyAt(e.x+ox,e.y+oy);if(t)hitEnemy(t,base*.7,{melee:true,silent:true});}
 if(w.type==='hammer'){shake=Math.max(shake,.5);ring(e.x,e.y,1.1,'#e8dcc0');burst(e.x,e.y,'#bdb3a0',8,2.5);crackFx(e.x,e.y,.8,'#e8dcc0',false);if(!e.dead&&(sb||Math.random()<.25)&&!hasTr(e,'unstoppable')&&e.st.simm<=0){e.st.stun=1;e.st.simm=4;ft(e.x,e.y,'기절','#ffe9a0');tgCancel(e);}}
 if(hasM('steel')&&!e.dead&&Math.random()<.2){fxDelay=.16;hitEnemy(e,base*.6,{melee:true,silent:true});ft(e.x,e.y,'연타','#d8d2e6');}
 P.sbReady=false;
 legendThunder(e);
 if(u('rage'))P.rage=Math.min(P.rage+1,4*u('rage'));
 fxDelay=0;}
/* 공격 버튼(F): 근접 무기는 닿는 적(바로 옆 4방향, 사슬추는 사이가 빈 2칸)을 바로 친다. 원거리 무기는 사격.
 * 대상: 바라보는 방향 → 공격을 예고 중인 적 → 체력이 가장 낮은 적. 잠든 적(미믹·석상)은 자동으로 고르지 않는다. */
function meleeTargets(){const wt=WT[P.weapon.type],out=[];const sb=P.swapBuff===P.weapon.type?BAL.swap.reach[P.weapon.type]||0:0,reach=wt.reach?wt.reach+sb:1;
 for(const[dx,dy]of DIR4){for(let r=1;r<=reach;r++){const x=P.x+dx*r,y=P.y+dy*r;if(!walk(x,y))break;const e=enemyAt(x,y);if(e){if(!e.dead&&!e.dormant&&vis[idx(x,y)])out.push({e,dx,dy,r});break;}}}
 return out;}
function attackAct(){if(dead||modalOpen||!P)return;const wt=WT[P.weapon.type];if(wt.range){shoot();return;}
 const ts=meleeTargets();if(!ts.length){log(P.wR?'닿는 거리에 적이 없다 — 멀리 있으면 무기 바꾸기(Tab) 후 사격':'닿는 거리에 적이 없다','dim');sfx('deny');return;}
 const fd=P.fdir||[0,0];ts.sort((a,b)=>((b.dx===fd[0]&&b.dy===fd[1])-(a.dx===fd[0]&&a.dy===fd[1]))||((b.e.tg?1:0)-(a.e.tg?1:0))||(a.r-b.r)||(a.e.hp-b.e.hp));
 const t=ts[0];tryMove(t.dx,t.dy);}
/* 사격 대상: 사거리 안·보이는·직선이 트인 가장 가까운 적 (자동 전투도 사용) */
function shotPick(){const w=P.weapon,wt=WT[w.type];if(!wt.range)return{t:null,R:0};const sbR=P.swapBuff===w.type?(BAL.swap.reach[w.type]||0):0,R=Math.max(2,wt.range+sbR-(hasLaw('dark')?1:0));
 const t=enemies.filter(e=>!e.dead&&!e.dormant&&vis[idx(e.x,e.y)]&&Math.hypot(e.x-P.x,e.y-P.y)<=R+.5&&(wt.arc||los(P.x,P.y,e.x,e.y))).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];return{t,R};}
function shoot(){if(dead||modalOpen||!P)return;const w=P.weapon,wt=WT[w.type];
 if(!wt.range){if(P.wR){log('근접 무기를 들고 있다 — 무기 바꾸기(Tab) 후 사격','dim');}else log('원거리 무기가 없다 — 활·석궁 같은 무기를 찾아보자','dim');sfx('deny');return;}
 if((P.reload||0)>0){log(`장전 중 — ${P.reload}걸음 남음`,'dim');sfx('deny');return;}
 const{t,R}=shotPick();
 if(!t){log(`사거리 ${R}칸 안에 보이는 적이 없다`,'dim');sfx('deny');return;}
 if(!canAct())return;const sb=takeSwap(w.type),cA=sb?sb.crit:0,mul=(wt.shotMul||1)*(w.type==='staff'?.9:1)*(1+(sb?sb.dmg:0));
 const ang=Math.atan2(t.y-P.y,t.x-P.x);P.face=Math.cos(ang)<0?-1:1;P.anim={kind:wt.anim==='bow'?'bow':'staff',ang,t:0,dur:.3};
 const dd=Math.hypot(t.x-P.x,t.y-P.y),dur=.07+dd*.035,draw=.13,pk={bow:'arrow',crossbow:'cbolt',musket:'bullet',sling:'stone',chakram:'chakram'}[w.type]||'bolt';
 sfx(w.type==='bow'||w.type==='crossbow'?'bow':w.type==='musket'?'boom':w.type==='sling'?'swing':'zap');
 if(wt.line){/* 차크람: 목표 방향 직선의 적 모두 (같은 적은 한 번) */const hit=new Set();const n=R;for(let i=1;i<=n;i++){const x=Math.round(P.x+(t.x-P.x)/dd*i),y=Math.round(P.y+(t.y-P.y)/dd*i);if(!walk(x,y))break;const e=enemyAt(x,y);if(e&&!e.dormant&&!hit.has(e)){hit.add(e);}}
  const end=[...hit].pop()||t;proj(P.x,P.y,end.x,end.y,'chakram',dur,draw);fxDelay=draw+dur;for(const e of hit)hitEnemy(e,S().atk*mul,{melee:true,canCrit:true,critAdd:cA,silent:true,ranged:true});}
 else{proj(P.x,P.y,t.x,t.y,pk,dur,draw);fxDelay=draw+dur;hitEnemy(t,S().atk*mul,{melee:true,canCrit:true,critAdd:cA,silent:true,ranged:true});
  if(w.type==='sling'&&!t.dead){if((sb||Math.random()<.15)&&!hasTr(t,'unstoppable')&&t.st.simm<=0&&!(t.boss&&Math.random()<.5)){t.st.stun=1;t.st.simm=4;ft(t.x,t.y,'기절','#ffe9a0');tgCancel(t);}if(!t.boss)pushE(t,Math.sign(t.x-P.x),Math.sign(t.y-P.y),1);}}
 burst(t.x,t.y,w.type==='bow'||w.type==='crossbow'?'#e8dcc0':w.type==='musket'?'#ffb070':'#a6e6ff',6,2);
 if(w.type==='musket'){shake=Math.max(shake,.5);burst(P.x,P.y,'#9a9088',8,1.5,.6);for(const e of near(P.x,P.y,6))if(e.dormant&&e.ai!=='mimic')wake(e);else e.alert=true;}
 if(wt.reload)P.reload=wt.reload+1;/* 이번 걸음 끝에 1 줄어듦 */
 legendThunder(t);fxDelay=0;endTurn();}
/* 상호작용 실패: 심연이 깊을수록 축복이 가끔 듣지 않음. 물건은 사라짐(자동 탐색이 다시 가지 않게). 진행에 필요한 것(계단·문·상자·물약·무기·쪽지)은 대상 아님 */
const eggFailP=()=>{const F=BAL.eggFail||{};return Math.min(F.max??.06,(F.base??.01)+(F.step??.01)*Math.floor((floor-1)/(F.per||10)));};
function interactFail(it){const k=it.kind==='egg'?it.egg:it.kind;if(!['shrine','egg','grave','spring'].includes(it.kind))return false;
 if(it.kind==='spring'&&!springNeed()){return false;}
 if(Math.random()>=eggFailP())return false;
 metaFind(it.kind==='egg'?'egg_'+k:it.kind==='spring'?'egg_spring':it.kind==='grave'?'egg_grave':'egg_shrine');
 burst(P.x,P.y,'#6a6478',10,1.5,.4);sfx('deny');log((CT.EGG_FAIL||{})[k]||'아무 일도 일어나지 않았다.','dim');ft(P.x,P.y,'…','#9a96a6');return true;}
function pickup(){for(const it of items.filter(i=>i.x===P.x&&i.y===P.y)){
  if(it.kind==='weapon'){if(!it.asked){it.asked=1;pending.push({t:'weapon',it});}continue;}
  items.splice(items.indexOf(it),1);sfx('pick');
  if(interactFail(it))continue;
  if(it.kind==='hp'){P.pot.hp++;log('회복약을 주웠다','good');ft(P.x,P.y,'회복약','#ff7a7a');}
  else if(it.kind==='mp'){P.pot.mp++;log('마나약을 주웠다','good');ft(P.x,P.y,'마나약','#6aa3ff');}
  else if(it.kind==='note'){metaFind('note_'+it.note);pending.push({t:'note',i:it.note});}
  else if(it.kind==='shrine'){const E=BAL.egg.shrine,st=S(),k=pick(['heal','mp','shield']);sfx('level');lightAt(P.x,P.y,3,'#a6e6ff',.6);burst(P.x,P.y,'#a6e6ff',16,2,1);
   if(k==='heal')healP(Math.round(st.maxHp*E.heal));else if(k==='mp'){P.mp=Math.min(st.maxMp,P.mp+Math.round(st.maxMp*E.mp));ft(P.x,P.y,'MP','#6aa3ff');}else addShield(Math.round(st.maxHp*E.shield));
   log(`작은 제단 — ${(CT.SHRINE||{})[k]||'축복'}`,'gold');metaFind('egg_shrine');}
  else if(it.kind==='egg'){eggTake(it);}
  else if(it.kind==='spring'){if(!springUse(it))items.push(it);}
  else if(it.kind==='memo'){metaFind('memo_'+it.bk);pending.push({t:'note',memo:it.bk});}
  else if(it.kind==='grave'){const G=BAL.egg.grave,g=it.g||{};metaFind('egg_grave');let got;if(Math.random()<G.potion){P.pot.hp++;got='회복약 1개';}else{gainStone(G.stone,'egg');got=`심연석 ${G.stone}`;}
   pending.push({t:'note',grave:g,got});}
  else{addFx({type:'chest',x:it.x,y:it.y,life:.9,delay:0});chestHold=performance.now()+560;pending.push('chest');log('보물상자를 열었다','gold');burst(P.x,P.y,'#f2c14e',18,3,1);lightAt(P.x,P.y,3,'#ffd36a',.6);if(Math.random()<.3){dropWeapon(P.x,P.y,0);log('상자 안에 무기가 들어 있었다','gold');}}}
 if(P.x===stairs.x&&P.y===stairs.y&&!stairHint){stairHint=true;log(stairsLocked?'계단이 봉인되어 있다. 보스를 쓰러뜨려야 한다.':(isMobile()?'계단 발견 — 「내려가기」를 누르세요':'계단 발견 — Enter 또는 내려가기'),'floor');}}
function adjDoor(){return bossDoors.find(d=>Math.abs(d.x-P.x)+Math.abs(d.y-P.y)===1);}
function openBossDoor(){if(!P||dead||modalOpen)return false;const d=adjDoor();if(!d)return false;if(bossState!=='closed'){log('문이 봉인되어 있다','dim');sfx('deny');return true;}
 bossState='sealed';P.bossFight=true;P.bossHit=false;for(const o of bossDoors)map[idx(o.x,o.y)]=1;addFx({type:'door',x:d.x,y:d.y,life:.55});sfx('door');
 P.x=d.ix;P.y=d.iy;for(const o of bossDoors)map[idx(o.x,o.y)]=2;computeFOV();
 const b=enemies.find(e=>e.boss&&!e.dead);if(b)b.alert=true;log('문이 닫히며 봉인됐다. 도망칠 곳은 없다.','warn');updateUI();
 modalOpen=true;setTimeout(()=>{modalOpen=false;if(b)showBossIntro(b);else updateUI();},520);return true;}
const INTRO={
 lord:{en:'LORD OF THE ABYSS',tag:'심연의 첫 번째 문지기',hint:'화염진 예고 · 망자 소환',c1:'#ff4a1a',c2:'#ffb040',fx:'ember'},
 lord2:{en:'THE CINDER KING OF RUIN',tag:'재가 된 왕좌의 주인',hint:'이중 화염진 · 망자 소환',c1:'#ff3010',c2:'#ffd36a',fx:'ember'},
 queen:{en:'QUEEN OF THE WEB',tag:'거미줄 아래 모든 것은 먹이다',hint:'거미줄 살포 · 새끼 거미 소환',c1:'#e0283a',c2:'#a6f070',fx:'spore'},
 queen2:{en:'EMPRESS OF PESTILENCE',tag:'죽음을 낳는 어미',hint:'광역 거미줄 · 거미 떼',c1:'#c8203a',c2:'#c0ff60',fx:'spore'},
 giant:{en:'THE FROST GIANT',tag:'얼어붙은 심연의 수문장',hint:'주변 2칸 냉기 폭발 · 느림',c1:'#3aa8ff',c2:'#c8ffff',fx:'snow'},
 giant2:{en:'GLACIER TITAN',tag:'오로라를 품은 빙하',hint:'주변 3칸 냉기 폭발 · 얼음 망치',c1:'#30c8ff',c2:'#b8a0ff',fx:'snow'},
 king:{en:'THE BONE KING',tag:'망자들이 섬기는 왕',hint:'해골 군단 · 1회 부활',c1:'#9a5cff',c2:'#f8d86a',fx:'soul'},
 king2:{en:'THE UNDYING KING',tag:'죽음조차 그를 거부했다',hint:'대군단 소환 · 2회 부활',c1:'#b45cff',c2:'#ffd36a',fx:'soul'}};
let biRAF=0,introT=0;
function biLoop(kind,c1,c2){const c=$('biFx'),g=c.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1);const W=c.width=Math.round(innerWidth*dpr),H=c.height=Math.round(innerHeight*dpr);let ps=[],last=performance.now();
 const down=kind==='snow',round=kind==='soul'||kind==='spore';
 const spawn=init=>{ps.push({x:Math.random()*W,y:init?Math.random()*H:(down?-10:H+10),vx:(Math.random()-.5)*24*dpr,vy:(down?1:-1)*(25+Math.random()*70)*dpr,s:(1+Math.random()*(round?3.5:2.4))*dpr,a:.35+Math.random()*.6,c:Math.random()<.55?c1:c2,ph:Math.random()*6.28});};
 for(let i=0;i<90;i++)spawn(true);
 const step=now=>{const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;g.clearRect(0,0,W,H);g.globalCompositeOperation='lighter';
  for(const p of ps){p.x+=(p.vx+Math.sin(now/700+p.ph)*14*dpr)*dt;p.y+=p.vy*dt;g.globalAlpha=p.a;g.fillStyle=p.c;if(round){g.beginPath();g.arc(p.x,p.y,p.s,0,6.283);g.fill();}else g.fillRect(Math.round(p.x),Math.round(p.y),Math.ceil(p.s),Math.ceil(p.s));}
  ps=ps.filter(p=>p.y>-20&&p.y<H+20&&p.x>-20&&p.x<W+20);while(ps.length<90)spawn(false);g.globalAlpha=1;biRAF=requestAnimationFrame(step);};
 cancelAnimationFrame(biRAF);biRAF=requestAnimationFrame(step);}
function showBossIntro(e){metaFind('boss_'+e.spr);const m=INTRO[e.spr]||INTRO.lord,el=$('bossIntro');el.style.setProperty('--c1',m.c1);el.style.setProperty('--c2',m.c2);el.classList.toggle('evo',!!e.evo);
 $('biImg').src=(window.BOSSIMG||{})[e.spr]||'';$('biFloor').innerHTML=`<span>B${floor} · BOSS</span>${e.evo?'<span class="bi-evo">진화체</span>':''}`;$('biEn').textContent=m.en;$('biName').textContent=e.name;$('biTag').textContent=m.tag;
 $('biHint').textContent='패턴 · '+m.hint+(e.tr.length?'  /  특성 · '+e.tr.map(t=>TR[t].n).join(' · '):'');
 const st=el.querySelector('.bi-stage');st.classList.remove('shake');el.classList.remove('on');void el.offsetWidth;el.classList.add('on');
 modalOpen=true;MK={enter:closeBossIntro,esc:closeBossIntro,num:[]};introT=performance.now();hideTip();sfx('intro');
 setTimeout(()=>{if(el.classList.contains('on')){sfx('slam');st.classList.add('shake');}},760);biLoop(m.fx,m.c1,m.c2);}
function closeBossIntro(){const el=$('bossIntro');if(!el.classList.contains('on')||performance.now()-introT<650)return;el.classList.remove('on');cancelAnimationFrame(biRAF);modalOpen=false;MK={};updateUI();openNext();}


/* 이스터에그 2차: 작은 축복 · 특수 NPC. 사건마다 한 번(아이템이 사라짐). 회복은 1회성 — 층 재생·MP 한도는 건드리지 않음 */
function eggTake(it){const B=BAL.egg.bless,N=BAL.egg.npc,st=S(),k=it.egg,d=(CT.EGG||{})[k]||{};metaFind('egg_'+k);
 lightAt(P.x,P.y,3,d.npc?'#c4b4ff':'#ffd36a',.6);burst(P.x,P.y,d.npc?'#c4b4ff':'#ffd36a',14,2,1);sfx(d.npc?'card':'level');
 switch(k){
  case'candle':P.eggCut=1;break;
  case'tomb':healP(Math.round(st.maxHp*B.tomb));break;
  case'coin':gainStone(B.coin,'egg');break;
  case'well':P.mp=Math.min(st.maxMp,P.mp+Math.round(st.maxMp*B.well));ft(P.x,P.y,'MP','#6aa3ff');break;
  case'statue':P.eggPot=1;break;
  case'cloak':P.cloakNext=1;break;
  case'guide':seen[idx(stairs.x,stairs.y)]=1;{const dx=stairs.x-P.x,dy=stairs.y-P.y,dir=(Math.abs(dy)>Math.abs(dx)/2?(dy<0?'북':'남'):'')+(Math.abs(dx)>Math.abs(dy)/2?(dx<0?'서':'동'):'');log(`계단은 ${dir||'가까운'}쪽에 있다`,'floor');}break;
  case'monk':healP(Math.round(st.maxHp*N.monk));break;
  case'child':P.eliteNext=1;break;}
 pending.push({t:'note',egg:k});}
