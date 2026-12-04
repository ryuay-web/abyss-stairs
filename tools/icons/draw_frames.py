"""스킬 아이콘 등급 테두리 (44×44, 안쪽 32×32 아이콘 자리 6..37) → assets/icons/frames.png
칸 순서: 일반 · 희귀 · 영웅 · 전설 · 연계(덧그림) · 히든(덧그림) · 신화(각성기 원형)
덧그림은 장식만 있고 나머지는 투명 — 등급 테두리 위에 겹쳐 쓴다.
"""
import math, sys
from pathlib import Path
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parent))
from kit import Pix, hx

# ---------------- 도트 테두리 (44×44, 안쪽 32×32는 6..37) ----------------
def frame(kind, overlay=False):
    N = 44; F = Pix(N)
    th = {'common': dict(m=['#1e1b24', '#3e3946', '#6d6678', '#9a93a8'], bg=['#0c0b10', '#15131b'], w=2),
          'rare': dict(m=['#0a2240', '#1f5a96', '#4fa3ff', '#bfe0ff'], bg=['#08101c', '#0f1b2e'], w=3),
          'epic': dict(m=['#220a3c', '#5a2a96', '#b86cff', '#ecd8ff'], bg=['#100818', '#1a0f2c'], w=3),
          'legend': dict(m=['#3a1e06', '#9a6414', '#ffb43a', '#fff2c0'], bg=['#160d06', '#24170a'], w=4),
          'combo': dict(m=['#2e220c', '#8a6a30', '#e2c48a', '#fff6e0'], bg=['#120d08', '#1e160d'], w=3),
          'hidden': dict(m=['#18102a', '#4a3a66', '#a890cc', '#efe6ff'], bg=['#0c0812', '#160e22'], w=3)}[kind]
    M = [hx(c) for c in th['m']]; B = [hx(c) for c in th['bg']]; w = th['w']
    o0, o1 = 6-w, 37+w  # 테두리 바깥선 좌표
    if not overlay:
     # 배경판: 가운데 밝은 원형 + 바둑 디더
     for y in range(6, 38):
        for x in range(6, 38):
            d = math.hypot(x-21.5, y-19.5)/18
            F.set(x, y, B[1] if d < .55 or (d < .8 and (x+y) % 2 == 0) else B[0])
    def put(pts, c):
        for x, y in pts: F.set(x, y, c)
    # 베벨 테두리
    for y in (range(o0, o1+1) if not overlay else []):
        for x in range(o0, o1+1):
            if 6 <= x <= 37 and 6 <= y <= 37: continue
            e = min(x-o0, y-o0, o1-x, o1-y)
            top = (y-o0) <= (o1-x) and (y-o0) <= (o1-y) and (y-o0) == e or (x-o0) == e and (x-o0) <= (o1-y)
            if e == 0: c = M[0]
            elif e == w-1: c = M[0]
            else: c = M[3] if top and e == 1 else M[2] if top else M[1]
            if w == 2: c = M[0] if e == 0 else (M[2] if top else M[1])
            F.set(x, y, c)
    cs = [(o0, o0, 1, 1), (o1, o0, -1, 1), (o0, o1, 1, -1), (o1, o1, -1, -1)]
    if kind == 'common':
        for x0, y0, sx, sy in cs: put([(x0+sx, y0+sy)], M[3])
    if kind == 'rare':  # 모서리 보석 5×5
        for x0, y0, sx, sy in cs:
            cx, cy = x0+sx*1, y0+sy*1
            for a in range(-2, 3):
                for b in range(-2, 3):
                    if abs(a)+abs(b) <= 2: F.set(cx+a, cy+b, M[0] if abs(a)+abs(b) == 2 else M[3] if (a, b) == (-1, -1) or (a, b) == (0, -1) else M[2])
    if kind in ('epic', 'legend'):  # 바깥으로 튀어나온 꺾쇠
        L = 9 if kind == 'epic' else 12; t = 2
        for x0, y0, sx, sy in cs:
            bx, by = x0-sx*2, y0-sy*2
            for i in range(L):
                for k in range(t):
                    put([(bx+sx*i, by+sy*k), (bx+sx*k, by+sy*i)], M[2] if k == 0 else M[1])
            put([(bx+sx*(L-1), by), (bx, by+sy*(L-1))], M[3])
            put([(bx, by), (bx+sx, by), (bx, by+sy)], M[3])
            if kind == 'legend':  # 꺾쇠 안쪽 잎 장식
                for a, b in [(3, 3), (4, 3), (3, 4), (5, 4), (4, 5), (5, 5)]: F.set(bx+sx*a, by+sy*b, M[2] if (a+b) % 2 else M[3])
        if kind == 'legend':  # 위 큰 보석, 아래 작은 보석
            gx = 21
            for a in range(-3, 5):
                for b in range(-3, 4):
                    if abs(a-.5)+abs(b) <= 3.5:
                        c = M[0] if abs(a-.5)+abs(b) > 2.6 else hx('#ff5a3a') if b >= 0 else hx('#ffb0a0')
                        F.set(gx+a, 2+b, c)
            F.set(gx, 1, hx('#ffffff'))
            for a in range(-1, 3):
                for b in range(-1, 2):
                    if abs(a-.5)+abs(b) <= 1.6: F.set(gx+a, 41+b, M[3] if b < 0 else M[2])
    if kind == 'combo':  # 좌우 사슬 고리 3개
        for xc in (o0+1, o1-1):
            for k in range(3):
                cy = 15+k*7
                for a in range(-2, 3):
                    for b in range(-3, 4):
                        ring = (abs(a) == 2 and abs(b) <= 2) or (abs(b) == 3 and abs(a) <= 1)
                        if ring: F.set(xc+a, cy+b, M[3] if b < 0 else M[2])
                F.set(xc, cy, M[0])
    if kind == 'hidden':  # 네 변 가운데 룬 + 바깥 점선
        rune = [(0, 0), (0, 1), (0, 2), (0, 3), (1, 1), (2, 0), (2, 2), (2, 3), (1, 3)]
        for ox, oy in [(20, 0), (20, 40), (0, 20), (40, 20)]:
            for a, b in rune: F.set(ox+a, oy+b, M[3])
        for i in range(0, N, 3):
            for p in [(i, 0), (i, N-1), (0, i), (N-1, i)]:
                if F.get(*p)[3] == 0: F.set(*p, M[2])
    return F


def myth():
    """신화(각성기) 원형 테두리 44×44: 금 고리(왼쪽 위 밝게) 안쪽 보라 띠 + 8방향 보석(붉은·보라 번갈아)"""
    N = 44; F = Pix(N); C = 22.0
    G = [hx(x) for x in ['#1a0e02', '#5a3608', '#9a6414', '#dca22a', '#ffd870', '#fff2c0', '#ffffff']]
    Vt = [hx(x) for x in ['#1a0c36', '#40208a', '#7e58e6', '#c4b0ff']]
    for y in range(N):
        for x in range(N):
            dx, dy = x+.5-C, y+.5-C; d = math.hypot(dx, dy)
            if 15.6 <= d < 21.6:
                l = -(dx*-.62+dy*-.78)/max(d, 1)   # 빛 방향과의 정렬 (-1~1)
                if d < 16.4 or d >= 20.8: F.set(x, y, hx('#08040e'))
                elif d < 17.6: F.set(x, y, Vt[min(3, max(0, int((l+1)*1.6)+((x+y) % 2 == 0 and l > .3)))])
                else:
                    k = int((l+1)/2*5.99)+(1 if 18.4 < d < 19.4 else 0)
                    F.set(x, y, G[max(1, min(6, k))])
    for i in range(8):
        a = math.radians(i*45-90); gx, gy = C+math.cos(a)*19.2, C+math.sin(a)*19.2
        col = hx('#ff4a3a') if i % 2 == 0 else hx('#a888ff'); hi = hx('#ffd0c0') if i % 2 == 0 else hx('#ece4ff')
        for ddx in range(-2, 3):
            for ddy in range(-2, 3):
                m = abs(ddx)+abs(ddy)
                if m <= 2:
                    F.set(gx-.5+ddx, gy-.5+ddy, hx('#08040e') if m == 2 else (hi if (ddx, ddy) in ((-1, 0), (0, -1)) else col))
    return F

def build():
    root = Path(__file__).resolve().parent.parent.parent
    kinds = [('common', False), ('rare', False), ('epic', False), ('legend', False), ('combo', True), ('hidden', True)]
    sheet = Image.new('RGBA', (44*(len(kinds)+1), 44), (0, 0, 0, 0))
    for i, (k, ov) in enumerate(kinds):
        sheet.paste(frame(k, ov).im, (i*44, 0))
    sheet.paste(myth().im, (len(kinds)*44, 0))
    (root/'assets/icons').mkdir(parents=True, exist_ok=True)
    sheet.save(root/'assets/icons/frames.png')
    return sheet

if __name__ == '__main__' and False:
    build()

# ---------------- 카드 테두리 (border-image용 48×48, 모서리 14칸) ----------------
CARD = {'common': ['#1a1720', '#3a3542', '#625b6e', '#8e87a0', '#bab4c8'],
        'rare': ['#081a30', '#163e6a', '#2e6eb0', '#4fa3ff', '#b8dcff'],
        'epic': ['#1c0832', '#40186e', '#6e34b0', '#b86cff', '#e8d4ff'],
        'legend': ['#2e1804', '#6e440c', '#b8801e', '#ffb43a', '#fff0c0']}
def card_frame(kind):
    N = 48; F = Pix(N); M = [hx(c) for c in CARD[kind]]
    w = {'common': 3, 'rare': 4, 'epic': 4, 'legend': 5}[kind]
    o0, o1 = 4, N-5
    for y in range(o0, o1+1):
        for x in range(o0, o1+1):
            e = min(x-o0, y-o0, o1-x, o1-y)
            if e >= w: continue
            top = (y-o0 == e and y-o0 <= o1-x) or (x-o0 == e and x-o0 <= o1-y)
            c = M[0] if e in (0, w-1) else (M[4] if top and e == 1 else M[3] if top else M[2])
            F.set(x, y, c)
    cs = [(o0, o0, 1, 1), (o1, o0, -1, 1), (o0, o1, 1, -1), (o1, o1, -1, -1)]
    def put(x, y, c): F.set(x, y, c)
    if kind == 'common':
        for x0, y0, sx, sy in cs:
            put(x0+sx, y0+sy, M[4]); put(x0+sx*2, y0+sy, M[3])
    if kind == 'rare':
        for x0, y0, sx, sy in cs:
            for a in range(-2, 3):
                for b in range(-2, 3):
                    if abs(a)+abs(b) <= 2: put(x0+sx+a, y0+sy+b, M[0] if abs(a)+abs(b) == 2 else (M[4] if a+b < 0 else M[3]))
    if kind in ('epic', 'legend'):
        L = 11 if kind == 'epic' else 13
        for x0, y0, sx, sy in cs:
            bx, by = x0-sx*3, y0-sy*3
            for i in range(L):
                for k in range(2):
                    put(bx+sx*i, by+sy*k, M[3] if k == 0 else M[2]); put(bx+sx*k, by+sy*i, M[3] if k == 0 else M[2])
            put(bx, by, M[4]); put(bx+sx*(L-1), by, M[4]); put(bx, by+sy*(L-1), M[4])
            for a, b in ([(3, 3), (4, 3), (3, 4)] if kind == 'epic' else [(3, 3), (4, 3), (3, 4), (5, 4), (4, 5), (5, 5), (6, 5), (5, 6)]):
                put(bx+sx*a, by+sy*b, M[4] if (a+b) % 2 else M[3])
            if kind == 'legend':
                for a in range(-1, 2):
                    for b in range(-1, 2):
                        if abs(a)+abs(b) <= 1: put(bx+sx*2+a, by+sy*2+b, hx('#ff5a3a') if (a, b) != (0, -1) else hx('#ffc0b0'))
    return F

# ---------------- 분류 배지 12×12: 강화(방패) · 효과(불꽃 별) · 시너지(고리 둘) · 연계(사슬) ----------------
BADGE = {
 'stat': ["....oooo....", "..oo3443oo..", ".o34444443o.", ".o34444433o.", ".o3444443 o.", ".o34444332o.", "..o344332o..",
          "..o334322o..", "...o3322o...", "....o32o....", ".....oo.....", "............"],
 'effect': [".....oo.....", ".....o4o....", "..o..o4o..o.", "...o.o44oo..", "....o4444o..", "oooo444443oo", ".oo344443o..",
            "...o3443o...", "..o.o34o.o..", ".o..o3o...o.", ".....oo.....", "............"],
 'synergy': ["............", "..ooo..ooo..", ".o443oo344o.", "o4o.o44o.o3o", "o4o.o44o.o3o", "o3o.o33o.o2o", ".o332oo233o.",
             "..ooo..ooo..", "............", "............", "............", "............"],
}
BADGE_COL = {'stat': ['#1a1408', '#6a5a3a', '#a8946a', '#d8c8a0', '#fff4dc'], 'effect': ['#200a04', '#8a3a10', '#d8742a', '#ffb050', '#fff0b0'],
             'synergy': ['#081a14', '#1e5a48', '#3a9a7a', '#6cd8b0', '#d0fff0']}
def badges():
    im = Image.new('RGBA', (12*3, 12), (0, 0, 0, 0)); p = im.load()
    for i, k in enumerate(['stat', 'effect', 'synergy']):
        C = [hx(c) for c in BADGE_COL[k]]
        for y, row in enumerate(BADGE[k]):
            for x, ch in enumerate(row[:12]):
                if ch == 'o': p[i*12+x, y] = C[0]
                elif ch.isdigit(): p[i*12+x, y] = C[min(4, int(ch))]
    return im

def build_cards():
    root = Path(__file__).resolve().parent.parent.parent
    for k in CARD: card_frame(k).im.save(root/f'assets/icons/card_{k}.png')
    badges().save(root/'assets/icons/badges.png')

if __name__ == '__main__':
    build(); build_cards(); print('frames ok')
