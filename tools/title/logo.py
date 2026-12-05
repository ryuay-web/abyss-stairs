"""메인 화면 제목 로고: 초록 배경 그림 → assets/title/logo.webp(글자+장식), css/logo_mask.css(글자 모양 가림판 data URI, 빛줄기·금 가림용)
효과 스티커 → assets/title/lg_crack1~5.webp, lg_gem.webp
python3 tools/title/logo.py  (원본 assets/raw/title/logo_gpt.png · logo_fx_gpt.png)
출력: 보석 위치(로고 기준 비율)를 표준 출력 — js/cover.js LOGO_GEM에 적음"""
import os, sys, json
import numpy as np
from PIL import Image
from scipy import ndimage
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RAW = os.path.join(ROOT, 'assets', 'raw', 'title'); OUT = os.path.join(ROOT, 'assets', 'title')
sys.path.insert(0, os.path.join(ROOT, 'tools', 'icons'))
from cut_gpt_icons import key
def keyed(p):
    return Image.fromarray(key(Image.open(p)), 'RGBA')
def trim(im, pad=6):
    a = np.asarray(im)[..., 3]; ys, xs = np.nonzero(a > 20)
    return im.crop((max(0, xs.min() - pad), max(0, ys.min() - pad), xs.max() + pad + 1, ys.max() + pad + 1))
def grade(im, sat=.88, gam=1.06):
    """표지 그림(어두운 채색화)과 어울리게 채도·밝기를 조금 낮춤"""
    a = im.split()[3]; h, s_, v = [np.asarray(c).astype(np.float32) for c in im.convert('RGB').convert('HSV').split()]
    s_ *= sat; v = 255 * (v / 255) ** gam
    rgb = Image.merge('HSV', [Image.fromarray(x.clip(0, 255).astype(np.uint8)) for x in (h, s_, v)]).convert('RGB'); rgb.putalpha(a); return rgb
lg = grade(trim(keyed(os.path.join(RAW, 'logo_gpt.png'))))
A = np.asarray(lg).astype(np.int32)
# 보석(파랑) 위치
blue = (A[..., 2] > 150) & (A[..., 2] > A[..., 0] + 60) & (A[..., 3] > 200)
ys, xs = np.nonzero(blue); W, H = lg.size
gem = dict(x=(xs.min() + xs.max()) / 2 / W, y=(ys.min() + ys.max()) / 2 / H, w=(xs.max() - xs.min()) / W, h=(ys.max() - ys.min()) / H)
# 글자만: 보석 윗부분 경계(장식 줄 시작)보다 위
cut = int(ys.min() - (ys.max() - ys.min()) * .15)
rows = (A[..., 3] > 40).sum(1); band = np.where(rows[:cut] == 0)[0]
letters = lg.copy(); m = np.asarray(letters).copy(); m[cut:, :, 3] = 0; letters = Image.fromarray(m, 'RGBA')
lg.save(os.path.join(OUT, 'logo.webp'), 'WEBP', quality=92, method=6)
# 글자 모양 가림판: file:// 에서도 CSS mask가 막히지 않게 작은 크기로 줄여 data URI로 css/logo_mask.css에 넣음
import base64, io
mk = Image.new('RGBA', letters.size, (255, 255, 255, 0)); mk.putalpha(letters.split()[3]); mk = mk.resize((640, round(640 * H / W)), Image.LANCZOS)
buf = io.BytesIO(); mk.save(buf, 'WEBP', quality=60, method=6)
open(os.path.join(ROOT, 'css', 'logo_mask.css'), 'w').write('/* 자동 생성: tools/title/logo.py — 제목 로고 글자 모양 가림판 */\n:root{--lgMask:url(data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode() + ')}\n')
# 효과 스티커
fx = keyed(os.path.join(RAW, 'logo_fx_gpt.png')); F = np.asarray(fx); al = F[..., 3] > 30
lab, n = ndimage.label(ndimage.binary_dilation(al, iterations=6)); objs = ndimage.find_objects(lab)
parts = sorted([(sl[1].start, sl[0].start, sl) for sl in objs], key=lambda t: (t[0] > F.shape[1] * .38, t[0] > F.shape[1] * .52, t[1], t[0]))
k = 0
for x0, y0, sl in parts:
    im = trim(Image.fromarray(F[sl], 'RGBA'), 2); cx = (sl[1].start + sl[1].stop) / 2 / F.shape[1]
    if cx < .36: k += 1; im.save(os.path.join(OUT, f'lg_crack{k}.webp'), 'WEBP', quality=88)
    elif cx < .55: im.save(os.path.join(OUT, 'lg_gem.webp'), 'WEBP', quality=92)
print(json.dumps({'size': [W, H], 'gem': {k2: round(v, 4) for k2, v in gem.items()}, 'cut': round(cut / H, 4), 'cracks': k}))
