"""32×32 도트 아이콘 그리기 도구 (tools/icons/draw_icons.py에서 사용)
- 색 단계(ramp): 어두움 → 밝음 목록. 빛은 왼쪽 위에서 온다.
- 마지막에 outline(외곽선)과 rim(왼쪽 위 밝은 테두리)으로 정리한다.
"""
import math, random
from PIL import Image

def hx(c, a=255):
    c = c.lstrip('#'); return (int(c[0:2], 16), int(c[2:4], 16), int(c[4:6], 16), a)

def R(*cols):
    return [hx(c) for c in cols]

LIGHT = (-.62, -.78)

class Pix:
    def __init__(s, n=32):
        s.n = n; s.im = Image.new('RGBA', (n, n), (0, 0, 0, 0)); s.p = s.im.load()
    def set(s, x, y, c):
        x, y = int(x), int(y)
        if 0 <= x < s.n and 0 <= y < s.n and c is not None: s.p[x, y] = c
    def get(s, x, y):
        return s.p[x, y] if 0 <= x < s.n and 0 <= y < s.n else (0, 0, 0, 0)
    def filled(s, x, y):
        return s.get(x, y)[3] > 0

    # ---------- 도형 ----------
    def disc(s, cx, cy, r, ramp, squash=1.0, light=LIGHT, rim=True, mask=None):
        lx, ly = light
        for y in range(s.n):
            for x in range(s.n):
                dx, dy = (x+.5-cx)/r, (y+.5-cy)/(r*squash)
                d = dx*dx+dy*dy
                if d > 1: continue
                if mask and not mask(x, y): continue
                z = math.sqrt(1-d)
                l = max(0, min(1, -(dx*lx+dy*ly)*.75+z*.5))
                i = min(len(ramp)-1, int(l*len(ramp)))
                if rim and d > .72 and dx*lx+dy*ly > .35: i = max(i, min(2, len(ramp)-1))
                s.set(x, y, ramp[i])

    def poly(s, pts, ramp, light=LIGHT, flat=None):
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
        lx, ly = light; span = max(1, (x1-x0)*abs(lx)+(y1-y0)*abs(ly))
        for y in range(int(y0), int(y1)+1):
            for x in range(int(x0), int(x1)+1):
                if not inside(pts, x+.5, y+.5): continue
                if flat is not None: s.set(x, y, ramp[flat]); continue
                t = ((x-x0)*-lx+(y-y0)*-ly)/span  # 0 = 빛쪽
                i = max(0, min(len(ramp)-1, int((1-t)*len(ramp))))
                s.set(x, y, ramp[i])

    def line(s, x0, y0, x1, y1, w, ramp, taper=0.0, cap=True):
        """두께 w, 가운데 밝고 가장자리 어두움. taper: 끝으로 갈수록 가늘어짐(0~1)"""
        L = max(1e-6, math.hypot(x1-x0, y1-y0)); ux, uy = (x1-x0)/L, (y1-y0)/L
        for y in range(s.n):
            for x in range(s.n):
                px, py = x+.5-x0, y+.5-y0
                t = (px*ux+py*uy)/L
                if t < (-.5/L if cap else 0) or t > 1+(.5/L if cap else 0): continue
                d = abs(px*-uy+py*ux)
                ww = w*(1-taper*max(0, min(1, t)))/2
                if d > ww: continue
                side = (px*-uy+py*ux)
                k = 1-d/max(.01, ww)
                if side*(-uy*LIGHT[0]+ux*LIGHT[1]) < 0: k = min(1, k+.25)
                i = max(0, min(len(ramp)-1, int(k*len(ramp))))
                s.set(x, y, ramp[i])

    def polyline(s, pts, w, ramp, taper=0.0):
        for (a, b), (c, d) in zip(pts, pts[1:]): s.line(a, b, c, d, w, ramp, 0)

    def arc(s, cx, cy, r, w, a0, a1, ramp, taper=0.0, squash=1.0):
        """각도(도) a0→a1, 두께 w. 끝으로 갈수록 가늘게 가능"""
        for y in range(s.n):
            for x in range(s.n):
                dx, dy = x+.5-cx, (y+.5-cy)/squash
                d = math.hypot(dx, dy); ang = math.degrees(math.atan2(dy, dx))
                t = angfrac(ang, a0, a1)
                if t is None: continue
                ww = w*(1-taper*t)/2
                if abs(d-r) > ww: continue
                k = 1-abs(d-r)/max(.01, ww)
                if d < r: k = min(1, k+.2)
                i = max(0, min(len(ramp)-1, int(k*len(ramp)*.99+.0)))
                s.set(x, y, ramp[i])

    # ---------- 마무리 ----------
    def outline(s, col, skip=(), mix=.55):
        """선택 외곽선: 빈 칸 중 그림에 닿은 곳을 '닿은 부위 색을 어둡게 한 색'으로 칠한다(검정 일색 X).
        col은 가장 어두운 기준색 — 이웃 색과 mix 비율로 섞는다. 아래·오른쪽(그늘 쪽)은 더 어둡게."""
        base = hx(col) if isinstance(col, str) else col
        out = []
        for y in range(s.n):
            for x in range(s.n):
                if s.filled(x, y): continue
                nb = [(a, b) for a, b in ((x+1, y), (x-1, y), (x, y+1), (x, y-1)) if s.filled(a, b) and s.get(a, b)[:3] not in skip and s.get(a, b)[3] == 255]
                if not nb: continue
                cs = [s.get(a, b) for a, b in nb]
                r = sum(c[0] for c in cs)/len(cs); g = sum(c[1] for c in cs)/len(cs); b_ = sum(c[2] for c in cs)/len(cs)
                shade = mix+(.15 if any(a < x or b < y for a, b in nb) else 0)   # 그림이 왼쪽·위에 있으면 = 그늘 쪽 외곽
                k = min(.9, shade)
                out.append((x, y, (int(r*(1-k)*.55+base[0]*k), int(g*(1-k)*.55+base[1]*k), int(b_*(1-k)*.55+base[2]*k), 255)))
        for x, y, c in out: s.p[x, y] = c

    def rim(s, col, edge_col=None):
        """채워진 칸 중 왼쪽·위가 외곽선/빈칸이면 밝은 테두리"""
        col = hx(col) if isinstance(col, str) else col
        ed = hx(edge_col)[:3] if isinstance(edge_col, str) else None
        pts = []
        for y in range(s.n):
            for x in range(s.n):
                c = s.get(x, y)
                if not c[3] or (ed and c[:3] == ed): continue
                for a, b in ((x-1, y), (x, y-1)):
                    n = s.get(a, b)
                    if not n[3] or (ed and n[:3] == ed):
                        pts.append((x, y)); break
        for x, y in pts: s.p[x, y] = col

    def sparkle(s, x, y, c1, c2):
        s.set(x, y, c1)
        for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)): s.set(x+a, y+b, c2)

    def dither(s, x, y, c):
        if (x+y) % 2 == 0: s.set(x, y, c)

def inside(pts, x, y):
    c = False; n = len(pts)
    for i in range(n):
        x1, y1 = pts[i]; x2, y2 = pts[(i+1) % n]
        if (y1 > y) != (y2 > y) and x < (x2-x1)*(y-y1)/(y2-y1+1e-9)+x1: c = not c
    return c

def angfrac(a, a0, a1):
    """a가 a0→a1(반시계 증가) 구간 안이면 0~1 위치"""
    span = (a1-a0) % 360 or 360
    d = (a-a0) % 360
    return d/span if d <= span else None

# ---------- 상위 등급용 ----------
def aura(P, col, r=2.6, a0=120):
    """(쓰지 않음) 기운은 게임 안 테두리 빛(CSS)으로 처리한다 — 그림에 넣으면 어두운 바탕에서 탁한 띠가 된다"""
    return
    col = hx(col) if isinstance(col, str) else col
    pts = [(x, y) for y in range(P.n) for x in range(P.n) if P.filled(x, y)]
    S = set(pts); out = {}
    R = int(math.ceil(r))
    for y in range(P.n):
        for x in range(P.n):
            if (x, y) in S: continue
            best = 99
            for dy in range(-R, R+1):
                for dx in range(-R, R+1):
                    if (x+dx, y+dy) in S: best = min(best, math.hypot(dx, dy))
            if best <= r:
                a = int(a0*(1-(best-1)/r))
                if a > 8 and (best < 1.6 or (x+y) % 2 == 0 or best < 2.2): out[(x, y)] = a
    for (x, y), a in out.items(): P.p[x, y] = col[:3]+(max(0, min(255, a)),)

def speck(P, ramp, prob, seed=1, keep=None):
    """채워진 칸 일부를 한 단계 밝게/어둡게 → 질감"""
    rnd = random.Random(seed); idx = {c[:3]: i for i, c in enumerate(ramp)}
    for y in range(P.n):
        for x in range(P.n):
            c = P.get(x, y)
            if c[:3] in idx and rnd.random() < prob:
                i = idx[c[:3]]+rnd.choice((-1, 1))
                if 0 <= i < len(ramp): P.p[x, y] = ramp[i]
