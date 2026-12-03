import numpy as np
from PIL import Image
U='/mnt/user-data/uploads/'
M=[('lord','0dfee528'),('queen','b9336ba0'),('giant','efa0eac9'),('king','15f5ce90'),('lord2','1de2b4ff'),('queen2','2f25a82f'),('giant2','fe180826'),('king2','60d4b8e5')]
for key,f in M:
    im=np.asarray(Image.open(U+f+'-image.png').convert('RGB')).astype(np.float32)
    h,w,_=im.shape
    border=np.concatenate([im[:6].reshape(-1,3),im[-6:].reshape(-1,3),im[:,:6].reshape(-1,3),im[:,-6:].reshape(-1,3)])
    kc=np.median(border,axis=0)
    R,G,B=im[...,0],im[...,1],im[...,2]
    green=kc[1]>kc[0] and kc[1]>kc[2]
    k=(G-np.maximum(R,B)) if green else (np.minimum(R,B)-G)
    kk=(kc[1]-max(kc[0],kc[2])) if green else (min(kc[0],kc[2])-kc[1])
    lo,hi=0.16*kk,0.82*kk
    a=1-np.clip((k-lo)/(hi-lo),0,1)
    a[a<0.06]=0
    # 반투명 가장자리: 배경색을 걷어낸 원래 색으로 복원
    am=np.clip(a,0.05,1)[...,None]
    fg=(im-(1-am)*kc)/am
    fg=np.clip(fg,0,255)
    edge=(a>0)&(a<0.97)
    out=im.copy();out[edge]=fg[edge]
    # 남은 색 번짐 억제
    if green:
        mx=np.maximum(out[...,0],out[...,2]);sp=out[...,1]>mx*1.05+8
        out[...,1]=np.where(sp&(a<1.01),np.minimum(out[...,1],mx*1.05+8),out[...,1])
    else:
        mn=np.minimum(out[...,0],out[...,2]);sp=(mn>out[...,1]+40)&edge
        cut=(mn-out[...,1]-40)*0.6
        out[...,0]=np.where(sp,out[...,0]-cut,out[...,0]);out[...,2]=np.where(sp,out[...,2]-cut,out[...,2])
    rgba=np.dstack([np.clip(out,0,255),a*255]).astype(np.uint8)
    img=Image.fromarray(rgba,'RGBA')
    bb=img.getchannel('A').point(lambda v:255 if v>25 else 0).getbbox()
    pad=10;bb=(max(0,bb[0]-pad),max(0,bb[1]-pad),min(w,bb[2]+pad),min(h,bb[3]+pad))
    img=img.crop(bb)
    s=min(1,820/img.height);img=img.resize((round(img.width*s),round(img.height*s)),Image.LANCZOS)
    img.save(f'{key}.webp','WEBP',quality=82,method=6)
    img.save(f'{key}.png')
    print(key,'green' if green else 'magenta',kc.astype(int),img.size)
