/* 심연의 계단 — 기획 데이터
 * 계열(공명) · 직업 · 히든 직업 · 히든 계열 · 특전
 * 수치 효과의 실제 계산은 js/game.js의 RES()·hasMaster()·hjob()에서 이 표의 id를 기준으로 처리한다.
 * 문구(d, res, master)는 화면 표시용이므로 수치를 바꿀 때 두 곳을 함께 고친다.
 */
window.ABYSS_CONTENT = {
  /* 공명 단계 임계치: 계열 카드 누적 장수(스킬 레벨 포함)가 이 값 이상이면 I·II·III·IV 단계 */
  TIERS: [2, 4, 7, 10],
  TIER_NAME: ['—', 'I', 'II', 'III', 'IV'],
  /* 계열 스킬 위력: 단계당 +12% (해당 계열 스킬에만) */
  SKILL_POW: 0.12,
  /* 피해 편차: 모든 공격 피해는 기준값의 ±15% 안에서 균등 랜덤 */
  DMG_VAR: 0.15,

  SCHOOLS: {
    fire:   { n: '화염', c: '#ff7a2f', g: '炎', d: '화상을 쌓아 태워 없앤다',
              res: '화상 피해 +20%/단계 · 근접 화상 부여 +1 (II·IV단계)',
              job: ['불씨술사', '화염술사', '업화술사', '염제'], master: '화상 피해 ×1.5' },
    frost:  { n: '서리', c: '#8fe0ff', g: '氷', d: '얼려서 멈추고 깨뜨린다',
              res: '냉기·빙결 상태 적에게 피해 +8%/단계 · III단계부터 빙결 +1걸음',
              job: ['냉기술사', '서리술사', '빙결술사', '빙제'], master: '빙결 지속 +1걸음 추가' },
    storm:  { n: '뇌전', c: '#ffe14d', g: '雷', d: '감전으로 받는 피해를 키운다',
              res: '감전 스택당 피해 증가 +1%p/단계 · 감전 최대 스택 +2/단계',
              job: ['전기술사', '뇌전술사', '폭풍술사', '뇌제'], master: '감전 피해 증가 효과 ×1.5' },
    venom:  { n: '맹독', c: '#7be36a', g: '毒', d: '오래 남는 독으로 갉아먹는다',
              res: '퍼짐 양 +20%/단계 · 조합: 원소 상태 걸린 적 처치 시 주변으로 퍼짐',
              job: ['독술사', '맹독술사', '역병술사', '독왕'], master: '퍼짐 반경 +1' },
    blood:  { n: '선혈', c: '#ff4d6a', g: '血', d: '출혈을 내고 피를 빨아들인다',
              res: '흡혈 +1%p/단계 (근접·사격) · 조합: 원소 상태 걸린 적에게 흡혈 추가',
              job: ['혈투사', '선혈검사', '혈마검사', '혈제'], master: '원소 상태 걸린 적 처치 시 HP +5 (층 한도)' },
    steel:  { n: '강철', c: '#d8d2e6', g: '鋼', d: '무기를 단련해 정직하게 벤다',
              res: '공격력 +2/단계 · 근접 피해 +4%/단계',
              job: ['검사', '검객', '검호', '검성'], master: '근접 공격 20% 확률로 한 번 더 타격(60%)' },
    shadow: { n: '그림자', c: '#c9a0ff', g: '影', d: '급소를 노리고 단번에 끝낸다',
              res: '치명타 확률 +3%p/단계 · 치명타 피해 +0.1배/단계',
              job: ['도적', '암살자', '그림자 사냥꾼', '그림자 군주'], master: '치명타 피해 +0.7배 추가' },
    ward:   { n: '수호', c: '#7cc7ff', g: '護', d: '막고 버티며 되돌려준다',
              res: '방어력 +1/단계 · 보호막 획득 +10%/단계 (보호막 상한은 최대 HP 60% 고정)',
              job: ['방패병', '수호기사', '철벽기사', '불괴의 수호자'], master: '받는 피해 -15%' },
    arcane: { n: '비전', c: '#b8a0ff', g: '秘', d: '마나를 다뤄 스킬을 자주 쓴다',
              res: '최대 MP +6/단계 · 스킬 MP 소모 -8%/단계',
              job: ['견습 마도사', '마도사', '대마도사', '현자'], master: '모든 스킬 재사용 대기 -1' },
    light:  { n: '성광', c: '#ffe9a8', g: '聖', d: '치유하고 언데드를 정화한다',
              res: '최대 HP +8/단계 · 받는 회복량 +10%/단계',
              job: ['수련사제', '사제', '대사제', '성자'], master: '층을 내려갈 때 HP 30% 회복 (기본 15%)' },
    earth:  { n: '대지', c: '#c8a46a', g: '岩', d: '기절시키고 짓누른다',
              res: '근접 기절 확률 +4%p/단계 · 기절한 적에게 피해 +10%/단계',
              job: ['돌주먹', '대지술사', '지진술사', '대지의 화신'], master: '기절한 적에게 피해 +50% 추가' },
    wind:   { n: '바람', c: '#9ff0d0', g: '風', d: '피하고 밀어내며 흐름을 잡는다',
              res: '회피 +3%p/단계 · 이동 직후 근접 피해 +8%/단계',
              job: ['바람잡이', '바람술사', '질풍술사', '풍신'], master: '회피 성공 시 반격 (공격력 100%)' },
    /* 히든 계열: 조건을 만족해야 카드가 등장 */
    void:   { n: '공허', c: '#7a5cff', g: '虛', hidden: true, d: '존재를 지워 버린다',
              unlock: '한 번의 도전에서 스킬로 적 25마리 처치',
              res: '스킬 피해 +6%/단계 · 처치 시 MP +1/단계',
              job: ['공허 견습', '공허술사', '공허 보행자', '공허의 군주'], master: '스킬 사용 시 25% 확률로 MP 소모 없음' },
    chaos:  { n: '혼돈', c: '#ff5ac8', g: '混', hidden: true, d: '원소를 뒤섞어 폭주시킨다',
              unlock: '한 번의 도전에서 층 법칙이 있는 층 5곳 돌파',
              res: '원소 반응 피해 +25%/단계 · 근접 시 무작위 상태이상 +1 (II·IV단계)',
              job: ['혼돈 견습', '혼돈술사', '혼돈 마도사', '혼돈의 화신'], master: '원소 반응 피해 ×2' },
    plague: { n: '역병', c: '#9ad04a', g: '腐', hidden: true, d: '썩게 하고 번지게 한다',
              unlock: '한 번의 도전에서 지속 피해(화상·독·출혈)로 적 20마리 처치',
              res: '지속 피해 +8%/단계 · 처치 시 주변 1칸 적에게 내 원소 상태 +1 (II·IV단계)',
              job: ['부패 견습', '역병술사', '역병 사도', '역병의 화신'], master: '지속 피해가 적 방어를 무시하고, 부패 영역 안 적의 상태 +1' },
    judge:  { n: '심판', c: '#ffd86a', g: '判', hidden: true, d: '강한 자에게 죄를 묻는다',
              unlock: '한 번의 도전에서 정예·보스 4마리 처치',
              res: '정예·보스에게 피해 +8%/단계 · 체력 낮은 적(30% 이하) 처치 시 MP +1',
              job: ['집행 견습', '심문관', '집행관', '심판자'], master: '최후 선고가 보스에게도 남은 체력 10% 이하면 즉사 (1층 1회)' },
    magma:  { n: '용암', c: '#ff7a2a', g: '熔', hidden: true, d: '땅을 녹여 전장을 차지한다',
              unlock: '한 번의 도전에서 화상 걸린 적 20마리 처치',
              res: '화상 피해 +10%/단계 · 불길 칸 위 적에게 피해 +8%/단계',
              job: ['불씨 견습', '용암술사', '분화술사', '용암의 화신'], master: '내가 만든 불길이 1걸음 더 남고, 화상 최대치 +5' },
    tempest:{ n: '폭풍', c: '#8ad8ff', g: '颶', hidden: true, d: '빗겨 가고 몰아친다',
              unlock: '한 번의 도전에서 적의 예고 공격 20번 피하기',
              res: '이동 직후 공격 +8%/단계 · 회피 +2%p/단계 (상한 안)',
              job: ['바람눈 견습', '폭풍술사', '폭풍 기수', '폭풍의 화신'], master: '예고 공격을 피하면 다음 공격 피해 +50%' }
  },

  /* 원소 × 속성 조합 이름 (명세 v1.0) */
  COMBO_NAMES: {
    fire:  { venom: '독화', blood: '혈염', shadow: '흑염', light: '정화염', arcane: '마염', ward: '화염 장벽' },
    frost: { venom: '부식수', blood: '혈빙', shadow: '심해', light: '성수', arcane: '빙결진', ward: '빙벽' },
    storm: { venom: '독뢰', blood: '혈뢰', shadow: '흑뢰', light: '신뢰', arcane: '마뢰', ward: '뇌전 장벽' },
    earth: { venom: '독진', blood: '혈석', shadow: '매장', light: '성역', arcane: '지맥', ward: '요새' },
    wind:  { venom: '독풍', blood: '혈풍', shadow: '암풍', light: '성풍', arcane: '마풍', ward: '풍벽' },
    steel: { venom: '독날', blood: '혈검', shadow: '흑철', light: '성철', arcane: '마검', ward: '철벽' }
  },
  /* 카드 → 계열. 연계 스킬은 재료 계열 모두에 1장씩 더해진다 */
  CARD_SCHOOL: {
    ember: 'fire', combust: 'fire', fireball: 'fire', meteor: 'fire',
    frost: 'frost', shatter: 'frost', nova: 'frost',
    static: 'storm', conduct: 'storm', chain: 'storm',
    venom: 'venom', plague: 'venom', toxic: 'venom', neuro: 'venom',
    serrate: 'steel', hemo: 'steel', leech: 'blood', bloodrite: 'blood',
    atk: 'steel', rage: 'steel', whirl: 'steel', mastery: 'steel',
    crit: 'shadow', luck: 'shadow', execute: 'shadow', dash: 'shadow',
    def: 'ward', thorns: 'ward', titan: 'ward', guard: 'ward',
    mind: 'arcane', manaflow: 'arcane', focus: 'arcane', echo: 'arcane', reso: 'arcane',
    vit: 'light', regen: 'light', phoenix: 'light', holy: 'light', prayer: 'light', smite: 'light',
    stone: 'earth', tremor: 'earth', aftershock: 'earth', quake: 'earth',
    evade: 'wind', tailwind: 'wind', gust: 'wind', cyclone: 'wind',
    voidtouch: 'void', voidshell: 'void', voidrift: 'void',
    entropy: 'chaos', chaosheart: 'chaos', chaosbolt: 'chaos',
    decay: 'plague', miasma: 'plague', rotfield: 'plague',
    sentence: 'judge', penance: 'judge', verdict: 'judge',
    moltenstep: 'magma', eruptcore: 'magma', eruption: 'magma',
    galestep: 'tempest', stormeye: 'tempest', stormlane: 'tempest',
    steam: ['fire', 'frost'], plasma: ['fire', 'storm'], thunderspin: ['steel', 'storm'],
    toxicfire: ['venom', 'fire'], icecage: ['frost', 'ward'], bladestorm: ['steel', 'shadow'],
    cataclysm: ['fire', 'frost', 'storm']
  },

  /* 히든 직업: need = {계열: 최소 장수}. 한 도전에서 처음 달성한 하나만 적용 */
  HIDDEN_JOBS: [
    { id: 'elemlord', n: '원소 군주', need: { chaos: 4, fire: 4, frost: 4, storm: 4 }, d: '원소 반응 피해 ×2, 반응 시 MP +3' },
    { id: 'plaguedoc', n: '역병 의사', need: { plague: 7, venom: 4 }, d: '독에 걸린 적 처치 시 HP +3 (층 한도 안)' },
    { id: 'bloodknight', n: '혈기사', need: { blood: 7, steel: 4 }, d: '출혈 중인 적에게 피해 +25%, 흡혈 +4%p (상한 안)' },
    { id: 'paladin', n: '성기사', need: { light: 7, steel: 4 }, d: '언데드에게 피해 +50%, 보호막을 얻으면 그 20%만큼 HP 회복' },
    { id: 'poisoner', n: '독살자', need: { venom: 7, fire: 4 }, d: '치명타 시 독 +4' },
    { id: 'stormblade', n: '폭풍검사', need: { tempest: 7, storm: 4 }, d: '이동할 때 30% 확률로 인접한 적에게 낙뢰 (공격력 50%, 감전 +2)' },
    { id: 'fortress', n: '대지의 요새', need: { earth: 7, ward: 4 }, d: '받는 피해 -12%, 가시 반사 피해 ×2' },
    { id: 'spellblade', n: '마검사', need: { arcane: 4, steel: 4 }, d: '스킬을 쓴 다음 근접 공격 피해 +40%' },
    { id: 'voidwalker', n: '공허 보행자', need: { void: 7, shadow: 4 }, d: '적 처치 시 모든 스킬 재사용 대기 -1' },
    { id: 'chaoslord', n: '혼돈의 군주', need: { chaos: 7, fire: 2, frost: 2, storm: 2 }, d: '모든 상태이상 부여량 +1' },
    { id: 'inquisitor', n: '이단심문관', need: { judge: 7, light: 4 }, d: '정예·보스에게 치명 +10%p, 최후 선고 대기 -2' },
    { id: 'magmalord', n: '용암 군주', need: { magma: 7, fire: 4 }, d: '분출 범위 +1, 불길 위 적 처치 시 MP +2' }
  ],

  /* 직업 일러스트가 있는 직업: '계열_단계' (assets/job/계열_단계.webp) */
  JOB_ART: ['fire_4', 'frost_4', 'storm_4', 'venom_4', 'blood_4', 'steel_4', 'shadow_4', 'ward_4', 'arcane_4'],

  /* 직업 승급 보상 (해당 단계에 처음 도달할 때 1회) */
  PROMOTE: { hp: 6, heal: 0.25 },


  /* 보스 2페이즈 (체력 50%): 대사·색. 진화체는 패턴도 바뀜 */
  BOSS_P2: {
    lord:   { line: '고작 이 정도로 심연을 넘보는가.', c: '#ff5a2a' },
    lord2:  { line: '이 심연째로 불태워 주마.', c: '#ff7a1a' },
    queen:  { line: '아이들아, 저것을 둘러싸라.', c: '#9be36a' },
    queen2: { line: '내 아이들아, 먹어 치워라.', c: '#b6ff3a' },
    giant:  { line: '움직이지 마라. 곧 멈출 테니.', c: '#8fe0ff' },
    giant2: { line: '얼어붙어라. 영원히.', c: '#bfefff' },
    king:   { line: '일어나라, 나의 병사들이여.', c: '#c8a0ff' },
    king2:  { line: '죽음은 나의 신하일 뿐.', c: '#b07cff' }
  },
  /* 2페이즈 전용 일러스트가 있는 보스 (assets/boss/<spr>_p2.webp). 없으면 기존 일러스트에 색 효과 */
  BOSS_P2_ART: [],

  /* ===== 상점 (심연석) =====
   * cat: stat 능력치 / eff 효과 / guide 인도서(1회성, 계열 카드 등장 +50% B1~5 · 시작 선택지 1장 보장) / once 1회성 / card 비전서(상점 해금 카드)
   * 가호(bless)는 폐지 — 산 가호는 개당 심연석 100 환급(build.js fixMeta)
   * cost: 단계별 가격 배열(max = 길이). req: 앞 노드 id (1단계 이상 보유 시 열림)
   * once 항목은 구매할 때마다 1개씩 쌓이고, 다음 도전 시작 때 1개 소모 */
  STONE: { floor: 1, elite: 2, boss: 10, bossEvo: 20, perk: 15 },
  SHOP: [
    { id: 'hp',   cat: 'stat', n: '생명력',   ic: '♥', cost: [30, 60, 100, 150, 210, 280], d: '최대 HP +4 / 단계' },
    { id: 'atk',  cat: 'stat', n: '공격',     ic: '⚔', cost: [50, 110, 180, 260], req: 'hp', d: '시작 공격력 +1 / 단계' },
    { id: 'def',  cat: 'stat', n: '방어',     ic: '⛨', cost: [50, 110, 180], req: 'hp', d: '방어력 +1 / 단계' },
    { id: 'mp',   cat: 'stat', n: '마나',     ic: '✧', cost: [40, 90], d: '최대 MP +5 / 단계' },
    { id: 'crit', cat: 'stat', n: '급소',     ic: '✶', cost: [70, 150], req: 'atk', d: '치명타 확률 +2%p / 단계' },
    { id: 'evd',  cat: 'stat', n: '민첩',     ic: '➶', cost: [70, 150], req: 'def', d: '회피 +2%p / 단계' },
    { id: 'reroll', cat: 'eff', n: '다시 뽑기', ic: '↻', cost: [60, 140], d: '카드 선택지를 다시 뽑기 1회 / 단계 (매 도전)' },
    { id: 'trap',   cat: 'eff', n: '함정 감지', ic: '◎', cost: [50], d: '이동할 때 주변 숨은 함정을 25% 확률로 발견' },
    { id: 'potion', cat: 'eff', n: '물약 숙련', ic: '⚗', cost: [70], req: 'trap', d: '회복약 회복량 40% → 50%' },
    { id: 'wpick',  cat: 'eff', n: '무기고',   ic: '⚒', cost: [150], req: 'reroll', d: '도전 시작 때 무기 종류 선택' },
    { id: 'stone',  cat: 'eff', n: '심연석 감각', ic: '◆', cost: [120, 240], d: '심연석 획득 +10% / 단계' },
    { id: 'xp',     cat: 'eff', n: '깨달음',   ic: '✺', cost: [80, 160], req: 'stone', d: '경험치 +5% / 단계' },
    { id: 'g_fire', cat: 'guide', s: 'fire', cost: [30] },
    { id: 'g_frost', cat: 'guide', s: 'frost', cost: [30] },
    { id: 'g_storm', cat: 'guide', s: 'storm', cost: [30] },
    { id: 'g_earth', cat: 'guide', s: 'earth', cost: [30] },
    { id: 'g_wind', cat: 'guide', s: 'wind', cost: [30] },
    { id: 'g_steel', cat: 'guide', s: 'steel', cost: [30] },
    { id: 'g_venom', cat: 'guide', s: 'venom', cost: [30] },
    { id: 'g_blood', cat: 'guide', s: 'blood', cost: [30] },
    { id: 'g_shadow', cat: 'guide', s: 'shadow', cost: [30] },
    { id: 'g_light', cat: 'guide', s: 'light', cost: [30] },
    { id: 'g_arcane', cat: 'guide', s: 'arcane', cost: [30] },
    { id: 'g_ward', cat: 'guide', s: 'ward', cost: [30] },
    { id: 'o_pot',     cat: 'once', n: '축복 물약',     ic: '⚱', cost: [25], d: '다음 도전 시작 회복약 +2' },
    { id: 'o_dice',    cat: 'once', n: '행운의 주사위', ic: '✧', cost: [40], d: '다음 도전 첫 레벨업 선택지에 전설 카드 1장 보장' },
    { id: 'o_map',     cat: 'once', n: '심연 지도',     ic: '⌖', cost: [30], d: '다음 도전 B1~B5 지도 전체 공개' },
    { id: 'o_feather', cat: 'once', n: '부활 깃털',     ic: '❦', cost: [60], d: '다음 도전에서 한 번 HP 30%로 부활' },
    { id: 'o_mark',    cat: 'once', n: '사냥꾼의 표식', ic: '⌘', cost: [35], d: '다음 도전 엘리트 출현 +50%, 엘리트 심연석 ×2' },
    { id: 'o_chest',   cat: 'once', n: '상자 행운',     ic: '✦', cost: [40], d: '다음 도전 보물상자 카드의 희귀 이상 등장 확률 증가' }
  ],
  /* 비전서: 구매해야 카드 선택지에 등장하는 카드 */
  SHOP_CARDS: [
    { id: 'meteor', cost: 150 }, { id: 'echo', cost: 150 }, { id: 'phoenix', cost: 180 },
    { id: 'titan', cost: 100 }, { id: 'reso', cost: 120 }, { id: 'cyclone', cost: 100 },
    { id: 'shatter', cost: 90 }, { id: 'execute', cost: 110 }
  ],
  BLESS_SLOTS: 1,

  /* 낡은 쪽지 (이스터에그): min~max 층에서만 나옴. hint=true는 공략 힌트 */
  NOTES: [
    { min: 1, max: 4, t: '계단은 내려갈수록 좁아진다. 돌아올 길은 처음부터 없었다.' },
    { min: 1, max: 4, hint: true, t: '굴쥐는 혼자 오지 않는다. 통로에 서서 한 마리씩 상대해라.' },
    { min: 2, max: 9, hint: true, t: '폭탄 벌레는 죽어서도 터진다. 멀리서 끝내라.' },
    { min: 3, max: 12, hint: true, t: '상자를 열기 전에 한 번 두드려 봐라. 대답하는 상자가 있다.' },
    { min: 3, max: 5, hint: true, boss: 'lord', t: 'B5의 군주는 바닥에 불의 원을 그린다. 원이 완성되기 전에 밖으로.' },
    { min: 4, max: 12, hint: true, t: '창병이 창을 뒤로 당기면, 그 줄에 서 있지 마라.' },
    { min: 4, max: 14, hint: true, t: '사제부터 죽여라. 놈이 살아 있는 한 아무것도 죽지 않는다.' },
    { min: 4, max: 14, hint: true, t: '망령은 칼을 비웃는다. 칼이 아닌 것을 써라.' },
    { min: 4, max: 99, hint: true, t: '분사구가 붉게 달아오르면 한 걸음 물러서라. 그것으로 충분하다.' },
    { min: 6, max: 99, hint: true, t: '머리 위에 왕관이 있는 놈과는 서두르지 마라.' },
    { min: 7, max: 10, hint: true, boss: 'queen', t: '거미 여왕의 새끼는 끝없이 나온다. 여왕을 먼저.' },
    { min: 8, max: 99, hint: true, t: '골렘이 두 팔을 들면 땅이 갈라진다. 갈라지는 줄을 봐라.' },
    { min: 12, max: 15, hint: true, boss: 'giant', t: '서리 거인은 느리다. 느린 것에게 붙어 있을 이유는 없다.' },
    { min: 16, max: 20, hint: true, boss: 'king', t: '해골 왕은 한 번에 죽지 않는다. 마지막 한 방을 아껴 둬라.' },
    { min: 1, max: 99, t: '오늘로 사흘째. 물은 떨어졌고, 벽 너머에서 누가 내 이름을 부른다.' },
    { min: 2, max: 99, t: '이 글을 읽는다면 나는 이미 아래층에 있다. 아니면, 아래층이 나를 데려갔거나.' },
    { min: 2, max: 99, t: '횃불을 세 번 껐다 켰다. 세 번 다 그림자가 하나 더 있었다.' },
    { min: 3, max: 99, t: '돌아가라. …아니, 이미 늦었겠지.' },
    { min: 3, max: 99, t: '벽에 손톱으로 새긴 숫자. 1, 2, 3 … 47에서 멈췄다.' },
    { min: 1, max: 99, t: '물약을 아꼈다. 아끼다 죽었다. 너는 그러지 마라.' },
    { min: 5, max: 99, t: '어둠이 말을 걸면 대답하지 마라. 대답하는 순간부터 어둠이 너를 부른다.' },
    { min: 6, max: 99, t: '이 층의 공기가 무겁다면 기분 탓이 아니다. 층마다 법칙이 있다.' },
    { min: 8, max: 99, t: '계단 아래에서 노랫소리가 들렸다. 아무도 없었다. 노래는 내 목소리였다.' },
    { min: 10, max: 99, t: '여기까지 온 사람은 셋이었다. 쪽지를 쓰는 건 나 하나다.' },
    { min: 1, max: 99, t: '내 이름이 새겨져 있었다. 죽은 날짜는 아직 오지 않았다.' },
    { min: 12, max: 99, t: '내가 멈추면 아래의 발소리도 멈췄다. 그런데 이번에는 멈추지 않았다.' }
  ],
  /* 작은 제단: 효과 문구 */
  SHRINE: { heal: '상처가 조금 아문다', mp: '머릿속이 맑아진다', shield: '희미한 빛이 몸을 감싼다' },
  /* 유물 (수치는 balance.js BAL.relic). t: 0 일반 · 1 희귀 · 2 전설(층 법칙 무효) · 3 신화(세계 법칙 변경 + 대가, 한 도전에 1개) */
  /* 테마 정체 (THEMES 순서): 구간 진입 연출 부제 */
  THEME_LORE: ['순례자들의 묘지', '신의 눈물이 썩은 늪', '신을 묶은 사슬의 용광로', '시간이 멈춘 곳', '운명을 적은 책들', '운명의 실', '잠긴 신의 신전', '수천의 순례자'],
  RELIC_TIER: [{ n: '일반', c: '#b9b4c8' }, { n: '희귀', c: '#5b95ea' }, { n: '전설', c: '#f2c14e' }, { n: '신화', c: '#ff5a7a' }],
  RELICS: {
    whet:     { t: 0, g: '砥', n: '무딘 숫돌', d: '공격력 +2, 치명 -3%p' },
    ironheart:{ t: 0, g: '鐵', n: '무쇠 심장', d: '최대 HP +20, 회피 -5%p' },
    moss:     { t: 0, g: '苔', n: '마나 이끼', d: '층 진입 시 MP 30% 회복' },
    shard:    { t: 0, g: '鏡', n: '거울 파편', d: '원거리 공격으로 받는 피해 -25%' },
    boots:    { t: 0, g: '靴', n: '철제 장화', d: '함정·분사구 피해 -50%' },
    oldmap:   { t: 0, g: '圖', n: '낡은 지도', d: '층 진입 시 계단 위치 표시' },
    feather:  { t: 0, g: '羽', n: '깃털 망토', d: '회피 +4%p (상한 35%)' },
    hourglass:{ t: 0, g: '砂', n: '깨진 모래시계', d: '층마다 첫 피격 피해 무효' },
    emberjar: { t: 1, g: '火', n: '불씨 병', d: '화상 최대치 +5' },
    rod:      { t: 1, g: '雷', n: '피뢰침', d: '감전 최대치 +2' },
    rottooth: { t: 1, g: '牙', n: '썩은 이빨', d: '적의 독이 더 천천히 줄어듦 (+1걸음)' },
    weight:   { t: 1, g: '錘', n: '무게추', d: '기절한 적에게 피해 +20%' },
    hone:     { t: 1, g: '刃', n: '숫돌 가루', d: '출혈 피해 +30%' },
    holy:     { t: 1, g: '聖', n: '성유물', d: '언데드(해골·망령·해골 왕)에게 피해 +25%' },
    horn:     { t: 1, g: '角', n: '사냥꾼의 뿔피리', d: '정예 출현 +30%, 정예 경험치 +50%' },
    bloodpact:{ t: 1, g: '契', n: '피 묻은 계약서', d: '흡혈 +4%p (상한 안), 회복약 효과 -30%' },
    grail:    { t: 2, g: '杯', n: '정화된 성배', d: '층 법칙 「쇠약한 회복」「목마름」 무효' },
    heart:    { t: 2, g: '心', n: '얼지 않는 심장', d: '층 법칙 「얼어붙는 공기」「얼음 갑옷」 무효' },
    antidote: { t: 2, g: '解', n: '해독의 반지', d: '받는 독 피해 -50%, 층 법칙 「독 안개」 무효' },
    hood:     { t: 2, g: '帽', n: '차광 두건', d: '층 법칙 「좁은 시야」「짙은 어둠」 무효' },
    balance:  { t: 2, g: '衡', n: '균형의 추', d: '층 법칙 「부서지는 방패」「심연의 압력」 무효' },
    resostone:{ t: 2, g: '鳴', n: '공명석', d: '계열 I단계를 1장 빨리 (I만)' },
    pactring: { t: 2, g: '環', n: '계약의 반지', d: '스킬 대기 -1, 최대 HP -15%' },
    abysseye: { t: 2, g: '眼', n: '심연의 눈', d: '숨은 함정 표시, 잠든 적도 미니맵에 표시' },
    aegis:    { t: 3, g: '盾', n: '영원의 방패', d: '층 진입 시 보호막 최대 HP 20% (상한 60%) · 대가: 회복약 효과 -30%' },
    serpent:  { t: 3, g: '蛇', n: '독 먹는 뱀', d: '받는 독 피해 -60% · 대가: 내가 거는 독 -30%' },
    sand:     { t: 3, g: '時', n: '시간의 모래', d: '층 법칙이 1개 적게 붙음 · 대가: 심연석 -25%' },
    crown:    { t: 3, g: '冠', n: '피의 왕관', d: '흡혈 상한 15% → 25% · 대가: 최대 HP -20%' },
    dice:     { t: 3, g: '骰', n: '쌍둥이 주사위', d: '카드 선택지 +1 · 대가: 다시 뽑기 불가' },
    scale:    { t: 3, g: '秤', n: '황금 저울', d: '심연석 +40% · 대가: 적 체력 +15%' },
    earth:    { t: 3, g: '岩', n: '굳은 대지', d: '적 빙결·기절 면역 1걸음 짧게 (최소 2) · 대가: 받는 피해 +10%' },
    abyssh:   { t: 3, g: '淵', n: '심연의 심장', d: '스킬 피해 +25% · 대가: 층 진입 MP 회복 없음' },
    sealchain:{ t: 2, g: '鎖', n: '봉인 사슬', d: '저주 효과 절반 (장점 유지), 층 법칙 「저주받은 층」 무효' },
    abysspact:{ t: 3, g: '約', n: '심연과의 계약', d: '저주 효과 무효 (장점 유지) · 대가: 층 진입 HP 회복 없음' }
  },
  /* 저주 (8단계): 저주 무기에 하나. 장점 + 저주 효과. 줍기 전에는 정체 불명, 장착하면 드러남. 정화의 샘에서 저주만 지우고 장점은 절반 */
  CURSES: {
    hunger:   { n: '굶주림',   up: '공격력 +30%',             dn: '최대 HP -25%' },
    thirst:   { n: '갈증',     up: '주는 피해 +25%',          dn: '회복약 사용 불가' },
    price:    { n: '피의 대가', up: '치명 +15%p',              dn: '전투 중 걸음마다 HP -1' },
    bind:     { n: '속박',     up: '무기 등급 +1단계',        dn: '다음 보스 처치 전까지 이 칸 무기 교체 불가' },
    noise:    { n: '소음',     up: '경험치 +30%',             dn: '층에 잠든 적이 없음' },
    greed:    { n: '탐욕',     up: '심연석 +50%',             dn: '받는 피해 +15%' },
    forget:   { n: '망각',     up: '스킬 피해 +30%',          dn: '층 진입 시 MP 0' },
    unluck:   { n: '불운',     up: '옵션 수치 ×1.5',          dn: '층마다 함정 +2, 함정 감지 불가' },
    blind:    { n: '맹목',     up: '치명 피해 +0.5배',        dn: '시야 -2' },
    bleedc:   { n: '피 흘림',  up: '흡혈 +5%p (상한 안)',     dn: '층 진입 시 출혈 3' },
    silence:  { n: '침묵',     up: '공격력 +20%',             dn: '스킬 MP +40%' },
    coldblood:{ n: '냉혈',     up: '원소 상태 부여 +1',       dn: '모든 회복 -25%' }
  },
  /* 계승 무기 (8단계): 주 계열 III 이상으로 보스 처치 → 보관함에 새겨짐. 들면 그 계열 카드 +2장 취급(빌드에 없으면 +1) */
  HEIRS: {
    fire: { n: '잿불 검', type: 'sword' },      frost: { n: '서리송곳 창', type: 'spear' },   storm: { n: '전류 단검', type: 'dagger' },
    earth: { n: '바위 망치', type: 'hammer' },  wind: { n: '바람깃 활', type: 'bow' },        steel: { n: '강철 대도끼', type: 'axe' },
    venom: { n: '독니 단검', type: 'dagger' },  blood: { n: '혈흔 도끼', type: 'axe' },       shadow: { n: '그림자 비수', type: 'dagger' },
    light: { n: '새벽 지팡이', type: 'staff' }, arcane: { n: '마나 결정 지팡이', type: 'staff' }, ward: { n: '맹세의 망치', type: 'hammer' }
  },
  /* 층 법칙 (수치는 balance.js BAL.law). later: 아직 없는 시스템이 필요해 나오지 않음 */
  LAWS: {
    dim:       { n: '좁은 시야', g: '暗', d: '시야 -1' },
    traps:     { n: '흩어진 함정', g: '罠', d: '함정이 더 많다' },
    rats:      { n: '굶주린 쥐', g: '鼠', d: '굴쥐 무리 하나가 더 있다' },
    bats:      { n: '떠도는 박쥐', g: '蝠', d: '흡혈박쥐 무리 하나가 더 있다' },
    murky:     { n: '탁한 물', g: '濁', d: '마나약 효과 -30%' },
    weakheal:  { n: '쇠약한 회복', g: '衰', d: '모든 회복 -20%' },
    coldair:   { n: '얼어붙는 공기', g: '凍', d: '전투 중 10걸음마다 냉기 1' },
    poisonfog: { n: '독 안개', g: '毒', d: '받는 독 피해 +30%' },
    heavy:     { n: '무거운 발', g: '重', d: '넉백 거리 -1, 회피 -5%p' },
    dryspring: { n: '메마른 샘', g: '渴', d: '재생·MP 자연 회복 한도 절반' },
    alert:     { n: '경계하는 적', g: '警', d: '잠든 적이 없다' },
    dark:      { n: '짙은 어둠', g: '闇', d: '시야 -2, 원거리 사거리 -1' },
    shell:     { n: '단단한 껍질', g: '殼', d: '적 방어 +30%' },
    mpcost:    { n: '흩어지는 마력', g: '散', d: '스킬 MP +25%' },
    boilblood: { n: '끓는 피', g: '沸', d: '흡혈 -50%' },
    iceguard:  { n: '얼음 갑옷', g: '氷', d: '적에게 거는 냉기 절반' },
    burnfloor: { n: '타오르는 바닥', g: '炎', d: '불길 타일 +6' },
    brittle:   { n: '부서지는 방패', g: '碎', d: '보호막 감소 8% → 15%/걸음' },
    elitefl:   { n: '정예의 층', g: '精', d: '정예 출현 2배' },
    immune:    { n: '면역의 땅', g: '免', d: '적 기절·빙결 면역 +2걸음' },
    nokillheal:{ n: '피의 대가', g: '血', d: '처치로 얻는 회복 없음' },
    hunter:    { n: '추적자', g: '追', d: '깨어 있는 정예 하나가 처음부터 쫓아온다' },
    cursedfl:  { n: '저주받은 층', g: '呪', d: '이 층에서 나온 무기 30% 저주' },
    pressure:  { n: '심연의 압력', g: '壓', d: '받는 피해 +15%' },
    oblivion:  { n: '망각', g: '忘', d: '층 진입 시 스킬 대기 전부 최대' },
    mirror:    { n: '거울 군단', g: '鏡', d: '정예에게 내 원소 상태 절반' },
    broken:    { n: '끊긴 공명', g: '斷', d: '공명 단계 -1 (최소 I)' },
    thirst:    { n: '목마름', g: '枯', d: '회복약·마나약 효과 -40%' },
    cursefl:   { n: '저주 층', g: '詛', d: '이 층에서 나온 무기 모두 저주, 저주 효과 ×1.5' }
  },
  /* 이스터에그 2차: 작은 축복 · 특수 NPC (도움을 주고 사라짐) */
  EGG: {
    candle: { n: '마지막 촛불', t: '꺼진 촛대 사이에 불씨 하나가 남아 있다.', got: '다음에 받는 피해 절반' },
    tomb:   { n: '이름 없는 묘비', t: '이름이 지워진 묘비. 잊힌 순례자의 기도가 아직 남아 있다.', got: 'HP 회복' },
    coin:   { n: '순례자의 동전', t: '막다른 길에 동전 몇 닢. 돌아가지 못한 자의 여비다.', got: '심연석' },
    well:   { n: '고요한 우물', t: '물은 말랐지만 바닥에 희미한 마력이 고여 있다.', got: 'MP 회복' },
    statue: { n: '부서진 성상', t: '성상의 손이 떨어져 있다. 파편에 축복이 남아 있다.', got: '다음 회복약 효과 +50%' },
    cloak:  { n: '따뜻한 망토', t: '버려진 배낭 속 망토에 아직 온기가 남아 있다.', got: '다음 층 첫 함정·지형 피해 절반' },
    guide:  { n: '눈먼 안내자', npc: true, t: '“계단은 보이지 않아도 들리는 법이지.”', got: '계단 위치를 알려 주고 사라졌다' },
    monk:   { n: '망자의 수도사', npc: true, t: '“기도는 살아 있는 자의 것이야.”', got: '상처를 돌봐 주고 사라졌다' },
    spring: { n: '정화의 샘', t: '맑은 물이 고여 있다. 손을 담그자 무기에 얽힌 것이 풀려 나간다.', got: '저주 해제 (장점은 절반 남음)' },
    child:  { n: '계단의 아이', npc: true, t: '“아래에서 누가 네 이름을 부르고 있어.”', got: '다음 층 정예 위치를 미리 알게 된다' }
  },
  /* 보스 공략 메모: 다음 보스의 실제 패턴에 맞춰 나옴 (kind 기준) */
  BOSS_MEMO: {
    giant: { n: '마지막 방어 명령', t: '“방패는 멀쩡했다. 방패를 든 자는 멀쩡하지 않았다.”', hint: '냉기 폭발은 막지 말고 범위 밖으로' },
    lord:  { n: '사냥꾼의 유언', t: '“머리 위를 보지 마라. 네 발밑의 그림자를 봐라.”', hint: '발밑 화염진이 그려지면 원 밖으로' },
    queen: { n: '검게 변한 장부', t: '“죽여도 다시 태어난다. 우리가 베어야 할 것은 그것들이 아니었다.”', hint: '새끼보다 여왕을 먼저' },
    king:  { n: '검게 변한 장부', t: '“죽여도 다시 태어난다. 우리가 베어야 할 것은 그것들이 아니었다.”', hint: '부하보다 왕을 먼저, 되살아남에 대비' }
  },

  /* 특전 누적 보상: 달성한 특전 개수에 따라 자동 적용 */
  PERK_MILESTONES: [
    { n: 3,  d: '심연석 획득 +10%' },
    { n: 5,  d: '시작 회복약 +1' },
    { n: 7,  d: '가호 2개 동시 장착' },
    { n: 10, d: '시작 공격력 +2, 최대 HP +10' }
  ],

  /* 특전: 영구 기록. 달성하면 다음 도전부터 시작 보너스가 자동 적용 */
  PERKS: [
    { id: 'boss1', n: '첫 봉인 해제', cond: 'B5 보스 처치', d: '시작 회복약 +1' },
    { id: 'deep10', n: '심연 탐험가', cond: 'B10 도달', d: '시작 스킬 선택지 4장' },
    { id: 'flawless', n: '불가침', cond: '보스에게 한 번도 맞지 않고 처치', d: '시작 보호막 15' },
    { id: 'slayer', n: '학살자', cond: '한 걸음에 적 4마리 처치', d: '시작 공격력 +2' },
    { id: 'alchemist', n: '원소학자', cond: '한 번의 도전에서 원소 반응 20회', d: '시작 시 상태이상 카드 1장 무작위 획득' },
    { id: 'smith', n: '전설의 대장장이', cond: '전설 무기 획득', d: '시작 무기 고급 등급' },
    { id: 'master', n: '마스터', cond: '아무 계열 IV단계 달성', d: '공명 I단계가 1장부터 활성' },
    { id: 'secret', n: '비밀의 발견자', cond: '히든 직업 달성', d: '획득 경험치 +10%' },
    { id: 'ascetic', n: '금욕', cond: '물약을 쓰지 않고 B10 도달', d: '시작 최대 MP +10' },
    { id: 'deep20', n: '심연의 주민', cond: 'B20 도달', d: '시작 레벨 2' }
  ]
};
