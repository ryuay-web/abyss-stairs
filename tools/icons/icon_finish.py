"""GPT 아이콘 마감: 도트 격자 맞춤 + 채도 맞춤 (게임 도트·기존 유물 아이콘과 어울리게)
- 64도트 격자로 줄인 뒤 원본 색에서 뽑은 팔레트로 색 수를 줄이고(디더 없음) 최근접 2배 → 128px
- 채도 배율 sat(<1이면 낮춤), 명도 감마 gam(>1이면 어두운 쪽으로) — 알파는 그대로(64격자 기준 이진화)"""
import numpy as np
from PIL import Image
def finish(im, grid=64, out=128, sat=1.0, gam=1.0, colors=40):
    im = im.convert('RGBA')
    pal = im.convert('RGB').quantize(colors, Image.MEDIANCUT)
    small = im.resize((grid, grid), Image.LANCZOS)
    a = np.asarray(small).astype(np.float32)
    al = (a[..., 3] > 110).astype(np.float32) * 255
    rgb = Image.fromarray(a[..., :3].clip(0, 255).astype(np.uint8), 'RGB')
    if sat != 1.0 or gam != 1.0:
        h, s, v = [np.asarray(c).astype(np.float32) for c in rgb.convert('HSV').split()]
        s = (s * sat).clip(0, 255); v = (255 * (v / 255) ** gam).clip(0, 255)
        rgb = Image.merge('HSV', [Image.fromarray(x.astype(np.uint8)) for x in (h, s, v)]).convert('RGB')
        pal = rgb.quantize(colors, Image.MEDIANCUT)
    q = rgb.quantize(palette=pal, dither=Image.Dither.NONE).convert('RGB')
    o = Image.merge('RGBA', (*q.split(), Image.fromarray(al.astype(np.uint8))))
    return o.resize((out, out), Image.NEAREST)
