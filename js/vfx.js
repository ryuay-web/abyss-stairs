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
/* GPT 그림 아이콘(assets/icons/st·oh, 128px): 불러왔으면 그림, 아니면 위 도트로 대신 그림 */
const VFX_IMG = {};
function vfxImg(kind, id) {
  const key = kind + '/' + id; let im = VFX_IMG[key];
  if (im === undefined) { const u = typeof GI === 'function' ? GI(kind, id) : ''; if (!u) return VFX_IMG[key] = null; im = VFX_IMG[key] = new Image(); im.src = u; }
  return im && im.complete && im.naturalWidth ? im : null;
}
/* 크게 줄여 그릴 때만 부드럽게 (도트 그림을 64px 이하로 줄이면 계단 이가 빠짐) */
function vfxDrawImg(im, x, y, w, h) { const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, x, y, w, h); ctx.imageSmoothingEnabled = sm; }
const vfxIconURL = k => (typeof GI === 'function' && GI('st', k)) || VFX.ft[k] || (VFX.ft[k] = (() => { const c = vfxIcon(k); if (!c) return ''; const b = document.createElement('canvas'); b.width = c.width * 4; b.height = c.height * 4; const g = b.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, b.width, b.height); return b.toDataURL(); })());
/* 글자 대신 아이콘 알림: ft와 같은 흐름(떠오르며 사라짐) */
function ftIcon(x, y, key, big = false) {
  if (!vfxIcon(key)) return;
  const n = Math.min(3, fts.filter(f => f.tx === x && f.ty === y && f.life > .6).length);
  fts.push({ tx: x, ty: y, x: x + .5, y: y + .1 - n * .32, text: '', icon: key, color: '#fff', life: .9, big, delay: fxDelay });
}
function drawFtIcon(f, x, y) {
  const gi = vfxImg('st', f.icon);
  if (gi) { const w = Math.round(K * (f.big ? 11 : 8.5)); ctx.globalAlpha = Math.min(1, f.life * 3); vfxDrawImg(gi, Math.round(x - w / 2), Math.round(y - w / 2), w, w); return; }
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
const HIT_CLS = { sword: 'blade', axe: 'blade', scythe: 'blade', dagger: 'pierce', spear: 'pierce', bow: 'pierce', crossbow: 'pierce', musket: 'pierce',
  hammer: 'blunt', gauntlet: 'blunt', shield: 'blunt', flail: 'blunt', sling: 'blunt', staff: 'magic', chakram: 'blade' };
function vfxHit(e, color, crit, w) {
  const kx = e.kx || Math.sign(e.x - P.x), ky = e.ky || Math.sign(e.y - P.y);
  addFx({ type: 'hit', x: e.x, y: e.y, kx: e.kx || 0, ky: e.ky || 0, dx: kx, dy: ky, cls: HIT_CLS[w] || 'blade', wc: typeof wTrailCol === 'function' ? wTrailCol() : '#b8b2cc', life: crit ? .32 : .22, max: crit ? .32 : .22, col: color || '#fff2c8', crit: !!crit, seed: (e.x * 7 + e.y * 13 + turn) % 17, delay: fxDelay });
}
function drawVfx(f, a, camX, camY) {
  const cx = (f.x + .5) * TILE - camX, cy = (f.y + .5) * TILE - camY, t = 1 - a;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (f.type === 'eswipe') {
    // 적의 방향에서 내 칸을 가르는 굵은 초승달 궤적(바깥 색 → 안쪽 흰색)
    // 원의 중심을 적 칸에 두고, 반지름 0.95칸 호가 내 몸을 가로지른다
    const ang = Math.atan2(-f.dy, -f.dx), ex = cx - f.dx * TILE, ey = cy - f.dy * TILE, toP = Math.atan2(f.dy, f.dx);
    const r = TILE * (f.heavy ? 1.02 : .92), sweep = Math.PI * (f.heavy ? .62 : .5), p = Math.min(1, t * 2.4), tail = Math.max(0, t * 2.4 - .6);
    pxCrescent(ex, ey, r + pxU(), toP - sweep / 2 + sweep * Math.min(p, tail), toP - sweep / 2 + sweep * p, pxU() * (f.heavy ? 5 : 3.5), f.col, { al: a, jag: f.heavy ? .5 : 0 });
    // 피격 파편 (시드 고정)
    if (t > .2) for (let i = 0; i < 7; i++) {
      const aa = ang + Math.PI + (i - 3) * .32, d = TILE * (.15 + (t - .2) * .9 * (1 + (i % 3) * .25));
      ctx.globalAlpha = a; ctx.fillStyle = i % 2 ? '#ff4a5a' : '#ffd0d0';
      const s = pxU() * (i % 3 === 0 ? 2 : 1), fx2 = cx + Math.cos(aa) * d, fy2 = cy + Math.sin(aa) * d;
      ctx.fillRect(Math.round(fx2 - s / 2), Math.round(fy2 - s / 2), s, s); ctx.globalAlpha = a * .4; pxSq(fx2 - Math.cos(aa) * s * 1.5, fy2 - Math.sin(aa) * s * 1.5, pxU());
    }
  } else if (f.type === 'hit') {
    // 네 갈래 타격 별(커졌다 줄어듦) + 맞은 방향으로 튀는 파편
    const s = TILE * (f.crit ? .6 : f.cls === 'blunt' ? .2 : .3) * Math.sin(Math.PI * Math.min(1, t * 1.6));
    const hx = cx - f.kx * TILE * .18, hy = cy - f.ky * TILE * .18;
    ctx.globalAlpha = a; ctx.fillStyle = f.col;
    const star = (L, w) => { ctx.beginPath(); ctx.moveTo(hx, hy - L); ctx.lineTo(hx + w, hy - w); ctx.lineTo(hx + L, hy); ctx.lineTo(hx + w, hy + w); ctx.lineTo(hx, hy + L); ctx.lineTo(hx - w, hy + w); ctx.lineTo(hx - L, hy); ctx.lineTo(hx - w, hy - w); ctx.closePath(); ctx.fill(); };
    star(s, s * .18); ctx.fillStyle = '#ffffff'; star(s * .55, s * .1);
    if (f.crit) { ctx.strokeStyle = f.col; ctx.lineWidth = K; ctx.globalAlpha = a * .8; ctx.beginPath(); ctx.arc(hx, hy, TILE * (.25 + t * .55), 0, 6.283); ctx.stroke(); }
    for (let i = 0; i < (f.crit ? 9 : 6); i++) {
      const aa = Math.atan2(f.ky, f.kx) + (i - 3) * .45 + f.seed * .1, d = TILE * (.12 + t * (.45 + (i % 3) * .15));
      const q = pxU() * (i % 3 === 0 ? 2 : 1), qx = hx + Math.cos(aa) * d, qy = hy + Math.sin(aa) * d;
      ctx.globalAlpha = a * .45; ctx.fillStyle = f.col; pxSq(qx - Math.cos(aa) * q * 1.6, qy - Math.sin(aa) * q * 1.6, pxU());
      ctx.globalAlpha = a; ctx.fillStyle = i % 2 ? f.col : '#ffffff'; pxSq(qx, qy, q);
    }
    vfxHitCls(f, hx, hy, a, t);
  }
  ctx.restore(); ctx.globalAlpha = 1;
}

/* 무기 종류별 타격 덧그림: 베기 = 대각 베인 자국, 찌르기 = 앞으로 튀는 불티, 둔기 = 뾰족 충격 별 + 조각, 마법 = 고리 */
function vfxHitCls(f, hx, hy, a, t) {
  const u = pxU(), d = Math.atan2(f.dy || 0, f.dx || 1), c = f.wc;
  if (f.cls === 'blade') { const an = d + Math.PI / 2 + (f.seed % 3 - 1) * .35 - .6, L = TILE * .5 * Math.min(1, t * 4), ca = Math.cos(an), sa = Math.sin(an);
    pxStreak(hx - ca * L, hy - sa * L, hx + ca * L, hy + sa * L, u * 2.2, c, a, .35); }
  else if (f.cls === 'pierce') { ctx.fillStyle = pxLite(c); for (let i = 0; i < 5; i++) { const an = d + (i - 2) * .32, r0 = TILE * (.12 + .5 * t), r1 = r0 + TILE * .14; ctx.globalAlpha = a; pxLn(hx + Math.cos(an) * r0, hy + Math.sin(an) * r0, hx + Math.cos(an) * r1, hy + Math.sin(an) * r1, u); } }
  else if (f.cls === 'blunt') { pxBurst(hx, hy, TILE * (.2 + .25 * Math.sin(Math.PI * Math.min(1, t * 1.6))), 8, c, f.seed, a * .85);
    ctx.fillStyle = '#8a8090'; for (let i = 0; i < 4; i++) { const an = d + (i - 1.5) * .8, r = TILE * (.2 + .5 * t); ctx.globalAlpha = a; pxSq(hx + Math.cos(an) * r, hy + Math.sin(an) * r + TILE * t * t * .3, 2 * u); } }
  else { ctx.fillStyle = '#c8f0ff'; ctx.globalAlpha = a; const r = TILE * (.15 + .4 * t); pxRing(hx, hy, r, r, u); }
  ctx.globalAlpha = 1;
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
    const gi = vfxImg('st', k), ic = vfxIcon(k); if (gi) vfxDrawImg(gi, bx - s * .5, by - s * .5, 9 * s, 9 * s); else if (ic) ctx.drawImage(ic, bx, by, 8 * s, 8 * s);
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
      tgDecor(px, py, g, col, last, core, x, y);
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
  const L = Math.round(TILE * .3), w = Math.max(1, Math.round(K * (last ? .75 : .5)));
  ctx.fillStyle = `rgba(${c},${last ? .75 + .25 * pul : .8})`;
  for (const [ax, ay, sx, sy] of [[px, py, 1, 1], [px + TILE, py, -1, 1], [px, py + TILE, 1, -1], [px + TILE, py + TILE, -1, -1]]) {
    ctx.fillRect(Math.round(sx > 0 ? ax : ax - L), Math.round(sy > 0 ? ay : ay - w), L, w);
    ctx.fillRect(Math.round(sx > 0 ? ax : ax - w), Math.round(sy > 0 ? ay : ay - L), w, L);
  }
}
/* 예고 칸 무늬 (반 K 격자): 착지=조준 마법진, 범위=흐르는 빗금, 지면 균열=번지는 금, 냉기=눈 결정 */
function tgDecor(px, py, g, col, last, core, x, y) {
  const u = pxU(), c = col.join(','), pv = Math.min(1, g.pv), cx = px + TILE / 2, cy = py + TILE / 2, al = last ? .75 + .25 * Math.sin(T * 14) : .45;
  ctx.save();
  if (g.fx === 'stun' || g.fx === 'dive') {
    // 지면 균열: 칸마다 고정 모양, 남은 걸음이 줄수록 길어짐
    ctx.fillStyle = `rgba(20,10,8,${.5 + .3 * pv})`; const sd = x * 7.13 + y * 3.71;
    for (let k = 0; k < 3; k++) { let a = pxH(sd, k) * 6.28, X = cx, Y = cy; const n = Math.round(4 + 7 * pv); for (let i = 0; i < n; i++) { a += (pxH(sd + i, k) - .5) * 1.1; X += Math.cos(a) * u * 1.6; Y += Math.sin(a) * u * 1.6; pxSq(X, Y, i < 3 ? 2 * u : u); } }
    if (last) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${c},${.35 * al})`; pxDisc(cx, cy, u * 2.5, u); }
  } else if (g.kind === TGK.LAND && core) {
    // 조준 마법진: 바깥 점선 고리(회전) + 안쪽 고리 + 네 눈금 + 가운데 마름모
    const R = TILE * .38 * (.7 + .3 * pv), rot = T * (last ? 2.4 : 1.1);
    ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(${c},${al})`;
    for (let i = 0; i < 4; i++) pxRing(cx, cy, R, R, u, rot + i * 1.571, rot + i * 1.571 + 1.1);
    ctx.fillStyle = `rgba(${c},${al * .7})`; pxRing(cx, cy, R * .55, R * .55, u);
    for (let i = 0; i < 4; i++) { const a = i * 1.571; pxLn(cx + Math.cos(a) * R * .62, cy + Math.sin(a) * R * .62, cx + Math.cos(a) * R * .9, cy + Math.sin(a) * R * .9, u); }
    ctx.fillStyle = `rgba(255,240,220,${al})`; pxSq(cx, cy - u, u); pxSq(cx, cy + u, u); pxSq(cx - u, cy, u); pxSq(cx + u, cy, u);
  } else if (g.kind === TGK.AREA || (g.kind === TGK.LAND && !core)) {
    // 흐르는 빗금 (칸 안으로 자름)
    ctx.beginPath(); ctx.rect(px, py, TILE, TILE); ctx.clip();
    ctx.fillStyle = `rgba(${c},${last ? .22 + .1 * Math.sin(T * 14) : .13})`; const gap = 6 * u, off = (T * u * 8) % gap;
    for (let d = -TILE + off; d < TILE; d += gap) for (let i = 0; i < TILE; i += u) ctx.fillRect(Math.round(px + d + i), Math.round(py + i), u, u);
  }
  if (g.fx === 'chill') { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(220,245,255,${al * .8})`; for (let i = 0; i < 3; i++) { const a = i * 1.047, dx = Math.cos(a) * u * 3, dy = Math.sin(a) * u * 3; pxLn(cx - dx, cy - dy, cx + dx, cy + dy, u); } }
  ctx.restore();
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
    tgDecor(px, py, { kind: TGK.AREA, pv: 1, fx: t.chill ? 'chill' : '' }, t.chill ? [140, 215, 255] : [255, 96, 50], true, true, t.x, t.y);
  }
}

/* ---------- 보스방 둘레 성벽 (두꺼운 벽 · 기둥 · 모서리 화로) ----------
 * 방 바깥 1칸 띠(위쪽은 벽면 줄 위 1칸)를 석재로 칠한다. 통로·문 자리는 비워 두고 양옆에 문기둥.
 * 모서리 네 곳은 큰 기둥 + 화로(불꽃은 시간으로 계산 → 깜빡임 없음). 화로 위치를 돌려줘 빛을 더한다. */
function drawBossWalls(r, sp, th) {
  const t = TILE, k = Math.max(1, Math.round(K / 2)), out = [];
  const x0 = r.x - 1, x1 = r.x + r.w, y0 = r.y - 2, y1 = r.y + r.h;   // 띠가 지나는 칸 범위(위쪽은 벽면 줄 위)
  const sh = (h, f) => { h = (h || '#3a3347').replace('#', ''); const n = parseInt(h.length === 3 ? h.replace(/./g, c => c + c) : h, 16); return `rgb(${Math.round((n >> 16 & 255) * f)},${Math.round((n >> 8 & 255) * f)},${Math.round((n & 255) * f)})`; };
  const dark = sh(th.cap, .55), mid = sh(th.wa, .5), base = sh(th.wa, .78), hi = sh(th.waH, .8), lt = th.lt || '#ffb46a';
  const band = [];
  for (let x = x0; x <= x1; x++) { band.push([x, y0, 'h']); band.push([x, y1, 'h']); }
  for (let y = y0 + 1; y < y1; y++) { band.push([x0, y, 'v']); band.push([x1, y, 'v']); }
  const open = (x, y) => walk(x, y) || map[idx(x, y)] === 2;
  {const [ax, ay] = sp(x0, y0), [bx, by] = sp(x1 + 1, y1 + 1), o = Math.round(t * .45);
   ctx.save(); ctx.fillStyle = '#00000066'; ctx.fillRect(ax - o, ay - o, bx - ax + 2 * o, o); ctx.fillRect(ax - o, by, bx - ax + 2 * o, o); ctx.fillRect(ax - o, ay, o, by - ay); ctx.fillRect(bx, ay, o, by - ay); ctx.restore();}
  for (const [x, y, d] of band) {
    if (x < 0 || y < 0 || x >= MW || y >= MH || !seen[idx(x, y)]) continue;
    if (open(x, y)) continue;
    // 위쪽 띠 아래의 벽면 줄(y0+1)이 통로면 그 위도 비움
    if (y === y0 && open(x, y0 + 1) && x > x0 && x < x1) continue;
    const [px, py] = sp(x, y), inner = d === 'h' ? (y === y0 ? 'b' : 't') : (x === x0 ? 'r' : 'l');
    // 바탕: 바깥 어둡게 → 안쪽 밝게
    const g = inner === 'b' ? ctx.createLinearGradient(0, py, 0, py + t) : inner === 't' ? ctx.createLinearGradient(0, py + t, 0, py) : inner === 'r' ? ctx.createLinearGradient(px, 0, px + t, 0) : ctx.createLinearGradient(px + t, 0, px, 0);
    g.addColorStop(0, dark); g.addColorStop(.45, mid); g.addColorStop(1, base);
    ctx.fillStyle = g; ctx.fillRect(px, py, t, t);
    // 석재 줄눈
    ctx.fillStyle = '#00000055';
    if (d === 'h') { for (let i = 1; i < 3; i++) ctx.fillRect(px, Math.round(py + t * i / 3), t, k); const off = (x % 2) ? t / 2 : 0; ctx.fillRect(Math.round(px + off), py, k, Math.round(t / 3)); ctx.fillRect(Math.round(px + t / 2 - off), Math.round(py + t / 3), k, Math.round(t / 3)); ctx.fillRect(Math.round(px + off), Math.round(py + 2 * t / 3), k, Math.round(t / 3)); }
    else { for (let i = 1; i < 3; i++) ctx.fillRect(Math.round(px + t * i / 3), py, k, t); const off = (y % 2) ? t / 2 : 0; ctx.fillRect(px, Math.round(py + off), Math.round(t / 3), k); ctx.fillRect(Math.round(px + t / 3), Math.round(py + t / 2 - off), Math.round(t / 3), k); ctx.fillRect(Math.round(px + 2 * t / 3), Math.round(py + off), Math.round(t / 3), k); }
    // 안쪽 테: 밝은 돌 + 청동 줄
    ctx.fillStyle = hi; const e = Math.max(k, Math.round(t * .1));
    if (inner === 'b') ctx.fillRect(px, py + t - e, t, e); else if (inner === 't') ctx.fillRect(px, py, t, e); else if (inner === 'r') ctx.fillRect(px + t - e, py, e, t); else ctx.fillRect(px, py, e, t);
    ctx.fillStyle = '#c9a25c'; ctx.globalAlpha = .55;
    if (inner === 'b') ctx.fillRect(px, py + t - e - k, t, k); else if (inner === 't') ctx.fillRect(px, py + e, t, k); else if (inner === 'r') ctx.fillRect(px + t - e - k, py, k, t); else ctx.fillRect(px + e, py, k, t);
    ctx.globalAlpha = 1;
    // 3칸마다 버팀벽(조금 밝은 돌출)
    if ((d === 'h' ? x - x0 : y - y0) % 3 === 0) { ctx.fillStyle = '#ffffff10'; ctx.fillRect(Math.round(px + t * .3), Math.round(py + t * .15), Math.round(t * .4), Math.round(t * .7)); ctx.fillStyle = '#0000004a'; ctx.fillRect(Math.round(px + t * .7), Math.round(py + t * .15), k, Math.round(t * .7)); }
  }
  // 문·통로 양옆 문기둥
  for (const [x, y, d] of band) {
    if (x < 0 || y < 0 || x >= MW || y >= MH || !seen[idx(x, y)] || !open(x, y)) continue;
    for (const [a, b] of d === 'h' ? [[-1, 0], [1, 0]] : [[0, -1], [0, 1]]) {
      const qx = x + a, qy = y + b; if (open(qx, qy) || qx < x0 || qx > x1 || qy < y0 || qy > y1) continue;
      const [px, py] = sp(qx, qy), w = Math.round(t * .34), cx = a > 0 ? px : a < 0 ? px + t - w : px + (t - w) / 2;
      ctx.fillStyle = hi; ctx.fillRect(Math.round(cx), py - Math.round(t * .1), w, Math.round(t * 1.1)); ctx.fillStyle = '#c9a25c'; ctx.fillRect(Math.round(cx), py - Math.round(t * .1), w, k * 2);
    }
  }
  // 모서리 기둥 + 화로
  for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) {
    if (x < 0 || y < 0 || x >= MW || y >= MH || !seen[idx(x, y)]) continue;
    const [px, py] = sp(x, y), s = Math.round(t * 1.24), ox = Math.round(px - (s - t) / 2), oy = Math.round(py - (s - t) / 2);
    ctx.fillStyle = '#000000aa'; ctx.fillRect(ox + k * 2, oy + k * 2, s, s);
    const g = ctx.createLinearGradient(ox, oy, ox + s, oy + s); g.addColorStop(0, base); g.addColorStop(.55, mid); g.addColorStop(1, dark);
    ctx.fillStyle = g; ctx.fillRect(ox, oy, s, s);
    ctx.fillStyle = '#c9a25c'; ctx.fillRect(ox, oy, s, k); ctx.fillRect(ox, oy + s - k, s, k); ctx.fillRect(ox, oy, k, s); ctx.fillRect(ox + s - k, oy, k, s);
    ctx.fillStyle = '#c9a25c66'; const i2 = Math.round(s * .14); ctx.fillRect(ox + i2, oy + i2, s - 2 * i2, k); ctx.fillRect(ox + i2, oy + s - i2 - k, s - 2 * i2, k); ctx.fillRect(ox + i2, oy + i2, k, s - 2 * i2); ctx.fillRect(ox + s - i2 - k, oy + i2, k, s - 2 * i2);
    const bw = Math.round(s * .5), bx = ox + (s - bw) / 2, by = oy + Math.round(s * .42);
    ctx.fillStyle = '#1a1214'; ctx.fillRect(Math.round(bx), by, bw, Math.round(s * .22)); ctx.fillStyle = '#8a6a3a'; ctx.fillRect(Math.round(bx), by, bw, k);
    // 불꽃
    const fcx = ox + s / 2, fb = by, fl = s * .42 * (.85 + .15 * Math.sin(T * 9 + x * 3));
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { const w = bw * (.75 - i * .2), h = fl * (1 - i * .22), sx = Math.sin(T * 7 + i * 2 + y) * K * .6;
      ctx.fillStyle = ['#ff6a1a', '#ffb04a', '#fff0b0'][i]; ctx.globalAlpha = .85;
      ctx.beginPath(); ctx.moveTo(fcx - w / 2, fb); ctx.quadraticCurveTo(fcx - w / 2 + sx, fb - h * .6, fcx + sx, fb - h); ctx.quadraticCurveTo(fcx + w / 2 + sx, fb - h * .6, fcx + w / 2, fb); ctx.closePath(); ctx.fill(); }
    ctx.restore(); ctx.globalAlpha = 1;
    out.push([x + .5, y + .3]);
  }
  return out;
}

/* 보스 체력 막대 금 틀: GPT 막대 그림(bar_hp)의 오른쪽 끝을 양쪽에 쓰고 가운데를 늘림. 칸(bx~bx+bw, by~by+bh) 둘레에 그린다 */
const BARF=(()=>{const im=new Image(),p='assets/ui/gpt/bar_hp.webp';im.src=(window.ASSET&&window.ASSET[p])||p;return im;})();
function drawBarFrame(c,bx,by,bw,bh){const im=BARF;if(!im.complete||!im.naturalWidth)return false;const iw=im.naturalWidth,ih=im.naturalHeight,s=ih/72,cy0=21.8*s,cy1=55.7*s,R=46*s,inR=10.4*s,k=bh/(cy1-cy0),fy=by-cy0*k,fh=ih*k,m0=150*s;
 c.save();c.imageSmoothingEnabled=true;c.drawImage(im,m0,0,iw-R-m0,ih,bx,fy,bw,fh);c.drawImage(im,iw-R,0,R,ih,bx+bw-inR*k,fy,R*k,fh);
 c.translate(bx+inR*k,0);c.scale(-1,1);c.drawImage(im,iw-R,0,R,ih,0,fy,R*k,fh);c.restore();return true;}

/* ── 보스방 업그레이드 ──
   소환진: 바닥 새김(FA.rune) 위에 보스 색으로 도는 이중 고리 + 룬 8개 + 육망성. 문 열기 전엔 흐리게, 전투 중 밝게, 2페이즈 붉게 */
const BOSS_RUNES = [[[-1,-1,1,1],[0,-1,0,1]],[[-1,1,0,-1],[0,-1,1,1],[-.6,.2,.6,.2]],[[-1,-1,-1,1],[-1,0,1,-1],[-1,0,1,1]],[[0,-1,0,1],[-1,-.3,1,-.3],[-.7,.6,.7,.6]],
  [[-1,-1,1,-1],[1,-1,-1,1],[-1,1,1,1]],[[-1,0,1,0],[0,-1,-1,0],[0,1,1,0]],[[-1,1,-1,-1],[-1,-1,1,1],[1,1,1,-1]],[[0,-1,-1,1],[0,-1,1,1],[0,-1,0,.2]]];
let bossKindLast = 'king';
function bossCols(be) { if (be) bossKindLast = be.kind || bossKindLast; const c = BOSS_AURA[bossKindLast] || BOSS_AURA.king; return be && be.ph2 ? ['#ff4a5a', '#ffb0b8'] : c; }
function drawBossSigil(B, camX, camY, be, state) {
  const cx = B.cx * TILE - camX, cy = B.cy * TILE - camY, r = B.r * TILE, [c1, c2] = bossCols(be), ph2 = be && be.ph2;
  const lv = state === 'fight' ? (ph2 ? .75 + .2 * Math.sin(T * 5) : .55 + .12 * Math.sin(T * 1.6)) : state === 'wait' ? .26 + .08 * Math.sin(T * 1.1) : .1;
  const sp = ph2 ? 1.8 : 1, lw = Math.max(1, K * .8);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  // 중심 광채
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 1.05); g.addColorStop(0, c1 + '44'); g.addColorStop(.55, c1 + '14'); g.addColorStop(1, c1 + '00');
  ctx.globalAlpha = lv; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r * 1.05, 0, Math.PI * 2); ctx.fill();
  // 바깥 고리: 끊긴 호 + 눈금
  ctx.strokeStyle = c1; ctx.lineWidth = lw; const n = 36, a0 = T * .18 * sp;
  for (let i = 0; i < n; i++) { if (i % 9 === 4) continue; const a = a0 + i * 2 * Math.PI / n; ctx.beginPath(); ctx.arc(cx, cy, r + TILE * .2, a, a + Math.PI / n * 1.5); ctx.stroke(); }
  ctx.globalAlpha = lv * .7; for (let i = 0; i < 72; i++) { const a = a0 + i * Math.PI / 36, l = i % 6 ? TILE * .08 : TILE * .2; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (r + TILE * .32), cy + Math.sin(a) * (r + TILE * .32)); ctx.lineTo(cx + Math.cos(a) * (r + TILE * .32 + l), cy + Math.sin(a) * (r + TILE * .32 + l)); ctx.stroke(); }
  // 룬 8개(반대로 돌며 하나씩 차례로 밝아짐)
  const rr = r - TILE * .55, gs = TILE * .2, a1 = -T * .12 * sp;
  for (let i = 0; i < 8; i++) { const a = a1 + i * Math.PI / 4, x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr, wave = .35 + .65 * Math.max(0, Math.sin(T * 1.4 * sp - i * .785));
    ctx.globalAlpha = lv * wave; ctx.strokeStyle = wave > .8 ? c2 : c1; ctx.lineWidth = lw * 1.2;
    ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2); ctx.beginPath(); for (const [p, q, s, u] of BOSS_RUNES[i]) { ctx.moveTo(p * gs, q * gs); ctx.lineTo(s * gs, u * gs); } ctx.stroke(); ctx.restore(); }
  // 안쪽 고리 + 육망성(두 삼각형이 서로 반대로 돔)
  ctx.globalAlpha = lv * .8; ctx.strokeStyle = c1; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(cx, cy, rr - TILE * .42, 0, Math.PI * 2); ctx.stroke();
  const tr = rr - TILE * .5;
  for (const [dir, off] of [[1, 0], [-1, Math.PI]]) { const b = T * .09 * sp * dir + off; ctx.beginPath(); for (let j = 0; j < 3; j++) { const a = b - Math.PI / 2 + j * 2 * Math.PI / 3, X = cx + Math.cos(a) * tr, Y = cy + Math.sin(a) * tr; j ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.closePath(); ctx.stroke(); }
  // 중심 눈
  ctx.globalAlpha = lv; ctx.fillStyle = c2; const pr = TILE * (.12 + .05 * Math.sin(T * 3 * sp)); ctx.beginPath(); ctx.arc(cx, cy, pr, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/* 위쪽 벽 깃발: 보스 색 천에 보스 문장. 3칸마다, 아래가 통로인 곳은 건너뜀 */
function drawBossSign(kind, x, y, s, col) {
  ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, s * .14);
  if (kind === 'lord') { ctx.beginPath(); ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x + s * .9, y, x, y + s * .8); ctx.quadraticCurveTo(x - s * .9, y, x, y - s); ctx.fill(); }
  else if (kind === 'queen') { ctx.beginPath(); ctx.arc(x, y, s * .38, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); for (const d of [-1, 1]) for (const a of [-.5, 0, .5]) { ctx.moveTo(x, y); ctx.lineTo(x + d * s * .95, y + a * s * 1.1 - s * .2); } ctx.stroke(); }
  else if (kind === 'giant') { ctx.beginPath(); for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; ctx.moveTo(x - Math.cos(a) * s, y - Math.sin(a) * s); ctx.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); } ctx.stroke(); }
  else { ctx.beginPath(); ctx.moveTo(x - s * .8, y + s * .5); ctx.lineTo(x - s * .8, y - s * .5); ctx.lineTo(x - s * .4, y); ctx.lineTo(x, y - s * .8); ctx.lineTo(x + s * .4, y); ctx.lineTo(x + s * .8, y - s * .5); ctx.lineTo(x + s * .8, y + s * .5); ctx.closePath(); ctx.fill(); }
}
function drawBossBanners(r, sp) {
  const t = TILE, y0 = r.y - 2, be = enemies.find(e => e.boss && !e.dead), [c1, c2] = bossCols(be), kind = bossKindLast, k = Math.max(1, Math.round(K / 2));
  const open = (x, y) => walk(x, y) || map[idx(x, y)] === 2;
  for (let x = r.x + 1; x < r.x + r.w - 1; x++) {
    if ((x - r.x) % 3 !== 1 || x < 0 || y0 < 0 || !seen[idx(x, y0)] || open(x, y0) || open(x, y0 + 1)) continue;
    const [px, py] = sp(x, y0), w = Math.round(t * .62), h = Math.round(t * 1.25), bx = Math.round(px + (t - w) / 2), by = Math.round(py + t * .38), sw = Math.sin(T * 1.3 + x * 1.7) * t * .05;
    ctx.fillStyle = '#00000077'; ctx.fillRect(bx + k * 2, by + k * 2, w, h);
    // 천(아래 끝 제비꼬리, 바람에 살짝 흔들림)
    const g = ctx.createLinearGradient(bx, 0, bx + w, 0); g.addColorStop(0, '#0c0608'); g.addColorStop(.5, c1 + 'aa'); g.addColorStop(1, '#0c0608');
    ctx.fillStyle = '#1a0c10'; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + w, by); ctx.lineTo(bx + w + sw, by + h); ctx.lineTo(bx + w / 2 + sw, by + h * .8); ctx.lineTo(bx + sw, by + h); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = .55; ctx.fillStyle = g; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = '#c9a25c'; ctx.lineWidth = k; ctx.stroke();
    // 가로대
    ctx.fillStyle = '#8a6a3a'; ctx.fillRect(bx - k * 2, by - k, w + k * 4, k * 3); ctx.fillStyle = '#e8c87a'; ctx.fillRect(bx - k * 2, by - k, w + k * 4, k);
    // 문장(전투 중엔 맥박)
    ctx.save(); ctx.globalAlpha = be ? .85 + .15 * Math.sin(T * 2 + x) : .6; ctx.shadowColor = c1; ctx.shadowBlur = be ? 10 : 0;
    drawBossSign(kind, bx + w / 2 + sw * .4, by + h * .38, w * .3, c2); ctx.restore();
  }
}

/* 보스전 화면 가장자리 물들임(2페이즈엔 붉게 맥박) */
function drawBossVignette(W, H, be) {
  const [c1] = bossCols(be), a = be.ph2 ? .22 + .08 * Math.sin(T * 4) : .14 + .03 * Math.sin(T * 1.3), r0 = Math.min(W, H) * .42, r1 = Math.hypot(W, H) * .6;
  const g = ctx.createRadialGradient(W / 2, H / 2, r0, W / 2, H / 2, r1); g.addColorStop(0, c1 + '00'); g.addColorStop(1, c1);
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}
