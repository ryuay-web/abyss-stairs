# 심연의 계단 (Abyss Stairs)

브라우저에서 바로 하는 턴제 픽셀 로그라이크 던전 게임.

- **플레이**: https://ryuay-web.github.io/abyss-stairs/
- PC: 방향키·WASD 이동, 1–6 스킬, F 사격, Space 대기·탐색, Q/E 물약, Enter 계단·문
- 모바일: 화면 탭으로 이동(먼 칸을 탭하면 자동 이동), 하단 버튼

## 폴더 구조

| 경로 | 내용 |
|---|---|
| `index.html` | 화면 뼈대 |
| `css/style.css` | 화면 디자인 (PC·모바일 반응형) |
| `js/balance.js` | 밸런스 수치 (곡선·드롭·상한·상태이상) |
| `js/content.js` | 계열·직업·히든 직업·특전·상점 데이터 (이름·설명) |
| `js/core.js` ~ `js/input.js` | 게임 엔진 (공통·데이터·계열·연출·던전·전투·진행·카드·화면·그리기·입력) |
| `tools/sim/` | 밸런스 시뮬레이터 |
| `assets/boss/` | 게임에 쓰는 보스 등장 일러스트 (배경 제거 WebP) |
| `assets/raw/` | GPT로 만든 보스 일러스트 원본 |
| `assets/pixel/` | 보스 도트 시트 |
| `docs/` | 설계 문서, 로드맵 |
| `tools/` | 단일 파일 빌드, 자동 플레이 테스트, 이미지 처리 스크립트 |

## 단일 HTML 파일 만들기

```
python3 tools/build_single.py
```

`dist/심연의 계단 RPG.html` 한 파일로 합쳐집니다. 메신저로 보내거나 오프라인에서 열 때 사용합니다.

## 테스트

```
pip install playwright && playwright install chromium
python3 tools/smoke.py 600     # 무작위 600입력 자동 플레이, 콘솔 오류 확인
```

## 음원
배경음악은 [tonejs-instruments](https://github.com/nbrosowsky/tonejs-instruments)(MIT) 악기 샘플로 렌더했다. 렌더 스크립트: `tools/music/compose.py`.
