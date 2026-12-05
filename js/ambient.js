/* 심연의 계단 — 배경 모션 (5단계)
 * 테마 공기(먼지·포자·불티·눈·재 등) + 테마 연출(독 거품·독 냄새·용암 흐름·눈 날림·벽 눈 부스러기·물방울·거미·종잇조각)
 * + 보스층 전용 연출(군주: 불티 폭풍·열기 / 여왕: 거미줄·독 안개 / 거인: 눈보라·서리 / 왕: 망령 불빛·묘지 안개). 2페이즈에서 강해짐.
 * 설정 UI.amb: on(기본) · low(40%) · off. 보스 연출은 low에서도 그대로, off에서는 35%.
 * 깜빡임 방지: 투명도는 sin으로만 바꾸고, 켜고 끄는 토글을 쓰지 않는다. 그라데이션 테두리는 크기별로 한 번만 그려 둔다.
 */
const AMBN={dust:22,swamp:20,ember:30,snow:26,spider:10,drip:12,pages:16,ash:24};
const ambLv=()=>UI.amb==='off'?0:UI.amb==='low'?.4:1;
const AMS={k:null,p:[],ex:[],gust:0,gustT:8,gustD:0,scanT:0,mire:[],lava:[],wallF:[],floorV:[],boss:{k:null,p:[]},vc:{}};
/* 화면 안 타일 목록 (0.3초마다) */
function ambScan(x0,y0,vw,vh){AMS.mire.length=0;AMS.lava.length=0;AMS.wallF.length=0;AMS.floorV.length=0;
 const xa=Math.max(0,Math.floor(x0)),ya=Math.max(0,Math.floor(y0)),xb=Math.min(MW-1,Math.ceil(x0+vw)),yb=Math.min(MH-1,Math.ceil(y0+vh));
 for(let y=ya;y<=yb;y++)for(let x=xa;x<=xb;x++){const k=idx(x,y);if(!vis[k])continue;const h=haz.get(k);
  if(h&&h.type==='mire')AMS.mire.push([x,y]);else if(h&&h.type==='lava')AMS.lava.push([x,y]);
  if(map[k]===1&&!h)AMS.floorV.push([x,y]);
  if(map[k]===0&&y+1<MH&&map[idx(x,y+1)]===1&&vis[idx(x,y+1)])AMS.wallF.push([x,y]);}}
function drawAmb(dt,camX,camY){if(!P)return;const W=cv.width,H=cv.height,th=theme(),kind=th.amb||'dust',lv=ambLv(),vw=W/TILE,vh=H/TILE,x0=camX/TILE,y0=camY/TILE;
 if(AMS.k!==kind+':'+floor){AMS.k=kind+':'+floor;AMS.p.length=0;AMS.ex.length=0;AMS.scanT=0;}
 if((AMS.scanT-=dt)<=0){AMS.scanT=.3;ambScan(x0,y0,vw,vh);}
 ctx.save();
 if(lv>0){ambAir(dt,kind,lv,camX,camY,x0,y0,vw,vh);ambExtra(dt,kind,lv,camX,camY);}
 const be=floor%5===0&&bossUI?enemies.find(e=>e.boss&&!e.dead):null;
 if(be)ambBoss(dt,be,lv===0?.35:1,W,H);else if(AMS.boss.k){AMS.boss.k=null;AMS.boss.p.length=0;}
 ctx.restore();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';}

/* ---------- 테마 공기 ---------- */
function ambAir(dt,kind,lv,camX,camY,x0,y0,vw,vh){const A=AMS.p;let N=Math.round((AMBN[kind]||20)*lv);
 /* 눈 날림: 7~14초마다 2.4초 돌풍 */
 if(kind==='snow'){if(AMS.gustD>0){AMS.gustD-=dt;AMS.gust=Math.sin(Math.PI*Math.max(0,AMS.gustD)/2.4);if(AMS.gustD<=0){AMS.gust=0;AMS.gustT=7+Math.random()*7;}}else if((AMS.gustT-=dt)<=0)AMS.gustD=2.4;N=Math.round(N*(1+1.6*AMS.gust));}
 const spawn=top=>{const a={x:x0+Math.random()*vw,y:top?y0-.5:y0+Math.random()*vh,ph:Math.random()*6.3,sz:Math.random()<.25?2:1,fog:kind==='swamp'&&Math.random()<.3,red:kind==='ash'&&Math.random()<.15};
  if(top&&(kind==='ember'||a.red))a.y=y0+vh+.3;if(top&&kind==='snow'&&AMS.gust>.3&&Math.random()<.6){a.x=x0-.5;a.y=y0+Math.random()*vh;}A.push(a);};
 while(A.length<N)spawn(false);
 for(let i=A.length-1;i>=0;i--){const a=A[i];
  switch(kind){
   case'swamp':a.x+=dt*(a.fog?.18:.08);a.y+=Math.sin(T*.6+a.ph)*dt*.06-dt*.02;break;
   case'ember':a.y-=dt*(.5+a.sz*.3);a.x+=Math.sin(T*2+a.ph)*dt*.25;break;
   case'snow':a.y+=dt*(.45+a.sz*.25);a.x+=Math.sin(T*.9+a.ph)*dt*.3+dt*AMS.gust*(2.2+a.sz);break;
   case'ash':if(a.red){a.y-=dt*.35;a.x+=Math.sin(T*1.6+a.ph)*dt*.2;}else{a.y+=dt*.12;a.x+=Math.sin(T*.5+a.ph)*dt*.18;}break;
   case'pages':a.y+=Math.sin(T*.7+a.ph)*dt*.05;a.x+=Math.cos(T*.4+a.ph)*dt*.05;break;
   default:a.x+=Math.sin(T*.4+a.ph)*dt*.12;a.y+=dt*.05;}
  if(a.x<x0-1||a.x>x0+vw+1||a.y<y0-1||a.y>y0+vh+1||A.length>N+4){A.splice(i,1);if(A.length<N)spawn(true);continue;}
  const sx=Math.round(a.x*TILE-camX),sy=Math.round(a.y*TILE-camY),tx=Math.floor(a.x),ty=Math.floor(a.y);
  if(tx<0||ty<0||tx>=MW||ty>=MH||!seen[idx(tx,ty)]||!walk(tx,ty))continue;
  if(a.fog){const r=TILE*1.6;const g=ctx.createRadialGradient(sx,sy,0,sx,sy,r);g.addColorStop(0,'rgba(120,170,90,.07)');g.addColorStop(1,'rgba(120,170,90,0)');ctx.fillStyle=g;ctx.fillRect(sx-r,sy-r,2*r,2*r);continue;}
  const tw=.55+.45*Math.sin(T*3+a.ph),k=K*a.sz;ctx.globalCompositeOperation='source-over';
  switch(kind){
   case'swamp':ctx.globalAlpha=.3+.3*tw;ctx.fillStyle='#b6e36a';break;
   case'ember':ctx.globalAlpha=.55+.45*tw;ctx.fillStyle=a.sz>1?'#ffb040':'#ff7a2a';ctx.globalCompositeOperation='lighter';break;
   case'snow':ctx.globalAlpha=.5+.35*tw;ctx.fillStyle='#eaf6ff';break;
   case'ash':if(a.red){ctx.globalAlpha=.5+.4*tw;ctx.fillStyle='#ff6a4a';ctx.globalCompositeOperation='lighter';}else{ctx.globalAlpha=.25+.15*tw;ctx.fillStyle='#b8aaa8';}break;
   case'pages':ctx.globalAlpha=.25+.35*tw;ctx.fillStyle='#ffd88a';ctx.globalCompositeOperation='lighter';break;
   case'drip':ctx.globalAlpha=.15+.15*tw;ctx.fillStyle='#9ff0e0';break;
   case'spider':ctx.globalAlpha=.12+.1*tw;ctx.fillStyle='#c8c0a8';break;
   default:ctx.globalAlpha=.18+.14*tw;ctx.fillStyle='#d8ccb4';}
  ctx.fillRect(sx,sy,k,k);}
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;}

/* ---------- 테마 연출 ---------- */
function ambExtra(dt,kind,lv,camX,camY){const E=AMS.ex,R=Math.random,chance=r=>R()<r*dt*lv;
 const sp=(x,y)=>[Math.round(x*TILE-camX),Math.round(y*TILE-camY)];
 const cnt=t=>E.reduce((n,e)=>n+(e.t===t?1:0),0);
 /* 생성 */
 if((kind==='swamp'||kind==='spider')&&AMS.mire.length){if(chance(kind==='swamp'?3.2:1.2)){const[x,y]=pick(AMS.mire);E.push({t:'bub',x:x+.2+R()*.6,y:y+.3+R()*.6,life:0,max:1+R()*.9,r:.05+R()*.06});}
  if(kind==='swamp'&&chance(.7)&&cnt('smell')<5){const[x,y]=pick(AMS.mire);E.push({t:'smell',x:x+R(),y:y+.8,life:0,max:2.8+R(),ph:R()*6});}}
 if(kind==='drip'&&AMS.mire.length&&chance(1.4)){const[x,y]=pick(AMS.mire);E.push({t:'ripple',x:x+.5,y:y+.5,life:0,max:1.4});}
 if(AMS.lava.length&&chance(1.1)){const[x,y]=pick(AMS.lava);E.push({t:'lpop',x:x+.2+R()*.6,y:y+.2+R()*.6,life:0,max:.7});}
 if((kind==='snow'||kind==='drip')&&AMS.wallF.length&&chance(kind==='snow'?2.2+3*AMS.gust:1.3)){const[x,y]=pick(AMS.wallF);E.push({t:kind==='snow'?'crumb':'drop',x:x+.15+R()*.7,y:y+.95,vy:kind==='snow'?.6:1.6,life:0,max:kind==='snow'?.9:1.2,y0:y+.95});}
 if(kind==='pages'&&chance(.25)&&cnt('page')<3&&AMS.floorV.length){const[x,y]=pick(AMS.floorV);E.push({t:'page',x:x+R(),y:y-1.2,life:0,max:3.2,ph:R()*6});}
 const spMax=kind==='spider'?3:(kind==='dust'||kind==='swamp')?1:0;
 if(spMax&&cnt('spi')<Math.ceil(spMax*lv)&&chance(kind==='spider'?.6:.12)&&AMS.floorV.length){const[x,y]=pick(AMS.floorV),a=R()*6.28;E.push({t:'spi',x:x+.5,y:y+.5,vx:Math.cos(a),vy:Math.sin(a),life:0,max:6+R()*4,stop:0,ph:R()*6});}
 /* 용암 흐름: 보이는 용암 칸마다 밝은 띠가 천천히 흐름 (칸 좌표로 위상 고정 → 이어져 보임) */
 if(AMS.lava.length){ctx.globalCompositeOperation='lighter';const L=Math.max(1,Math.round(K*.8));
  for(const[x,y]of AMS.lava){const[px,py]=sp(x,y),s=(x*7+y*13)%10/10;for(let j=0;j<2;j++){const f=((T*.18+s+j*.5)%1),yy=py+Math.round(TILE*(.25+.45*((s*3+j*.37)%1)));const xx=px+Math.round(TILE*f);const w=Math.round(TILE*.32);
    ctx.globalAlpha=.22*lv*(.6+.4*Math.sin(T*1.3+x+j));ctx.fillStyle='#ffb040';ctx.fillRect(Math.min(xx,px+TILE-w),yy,w,L);ctx.globalAlpha=.12*lv;ctx.fillStyle='#ffe08a';ctx.fillRect(Math.min(xx+L,px+TILE-L),yy,Math.round(w*.4),L);}}
  ctx.globalCompositeOperation='source-over';}
 /* 갱신·그리기 */
 for(let i=E.length-1;i>=0;i--){const e=E[i];e.life+=dt;const f=e.life/e.max;if(f>=1){if(e.t==='drop'&&!e.sp){e.sp=1;E.push({t:'ripple',x:e.x,y:e.y,life:0,max:.6,small:1});}E.splice(i,1);continue;}
  const[px,py]=sp(e.x,e.y);
  switch(e.t){
   case'bub':{const r=Math.max(1,Math.round(TILE*e.r*(1+f*.8)));if(f<.82){ctx.globalAlpha=.55*lv;ctx.strokeStyle='#9be36a';ctx.lineWidth=Math.max(1,K*.5);ctx.beginPath();ctx.arc(px,py-Math.round(f*TILE*.15),r,0,6.283);ctx.stroke();ctx.globalAlpha=.35*lv;ctx.fillStyle='#d8ff9a';ctx.fillRect(px-Math.round(r*.4),py-Math.round(f*TILE*.15)-Math.round(r*.5),Math.max(1,K*.5),Math.max(1,K*.5));}
    else{const g=(f-.82)/.18;ctx.globalAlpha=.5*(1-g)*lv;ctx.strokeStyle='#b6f07a';ctx.lineWidth=Math.max(1,K*.4);ctx.beginPath();ctx.arc(px,py-Math.round(TILE*.12),r*(1+g*1.4),0,6.283);ctx.stroke();}break;}
   case'smell':{ctx.globalAlpha=.16*Math.sin(Math.PI*f)*lv;ctx.strokeStyle='#8fd060';ctx.lineWidth=Math.max(1,K*.7);ctx.beginPath();for(let j=0;j<7;j++){const yy=py-j*TILE*.16-f*TILE*.6,xx=px+Math.sin(T*2+e.ph+j*.9)*TILE*.12;j?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);}ctx.stroke();break;}
   case'ripple':{ctx.globalAlpha=(e.small?.4:.3)*(1-f)*lv;ctx.strokeStyle='#9ff0e0';ctx.lineWidth=Math.max(1,K*.4);ctx.beginPath();ctx.ellipse(px,py,TILE*(e.small?.12:.18)*(1+f*2),TILE*(e.small?.05:.08)*(1+f*2),0,0,6.283);ctx.stroke();break;}
   case'lpop':{ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.6*(1-f)*lv;ctx.fillStyle='#ffd06a';const r=Math.round(K*(.5+f*1.5));ctx.fillRect(px-r,py-r-Math.round(f*K*3),r*2,r*2);ctx.globalCompositeOperation='source-over';break;}
   case'crumb':case'drop':{const yy=e.y0+Math.min(e.t==='drop'?.7:.6,e.vy*e.life*(e.t==='drop'?e.life:1));e.y=yy;const[qx,qy]=sp(e.x,yy);ctx.globalAlpha=(e.t==='drop'?.7:.75)*(1-f*.7)*lv;ctx.fillStyle=e.t==='drop'?'#bff8f0':'#f2fbff';const s=Math.max(1,Math.round(K*(e.t==='drop'?.6:.5)));ctx.fillRect(qx,qy,s,e.t==='drop'?s*2:s);break;}
   case'page':{const yy=e.y+e.life*.45;const xx=e.x+Math.sin(T*1.4+e.ph)*.25;const[qx,qy]=sp(xx,yy);const w=Math.round(K*3*Math.abs(Math.cos(T*2+e.ph)))+1;ctx.globalAlpha=.55*Math.sin(Math.PI*f)*lv;ctx.fillStyle='#e8d8b0';ctx.fillRect(qx-(w>>1),qy,w,Math.round(K*2));break;}
   case'spi':{if(e.stop>0)e.stop-=dt;else{const nx=e.x+e.vx*dt*.9,ny=e.y+e.vy*dt*.9;if(walk(Math.floor(nx),Math.floor(ny))&&vis[idx(Math.floor(nx),Math.floor(ny))]){e.x=nx;e.y=ny;}else{const a=Math.random()*6.28;e.vx=Math.cos(a);e.vy=Math.sin(a);}if(Math.random()<dt*.5){e.stop=.4+Math.random();const a=Math.random()*6.28;e.vx=Math.cos(a);e.vy=Math.sin(a);}}
    const[qx,qy]=sp(e.x,e.y),s=Math.max(1,Math.round(K*.5)),moving=e.stop<=0,lg=moving?Math.round(Math.sin(e.life*22)*s):0;ctx.globalAlpha=Math.min(1,Math.min(e.life,e.max-e.life)*2)*.9;ctx.fillStyle='#120e0c';
    ctx.fillRect(qx-s,qy-s,s*3,s*2);ctx.fillRect(qx+s*2,qy-s,s*2,s*2);for(const d of[-1,1]){ctx.fillRect(qx-s*2,qy+d*s*(1.5)+lg*d,s,s);ctx.fillRect(qx,qy+d*s*2-lg*d,s,s);ctx.fillRect(qx+s*2,qy+d*s*1.5+lg*d,s,s);}ctx.fillStyle='#ff4a3a';ctx.fillRect(qx+s*3,qy-s,Math.max(1,s>>1),Math.max(1,s>>1));break;}}}
 ctx.globalAlpha=1;}

/* ---------- 보스층 연출 ---------- */
function ambVign(kind,W,H){const key=kind+W+'x'+H;if(AMS.vc[key])return AMS.vc[key];const c=mkC(W,H),g=c.getContext('2d');
 const col={lord:'255,70,20',queen:'90,180,60',giant:'200,235,255',king:'120,80,200'}[kind]||'0,0,0';
 const gr=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.32,W/2,H/2,Math.max(W,H)*.72);gr.addColorStop(0,`rgba(${col},0)`);gr.addColorStop(1,`rgba(${col},.55)`);g.fillStyle=gr;g.fillRect(0,0,W,H);
 if(kind==='giant'){/* 테두리 서리 결정 */const R=seeded(W*7+H);g.strokeStyle='rgba(235,248,255,.5)';g.lineWidth=Math.max(1,DPR);for(let i=0;i<160;i++){const side=Math.floor(R()*4),t=R(),d=R()*Math.min(W,H)*.09;let x=side<2?t*W:side===2?d:W-d,y=side<2?(side?H-d:d):t*H;const L=(4+R()*14)*DPR,a=R()*6.28;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*L,y+Math.sin(a)*L);g.moveTo(x,y);g.lineTo(x+Math.cos(a+1.05)*L*.6,y+Math.sin(a+1.05)*L*.6);g.stroke();}}
 return AMS.vc[key]=c;}
function ambBoss(dt,e,lv,W,H){const B=AMS.boss,kind=e.kind,ph2=!!e.ph2||e.hp<e.maxHp*.5,R=Math.random;if(B.k!==kind){B.k=kind;B.p.length=0;B.init=0;}
 const S=DPR,N=Math.round(({lord:46,queen:9,giant:64,king:14}[kind]||0)*(ph2?1.6:1)*lv);
 const P2=B.p;
 const spawn=init=>{const p={ph:R()*6.3,sz:1+Math.floor(R()*3)};
  if(kind==='lord'){p.x=R()*W;p.y=init?R()*H:H+10*S;p.v=(40+R()*70)*S;}
  else if(kind==='queen'){p.x=(.06+R()*.88)*W;p.L=(.12+R()*.33)*H;p.v=.6+R()*.8;}
  else if(kind==='giant'){p.x=init?R()*W:-20*S-R()*W*.3;p.y=init?R()*H:R()*H*.9-H*.1;p.v=(320+R()*260)*S;}
  else{p.x=R()*W;p.y=init?R()*H:H+12*S;p.v=(18+R()*26)*S;p.r=(14+R()*30)*S;p.tr=[];}
  P2.push(p);};
 while(P2.length<N)spawn(P2.length<N*.8&&!B.init);B.init=1;while(P2.length>N)P2.pop();
 const pulse=.5+.5*Math.sin(T*(ph2?4:2));
 /* 테두리 */
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=lv*(kind==='giant'?.55+.25*pulse:.35+.3*pulse)*(ph2?1.25:1);ctx.drawImage(ambVign(kind,W,H),0,0);ctx.globalAlpha=1;
 if(kind==='lord'){ctx.globalCompositeOperation='lighter';for(const p of P2){p.y-=p.v*dt*(ph2?1.4:1);p.x+=Math.sin(T*2+p.ph)*30*S*dt;if(p.y<-10*S){p.y=H+10*S;p.x=R()*W;}
   const tw=.5+.5*Math.sin(T*6+p.ph),s=Math.round(p.sz*S*1.5);ctx.globalAlpha=lv*(.35+.5*tw);ctx.fillStyle=p.sz>2?'#ffe08a':p.sz>1?'#ffb040':'#ff6a2a';ctx.fillRect(Math.round(p.x),Math.round(p.y),s,s);}
  /* 바닥 열기 */const g=ctx.createLinearGradient(0,H*.72,0,H);g.addColorStop(0,'rgba(255,80,20,0)');g.addColorStop(1,`rgba(255,80,20,${(.16+.1*pulse)*lv})`);ctx.fillStyle=g;ctx.globalAlpha=1;ctx.fillRect(0,H*.72,W,H*.28);}
 else if(kind==='queen'){ctx.lineWidth=Math.max(1,S);for(const p of P2){const sw=Math.sin(T*p.v+p.ph)*18*S,ex=p.x+sw,ey=p.L+Math.sin(T*p.v*1.3+p.ph)*10*S;
   ctx.globalAlpha=lv*.32;ctx.strokeStyle='#e8f0d8';ctx.beginPath();ctx.moveTo(p.x,0);ctx.quadraticCurveTo(p.x+sw*.4,p.L*.5,ex,ey);ctx.stroke();
   const s=Math.round(2*S);ctx.globalAlpha=lv*.9;ctx.fillStyle='#141210';ctx.fillRect(ex-s*1.5,ey,s*3,s*3);for(const d of[-1,1])for(let j=0;j<3;j++)ctx.fillRect(d<0?ex-s*2.5:ex+s*1.5,ey+j*s+Math.round(Math.sin(T*4+p.ph+j)*S*.5),s,Math.max(1,S));ctx.fillStyle='#9be36a';ctx.fillRect(ex-s*.5,ey+s*.5,Math.max(1,S),Math.max(1,S));ctx.fillRect(ex+s*.5,ey+s*.5,Math.max(1,S),Math.max(1,S));}
  const g=ctx.createLinearGradient(0,H*.68,0,H);g.addColorStop(0,'rgba(110,190,60,0)');g.addColorStop(1,`rgba(110,190,60,${(.14+.1*pulse)*lv*(ph2?1.4:1)})`);ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(0,H*.68,W,H*.32);}
 else if(kind==='giant'){const wind=ph2?1.35:1;ctx.strokeStyle='#f2fbff';ctx.lineWidth=Math.max(1,S);for(const p of P2){p.x+=p.v*dt*wind;p.y+=p.v*.35*dt*wind;if(p.x>W+20*S||p.y>H+20*S){p.x=-20*S-R()*W*.2;p.y=R()*H*1.1-H*.2;}
   const L=(6+p.sz*5)*S;ctx.globalAlpha=lv*(.25+.15*p.sz);ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-L,p.y-L*.35);ctx.stroke();}
  if(ph2){ctx.globalAlpha=lv*.06*(.5+.5*Math.sin(T*1.7));ctx.fillStyle='#eaf6ff';ctx.fillRect(0,0,W,H);}}
 else{/* king: 망령 불빛 + 묘지 안개 */ctx.globalCompositeOperation='lighter';const col=ph2?'255,140,170':'170,220,255';
  for(const p of P2){p.y-=p.v*dt;const x=p.x+Math.sin(T*.9+p.ph)*p.r;p.tr.unshift([x,p.y]);if(p.tr.length>6)p.tr.pop();if(p.y<-20*S){p.y=H+12*S;p.x=R()*W;p.tr.length=0;}
   if(p.tr.length){const[hx,hy]=p.tr[0],hr=10*S;const g=ctx.createRadialGradient(hx,hy,0,hx,hy,hr);g.addColorStop(0,`rgba(${col},${.35*lv})`);g.addColorStop(1,`rgba(${col},0)`);ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(hx-hr,hy-hr,hr*2,hr*2);}
   p.tr.forEach(([tx,ty],j)=>{const s=Math.max(1,Math.round((6-j*.8)*S));ctx.globalAlpha=lv*(.5-j*.07)*(.7+.3*Math.sin(T*3+p.ph));ctx.fillStyle=`rgb(${col})`;ctx.fillRect(Math.round(tx-s/2),Math.round(ty-s/2),s,s);});}
  ctx.globalCompositeOperation='source-over';for(let j=0;j<3;j++){const fx2=((T*.03*(j+1)+j*.33)%1)*W*1.4-W*.2,fy=H*(.86+j*.04),rx=W*.35;const g=ctx.createRadialGradient(fx2,fy,0,fx2,fy,rx);g.addColorStop(0,`rgba(90,60,140,${.16*lv})`);g.addColorStop(1,'rgba(90,60,140,0)');ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(fx2-rx,fy-rx,rx*2,rx*2);}}
 ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;}

/* ===== 벽 너머(맵 밖) 연출 — BAL.view.voidFx: 'plain' 단색 · 'abyss' 심연(안개·떠도는 계단·순례자 촛불·빛 알갱이) · 'rock' 암반(틈새 빛) · 'mix' 벽 둘레 3칸 암반 + 그 너머 심연
 * 조명 뒤에 한 장으로 그리고, 본 타일 자리는 지운다(맵 위에는 절대 안 덮음). 그림 재료는 테마·배율이 바뀔 때만 다시 만든다. */
const VOID={key:'',rock:null,stairs:null,fog:null,mask:null,rim:null,mk:'',tmp:null,tmp2:null,motes:[],cand:[]};
const voidMode=()=>(BAL.view||{}).voidFx||'plain';
function voidBuild(){const th=theme(),st=faStyle(),key=tIdx()+'|'+K;if(VOID.key===key)return;VOID.key=key;
 /* 둘레 암반: 512도트(도트 하나 = K/2) — 스프라이트 64도트와 같은 세밀도. 큰 돌 배치는 이전과 같은 크기, 틈은 가늘게 + 돌 표면 결 */
 const N=512,Z=2,c=mkC(N,N),g=c.getContext('2d'),im=g.createImageData(N,N),d=im.data,A=h2r(th.waM),B=h2r(th.wa),Hh=h2r(th.waH),moss=h2r(st.moss),s=tIdx()*97+13,o=[0,0,0,0,0];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const v=vor(x,y,14*Z,s,o),e=(v[1]-v[0])/Z,hh=v[2];let col=lerp3(A,B,hh,[0,0,0]);
  const n=vnoise(x,y,5*Z,s+3),f=vnoise(x,y,2.2,s+5)-.5;let k=(.62+n*.3+f*.12)*.62;if(e<.9)k*=.22;else if(e<1.6)k*=.45;else if(e<2.6)k*=.72;else if(v[4]-y>8*Z&&e>4&&fhash(x>>2,y>>2,s)<.12)col=lerp3(col,Hh,.3+.15*((x+y)&1),col);
  /* 위쪽 모서리 밝은 면·아래쪽 그늘(돌의 부피) */const ny=(y-v[4])/(14*Z);k*=1-ny*.18;
  col=[col[0]*k,col[1]*k,col[2]*k];if(fhash(x>>2,y>>2,s+9)<.03&&e>3)col=lerp3(col,moss,.5,col);if(fhash(x,y,s+11)<.012)col=lerp3(col,[0,0,0],.5,col);
  const i=(y*N+x)*4;d[i]=col[0];d[i+1]=col[1];d[i+2]=col[2];d[i+3]=255;}
 g.putImageData(im,0,0);const kz=Math.max(1,K/Z),r=mkC(N*kz,N*kz),rg=r.getContext('2d');rg.imageSmoothingEnabled=false;rg.drawImage(c,0,0,N*kz,N*kz);VOID.rock=r;
 /* 떠도는 계단 조각(먼 배경) + 그 위 순례자 촛불 위치 */
 const SW=520,SH=380,sc=mkC(SW,SH),sg=sc.getContext('2d');VOID.cand=[];
 for(let i=0;i<5;i++){const bx=20+fhash(i,1,s)*(SW-120),by=20+fhash(i,2,s)*(SH-80),steps=3+Math.floor(fhash(i,3,s)*3),w=14+Math.floor(fhash(i,4,s)*8),hg=4,dir=fhash(i,5,s)<.5?1:-1;
  for(let k=0;k<steps;k++){const x=Math.round(bx+k*w*.6*dir),y=by+k*hg;sg.fillStyle=th.wa;sg.fillRect(x,y,w,hg);sg.fillStyle=th.waH;sg.fillRect(x,y,w,1);sg.fillStyle=th.waM;sg.fillRect(x,y+hg-1,w,1);
   sg.fillStyle='#08060a';for(let q=0;q<3+k;q++)sg.fillRect(x+2+q,y+hg+q,w-4-2*q,1);
   if(fhash(i,k+9,s)<.5)VOID.cand.push([x+2+Math.floor(fhash(i,k+3,s)*(w-4)),y-1,fhash(i,k+5,s)*6]);}}
 VOID.stairs=sc;VOID.SW=SW;VOID.SH=SH;
 const F=48,fc=mkC(F,F),fg=fc.getContext('2d'),fi=fg.createImageData(F,F),L=h2r(th.lt);for(let y=0;y<F;y++)for(let x=0;x<F;x++){const n=vnoise(x,y,8,s+21)*.7+vnoise(x,y,3,s+22)*.3,a=Math.max(0,n-.42)*2,i=(y*F+x)*4;fi.data[i]=L[0];fi.data[i+1]=L[1];fi.data[i+2]=L[2];fi.data[i+3]=Math.min(255,a*70);}
 fg.putImageData(fi,0,0);VOID.fog=fc;VOID.motes=[];}
/* 본 타일 마스크(타일당 1px) + 둘레 3칸 테두리 */
function voidMask(){const key=floor+'|'+turn+'|'+MW+'|'+voidMode();if(VOID.mk===key&&VOID.mask)return;VOID.mk=key;
 if(!VOID.mask||VOID.mask.width!==MW||VOID.mask.height!==MH){VOID.mask=mkC(MW,MH);VOID.rim=mkC(MW,MH);}
 const m=VOID.mask.getContext('2d'),mi=m.createImageData(MW,MH),r=VOID.rim.getContext('2d'),ri=r.createImageData(MW,MH),D=new Float32Array(MW*MH).fill(9);
 for(let k=0;k<MW*MH;k++)if(seen[k]){mi.data[k*4+3]=255;D[k]=0;}
 for(let p=0;p<7;p++)for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const k=y*MW+x;if(!D[k])continue;let b=D[k];if(x>0)b=Math.min(b,D[k-1]+1);if(y>0)b=Math.min(b,D[k-MW]+1);if(x<MW-1)b=Math.min(b,D[k+1]+1);if(y<MH-1)b=Math.min(b,D[k+MW]+1);D[k]=b;}
 const RR=voidMode()==='rock'?6:3;for(let k=0;k<MW*MH;k++)ri.data[k*4+3]=D[k]===0?255:Math.max(0,1-(D[k]-1)/RR)*255;
 m.putImageData(mi,0,0);r.putImageData(ri,0,0);}
function vCan(n,W,H,R){R=R||1;const w=Math.ceil(W*R),h=Math.ceil(H*R),k='tmp'+(n||'');if(!VOID[k]||VOID[k].width!==w||VOID[k].height!==h)VOID[k]=mkC(w,h);const g=VOID[k].getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,w,h);if(R!==1)g.setTransform(R,0,0,R,0,0);return g;}
function tileCover(g,img,sz,ox,oy,W,H,dy){for(let x=ox;x<W;x+=sz)for(let y=oy;y<H;y+=sz)g.drawImage(img,x,y+(dy||0),sz,sz);}
function drawVoidGlow(c,camX,camY,W,H,T,dt){const mode=voidMode();if(mode==='plain'||!P||!map)return;voidBuild();voidMask();beyTick(camX,camY,W,H,dt);
 /* 카메라가 그대로면 벽 너머 배경은 voidFps로만 새로 그림(느린 안개·촛불이라 티 안 남) */
 {const PF=BAL.perf||{},key=Math.round(camX)+'|'+Math.round(camY)+'|'+W+'|'+H+'|'+VOID.mk+'|'+(BEY.play?1:0);if(!BEY.play&&VOID.tmp&&VOID.ck===key&&T-(VOID.ct||0)<1/(PF.voidFps||60)&&T>=(VOID.ct||0)){c.drawImage(VOID.tmp,0,0,W,H);return;}VOID.ck=key;VOID.ct=T;}
 const th=theme(),lv=ambLv()||.35,VR=(BAL.perf||{}).voidRes||1,g=vCan('',W,H,VR);/* 낮은 해상도로 그려 늘림(발열) */
 const wrap=(v,sz)=>-(((v%sz)+sz)%sz);
 if(mode!=='rock'){/* 심연 */const SZ=VOID.SW*K*.9,sp=.2,ox=wrap(camX*sp+T*3*K,SZ),oy=wrap(camY*sp,SZ*VOID.SH/VOID.SW),SH2=SZ*VOID.SH/VOID.SW,bob=Math.sin(T*.5)*2*K;
  g.imageSmoothingEnabled=false;g.globalAlpha=.75;for(let x=ox;x<W;x+=SZ)for(let y=oy;y<H;y+=SH2)g.drawImage(VOID.stairs,x,y+bob,SZ,SH2);
  g.globalAlpha=1;for(let x=ox;x<W;x+=SZ)for(let y=oy;y<H;y+=SH2)for(const[cx,cy,ph]of VOID.cand){const px=Math.round(x+cx*SZ/VOID.SW),py=Math.round(y+bob+cy*SH2/VOID.SH);if(px<-20||py<-20||px>W+20||py>H+20)continue;
   const f=.7+.3*Math.sin(T*4+ph*3),u=Math.max(1,Math.round(K*.9));const gr=g.createRadialGradient(px,py-u,0,px,py-u,u*4);gr.addColorStop(0,`rgba(255,190,110,${.35*f})`);gr.addColorStop(1,'rgba(255,190,110,0)');g.fillStyle=gr;g.fillRect(px-u*4,py-u*5,u*8,u*8);
   g.fillStyle='#e8dcc0';g.fillRect(px,py,u,u*2);g.fillStyle=f>.85?'#fff2c0':'#ffb46a';g.fillRect(px,py-u*2,u,u*2);}
  g.imageSmoothingEnabled=true;const FS=900*K*.5;for(const[sp2,dr,al]of[[.35,5,.55],[.6,-8,.4]]){g.globalAlpha=al*lv;tileCover(g,VOID.fog,FS,wrap(camX*sp2+T*dr*K,FS),wrap(camY*sp2,FS),W,H);}
  if(VOID.motes.length<Math.round(50*lv))VOID.motes.push({x:Math.random(),y:Math.random(),v:.012+Math.random()*.02,s:Math.random()<.3?2:1,p:Math.random()*6});
  g.fillStyle=th.lt;for(const m of VOID.motes){m.y-=m.v*dt;if(m.y<-.05)m.y=1.05;const x=((m.x*W-camX*.5)%W+W)%W,y=((m.y*H-camY*.5)%H+H)%H;g.globalAlpha=(.3+.4*Math.sin(T*1.7+m.p))*lv;g.fillRect(Math.round(x),Math.round(y),K*m.s*.6,K*m.s*.6);}}
 beyDraw(g,camX,camY,W,H);
 if(mode!=='abyss'){/* 암반(둘레) */const r=vCan(2,W,H,VR);const RS=VOID.rock.width;r.globalAlpha=1;r.imageSmoothingEnabled=false;tileCover(r,VOID.rock,RS,wrap(camX,RS),wrap(camY,RS),W,H);
  /* 틈새 빛 */r.fillStyle=th.lt;const s=tIdx()*97+13;for(let x=wrap(camX,RS);x<W;x+=RS)for(let y=wrap(camY,RS);y<H;y+=RS)for(let q=0;q<7;q++){const px=fhash(q,1,s)*240,py=fhash(q,2,s)*240;r.globalAlpha=(.18+.3*(.5+.5*Math.sin(T*1.2+q*1.7)))*lv;for(let t=0;t<7;t++)r.fillRect(x+Math.round(px+t*(fhash(q,t,s)<.5?1:-1))*K,y+Math.round(py+t)*K,K,K);}
  r.globalAlpha=1;r.globalCompositeOperation='destination-in';r.imageSmoothingEnabled=true;r.drawImage(VOID.rim,-camX,-camY,MW*TILE,MH*TILE);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.drawImage(VOID.tmp2,0,0,W,H);}
 g.globalAlpha=1;g.globalCompositeOperation='destination-out';g.imageSmoothingEnabled=false;g.drawImage(VOID.mask,-camX,-camY,MW*TILE,MH*TILE);g.globalCompositeOperation='source-over';
 c.drawImage(VOID.tmp,0,0,W,H);}
