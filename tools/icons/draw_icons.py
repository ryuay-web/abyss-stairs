"""스킬 아이콘 33종(32×32) → assets/icons/skills.png (가로 한 줄) + js/icons.js 순서표
사용: python3 tools/icons/draw_icons.py [미리보기.png]
나중에 그림 시트로 바꿀 때는 같은 순서(ORDER)로 32×32 칸을 채운 PNG로 덮어쓰면 된다.
"""
import math, random, sys
from pathlib import Path
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parent))
from kit import Pix, R, hx

FIRE = R('#4a0e04', '#8a240a', '#c8420f', '#ec6e1c', '#ffa634', '#ffd77a', '#fff6d6')
ICE = R('#0a2438', '#17507a', '#3189bb', '#62bde6', '#a2e2ff', '#e0f6ff', '#ffffff')
GOLD = R('#3a2206', '#7a4c10', '#b8801e', '#e8b440', '#ffd870', '#fff0b8', '#ffffff')
STEEL = R('#1c1a24', '#3a3746', '#5c5870', '#8a86a0', '#b8b4cc', '#e4e2f0', '#ffffff')
VOLT = R('#3a3006', '#7a6410', '#c8a81c', '#f0d838', '#fff27a', '#fffbd0', '#ffffff')
TOX = R('#10260a', '#1f4a12', '#33781e', '#55a82e', '#86d44a', '#c4f48a', '#effcd8')
VIO = R('#160a30', '#2e1a60', '#4c32a0', '#7a5ce0', '#a890ff', '#d6caff', '#ffffff')
SHADOW = R('#140a24', '#2a1848', '#48307a', '#6e52b0', '#9a80dc', '#c8b4f4', '#f0e8ff')
ROCK = R('#1a120e', '#33241c', '#50392c', '#6e5040', '#8e6c56', '#b08e74', '#d8bca0')
WIND = R('#0c2e24', '#1a5446', '#2e8670', '#4cb69a', '#82dcc2', '#c4f4e6', '#ffffff')
HOLY = R('#4a3a10', '#8a6e24', '#c8a440', '#ecd070', '#fff0a8', '#fffbe0', '#ffffff')
BLOOD = R('#2a040c', '#5a0a1c', '#92142e', '#c8243e', '#f04a62', '#ff94a6', '#ffe0e6')
MAG = R('#2a0620', '#5a1046', '#9a1e78', '#d83cac', '#ff70cc', '#ffb4e4', '#fff0fa')
BONE = R('#2a2418', '#5a5038', '#8a7e5c', '#b4a882', '#d8ceaa', '#f0ead2', '#ffffff')
PINK = R('#3a0a2c', '#6e1a56', '#a83a8a', '#e060bc', '#ff96dc', '#ffcff0', '#ffffff')
BLACK = R('#000000', '#06030c', '#0e0818', '#180e28')

ORDER = ['fireball', 'whirl', 'guard', 'toxic', 'nova', 'chain', 'dash', 'meteor', 'quake', 'gust', 'cyclone', 'prayer', 'smite',
         'bloodrite', 'voidrift', 'chaosbolt', 'rotfield', 'verdict', 'eruption', 'stormlane', 'steam', 'plasma', 'thunderspin',
         'toxicfire', 'icecage', 'bladestorm', 'cataclysm', 'awk_void', 'awk_chaos', 'awk_plague', 'awk_judge', 'awk_magma', 'awk_tempest']
D = {}
def icon(f): D[f.__name__.replace('i_', '')] = f; return f

def flame(P, cx, base, h, w, ramp, seed=1, tongues=3):
    rnd = random.Random(seed)
    for y in range(P.n):
        for x in range(P.n):
            t = (base-(y+.5))/h  # 0 아래 → 1 위
            if t < 0 or t > 1: continue
            ww = w*(1-t)**.8*(1+.25*math.sin(t*9+seed))
            off = math.sin(t*6+seed)*1.2*t
            d = abs(x+.5-cx-off)
            if d > ww/2: continue
            k = (1-d/(ww/2))*.6+(1-t)*.15+.25*(t < .5)
            P.set(x, y, ramp[max(0, min(len(ramp)-1, int(k*len(ramp))))])
    for i in range(tongues):
        tx = cx+rnd.uniform(-w*.4, w*.4); th = h*rnd.uniform(.4, .7)
        for y in range(int(base-h-th*.2), int(base-h*.4)):
            t = (base-h*.4-y)/max(1, th)
            if 0 < t < 1:
                for x in range(int(tx-1.2*(1-t)), int(tx+1.2*(1-t))+1): P.set(x, y, ramp[3+int(t*2) if 3+int(t*2) < len(ramp) else -1])

# ======================= 스킬 =======================
@icon
def i_fireball(P):
    rnd = random.Random(3)
    for i in range(80):
        t = rnd.random(); x = 6+t*14+rnd.uniform(-2.5, 2.5); y = 26-t*14+rnd.uniform(-2.5, 2.5); rr = 1.2+t*2.2
        for yy in range(int(y-rr), int(y+rr)+1):
            for xx in range(int(x-rr), int(x+rr)+1):
                if (xx-x)**2+(yy-y)**2 <= rr*rr: P.set(xx, yy, FIRE[min(6, 1+int(t*3))])
    P.disc(20.5, 11.5, 8.2, FIRE)
    for a in range(0, 360, 8):
        rr = 4.5+math.sin(math.radians(a*3))*.8
        if a % 32 < 16: P.set(20.5+math.cos(math.radians(a))*rr*.7, 11.5+math.sin(math.radians(a))*rr*.7, FIRE[5])
    for x, y in [(18, 8), (19, 8), (18, 9), (17, 9)]: P.set(x, y, FIRE[6])
    for x, y, c in [(28, 5, 5), (27, 18, 4), (12, 7, 4), (25, 22, 3), (8, 18, 4), (30, 11, 5)]: P.set(x, y, FIRE[c])
    P.outline('#260602')

@icon
def i_whirl(P):
    # 둥글게 휘두른 참격 궤적 + 가운데 검
    P.arc(16, 16, 11.5, 4.2, 200, 470, STEEL, taper=.85)
    P.arc(16, 16, 11.5, 1.2, 205, 300, R('#ffffff', '#ffffff'))
    P.line(9, 23, 21, 11, 2.6, STEEL)              # 칼날
    P.line(20, 12, 23, 9, 1.6, STEEL)               # 칼끝
    P.line(7, 21, 11, 25, 2.2, GOLD)                # 코등이
    P.line(8, 24, 5, 27, 2, R('#3a2010', '#6a4020', '#8a5a30'))  # 손잡이
    P.set(4, 28, GOLD[4]); P.set(5, 28, GOLD[3])
    P.outline('#16141e')
    for x, y in [(27, 7), (5, 9), (26, 26)]: P.sparkle(x, y, STEEL[6], STEEL[4])

@icon
def i_guard(P):
    # 연 모양 방패 + 가운데 푸른 보석 + 결계 호
    P.arc(16, 17, 14, 1.4, 200, 340, ICE[2:])
    P.arc(16, 17, 14, 1.4, 20, 160, ICE[2:])
    pts = [(7, 6), (25, 6), (25, 15), (16, 28), (7, 15)]
    P.poly(pts, STEEL)
    inner = [(9.5, 8.5), (22.5, 8.5), (22.5, 14.5), (16, 25), (9.5, 14.5)]
    P.poly(inner, R('#0c2a4a', '#123a66', '#1d5490', '#2a70b8'))
    P.disc(16, 14.5, 3.6, ICE)
    P.set(15, 13, ICE[6]); P.set(14, 13, ICE[5])
    for x in range(9, 23): P.set(x, 7, STEEL[6] if x < 16 else STEEL[5])
    P.outline('#0a0c18')

@icon
def i_toxic(P):
    # 소용돌이치는 독안개(반투명 띠) + 앞의 해골
    FOG = R('#12300a', '#1e4c12', '#2e6c1a', '#46922a', '#6cbc40', '#a4e070')
    for band, (cy, amp, ph) in enumerate([(9, 2.2, 0), (15, 2.6, 1.7), (21, 2.2, 3.1), (26, 1.6, .6)]):
        for x in range(1, 31):
            y = cy+math.sin(x*.42+ph)*amp
            for dy in range(-2, 3):
                k = 4-abs(dy)-(1 if band == 3 else 0)
                if (x+band) % 9 < 7: P.set(x, y+dy, FOG[max(0, min(5, k))])
    P.disc(16, 14, 6.2, BONE)
    P.poly([(12, 17), (20, 17), (19, 22), (13, 22)], BONE)
    for cx in (13.5, 18.5): P.disc(cx, 14, 1.9, R('#061004', '#0e2008'), rim=False)
    P.set(13, 14, TOX[5]); P.set(18, 14, TOX[5])
    P.set(16, 17, BONE[0]); P.set(15, 18, BONE[1]); P.set(17, 18, BONE[1])
    for x in (14, 16, 18): P.line(x, 19, x, 21.5, 1, BONE[1:3])
    P.outline('#0a1806')
    for x, y in [(4, 28), (9, 30), (24, 29), (28, 27)]: P.set(x, y, TOX[4]); P.set(x, y-1, TOX[2])

@icon
def i_nova(P):
    cx, cy = 15.5, 15.5
    for k in range(6):
        a = math.radians(k*60-90)
        for t in range(0, 140):
            d = t/10
            for w in (-1, 0, 1):
                if d > 13.5: continue
                width = 1.6 if d < 11 else .8
                if abs(w) > width: continue
                px = cx+math.cos(a)*d+math.cos(a+math.pi/2)*w*.55; py = cy+math.sin(a)*d+math.sin(a+math.pi/2)*w*.55
                P.set(px, py, ICE[(4 if w <= 0 else 2) if d > 3 else 5])
        for d0 in (5, 9):
            for sgn in (-1, 1):
                b = a+sgn*math.radians(50); bx, by = cx+math.cos(a)*d0, cy+math.sin(a)*d0
                for t in range(0, 40): P.set(bx+math.cos(b)*t/10, by+math.sin(b)*t/10, ICE[3 if sgn > 0 else 4])
        P.set(cx+math.cos(a)*13, cy+math.sin(a)*13, ICE[6])
    for y in range(32):
        for x in range(32):
            dx, dy = abs(x+.5-cx), abs(y+.5-cy)
            if dx+dy <= 4.2: P.set(x, y, ICE[6] if dx+dy < 1.6 else ICE[5] if x < cx else ICE[3])
    P.outline('#061826')
    for x, y in [(6, 6), (26, 25), (27, 7)]: P.sparkle(x, y, ICE[6], ICE[4])

@icon
def i_chain(P):
    # 번개 + 대각선으로 이어진 사슬 고리 4개
    bolt = [(21, 1), (12, 14), (18, 14), (10, 30), (26, 11), (19, 11), (26, 1)]
    P.poly(bolt, VOLT)
    for x, y in [(20, 3), (19, 4), (18, 6), (17, 8), (16, 10)]: P.set(x, y, VOLT[6])
    M = R('#1a1a26', '#363648', '#5a5a70', '#8c8ca4', '#c4c4d8', '#eeeef8')
    for k in range(4):
        cx, cy = 4+k*4.2, 27-k*4.2
        if k % 2 == 0: P.arc(cx, cy, 2.4, 1.5, 0, 360, M, squash=.55)
        else: P.arc(cx, cy, 1.6, 1.5, 0, 360, M, squash=1.6)
    P.outline('#141006')
    for x, y in [(28, 18), (6, 8), (28, 28)]: P.sparkle(x, y, VOLT[6], VOLT[3])

@icon
def i_dash(P):
    # 앞으로 몸을 던지는 두건 실루엣 + 뒤로 흩날리는 그림자 망토 + 단검
    for k, y0 in enumerate([10, 14, 18, 22]):
        L = 13-k*2
        for x in range(2, 2+L):
            P.set(x, y0+(x % 3 == 0), SHADOW[1+min(3, (x-2)*4//L)])
    P.poly([(8, 9), (20, 8), (24, 15), (21, 24), (9, 24), (13, 16)], SHADOW)   # 망토
    P.disc(21, 9, 4.2, SHADOW)                                                 # 두건
    P.poly([(19, 7), (25, 5), (24, 10)], SHADOW)
    P.set(23, 9, R('#ff6ab0')[0]); P.set(24, 9, R('#ffb0d8')[0])             # 눈빛
    P.line(23, 15, 29, 18, 2.2, SHADOW)                                         # 팔
    P.line(27, 18, 31, 21, 1.8, STEEL)                                          # 단검
    P.line(14, 24, 10, 29, 2.6, SHADOW); P.line(19, 24, 23, 29, 2.6, SHADOW)  # 다리
    P.outline('#08020e')

@icon
def i_meteor(P):
    rnd = random.Random(7)
    F = R('#6a1408', '#b03010', '#e85a1c', '#ff8a2a', '#ffc04a', '#fff0b0')
    for i in range(180):
        t = rnd.random()**.7; w = (1-t)*5+1
        x = 3+t*17+rnd.uniform(-w, w)*.5; y = 3+t*17+rnd.uniform(-w, w)*.5
        P.set(x+rnd.uniform(-w, w)*.6, y-rnd.uniform(-w, w)*.6, F[min(5, int(t*6))])
    P.disc(22, 22, 7.2, ROCK)
    for (x, y, r) in [(23, 24, 1.6), (20, 20, 1.1), (25, 19, .9)]:
        for yy in range(int(y-2), int(y+3)):
            for xx in range(int(x-2), int(x+3)):
                d = math.hypot(xx+.5-x, yy+.5-y)
                if d < r: P.set(xx, yy, ROCK[1])
                elif d < r+.8 and xx+yy > x+y: P.set(xx, yy, ROCK[4])
    for y in range(32):
        for x in range(32):
            if P.get(x, y)[:3] in [c[:3] for c in ROCK] and math.hypot(x+.5-22, y+.5-22) > 5.6 and x+y < 42:
                P.set(x, y, F[3] if (x+y) % 2 else F[4])
    P.outline('#140806')

@icon
def i_quake(P):
    # 갈라지는 땅(두 판) + 빛나는 균열 + 튀어오르는 돌
    P.poly([(1, 20), (15, 17), (13, 31), (1, 31)], ROCK)
    P.poly([(17, 17), (31, 20), (31, 31), (19, 31)], ROCK)
    crack = [(16, 17), (14, 21), (17, 24), (15, 28), (17, 31)]
    for (a, b), (c, d) in zip(crack, crack[1:]): P.line(a, b, c, d, 2.2, FIRE[3:])
    for x in range(2, 14): P.set(x, 20 - (x-1)//5, ROCK[6])
    for x in range(18, 31): P.set(x, 18+(x-17)//5, ROCK[5])
    for cx, cy, r in [(8, 10, 2.6), (22, 7, 2.2), (15, 4, 1.6), (27, 13, 1.8), (4, 15, 1.4)]: P.disc(cx, cy, r, ROCK)
    P.outline('#0c0806')
    for x, y in [(11, 13), (19, 12), (24, 11)]: P.set(x, y, ROCK[3])

@icon
def i_gust(P):
    # 세 갈래 바람 띠(끝이 말림) + 잎사귀
    P.arc(20, 9, 4, 2.4, 180, 470, WIND, taper=.3)
    P.line(3, 13, 20, 13, 2.4, WIND)
    P.arc(22, 19, 3.6, 2.2, 160, 430, WIND, taper=.3)
    P.line(1, 19.5, 19, 19.5, 2.2, WIND, taper=.0)
    P.arc(13, 25, 3, 2, 190, 450, WIND, taper=.3)
    P.line(4, 25, 13, 25, 2, WIND)
    for x, y in [(27, 26), (28, 25), (26, 27), (27, 27)]: P.set(x, y, R('#86d44a')[0])
    P.set(28, 26, R('#c4f48a')[0])
    P.outline('#06201a')

@icon
def i_cyclone(P):
    # 깔때기 회오리: 위 넓고 아래 좁게, 줄무늬 명암
    for y in range(3, 29):
        t = (y-3)/26
        cx = 16+math.sin(t*4.2)*2.5*t
        w = 13*(1-t)**1.1+1.5
        for x in range(32):
            d = (x+.5-cx)/w
            if abs(d) > 1: continue
            band = int((y+x*.35)/3) % 2
            k = (1-abs(d))*.7+(.3 if d < 0 else 0)
            i = int(k*5)+band
            P.set(x, y, WIND[max(0, min(6, i))])
    for cx, cy in [(5, 8), (27, 12), (8, 22), (24, 24)]:
        P.set(cx, cy, ROCK[3]); P.set(cx+1, cy, ROCK[4])
    P.outline('#06201a')

@icon
def i_prayer(P):
    # 후광 + 빛나는 성호 + 퍼지는 빛줄기
    for k in range(12):
        a = math.radians(k*30)
        for t in range(8, 15):
            if k % 2 == 0 or t < 12: P.dither(16+math.cos(a)*t, 17+math.sin(a)*t, HOLY[3])
    P.arc(16, 6, 6, 1.6, 0, 360, HOLY[2:], squash=.35)
    P.poly([(14, 9), (18, 9), (18, 14), (24, 14), (24, 18), (18, 18), (18, 28), (14, 28), (14, 18), (8, 18), (8, 14), (14, 14)], HOLY)
    for y in range(10, 27): P.set(15, y, HOLY[6])
    for x in range(9, 23): P.set(x, 15, HOLY[6])
    P.disc(16, 16, 2.2, R('#ffffff', '#ffffff'))
    P.outline('#2a200a')

@icon
def i_smite(P):
    # 하늘에서 내리꽂히는 빛의 검 + 충격
    for x in range(12, 20):
        for y in range(0, 8):
            if abs(x-15.5) < 3.5-y*.2: P.dither(x, y, HOLY[3])
    P.poly([(14.5, 1), (17.5, 1), (17.5, 17), (16, 21), (14.5, 17)], HOLY)
    P.line(16, 2, 16, 18, 1, R('#ffffff', '#ffffff'))
    P.line(10, 7, 22, 7, 2.4, GOLD)
    P.disc(16, 7, 1.5, R('#ff6a4a', '#ffb0a0'))
    P.arc(16, 25, 9, 1.6, 180, 360, HOLY[3:], squash=.35)
    P.arc(16, 25, 5, 1.4, 180, 360, HOLY[4:], squash=.35)
    for a in (200, 230, 310, 340):
        r = math.radians(a)
        P.line(16+math.cos(r)*6, 25+math.sin(r)*3, 16+math.cos(r)*12, 25+math.sin(r)*6, 1.2, HOLY[4:])
    P.outline('#2a200a')

@icon
def i_bloodrite(P):
    # 바닥 의식진(타원) + 큰 핏방울
    P.arc(16, 25, 12, 1.6, 0, 360, BLOOD[1:4], squash=.32)
    P.arc(16, 25, 7.5, 1.2, 0, 360, BLOOD[2:4], squash=.32)
    for k in range(5):
        a = math.radians(k*72-90); P.set(16+math.cos(a)*10, 25+math.sin(a)*3.2, BLOOD[5])
    # 핏방울: 위 뾰족 + 아래 둥글게
    P.disc(16, 15.5, 6.2, BLOOD)
    P.poly([(16, 2), (20.5, 12), (11.5, 12)], BLOOD)
    P.set(13, 13, BLOOD[6]); P.set(13, 14, BLOOD[6]); P.set(14, 12, BLOOD[5])
    P.outline('#16020a')
    for x, y in [(6, 10), (26, 8)]: P.set(x, y, BLOOD[4]); P.set(x, y+1, BLOOD[3])

@icon
def i_voidrift(P):
    # 지그재그 균열: 안은 별 박힌 어둠, 가장자리 보라 빛
    pts = [(17, 1), (21, 8), (18, 12), (23, 19), (17, 24), (19, 31), (13, 24), (16, 19), (10, 13), (15, 9), (12, 3)]
    P.poly(pts, VIO)
    inner = [(16.5, 4), (19, 8.5), (16, 12.5), (20.5, 19), (16.5, 22.5), (15, 19), (13, 13), (16, 9), (14.5, 5)]
    P.poly(inner, BLACK, flat=1)
    for x, y in [(16, 9), (17, 15), (15, 18), (18, 20), (16, 13)]: P.set(x, y, VIO[6] if (x+y) % 2 else VIO[4])
    P.outline('#0a0418')
    for x, y in [(6, 8), (26, 6), (25, 25), (7, 24)]: P.sparkle(x, y, VIO[6], VIO[3])

@icon
def i_chaosbolt(P):
    # 서로 꼬인 두 줄기(자홍·보라) + 화살촉
    for t in range(0, 220):
        u = t/220; x = 4+u*21; y = 28-u*21
        o = math.sin(u*14)*2.6*(1-u*.3)
        P.set(x+o*.7, y+o*.7, MAG[3+int(2*(1-u))]); P.set(x+o*.7+1, y+o*.7, MAG[2])
        P.set(x-o*.7, y-o*.7, VIO[3+int(2*(1-u))]); P.set(x-o*.7, y-o*.7+1, VIO[2])
    P.poly([(30, 1), (27, 10), (24.5, 7.5), (22, 5)], PINK)
    P.poly([(30, 1), (21, 4), (24, 7)], PINK)
    P.outline('#1e0418')
    for x, y in [(9, 12), (20, 25), (5, 18)]: P.sparkle(x, y, MAG[6], MAG[3])

@icon
def i_rotfield(P):
    # 썩은 땅 위 해골 + 피어오르는 독기
    P.poly([(0, 24), (32, 24), (32, 32), (0, 32)], R('#1a2410', '#2a3a18', '#3e5420'))
    for x in range(0, 32, 3): P.set(x, 24, TOX[4]); P.set(x+1, 23, TOX[3])
    P.disc(16, 14, 7.5, BONE)
    P.poly([(11, 18), (21, 18), (20, 24), (12, 24)], BONE)
    for (cx, cy) in [(13, 14), (19, 14)]: P.disc(cx, cy, 2.2, R('#0c0a06', '#1a160c'), rim=False)
    P.set(13, 14, TOX[5]); P.set(19, 14, TOX[5])
    P.set(16, 17, BONE[0]); P.set(15, 18, BONE[0]); P.set(17, 18, BONE[0])
    for x in (13, 15, 17, 19): P.line(x, 20, x, 23, 1, BONE[1:3])
    P.outline('#0e0a04')
    for x, y in [(5, 18), (6, 15), (26, 17), (27, 13), (24, 8), (8, 9)]: P.set(x, y, TOX[4])

@icon
def i_verdict(P):
    # 정의의 저울
    P.line(16, 4, 16, 26, 2.2, GOLD)
    P.line(5, 8, 27, 8, 2, GOLD)
    P.disc(16, 4, 2, GOLD)
    for cx, cy in [(6, 18), (26, 15)]:
        P.line(cx-4, cy, cx, 8.5, 1, GOLD[2:5]); P.line(cx+4, cy, cx, 8.5, 1, GOLD[2:5])
        P.arc(cx, cy, 5, 2.2, 0, 180, GOLD, squash=.5)
    P.poly([(10, 26), (22, 26), (24, 30), (8, 30)], GOLD)
    P.outline('#241404')

@icon
def i_eruption(P):
    # 화산 + 분출
    P.poly([(2, 30), (12, 13), (20, 13), (30, 30)], ROCK)
    P.poly([(12, 13), (20, 13), (18, 16), (14, 16)], FIRE)
    for y in range(14, 30):
        x = 16+math.sin(y*.7)*1.3+(y-14)*.25
        P.set(x, y, FIRE[3 if y % 3 else 4]); P.set(x+1, y, FIRE[2])
    flame(P, 16, 14, 12, 7, FIRE, seed=4)
    rnd = random.Random(2)
    for i in range(10):
        a = rnd.uniform(200, 340); d = rnd.uniform(8, 13)
        P.set(16+math.cos(math.radians(a))*d, 9+math.sin(math.radians(a))*d*.7, FIRE[rnd.randint(3, 5)])
    P.outline('#140604')

@icon
def i_stormlane(P):
    # 두 돌기둥 사이로 내리치는 번개 통로
    for x0 in (2, 25):
        P.poly([(x0, 4), (x0+5, 4), (x0+5, 30), (x0, 30)], STEEL)
        for y in range(6, 30, 5): P.line(x0, y, x0+5, y, 1, STEEL[1:2])
        P.poly([(x0-1, 2), (x0+6, 2), (x0+6, 5), (x0-1, 5)], STEEL)
    for k, x in enumerate((11, 16, 21)):
        pts = [(x, 3+k), (x-3, 11), (x+1, 13), (x-2, 21), (x+2, 23), (x, 30)]
        for (a, b), (c, d) in zip(pts, pts[1:]): P.line(a, b, c, d, 1.8 if k == 1 else 1.3, ICE[3:])
    P.outline('#081420')

# ======================= 연계 =======================
@icon
def i_steam(P):
    # 불(아래 왼쪽) + 얼음(아래 오른쪽)이 만나 증기 폭발
    for cx, cy, r in [(16, 12, 8), (8, 15, 5.5), (24, 15, 5.5), (12, 7, 4.5), (21, 6, 4.5)]:
        P.disc(cx, cy, r, STEEL[2:])
    flame(P, 9, 30, 9, 6, FIRE, seed=2)
    for cx, cy in [(23, 25), (26, 22), (21, 22)]:
        P.disc(cx, cy, 2.4, ICE)
    P.outline('#141824')

@icon
def i_plasma(P):
    # 빛나는 분홍 창 (대각선)
    for i in range(14):
        P.dither(28-i*.4+((i % 3)-1), 4+i*.3, PINK[3])
    P.line(4, 28, 21, 11, 2.4, R('#2a1a10', '#5a3a20', '#8a5a30', '#a8784a'))
    P.poly([(19, 9), (30, 2), (23, 13)], PINK)
    P.line(21, 9, 28, 4, 1, R('#ffffff', '#ffffff'))
    for a in range(0, 360, 45):
        r = math.radians(a); P.set(24+math.cos(r)*5, 8+math.sin(r)*5, PINK[4])
    P.line(18, 12, 21, 15, 2, GOLD)
    P.outline('#1e0616')

@icon
def i_thunderspin(P):
    # 소용돌이 + 가운데 번개
    for t in range(0, 300):
        u = t/300; a = u*math.pi*3.4; r = 2+u*11
        x = 16+math.cos(a)*r; y = 16+math.sin(a)*r
        P.set(x, y, VOLT[2+int(u*4)]); P.set(x+.6, y+.6, VOLT[1+int(u*3)])
    P.poly([(17, 9), (12, 17), (16, 17), (13, 24), (20, 14), (16, 14), (19, 9)], VOLT)
    P.set(16, 11, VOLT[6]); P.set(15, 13, VOLT[6])
    P.outline('#1a1404')

@icon
def i_toxicfire(P):
    # 녹색 불꽃 (독화)
    G = R('#0e2a06', '#245a0e', '#3e9018', '#6ac424', '#a6ee4a', '#dcff9a', '#f8fff0')
    flame(P, 16, 30, 26, 18, G, seed=5, tongues=4)
    P.disc(16, 22, 4, G[3:])
    P.outline('#081804')
    for x, y in [(5, 10), (27, 8), (25, 20)]: P.set(x, y, G[5])

@icon
def i_icecage(P):
    # 금속 우리 + 안에 갇힌 얼음 결정
    for y in (3, 27):
        P.poly([(3, y), (29, y), (29, y+3), (3, y+3)], STEEL)
    for x in (6, 11, 21, 26):
        P.line(x, 6, x, 27, 2, STEEL)
    P.poly([(16, 8), (21, 16), (16, 25), (11, 16)], ICE)
    P.line(16, 9, 16, 24, 1, R('#ffffff', '#ffffff'))
    P.line(16, 6, 16, 28, 2, STEEL)
    for x, y in [(13, 12), (19, 20)]: P.set(x, y, ICE[6])
    P.outline('#0a0c14')

@icon
def i_bladestorm(P):
    # 회전하는 여섯 칼날
    for k in range(6):
        a = math.radians(k*60+15)
        x0, y0 = 16+math.cos(a)*4, 16+math.sin(a)*4
        x1, y1 = 16+math.cos(a+.45)*14, 16+math.sin(a+.45)*14
        P.line(x0, y0, x1, y1, 2.6, STEEL, taper=.6)
    P.arc(16, 16, 9, 1, 0, 360, R('#ffd0e0', '#ffffff'))
    P.disc(16, 16, 3, GOLD)
    P.outline('#16101a')

@icon
def i_cataclysm(P):
    # 네 원소로 갈라진 구 + 터져 나가는 조각
    def q(x, y):
        return (0 if x < 16 else 1)+(0 if y < 16 else 2)
    ramps = [FIRE, ICE, VOLT, TOX]
    for k in range(4):
        P.disc(16+(k % 2*2-1)*.8, 16+(k//2*2-1)*.8, 9, ramps[k], mask=lambda x, y, k=k: q(x, y) == k)
    for x in range(32):
        P.set(x, 15, None); P.set(15, x, None)
    for i in range(32):
        P.p[15, i] = (0, 0, 0, 0); P.p[i, 15] = (0, 0, 0, 0)
    P.disc(15.5, 15.5, 2.5, R('#ffffff', '#ffffff'), rim=False)
    for (x, y), ramp in zip([(4, 4), (27, 4), (4, 27), (27, 27)], ramps): P.disc(x, y, 1.8, ramp)
    P.outline('#14100a')

# ======================= 히든 계열 각성기 =======================
@icon
def i_awk_void(P):
    # 블랙홀: 강착 원반 + 검은 중심
    P.arc(16, 16, 12, 3, 0, 360, VIO, squash=.38)
    P.disc(16, 16, 7.5, VIO[2:])
    P.disc(16, 16, 5.8, BLACK, rim=False)
    P.arc(16, 16, 12, 3, 180, 360, VIO, squash=.38)
    for x in range(4, 28): P.set(x, 16, VIO[5] if abs(x-16) > 6 else None)
    P.outline('#060210')
    for x, y in [(5, 5), (27, 26), (26, 6)]: P.sparkle(x, y, VIO[6], VIO[3])

@icon
def i_awk_chaos(P):
    # 여덟 갈래 혼돈의 별 (색이 섞임)
    for k in range(8):
        a = math.radians(k*45+10); L = 14 if k % 2 == 0 else 9
        ramp = [MAG, VIO, VOLT, MAG, VIO, MAG, VOLT, VIO][k]
        P.line(16, 16, 16+math.cos(a)*L, 16+math.sin(a)*L, 3.2, ramp, taper=.9)
    P.disc(16, 16, 4.6, PINK)
    P.disc(16, 16, 2, R('#ffffff', '#ffffff'), rim=False)
    P.outline('#1a0414')

@icon
def i_awk_plague(P):
    # 역병 의사 가면 (긴 부리) + 독기
    LEA = R('#14100c', '#2a2218', '#463a28', '#64543a', '#86744e', '#a8946a')
    P.disc(13, 12, 8.5, LEA)
    P.poly([(14, 14), (29, 24), (27, 27), (12, 20)], LEA)
    for (cx, cy) in [(10, 11), (16, 10)]:
        P.disc(cx, cy, 2.6, R('#0a1406', '#1a3a10', '#3e7a20', '#86d44a', '#c4f48a'))
    P.line(5, 6, 21, 4, 1.6, LEA[3:])
    P.outline('#080604')
    for x, y in [(4, 24), (7, 27), (20, 29), (3, 19)]: P.set(x, y, TOX[4]); P.set(x+1, y-1, TOX[3])

@icon
def i_awk_judge(P):
    # 빛살 원판 + 가운데 심판의 눈
    for k in range(16):
        a = math.radians(k*22.5); L = 15 if k % 2 == 0 else 11
        P.line(16+math.cos(a)*7, 16+math.sin(a)*7, 16+math.cos(a)*L, 16+math.sin(a)*L, 2 if k % 2 == 0 else 1.4, GOLD, taper=.8)
    P.disc(16, 16, 8, GOLD)
    P.disc(16, 16, 5, R('#fff8e0', '#fffbf0'), squash=.55, rim=False)
    P.disc(16, 16, 2.4, R('#2a1a04', '#5a3a08'), rim=False)
    P.set(15, 15, R('#ffffff')[0])
    P.outline('#241404')

@icon
def i_awk_magma(P):
    # 끓는 용암 웅덩이 + 솟는 기둥
    P.disc(16, 24, 13, ROCK, squash=.42)
    P.disc(16, 24, 10.5, FIRE, squash=.36)
    for x, y in [(10, 24), (21, 23), (15, 26), (19, 25)]: P.disc(x, y, 1.4, FIRE[4:])
    flame(P, 16, 23, 20, 7, FIRE, seed=7, tongues=2)
    rnd = random.Random(5)
    for i in range(8): P.set(16+rnd.uniform(-9, 9), 6+rnd.uniform(-3, 8), FIRE[rnd.randint(3, 6)])
    P.outline('#120402')

@icon
def i_awk_tempest(P):
    # 태풍의 눈: 나선 팔 3개 + 고요한 중심
    for arm in range(3):
        for t in range(0, 240):
            u = t/240; a = arm*2.094+u*math.pi*2.2; r = 3.5+u*11.5
            w = 2.6*(1-u*.6)
            for s in (-.5, 0, .5):
                P.set(16+math.cos(a)*(r+s*w), 16+math.sin(a)*(r+s*w), ICE[min(6, 2+int((1-u)*4)+(1 if s < 0 else 0))])
    P.disc(16, 16, 3.2, ICE[4:])
    P.disc(16, 16, 1.6, R('#ffffff', '#ffffff'), rim=False)
    P.outline('#081420')

def build(prev=None):
    import draw_icons_hi; draw_icons_hi.register(D)
    sheet = Image.new('RGBA', (32*len(ORDER), 32), (0, 0, 0, 0))
    for i, k in enumerate(ORDER):
        P = Pix(); D[k](P); sheet.paste(P.im, (i*32, 0))
    root = Path(__file__).resolve().parent.parent.parent
    (root/'assets/icons').mkdir(parents=True, exist_ok=True)
    sheet.save(root/'assets/icons/skills.png')
    if prev:
        S = 4; cols = 9; rows = (len(ORDER)+cols-1)//cols
        pv = Image.new('RGBA', (cols*(32*S+16), rows*(32*S+16)), (14, 12, 16, 255))
        for i in range(len(ORDER)):
            ic = sheet.crop((i*32, 0, i*32+32, 32)).resize((32*S, 32*S), Image.NEAREST)
            pv.paste(ic, ((i % cols)*(32*S+16)+8, (i//cols)*(32*S+16)+8), ic)
        pv.save(prev)
    return sheet

if __name__ == '__main__':
    build(sys.argv[1] if len(sys.argv) > 1 else None)
    print('icons', len(ORDER))
