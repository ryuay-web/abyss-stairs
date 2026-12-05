/* 영겁의 계단 — 스킬 아이콘 (GPT 그림 128px 칸, assets/icons/skills.webp 가로 한 줄 — tools/icons/cut_skills.py) + 등급 테두리 (44×44, assets/icons/frames.png)
 * 예전 32도트 그림은 tools/icons/draw_icons.py(→ skills.png, 지금은 안 씀), 테두리는 draw_frames.py. 그림 시트로 바꿀 때는 같은 순서로 칸을 채워 덮어쓰면 된다.
 * 아이콘 순서(ICON_ORDER): 스킬 id 그대로, 히든 계열 각성기는 'awk_계열'.
 * 테두리 칸: 0 일반 · 1 희귀 · 2 영웅 · 3 전설 · 4 연계 덧그림 · 5 히든 덧그림 */
const ICON_ORDER=['fireball', 'whirl', 'guard', 'toxic', 'nova', 'chain', 'dash', 'meteor', 'quake', 'gust', 'cyclone', 'prayer', 'smite', 'bloodrite', 'voidrift', 'chaosbolt', 'rotfield', 'verdict', 'eruption', 'stormlane', 'steam', 'plasma', 'thunderspin', 'toxicfire', 'icecage', 'bladestorm', 'cataclysm', 'awk_void', 'awk_chaos', 'awk_plague', 'awk_judge', 'awk_magma', 'awk_tempest'];
const ICON_IDX={};ICON_ORDER.forEach((k,i)=>ICON_IDX[k]=i);
const hasIcon=id=>id in ICON_IDX;
const iconIdx=id=>ICON_IDX[id];
