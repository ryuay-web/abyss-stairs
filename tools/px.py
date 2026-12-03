# 간단한 도트 드로잉 도구: 재질(어두움·기본·밝음) 단위로 칠하면 명암과 외곽선을 자동으로 붙인다
from PIL import Image
OUT='#120d18'
class Px:
    def __init__(s,w,h):
        s.w,s.h=w,h;s.m=[[None]*w for _ in range(h)]
    def put(s,x,y,m):
        x,y=int(round(x)),int(round(y))
        if 0<=x<s.w and 0<=y<s.h:s.m[y][x]=m
    def rect(s,x0,y0,x1,y1,m):
        for y in range(y0,y1+1):
            for x in range(x0,x1+1):s.put(x,y,m)
    def ell(s,cx,cy,rx,ry,m):
        for y in range(int(cy-ry)-1,int(cy+ry)+2):
            for x in range(int(cx-rx)-1,int(cx+rx)+2):
                if ((x-cx)/(rx+.35))**2+((y-cy)/(ry+.35))**2<=1:s.put(x,y,m)
    def poly(s,pts,m):
        ys=[p[1] for p in pts]
        for y in range(int(min(ys)),int(max(ys))+1):
            for x in range(s.w):
                px,py=x+.5,y+.5;inside=False;j=len(pts)-1
                for i in range(len(pts)):
                    xi,yi=pts[i];xj,yj=pts[j]
                    if (yi>py)!=(yj>py) and px<(xj-xi)*(py-yi)/(yj-yi+1e-9)+xi:inside=not inside
                    j=i
                if inside:s.put(x,y,m)
    def line(s,x0,y0,x1,y1,m,w=1):
        n=int(max(abs(x1-x0),abs(y1-y0)))+1
        for i in range(n+1):
            t=i/max(1,n);x=x0+(x1-x0)*t;y=y0+(y1-y0)*t
            if w==1:s.put(x,y,m)
            else:
                r=(w-1)/2
                for a in range(-int(r),int(r+.99)+1):
                    for b in range(-int(r),int(r+.99)+1):
                        if a*a+b*b<=r*r+.6:s.put(x+a,y+b,m)
    def path(s,pts,m,w=1):
        for a,b in zip(pts,pts[1:]):s.line(*a,*b,m,w)
    def mirror(s):
        for y in range(s.h):
            for x in range(s.w//2):
                if s.m[y][x] is not None:s.m[y][s.w-1-x]=s.m[y][x]
    def render(s,outline=True):
        g=[[None]*s.w for _ in range(s.h)]
        get=lambda x,y:s.m[y][x] if 0<=x<s.w and 0<=y<s.h else None
        for y in range(s.h):
            for x in range(s.w):
                m=s.m[y][x]
                if m is None:continue
                if isinstance(m,str):g[y][x]=m;continue
                dk,bs,lt=m
                up,lf,dn,rt=get(x,y-1),get(x-1,y),get(x,y+1),get(x+1,y)
                if up!=m or (lf!=m and get(x-1,y-1)!=m):g[y][x]=lt
                elif dn!=m or rt!=m:g[y][x]=dk
                else:g[y][x]=bs
        if outline:
            o=[r[:] for r in g]
            for y in range(s.h):
                for x in range(s.w):
                    if g[y][x] is None and any(0<=x+a<s.w and 0<=y+b<s.h and g[y+b][x+a] not in (None,) and not str(g[y+b][x+a]).startswith('*') for a,b in((1,0),(-1,0),(0,1),(0,-1))):o[y][x]=OUT
            g=o
        return [[(c[1:] if isinstance(c,str) and c.startswith('*') else c) for c in r] for r in g]
def glow(c):return '*'+c  # 외곽선 없이 떠 있는 발광 픽셀
def to_img(g,scale=12,bg=None):
    h,w=len(g),len(g[0]);im=Image.new('RGBA',(w*scale,h*scale),bg or (0,0,0,0))
    from PIL import ImageDraw;d=ImageDraw.Draw(im)
    for y in range(h):
        for x in range(w):
            if g[y][x]:d.rectangle([x*scale,y*scale,(x+1)*scale-1,(y+1)*scale-1],fill=g[y][x])
    return im
def to_js(g):
    cols=[];rows=[];chars='abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    for r in g:
        s=''
        for c in r:
            if c is None:s+='.';continue
            if c not in cols:cols.append(c)
            s+=chars[cols.index(c)]
        rows.append(s)
    return {'pal':{chars[i]:c for i,c in enumerate(cols)},'rows':rows}
# 재질
CRIM=('#5a1420','#952634','#cc4648');LAVA=('#c0461a','#f39032','#ffd36a');OBS=('#1c1622','#3a2c3a','#6a5060')
GOLD=('#7a5418','#c8962e','#f8d86a');BONE=('#8a7c62','#d4c8a6','#f6efda');ICE=('#3c6fb0','#82c6f0','#dcf6ff')
STONE=('#33405e','#5f7298','#9db2d4');SOUL=('#43237a','#8450d0','#d2aaff');CHIT=('#1a1018','#3a1e2e','#64354c')
VEN=('#2a5a28','#4fa040','#a8f070');CLOTH=('#1f1630','#3a2a56','#5c4682');IRON=('#16161f','#2e2e44','#575774');MEM=('#3a0e18','#6e1e2a','#9a3040')
