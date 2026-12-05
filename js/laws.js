/* 심연의 계단 — 5층 구간(테마·구간 종류·보스) + 층 법칙 (5단계)
 * - 구간마다 테마를 무작위로 고른다(직전 3구간과 겹치지 않게). 구간 종류: 기본·강화·특이. B1~5는 지하 묘지 기본.
 * - 강화·특이는 기본 구간을 이미 지난 테마에서만(바로 앞 구간 테마 제외) → B6~10은 항상 기본, B11부터 강화·특이 가능.
 * - 보스는 테마가 정한다. 이번 도전에서 이미 만난 보스면 진화체. 체력·공격 등 수치는 원래 그 구간 보스 값을 그대로 씀(난이도 곡선 유지).
 * - 구간 정보는 P.bands에 저장 → 다시 불러와도 재추첨 없음.
 * - 층 법칙: 층 생성 때 정해져 P.laws에 저장. 보스층에는 없음. 수치 BAL.law, 이름·설명 CT.LAWS.
 */
const BAND_TY={base:{n:'기본',c:'#c4b4ff'},hard:{n:'강화',c:'#ff8a5a'},odd:{n:'특이',c:'#7cf0c0'}};
function bandAt(i){if(!P)return{th:0,ty:'base',bk:'king'};P.bands=P.bands||[];const B=BAL.band;
 while(P.bands.length<=i){const k=P.bands.length,recent=P.bands.slice(-B.noRepeat).map(b=>b.th);
  let pool=THEMES.map((t,j)=>j).filter(j=>!recent.includes(j));if(!pool.length)pool=THEMES.map((t,j)=>j);
  /* 첫 구간은 입문용 지하 묘지 고정. 강화·특이 구간은 그 테마의 기본 구간을 이미 지난 테마에서만 (처음 보는 테마가 변이로 나오지 않게) */
  let ty=k===0?'base':['base','hard','odd'][wpick(B.typeW)],th=0;
  if(k>0){const met=new Set(P.bands.filter(b=>b.ty==='base').map(b=>b.th)),last=P.bands[k-1].th,pool2=[...met].filter(j=>j!==last);
   if(ty!=='base'&&pool2.length)th=pick(pool2);else{ty='base';th=pick(pool);}}
  const bk=THEMES[th].boss;
  P.bands.push({th,ty,bk,evo:k>=4||P.bands.some(b=>b.bk===bk)});}
 return P.bands[i];}
const bandIdx=f=>Math.floor((f-1)/5);
const bandOf=f=>bandAt(bandIdx(f));
const bandTy=()=>P?BAND_TY[bandOf(floor).ty]||BAND_TY.base:BAND_TY.base;
/* 4단계 이전 저장: 지금 구간까지는 원래 순서(묘지→늪→용암→얼음, 보스 군주→여왕→거인→왕) */
function bandsLegacy(){if(P.bands)return;P.bands=[];const cur=bandIdx(floor);const OB=['lord','queen','giant','king'];for(let k=0;k<=cur;k++)P.bands.push({th:k%4,ty:'base',bk:OB[k%4],evo:k>=4});}

/* ---------- 층 법칙 ---------- */
const hasLaw=id=>!!(P&&P.laws&&P.laws.includes(id))&&!(typeof lawUndone==='function'&&lawUndone(id));
function lawPick(){const L=BAL.law;if(floor%5===0||floor<L.from)return[];
 const tier=L.tiers.reduce((t,x,i)=>floor>=x.from?i:t,0),cnt=L.count[tier],ty=bandOf(floor).ty;
 let n=Math.floor(cnt)+(Math.random()<cnt%1?1:0);if(ty==='hard')n++;if(hasR('sand'))n--;n=Math.max(0,Math.min(L.max,n));
 const out=[];for(let g=0;out.length<n&&g<40;g++){const ws=[],ids=[];L.tiers.forEach((t,i)=>{if(i>tier)return;for(const id of t.ids){if(out.includes(id)||(CT.LAWS[id]||{}).later)continue;ids.push(id);ws.push(i===tier?L.curW:1);}});if(!ids.length)break;out.push(ids[wpick(ws)]);}
 return out;}
const lawN=id=>(CT.LAWS[id]||{}).n||id,lawD=id=>(CT.LAWS[id]||{}).d||'';
/* 층 생성 직후: 생성에 영향을 주는 법칙 */
function lawGen(ctx){const L=BAL.law,{free,others,inStart}=ctx;
 const room=()=>pick(others);
 if(hasLaw('rats')||hasLaw('bats')){const t=hasLaw('rats')?'rats':'bats',r=room();for(let i=0;i<L.pack;i++){const p=free(r);if(p)enemies.push(makeEnemy(t==='rats'?'rat':'bat',p.x,p.y,false));}}
 if(hasLaw('hunter')){for(let g=0;g<20;g++){const p=free(room());if(!p||Math.abs(p.x-P.x)+Math.abs(p.y-P.y)<10)continue;const e=makeEnemy(pickType(),p.x,p.y,true);e.dormant=false;e.alert=true;e.hunter=true;enemies.push(e);break;}}
 if(hasLaw('alert'))for(const e of enemies)if(e.ai!=='mimic'&&e.ai!=='statue'){e.dormant=false;}
 if(hasLaw('burnfloor')){let n=0;for(let g=0;g<200&&n<L.burnTiles;g++){const r=room(),x=ri(r.x,r.x+r.w-1),y=ri(r.y,r.y+r.h-1);if(!walk(x,y)||inStart(x,y)||haz.has(idx(x,y))||(x===stairs.x&&y===stairs.y)||enemyAt(x,y))continue;haz.set(idx(x,y),{type:'lava',life:1e9});n++;}}
 if(hasLaw('oblivion'))for(const id of P.skills)P.cds[id]=skCd(id);}
/* 수치 보정 */
const lawHeal=()=>(hasLaw('weakheal')?1-BAL.law.weakheal:1);
const lawPot=()=>(hasLaw('thirst')?1-BAL.law.thirst:1);
const lawMpPot=()=>(hasLaw('murky')?1-BAL.law.murky:1)*(hasLaw('thirst')?1-BAL.law.thirst:1);
const lawFov=()=>(hasLaw('dim')?1:0)+(hasLaw('dark')?2:0)+curseFov();
/* 저항: 부여량을 절반으로 (홀수는 50% 확률로 올림) */
const halfN=n=>Math.floor(n/2)+(n%2&&Math.random()<.5?1:0);
function lawResist(e,k,n){if(hasLaw('iceguard')&&k==='chill')n=halfN(n);
 if(hasLaw('mirror')&&e.elite&&P.el){const own={fire:'burn',frost:'chill',storm:'shock',steel:'bleed'}[P.el];if(own===k)n=halfN(n);}return n;}
