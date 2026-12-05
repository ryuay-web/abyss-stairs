/* 심연의 계단 — 저주 무기 12종 · 정화의 샘 · 보관함·계승 무기 (8단계)
 * 저주: 무기 생성 때 확률로 붙음(등급 +1). 줍기 전엔 정체 불명, 장착하면 드러남. 근접·원거리 칸 어느 쪽에 있어도 효과.
 *  장점 배율 cBen, 저주 배율 cPen: 정화(샘) → 장점 50%·저주 0 / 봉인 사슬 → 저주 50% / 심연과의 계약 → 저주 0 / 저주 층 → 저주 ×1.5
 * 보관함(META.stash): vault = 전설·신화 무기(기본 10칸, 칸마다 심연석 100·200·300…), heir = 계승 무기(계열 III + 보스 처치 시 새겨짐, 제한 없음)
 *  도전 시작 때 1개를 꺼내 들고 시작(보관함에서 빠짐), 그 도전 심연석 -20%.
 * 수치 BAL.curse · BAL.stash, 이름 CT.CURSES · CT.HEIRS
 */
const CURSEK=()=>Object.keys(CT.CURSES||{});
const myCurses=()=>[P&&P.wM,P&&P.wR].filter(w=>w&&w.curse);
function cBen(id){let v=0;for(const w of myCurses())if(w.curse===id)v=Math.max(v,w.pure?BAL.curse.pure:1);return v;}
function cPen(id){if(hasR('abysspact'))return 0;let v=0;for(const w of myCurses())if(w.curse===id&&!w.pure)v=1;if(!v)return 0;return v*(hasR('sealchain')?.5:1)*(hasLaw('cursefl')?BAL.curse.cursefl:1);}
const CV=id=>BAL.curse[id]||[];
/* 무기 생성 때 저주 */
function curseRoll(){if(floor<BAL.curse.from&&!hasLaw('cursedfl')&&!hasLaw('cursefl'))return null;const r=hasLaw('cursefl')?1:hasLaw('cursedfl')?BAL.curse.lawRate:BAL.curse.rate;return Math.random()<r?pick(CURSEK()):null;}
function curseApply(w,id){w.curse=id;w.cHid=true;w.r=Math.min(5,w.r+1);if(id==='bind')w.atk=Math.round(w.atk*1.15);if(id==='unluck')for(const a of w.aff)a.v=Math.round(a.v*CV('unluck')[0]*10)/10;return w;}
const curseLine=w=>{const c=(CT.CURSES||{})[w.curse];return c?`저주 「${c.n}」${w.pure?' (정화됨)':''}: ${c.up}${w.pure?' (절반)':''} / ${w.pure?'저주 없음':c.dn}`:'';};
/* 능력치 */
function curseStat(s){if(!myCurses().length)return s;let b,p;
 if((b=cBen('hunger')))s.atk=Math.round(s.atk*(1+CV('hunger')[0]*b));if((p=cPen('hunger')))s.maxHp=Math.round(s.maxHp*(1-CV('hunger')[1]*p));
 if((b=cBen('price')))s.crit+=CV('price')[0]*b;
 if((b=cBen('blind')))s.critM+=CV('blind')[0]*b;
 if((b=cBen('bleedc')))s.leech+=CV('bleedc')[0]*b;
 if((b=cBen('silence')))s.atk=Math.round(s.atk*(1+CV('silence')[0]*b));
 return s;}
const curseDmg=()=>1+CV('thirst')[0]*cBen('thirst');
const curseTaken=()=>1+CV('greed')[1]*cPen('greed');
const curseSpell=()=>1+CV('forget')[0]*cBen('forget');
const curseCost=()=>1+CV('silence')[1]*cPen('silence');
const curseHeal=()=>1-CV('coldblood')[1]*cPen('coldblood');
const curseXp=()=>1+CV('noise')[0]*cBen('noise');
const curseStone=()=>1+CV('greed')[0]*cBen('greed');
const curseFov=()=>Math.round(CV('blind')[1]*cPen('blind'));
const cursePotOK=()=>cPen('thirst')<=0;
const curseElem=()=>cBen('coldblood')>0?1:0;
/* 걸음마다: 피의 대가 */
function curseUpkeep(){const p=cPen('price');if(p>0&&inCombat()){const d=Math.max(1,Math.round(CV('price')[1]*p));P.hp-=d;ft(P.x,P.y,'-'+d,'#b02a3a');if(P.hp<=0)die('피의 대가');}}
/* 층 진입 */
function curseFloor(){if(cPen('forget')>0)P.mp=0;const p=cPen('bleedc');if(p>0)addPSt('bleed',Math.round(CV('bleedc')[1]*p));}
/* 층 생성: 소음·불운 */
function curseGen(ctx){if(cPen('noise')>0)for(const e of enemies)if(e.ai!=='mimic'&&e.ai!=='statue')e.dormant=false;
 const p=cPen('unluck');if(p>0){const n=Math.round(CV('unluck')[1]*p);for(let i=0;i<n;i++){const q=ctx.free(pick(ctx.others));if(q&&!ctx.inStart(q.x,q.y))traps.push({x:q.x,y:q.y,type:'spike',hidden:true,cd:0,hot:false,fx:0});}}}
const trapSenseOK=()=>cPen('unluck')<=0;
/* 속박: 이 칸 교체 불가 */
const boundSlot=k=>{const w=P[k];return!!(w&&w.curse==='bind'&&!w.pure&&!hasR('abysspact'));};
/* 장착 직후 드러남 */
function curseReveal(w){if(!w||!w.curse||!w.cHid)return;w.cHid=false;const c=CT.CURSES[w.curse];banner('저주받은 무기',`${w.name} — 「${c.n}」 ${c.up} / ${c.dn}`,'#d0304a',GI('curse',w.curse));log(`저주 「${c.n}」 — ${c.up} / ${c.dn}`,'warn');sfx('trap');flash('#80102a',.3);}
/* 보스 처치: 속박 해제 · 저주 무기 보너스 */
function curseOnBoss(){let any=false;for(const w of myCurses()){if(w.curse==='bind'&&!w.pure){w.pure=1;log(`속박이 풀렸다 — ${w.name}`,'good');}any=true;}if(any&&P.weapon&&P.weapon.curse)gainStone(BAL.curse.stone,'curse');}
/* 정화의 샘 */
/* 정화의 샘: 정화되지 않은 저주(장점은 절반 남음)와 내 상태이상(화상·독·출혈·냉기)을 함께 씻음. 씻을 것이 없으면 샘이 그대로 남음 */
const PST_K=['burn','poison','bleed','chill'];
const springNeed=()=>myCurses().some(w=>!w.pure)||PST_K.some(k=>P.pst&&P.pst[k]>0);
function springUse(it){const cs=myCurses().filter(w=>!w.pure),st=PST_K.filter(k=>P.pst&&P.pst[k]>0);if(!cs.length&&!st.length){if(!it.told){it.told=1;log('샘물이 맑다. 지금은 씻어 낼 것이 없다.','dim');}return false;}
 for(const w of cs){w.pure=1;w.cHid=false;}for(const k of st)P.pst[k]=0;if(st.length){P.pst.pT=0;ft(P.x,P.y,'정화','#9fe6ff');log(`샘물에 ${st.map(k=>({burn:'화상',poison:'독',bleed:'출혈',chill:'냉기'})[k]).join('·')}이(가) 씻겨 나갔다`,'good');}
 metaFind('egg_spring');sfx('level');lightAt(P.x,P.y,3,'#9fe6ff',.7);burst(P.x,P.y,'#bff4ff',20,3,1);if(cs.length)pending.push({t:'note',egg:'spring'});return true;}

/* ---------- 보관함 · 계승 ---------- */
const stash=()=>META.stash||(META.stash={vault:[],heir:[],cap:10});
const vaultCost=()=>BAL.stash.slotCost*(stash().cap-BAL.stash.base+1);
function vaultPut(w){const S=stash();if(S.vault.length>=S.cap)return false;const c=JSON.parse(JSON.stringify(w));delete c.cHid;S.vault.push(c);saveMeta();return true;}
function vaultBuy(){const c=vaultCost();if(META.stone<c)return false;META.stone-=c;stash().cap++;saveMeta();sfx('level');return true;}
/* 계승 무기: 주 계열 III 이상으로 보스 처치 → 그 계열 계승 무기 (한 계열 1개) */
function heirCheck(){const p=primary();if(!p||rt(p)<3)return;const H=(CT.HEIRS||{})[p];if(!H)return;const S=stash();if(S.heir.some(w=>w.heir===p))return;
 const w=makeWeapon(H.type,3);w.name=H.n;w.heir=p;w.aff=w.aff.slice(0,2);S.heir.push(JSON.parse(JSON.stringify(w)));saveMeta();metaFind('heir_'+p);
 banner('계승 무기',`${H.n} — 보관함에 새겨졌다`,'#f2c14e');log(`계승 무기 「${H.n}」 — ${SCH[p].n} 계열 카드 +2장 취급 (빌드에 없으면 +1). 다음 도전부터 꺼낼 수 있다`,'gold');sfx('r3');}
/* 계승 효과: 그 계열 카드 수 +2 (그 계열이 원소·속성·히든으로 고정되지 않았으면 +1) */
function heirBonus(s){const w=P&&P.weapon;if(!w||!w.heir||w.heir!==s)return 0;return P.el===s||P.at===s||P.hs===s?BAL.stash.heirCards:Math.floor(BAL.stash.heirCards/2);}
/* 도전 시작: 보관함에서 1개 꺼내기 */
function showStashPick(){const S=stash(),all=[...S.heir.map((w,i)=>({w,src:'heir',i})),...S.vault.map((w,i)=>({w,src:'vault',i}))];if(!all.length){openNext();return;}
 const take=o=>{closeModal();const w=JSON.parse(JSON.stringify(o.w));if(o.src==='vault')S.vault.splice(o.i,1);saveMeta();equipWeapon(w,true);P.stashTax=1;log(`보관함에서 「${w.name}」을 꺼냈다 — 이번 도전 심연석 -20%`,'gold');sfx('equip');updateUI();};
 const skip=()=>closeModal();
 openModal(`<h2>보관함</h2><p class="sub">하나를 들고 시작할 수 있다. 꺼내면 이번 도전 심연석 -20%. 보관 무기는 꺼내면 보관함에서 빠지고, 계승 무기는 남는다.</p><div class="rlist">${all.map((o,i)=>`<button class="rpick" data-i="${i}" style="--rc:${o.src==='heir'?'#f2c14e':WRAR[o.w.r].c}"><kbd>${i+1}</kbd><img src="${wIcon(o.w.type)}" alt="" style="width:34px;height:34px;object-fit:contain"><div><small>${o.src==='heir'?'계승':WRAR[o.w.r].n} · ${esc(WT[o.w.type].n)}</small><b>${esc(o.w.name)}</b><span>${esc(wLines(o.w).slice(0,3).join(' · '))}</span></div></button>`).join('')}</div><div class="mrow"><button class="btn" id="stSkip">그냥 시작 (Esc)</button></div>`,
  {num:all.slice(0,9).map(o=>()=>take(o)),esc:skip});
 $('mbox').querySelectorAll('.rpick').forEach(b=>b.onclick=()=>take(all[+b.dataset.i]));$('stSkip').onclick=skip;}
/* 타이틀: 보관함 보기·확장 */
function showStash(back){const S=stash(),done=()=>{closeModal();if(back)setTimeout(back,160);};
 const paint=()=>{openModal(`<h2>보관함</h2><p class="sub">전설·신화 무기 ${S.vault.length}/${S.cap}칸 · 계승 무기 ${S.heir.length}개. 무기 발견 창에서 「보관함에 넣기」로 보관한다.</p>
  <div class="lab2">계승 무기</div><div class="rlist">${S.heir.map(w=>`<div class="rel" style="--rc:#f2c14e"><img src="${wIcon(w.type)}" alt="" style="width:26px;height:26px;object-fit:contain"><div><b>${esc(w.name)}</b><small>${esc(SCH[w.heir].n)} 계열 카드 +2장 취급 · 공격력 +${w.atk}</small></div></div>`).join('')||'<div class="dim">주 계열 III단계로 보스를 쓰러뜨리면 새겨진다</div>'}</div>
  <div class="lab2">보관 무기</div><div class="rlist">${S.vault.map((w,i)=>`<div class="rel" style="--rc:${WRAR[w.r].c}"><img src="${wIcon(w.type)}" alt="" style="width:26px;height:26px;object-fit:contain"><div><b>${esc(w.name)}</b><small>${WRAR[w.r].n} · ${esc(WT[w.type].n)} · 공격력 +${w.atk}</small></div><button class="btn sm" data-del="${i}">버리기</button></div>`).join('')||'<div class="dim">비어 있음</div>'}</div>
  <div class="mrow"><button class="btn" id="stExp">칸 늘리기 · ◆ ${vaultCost()}</button><button class="btn pri" id="stOk">닫기 (Esc)</button></div>`,{esc:done,enter:done});
  $('stOk').onclick=done;$('stExp').onclick=()=>{if(vaultBuy()){closeModal();setTimeout(paint,120);}else{sfx('deny');titleToast&&titleToast('심연석이 부족합니다');}};
  $('mbox').querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{const i=+b.dataset.del;if(b.dataset.sure){S.vault.splice(i,1);saveMeta();closeModal();setTimeout(paint,120);}else{b.dataset.sure=1;b.textContent='한 번 더 누르면 버림';}});};
 paint();}
