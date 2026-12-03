"""index.html + css + js + 보스 일러스트를 하나의 HTML 파일로 합친다.

사용: python3 tools/build_single.py
결과: dist/심연의 계단 RPG.html  (인터넷 없이 더블클릭으로 실행, 폰트만 온라인)
"""
import base64, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
html = (ROOT / 'index.html').read_text(encoding='utf8')

def css_inline(m):
    return '<style>\n' + (ROOT / m.group(1)).read_text(encoding='utf8') + '</style>'

def js_inline(m):
    return '<script>\n' + (ROOT / m.group(1)).read_text(encoding='utf8') + '</script>'

def boss_inline(m):
    paths = json.loads(m.group(1))
    data = {k: 'data:image/webp;base64,' + base64.b64encode((ROOT / v).read_bytes()).decode()
            for k, v in paths.items()}
    return '<script>window.BOSSIMG=' + json.dumps(data) + ';</script>'

html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', css_inline, html)
html = re.sub(r'<script>window\.BOSSIMG=(\{.*?\});</script>', boss_inline, html)
html = re.sub(r'<script src="([^"]+)"></script>', js_inline, html)

out = ROOT / 'dist' / '심연의 계단 RPG.html'
out.parent.mkdir(exist_ok=True)
out.write_text(html, encoding='utf8')
print(out, f'{out.stat().st_size / 1e6:.2f} MB')
