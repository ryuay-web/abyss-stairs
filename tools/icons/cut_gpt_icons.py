"""GPT 아이콘 시트(초록·자홍 배경) 자르기
원본 assets/raw/gpt_icons/sNN.png → 칸마다 배경 제거·정사각 128px → 아래 MAP에 적힌 이름으로 assets/icons/<종류>/<id>.webp
목록 js 생성: js/gicons.js (GICON[종류] = [id...])
python3 tools/icons/cut_gpt_icons.py            # 자르기 + 배치
python3 tools/icons/cut_gpt_icons.py --sheet    # 번호 붙은 확인용 시트 /tmp/gicons_*.png"""
import os, sys, json
import numpy as np
from PIL import Image, ImageDraw
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RAW = os.path.join(ROOT, 'assets', 'raw', 'gpt_icons')
GRID = {1: (4, 3), 2: (4, 3), 3: (4, 3), 4: (4, 3), 5: (4, 3), 6: (4, 3), 7: (4, 3), 8: (4, 3), 9: (4, 3), 10: (2, 2), 11: (4, 2), 12: (4, 2), 13: (4, 3), 14: (5, 2), 15: (5, 2), 16: (4, 3), 17: (4, 3), 18: (4, 3)}

def key(im):
    a = np.asarray(im.convert('RGB')).astype(np.float32)
    bg = np.median(np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)]), 0)
    d = np.sqrt(((a - bg) ** 2).sum(-1)); al = np.clip((d - 70) / 70, 0, 1)
    am = np.clip(al, .06, 1)[..., None]; fg = np.clip((a - (1 - am) * bg) / am, 0, 255); e = (al > 0) & (al < 1); o = a.copy(); o[e] = fg[e]
    if bg[1] > bg[0]:  # 초록: 가장자리 초록 번짐 제한
        mx = np.maximum(o[..., 0], o[..., 2]); sp = (o[..., 1] > mx + 20) & (al < 1); o[..., 1] = np.where(sp, mx + 20, o[..., 1])
    else:              # 자홍: 가장자리에서 빨강·파랑이 초록보다 과하게 높으면 줄임
        g = o[..., 1]; m = np.minimum(o[..., 0], o[..., 2]); sp = (m > g + 60) & (al < .85)
        k = np.where(sp, (m - g - 60), 0); o[..., 0] -= k; o[..., 2] -= k
    al[al < .08] = 0
    return np.dstack([np.clip(o, 0, 255), al * 255]).astype(np.uint8)

def cells(n):
    """조각마다 무게중심이 속한 칸에 배정 → 옆 칸 빛·파편이 섞이지 않음"""
    from scipy import ndimage
    A = key(Image.open(os.path.join(RAW, f's{n:02d}.png'))); H, W = A.shape[:2]; c, r = GRID[n]
    m = A[..., 3] > 30; lab, k = ndimage.label(ndimage.binary_dilation(m, iterations=2))
    cen = ndimage.center_of_mass(m, lab, range(1, k + 1)); size = ndimage.sum(m, lab, range(1, k + 1))
    owner = np.zeros(k + 1, int) - 1
    for i, ((cy, cx), sz) in enumerate(zip(cen, size), 1):
        if sz < 12: continue
        owner[i] = min(int(cy * r / H), r - 1) * c + min(int(cx * c / W), c - 1)
    om = owner[lab]
    # 여러 칸에 걸친 큰 덩어리(빛 번짐으로 이어진 것)는 위치로 칸을 나눔
    objs = ndimage.find_objects(lab); cw, ch = W / c, H / r
    yy, xx = np.mgrid[:H, :W]; grid = np.minimum((yy * r // H), r - 1) * c + np.minimum((xx * c // W), c - 1)
    for i, sl in enumerate(objs, 1):
        if sl is None: continue
        if (sl[1].stop - sl[1].start) > cw * 1.15 or (sl[0].stop - sl[0].start) > ch * 1.15:
            mm = lab[sl] == i; om[sl][mm] = grid[sl][mm]
    out = []
    for ci in range(c * r):
        sel = (om == ci) & m; ys, xs = np.where(sel)
        if not len(xs): out.append(None); continue
        sub = A.copy(); sub[..., 3] = np.where(om == ci, sub[..., 3], 0)
        sub = sub[max(0, ys.min() - 2):ys.max() + 3, max(0, xs.min() - 2):xs.max() + 3]
        im = Image.fromarray(sub, 'RGBA'); s = max(im.size); sq = Image.new('RGBA', (s, s)); sq.paste(im, ((s - im.width) // 2, (s - im.height) // 2))
        out.append(sq)
    return out

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from icon_finish import finish
# 마감 설정: 채도가 높은 알림·상태 아이콘은 유물 아이콘(채도 평균 ≈150)에 맞춰 낮춤
FIN = {'curse': dict(sat=.95, gam=1.05), 'oh': dict(sat=.8, gam=1.04), 'st': dict(sat=.8, gam=1.04)}
# 시트 번호, 칸 번호(0부터) → (종류, id)
MAP = {}
def put(kind, n, ids):
    for k, id_ in enumerate(ids):
        if id_: MAP.setdefault((n, k), []).append((kind, id_))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
try:
    from gicon_map import apply  # 같은 폴더의 배치표
    apply(put)
except ImportError:
    pass

if __name__ == '__main__':
    if '--sheet' in sys.argv:
        for n in GRID:
            cs = cells(n); cols = 6; S = 150; rows = (len(cs) + cols - 1) // cols
            o = Image.new('RGB', (cols * S, rows * (S + 18)), (34, 30, 40)); d = ImageDraw.Draw(o)
            for k, im in enumerate(cs):
                x, y = (k % cols) * S, (k // cols) * (S + 18)
                if im: o.paste(im.resize((S - 10, S - 10), Image.LANCZOS), (x + 5, y + 5), im.resize((S - 10, S - 10), Image.LANCZOS))
                d.text((x + 6, y + S - 4), f's{n}-{k}', fill=(255, 230, 120))
            o.save(f'/tmp/gicons_{n:02d}.png')
        sys.exit()
    lists = {}
    for n in GRID:
        for k, im in enumerate(cells(n)):
            if im is None or (n, k) not in MAP: continue
            for kind, id_ in MAP[(n, k)]:
                d = os.path.join(ROOT, 'assets', 'emblem' if kind == 'emblem' else 'icons/' + kind); os.makedirs(d, exist_ok=True)
                sz = 160 if kind in ('weap', 'emblem') else 128
                if kind in FIN:  # 도트 격자·채도 마감 (icon_finish.py)
                    finish(im, **FIN[kind]).save(os.path.join(d, f'{id_}.webp'), 'WEBP', lossless=True, method=6)
                else:
                    im.resize((sz, sz), Image.LANCZOS).save(os.path.join(d, f'{id_}.webp'), 'WEBP', quality=88, method=6)
                lists.setdefault(kind, []).append(id_)
    js = '/* 자동 생성: tools/icons/cut_gpt_icons.py — GPT 아이콘이 있는 항목. 그림: assets/icons/<종류>/<id>.webp */\nconst GICON=' + json.dumps({k: sorted(v) for k, v in lists.items()}, ensure_ascii=False) + ';\n'
    open(os.path.join(ROOT, 'js', 'gicons.js'), 'w', encoding='utf8').write(js)
    print({k: len(v) for k, v in lists.items()})
