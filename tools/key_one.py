"""초록 배경 일러스트 1장 배경 제거: python3 tools/key_one.py 입력.png 출력.webp [최대높이=900] [blue]
blue: 푸른 빛 효과가 초록 배경과 섞여 청록으로 남는 그림용(청록 → 하늘색 보정)"""
import sys
import numpy as np
from PIL import Image
src,dst=sys.argv[1],sys.argv[2];MH=int(sys.argv[3]) if len(sys.argv)>3 else 900;BLUE='blue' in sys.argv[4:]
im=np.asarray(Image.open(src).convert('RGB')).astype(np.float32);h,w,_=im.shape
border=np.concatenate([im[:6].reshape(-1,3),im[-6:].reshape(-1,3),im[:,:6].reshape(-1,3),im[:,-6:].reshape(-1,3)]);kc=np.median(border,axis=0)
R,G,B=im[...,0],im[...,1],im[...,2];k=G-np.maximum(R,B);kk=kc[1]-max(kc[0],kc[2])
a=1-np.clip((k-.16*kk)/(.66*kk),0,1);a[a<.06]=0
am=np.clip(a,.05,1)[...,None];fg=np.clip((im-(1-am)*kc)/am,0,255);edge=(a>0)&(a<.97);out=im.copy();out[edge]=fg[edge]
mx=np.maximum(out[...,0],out[...,2]);sp=out[...,1]>mx*1.02+4;out[...,1]=np.where(sp,np.minimum(out[...,1],mx*1.02+4),out[...,1])
if BLUE:
    r,g,b=out[...,0],out[...,1],out[...,2];cy=(b>r+40)&(g>b*.85)
    out[...,1]=np.where(cy,r+(b-r)*.62,g)
img=Image.fromarray(np.dstack([np.clip(out,0,255),a*255]).astype(np.uint8),'RGBA')
bb=img.getchannel('A').point(lambda v:255 if v>25 else 0).getbbox();img=img.crop((max(0,bb[0]-10),max(0,bb[1]-10),min(w,bb[2]+10),min(h,bb[3]+10)))
s=min(1,MH/img.height);img=img.resize((round(img.width*s),round(img.height*s)),Image.LANCZOS)
img.save(dst,'WEBP',quality=84,method=6);print(dst,img.size)
