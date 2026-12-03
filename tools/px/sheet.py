"""GPT 초록 배경 도트 시트 → 개별 도트 스프라이트.
사용: from sheet import cells, dot, outline
cells(path, cols, rows): 격자 칸마다 잘라 RGBA(초록 제거·번짐 보정) 목록
dot(img, n, colors): n×n 도트로 축소(아래 정렬), 색 수 제한
outline(img): 불투명 픽셀 둘레에 1px 어두운 외곽선
"""
import numpy as np
from PIL import Image

def _key(im):
    R, G, B = im[..., 0], im[..., 1], im[..., 2]
    g = ((G > 190) & (R < 90) & (B < 90)) | ((G > 140) & (R < 45) & (B < 45))
    return ~g

def cells(path, cols, rows, pad=0):
    im0 = Image.open(path).convert('RGB'); W, H = im0.size; out = []
    for i in range(cols * rows):
        r, c = divmod(i, cols)
        im = np.asarray(im0.crop((c * W // cols, r * H // rows, (c + 1) * W // cols, (r + 1) * H // rows))).astype(int)
        fg = _key(im); ys, xs = np.nonzero(fg)
        if not len(ys): out.append(None); continue
        im = im[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy(); fg = fg[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        # 초록 번짐은 배경과 맞닿은 2px 테두리에서만 보정(초록 몬스터·소품 색 보존)
        from scipy import ndimage
        edge = fg & ndimage.binary_dilation(~fg, iterations=2)
        mx = np.maximum(im[..., 0], im[..., 2]); im[..., 1] = np.where(edge & (im[..., 1] > mx + 6), mx + 6, im[..., 1])
        out.append(Image.fromarray(np.dstack([im.clip(0, 255), fg * 255]).astype(np.uint8), 'RGBA'))
    return out

def dot(img, n, colors=16, align='bottom', fill=1.0):
    w, h = img.size; s = n * fill / max(w, h); W, H = max(1, round(w * s)), max(1, round(h * s))
    a = np.asarray(img).astype(float); al = a[..., 3:] / 255
    small = np.asarray(Image.fromarray(np.dstack([a[..., :3] * al, a[..., 3:]]).astype(np.uint8), 'RGBA').resize((W, H), Image.BOX)).astype(float)
    alpha = small[..., 3]
    rgb = np.where(alpha[..., None] > 0, small[..., :3] / np.maximum(alpha[..., None], 1) * 255, 0).clip(0, 255).astype(np.uint8)
    q = Image.fromarray(rgb).quantize(colors, method=Image.MEDIANCUT).convert('RGB')
    o = np.dstack([np.asarray(q), (alpha > 110) * 255]).astype(np.uint8)
    c = Image.new('RGBA', (n, n)); y = n - H if align == 'bottom' else (n - H) // 2
    c.paste(Image.fromarray(o, 'RGBA'), ((n - W) // 2, y)); return c

def outline(img, col=(18, 13, 24, 255)):
    a = np.asarray(img).copy(); m = a[..., 3] > 0; o = np.zeros_like(m)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        o |= np.roll(np.roll(m, dy, 0), dx, 1)
    o &= ~m; a[o] = col
    return Image.fromarray(a, 'RGBA')
