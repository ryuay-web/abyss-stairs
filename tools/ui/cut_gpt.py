"""GPT UI 테두리 그림 자르기 → assets/ui/gpt/*.webp
원본: assets/raw/ui_gpt_1~8.png (1 큰 패널 · 2 작은 상자 · 3 버튼 고리 · 4 공격 메달 · 5 탐색 아이콘 · 6 육각 초상 · 7 막대 3종 · 8 작은 장식 시트)
python3 tools/ui/cut_gpt.py"""
import os
import numpy as np
from PIL import Image, ImageFilter
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RAW = os.path.join(ROOT, 'assets', 'raw'); OUT = os.path.join(ROOT, 'assets', 'ui', 'gpt'); os.makedirs(OUT, exist_ok=True)
KC = np.array([3, 249, 3], np.float32)

def key(im):
    """배경색과의 색 거리로 투명도. 경계의 초록 번짐만 제거."""
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    bg = np.median(np.concatenate([a[:4].reshape(-1, 3), a[-4:].reshape(-1, 3), a[:, :4].reshape(-1, 3), a[:, -4:].reshape(-1, 3)]), 0)
    d = np.sqrt(((a - bg) ** 2).sum(-1)); al = np.clip((d - 60) / 60, 0, 1)
    am = np.clip(al, .05, 1)[..., None]; fg = np.clip((a - (1 - am) * bg) / am, 0, 255); e = (al > 0) & (al < 1); o = a.copy(); o[e] = fg[e]
    mx = np.maximum(o[..., 0], o[..., 2]); sp = (o[..., 1] > mx + 25) & (al < 1); o[..., 1] = np.where(sp, mx + 25, o[..., 1])
    return Image.fromarray(np.dstack([np.clip(o, 0, 255), al * 255]).astype(np.uint8), 'RGBA')

def crop(im, pad=2):
    bb = im.getchannel('A').point(lambda v: 255 if v > 20 else 0).getbbox()
    return im.crop((max(0, bb[0] - pad), max(0, bb[1] - pad), min(im.width, bb[2] + pad), min(im.height, bb[3] + pad)))

def raw(n): return Image.open(os.path.join(RAW, f'ui_gpt_{n}.png'))
def save(im, name, size=None):
    if size: im = im.resize(size, Image.LANCZOS)
    im.save(os.path.join(OUT, name), 'WEBP', quality=90, method=6); print(name, im.size)

def mirror4(im):
    """왼쪽 위 1/4을 네 방향으로 뒤집어 완전 대칭"""
    w, h = im.size; q = im.crop((0, 0, (w + 1) // 2, (h + 1) // 2)); o = Image.new('RGBA', (w, h))
    o.paste(q, (0, 0)); o.paste(q.transpose(Image.FLIP_LEFT_RIGHT), (w - q.width, 0))
    o.paste(q.transpose(Image.FLIP_TOP_BOTTOM), (0, h - q.height)); o.paste(q.transpose(Image.ROTATE_180), (w - q.width, h - q.height)); return o

def mirrorx(im):
    w, h = im.size; q = im.crop((0, 0, (w + 1) // 2, h)); o = Image.new('RGBA', (w, h)); o.paste(q, (0, 0)); o.paste(q.transpose(Image.FLIP_LEFT_RIGHT), (w - q.width, 0)); return o

def clear_mid(im, c0, c1, src):
    """변 가운데 장식(c0~c1 구간)을 평범한 변(src 위치에서 복사)으로 덮음 — 늘려도 찌그러지지 않게"""
    w, h = im.size; a = np.array(im)
    # 위·아래 변: 열 src를 c0~c1에 복사 / 왼·오른 변: 행 src를 c0~c1에 복사
    band = int(min(w, h) * .14)
    for x in range(c0, c1): a[:band, x] = a[:band, src]; a[h - band:, x] = a[h - band:, src]
    for y in range(c0, c1): a[y, :band] = a[src, :band]; a[y, w - band:] = a[src, w - band:]
    return Image.fromarray(a)

# 1·2: 패널·상자 (가운데 장식 지우고 대칭)
for n, name in ((1, 'panel'), (2, 'box')):
    im = mirror4(crop(key(raw(n)), 0)); w = im.width
    im = clear_mid(im, int(w * .36), w - int(w * .36), int(w * .3)); save(im, f'{name}.webp', (512, 512))
# 3: 버튼 고리
save(mirror4(crop(key(raw(3)), 0)), 'ring.webp', (256, 256))
# 4: 공격 메달 → 가운데 돌판 비우고 바깥 고리만
im = crop(key(raw(4)), 0); a = np.array(im); h, w = a.shape[:2]; cy, cx = h / 2, w / 2
yy, xx = np.mgrid[:h, :w]; r = np.hypot(xx - cx, yy - cy); a[..., 3] = np.where(r < w * .305, 0, a[..., 3])
save(mirror4(Image.fromarray(a)), 'atk.webp', (320, 320))
# 5: 탐색 아이콘(지도·나침반)
save(crop(key(raw(5)), 4), 'auto.webp', (128, 128))
# 6: 육각 초상 + 레벨 판
save(mirrorx(crop(key(raw(6)), 0)), 'portrait.webp', (256, 256))

# ---------- 공통: 글자 지우기 ----------
def blank(im, area, thr=140, grow=5):
    """area(비율 x0,y0,x1,y1) 안의 밝은 글자 픽셀 범위를 찾아, 좌우 경계 색을 줄마다 선형으로 이어 메움"""
    a = np.array(im).astype(np.float32); h, w = a.shape[:2]
    X0, Y0, X1, Y1 = int(area[0] * w), int(area[1] * h), int(area[2] * w), int(area[3] * h)
    sub = a[Y0:Y1, X0:X1]; lum = sub[..., :3] @ np.array([.3, .59, .11]); sat = sub[..., :3].max(-1) - sub[..., :3].min(-1)
    ys, xs = np.where((lum > thr) & (sat < 80))
    if not len(xs): return im
    x0, x1 = max(X0, X0 + xs.min() - grow), min(X1, X0 + xs.max() + grow); y0, y1 = max(Y0, Y0 + ys.min() - grow), min(Y1, Y0 + ys.max() + grow)
    for y in range(y0, y1):
        L = a[y, x0 - 2:x0].mean(0); R = a[y, x1:x1 + 2].mean(0); t = np.linspace(0, 1, x1 - x0)[:, None]; a[y, x0:x1] = L * (1 - t) + R * t
    o = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)); bl = o.filter(ImageFilter.GaussianBlur(1.2))
    m = Image.new('L', o.size, 0); m.paste(255, (x0, y0, x1, y1)); o.paste(bl, (0, 0), m); return o

def comps(im):
    from scipy import ndimage
    a = np.array(im)[..., 3] > 40; lab, k = ndimage.label(ndimage.binary_dilation(a, iterations=3))
    bb = [(s[1].start, s[0].start, s[1].stop, s[0].stop) for s in ndimage.find_objects(lab)]
    bb = [b for b in bb if (b[2] - b[0]) * (b[3] - b[1]) > 800]; bb.sort(key=lambda b: (round(b[1] / 60), b[0])); return bb

def piece(src, b, pad=3):
    return src.crop((max(0, b[0] - pad), max(0, b[1] - pad), b[2] + pad, b[3] + pad))

# 7: 막대 3종 → 틀만(채움 칸을 빈 어두운 칸으로), 가운데를 늘릴 수 있게 메타 기록
s7 = key(raw(7)); a7 = np.array(s7); al = a7[..., 3] > 40
cnt = al.sum(1)
def cut_row(lo, hi): return lo + int(np.argmin(cnt[lo:hi]))
r1 = cut_row(250, 285); r2 = cut_row(455, 500)
meta = {}
for name, (ya, yb) in (('hp', (0, r1)), ('mp', (r1, r2)), ('xp', (r2, s7.height))):
    sub = s7.crop((0, ya, s7.width, yb)); sub = crop(sub, 1); A = np.array(sub).astype(np.float32); H, W = A.shape[:2]
    lum = A[..., :3] @ np.array([.3, .59, .11])
    # 빈 칸 열(오른쪽 90%) 기준으로 칸의 위아래 경계(검은 테두리 안쪽)
    ce = int(W * .9); col = lum[:, ce]; mid = H // 2
    t = mid
    while t > 0 and col[t] < 60: t -= 1
    b = mid
    while b < H - 1 and col[b] < 60: b += 1
    # 칸 시작(소켓 오른쪽 검은 테두리 다음) — 가운데 줄에서 왼쪽 18%부터 어두운 경계 찾기
    row = A[mid, :, :3]; x = int(W * .15)
    sat = row.max(1) - row.min(1)
    while x < W * .3 and not (lum[mid, x] < 15): x += 1
    while x < W * .3 and lum[mid, x] < 15: x += 1
    cx0 = x if name != 'xp' else hp_cx0
    if name == 'hp': hp_cx0 = cx0
    x = int(W * .9)
    while x < W - 1 and lum[mid, x] < 60: x += 1
    cx1 = x
    # 채움 → 빈 칸 색으로 (열 ce를 cx0~ce에 복사)
    for xx in range(cx0, ce): A[t + 1:b, xx] = A[t + 1:b, ce]
    out = Image.fromarray(A.astype(np.uint8)); k = 72 / H; save(out, f'bar_{name}.webp', (round(W * k), 72))
    meta[name] = {kk: round(v * k, 1) for kk, v in dict(w=W, h=H, cx0=cx0, cx1=cx1, cy0=t + 1, cy1=b, L=cx0 + 30, R=W - (cx1 - 30)).items()}
import json
open(os.path.join(OUT, 'bars.json'), 'w').write(json.dumps(meta)); print(meta)

# 8: 작은 장식 시트
s8 = key(raw(8)); B = comps(s8); assert len(B) == 29, len(B)
P = lambda i, pad=3: piece(s8, B[i], pad)
save(blank(P(0), (.22, .2, .78, .8)), 'key.webp', (96, 88))
save(blank(P(2), (.15, .2, .85, .8)), 'key_w.webp', (150, 72))
save(blank(P(5), (.32, .25, .68, .72)), 'badge.webp', (128, 108))
for i, nm in ((6, 'pl_hp'), (7, 'pl_mp'), (8, 'pl_gold'), (9, 'pl_stone'), (10, 'pl_key')):
    save(blank(P(i), ((.44 if nm == 'pl_gold' else .55), .22, .86, .78), thr=160), f'{nm}.webp', (192, 100))
save(blank(P(11), (.28, .3, .72, .75), thr=120), 'plaque.webp', (400, 138))
save(P(14), 'div_orn.webp', (480, 87)); save(P(15), 'div_thin.webp', (480, 48)); save(P(19), 'div_line.webp', (480, 40))
save(P(16), 'warn.webp', (48, 48)); save(P(17), 'info.webp', (48, 48)); save(P(18), 'lock.webp', (48, 48))
save(P(20), 'check.webp', (48, 48)); save(P(21), 'checkbox.webp', (48, 48))
for i, nm in zip(range(22, 27), ('r0', 'r1', 'r2', 'r3', 'r4')):
    save(blank(P(i), (.18, .2, .82, .8), thr=110), f'tag_{nm}.webp', (160, 68))
save(P(27), 'arr_l.webp', (48, 44)); save(P(28), 'arr_r.webp', (48, 44))
