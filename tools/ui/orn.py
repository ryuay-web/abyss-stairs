"""장식 SVG 모음 (실제 적용 때도 그대로 assets/ui/orn/*.svg 로 씀)"""
GOLD = '''<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2c8"/><stop offset=".28" stop-color="#e8c47c"/><stop offset=".55" stop-color="#9c6e2c"/><stop offset=".75" stop-color="#f0d08a"/><stop offset="1" stop-color="#5e3f16"/></linearGradient>
<linearGradient id="gh" x1="0" y1="0" x2="1" y2="0" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="#5e3f16"/><stop offset=".3" stop-color="#f0d08a"/><stop offset=".5" stop-color="#fff2c8"/><stop offset=".7" stop-color="#e8c47c"/><stop offset="1" stop-color="#5e3f16"/></linearGradient>
<radialGradient id="gem" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#e8fbff"/><stop offset=".35" stop-color="#7fd0ff"/><stop offset="1" stop-color="#14406e"/></radialGradient>'''

def svg(w, h, body, extra=''):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}"><defs>{GOLD}{extra}</defs>{body}</svg>'

def corner():
    # 왼쪽 위 모서리 장식 (다른 모서리는 뒤집어서)
    return ('<path d="M3.5 40V10Q3.5 3.5 10 3.5H40" fill="none" stroke="#000" stroke-width="6"/>'
            '<path d="M3.5 40V10Q3.5 3.5 10 3.5H40" fill="none" stroke="url(#g)" stroke-width="3.2"/>'
            '<path d="M10 34V15Q10 10 15 10H34" fill="none" stroke="#e8c47c" stroke-opacity=".7" stroke-width="1.3"/>'
            '<path d="M14 30C14 19 19 14 30 14" fill="none" stroke="#000" stroke-width="3.6" stroke-linecap="round"/><path d="M14 30C14 19 19 14 30 14" fill="none" stroke="url(#g)" stroke-width="2" stroke-linecap="round"/>'
            '<path d="M19 26c0-4 3-7 7-7" fill="none" stroke="url(#g)" stroke-width="1.6" stroke-linecap="round"/><circle cx="30" cy="14" r="2" fill="url(#g)" stroke="#000" stroke-width=".6"/><circle cx="14" cy="30" r="2" fill="url(#g)" stroke="#000" stroke-width=".6"/>'
            '<path d="M7 0.5l6.5 6.5-6.5 6.5L0.5 7z" fill="url(#gem)" stroke="#000" stroke-width="1.1"/>')

def frame():
    w = h = 96; c = corner()
    flips = ['', f'transform="translate({w},0) scale(-1,1)"', f'transform="translate(0,{h}) scale(1,-1)"', f'transform="translate({w},{h}) scale(-1,-1)"']
    edges = (f'<rect x="3.5" y="3.5" width="{w-7}" height="{h-7}" fill="none" stroke="#000" stroke-width="5"/>'
             f'<rect x="3.5" y="3.5" width="{w-7}" height="{h-7}" fill="none" stroke="url(#g)" stroke-width="2"/>'
             f'<rect x="8.5" y="8.5" width="{w-17}" height="{h-17}" fill="none" stroke="#c9a25c" stroke-opacity=".35" stroke-width="1"/>')
    return svg(w, h, edges + ''.join(f'<g {f}>{c}</g>' for f in flips))

def hexport():
    # 육각 초상 틀 + 위 보석 + 양옆 가시
    pts = '50,6 91,28 91,76 50,98 9,76 9,28'
    body = (f'<polygon points="{pts}" fill="none" stroke="#000" stroke-width="9"/>'
            f'<polygon points="{pts}" fill="none" stroke="url(#g)" stroke-width="5.5"/>'
            '<polygon points="50,13 85,32 85,72 50,91 15,72 15,32" fill="none" stroke="#c9a25c" stroke-opacity=".6" stroke-width="1.2"/>'
            '<path d="M50 0l7 9-7 7-7-7z" fill="url(#gem)" stroke="#000" stroke-width="1.2"/>'
            '<path d="M2 52l7-6v12zM98 52l-7-6v12z" fill="url(#g)" stroke="#000" stroke-width="1"/>')
    return svg(100, 104, body)

def plaque():  # 레벨 판 (방패)
    return svg(40, 34, '<path d="M3 4h34v14q0 8-17 14Q3 26 3 18z" fill="#140d10" stroke="#000" stroke-width="4"/><path d="M3 4h34v14q0 8-17 14Q3 26 3 18z" fill="none" stroke="url(#g)" stroke-width="2"/>')

def ring(c, studs=4, w=5):
    body = ('<circle cx="50" cy="50" r="47" fill="none" stroke="#000" stroke-width="5"/>'
            f'<circle cx="50" cy="50" r="45" fill="none" stroke="url(#g)" stroke-width="{w}"/>'
            f'<circle cx="50" cy="50" r="39.5" fill="none" stroke="{c}" stroke-width="3"/>'
            '<circle cx="50" cy="50" r="39.5" fill="none" stroke="url(#hl)" stroke-width="3"/>'
            '<circle cx="50" cy="50" r="37.3" fill="none" stroke="#000" stroke-opacity=".8" stroke-width="1.2"/>')
    import math
    for i in range(studs):
        a = math.radians(45 + i * 360 / studs); x, y = 50 + 45 * math.cos(a), 50 + 45 * math.sin(a)
        body += f'<path d="M{x:.1f} {y-3.6:.1f}l3.6 3.6-3.6 3.6-3.6-3.6z" fill="#fff2c8" stroke="#000" stroke-width=".9"/>'
    hl = '<linearGradient id="hl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>'
    return svg(100, 100, body, hl)

def attack_ring():
    import math
    sp = ''
    for i in range(16):
        a = math.radians(i * 22.5); r1, r2 = 47, 50.5
        x1, y1 = 52 + r1 * math.cos(a - .09), 52 + r1 * math.sin(a - .09); x2, y2 = 52 + r2 * math.cos(a), 52 + r2 * math.sin(a); x3, y3 = 52 + r1 * math.cos(a + .09), 52 + r1 * math.sin(a + .09)
        sp += f'M{x1:.1f} {y1:.1f}L{x2:.1f} {y2:.1f}L{x3:.1f} {y3:.1f}Z'
    fire = '<radialGradient id="fr" cx=".5" cy=".5" r=".5"><stop offset=".72" stop-color="#ff7a2a" stop-opacity="0"/><stop offset=".83" stop-color="#ff5a1a" stop-opacity=".8"/><stop offset=".9" stop-color="#ffb04a" stop-opacity=".9"/><stop offset="1" stop-color="#ff3a0a" stop-opacity="0"/></radialGradient>'
    body = (f'<path d="{sp}" fill="url(#g)" stroke="#000" stroke-width=".8"/>'
            '<circle cx="52" cy="52" r="46" fill="none" stroke="#000" stroke-width="6"/>'
            '<circle cx="52" cy="52" r="44" fill="none" stroke="url(#g)" stroke-width="6"/>'
            '<circle cx="52" cy="52" r="40" fill="url(#fr)"/>'
            '<circle cx="52" cy="52" r="36" fill="none" stroke="#000" stroke-width="1.5"/>'
            '<circle cx="52" cy="52" r="38" fill="none" stroke="#e8c47c" stroke-opacity=".5" stroke-width="1"/>')
    return svg(104, 104, body, fire)

def keybadge():
    return svg(30, 30, '<path d="M4 3h22v13q0 6-11 11Q4 22 4 16z" fill="#160e12" stroke="#000" stroke-width="3.5"/><path d="M4 3h22v13q0 6-11 11Q4 22 4 16z" fill="none" stroke="url(#g)" stroke-width="1.8"/>')

def title_plate():
    body = ('<path d="M70 8h220l14 22-14 22H70L56 30z" fill="#120c10" stroke="#000" stroke-width="5"/>'
            '<path d="M70 8h220l14 22-14 22H70L56 30z" fill="none" stroke="url(#gh)" stroke-width="2.4"/>'
            '<path d="M75 14h210l10 16-10 16H75L65 30z" fill="none" stroke="#c9a25c" stroke-opacity=".4"/>'
            '<path d="M56 30C40 30 34 18 20 20c8 2 10 8 4 12 10-2 14 4 6 8 12 0 20-6 26-10z" fill="url(#g)" stroke="#000" stroke-width=".8"/>'
            '<path d="M304 30c16 0 22-12 36-10-8 2-10 8-4 12-10-2-14 4-6 8-12 0-20-6-26-10z" fill="url(#g)" stroke="#000" stroke-width=".8"/>'
            '<path d="M180 46l6 7-6 7-6-7z" fill="url(#gem)" stroke="#000"/>')
    return svg(360, 62, body)

def divider(w=200):
    return svg(w, 12, f'<rect x="0" y="5.4" width="{w/2-10}" height="1.2" fill="url(#gh)"/><rect x="{w/2+10}" y="5.4" width="{w/2-10}" height="1.2" fill="url(#gh)"/><path d="M{w/2} 1l5 5-5 5-5-5z" fill="url(#g)" stroke="#000" stroke-width=".8"/>')

def wing():  # 층 번호 옆 장식
    return svg(40, 20, '<path d="M40 10C28 10 24 2 12 4c6 2 7 5 3 7 7-1 9 3 4 5 9 0 15-3 21-6z" fill="url(#g)" stroke="#000" stroke-width=".7"/>')

ICONS = {  # 패널 머리 아이콘(금색 선)
 'sword': '<path d="M3 13L11 5l2-2 0 2-2 2-8 8zM3 10l3 3M2 14l2 0" stroke="url(#g)" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
 'skull': '<path d="M8 2c-3.5 0-5.5 2.4-5.5 5.2 0 1.8.9 3 2 3.7V13h7v-2.1c1.1-.7 2-1.9 2-3.7C13.5 4.4 11.5 2 8 2z" fill="none" stroke="url(#g)" stroke-width="1.4"/><circle cx="6" cy="7.5" r="1.2" fill="#e8c47c"/><circle cx="10" cy="7.5" r="1.2" fill="#e8c47c"/>',
 'swirl': '<path d="M8 8c0-1.5 2-1.5 2 0s-2 3-4 2-2-4 1-5 6 1 6 4-3 6-6 5" fill="none" stroke="url(#g)" stroke-width="1.5" stroke-linecap="round"/>',
 'chest': '<path d="M2 7h12v7H2zM2 7c0-3 2-4 6-4s6 1 6 4M7 8h2v3H7z" fill="none" stroke="url(#g)" stroke-width="1.4"/>',
 'book': '<path d="M2 3h5l1 1 1-1h5v10H9l-1 1-1-1H2zM8 4v9" fill="none" stroke="url(#g)" stroke-width="1.4"/>',
 'scroll': '<path d="M4 3h8v10H4zM4 3c-2 0-2 3 0 3M12 13c2 0 2-3 0-3M6 6h4M6 8.5h4" fill="none" stroke="url(#g)" stroke-width="1.3"/>',
 'gear': '<circle cx="8" cy="8" r="2.4" fill="none" stroke="url(#g)" stroke-width="1.4"/><path d="M8 1.5v2.2M8 12.3v2.2M1.5 8h2.2M12.3 8h2.2M3.4 3.4l1.6 1.6M11 11l1.6 1.6M3.4 12.6L5 11M11 5l1.6-1.6" stroke="url(#g)" stroke-width="1.4"/>',
 'q': '<circle cx="8" cy="8" r="6" fill="none" stroke="url(#g)" stroke-width="1.3"/><path d="M6 6.2c0-1.2 1-2 2-2s2 .8 2 1.9c0 1.5-2 1.6-2 3.1M8 11.5v.5" stroke="url(#g)" stroke-width="1.4" fill="none" stroke-linecap="round"/>',
 'menu': '<path d="M3 4.5h10M3 8h10M3 11.5h10" stroke="url(#g)" stroke-width="1.6" stroke-linecap="round"/>',
}
def icon(k): return svg(16, 16, ICONS[k])
