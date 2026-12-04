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
        # 회전 참격: 두 원 차이로 만든 굵은 초승달(끝으로 가늘게) + 궤적 끝의 검
        STL = R('#2a2638', '#4a4660', '#6e6a88', '#9894b0', '#c4c0d8', '#e8e6f4', '#ffffff')
        for y in range(32):
            for x in range(32):
                d1 = math.hypot(x+.5-16, y+.5-16); d2 = math.hypot(x+.5-13.5, y+.5-18.5)
                if d1 <= 13 and d2 >= 11.2:
                    a = (math.degrees(math.atan2(y+.5-16, x+.5-16))+360) % 360
                    t = ((a-140) % 360)/300
                    if t > 1: continue
                    k = int(t*6.5)
                    P.set(x, y, STL[min(6, k)])
        P.line(21, 9, 28, 2, 2.4, STL[2:])                   # 칼날 (궤적 끝)
        P.line(22, 8, 28, 2, 1, R('#ffffff'))
        P.line(18, 8, 22, 12, 2, R('#7a4a0e', '#dca22a', '#ffe07a'))   # 코등이
        P.line(17, 13, 14, 16, 2, R('#3a2410', '#6a4420', '#8a5a30'))  # 손잡이
        P.outline('#0a0812')
        for x, y in [(6, 27), (26, 25)]: burst(P, x, y, W[0], STL[4])

    @icon
    def i_toxic(P):
        # 부식 안개: 옆으로 깔리는 안개 띠 2겹(성긴 점) + 가운데 광택 있는 산성 방울 + 녹아 패인 바닥
        GAS = R('#1e2a0a', '#34441a', '#4e6224', '#6c8430', '#8eaa3e', '#b2ca56', '#d2e47e', '#eef6b4')
        for cy, amp, ph, lo in [(21, 1.6, 0, 2), (11, 1.4, 1.8, 1)]:
            for x in range(1, 31):
                y = cy+math.sin(x*.38+ph)*amp
                for dy in (-1, 0, 1, 2):
                    if dy in (-1, 2) and (x+int(y)) % 2: continue
                    P.set(x, y+dy, GAS[lo+3-abs(dy-.5)*1.2 if False else min(7, lo+3-int(abs(dy-.5)))])
        # 산성 방울 (위 뾰족, 아래 둥글게)
        P.disc(16, 18, 6.2, T9[2:])
        P.poly([(16, 4), (20.8, 14.5), (11.2, 14.5)], T9[2:])
        P.set(13, 15, T9[8]); P.set(13, 16, T9[8]); P.set(14, 13, T9[7]); P.set(12, 17, T9[7])
        P.disc(16, 28, 7, R('#16200a', '#24361a', '#34481e'), squash=.25, rim=False)   # 패인 바닥
        for x in (11, 15, 20): P.set(x, 27, T9[6])
        P.outline('#060c02')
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
        speck(P, RK9, .07, 5)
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
        # 원소 대붕괴: 빛나는 핵이 터지며 네 원소 결정 파편(뾰족한 마름모)이 대각선으로 날아감 + 충격 고리
        ramps = [F9, I9, R('#2a2404', '#5a4a08', '#8a760e', '#bea018', '#e6c82a', '#fae25a', '#fff294', '#fffac8', '#ffffff'), T9]
        P.arc(16, 16, 9.5, 1, 0, 360, R('#7a4a0e', '#dca22a', '#ffe07a'))
        for k, ang in enumerate([225, 315, 135, 45]):
            a = math.radians(ang); n = (math.cos(a+math.pi/2), math.sin(a+math.pi/2))
            c0, c1 = 6.5, 15                                    # 파편 안쪽·바깥 끝
            mid = 10.5
            pts = [(16+math.cos(a)*c0, 16+math.sin(a)*c0), (16+math.cos(a)*mid+n[0]*3, 16+math.sin(a)*mid+n[1]*3),
                   (16+math.cos(a)*c1, 16+math.sin(a)*c1), (16+math.cos(a)*mid-n[0]*3, 16+math.sin(a)*mid-n[1]*3)]
            P.poly(pts, ramps[k][1:])
            P.line(16+math.cos(a)*c0, 16+math.sin(a)*c0, 16+math.cos(a)*(c1-1), 16+math.sin(a)*(c1-1), 1, ramps[k][6:8])
            for d, w in ((4.2, 1), (5.4, 1)):
                P.set(16+math.cos(a+.9)*d*2.2, 16+math.sin(a+.9)*d*2.2, ramps[k][6])
        P.disc(16, 16, 4, R('#ffa634', '#ffe48e', '#fff8dc', '#ffffff'), rim=False)
        for ang in (0, 90, 180, 270):
            a = math.radians(ang); P.line(16+math.cos(a)*3, 16+math.sin(a)*3, 16+math.cos(a)*7, 16+math.sin(a)*7, 1, R('#fff7b0', '#ffffff'))
        P.outline('#0e0a06')

    @icon
    def i_rotfield(P):
        # 부패 영역: 썩은 흙 둔덕(타원) + 반쯤 묻힌 갈비뼈 + 버섯 + 피어오르는 독 거품
        MUD = R('#10180a', '#1c2a10', '#2a3e16', '#3a5420', '#4c6a2a')
        P.disc(16, 25, 14.5, MUD, squash=.42)
        for k in range(4):
            x = 8+k*3.6
            P.arc(x, 24.5, 3, 1.4, 195, 345, BN9[3:], squash=1.3)
        P.line(6, 25.5, 20, 24, 1.4, BN9[2:])
        for cx, h, cap, cc in [(24, 7, 3.6, R('#3a0e2a', '#6a1a4a', '#9a3070', '#c85898', '#e890c0')), (27.5, 4, 2.2, R('#3a0e2a', '#6a1a4a', '#9a3070', '#c85898'))]:
            P.line(cx, 24, cx, 24-h, 1.8, BN9[4:])
            P.arc(cx, 24-h, cap, 2.4, 180, 360, cc, squash=.75)
        for cx, cy, r in [(9, 13, 2.6), (14, 8, 2), (19, 13, 1.6), (11, 3.5, 1.3), (17, 3, 1)]:
            P.disc(cx, cy, r, T9[3:])
            P.set(cx-r*.4, cy-r*.4, T9[8])
        P.outline('#040802')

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
        # 분출: 화산 원뿔 실루엣 + 꼭대기 분출 기둥 + 흘러내리는 용암 + 튀는 돌
        P.poly([(2, 30), (12, 13), (20, 13), (30, 30)], RK9)
        P.poly([(12, 13), (20, 13), (18.5, 15.5), (13.5, 15.5)], F9[5:])
        for k, (x0, pts) in enumerate([(14, [(14, 15), (12, 20), (13, 24), (10, 29)]), (18, [(18, 15), (20, 20), (19, 25), (22, 29)])]):
            for (a, b), (c, d) in zip(pts, pts[1:]): P.line(a, b, c, d, 1.6, F9[4:8])
        rnd = random.Random(9)
        for y in range(2, 14):
            t = (14-y)/12; w = 2.2+t*3.2
            for x in range(32):
                d = abs(x+.5-16-math.sin(y*.9)*.8)
                if d < w and (d < w*.6 or (x+y) % 2 == 0):
                    P.set(x, y, F9[min(8, 4+int((1-d/w)*4))])
        for x, y, r in [(6, 9, 1.6), (26, 7, 1.8), (9, 3, 1.2), (24, 2, 1.1)]:
            P.disc(x, y, r, RK9[2:]); P.set(x+r*.5, y+r*.5, F9[6])
        P.outline('#100402')

    @icon
    def i_stormlane(P):
        # 폭풍 회랑: 마주 선 두 돌기둥(머리장식) + 사이를 잇는 번개 3줄기 + 위 먹구름
        for x0, lt in ((3, (-.62, -.78)), (24, (.5, -.8))):
            P.poly([(x0, 9), (x0+5, 9), (x0+5, 29), (x0, 29)], ST9[1:], light=lt)
            P.poly([(x0-1, 6), (x0+6, 6), (x0+6, 9), (x0-1, 9)], ST9[2:])
            P.poly([(x0-1, 29), (x0+6, 29), (x0+6, 31), (x0-1, 31)], ST9[2:])
            for y in range(12, 28, 4): P.line(x0, y, x0+5, y, 1, ST9[1:2])
            P.set(x0+2.5, 7, I9[7])
        for cx, cy, r in [(11, 3, 3.6), (16, 2.5, 4), (21, 3, 3.6)]: P.disc(cx, cy, r, ST9[1:6], squash=.7)
        for k, (y0, amp) in enumerate([(12, 2), (18, 2.6), (24, 1.6)]):
            pts = [(9, y0), (11.5, y0-amp), (14, y0+amp), (16.5, y0-amp), (19, y0+amp), (21.5, y0-amp*.5), (23, y0)]
            for (a, b), (c, d) in zip(pts, pts[1:]): P.line(a, b, c, d, 1.6 if k == 1 else 1.2, I9[5:])
        P.line(16, 5, 14.5, 9, 1.2, I9[6:]); P.line(14.5, 9, 16.5, 11, 1.2, I9[6:])
        P.outline('#04080e')

    @icon
    def i_awk_void(P):
        # 소멸(블랙홀): 작은 검은 중심 + 밝은 광자 고리 + 뒤쪽 원반이 휘어 보이는 위쪽 호 + 앞을 가로지르는 원반
        P.arc(16, 15, 9.5, 2.4, 200, 340, V9[4:], squash=.9)          # 휘어 보이는 뒤 원반(위쪽 호)
        P.disc(16, 16, 6.2, R('#7e58e6', '#c4b0ff', '#ffffff'), rim=False)
        P.disc(16, 16, 5, R('#000000', '#000000'), rim=False)
        P.arc(16, 17, 14, 3, 0, 180, V9[3:], squash=.3)                # 앞 원반 (아래쪽)
        P.arc(16, 17, 14, 2, 180, 360, V9[2:5], squash=.3)             # 원반 뒤쪽 (얇게)
        for x in range(5, 27):
            if abs(x-16) > 5: P.set(x, 17, V9[7] if (x % 3) else V9[8])
        for x, y in [(4, 6), (27, 5), (27, 27), (5, 26)]: burst(P, x, y, V9[8], V9[5])
        P.outline('#06021a')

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
        # 심층 분출: 갈라진 땅(타원) 틈에서 솟는 용암 기둥 + 튀는 불덩이
        P.disc(16, 26, 14.5, RK9, squash=.36)
        P.poly([(9, 25), (23, 25), (21, 28.5), (11, 28.5)], F9[3:])
        for y in range(2, 26):
            t = (26-y)/24; w = 4.2-t*1.6+math.sin(y*.8)*.6
            for x in range(32):
                d = abs(x+.5-16-math.sin(y*.45)*1.1)
                if d < w: P.set(x, y, F9[min(8, 3+int((1-d/w)*5)+(1 if y % 6 == 0 else 0))])
        for x, y, r in [(7, 9, 1.8), (25, 7, 1.6), (9, 3, 1.1), (24, 15, 1.2)]:
            P.disc(x, y, r, F9[3:]); P.set(x-r*.4, y-r*.4, F9[8])
        P.outline('#0e0200')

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
        speck(P, I9, .04, 7)
        for (x0, y0, x1, y1, x2, y2) in [(22, 7, 20, 10, 23, 12), (7, 20, 10, 21, 9, 24)]:
            P.line(x0, y0, x1, y1, 1, R('#fff7b0', '#ffffff')); P.line(x1, y1, x2, y2, 1, R('#fff7b0', '#ffffff'))
        P.disc(16, 16, 3.4, R('#06121e', '#0a2638', '#134262'), rim=False)
        P.disc(16, 16, 1.4, I9[6:], rim=False)
        P.outline('#020810')
        aura(P, '#5ac8ff', 2.2, 77)
