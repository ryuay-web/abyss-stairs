"""64도트 스프라이트 묶음 만들기(보스 128·진화체 160).
원본(assets/raw의 GPT 시트) → assets/px/atlas.png + js/px_atlas.js
python3 tools/px/build_atlas.py
"""
import json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
from sheet import cells, dot, outline, blobs

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RAW = os.path.join(ROOT, 'assets', 'raw')
OUT_PNG = os.path.join(ROOT, 'assets', 'px', 'atlas.png')
OUT_JS = os.path.join(ROOT, 'js', 'px_atlas.js')

def weapon(img, n=64, colors=22):
    """무기: 손잡이가 왼쪽 아래 모서리에 오도록 정렬(drawW 기준점과 맞춤)"""
    w, h = img.size; s = (n - 2) / max(w, h); W, H = max(1, round(w * s)), max(1, round(h * s))
    d = dot(img, max(W, H), colors, 'bottom')
    a = np.asarray(d); ys, xs = np.nonzero(a[..., 3]); d = d.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    c = Image.new('RGBA', (n, n)); c.paste(d, (1, n - 1 - d.height), d); return c

def despeck(img, maxpx=96, top=12):
    """원본 시트의 격자·글자 흔적 제거: 몸통과 떨어진 작은 덩어리 중 위쪽 가장자리(top줄 안)나 테두리에 닿은 것을 지움"""
    a = np.array(img); A = a[..., 3] > 0; h, w = A.shape
    lab = np.zeros((h, w), int); n = 0; sizes = {}
    for y0 in range(h):
        for x0 in range(w):
            if A[y0, x0] and not lab[y0, x0]:
                n += 1; st = [(y0, x0)]; lab[y0, x0] = n; cnt = 0
                while st:
                    y, x = st.pop(); cnt += 1
                    for dy in (-1, 0, 1):
                        for dx in (-1, 0, 1):
                            yy, xx = y + dy, x + dx
                            if 0 <= yy < h and 0 <= xx < w and A[yy, xx] and not lab[yy, xx]: lab[yy, xx] = n; st.append((yy, xx))
                sizes[n] = cnt
    if n <= 1: return img
    main = max(sizes, key=sizes.get)
    for k, c in sizes.items():
        if k == main or c > maxpx: continue
        ys, xs = np.nonzero(lab == k)
        if ys.min() < top or xs.min() == 0 or xs.max() == w - 1 or ys.max() == h - 1:
            a[lab == k] = 0
    return Image.fromarray(a)

SPRITES = []  # (name, image, su)
def add(names, sheet, cols, rows, n=64, colors=32, su=1, kind='unit', fill=1.0):
    cs = cells(os.path.join(RAW, sheet), cols, rows)
    for nm, im in zip(names, cs):
        if not nm or im is None: continue
        if kind == 'weapon': d = weapon(im)
        else: d = dot(im, n, colors, 'bottom', fill)
        SPRITES.append((nm, despeck(outline(d) if kind == 'unit' else d), su))

add(['rat', 'slime', 'bat', 'thief', 'skel', 'archer', 'bomber', 'spider', 'mimic', 'spear'], 'px_monsters_crypt_gpt.png', 5, 2)
add(['healer', 'wraith', 'orc', 'imp', 'shaman', 'wisp', 'gargoyle', 'golem'], 'px_monsters_deep_gpt.png', 4, 2)
add(['stairs', 'doorC', 'doorS', 'torch', 'chest', 'chestO', 'hp', 'mp', 'tSpike', 'tVent', 'tAlarm', 'gold'], 'px_objects_crypt_gpt.png', 4, 3, colors=28, kind='obj')
add(['player'], 'px_hero_v2_gpt.png', 1, 1, fill=.92, colors=40)   # 기본 캐릭터(리뉴얼)
for nm, im in zip([f'player_{k}' for k in ('fire', 'frost', 'storm', 'venom', 'blood', 'steel', 'shadow', 'ward', 'arcane', 'light', 'earth', 'wind')], blobs(os.path.join(RAW, 'px_hero_schools_gpt.png'), 12, 3)):
    SPRITES.append((nm, despeck(outline(dot(im, 64, 36, 'bottom', .92))), 1))   # 주 계열 외형(덩어리 단위로 잘라 이웃 칸 망토가 섞이지 않게)
add([None, 'w_sword', 'w_axe', 'w_dagger', 'w_spear', 'w_hammer', 'w_bow', 'w_staff'], 'px_hero_weapons_gpt.png', 4, 2, kind='weapon')
# 맵 오브젝트 13종 (이스터에그·제단·무덤·쪽지·샘·NPC 3) — 5×3칸, 작은 물건은 칸을 덜 채움
EGG = 'px_eggs_gpt.png'
add(['shrine', 'grave', None, None, 'tomb', None, 'well', 'statue', 'cloak', 'spring'], EGG, 5, 3, colors=30, kind='obj', fill=.9)
add([None, None, 'note', 'candle'], EGG, 5, 3, colors=28, kind='obj', fill=.72)
add([None] * 5 + ['coin'], EGG, 5, 3, colors=20, kind='obj', fill=.55)
add([None] * 10 + ['npcG', 'npcM'], EGG, 5, 3, colors=32, fill=.9)
add([None] * 12 + ['npcC'], EGG, 5, 3, colors=32, fill=.74)   # 아이는 작게
add(['lord', 'queen', 'giant', 'king'], 'px_bosses_sheet_gpt.png', 4, 2, n=128, colors=40, su=2)
cs = cells(os.path.join(RAW, 'px_bosses_sheet_gpt.png'), 4, 2)
for nm, im in zip(['lord2', 'queen2', 'giant2', 'king2'], cs[4:]):
    SPRITES.append((nm, despeck(outline(dot(im, 160, 44)), maxpx=300, top=20), 2.5))
for th, sheet in (('c', 'props_crypt_gpt.png'), ('s', 'props_swamp_gpt.png'), ('l', 'props_lava_gpt.png'), ('i', 'props_ice_gpt.png'),
                  ('b', 'props_library_gpt.png'), ('w', 'props_spider_gpt.png'), ('t', 'props_sunken_gpt.png'), ('o', 'props_ossuary_gpt.png')):
    add([f'p{th}{i}' for i in range(8)], sheet, 4, 2, colors=28, kind='obj', fill=.94)

# 묶기: 위에서부터 줄 단위 배치
W = 1024; x = y = rowh = 0; pos = {}
for nm, im, su in SPRITES:
    if x + im.width > W: x = 0; y += rowh + 2; rowh = 0
    pos[nm] = [x, y, im.width, im.height, su]; x += im.width + 2; rowh = max(rowh, im.height)
H = y + rowh
atlas = Image.new('RGBA', (W, H))
for nm, im, su in SPRITES:
    p = pos[nm]; atlas.paste(im, (p[0], p[1]), im)
os.makedirs(os.path.dirname(OUT_PNG), exist_ok=True)
atlas.save(OUT_PNG, optimize=True)
open(OUT_JS, 'w').write('/* 32도트 스프라이트 위치표 — tools/px/build_atlas.py 출력. [x,y,w,h,타일 단위 크기] */\nwindow.PXA=' + json.dumps(pos, separators=(',', ':')) + ';\n')
print(len(pos), 'sprites', atlas.size, os.path.getsize(OUT_PNG) // 1024, 'KB')
