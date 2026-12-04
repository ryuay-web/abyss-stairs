"""UI 장식 SVG 만들기 → assets/ui/orn/*.svg
python3 tools/ui/draw_orn.py
GPT 테두리 그림을 받으면 같은 이름의 PNG/WEBP로 바꿔 끼울 수 있다(css/style.css의 --o-* 변수)."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import orn
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'assets', 'ui', 'orn')
os.makedirs(OUT, exist_ok=True)
F = {'frame.svg': orn.frame(), 'hex.svg': orn.hexport(), 'plaque.svg': orn.plaque(), 'atk.svg': orn.attack_ring(), 'key.svg': orn.keybadge(),
     'title.svg': orn.title_plate(), 'div.svg': orn.divider(), 'wing.svg': orn.wing()}
for c, n in [('#b9b4c8', 'r0'), ('#5b95ea', 'r1'), ('#b86cff', 'r2'), ('#f2c14e', 'r3'), ('#e9c46a', 'cmb'), ('#d9434d', 'hp'), ('#4f7fe0', 'mp'), ('#8a7f6a', 'base'), ('#7bd88a', 'ok'), ('#c9a0ff', 'hid')]:
    F[f'ring_{n}.svg'] = orn.ring(c)
for k in orn.ICONS: F[f'i_{k}.svg'] = orn.icon(k)
for k, v in F.items():
    open(os.path.join(OUT, k), 'w').write(v)
print(len(F), 'files →', OUT)
