/* 영겁의 계단 — 세밀 도트 효과 (64도트 리뉴얼 3단계)
 * 효과의 점·선·결정·불꽃·균열을 반 칸 단위(u=K/2, 화면 32도트 격자) 사각 점으로 그린다.
 * 기존 K 단위(16도트 격자) 효과보다 두 배 촘촘하고, 밝은 심·그림자 면·잔상을 더했다.
 * 깜빡임 방지: 모양은 생성 때 정한 시드로 고정, 위치는 정수 반올림, 투명도는 수명 비율·sin으로만 변함.
 * render.js가 부르는 곳: 투사체(pxProj) · fx(pxFx) · 입자(pxParts) · 바닥 균열(pxCracks, 바닥 층에서)
 */
const PXF = { lite: {}, dark: {} };
const pxU = () => Math.max(1, Math.round(K / 2));
function pxRGB(c) {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})/i.exec(c || ''); if (!m) return [255, 255, 255];
  let h = m[1]; if (h.length === 3) h = h.replace(/./g, '$&$&');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
const pxLite = c => PXF.lite[c] || (PXF.lite[c] = (([r, g, b]) => `rgb(${r + (255 - r) * .62 | 0},${g + (255 - g) * .62 | 0},${b + (255 - b) * .62 | 0})`)(pxRGB(c)));
const pxDark = c => PXF.dark[c] || (PXF.dark[c] = (([r, g, b]) => `rgb(${r * .38 | 0},${g * .38 | 0},${b * .38 | 0})`)(pxRGB(c)));
/* 사각 점 */
const pxSq = (x, y, s) => ctx.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s);
/* 점선이 아닌 도트 선: u 간격으로 사각 점을 이어 찍음 */
function pxLn(x0, y0, x1, y1, s) {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / s));
  for (let i = 0; i <= n; i++) { const t = i / n; pxSq(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, s); }
}
/* 도트 원(타원) 둘레. 점 개수 상한 720 */
function pxRing(cx, cy, rx, ry, s, a0 = 0, a1 = 6.2832) {
  const L = Math.max(rx, ry) * Math.abs(a1 - a0), n = Math.min(720, Math.max(8, Math.ceil(L / s)));
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; pxSq(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, s); }
}
/* 도트 원판: u 높이 가로줄을 쌓음(가로 폭은 u 배수) */
function pxDisc(cx, cy, R, u) {
  if (R < u * .6) { pxSq(cx, cy, u); return; }
  for (let y = -R; y <= R; y += u) { const w = Math.round(Math.sqrt(Math.max(0, R * R - y * y)) / u) * u; if (w > 0) ctx.fillRect(Math.round(cx - w), Math.round(cy + y - u / 2), 2 * w, u); }
}
/* 네 갈래 반짝임: 가운데 밝은 점 + 가늘어지는 팔 */
function pxStar(x, y, L, u, col, core = '#ffffff') {
  ctx.fillStyle = col; const n = Math.max(1, Math.round(L / u));
  for (let i = 1; i <= n; i++) { const s = i < n * .5 ? u : Math.max(1, u >> 1); pxSq(x + i * u, y, s); pxSq(x - i * u, y, s); pxSq(x, y + i * u, s); pxSq(x, y - i * u, s); }
  ctx.fillStyle = core; pxSq(x, y, u);
}
const pxH = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

/* ---------- 입자: 크기 3단(1·2·3u), 2u 이상은 좌상단 밝은 점, 빠르면 꼬리 1점 ---------- */
function pxParts(dt, camX, camY) {
  const u = pxU();
  for (const p of parts) {
    if (p.delay > 0) continue;
    p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .9; p.vy = p.vy * .9 + dt * 1.2;
    if (p.s == null) { const r = Math.random(); p.s = r < .45 ? 1 : r < .85 ? 2 : 3; }
    const al = Math.min(1, p.life * 3), sz = (p.life < .1 && p.s > 1 ? p.s - 1 : p.s) * u;
    const x = Math.round(p.x * TILE - camX), y = Math.round(p.y * TILE - camY), sp = Math.hypot(p.vx, p.vy);
    ctx.fillStyle = p.color;
    if (sp > 1.4) { ctx.globalAlpha = al * .4; pxSq(x - p.vx / sp * (sz + u), y - p.vy / sp * (sz + u), u); }
    ctx.globalAlpha = al;
    if (p.s === 3 && sz === 3 * u) { ctx.fillRect(x - u * 1.5, y - u * .5, 3 * u, u); ctx.fillRect(x - u * .5, y - u * 1.5, u, 3 * u); ctx.fillStyle = pxLite(p.color); ctx.fillRect(x - u * .5, y - u * .5, u, u); }
    else { pxSq(x, y, sz); if (sz >= 2 * u) { ctx.fillStyle = pxLite(p.color); ctx.fillRect(Math.round(x - sz / 2), Math.round(y - sz / 2), u, u); } }
  }
  ctx.globalAlpha = 1;
}

/* ---------- 투사체 ---------- */
function pxArrow(x, y, ang) {
  const u = pxU(); ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(ang);
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,236,200,.22)'; ctx.fillRect(-28 * u, -u * .5, 15 * u, u); ctx.fillStyle = 'rgba(255,236,200,.1)'; ctx.fillRect(-40 * u, -u * .5, 12 * u, u * .5);
  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#5a3a1c'; ctx.fillRect(-13 * u, -u * .5, 21 * u, u); ctx.fillStyle = '#c0925a'; ctx.fillRect(-13 * u, -u * .5, 21 * u, u * .5);
  ctx.fillStyle = '#3a3a48'; ctx.beginPath(); ctx.moveTo(13 * u, 0); ctx.lineTo(7 * u, -2.5 * u); ctx.lineTo(8.5 * u, 0); ctx.lineTo(7 * u, 2.5 * u); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8eef6'; ctx.beginPath(); ctx.moveTo(13 * u, 0); ctx.lineTo(7 * u, -2.5 * u); ctx.lineTo(8.5 * u, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a82a36'; ctx.beginPath(); ctx.moveTo(-8 * u, -u * .5); ctx.lineTo(-12 * u, -3 * u); ctx.lineTo(-15 * u, -3 * u); ctx.lineTo(-12 * u, -u * .5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8dccc'; ctx.beginPath(); ctx.moveTo(-8 * u, u * .5); ctx.lineTo(-12 * u, 3 * u); ctx.lineTo(-15 * u, 3 * u); ctx.lineTo(-12 * u, u * .5); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function pxOrb(p, x, y, ang, col) {
  const u = pxU(), small = p.kind === 'bolt' || p.kind === 'ice', r = TILE * (small ? .14 : .2), dx = Math.cos(ang), dy = Math.sin(ang);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.6); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
  // 잔상: 뒤로 갈수록 작고 옅게
  ctx.fillStyle = col;
  for (let i = 1; i <= 5; i++) { ctx.globalAlpha = .6 * (1 - i / 6); pxDisc(x - dx * i * r * .62, y - dy * i * r * .62, Math.max(u * .5, r * .62 * (1 - i * .16)), u); }
  ctx.globalAlpha = 1; pxDisc(x, y, r * .72, u);
  ctx.fillStyle = pxLite(col); pxDisc(x - u * .5, y - u * .5, r * .45, u);
  ctx.fillStyle = '#fffbe8'; pxSq(x - u, y - u, u);
  // 둘레를 도는 불티 3점 (시간으로 계산)
  ctx.fillStyle = pxLite(col);
  for (let i = 0; i < 3; i++) { const a = T * 13 + i * 2.094 + p.x0 * 3; pxSq(x + Math.cos(a) * r * 1.15, y + Math.sin(a) * r * 1.15, u); }
  if (p.kind === 'bolt') { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1, u * .6); ctx.globalAlpha = .8; const k = Math.floor(T * 24); ctx.beginPath(); for (let i = 0; i < 2; i++) { const a = pxH(k, i) * 6.28; ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * 1.1, y + Math.sin(a) * r * 1.1); ctx.lineTo(x + Math.cos(a + .6) * r * 1.8, y + Math.sin(a + .6) * r * 1.8); } ctx.stroke(); }
  ctx.restore();
  if (p.kind === 'void') { ctx.fillStyle = '#14081e'; pxDisc(x, y, r * .32, u); }
  if (p.kind === 'ice') { ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(ang); ctx.fillStyle = '#e8fbff'; ctx.beginPath(); ctx.moveTo(r * 1.3, 0); ctx.lineTo(0, -r * .45); ctx.lineTo(-r * .5, 0); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#7cc4e6'; ctx.beginPath(); ctx.moveTo(r * 1.3, 0); ctx.lineTo(0, r * .45); ctx.lineTo(-r * .5, 0); ctx.closePath(); ctx.fill(); ctx.restore(); }
}

/* ---------- fx: 반환값 true면 그렸음 ---------- */
function pxFx(f, a, camX, camY, sp) {
  const u = pxU(), t = 1 - a;
  switch (f.type) {
    case 'ring': {
      const cx = (f.x + .5) * TILE - camX, cy = (f.y + .5) * TILE - camY, R = f.r * TILE * (1 - a * .65), c = f.color || '#fff';
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = a * .3; ctx.fillStyle = c; pxRing(cx, cy, R * .86, R * .86, u);
      ctx.globalAlpha = a; ctx.fillStyle = c; pxRing(cx, cy, R, R, a > .55 ? 2 * u : u);
      ctx.fillStyle = pxLite(c); pxRing(cx, cy, R - u, R - u, u);
      const sd = f.x * 3.1 + f.y * 1.7 + f.r;
      for (let i = 0; i < 8; i++) { const an = sd + i * .785; ctx.globalAlpha = a * (i % 2 ? .6 : 1); pxStar(cx + Math.cos(an) * R, cy + Math.sin(an) * R, u * (i % 2 ? 1 : 2.5) * (.5 + a), u, c); }
      ctx.fillStyle = c;
      for (let i = 0; i < 14; i++) { const an = sd * 2 + i * .449, rr = R + u * (1 + (i % 3)) * (1 + t * 2); ctx.globalAlpha = a * .55; pxSq(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr, u); }
      ctx.restore(); return true;
    }
    case 'zap': case 'bolt': {
      const isB = f.type === 'bolt', ax = isB ? (f.x + .5) * TILE - camX : (f.x0 + .5) * TILE - camX, ay = isB ? -10 : (f.y0 + .5) * TILE - camY,
        bx = isB ? ax : (f.x1 + .5) * TILE - camX, by = isB ? (f.y + .5) * TILE - camY : (f.y1 + .5) * TILE - camY, sd = f.seed || f.x * 13.7;
      const N = 10, pts = [[ax, ay]], nx = -(by - ay), ny = bx - ax, nl = Math.hypot(nx, ny) || 1;
      for (let i = 1; i < N; i++) { const q = i / N, j = (Math.sin(sd + i * 12.9898) * .22 + Math.sin(T * 38 + i * 2.1) * .03) * TILE; pts.push([ax + (bx - ax) * q + nx / nl * j, ay + (by - ay) * q + ny / nl * j]); }
      pts.push([bx, by]);
      const path = (P0, w) => { ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(P0[0][0], P0[0][1]); for (const [x, y] of P0) ctx.lineTo(x, y); ctx.stroke(); };
      const col = f.color || '#fff6a0';
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineJoin = 'bevel';
      ctx.strokeStyle = col; ctx.globalAlpha = a * .22; path(pts, u * 6);
      ctx.globalAlpha = a; path(pts, u * 2);
      ctx.strokeStyle = '#ffffff'; path(pts, Math.max(1, u * .7));
      // 곁가지
      ctx.strokeStyle = col; ctx.globalAlpha = a * .75;
      for (const i of [2, 4, 7]) { if (Math.sin(sd * i) < -.4) continue; const [x0, y0] = pts[i], d = Math.sin(sd + i) > 0 ? 1 : -1, br = [[x0, y0]]; let x = x0, y = y0; for (let k = 0; k < 3; k++) { x += (nx / nl * d * .7 + (bx - ax) / (Math.hypot(bx - ax, by - ay) || 1) * .5) * TILE * .16 + Math.sin(sd + i * 3 + k * 7) * u * 2; y += (ny / nl * d * .7 + (by - ay) / (Math.hypot(bx - ax, by - ay) || 1) * .5) * TILE * .16 + Math.cos(sd + i * 5 + k * 3) * u * 2; br.push([x, y]); } path(br, Math.max(1, u * .8)); }
      // 맞은 자리: 반짝임 + 그을림 고리
      ctx.globalAlpha = a; pxStar(bx, by, u * 5 * a, u, col);
      ctx.globalAlpha = a * .5; ctx.fillStyle = col; pxRing(bx, by + TILE * .25, TILE * (.18 + t * .3), TILE * (.07 + t * .1), u);
      ctx.restore(); return true;
    }
    case 'ice': {
      const [px, py] = sp(f.x, f.y), g = Math.min(1, t * 5), bob = 1 - g; ctx.save(); ctx.globalAlpha = Math.min(1, a * 1.5);
      const base = py + 30 * u;
      ctx.fillStyle = 'rgba(200,240,255,.5)'; for (let i = 0; i < 9; i++) pxSq(px + (5 + i * 3) * u, base + u * (i % 2), u);
      // 결정: [중심x, 반폭, 높이, 기울기] (32 격자)
      for (const [qx, w, h, ln] of [[8, 2.5, 11, -.25], [12.5, 3.5, 19, -.08], [17, 4.5, 26, .02], [21.5, 3.5, 17, .14], [26, 2.5, 9, .3]]) {
        const cx = px + qx * u, top = base - h * u * g, tx = cx + ln * h * u * g, lw = w * u;
        ctx.fillStyle = '#5a9ec8'; ctx.beginPath(); ctx.moveTo(cx - lw, base); ctx.lineTo(cx - lw * .8, base - h * u * g * .45); ctx.lineTo(tx, top); ctx.lineTo(cx + lw * .8, base - h * u * g * .45); ctx.lineTo(cx + lw, base); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#dff6ff'; ctx.beginPath(); ctx.moveTo(cx - lw, base); ctx.lineTo(cx - lw * .8, base - h * u * g * .45); ctx.lineTo(tx, top); ctx.lineTo(cx - u * .3, base); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#9fd6f0'; ctx.beginPath(); ctx.moveTo(cx - u * .3, base); ctx.lineTo(tx, top); ctx.lineTo(cx + u * .4, base - h * u * g * .3); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffffff'; pxLn(tx, top + u, cx - lw * .6, base - h * u * g * .45, Math.max(1, u >> 1));
      }
      if (t > .15 && t < .7) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.sin(Math.PI * (t - .15) / .55); pxStar(px + 17.5 * u, base - 26 * u * g + u, u * 4, u, '#bfefff'); }
      ctx.restore(); return true;
    }
    case 'vent': {
      const env = Math.sin(Math.PI * Math.min(1, t * 1.15));
      for (const [a2, b2] of [[0, 0], ...DIR4]) {
        const [px, py] = sp(f.x + a2, f.y + b2); if (!walk(f.x + a2, f.y + b2)) continue; const base = py + 30 * u, sd = (f.x + a2) * 3.7 + (f.y + b2) * 1.3;
        ctx.globalAlpha = Math.min(1, a * 1.4); ctx.fillStyle = '#2a1410'; ctx.fillRect(px + 5 * u, base, 22 * u, u);
        for (let i = 0; i < 5; i++) {
          const x = px + (6 + i * 5) * u, H = (9 + 11 * Math.abs(Math.sin(sd + i * 2.3 + T * 13))) * u * env * (i === 2 ? 1.3 : 1);
          for (const [c, w, hm] of [['#b8341a', 6, 1], ['#ff7a2a', 4, .8], ['#ffc04a', 2, .55], ['#fff1c0', 1, .3]]) {
            const h = H * hm, W2 = w * u; ctx.fillStyle = c;
            ctx.fillRect(Math.round(x - W2 / 2), Math.round(base - h * .62), W2, Math.round(h * .62));
            ctx.fillRect(Math.round(x - Math.max(u, W2 - 2 * u) / 2), Math.round(base - h), Math.max(u, W2 - 2 * u), Math.round(h * .4));
          }
        }
        ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#ffb060';
        for (let i = 0; i < 4; i++) { const q = (T * 1.6 + i * .25 + sd) % 1; ctx.globalAlpha = a * Math.sin(Math.PI * q); pxSq(px + (8 + pxH(sd, i) * 16) * u + Math.sin(q * 9 + i) * u, base - (10 + q * 30) * u * env, u); }
        ctx.globalCompositeOperation = 'source-over';
      }
      ctx.globalAlpha = 1; return true;
    }
    case 'door': {
      const [px, py] = sp(f.x, f.y), o = Math.round(t * 14 * u); ctx.save(); ctx.globalAlpha = a;
      for (const [x0, dir] of [[px + 4 * u - o, -1], [px + 16 * u + o, 1]]) {
        ctx.fillStyle = '#5c3a22'; ctx.fillRect(x0, py + 4 * u, 12 * u, 28 * u);
        ctx.fillStyle = '#7a5232'; ctx.fillRect(x0, py + 4 * u, u, 28 * u);
        ctx.fillStyle = '#3a2414'; for (const q of [3, 6, 9]) ctx.fillRect(x0 + q * u, py + 4 * u, Math.max(1, u >> 1), 28 * u);
        ctx.fillStyle = '#2e2e44'; ctx.fillRect(x0, py + 9 * u, 12 * u, 2 * u); ctx.fillRect(x0, py + 24 * u, 12 * u, 2 * u);
        ctx.fillStyle = '#a6a0c0'; for (const q of [1, 5, 9]) { ctx.fillRect(x0 + q * u, py + 9 * u, u, u); ctx.fillRect(x0 + q * u, py + 24 * u, u, u); }
      }
      ctx.fillStyle = '#8a7f78'; for (let i = 0; i < 6; i++) { ctx.globalAlpha = a * .5 * Math.sin(Math.PI * t); pxSq(px + (6 + i * 4) * u + Math.sin(i * 2.1) * u * 3 * t, py + 31 * u - t * u * (2 + i % 3) * 3, u * (1 + (i % 2))); }
      ctx.restore(); return true;
    }
    case 'meteor': {
      const x = (f.x + .5 + 3 * a) * TILE - camX, y = (f.y + .5 - 6 * a) * TILE - camY, r = TILE * .45, dx = 3 / 6.71, dy = -6 / 6.71;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.5); g.addColorStop(0, '#ffe0a0'); g.addColorStop(.4, '#ff6a20'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 3, y - r * 3, r * 6, r * 6);
      for (let i = 1; i <= 9; i++) { ctx.globalAlpha = 1 - i / 10; ctx.fillStyle = i < 3 ? '#fff1c0' : i < 6 ? '#ffb040' : '#e0501a'; pxDisc(x + dx * i * r * .5, y + dy * i * r * .5, Math.max(u, r * .55 * (1 - i * .08)), u); }
      ctx.restore();
      ctx.fillStyle = '#3a2418'; pxDisc(x, y, r * .5, u); ctx.fillStyle = '#7a4a2a'; pxDisc(x - u, y - u, r * .3, u); ctx.fillStyle = '#b07a4a'; pxSq(x - 2 * u, y - 2 * u, u);
      ctx.fillStyle = '#ffb060'; pxLn(x - r * .2, y + r * .05, x + r * .25, y + r * .3, Math.max(1, u >> 1)); pxLn(x + r * .05, y - r * .3, x + r * .2, y, Math.max(1, u >> 1));
      parts.push({ x: (x + camX) / TILE, y: (y + camY) / TILE, vx: rnd(.5, 1.5), vy: rnd(-1.5, -.5), life: .35, color: '#ff8a3a', delay: 0 });
      return true;
    }
  }
  return false;
}

/* ---------- 바닥 균열 (폭발·내려찍기·지면 강타): 바닥 층에서 그려 몸 위로 올라오지 않음 ----------
 * f: {type:'crack', x, y, r(칸), col(빛 색), hot(빛나는 틈), life} — 갈래 모양은 처음 그릴 때 한 번 정함 */
function crackFx(x, y, r, col, hot) { if (UI.amb === 'off' && r < 1.5) return; addFx({ type: 'crack', x, y, r, col, hot: !!hot, life: 1.4 + r * .25 }); }
function pxCrackBuild(f) {
  const br = [], n = 5 + Math.round(f.r * 2);
  for (let i = 0; i < n; i++) {
    let a = (i / n) * 6.283 + (Math.random() - .5) * .6, x = 0, y = 0; const L = f.r * (.45 + Math.random() * .55), pts = [[0, 0]];
    const step = .09; for (let d = 0; d < L; d += step) { a += (Math.random() - .5) * .7; x += Math.cos(a) * step; y += Math.sin(a) * step * .7; pts.push([x, y]); }
    br.push(pts);
    if (Math.random() < .6 && pts.length > 5) { const k = 2 + (Math.random() * (pts.length - 4) | 0); let [bx, by] = pts[k], b = a + (Math.random() < .5 ? .9 : -.9); const sub = [[bx, by]]; for (let d = 0; d < L * .4; d += step) { b += (Math.random() - .5) * .6; bx += Math.cos(b) * step; by += Math.sin(b) * step * .7; sub.push([bx, by]); } br.push(sub); }
  }
  return br;
}
function pxCracks(camX, camY) {
  const u = pxU();
  for (const f of fx) {
    if (f.type !== 'crack' || f.delay > 0) continue;
    if (!f.br) { f.br = pxCrackBuild(f); for (const pts of f.br) pts.ok = pts.map(([x, y]) => walk(Math.floor(f.x + .5 + x), Math.floor(f.y + .6 + y))); }  // 바닥 칸 안에서만
    const a = f.life / f.max, grow = Math.min(1, (1 - a) * 7), al = Math.min(1, a * 2.2), cx = (f.x + .5) * TILE - camX, cy = (f.y + .6) * TILE - camY;
    ctx.save();
    // 움푹 팬 가운데
    ctx.globalAlpha = al * .55; ctx.fillStyle = '#0a0610'; pxDisc(cx, cy, TILE * .16 * Math.min(1, f.r), u);
    for (const pts of f.br) {
      const m = Math.max(2, Math.ceil(pts.length * grow));
      ctx.globalAlpha = al; ctx.fillStyle = '#0c0810';
      for (let i = 1; i < m; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; if (!pts.ok[i]) continue; pxLn(cx + x0 * TILE, cy + y0 * TILE, cx + x1 * TILE, cy + y1 * TILE, i < m * .4 ? u * 2 : u); }
      // 깨진 가장자리 밝은 턱 (위쪽 1u)
      ctx.globalAlpha = al * .45; ctx.fillStyle = '#b8aec8';
      for (let i = 2; i < m; i += 2) { if (!pts.ok[i]) continue; const [x1, y1] = pts[i]; ctx.fillRect(Math.round(cx + x1 * TILE - u / 2), Math.round(cy + y1 * TILE - u * 1.5), u, Math.max(1, u >> 1)); }
      if (f.hot) {
        ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = f.col; ctx.globalAlpha = al * (.55 + .25 * Math.sin(T * 6 + pts.length));
        for (let i = 1; i < m; i++) { if (!pts.ok[i]) continue; const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; pxLn(cx + x0 * TILE, cy + y0 * TILE, cx + x1 * TILE, cy + y1 * TILE, Math.max(1, u >> 1)); }
        ctx.globalCompositeOperation = 'source-over';
      }
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}
/* 균열과 함께 튀는 돌 조각 */
function crackDebris(x, y, col, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = rnd(.8, 2.4); parts.push({ x: x + .5, y: y + .55, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .6 - rnd(.8, 1.6), life: rnd(.35, .6), color: col, s: Math.random() < .5 ? 3 : 2, delay: fxDelay }); } }

/* 빙결 얼음덩이: 반투명 몸통 + 밝은 윗면·왼면 + 어두운 오른면 + 금 두 줄 + 모서리 결정 */
function pxIceBlock(px, py) {
  const u = pxU(), x0 = px + 2 * u, y0 = py + 3 * u, w = TILE - 4 * u, h = TILE - 4 * u;
  ctx.save(); ctx.fillStyle = 'rgba(140,215,250,.30)'; ctx.fillRect(x0, y0, w, h);
  ctx.fillStyle = 'rgba(230,250,255,.55)'; ctx.fillRect(x0, y0, w, u); ctx.fillRect(x0, y0, u, h);
  ctx.fillStyle = 'rgba(40,110,160,.5)'; ctx.fillRect(x0 + w - u, y0 + u, u, h - u); ctx.fillRect(x0 + u, y0 + h - u, w - u, u);
  ctx.fillStyle = 'rgba(255,255,255,.7)'; pxLn(x0 + 3 * u, y0 + 3 * u, x0 + 9 * u, y0 + 9 * u, Math.max(1, u >> 1)); pxLn(x0 + 5 * u, y0 + 2 * u, x0 + 7 * u, y0 + 4 * u, Math.max(1, u >> 1));
  ctx.fillStyle = 'rgba(200,240,255,.5)'; pxLn(x0 + w * .7, y0 + h * .55, x0 + w * .55, y0 + h * .8, Math.max(1, u >> 1));
  ctx.fillStyle = '#dff6ff'; for (const [qx, qy] of [[x0, y0 + h], [x0 + w, y0 + h]]) { pxSq(qx, qy - u, u); pxSq(qx, qy - 2 * u, u); pxSq(qx + (qx > x0 ? -u : u), qy - u, u); }
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .35 + .25 * Math.sin(T * 2.3 + px * .01); pxStar(x0 + 3 * u, y0 + 3 * u, u * 2, u, '#bfefff'); ctx.restore();
}

/* ================= 무기 모션 (도트) =================
 * 사용자 제공 스티커(assets/raw/ref_weapon_fx_a·b.png)는 모양 참고만 하고, 궤적·충격·발사체는 반 K 격자 점으로 매 프레임 계산.
 * 궤적 바깥선은 흰 심 → 밝은 색 → 기본 색(무기 등급색), 머리 쪽이 굵고 밝으며 꼬리는 가늘고 옅음. */
const WTRAIL = { // 무기별 궤적 모양: th 굵기 배율, jag 안쪽 톱니, taper 꼬리부터 굵어짐
  sword: { th: 1 }, axe: { th: 1.35, jag: .55 }, scythe: { th: 1.25, jag: .6, taper: 1 }, hammer: { th: 1.3 }, flail: { th: .7 },
  shield: { th: .9 }, dagger: { th: .8 }, spear: { th: .9 }, gauntlet: { th: 1 }
};
const wTrailCol = () => { const w = P && P.weapon; return w && w.r >= 2 ? WRAR[w.r].c : '#b8b2cc'; };
/* 초승달 궤적: a0 꼬리 → a1 머리, 반지름 r 바깥선에서 안쪽으로 th 두께 */
function pxCrescent(cx, cy, r, a0, a1, th, col, o = {}) {
  const u = pxU(), span = a1 - a0, n = Math.max(2, Math.ceil(Math.abs(span) * r / u)), L = pxLite(col), al = o.al ?? 1;
  for (let i = 0; i <= n; i++) {
    const s = i / n, a = a0 + span * s;
    let w = th * Math.pow(Math.sin(Math.PI * Math.min(.97, s * .9 + .05)), .6) * (.45 + .55 * s);  // 가운데~머리 쪽이 가장 굵음
    if (o.taper) w *= .25 + .75 * s * s;
    if (o.jag) w *= 1 + o.jag * (((i * 7) % 5) / 5 - .45);
    const m = Math.max(1, Math.round(w / u)), ca = Math.cos(a), sa = Math.sin(a), fa = al * (.25 + .75 * s);
    for (let k = 0; k < m; k++) {
      const rr = r - k * u; ctx.globalAlpha = fa * (k === 0 ? 1 : k < m * .35 ? .95 : .85 - .55 * (k / m));
      ctx.fillStyle = k === 0 ? '#ffffff' : k < m * .4 ? L : col; ctx.fillRect(Math.round(cx + ca * rr - u / 2), Math.round(cy + sa * rr - u / 2), u, u);
    }
  }
  ctx.globalAlpha = 1;
}
/* 곧은 잔상(찌르기·화살·볼트): 꼬리 가늘게 → 머리 쪽 굵게 → 끝 뾰족. 가운데 흰 심 */
function pxStreak(x0, y0, x1, y1, th, col, al = 1, tip = .14) {
  const u = pxU(), L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.ceil(L / u)), dx = (x1 - x0) / L, dy = (y1 - y0) / L, nx = -dy, ny = dx, Lc = pxLite(col);
  for (let i = 0; i <= n; i++) {
    const s = i / n, w = th * (s < 1 - tip ? Math.pow(s / (1 - tip), .8) : (1 - s) / tip), m = Math.max(0, Math.round(w / u)), x = x0 + dx * L * s, y = y0 + dy * L * s;
    for (let k = -m; k <= m; k++) {
      const q = Math.abs(k) / (m || 1); ctx.globalAlpha = al * (.3 + .7 * s) * (q < .4 ? 1 : .75 - q * .4);
      ctx.fillStyle = q < .4 ? '#ffffff' : q < .75 ? Lc : col; ctx.fillRect(Math.round(x + nx * k * u - u / 2), Math.round(y + ny * k * u - u / 2), u, u);
    }
  }
  ctx.globalAlpha = 1;
}
/* 바람 줄(속도선): 머리 뒤로 가는 선 n개 */
function pxSpeed(x, y, ang, len, n, col, al = 1, seed = 0) {
  const u = pxU(), dx = Math.cos(ang), dy = Math.sin(ang); ctx.fillStyle = col;
  for (let i = 0; i < n; i++) { const off = (i - (n - 1) / 2) * u * 3, l = len * (.55 + .45 * pxH(seed, i)), sx = x - dx * (u * 3 + pxH(seed + 1, i) * u * 4) - dy * off, sy = y - dy * (u * 3 + pxH(seed + 1, i) * u * 4) + dx * off;
    ctx.globalAlpha = al * .7; pxLn(sx, sy, sx - dx * l, sy - dy * l, Math.max(1, u >> 1)); }
  ctx.globalAlpha = 1;
}
/* 뾰족 충격 별(주먹·둔기): 바깥 색 → 안쪽 흰색 두 겹 */
function pxBurst(cx, cy, R, n, col, rot = 0, al = 1) {
  ctx.globalAlpha = al;
  for (const [rr, c] of [[R, col], [R * .62, pxLite(col)], [R * .32, '#ffffff']]) {
    ctx.fillStyle = c; ctx.beginPath();
    for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, d = i % 2 ? rr * .42 : rr * (.8 + .2 * pxH(n, i)); i ? ctx.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d) : ctx.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); }
    ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
/* 땅 충격(망치): 납작한 고리 + 위로 솟는 가시 + 돌 조각 */
function pxGroundShock(x, y, R, p, col, al = 1) {
  const u = pxU(); ctx.fillStyle = col; ctx.globalAlpha = al; pxRing(x, y, R, R * .32, u); ctx.fillStyle = pxLite(col); ctx.globalAlpha = al * .7; pxRing(x, y, R * .7, R * .22, u);
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 7; i++) { const a = Math.PI * (1.08 + i * .14), bx = x + Math.cos(a) * R * .7, by = y + Math.sin(a) * R * .22, h = R * (.35 + .35 * pxH(i, 3)) * Math.sin(Math.PI * Math.min(1, p * 1.6)); ctx.globalAlpha = al; ctx.beginPath(); ctx.moveTo(bx - u, by); ctx.lineTo(bx + (i - 3) * u * .3, by - h); ctx.lineTo(bx + u, by); ctx.closePath(); ctx.fill(); }
  ctx.globalAlpha = 1;
}

/* 플레이어 무기 궤적(기존 drawSlash 자리): 머리 a1, 꼬리는 0.3 이후 따라옴 */
function pxSlash(cx, cy, a0, a1, r, f, col, w) {
  const wt = P && P.weapon ? P.weapon.type : 'sword'; if (wt === 'shield') return;  // 방패는 호 대신 앞쪽 충격 고리(pxWeaponFx)
  const st = WTRAIL[wt] || {}, u = pxU(), t0 = a0 + (a1 - a0) * Math.max(0, (f - .3) / .7);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  pxCrescent(cx, cy, r, t0, a1, u * w * 2.6 * (st.th || 1), wTrailCol(), { al: 1 - f * f, jag: st.jag, taper: st.taper });
  if (f < .8) { const hx = cx + Math.cos(a1) * r, hy = cy + Math.sin(a1) * r; ctx.globalAlpha = 1 - f; pxStar(hx, hy, u * (1 + 2 * (1 - f)), u, pxLite(col));
    const tg = a1 + (a1 > a0 ? Math.PI / 2 : -Math.PI / 2); pxSpeed(hx, hy, tg, u * 6, 2, pxLite(col), 1 - f, a0); }
  ctx.restore();
}
/* 무기별 덧연출 (drawPlayer에서 무기 그린 뒤) */
function pxWeaponFx(a, w, cx, cy, f) {
  const u = pxU(), d = a.ang, dx = Math.cos(d), dy = Math.sin(d), tx = cx + dx * TILE, ty = cy + dy * TILE, col = wTrailCol();
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  switch (a.kind) {
    case 'stab': case 'thrust': {
      if (w === 'gauntlet') { // 주먹: 짧은 잔상 + 맞는 자리 뾰족 별 + 조각
        const p = Math.min(1, f / .45); pxStreak(cx + dx * TILE * .15, cy + dy * TILE * .15, cx + dx * TILE * (.3 + .55 * p), cy + dy * TILE * (.3 + .55 * p), u * 2.5, col, 1 - f * .6);
        if (f > .35) { const q = (f - .35) / .65; pxBurst(tx - dx * TILE * .25, ty - dy * TILE * .25, TILE * (.22 + .2 * Math.sin(Math.PI * Math.min(1, q * 1.4))), 7, col, d + .3, 1 - q);
          ctx.fillStyle = pxLite(col); for (let i = 0; i < 4; i++) { const an = d + (i - 1.5) * .7, rr = TILE * (.25 + .4 * q); ctx.globalAlpha = 1 - q; pxSq(tx - dx * TILE * .25 + Math.cos(an) * rr, ty - dy * TILE * .25 + Math.sin(an) * rr, 2 * u); } }
      } else if (w === 'spear' || a.kind === 'thrust') { // 창: 긴 직선 잔상 + 속도선 + 끝 반짝임
        const p = Math.sin(Math.PI * Math.min(1, f * 1.15)), hx = cx + dx * TILE * (.35 + 1.25 * p), hy = cy + dy * TILE * (.35 + 1.25 * p);
        pxStreak(cx + dx * TILE * .2, cy + dy * TILE * .2, hx, hy, u * 2, col, 1 - f * .5, .1); pxSpeed(hx - dx * TILE * .3, hy - dy * TILE * .3, d, TILE * .5, 3, pxLite(col), 1 - f, 5);
        if (f > .25 && f < .85) { ctx.globalAlpha = 1; pxStar(hx, hy, u * 4, u, '#ffffff'); }
      } else { // 단검: 짧은 찌르기 섬광 두 번(위·아래로 비켜)
        for (const [s0, off] of [[0, -1], [.38, 1]]) { const q = (f - s0) / .55; if (q <= 0 || q >= 1) continue; const p = Math.sin(Math.PI * q), ox = -dy * off * u * 2.5, oy = dx * off * u * 2.5;
          pxStreak(cx + dx * TILE * .25 + ox, cy + dy * TILE * .25 + oy, cx + dx * TILE * (.45 + .6 * p) + ox, cy + dy * TILE * (.45 + .6 * p) + oy, u * 1.6, col, 1 - q * .5, .2); }
      }
      break;
    }
    case 'slam': {
      if (w === 'shield') { // 방패 치기: 앞쪽 반원 충격 3겹 + 속도선
        for (let k = 0; k < 3; k++) { const q = Math.min(1, Math.max(0, f * 1.4 - k * .12)), r = TILE * (.45 + .22 * k + .35 * q); ctx.fillStyle = k ? pxLite(col) : '#ffffff'; ctx.globalAlpha = (1 - q) * (1 - k * .25); pxRing(cx, cy, r, r, u, d - .85 + k * .1, d + .85 - k * .1); }
        pxSpeed(cx + dx * TILE * .6, cy + dy * TILE * .6, d, TILE * .45, 3, pxLite(col), 1 - f, 9);
      } else if (f > .5) { // 망치: 땅 충격
        const q = (f - .5) / .5; pxGroundShock(tx, ty + TILE * .28, TILE * (.35 + .4 * q), q, col, 1 - q * q);
      }
      break;
    }
    case 'swing': {
      if (w === 'flail') { // 사슬추: 손 둘레 원형 회전 잔상 + 사슬 점
        const r = TILE * .78, h = d - 1.8 + 3.2 * easeOut(f); pxCrescent(cx, cy, r, h - 4.4, h, u * 1.6, col, { al: 1 - f * f });
        ctx.fillStyle = '#cfd3e0'; for (let i = 1; i < 6; i++) { ctx.globalAlpha = 1 - f; pxSq(cx + Math.cos(h) * r * i / 6, cy + Math.sin(h) * r * i / 6, u); }
      }
      break;
    }
    case 'bow': {
      if (w === 'musket') { if (f > .28 && f < .62) { const q = (f - .28) / .34, mx = cx + dx * TILE * .95, my = cy + dy * TILE * .75; pxBurst(mx, my, TILE * (.28 - .12 * q), 6, '#ffb060', d, 1 - q); }
        ctx.globalCompositeOperation = 'source-over'; for (let i = 0; i < 4; i++) { const q = Math.max(0, f - .3 - i * .05) / .7; if (q <= 0) continue; ctx.globalAlpha = .55 * (1 - q); ctx.fillStyle = i % 2 ? '#8a8494' : '#b0aab8'; pxDisc(cx + dx * TILE * (1 + q * .5) + (i - 1.5) * u * 2, cy + dy * TILE * .8 - q * TILE * .6 - i * u, u * (2 + i + q * 3), u); } }
      else if (f > .4 && f < .75) { const q = (f - .4) / .35; ctx.fillStyle = pxLite(col); for (let k = 0; k < 2; k++) { const r = TILE * (.42 + .18 * k + .2 * q); ctx.globalAlpha = (1 - q) * .8; pxRing(cx, cy, r, r, u, d - .5, d + .5); } } // 시위 튕김 바람
      break;
    }
    case 'staff': {
      const tx2 = cx + dx * TILE * .75, ty2 = cy + dy * TILE * .75;
      if (w === 'sling') { const r = TILE * .32; ctx.fillStyle = col; pxCrescent(cx, cy - TILE * .55, r, T * 18 - 4, T * 18, u * 1.4, col, { al: (1 - f) * .9 }); }
      else if (w === 'chakram') { ctx.globalAlpha = 1 - f; pxStar(tx2, ty2, u * 4 * (1 - f), u, '#e8f4ff'); }
      else { // 지팡이: 끝으로 빛알이 모였다 터짐
        ctx.fillStyle = '#c8f0ff'; for (let i = 0; i < 8; i++) { const an = i * .785 + f * 2, rr = TILE * .45 * (1 - Math.min(1, f * 2)); ctx.globalAlpha = Math.min(1, f * 4) * (1 - f); pxSq(tx2 + Math.cos(an) * rr, ty2 + Math.sin(an) * rr, u); }
        if (f > .35) { ctx.globalAlpha = 1 - f; pxStar(tx2, ty2, u * 4, u, '#c8f0ff'); ctx.fillStyle = '#c8f0ff'; pxRing(tx2, ty2, TILE * .2 * (f - .2), TILE * .2 * (f - .2), u); }
      }
      break;
    }
  }
  ctx.restore();
}

/* 무기 발사체: 석궁 볼트·총알·돌·차크람 (화살은 pxArrow, 마력탄은 pxOrb) */
function pxProjW(p, x, y, ang, f) {
  const u = pxU(), dx = Math.cos(ang), dy = Math.sin(ang);
  switch (p.kind) {
    case 'cbolt': ctx.save(); ctx.globalCompositeOperation = 'lighter'; pxSpeed(x - dx * u * 6, y - dy * u * 6, ang, TILE * .45, 3, '#e8e4f0', .8, p.x0); ctx.restore();
      ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(ang); ctx.fillStyle = '#4a3220'; ctx.fillRect(-9 * u, -u * .75, 15 * u, 1.5 * u); ctx.fillStyle = '#a07a4a'; ctx.fillRect(-9 * u, -u * .75, 15 * u, u * .5);
      ctx.fillStyle = '#d8dce8'; ctx.beginPath(); ctx.moveTo(10 * u, 0); ctx.lineTo(6 * u, -2 * u); ctx.lineTo(6 * u, 2 * u); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#5a5e70'; ctx.fillRect(-10 * u, -2 * u, 2 * u, 4 * u); ctx.restore(); return true;
    case 'bullet': ctx.save(); ctx.globalCompositeOperation = 'lighter'; pxStreak(x - dx * TILE * .9, y - dy * TILE * .9, x, y, u * .8, '#ffb060', .9, .05); ctx.fillStyle = '#fff4d0'; pxSq(x, y, 2 * u);
      ctx.fillStyle = '#ffb060'; for (let i = 0; i < 3; i++) { const q = pxH(p.x0 + i, Math.floor(f * 12)); ctx.globalAlpha = .7; pxSq(x - dx * TILE * q * .6 + (q - .5) * u * 4 * dy, y - dy * TILE * q * .6 - (q - .5) * u * 4 * dx, u); } ctx.restore(); return true;
    case 'stone': { const h = Math.sin(Math.PI * f) * TILE * .7, yy = y - h; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#d8d2c8';
      for (let i = 1; i <= 4; i++) { const g = Math.max(0, f - i * .05); ctx.globalAlpha = .5 * (1 - i / 5); pxSq((p.x0 + (p.x1 - p.x0) * g + .5) * TILE - camXY[0], (p.y0 + (p.y1 - p.y0) * g + .5) * TILE - Math.sin(Math.PI * g) * TILE * .7 - camXY[1], u * Math.max(1, 3 - i)); }
      ctx.restore(); ctx.fillStyle = '#4a4440'; pxDisc(x, yy, u * 2.6, u); ctx.fillStyle = '#9a9288'; pxDisc(x - u * .6, yy - u * .6, u * 1.6, u); ctx.fillStyle = '#d8d0c4'; pxSq(x - u, yy - u, u); return true; }
    case 'chakram': { const im = WSPR.chakram, s = TILE * .55; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = '#cfe0ff';
      for (let k = 0; k < 2; k++) { ctx.globalAlpha = .5 - k * .2; pxRing(x - dx * u * 4 * (k + 1), y - dy * u * 4 * (k + 1), s * .45, s * .45, u, T * 20 + k, T * 20 + k + 2.4); } ctx.restore();
      if (im) { ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.rotate(T * 22); ctx.drawImage(im, -s / 2, -s / 2, s, s); ctx.restore(); } return true; }
  }
  return false;
}
let camXY = [0, 0];
