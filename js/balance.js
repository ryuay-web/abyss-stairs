/* 심연의 계단 — 밸런스 수치
 * 숫자를 바꿀 때는 이 파일만 고친다. 게임 코드(js/*.js)는 BAL.x.y 로 읽는다.
 * 설계표 v2(시뮬 반영) 값으로의 전환은 단계별로 진행한다. 지금 값은 '현재 게임' 기준.
 * 밸런스 시뮬레이터: tools/sim/sim.py
 */
window.ABYSS_BAL = {
  /* 플레이어 기본 능력치 */
  player: { atk: 6, def: 1, hp: 45, mp: 24, crit: 0.05, critMul: 1.8 },
  /* 레벨: 필요 경험치 = base + perLv × 레벨, 레벨업마다 HP·공격, n레벨마다 방어, 레벨업 회복 비율 */
  level: { xpBase: 10, xpPerLv: 9, hp: 4, atk: 1, defEvery: 3, heal: 0.25 },
  /* 절대 규칙 · 상한 (CLAUDE.md '지켜야 할 게임 규칙') */
  cap: {
    shield: 0.60,       // 보호막 상한: 최대 HP 비율. 어떤 효과로도 넘지 않는다
    shieldDecay: 0.08,  // 보호막 매 걸음 감소
    evade: 0.50,        // 회피 합계 상한 (설계표 v2: 0.35, 4단계에서 전환)
    regenBase: 0.15, regenPerCard: 0.10,  // 재생 층 한도: 최대 HP × (base + 카드당)
    mpNatural: 1.2      // MP 자연 회복 층 한도: 최대 MP × 이 값
  },
  /* 회복 */
  heal: { potion: 0.40, potionSkilled: 0.50, mpPotion: 0.60 },
  /* 적 성장 곡선: 배수 = 1 + a×(층-1) + b×(층-1)² */
  curve: { hp: [0.22, 0.012], atk: [0.13, 0.006], defEvery: 3, xpPerFloor: 0.12 },
  /* 엘리트 */
  elite: { hp: 2.2, atk: 1.3, xp: 3, rateBase: 0.06, ratePerFloor: 0.02, rateMax: 0.50, weaponDrop: 0.45 },
  /* 일반 적 특성: 확률 = min(max, (층-from)×per) */
  trait: { from: 3, per: 0.045, max: 0.35 },
  /* 층 구성 */
  floor: { foesBase: 5, foesPerFloor: 1.4, foesMax: 26, bossFloorMul: 0.6, chestExtra: 0.35, mimicFrom: 4, mimicRate: 0.30 },
  /* 처치 드롭 */
  drop: { hp: 0.10, mp: 0.06, weapon: 0.03 },
  /* 피해 공식: 적 → 나 = 공격 × k/(k+방어), 나 → 적 = 피해 − 적 방어 × defMul */
  dmg: { enemyK: 22, defMul: 0.7 },
  /* 상태이상 */
  status: { shockPer: 0.08, shockPerStorm: 0.01, shockMax: 10, shockMaxPerStorm: 2 },
  /* 피해 유형: 흡혈·치명·원소 부여가 어느 유형에서 일어나는지 */
  dtype: {
    leech: ['melee', 'shot'],
    crit: ['melee', 'shot', 'spell']
  }
};
