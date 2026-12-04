/* 영겁의 계단 — 전투 연출 (적 공격 동작·타격·정예·보스 기운·공격 예고·상태 표시·아이콘 알림)
 * 원칙: 매 프레임 같은 값이면 같은 그림(무작위 대신 시간·시드로 계산) → 깜빡임 없음.
 *       화면 글자는 줄이고 모양·색·기호로 알린다(긴 한글 문구 대신 도트 아이콘).
 * render.js가 부르는 곳: 적 그리기 전후(drawFoeUnder/Over), 적 위치 보정(foeOffset), fx 그리기(drawVfx), 예고(drawTG), 상태 아이콘(drawFoeStatus)
 */
const VFX = { ic: {}, ft: {} };

/* ---------- 작은 도트 아이콘 (8×8 / 10×10) ---------- */
const VFX_ICONS = {
  burn:   { p: { o: '#3a0e04', a: '#ff6a1c', b: '#ffc24a', w: '#fff4c8' }, g: ['...a....', '..ab..a.', '..abb.a.', '.abbbaa.', '.abwbba.', 'oabwwbao', '.oabbao.', '..oooo..'] },
  poison: { p: { o: '#0e2a06', a: '#5aa82a', b: '#a6e65a', w: '#e8ffc0' }, g: ['...oo...', '..oabo..', '.oabbbo.', '.oabwbo.', 'oabbwbbo', 'oaabbbao', '.oaaaao.', '..oooo..'] },
  chill:  { p: { o: '#0a2a40', a: '#6cc4ea', b: '#c8f0ff', w: '#ffffff' }, g: ['...a....', '.a.a.a..', '..aba...', 'aabwbaa.', '..aba...', '.a.a.a..', '...a....', '........'] },
  bleed:  { p: { o: '#3a040e', a: '#d8243e', b: '#ff7a8a', w: '#ffd0d6' }, g: ['...o....', '..oao...', '..oabo..', '.oaabbo.', '.oaaawo.', '.oaaaao.', '..oaao..', '...oo...'] },
  shock:  { p: { o: '#4a3a06', a: '#ffd83a', b: '#fff6a0', w: '#ffffff' }, g: ['....oaa.', '...oab..', '..oab...', '.oaaaao.', '...baa..', '..ba....', '.ab.....', 'a.......'] },
  miss:   { p: { o: '#1a1a26', a: '#9c98b4', b: '#ffffff' }, g: ['....bbbbbb', '...bo.....', '..........', 'aaabbbbbb.', '..........', '.aabbbb...', '..........', '...abbbbbb', '......o...', '..........'] },
  brk:    { p: { o: '#0a2a40', a: '#8fd8ff', b: '#ffffff' }, g: ['.aaa......', 'a...a.....', 'a...a..b..', '.aaa..b...', '...b......', '..b...aaa.', '.....a...a', '.....a...a', '......aaa.', '..........'] },
  daze:   { p: { o: '#3a2a06', a: '#f6cc50', b: '#fff0a8' }, g: ['....a.....', '...aba....', '....a...a.', '.a.....aba', 'aba.....a.', '.a..a.....', '...aba....', '....a.....', '..........', '..........'] },
  steal:  { p: { o: '#3a0a14', a: '#e04a5a', b: '#ffb0b8', w: '#ffffff' }, g: ['...oo.....', '..oaao....', '..oaao....', '.oabbao...', 'oabwbbao..', 'oaabbaao..', '.oaaaao...', '..oooo.wwww', '..........', '..........'] },
  crit:   { p: { o: '#3a1a04', a: '#ffb43a', b: '#fff0a8', w: '#ffffff' }, g: ['....a.....', '....a.....', '...aba....', 'aabbwbbaa.', '...aba....', '....a.....', '....a.....', '..........', '..........', '..........'] },
};
function vfxIcon(k) {
  if (VFX.ic[k]) return VFX.ic[k];
  const d = VFX_ICONS[k]; if (!d) return null;
  const w = d.g[0].length, h = d.g.length, c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  d.g.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const ch = row[x]; if (ch === '.' || !d.p[ch]) continue; g.fillStyle = d.p[ch]; g.fillRect(x, y, 1, 1); } });
  return VFX.ic[k] = c;
}
const vfxIconURL = k => VFX.ft[k] || (VFX.ft[k] = (() => { const c = vfxIcon(k); if (!c) return ''; const b = document.createElement('canvas'); b.width = c.width * 4; b.height = c.height * 4; const g = b.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, b.width, b.height); return b.toDataURL(); })());
/* 글자 대신 아이콘 알림: ft와 같은 흐름(떠오르며 사라짐) */
function ftIcon(x, y, key, big = false) {
  if (!vfxIcon(key)) return;
  const n = Math.min(3, fts.filter(f => f.tx === x && f.ty === y && f.life > .6).length);
  fts.push({ tx: x, ty: y, x: x + .5, y: y + .1 - n * .32, text: '', icon: key, color: '#fff', life: .9, big, delay: fxDelay });
}
function drawFtIcon(f, x, y) {
  const c = vfxIcon(f.icon); if (!c) return;
  const s = Math.max(2, Math.round(K * (f.big ? 1.3 : 1))), w = c.width * s, h = c.height * s;
  ctx.globalAlpha = Math.min(1, f.life * 3);
  ctx.drawImage(c, Math.round(x - w / 2), Math.round(y - h / 2), w, h);
}

/* ---------- 적 근접 공격: 젖힘 → 내밀기 → 머묾 → 복귀 (0.34초) ---------- */
const LUNGE_DUR = .34;
function foeOffset(e) {
  let ox = 0, oy = 0;
  if (e.lunge) {
    const t = e.lunge.t; let m;
    if (t < .08) m = -.14 * Math.sin(Math.PI / 2 * t / .08);            // 젖힘
    else if (t < .14) m = -.14 + .6 * ((t - .08) / .06);                  // 내밀기
    else if (t < .19) m = .46;                                            // 머묾(맞는 순간)
    else m = .46 * (1 - Math.min(1, (t - .19) / .15)) ** 2;               // 복귀
    ox = e.lunge.dx * m; oy = e.lunge.dy * m;
  }
  if (e.hitT > 0 && e.hitD <= 0) { const m = (e.hitT / .18) ** 1.5 * .3; ox += e.kx * m; oy += e.ky * m; }  // 맞고 밀림
  if (e.tg && !e.dead) { const last = e.tg.t <= 1; ox += Math.sin(T * (last ? 55 : 30) + e.x) * (last ? .035 : .018); }  // 기 모으며 떨림
  return [ox, oy];
}
/* 적이 칠 때: 내 칸에 휘두르는 궤적 + 붉은 파편 */
function vfxEnemySwing(e) {
  const dx = Math.sign(P.x - e.x), dy = Math.sign(P.y - e.y);
  const heavy = e.boss || e.elite || ['orc', 'golem', 'gargoyle', 'skel'].includes(e.type);
  addFx({ type: 'eswipe', x: P.x, y: P.y, dx, dy, life: .26, max: .26, heavy, col: e.boss ? '#ffb07a' : e.elite ? '#ffd27a' : '#ff8a7a', delay: Math.max(0, fxDelay - .02) });
}
/* 내가 칠 때(적 피격): 타격 별 + 파편. 지속 피해(dot)는 제외 */
function vfxHit(e, color, crit) {
  addFx({ type: 'hit', x: e.x, y: e.y, kx: e.kx || 0, ky: e.ky || 0, life: crit ? .32 : .22, max: crit ? .32 : .22, col: color || '#fff2c8', crit: !!crit, seed: (e.x * 7 + e.y * 13 + turn) % 17, delay: fxDelay });
}
function drawVfx(f, a, camX, camY) {
  const cx = (f.x + .5) * TILE - camX, cy = (f.y + .5) * TILE - camY, t = 1 - a;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (f.type === 'eswipe') {
    // 적의 방향에서 내 칸을 가르는 굵은 초승달 궤적(바깥 색 → 안쪽 흰색)
    // 원의 중심을 적 칸에 두고, 반지름 0.95칸 호가 내 몸을 가로지른다
    const ang = Math.atan2(-f.dy, -f.dx), ex = cx - f.dx * TILE, ey = cy - f.dy * TILE, toP = Math.atan2(f.dy, f.dx);
    const r = TILE * (f.heavy ? 1.02 : .92), sweep = Math.PI * (f.heavy ? .62 : .5), p = Math.min(1, t * 2.4), tail = Math.max(0, t * 2.4 - .6);
    for (let k = 0; k < 3; k++) {
      ctx.strokeStyle = k === 2 ? '#ffffff' : f.col; ctx.globalAlpha = a * (k === 0 ? .35 : k === 1 ? .75 : .95);
      ctx.lineWidth = K * (k === 0 ? 3.4 : k === 1 ? 2 : .9) * (f.heavy ? 1.3 : 1);
      ctx.beginPath(); ctx.arc(ex, ey, r - k * K * .5, toP - sweep / 2 + sweep * Math.min(p, tail), toP - sweep / 2 + sweep * p); ctx.stroke();
    }
    // 피격 파편 (시드 고정)
    if (t > .2) for (let i = 0; i < 7; i++) {
      const aa = ang + Math.PI + (i - 3) * .32, d = TILE * (.15 + (t - .2) * .9 * (1 + (i % 3) * .25));
      ctx.globalAlpha = a; ctx.fillStyle = i % 2 ? '#ff4a5a' : '#ffd0d0';
      const s = Math.max(1, Math.round(K * (i % 2 ? 1 : .7)));
      ctx.fillRect(Math.round(cx + Math.cos(aa) * d), Math.round(cy + Math.sin(aa) * d), s, s);
    }
  } else if (f.type === 'hit') {
    // 네 갈래 타격 별(커졌다 줄어듦) + 맞은 방향으로 튀는 파편
    const s = TILE * (f.crit ? .62 : .42) * Math.sin(Math.PI * Math.min(1, t * 1.6));
    const hx = cx - f.kx * TILE * .18, hy = cy - f.ky * TILE * .18;
    ctx.globalAlpha = a; ctx.fillStyle = f.col;
    const star = (L, w) => { ctx.beginPath(); ctx.moveTo(hx, hy - L); ctx.lineTo(hx + w, hy - w); ctx.lineTo(hx + L, hy); ctx.lineTo(hx + w, hy + w); ctx.lineTo(hx, hy + L); ctx.lineTo(hx - w, hy + w); ctx.lineTo(hx - L, hy); ctx.lineTo(hx - w, hy - w); ctx.closePath(); ctx.fill(); };
    star(s, s * .18); ctx.fillStyle = '#ffffff'; star(s * .55, s * .1);
    if (f.crit) { ctx.strokeStyle = f.col; ctx.lineWidth = K; ctx.globalAlpha = a * .8; ctx.beginPath(); ctx.arc(hx, hy, TILE * (.25 + t * .55), 0, 6.283); ctx.stroke(); }
    for (let i = 0; i < (f.crit ? 9 : 6); i++) {
      const aa = Math.atan2(f.ky, f.kx) + (i - 3) * .45 + f.seed * .1, d = TILE * (.12 + t * (.45 + (i % 3) * .15));
      const q = Math.max(1, Math.round(K * (i % 3 === 0 ? 1.2 : .8)));
      ctx.globalAlpha = a; ctx.fillStyle = i % 2 ? f.col : '#ffffff';
      ctx.fillRect(Math.round(hx + Math.cos(aa) * d), Math.round(hy + Math.sin(aa) * d), q, q);
    }
  }
  ctx.restore(); ctx.globalAlpha = 1;
}

/* ---------- 정예·보스: 발밑 문양 · 기운 ---------- */
const BOSS_AURA = { lord: ['#ff7a2a', '#ffd06a'], queen: ['#7be36a', '#d8ff9a'], giant: ['#7cc8ff', '#e0f6ff'], king: ['#b48aff', '#efe4ff'] };
function drawFoeUnder(e, px, py, sc) {
  const cx = px + TILE / 2, fy = py + TILE - 1.5 * K;
  if (e.elite && !e.boss) {
    // 천천히 도는 금색 문양 고리(타원) + 바깥 점 6개
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const rx = TILE * .46, ry = TILE * .15, rot = T * .9 + e.x;
    const pu = .75 + .25 * Math.sin(T * 3 + e.x); ctx.strokeStyle = `rgba(255,200,90,${.8 * pu})`; ctx.lineWidth = Math.max(1, K * .8);
    ctx.beginPath(); ctx.ellipse(cx, fy, rx, ry, 0, 0, 6.283); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,220,140,.55)'; ctx.setLineDash([K * 1.5, K * 2]); ctx.lineDashOffset = -T * K * 6;
    ctx.beginPath(); ctx.ellipse(cx, fy, rx * .72, ry * .72, 0, 0, 6.283); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,230,160,.85)';
    for (let i = 0; i < 6; i++) { const a = rot + i * 1.047; const s = Math.max(1, Math.round(K * .8)); ctx.fillRect(Math.round(cx + Math.cos(a) * rx - s / 2), Math.round(fy + Math.sin(a) * ry - s / 2), s, s); }
    ctx.restore();
  }
  if (e.boss) {
    const [c1] = e.ph2 ? ['#ff4a5a'] : (BOSS_AURA[e.kind] || BOSS_AURA.king), pul = e.ph2 ? .55 + .45 * Math.sin(T * 5) : .75 + .25 * Math.sin(T * 2);
    const R = TILE * .95 * sc;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(cx, py + TILE * .55 - (sc - 1) * TILE * .5, 0, cx, py + TILE * .55 - (sc - 1) * TILE * .5, R);
    g.addColorStop(0, c1 + Math.round(60 * pul).toString(16).padStart(2, '0')); g.addColorStop(1, c1 + '00');
    ctx.fillStyle = g; ctx.fillRect(cx - R, py - R, R * 2, R * 2 + TILE);
    // 발밑 큰 문양 고리 2겹
    ctx.strokeStyle = c1; ctx.globalAlpha = .45 * pul; ctx.lineWidth = Math.max(1, K);
    ctx.beginPath(); ctx.ellipse(cx, fy, TILE * .7 * sc, TILE * .22 * sc, 0, 0, 6.283); ctx.stroke();
    ctx.setLineDash([K * 2, K * 3]); ctx.lineDashOffset = T * K * 8;
    ctx.beginPath(); ctx.ellipse(cx, fy, TILE * .5 * sc, TILE * .16 * sc, 0, 0, 6.283); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore(); ctx.globalAlpha = 1;
  }
}
function drawFoeOver(e, px, py, sc) {
  const cx = px + TILE / 2;
  if ((e.elite || e.boss) && UI.amb !== 'off') {
    // 위로 떠오르는 기운 알갱이 (시간·번호로 위치 계산 → 깜빡임 없음)
    const n = e.boss ? 10 : 5, col = e.boss ? (e.ph2 ? '#ff6a7a' : (BOSS_AURA[e.kind] || BOSS_AURA.king)[1]) : '#ffe08a';
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = col;
    for (let i = 0; i < n; i++) {
      const u = (T * (e.boss ? .55 : .4) + i / n + (e.x * .13 + e.y * .07)) % 1;
      const x = cx + Math.sin(i * 2.39 + e.x) * TILE * .36 * sc, y = py + TILE * (1 - u * 1.15 * sc);
      ctx.globalAlpha = Math.sin(Math.PI * u) * (e.boss ? .85 : .65);
      const s = Math.max(1, Math.round(K * (i % 3 === 0 ? 1 : .7)));
      ctx.fillRect(Math.round(x), Math.round(y), s, s);
    }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  if (e.tg && !e.dead) {
    // 기 모으기: 몸 둘레 붉은 빛이 마지막 걸음에 강해짐
    const last = e.tg.t <= 1, a = (last ? .45 : .22) + .15 * Math.sin(T * (last ? 14 : 7));
    const g = ctx.createRadialGradient(cx, py + TILE * .5, 0, cx, py + TILE * .5, TILE * .75 * sc);
    const col = e.tg.fx === 'chill' ? '120,210,255' : e.tg.fx === 'gas' || e.tg.fx === 'web' ? '120,230,110' : '255,90,60';
    g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(cx - TILE, py - TILE * .4, TILE * 2, TILE * 1.8); ctx.restore();
  }
}

/* ---------- 상태 표시: 색 칸 대신 도트 아이콘 + 작은 숫자 ---------- */
function drawFoeStatus(e, px, py) {
  let n = 0; const s = Math.max(1, Math.round(K * .6)), w = 8 * s + s;
  for (const k of ['burn', 'poison', 'chill', 'bleed', 'shock']) {
    const v = e.st[k]; if (!v) continue;
    const bx = Math.round(px + n * (w + s)), by = Math.round(py - 5 * K - w);
    ctx.fillStyle = '#000b'; ctx.fillRect(bx - s, by - s, w + s, w + s);
    const ic = vfxIcon(k); if (ic) ctx.drawImage(ic, bx, by, 8 * s, 8 * s);
    if (v > 1) { const im = pxText(String(Math.min(99, v)), '#ffffff', Math.max(1, Math.round(s * .9))); ctx.drawImage(im, bx + w - im.width + s, by + w - im.height + s); }
    n++;
  }
}

/* ---------- 공격 예고: 모서리 꺾쇠 + 가운데부터 차오르는 칸 + 남은 걸음 ---------- */
function drawTG(Tm, sp) {
  for (const e of enemies) {
    if (e.dead || !e.tg) continue;
    const g = e.tg, last = g.t <= 1;
    const target = 1 - (g.t - 1) / Math.max(1, g.max);
    g.pv = g.pv == null ? target * .5 : g.pv + (target - g.pv) * .18;
    const col = g.fx === 'chill' ? [140, 215, 255] : g.fx === 'gas' || g.fx === 'web' ? [120, 230, 110] : [255, 84, 56];
    g.tiles.forEach(([x, y], i) => {
      if (!seen[idx(x, y)]) return;
      if (g.kind === TGK.ORDER && i < (g.step || 0)) return;
      const [px, py] = sp(x, y);
      const core = g.kind !== TGK.LAND || !g.core || (g.core[0] === x && g.core[1] === y);
      tgTile(px, py, col, g.pv, last, core);
      if (g.kind === TGK.LINE && g.dir) tgChevron(px, py, g.dir, col, last);
      if (g.kind === TGK.ORDER) { const im = pxText(String(i - (g.step || 0) + 1), '#fff2b0', Math.max(1, Math.round(K * .7))); ctx.drawImage(im, Math.round(px + TILE / 2 - im.width / 2), Math.round(py + TILE / 2 - im.height / 2)); }
    });
    // 남은 걸음: 적에게 가장 가까운 예고 칸 모서리에 작은 숫자 (마지막 걸음이면 생략, 칸 자체가 번쩍임)
    if (!last && g.tiles.length) {
      const [x, y] = g.tiles[0]; if (seen[idx(x, y)]) { const [px, py] = sp(x, y); const im = pxText(String(g.t), `rgb(${col.join(',')})`, Math.max(1, Math.round(K * .6))); ctx.drawImage(im, Math.round(px + TILE - im.width - K), Math.round(py + K)); }
    }
  }
}
function tgTile(px, py, col, pv, last, core) {
  const c = col.join(','), pul = last ? .5 + .5 * Math.sin(T * 14) : 0;
  ctx.fillStyle = `rgba(${c},${last ? .16 + .1 * pul : .08})`; ctx.fillRect(px, py, TILE, TILE);
  const s = TILE * Math.min(1, pv) * (core ? 1 : .7), o = (TILE - s) / 2;
  ctx.fillStyle = `rgba(${c},${last ? .26 + .14 * pul : .18})`; ctx.fillRect(Math.round(px + o), Math.round(py + o), Math.round(s), Math.round(s));
  const L = Math.round(TILE * .3), w = Math.max(1, Math.round(K * (last ? .9 : .6)));
  ctx.fillStyle = `rgba(${c},${last ? .75 + .25 * pul : .8})`;
  for (const [ax, ay, sx, sy] of [[px, py, 1, 1], [px + TILE, py, -1, 1], [px, py + TILE, 1, -1], [px + TILE, py + TILE, -1, -1]]) {
    ctx.fillRect(Math.round(sx > 0 ? ax : ax - L), Math.round(sy > 0 ? ay : ay - w), L, w);
    ctx.fillRect(Math.round(sx > 0 ? ax : ax - w), Math.round(sy > 0 ? ay : ay - L), w, L);
  }
}
function tgChevron(px, py, dir, col, last) {
  const cx = px + TILE / 2, cy = py + TILE / 2, a = Math.atan2(dir[1], dir[0]), L = TILE * .16;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
  ctx.strokeStyle = `rgba(${col.join(',')},${last ? .95 : .7})`; ctx.lineWidth = Math.max(1, K * .8);
  const off = ((T * 1.6) % 1) * L;
  for (const d of [-L * .6 + off, L * .6 + off]) { ctx.beginPath(); ctx.moveTo(d - L * .5, -L); ctx.lineTo(d + L * .5, 0); ctx.lineTo(d - L * .5, L); ctx.stroke(); }
  ctx.restore();
}
/* 보스 예고(tele): 다음 걸음에 터짐 → 꽉 찬 칸 + 번쩍이는 꺾쇠 */
function drawBossTele(sp) {
  for (const t of tele) {
    const [px, py] = sp(t.x, t.y);
    tgTile(px, py, t.chill ? [140, 215, 255] : [255, 96, 50], 1, true, true);
  }
}
