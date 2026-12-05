"""테마 일러스트 채도·밝기 통일 + 1.5배 업스케일: assets/raw/theme/(m_)<이름>_v2|v1.png → assets/theme/(m_)<이름>.webp
채도가 높은 그림만 낮추고(테마 고유색 유지), 중간 밝기를 목표값에 맞추고, 밝은 부분을 눌러 표지 그림과 톤을 맞춘다.
사용: python3 tools/title/grade_theme.py"""
from PIL import Image, ImageEnhance, ImageFilter, ImageStat
import numpy as np, math, os
from pathlib import Path
R = Path(__file__).resolve().parents[2]
SAT_T, MED_T, HS, HK = 105, 29, 185, .74
for n in ['crypt', 'swamp', 'lava', 'ice', 'library', 'spider', 'sunken', 'ossuary']:
    for pre in ['', 'm_']:
        src = next((R / f'assets/raw/theme/{pre}{n}{v}' for v in ['_v2.png', '_v1.png'] if (R / f'assets/raw/theme/{pre}{n}{v}').exists()), None)
        if not src: continue
        im = Image.open(src).convert('RGB'); sat = ImageStat.Stat(im.convert('HSV')).mean[1]
        med = float(np.percentile(np.asarray(im.convert('L')), 50)); g = 1.0
        if med > MED_T + 4 or med < MED_T - 4: g = min(1.35, max(.88, math.log(MED_T / 255) / math.log(max(1, med) / 255)))
        lut = []
        for x in range(256):
            y = 255 * (x / 255) ** g
            if y > HS: y = HS + (y - HS) * HK
            lut.append(int(max(0, min(255, round(y)))))
        im = im.point(lut * 3)
        sat2 = ImageStat.Stat(im.convert('HSV')).mean[1]; sf = min(1, max(.6, (SAT_T / sat2) ** .8)); im = ImageEnhance.Color(im).enhance(sf)
        w, h = im.size; im = im.resize((round(w * 1.5), round(h * 1.5)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.6, percent=55, threshold=2))
        out = R / f'assets/theme/{pre}{n}.webp'; im.save(out, quality=80, method=6)
        s2 = ImageStat.Stat(im.convert('HSV')).mean
        print(f'{pre}{n:8s} sat {sat:5.0f}→{s2[1]:4.0f}  gamma {g:.2f}  {im.size} {out.stat().st_size//1024}KB')
