"""HUD 아이콘 자르기: 초록 배경 시트 2장 → assets/icons/hud/<이름>.webp (64×64, 배경 제거)
python3 tools/icons/cut_hud.py
원본: assets/raw/hud_actions.png (가로 8칸), assets/raw/hud_status.png (4×2칸, 마지막 칸 비움)"""
from pathlib import Path
import numpy as np
from PIL import Image
ROOT=Path(__file__).resolve().parents[2];OUT=ROOT/'assets/icons/hud';OUT.mkdir(parents=True,exist_ok=True)
SZ=64
def key(im):
    """배경색(≈3,249,3)과의 색 거리로 투명도 계산 → 아이콘 안의 초록(화살표·잎)은 보존. 경계만 초록 번짐 제거."""
    a=np.asarray(im.convert('RGB')).astype(np.float32);kc=np.array([3,249,3],np.float32)
    d=np.sqrt(((a-kc)**2).sum(-1));al=np.clip((d-45)/55,0,1)
    am=np.clip(al,.05,1)[...,None];fg=np.clip((a-(1-am)*kc)/am,0,255);edge=(al>0)&(al<1);o=a.copy();o[edge]=fg[edge]
    mx=np.maximum(o[...,0],o[...,2]);sp=edge&(o[...,1]>mx+30);o[...,1]=np.where(sp,mx+30,o[...,1])
    return Image.fromarray(np.dstack([np.clip(o,0,255),al*255]).astype(np.uint8),'RGBA')
def cut(sheet,cols,rows,names):
    im=Image.open(ROOT/'assets/raw'/sheet);W,H=im.size;cw,ch=W/cols,H/rows
    for i,n in enumerate(names):
        if not n:continue
        c,r=i%cols,i//cols;cell=key(im.crop((round(c*cw),round(r*ch),round((c+1)*cw),round((r+1)*ch))))
        bb=cell.getchannel('A').point(lambda v:255 if v>40 else 0).getbbox();cell=cell.crop(bb)
        s=max(cell.size);pad=round(s*.04);sq=Image.new('RGBA',(s+2*pad,s+2*pad));sq.paste(cell,((s-cell.width)//2+pad,(s-cell.height)//2+pad))
        out=sq.resize((SZ,SZ),Image.LANCZOS);out.save(OUT/f'{n}.webp','WEBP',lossless=True);print(n,cell.size)
cut('hud_actions.png',8,1,['hp','mp','wait','auto','swap','dash','stairs','attack'])
cut('hud_status.png',4,2,['storm','rage','regen','mpregen','phoenix','shield','kills',None])
