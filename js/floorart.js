/* 심연의 계단 — 층 바닥·벽 그림 (테마별 재질 · 벽 그림자 · 장식 · 보스방 문양)
 * 층을 만들 때 맵 전체를 한 장(FA.c, 맵 칸×FS=64도트)으로 미리 그린다 → 그릴 때는 칸마다 잘라 쓰므로 매 프레임 비용은 이전과 같다.
 * 무늬 배치는 32도트 좌표계(X,Y)로 계산하고 64도트로 찍는다: 줄눈·테두리는 1픽셀로 가늘어지고, 64도트 결(알갱이·미세 요철)을 더한다.
 * 바닥에서 2칸 넘게 떨어진 벽 속은 계산하지 않고 윗면 색으로 채운다(생성 시간 절약). 움직임 층·장식은 32도트 좌표계 그대로.
 * 재질(테마 순서): 묘지 판석 · 늪 진흙 · 용암 현무암판(빛나는 틈) · 얼음판(금·반짝임) · 서고 마루+책장 벽 · 거미 굴 자갈 · 수몰 신전 타일(물막) · 뼈의 회랑 모자이크+납골 벽
 * 움직임 층(32도트 좌표, 테마에 필요한 것만): glow(용암 틈·균열) · wet(물막 반짝임) · glint(얼음 반짝임) · rune(보스방 문양). 투명도만 sin으로 바뀜(깜빡임 없음).
 * 보스방: 큰 판석 + 테두리 띠 + 원형 문양(바깥 고리·안쪽 고리·육각 선·룬 칸). 봉인되면 문양이 밝아지고 바깥 고리가 돈다.
 */
const FS=64;
/* 64도트 결(알갱이 + 미세 요철) 표: 칸마다 시작점을 달리해 반복이 보이지 않게 */
const FA_NZ=(()=>{const a=new Float32Array(4096);for(let y=0;y<64;y++)for(let x=0;x<64;x++){let v=0;for(const[sc,w]of[[2.5,.1],[6,.05]]){const fx=x/sc,fy=y/sc,ix=Math.floor(fx),iy=Math.floor(fy),tx=fx-ix,ty=fy-iy,P=Math.round(64/sc),h=(i,j)=>{const q=((((i%P)+P)%P)*73856093^(((j%P)+P)%P)*19349663)>>>0;return((Math.imul(q^(q>>>13),1274126177)>>>0)%1000)/1000;};const ux=tx*tx*(3-2*tx),uy=ty*ty*(3-2*ty),aa=h(ix,iy),bb=h(ix+1,iy),cc=h(ix,iy+1),dd=h(ix+1,iy+1);v+=((aa+(bb-aa)*ux+(cc-aa)*uy+(aa-bb-cc+dd)*ux*uy)-.5)*w*2;}const q=((x*374761393+y*668265263)>>>0);v+=(((Math.imul(q^(q>>>13),1274126177)>>>0)%1000)/1000-.5)*.07;a[y*64+x]=v;}return a;})();
const FA={c:null,glow:null,wet:null,glint:null,rune:null,boss:null,key:''};
const FA_STYLE=[
 {fl:'flag',wall:'brick',moss:'#3e5a34',rune:'#b89cff',dec:'crypt'},
 {fl:'mud',wall:'vine',moss:'#4e6a2c',rune:'#9be36a',dec:'swamp',wet:1},
 {fl:'basalt',wall:'basalt',moss:'#2a120a',rune:'#ff6a2a',dec:'lava',glow:'#ff6a1a'},
 {fl:'ice',wall:'ice',moss:'#cfe8ff',rune:'#9fe6ff',dec:'ice',glint:1},
 {fl:'plank',wall:'shelf',moss:'#4a3a2a',rune:'#ffd38a',dec:'archive'},
 {fl:'cobble',wall:'rock',moss:'#3a3a30',rune:'#c8e0a0',dec:'web'},
 {fl:'tile',wall:'wetstone',moss:'#2a6a5a',rune:'#5af0d0',dec:'drowned',wet:1},
 {fl:'mosaic',wall:'ossuary',moss:'#5a1a1a',rune:'#ff5a5a',dec:'bone'}];
const faStyle=()=>FA_STYLE[tIdx()]||FA_STYLE[0];
/* ---- 기본 도구 ---- */
const h2r=h=>{h=h.replace('#','');return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];};
function fhash(x,y,s){let h=(x*374761393+y*668265263+s*2246822519)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296;}
function vnoise(x,y,sc,s){const fx=x/sc,fy=y/sc,ix=Math.floor(fx),iy=Math.floor(fy),tx=fx-ix,ty=fy-iy,a=fhash(ix,iy,s),b=fhash(ix+1,iy,s),c=fhash(ix,iy+1,s),d=fhash(ix+1,iy+1,s),ux=tx*tx*(3-2*tx),uy=ty*ty*(3-2*ty);return a+(b-a)*ux+(c-a)*uy+(a-b-c+d)*ux*uy;}
/* 보로노이: [d1, d2, 칸 해시, 중심x, 중심y] */
function vor(x,y,S,s,o){const cx=Math.floor(x/S),cy=Math.floor(y/S);let d1=1e9,d2=1e9,h=0,px=0,py=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const gx=cx+i,gy=cy+j,fx=(gx+.15+.7*fhash(gx,gy,s))*S,fy=(gy+.15+.7*fhash(gx,gy,s+7))*S,d=Math.hypot(x-fx,y-fy);if(d<d1){d2=d1;d1=d;h=fhash(gx,gy,s+3);px=fx;py=fy;}else if(d<d2)d2=d;}o[0]=d1;o[1]=d2;o[2]=h;o[3]=px;o[4]=py;return o;}
const lerp3=(a,b,t,o)=>{o[0]=a[0]+(b[0]-a[0])*t;o[1]=a[1]+(b[1]-a[1])*t;o[2]=a[2]+(b[2]-a[2])*t;return o;};
/* 벽돌 줄: 줄마다 경계 위치 (무작위 너비) */
function rowBounds(W,rows,minW,maxW,s){const B=[];for(let r=0;r<rows;r++){const a=[];let x=-Math.floor(fhash(r,0,s)*maxW);while(x<W+maxW){a.push(x);x+=minW+Math.floor(fhash(r,a.length,s+1)*(maxW-minW));}B.push(a);}return B;}
function inRow(a,x){let lo=0,hi=a.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(a[m]<=x)lo=m;else hi=m-1;}return lo;}

function buildFloorArt(){if(typeof map==='undefined'||!map)return;const th=theme(),st=faStyle(),T2=TS,U=FS/TS,W=MW*FS,H=MH*FS,W32=MW*T2,H32=MH*T2,seed=(floor*7919+tIdx()*131)|0;
 const c=FA.c&&FA.c.width===W&&FA.c.height===H?FA.c:mkC(W,H),g=c.getContext('2d'),TI=g.createImageData(FS,FS),D=TI.data,DC=mkC(W32,H32),dg=DC.getContext('2d'),DI=dg.createImageData(W32,H32),DD=DI.data;g.clearRect(0,0,W,H);
 const half=(on)=>{if(!on)return null;const cc=mkC(W32,H32);return{c:cc,g:cc.getContext('2d'),img:cc.getContext('2d').createImageData(W32,H32)};};
 const GL=half(!!st.glow||st.wall==='basalt'),WT=half(!!st.wet),GT=half(!!st.glint),bossR=floor%5===0?rooms.find(r=>r.boss):null,RN=half(!!bossR);
 const P_=k=>h2r(th[k]),fl=P_('fl'),fl2=P_('fl2'),mo=P_('mo'),hi=P_('hi'),wa=P_('wa'),waH=P_('waH'),waM=P_('waM'),cap=P_('cap'),capH=P_('capH'),acc=h2r(th.acc||th.hi),moss=h2r(st.moss),rn=h2r(st.rune);
 const t3=[0,0,0],t4=[0,0,0],V=[0,0,0,0,0];
 const put=(x,y,r,gg,b)=>{const i=(y*FS+x)*4;D[i]=r;D[i+1]=gg;D[i+2]=b;D[i+3]=255;};
 const addL=(L,x,y,col,a)=>{if(!L)return;const i=((y|0)*W32+(x|0))*4,d=L.img.data;d[i]=Math.max(d[i],col[0]);d[i+1]=Math.max(d[i+1],col[1]);d[i+2]=Math.max(d[i+2],col[2]);d[i+3]=Math.max(d[i+3],Math.round(255*a));};
 const isF=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH&&map[idx(x,y)]>=1;
 const near8=(tx,ty)=>{for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(isF(tx+i,ty+j))return true;return false;};
 const B16=rowBounds(W32,H32/16+1,18,46,seed),B10=rowBounds(W32,H32/10+1,40,96,seed+5),B8=rowBounds(W32,H32/8+1,10,22,seed+9);
 const glowC=st.glow?h2r(st.glow):[255,110,30];
 /* ---------- 바닥 ---------- */
 const floorPx=(X,Y,o)=>{let n=vnoise(X,Y,22,seed),n2=fhash(X,Y,seed);
  switch(st.fl){
   case'flag':{const r=Math.floor(Y/16),a=B16[r],k=inRow(a,X),lx=X-a[k],ly=Y-r*16,w=a[k+1]-a[k],hh=fhash(k,r,seed+2);lerp3(hh<.4?fl:hh<.8?fl2:hi,fl,hh<.8?0:.6,o);
    if(lx===0||ly===0)lerp3(o,mo,.75,o);else if(lx===1||ly===1)lerp3(o,hi,.35,o);else if(ly===15||lx===w-1)lerp3(o,mo,.35,o);
    lerp3(o,n<.5?mo:hi,Math.abs(n-.5)*.35+(n2<.04?.25:0),o);const m=vnoise(X,Y,48,seed+4)+vnoise(X,Y,7,seed+5)*.25-.12;if(m>.7&&fhash(X*U|0,Y*U|0,seed+6)<(m-.7)*5)lerp3(o,moss,.32,o);break;}
   case'mud':{lerp3(fl,fl2,vnoise(X,Y,30,seed),o);const b=vnoise(X,Y,16,seed+3);if(b>.66)lerp3(o,mo,(b-.66)*1.2,o);else if(b<.3)lerp3(o,hi,(.3-b)*.8,o);
    if(n2<.012)lerp3(o,hi,.6,o);const w=vnoise(X,Y,56,seed+8);if(w>.64){lerp3(o,[20,40,30],.45,o);if(fhash(X*U|0,Y*U|0,seed)<.18)addL(WT,X,Y,[180,240,200],.55);}break;}
   case'basalt':{vor(X,Y,24,seed,V);const e=V[1]-V[0],hot=vnoise(X,Y,70,seed+5);if(e<1.4){lerp3(mo,[8,3,2],.7,o);if(hot>.5){lerp3(o,[120,40,10],(hot-.5)*1.2,o);addL(GL,X,Y,glowC,Math.min(1,(hot-.5)*2.4)*(1-e/1.4*.5));}}
    else{lerp3(lerp3(V[2]<.5?fl:fl2,mo,.45,t4),hi,Math.max(0,(1-V[0]/24))*.22,o);lerp3(o,mo,Math.abs(n-.5)*.4,o);if(n2<.025)lerp3(o,hi,.25,o);if(hot>.62&&e<4)lerp3(o,[90,30,8],(hot-.62)*(1-e/4)*1.4,o);}break;}
   case'ice':{vor(X,Y,46,seed,V);const e=V[1]-V[0];const sh=((X-V[3])+(Y-V[4]))/46;lerp3(V[2]<.5?fl:fl2,hi,Math.max(0,.35-sh*.35),o);
    if(e<1.1)lerp3(o,[230,246,255],.28,o);else if(e<2.2)lerp3(o,mo,.12,o);
    if(n2<.0025)addL(GT,X,Y,[240,250,255],.9);break;}
   case'plank':{const r=Math.floor(Y/10),a=B10[r],k=inRow(a,X),lx=X-a[k],ly=Y-r*10,w=a[k+1]-a[k],hh=fhash(k,r,seed+2);lerp3(lerp3(fl,[116,78,46],.55,t4),hi,.1+hh*.3,o);
    const gr=Math.sin((X+hh*90)*.21+vnoise(X,Y,7,seed)*4)*.5+.5;lerp3(o,mo,gr*.22,o);if(ly===0||lx===0)lerp3(o,mo,.8,o);else if(ly===9)lerp3(o,mo,.3,o);if((lx===3||lx===w-4)&&(ly===3||ly===6))lerp3(o,[200,180,120],.5,o);break;}
   case'cobble':{vor(X,Y,17,seed,V);const e=V[1]-V[0];if(e<2.2)lerp3(mo,[0,0,0],.3,o);else{lerp3(V[2]<.5?fl:fl2,hi,Math.max(0,(1-V[0]/14))*.45,o);lerp3(o,mo,(n2<.05?.3:0)+Math.abs(n-.5)*.3,o);}break;}
   case'tile':{const lx=X&15,ly=Y&15,ck=((X>>4)+(Y>>4))&1;lerp3(ck?fl:fl2,hi,fhash(X>>4,Y>>4,seed)*.18,o);if(lx===0||ly===0)lerp3(o,mo,.7,o);else if(lx===1||ly===1)lerp3(o,hi,.25,o);
    const al=vnoise(X,Y,26,seed+3);if(al>.62)lerp3(o,moss,(al-.62)*2.2,o);const w=vnoise(X,Y,60,seed+6);if(w>.55){lerp3(o,acc,.12,o);if(fhash(X*U|0,Y*U|0,seed+1)<.035)addL(WT,X,Y,[170,255,240],.45);}break;}
   case'mosaic':{const lx=X&7,ly=Y&7,bx=(X>>3)&7,by=(Y>>3)&7,ring=bx===0||by===0;const hh=fhash(X>>3,Y>>3,seed);lerp3(fl,ring?moss:acc,ring?.35+hh*.15:.08+hh*.18,o);
    if(lx===0||ly===0)lerp3(o,mo,.55,o);else if(lx===1||ly===1)lerp3(o,[255,255,255],.05,o);if(!ring&&hh<.05)lerp3(o,mo,.5,o);break;}}
  return o;};
 /* ---------- 벽 앞면 (아래가 바닥인 벽) ---------- */
 const facePx=(X,Y,o)=>{const lx=X&31,ly=Y&31,n=vnoise(X,Y,12,seed+20),n2=fhash(X,Y,seed+21);
  switch(st.wall){
   case'shelf':{lerp3(wa,waM,.2,o);if(lx<2||lx>29||ly<2||ly===11||ly===21||ly>29){lerp3(waH,wa,lx<2||ly<2?.2:.6,o);break;}
    const row=ly<11?0:ly<21?1:2,top=[2,12,22][row];const bk=Math.floor((lx-2)/3),hh=fhash(Math.floor(X/3),row+Math.floor(Y/32)*3,seed+22);const hgt=Math.floor(6+hh*3);
    if(ly-top<9-hgt){lerp3([8,6,6],wa,.2,o);break;}const cols=[[110,30,30],[30,40,90],[40,80,50],[120,80,40],[70,40,90],[150,120,60]];lerp3(cols[Math.floor(hh*cols.length)],[0,0,0],((X%3)===0?.35:0)+(ly===top+9-hgt?-.0:0),o);if(ly===top+9-hgt)lerp3(o,[230,200,120],.5,o);break;}
   case'ossuary':{lerp3(waM,[0,0,0],.3,o);const cx=lx%10,cy=(ly+2)%10,row=Math.floor((ly+2)/10);const sk=cx>=2&&cx<=7&&cy>=2&&cy<=7;if(sk){lerp3(acc,waH,.3+fhash(Math.floor(X/10),row+Math.floor(Y/32)*4,seed)*.3,o);if((cy===4&&(cx===3||cx===6))||(cy===6&&(cx===4||cx===5)))lerp3(o,[10,4,4],.85,o);if(cy===7)lerp3(o,[0,0,0],.25,o);}else if(n2<.05)lerp3(o,acc,.3,o);break;}
   case'ice':{lerp3(wa,waH,.25+.3*Math.sin(X*.7+n*6)*.5+.15,o);if(ly<4)lerp3(o,[235,248,255],.75-ly*.12,o);if(n2<.03)lerp3(o,[255,255,255],.35,o);break;}
   case'basalt':{const r=Math.floor(ly/8),off=(r&1)*8,bx=Math.floor((lx+off+Math.floor(X/32)*5)/16);const hh=fhash(bx+Math.floor(X/32)*3,r+Math.floor(Y/32)*4,seed+30);lerp3(wa,waH,hh*.35,o);
    if(ly%8===0||((lx+off)&15)===0){lerp3(o,[8,2,0],.75,o);if(hh<.35)addL(GL,X,Y,glowC,.65);}else if(ly%8===1)lerp3(o,waH,.3,o);lerp3(o,waM,Math.abs(n-.5)*.4,o);break;}
   case'rock':{lerp3(wa,waH,n*.5,o);const m=vnoise(X,Y,5,seed+31);if(m>.7)lerp3(o,waM,.6,o);if(n2<.04)lerp3(o,waH,.4,o);break;}
   case'wetstone':{const r=Math.floor(ly/16),bx=Math.floor((lx+(r&1)*8)/16);const hh=fhash(bx+Math.floor(X/32)*2,r+Math.floor(Y/32)*2,seed+33);lerp3(wa,waH,hh*.3,o);if(ly%16===0||((lx+(r&1)*8)&15)===0)lerp3(o,waM,.8,o);
    if(ly>20)lerp3(o,[10,30,30],(ly-20)/14,o);if(fhash(X,0,seed+34)<.05&&ly>6)lerp3(o,moss,.6,o);break;}
   default:{const r=Math.floor(ly/8),a=B8[(Math.floor(Y/32)*4+r)%B8.length],k=inRow(a,X),llx=X-a[k];const hh=fhash(k,r+Math.floor(Y/32)*4,seed+35);lerp3(wa,hh<.3?waM:waH,hh<.3?.35:hh*.2,o);
    if(ly%8===7||llx===0)lerp3(o,waM,.9,o);else if(ly%8===0)lerp3(o,waH,.45,o);lerp3(o,waM,Math.abs(n-.5)*.35,o);
    if(st.wall==='vine'&&fhash(X>>1,0,seed+36)<.12&&ly<4+fhash(X>>1,1,seed)*24)lerp3(o,moss,.75,o);}}
  if(ly<2)lerp3(o,waH,.55,o);if(ly>25)lerp3(o,[0,0,0],(ly-25)/7*.55,o);return o;};
 /* ---------- 벽 윗면 ---------- */
 const capPx=(X,Y,o)=>{const n=vnoise(X,Y,10,seed+40);lerp3(cap,capH,n*.55,o);if(fhash(X,Y,seed+41)<.03)lerp3(o,[0,0,0],.4,o);return o;};
 /* ---------- 칸 하나 그리기(처음 보일 때·남는 시간에) ---------- */
 const o=[0,0,0],done=new Uint8Array(MW*MH);
 const genTile=(tx,ty)=>{if(tx<0||ty<0||tx>=MW||ty>=MH)return;const k=idx(tx,ty);if(done[k])return;done[k]=1;const fT=map[k]>=1,face=!fT&&isF(tx,ty+1),inB=fT&&bossR&&tx>=bossR.x&&tx<bossR.x+bossR.w&&ty>=bossR.y&&ty<bossR.y+bossR.h;
  const wN=!isF(tx,ty-1),wS=!isF(tx,ty+1),wW=!isF(tx-1,ty),wE=!isF(tx+1,ty),wNW=!isF(tx-1,ty-1),wNE=!isF(tx+1,ty-1);
  const rimN=!fT&&!face&&isF(tx,ty-1),rimW=!fT&&isF(tx-1,ty),rimE=!fT&&isF(tx+1,ty);
  if(!fT&&!near8(tx,ty)){for(let i=0;i<FS*FS*4;i+=4){D[i]=cap[0];D[i+1]=cap[1];D[i+2]=cap[2];D[i+3]=255;}g.putImageData(TI,tx*FS,ty*FS);return;}
  const nzx=(fhash(tx,ty,seed+5)*64)|0,nzy=(fhash(tx,ty,seed+6)*64)|0;
  for(let fy=0;fy<FS;fy++)for(let fx=0;fx<FS;fx++){const x=fx/U,y=fy/U,X=tx*T2+x,Y=ty*T2+y;
   if(inB)bossPx(X,Y,o);
   else if(fT){floorPx(X,Y,o);let sh=0;if(wN)sh=Math.max(sh,y<12?(12-y)/12*.6:0);if(wW)sh=Math.max(sh,x<6?(6-x)/6*.38:0);if(wE)sh=Math.max(sh,x>25?(x-25)/6*.38:0);if(wS)sh=Math.max(sh,y>28?(y-28)/3*.2:0);
     if(!wN&&wNW&&x<6&&y<8)sh=Math.max(sh,(1-Math.hypot(x,y)/8)*.4);if(!wN&&wNE&&x>25&&y<8)sh=Math.max(sh,(1-Math.hypot(31-x,y)/8)*.4);
     if(sh>0)lerp3(o,[0,0,0],sh,o);}
   else if(face)facePx(X,Y,o);
   else{capPx(X,Y,o);if(rimN&&y>28)lerp3(o,waH,.45,o);if(rimW&&x<2)lerp3(o,waH,.3,o);if(rimE&&x>29)lerp3(o,waH,.3,o);}
   {const gr=(FA_NZ[(((fy+nzy)&63)<<6)|((fx+nzx)&63)])*(fT?1:.7)+1;put(fx,fy,o[0]*gr|0,o[1]*gr|0,o[2]*gr|0);}}
  g.putImageData(TI,tx*FS,ty*FS);for(const L of[GL,WT,GT,RN])if(L)L.g.putImageData(L.img,0,0,tx*T2,ty*T2,T2,T2);};
 /* ---------- 장식 (테마) ---------- */
 const R=seeded(seed+99),floors=[];for(let k=0;k<MW*MH;k++)if(map[k]>=1)floors.push(k);
 const blend=(X,Y,col,a)=>{X=Math.floor(X);Y=Math.floor(Y);if(X<0||Y<0||X>=W32||Y>=H32||a<=0)return;const i=(Y*W32+X)*4,A0=DD[i+3]/255,A=A0+a*(1-A0);for(let q=0;q<3;q++)DD[i+q]=(col[q]*a+DD[i+q]*A0*(1-a))/A;DD[i+3]=A*255;};
 const dec=(n,fn)=>{for(let i=0;i<n&&floors.length;i++){const k=floors[Math.floor(R()*floors.length)],tx=k%MW,ty=(k/MW)|0;if(bossR&&tx>=bossR.x&&tx<bossR.x+bossR.w&&ty>=bossR.y&&ty<bossR.y+bossR.h)continue;fn(tx*T2+4+Math.floor(R()*20),ty*T2+4+Math.floor(R()*20),tx,ty);}};
 const nearWall=(tx,ty)=>!isF(tx,ty-1)||!isF(tx-1,ty)||!isF(tx+1,ty);
 const crack=(X,Y)=>{let x=X,y=Y;for(let i=0;i<14;i++){blend(x,y,mo,.7);x+=R()<.5?1:0;y+=R()<.6?1:-1*(R()<.3?1:0);}};
 const bone=(X,Y,col)=>{const a=R()<.5;for(let i=0;i<6;i++)blend(X+(a?i:0),Y+(a?0:i),col,.85);blend(X-1,Y-1,col,.85);blend(X-1,Y+1,col,.85);blend(X+(a?6:1),Y+(a?-1:7),col,.85);blend(X+(a?6:-1),Y+(a?1:7),col,.85);};
 const blob=(X,Y,r,col,a)=>{for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const d=Math.hypot(i,j*1.3)/r;if(d<1)blend(X+i,Y+j,col,a*(1-d*d));}};
 switch(st.dec){
  case'crypt':dec(40,(X,Y)=>crack(X,Y));dec(14,(X,Y)=>bone(X,Y,[200,190,170]));dec(10,(X,Y)=>{for(let i=0;i<3;i++)blend(X+i*3,Y,[230,220,190],.6);});break;
  case'swamp':dec(20,(X,Y)=>blob(X,Y,5+Math.floor(R()*4),[20,40,25],.5));dec(30,(X,Y)=>{for(let i=0;i<8;i++){blend(X+i,Y+Math.round(Math.sin(i*.8)*2),[60,45,30],.7);}});dec(10,(X,Y)=>{blob(X,Y,3,[60,110,50],.7);blend(X,Y-3,[200,120,160],.8);});break;
  case'lava':dec(16,(X,Y)=>blob(X,Y,7,[0,0,0],.35));dec(18,(X,Y)=>{for(let i=0;i<4;i++){blend(X+i,Y-i,[20,10,20],.85);blend(X+i+1,Y-i,[120,70,140],.5);}});break;
  case'ice':for(const k of floors){const tx=k%MW,ty=(k/MW)|0;if(!nearWall(tx,ty)||R()<.3)continue;for(let y=0;y<T2;y++)for(let x=0;x<T2;x++){const d=Math.min(!isF(tx,ty-1)?y:99,!isF(tx-1,ty)?x:99,!isF(tx+1,ty)?31-x:99);if(d<8+vnoise(tx*T2+x,ty*T2+y,6,seed)*6)blend(tx*T2+x,ty*T2+y,[238,248,255],.55*(1-d/14));}}dec(12,(X,Y)=>crack(X,Y));break;
  case'archive':dec(26,(X,Y)=>{const w=4+Math.floor(R()*3),h=5+Math.floor(R()*2);for(let j=0;j<h;j++)for(let i=0;i<w;i++)blend(X+i,Y+j,j===1||j===3?[150,130,100]:[225,210,175],.85);});dec(6,(X,Y)=>blob(X,Y,4,[20,15,40],.6));break;
  case'web':for(const k of floors){const tx=k%MW,ty=(k/MW)|0;const cN=!isF(tx,ty-1),cW=!isF(tx-1,ty),cE=!isF(tx+1,ty);if(!(cN&&(cW||cE))||R()<.25)continue;const ox=cW?0:31,dir=cW?1:-1;for(let r=4;r<26;r+=5)for(let a=0;a<=10;a++){const an=a/10*Math.PI/2;const x=ox+dir*Math.round(Math.cos(an)*r),y=Math.round(Math.sin(an)*r);blend(tx*T2+x,ty*T2+y,[220,225,210],.55);}for(let s=0;s<4;s++){const an=s/3*Math.PI/2;for(let r=0;r<26;r++)blend(tx*T2+ox+dir*Math.round(Math.cos(an)*r),ty*T2+Math.round(Math.sin(an)*r),[220,225,210],.5);}}
   dec(8,(X,Y)=>{blob(X,Y,3,[235,230,215],.85);blob(X+5,Y+2,2,[235,230,215],.8);});break;
  case'drowned':dec(14,(X,Y)=>{blob(X,Y,9,[20,60,70],.45);for(let i=0;i<10;i++){const a=R()*6.28,r=R()*8;addL(WT,Math.round(X+Math.cos(a)*r),Math.round(Y+Math.sin(a)*r*.6),[190,255,245],.7);}});dec(10,(X,Y)=>{for(let i=0;i<6;i++)blend(X+Math.round(Math.sin(i)*2),Y-i,[50,150,110],.8);});break;
  case'bone':dec(20,(X,Y)=>bone(X,Y,[225,210,190]));dec(12,(X,Y)=>blob(X,Y,4+Math.floor(R()*4),[90,10,10],.55));dec(5,(X,Y)=>{blob(X,Y,3,[230,220,200],.95);blend(X-1,Y,[20,5,5],.9);blend(X+1,Y,[20,5,5],.9);blend(X,Y+2,[20,5,5],.7);});break;}
 /* ---------- 보스방 ---------- */
 FA.boss=null;let bossPx=null;
 if(bossR){const r=bossR,x0=r.x*T2,y0=r.y*T2,x1=(r.x+r.w)*T2,y1=(r.y+r.h)*T2,cx=(x0+x1)/2,cy=(y0+y1)/2,R0=Math.min(x1-x0,y1-y0)/2-14;
  const dark=lerp3(fl,[0,0,0],.35,[0,0,0]),pol=lerp3(hi,fl,.5,[0,0,0]),trim=lerp3(acc,[220,180,90],.5,[0,0,0]);
  const hexP=[];for(let i=0;i<6;i++){const a=-Math.PI/2+i*Math.PI/3;hexP.push([cx+Math.cos(a)*(R0-16),cy+Math.sin(a)*(R0-16)]);}
  const segD=(x,y,a,b)=>{const vx=b[0]-a[0],vy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*vx+(y-a[1])*vy)/(vx*vx+vy*vy)));return Math.hypot(x-a[0]-vx*t,y-a[1]-vy*t);};
  bossPx=(X,Y,o)=>{const lx=(X-x0)%64,ly=(Y-y0)%64;
   const hh=fhash(Math.floor((X-x0)/64),Math.floor((Y-y0)/64),seed+50);lerp3(dark,pol,.25+hh*.3+vnoise(X,Y,30,seed)*.15,o);if(lx===0||ly===0)lerp3(o,[0,0,0],.6,o);else if(lx===1||ly===1)lerp3(o,hi,.2,o);
   const eb=Math.min(X-x0,x1-1-X,Y-y0,y1-1-Y);if(eb<5){lerp3(o,eb===0||eb===4?[0,0,0]:trim,eb===0||eb===4?.5:.7,o);}
   const d=Math.hypot(X-cx,Y-cy);let carve=0;
   if(Math.abs(d-R0)<2.2)carve=1;else if(Math.abs(d-(R0-10))<1.2)carve=.8;
   else if(d<R0-10&&d>R0-22){const a=Math.atan2(Y-cy,X-cx),seg=Math.round(a/(Math.PI/12));const ca=seg*Math.PI/12,px=cx+Math.cos(ca)*(R0-16),py=cy+Math.sin(ca)*(R0-16);if(Math.abs(X-px)<2.5&&Math.abs(Y-py)<3.5&&fhash(seg,0,seed)<.8)carve=.9;}
   if(!carve&&d<R0-16)for(let j=0;j<6;j++){if(segD(X,Y,hexP[j],hexP[(j+2)%6])<1.1){carve=.7;break;}}
   if(!carve&&d<9)carve=d>6?.9:0;
   if(carve){lerp3(o,[0,0,0],.55*carve,o);addL(RN,X,Y,rn,carve);}
   return o;};
  FA.boss={cx:cx/T2,cy:cy/T2,r:R0/T2,col:st.rune};}
 dg.putImageData(DI,0,0);
 /* 생성 순서: 주인공에서 가까운 칸부터(남는 시간에 FA.idle로 채움) */
 const q=[];for(let k=0;k<MW*MH;k++)q.push(k);const px0=P?P.x:MW/2,py0=P?P.y:MH/2;q.sort((a,b)=>(Math.abs(a%MW-px0)+Math.abs((a/MW|0)-py0))-(Math.abs(b%MW-px0)+Math.abs((b/MW|0)-py0)));
 FA.gen=genTile;FA.q=q;FA.qi=0;FA.dec=DC;
 FA.c=c;FA.glow=GL&&GL.c;FA.wet=WT&&WT.c;FA.glint=GT&&GT.c;FA.rune=RN&&RN.c;FA.key=floor+':'+tIdx();FA.st=st;}

/* 매 프레임: 움직이는 층 (화면에 보이는 부분만 한 번에) */
function drawFloorMotion(camX,camY,x0,y0,x1,y1){if(!FA.c)return;const sx=x0*TS,sy=y0*TS,sw=(x1-x0+1)*TS,sh=(y1-y0+1)*TS,dx=Math.round(x0*TILE-camX),dy=Math.round(y0*TILE-camY),dw=(x1-x0+1)*TILE,dh=(y1-y0+1)*TILE,lv=UI.amb==='off'?.5:1;
 const lay=(L,a,ox=0)=>{if(!L||a<=0)return;ctx.globalAlpha=Math.min(1,a);ctx.drawImage(L,sx,sy,sw,sh,dx+ox,dy,dw,dh);};
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation='lighter';
 lay(FA.glow,(.55+.3*Math.sin(T*1.7))*lv);
 if(FA.wet){lay(FA.wet,(.22+.14*Math.sin(T*1.3))*lv);lay(FA.wet,(.18+.14*Math.sin(T*1.3+2.1))*lv,Math.round(K));}
 if(FA.glint){lay(FA.glint,(.35+.45*Math.max(0,Math.sin(T*2.2)))*lv);}
 if(FA.rune&&FA.boss){const be=enemies.find(e=>e.boss&&!e.dead),sealed=bossState==='sealed'&&be;const a=sealed?.6+.3*Math.sin(T*3):be?.22+.1*Math.sin(T*1.2):.12;lay(FA.rune,a);
  drawBossSigil(FA.boss,camX,camY,be,sealed?'fight':be?'wait':'done');}
 ctx.restore();}
/* 남는 시간에 아직 안 그린 칸을 채움(ms 예산) */
FA.idle=ms=>{if(!FA.gen||!FA.q||FA.qi>=FA.q.length)return;const t=performance.now();while(FA.qi<FA.q.length&&performance.now()-t<ms){const k=FA.q[FA.qi++];FA.gen(k%MW,(k/MW)|0);}};
