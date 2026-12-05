/* 심연의 계단 — 밸런스 수치
 * 숫자를 바꿀 때는 이 파일만 고친다. 게임 코드(js/*.js)는 BAL.x.y 로 읽는다.
 * 설계표 v2(시뮬 반영) 값으로의 전환은 단계별로 진행한다. 지금 값은 '현재 게임' 기준.
 * 밸런스 시뮬레이터: tools/sim/sim.py
 */
window.ABYSS_BAL = {
  /* 플레이어 기본 능력치 */
  player: { atk: 6, def: 1, hp: 45, mp: 24, crit: 0.05, critMul: 1.8 },
  /* 레벨: 필요 경험치 = base + perLv × 레벨, 레벨업마다 HP·공격, n레벨마다 방어, 레벨업 회복 비율 */
  /* v12: 필요 경험치 = xpBase + xpPerLv×레벨 + xpSq×레벨² (목표 B10 Lv15~18, B60 Lv50, B120 Lv75~85). 레벨이 느려진 만큼 레벨당 HP·공격 상향 */
  level: { xpBase: 20, xpPerLv: 12, xpSq: 0.5, hp: 6, atk: 1.5, defEvery: 2, heal: 0.25 },
  /* 절대 규칙 · 상한 (CLAUDE.md '지켜야 할 게임 규칙') */
  cap: {
    shield: 0.60,       // 보호막 상한: 최대 HP 비율. 어떤 효과로도 넘지 않는다
    shieldDecay: 0.08,  // 보호막 매 걸음 감소
    evade: 0.35,        // 회피 합계 상한 (시뮬: 바람 조합 과강으로 50% → 35%)
    leech: 0.15, leechStep: 0.03,  // 흡혈 합계 상한, 한 걸음 흡혈 회복 상한(최대 HP 비율)
    regenBase: 0.15, regenPerCard: 0.10,  // 재생 층 한도: 최대 HP × (base + 카드당)
    mpNatural: 1.2      // MP 자연 회복 층 한도: 최대 MP × 이 값
  },
  /* 회복 */
  heal: { potion: 0.40, potionSkilled: 0.50, mpPotion: 0.60 },
  /* 적 성장 곡선: 배수 = 1 + a×(층-1) + b×(층-1)² */
  curve: { hp: [0.18, 0.012], atk: [0.11, 0.006], defEvery: 3, xpPerFloor: 0.12 },
  /* 구간 보스 배수 (구간 순서 0=B5, 1=B10 …, 이후는 마지막 값). 소환 수 보정 summon(더하기) */
  boss: { hp: [0.70, 0.80, 0.90, 1.0], atk: [0.80, 0.88, 0.95, 1.0], summon: [-1, 0, 0, 0],
          minion: { hp: 0.70, atk: 0.85 } },  /* 소환된 적(보스·사령술 등) 체력·공격 배수 */
  /* 엘리트 */
  elite: { hp: 2.2, atk: 1.3, xp: 3, rateBase: 0.06, ratePerFloor: 0.02, rateMax: 0.50, weaponDrop: 0.30 },
  /* 일반 적 특성: 확률 = min(max, (층-from)×per) */
  trait: { from: 3, per: 0.045, max: 0.35 },
  /* 층 구성 */
  floor: { foesBase: 5, foesPerFloor: 1.4, foesMax: 26, bossFloorMul: 0.6, chestExtra: 0.35, mimicFrom: 4, mimicRate: 0.30 },
  /* 처치 드롭 */
  drop: { hp: 0.10, mp: 0.06, weapon: 0.03 },
  /* 피해 공식: 적 → 나 = 공격 × k/(k+방어), 나 → 적 = 피해 − 적 방어 × defMul */
  dmg: { enemyK: 22, defMul: 0.7 },
  /* 상태이상 */
  status: { shockPer: 0.08, shockPerStorm: 0.01, shockMax: 8, shockMaxPerStorm: 2 },
  /* 상태이상 상한·바람·쇠 (4단계) */
  st: { burnMax: 20, burnMaxFire3: 25, bleedMax: 15, poisonMax: 30, windKnock: 0.10, windKnockTier: 0.05, windWall: 0.5, steelPierce3: 0.30 },
  /* 조합 부가효과 (원소 II + 속성 II = 1단계, 둘 다 III = 2, 둘 다 IV = 3) */
  rider: { elemW: 1.5, ward: [1, 2, 3], shadowCrit: [0.06, 0.10, 0.15], execute: 0.12, bloodLeech: [0.03, 0.05, 0.08],
           venomPct: [0.4, 0.6, 0.8], venomRad: [1, 1, 2], light: [3, 5, 8], lightCap: 0.35,
           arcaneMp: [1, 1, 2], arcaneCap: 0.5, arcaneSkill: [0.07, 0.14, 0.21] },
  /* 난이도: 슬롯을 만들 때 고르고 그 도전 동안 바꿀 수 없다. 적 체력·공격 배수, 엘리트 확률 배수, 심연석 배수 */
  diff: {
    easy:   { n: '쉬움',   hp: 0.75, atk: 0.75, elite: 1.0, stone: 0.5 },
    normal: { n: '보통',   hp: 1.0,  atk: 1.0,  elite: 1.0, stone: 1.0 },
    hard:   { n: '어려움', hp: 1.25, atk: 1.25, elite: 1.5, stone: 1.5 }
  },
  /* 진행 슬롯 수, 이전 저장(v1) 진행 판 정산: 도달 층 × floorStone */
  slots: 3,
  migrate: { floorStone: 1, blessRefund: 100 },
  /* 무기 등급 0일반 1고급 2희귀 3영웅 4전설 5신화: 공격력 배수, 옵션 수, 옵션 수치 단계, 고유 효과 수 */
  wtier: { atk: [1.0, 1.1, 1.2, 1.35, 1.5, 1.7], aff: [0, 1, 1, 2, 3, 3], affLv: [0, 0, 1, 1, 2, 3], spec: [0, 0, 0, 0, 1, 2], floorAtk: 0.6 },
  /* 무기 드롭 표 (층 구간별 일반/고급/희귀/영웅/전설 %). 신화는 진화 보스(B25~)·이벤트만. 보스 +1단계, 엘리트 30% +1단계 */
  wdrop: { bands: [[60, 30, 9, 1, 0], [45, 33, 16, 5, 1], [32, 32, 22, 11, 3], [22, 30, 27, 16, 5], [15, 27, 30, 20, 8]],
           luckShift: 3, eliteBonusRate: 0.30, mythFrom: 25, rangedShare: 0.4 },
  /* 무기 스위칭: 적이 보이면 1걸음, 아니면 무료. 바꾼 뒤 첫 유효 공격에 효과, 다시 차려면 rearm 걸음 */
  swap: { rearm: 3, crit: { sword: 0.15, dagger: 0.25 }, dmg: { gauntlet: 0.4, crossbow: 0.4, musket: 0.3, bow: 0.3, flail: 0.2 },
          reach: { flail: 1, sling: 2, chakram: 2 }, guardCut: 0.30, staffMp: 0.30 },
  /* 몬스터 공격 예고: 패턴별 피해 배수(적 공격력 기준), 아군 오폭 배수, 부가 효과 */
  tg: {
    mul: { rat: 1.3, slime: 1.5, bat: 1.4, thief: 1.0, skel: 1.6, archer: 1.3, spider: 0.8, mimic: 1.5, healer: 0,
           wraith: 1.2, orc: 1.8, imp: 0.8, shaman: 0.8, wisp: 1.0, gargoyle: 2.0, golem: 2.2 },
    ffMul: 0.6, batDrain: 0.3, webPoison: 2, gasLife: 3, wallLife: 4
  },
  /* 이스터에그: 낡은 쪽지(층당 확률, B1은 확정), 작은 제단(B2~), 이전 도전의 흔적(그 층에서 쓰러진 기록이 있을 때) */
  /* v12 A단계: 공용 카드(계열 없음, 등장 가중 w) · 정수 카드(풀이 바닥났을 때만) · 스킬 분기(Lv3·Lv5 두 갈래) */
  shared: { w: 0.6, atk: 3, def: 2, hp: 0.06, mp: 8, evade: 0.03, aid: 0.05, fortune: 0.6, trap: 0.35, stone: 0.10 },
  essence: { atk: 1, hp: 3, stone: 5 },
  branch: { focusDmg: 0.30, focusCd: 1, hasteCd: 2, hasteDmg: 0.10, thrift: 0.35, aegis: 0.08 },
  /* 상호작용 물건(제단·작은 축복·무덤·샘·특수 NPC)이 가끔 듣지 않을 확률: base + step × ((층-1)/per 내림), 최대 max. 계단·문·상자·물약·무기·쪽지는 제외 */
  /* 계열 고유 카드(js/unique.js): 단계당 수치. max 최대 단계, w 등장 가중, cutMax 받는 피해 감소 합계 상한 */
  uq: { max: 3, w: 1.2, cutMax: 0.35,
        fire1: 2, fire2: 0.15, frost1: 0.10, frost1n: 3, storm1: 0.25, storm2: 0.5, storm2n: 5,
        earth1: 0.10, earth2: 0.25, wind1: 0.30, steel1: 0.10, steel2: 0.35, steel2n: 3,
        venom1: 2, venom2: 0.40, blood1: 0.03, blood2: 0.35, shadow1: 0.35, shadow2: 0.40,
        light1: 2, light2p: 0.15, light2: 0.02, arcane1: 2, arcane2: 0.15, ward1: 0.08, ward2: 0.6 },
  /* 신화 직업(히든 직업 + 계열 IV + 이번 도전 실적): 피해 +30%, 받는 피해 -10% 등 */
  myth: { dmg: 0.30, react: 1.5, reactMp: 2, dot: 1.5, shield: 0.05, mp: 0.20, cut: 0.10, thorns: 1.5 },
  critCard: { p: 0.08, luck: 0.01 },  // 크리티컬 카드: 선택지 카드마다 8%(+행운 1당 1%p) 확률로 2단계 한 번에. 시작 카드 제외, 최대 단계를 넘지 않을 때만
  perf: { dprMax: 2, fps: 60, idleFps: 30, idleMs: 1500, lightRes: 0.5, voidRes: 0.5, voidFps: 15, titleFps: 40 }, // 발열: 화면 배율 상한, 최대·유휴 프레임, 조명·벽 너머 배경 해상도 배율
  auto: { hp: 0.30, waitMax: 4, foldMs: 3500 }, // 자동 메뉴: 멈춤·회복약 HP 비율, 길이 없을 때 기다리는 걸음, 펼친 뒤 접히는 시간(ms)
  comboSk: { dmg: 1.5, mp: 0.20, cd: 1, feed: 1 }, // 연계 스킬: 피해 ×1.5, MP -20%, 대기 -1, 재료 스킬 남은 대기 -1
  modalHold: { min: 0.08, max: 1.2 },   // 처치 연출을 보여 준 뒤 레벨업·카드 창 (초)
  eggFail: { base: 0.01, step: 0.01, per: 10, max: 0.06 },
  egg: { noteRate: 0.35, shrineRate: 0.06, shrineFrom: 2,
         shrine: { heal: 0.25, mp: 0.40, shield: 0.15 },
         grave: { potion: 0.5, stone: 2, recent: 3 },
         /* 2차: 작은 축복(층당 최대 1) · 특수 NPC(층당 최대 1) · 보스 공략 메모 */
         bless: { rate: 0.30, rateDeep: 0.20, deepFrom: 11, candle: 0.5, tomb: 0.20, coin: 3, well: 0.5, statue: 0.5, cloak: 0.5 },
         npc: { rate: 0.12, from: 2, monkBelow: 0.5, monk: 0.30, guideFrom: 3 },
         bossMemo: { rate: 0.5 } },
  /* 5층 구간: 직전 noRepeat 구간과 테마가 겹치지 않음. 종류 가중치 기본·강화·특이 (B1~5는 기본) */
  band: { noRepeat: 3, typeW: [45, 35, 20],
          hard: { elite: 1.6, chest: 0.5 },          /* 강화: 정예 ×1.6, 상자 1개 더 50%, 층 법칙 +1 */
          odd: { egg: 2.0, note: 1.5, mixFav: 1.5 } }, /* 특이: 축복·NPC ×2, 쪽지 ×1.5, 다른 테마 적 섞임 */
  theme: { favW: 2.0 },                              /* 테마 대표 적 가중치 */
  /* 층 법칙: from층부터. 구간 단계별 평균 개수(소수 = 확률), 강화 구간 +1, 최대 max. 이번 단계 법칙 가중치 curW, 이전 단계 1 */
  law: { from: 3, max: 2, curW: 3,
         tiers: [ { from: 3,  ids: ['dim', 'traps', 'rats', 'bats', 'murky'] },
                  { from: 6,  ids: ['weakheal', 'coldair', 'poisonfog', 'heavy', 'dryspring', 'alert'] },
                  { from: 11, ids: ['dark', 'shell', 'mpcost', 'boilblood', 'iceguard', 'burnfloor'] },
                  { from: 16, ids: ['brittle', 'elitefl', 'immune', 'nokillheal', 'hunter', 'cursedfl'] },
                  { from: 21, ids: ['pressure', 'oblivion', 'mirror', 'broken', 'thirst', 'cursefl'] } ],
         count: [0.6, 1, 1, 1.3, 1.6],   /* 기본 1개, 깊은 층은 최대 2개 (강화 구간 +1도 max에서 잘림) */
         pack: 3, murky: 0.30, weakheal: 0.20, coldEvery: 10, poisonfog: 0.30, heavyEvade: 0.05, dryspring: 0.5,
         shell: 0.30, mpcost: 0.25, boilblood: 0.5, burnTiles: 6, brittle: 0.15, elitefl: 2.0, immune: 2,
         pressure: 0.15, thirst: 0.40 },
  /* 유물: 보스 처치 3개 중 1개 선택(등급 가중치 일반·희귀·전설·신화, 구간 시작 층 기준), 정예 처치 elite, 상자 chest 확률로 1개. 중복 없음, 신화 1개 */
  relic: { boss: [ { from: 5, w: [60, 35, 5, 0] }, { from: 10, w: [40, 40, 17, 3] }, { from: 20, w: [25, 40, 27, 8] } ],
           elite: 0.05, chest: 0.04, dropW: [70, 27, 3, 0],
           whet: 2, whetCrit: 0.03, ironHp: 20, ironEvd: 0.05, moss: 0.30, shard: 0.25, boots: 0.5, feather: 0.04,
           emberjar: 5, rod: 2, weight: 0.20, hone: 0.30, holy: 0.25, hornRate: 1.3, hornXp: 1.5, bloodLeech: 0.04, bloodPot: 0.30,
           antidote: 0.5, pactHp: 0.15, aegis: 0.20, aegisPot: 0.30, serpentIn: 0.6, serpentOut: 0.3, sandStone: 0.25,
           crownCap: 0.25, crownHp: 0.20, scaleStone: 0.40, scaleHp: 0.15, earthDmg: 0.10, abyssh: 0.25 },
  /* 히든 6 (7단계): 해금 실적(한 도전), 히든은 하나만 (첫 히든 카드로 고정) */
  hid: { verdictBoss: 3, unlock: { void: 25, chaos: 5, plague: 20, judge: 4, magma: 20, tempest: 20 },
         dot: 0.08, judgeDmg: 0.08, magmaBurn: 0.10, magmaFire: 0.08, tempMove: 0.08, tempEvd: 0.02,
         sinMax: 5, sinTake: 0.03, rotT: 4, rotDmg: [4, 2], fireT: 2, lane: 4, weaponMul: 0.30 },
  /* 저주: 무기 생성 시 확률(rate, from층부터) · 저주받은 층 lawRate · 저주 층 전부(효과 ×cursefl). 정화의 샘 B6~ 층마다 spring. 저주 무기로 보스 처치 시 심연석 stone */
  curse: { from: 4, rate: 0.08, lawRate: 0.30, cursefl: 1.5, spring: 0.15, springFrom: 6, stone: 5, pure: 0.5,
           hunger: [0.30, 0.25], thirst: [0.25], price: [0.15, 1], noise: [0.30], greed: [0.50, 0.15], forget: [0.30],
           unluck: [1.5, 2], blind: [0.5, 2], bleedc: [0.05, 3], silence: [0.20, 0.40], coldblood: [1, 0.25] },
  /* 보관함: 전설·신화 기본 base칸, 칸마다 slotCost×n 심연석(100·200·300…). 계승 무기 카드 +heirCards. 꺼내 들고 시작하면 심연석 ×tax */
  stash: { base: 10, slotCost: 100, heirCards: 2, tax: 0.8 },
  /* 8단계 상점: 가호 환급, 인도서 */
  shop: { blessRefund: 100, guideW: 1.5, guideTo: 5 },
  /* 피해 유형: 흡혈·치명·원소 부여가 어느 유형에서 일어나는지 */
  /* 화면 배율(연출용): 보스방 줌아웃 배율, 보스 그림 크기 배율 */
  /* 벽 너머 목격(연출 전용, 전투·보상 영향 없음). 층마다 기회 ops개를 chance 확률로 예약, 층당 최대 max회 */
  beyond: { ops: 2, chance: .4, max: 2, at: [6, 46], gap: 30, rim: 3, rimMob: 1, fade: .35, sil: .92, haze: 1, rimA: .28, glow: .9, newMul: 1.25, prefMul: 1.6,
    cat: { main: 16, normal: 40, mystery: 20, anomaly: 24 }, byBand: false,
    band: { base: { main: 12, normal: 52, mystery: 14, anomaly: 22 }, hard: { main: 24, normal: 40, mystery: 12, anomaly: 24 }, odd: { main: 12, normal: 28, mystery: 34, anomaly: 26 } },
    pos: [{ normal: 1.5 }, { normal: 1.3, anomaly: 1.3 }, { mystery: 1.6 }, { main: 1.8 }, { main: 1.4, anomaly: 1.4 }],
    anomalyShare: { theme: 6, common: 3, commonNoTheme: 4 }, unlock: 9,
    col: ['#ffb46a', '#c6ff8a', '#ff8a3a', '#a8dcff', '#ffd38a', '#d8e0b0', '#8af0e0', '#ff9a7a'] },
  /* 메인 화면 표지(js/cover.js): 희귀 연출 확률(진입마다), 진행 단계가 바뀐 표지 다음 한 번 가중, 빛 조각 기본·최대, 카메라 왕복 초 */
  cover: { rare: .05, solomon: .01, shadow: .02, memory: .03, silent: .03, page: .25, bird: .1, newMul: 2, frag: 3, fragMax: 7, camSec: 20, crackPer: 10 },
  view: { bossZoom: 1.2, bossScale: 1.3, mobNormal: 1.33, cutMs: 3200, cutMin: 1400, titleMs: 8000, voidFx: 'mix', mobBox: 0 }, // mobNormal: 모바일 일반방 확대(정예방은 기본 배율, 보스방은 기본÷bossZoom)
  dtype: {
    leech: ['melee', 'shot'],
    crit: ['melee', 'shot', 'spell']
  }
};
