"""GPT 초록 배경 도트 시트 → 개별 도트 스프라이트.
사용: from sheet import cells, dot, outline
cells(path, cols, rows): 격자 칸마다 잘라 RGBA(초록 제거·번짐 보정) 목록
dot(img, n, colors): n×n 도트로 축소(아래 정렬), 색 수 제한(팔레트는 원본 색에서)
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
    # 팔레트는 원본(고해상도) 불투명 픽셀에서 뽑는다 — 축소 평균으로 원본에 없는 색(청록 얼룩 등)이 생기지 않게
    op = a[..., 3] > 200; src = a[..., :3][op].astype(np.uint8)
    if len(src) > 60000: src = src[np.random.default_rng(7).choice(len(src), 60000, replace=False)]
    pal = Image.fromarray(src.reshape(1, -1, 3), 'RGB').quantize(colors, method=Image.MEDIANCUT)
    q = Image.fromarray(rgb).quantize(palette=pal, dither=Image.Dither.NONE).convert('RGB')
    o = np.dstack([np.asarray(q), (alpha > 110) * 255]).astype(np.uint8)
    c = Image.new('RGBA', (n, n)); y = n - H if align == 'bottom' else (n - H) // 2
    c.paste(Image.fromarray(o, 'RGBA'), ((n - W) // 2, y)); return c

def outline(img, col=(18, 13, 24, 255)):
    a = np.asarray(img).copy(); m = a[..., 3] > 0; o = np.zeros_like(m)
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        o |= np.roll(np.roll(m, dy, 0), dx, 1)
    o &= ~m; a[o] = col
    return Image.fromarray(a, 'RGBA')

def blobs(path, count, rows):
    """격자가 아닌 덩어리 단위로 자르기: 이웃 칸으로 삐져나온 망토·두건이 섞이지 않게.
    가장 큰 덩어리 count개를 행(rows) → 열 순으로 정렬해 RGBA 목록으로 돌려줌(각 덩어리 상자 안의 작은 조각은 포함)"""
    from scipy import ndimage
    im0 = np.asarray(Image.open(path).convert('RGB')).astype(int); fg0 = _key(im0)
    lab, n = ndimage.label(ndimage.binary_closing(fg0, iterations=2)); sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    keep = np.argsort(sizes)[::-1][:count] + 1; sl = ndimage.find_objects(lab)
    items = []
    for k in keep:
        s0 = sl[k - 1]; y0, y1, x0, x1 = s0[0].start, s0[0].stop, s0[1].start, s0[1].stop
        items.append(((y0 + y1) / 2, (x0 + x1) / 2, k, (y0, y1, x0, x1)))
    H = im0.shape[0]; items.sort(key=lambda t: (int(t[0] / (H / rows)), t[1])); out = []
    for _, _, k, (y0, y1, x0, x1) in items:
        im = im0[y0:y1, x0:x1].copy(); m = (lab[y0:y1, x0:x1] == k) & fg0[y0:y1, x0:x1]
        edge = m & ndimage.binary_dilation(~m, iterations=2)
        mx = np.maximum(im[..., 0], im[..., 2]); im[..., 1] = np.where(edge & (im[..., 1] > mx + 6), mx + 6, im[..., 1])
        out.append(Image.fromarray(np.dstack([im.clip(0, 255), m * 255]).astype(np.uint8), 'RGBA'))
    return out
