"""index.html + css + js + 보스 일러스트를 하나의 HTML 파일로 합친다.

사용: python3 tools/build_single.py
결과: dist/심연의 계단 RPG.html  (인터넷 없이 더블클릭으로 실행, 폰트만 온라인)
"""
import base64, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
html = (ROOT / 'index.html').read_text(encoding='utf8')

MIME = {'.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png'}
def css_url(m):
    fp = ROOT / 'assets' / m.group(1)
    if not fp.exists(): return m.group(0)
    return 'url(data:' + MIME[fp.suffix] + ';base64,' + base64.b64encode(fp.read_bytes()).decode() + ')'
def css_inline(m):
    css = (ROOT / m.group(1)).read_text(encoding='utf8')
    css = re.sub(r'url\(\.\./assets/((?:ui|title|icons)/[^)]+\.(?:svg|webp|png))\)', css_url, css)
    return '<style>\n' + css + '</style>'

def js_inline(m):
    return '<script>\n' + (ROOT / m.group(1)).read_text(encoding='utf8') + '</script>'

def boss_inline(m):
    paths = json.loads(m.group(1))
    data = {k: 'data:image/webp;base64,' + base64.b64encode((ROOT / v).read_bytes()).decode()
            for k, v in paths.items()}
    return '<script>window.BOSSIMG=' + json.dumps(data) + ';</script>'

# 폰트는 용량이 커서 단일 파일에는 넣지 않고 Google Fonts로 대체 (온라인일 때 적용)
html = html.replace('<link rel="stylesheet" href="assets/fonts/fonts.css">',
    '<link href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&family=Hahmlet:wght@700;900&family=Cinzel:wght@500;700&display=swap" rel="stylesheet">')
html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', css_inline, html)
def img_inline(m):
    p = ROOT / m.group(1)
    mime = 'image/png' if p.suffix == '.png' else 'image/webp'
    return 'src="data:' + mime + ';base64,' + base64.b64encode(p.read_bytes()).decode() + '"'
html = re.sub(r'src="(assets/[^"]+\.(?:png|webp))"', img_inline, html)
html = re.sub(r'<script>window\.BOSSIMG=(\{.*?\});</script>', boss_inline, html)
html = re.sub(r'<script src="([^"]+)"></script>', js_inline, html)

# JS에서 경로로 부르는 이미지(엠블럼·테마·주인공)를 window.ASSET에 data URI로 넣는다
assets = {}
for sub in ('emblem', 'theme', 'title', 'hero', 'job', 'icons/hud', 'ui/gpt', 'icons/relic', 'icons/law', 'icons/shop', 'icons/perk', 'icons/weap', 'icons/menu', 'icons/curse', 'icons/oh', 'icons/st'):
    for p in sorted((ROOT / 'assets' / sub).glob('*.webp')):
        assets[f'assets/{sub}/{p.name}'] = 'data:image/webp;base64,' + base64.b64encode(p.read_bytes()).decode()
for rel in ('assets/px/atlas.png', 'assets/ui/oh16.png'):
    fp = ROOT / rel
    if fp.exists(): assets[rel] = 'data:image/png;base64,' + base64.b64encode(fp.read_bytes()).decode()
html = html.replace('<script>window.BOSSIMG=', '<script>window.ASSET=' + json.dumps(assets) + ';</script>\n<script>window.BOSSIMG=', 1)
out = ROOT / 'dist' / '심연의 계단 RPG.html'
out.parent.mkdir(exist_ok=True)
out.write_text(html, encoding='utf8')
print(out, f'{out.stat().st_size / 1e6:.2f} MB')
