"""스킬 아이콘 33종(GPT 시트 3장) → assets/icons/skills.webp 가로 한 줄 (칸 128px, ICON_ORDER 순서)
원본: assets/raw/gpt_icons/s16.png·s17.png·s18.png (4×3칸, 칸마다 11개, 마지막 칸 비움)
python3 tools/icons/cut_skills.py
예전 32도트 그림: assets/raw/skills_px32_old.png (tools/icons/draw_icons.py로 다시 그릴 수 있음)"""
import os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cut_gpt_icons import cells, ROOT
from icon_finish import finish
S, N, PAD = 128, 33, .047
out = Image.new('RGBA', (S * N, S)); k = 0
for n in (16, 17, 18):
    for im in cells(n)[:11]:
        if im is None: raise SystemExit(f's{n} 칸 비어 있음 ({k})')
        inner = round(S * (1 - 2 * PAD)); ic = finish(im, grid=58, out=inner, sat=.88, gam=1.04)  # 58도트 격자 ×2 = 116px
        out.alpha_composite(ic, (k * S + (S - inner) // 2, (S - inner) // 2)); k += 1
assert k == N, k
out.save(os.path.join(ROOT, 'assets', 'icons', 'skills.webp'), 'WEBP', lossless=True, method=6)
print('skills.webp', out.size)
