/* 영겁의 계단 — v12 A단계: 공용 카드 12 · 정수 카드 · 스킬 분기
 * 공용 카드: 계열이 없어 원소·속성 고정에 영향 없음. 등장 가중 BAL.shared.w(0.6). 회복 관련은 전투 밖 1회성(층 진입·물약)만.
 * 정수 카드: 고를 카드가 모자랄 때만 빈 칸을 채움(무한). 선택지가 비는 일을 없앰.
 * 스킬 분기: 스킬이 Lv3·Lv5가 되면 두 갈래 중 하나(P.br[id][3|5]). 지금은 모든 스킬 공통 분기 — 스킬별 고유 분기는 C단계.
 * 수치 BAL.shared · BAL.essence · BAL.branch */
Object.assign(CARDS, {
  c_train:  { n: '단련', g: '단', c: 'stat', r: 0, max: 5, sh: 1, d: n => `공격력 +${BAL.shared.atk}\n합계 +${BAL.shared.atk * n}` },
  c_guard:  { n: '철벽 자세', g: '벽', c: 'stat', r: 0, max: 4, sh: 1, d: n => `방어력 +${BAL.shared.def}\n합계 +${BAL.shared.def * n}` },
  c_life:   { n: '질긴 생명', g: '명', c: 'stat', r: 0, max: 5, sh: 1, d: n => `최대 HP +${Math.round(BAL.shared.hp * 100)}%\n합계 +${Math.round(BAL.shared.hp * 100 * n)}%` },
  c_mana:   { n: '마력 그릇', g: '그', c: 'stat', r: 0, max: 4, sh: 1, d: n => `최대 MP +${BAL.shared.mp}\n합계 +${BAL.shared.mp * n}` },
  c_swift:  { n: '재빠름', g: '빠', c: 'stat', r: 1, max: 3, sh: 1, d: n => `회피 +${Math.round(BAL.shared.evade * 100)}%p (회피 합계 최대 50%)` },
  c_pouch:  { n: '물약 주머니', g: '주', c: 'stat', r: 0, max: 2, sh: 1, d: () => `즉시 회복약 +1, 마나약 +1` },
  c_aid:    { n: '응급처치', g: '응', c: 'stat', r: 1, max: 3, sh: 1, d: n => `층에 들어설 때 회복 +${Math.round(BAL.shared.aid * 100)}%p\n합계 +${Math.round(BAL.shared.aid * 100 * n)}%p` },
  c_eye:    { n: '모험가의 눈', g: '눈', c: 'stat', r: 1, max: 1, sh: 1, d: () => `시야 +1` },
  c_trap:   { n: '함정 감각', g: '감', c: 'stat', r: 0, max: 1, sh: 1, d: () => `옆 칸 숨은 함정 발견 확률 +${Math.round(BAL.shared.trap * 100)}%p` },
  c_hand:   { n: '빠른 손', g: '손', c: 'stat', r: 1, max: 2, sh: 1, d: n => `무기 교체 뒤 다시 바꿀 때까지 -${n}걸음` },
  c_fortune:{ n: '행운', g: '복', c: 'stat', r: 1, max: 3, sh: 1, d: n => `높은 등급 카드·무기가 조금 더 자주 등장\n(행운의 동전 ${BAL.shared.fortune}장 몫)` },
  c_stone:  { n: '심연석 감각', g: '석', c: 'stat', r: 0, max: 3, sh: 1, d: n => `심연석 +${Math.round(BAL.shared.stone * 100)}%\n합계 +${Math.round(BAL.shared.stone * 100 * n)}%` },
  e_atk:    { n: '정수: 힘', g: '力', c: 'essence', r: 0, max: 999, ess: 1, d: n => `공격력 +${BAL.essence.atk}\n합계 +${BAL.essence.atk * n}` },
  e_hp:     { n: '정수: 생명', g: '命', c: 'essence', r: 0, max: 999, ess: 1, d: n => `최대 HP +${BAL.essence.hp}\n합계 +${BAL.essence.hp * n}` },
  e_stone:  { n: '정수: 심연', g: '淵', c: 'essence', r: 0, max: 999, ess: 1, d: () => `심연석 +${BAL.essence.stone}` }
});
const ESS_IDS = ['e_atk', 'e_hp', 'e_stone'];
/* 공용·정수 카드의 능력치 (S()에서 마지막 보정 전에) */
function sharedStat(s) {
  if (!P) return s; const B = BAL.shared, E = BAL.essence;
  s.atk += B.atk * u('c_train') + E.atk * u('e_atk'); s.def += B.def * u('c_guard'); s.maxMp += B.mp * u('c_mana');
  s.maxHp = Math.round(s.maxHp * (1 + B.hp * u('c_life'))) + E.hp * u('e_hp'); if (!((P.eye || 0) > 0)) s.evade = Math.min(BAL.cap.evade, (s.evade || 0) + B.evade * u('c_swift'));
  return s;
}
const luckN = () => u('luck') + BAL.shared.fortune * u('c_fortune');
/* 카드를 고른 순간 효과 */
function sharedTake(id) {
  if (id === 'c_pouch') { P.pot.hp++; P.pot.mp++; ft(P.x, P.y, '물약 +2', '#ff9a9a'); }
  else if (id === 'e_stone') gainStone(BAL.essence.stone, 'egg');
  else if (id === 'c_eye') computeFOV();
}

/* ---------- 스킬 분기 ---------- */
const BRANCH = {
  3: [{ id: 'focus', n: '집중', d: () => `이 스킬 피해 +${Math.round(BAL.branch.focusDmg * 100)}%\n재사용 대기 +${BAL.branch.focusCd}걸음` },
      { id: 'haste', n: '가속', d: () => `재사용 대기 -${BAL.branch.hasteCd}걸음 (최소 1)\n이 스킬 피해 -${Math.round(BAL.branch.hasteDmg * 100)}%` }],
  5: [{ id: 'thrift', n: '절약', d: () => `이 스킬 MP 소모 -${Math.round(BAL.branch.thrift * 100)}%` },
      { id: 'aegis', n: '여운', d: () => `이 스킬을 쓸 때 보호막 +최대 HP ${Math.round(BAL.branch.aegis * 100)}%\n(보호막 상한 최대 HP 60%)` }]
};
const brOf = (id, lv) => P && P.br && P.br[id] ? P.br[id][lv] : null;
const brHas = (id, b) => !!id && (brOf(id, 3) === b || brOf(id, 5) === b);
const brDmg = id => brHas(id, 'focus') ? 1 + BAL.branch.focusDmg : brHas(id, 'haste') ? 1 - BAL.branch.hasteDmg : 1;
const brCd = id => brHas(id, 'focus') ? BAL.branch.focusCd : brHas(id, 'haste') ? -BAL.branch.hasteCd : 0;
const brMp = id => brHas(id, 'thrift') ? 1 - BAL.branch.thrift : 1;
function brAfterCast(id) { if (brHas(id, 'aegis')) addShield(Math.round(S().maxHp * BAL.branch.aegis)); }
const brTag = id => [brOf(id, 3), brOf(id, 5)].filter(Boolean).map(b => [...BRANCH[3], ...BRANCH[5]].find(x => x.id === b).n).join('·');
/* 스킬 카드가 Lv3·Lv5에 닿으면 분기 창 */
function brCheck(id) { const c = CARDS[id]; if (!c || !c.skill) return; const lv = P.ups[id] || 0; if ((lv === 3 || lv === 5) && !brOf(id, lv)) pending.unshift({ t: 'branch', id, lv }); }
function showBranch(p) {
  const name = (SK[p.id] || {}).n || p.id, opts = BRANCH[p.lv]; sfx('card');
  openModal(`<h2>${esc(name)} Lv${p.lv} — 갈래 선택</h2><p class="sub">둘 중 하나만 고릅니다. 이 스킬에만 적용되고 바꿀 수 없습니다.</p>
  <div class="cards">${opts.map((o, i) => `<button class="pick mk r1" data-i="${i}" data-id="br_${o.id}" style="--rc:${RAR[1].c}"><div class="mh">${glyph(p.id)}<div class="mt"><div class="nm">${esc(o.n)}</div><div class="mm"><span class="cat">갈래 ${i + 1}</span><span class="lv">Lv${p.lv}</span></div></div></div><div class="brd">${esc(o.d()).replace(/\n/g, '<br>')}</div></button>`).join('')}</div>`,
  { num: opts.map((o, i) => () => pickBranch(p, o)) });
  [...$('mbox').querySelectorAll('.pick')].forEach((b, i) => b.onclick = () => pickBranch(p, opts[i]));
}
function pickBranch(p, o) { P.br = P.br || {}; (P.br[p.id] = P.br[p.id] || {})[p.lv] = o.id; log(`${(SK[p.id] || {}).n} — ${o.n}`, 'gold'); sfx('level'); closeModal(); }
