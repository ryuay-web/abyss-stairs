"""메인 화면 표지 보정: assets/raw/title/TITLE_XX_{PC,MOBILE}.png → assets/title/*.webp
1.5배 Lanczos 업스케일 + 선명화, 표지별 채도·명부·하이라이트 보정(테마 일러스트 톤에 맞춤).
사용: python3 tools/title/grade.py"""
from PIL import Image, ImageEnhance, ImageFilter
from pathlib import Path
R = Path(__file__).resolve().parents[2]
# 이름: (채도 배율, 감마(1 미만=중간톤 밝게), 하이라이트 시작, 압축률, 밝기)
G = {
 'TITLE_01_PC': (.95, 1.0, 200, .8, 1.0), 'TITLE_01_MOBILE': (.92, .9, 200, .8, 1.04),
 'TITLE_02_PC': (.95, 1.0, 190, .78, 1.0), 'TITLE_02_MOBILE': (.95, 1.0, 190, .78, .97),
 'TITLE_03_PC': (.92, 1.0, 190, .8, 1.0), 'TITLE_03_MOBILE': (.86, 1.0, 190, .8, .97),
 'TITLE_04_PC': (.8, 1.06, 170, .7, .93), 'TITLE_04_MOBILE': (.76, 1.08, 165, .68, .9),
 'TITLE_05_PC': (.88, 1.0, 200, .8, 1.0), 'TITLE_05_MOBILE': (.82, 1.0, 200, .8, 1.0),
}
def lut(gam, hs, hk):
    o = []
    for x in range(256):
        y = 255 * (x / 255) ** gam
        if y > hs: y = hs + (y - hs) * hk
        o.append(int(max(0, min(255, round(y)))))
    return o
for n, (sat, gam, hs, hk, br) in G.items():
    im = Image.open(R / 'assets/raw/title' / f'{n}.png').convert('RGB')
    im = ImageEnhance.Color(im).enhance(sat)
    im = im.point(lut(gam, hs, hk) * 3)
    if br != 1: im = ImageEnhance.Brightness(im).enhance(br)
    w, h = im.size; im = im.resize((round(w * 1.5), round(h * 1.5)), Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=1.6, percent=55, threshold=2))
    out = R / 'assets/title' / f'{n}.webp'; im.save(out, quality=84, method=6)
    print(n, im.size, out.stat().st_size // 1024, 'KB')
