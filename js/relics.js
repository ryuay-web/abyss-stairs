/* 심연의 계단 — 유물 32종 · 4등급 (6단계)
 * 일반: 수치 / 희귀: 조건부·빌드 / 전설: 층 법칙 무효 / 신화: 세계 법칙 변경 + 대가 (한 도전에 1개).
 * 얻는 곳: 보스 처치(3개 중 1개, 건너뛰기 가능) · 정예 처치 · 상자. 같은 유물은 다시 나오지 않음.
 * 악용 방지 규칙(보호막 상한 60%·감소, 층 회복 한도, 면역 걸음, 흡혈 근접·사격만)은 어떤 유물도 없애지 않는다. 신화는 수치만 완화.
 * 수치 BAL.relic, 이름·설명 CT.RELICS
 */
const hasR=id=>!!(P&&P.relics&&P.relics.includes(id));
/* 전설: 층 법칙 무효 */
const RELIC_UNDO={weakheal:'grail',thirst:'grail',coldair:'heart',iceguard:'heart',poisonfog:'antidote',dim:'hood',dark:'hood',brittle:'balance',pressure:'balance',cursedfl:'sealchain'};
const lawUndone=id=>!!(RELIC_UNDO[id]&&hasR(RELIC_UNDO[id]));
const relicTier=id=>(CT.RELICS[id]||{}).t||0;
const UNDEAD=new Set(['skel','archer','spear','wraith']);
/* 능력치 보정 (S() 뒤에 적용) */
function relicStat(s){const R=BAL.relic;
 if(hasR('whet')){s.atk+=R.whet;s.crit=Math.max(0,s.crit-R.whetCrit);}
 if(hasR('ironheart')){s.maxHp+=R.ironHp;}
 if(hasR('pactring'))s.maxHp=Math.round(s.maxHp*(1-R.pactHp));
 if(hasR('crown'))s.maxHp=Math.round(s.maxHp*(1-R.crownHp));
 if(hasR('bloodpact'))s.leech+=R.bloodLeech;
 if(!((P.eye||0)>0)){if(hasR('ironheart'))s.evade=Math.max(0,s.evade-R.ironEvd);if(hasR('feather'))s.evade=Math.min(BAL.cap.evade,s.evade+R.feather);}
 return s;}
const leechCap=()=>hasR('crown')?BAL.relic.crownCap:BAL.cap.leech;
const relicPot=()=>(hasR('bloodpact')?1-BAL.relic.bloodPot:1)*(hasR('aegis')?1-BAL.relic.aegisPot:1);
const relicStone=()=>(hasR('sand')?1-BAL.relic.sandStone:1)*(hasR('scale')?1+BAL.relic.scaleStone:1);
/* 층 진입 */
function relicFloor(){const R=BAL.relic,st=S();P.hgUsed=0;
 if(hasR('moss')&&!hasR('abyssh'))P.mp=Math.min(st.maxMp,P.mp+Math.round(st.maxMp*R.moss));
 if(hasR('oldmap'))seen[idx(stairs.x,stairs.y)]=1;
 if(hasR('aegis'))addShield(Math.round(st.maxHp*R.aegis));}
/* 받는 피해 보정. 0을 돌려주면 무효 */
function relicHurt(d,src,cause){const R=BAL.relic;
 if(hasR('hourglass')&&!P.hgUsed&&d>0){P.hgUsed=1;ft(P.x,P.y,'모래시계','#e0d0a0');return 0;}
 if(src&&src.range&&cheb(src.x,src.y,P.x,P.y)>1&&hasR('shard'))d*=1-R.shard;
 if(!src&&hasR('boots')&&cause&&(cause==='화염 분사구'||Object.values(TRAPS).some(t=>t.n===cause)))d*=1-R.boots;
 if(hasR('earth'))d*=1+R.earthDmg;
 return d;}
const relicPoisonIn=()=>(hasR('antidote')?1-BAL.relic.antidote:1)*(hasR('serpent')?1-BAL.relic.serpentIn:1);
/* 주는 피해 보정 */
function relicDmg(e){const R=BAL.relic;let m=1;if(hasR('weight')&&e.st.stun>0)m*=1+R.weight;if(hasR('holy')&&(UNDEAD.has(e.type)||e.kind==='king'))m*=1+R.holy;return m;}
/* 뽑기 */
function relicPool(){const own=P.relics||[],myth=own.some(id=>relicTier(id)===3);return Object.keys(CT.RELICS).filter(id=>!own.includes(id)&&!(myth&&relicTier(id)===3));}
function relicRoll(n,w){const pool=relicPool(),out=[];for(let g=0;out.length<n&&g<60;g++){let t=wpick(w);let c=pool.filter(id=>relicTier(id)===t&&!out.includes(id));for(let d=1;!c.length&&d<4;d++){c=pool.filter(id=>relicTier(id)===t-d&&!out.includes(id));}if(!c.length)c=pool.filter(id=>!out.includes(id));if(!c.length)break;out.push(pick(c));}return out;}
const bossRelicW=()=>{const L=BAL.relic.boss;let w=L[0].w;for(const x of L)if(floor>=x.from)w=x.w;return w;};
function relicGain(id,quiet){if(!id||hasR(id))return;P.relics=P.relics||[];P.relics.push(id);const r=CT.RELICS[id],T=CT.RELIC_TIER[r.t];metaFind('relic_'+id);
 if(id==='dice')P.rerolls=0;
 const st=S();P.hp=Math.min(P.hp,st.maxHp);
 if(!quiet){banner(`${T.n} 유물`,`${r.n} — ${r.d}`,T.c,GI('relic',id));log(`유물 「${r.n}」 — ${r.d}`,'gold');sfx(r.t>=2?'r3':'r1');lightAt(P.x,P.y,3,T.c,.6);burst(P.x,P.y,T.c,18,2.5,1);}
 updateUI();}
/* 정예·상자에서 낮은 확률로 1개 */
function relicDrop(src){const p=src==='elite'?BAL.relic.elite:BAL.relic.chest;if(Math.random()<p){const id=relicRoll(1,BAL.relic.dropW)[0];if(id)relicGain(id);}}
/* 보스: 3개 중 1개 */
function showRelicPick(){const ids=relicRoll(3,bossRelicW());if(!ids.length){openNext();return;}sfx('card');
 const take=id=>{closeModal();relicGain(id);};const skip=()=>{closeModal();log('유물을 두고 떠났다','dim');};
 openModal(`<h2>유물 선택</h2><p class="sub">하나를 고른다. 같은 유물은 다시 나오지 않고, 신화는 한 도전에 1개.</p><div class="rlist">${ids.map((id,i)=>{const r=CT.RELICS[id],T=CT.RELIC_TIER[r.t];return`<button class="rpick" data-id="${id}" style="--rc:${T.c}"><kbd>${i+1}</kbd><i>${gImg('relic',id,esc(r.g))}</i><div><small>${T.n}</small><b>${esc(r.n)}</b><span>${esc(r.d)}</span></div></button>`;}).join('')}</div><div class="mrow"><button class="btn" id="rSkip">두고 간다 (Esc)</button></div>`,
  {num:ids.map(id=>()=>take(id)),esc:skip});
 $('mbox').querySelectorAll('.rpick').forEach(b=>b.onclick=()=>take(b.dataset.id));$('rSkip').onclick=skip;}
/* 정보 패널 */
function renderRelics(){const el=$('relList');if(!el)return;const own=P.relics||[],key=own.join(',');if(el.dataset.k===key)return;el.dataset.k=key;
 el.innerHTML=own.length?own.map(id=>{const r=CT.RELICS[id],T=CT.RELIC_TIER[r.t];return`<div class="rel" style="--rc:${T.c}"><i>${gImg('relic',id,esc(r.g))}</i><div><b>${esc(r.n)}</b><small>${esc(r.d)}</small></div></div>`;}).join(''):'<div class="dim">보스를 쓰러뜨리면 유물을 고를 수 있다</div>';}
