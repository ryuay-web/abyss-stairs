/* ── 메인 화면 표지: 랜덤 5종 + 환경 모션 + 진행 연동 복선 ──
 * 그림: assets/title/TITLE_0N_{PC,MOBILE}.webp (원본 assets/raw/title, 보정 tools/title/grade.py). 좌표는 원본(1672×941 / 941×1672) 픽셀.
 * 화면이 세로면 MOBILE, 가로면 PC 그림. 같은 진입 동안 표지는 바뀌지 않고(회전해도 같은 번호), 직전 표지는 제외.
 * 한 장짜리 그림이라 그림 속 물체를 옮기지 않는다 — 빛·입자·안개·덧그림(불꽃·책·균열·그림자)만 캔버스에 얹는다.
 * 진행 연동(직접 설명하지 않음): 01 꺼진 촛불(사망)·창 윤곽 빛(열린 봉인) / 02 손바닥 균열(보스 종류) / 03 화로(보스 종류)
 *   / 04 빈자리의 책(사망 후 진행 판 없음)·직전 계열 문장 / 05 빛 조각 수(도움 NPC)·새소리(바깥빛 목격).
 * 수치 BAL.cover. 난수는 게임과 분리(covR). 저사양(배경 효과 끔)·prefers-reduced-motion이면 움직임 없이 덧그림만. */
const covR = beyRng((Date.now() ^ 0x9e3779b9) >>> 0);
const COV_ART = [
  { id: 1,
    pc: { src: 'assets/title/TITLE_01_PC.webp', w: 1672, h: 941, ax: .78, ay: .5, cam: [717, 733], zoom: .05,
      lantern: [1344, 497], candles: [[1194, 530], [1084, 579], [1008, 610], [944, 636], [900, 653], [862, 666], [830, 678], [805, 688], [783, 700]],
      win: [[878, 210], [882, 330], [1100, 417], [1175, 158]], fog: [600, 560, 980, 820], voidZ: [140, 160, 560, 620],
      dust: { box: [0, 0, 1672, 941], rate: 7, vx: [-4, 4], vy: [10, 24], col: '#9aa4b0' } },
    mo: { src: 'assets/title/TITLE_01_MOBILE.webp', w: 941, h: 1672, ax: .5, ay: .5, cam: [560, 995], zoom: .05,
      lantern: [305, 829], candles: [[396, 893], [451, 929], [488, 951], [510, 966], [527, 978], [541, 987]],
      win: [[140, 480], [540, 640], [840, 640]], fog: [400, 720, 760, 1020], voidZ: [470, 560, 760, 860],
      dust: { box: [0, 0, 941, 1672], rate: 6, vx: [-4, 4], vy: [10, 24], col: '#9aa4b0' } } },
  { id: 2,
    pc: { src: 'assets/title/TITLE_02_PC.webp', w: 1672, h: 941, ax: .85, ay: .5, cam: [1063, 402], zoom: 0,
      orb: [1063, 402], halo: 42, bg: '#22221f', palm: [935, 548], pw: 260, grasp: [1190, 290], voidZ: [600, 40, 960, 330],
      hands: [[720, 470, 1240, 620], [1090, 60, 1640, 320]], dust: { box: [0, 0, 1672, 941], rate: 3, vx: [-3, 3], vy: [6, 14], col: '#b8ad98' } },
    mo: { src: 'assets/title/TITLE_02_MOBILE.webp', w: 941, h: 1672, ax: .5, ay: .5, cam: [476, 812], zoom: 0,
      orb: [476, 812], halo: 60, bg: '#322c24', palm: [420, 975], pw: 260, grasp: [560, 650], voidZ: [60, 560, 360, 800],
      hands: [[120, 890, 660, 1050], [420, 440, 900, 740]], dust: { box: [0, 0, 941, 1672], rate: 3, vx: [-3, 3], vy: [6, 14], col: '#b8ad98' } } },
  { id: 3,
    pc: { src: 'assets/title/TITLE_03_PC.webp', w: 1672, h: 941, ax: .8, ay: .5, cam: [1222, 520], zoom: .025, pan: .008,
      candles: [[1033, 628], [1050, 632], [1066, 625], [877, 657], [890, 667], [905, 672], [1399, 627], [1411, 631], [1423, 637], [1530, 661]],
      braz: [[781, 514], [937, 514], [1522, 511], [1646, 507]], bw: 104, ban: [[1640, 560, 1]], fog: [640, 650, 1660, 780],
      shadow: [[1222, 52], [1243, 105], [1252, 165], [1265, 215], [1300, 240], [1340, 248], [1380, 238], [1405, 210], [1420, 185], [1478, 180], [1470, 240], [1480, 320], [1500, 400], [1515, 470], [975, 470], [985, 400], [1005, 320], [1010, 240], [1000, 188], [1050, 190], [1065, 215], [1100, 240], [1140, 245], [1175, 232], [1195, 200], [1200, 160], [1205, 105]],
      dust: { box: [600, 0, 1672, 941], rate: 4, vx: [-3, 3], vy: [-6, 6], col: '#d0a080' } },
    mo: { src: 'assets/title/TITLE_03_MOBILE.webp', w: 941, h: 1672, ax: .5, ay: .5, cam: [467, 946], zoom: .025, pan: .006,
      candles: [[322, 1015], [345, 1019], [330, 1031], [222, 1069], [244, 1068], [597, 1014], [619, 1016], [630, 1032], [698, 1068], [719, 1069]],
      braz: [[148, 913], [265, 913], [691, 913], [801, 913]], bw: 92, ban: [[30, 600, 0], [911, 600, 1]], fog: [120, 1070, 820, 1200],
      shadow: [[470, 515], [492, 565], [500, 600], [505, 640], [525, 690], [560, 705], [600, 690], [625, 655], [640, 625], [700, 598], [695, 680], [690, 780], [685, 900], [250, 900], [255, 780], [250, 680], [245, 598], [310, 625], [320, 660], [345, 692], [385, 705], [420, 690], [440, 650], [445, 600], [452, 565]],
      dust: { box: [0, 300, 941, 1672], rate: 4, vx: [-3, 3], vy: [-6, 6], col: '#d0a080' } } },
  { id: 4,
    pc: { src: 'assets/title/TITLE_04_PC.webp', w: 1672, h: 941, ax: .8, ay: .5, cam: [1110, 600], zoom: .04,
      flame: [1346, 420], lights: [[625, 425], [867, 158], [883, 458], [792, 642], [625, 642]], page: [1235, 612], pageW: 200,
      gap: [1450, 170, 1542, 400], fog: [600, 150, 840, 720], dust: { box: [700, 150, 1672, 900], rate: 5, vx: [-6, 6], vy: [-5, 5], col: '#e8d2a8' } },
    mo: { src: 'assets/title/TITLE_04_MOBILE.webp', w: 941, h: 1671, ax: .5, ay: .5, cam: [470, 985], zoom: .04,
      flame: [651, 748], lights: [[250, 300], [456, 300], [284, 500], [456, 496], [320, 640], [424, 640]], page: [620, 985], pageW: 240,
      gap: [810, 610, 890, 770], fog: [290, 200, 520, 820], dust: { box: [80, 300, 941, 1400], rate: 5, vx: [-6, 6], vy: [-5, 5], col: '#e8d2a8' } } },
  { id: 5,
    pc: { src: 'assets/title/TITLE_05_PC.webp', w: 1672, h: 941, ax: .8, ay: .5, cam: [1192, 60], zoom: .04,
      open: [1192, 45], ray: [60, 690], pil: [1203, 800], rock: [1020, 941, 680], voidZ: [1290, 260, 1470, 600], dust: { box: [700, 0, 1672, 941], rate: 4, vx: [-3, 3], vy: [4, 12], col: '#a8b8c8' } },
    mo: { src: 'assets/title/TITLE_05_MOBILE.webp', w: 941, h: 1672, ax: .5, ay: .5, cam: [482, 120], zoom: .04,
      open: [482, 120], ray: [140, 1080], pil: [484, 1140], rock: [420, 1672, 560], voidZ: [560, 520, 780, 880], dust: { box: [0, 0, 941, 1672], rate: 4, vx: [-3, 3], vy: [4, 12], col: '#a8b8c8' } } }
];
const TCOV = { c: null, v: null, port: null, t: 0, raf: 0, ps: [], fog: [], ev: [], pr: null, silent: false, still: false, emb: null, lt: 0, k: 1, cw: 0, ch: 0, dpr: 1 };
const BOSS4 = ['king', 'queen', 'lord', 'giant'];
/* 모션용 스티커(초록 배경 제거본, 원본 assets/raw/title/sticker): 표지마다 필요한 것만 불러옴 */
const COV_STK = { 3: ['crown', 'flame', 'banner'], 4: ['book'], 5: ['rock'] }, STK = {};
function covStk(id) { for (const n of COV_STK[id] || []) if (!STK[n]) { const im = new Image(); im.src = AS(`assets/title/s_${n}.webp`); STK[n] = im; } }
const stkOk = n => STK[n] && STK[n].complete && STK[n].naturalWidth;
/* 어둡게 만든 스티커(전경용) 캐시 */
function stkDark(n, a) { const key = n + a; if (STK[key]) return STK[key]; if (!stkOk(n)) return null; const im = STK[n], c = mkC(im.naturalWidth, im.naturalHeight), g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(6,3,5,${a})`; g.fillRect(0, 0, c.width, c.height); STK[key] = c; return c; }

/* 진행 상태(표지 복선용) */
function covProg() {
  const F = META.found || {}, H = META.hist || [];
  let run = false; try { run = (slotsLoad().slots || []).some(s => s && s.run); } catch (e) { }
  return { runs: META.runs || 0, died: H.length > 0, last: H[0] || null, kinds: BOSS4.filter(k => F['boss_' + k] || F['boss_' + k + '2']),
    unseal: !!F.bey_unsealed, npc: ['guide', 'monk', 'child', 'spring'].filter(k => F['egg_' + k]).length, run, d06: !!F.bey_D06, a05: !!F.bey_A05 };
}
function covSig(id, pr) { return id === 1 ? `${+pr.died}${+pr.unseal}` : id === 2 || id === 3 ? pr.kinds.join() : id === 4 ? `${+(pr.died && !pr.run)}` : `${pr.npc}${+pr.d06}`; }
/* 추첨: 직전 표지 제외, 진행 단계가 바뀐 표지는 다음 한 번 newMul배 */
function covPick(pr) {
  const M = META.tcov || (META.tcov = { last: 0, sig: {} }), L = [];
  for (const c of COV_ART) { if (M.sig[c.id] === undefined) M.sig[c.id] = covSig(c.id, pr); }
  for (const c of COV_ART) { if (c.id === M.last && COV_ART.length > 1) continue; L.push([c, M.sig[c.id] !== covSig(c.id, pr) ? BAL.cover.newMul : 1]); }
  let x = covR() * L.reduce((a, r) => a + r[1], 0), pick = L[0][0];
  for (const [c, w] of L) { x -= w; if (x <= 0) { pick = c; break; } }
  M.last = pick.id; M.sig[pick.id] = covSig(pick.id, pr); saveMeta(); return pick;
}
const covStill = () => UI.amb === 'off' || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

/* 메인 화면 진입: 표지 고르고 희귀 연출 추첨 */
function covStart() {
  /* 같은 진입 동안(도감·상점 등 메뉴를 오가도) 표지·희귀 연출을 다시 뽑지 않음. 판을 시작하거나 이어 하면 다음 진입에서 새로 뽑음 */
  if (TCOV.c && !TCOV.fresh) { TCOV.still = covStill(); TCOV.lt = performance.now(); covLayout(true); cancelAnimationFrame(TCOV.raf); TCOV.raf = requestAnimationFrame(covLoop); if (typeof bgmPick === 'function') bgmPick(); return; }
  TCOV.fresh = false;
  const B = BAL.cover, pr = covProg(), c = covPick(pr);
  Object.assign(TCOV, { c, pr, t: 0, ps: [], fog: [], ev: [], v: null, port: null, silent: covR() < B.silent, still: covStill(), emb: null, lt: performance.now() });
  const at = (a, b) => a + covR() * (b - a), E = TCOV.ev;
  if (c.id === 1 && covR() < B.rare * (pr.unseal ? 3 : 1)) E.push({ k: 'rise', at: at(7, 14), dur: 6 });
  if (c.id === 2) { const r = covR(); if (r < B.solomon) E.push({ k: 'solomon', at: at(8, 14), dur: 7 }); else if (r < B.solomon + B.rare) E.push({ k: 'dim', at: at(7, 13), dur: 3 }); }
  if (c.id === 3 && covR() < B.shadow) E.push({ k: 'shadow', at: at(8, 15), dur: 3.4 });
  if (c.id === 4) { if (covR() < B.rare) E.push({ k: 'glyph', at: at(7, 13), dur: 4.5 }); if (pr.a05 && covR() < B.page) E.push({ k: 'page', at: at(5, 12), dur: .1 }); }
  if (c.id === 5) { if (covR() < B.rare) E.push({ k: 'stop', at: at(6, 12), dur: 1.4 }); if (pr.d06 && covR() < B.bird) E.push({ k: 'bird', at: at(8, 14), dur: .1 }); }
  /* 벽 너머의 기억: 목격한 존재만 */
  const seen = (CT.BEYOND || []).filter(s => (META.found || {})['bey_' + s.id]);
  if (seen.length && covR() < B.memory) E.push({ k: 'memory', at: at(10, 18), s: seen[Math.floor(covR() * seen.length)] });
  if (c.id === 4 && pr.last) { const sk = Object.keys(SCH).find(k => (SCH[k].job || []).includes(pr.last.job)); if (sk && EMB_HAVE.has(sk)) { const im = new Image(); im.src = AS('assets/emblem/' + sk + '.webp'); TCOV.emb = im; } }
  covStk(c.id); covLayout(true);
  cancelAnimationFrame(TCOV.raf); TCOV.raf = requestAnimationFrame(covLoop);
  if (typeof bgmPick === 'function') bgmPick();
}
function covStop() { cancelAnimationFrame(TCOV.raf); TCOV.raf = 0; }
function covNewSession() { TCOV.fresh = true; }

/* 화면 크기·방향에 맞춰 그림 고르고 배치(cover 맞춤, ax·ay 기준 자르기) */
function covLayout(force) {
  const box = $('tCov'), img = $('tCovI'), cv = $('tCovC'), wr = $('tCovW'); if (!box || !TCOV.c) return;
  const W = box.clientWidth, H = box.clientHeight; if (W < 2 || H < 2) return;
  const port = W / H < 1, v = port ? TCOV.c.mo : TCOV.c.pc;
  if (force || TCOV.v !== v) { TCOV.v = v; TCOV.ps = []; TCOV.fog = []; img.classList.remove('on'); img.onload = () => img.classList.add('on'); img.src = AS(v.src); if (img.complete && img.naturalWidth) img.classList.add('on'); }
  const ar = v.w / v.h; let cw, ch; if (W / H > ar) { cw = W; ch = W / ar; } else { ch = H; cw = H * ar; }
  const dpr = Math.min(2, devicePixelRatio || 1), key = [cw, ch, dpr].join();
  wr.style.width = cw + 'px'; wr.style.height = ch + 'px'; wr.style.left = Math.round((W - cw) * v.ax) + 'px'; wr.style.top = Math.round((H - ch) * v.ay) + 'px';
  wr.style.transformOrigin = `${v.cam[0] / v.w * 100}% ${v.cam[1] / v.h * 100}%`;
  if (cv.dataset.k !== key) { cv.dataset.k = key; cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); }
  TCOV.k = cv.width / v.w; TCOV.cw = cw; TCOV.ch = ch; TCOV.dpr = dpr;
}

/* ── 그리기 도구 ── */
const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
function cGlow(g, x, y, r, col, a) { if (a <= 0 || r <= 0) return; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, hexA(col, 1)); gr.addColorStop(.35, hexA(col, .45)); gr.addColorStop(1, hexA(col, 0)); g.globalAlpha = Math.min(1, a); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
const cFlick = (t, s) => .78 + .1 * Math.sin(t * 7.3 + s) + .07 * Math.sin(t * 13.1 + s * 2.3) + .05 * Math.sin(t * 23.7 + s * 3.1);
/* 불꽃(화로): 밑변 중심 x,y, 높이 h */
function cFlame(g, x, y, h, t, s) {
  const sw = Math.sin(t * 3.1 + s) * h * .08, fl = .9 + .1 * Math.sin(t * 11 + s);
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const [k, c0, c1, a] of [[1, '#ff5a1a', '#ff9a3a', .55], [.72, '#ff9a3a', '#ffd070', .7], [.42, '#ffe8a0', '#fff6d8', .8]]) {
    const w = h * .46 * k, hh = h * k * fl, gr = g.createLinearGradient(0, y, 0, y - hh); gr.addColorStop(0, hexA(c1, a)); gr.addColorStop(.6, hexA(c0, a * .8)); gr.addColorStop(1, hexA(c0, 0));
    g.fillStyle = gr; g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x - w * .55, y - hh * .45, x + sw, y - hh); g.quadraticCurveTo(x + w * .55, y - hh * .45, x + w / 2, y); g.closePath(); g.globalAlpha = 1; g.fill();
  }
  g.restore();
}
/* 입자(먼지·종이 먼지): 원본 좌표 → 캔버스 */
function covDust(g, dt, d, k) {
  const P0 = TCOV.ps;
  if (!TCOV.still && covR() < d.rate * dt && P0.length < 46) { const [x0, y0, x1, y1] = d.box, r = covR(); P0.push({ x: x0 + covR() * (x1 - x0), y: y0 + covR() * (y1 - y0), vx: d.vx[0] + covR() * (d.vx[1] - d.vx[0]), vy: d.vy[0] + covR() * (d.vy[1] - d.vy[0]), l: 0, m: 4 + covR() * 5, sz: r < .62 ? 1 : r < .92 ? 2 : 3, tw: covR() < .22, ph: covR() * 6.3, c: d.col }); }
  g.globalCompositeOperation = 'lighter';
  for (let i = P0.length - 1; i >= 0; i--) { const p = P0[i]; p.l += dt; p.x += (p.vx + Math.sin(p.l * .9 + p.ph) * 2.5) * dt; p.y += p.vy * dt; if (p.l > p.m) { P0.splice(i, 1); continue; }
    const a = Math.min(1, p.l / .8, (p.m - p.l) / 1.2) * .55, tw = p.tw ? Math.max(0, Math.sin(TCOV.t * 2.2 + p.ph)) ** 10 : 0;
    cDot(g, p.x * k, p.y * k, p.sz, p.c, '#ffffff', a * (p.sz === 3 ? .7 : 1), tw); }
  g.globalCompositeOperation = 'source-over';
}
/* 안개: 영역 안을 천천히 흐르는 큰 덩어리 */
function covFog(g, dt, box, col, a, k) {
  const F = TCOV.fog, [x0, y0, x1, y1] = box;
  if (!F.length) for (let i = 0; i < 5; i++) F.push({ x: x0 + covR() * (x1 - x0), y: y0 + covR() * (y1 - y0), r: (x1 - x0) * (.25 + covR() * .25), v: (covR() < .5 ? -1 : 1) * (4 + covR() * 6), p: covR() * 6 });
  g.globalCompositeOperation = 'lighter';
  for (const f of F) { if (!TCOV.still) f.x += f.v * dt; if (f.x < x0 - f.r * .5) f.x = x1 + f.r * .4; if (f.x > x1 + f.r * .5) f.x = x0 - f.r * .4; cGlow(g, f.x * k, f.y * k, f.r * k, col, a * (.7 + .3 * Math.sin(TCOV.t * .3 + f.p))); }
  g.globalCompositeOperation = 'source-over';
}
const covEv = k => { const e = TCOV.ev.find(x => x.k === k); if (!e) return -1; const u = (TCOV.t - e.at) / e.dur; return u >= 0 && u <= 1 ? u : -1; };
const cEnv = u => Math.min(1, u / .2, (1 - u) / .25);

/* ── 도트 입자 도구: 화면 점 하나 = cPx(약 1.5 CSS px), 위치를 점 격자에 맞춰 또렷하게 ── */
const cPx = () => Math.max(1, Math.round(TCOV.dpr * 1.5));
const cSnap = (v, q) => Math.round(v / q) * q;
/* 점 하나(크기 sz 칸): 2칸 이상이면 좌상단에 밝은 심, tw(0~1)면 네 갈래 반짝임 */
function cDot(g, x, y, sz, col, core, a, tw = 0) {
  const q = cPx(), X = cSnap(x, q), Y = cSnap(y, q), z = q * sz; g.globalAlpha = a; g.fillStyle = col; g.fillRect(X - (z >> 1), Y - (z >> 1), z, z);
  if (sz >= 2) { g.fillStyle = core; g.fillRect(X - (z >> 1), Y - (z >> 1), q, q); }
  if (tw > .05) { g.globalAlpha = a * tw; g.fillStyle = core; const L = q * (2 + Math.round(tw * 2)); g.fillRect(X - L, Y - (q >> 1), L * 2, q); g.fillRect(X - (q >> 1), Y - L, q, L * 2); }
}
/* 화로: 그릇 테두리 아래로 불 밑동을 숨겨(잘라 그림) 그릇 안에서 타오르게, 테두리·기둥에 비치는 빛, 불티 */
function covBrazier(g, x, y, bw, k, t, dt, i, wind) {
  const fl = cFlick(t, i), W = g.canvas.width;
  g.save(); g.globalCompositeOperation = 'lighter';
  cGlow(g, x * k, (y - bw * .35) * k, bw * 1.5 * k, '#ff8a3a', .2 * fl);                       // 주변 공기
  cGlow(g, x * k, (y + bw * .55) * k, bw * .7 * k, '#ff7a2a', .07 * fl);                       // 기둥에 비치는 빛
  if (stkOk('flame')) {
    const im = STK.flame, fw = im.naturalWidth / 4, fh = im.naturalHeight, h = bw * 1.25 * k * (.94 + .06 * fl), w = h * fw / fh * 1.05, f = (t * 7 + i * 1.3), a0 = Math.floor(f) % 4, b0 = (a0 + 1) % 4, r = f - Math.floor(f), sk = Math.sin(t * 1.7 + i) * .05 + wind * .12;
    g.save(); g.beginPath(); g.rect(0, 0, W, (y + 1) * k); g.clip();                             // 그릇 테두리(y) 아래는 안 보이게
    g.translate(x * k, (y + bw * .2) * k); g.transform(1, 0, sk, 1, 0, 0);
    for (const [fi, al] of [[a0, 1 - r], [b0, r]]) { g.globalAlpha = al * .95; g.drawImage(im, fi * fw, 0, fw, fh, -w / 2, -h, w, h); }
    g.restore();
  } else cFlame(g, x * k, y * k, bw * .8 * k, t, i * 2.1);
  // 테두리 안쪽이 달아오른 띠
  g.globalAlpha = .55 * fl; const rg = g.createRadialGradient(x * k, y * k, 0, x * k, y * k, bw * .5 * k); rg.addColorStop(0, 'rgba(255,190,90,.9)'); rg.addColorStop(.6, 'rgba(255,120,40,.35)'); rg.addColorStop(1, 'rgba(255,90,30,0)');
  g.fillStyle = rg; g.save(); g.translate(x * k, y * k); g.scale(1, .16); g.beginPath(); g.arc(0, 0, bw * .5 * k, 0, 7); g.fill(); g.restore();
  g.restore();
  // 불티 생성
  if (!TCOV.still) { const E = TCOV.em || (TCOV.em = []); if (E.length < 60 && covR() < dt * 5) E.push({ x: x + (covR() - .5) * bw * .45, y: y - bw * (.15 + covR() * .4), vx: (covR() - .5) * 14 + wind * 20, vy: -(22 + covR() * 30), l: 0, m: 1.1 + covR() * 1.4, sz: covR() < .3 ? 2 : 1, ph: covR() * 6 }); }
}
function covEmbers(g, dt, k) {
  const E = TCOV.em; if (!E) return; g.globalCompositeOperation = 'lighter';
  for (let i = E.length - 1; i >= 0; i--) { const e = E[i]; if (!TCOV.still) { e.l += dt; e.x += (e.vx + Math.sin(e.l * 5 + e.ph) * 10) * dt; e.y += e.vy * dt; e.vy *= 1 - dt * .4; } if (e.l > e.m) { E.splice(i, 1); continue; }
    const u = e.l / e.m, col = u < .35 ? '#ffd27a' : u < .7 ? '#ff9a3a' : '#c84a1a';
    cDot(g, e.x * k, e.y * k, e.sz, col, '#fff2c8', Math.min(1, e.l * 6) * (1 - u) * .95, 0);
    if (e.sz > 1 || u < .3) { g.globalAlpha = (1 - u) * .35; g.fillStyle = col; const q = cPx(); g.fillRect(cSnap(e.x * k - e.vx * k * .03, q), cSnap(e.y * k - e.vy * k * .03, q), q, q); } }
  g.globalCompositeOperation = 'source-over';
}
/* 촛불(04): 심지 위로 가늘게 말려 오르는 연기 + 촛불 빛 안에서 떠도는 먼지(빛에 가까울수록 밝음) */
function covCandle(g, fp, k, t, dt) {
  const [fx, fy] = fp, q = cPx();
  // 연기: 점 줄기(위로 갈수록 넓게 흔들리고 옅어짐)
  g.globalCompositeOperation = 'source-over';
  for (let j = 0; j < 2; j++) { const ph = t * .55 + j * .5, sw = Math.sin(t * .7 + j * 2) * .6;
    for (let i = 0; i < 26; i++) { const u = i / 26, yy = fy - 26 - u * 150, xx = fx + Math.sin(u * 7 - ph * 3 + j) * (2 + u * 16) + sw * u * 22, a = (1 - u) * u * 4 * .11 * (.7 + .3 * Math.sin(t * 1.3 + j));
      if (a <= .004) continue; g.globalAlpha = a; g.fillStyle = '#d8d0c0'; const z = q * (1 + (u > .5 ? 1 : 0)); g.fillRect(cSnap(xx * k, q), cSnap(yy * k, q), z, z); } }
  covLightDust(g, fx, fy, k, dt, 'cm', 220, ['#ffd890', '#c8a878']);
  g.globalCompositeOperation = 'source-over';
}
/* 불빛 둘레 먼지: 빛에 가까울수록 밝고 가끔 반짝임 (04 촛불·01 등불) */
function covLightDust(g, fx, fy, k, dt, key, R, cols) {
  const M = TCOV[key] || (TCOV[key] = []);
  if (!TCOV.still && M.length < 26 && covR() < dt * 6) { const an = covR() * 6.28, r = 30 + covR() * R * .7; M.push({ x: fx + Math.cos(an) * r, y: fy + 40 + Math.sin(an) * r * .7, vx: (covR() - .5) * 5, vy: -(3 + covR() * 6), l: 0, m: 4 + covR() * 4, sz: covR() < .25 ? 2 : 1, ph: covR() * 6.3 }); }
  g.globalCompositeOperation = 'lighter';
  for (let i = M.length - 1; i >= 0; i--) { const m = M[i]; if (!TCOV.still) { m.l += dt; m.x += (m.vx + Math.sin(m.l * .8 + m.ph) * 3) * dt; m.y += m.vy * dt; } if (m.l > m.m) { M.splice(i, 1); continue; }
    const d = Math.hypot(m.x - fx, m.y - fy), lit = Math.max(.15, 1 - d / R), a = Math.min(1, m.l / 1, (m.m - m.l) / 1.2) * .75 * lit;
    cDot(g, m.x * k, m.y * k, m.sz, lit > .6 ? cols[0] : cols[1], '#fff4d8', a, Math.max(0, Math.sin(TCOV.t * 2 + m.ph)) ** 12 * lit); }
  g.globalCompositeOperation = 'source-over';
}
/* 빛줄기(05): 위에서 아래로 흘러내리는 밝은 마디 + 빛 안에서 천천히 내려앉는 점 + 가장자리 일렁임 */
function covBeam(g, ox, ry0, ry1, k, t, dt, br) {
  const L = ry1 - ry0, q = cPx();
  for (let j = 0; j < 3; j++) { const u = (t * .07 + j / 3) % 1, yc = ry0 + L * u, h = L * .12, a = .1 * br * Math.sin(Math.PI * u);
    const gr = g.createLinearGradient(0, (yc - h) * k, 0, (yc + h) * k); gr.addColorStop(0, 'rgba(255,240,210,0)'); gr.addColorStop(.5, `rgba(255,244,220,${a})`); gr.addColorStop(1, 'rgba(255,240,210,0)');
    g.globalAlpha = 1; g.fillStyle = gr; g.fillRect((ox - 5) * k, (yc - h) * k, 10 * k, h * 2 * k); }
  // 가장자리 일렁임(좌우 1점 폭)
  for (let i = 0; i < 40; i++) { const u = i / 40, yy = ry0 + L * u, w = 7 + Math.sin(t * 1.6 + u * 18) * 2.2; g.globalAlpha = .05 * br * (1 - u * .8); g.fillStyle = '#fff0d0'; g.fillRect(cSnap((ox - w) * k, q), yy * k, q, L / 40 * k); g.fillRect(cSnap((ox + w) * k, q), yy * k, q, L / 40 * k); }
  // 빛 안의 점
  const M = TCOV.bm || (TCOV.bm = []);
  if (!TCOV.still && M.length < 22 && covR() < dt * 4) M.push({ x: ox + (covR() - .5) * 26, y: ry0 + covR() * L * .9, vy: 3 + covR() * 6, l: 0, m: 5 + covR() * 4, sz: covR() < .3 ? 2 : 1, ph: covR() * 6.3 });
  for (let i = M.length - 1; i >= 0; i--) { const m = M[i]; if (!TCOV.still) { m.l += dt; m.y += m.vy * dt; m.x += Math.sin(m.l * .7 + m.ph) * 1.5 * dt; } if (m.l > m.m || m.y > ry1) { M.splice(i, 1); continue; }
    const inb = Math.max(0, 1 - Math.abs(m.x - ox) / 16), a = Math.min(1, m.l / 1.2, (m.m - m.l) / 1.5) * (.25 + .7 * inb);
    cDot(g, m.x * k, m.y * k, m.sz, '#ffe8c0', '#ffffff', a, inb > .7 ? Math.max(0, Math.sin(TCOV.t * 3 + m.ph)) ** 10 : 0); }
}
/* ── 표지별 그리기 ── g: 캔버스, k: 원본 픽셀 → 캔버스 픽셀, t: 초 */
const COV_DRAW = {
  1(g, v, k, t, dt, pr) {
    covFog(g, dt, v.fog, '#3c4a5a', .07, k);
    g.globalCompositeOperation = 'lighter'; covLightDust(g, v.lantern[0], v.lantern[1], k, dt, 'lm', 200, ['#ffcf80', '#a89878']); g.globalCompositeOperation = 'lighter'; cGlow(g, v.lantern[0] * k, v.lantern[1] * k, 70 * k, '#ffb050', .3 * cFlick(t, 1));
    const n = v.candles.length, out = pr.died ? Math.max(1, Math.min(n - 1, Math.round(Math.min(1, (pr.last.f || 1) / 30) * (n - 1)))) : -1;
    v.candles.forEach(([x, y], i) => { if (i === out) return; cGlow(g, x * k, (y - 3) * k, 15 * k, '#ffb860', .32 * cFlick(t, i * 1.7)); });
    g.globalCompositeOperation = 'source-over';
    if (out >= 0) { const [x, y] = v.candles[out]; g.globalAlpha = .94; g.fillStyle = '#1c1f23'; g.beginPath(); g.ellipse(x * k, (y - 2) * k, 4.5 * k, 7 * k, 0, 0, 7); g.fill();
      for (let j = 0; j < 3; j++) { const u = ((t * .25 + j / 3) % 1); g.globalAlpha = .18 * (1 - u); g.fillStyle = '#8a8f96'; g.beginPath(); g.arc((x + Math.sin(u * 6 + j) * 3) * k, (y - 8 - u * 40) * k, (1.5 + u * 3) * k, 0, 7); g.fill(); } }
    if (pr.unseal) { const per = 14, u = (t % per) / 4; if (u < 1) { const L = v.win, f = u * (L.length - 1), i = Math.min(L.length - 2, Math.floor(f)), r = f - i, x = L[i][0] + (L[i + 1][0] - L[i][0]) * r, y = L[i][1] + (L[i + 1][1] - L[i][1]) * r;
      g.globalCompositeOperation = 'lighter'; cGlow(g, x * k, y * k, 60 * k, '#c8b48a', .13 * Math.sin(u * Math.PI)); g.globalCompositeOperation = 'source-over'; } }
    const u = covEv('rise'); if (u >= 0) { const [x, y] = v.cam; g.globalCompositeOperation = 'lighter'; const yy = y - u * 260, a = cEnv(u); cGlow(g, (x + Math.sin(u * 5) * 6) * k, yy * k, 16 * k, '#ffd08a', .7 * a); cGlow(g, (x + Math.sin(u * 5) * 6) * k, yy * k, 3 * k, '#fff4d8', a); g.globalCompositeOperation = 'source-over'; }
  },
  2(g, v, k, t, dt, pr) {
    const br = .75 + .25 * Math.sin(t * Math.PI * 2 / 4), sol = covEv('solomon');
    let [ox, oy] = v.orb; const mv = sol >= 0 ? Math.sin(Math.min(1, sol) * Math.PI) * .42 : 0;
    if (mv > 0) { ox += (v.palm[0] - ox) * mv; oy += (v.palm[1] - 40 - oy) * mv;
      /* 그림 속 빛을 덮고 새 위치에 다시 그림 */const a = Math.min(1, mv * 6), r = v.halo * 1.7 * k, gr = g.createRadialGradient(v.orb[0] * k, v.orb[1] * k, 0, v.orb[0] * k, v.orb[1] * k, r);
      gr.addColorStop(0, hexA(v.bg, 1)); gr.addColorStop(.45, hexA(v.bg, .97)); gr.addColorStop(.75, hexA(v.bg, .5)); gr.addColorStop(1, hexA(v.bg, 0)); g.globalAlpha = a; g.fillStyle = gr; g.fillRect(v.orb[0] * k - r, v.orb[1] * k - r, r * 2, r * 2); }
    g.globalCompositeOperation = 'lighter';
    cGlow(g, ox * k, oy * k, v.halo * 1.6 * k, '#ffc870', .22 * br + (mv > 0 ? .25 : 0)); if (mv > 0) { cGlow(g, ox * k, oy * k, v.halo * .5 * k, '#ffe6b0', .9 * Math.min(1, mv * 6)); cGlow(g, ox * k, oy * k, 6 * k, '#ffffff', Math.min(1, mv * 6)); }
    /* 손바닥 균열: 처치한 보스 종류 수 */
    const C = [[[-.05, -.02], [.05, .04], [.12, .02], [.2, .08]], [[-.1, .05], [-.18, .1], [-.25, .08], [-.34, .14]], [[.02, -.05], [.06, -.14], [.14, -.18]], [[-.02, .08], [.04, .16], [0, .24]]];
    pr.kinds.forEach((_, i) => { const P2 = C[i], s = v.pw * k, a = .55 + .2 * Math.sin(t * 1.4 + i * 1.7);
      for (const [lw, al] of [[5, .12], [1.6, 1]]) { g.globalAlpha = a * al; g.strokeStyle = '#ffd27a'; g.lineWidth = lw * k; g.lineCap = 'round'; g.beginPath(); P2.forEach(([px, py], j) => { const X = v.palm[0] * k + px * s, Y = v.palm[1] * k + py * s; j ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.stroke(); } });
    /* 빛 주변 떠오르는 입자 */
    if (!TCOV.still) { const M = TCOV.motes || (TCOV.motes = []); if (M.length < 7 && covR() < dt * 2) M.push({ x: ox + (covR() - .5) * 40, y: oy + (covR() - .5) * 20, l: 0, m: 3 + covR() * 2 });
      for (let i = M.length - 1; i >= 0; i--) { const m = M[i]; m.l += dt; m.y -= 9 * dt; if (m.l > m.m) { M.splice(i, 1); continue; } cDot(g, (m.x + Math.sin(m.l * 2 + i) * 3) * k, m.y * k, m.l < m.m * .3 ? 2 : 1, '#ffe0a0', '#fffaf0', .6 * Math.min(1, m.l, m.m - m.l), Math.max(0, Math.sin(m.l * 3 + i)) ** 8); } }
    g.globalCompositeOperation = 'source-over';
    const dm = covEv('dim'); if (dm >= 0) { const r = 170 * k, gr = g.createRadialGradient(v.grasp[0] * k, v.grasp[1] * k, 0, v.grasp[0] * k, v.grasp[1] * k, r); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = cEnv(dm); g.fillStyle = gr; g.fillRect(v.grasp[0] * k - r, v.grasp[1] * k - r, r * 2, r * 2); }
  },
  3(g, v, k, t, dt, pr) {
    covFog(g, dt, v.fog, '#4a2228', .08, k);
    const sh = covEv('shadow'), wind = sh >= 0 ? cEnv(sh) : 0;
    g.globalCompositeOperation = 'lighter';
    v.candles.forEach(([x, y], i) => cGlow(g, (x + wind * 3) * k, (y - 4) * k, 14 * k, '#ffb060', .3 * (cFlick(t * (1 + wind), i * 1.3) - wind * .25 * Math.abs(Math.sin(t * 9 + i)))));
    g.globalCompositeOperation = 'source-over';
    /* 화로: 처치한 보스 종류 순서(왕·여왕·군주·거인) */
    v.braz.forEach(([x, y], i) => { if (!pr.kinds.includes(BOSS4[i])) return; covBrazier(g, x, y, v.bw, k, t, dt, i, wind); });
    covEmbers(g, dt, k);
    if (sh >= 0) { /* 촛불과 반대로 기우는 왕관 그림자(그림 속 그림자 위에 덧그림) */
      const S = v.shadow, bx = v.shadow.reduce((a, p) => a + p[0], 0) / S.length, by = Math.max(...S.map(p => p[1])), off = 10000;
      g.save(); g.translate(bx * k, by * k); g.transform(1, 0, -.16 * wind, 1, 0, 0); g.translate(-bx * k, -by * k);
      g.shadowColor = `rgba(12,4,6,${.55 * wind})`; g.shadowBlur = 16 * k; g.shadowOffsetX = off; g.fillStyle = '#000';
      if (stkOk('crown')) { const xs = S.map(p => p[0]), ys = S.map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys); g.drawImage(STK.crown, x0 * k - off, y0 * k, (Math.max(...xs) - x0) * k, (by - y0) * k * 1.05); }
      else { g.beginPath(); S.forEach(([x, y], j) => j ? g.lineTo(x * k - off, y * k) : g.moveTo(x * k - off, y * k)); g.closePath(); g.fill(); }
      g.restore(); }
    /* 전경 휘장: 위에 매달려 아주 느리게 흔들림 */
    const bn = stkDark('banner', .45); if (bn && v.ban) for (const [bx2, bh, fl] of v.ban) { const h = bh * k, w = h * bn.width / bn.height, x = bx2 * k, sw = Math.sin(t * Math.PI * 2 / 8 + bx2) * .025;
      g.save(); g.translate(x, -h * .06); g.transform(1, 0, sw, 1, 0, 0); if (fl) g.scale(-1, 1); g.globalAlpha = .96; g.drawImage(bn, -w / 2, 0, w, h); g.restore(); }
  },
  4(g, v, k, t, dt, pr) {
    covFog(g, dt, v.fog, '#5a4636', .06, k);
    g.globalCompositeOperation = 'lighter'; cGlow(g, v.flame[0] * k, v.flame[1] * k, 95 * k, '#ffb060', .26 * cFlick(t, 2)); cGlow(g, v.flame[0] * k, v.flame[1] * k, 14 * k, '#fff0c0', .35 * cFlick(t * 1.3, 5));
    v.lights.forEach(([x, y], i) => cGlow(g, x * k, y * k, 12 * k, '#ffb060', .28 * cFlick(t, i * 2.9)));
    g.globalCompositeOperation = 'source-over';
    covCandle(g, v.flame, k, t, dt);
    /* 빈자리의 책: 사망 뒤 진행 중인 판이 없을 때(끝난 운명은 서가로 돌아간다) */
    if (pr.died && !pr.run) { const [x0, y0, x1, y1] = v.gap, gw = (x1 - x0) * k, gh = (y1 - y0) * k, w = gw * .44, h = gh * .93, x = x0 * k + gw * .16, y = y1 * k - h;
      const bk = stkDark('book', .3);
      if (bk) { const bw2 = h * bk.width / bk.height * 1.35; g.globalAlpha = 1; g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x + bw2 * .9, y + h * .04, bw2 * .3, h * .96); g.drawImage(bk, x, y, bw2, h); }
      else { const gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, '#1e0f08'); gr.addColorStop(.45, '#5a311a'); gr.addColorStop(1, '#1a0d07');
      g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(x, y, w, h); g.fillStyle = '#a8803e'; for (const f of [.12, .2, .78, .86]) g.fillRect(x, y + h * f, w, Math.max(1, 2.2 * k)); }
      g.globalCompositeOperation = 'lighter'; cGlow(g, x + w * .45, y + h * .5, h * .5, '#ffb060', .08); g.globalCompositeOperation = 'source-over'; }
    /* 빈 책에 잠깐 떠오르는 문양 */
    const gl = covEv('glyph'); if (gl >= 0) { const a = cEnv(gl) * .5, s = v.pageW * .36 * k, cx = v.page[0] * k, cy = v.page[1] * k;
      if (TCOV.emb && TCOV.emb.complete && TCOV.emb.naturalWidth) { const o = TCOV.embC || (TCOV.embC = mkC(64, 64)), og = o.getContext('2d'); og.globalCompositeOperation = 'source-over'; og.clearRect(0, 0, 64, 64); og.drawImage(TCOV.emb, 0, 0, 64, 64); og.globalCompositeOperation = 'source-in'; og.fillStyle = '#4a2a12'; og.fillRect(0, 0, 64, 64); g.globalAlpha = a; g.drawImage(o, cx - s / 2, cy - s / 2, s, s); }
      else { g.globalAlpha = a; g.strokeStyle = '#4a2a12'; g.lineWidth = 2.2 * k; g.beginPath(); g.arc(cx, cy, s * .38, 0, 7); g.moveTo(cx, cy - s * .5); g.lineTo(cx, cy + s * .5); g.moveTo(cx - s * .3, cy - s * .1); g.lineTo(cx + s * .3, cy + s * .2); g.stroke(); } }
  },
  5(g, v, k, t, dt, pr) {
    const br = .75 + .25 * Math.sin(t * Math.PI * 2 / 10), [ox, oy] = v.open, [ry0, ry1] = v.ray;
    g.globalCompositeOperation = 'lighter'; cGlow(g, ox * k, oy * k, 70 * k, '#fff0d0', .22 * br);
    const gr = g.createLinearGradient(0, ry0 * k, 0, ry1 * k); gr.addColorStop(0, `rgba(255,236,200,${.16 * br})`); gr.addColorStop(.7, `rgba(255,226,180,${.08 * br})`); gr.addColorStop(1, 'rgba(255,226,180,0)');
    g.globalAlpha = 1; g.fillStyle = gr; g.fillRect((ox - 7) * k, ry0 * k, 14 * k, (ry1 - ry0) * k);
    covBeam(g, ox, ry0, ry1, k, t, dt, br);
    /* 빛 조각: 도움 NPC를 만난 수만큼 늘어남, 순례자에게 닿기 전에 사라짐 */
    const N = Math.min(BAL.cover.fragMax, BAL.cover.frag + pr.npc), F = TCOV.frag || (TCOV.frag = []), st = covEv('stop');
    while (F.length < N) F.push({ u: covR(), s: .05 + covR() * .05, o: (covR() - .5) * 2, st: 0 });
    F.forEach((f, i) => { if (!TCOV.still) { if (st >= 0 && i === 0 && f.u > .86) { f.st = 1; } else f.u += f.s * dt; } if (f.u > 1) { f.u = 0; f.o = (covR() - .5) * 2; f.s = .05 + covR() * .05; }
      const y = (ry0 + (ry1 - ry0) * f.u), x = ox + f.o * 18 * f.u + Math.sin(t * 1.3 + i * 2) * 3, a = Math.min(1, f.u / .08) * Math.min(1, (1 - f.u) / .2) * (f.st && st >= 0 ? 1.4 : 1);
      cGlow(g, x * k, y * k, 9 * k, '#ffe2a8', .5 * a); cDot(g, x * k, y * k, 2, '#ffe2a8', '#ffffff', .95 * Math.min(1, a), Math.max(0, Math.sin(t * 2.6 + i * 1.9)) ** 6); });
    if (st < 0) F.forEach(f => f.st = 0);
    g.globalCompositeOperation = 'source-over';
    /* 전경 바위: 카메라와 반대로 조금 더 움직여 깊이감 */
    const rk = stkDark('rock', .35); if (rk && v.rock) { const [rx, ry, rw] = v.rock, w = rw * k, h = w * rk.height / rk.width, dy = Math.sin(t * Math.PI * 2 / BAL.cover.camSec) * 4 * k; g.globalAlpha = 1; g.drawImage(rk, rx * k, (ry + 4) * k - h + dy, w, h); }
  }
};

/* 벽 너머의 기억: 목격록의 존재가 표지 어둠 속을 한 번 지나감 */
function covMemory(g, v, k) {
  const e = TCOV.ev.find(x => x.k === 'memory'); if (!e || !v.voidZ) return; const u = (TCOV.t - e.at) / e.s.dur; if (u < 0 || u > 1) return;
  const pl = { seed: 5, fl: false, z: 1, trail: [[1, 0], [1, 0]], col: v === TCOV.c.pc || v === TCOV.c.mo ? '#c8b48a' : '#c8b48a' };
  const { c, G } = beyRender(e.s, u, pl, TCOV.memC || (TCOV.memC = mkC(10, 10))), [x0, y0, x1, y1] = v.voidZ, zw = (x1 - x0) * k, zh = (y1 - y0) * k, sc = Math.min(zw / c.width, zh / c.height), a = Math.min(1, u / .15, (1 - u) / .15) * .55;
  const dx = x0 * k + (zw - c.width * sc) / 2, dy = y0 * k + (zh - c.height * sc) / 2;
  g.globalCompositeOperation = 'lighter'; cGlow(g, dx + c.width * sc / 2, dy + c.height * sc / 2, Math.max(c.width, c.height) * sc * .55, '#6a6050', a * .25); g.globalCompositeOperation = 'source-over';
  g.imageSmoothingEnabled = false; g.globalAlpha = a; g.drawImage(c, dx, dy, c.width * sc, c.height * sc);
  g.globalCompositeOperation = 'lighter'; for (const [gx, gy, sz, ga] of G) { g.globalAlpha = ga * a * 1.6; g.fillStyle = pl.col; const z = Math.max(1, sz * sc); g.fillRect(dx + gx * sc - z / 2, dy + gy * sc - z / 2, z, z); } g.globalCompositeOperation = 'source-over';
}

function covLoop(now) {
  if (!titleOn()) { TCOV.raf = 0; return; }
  if (!TCOV.still) TCOV.raf = requestAnimationFrame(covLoop);
  if (document.hidden) { TCOV.lt = now; return; }
  if (now - TCOV.lt < 1000 / ((BAL.perf || {}).titleFps || 60) - 2) return; /* 표지 프레임 제한(발열) */
  const dt = Math.min(.05, Math.max(0, (now - TCOV.lt) / 1000)); TCOV.lt = now; if (!TCOV.still) TCOV.t += dt;
  covLayout(false); const v = TCOV.v, cv = $('tCovC'), wr = $('tCovW'); if (!v || !cv) return;
  /* 카메라: 아주 느린 접근(20초 왕복)·미세 수평 이동 */
  if (!TCOV.still) { const ph = (TCOV.t / BAL.cover.camSec) % 2, e = ph < 1 ? ph : 2 - ph, z = 1 + (v.zoom || 0) * (e * e * (3 - 2 * e)), px = (v.pan || 0) * Math.sin(TCOV.t * Math.PI * 2 / BAL.cover.camSec) * TCOV.cw;
    wr.style.transform = `translate3d(${px.toFixed(2)}px,0,0) scale(${(z + (v.pan ? .02 : 0)).toFixed(5)})`; } else wr.style.transform = 'none';
  const g = cv.getContext('2d'), k = TCOV.k; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, cv.width, cv.height);
  try { (COV_DRAW[TCOV.c.id])(g, v, k, TCOV.t, dt, TCOV.pr); covMemory(g, v, k); if (!TCOV.still) covDust(g, dt, v.dust, k); } catch (e) { }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.shadowColor = 'transparent'; g.shadowBlur = 0; g.shadowOffsetX = 0;
  /* 소리 이스터에그(첫 입력 이후에만) */
  for (const e of TCOV.ev) if (!e.done && (e.k === 'bird' || e.k === 'page') && TCOV.t >= e.at) { e.done = 1; if (gestured) { try { if (e.k === 'bird') { tone(2400, 2900, .08, 'sine', .008); tone(2600, 3100, .07, 'sine', .006, .3); tone(2500, 3000, .06, 'sine', .005, .9); } else hiss(.35, .025, 3400, 0, 'highpass'); } catch (x) { } } }
  if (TCOV.silent && gestured && TCOV.t > (TCOV.windAt || 0)) { TCOV.windAt = TCOV.t + 8 + covR() * 7; try { hiss(2.4, .02, 380); } catch (x) { } }
}
addEventListener('resize', () => { if (titleOn() && TCOV.c) { covLayout(false); if (TCOV.still) covLoop(performance.now()); } });

/* ---------- 제목 로고: 진행이 깊어질수록 글자에 금이 감 (최고 도달 층 BAL.cover.crackPer층마다 1줄, 최대 5) ----------
 * 금 자리(로고 기준 %): 영·겁·의·계·단 순. 금은 글자 모양(logo_mask) 안에서만 보이고, 틈 사이로 불빛이 천천히 숨 쉼 */
const LOGO_CRACK = [[9, 22, 13, -12], [29, 50, 11, 30], [47, 24, 12, 8], [64, 30, 12, -24], [83, 48, 13, 16]];
function logoCracks() {
  const el = $('tCracks'); if (!el) return;
  const best = Math.max(0, ...Object.values(META.best || {}).map(v => +v || 0)), n = Math.min(5, Math.floor(best / ((BAL.cover || {}).crackPer || 10)));
  if (el.dataset.n === String(n)) return; el.dataset.n = n;
  el.innerHTML = LOGO_CRACK.slice(0, n).map(([x, y, w, r], i) => { const u = AS(`assets/title/lg_crack${i + 1}.webp`); return `<span style="left:${x}%;top:${y}%;width:${w}%;transform:translate(-50%,-50%) rotate(${r}deg);--d:${(i * 1.7).toFixed(1)}s"><img src="${u}" alt=""><img class="gl" src="${u}" alt=""></span>`; }).join('');
}
