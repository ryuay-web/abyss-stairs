/* 영겁의 계단 — v12 B단계: 계열 고유 카드 24 (전직 카드)
 * - 계열 공명 II → 고유 카드 ①, III → ② 가 카드 풀에 들어옴. 승급 보상(3장)에 그 카드가 반드시 포함.
 * - 속성 카드는 '원소 상태가 걸린 적'에게만. 회복·MP는 기존 층 한도에서 차감, 보호막 상한 60%, 흡혈은 근접·사격만, 연쇄 발동 없음.
 * 수치 BAL.uq · 설계 docs/DESIGN_v12_B_unique.md */
const UQ = {
  fire:   [{ id: 'u_fire1',   n: '잿불 각인',     g: '燼', d: n => `화상 걸린 적을 처치하면 주변 1칸 적에게 화상 +${BAL.uq.fire1 * n}` },
           { id: 'u_fire2',   n: '업화 순환',     g: '環', d: n => `적에게 준 화상 피해의 ${pc(BAL.uq.fire2 * n)}만큼 MP 회복\n(MP 자연 회복 층 한도에서 차감)` }],
  frost:  [{ id: 'u_frost1',  n: '서릿발',        g: '霜', d: n => `냉기 ${BAL.uq.frost1n} 이상이거나 얼어붙은 적에게 받는 피해 -${pc(BAL.uq.frost1 * n)}` },
           { id: 'u_frost2',  n: '혹한',          g: '寒', max: 1, d: () => `빙결 지속 +1걸음 (빙결 후 면역은 그대로)` }],
  storm:  [{ id: 'u_storm1',  n: '축전',          g: '蓄', d: n => `감전된 적을 근접·사격으로 치면 ${pc(BAL.uq.storm1 * n)} 확률로\n가까운 다른 적 1명 감전 +1` },
           { id: 'u_storm2',  n: '과부하',        g: '過', d: n => `감전 ${BAL.uq.storm2n} 이상인 적을 처치하면 주변 2칸에\n공격력×${(BAL.uq.storm2 * n).toFixed(1)} 피해 (연쇄 없음)` }],
  earth:  [{ id: 'u_earth1',  n: '버팀발',        g: '踏', d: n => `기절한 적과 붙어 있으면 받는 피해 -${pc(BAL.uq.earth1 * n)}` },
           { id: 'u_earth2',  n: '균열 확산',     g: '裂', d: n => `적을 기절시키면 주변 1칸 적도 ${pc(BAL.uq.earth2 * n)} 확률로 기절\n(기절 면역 그대로, 연쇄 없음)` }],
  wind:   [{ id: 'u_wind1',   n: '역풍',          g: '逆', d: n => `밀어낸 적에게서 받는 다음 피해 -${pc(BAL.uq.wind1 * n)}` },
           { id: 'u_wind2',   n: '돌개바람',      g: '旋', max: 1, d: () => `벽에 부딪힌 적 주변 1칸 적을 1칸 밀어냄 (연쇄 없음)` }],
  steel:  [{ id: 'u_steel1',  n: '날 세우기',     g: '刃', d: n => `출혈 중인 적에게 치명 확률 +${pc(BAL.uq.steel1 * n)}p` },
           { id: 'u_steel2',  n: '연속 베기',     g: '連', d: n => `같은 적을 ${BAL.uq.steel2n}걸음 연속 공격하면 ${BAL.uq.steel2n}번째 피해 +${pc(BAL.uq.steel2 * n)}` }],
  venom:  [{ id: 'u_venom1',  n: '부식',          g: '蝕', d: n => `원소 상태가 걸린 적의 방어력 -${BAL.uq.venom1 * n}` },
           { id: 'u_venom2',  n: '전이',          g: '移', d: n => `원소 상태가 걸린 적을 처치하면 그 상태의 ${pc(BAL.uq.venom2 * n)}를\n가장 가까운 적에게 옮김` }],
  blood:  [{ id: 'u_blood1',  n: '피의 갈증',     g: '渴', d: n => `원소 상태가 걸린 적에게 흡혈 +${pc(BAL.uq.blood1 * n)}p (근접·사격만)` },
           { id: 'u_blood2',  n: '선혈 갑주',     g: '鎧', d: n => `흡혈로 회복한 양의 ${pc(BAL.uq.blood2 * n)}를 보호막으로\n(걸음당 1번, 보호막 상한 60%)` }],
  shadow: [{ id: 'u_shadow1', n: '그림자 발자국', g: '跡', d: n => `원소 상태가 걸린 적을 처치하면 다음 공격 치명 확률 +${pc(BAL.uq.shadow1 * n)}p (1번)` },
           { id: 'u_shadow2', n: '암습',          g: '襲', d: n => `나를 알아채지 못한 적에게 첫 공격 피해 +${pc(BAL.uq.shadow2 * n)}` }],
  light:  [{ id: 'u_light1',  n: '정화의 손길',   g: '淨', d: n => `원소 상태가 걸린 적을 처치하면 내 상태이상 ${BAL.uq.light1 * n}스택 제거` },
           { id: 'u_light2',  n: '축복의 일격',   g: '祝', d: n => `원소 상태가 걸린 적을 칠 때 ${pc(BAL.uq.light2p * n)} 확률로 HP ${pc(BAL.uq.light2)} 회복\n(재생 층 한도에서 차감)` }],
  arcane: [{ id: 'u_arcane1', n: '마력 공명',     g: '鳴', d: n => `스킬이 원소 상태가 걸린 적에게 맞으면 MP +${BAL.uq.arcane1 * n}\n(걸음당 1번, MP 자연 회복 층 한도에서 차감)` },
           { id: 'u_arcane2', n: '주문 연쇄',     g: '鎖', d: n => `직전과 다른 스킬을 쓰면 그 스킬 피해 +${pc(BAL.uq.arcane2 * n)}` }],
  ward:   [{ id: 'u_ward1',   n: '견고한 의지',   g: '志', d: n => `원소 상태가 걸린 적에게 받는 피해 -${pc(BAL.uq.ward1 * n)}` },
           { id: 'u_ward2',   n: '반격의 방패',   g: '盾', d: n => `보호막이 있을 때 근접 공격을 받으면 공격력×${(BAL.uq.ward2 * n).toFixed(1)} 반사\n(반사 피해, 다시 반사되지 않음)` }]
};
const pc = v => Math.round(v * 100) + '%';
const UQ_OF = {};/* 카드 id → {s: 계열, t: 해금 단계} */
for (const s in UQ) UQ[s].forEach((c, i) => {
  const t = i + 2; UQ_OF[c.id] = { s, t };
  CARDS[c.id] = { n: c.n, g: c.g, c: 'unique', r: t === 2 ? 1 : 2, max: c.max || BAL.uq.max, uq: 1, d: c.d };
  CARD_SCH[c.id] = [s];
});
/* 고유 카드는 그 계열이 해당 단계에 오른 뒤에만 */
const uqOK = id => { const q = UQ_OF[id]; return !q || rt(q.s) >= q.t; };
const uqId = (s, t) => (UQ[s] && UQ[s][t - 2] || {}).id;
const uqN = id => u(id);
/* ---------- 효과 ---------- */
let UQ_CHAIN = 0;/* 고유 효과가 다시 고유 효과를 부르지 않게 */
/* 원소 상태 스택 수 (전이용) */
function elemStack(e) { const s = e.st; switch (P.el) { case 'fire': return s.burn; case 'frost': return s.chill + (s.frozen ? 3 : 0); case 'storm': return s.shock; case 'steel': return s.bleed; default: return hasElemSt(e) ? 2 : 0; } }
/* 공격 피해 배수 (hitEnemy) */
function uqDmg(e, o) {
  let m = 1; const B = BAL.uq;
  if (o.melee && !castingId) {
    if (uqN('u_steel2')) { const c = e.uqC || (e.uqC = { t: -9, n: 0 }); if (c.t !== turn) { c.n = c.t === turn - 1 ? c.n + 1 : 1; c.t = turn; if (c.n >= B.steel2n) { c.n = 0; c.hit = turn; ft(e.x, e.y, '연속 베기', '#d8d2e6'); } } if (c.hit === turn) m *= 1 + B.steel2 * uqN('u_steel2'); }
  }
  if ((o.melee || castingId) && uqN('u_shadow2') && !e.uqHit && !e.boss && !e.alert) { m *= 1 + B.shadow2 * uqN('u_shadow2'); ft(e.x, e.y, '암습', '#c9a0ff'); }
  if (o.melee || castingId) e.uqHit = 1;
  /* 신화 직업 */
  if (P.mjob) { const M = BAL.myth;
    if (o.melee && !castingId) { P.uqMeleeT = turn; if (mj('m_crimson')) m *= 1 + M.dmg; }
    if (mj('m_judge') && (e.elite || e.boss)) m *= 1 + M.dmg;
    if (mj('m_sky') && (e.st.burn > 0 || e.st.shock > 0)) m *= 1 + M.dmg; }
  return m;
}
/* 치명 확률 추가 (내 공격) */
function uqCrit(e, o) {
  let c = 0; if (uqN('u_steel1') && e.st.bleed > 0) c += BAL.uq.steel1 * uqN('u_steel1');
  if (P.uqShadow && (o.melee || castingId)) { c += P.uqShadow; P.uqShadow = 0; }
  return c;
}
const uqDefCut = e => uqN('u_venom1') && hasElemSt(e) ? BAL.uq.venom1 * uqN('u_venom1') : 0;
const uqLeech = e => uqN('u_blood1') && hasElemSt(e) ? BAL.uq.blood1 * uqN('u_blood1') : 0;
const uqSpell = id => (uqN('u_arcane2') && id && P.lastSkill && P.lastSkill !== id ? 1 + BAL.uq.arcane2 * uqN('u_arcane2') : 1) * (mj('m_void') ? 1 + BAL.myth.dmg : 1);
/* MP·HP 회복: 기존 층 한도에서 차감 */
function uqMp(n) { const g = Math.min(Math.floor(n), mpCap() - P.mpUsed, S().maxMp - P.mp); if (g > 0) { P.mp += g; P.mpUsed += g; } return g > 0 ? g : 0; }
function uqHeal(n) { if (!inCombat()) return 0; const g = Math.min(Math.round(n), regenCap() - P.regUsed, S().maxHp - P.hp); if (g > 0) { P.regUsed += g; healP(g, false); ft(P.x, P.y, '+' + g, '#9be38f'); } return g > 0 ? g : 0; }
/* 흡혈 회복 → 보호막 (걸음당 1번) */
function uqLeechShield(g) { if (!uqN('u_blood2') || P.uqBloodT === turn || g <= 0) return; P.uqBloodT = turn; addShield(Math.max(1, Math.round(g * BAL.uq.blood2 * uqN('u_blood2')))); }
/* 적을 친 뒤 (hitEnemy 끝) */
function uqOnHit(e, o, shockBefore, dealt) {
  if (UQ_CHAIN || !dealt) return; const B = BAL.uq;
  if (o.melee && shockBefore > 0 && uqN('u_storm1') && Math.random() < B.storm1 * uqN('u_storm1')) { const t = near(e.x, e.y, 3, e).filter(x => !x.dormant).sort((a, b) => cheb(a.x, a.y, e.x, e.y) - cheb(b.x, b.y, e.x, e.y))[0]; if (t) { zapfx(e.x, e.y, t.x, t.y); addSt(t, 'shock', 1); } }
  if ((o.melee || castingId) && uqN('u_light2') && hasElemSt(e) && Math.random() < B.light2p * uqN('u_light2')) uqHeal(S().maxHp * B.light2);
  if (castingId && uqN('u_arcane1') && hasElemSt(e) && P.uqArcT !== turn) { P.uqArcT = turn; const g = uqMp(B.arcane1 * uqN('u_arcane1')); if (g) ft(P.x, P.y, 'MP +' + g, '#6aa3ff'); }
}
/* 적이 지속 피해(화상)를 받은 뒤 */
function uqOnBurn(dealt) { if (!uqN('u_fire2') || dealt <= 0) return; P.acc.uqmp = (P.acc.uqmp || 0) + dealt * BAL.uq.fire2 * uqN('u_fire2'); if (P.acc.uqmp >= 1) { const g = uqMp(P.acc.uqmp); P.acc.uqmp -= Math.floor(P.acc.uqmp); } }
/* 처치 (killBody) */
function uqOnKill(e) {
  if (UQ_CHAIN) return; const B = BAL.uq, st = e.st, el = hasElemSt(e);
  UQ_CHAIN = 1;
  try {
    if (uqN('u_fire1') && st.burn > 0) for (const t of near(e.x, e.y, 1, e)) addSt(t, 'burn', B.fire1 * uqN('u_fire1'));
    if (uqN('u_storm2') && st.shock >= B.storm2n) { ring(e.x, e.y, 2.2, '#fff6a0'); sfx('zap'); for (const t of near(e.x, e.y, 2, e)) hitEnemy(t, S().atk * B.storm2 * uqN('u_storm2'), { pierce: true, silent: true, type: DT.PROC }); }
    if (uqN('u_venom2') && el) { const n = Math.round(elemStack(e) * B.venom2 * uqN('u_venom2')), t = near(e.x, e.y, 4, e).filter(x => !x.dormant).sort((a, b) => cheb(a.x, a.y, e.x, e.y) - cheb(b.x, b.y, e.x, e.y))[0]; if (t && n > 0) { zapfx(e.x, e.y, t.x, t.y); addElemSt(t, n); } }
    if (mj('m_crimson') && P.uqMeleeT === turn) addShield(Math.round(S().maxHp * BAL.myth.shield));
    if (!e.summoned) {
      if (uqN('u_shadow1') && el) P.uqShadow = B.shadow1 * uqN('u_shadow1');
      if (uqN('u_light1') && el) { let k = B.light1 * uqN('u_light1'); for (; k > 0; k--) { const s = PST_K.filter(x => P.pst[x] > 0).sort((a, b) => P.pst[b] - P.pst[a])[0]; if (!s) break; P.pst[s]--; } }
    }
  } finally { UQ_CHAIN = 0; }
}
/* 받는 피해 배수 (hurtPlayer, 적 공격만) */
function uqTaken(src) {
  if (!src || !src.st) return 1; const B = BAL.uq; let cut = 0;
  if (uqN('u_frost1') && ((src.st.chill || 0) >= B.frost1n || src.st.frozen > 0)) cut += B.frost1 * uqN('u_frost1');
  if (uqN('u_earth1') && enemies.some(o => !o.dead && o.st.stun > 0 && cheb(o.x, o.y, P.x, P.y) <= 1)) cut += B.earth1 * uqN('u_earth1');
  if (uqN('u_wind1') && src.uqWind) { cut += B.wind1 * uqN('u_wind1'); src.uqWind = 0; }
  if (uqN('u_ward1') && hasElemSt(src)) cut += B.ward1 * uqN('u_ward1');
  return 1 - Math.min(B.cutMax, cut);
}
/* 반격의 방패: 보호막이 있을 때 근접 피격 */
function uqReflect(src, sh0) { if (UQ_CHAIN || !uqN('u_ward2') || sh0 <= 0 || !src || src.dead || cheb(src.x, src.y, P.x, P.y) > 1) return; UQ_CHAIN = 1; try { hitEnemy(src, S().atk * BAL.uq.ward2 * uqN('u_ward2'), { pierce: true, silent: true, type: DT.REFLECT }); ft(src.x, src.y, '반격', '#7cc7ff'); } finally { UQ_CHAIN = 0; } }
/* 기절·넉백 확산 */
function uqOnStun(e) { if (UQ_CHAIN || !uqN('u_earth2') || !P) return; UQ_CHAIN = 1; try { for (const t of near(e.x, e.y, 1, e)) if (Math.random() < BAL.uq.earth2 * uqN('u_earth2')) stunE(t, 1); } finally { UQ_CHAIN = 0; } }
function uqOnKnock(e, wall) { if (uqN('u_wind1')) e.uqWind = 1; if (!wall || UQ_CHAIN || !uqN('u_wind2')) return; UQ_CHAIN = 1; try { for (const t of near(e.x, e.y, 1, e)) knockE(t, 1); } finally { UQ_CHAIN = 0; } }
const uqFreeze = () => uqN('u_frost2') ? 1 : 0;
