/* 심연의 계단 — 그리기
 * js 파일들은 index.html 순서대로 읽히며 최상위 선언을 서로 공유한다 (빌드 단계 없음). */
/* ================= 그리기 ================= */
let DPR=1,K=3,TILE=48,vign=null,lc=null,lctx=null,last=performance.now(),T=0;
const titleEmbers=[];
/* 무대 크기가 바뀔 때만 캔버스를 다시 만든다(같은 크기로 다시 대입하면 캔버스가 지워져 한 프레임 깜빡임).
 * 바뀐 경우에도 같은 자리에서 바로 한 프레임 그려 빈 화면이 보이지 않게 한다. */
/* HUD 자리: 카메라를 HUD 사이 빈 곳 가운데로, 보스 막대·미니맵 위치 */
const HUDL={oy:0,boy:0,bossY:34,mmY:8,mmW:0,mmH:0};
function hudLayout(){const sr=stage.getBoundingClientRect(),hs=$('hSt'),hc=$('hCard');if(!hs||!hc||sr.height<2)return;const mob=sr.width<620;
 const top=Math.max(hs.getBoundingClientRect().bottom,hc.getBoundingClientRect().bottom)-sr.top;HUDL.mmY=Math.max(8,hc.getBoundingClientRect().top-sr.top);
 HUDL.bossY=mob?Math.round(top+22):78;stage.style.setProperty('--hudB',Math.round(top)+'px');stage.style.setProperty('--bossY',HUDL.bossY+'px');const bot=mob?Math.min(sr.height*.36,250):130;HUDL.oy=mob?Math.round((top-bot)/2):0;HUDL.boy=mob?Math.round((HUDL.bossY+40-top)/2):24;
 const sd=$('side'),sdl=!mob&&sd&&sd.offsetParent?sd.getBoundingClientRect().left-sr.left:sr.width;HUDL.safe=[0,Math.round(top+8),Math.round(Math.min(sr.width,sdl)),Math.round(sr.height-bot)];}
/* ===== 방 종류별 배율 · 보이는 영역 =====
 * 도트 한 칸 = 정수 장치 픽셀(S)이어야 깜빡임·굵기 차이가 없다 → TILE=32·S(K=2S). 배율은 S를 바꿔 정한다.
 * 일반: S0, 보이는 영역 = 모바일 가운데 3:4 · PC 4:3. 정예(깨어 있는 정예가 시야에): S0≥4면 한 단계 줌아웃, 아니면 영역만 넓힘.
 * 보스방 안: 방 전체가 들어오는 가장 큰 S(대개 S0의 2/3 = 1.5배 줌아웃), 카메라는 방 가운데 고정, 영역 = 방 둘레. 영역 밖은 테마 배경. */
const VIEW={S0:3,S:3,mode:'normal',eliteT:0,masks:new Map(),room:null,box:null,snap:true};
function bossRoomOf(){if(floor%5!==0||!rooms)return null;const r=rooms.find(r=>r.boss);if(!r||!P)return null;return(P.x>=r.x&&P.x<r.x+r.w&&P.y>=r.y&&P.y<r.y+r.h)?r:null;}
function viewWant(dt){const br=bossRoomOf();VIEW.room=br;
 if(br){let S=Math.max(1,Math.round(VIEW.S0/((BAL.view||{}).bossZoom||1.2)*2)/2);
  /* PC는 방 전체(둘레 벽 포함)가 한 화면에 들어오게. 모바일은 1.2배만 줄이고 방 안에서 따라감 */
  if(cv.width/DPR>=620){const fit=Math.floor(Math.min(cv.width/((br.w+3.4)*32),(cv.height-150*DPR)/((br.h+4)*32))*2)/2;S=Math.max(1,Math.min(S,fit));}
  return['boss',S];}
 if(enemies.some(e=>e.elite&&!e.dead&&e.alert&&!e.dormant&&vis[idx(e.x,e.y)]))VIEW.eliteT=2.5;else VIEW.eliteT=Math.max(0,VIEW.eliteT-dt);
 if(VIEW.eliteT>0)return['elite',VIEW.SN!==VIEW.S0?VIEW.S0:VIEW.S0>=4?VIEW.S0-1:VIEW.S0];return['normal',VIEW.SN||VIEW.S0];}
function viewSet(mode,S,anim){const old=VIEW.S;if(old!==S||(mode==='boss')!==(VIEW.mode==='boss'))VIEW.snap=true;VIEW.mode=mode;VIEW.S=S;K=2*S;TILE=K*16;if(anim&&old!==S&&UI.shake!==false){const f=viewFocus();cv.style.transition='none';cv.style.transformOrigin=`${f[0]/DPR}px ${f[1]/DPR}px`;cv.style.transform=`scale(${(old/S).toFixed(3)})`;void cv.offsetWidth;cv.style.transition='transform .38s cubic-bezier(.2,.7,.2,1)';cv.style.transform='';}}
/* 화면에서 초점(캐릭터 또는 보스방 가운데)이 놓일 자리 */
const viewFocus=()=>VIEW.mode==='boss'?[cv.width/2,(cv.height/2+HUDL.oy*DPR+HUDL.boy*DPR)]:[cv.width/2,cv.height/2+HUDL.oy*DPR];
/* 보스방: 방(둘레 벽 포함)이 화면보다 작으면 방 가운데 고정, 크면 캐릭터를 따라가되 방 밖으로는 넘어가지 않음.
 * 배율이 정수가 아닐 때(2.5 등)는 카메라를 도트 2칸 단위로 맞춰 도트 굵기 무늬가 흔들리지 않게 한다. */
const camOf=()=>{const[fx,fy]=viewFocus();let cx,cy;
 if(VIEW.mode==='boss'&&VIEW.room){const r=VIEW.room,W=cv.width,H=cv.height,m=1.6*TILE;
  const x0=r.x*TILE-m,x1=(r.x+r.w)*TILE+m,y0=(r.y-1)*TILE-m,y1=(r.y+r.h)*TILE+m,px=P.dx*TILE+TILE/2,py=P.dy*TILE+TILE/2;
  cx=(x1-x0<=W)?(x0+x1)/2-fx:clamp(px-fx,x0,x1-W);cy=(y1-y0<=H)?(y0+y1)/2-fy:clamp(py-fy,y0,y1-H);}
 else{cx=P.dx*TILE+TILE/2-fx;cy=P.dy*TILE+TILE/2-fy;}
 if(VIEW.S%1){const q=2*VIEW.S;return[Math.round(cx/q)*q,Math.round(cy/q)*q];}return[Math.round(cx),Math.round(cy)];};
/* 보이는 영역(장치 픽셀) */
function viewRect(camX,camY){const W=cv.width,H=cv.height,mob=W/DPR<620,[fx,fy]=viewFocus();
 if(VIEW.mode==='boss'&&VIEW.room){const r=VIEW.room,m=TILE*2.2;return[r.x*TILE-camX-m,(r.y-1)*TILE-camY-m,r.w*TILE+2*m,(r.h+1)*TILE+2*m,TILE*1.1];}
 const big=VIEW.mode==='elite'&&VIEW.S===VIEW.S0;
 if(mob){const box=(BAL.view||{}).mobBox;if(!box)return[0,0,W,H,46*DPR];const w=W,h=Math.min(H,W*box+(big?110*DPR:0));return[0,fy-h/2,w,h,46*DPR];}
 return[0,0,W,H,60*DPR];}
/* 가장자리가 부드럽게 사라지는 가림판(크기별로 한 번만 만듦) */
function viewMask(w,h,fe){w=Math.max(2,Math.round(w));h=Math.max(2,Math.round(h));fe=Math.max(1,Math.round(fe));const key=w+'x'+h+'x'+fe;let c=VIEW.masks.get(key);if(c)return c;if(VIEW.masks.size>8)VIEW.masks.clear();
 c=mkC(w,h);const g=c.getContext('2d'),im=g.createImageData(w,h),d=im.data,ss=t=>t<=0?0:t>=1?1:t*t*(3-2*t),cx=new Float32Array(w),cy=new Float32Array(h);
 for(let x=0;x<w;x++)cx[x]=ss(Math.min(x,w-1-x)/fe);for(let y=0;y<h;y++)cy[y]=ss(Math.min(y,h-1-y)/fe);
 for(let y=0,i=3;y<h;y++)for(let x=0;x<w;x++,i+=4)d[i]=255*cx[x]*cy[y];g.putImageData(im,0,0);VIEW.masks.set(key,c);return c;}
function applyView(camX,camY,dt){const W=cv.width,H=cv.height,t=viewRect(camX,camY),b=VIEW.box;
 /* 영역 크기는 부드럽게 따라감(보스방 전환처럼 배율이 바뀌는 때는 바로) */
 if(!b||VIEW.snap){VIEW.box=t.slice();VIEW.snap=false;}else{const k=1-Math.exp(-(dt||0)*9);for(let i=0;i<4;i++)b[i]+=(t[i]-b[i])*k;b[4]=t[4];}
 const[x,y,w,h,fe]=VIEW.box;const X=Math.round(x),Y=Math.round(y),Wd=Math.round(w),Hd=Math.round(h);
 ctx.save();ctx.globalCompositeOperation='destination-in';ctx.drawImage(viewMask(t[2],t[3],fe),X,Y,Wd,Hd);ctx.restore();
 if(Y>0)ctx.clearRect(0,0,W,Y);if(Y+Hd<H)ctx.clearRect(0,Y+Hd,W,H);if(X>0)ctx.clearRect(0,0,X,H);if(X+Wd<W)ctx.clearRect(X+Wd,0,W,H);}
function resize(){const r=stage.getBoundingClientRect();if(r.width<2||r.height<2)return;const dpr=Math.min(3,window.devicePixelRatio||1),nw=Math.max(1,Math.round(r.width*dpr)),nh=Math.max(1,Math.round(r.height*dpr));if(lc&&nw===cv.width&&nh===cv.height&&dpr===DPR)return;DPR=dpr;cv.width=nw;cv.height=nh;
 const mob=r.width<620;const across=mob?9.5:19,down=mob?9:11;VIEW.S0=clamp(Math.round(Math.min(cv.width/across,cv.height/down)/32),1,5);VIEW.SN=mob?clamp(Math.round(VIEW.S0*((BAL.view||{}).mobNormal||1)),1,6):VIEW.S0;VIEW.masks.clear();VIEW.snap=true;if(P&&map&&rooms){const[m,S]=viewWant(0);viewSet(m,S,false);}else viewSet('normal',VIEW.S0,false);
 lc=mkC(cv.width,cv.height);lctx=lc.getContext('2d');hudLayout();
 vign=mkC(cv.width,cv.height);const g=vign.getContext('2d');const R=Math.max(cv.width,cv.height)*.65;const gr=g.createRadialGradient(cv.width/2,cv.height/2,R*.4,cv.width/2,cv.height/2,R);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=gr;g.fillRect(0,0,cv.width,cv.height);;if(P&&map&&typeof drawFrame==='function')try{drawFrame(last);}catch(e){}}
/* ===== 모션 요청 2): 처치·레벨업·상자 ===== */
/* 처치: 흰 번쩍임(0.12초, 살짝 부풂) → 도트 조각으로 부서져 흩어짐(중력·서서히 사라짐). 조각 궤적은 시드로 고정해 깜빡임 없음 */
function drawShatter(c,px,py){const src=SPR[c.spr]||SPR.rat,t=c.t,s=TILE*(c.sc||1),ox=px+(TILE-s)/2,oy=py+TILE-s;
 if(t<.12){const k=1+.08*(t/.12);ctx.save();ctx.translate(ox+s/2,oy+s*.6);ctx.scale(c.flip?-k:k,k);ctx.drawImage((SPRW[c.spr]||src),-s/2,-s*.6,s,s);ctx.restore();return;}
 const N=6,bw=src.width/N,bh=src.height/N,dw=s/N,dh=s/N,u=(t-.12)/.5,al=Math.max(0,1-u*u);
 let seed=c.seed||(c.seed=1+Math.floor(Math.random()*9973));const rnd2=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
 ctx.globalAlpha=al;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const vx=(i-(N-1)/2)/N*2.2+(rnd2()-.5)*.8,vy=-(.6+rnd2()*1.1)+(j-(N-1)/2)/N*.6,spin=(rnd2()-.5)*.6;
  const sx=(c.flip?N-1-i:i)*bw,sy=j*bh,x=ox+i*dw+vx*u*TILE,y=oy+j*dh+(vy*u+2.2*u*u)*TILE;
  ctx.save();ctx.translate(Math.round(x+dw/2),Math.round(y+dh/2));ctx.rotate(spin*u*3);if(c.flip)ctx.scale(-1,1);ctx.drawImage(src,sx,sy,bw,bh,-dw/2,-dh/2,dw*(1-u*.35),dh*(1-u*.35));ctx.restore();}
 ctx.globalAlpha=1;}
/* 레벨업: 금빛 기둥이 솟고 LEVEL UP 도트 글자가 떠오름 */
function drawLvUp(f,a,sp){const[px,py]=sp(f.x,f.y),t=1-a,h=TILE*3.2*Math.min(1,t*3),w=TILE*.62*(t<.7?1:1-(t-.7)/.3);
 ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createLinearGradient(0,py+TILE,0,py+TILE-h);g.addColorStop(0,'rgba(255,220,120,.85)');g.addColorStop(.6,'rgba(255,200,90,.35)');g.addColorStop(1,'rgba(255,200,90,0)');
 ctx.fillStyle=g;ctx.globalAlpha=Math.min(1,a*1.6);ctx.fillRect(Math.round(px+TILE/2-w/2),Math.round(py+TILE-h),Math.round(w),Math.round(h));
 ctx.fillStyle='rgba(255,250,220,.9)';ctx.fillRect(Math.round(px+TILE/2-w*.12),Math.round(py+TILE-h),Math.max(1,Math.round(w*.24)),Math.round(h));ctx.restore();
 const ty=py-TILE*.3-t*TILE*.9,fs=Math.max(10,Math.round(TILE*.34));ctx.save();ctx.globalAlpha=t<.15?t/.15:Math.min(1,a*2.2);ctx.font=`900 ${fs}px 'Cinzel','Hahmlet',serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=Math.max(2,fs*.18);ctx.strokeStyle='#2a1406';ctx.strokeText('LEVEL UP',Math.round(px+TILE/2),Math.round(ty));ctx.fillStyle='#ffe9a8';ctx.fillText('LEVEL UP',Math.round(px+TILE/2),Math.round(ty));ctx.restore();}
/* 상자 열림: 뚜껑이 들리며 빛줄기, 안에서 별빛이 튀어나옴 */
function drawChestOpen(f,a,sp){const[px,py]=sp(f.x,f.y),t=1-a,src=SPR.chest;if(!src)return;const s=TILE*sprSc('chest'),ox=px+(TILE-s)/2,oy=py+TILE-s,lid=.42;
 const lift=Math.min(1,t*4),al=t<.75?1:1-(t-.75)/.25;
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=al*.9*Math.min(1,t*5);const cx=px+TILE/2,cy=oy+s*lid;
 for(let i=0;i<5;i++){const an=-PI/2+(i-2)*.32+Math.sin(t*6+i)*.04,L=TILE*(1.1+.5*Math.sin(i*1.7+t*4));ctx.strokeStyle=i%2?'rgba(255,220,130,.55)':'rgba(255,245,200,.7)';ctx.lineWidth=Math.max(1,K*1.4);ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(an)*L,cy+Math.sin(an)*L);ctx.stroke();}
 const g=ctx.createRadialGradient(cx,cy,0,cx,cy,TILE*.9);g.addColorStop(0,'rgba(255,230,150,.8)');g.addColorStop(1,'rgba(255,200,90,0)');ctx.fillStyle=g;ctx.fillRect(cx-TILE,cy-TILE,TILE*2,TILE*2);ctx.restore();
 ctx.globalAlpha=al;const sh=src.height;
 ctx.drawImage(src,0,sh*lid,src.width,sh*(1-lid),ox,oy+s*lid,s,s*(1-lid));
 ctx.save();ctx.translate(ox+s*.15,oy+s*lid);ctx.rotate(-.5*lift);ctx.translate(0,-TILE*.12*lift);ctx.drawImage(src,0,0,src.width,sh*lid,-s*.15,-s*lid,s,s*lid);ctx.restore();
 if(t>.15){const u=(t-.15)/.85,sy=cy-TILE*1.1*Math.sin(Math.min(1,u*1.6)*PI/2),r=Math.max(2,K*1.6)*(1-u*.3);ctx.fillStyle='#fff6c8';ctx.globalAlpha=al;ctx.fillRect(Math.round(cx-r/2),Math.round(sy-r*1.5),Math.round(r),Math.round(r*3));ctx.fillRect(Math.round(cx-r*1.5),Math.round(sy-r/2),Math.round(r*3),Math.round(r));}
 ctx.globalAlpha=1;}
/* 주인공 외형: 주 계열(1단계 이상)이 있으면 계열 외형, 없으면 기본 */
function heroSpr(){if(typeof P!=='undefined'&&P&&typeof primary==='function'){const k=primary();if(k&&SPR['player_'+k])return'player_'+k;}return'player';}
function sprite(name,px,py,scale=1,flip=false,set=SPR){const c=set[name],s=TILE*scale,ox=Math.round(px+(TILE-s)/2),oy=Math.round(py+TILE-s);if(flip){ctx.save();ctx.translate(ox+s,oy);ctx.scale(-1,1);ctx.drawImage(c,0,0,s,s);ctx.restore();}else ctx.drawImage(c,ox,oy,s,s);}
function drawW(type,cx,cy,ang,sc=.78){const s=K*sc;ctx.save();ctx.translate(cx,cy);ctx.rotate(ang+PI/4);ctx.drawImage(WSPR[type],-2.5*s,-13.5*s,16*s,16*s);ctx.restore();}
function drawBow(cx,cy,ang,pull,sc=.8){const s=K*sc;ctx.save();ctx.translate(cx,cy);if(PX_ON){ctx.save();ctx.rotate(ang+PI*.75);ctx.drawImage(WSPR.bow,-8*s,-8*s,16*s,16*s);ctx.restore();ctx.rotate(ang);if(pull<=0){ctx.restore();return;}}else{ctx.rotate(ang);ctx.drawImage(WSPR.bow,-10*s,-8*s,16*s,16*s);}
 const sx=(-5-pull*4)*s;ctx.strokeStyle='#efe6d0';ctx.lineWidth=Math.max(1,s*.7);ctx.beginPath();ctx.moveTo(-5*s,-6*s);ctx.lineTo(sx,0);ctx.lineTo(-5*s,6*s);ctx.stroke();
 if(pull>0){ctx.fillStyle='#a06e3c';ctx.fillRect(sx,-s*.5,9*s,s);ctx.fillStyle='#f6f2ea';ctx.fillRect(sx+8*s,-s,2*s,2*s);}ctx.restore();}
function drawSlash(cx,cy,a0,a1,r,f,col,w=2.6){if(a1<a0)[a0,a1]=[a1,a0];const al=Math.max(0,1-f);ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=col;ctx.globalAlpha=al*.9;ctx.lineWidth=K*w*(1-f*.4);ctx.lineCap='round';ctx.beginPath();ctx.arc(cx,cy,r,a0,a1);ctx.stroke();ctx.globalAlpha=al*.4;ctx.lineWidth=K*w*2.2;ctx.beginPath();ctx.arc(cx,cy,r*.82,a0+(a1-a0)*.3,a1);ctx.stroke();ctx.restore();}
function drawTorch(px,py,seed){const k=K,fr=Math.floor(T*7+seed)%3;ctx.fillStyle='#3a2a1a';ctx.fillRect(px+7*k,py+9*k,2*k,5*k);ctx.fillStyle='#5c3a22';ctx.fillRect(px+6*k,py+8*k,4*k,2*k);
 const fl=[[[7,4,2,4],[6,5,4,3],[7,2,1,2]],[[7,4,2,4],[6,5,4,3],[8,2,1,2]],[[7,3,2,5],[6,5,4,3],[7,1,1,2]]][fr];ctx.fillStyle='#ff7a2a';for(const[a,b,c,d]of fl)ctx.fillRect(px+a*k,py+b*k,c*k,d*k);ctx.fillStyle='#ffd36a';ctx.fillRect(px+7*k,py+5*k,2*k,3*k);ctx.fillStyle='#fff6d0';ctx.fillRect(px+7*k,py+6*k,1*k,2*k);}
function drawHaz(h,px,py,x,y){const k=K,n=noise[idx(x,y)];
 if(h.type==='lava'){/* 용암 웅덩이: 가장자리 굳은 껍질 + 안쪽 흐르는 밝은 띠 */const same=(a,b)=>{const q=haz.get(idx(x+a,y+b));return q&&q.type==='lava';},p=.5+.5*Math.sin(T*1.4+n*6);
  ctx.fillStyle='#9a2e0e';ctx.fillRect(px,py,TILE,TILE);ctx.fillStyle=`rgb(${210+Math.round(30*p)},${80+Math.round(40*p)},24)`;ctx.fillRect(px+2*k,py+2*k,TILE-4*k,TILE-4*k);
  ctx.fillStyle='#2a0e06';const e=Math.round((1+n)*k);if(!same(0,-1))ctx.fillRect(px,py,TILE,e+k);if(!same(-1,0))ctx.fillRect(px,py,e,TILE);if(!same(1,0))ctx.fillRect(px+TILE-e,py,e,TILE);if(!same(0,1))ctx.fillRect(px,py+TILE-e,TILE,e);
  for(let j=0;j<2;j++){const f=(T*.25+n+j*.5)%1;ctx.fillStyle=`rgba(255,224,130,${.55*Math.sin(Math.PI*f)})`;ctx.fillRect(px+Math.round((2+f*9)*k),py+Math.round((4+j*6+n*2)*k),4*k,k);}
  ctx.fillStyle='#5a1a08';ctx.fillRect(px+(6+Math.floor(n*4))*k,py+(7+Math.floor(n*3))*k,2*k,k);}
 else if(h.type==='mire'){/* 테마 물: 늪 녹색 / 거미 굴 끈적이 / 수몰 신전 청록 물. 가장자리는 이웃이 물이 아니면 어두운 테두리 */const am=theme().amb,C=am==='drip'?['#0e3a3e','#1c5a5a','#7af0e0']:am==='spider'?['#23261c','#3a3f2c','#c8d0a0']:['#1e3a1c','#35582c','#9be36a'];
  const same=(a,b)=>{const q=haz.get(idx(x+a,y+b));return q&&q.type==='mire';};ctx.globalAlpha=.86;ctx.fillStyle=C[1];ctx.fillRect(px,py,TILE,TILE);ctx.fillStyle=C[0];if(!same(0,-1))ctx.fillRect(px,py,TILE,2*k);if(!same(-1,0))ctx.fillRect(px,py,k,TILE);if(!same(1,0))ctx.fillRect(px+TILE-k,py,k,TILE);if(!same(0,1))ctx.fillRect(px,py+TILE-k,TILE,k);
  const w=(T*.6+n*7)%1;ctx.globalAlpha=.28*Math.sin(Math.PI*w);ctx.fillStyle=C[2];ctx.fillRect(px+Math.round((2+w*8)*k),py+Math.round((4+n*6)*k),4*k,k);ctx.fillRect(px+Math.round((9-w*6)*k),py+Math.round((10-n*3)*k),3*k,k);ctx.globalAlpha=1;}
 else if(h.type==='frost'){ctx.fillStyle='#8fb8d8';ctx.globalAlpha=.55;ctx.fillRect(px,py,TILE,TILE);ctx.globalAlpha=1;ctx.fillStyle='#e8f6ff';ctx.fillRect(px+3*k,py+4*k,k,k);ctx.fillRect(px+11*k,py+9*k,k,k);ctx.fillRect(px+7*k,py+12*k,k,k);ctx.fillStyle='#ffffff55';ctx.fillRect(px+2*k,py+2*k,6*k,k);}
 else if(h.type==='fire'||h.type==='pyre'){const fr=Math.floor(T*8+n*3)%2;ctx.fillStyle='#2a1410';ctx.fillRect(px+3*k,py+13*k,10*k,k);for(const[q,hh]of[[4,5+fr],[7,8-fr],[10,6+fr]]){ctx.fillStyle='#e0501a';ctx.fillRect(px+q*k,py+(13-hh)*k,3*k,hh*k);ctx.fillStyle='#ff9a3a';ctx.fillRect(px+q*k,py+(14-hh)*k+k,2*k,(hh-2)*k);ctx.fillStyle='#ffe08a';ctx.fillRect(px+(q+.5)*k,py+10*k,k,3*k);}}
 else if(h.type==='gas'){ctx.globalAlpha=.32;ctx.fillStyle='#7be36a';ctx.beginPath();ctx.arc(px+TILE/2+Math.sin(T+n*6)*k*2,py+TILE/2,TILE*.55,0,6.283);ctx.fill();ctx.globalAlpha=1;}}
function drawDoor(px,py,sealed){if(PX_ON&&SPR.doorC){sprite(sealed?"doorS":"doorC",px,py);return;}const k=K,b=enemies.find(e=>e.boss),col=b?(INTRO[b.spr]||INTRO.lord).c1:'#f7d98e';
 ctx.fillStyle='#120d18';ctx.fillRect(px,py,TILE,TILE);ctx.fillStyle='#5a5170';ctx.fillRect(px,py,TILE,2*k);ctx.fillRect(px,py,2*k,TILE);ctx.fillRect(px+TILE-2*k,py,2*k,TILE);ctx.fillStyle='#8a80a0';ctx.fillRect(px,py,TILE,k);
 ctx.fillStyle='#5c3a22';ctx.fillRect(px+2*k,py+2*k,12*k,14*k);ctx.fillStyle='#43291a';for(const i of[4,7,10,12])ctx.fillRect(px+i*k,py+2*k,k,14*k);ctx.fillStyle='#1a1018';ctx.fillRect(px+8*k-Math.max(1,k>>2),py+2*k,Math.max(1,k>>1),14*k);
 ctx.fillStyle='#2e2e44';ctx.fillRect(px+2*k,py+5*k,12*k,2*k);ctx.fillRect(px+2*k,py+12*k,12*k,2*k);ctx.fillStyle='#a6a0c0';for(const i of[3,6,10,13]){ctx.fillRect(px+i*k,py+5*k,k,k);ctx.fillRect(px+i*k,py+12*k,k,k);}
 ctx.fillStyle=col;ctx.fillRect(px+7*k,py+8*k,2*k,3*k);ctx.fillRect(px+6*k,py+9*k,4*k,k);ctx.fillStyle='#fff6d0';ctx.fillRect(px+7*k,py+9*k,k,k);
 if(sealed){ctx.strokeStyle='#ff4a5a';ctx.lineWidth=k;ctx.beginPath();ctx.moveTo(px+2*k,py+3*k);ctx.lineTo(px+14*k,py+15*k);ctx.moveTo(px+14*k,py+3*k);ctx.lineTo(px+2*k,py+15*k);ctx.stroke();}}
function drawTrap(t,px,py){const k=K;
 switch(t.type){
  case'spike':ctx.fillStyle='#4a4458';ctx.fillRect(px+2*k,py+2*k,12*k,12*k);ctx.fillStyle='#211c2a';for(const[a,b]of[[4,4],[10,4],[4,10],[10,10],[7,7]])ctx.fillRect(px+a*k,py+b*k,2*k,2*k);if(t.fx>0){ctx.fillStyle='#d8d2e6';for(const[a,b]of[[4,4],[10,4],[4,10],[10,10],[7,7]]){ctx.fillRect(px+a*k,py+(b-3)*k,2*k,3*k);ctx.fillRect(px+(a+.5)*k,py+(b-4)*k,k,k);}}break;
  case'dart':ctx.fillStyle='#4a4458';ctx.fillRect(px+5*k,py+5*k,6*k,6*k);ctx.fillStyle='#16111f';ctx.fillRect(px+7*k,py+7*k,2*k,2*k);ctx.fillStyle='#8d859c';ctx.fillRect(px+5*k,py+5*k,6*k,k);break;
  case'gas':ctx.fillStyle='#2e3a2c';ctx.fillRect(px+3*k,py+3*k,10*k,10*k);ctx.fillStyle='#7be36a';for(let i=0;i<4;i++)ctx.fillRect(px+(4+i*2)*k,py+4*k,k,8*k);break;
  case'alarm':ctx.strokeStyle='#ff5a5a';ctx.lineWidth=k;ctx.strokeRect(px+3*k,py+3*k,10*k,10*k);ctx.fillStyle='#ff5a5a';ctx.fillRect(px+7*k,py+5*k,2*k,4*k);ctx.fillRect(px+7*k,py+10*k,2*k,k);break;
  case'web':ctx.strokeStyle='rgba(240,236,250,.85)';ctx.lineWidth=Math.max(1,k*.6);ctx.beginPath();for(let i=0;i<4;i++){const a=i*PI/4;ctx.moveTo(px+TILE/2-Math.cos(a)*TILE*.45,py+TILE/2-Math.sin(a)*TILE*.45);ctx.lineTo(px+TILE/2+Math.cos(a)*TILE*.45,py+TILE/2+Math.sin(a)*TILE*.45);}ctx.stroke();ctx.beginPath();ctx.arc(px+TILE/2,py+TILE/2,TILE*.2,0,6.283);ctx.arc(px+TILE/2,py+TILE/2,TILE*.36,0,6.283);ctx.stroke();break;
  case'vent':ctx.fillStyle='#2a2028';ctx.fillRect(px+2*k,py+2*k,12*k,12*k);ctx.fillStyle=t.hot?`rgba(255,${90+Math.floor(60*Math.sin(T*10))},40,.95)`:'#4a3a38';for(let i=0;i<4;i++)ctx.fillRect(px+3*k,py+(3+i*3)*k,10*k,2*k);if(t.hot){ctx.strokeStyle='#ff8a3a';ctx.lineWidth=k;ctx.strokeRect(px+k,py+k,TILE-2*k,TILE-2*k);}break;}}
function drawTitle(dt){const W=cv.width,H=cv.height,tl=TILES[0];ctx.fillStyle='#07060b';ctx.fillRect(0,0,W,H);
 const cols=Math.ceil(W/TILE)+1,rows=Math.ceil(H/TILE)+1,cx=Math.floor(cols/2),ox=Math.round(W/2-(cx+.5)*TILE);
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const px=ox+x*TILE,py=y*TILE;const fl=Math.abs(x-cx)<=2;if(fl)ctx.drawImage(tl,((x*7+y*3)%4)*TS,0,TS,TS,px,py,TILE,TILE);else ctx.drawImage(tl,(Math.abs(x-cx)===3?4:5)*TS,0,TS,TS,px,py,TILE,TILE);}
 const sy=Math.floor(rows*.62);ctx.drawImage(SPR.stairs,ox+cx*TILE,sy*TILE,TILE,TILE);
 const ty=[1,4,7].filter(r=>r<rows);for(const r of ty){drawTorch(ox+(cx-3)*TILE,r*TILE,r);drawTorch(ox+(cx+3)*TILE,r*TILE,r+3);}
 sprite(heroSpr(),ox+cx*TILE,(sy-2)*TILE);drawW('sword',ox+cx*TILE+TILE*.72,(sy-2)*TILE+TILE*.62,-PI/3);
 if(titleEmbers.length<40&&Math.random()<.5)titleEmbers.push({x:Math.random()*W,y:H+10,v:rnd(15,40)*DPR,s:rnd(1,2.5)*DPR,a:rnd(.3,.8)});
 const g=lctx;g.globalCompositeOperation='source-over';g.fillStyle='rgba(4,3,10,.9)';g.fillRect(0,0,W,H);g.globalCompositeOperation='destination-out';
 const L=(x,y,r,a)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(0,0,0,${a})`);gr.addColorStop(.5,`rgba(0,0,0,${a*.7})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);};
 for(const r of ty){const p=3.3+.12*Math.sin(T*2.2+r);L(ox+(cx-2.5)*TILE,r*TILE+TILE*.4,p*TILE,1);L(ox+(cx+3.5)*TILE,r*TILE+TILE*.4,p*TILE,1);}L(ox+(cx+.5)*TILE,(sy+.5)*TILE,2.5*TILE,.8);L(ox+(cx+.5)*TILE,(sy-1.5)*TILE,3*TILE,.9);
 ctx.drawImage(lc,0,0);
 ctx.globalCompositeOperation='lighter';for(const e of titleEmbers){e.y-=e.v*dt;e.x+=Math.sin(e.y*.02)*.3*DPR;ctx.globalAlpha=e.a*Math.min(1,e.y/(H*.4));ctx.fillStyle='#ff9a4a';ctx.fillRect(Math.round(e.x),Math.round(e.y),e.s,e.s);}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 for(let i=titleEmbers.length-1;i>=0;i--)if(titleEmbers[i].y<-10)titleEmbers.splice(i,1);
 if(vign)ctx.drawImage(vign,0,0);}
function draw(now){requestAnimationFrame(draw);drawFrame(now);}
function drawFrame(now){bgmPick();let dt=Math.max(0,Math.min(.05,(now-last)/1000));last=now;if(hitStop>0){hitStop-=dt;dt=0;}else if(slowMo>0){slowMo-=dt;dt*=.3;}T+=dt;ctx.imageSmoothingEnabled=false;
 if(!lc)return;if(!P||!map){drawTitle(dt);return;}
 const L=Math.min(1,dt*16);P.dx+=(P.x-P.dx)*L;P.dy+=(P.y-P.dy)*L;if(Math.abs(P.x-P.dx)<.01)P.dx=P.x;if(Math.abs(P.y-P.dy)<.01)P.dy=P.y;
 for(const e of enemies){e.dx+=(e.x-e.dx)*L;e.dy+=(e.y-e.dy)*L;if(e.flashD>0)e.flashD-=dt;else e.flash=Math.max(0,e.flash-dt);if(e.hitD>0)e.hitD-=dt;else e.hitT=Math.max(0,e.hitT-dt);if(e.lunge){e.lunge.t+=dt;if(e.lunge.t>LUNGE_DUR)e.lunge=null;}if(e.anim){e.anim.t+=dt;if(e.anim.t>e.anim.dur)e.anim=null;}}
 for(const t of traps)if(t.fx>0)t.fx-=dt;
 if(P.hurtD>0)P.hurtD-=dt;else P.hurtT=Math.max(0,P.hurtT-dt);if(P.anim){P.anim.t+=dt;if(P.anim.t>P.anim.dur)P.anim=null;}
 let sx=0,sy=0;if(UI.shake===false)shake=0;if(shake>0){shake=Math.max(0,shake-dt*5);const m=shake*K*1.6;sx=Math.round(Math.sin(T*83)*m);sy=Math.round(Math.cos(T*71)*m);}
 {const[m,S]=viewWant(dt);if(m!==VIEW.mode||S!==VIEW.S)viewSet(m,S,true);}
 const th=theme(),tl=tiles(),[cx0,cy0]=camOf(),camX=cx0+sx,camY=cy0+sy;
 const W=cv.width,H=cv.height;ctx.fillStyle='#05040a';ctx.fillRect(0,0,W,H);
 const x0=Math.max(0,Math.floor(camX/TILE)),y0=Math.max(0,Math.floor(camY/TILE)),x1=Math.min(MW-1,Math.ceil((camX+W)/TILE)),y1=Math.min(MH-1,Math.ceil((camY+H)/TILE));
 const sp=(x,y)=>[Math.round(x*TILE-camX),Math.round(y*TILE-camY)];
 const lights=[{x:P.dx+.5,y:P.dy+.5,r:8.2,a:1}];
 if(!FA.key)buildFloorArt();const FAc=FA.c;if(FA.idle)FA.idle(2);
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const k=idx(x,y);if(!seen[k])continue;const[px,py]=sp(x,y);let t;
  if(map[k])t=(y>0&&map[k-MW]===0)?6:Math.floor(noise[k]*4);else t=(y+1<MH&&map[k+MW]>=1)?4:5;
  if(FAc){FA.gen(x,y);ctx.drawImage(FAc,x*FS,y*FS,FS,FS,px,py,TILE,TILE);if(FA.dec)ctx.drawImage(FA.dec,x*TS,y*TS,TS,TS,px,py,TILE,TILE);}else ctx.drawImage(tl,t*TS,0,TS,TS,px,py,TILE,TILE);
  if(map[k]===2){drawDoor(px,py,bossState==='sealed');if(vis[k]||seen[k])lights.push({x:x+.5,y:y+.5,r:1.6,a:.65,col:bossState==='sealed'?'#ff4a5a':'#f7d98e'});}
  const h=map[k]&&haz.get(k);if(h){drawHaz(h,px,py,x,y);if(vis[k]&&(h.type==='lava'||h.type==='fire')&&(x+y)%2===0)lights.push({x:x+.5,y:y+.5,r:1.4,a:.55,col:'#ff7a2a'});}}
 drawFloorMotion(camX,camY,x0,y0,x1,y1);ctx.fillStyle='#05040a';for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(!seen[idx(x,y)]){const[px,py]=sp(x,y);ctx.fillRect(px,py,TILE,TILE);}
 if(floor%5===0){const br=rooms.find(r=>r.boss);if(br){for(const[lx,ly]of drawBossWalls(br,sp,th))lights.push({x:lx,y:ly,r:2.6,a:.85,col:'#ffa040'});drawBossBanners(br,sp);}}
 for(const tc of torches){if(!seen[idx(tc.x,tc.y)])continue;const[px,py]=sp(tc.x,tc.y);if(px<-TILE||py<-TILE||px>W||py>H)continue;drawTorch(px,py,tc.seed);}
 for(const t of traps){if((t.hidden&&!hasR('abysseye'))||!seen[idx(t.x,t.y)])continue;const[px,py]=sp(t.x,t.y);if(px<-TILE||py<-TILE||px>W||py>H)continue;drawTrap(t,px,py);if(t.hot&&vis[idx(t.x,t.y)])lights.push({x:t.x+.5,y:t.y+.5,r:1.8,a:.7,col:'#ff5a2a'});}
 for(const pr of props){const k=idx(pr.x,pr.y);if(!seen[k]||!SPR[pr.n])continue;const[px,py]=sp(pr.x,pr.y);if(pr.b){ctx.fillStyle='rgba(0,0,0,.32)';ctx.beginPath();ctx.ellipse(px+TILE/2,py+TILE-1.5*K,TILE*.36,TILE*.09,0,0,6.283);ctx.fill();}sprite(pr.n,px,py);if(pr.l&&vis[k])lights.push({x:pr.x+.5,y:pr.y+.4,r:2.6+.15*Math.sin(T*3+pr.x),a:.85,col:pr.l});}
 if(seen[idx(stairs.x,stairs.y)]){const[px,py]=sp(stairs.x,stairs.y);sprite('stairs',px,py);if(stairsLocked){ctx.fillStyle='rgba(200,40,60,.32)';ctx.fillRect(px,py,TILE,TILE);ctx.strokeStyle='#ff4a5a';ctx.lineWidth=K*1.5;ctx.beginPath();ctx.moveTo(px+4*K,py+4*K);ctx.lineTo(px+12*K,py+12*K);ctx.moveTo(px+12*K,py+4*K);ctx.lineTo(px+4*K,py+12*K);ctx.stroke();}}
 for(const it of items){const k=idx(it.x,it.y);if(!seen[k])continue;const[px,py]=sp(it.x,it.y);const bob=Math.round(Math.sin(T*2.4+it.x)*K*1.2);ctx.globalAlpha=vis[k]?1:.45;
  if(it.kind==='weapon'){const r=it.w.r;if(r>=1&&vis[k]){const gr=ctx.createLinearGradient(0,py-TILE*1.2,0,py+TILE);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,WRAR[r].c+'66');ctx.fillStyle=gr;ctx.fillRect(px+TILE*.3,py-TILE*1.2,TILE*.4,TILE*2.1);}
   ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(px+4*K,py+13*K,8*K,K);ctx.drawImage(WSPR[it.w.type],px+2*K,py+bob-K,12*K,12*K);}
  else{ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(px+4*K,py+13*K,8*K,K);{const sp2=it.kind==='egg'?({guide:'npcG',monk:'npcM',child:'npcC'}[it.egg]||it.egg):it.kind==='memo'?'note':it.kind;sprite(sp2,px,py+(it.kind==='chest'||it.kind==='grave'||it.kind==='shrine'||it.kind==='egg'?0:bob));}}ctx.globalAlpha=1;}
 drawTG(T,sp);
 drawBossTele(sp);
 for(const e of enemies){if(e.dead||!vis[idx(e.x,e.y)])continue;const warn=e.charge?e.charge:e.fuse?[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]].map(([a,b])=>[e.x+a,e.y+b]):null;if(!warn)continue;for(const[x,y]of warn){const[px,py]=sp(x,y);ctx.fillStyle=`rgba(255,${e.fuse?140:60},40,${.2+.15*Math.sin(T*9)})`;ctx.fillRect(px,py,TILE,TILE);ctx.strokeStyle=e.fuse?'#ffb040':'#ff5a5a';ctx.lineWidth=Math.max(1,K*.7);ctx.strokeRect(px+K,py+K,TILE-2*K,TILE-2*K);}}
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const k=idx(x,y);if(seen[k]&&!vis[k]){const[px,py]=sp(x,y);ctx.fillStyle='rgba(3,2,8,.55)';ctx.fillRect(px,py,TILE,TILE);}}
 corpses=corpses.filter(c=>{if(c.delay>0){c.delay-=dt;return true;}c.t+=dt;return c.t<.62;});
 for(const c of corpses){if(c.delay>0)continue;const[px,py]=sp(c.dx,c.dy);drawShatter(c,px,py);}
 const ents=enemies.filter(e=>!e.dead&&vis[idx(e.x,e.y)]);const order=[...ents];if(!dead)order.push(P);order.sort((a,b)=>a.dy-b.dy);
 const over=[];
 for(const o of order){if(o===P){drawPlayer(camX,camY);drawFoeHint(dt,camX,camY);continue;}const e=o;const[ox,oy]=foeOffset(e);
  const rem=Math.hypot(e.x-e.dx,e.y-e.dy),ph=e.x*.37+e.y*.61+(e.seed||0);let hop=0,bob=0;
  if(FLY.has(e.type))bob=Math.round(Math.sin(T*3+ph*3)*1.4)*K;
  else if(rem>.03&&!e.boss)hop=-Math.round(Math.sin(PI*Math.min(1,rem))*TILE*.12/K)*K;
  else if(!e.anim&&!e.lunge&&e.alert!==false)bob=(Math.floor(T*1.3+ph)%2)*K;
  if(rem>.5)e.mv=1;else if(e.mv&&rem<.06){e.mv=0;if(!FLY.has(e.type))for(let i=0;i<2;i++)parts.push({x:e.x+.5+rnd(-.25,.25),y:e.y+.92,vx:rnd(-.5,.5),vy:rnd(-.5,-.2),life:rnd(.2,.32),color:'#8a7f78',delay:0});}
  const px=Math.round((e.dx+ox)*TILE-camX),py=Math.round((e.dy+oy)*TILE-camY)+hop,sc=sprSc(e.spr)*(e.boss?((BAL.view||{}).bossScale||1):1),flip=FACE_L.has(e.spr)?e.x<P.x:e.x>P.x;
  if(e.dormant&&e.ai==='mimic'){ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(px+4*K,py+13*K,8*K,K);sprite('chest',px,py);continue;}
  const inWall=!walk(e.x,e.y);
  ctx.fillStyle='rgba(0,0,0,.38)';ctx.beginPath();ctx.ellipse(px+TILE/2,py-hop+TILE-1.5*K,TILE*.32*sc*(1-Math.abs(hop)/TILE),TILE*.09*sc,0,0,6.283);ctx.fill();
  if(e.ai==='phase')ctx.globalAlpha=inWall?.45:.78;
  drawFoeUnder(e,px,py-hop,sc);
  {const ga=ctx.globalAlpha;sprite(e.spr,px,py+bob,sc,flip,SPR);if(e.flash>0&&e.flashD<=0){ctx.globalAlpha=ga*Math.min(1,e.flash/.07)*.75;sprite(e.spr,px,py+bob,sc,flip,SPRW);}}ctx.globalAlpha=1;drawFoeOver(e,px,py+bob,sc);
  if(e.type==='archer'){const a=e.anim,ang=a?a.ang:(flip?PI:0);drawBow(px+TILE/2+Math.cos(ang)*TILE*.25,py+TILE*.62+Math.sin(ang)*TILE*.2,ang,a&&a.t<a.dur*.5?a.t/(a.dur*.5):0,.7);}
  if(e.type==='spear')drawW('spear',px+TILE*.5+(flip?-1:1)*TILE*.22,py+TILE*.62,e.charge?Math.atan2(e.charge[0][1]-e.y,e.charge[0][0]-e.x):(flip?-PI*.75:-PI*.25),.7);
  if(e.fuse){const g=ctx.createRadialGradient(px+TILE/2,py+TILE/2,0,px+TILE/2,py+TILE/2,TILE*.7);g.addColorStop(0,`rgba(255,120,40,${.5+.3*Math.sin(T*16)})`);g.addColorStop(1,'rgba(255,120,40,0)');ctx.fillStyle=g;ctx.fillRect(px-TILE,py-TILE,TILE*3,TILE*3);}
  if(e.stolen.length){ctx.drawImage(SPR[e.stolen[0]],px+TILE*.55,py-TILE*.15,TILE*.5,TILE*.5);}
  if(e.anim&&e.anim.kind==='cast'){const g=ctx.createRadialGradient(px+TILE/2,py+TILE*.3,0,px+TILE/2,py+TILE*.3,TILE*.6*sc);g.addColorStop(0,'rgba(255,140,60,.55)');g.addColorStop(1,'rgba(255,140,60,0)');ctx.fillStyle=g;ctx.fillRect(px-TILE,py-TILE,TILE*3,TILE*3);}
  if(e.st.frozen){ctx.fillStyle='rgba(150,225,255,.32)';ctx.fillRect(px+K,py+K,TILE-2*K,TILE-2*K);ctx.strokeStyle='#d8f6ff';ctx.lineWidth=K*.8;ctx.strokeRect(px+K,py+K,TILE-2*K,TILE-2*K);}
  if(e.dormant)continue;
  over.push({e,px,py:py-Math.round((sc-1)*TILE)});}
 projs=projs.filter(p=>{if(p.delay>0){p.delay-=dt;return true;}p.t+=dt;return p.t<p.dur;});
 const PC={blood:'#ff4d6a',void:'#9a7cff',fire:'#ff8a3a',efire:'#ff5a2a',bolt:'#a6e6ff',poison:'#9be36a',ice:'#cfefff'};
 for(const p of projs){if(p.delay>0)continue;const f=p.t/p.dur,wx=p.x0+(p.x1-p.x0)*f+.5,wy=p.y0+(p.y1-p.y0)*f+.5;const x=wx*TILE-camX,y=wy*TILE-camY;const ang=Math.atan2(p.y1-p.y0,p.x1-p.x0);
  if(p.kind==='arrow'){ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.fillStyle='#a06e3c';ctx.fillRect(-6*K,-K/2,10*K,K);ctx.fillStyle='#f6f2ea';ctx.fillRect(4*K,-K,2*K,2*K);ctx.fillStyle='#e6493d';ctx.fillRect(-7*K,-K,2*K,2*K);ctx.restore();}
  else{const col=PC[p.kind]||'#fff';const r=TILE*(p.kind==='bolt'||p.kind==='ice'?.14:.2);lights.push({x:wx,y:wy,r:2.2,a:.8,col});
   ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(x,y,0,x,y,r*2.6);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(x-r*3,y-r*3,r*6,r*6);ctx.fillStyle='#fff8e0';ctx.fillRect(Math.round(x-r*.45),Math.round(y-r*.45),Math.round(r*.9),Math.round(r*.9));ctx.restore();
   if(Math.random()<.7)parts.push({x:wx+rnd(-.08,.08),y:wy+rnd(-.08,.08),vx:rnd(-.4,.4),vy:rnd(-.6,.1),life:rnd(.15,.3),color:col,delay:0});}}
 fx=fx.filter(f=>{if(f.delay>0){f.delay-=dt;return true;}f.life-=dt;return f.life>0;});
 for(const f of fx){if(f.delay>0)continue;const a=f.life/f.max;
  if(f.type==='lvup'){drawLvUp(f,a,sp);continue;}if(f.type==='eswipe'||f.type==='hit'){drawVfx(f,a,camX,camY);continue;}if(f.type==='rune'||f.type==='imp'||f.type==='tierup'){drawMoFx(f,a,camX,camY);continue;}if(f.type==='chest'){drawChestOpen(f,a,sp);continue;}
  if(f.type==='ring'){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=f.color;ctx.globalAlpha=a;ctx.lineWidth=K*(1+2*a);ctx.beginPath();ctx.arc((f.x+.5)*TILE-camX,(f.y+.5)*TILE-camY,f.r*TILE*(1-a*.65),0,6.283);ctx.stroke();ctx.restore();}
  else if(f.type==='zap'||f.type==='bolt'){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='#fff6a0';ctx.globalAlpha=a;ctx.lineWidth=Math.max(1,K*1.1);ctx.beginPath();const ax=f.type==='bolt'?(f.x+.5)*TILE-camX:(f.x0+.5)*TILE-camX,ay=f.type==='bolt'?-10:(f.y0+.5)*TILE-camY,bx=f.type==='bolt'?ax:(f.x1+.5)*TILE-camX,by=f.type==='bolt'?(f.y+.5)*TILE-camY:(f.y1+.5)*TILE-camY;ctx.moveTo(ax,ay);const sd=f.seed||f.x*13.7;for(let i=1;i<7;i++){const t=i/7,j=Math.sin(sd+i*12.9898)*TILE*.22;ctx.lineTo(ax+(bx-ax)*t+j,ay+(by-ay)*t-j*.5);}ctx.lineTo(bx,by);ctx.stroke();ctx.lineWidth=K*3;ctx.globalAlpha=a*.25;ctx.stroke();ctx.restore();}
  else if(f.type==='cloud'){ctx.save();for(let i=0;i<7;i++){const an=i*.9+f.x,rr=f.r*TILE*(.35+.12*(i%3))*(1.25-a*.25);const cx=(f.x+.5)*TILE-camX+Math.cos(an)*f.r*TILE*.45,cy=(f.y+.5)*TILE-camY+Math.sin(an)*f.r*TILE*.35;ctx.globalAlpha=.28*a;ctx.fillStyle=f.color;ctx.beginPath();ctx.arc(cx,cy,rr,0,6.283);ctx.fill();}ctx.restore();}
  else if(f.type==='beam'){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=f.color;ctx.lineCap='round';const ax=(f.x0+.5)*TILE-camX,ay=(f.y0+.5)*TILE-camY,bx=(f.x1+.5)*TILE-camX,by=(f.y1+.5)*TILE-camY;ctx.globalAlpha=a*.5;ctx.lineWidth=TILE*.45*a;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke();ctx.globalAlpha=a;ctx.strokeStyle='#fff';ctx.lineWidth=K*2;ctx.stroke();ctx.restore();}
  else if(f.type==='ice'){const[px,py]=sp(f.x,f.y);ctx.globalAlpha=Math.min(1,a*1.5);ctx.fillStyle='#bfefff';for(const[q,w,h]of[[2,8,7],[6,4,11],[11,7,8]])ctx.fillRect(px+q*K,py+(15-h)*K,3*K,h*K);ctx.fillStyle='#ffffff';ctx.fillRect(px+7*K,py+5*K,K,4*K);ctx.globalAlpha=1;}
  else if(f.type==='vent'){for(const[a2,b2]of[[0,0],...DIR4]){const[px,py]=sp(f.x+a2,f.y+b2);if(!walk(f.x+a2,f.y+b2))continue;ctx.globalAlpha=a;ctx.fillStyle='#ff7a2a';ctx.fillRect(px+3*K,py+(4-Math.round(a*3))*K,10*K,(10+Math.round(a*3))*K);ctx.fillStyle='#ffd36a';ctx.fillRect(px+6*K,py+7*K,4*K,6*K);ctx.globalAlpha=1;}}
  else if(f.type==='door'){const[px,py]=sp(f.x,f.y),o=Math.round((1-a)*7*K);ctx.globalAlpha=a;ctx.fillStyle='#5c3a22';ctx.fillRect(px+2*K-o,py+2*K,6*K,14*K);ctx.fillRect(px+8*K+o,py+2*K,6*K,14*K);ctx.fillStyle='#2e2e44';ctx.fillRect(px+2*K-o,py+5*K,6*K,2*K);ctx.fillRect(px+8*K+o,py+5*K,6*K,2*K);ctx.globalAlpha=1;}
  else if(f.type==='ghost'){for(let i=0;i<4;i++){const t=i/4;ctx.globalAlpha=a*.35*(1-t*.5);sprite(heroSpr(),Math.round((f.x0+(f.x1-f.x0)*t)*TILE-camX),Math.round((f.y0+(f.y1-f.y0)*t)*TILE-camY),1,f.face<0,SPRG);}ctx.globalAlpha=1;}
  else if(f.type==='meteor'){const t=1-a,x=(f.x+.5+3*(1-t))*TILE-camX,y=(f.y+.5-6*(1-t))*TILE-camY;ctx.save();ctx.globalCompositeOperation='lighter';const r=TILE*.45;const g=ctx.createRadialGradient(x,y,0,x,y,r*2.5);g.addColorStop(0,'#ffe0a0');g.addColorStop(.4,'#ff6a20');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(x-r*3,y-r*3,r*6,r*6);ctx.restore();ctx.fillStyle='#5a3a2a';ctx.fillRect(Math.round(x-r*.4),Math.round(y-r*.4),Math.round(r*.8),Math.round(r*.8));parts.push({x:(x+camX)/TILE,y:(y+camY)/TILE,vx:rnd(.5,1.5),vy:rnd(-1.5,-.5),life:.35,color:'#ff8a3a',delay:0});}}
 parts=parts.filter(p=>{if(p.delay>0){p.delay-=dt;return true;}p.life-=dt;return p.life>0;});
 for(const p of parts){if(p.delay>0)continue;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.9;p.vy=p.vy*.9+dt*1.2;ctx.globalAlpha=Math.min(1,p.life*3);ctx.fillStyle=p.color;ctx.fillRect(Math.round(p.x*TILE-camX-K/2),Math.round(p.y*TILE-camY-K/2),K,K);}ctx.globalAlpha=1;
 for(const tc of torches)if(seen[idx(tc.x,tc.y)])lights.push({x:tc.x+.5,y:tc.y+.7,r:3.4+.12*Math.sin(T*2.2+tc.seed),a:.95,col:th.lt});
 for(const it of items)if(it.kind==='weapon'&&it.w.r>=1&&vis[idx(it.x,it.y)])lights.push({x:it.x+.5,y:it.y+.5,r:1.4,a:.7,col:it.w.cHid?'#8a2030':WRAR[it.w.r].c});
 for(const it of items)if(it.kind==='egg'&&it.egg==='candle'&&vis[idx(it.x,it.y)])lights.push({x:it.x+.35,y:it.y+.25,r:1.4,a:.5+.12*Math.sin(performance.now()/170),col:'#ffb040'});
 for(const it of items)if(it.kind==='shrine'&&vis[idx(it.x,it.y)])lights.push({x:it.x+.5,y:it.y+.3,r:1.8,a:.6+.15*Math.sin(performance.now()/400),col:'#a6e6ff'});
 if(seen[idx(stairs.x,stairs.y)])lights.push({x:stairs.x+.5,y:stairs.y+.5,r:1.6,a:.6,col:stairsLocked?'#ff4a5a':'#c4b4ff'});
 for(const f of fx)if(f.delay<=0&&f.type==='light')lights.push({x:f.x+.5,y:f.y+.5,r:f.r,a:Math.min(1,f.life/f.max*1.4),col:f.col});
 for(const e of ents)if(e.boss)lights.push({x:e.dx+.5,y:e.dy,r:e.evo?3.4:2.6,a:.7,col:{lord:'#ff4a3a',queen:'#9be36a',giant:'#9fe0ff',king:'#c49aff'}[e.kind]});
 {const g=lctx;g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);g.fillStyle='rgba(4,3,10,.78)';g.fillRect(0,0,W,H);g.globalCompositeOperation='destination-out';
  for(const l of lights){const x=l.x*TILE-camX,y=l.y*TILE-camY,r=l.r*TILE;if(x<-r||y<-r||x>W+r||y>H+r)continue;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(0,0,0,${l.a})`);gr.addColorStop(.5,`rgba(0,0,0,${l.a*.75})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);}
  ctx.drawImage(lc,0,0);drawVoidGlow(ctx,camX,camY,W,H,T,dt);
  ctx.save();ctx.globalCompositeOperation='lighter';for(const l of lights){if(!l.col)continue;const x=l.x*TILE-camX,y=l.y*TILE-camY,r=l.r*TILE*.8;if(x<-r||y<-r||x>W+r||y>H+r)continue;const gr=ctx.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,l.col+'2e');gr.addColorStop(1,l.col+'00');ctx.fillStyle=gr;ctx.fillRect(x-r,y-r,2*r,2*r);}ctx.restore();}
 for(const f of fx)if(f.delay<=0&&f.type==='flash'){ctx.globalAlpha=f.a*(f.life/f.max);ctx.fillStyle=f.color;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;}
 drawAmb(dt,camX,camY);moStatus(dt,camX,camY);
 if(vign)ctx.drawImage(vign,0,0);moTension(dt,W,H);
 for(const{e,px,py}of over){const w=TILE-4*K;if(!e.boss&&(e.hp<e.maxHp||e.tr.length)){ctx.fillStyle='#000c';ctx.fillRect(px+2*K-1,py-2*K-1,w+2,K+2);ctx.fillStyle=e.elite?'#f2c14e':'#e5484d';ctx.fillRect(px+2*K,py-2*K,w*Math.max(0,e.hp/e.maxHp),K);}
  e.tr.forEach((t,i)=>{ctx.fillStyle='#000';ctx.fillRect(px+2*K+i*3*K-1,py-4*K-1,2*K+2,2*K+2);ctx.fillStyle=TR[t].c;ctx.fillRect(px+2*K+i*3*K,py-4*K,2*K,2*K);});
  drawFoeStatus(e,px+2*K,py);ctx.textAlign='center';ctx.textBaseline='middle';
  {const md=Math.abs(e.x-P.x)+Math.abs(e.y-P.y);if(e.alertT>0)e.alertT-=dt;let ic=-1;
   if(e.st.stun)ic=3;else if(e.st.frozen)ic=4;else if(e.tg&&!dead)ic=0;
   else if(!dead&&e.alert&&e.ai!=='bomb'&&md===1)ic=9;
   else if(!dead&&e.alert&&e.range&&md<=e.range&&los(e.x,e.y,P.x,P.y))ic=8;
   else if(e.alertT>0)ic=0;else if(e.boss&&e.ph2)ic=5;else if(!e.alert&&!e.boss)ic=2;else if(e.elite)ic=6;
   if(ic>=0){const s2=Math.max(1,Math.round(K*.5)),scB=sprSc(e.spr),bob=ic===2?Math.round(Math.sin(T*2+e.x)*s2):ic===9||ic===8?0:Math.round(Math.sin(T*5+e.x)*s2*.6);
    /* 적 칸 오른쪽 위 모서리에 붙여 어느 적의 표시인지 분명하게 */
    const cx=px+Math.round(TILE*(scB>1?scB*.8:.8)),by2=py+Math.round(TILE*.42)+bob;
    ctx.globalAlpha=ic===0&&!e.tg?Math.min(1,e.alertT*3):1;ohIcon(ic,cx,by2,s2);ctx.globalAlpha=1;}}}
 applyView(camX,camY,dt);
 const boss=ents.find(e=>e.boss);if(boss!==undefined!==bossUI){bossUI=!!boss;document.body.classList.toggle('bossfight',bossUI);}
 if(boss){const mobB=W/DPR<620,bw=Math.round(mobB?Math.min(W*.9,560*DPR):Math.max(240*DPR,Math.min(560*DPR,W-630*DPR))),bh=Math.round((mobB?9:11)*DPR),bx=Math.round(mobB?(W-bw)/2:Math.max((W-bw)/2,480*DPR)),by=Math.round(HUDL.bossY*DPR),fr=boss.hp/boss.maxHp;
  drawBossVignette(W,H,boss);const[bc1,bc2]=bossCols(boss);
  if(!bossGhost||bossGhost<fr)bossGhost=fr;else bossGhost=Math.max(fr,bossGhost-dt*.35);
  const g0=ctx.createLinearGradient(0,by-24*DPR,0,by+bh+10*DPR);g0.addColorStop(0,'rgba(8,4,6,0)');g0.addColorStop(.35,'rgba(8,4,6,.78)');g0.addColorStop(1,'rgba(8,4,6,0)');ctx.fillStyle=g0;ctx.fillRect(bx-30*DPR,by-24*DPR,bw+60*DPR,bh+34*DPR);
  if(!drawBarFrame(ctx,bx,by,bw,bh)){ctx.fillStyle='#0b0507';ctx.fillRect(bx-2*DPR,by-2*DPR,bw+4*DPR,bh+4*DPR);ctx.fillStyle='#8a6a3a';ctx.fillRect(bx-DPR,by-DPR,bw+2*DPR,DPR);ctx.fillRect(bx-DPR,by+bh,bw+2*DPR,DPR);ctx.fillRect(bx-DPR,by-DPR,DPR,bh+2*DPR);ctx.fillRect(bx+bw,by-DPR,DPR,bh+2*DPR);}
  {const gl=boss.ph2?.7+.3*Math.sin(T*5):.45+.15*Math.sin(T*1.6);ctx.save();ctx.globalAlpha=gl;ctx.shadowColor=bc1;ctx.shadowBlur=16*DPR;ctx.fillStyle=bc1;ctx.fillRect(bx,by,bw,bh);ctx.restore();}
  ctx.fillStyle='#2a0a10';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle='#f2d6a0';ctx.fillRect(bx,by,Math.round(bw*bossGhost),bh);
  const gf=ctx.createLinearGradient(0,by,0,by+bh);if(boss.ph2){const pl=.5+.5*Math.sin(T*6);gf.addColorStop(0,`rgb(255,${90+Math.round(40*pl)},120)`);gf.addColorStop(1,'#8a1040');}else{gf.addColorStop(0,'#ff5a4a');gf.addColorStop(1,'#a0141e');}
  ctx.fillStyle=gf;ctx.fillRect(bx,by,Math.max(0,Math.round(bw*fr)),bh);ctx.fillStyle='#ffffff30';ctx.fillRect(bx,by,Math.max(0,Math.round(bw*fr)),Math.max(1,Math.round(bh*.3)));
  {const fw=Math.max(0,Math.round(bw*fr)),ph=(T*.45)%1.6;if(ph<1&&fw>0){const sx=bx+fw*ph,sw2=Math.min(40*DPR,fw*.25),sg=ctx.createLinearGradient(sx-sw2,0,sx+sw2,0);sg.addColorStop(0,'#ffffff00');sg.addColorStop(.5,'#ffffff40');sg.addColorStop(1,'#ffffff00');ctx.save();ctx.beginPath();ctx.rect(bx,by,fw,bh);ctx.clip();ctx.fillStyle=sg;ctx.fillRect(sx-sw2,by,sw2*2,bh);ctx.restore();}ctx.fillStyle=bc2;ctx.globalAlpha=.6;ctx.fillRect(bx,by+bh-Math.max(1,Math.round(DPR)),fw,Math.max(1,Math.round(DPR)));ctx.globalAlpha=1;}
  if(!boss.ph2){const tx=bx+Math.round(bw/2);ctx.fillStyle='#ecd29a';ctx.fillRect(tx-Math.round(DPR/2),by-3*DPR,DPR,bh+6*DPR);ctx.save();ctx.translate(tx,by-4*DPR);ctx.rotate(PI/4);ctx.fillRect(-2*DPR,-2*DPR,4*DPR,4*DPR);ctx.restore();}
  const s3=Math.max(1,Math.round(DPR));ohIcon(boss.ph2?5:7,bx+8*s3,by-5*DPR,s3);
  ctx.textBaseline='alphabetic';ctx.textAlign='left';ctx.font=`700 ${Math.round((mobB?13:15)*DPR)}px 'Hahmlet',serif`;ctx.fillStyle=boss.ph2?'#ffb0c0':'#ffe7b0';ctx.fillText(boss.name+(boss.ph2?' · 2페이즈':''),bx+19*s3,by-6*DPR);if(boss.evo){const nw=ctx.measureText(boss.name+(boss.ph2?' · 2페이즈':'')).width,tx2=bx+19*s3+nw+6*DPR,f2=Math.round(11*DPR);ctx.font=`700 ${f2}px 'Hahmlet',serif`;const tw=ctx.measureText('진화체').width+8*DPR;ctx.fillStyle=bc1+'33';ctx.fillRect(tx2,by-6*DPR-f2,tw,f2+4*DPR);ctx.fillStyle=bc1;ctx.fillRect(tx2,by-6*DPR-f2,tw,Math.max(1,DPR));ctx.fillRect(tx2,by-2*DPR,tw,Math.max(1,DPR));ctx.fillStyle=bc2;ctx.fillText('진화체',tx2+4*DPR,by-7*DPR);}
  ctx.textAlign='right';ctx.font=`700 ${Math.round((mobB?12:13)*DPR)}px 'Cinzel',serif`;ctx.fillStyle='#ecdfc6';ctx.fillText(`${Math.max(0,boss.hp)} / ${boss.maxHp}`,bx+bw,by-6*DPR);
  if(boss.tr.length){ctx.textAlign='center';ctx.font=`700 ${Math.round(11*DPR)}px 'Hahmlet',serif`;ctx.fillStyle='#c9b48a';ctx.fillText(boss.tr.map(t=>TR[t].n).join(' · '),W/2,by+bh+14*DPR);}
  ctx.textBaseline='middle';}else bossGhost=0;
 fts=fts.filter(f=>{if(f.delay>0){f.delay-=dt;return true;}f.life-=dt;return f.life>0;});ctx.textAlign='center';ctx.textBaseline='middle';
 for(const f of fts){if(f.delay>0)continue;const age=.95-f.life,y=(f.y-age*.8)*TILE-camY,x=f.x*TILE-camX,pop=1+.4*Math.max(0,1-age/.12);if(f.icon){drawFtIcon(f,x,y);continue;}
  if(/^[+\-]?\d+!?$/.test(f.text)){const p=Math.max(2,Math.round(K*(f.big?.78:.52)))+(age<.1?1:0),im=pxText(f.text,f.color,p);ctx.globalAlpha=Math.min(1,f.life*3);ctx.drawImage(im,Math.round(x-im.width/2),Math.round(y-im.height/2));continue;}
  ctx.font=`700 ${Math.round(TILE*(f.big?.46:.34)*pop)}px 'Hahmlet',serif`;ctx.globalAlpha=Math.min(1,f.life*3);ctx.lineWidth=Math.max(2,K*.9);ctx.strokeStyle='#0a0710';ctx.strokeText(f.text,x,y);ctx.fillStyle=f.color;ctx.fillText(f.text,x,y);}ctx.globalAlpha=1;
 banners=banners.filter(b=>(b.t+=dt)<b.dur);bnrDom(banners[banners.length-1]);
 const mob=W/DPR<620,ms=Math.max(1,Math.round((mob?1.2:2)*DPR)),mw=MW*ms,mh=MH*ms,mx=W-mw-Math.round(8*DPR),my=Math.round(HUDL.mmY*DPR);if(HUDL.mmW!==mw/DPR){HUDL.mmW=mw/DPR;HUDL.mmH=mh/DPR;stage.style.setProperty('--mmW',Math.round(mw/DPR+8)+'px');stage.style.setProperty('--mmH',Math.round(mh/DPR+8)+'px');}
 ctx.fillStyle='rgba(8,6,12,.72)';ctx.fillRect(mx-4,my-4,mw+8,mh+8);ctx.strokeStyle='#5a5370';ctx.lineWidth=1;ctx.strokeRect(mx-4.5,my-4.5,mw+9,mh+9);
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const k=idx(x,y);if(!seen[k]||!map[k])continue;const h=haz.get(k);ctx.fillStyle=map[k]===2?'#f7d98e':h?(h.type==='lava'?'#a8401a':h.type==='mire'?'#3f6a32':h.type==='frost'?'#5a7898':'#6b6380'):vis[k]?'#6b6380':'#37313f';ctx.fillRect(mx+x*ms,my+y*ms,ms,ms);}
 if(hasR('abysseye'))for(const e of enemies)if(!e.dead&&e.dormant&&seen[idx(e.x,e.y)]){ctx.fillStyle='#8a4a60';ctx.fillRect(mx+e.x*ms,my+e.y*ms,ms,ms);}
 for(const t of traps)if((!t.hidden||hasR('abysseye'))&&seen[idx(t.x,t.y)]){ctx.fillStyle='#ff8a3a';ctx.fillRect(mx+t.x*ms,my+t.y*ms,ms,ms);}
 if(seen[idx(stairs.x,stairs.y)]){ctx.fillStyle=stairsLocked?'#ff4a5a':'#f2c14e';ctx.fillRect(mx+stairs.x*ms-ms/2,my+stairs.y*ms-ms/2,ms*2,ms*2);}
 for(const it of items)if(it.kind==='weapon'&&seen[idx(it.x,it.y)]){ctx.fillStyle=it.w.cHid?'#8a2030':WRAR[it.w.r].c;ctx.fillRect(mx+it.x*ms,my+it.y*ms,ms,ms);}
 for(const m of (P.eliteMarks||[])){ctx.globalAlpha=.55+.45*Math.sin(T*4);ctx.fillStyle='#ffb040';ctx.fillRect(mx+m.x*ms-ms/2,my+m.y*ms-ms/2,ms*2,ms*2);ctx.globalAlpha=1;}
 for(const e of ents)if(!e.dormant){ctx.fillStyle=e.boss?'#ff2a2a':'#e5484d';ctx.fillRect(mx+e.x*ms,my+e.y*ms,ms,ms);}
 ctx.fillStyle='#fff';ctx.fillRect(mx+P.x*ms-ms/2,my+P.y*ms-ms/2,ms*2,ms*2);}
function drawFoeHint(dt,camX,camY){if(!foeHint)return;foeHint.t-=dt;if(foeHint.t<=0){foeHint=null;return;}const al=Math.min(1,foeHint.t/.4),pcx=(P.dx+.5)*TILE-camX,pcy=(P.dy+.5)*TILE-camY;
 for(const e of foeHint.list){if(e.dead)continue;const ex=(e.dx+.5)*TILE-camX,ey=(e.dy+.5)*TILE-camY,an=Math.atan2(ey-pcy,ex-pcx),r=TILE*(.78+.08*Math.sin(T*10));
  ctx.save();ctx.globalAlpha=al;ctx.translate(Math.round(pcx+Math.cos(an)*r),Math.round(pcy+Math.sin(an)*r));ctx.rotate(an);const k=Math.max(2,Math.round(K*.75));
  ctx.fillStyle='#120d18';ctx.beginPath();ctx.moveTo(5*k,0);ctx.lineTo(-3*k,-4.4*k);ctx.lineTo(-1*k,0);ctx.lineTo(-3*k,4.4*k);ctx.closePath();ctx.fill();
  ctx.fillStyle='#ff4a4a';ctx.beginPath();ctx.moveTo(3.6*k,0);ctx.lineTo(-2*k,-3.1*k);ctx.lineTo(-.4*k,0);ctx.lineTo(-2*k,3.1*k);ctx.closePath();ctx.fill();ctx.restore();
  ctx.save();ctx.globalAlpha=al*(.5+.5*Math.sin(T*10));ctx.strokeStyle='#ff4a4a';ctx.lineWidth=Math.max(2,K*.5);const[qx,qy]=[Math.round(e.dx*TILE-camX),Math.round(e.dy*TILE-camY)];ctx.strokeRect(qx+K,qy+K,TILE-2*K,TILE-2*K);ctx.restore();}}
function drawPlayer(camX,camY){const a=P.anim,melee=a&&['swing','cleave','stab','thrust','slam','bash'].includes(a.kind);let ox=0,oy=0;
 if(melee){const m=Math.sin(PI*Math.min(1,a.t/a.dur))*.2;ox=Math.cos(a.ang)*m;oy=Math.sin(a.ang)*m;}
 if(P.hurtT>0&&P.hurtD<=0){const m=(P.hurtT/.2)**1.5*.14;ox+=(P.hkx||0)*m;oy+=(P.hky||0)*m;}
 const rem=Math.hypot(P.x-P.dx,P.y-P.dy),hop=rem>.03?-Math.round(Math.sin(PI*Math.min(1,rem))*TILE*.13/K)*K:0,bob=(!a&&rem<.03)?(Math.floor(T*1.2)%2)*K:0;
 if(rem>.5)P.mv=1;else if(P.mv&&rem<.06){P.mv=0;for(let i=0;i<3;i++)parts.push({x:P.x+.5+rnd(-.25,.25),y:P.y+.92,vx:rnd(-.6,.6),vy:rnd(-.6,-.2),life:rnd(.2,.34),color:'#8a7f78',delay:0});}
 const px=Math.round((P.dx+ox)*TILE-camX),py=Math.round((P.dy+oy)*TILE-camY)+hop+bob;
 ctx.fillStyle='rgba(0,0,0,.38)';ctx.beginPath();ctx.ellipse(px+TILE/2,py-hop-bob+TILE-1.5*K,TILE*.3*(1-Math.abs(hop)/TILE),TILE*.09,0,0,6.283);ctx.fill();
 if(P.storm>0){ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<3;i++){const an=T*5+i*2.094;drawW(P.weapon.type,px+TILE/2+Math.cos(an)*TILE*.75,py+TILE/2+Math.sin(an)*TILE*.55,an+PI/2,.6);}ctx.restore();}
 const hurt=P.hurtT>0&&P.hurtD<=0,w=P.weapon.type,cx=px+TILE/2,cy=py+TILE*.62,f=a?Math.min(1,a.t/a.dur):0;
 if(!a&&w==='bow')drawBow(cx+P.face*TILE*.44,cy,P.face<0?PI:0,0,.85);
 sprite(heroSpr(),px,py,1,P.face<0,SPR);if(hurt){ctx.globalAlpha=.7*(P.hurtT/.2)**2;sprite(heroSpr(),px,py,1,P.face<0,SPRR);ctx.globalAlpha=1;}
 if(!a){if(w==='bow'){}else drawW(w,cx+P.face*TILE*.24,cy+K,P.face<0?-PI*.72:-PI*.28);}
 else switch(a.kind){
  case'swing':case'bash':{const ang=a.ang-1.8+3.2*easeOut(f);drawSlash(cx,cy,a.ang-1.8,ang,TILE*.95,f,'#ffffff',a.kind==='bash'?1.8:3.2);if(w==='bow')drawBow(cx,cy,ang,0);else drawW(w,cx,cy,ang);break;}
  case'cleave':{const ang=a.ang-2.3+4.6*easeOut(f);drawSlash(cx,cy,a.ang-2.3,ang,TILE*1.1,f,'#ffe6c0',3.4);drawW(w,cx,cy,ang,.85);break;}
  case'slam':{const e2=f<.6?f/.6:1,ang=a.ang-2.6+2.7*e2*e2;drawSlash(cx,cy,a.ang-2.6,ang,TILE,f,'#ffe9b0',3.2);drawW(w,cx,cy,ang,.85);break;}
  case'stab':case'thrust':{const reach=(a.kind==='thrust'?.85:.55)*TILE*Math.sin(PI*f);const hx=cx+Math.cos(a.ang)*reach,hy=cy+Math.sin(a.ang)*reach;ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(1-f)*.8;ctx.strokeStyle='#fff';ctx.lineWidth=K*1.4;ctx.beginPath();ctx.moveTo(cx+Math.cos(a.ang)*TILE*.3,cy+Math.sin(a.ang)*TILE*.3);ctx.lineTo(hx+Math.cos(a.ang)*TILE*.7,hy+Math.sin(a.ang)*TILE*.7);ctx.stroke();ctx.restore();drawW(w,hx,hy,a.ang);break;}
  case'spin':{const ang=a.ang+PI*2*easeOut(f);drawSlash(cx,cy,ang-2.2,ang,TILE*1.05,f*.8,'#ffffff',2.4);if(w==='bow')drawBow(cx,cy,ang,0);else drawW(w,cx,cy,ang);break;}
  case'bow':{const pull=f<.45?f/.45:0;if(w==='bow')drawBow(cx+Math.cos(a.ang)*TILE*.32,cy+Math.sin(a.ang)*TILE*.25,a.ang,pull);else{const rc=(f<.3?f/.3:1)*K*.8;drawW(w,cx+Math.cos(a.ang)*(TILE*.3-rc),cy+Math.sin(a.ang)*(TILE*.22-rc),a.ang,.85);if(w==='musket'&&f>.3&&f<.55){ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,200,120,.85)';const mx=cx+Math.cos(a.ang)*TILE*.95,my=cy+Math.sin(a.ang)*TILE*.75;ctx.beginPath();ctx.arc(mx,my,K*2.2,0,PI*2);ctx.fill();ctx.restore();}}break;}
  case'staff':case'cast':{const ang=a.kind==='staff'?a.ang:-PI/2+.25*P.face;const tx=cx+Math.cos(ang)*TILE*.75,ty=cy+Math.sin(ang)*TILE*.75;if(w==='bow')drawBow(cx+P.face*TILE*.3,cy,P.face<0?PI:0,0);else drawW(w,cx+P.face*TILE*.15,cy,ang);if(f<.7){ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(tx,ty,0,tx,ty,TILE*.5);g.addColorStop(0,a.kind==='staff'?'#c8f0ff':'#ffe6b0');g.addColorStop(1,'rgba(0,0,0,0)');ctx.globalAlpha=1-f/.7;ctx.fillStyle=g;ctx.fillRect(tx-TILE,ty-TILE,TILE*2,TILE*2);ctx.restore();}break;}}
 if(P.shield>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(124,199,255,.65)';ctx.lineWidth=K;ctx.beginPath();ctx.arc(px+TILE/2,py+TILE/2,TILE*.62,0,6.283);ctx.stroke();ctx.restore();}
 if(P.skip>0||P.pst.chill>=2){ctx.strokeStyle='#bfefff';ctx.lineWidth=K*.8;ctx.strokeRect(px+K,py+K,TILE-2*K,TILE-2*K);}}

