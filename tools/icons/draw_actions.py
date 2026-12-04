"""행동 버튼 아이콘 (32×32) → assets/icons/actions.png
순서: 회복약 · 마나약 · 대기 · 자동 탐색 · 무기 전환 · 질주 · 내려가기 · 공격
"""
import math, random, sys
from pathlib import Path
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parent))
from kit import Pix, R, hx

RED = R('#2a040a', '#5a0a1a', '#92142a', '#c82438', '#f04a5a', '#ff8a96', '#ffd0d6', '#ffffff')
BLU = R('#04102a', '#0a2252', '#16408a', '#2a66c4', '#4a90ee', '#86bcff', '#cce2ff', '#ffffff')
GLS = R('#1a2028', '#2e3844', '#4a5664', '#6e7c8c', '#9eacba', '#d4dde6', '#ffffff')
CORK = R('#2a1a0c', '#4a3018', '#6e4a26', '#946a3a', '#b88c56')
GOLD = R('#2a1804', '#5a3a0a', '#9a6614', '#d6a028', '#f6cc50', '#fff0a8', '#ffffff')
SAND = R('#3a2a10', '#6a4e1e', '#a07a30', '#d0a84a', '#f0d27a', '#fff0c0')
STL = R('#1c1a26', '#3a3746', '#5c5870', '#8a86a0', '#b8b4cc', '#e4e2f0', '#ffffff')
WOOD = R('#2a1a0c', '#4a2e16', '#6e4622', '#946032', '#b87e46')
SH = R('#0a0414', '#180a2c', '#2a144a', '#40206c', '#5a3090', '#7848b4', '#9c6cd6', '#c49cf0', '#ece0ff')
STN = R('#100e14', '#221e2a', '#383242', '#504a5c', '#6c6678', '#8c86a0', '#b0aac0')
GRN = R('#06200e', '#0e3a1a', '#1a5a2a', '#2a8040', '#44a85a', '#7ad08a', '#c0f0c8')

def potion(P, liq):
    P.poly([(13, 4), (19, 4), (19, 7), (13, 7)], CORK)                # 코르크
    P.poly([(12.5, 7), (19.5, 7), (19.5, 12), (12.5, 12)], GLS[1:])   # 목
    P.disc(16, 20, 9.5, GLS[1:5], rim=False)                          # 유리병
    P.disc(16, 21.2, 8.2, liq, mask=lambda x, y: y >= 15)             # 물약 (윗면 수평)
    for x in range(9, 24):
        if P.get(x, 15)[3] and abs(x-16) < 7.8: P.set(x, 15, liq[5])
    P.line(11, 17, 11, 24, 1.4, R('#ffffff', '#ffffff'))              # 유리 반사광
    P.set(12, 15, R('#ffffff')[0]); P.set(20, 25, liq[6])
    for x, y in [(18, 20), (14, 24), (20, 23)]: P.set(x, y, liq[6])   # 거품
    P.outline('#08060c')

def i_hp(P): potion(P, RED)
def i_mp(P): potion(P, BLU)

def i_wait(P):
    # 모래시계: 나무 틀 + 유리 + 떨어지는 모래
    P.poly([(6, 3), (26, 3), (26, 6), (6, 6)], WOOD)
    P.poly([(6, 26), (26, 26), (26, 29), (6, 29)], WOOD)
    P.line(8, 6, 8, 26, 2, WOOD[1:]); P.line(24, 6, 24, 26, 2, WOOD[1:])
    P.poly([(10, 6), (22, 6), (17, 16), (22, 26), (10, 26), (15, 16)], GLS[1:5])
    P.poly([(12, 8), (20, 8), (16.5, 14), (15.5, 14)], SAND)          # 위 모래
    P.poly([(11.5, 25), (20.5, 25), (18.5, 21), (13.5, 21)], SAND)    # 아래 모래 더미
    P.line(16, 15, 16, 22, 1, SAND[3:])
    P.line(12, 8, 13, 13, 1, R('#ffffff', '#ffffff'))
    P.outline('#0c0804')

def i_auto(P):
    # 자동 탐색: 펼친 지도 위 나침반
    MAP = R('#3a2a14', '#6a5230', '#9a7e52', '#c8ae7e', '#e8d4a8', '#f8ecd0')
    P.poly([(3, 7), (11, 5), (20, 8), (29, 5), (29, 26), (20, 28), (11, 25), (3, 28)], MAP)
    for x0 in (11, 20): P.line(x0, 6, x0, 27, 1, MAP[1:3])
    for (a, b), (c, d) in zip([(5, 22), (9, 18), (13, 20), (16, 14)], [(9, 18), (13, 20), (16, 14), (19, 11)]):
        for t in range(0, 10, 3): P.set(a+(c-a)*t/10, b+(d-b)*t/10, R('#a02020')[0])
    P.disc(21, 18, 7.2, GOLD[1:])
    P.disc(21, 18, 5.6, R('#e8e0cc', '#f8f4ea', '#ffffff'), rim=False)
    P.poly([(21, 13), (22.5, 18), (21, 18.5), (19.5, 18)], RED[2:])     # 바늘 북쪽
    P.poly([(21, 23), (22.5, 18), (21, 17.5), (19.5, 18)], STL[2:])
    P.set(21, 18, GOLD[6])
    P.outline('#0e0a04')

def i_swap(P):
    # 무기 전환: 검과 활이 교차 + 회전 화살표
    P.line(6, 26, 22, 10, 2.4, STL)                                    # 검날
    P.line(21, 11, 25, 7, 1.4, STL)
    P.line(5, 22, 10, 27, 2, GOLD[2:])                                 # 코등이
    P.line(5, 27, 3, 29, 2, WOOD)
    P.arc(18, 18, 10, 2.2, 135, 315, WOOD, squash=1)                   # 활
    P.line(11, 11, 25, 25, 1, R('#d8d4c8', '#f4f0e4'))                 # 활시위
    P.arc(16, 16, 14, 1.6, 200, 250, GRN[3:])                          # 회전 화살표
    P.poly([(5, 7), (10, 4), (9, 10)], GRN[3:])
    P.arc(16, 16, 14, 1.6, 20, 70, GRN[3:])
    P.poly([(27, 25), (22, 28), (23, 22)], GRN[3:])
    P.outline('#08060c')

def i_dash(P):
    # 질주: 날개 달린 장화 + 뒤로 흐르는 바람 줄
    BOOT = R('#1a0e06', '#3a2412', '#5a3a1e', '#7e5430', '#a07446', '#c49a6a')
    P.poly([(12, 8), (20, 8), (20, 20), (27, 22), (28, 27), (11, 27), (11, 20)], BOOT)
    P.poly([(11, 24), (28, 24), (28, 27), (11, 27)], BOOT[0:3])
    P.line(12, 11, 20, 11, 1, GOLD[3:5])
    for k, (y, L) in enumerate([(9, 8), (12, 10), (15, 7)]):           # 날개깃
        P.line(11, y, 11-L, y-3+k, 2.2, R('#9aa8b8', '#d8e2ee', '#ffffff'), taper=.6)
    for y, x0, L in [(19, 1, 7), (23, 2, 8), (27, 4, 5)]:
        for x in range(x0, x0+L):
            if (x+y) % 3: P.set(x, y, SH[4+min(3, (x-x0)*4//L)])
    P.outline('#0a0604')

def i_stairs(P):
    # 내려가기: 돌 아치 입구 + 안쪽 어둠으로 내려가는 계단 + 금색 아래 화살표
    P.disc(16, 13, 12, STN, squash=1.0, mask=lambda x, y: y < 14)
    P.poly([(4, 13), (28, 13), (28, 30), (4, 30)], STN)
    P.disc(16, 14, 8.2, R('#000000', '#04020a'), mask=lambda x, y: y < 15, rim=False)
    P.poly([(8, 14), (24, 14), (24, 30), (8, 30)], R('#000000', '#04020a'), flat=0)
    for k in range(4):                                       # 안쪽 계단 (아래로 갈수록 어둡고 좁게)
        y = 27-k*3; w = 7-k*1.3
        P.line(16-w, y, 16+w, y, 2, STN[max(1, 5-k):max(2, 7-k)])
    for x0 in (4, 25):
        for y in range(15, 30, 4): P.set(x0+1, y, STN[1])
    P.poly([(12, 4), (20, 4), (20, 7), (12, 7)], STN[3:])   # 쐐기돌
    P.line(16, 15, 16, 21, 2.2, GOLD[3:])
    P.poly([(12, 21), (20, 21), (16, 25)], GOLD[3:])
    P.outline('#06040a')

def i_attack(P):
    # 공격: 교차한 두 검
    for flip in (1, -1):
        x0, x1 = (6, 26) if flip == 1 else (26, 6)
        P.line(x0, 26, x1, 6, 2.6, STL)
        P.line(x0+(4 if flip == 1 else -4), 22-0, x0+(8 if flip == 1 else -8), 26, 0, STL)
    for flip in (1, -1):
        cx = 9 if flip == 1 else 23
        P.line(cx-3*flip, 20, cx+3*flip, 26, 2.2, GOLD[2:])
        P.line(cx-1*flip, 26, cx-4*flip, 29, 2, WOOD)
    P.line(25, 6, 27, 4, 1, R('#ffffff')); P.line(7, 6, 5, 4, 1, R('#ffffff'))
    P.outline('#08060c')

ORDER = [('hp', i_hp), ('mp', i_mp), ('wait', i_wait), ('auto', i_auto), ('swap', i_swap), ('dash', i_dash), ('stairs', i_stairs), ('attack', i_attack)]

def build():
    root = Path(__file__).resolve().parent.parent.parent
    sheet = Image.new('RGBA', (32*len(ORDER), 32), (0, 0, 0, 0))
    for i, (k, f) in enumerate(ORDER):
        P = Pix(); f(P); sheet.paste(P.im, (i*32, 0))
    sheet.save(root/'assets/icons/actions.png')
    return sheet

if __name__ == '__main__':
    s = build(); s.resize((s.width*4, 128), Image.NEAREST).save(sys.argv[1] if len(sys.argv) > 1 else '/tmp/actions.png'); print('ok')
