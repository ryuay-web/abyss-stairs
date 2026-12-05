/* ── 벽 너머 목격: 심연 생태계·이상현상 (연출 전용) ──
 * 명세: 던전 외부 심연 생태계 및 이상현상 기획 명세 v1.0. 데이터 CT.BEYOND(39종), 수치 BAL.beyond.
 * - 층 진입 때 기회 ops개를 각 chance 확률로 예약(P.bey에 저장 → 재접속해도 다시 뽑지 않음). 층당 최대 max회.
 * - 안전 조건(시야 안 적 없음·공격 예고 없음·창 닫힘·보스전 아님)일 때만 시작, 깨지면 즉시 사라짐(기회는 소비).
 * - 그림은 던전 칸과 둘레 암반 rim칸 바깥 심연에서만 보인다(마스크). 전투·보상·시야·조작에 영향 없음.
 * - 난수는 게임과 분리(beyR). 처음 목격한 종류만 도감 「목격록」에 등록, 고유 9종이면 숨은 기록 「열린 봉인」.
 * 그리기: 종류마다 BEYF[id](d,p,pl) — d는 16도트=1칸 작은 캔버스에 그리는 도구, p는 0~1 진행. 실루엣은 어둡게, 빛은 d.q(발광점)만. */
const BEY = { play: null, D: null, M: 0, mw: 0, mh: 0, mk: '', mask: null, can: null, trail: [], lastPos: '', tryKey: '', thumbs: {} };
const BEYD = () => CT.BEYOND || [];
function beyRng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const beyR = beyRng((Date.now() ^ 0x5bd1e995) >>> 0);   // 게임 난수(Math.random)와 분리
const BSIL = ['#080a0f', '#10131a', '#191c23', '#262a34'];
/* 가림 폭: PC는 명세대로 암반 3칸. 모바일은 화면이 크게 확대돼 3칸 너머가 거의 보이지 않으므로 rimMob칸(그 위를 암반이 덮어 벽 너머로 보임) */
const beyRim = () => isMobile() ? BAL.beyond.rimMob : BAL.beyond.rim;
const bcl = x => x < 0 ? 0 : x > 1 ? 1 : x, bph = (p, a, b) => bcl((p - a) / (b - a)), bsm = x => { x = bcl(x); return x * x * (3 - 2 * x); };

/* 층 예약 */
function beySchedule() {
  const B = BAL.beyond; if (!P) return;
  if (P.bey && P.bey.f === floor) return;
  const ops = [];
  for (let i = 0; i < B.ops; i++) if (beyR() < B.chance) ops.push(turn + Math.round(B.at[0] + beyR() * (B.at[1] - B.at[0])));
  ops.sort((a, b) => a - b);
  P.bey = { f: floor, ops, n: 0, last: -9999, ids: [] }; BEY.play = null; BEY.trail = []; BEY.lastPos = '';
}

/* 마스크: 던전 칸(벽 제외 모든 칸 + 본 칸)에서 체비쇼프 거리. rim칸 이내는 0, 그 너머만 보임. 지도 밖 여백 M칸은 심연 */
function beyMask() {
  const key = floor + '|' + turn + '|' + MW + '|' + MH + '|' + beyRim(); if (BEY.mk === key && BEY.D) return; BEY.mk = key;
  const M = 24, w = MW + 2 * M, h = MH + 2 * M, D = new Uint8Array(w * h).fill(9);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const k = y * MW + x; if (map[k] !== 0 || seen[k]) D[(y + M) * w + x + M] = 0; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x; let b = D[k]; if (!b) continue;
    if (x > 0) b = Math.min(b, D[k - 1] + 1); if (y > 0) { b = Math.min(b, D[k - w] + 1); if (x > 0) b = Math.min(b, D[k - w - 1] + 1); if (x < w - 1) b = Math.min(b, D[k - w + 1] + 1); } D[k] = b; }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) { const k = y * w + x; let b = D[k]; if (!b) continue;
    if (x < w - 1) b = Math.min(b, D[k + 1] + 1); if (y < h - 1) { b = Math.min(b, D[k + w] + 1); if (x < w - 1) b = Math.min(b, D[k + w + 1] + 1); if (x > 0) b = Math.min(b, D[k + w - 1] + 1); } D[k] = b; }
  BEY.D = D; BEY.M = M; BEY.mw = w; BEY.mh = h;
  if (!BEY.mask || BEY.mask.width !== w || BEY.mask.height !== h) BEY.mask = mkC(w, h);
  const g = BEY.mask.getContext('2d'), im = g.createImageData(w, h), R = beyRim();
  for (let k = 0; k < w * h; k++) im.data[k * 4 + 3] = D[k] <= R ? 0 : D[k] === R + 1 ? 150 : 255;
  g.putImageData(im, 0, 0);
}
/* 칸 상자(타일 좌표)가 심연에 들어간 비율 */
function beyFit(bx, by, bw, bh) {
  const D = BEY.D, M = BEY.M, w = BEY.mw, h = BEY.mh, R = beyRim(); let n = 0, ok = 0;
  for (let y = Math.floor(by); y < Math.ceil(by + bh); y++) for (let x = Math.floor(bx); x < Math.ceil(bx + bw); x++) {
    n++; const gx = x + M, gy = y + M; if (gx < 0 || gy < 0 || gx >= w || gy >= h || D[gy * w + gx] > R) ok++; }
  return n ? ok / n : 0;
}
/* 화면에서 HUD에 가리지 않는 영역(장치 픽셀) */
function beySafe(W, H) { const s = HUDL.safe; return s ? [s[0] * DPR, s[1] * DPR, s[2] * DPR, s[3] * DPR] : [0, 0, W, H]; }
function beyCalm() {
  if (!P || dead || modalOpen || menuMode || document.hidden) return false;
  if (typeof bossState !== 'undefined' && bossState === 'sealed') return false;
  if (typeof tele !== 'undefined' && tele && tele.length) return false;
  for (const e of enemies) if (!e.dead && vis[idx(e.x, e.y)]) return false;
  return true;
}

/* 가중치 */
function beyPref(id) {
  const L = k => typeof hasLaw === 'function' && hasLaw(k), bt = bandOf(floor).ty, pos = (floor - 1) % 5, F = META.found || {};
  switch (id) {
    case 'A01': case 'A03': return pos >= 3;
    case 'A02': case 'B03': return L('poisonfog');
    case 'A04': return L('coldair') || L('heavy');
    case 'B07': return L('coldair') || L('iceguard');
    case 'A06': case 'B11': case 'B16': case 'C03': return bt === 'odd';
    case 'B06': case 'B12': return bt === 'hard';
    case 'B10': case 'D02': return bt === 'base';
    case 'A08': return floor >= 20;
    case 'B05': case 'D08': return L('burnfloor');
    case 'D09': return L('dim') || L('dark');
    case 'D05': return !!(P.laws && P.laws.length);
    case 'C02': return (META.runs || 0) > 0;
    case 'C04': return typeof jobName === 'function' && jobName() !== '모험가';
    case 'C05': return Object.values(META.best || {}).some(v => v >= 5);
    case 'D01': return !!(stairs && seen[idx(stairs.x, stairs.y)]);
    case 'D06': return !!(F.egg_spring || F.egg_guide || F.egg_monk || F.egg_child);
    case 'D07': return !!(F.egg_tomb || F.egg_grave);
    case 'A05': case 'B09': case 'D10': return !!(F.egg_note || F.egg_tomb || F.egg_statue);
  }
  return false;
}
function beyWeights() {
  const B = BAL.beyond, ti = tIdx(), bt = bandOf(floor).ty, cw = B.byBand ? (B.band[bt] || B.cat) : B.cat, pm = B.pos[(floor - 1) % 5] || {};
  const hasT = BEYD().some(x => x.c === 'anomaly' && x.th === ti), out = [];
  for (const s of BEYD()) {
    if (s.th !== -1 && s.th !== ti) continue; if (P.bey.ids.includes(s.id)) continue;
    const share = s.c === 'main' ? 1 : s.c === 'normal' ? .5 : s.c === 'mystery' ? .2 : (s.th === -1 ? (hasT ? B.anomalyShare.common : B.anomalyShare.commonNoTheme) : B.anomalyShare.theme) / cw.anomaly * (cw.anomaly / 24);
    let w = cw[s.c] * share * (pm[s.c] || 1);
    if (!(META.found || {})['bey_' + s.id]) w *= B.newMul;
    if (beyPref(s.id)) w *= B.prefMul;
    out.push([s, w]);
  }
  return out;
}
/* 자리 찾기: 크기 1 → 0.75 → 0.5배 순으로, 중심이 화면(HUD 밖)·심연 안이고 상자의 60% 이상이 화면·심연에 걸치는 곳.
   나머지는 암반 뒤에 가려진 채로 보인다(벽 너머). 반환 [bx, by, z] — z는 도트 한 칸의 장치 픽셀 */
function beySpot(s, camX, camY, W, H) {
  const [sx0, sy0, sx1, sy1] = beySafe(W, H), T0 = TILE, D = BEY.D, M = BEY.M, mw = BEY.mw, R = beyRim();
  const zs = [...new Set([K, Math.round(K * .75), Math.round(K * .5)].map(v => Math.max(1, v)))];
  const inAb = (x, y) => { const gx = Math.floor(x) + M, gy = Math.floor(y) + M; return gx < 0 || gy < 0 || gx >= mw || gy >= BEY.mh || D[gy * mw + gx] > R; };
  for (const z of zs) {
    const bw = s.w * z / K, bh = s.h * z / K; let best = null, bs = 0;
    for (let i = 0; i < 64; i++) {
      const cx = (camX + sx0 + beyR() * (sx1 - sx0)) / T0, cy = (camY + sy0 + beyR() * (sy1 - sy0)) / T0, bx = Math.round((cx - bw / 2) * 4) / 4, by = Math.round((cy - bh / 2) * 4) / 4;
      if (!inAb(cx, cy)) continue;
      const ox = Math.max(0, Math.min(bx + bw, (camX + sx1) / T0) - Math.max(bx, (camX + sx0) / T0)), oy = Math.max(0, Math.min(by + bh, (camY + sy1) / T0) - Math.max(by, (camY + sy0) / T0)), on = ox * oy / (bw * bh);
      if (on < .6) continue; const f = beyFit(bx, by, bw, bh); if (f < .6) continue;
      const sc = f * on; if (sc > bs) { bs = sc; best = [bx, by, z]; }
    }
    if (best) return best;
  }
  return null;
}
function beyStart(camX, camY, W, H) {
  const L = beyWeights().map(([s, w]) => [s, w, null]);
  for (const r of L) r[2] = beySpot(r[0], camX, camY, W, H);
  const C = L.filter(r => r[2] && r[1] > 0); if (!C.length) return false;
  let sum = C.reduce((a, r) => a + r[1], 0), x = beyR() * sum, pick = C[C.length - 1];
  for (const r of C) { x -= r[1]; if (x <= 0) { pick = r; break; } }
  const [s, , [bx, by, z]] = pick, mid = (bx + s.w * z / K / 2) * TILE - camX;
  BEY.play = { s, bx, by, z, t: 0, out: 0, f: floor, fl: (mid > W / 2) !== (beyR() < .3), seed: Math.floor(beyR() * 1e9), wit: false, trail: BEY.trail.slice(-6), col: (BAL.beyond.col || [])[tIdx()] || theme().lt };
  P.bey.ops.shift(); P.bey.n++; P.bey.ids.push(s.id);
  beySnd(s);
  return true;
}
function beyEnd() { BEY.play = null; if (P && P.bey) P.bey.last = turn; }
function beyWitness(s) {
  const F = META.found || (META.found = {}), first = !F['bey_' + s.id], M2 = CT.BEYOND_MSG || {};
  META.beyN = META.beyN || {}; META.beyN[s.id] = (META.beyN[s.id] || 0) + 1;
  log(M2[s.c] || '', 'bey');
  if (first) { F['bey_' + s.id] = 1; log(`${M2.first} — ${s.n}`, 'bey'); }
  const uniq = BEYD().filter(x => F['bey_' + x.id]).length;
  if (uniq >= BAL.beyond.unlock && !F.bey_unsealed) { F.bey_unsealed = 1; log(M2.unseal, 'bey'); banner((CT.BEYOND_SECRET || {}).n || '', '숨겨진 기록', '#c49aff'); }
  saveMeta();
}

/* 매 프레임: 예약·시작·진행·취소 (drawVoidGlow에서 부름) */
function beyTick(camX, camY, W, H, dt) {
  if (!P || !map) return; BEY.cam = [camX, camY, W, H];
  const ps = P.x + ',' + P.y; if (ps !== BEY.lastPos) { const [ox, oy] = BEY.lastPos ? BEY.lastPos.split(',').map(Number) : [P.x, P.y]; if (BEY.lastPos) BEY.trail.push([Math.sign(P.x - ox), Math.sign(P.y - oy)]); if (BEY.trail.length > 12) BEY.trail.shift(); BEY.lastPos = ps; }
  beySchedule(); beyMask();
  const pl = BEY.play, B = BAL.beyond;
  if (pl) {
    if (pl.f !== floor) { beyEnd(); return; }
    if (!beyCalm()) pl.out += dt; else if (pl.out > 0) pl.out += dt;
    if (pl.out >= B.fade) { beyEnd(); return; }
    pl.t += dt; const p = pl.t / pl.s.dur;
    if (!pl.wit && p >= pl.s.kf && pl.out === 0) {
      const [sx0, sy0, sx1, sy1] = beySafe(W, H), zw = pl.s.w * pl.z / K, zh = pl.s.h * pl.z / K, cx = (pl.bx + zw / 2) * TILE - camX, cy = (pl.by + zh / 2) * TILE - camY;
      if (cx > sx0 && cx < sx1 && cy > sy0 && cy < sy1 && beyFit(pl.bx, pl.by, zw, zh) >= .5) { pl.wit = true; beyWitness(pl.s); }
    }
    if (p >= 1) beyEnd();
    return;
  }
  const b = P.bey; if (!b || !b.ops.length || b.n >= B.max || turn < b.ops[0] || turn - b.last < B.gap) return;
  const key = turn + '|' + floor; if (BEY.tryKey === key) return; BEY.tryKey = key;
  if (!beyCalm()) return;
  beyStart(camX, camY, W, H);
}

/* 그리기 도구 */
function beyTool(g, s, pl) {
  const U = 16, W = s.w * U, H = s.h * U, out = [], R = beyRng(pl.seed);
  const RS = []; for (let i = 0; i < 64; i++) RS.push(R());
  const d = {
    g, W, H, G: out, r: i => RS[((i % 64) + 64) % 64],
    f: sh => { g.fillStyle = BSIL[sh == null ? 1 : sh]; },
    R(x, y, w, h, sh) { d.f(sh); g.fillRect(x, y, w, h); },
    E(cx, cy, rx, ry, sh) { d.f(sh); g.beginPath(); g.ellipse(cx, cy, Math.max(.1, rx), Math.max(.1, ry), 0, 0, Math.PI * 2); g.fill(); },
    P(a, sh) { d.f(sh); g.beginPath(); g.moveTo(a[0], a[1]); for (let i = 2; i < a.length; i += 2) g.lineTo(a[i], a[i + 1]); g.closePath(); g.fill(); },
    L(x1, y1, x2, y2, w, sh) { g.strokeStyle = BSIL[sh == null ? 1 : sh]; g.lineWidth = w || 1; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); },
    A(a) { g.globalAlpha = bcl(a); },
    /* 발광점: 작은 캔버스 좌표 → 변환 적용 후 기록 */
    q(x, y, sz, a, halo) { if (a <= 0) return; const m = g.getTransform(), pt = m.transformPoint(new DOMPoint(x, y)); out.push([pt.x, pt.y, sz || 2, bcl(a) * g.globalAlpha, halo !== false]); },
    hood(cx, by, h, sh) { const w = h * .62; d.P([cx - w * .5, by, cx - w * .36, by - h * .62, cx - w * .2, by - h * .9, cx, by - h, cx + w * .2, by - h * .9, cx + w * .36, by - h * .62, cx + w * .5, by], sh); }
  };
  return d;
}
function beyRender(s, p, pl, tgt) {
  const U = 16, pad = 24, cw = Math.ceil(s.w * U) + pad * 2, ch = Math.ceil(s.h * U) + pad * 2;
  if (!tgt) { if (!BEY.can) BEY.can = mkC(cw, ch); tgt = BEY.can; }
  if (tgt.width !== cw || tgt.height !== ch) { tgt.width = cw; tgt.height = ch; }
  const g = tgt.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cw, ch); g.globalAlpha = 1;
  if (pl.fl) g.setTransform(-1, 0, 0, 1, pad + s.w * U, pad); else g.setTransform(1, 0, 0, 1, pad, pad);
  const d = beyTool(g, s, pl); g.save(); try { (BEYF[s.id] || BEYF._)(d, bcl(p), pl); } catch (e) { } g.restore();
  g.setTransform(1, 0, 0, 1, 0, 0);
  return { c: tgt, pad, G: d.G };
}
/* 심연 층 위에 그림(마스크 적용). g는 심연 캔버스 */
function beyDraw(g, camX, camY, W, H) {
  const pl = BEY.play; if (!pl || !BEY.mask) return;
  const s = pl.s, B = BAL.beyond, p = bcl(pl.t / s.dur), env = bsm(Math.min(p / .1, (1 - p) / .1, 1)) * (1 - bcl(pl.out / B.fade));
  if (env <= 0) return;
  const { c, pad, G } = beyRender(s, p, pl), z = pl.z || K, x0 = Math.round(pl.bx * TILE - camX - pad * z), y0 = Math.round(pl.by * TILE - camY - pad * z);
  const t = vCan(3, W, H);
  const U = 16, bw = s.w * U * z, bh = s.h * U * z, hx = x0 + pad * z + bw / 2, hy = y0 + pad * z + bh / 2, col0 = pl.col;
  /* 뒤에서 비치는 옅은 안개빛(실루엣이 어둠 속에서 읽히게) */
  t.save(); t.translate(hx, hy); t.scale(bw * .62, bh * .62); const hg = t.createRadialGradient(0, 0, 0, 0, 0, 1); hg.addColorStop(0, col0 + '30'); hg.addColorStop(.6, col0 + '14'); hg.addColorStop(1, col0 + '00');
  t.globalAlpha = B.haze * env; t.fillStyle = hg; t.fillRect(-1, -1, 2, 2); t.restore();
  /* 위쪽 가장자리에만 옅은 빛(테두리 선이 아니라 역광) */
  if (!BEY.tint) BEY.tint = mkC(c.width, c.height); const tc = BEY.tint; if (tc.width !== c.width || tc.height !== c.height) { tc.width = c.width; tc.height = c.height; }
  const tg = tc.getContext('2d'); tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, tc.width, tc.height); tg.drawImage(c, 0, 0); tg.globalCompositeOperation = 'source-in'; tg.fillStyle = col0; tg.fillRect(0, 0, tc.width, tc.height); tg.globalCompositeOperation = 'source-over';
  t.imageSmoothingEnabled = false; t.globalAlpha = B.rimA * env; t.drawImage(tc, x0, y0 - z, c.width * z, c.height * z);
  t.globalAlpha = B.sil * env; t.drawImage(c, x0, y0, c.width * z, c.height * z);
  t.globalCompositeOperation = 'lighter'; const col = pl.col;
  for (const [gx, gy, sz, a, halo] of G) {
    const px = x0 + gx * z, py = y0 + gy * z, zz = Math.max(1, Math.round(sz * z));
    if (halo) { const r = zz * 3.2, gr = t.createRadialGradient(px, py, 0, px, py, r); gr.addColorStop(0, col + '66'); gr.addColorStop(1, col + '00'); t.globalAlpha = a * env * B.glow * .8; t.fillStyle = gr; t.fillRect(px - r, py - r, r * 2, r * 2); }
    t.globalAlpha = a * env * B.glow; t.fillStyle = col; t.fillRect(Math.round(px - zz / 2), Math.round(py - zz / 2), zz, zz);
  }
  t.globalCompositeOperation = 'destination-in'; t.globalAlpha = 1; t.imageSmoothingEnabled = true;
  t.drawImage(BEY.mask, -BEY.M * TILE - camX, -BEY.M * TILE - camY, BEY.mw * TILE, BEY.mh * TILE);
  t.globalCompositeOperation = 'source-over';
  g.save(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(VOID.tmp3, 0, 0); g.restore();
}
/* 도감 썸네일(목격 시점 장면) */
function beyThumb(s) {
  if (BEY.thumbs[s.id]) return BEY.thumbs[s.id];
  const pl = { seed: 7, fl: false, trail: [[1, 0], [1, 0], [0, 1], [1, 0]], col: s.th >= 0 ? BAL.beyond.col[s.th] : '#c9b48a' };
  const { c, pad, G } = beyRender(s, s.kf, pl, mkC(10, 10)), Z = 3, o = mkC(c.width * Z, c.height * Z), g = o.getContext('2d');
  const bg = g.createRadialGradient(o.width / 2, o.height / 2, 0, o.width / 2, o.height / 2, o.width * .7); bg.addColorStop(0, pl.col + '44'); bg.addColorStop(.45, '#2a2433'); bg.addColorStop(1, '#0d0b12');
  g.fillStyle = bg; g.fillRect(0, 0, o.width, o.height); g.imageSmoothingEnabled = false; g.globalAlpha = .95; g.drawImage(c, 0, 0, o.width, o.height);
  g.globalCompositeOperation = 'lighter';
  for (const [gx, gy, sz, a] of G) { const z = Math.max(1, sz * Z); g.globalAlpha = a; g.fillStyle = pl.col; g.fillRect(gx * Z - z / 2, gy * Z - z / 2, z, z); }
  try { BEY.thumbs[s.id] = o.toDataURL(); } catch (e) { BEY.thumbs[s.id] = ''; }
  return BEY.thumbs[s.id];
}

/* 소리: 낮은 환경음·먼 울림·짧은 마찰음 */
function beySnd(s) {
  const v = .7; try {
    const S = {
      A01: () => { hiss(1.8, .035 * v, 240); tone(52, 40, 1.8, 'sine', .05 * v); }, A02: () => { [0, .5, 1.1].forEach(d => tone(1100, 760, .16, 'sine', .018 * v, d)); hiss(1.4, .025 * v, 380); },
      A03: () => { [0, .22, .44, .66].forEach(d => hiss(.14, .03 * v, 2300, d, 'bandpass')); tone(60, 42, 1.4, 'sine', .045 * v); }, A04: () => { hiss(1.1, .03 * v, 650); },
      A05: () => { [0, .35, .7].forEach(d => hiss(.28, .03 * v, 3400, d, 'highpass')); }, A06: () => { tone(220, 214, 1.1, 'triangle', .02 * v); tone(331, 326, .8, 'triangle', .01 * v, .3); },
      A07: () => { tone(330, 326, 2.4, 'sine', .028 * v); tone(494, 490, 1.8, 'sine', .01 * v, .06); }, A08: () => { [0, .18, .36, .54, .72].forEach(d => tone(720, 480, .05, 'square', .012 * v, d)); },
      B01: () => hiss(.9, .025 * v, 1400, 0, 'bandpass'), B02: () => { hiss(1.2, .03 * v, 300); tone(90, 70, .8, 'sine', .02 * v, .2); }, B03: () => tone(140, 120, 1.6, 'sine', .03 * v),
      B04: () => hiss(1.2, .02 * v, 1600, 0, 'bandpass'), B05: () => hiss(.8, .03 * v, 900), B06: () => { tone(900, 880, .08, 'square', .015 * v, .3); tone(860, 840, .08, 'square', .015 * v, .45); },
      B07: () => { [0, .3, 1.6, 1.8].forEach(d => tone(110, 80, .08, 'sine', .03 * v, d)); }, B08: () => { [0, .17, .3, .5, .62].forEach(d => hiss(.06, .02 * v, 2600, d, 'bandpass')); },
      B09: () => hiss(.4, .02 * v, 4200, 0, 'highpass'), B10: () => hiss(.9, .02 * v, 3000, 0, 'highpass'), B11: () => { [.4, .9, 1.4].forEach(d => tone(660, 600, .05, 'triangle', .015 * v, d)); },
      B12: () => tone(180, 176, 1.4, 'sawtooth', .006 * v), B13: () => tone(587, 584, 2.2, 'sine', .025 * v, .4), B14: () => { [0, .5, 1].forEach(d => tone(400, 700, .08, 'sine', .012 * v, d)); },
      B15: () => hiss(.6, .025 * v, 1800, 0, 'bandpass'), B16: () => { [0, .1, .2, .3].forEach(d => tone(500, 420, .04, 'square', .01 * v, d)); },
      C01: () => { [.5, 1.0, 1.5].forEach(d => hiss(.06, .02 * v, 900, d + .25, 'bandpass')); }, C02: () => { [0, .35, .7, 1.05, 1.4].forEach(d => hiss(.07, .015 * v, 700, d, 'bandpass')); },
      C03: () => hiss(.5, .025 * v, 500), C04: () => { [.6, 1.6, 2.6].forEach(d => tone(300, 260, .06, 'triangle', .015 * v, d)); }, C05: () => { tone(55, 50, 2.5, 'sine', .035 * v); tone(58.5, 53, 2.5, 'sine', .035 * v); },
      D01: () => { [0, .4, .8, 1.2].forEach(d => tone(140, 100, .1, 'sine', .025 * v, d)); }, D02: () => { [.8, 1.3, 1.8, 2.3].forEach(d => hiss(.25, .012 * v, 600, d)); }, D03: () => tone(200, 400, .25, 'triangle', .015 * v),
      D04: () => { tone(90, 60, .4, 'sawtooth', .015 * v, 1.2); hiss(.3, .02 * v, 500, 1.2); }, D05: () => { tone(60, 45, .15, 'sine', .05 * v); tone(60, 45, .15, 'sine', .05 * v, .35); }, D06: () => { hiss(1.6, .02 * v, 900); tone(2400, 2900, .08, 'sine', .008 * v, .5); tone(2600, 3100, .07, 'sine', .006 * v, .8); },
      D07: () => hiss(1.2, .02 * v, 2600, .8, 'bandpass'), D08: () => hiss(.9, .025 * v, 1100), D09: () => tone(3200, 3150, .3, 'sine', .004 * v), D10: () => { [0, .3, .6, .9].forEach(d => hiss(.08, .015 * v, 4000, d, 'highpass')); }
    };
    (S[s.id] || (() => tone(70, 50, 1, 'sine', .03 * v)))();
  } catch (e) { }
}

/* ── 39종 모션 ── d.W·d.H = 상자 크기(도트), p = 0~1 */
const BEYF = {
  _(d) { d.E(d.W / 2, d.H / 2, d.W / 3, d.H / 3); },
  /* A01 묘역거인: 머리부터 솟았다 가라앉음 */
  A01(d, p) { const { W, H, g } = d, up = bsm(bph(p, 0, .42)), dn = bsm(bph(p, .64, 1)); g.translate(0, (1 - up + dn) * H * .9);
    d.E(W * .5, H * .66, W * .5, H * .44, 1); d.R(0, H * .66, W, H * .5, 1); d.E(W * .5, H * .36, W * .34, H * .16, 1);
    for (let i = 0; i < 5; i++) { const x = W * (.16 + i * .17), y = H * (.3 + Math.abs(i - 2) * .045); d.R(x - 5, y - 10, 10, 15, i === 3 ? 3 : 2); d.E(x, y - 10, 5, 4, i === 3 ? 3 : 2); }
    d.E(W * .5, H * .17, W * .17, H * .1, 0); d.R(W * .36, H * .18, W * .28, H * .1, 0);
    const bl = p > .3 && p < .33 ? 0 : 1; d.q(W * .44, H * .175, 2, bl); d.q(W * .56, H * .175, 2, bl); },
  /* A02 녹안모체: 얼굴이 떠오르고 눈물이 떨어진 뒤 얼굴이 위로 접힘 */
  A02(d, p) { const { W, H, g } = d, f = bsm(bph(p, .62, .95)); d.A(bsm(bph(p, 0, .22))); g.translate(0, 0); g.scale(1, 1 - f * .96);
    d.E(W * .5, H * .4, W * .44, H * .36, 1); d.P([W * .2, H * .55, W * .8, H * .55, W * .7, H * .98, W * .5, H * 1.02, W * .3, H * .98], 1);
    d.E(W * .33, H * .36, 8, 5, 0); d.E(W * .67, H * .36, 8, 5, 0); d.R(W * .4, H * .72, W * .2, 2, 0);
    if (p > .2 && p < .7) for (const ex of [.33, .67]) for (let j = 0; j < 3; j++) { const tt = (p - .2) * 2.2 + j * .33, y = H * .4 + (tt % 1) * H * .58; if (tt < .05) continue; d.q(W * ex, y, 2, .9); d.q(W * ex, y - 3, 1, .5, false); }
    d.q(W * .33, H * .37, 1, .6, false); d.q(W * .67, H * .37, 1, .6, false); },
  /* A03 사슬거신: 옆에서 상체가 나와 팔을 뻗다 사슬에 끌려감 */
  A03(d, p) { const { W, H, g } = d, inn = bsm(bph(p, 0, .3)), back = bsm(bph(p, .62, .92)), reach = bsm(bph(p, .28, .55)) * (1 - back);
    g.translate((1 - inn) * W * .7 + back * W * .75, back * H * .05);
    d.P([W * .3, H * .2, W * .95, H * .18, W * 1.1, H * .6, W * .95, H * 1.05, W * .4, H * 1.05, W * .28, H * .6], 1);
    d.E(W * .58, H * .12, W * .16, H * .08, 1); d.R(W * .48, H * .12, W * .2, H * .06, 0);
    const hx = W * .25 - reach * W * .55, hy = H * .38 + reach * H * .04; d.L(W * .34, H * .24, (W * .34 + hx) / 2, H * .34, 11, 1); d.L((W * .34 + hx) / 2, H * .34, hx, hy, 9, 1);
    for (let i = 0; i < 4; i++) d.L(hx, hy, hx - 7 - i * .5, hy - 6 + i * 4, 2, 1);
    const tight = bph(p, .55, .62); for (let i = 0; i < 9; i++) { const u = i / 8, x = W * .9 + u * W * .7, y = H * .55 + u * H * .25 + Math.sin(u * Math.PI) * 18 * (1 - tight); d.R(x - 3, y - 2, 6, 4, i % 2 ? 2 : 0); if (i % 2 === 0) d.q(x, y, 2, .55 + .45 * tight); }
    d.q(W * .52, H * .12, 1.5, .8); d.q(W * .62, H * .12, 1.5, .8); },
  /* A04 접힌날개: 날개가 펴지다 정지한 뒤 한 조각씩 사라짐 */
  A04(d, p) { const { W, H } = d, cx = W * .5, cy = H * .62, u = bsm(bph(p, .05, .42)), gone = bph(p, .58, .95);
    d.E(cx, cy, 9, 16, 1); d.R(cx - 6, cy + 10, 12, 18, 1);
    for (const [sd, L] of [[-1, W * .47], [1, W * .4]]) {
      const a0 = -1.9, a1 = -.25, a = a0 + (a1 - a0) * u, j1 = [cx + sd * Math.cos(a) * L * .38, cy + Math.sin(a) * L * .38], a2 = a + .35 * (1 - u) + .15, j2 = [j1[0] + sd * Math.cos(a2) * L * .36, j1[1] + Math.sin(a2) * L * .36], a3 = a2 + .3, tip = [j2[0] + sd * Math.cos(a3) * L * .3, j2[1] + Math.sin(a3) * L * .3];
      const pts = [[cx, cy - 6], j1, j2, tip];
      for (let k = 0; k < 7; k++) { if (gone > (k + (sd > 0 ? .5 : 0)) / 7.5) continue; const s0 = k / 7, seg = Math.min(2, Math.floor(s0 * 3)), tt = s0 * 3 - seg, A0 = pts[seg], B0 = pts[seg + 1], x = A0[0] + (B0[0] - A0[0]) * tt, y = A0[1] + (B0[1] - A0[1]) * tt, fl = (12 + k * 3) * (.3 + .7 * u);
        d.P([x - sd * 3, y, x + sd * 5, y, x + sd * (2 + k), y + fl], k % 2 ? 1 : 2); }
      if (gone < .7) { d.L(pts[0][0], pts[0][1], j1[0], j1[1], 4, 1); d.L(j1[0], j1[1], j2[0], j2[1], 3, 1); d.L(j2[0], j2[1], tip[0], tip[1], 2, 1); }
      if (gone < .5) { d.q(j1[0], j1[1], 2, .9); d.q(j2[0], j2[1], 2, .7); } } },
  /* A05 장부지기: 거대한 책이 펼쳐지고 뒤의 얼굴이 드러났다 닫힘 */
  A05(d, p) { const { W, H } = d, op = bsm(bph(p, .05, .35)) * (1 - bsm(bph(p, .62, .88))), cx = W * .5;
    d.A(.35 + .65 * op); d.P([cx - W * .3, H, cx - W * .26, H * .3, cx - W * .12, H * .06, cx, H * .02, cx + W * .12, H * .06, cx + W * .26, H * .3, cx + W * .3, H], 1);
    d.E(cx, H * .22, W * .1, H * .07, 0); d.q(cx - 4, H * .22, 1.5, op * .9); d.q(cx + 4, H * .22, 1.5, op * .9); d.A(1);
    d.L(cx - W * .26, H * .5, cx - W * .1, H * .64, 7, 1); d.L(cx + W * .26, H * .5, cx + W * .1, H * .64, 7, 1);
    const bw = 4 + op * W * .36, by = H * .58, bh = H * .3; d.P([cx, by + 4, cx - bw, by, cx - bw, by + bh, cx, by + bh + 5], 2); d.P([cx, by + 4, cx + bw, by, cx + bw, by + bh, cx, by + bh + 5], 2); d.R(cx - 1, by + 3, 2, bh + 2, 0);
    for (let i = 1; i < 5; i++) { d.q(cx - bw * i / 5, by - 1 + i * .2, 1.5, op * .8); d.q(cx + bw * i / 5, by - 1 + i * .2, 1.5, op * .8); } },
  /* A06 실의손: 손가락이 차례로 내려와 매달린 형체를 끌어올림 */
  A06(d, p) { const { W, H } = d, pull = bsm(bph(p, .55, .88));
    d.E(W * .5, -10, W * .42, 18, 1);
    for (let k = 0; k < 5; k++) { const x = W * (.14 + k * .18), L = bsm(bph(p, .04 + k * .07, .25 + k * .07)) * H * (.42 + (k === 2 ? .12 : k % 2 ? .06 : 0)) * (1 - pull * .7); if (L <= 0) continue;
      d.L(x, -4, x + (k - 2) * 1.5, L, 6, 1); d.E(x + (k - 2) * 1.5, L, 3.5, 3, 1);
      const th = L + 4, fy = th + (H * .9 - th) * (1 - pull); if (bph(p, .2 + k * .07, .3 + k * .07) <= 0) continue;
      d.L(x + (k - 2) * 1.5, th, x + (k - 2) * 1.5, fy, 1, 2); d.hood(x + (k - 2) * 1.5, fy + 9, 9, 0); d.q(x + (k - 2) * 1.5, fy - 1, 1.5, .8); } },
  /* A07 잠긴성상: 가상 수면 아래서 고개를 들지만 넘지 못함 */
  A07(d, p) { const { W, H, g } = d, wl = H * .38, up = bsm(bph(p, .08, .48)), dn = bsm(bph(p, .66, 1)), y0 = wl + 4 + (1 - up + dn) * H * .5;
    for (let i = 0; i < 9; i++) { const x = W * (i + .5) / 9 + Math.sin(p * 9 + i) * 2; d.q(x, wl, 1, .25 + .2 * Math.sin(p * 12 + i * 1.7), false); }
    g.save(); g.beginPath(); g.rect(-40, wl + 1, W + 80, H * 2); g.clip();
    d.E(W * .5, y0 + 14, W * .17, 17, 1); d.P([W * .5 - W * .2, y0 + 26, W * .5 + W * .2, y0 + 26, W * .5 + W * .48, y0 + H * .6, W * .5 - W * .48, y0 + H * .6], 1); d.R(W * .02, y0 + H * .6, W * .96, H, 1);
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1.08 + i * .1), r = W * .3; if (i % 3 === 1) continue; d.q(W * .5 + Math.cos(a) * r, y0 + 14 + Math.sin(a) * r * .9, 2, .85); }
    g.restore(); },
  /* A08 왕관척추: 척추 마디가 차례로 지나가고 마지막 마디에 왕관 */
  A08(d, p) { const { W, H } = d, N = 16, sp = 10, hx = -20 + p * (W + N * sp + 40);
    for (let i = 0; i < N; i++) { const x = hx - i * sp; if (x < -30 || x > W + 30) continue; const y = H * .5 + Math.sin(x * .05 - p * 6) * H * .26, s = i === N - 1 ? 9 : 6 + Math.sin(i * .7) * 1.5;
      d.E(x, y, s * .75, s, i % 2 ? 1 : 2); d.R(x - 1, y - s - 3, 2, 4, 1);
      if (i < N - 1) d.q(x - sp / 2, y + Math.sin((x - sp / 2) * .05 - p * 6) * 0, 1.5, .7);
      if (i === N - 1) { d.P([x - 8, y - 8, x - 8, y - 16, x - 4, y - 11, x, y - 19, x + 4, y - 11, x + 8, y - 16, x + 8, y - 8], 2); d.q(x, y - 15, 2, 1); } } },
  /* B01 묘등지네: 몸통이 굽이치며 통과, 등불이 꼬리 쪽으로 차례로 켜짐 */
  B01(d, p) { const { W, H } = d, N = 12, sp = 6, hx = -10 + p * (W + N * sp + 20), lit = p * 1.7 * N;
    for (let i = 0; i < N; i++) { const x = hx - i * sp, y = H * .58 + Math.sin(x * .18 - p * 10) * 3; d.E(x, y, 4, 3.5, i ? 1 : 0); d.L(x, y + 2, x - 2 + Math.sin(p * 30 + i) * 2, H, 1, 1); if (i && i < lit) d.q(x, y - 4, 1.5, .9); } },
  /* B02 관곰: 걸어오다 웅크려 관처럼 정지 */
  B02(d, p) { const { W, H } = d, wk = bsm(bph(p, 0, .5)), cr = bsm(bph(p, .5, .72)), x = -W * .3 + wk * W * .75, st = Math.sin(p * 40) * (1 - cr);
    const by = H * .45 + cr * H * .25; d.E(x + 20, by, 20, 11 - cr * 2, 1); d.R(x + 4, by - 13 + cr * 2, 30, 10, 2); d.R(x + 6, by - 12 + cr * 2, 26, 1, 0);
    d.E(x + 40 - cr * 5, by + 2 + cr * 3, 7, 6, 1);
    if (cr < 1) for (const [lx, ph] of [[6, 0], [14, 1], [26, 0], [33, 1]]) d.R(x + lx + (ph ? st : -st) * 2, by + 6, 4, (H * .3) * (1 - cr), 1);
    d.q(x + 19, by - 8 + cr * 2, 1.5, .4 + .5 * cr); },
  /* B03 포자고래: 수평 유영, 포자를 위로 흘림 */
  B03(d, p) { const { W, H } = d, x = -60 + p * (W + 80), y = H * .55 + Math.sin(p * 6) * 3;
    d.E(x, y, 26, 11, 1); d.P([x - 22, y, x - 40, y - 10, x - 34, y, x - 40, y + 10], 1); d.E(x + 18, y + 3, 9, 7, 1); d.R(x + 22, y + 1, 2, 1, 0);
    for (let j = 0; j < 14; j++) { const te = j * .06; if (p < te) continue; const ex = -60 + te * (W + 80) + 4, age = (p - te), sy = H * .55 - 10 - age * 70; if (sy < -10) continue; d.q(ex + Math.sin(j * 3 + age * 8) * 4, sy, 1.5, .9 * (1 - age * 1.3)); } },
  /* B04 안개사슴: 뿔이 먼저 생기고 발굽부터 흩어짐 */
  B04(d, p) { const { W, H, g } = d, ant = bsm(bph(p, 0, .32)), body = bsm(bph(p, .22, .45)), dis = bph(p, .58, .95), cx = W * .5;
    g.save(); g.beginPath(); g.rect(-20, -40, W + 40, H + 40 - dis * (H + 30)); g.clip();
    d.A(body); d.E(cx, H * .55, 13, 8, 1); d.E(cx + 13, H * .38, 4, 6, 1); for (const lx of [-9, -4, 6, 10]) d.R(cx + lx, H * .6, 2, H * .38, 1); d.A(1);
    const br = (x, y, a, l, k) => { const e = Math.min(1, ant * 1.6 - k * .25); if (e <= 0) return; const x2 = x + Math.cos(a) * l * e, y2 = y + Math.sin(a) * l * e; d.L(x, y, x2, y2, 1.5, 1); if (k < 2) { br(x2, y2, a - .5, l * .7, k + 1); br(x2, y2, a + .45, l * .6, k + 1); } else d.q(x2, y2, 1.5, .85); };
    br(cx + 12, H * .32, -1.9, 9, 0); br(cx + 15, H * .32, -1.2, 9, 0); g.restore(); },
  /* B05 잿불룡: 비스듬히 급상승, 꼬리에서 잿불을 떨어뜨림 */
  B05(d, p) { const { W, H } = d, e = bsm(p), x = -10 + e * (W + 20), y = H + 10 - e * (H + 20), fl = Math.sin(p * 28) * 6;
    for (let j = 0; j < 10; j++) { const te = j * .08 + .05; if (p < te) continue; const ee = bsm(te), ex = -10 + ee * (W + 20) - 12, ey = H + 10 - ee * (H + 20) + 10, age = p - te; d.q(ex - age * 6, ey + age * age * 220, 1.5, .9); }
    d.L(x - 16, y + 12, x, y, 3, 1); d.E(x, y, 7, 4, 1); d.P([x - 2, y, x - 8, y - 10 - fl, x + 4, y - 3], 1); d.P([x - 2, y + 1, x + 6, y - 9 + fl, x + 7, y], 2); d.E(x + 7, y - 3, 3.5, 2.5, 1); d.q(x - 16, y + 12, 1.5, 1); },
  /* B06 쇳불게: 아래서 올라와 좌우로 짧게 이동, 집게를 맞물리고 숨음 */
  B06(d, p) { const { W, H } = d, up = bsm(bph(p, 0, .15)) - bsm(bph(p, .76, .95)), x = W * .5 + Math.sin(bph(p, .15, .6) * Math.PI * 3) * 10, y = H * .65 + (1 - up) * H * .8, cl = p > .6 && p < .7 ? 1 : 0;
    d.E(x, y, 13, 7, 1); for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) d.L(x + s * (5 + i * 3), y + 3, x + s * (9 + i * 4), y + 9, 1.5, 1);
      const cx = x + s * 16, cy = y - 7; d.L(x + s * 9, y - 2, cx, cy, 3, 1); d.P([cx, cy, cx + s * 5, cy - 6 + cl * 3, cx + s * 2, cy - 1], 2); d.P([cx, cy, cx + s * 6, cy + 1 - cl * 3, cx + s * 2, cy + 1], 2); d.q(x + s * 9, y - 2, 1.5, .6 + cl * .4); } },
  /* B07 서리사자: 걷다 완전히 정지, 잠시 뒤 남은 동작을 마저 함 */
  B07(d, p) { const { W, H } = d, q = p < .35 ? p : p < .62 ? .35 : .35 + (p - .62) * 1.7, x = -30 + q * (W + 40), st = Math.sin(q * 40);
    d.E(x, H * .45, 15, 6, 1); d.E(x + 14, H * .34, 8, 8, 1); for (let i = 0; i < 5; i++) d.P([x + 9 + i * 2, H * .24 + i, x + 6 + i * 3, H * .12 - (i % 2) * 3, x + 12 + i * 2, H * .3], 2);
    for (const [lx, s] of [[-10, 1], [-5, -1], [7, 1], [12, -1]]) d.L(x + lx, H * .5, x + lx + st * s * 3, H * .95, 2.5, 1);
    for (let i = 0; i < 3; i++) d.q(x + 8 + i * 3, H * .14 + i * 2, 1, p > .35 && p < .62 ? 1 : .6); },
  /* B08 빙각조: 세 마리가 서로 다른 속도로 날갯짓 */
  B08(d, p) { const { W, H } = d; [[.3, 8, 0], [.62, 13, 10], [.45, 5, 22]].forEach(([yy, sp, off], i) => { const x = -20 - off + p * (W + 50), y = H * yy + Math.sin(p * 4 + i) * 2, f = Math.sin(p * sp * 6.28);
    d.P([x - 6, y, x + 4, y - 2, x + 8, y, x + 2, y + 2], 1); d.P([x + 6, y - 1, x + 11, y - 3, x + 7, y - 2], 2); d.P([x - 2, y, x - 5 - f * 2, y - 8 * f, x + 2, y - 1], 2); d.q(x - 5 - f * 2, y - 8 * f, 1, .8, false); }); },
  /* B09 문자나방: 날개를 펴고 문자 빛을 하나씩 잃은 뒤 돌며 떠남 */
  B09(d, p) { const { W, H, g } = d, op = bsm(bph(p, 0, .22)), lv = bph(p, .7, 1), lost = Math.floor(bph(p, .28, .68) * 7);
    g.translate(W * .5 + lv * W * .7, H * .5 - lv * H * .4); g.rotate(lv * 3);
    for (const s of [-1, 1]) { d.P([0, -2, s * 20 * op, -14, s * 22 * op, 2, s * 6, 4], 1); d.P([0, 2, s * 14 * op, 14, s * 5, 7], 2); }
    d.E(0, 0, 2.5, 8, 0);
    const GP = [[-12, -6], [12, -7], [-16, -1], [15, 0], [-8, 7], [9, 8], [-4, -9]]; GP.forEach(([gx, gy], i) => { if (i >= lost) d.q(gx * op, gy, 1.5, .9 * op, false); }); },
  /* B10 권축뱀: 말린 몸이 펼쳐졌다 반대쪽 끝부터 다시 감김 */
  B10(d, p) { const { W, H } = d, a = bsm(bph(p, .05, .45)) * W, b = bsm(bph(p, .55, .92)) * W, y = H * .5;
    if (a - b > 1) { for (let x = b; x < a; x += 3) { const yy = y + Math.sin(x * .12 + p * 6) * 3; d.R(x, yy - 4, 3.5, 8, 1); if (Math.floor(x / 9) % 2 === 0 && (x | 0) % 3 === 0) d.q(x, yy, 1, .75, false); } }
    d.E(a, y + Math.sin(a * .12 + p * 6) * 3, 5, 5, 2); if (b > 1) d.E(b, y + Math.sin(b * .12 + p * 6) * 3, 5, 5, 2); },
  /* B11 실먹이: 늘어진 실을 하나씩 삼키고 기어감 */
  B11(d, p) { const { W, H } = d, eat = bph(p, .15, .65) * 5, leave = bsm(bph(p, .7, 1)), cx = W * .15 + Math.min(eat, 4.6) / 5 * W * .7 + leave * W * .6, cy = H * .55;
    for (let k = 0; k < 5; k++) if (k + 1 > eat) d.L(W * (.15 + k * .17), -10, W * (.15 + k * .17), H * .5, 1, 2);
    d.E(cx, cy, 6, 5, 1); for (const s of [-1, 1]) { d.L(cx, cy, cx + s * 10, cy - 12, 1.5, 1); d.L(cx + s * 10, cy - 12, cx + s * 16, cy + 8, 1.5, 1); d.L(cx, cy + 2, cx + s * 7, H * .95, 1.5, 1); }
    d.q(cx, cy - 4, 1.5, .85); },
  /* B12 고치벌: 빈 고치를 매달고 두 번 오르내리며 이동 */
  B12(d, p) { const { W, H } = d; for (let i = 0; i < 3; i++) { const x = -20 - i * 22 + p * (W + 70), y = H * .3 + Math.sin(p * 4 * Math.PI + i * .5) * H * .18, f = Math.sin(p * 60 + i) * 3;
    d.E(x, y, 5, 3, 1); d.E(x + 5, y - 1, 2.5, 2.5, 1); d.P([x - 2, y - 2, x - 6, y - 8 - f, x + 1, y - 3], 2); d.P([x + 1, y - 2, x + 3, y - 9 + f, x + 4, y - 3], 2);
    d.L(x, y + 2, x, y + 7, 1, 2); d.E(x, y + 13, 4, 6, 2); d.q(x, y + 7, 1.5, .85); } },
  /* B13 종어: 아래서 수직으로 오르며 흔들리다 내려감 */
  B13(d, p) { const { W, H, g } = d, y = H * .9 - Math.sin(p * Math.PI) * H * .65; g.translate(W * .5, y); g.rotate(Math.sin(p * 9) * .2);
    d.P([-9, 0, -7, -12, -3, -16, 3, -16, 7, -12, 9, 0], 1); d.R(-10, -1, 20, 3, 2); for (let i = 0; i < 3; i++) d.L(-3 + i * 3, 2, -3 + i * 3 + Math.sin(p * 12 + i) * 3, 18 + i * 2, 1.5, 1);
    d.q(0, -7, 2.5, .55 + .45 * Math.sin(p * 20)); },
  /* B14 심수해파리: 수축할 때마다 옆으로 이동, 촉수가 뒤늦게 따라옴 */
  B14(d, p) { const { W, H } = d, k = p * 3, st = Math.floor(k), fr = k - st, mv = (st + bsm(Math.min(1, fr * 2.5))) / 3, x = W * .12 + mv * W * .76, y = H * .3, con = fr < .4 ? Math.sin(fr / .4 * Math.PI) : 0;
    d.E(x, y, 11 - con * 3, 8 + con * 2, 1); d.R(x - 11, y, 22, 3, 1);
    for (let i = 0; i < 6; i++) { const tx = x - 9 + i * 3.6; let px = tx, py = y + 2; for (let s = 1; s <= 5; s++) { const lag = Math.max(0, (mv - (st + Math.min(1, Math.max(0, fr * 2.5 - s * .12))) / 3)) * W * .76, nx = tx - lag * s * .15 - s * 1.2, ny = y + 2 + s * 5; d.L(px, py, nx, ny, 1, 1); px = nx; py = ny; if (s === 3) d.q(nx, ny, 1, .7, false); } } },
  /* B15 골각록: 숙였던 머리를 들며 뿔 사이 빛이 차례로 켜지고 떠남 */
  B15(d, p) { const { W, H } = d, lift = bsm(bph(p, .08, .4)), go = bsm(bph(p, .7, 1)), x = W * .45 - go * W * .9, hy = H * .5 - lift * H * .22;
    d.E(x, H * .65, 12, 7, 1); for (const lx of [-8, -4, 6, 10]) d.R(x + lx, H * .7, 2, H * .28, 1); d.L(x + 9, H * .6, x + 14, hy, 5, 1); d.E(x + 16, hy, 5, 4, 1);
    const A = [[-1.7, 14], [-1.2, 15], [-2.2, 12]]; let n = 0;
    for (const s of [-1, 1]) for (const [a, l] of A) { const ex = x + 15 + Math.cos(a) * l * (s > 0 ? 1 : .8) + s * 2, ey = hy - 3 + Math.sin(a) * l; d.L(x + 15, hy - 3, ex, ey, 1.5, 2); d.L(ex, ey, ex + s * 3, ey - 4, 1, 2); }
    for (let i = 0; i < 4; i++) if (p > .35 + i * .06) { d.q(x + 12 + i * 2.5, hy - 12 - (i % 2) * 4, 1.5, .9); n++; } },
  /* B16 마디충: 흩어진 마디가 정렬해 몸을 이루고 다시 흩어짐 */
  B16(d, p) { const { W, H } = d, j = bsm(bph(p, .08, .4)) * (1 - bsm(bph(p, .7, .95))), mv = bph(p, .4, .7) * 10;
    for (let i = 0; i < 9; i++) { const lx = W * .2 + i * 5 + mv, ly = H * .5 + Math.sin(i * .9 + p * 12) * 2 * j, rx = W * d.r(i), ry = H * (.2 + d.r(i + 9) * .7), x = rx + (lx - rx) * j, y = ry + (ly - ry) * j;
      d.R(x - 2, y - 2.5, 4, 5, i ? 2 : 1); if (j > .9 && i) d.q(x - 2.5, y, 1, .8, false); } },
  /* C01 또다른나: 내 직전 움직임을 늦게 따라 하다 반대쪽을 보고 사라짐 */
  C01(d, p, pl) { const { W, H, g } = d, tr = (pl.trail && pl.trail.length ? pl.trail : [[1, 0], [1, 0]]).slice(-4); let x = W * .5 - tr.reduce((a, t) => a + t[0], 0) * 5, face = 1;
    const k = bph(p, .1, .7) * tr.length; for (let i = 0; i < tr.length; i++) { const e = bsm(Math.min(1, Math.max(0, k - i))); x += tr[i][0] * 10 * e; if (e > 0 && tr[i][0]) face = tr[i][0]; }
    if (p > .74) face = -face; const bob = Math.abs(Math.sin(k * Math.PI)) * 1.5;
    g.translate(x, H * .95 - bob); g.scale(face, 1); d.hood(0, 0, 20, 1); d.R(-4, -20, 8, 5, 0); d.q(1, -17, 1, .9, false); d.q(4, -17, 1, .9, false); d.L(5, -9, 9, -2, 2, 1); },
  /* C02 빈순례단: 한 사람이 빠진 행렬, 빈자리엔 등불만 */
  C02(d, p) { const { W, H } = d, hx = -10 + p * (W + 110);
    for (let i = 0; i < 6; i++) { const x = hx - i * 16, bob = Math.abs(Math.sin(p * 22 + i)) * 1.2; if (x < -14 || x > W + 14) continue;
      if (i === 3) { d.q(x + 5, H * .45 - bob, 2, .95); d.L(x + 5, H * .45 - bob - 2, x + 5, H * .3, 1, 0); continue; } d.hood(x, H - bob, 20, 1); d.L(x + 4, H - 12, x + 6, H - 4, 1.5, 0); } },
  /* C03 접힌순례: 세로로 접혀 가는 선이 된 뒤 옆으로 사라짐 */
  C03(d, p) { const { W, H, g } = d, f = bsm(bph(p, .28, .58)), sw = bsm(bph(p, .62, .95)); g.translate(W * .5, H); g.scale(Math.max(.03, 1 - f * .97) * (1 - sw * .99), 1 + sw * .2);
    d.hood(0, 0, H * .92, 1); d.P([-W * .45, 0, -W * .3, -H * .5, W * .3, -H * .5, W * .45, 0], 1); d.R(-4, -H * .82, 8, 5, 0);
    if (f > .1) for (let i = 0; i < 8; i++) d.q(0, -H * (.1 + i * .1), 1.5, f * (1 - sw)); },
  /* C04 빈가면: 몸은 멈추고 가면만 뒤집히며 세 가지 빈 문양 */
  C04(d, p) { const { W, H, g } = d, a = bph(p, .12, .86) * Math.PI * 3, face = Math.floor(a / Math.PI + .5) % 3, cs = Math.cos(a);
    d.E(W * .5, H * .62, W * .38, H * .36, 1); g.save(); g.translate(W * .5, H * .42); g.scale(Math.abs(cs) < .05 ? .05 : Math.abs(cs), 1);
    d.R(-11, -13, 22, 26, 2); d.R(-13, -15, 26, 2, 3); d.R(-13, 13, 26, 2, 3);
    if (face === 0) { d.R(-7, -3, 5, 1, 0); d.R(2, -3, 5, 1, 0); } else if (face === 1) { d.R(-1, -9, 2, 18, 0); } else { d.R(-6, -6, 12, 12, 0); d.R(-4, -4, 8, 8, 2); }
    d.q(0, 0, 2, .5 + .5 * Math.abs(cs)); g.restore(); },
  /* C05 갈린거인: 위·아래 몸이 다가가다 합쳐지기 직전 멀어짐 */
  C05(d, p) { const { W, H } = d, cl = bsm(bph(p, .08, .55)), sp = bsm(bph(p, .62, .95)), gap = H * .28 * (1 - cl) + 3 + sp * H * .3, mid = H * .48, ux = -sp * W * .25, lx = sp * W * .25;
    const uy = mid - gap / 2, ly = mid + gap / 2;
    d.P([W * .2 + ux, uy, W * .8 + ux, uy, W * .92 + ux, uy - H * .22, W * .62 + ux, uy - H * .34, W * .38 + ux, uy - H * .34, W * .08 + ux, uy - H * .22], 1); d.E(W * .5 + ux, uy - H * .4, W * .12, H * .08, 1);
    d.P([W * .22 + lx, ly, W * .78 + lx, ly, W * .7 + lx, ly + H * .45, W * .56 + lx, ly + H * .45, W * .5 + lx, ly + H * .12, W * .44 + lx, ly + H * .45, W * .3 + lx, ly + H * .45], 1);
    const gl = .5 + .5 * cl * (1 - sp); d.q(W * .5 + ux, uy - 1, 2, gl); d.q(W * .5 + lx, ly + 1, 2, gl); },
  /* D01 덧난계단: 계단이 한 칸씩 늘어나며 아래로 이어지다 사라짐 */
  D01(d, p) { const { W, H } = d, n = Math.floor(bph(p, .04, .66) * 8.99), vg = bph(p, .78, 1);
    for (let i = 0; i < n; i++) { if (vg > (8 - i) / 8) continue; const x = W * .08 + i * (W * .1), y = H * .08 + i * (H * .105); d.R(x, y, W * .34, H * .1, i % 2 ? 2 : 3); d.R(x, y + H * .1 - 1, W * .34, 1, 0); d.q(x, y, 1.5, .8); } },
  /* D02 꺼진행로: 촛불 7개가 먼 쪽부터 꺼지고 마지막 하나가 남음 */
  D02(d, p) { const { W, H } = d; for (let i = 0; i < 7; i++) { const x = W * (.07 + i * .143), off = .22 + (6 - i) * .07, last = i === 0, on = last ? p < .88 : p < off;
    d.R(x - 2, H * .55, 4, H * .45, 2); d.R(x - 3, H * .9, 6, 2, 1); if (on) { const fl = .75 + .25 * Math.sin(p * 40 + i * 2); d.q(x, H * .42, 2, fl); d.q(x, H * .3, 1, fl * .6, false); } else if (p < off + .06) d.q(x, H * .3 - (p - off) * 80, 1, .3, false); } },
  /* D03 앞선발자국: 이동 방향으로 발자국이 먼저 켜지고 뒤부터 사라짐 */
  D03(d, p, pl) { const { W, H } = d, dir = ((pl.trail || []).slice(-1)[0] || [1, 0])[0] || 1, N = 8;
    for (let i = 0; i < N; i++) { const on = p > .05 + i * .055, off = p > .5 + i * .055; if (!on || off) continue; const u = dir > 0 ? i : N - 1 - i, x = W * (.06 + u * .12), y = H * (i % 2 ? .3 : .7); d.q(x, y, 1.5, .85, false); d.q(x + dir * 2, y, 1, .6, false); } },
  /* D04 없는방: 모서리부터 방 윤곽이 그려지고 문이 생긴 뒤 역순으로 지워짐 */
  D04(d, p) { const { W, H } = d, dr = bph(p, 0, .4), er = bph(p, .62, .95), per = 2 * (W + H) - 8, a = er * per, b = dr * per, door = p > .4 && p < .62;
    const pts = [[4, 4], [W - 4, 4], [W - 4, H - 4], [4, H - 4], [4, 4]]; let acc = 0;
    for (let i = 0; i < 4; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], L = Math.hypot(x2 - x1, y2 - y1), s0 = Math.max(a, acc), s1 = Math.min(b, acc + L);
      if (s1 > s0) { const u0 = (s0 - acc) / L, u1 = (s1 - acc) / L; d.L(x1 + (x2 - x1) * u0, y1 + (y2 - y1) * u0, x1 + (x2 - x1) * u1, y1 + (y2 - y1) * u1, 3, 3); } acc += L; }
    if (door || (p >= .62 && er < .5)) { d.R(W * .4, H * .5, W * .2, H * .5 - 4, 2); d.q(W * .5, H * .75, 1.5, .9); d.q(W * .5, H * .62, 1, .7, false); d.q(W * .5, H * .88, 1, .7, false); } },
  /* D05 고른맥박: 떨어진 두 빛이 번갈아 뛰다 한 번 동시에 밝아짐 */
  D05(d, p) { const { W, H, g } = d, k = p * 7, alt = Math.floor(k) % 2, both = p > .72 && p < .86, pa = [W * .12, H * .5], pb = [W * .88, H * .5];
    const pu = Math.max(0, Math.sin((k % 1) * Math.PI)); d.q(pa[0], pa[1], 2.5, both ? 1 : alt ? .3 : .3 + .7 * pu); d.q(pb[0], pb[1], 2.5, both ? 1 : alt ? .3 + .7 * pu : .3);
    if (both) { const r = (p - .72) / .14 * 14; for (const [x, y] of [pa, pb]) for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; d.q(x + Math.sign(Math.round(Math.cos(a) * 10) / 10) * r, y + Math.sign(Math.round(Math.sin(a) * 10) / 10) * r, 1, .6 * (1 - (p - .72) / .14), false); } } },
  /* D06 바깥빛: 수평 균열이 열려 빛이 새어 나오고 양끝에서 닫힘 */
  D06(d, p) { const { W, H } = d, op = bsm(bph(p, 0, .35)), cl = bsm(bph(p, .6, .95)), half = W * .48 * op * (1 - cl), cx = W * .5, cy = H * .5;
    for (let x = -half; x < half; x += 2) { const y = cy + Math.sin(x * .7) * 1.2 + (d.r(Math.floor(x + 99)) - .5) * 2, h = (1 - Math.abs(x) / Math.max(1, half)) * 3 + .5; d.q(cx + x, y, h, .7, Math.abs(x) % 8 < 2); } },
  /* D07 빈묘비: 묘비에 문양이 새겨지다 완성 직전 지워짐 */
  D07(d, p) { const { W, H } = d, n = Math.floor(bph(p, .18, .74) * 14), er = p > .76;
    d.R(W * .18, H * .2, W * .64, H * .8, 2); d.E(W * .5, H * .22, W * .32, H * .14, 2); d.R(W * .1, H * .94, W * .8, H * .06, 1);
    if (!er) for (let i = 0; i < n; i++) d.q(W * (.3 + (i % 4) * .13), H * (.32 + Math.floor(i / 4) * .14) + (d.r(i) < .5 ? 0 : 2), 1, .9, false); },
  /* D08 불의역류: 흩어진 불씨가 한 불꽃으로 모여 작은 사각형으로 수축 */
  D08(d, p) { const { W, H } = d, m = bsm(bph(p, 0, .5)), sh = bsm(bph(p, .68, .95)), cx = W * .5, cy = H * .55;
    if (p < .62) for (let i = 0; i < 14; i++) { const sx = W * d.r(i), sy = H * (.3 + d.r(i + 20) * .7), x = sx + (cx - sx) * m, y = sy + (cy - sy) * m - Math.sin(m * Math.PI) * 8; d.q(x, y, 1.5, .85, m < .9); }
    if (p > .45) { const z = (1 - sh) * 6 + 1, a = bph(p, .45, .55); if (sh < .5) for (let i = 0; i < 4; i++) d.q(cx + Math.sin(p * 30 + i) * .8, cy - i * z * .55 * (1 - sh), z * (.75 - i * .12), a); else d.q(cx, cy, z * .8, a * (1.2 - sh)); } },
  /* D09 제자리눈: 눈송이가 떨어지다 시작점으로 돌아가길 반복 */
  D09(d, p) { const { W, H } = d, c = (p * 3) % 1; if (p > .97) return;
    for (let i = 0; i < 10; i++) { const x = W * (.1 + d.r(i) * .8), y0 = H * (.05 + d.r(i + 10) * .2), y = y0 + c * H * .5 + Math.sin(c * 8 + i) * 1.5; d.q(x + Math.sin(c * 6 + i) * 2, y, 1, .85, i % 3 === 0); } },
  /* D10 글자비: 허공의 글자들이 하나씩 떨어지고 문양 하나만 남음 */
  D10(d, p) { const { W, H } = d; let n = 0;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const i = r * 6 + c, keep = i === 8, t0 = .2 + d.r(i) * .55, fall = keep ? 0 : Math.max(0, p - t0), x = W * (.08 + c * .16), y = H * (.12 + r * .2) + fall * fall * 900;
      if (y > H * 1.2) continue; const a = keep ? 1 : 1 - fall * 1.6;
      for (let b = 0; b < 9; b++) if (d.r(i * 9 + b) < .45) d.q(x + (b % 3) * 1.5, y + Math.floor(b / 3) * 1.5, 1, a * .9, false); n++; } }
};
/* 확인용: 지정 종류를 즉시 재생(자리 못 찾으면 false) */
function beyForce(id, at) {
  const s = BEYD().find(x => x.id === id); if (!s || !BEY.cam) return false; beySchedule(); beyMask();
  const [camX, camY, W, H] = BEY.cam, sp = beySpot(s, camX, camY, W, H); if (!sp) return false;
  BEY.play = { s, bx: sp[0], by: sp[1], z: sp[2], t: (at || 0) * s.dur, out: 0, f: floor, fl: false, seed: 11, wit: false, trail: BEY.trail.length ? BEY.trail.slice(-6) : [[1, 0], [1, 0], [0, 1], [1, 0]], col: (BAL.beyond.col || [])[tIdx()] || theme().lt };
  return true;
}
