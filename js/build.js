/* 심연의 계단 — 상태 변수, 계열 공명·직업
 * js 파일들은 index.html 순서대로 읽히며 최상위 선언을 서로 공유한다 (빌드 단계 없음). */
/* ================= 상태 ================= */

/* 메타 저장 v2: abyss_meta_v2. 처음 실행 때 v1(abyss_meta_v1 + abyss_best)을 한 번 옮기고, 이후 v1 키는 읽지 않는다 */
const META_KEY='abyss_meta_v2';let META={perks:{},found:{},runs:0,stone:0,shop:{},once:{},best:{easy:0,normal:0,hard:0},lastDiff:'normal'};
try{let m=JSON.parse(localStorage.getItem(META_KEY)||'null');
 if(!m){const o=JSON.parse(localStorage.getItem('abyss_meta_v1')||'null'),ob=+localStorage.getItem('abyss_best')||0;
  if(o||ob){m=Object.assign({},o||{});m.best={easy:0,normal:ob,hard:0};m.migV1=Date.now();}}
 if(m)META=Object.assign(META,m);}catch(e){}
const fixMeta=()=>{if(typeof META.best!=='object'||!META.best)META.best={easy:0,normal:+META.best||0,hard:0};META.stone=META.stone||0;META.shop=META.shop||{};META.once=META.once||{};META.perks=META.perks||{};META.found=META.found||{};};fixMeta();
const saveMeta=()=>{try{localStorage.setItem(META_KEY,JSON.stringify(META));}catch(e){}};
function metaFind(k){if(!META.found[k]){META.found[k]=1;saveMeta();}}
const perkCount=()=>(CT.PERKS||[]).filter(p=>META.perks[p.id]).length;
const stoneMul=()=>1+(perkCount()>=3?.1:0)+.1*((META.shop||{}).stone||0)+(P&&P.mark?0:0);
function gainStone(n,why){if(!P||n<=0)return;const g=Math.max(1,Math.round(n*stoneMul()*(why==='perk'?1:DIFF().stone)));META.stone=(META.stone||0)+g;P.stoneRun=(P.stoneRun||0)+g;saveMeta();if(why)ft(P.x,P.y,`◆ +${g}`,'#e0b8ff');}
function earnPerk(id){if(META.perks[id])return;setTimeout(()=>gainStone((CT.STONE||{}).perk||15,'perk'),0);const p=(CT.PERKS||[]).find(x=>x.id===id);if(!p)return;META.perks[id]=Date.now();saveMeta();if(P){(P.newPerks=P.newPerks||[]).push(id);}banner('특전 달성',p.n+' — 다음 도전부터 '+p.d,'#7cf0c0');log(`특전 「${p.n}」 달성 — 다음 도전부터 ${p.d}`,'gold');}

/* ================= 계열 공명 · 직업 ================= */
const AS=p=>(window.ASSET&&window.ASSET[p])||p;
const emb=(k,c='emb')=>`<img class="${c}" src="${AS('assets/emblem/'+k+'.webp')}" alt="">`;
const CT=window.ABYSS_CONTENT||{},SCH=CT.SCHOOLS||{},CARD_SCH={};
for(const id in (CT.CARD_SCHOOL||{})){const v=CT.CARD_SCHOOL[id];CARD_SCH[id]=Array.isArray(v)?v:[v];}
const SCHK=Object.keys(SCH),HJ=CT.HIDDEN_JOBS||[];
const tiersArr=()=>{const t=(CT.TIERS||[2,4,7,10]).slice();if(META.perks&&META.perks.master)t[0]=1;return t;};
const tierOf=n=>{const t=tiersArr();let r=0;for(let i=0;i<t.length;i++)if(n>=t[i])r=i+1;return r;};
const rc=s=>P&&P.res?(P.res[s]||0):0;
const rt=s=>tierOf(rc(s));
const hasM=s=>rt(s)>=4;
const hj=id=>!!(P&&P.hjob===id);
const undead=e=>['skel','archer','spear','wraith'].includes(e.type)||e.kind==='king';
const reactMul=()=>(1+.25*rt('chaos'))*(hasM('chaos')?2:1)*(hj('elemlord')?2:1);
let castingId=null;const AWK={};
function primary(){let b=null,bn=0;for(const s of SCHK){const n=rc(s);if(n>bn||(n===bn&&n>0&&s===P.prim)){b=s;bn=n;}}return tierOf(bn)>0?b:null;}
function jobName(){if(P.hjob){const h=HJ.find(x=>x.id===P.hjob);if(h)return h.n;}const p=primary();return p?SCH[p].job[rt(p)-1]:'모험가';}
function recalcRes(){P.res={};for(const id in P.ups){for(const s of CARD_SCH[id]||[])P.res[s]=(P.res[s]||0)+P.ups[id];}}
function checkJobs(silent){recalcRes();if(!P.hid)P.hid={};
 const unl=[];if(!P.hid.void&&rt('arcane')>=2&&rt('shadow')>=2)unl.push('void');if(!P.hid.chaos&&(P.reacts||0)>=15)unl.push('chaos');
 for(const h of unl){P.hid[h]=true;metaFind('sch_'+h);if(!silent){banner('히든 계열 해금',SCH[h].n+' — 이제 카드에 등장합니다',SCH[h].c);log(`히든 계열 「${SCH[h].n}」 해금`,'gold');sfx('r3');}}
 const p=primary();if(p)P.prim=p;const t=p?rt(p):0;
 if(t>(P.jobMax||0)){const up=t-(P.jobMax||0);P.jobMax=t;P.jobHp=(P.jobHp||0)+(CT.PROMOTE?CT.PROMOTE.hp:6)*up;
  if(!silent){healP(Math.round(S().maxHp*(CT.PROMOTE?CT.PROMOTE.heal:.25)),false);const nm=SCH[p].job[t-1];banner(t>=4?'마스터 달성':'직업 승급',`${nm} · ${SCH[p].n} ${CT.TIER_NAME[t]}단계`,SCH[p].c);log(`직업 승급: ${nm}${t>=4?' — '+SCH[p].master:''}`,'gold');sfx('level');burst(P.x,P.y,SCH[p].c,24,3,1);}
  metaFind('job_'+p+'_'+t);if(t>=4)earnPerk('master');if(!silent)pending.unshift({t:'promo',s:p,tier:t});}
 awkCheck(silent);
 if(!P.hjob){for(const h of HJ){if(Object.entries(h.need).every(([k,v])=>rc(k)>=v)){P.hjob=h.id;metaFind('hj_'+h.id);earnPerk('secret');if(!silent){banner('히든 직업',h.n,'#ffb43a');log(`히든 직업 「${h.n}」 — ${h.d}`,'gold');sfx('r3');flash('#ffd36a',.35);}break;}}}}
function onReact(){P.reacts=(P.reacts||0)+1;if(hj('elemlord'))P.mp=Math.min(S().maxMp,P.mp+3);if(u('chaosheart'))P.mp=Math.min(S().maxMp,P.mp+2*u('chaosheart'));if(P.reacts===15&&!(P.hid&&P.hid.chaos))checkJobs();if(P.reacts>=20)earnPerk('alchemist');}
function addShield(n){const cap=shieldCap();if(P.shield>=cap)return 0;const g=Math.min(cap-P.shield,Math.round(n*(1+.1*rt('ward'))));P.shield+=g;if(hj('paladin')&&g>0)healP(Math.round(g*.2),false);return g;}
function stunE(e,t=1){if(e.dead||e.boss&&Math.random()<.5||hasTr(e,'unstoppable')||e.st.simm>0)return false;e.st.stun=Math.max(e.st.stun,t);e.st.simm=t+4;ft(e.x,e.y,'기절','#ffe9a0');return true;}
function pushE(e,dx,dy,n){let hitWall=false;for(let i=0;i<n;i++){const nx=e.x+dx,ny=e.y+dy;if(!walk(nx,ny)||enemyAt(nx,ny)||(nx===P.x&&ny===P.y)){hitWall=true;break;}e.x=nx;e.y=ny;}return hitWall;}
const RAND_ST=['burn','poison','chill','bleed','shock'];

let floor=1,map,seen,vis,dist,noise,rooms=[],props=[],enemies=[],items=[],torches=[],corpses=[],traps=[],haz=new Map(),stairs={x:0,y:0},stairsLocked=false,tele=[],turn=0;
let bossDoors=[],bossState='none';
let P=null,pending=[],modalOpen=false,dead=false,stairHint=false,deathCause='',MK={},seenFoes=new Set();
let fx=[],parts=[],fts=[],projs=[],banners=[],shake=0,fxDelay=0,reacting=false;
/* 머리 위 아이콘(16도트 10종): 0 경계 1 탐색 2 수면 3 기절 4 빙결 5 분노 6 정예 7 보스 8 조준 9 공격 예고 */
const OHI=new Image();OHI.src=AS('assets/ui/oh16.png');
function ohIcon(i,cx,by,s){if(!OHI.complete||!OHI.naturalWidth)return;ctx.drawImage(OHI,i*16,0,16,16,Math.round(cx-8*s),Math.round(by-16*s),16*s,16*s);}
/* 피해 숫자: 3×5 도트 글꼴 */
const PXG={'0':'111101101101111','1':'010110010010111','2':'111001111100111','3':'111001011001111','4':'101101111001001','5':'111100111001111','6':'111100111101111','7':'111001001010010','8':'111101111101111','9':'111101111001111','+':'000010111010000','-':'000000111000000','!':'010010010000010'};
const PXC=new Map();
function pxText(t,col,p){const key=t+col+p;let c=PXC.get(key);if(c)return c;if(PXC.size>300)PXC.clear();
 const n=t.length,gw=n*4-1,gh=5,W=(gw+2)*p,H=(gh+3)*p;c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 const on=(x,y)=>{const i=Math.floor(x/4),cx=x%4;if(i<0||i>=n||cx>2||y<0||y>4)return false;const gl=PXG[t[i]];return gl&&gl[y*3+cx]==='1';};
 g.fillStyle='#120d18';for(let y=-1;y<=gh+1;y++)for(let x=-1;x<=gw;x++){let a=false;for(let dy=-1;dy<=1&&!a;dy++)for(let dx=-1;dx<=1;dx++)if(on(x+dx,y+dy-(dy===1&&dx===0?0:0))){a=true;break;}if(!a&&on(x,y-1))a=true;if(a)g.fillRect((x+1)*p,(y+1)*p,p,p);}
 const hi=lighten(col,.45);for(let y=0;y<gh;y++)for(let x=0;x<gw;x++)if(on(x,y)){g.fillStyle=y<2?hi:col;g.fillRect((x+1)*p,(y+1)*p,p,p);}
 PXC.set(key,c);return c;}
function lighten(h,f){const m=/^#([0-9a-f]{6})$/i.exec(h);if(!m)return h;const v=parseInt(m[1],16);const r=v>>16&255,g=v>>8&255,b=v&255;const L=c=>Math.round(c+(255-c)*f);return`rgb(${L(r)},${L(g)},${L(b)})`;}
let bossGhost=0,bossUI=false,hitStop=0,slowMo=0;const AMB=[];
const FLY=new Set(['bat','wraith','wisp','imp']);
const shk=v=>{if(UI.shake!==false)shake=Math.max(shake,v);};
/* 층 전환: 어둠이 위에서 아래로 걷힘 */
/* 테마 공기 입자: 묘지 먼지 · 늪 포자·안개 · 용암 불티 · 얼음 눈 (월드 좌표, 화면 밖으로 나가면 재배치) */
function drawAmb(dt,camX,camY){const W=cv.width,H=cv.height,ti=tIdx(),vw=W/TILE,vh=H/TILE,x0=camX/TILE,y0=camY/TILE,N=[22,20,30,26][ti];
 if(AMB.ti!==ti){AMB.length=0;AMB.ti=ti;}
 const spawn=(top)=>{const a={x:x0+Math.random()*vw,y:top?y0-.5:y0+Math.random()*vh,ph:Math.random()*6.3,sz:Math.random()<.25?2:1,fog:ti===1&&Math.random()<.3};
  if(ti===2){a.y=top?y0+vh+.3:a.y;}AMB.push(a);};
 while(AMB.length<N)spawn(false);
 ctx.save();
 for(let i=AMB.length-1;i>=0;i--){const a=AMB[i];
  if(ti===0){a.x+=Math.sin(T*.4+a.ph)*dt*.12;a.y+=dt*.05;}
  else if(ti===1){a.x+=dt*(a.fog?.18:.08);a.y+=Math.sin(T*.6+a.ph)*dt*.06-dt*.02;}
  else if(ti===2){a.y-=dt*(.5+a.sz*.3);a.x+=Math.sin(T*2+a.ph)*dt*.25;}
  else{a.y+=dt*(.45+a.sz*.25);a.x+=Math.sin(T*.9+a.ph)*dt*.3;}
  if(a.x<x0-1||a.x>x0+vw+1||a.y<y0-1||a.y>y0+vh+1){AMB.splice(i,1);spawn(ti!==2?true:true);continue;}
  const sx=Math.round(a.x*TILE-camX),sy=Math.round(a.y*TILE-camY),tx=Math.floor(a.x),ty=Math.floor(a.y);
  if(tx<0||ty<0||tx>=MW||ty>=MH||!seen[idx(tx,ty)]||!walk(tx,ty))continue;
  if(a.fog){const r=TILE*1.6;const g=ctx.createRadialGradient(sx,sy,0,sx,sy,r);g.addColorStop(0,'rgba(120,170,90,.07)');g.addColorStop(1,'rgba(120,170,90,0)');ctx.fillStyle=g;ctx.fillRect(sx-r,sy-r,2*r,2*r);continue;}
  const tw=.55+.45*Math.sin(T*3+a.ph),k=K*a.sz;
  if(ti===0){ctx.globalAlpha=.18+.14*tw;ctx.fillStyle='#d8ccb4';}
  else if(ti===1){ctx.globalAlpha=.3+.3*tw;ctx.fillStyle='#b6e36a';}
  else if(ti===2){ctx.globalAlpha=.55+.45*tw;ctx.fillStyle=a.sz>1?'#ffb040':'#ff7a2a';ctx.globalCompositeOperation='lighter';}
  else{ctx.globalAlpha=.5+.35*tw;ctx.fillStyle='#eaf6ff';}
  ctx.fillRect(sx,sy,k,k);ctx.globalCompositeOperation='source-over';}
 ctx.restore();ctx.globalAlpha=1;}
function floorTrans(){const el=$('fTrans');if(!el)return;el.classList.remove('go');void el.offsetWidth;el.classList.add('go');}
/* 각성 컷인 */
function awkCut(sc,name,job){const el=$('awkCut');if(!el)return;const art=jobArt(sc,Math.min(4,rt(sc)));el.style.setProperty('--c',SCH[sc].c);
 el.innerHTML=`<div class="ab"></div>${art?`<img src="${art}" alt="">`:emb(sc,'aemb')}<div class="at"><small>${esc(job)}</small><b>${esc(name)}</b></div>`;el.classList.remove('go');void el.offsetWidth;el.classList.add('go');}
const LOG=[];
/* 최고 층: 난이도별. bestOf(d) 한 난이도, bestAll() 가장 깊은 기록 */
const bestOf=d=>(META.best||{})[d]||0,bestAll=()=>Math.max(0,...Object.values(META.best||{}).map(v=>+v||0));
const DIFF=()=>BAL.diff[(P&&P.diff)||'normal']||BAL.diff.normal;
const u=k=>P?(P.ups[k]||0):0;
const aff=k=>P&&P.weapon?P.weapon.aff.filter(a=>a.id===k).reduce((s,a)=>s+a.v,0):0;
function S(){const w=P.weapon,wt=WT[w.type],wa=Math.round(w.atk*(1+.25*u('mastery')));const B=BAL.player;return{atk:B.atk+3*u('atk')+P.lvAtk+P.rage+wa+aff('atk')+2*rt('steel')+(P.permAtk||0),def:B.def+(P.permDef||0)+2*u('def')+2*u('titan')+P.lvDef+u('tremor')+rt('ward'),maxHp:B.hp+(P.permHp||0)+15*u('vit')+30*u('titan')+P.lvHp+aff('hp')+8*u('tremor')+8*rt('light')+(P.jobHp||0),maxMp:B.mp+10*u('mind')+6*rt('arcane')+(P.permMp||0),crit:B.crit+(P.permCrit||0)+.07*u('crit')+(wt.crit||0)+aff('crit')/100+.03*rt('shadow'),critM:B.critMul+.1*rt('shadow')+(hasM('shadow')?.7:0),leech:.04*u('leech')+aff('leech')/100+(w.spec==='vamp'?.06:0)+.01*rt('blood')+(hj('bloodknight')?.04:0),evade:(P.eye||0)>0?.75:Math.min(BAL.cap.evade,(P.permEvd||0)+.05*u('evade')+.03*rt('wind')+((P.cycl||0)>0?.25:0))};}
const tIdx=()=>Math.floor((floor-1)/5)%THEMES.length;
const theme=()=>THEMES[tIdx()];
const tiles=()=>TILES[tIdx()];
const idx=(x,y)=>y*MW+x;
const walk=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH&&map[idx(x,y)]===1;
const inb=(x,y)=>x>0&&y>0&&x<MW-1&&y<MH-1;
const enemyAt=(x,y)=>enemies.find(e=>!e.dead&&e.x===x&&e.y===y);
const trapAt=(x,y)=>traps.find(t=>t.x===x&&t.y===y);
const cheb=(a,b,c,d)=>Math.max(Math.abs(a-c),Math.abs(b-d));
const near=(x,y,r,excl)=>enemies.filter(e=>!e.dead&&e!==excl&&cheb(e.x,e.y,x,y)<=r);
const hasTr=(e,t)=>e.tr&&e.tr.includes(t);
function rarWeights(){const L=u('luck');return[Math.max(18,62-floor*1.6-L*7),26+floor*.8+L*3,10+floor*.6+L*2.5,2+floor*.25+L*1.4];}
const regenCap=()=>Math.round(S().maxHp*(BAL.cap.regenBase+BAL.cap.regenPerCard*u('regen')));
const mpCap=()=>Math.round(S().maxMp*BAL.cap.mpNatural);
const inCombat=()=>enemies.some(e=>!e.dead&&e.alert&&!e.dormant&&vis[idx(e.x,e.y)]);

