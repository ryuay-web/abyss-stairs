"""전설·히든·각성(신화급) 아이콘 + 다시 그린 일반 3종 — draw_icons.py의 같은 이름을 덮어쓴다.
상위 등급 규칙: 9단 명암 · 아이콘 바깥 반투명 기운(aura) · 질감(speck) · 보조색 · 칸을 꽉 채우는 구도."""
import math, random
from kit import Pix, R, hx, aura, speck

F9 = R('#2a0602', '#5a1206', '#8e220a', '#c23c10', '#e8601a', '#ff8e2c', '#ffbe4e', '#ffe48e', '#fff8dc')
V9 = R('#08021a', '#160634', '#28105a', '#40208a', '#5c38bc', '#7e58e6', '#a888ff', '#d2c2ff', '#f4eeff')
G9 = R('#241404', '#4a2a06', '#7a4a0e', '#ae7418', '#dca22a', '#f6c640', '#ffe07a', '#fff2c0', '#ffffff')
I9 = R('#04121e', '#0a2638', '#134262', '#1e6690', '#318fbe', '#56b8e2', '#8cd8f6', '#c8f0ff', '#ffffff')
T9 = R('#060e04', '#0e2208', '#1a3a0e', '#2a5a16', '#3e7e1e', '#5aa42a', '#82c840', '#b4e86e', '#e4fcb8')
M9 = R('#1c0418', '#3e0a34', '#6a1458', '#9c2486', '#d03cb6', '#f264d4', '#ff98e6', '#ffcaf2', '#fff2fc')
RK9 = R('#0e0806', '#1e1410', '#30221a', '#463428', '#5e4838', '#7a604c', '#987c64', '#b89c82', '#d8c2a8')
BN9 = R('#1a160e', '#36301e', '#56502e', '#7a7044', '#a09460', '#c4b882', '#ddd2a4', '#f0e8cc', '#ffffff')
ST9 = R('#0e0c14', '#1e1c28', '#34303e', '#4c4858', '#686476', '#888498', '#aaa6ba', '#d0cce0', '#f4f2fc')
SH9 = R('#0a0414', '#180a2c', '#2a144a', '#40206c', '#5a3090', '#7848b4', '#9c6cd6', '#c49cf0', '#ece0ff')
W = R('#ffffff', '#ffffff')

def burst(P, x, y, c1, c2, n=1):
    P.set(x, y, c1)
    for k in range(1, n+1):
        for a, b in ((k, 0), (-k, 0), (0, k), (0, -k)): P.set(x+a, y+b, c2)

def register(D):
    def icon(f): D[f.__name__.replace('i_', '')] = f; return f

    # ================= 다시 그린 일반 3종 =================
    @icon
    def i_whirl(P):
        # 회전 참격: 두꺼운 초승달 궤적 2겹 + 궤적 끝의 칼
        STL = R('#1c1a26', '#3a3746', '#5c5870', '#8a86a0', '#b8b4cc', '#e4e2f0', '#ffffff')
        P.arc(16, 16, 12, 5, 150, 420, STL, taper=.95)
        P.arc(16, 16, 7.5, 2.6, 330, 560, STL, taper=.9)
        P.line(17, 2, 27, 12, 2.6, STL)                 # 칼날(궤적 끝)
        P.line(26, 3, 29, 1, 1.4, STL)
        P.line(15, 4, 19, 0, 2.2, R('#5a3a10', '#b8801e', '#ffd870'))  # 코등이
        P.outline('#100e18')
        for x, y in [(4, 25), (27, 22), (9, 6)]: burst(P, x, y, W[0], STL[4])

    @icon
    def i_toxic(P):
        # 부식 안개: 녹아내리는 산성 방울 + 둥근 독구름 3덩이 (해골 없음)
        GAS = R('#0e1a0a', '#1c2e14', '#2c4420', '#40602c', '#58803a', '#78a04e', '#a0c472', '#c8e2a0')
        for cx, cy, r in [(9, 13, 5.4), (17, 10, 6.2), (24, 13, 5.2), (13, 16, 5), (21, 17, 4.8), (5, 17, 3.4), (28, 17, 3.2)]:
            P.disc(cx, cy, r, GAS, squash=.72)
        speck(P, GAS, .12, 3)
        for x, y, L in [(8, 21, 5), (13, 22, 8), (19, 21, 6), (24, 20, 4)]:
            for k in range(L): P.set(x, y+k, T9[6-min(4, k)])
            P.set(x, y+L, T9[7]); P.set(x-1, y+L, T9[5])
        for x, y in [(15, 9), (22, 7), (11, 11)]: P.set(x, y, T9[8])
        P.outline('#040a02')
        for x, y in [(4, 29), (28, 27), (17, 31)]: P.set(x, y, T9[6])

    @icon
    def i_dash(P):
        # 그림자 질주: 앞으로 찌르는 단검 + 뒤로 늘어진 그림자 잔상 3줄기(속도감)
        for k, (y, L) in enumerate([(9, 22), (15, 26), (21, 20)]):
            for x in range(3, 3+L):
                t = (x-3)/L
                if (x+k) % 4 == 0 and t < .5: continue
                P.set(x, y, SH9[2+int(t*5)]); P.set(x, y+1, SH9[1+int(t*4)])
                if t > .55: P.set(x, y-1, SH9[3+int(t*3)])
        P.line(17, 15.5, 30, 15.5, 3, ST9[2:])           # 칼날
        P.line(18, 14.5, 29, 14.5, 1, W)
        P.line(15, 12, 15, 19, 2, R('#3a2a08', '#b8801e', '#ffd870'))   # 코등이
        P.line(9, 15.5, 14, 15.5, 2.4, R('#1a0a2a', '#40206c', '#6e40a8'))  # 손잡이
        P.outline('#06020c')
        for x, y in [(30, 11), (27, 21)]: burst(P, x, y, W[0], SH9[6])

    # ================= 전설 =================
    @icon
    def i_meteor(P):
        rnd = random.Random(11)
        # 3겹 불꼬리 (바깥 붉음 → 안쪽 노랑)
        for layer, (w, lo) in enumerate([(5.5, 2), (3.6, 4), (1.8, 6)]):
            for i in range(260):
                t = rnd.random()**.8
                x = 2+t*16+rnd.uniform(-1, 1); y = 2+t*16+rnd.uniform(-1, 1)
                ww = w*t+.6
                P.set(x+rnd.uniform(-ww, ww)*.7, y-rnd.uniform(-ww, ww)*.7, F9[min(8, lo+int(t*3))])
        # 바위 + 녹은 균열
        P.disc(21.5, 21.5, 8.6, RK9)
        speck(P, RK9, .22, 5)
        for pts in [[(17, 19), (20, 22), (19, 26)], [(20, 22), (25, 21), (27, 24)], [(22, 16), (21, 19)]]:
            for (a, b), (c, d) in zip(pts, pts[1:]): P.line(a, b, c, d, 1.1, F9[5:8])
        for x, y, r in [(24, 26, 1.7), (25, 18, 1.2)]:
            P.disc(x, y, r, RK9[1:3], rim=False)
        # 앞면 달군 가장자리
        for y in range(32):
            for x in range(32):
                c = P.get(x, y)
                if c[:3] in [k[:3] for k in RK9] and math.hypot(x+.5-21.5, y+.5-21.5) > 6.6 and x+y < 40:
                    P.set(x, y, F9[6] if (x+y) % 2 else F9[5])
        P.outline('#120402')
        for x, y in [(29, 9), (8, 27), (30, 15)]: burst(P, x, y, F9[8], F9[6])
        aura(P, '#ff7a2a', 2.2, 60)

    @icon
    def i_voidrift(P):
        # 넓게 찢어진 공간: 두꺼운 보라 가장자리 3단 + 안쪽 별빛 우주 + 빨려드는 입자
        outer = [(16, 0), (22, 6), (19, 10), (25, 16), (19, 21), (23, 28), (15, 31), (11, 25), (14, 21), (7, 15), (13, 10), (9, 4)]
        P.poly(outer, V9[2:])
        mid = [(16, 3), (20, 7), (17, 10.5), (22, 16), (17, 20.5), (20, 27), (15, 28.5), (13, 25), (15.5, 21), (10, 15), (15, 10.5), (12, 5)]
        P.poly(mid, V9[5:], light=(-.2, -.9))
        inner = [(16, 6), (18, 8), (15.5, 11), (19.5, 16), (15.5, 19.5), (17.5, 25), (15, 25.5), (14, 21), (12.5, 15), (16, 11), (14, 7)]
        P.poly(inner, R('#000000', '#04010a', '#0a0418'), flat=1)
        for x, y, c in [(16, 9, 8), (15, 14, 6), (17, 17, 8), (16, 22, 7), (14, 18, 5), (17, 12, 6)]: P.set(x, y, V9[c])
        P.set(16, 15, R('#ff6ab0')[0]); P.set(15, 15, R('#ffb0d8')[0])     # 균열 속 눈빛
        P.outline('#04010c')
        rnd = random.Random(4)
        for i in range(16):
            a = rnd.uniform(0, 6.283); d = rnd.uniform(10, 15)
            x, y = 16+math.cos(a)*d, 16+math.sin(a)*d
            P.set(x, y, V9[rnd.randint(5, 8)]); P.set(x+(16-x)*.08, y+(16-y)*.08, V9[4])
        aura(P, '#7a5cff', 2.2, 71)

    @icon
    def i_cataclysm(P):
        # 네 원소 조각이 입체 구에서 떨어져 나감 + 가운데 백열 핵 + 조각 사이 번개
        ramps = [F9, I9, R('#2a2404', '#5a4a08', '#8a760e', '#bea018', '#e6c82a', '#fae25a', '#fff294', '#fffac8', '#ffffff'), T9]
        offs = [(-2.6, -2.6), (2.6, -2.6), (-2.6, 2.6), (2.6, 2.6)]
        for k, (ox, oy) in enumerate(offs):
            P.disc(16+ox, 16+oy, 10.5, ramps[k][1:], mask=lambda x, y, k=k, ox=ox, oy=oy: ((x+.5-16-ox*.6) < 0) == (k % 2 == 0) and ((y+.5-16-oy*.6) < 0) == (k < 2))
        speck(P, F9, .15, 2); speck(P, I9, .15, 3)
        P.disc(16, 16, 3.6, R('#ffe48e', '#fff8dc', '#ffffff'), rim=False)
        for a in range(0, 360, 45):
            r = math.radians(a+22)
            P.set(16+math.cos(r)*5, 16+math.sin(r)*5, W[0])
        for (x0, y0, x1, y1) in [(9, 16, 6, 16), (23, 16, 26, 16), (16, 9, 16, 6), (16, 23, 16, 26)]:
            P.line(x0, y0, x1, y1, 1, R('#fff7b0', '#ffffff'))
        P.outline('#0e0a06')
        aura(P, '#ffc24a', 2.2, 66)

    # ================= 히든 (전설) =================
    @icon
    def i_rotfield(P):
        # 부패 영역: 썩은 땅이 부풀어 터지는 거품 + 버섯 + 반쯤 묻힌 갈비뼈 (해골 반복 피함)
        P.poly([(0, 20), (32, 17), (32, 32), (0, 32)], R('#0e1606', '#1a2a0c', '#283e12', '#3a561a'))
        speck(P, R('#0e1606', '#1a2a0c', '#283e12', '#3a561a'), .3, 6)
        for k in range(5):                                       # 갈비뼈
            x = 6+k*3.2
            P.arc(x, 24, 3.2, 1.4, 190, 350, BN9[3:], squash=1.4)
        P.line(5, 25, 21, 23, 1.4, BN9[2:])
        for cx, cy, r in [(25, 12, 3.4), (9, 10, 2.6), (18, 6, 2.2), (27, 4, 1.4), (12, 3, 1.2)]:
            P.disc(cx, cy, r, T9[3:])
            P.set(cx-r*.4, cy-r*.4, T9[8])
        for cx, h, cap in [(25, 6, 3.4), (28, 4, 2.2)]:          # 버섯
            P.line(cx, 21, cx, 21-h, 1.6, BN9[4:])
            P.arc(cx, 21-h, cap, 2.2, 180, 360, R('#3a0e2a', '#6a1a4a', '#9a3070', '#c85898'), squash=.7)
        P.outline('#040802')
        for x, y in [(4, 15), (14, 13), (21, 14)]: P.set(x, y, T9[7])
        aura(P, '#8ad04a', 2.2, 55)

    @icon
    def i_verdict(P):
        # 최후 선고: 저울 기둥이 된 검 + 후광 + 기운 저울판(한쪽에 붉은 심장)
        P.arc(16, 9, 9, 1.4, 0, 360, G9[4:7], squash=.32)
        for k in range(10):
            a = math.radians(k*36-90)
            P.line(16+math.cos(a)*10, 9+math.sin(a)*3.4, 16+math.cos(a)*13, 9+math.sin(a)*4.4, 1, G9[5:8])
        P.line(16, 3, 16, 25, 2.6, ST9[3:])                      # 검 = 기둥
        P.line(16, 4, 16, 24, 1, W)
        P.poly([(14.5, 25), (17.5, 25), (16, 29)], ST9[3:])
        P.line(11, 7, 21, 7, 2.2, G9[3:])                        # 코등이 = 가로대
        P.line(3, 10, 29, 8, 1.8, G9[3:])                        # 저울대(기울어짐)
        for cx, cy in [(5, 19), (27, 16)]:
            P.line(cx-4, cy, cx, 10, 1, G9[4:7]); P.line(cx+4, cy, cx, 10 if cx < 16 else 8.5, 1, G9[4:7])
            P.arc(cx, cy, 5, 2.4, 0, 180, G9[2:], squash=.5)
        P.disc(5, 17, 1.8, R('#5a0a1c', '#c8243e', '#ff94a6'))  # 심장
        P.disc(16, 7, 1.6, R('#5a0a1c', '#f04a62', '#ffe0e6'))  # 붉은 보석
        P.outline('#1a0e02')
        aura(P, '#ffe07a', 2.2, 60)

    @icon
    def i_eruption(P):
        # 분출: 화산 단면(마그마 통로) + 분출 기둥 + 돌덩이 + 재 구름
        for cx, cy, r in [(9, 6, 4), (15, 4, 4.4), (22, 5, 4), (27, 8, 3)]:
            P.disc(cx, cy, r, ST9[1:6])
        P.poly([(0, 31), (11, 15), (21, 15), (32, 31)], RK9)
        speck(P, RK9, .2, 8)
        P.poly([(14, 15), (18, 15), (19, 31), (13, 31)], F9[4:])       # 통로
        for y in range(16, 31, 2): P.set(15+(y % 4 == 0), y, F9[8])
        P.disc(16, 28, 4, F9[3:], squash=.6)                             # 마그마 방
        for x0 in (12, 20):
            P.line(x0, 15, x0+(1 if x0 > 16 else -1)*3, 31, 1, F9[4:6])
        rnd = random.Random(9)
        for i in range(80):                                              # 분출 기둥
            t = rnd.random(); y = 15-t*12; x = 16+rnd.uniform(-1, 1)*(2+t*4)
            P.set(x, y, F9[min(8, 4+int((1-t)*4))])
        for x, y, r in [(6, 14, 1.6), (26, 12, 1.8), (10, 2, 1.2), (23, 15, 1.2)]: P.disc(x, y, r, RK9[2:])
        P.outline('#100402')
        aura(P, '#ff5a2a', 2.2, 60)

    @icon
    def i_stormlane(P):
        # 폭풍 회랑: 원근이 있는 복도 + 양벽을 잇는 번개 + 위 폭풍 구름
        for k in range(6):                                   # 바닥 원근선
            y = 31-k*3
            P.line(16-(k+1)*.9-8+k*1.3, y, 16+8-k*1.3+(k+1)*.9, y, 1, I9[1+k//2:3+k//2])
        P.poly([(0, 6), (9, 12), (9, 26), (0, 32)], ST9)     # 왼벽
        P.poly([(32, 6), (23, 12), (23, 26), (32, 32)], ST9, light=(.6, -.8))
        for y in range(13, 26, 3):
            P.set(3, y+1, ST9[7]); P.set(28, y+1, ST9[2])
        for cx, cy, r in [(8, 4, 4.2), (16, 3, 4.8), (24, 4, 4.2)]: P.disc(cx, cy, r, ST9[1:5])
        for k, (y0, y1) in enumerate([(13, 17), (18, 21), (22, 24)]):
            pts = [(9, y0), (12, y0+2), (14, y0-1), (17, y0+3), (20, y0), (23, y1)]
            for (a, b), (c, d) in zip(pts, pts[1:]): P.line(a, b, c, d, 1.6 if k == 0 else 1.2, I9[5:])
        P.line(16, 7, 14, 12, 1.4, I9[6:])
        P.outline('#04080e')
        aura(P, '#5ac8ff', 2.2, 60)

    # ================= 각성기 (신화급) =================
    @icon
    def i_awk_void(P):
        # 사건의 지평선: 휘어진 빛의 고리(렌즈) + 기울어진 강착 원반 + 검은 중심
        P.arc(16, 16, 13, 2.6, 0, 180, V9[3:], squash=.36)              # 원반 뒤쪽
        P.disc(16, 16, 8.2, R('#2e1a60', '#5c38bc', '#a888ff', '#f4eeff'), rim=False)   # 렌즈 고리
        P.disc(16, 16, 6.6, R('#000000', '#000000'), rim=False)
        P.arc(16, 16, 13, 3.2, 180, 360, V9[4:], squash=.36)            # 원반 앞쪽
        P.arc(16, 16, 10, 1.2, 190, 350, R('#d2c2ff', '#ffffff'), squash=.32)
        rnd = random.Random(2)
        for i in range(14):
            a = rnd.uniform(0, 6.283); d = rnd.uniform(11, 15.5)
            x, y = 16+math.cos(a)*d, 16+math.sin(a)*d*.85
            P.set(x, y, V9[rnd.randint(5, 8)]); P.set(x+math.sin(a), y-math.cos(a), V9[3])
        P.outline('#020008')
        aura(P, '#8a6cff', 2.2, 77)

    @icon
    def i_awk_chaos(P):
        # 혼돈의 문장: 여덟 방향 화살 별(서로 다른 색) + 가운데 소용돌이 핵
        cols = [M9, V9, F9, I9, M9, T9, G9, V9]
        for k in range(8):
            a = math.radians(k*45-90)
            ex, ey = 16+math.cos(a)*14, 16+math.sin(a)*14
            P.line(16+math.cos(a)*5, 16+math.sin(a)*5, ex, ey, 2.2, cols[k][3:])
            for s in (-1, 1):
                b = a+math.pi+s*.6
                P.line(ex, ey, ex+math.cos(b)*4, ey+math.sin(b)*4, 1.6, cols[k][4:])
        P.disc(16, 16, 5.6, M9[2:])
        for t in range(60):
            u = t/60; aa = u*9; r = 1+u*4
            P.set(16+math.cos(aa)*r, 16+math.sin(aa)*r, M9[8-int(u*3)])
        P.outline('#0e0210')
        aura(P, '#ff5ac8', 2.2, 71)

    @icon
    def i_awk_plague(P):
        # 역병 의사: 두건 + 가죽 가면(바느질) + 초록 유리 눈 + 긴 부리 + 새어 나오는 독기
        LEA = R('#0e0a06', '#1e160e', '#302418', '#443424', '#5a4632', '#725a42', '#8c7254', '#a88c6c')
        HOOD = R('#06040a', '#0e0a14', '#181222', '#241c30', '#30263e')
        P.disc(14, 13, 12, HOOD)                                          # 두건
        P.disc(13, 13, 8.6, LEA)                                          # 얼굴
        P.poly([(14, 15), (30, 27), (28, 30), (11, 21)], LEA)            # 부리
        for k in range(5): P.set(15+k*3, 18+k*2.2, LEA[0]); P.set(16+k*3, 18+k*2.2, LEA[6])   # 바느질
        for cx, cy in [(9.5, 11), (16.5, 10)]:
            P.disc(cx, cy, 3, R('#1a1408', '#5a4a2a', '#8a7444'), rim=False)            # 놋쇠 테
            P.disc(cx, cy, 2.1, R('#062006', '#165a12', '#3ea820', '#8aec4a', '#d8ffb0'))
            P.set(cx-.8, cy-.8, W[0])
        P.line(4, 5, 21, 3, 1.4, LEA[4:])
        P.outline('#030204')
        rnd = random.Random(6)
        for i in range(12):
            x = rnd.uniform(2, 30); y = rnd.uniform(22, 31)
            if not P.filled(int(x), int(y)): P.set(x, y, T9[rnd.randint(4, 7)])
        aura(P, '#7ad03a', 2.2, 66)

    @icon
    def i_awk_judge(P):
        # 심판의 날: 두 겹 빛살 원판 + 날개 모양 빛 + 가운데 눈 (금·흰)
        for k in range(24):
            a = math.radians(k*15); L = 15.5 if k % 2 == 0 else 12
            P.line(16+math.cos(a)*8, 16+math.sin(a)*8, 16+math.cos(a)*L, 16+math.sin(a)*L, 1.8 if k % 2 == 0 else 1.2, G9[3:], taper=.8)
        P.disc(16, 16, 9, G9[1:])
        P.arc(16, 16, 7, 1, 0, 360, G9[6:])
        P.disc(16, 16, 5.6, R('#fff2c0', '#fffbf0', '#ffffff'), squash=.55, rim=False)
        P.disc(16, 16, 2.8, R('#7a4a0e', '#dca22a', '#ffe07a'), rim=False)
        P.disc(16, 16, 1.4, R('#120800', '#120800'), rim=False)
        P.set(15, 15, W[0])
        P.outline('#1a0e02')
        aura(P, '#ffd86a', 2.2, 77)

    @icon
    def i_awk_magma(P):
        # 심층 분출: 갈라진 대지 틈에서 솟는 거대한 용암 기둥 + 튀는 바위
        P.poly([(0, 22), (12, 19), (11, 32), (0, 32)], RK9)
        P.poly([(21, 19), (32, 22), (32, 32), (22, 32)], RK9, light=(.6, -.8))
        speck(P, RK9, .2, 4)
        P.poly([(11, 19), (22, 19), (22, 32), (11, 32)], F9[3:])
        rnd = random.Random(12)
        for y in range(1, 20):                                         # 기둥
            t = (20-y)/19; w = 4.4+math.sin(y*.8)*1.2-t*1.2
            for x in range(32):
                d = abs(x+.5-16.5-math.sin(y*.5)*1.2)
                if d < w:
                    k = 1-d/w
                    P.set(x, y, F9[min(8, 3+int(k*5)+(1 if y % 5 == 0 else 0))])
        for x, y, r in [(6, 9, 2), (26, 7, 1.8), (9, 3, 1.2), (24, 15, 1.4), (4, 16, 1.2)]:
            P.disc(x, y, r, RK9[2:]); P.set(x+r*.5, y+r*.5, F9[6])
        for y in range(20, 32, 3): P.set(16, y, F9[8])
        P.outline('#0e0200')
        aura(P, '#ff6a2a', 2.2, 77)

    @icon
    def i_awk_tempest(P):
        # 태풍의 눈: 두꺼운 나선 팔 3개(바깥 어둡게) + 팔 속 번개 + 고요한 눈
        for arm in range(3):
            for t in range(0, 320):
                u = t/320; a = arm*2.094+u*math.pi*2.4; r = 4+u*12
                w = 3.4*(1-u*.55)
                for s in (-.5, -.2, .15, .5):
                    i = 3+int((1-u)*4)+(1 if s < 0 else -1)
                    P.set(16+math.cos(a)*(r+s*w), 16+math.sin(a)*(r+s*w), I9[max(1, min(8, i))])
        speck(P, I9, .12, 7)
        for (x0, y0, x1, y1, x2, y2) in [(22, 7, 20, 10, 23, 12), (7, 20, 10, 21, 9, 24)]:
            P.line(x0, y0, x1, y1, 1, R('#fff7b0', '#ffffff')); P.line(x1, y1, x2, y2, 1, R('#fff7b0', '#ffffff'))
        P.disc(16, 16, 3.4, R('#06121e', '#0a2638', '#134262'), rim=False)
        P.disc(16, 16, 1.4, I9[6:], rim=False)
        P.outline('#020810')
        aura(P, '#5ac8ff', 2.2, 77)
