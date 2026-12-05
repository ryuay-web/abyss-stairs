/* 심연의 계단 — 피해 미리보기·카드 선택·안내
 * js 파일들은 index.html 순서대로 읽히며 최상위 선언을 서로 공유한다 (빌드 단계 없음). */
/* ================= 피해 범위 · 수치 미리보기 ================= */
const DV=()=>CT.DMG_VAR??.15;
const dmgRoll=()=>1-DV()+Math.random()*2*DV();
const rng=v=>{const a=Math.max(1,Math.round(v*(1-DV()))),b=Math.max(1,Math.round(v*(1+DV())));return a===b?`${a}`:`${a}~${b}`;};
const SKDM={fireball:(l,a)=>8+3*l+a*.6,whirl:(l,a)=>a*(1+.25*l),nova:(l,a)=>4+2*l,chain:(l,a)=>6+3*l+a*.5,dash:(l,a)=>a*(1+.3*l),meteor:(l,a)=>25+10*l+a,steam:(l,a)=>12+5*l,plasma:(l,a)=>14+6*l+a*.8,thunderspin:(l,a)=>a*(1.2+.3*l),icecage:(l,a)=>6+3*l,bladestorm:(l,a)=>a*(.6+.2*l),cataclysm:(l,a)=>20+8*l+a,quake:(l,a)=>a*(.9+.2*l),gust:(l,a)=>6+3*l+a*.4,cyclone:(l,a)=>a*(.9+.25*l),smite:(l,a)=>10+4*l+a*.7,bloodrite:(l,a)=>a*(.8+.2*l),voidrift:(l,a)=>18+7*l+a,chaosbolt:(l,a)=>8+3*l+a*.5};
function skRange(id,l){const f=SKDM[id]||(AWK[id]&&AWK[id].dm);if(!f||!P)return'';const prev=castingId,pc=P.combo;castingId=id;P.combo=0;const v=f(l,S().atk)*spellMul();castingId=prev;P.combo=pc;return rng(v);}
const STATK=[['atk','공격력',v=>v],['def','방어력',v=>v],['maxHp','최대 HP',v=>v],['maxMp','최대 MP',v=>v],['crit','치명',v=>Math.round(v*100)+'%'],['evade','회피',v=>Math.round(v*100)+'%'],['leech','흡혈',v=>Math.round(v*100)+'%'],['critM','치명 피해',v=>'×'+v.toFixed(1)]];
function cardPreview(id){if(!P)return'';const c=CARDS[id],cur=P.ups[id]||0,nx=cur+(isCrit(id)?2:1),a=S();P.ups[id]=nx;recalcRes();const b=S();const rNext=c.skill?skRange(id,nx):'';if(cur)P.ups[id]=cur;else delete P.ups[id];recalcRes();const rNow=c.skill&&cur?skRange(id,cur):'';
 const out=[];if(rNext)out.push(`<span class="dmg">피해 ${rNow?`${rNow} <i>→</i> `:''}<b>${rNext}</b></span>`);
 for(const[k,n,f]of STATK){if(Math.abs(b[k]-a[k])>1e-9)out.push(`<span>${n} ${f(a[k])} <i>→</i> <b>${f(b[k])}</b></span>`);}
 return out.length?`<div class="dif">${out.join('')}</div>`:'';}
let lastSt=null;const stFlash={};
/* ================= 카드 ================= */
const LOCKED_CARDS=new Set(CT.SHOP_CARDS?CT.SHOP_CARDS.map(x=>x.id):[]);
const cardAvail=id=>!LOCKED_CARDS.has(id)||!!(META.shop&&META.shop['card_'+id]);
function pool(onlySkills){const out=[];for(const id in CARDS){const c=CARDS[id],cur=P.ups[id]||0;if(cur>=c.max)continue;if(c.req&&!c.req())continue;if(c.skill&&!c.combo&&!cur&&P.skills.length>=SLOTS)continue;if(c.hs&&!(P.hid&&P.hid[c.hs]))continue;if(!cardAvail(id))continue;if(!cardLockOK(id))continue;if(c.ess)continue;if(c.uq&&!uqOK(id))continue;
  if(onlySkills&&(!c.skill||c.combo||cur||c.r>1))continue;let w=c.c==='synergy'?1.8:c.c==='combo'?3:c.uq?BAL.uq.w:c.sh?BAL.shared.w:1;if(c.skill&&cur)w*=1.25;{const ss=CARD_SCH[id]||[];const best=ss.length?Math.max(...ss.map(rc)):0;if(best>0)w*=1.2+.12*Math.min(best,10);if(c.hs)w*=1.6;if(ss.some(x=>schKind(x)==='el'))w*=BAL.rider.elemW;if(P.bless&&ss.some(x=>P.bless.includes(x)))w*=1.3;if(P.guides&&floor<=BAL.shop.guideTo&&ss.some(x=>P.guides.includes(x)))w*=BAL.shop.guideW;}out.push({id,w,r:c.r});}return out;}
function roll(n,onlySkills,lucky){const p=pool(onlySkills),res=[];const rw=onlySkills?[3,2,0,0]:rarWeights().map((w,i)=>lucky&&i>=1?w*(1+.6*lucky):w);
 while(res.length<n&&p.length){const tier=wpick(rw);let cand=p.filter(x=>x.r===tier);for(let d=1;!cand.length&&d<4;d++){cand=p.filter(x=>x.r===tier-d);if(!cand.length)cand=p.filter(x=>x.r===tier+d);}
  const c=cand[wpick(cand.map(x=>x.w))];res.push(c.id);p.splice(p.indexOf(c),1);}
 /* 고를 카드가 모자라면 정수 카드로 채움 (시작 선택 제외) */
 if(!onlySkills)for(const e of ESS_IDS){if(res.length>=n)break;res.push(e);}return res;}
function schTags(id){const ss=CARD_SCH[id]||[];if(!ss.length)return'';const d=isCrit(id)?2:1;return`<div class="schs">${ss.map(sc=>{const n=rc(sc),up=tierOf(n+d)>tierOf(n);return`<span class="sch${up?' up':''}" style="--c:${SCH[sc].c}">${emb(sc,"schi")}${esc(SCH[sc].n)} ${n}→${n+d}${up?` · 공명 ${CT.TIER_NAME[tierOf(n+d)]}`:''}</span>`;}).join('')}</div>`;}
function bindPicks(fn){const bs=[...$('mbox').querySelectorAll('.pick')];bs.forEach(b=>b.onclick=()=>{if(isMobile()&&bs.length>1){if(!b.classList.contains('ex')){bs.forEach(o=>o.classList.remove('ex'));b.classList.add('ex');b._t=performance.now();b.scrollIntoView({block:'nearest',behavior:'smooth'});return;}if(performance.now()-(b._t||0)<280)return;}fn(b.dataset.id);});if(isMobile()&&bs.length>1)$('mbox').querySelector('.cards').classList.add('cmp');}
/* 크리티컬 카드: 같은 카드가 낮은 확률로 2단계 한 번에 (BAL.critCard). 이번 선택지에만 유효(P.critC) */
const isCrit=id=>!!(P&&P.critC&&P.critC.includes(id));
function critRoll(ids,src){const C=BAL.critCard;P.critC=[];if(src==='start')return;for(const id of ids){const c=CARDS[id];if(!c||c.ess||(P.ups[id]||0)+2>c.max)continue;if(Math.random()<C.p+C.luck*luckN())P.critC.push(id);}}
const critTag=id=>isCrit(id)?`<span class="crt">치명 · 2단계</span>`:'';
function cardMob(id,c,cur){const nx=cur+(isCrit(id)?2:1),lv=c.skill?(cur?`Lv ${cur} → <b>${nx}</b>`:(nx>1?`<b>새로 배움 · Lv ${nx}</b>`:'<b>새로 배움</b>')):(cur?`×${cur} → <b>×${nx}</b>`:`<b>×${nx}</b>`);
 const rng=c.skill?skRange(id,nx):'',pv=cardPreview(id).replace(/<span class="dmg">.*?<\/span>/,'');
 return`<button class="pick mk r${c.r}${isCrit(id)?' crit':''}" data-id="${id}" style="--rc:${RAR[c.r].c}"><div class="mh">${glyph(id)}<div class="mt"><div class="nm">${esc(c.n)}${isCrit(id)?'<span class="crt i">치명 · 2단계</span>':''}</div><div class="mm"><span class="rar">${RAR[c.r].n}</span><span class="cat">${CATN[c.c]}</span><span class="lv">${lv}</span></div></div>${rng?`<div class="mv"><small>피해</small><b>${rng}</b></div>`:''}</div>${schTags(id)}${pv.replace('class="dif"','class="dif mdf"')}<div class="ds">${esc(c.d(nx))}</div>${c.combo?`<div class="req">연계: ${SK[id].req.map(x=>esc(SK[x].n)).join(' + ')}</div>`:''}<span class="mhint">자세히</span></button>`;}
function cardHTML(id,i){const c=CARDS[id],cur=P.ups[id]||0,nx=cur+(isCrit(id)?2:1);
 if(isMobile())return cardMob(id,c,cur);
 return`<button class="pick r${c.r}${isCrit(id)?' crit':''}" data-id="${id}">${critTag(id)}${i!=null?`<kbd>${i+1}</kbd>`:''}<div class="top">${glyph(id)}<span class="rar">${RAR[c.r].n}</span><span class="cat">${CATN[c.c]}</span></div>${schTags(id)}<div class="nm">${esc(c.n)}</div><div class="lv">${c.skill?(cur?`Lv ${cur} → <b>Lv ${nx}</b>`:(nx>1?`<b>새로 배움 · Lv ${nx}</b>`:'<b>새로 배움</b>')):(cur?`×${cur} → <b>×${nx}</b>`:`<b>×${nx}</b>`)}</div><div class="ds">${esc(c.d(nx))}</div>${cardPreview(id)}${c.combo?`<div class="req">연계: ${SK[id].req.map(x=>esc(SK[x].n)).join(' + ')}</div>`:''}</button>`;}
function openModal(html,mk,opt){modalOpen=true;$('mbox').innerHTML=(opt&&opt.back&&mk&&mk.esc?`<button class="mback" id="mBack">← 뒤로 <kbd>Esc</kbd></button>`:'')+html;$('modal').classList.add('on');MK=mk||{};hideTip();$('side').classList.remove('open');;const mb=$('mBack');if(mb)mb.onclick=()=>MK.esc&&MK.esc();}
function closeModal(){$('modal').classList.remove('on');modalOpen=false;MK={};curOpen=null;if(P)P.critC=null;updateUI();saveGame();setTimeout(openNext,140);}
let chestHold=0,holdUntil=0,holdFor=null;
/* 화면에 남은 연출 시간(초): 큰 스킬로 처치했을 때 연출을 본 뒤 레벨업·카드 창을 연다 */
function fxLeft(){let m=0;for(const f of fx){if(f.type==='crack'||f.type==='light'||f.type==='lvup')continue;m=Math.max(m,Math.max(0,f.delay||0)+f.life);}for(const p of projs)m=Math.max(m,Math.max(0,p.delay||0)+p.dur-p.t);return Math.min(m,BAL.modalHold.max)+(slowMo>0?slowMo:0);}
function openNext(){if(modalOpen||dead||!pending.length)return;
 if(holdFor!==pending[0]){holdFor=pending[0];const s=fxLeft();holdUntil=s>BAL.modalHold.min?performance.now()+s*1000:0;}
 if(performance.now()<holdUntil){setTimeout(openNext,holdUntil-performance.now()+10);return;}
 holdFor=null;holdUntil=0;
 /* 상자 열림 모션을 보여 준 뒤 카드 창 */if(pending[0]==='chest'&&performance.now()<chestHold){setTimeout(openNext,chestHold-performance.now()+10);return;}
 const p=pending.shift();curOpen=p;
 if(typeof p==='string')showChoice(p);
 else if(p.t==='combo'){if(P.ups[p.id])openNext();else showCombo(p.id);}
 else if(p.t==='promo'){showPromo(p);}
 else if(p.t==='bless'){showBless();}
 else if(p.t==='wpick'){showWpick();}
 else if(p.t==='note'){showNote(p);}
 else if(p.t==='relic'){showRelicPick();}
 else if(p.t==='branch'){if(P.ups[p.id]>=p.lv&&P.skills.includes(p.id)&&!brOf(p.id,p.lv))showBranch(p);else openNext();}
 else if(p.t==='stash'){showStashPick();}
 else if(p.t==='weapon'){if(items.includes(p.it)&&p.it.x===P.x&&p.it.y===P.y)showWeapon(p.it);else openNext();}}
/* 이스터에그 쪽지·흔적: 읽고 닫는 작은 창 */
function showNote(p){const done=()=>closeModal();sfx('card');
 const E=p.egg&&(CT.EGG||{})[p.egg],M=p.memo&&(CT.BOSS_MEMO||{})[p.memo];
 const body=E?`<h2>${esc(E.n)}</h2><p class="notep">${esc(E.t)}</p><p class="sub">${E.npc?'말을 마치고 어둠 속으로 사라졌다':'조사했다'} — <b>${esc(E.got)}</b></p>`
  :M?`<h2>${esc(M.n)}</h2><p class="notep">${esc(M.t)}</p><p class="sub">이 구간의 주인 — ${esc(nextBoss().n)}${M.hint?` · ${esc(M.hint)}`:''}</p>`
  :p.grave?`<h2>이전 도전의 흔적</h2><p class="sub">B${floor}에서 ${p.grave.c?esc(p.grave.c)+'에게 ':''}쓰러진 ${esc(p.grave.job||'모험가')}${p.grave.lv?' (레벨 '+p.grave.lv+')':''}의 자리다. 낯익은 장비가 흩어져 있다.</p><p class="notep">남은 것을 챙겼다 — <b>${esc(p.got||'')}</b></p>`
  :`<h2>낡은 쪽지</h2><p class="notep">${esc(((CT.NOTES||[])[p.i]||{}).t||'')}</p><p class="sub">${((CT.NOTES||[])[p.i]||{}).hint?'누군가 남긴 조언이다.':'누군가 남긴 기록이다.'} 쪽지 ${Object.keys(META.found).filter(k=>k.startsWith('note_')).length}/${(CT.NOTES||[]).length}</p>`;
 openModal(body+`<div class="mrow"><button class="btn pri" id="nOk">닫기 (Enter)</button></div>`,{esc:done,enter:done});$('nOk').onclick=done;}
/* 인도서: 시작 선택지에 그 계열 카드 1장 보장 */
function guideStart(ids){let slot=ids.length-1;for(const g of P.guides||[]){if(slot<0)break;if(ids.some(id=>(CARD_SCH[id]||[]).includes(g)))continue;const c=pool(true).filter(x=>(CARD_SCH[x.id]||[]).includes(g)&&!ids.includes(x.id));if(c.length)ids[slot--]=pick(c).id;}return ids;}
function showChoice(src,keep){const dz=hasR('dice')?1:0;let ids=src==='start'?guideStart(roll((META.perks.deep10?4:3)+dz,true)):roll(3+dz,false,src==='chest'?P.chestLuck:0);if(src==='chest')relicDrop('chest');if(!ids.length){openNext();return;}
 if(src==='level'&&P.lucky){const leg=pool(false).filter(x=>x.r===3&&!ids.includes(x.id));if(leg.length){ids[0]=pick(leg).id;P.lucky=0;}}
 critRoll(ids,src);
 const bst=Math.max(...ids.map(i=>CARDS[i].r));sfx(bst>=1?'r'+bst:'card');if(P.critC.length)setTimeout(()=>sfx('combo'),180);
 const title=src==='start'?'시작 스킬':src==='level'?`레벨 ${P.lv}`:'보물상자';
 const rr=P.rerolls>0?`<button class="btn" id="rerollC">다시 뽑기 · ${P.rerolls}회 (R)</button>`:'';
 openModal(`<h2>${title}</h2><div class="cards">${ids.map((id,i)=>cardHTML(id,i)).join('')}</div><div class="mrow">${rr}${src==='start'?'':'<button class="btn" id="skipC">건너뛰기 · HP 20% (Esc)</button>'}</div>`,
  {num:ids.map(id=>()=>takeCard(id)),esc:src==='start'?null:()=>{healP(Math.round(S().maxHp*.2));closeModal();},r:P.rerolls>0?()=>{P.rerolls--;sfx('card');showChoice(src);}:null});
 bindPicks(takeCard);
 const sk=$('skipC');if(sk)sk.onclick=MK.esc;const rb=$('rerollC');if(rb)rb.onclick=MK.r;}
function showWpick(){const types=Object.keys(WT),r=META.perks.smith?1:0;
 openModal(`<h2>무기 선택</h2><div class="wpk">${types.map((t,i)=>`<button class="wp" data-t="${t}"><kbd>${i+1}</kbd><img src="${wIcon(t)}" alt=""><b>${esc(WT[t].n)}</b><small>${esc(WT[t].d)}</small></button>`).join('')}</div><div class="mrow"><button class="btn" id="wpSkip">검 유지 (Esc)</button></div>`,
  {num:types.map(t=>()=>pickW(t)),esc:()=>closeModal()});
 const pickW=t=>{equipWeapon(makeWeapon(t,r,true),true);log(`${P.weapon.name} 장착`,'good');closeModal();};
 $('mbox').querySelectorAll('.wp').forEach(b=>b.onclick=()=>pickW(b.dataset.t));$('wpSkip').onclick=()=>closeModal();}
function showBless(){const L=id=>META.shop[id]||0,own=(CT.SHOP||[]).filter(x=>x.cat==='bless'&&L(x.id)),slots=perkCount()>=7?2:1;const sel=new Set();
 const draw=()=>{openModal(`<h2>가호 선택</h2><p class="sub">${slots}개 장착 · 시작 카드 1장 + 그 계열 카드 등장 증가</p><div class="bless">${own.map((b,i)=>`<button class="bl${sel.has(b.s)?' on':''}" data-s="${b.s}" style="--c:${SCH[b.s].c}">${emb(b.s,'ble')}<b>${esc(SCH[b.s].n)}의 가호</b><small>${esc(CARDS[b.card].n)}</small><kbd>${i+1}</kbd></button>`).join('')}</div><div class="mrow"><button class="btn" id="blSkip">가호 없이 (Esc)</button><button class="btn pri" id="blGo">${sel.size?'장착':'선택하세요'} (Enter)</button></div>`,
   {num:own.map(b=>()=>toggle(b.s)),esc:()=>done([]),enter:()=>done([...sel])});
  $('mbox').querySelectorAll('.bl').forEach(el=>el.onclick=()=>toggle(el.dataset.s));$('blSkip').onclick=()=>done([]);$('blGo').onclick=()=>done([...sel]);};
 const toggle=sc=>{if(sel.has(sc))sel.delete(sc);else{if(sel.size>=slots)sel.delete([...sel][0]);sel.add(sc);}draw();};
 const done=list=>{P.bless=list;for(const sc of list){const b=own.find(x=>x.s===sc);P.ups[b.card]=(P.ups[b.card]||0)+1;if(b.card==='vit')P.hp+=15;log(`${SCH[sc].n}의 가호 — ${CARDS[b.card].n}`,'gold');}checkJobs(true);closeModal();};
 draw();}
function showCombo(id){const s=SK[id];sfx('r3');flash('#ffd36a',.3);
 openModal(`<h2 class="gold">연계 스킬 해금!</h2><p class="sub">${s.req.map(x=>esc(SK[x].n)).join(' + ')}</p><div class="cards one">${cardHTML(id,0)}</div><div class="mrow"><button class="btn" id="laterC">나중에 (Esc)</button><button class="btn pri" id="takeC">배우기 (Enter)</button></div>`,
  {enter:()=>takeCard(id),num:[()=>takeCard(id)],esc:()=>closeModal()});
 $('mbox').querySelector('.pick').onclick=()=>takeCard(id);$('takeC').onclick=MK.enter;$('laterC').onclick=MK.esc;}
function takeCard(id){const c=CARDS[id];if(c.skill&&!P.skills.includes(id)&&P.skills.length>=SLOTS){showReplace(id);return;}applyCard(id);}
function showReplace(id){openModal(`<h2>스킬 칸이 가득 찼습니다</h2><p class="sub"><b>${esc(SK[id].n)}</b>을(를) 배우려면 교체할 스킬을 고르세요. 교체한 스킬은 레벨이 사라집니다.</p><div class="rlist">${P.skills.map((s,i)=>`<button class="pick r${SK[s].r}" data-s="${s}"><kbd>${i+1}</kbd><div class="top">${glyph(s)}<span class="rar">${RAR[SK[s].r].n}</span></div><div class="nm">${esc(SK[s].n)}</div><div class="lv">Lv ${P.ups[s]}</div></button>`).join('')}</div><div class="mrow"><button class="btn" id="cancelR">배우지 않기 (Esc)</button></div>`,
  {num:P.skills.map(s=>()=>doReplace(s,id)),esc:()=>closeModal()});
 $('mbox').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>doReplace(b.dataset.s,id));$('cancelR').onclick=MK.esc;}
function doReplace(old,id){P.skills.splice(P.skills.indexOf(old),1);delete P.ups[old];if(P.br)delete P.br[old];recalcRes();delete P.cds[old];if(P.lastSkill===old)P.lastSkill=null;log(`${SK[old].n}을(를) 잊었다`,'dim');applyCard(id);}
function applyCard(id){const c=CARDS[id],n=isCrit(id)?2:1;P.critC=null;for(let i=0;i<n;i++){P.ups[id]=(P.ups[id]||0)+1;lockOn(id);sharedTake(id);brCheck(id);}if(n>1){ft(P.x,P.y,'치명 카드 · 2단계','#ffd36a',true);banner('치명 카드',`${c.n} 2단계`,'#ffd36a');}
 if(c.skill&&!P.skills.includes(id))P.skills.push(id);
 if(id==='vit')P.hp+=15*n;if(id==='titan')P.hp+=30*n;if(id==='mind')P.mp+=10*n;if(id==='tremor')P.hp+=8*n;checkJobs();
 log(`${c.n} ${c.skill?'Lv '+P.ups[id]:'×'+P.ups[id]}`,c.r>=2?'gold':'good');sfx(c.r>=1?'r'+c.r:'card');
 for(const k of COMBOS){if(!P.notified[k]&&!P.ups[k]&&cardAvail(k)&&SK[k].req.every(x=>P.skills.includes(x))){P.notified[k]=true;pending.unshift({t:'combo',id:k});log(`연계 스킬 해금: ${SK[k].n}`,'gold');banner('연계 해금',SK[k].n,'#ffb43a');}}
 closeModal();}
function showWeapon(it){const nw=it.w,k=wSlotOf(nw),cur=P[k]||null,diff=nw.atk-(cur?cur.atk:0);sfx(nw.r>=2?'r'+Math.min(3,nw.r-1):'pick');
 const hid=w=>w.curse&&w.cHid;const card=(w,label,isNew)=>w?`<div class="wcard wr${hid(w)?0:w.r}${isNew?' new':''}${w.curse&&!w.pure&&!hid(w)?' cursed':''}"><div class="k">${label}</div><div class="h"><img src="${wIcon(w.type)}" alt=""><div><div class="nm">${hid(w)?'정체 불명의 '+WT[w.type].n:esc(w.name)}</div><div class="k">${hid(w)?'?':WRAR[w.r].n} · ${WT[w.type].n} · ${wCls(w.type)==='ranged'?'원거리':'근접'}</div></div></div><ul>${wLines(w).map((s,i)=>`<li${hid(w)?' class="cu"':i>=2+w.aff.length+(w.curse?1:0)?' class="sp"':w.curse&&i===0?' class="cu"':''}>${!hid(w)&&i>=2+w.aff.length+(w.curse?1:0)?'★ ':''}${w.curse&&!hid(w)&&i===0&&GI('curse',w.curse)?`<img class="cuic" src="${GI('curse',w.curse)}" alt="">`:''}${esc(s)}${i===(w.curse&&!hid(w)?1:0)&&isNew&&!hid(w)?` <span class="${diff>=0?'up':'dn'}">${diff>=0?'▲':'▼'}${Math.abs(diff)}</span>`:''}</li>`).join('')}</ul></div>`
  :`<div class="wcard wr0"><div class="k">${label}</div><div class="h"><div><div class="nm">빈 칸</div><div class="k">${k==='wR'?'원거리':'근접'} 칸이 비어 있습니다</div></div></div></div>`;
 openModal(`<h2${nw.r>=4?' class="gold"':''}>무기 발견</h2><p class="sub">${k==='wR'?'원거리':'근접'} 칸 무기와 비교합니다. 근접 1개 + 원거리 1개를 들고 무기 바꾸기(${isMobile()?'⇄ 버튼':'Tab'})로 전환합니다.</p><div class="cmp">${card(cur,k==='wR'?'지금 원거리':'지금 근접',false)}${card(nw,'발견한 무기',true)}</div>${boundSlot(k)?`<p class="sub cu">속박의 저주 — 지금 ${k==='wR'?'원거리':'근접'} 무기는 다음 보스를 쓰러뜨리기 전까지 바꿀 수 없다.</p>`:''}<div class="mrow"><button class="btn" id="leaveW">두고 가기 (Esc)</button>${nw.r>=4&&!nw.curse?`<button class="btn" id="vaultW">보관함에 넣기 (${stash().vault.length}/${stash().cap})</button>`:''}<button class="btn pri" id="equipW"${boundSlot(k)?' disabled':''}>장착 (Enter)</button></div>`,
  {enter:()=>{if(boundSlot(k)){sfx('deny');return;}const old=equipWeapon(nw,false);curseReveal(nw);if(old)it.w=old;else items.splice(items.indexOf(it),1);if(nw.r>=4)earnPerk('smith');log(`${nw.name} 장착 (${k==='wR'?'원거리':'근접'} 칸)`,nw.r>=2?'gold':'good');sfx('equip');burst(P.x,P.y,WRAR[nw.r].c,16,3,1);closeModal();},esc:()=>closeModal()});
 $('equipW').onclick=MK.enter;$('leaveW').onclick=MK.esc;if($('vaultW'))$('vaultW').onclick=()=>{if(vaultPut(nw)){items.splice(items.indexOf(it),1);log(`「${nw.name}」 보관함에 넣었다 — 다음 도전부터 꺼낼 수 있다`,'gold');sfx('equip');closeModal();}else{sfx('deny');log('보관함이 가득 찼다 — 타이틀 보관함에서 칸을 늘릴 수 있다','dim');}};}

/* ================= 안내 ================= */
function helpMobile(){const d=document.createElement('div');d.innerHTML=HELP_HTML();d.querySelector('.keys').outerHTML='';let h=`<details class="hacc" open><summary>터치 조작</summary>${TOUCH_HELP}</details>`;
 d.querySelectorAll('.hsec').forEach(sec=>{let body='',n=sec.nextElementSibling;while(n&&!n.classList.contains('hsec')){body+=n.outerHTML;n=n.nextElementSibling;}h+=`<details class="hacc"><summary>${sec.innerHTML}</summary>${body}</details>`;});return h;}
const TOUCH_HELP=`<div class="tkeys"><div><b>화면 탭</b><span>옆 칸은 이동·공격, 먼 칸은 그곳까지 자동 이동(적이 보이면 멈춤)</span></div><div><b>길게 누르기</b><span>적·칸·스킬·카드 정보 보기</span></div><div><b>끌기(조이스틱)</b><span>화면을 누른 채 끌면 그 방향으로 계속 이동 · 적 쪽이면 근접 공격. 설정에서 끌 수 있음</span></div><div><b>공격 버튼</b><span>근접 무기는 붙은 적을, 원거리 무기는 사격</span></div><div><b>스킬 칸</b><span>가장 가까운 적에게 자동 조준</span></div><div><b>대기·탐색</b><span>한 걸음 쉬고 주변 2칸 함정 탐색</span></div><div><b>자동 탐색</b><span>안 가본 곳으로 이동, 적이 보이면 멈춤</span></div><div><b>책 아이콘</b><span>능력치 · 장비 · 계열 공명 · 기록</span></div><div><b>≡ 메뉴</b><span>설정 · 설명집 · 도감 · 메인 화면</span></div></div>`;
const HELP_HTML=()=>`<div class="keys"><kbd>방향키 / WASD</kbd><span>이동 · 적 쪽으로 이동하면 근접 공격 (모바일: 화면 끌기·탭)</span><kbd>1 – 6</kbd><span>스킬 · 가장 가까운 적 자동 조준</span><kbd>F</kbd><span>사격 · 활·지팡이 장착 시</span><kbd>Space</kbd><span>대기 + 주변 2칸 함정 탐색</span><kbd>X · 먼 칸 탭</kbd><span>자동 탐색 · 그 칸까지 자동 이동 (적이 보이면 멈춤)</span><kbd>7</kbd><span>각성 스킬 (주 계열 III단계)</span><kbd>R</kbd><span>카드 다시 뽑기 (상점 강화)</span><kbd>C</kbd><span>도감</span><kbd>M</kbd><span>전체 소리 켬/끔 (음량은 상단 「설정」)</span><kbd>Q / E · Enter</kbd><span>회복약 / 마나약 · 계단 내려가기</span></div>
<div class="hsec">계열 공명 · 직업</div><div class="legend wide"><div><span>카드마다 계열이 있습니다. 같은 계열을 <b>2·4·7·10장</b> 모으면 공명 I~IV단계</span></div><div><span>단계마다 계열 효과 2종 + 그 계열 스킬 위력 +12%</span></div><div><span>가장 깊은 계열이 직업이 되고, 단계가 오르면 승급 (최대 HP +6)</span></div><div><span>IV단계 = 마스터 고유 효과. 특정 계열 조합은 <b>히든 직업</b>, 조건을 채우면 <b>히든 계열</b></span></div></div><div class="hsec">회복 규칙</div><div class="legend"><div>재생 카드는 <b>전투 중</b>에만, 층마다 정해진 양까지만 회복</div><div>MP 자연 회복도 층마다 최대 MP의 120%까지</div><div>보호막은 최대 HP의 60%까지, 매 걸음 8%씩 줄어듦</div><div>빙결·기절 후 3걸음 면역 — 무한 빙결 불가</div></div>
<div class="hsec">상태이상 · 원소 반응</div><div class="legend">${Object.keys(STC).map(k=>`<div><span class="dot" style="background:${STC[k]}"></span><span><b>${STN[k]}</b> ${{burn:'매 걸음 스택만큼 피해',poison:'매 걸음 스택만큼, 천천히 감소',chill:'3스택이면 빙결',bleed:'움직일 때마다 피해',shock:'받는 피해 스택당 +8%'}[k]}</span></div>`).join('')}<div><b>증발</b>&nbsp;화상+냉기 → 큰 폭발</div><div><b>점화</b>&nbsp;독 3+에 화상 → 주변 폭발</div><div><b>초전도</b>&nbsp;빙결에 감전 → 빙결 연장</div><div><b>부식</b>&nbsp;독 3+에 감전 → 방어 -2</div><div><b>스킬 연계</b>&nbsp;다른 스킬을 2걸음 안에 이어 쓰면 단계당 +15%</div></div>
<div class="hsec">함정 · 지형</div><div class="legend">${Object.values(TRAPS).map(t=>`<div><b>${t.n}</b>&nbsp;${t.d}</div>`).join('')}${['lava','mire','frost'].map(k=>`<div><b>${HAZ[k].n}</b>&nbsp;${HAZ[k].d}</div>`).join('')}</div>
<div class="hsec">몬스터 특성</div><div class="legend">${Object.values(TR).map(t=>`<div><span class="dot" style="background:${t.c}"></span><b>${t.n}</b>&nbsp;${t.d}</div>`).join('')}</div>
<div class="hsec">만난 몬스터 ${seenFoes.size?'':'<small style="font-size:12px;color:var(--muted)">— 아직 없음</small>'}</div><div class="legend">${[...seenFoes].map(k=>{const b=k.startsWith('B:')?[...BOSSES,...BOSSES2].find(x=>'B:'+x.spr===k):null,d=b||EN[k];return d?`<div><img src="${sIcon(b?b.spr:k)}" alt=""><span><b>${esc(d.n)}</b>&nbsp;${esc(d.d)}</span></div>`:'';}).join('')}</div>`;

