# 작업 규칙 (Claude용)

## 프로젝트
- 턴제 픽셀 로그라이크 「영겁의 계단 : 남겨진 자, 수많은 운명」(Stairway of Eternity: The One Left Behind, Countless Fates — 확정. 이전 이름 심연의 계단). 빌드 단계 없이 `index.html`을 그대로 GitHub Pages로 배포한다.
- 게임 코드는 기능별 파일로 나뉜다: `core` · `data` · `build` · `fx` · `world` · `combat` · `run` · `telegraph`(공격 예고) · `elements`(원소·속성 조합) · `laws`(5층 구간·층 법칙) · `ambient`(배경 모션) · `beyond`(벽 너머 목격: 심연 생태계·이상현상 39종, 연출 전용 — 데이터 `CT.BEYOND`, 수치 `BAL.beyond`, 검증 `tools/test_beyond.py`) · `cover`(메인 화면 랜덤 표지 5종·모션·진행 연동 복선 — 그림 `assets/title/`, 보정 `python3 tools/title/grade.py`, 스티커 `s_*.webp`) · `floorart`(테마별 바닥·벽·보스방 문양, 층마다 미리 그림) · `relics`(유물) · `cards` · `cardsx`(공용·정수 카드·스킬 갈래) · `unique`(계열 고유 카드 24 — `BAL.uq`, 검증 `tools/test_unique.py`) · `hidden`(히든 6) · `curses`(저주·보관함·계승) · `motion`(시전·타격·상태 입자·긴장감 연출) · `vfx`(적 공격 동작·타격·정예/보스 기운·공격 예고·상태 아이콘, motion 다음) · `gicons`(GPT 아이콘 목록, 자동 생성 — content 다음) · `icons`(스킬 아이콘 순서표, data 다음 — 그림은 `assets/icons/`, 다시 그리기 `python3 tools/icons/draw_icons.py`·`draw_frames.py`) · `ui` · `render` · `input` · `auto`(자동 메뉴: 일반 전투·줍기·샘·회복약·계단, 멈춤 조건 — `BAL.auto`) (`js/*.js`). `index.html`의 순서대로 읽히고 최상위 선언을 서로 공유한다. 빌드 단계 없음. 새 파일을 만들면 `index.html`에 순서를 지켜 추가한다.
- 수치는 `js/balance.js`의 `window.ABYSS_BAL`(코드에서 `BAL`). 숫자를 코드에 새로 박지 말고 여기에 둔다. 이름·설명 같은 기획 데이터는 `js/content.js`의 `window.ABYSS_CONTENT`.
- 피해는 유형으로 구분한다(`DT`: melee·shot·spell·dot·proc·reflect·env·cost). 흡혈은 melee·shot만, HP 비용은 피격 효과를 일으키지 않는다.
- 모든 화면 문구는 한국어. 기획 문서는 미사여구 없이 수치·조건 위주로 쓴다.

## 화면 기준
- 모바일(세로) 우선으로 만든다. 사용자가 휴대폰으로 확인한다.
- 테두리·UI 요소 이미지를 모바일 기준으로 만든 뒤 PC 풀 화면에서 어색하면, PC용 이미지를 따로 만들지 먼저 사용자에게 묻는다.

## 작업 순서
1. 작업 시작 시 예상 소요 시간을 먼저 알린다.
2. 수정 후 반드시 `python3 tools/smoke.py 600`과 `python3 tools/test_rules.py`(절대 규칙) 실행 — 콘솔 오류 0, PASS여야 커밋한다. 해당 시스템을 건드리면 `test_elements`·`test_laws`·`test_relics`·`test_hidden`·`test_curses`·`test_eggs`도 실행. 난이도 확인은 `python3 tools/bot.py 5`(강화 없이 중앙값 B8 전후, `python3 tools/bal.py 16 s1`로 상점 강화 단계별 측정).
3. 화면이 바뀌면 PC(1600×900)와 모바일(390×760) 스크린샷을 직접 확인한다. 모션은 깜빡임·잔상 오류가 없는지 본다.
4. `CHANGELOG.md`에 날짜·버전·변경 요약을 추가하고 `docs/ROADMAP.md` 진행 상태를 갱신한다.
5. 커밋 메시지는 한국어 한 줄 요약 + 필요 시 본문.

## 지켜야 할 게임 규칙 (악용 방지)
- 재생은 전투 중에만, 층마다 한도 있음. MP 자연 회복도 층 한도.
- 보호막 상한 최대 HP 60%, 매 턴 8% 감소. 빙결·기절 후 면역 턴.
- 흡혈은 근접·사격만. 소환된 적은 경험치 없음.
- 새 기능을 넣을 때 위 규칙을 우회하는 경로가 생기지 않는지 확인한다.

## 저장 데이터 (localStorage)
- `abyss_save_v2` 진행 슬롯 3개 `{v:2, slots:[{diff, run}|null], last}` — 판은 자기 슬롯(`P.slot`)에만 저장.
- `abyss_meta_v2` 특전·도감·심연석(`stone`)·상점(`shop`)·1회성(`once`, 인도서 포함)·보관함(`stash`: vault·heir·cap)·난이도별 최고 층(`best`)·최근 난이도(`lastDiff`). 슬롯끼리 공유.
- v1 키(`abyss_meta_v1`·`abyss_best`·`abyss_save_v1`)는 첫 실행 때 한 번만 옮기고(진행 판은 도달 층만큼 심연석 정산) 이후 읽지 않는다.
- 저장 구조를 바꾸면 키 버전을 올리고 이전 키는 무시한다.
- 기록 코드는 `ABYSS2.`(메타 + 슬롯). 다른 기기의 `ABYSS1.` 코드도 계속 읽는다(진행 판은 심연석 정산). 구조를 또 바꾸면 `ABYSS3.`으로 올리고 이전 읽기를 유지한다. 검증: `python3 tools/test_transfer.py`, `python3 tools/test_slots.py`.

## 그림 추가 절차
- 도트 시트(초록 배경 격자): 원본을 `assets/raw/`에 두고 `tools/px/build_atlas.py`의 `add(...)`에 이름·격자를 적은 뒤 `python3 tools/px/build_atlas.py` → `assets/px/atlas.png`·`js/px_atlas.js` 재생성. 이름이 `SPR` 키(적 type·보스 spr·hp·mp·chest·stairs·doorC/doorS·p<테마><번호>)와 같으면 자동 교체, `w_<무기>`는 무기.
- 초록 배경 그림: `python3 tools/key_one.py 원본.png assets/<폴더>/<이름>.webp` → 원본은 `assets/raw/`에 보관.
- 직업: `assets/job/<계열>_<단계>.webp` 후 `content.js`의 `JOB_ART`에 `'계열_단계'` 추가.
- 보스 2페이즈: `assets/boss/<spr>_p2.webp` 후 `BOSS_P2_ART`에 추가. 테마 배경: 원본 `assets/raw/theme/` → `python3 tools/title/grade_theme.py`(채도·밝기 통일 + 1.5배) → `assets/theme/` + `js/run.js`의 `THEME_IMG`(THEMES 순서, 없는 테마는 null). 메인 표지: 원본 `assets/raw/title/TITLE_0N_{PC,MOBILE}.png` → `python3 tools/title/grade.py` → `assets/title/`, 좌표는 `js/cover.js`의 `COV_ART`(원본 픽셀).
- UI 장식: GPT 그림 `assets/raw/ui_gpt_*.png` → `python3 tools/ui/cut_gpt.py` → `assets/ui/gpt/*.webp`(현재 사용). 예전 SVG는 `python3 tools/ui/draw_orn.py` → `assets/ui/orn/`. HUD 아이콘: `python3 tools/icons/cut_hud.py`.
- GPT 아이콘 시트(유물·법칙·상점·특전·무기·히든 문장): 원본 `assets/raw/gpt_icons/sNN.png` → 배정표 `tools/icons/gicon_map.py`(시트·칸 → id) → `python3 tools/icons/cut_gpt_icons.py`(`--sheet`로 번호 확인용 시트) → `assets/icons/<종류>/<id>.webp` + `js/gicons.js`. 코드에서는 `gImg(종류,id,대체)`·`GI(종류,id)`.
- 테마 추가: `js/core.js`의 `THEMES`에 팔레트·`base`(소품·음악·타일 장식 기준 0~3)·`boss`·`amb`·`fav` 지정. 구간 추첨은 `js/laws.js`.
