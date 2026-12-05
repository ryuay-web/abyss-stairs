/* 심연의 계단 — 연출 (9단계)
 * 1) 스킬 시전: 계열 색 룬 고리가 발밑에 열림 → (기존 투사체) → 맞은 적마다 계열별 타격 무늬 1번
 * 2) 공명 단계 상승: 머리 위로 계열 문장 고리 + 단계 표시가 떠오름
 * 3) 상태 입자: 화상 불씨·독 거품·냉기 결정·감전 불꽃·출혈 방울 (적 머리 위, 낮은 빈도)
 * 4) 긴장감: HP 30% 이하 테두리 맥박 + 심장 소리, 다음 걸음에 내 칸이 맞는 예고가 있으면 테두리 경고
 * 깜빡임 방지: 투명도는 sin·수명 비율로만 변화, 켜고 끄는 토글 없음. 테두리 그라데이션은 크기별 캐시.
 */
const MO={hits:new Set(),st:[],stT:0,beat:0,vc:{}};
const SCH_FX={fire:'flame',frost:'shard',storm:'spark',earth:'rock',wind:'swirl',steel:'slash',venom:'drip',blood:'spray',shadow:'implode',light:'cross',arcane:'hex',ward:'hex',void:'implode',chaos:'spark',plague:'drip',judge:'cross',magma:'flame',tempest:'swirl'};
const castSch=id=>{const ss=CARD_SCH[id]||[];return ss.find(s=>s===P.el)||ss.find(s=>s===P.hs)||ss[0]||null;};
/* 시전 시작 */
function moCast(id){const s=castSch(id);MO.hits.clear();MO.sch=s&&SCH[s]?s:null;}
function moRune(){const s=MO.sch;if(!s)return;addFx({type:'rune',x:P.x,y:P.y,life:.5,max:.5,color:SCH[s].c,g:SCH[s].g,delay:0});}
/* 스킬 피해가 들어간 적: 계열 타격 무늬 (한 시전에 적마다 1번) */
function moImpact(e){if(!castingId||!MO.sch||MO.hits.has(e))return;MO.hits.add(e);addFx({type:'imp',x:e.x,y:e.y,life:.38,max:.38,color:SCH[MO.sch].c,k:SCH_FX[MO.sch]||'spark',seed:Math.random()*6});}
/* 공명 단계 상승 */
function moTierUp(s,t){addFx({type:'tierup',x:P.x,y:P.y,life:1.3,max:1.3,color:SCH[s].c,g:SCH[s].g,t,delay:0});}
/* fx 그리기 (render.js fx 루프에서) */
function drawMoFx(f,a,camX,camY){const cx=(f.x+.5)*TILE-camX,cy=(f.y+.5)*TILE-camY,R=TILE;ctx.save();
 if(f.type==='rune'){/* 발밑 마법진: 겹 고리 + 눈금 16 + 룬 6 + 회전 육망성 + 떠오르는 빛알 */const p=1-a,u=pxU(),r=R*(.45+.45*easeOut(p)),q=.42,y0=cy+R*.32,rot=p*2.4,P2=(an,rr)=>[cx+Math.cos(an)*rr,y0+Math.sin(an)*rr*q];
  ctx.globalCompositeOperation='lighter';const al=Math.min(1,a*1.6);ctx.globalAlpha=al;ctx.fillStyle=f.color;pxRing(cx,y0,r,r*q,u);ctx.globalAlpha=al*.75;pxRing(cx,y0,r*.8,r*.8*q,u);
  ctx.globalAlpha=al*.6;for(let i=0;i<16;i++){const an=-rot*.5+i*.3927,[x0,yy0]=P2(an,r*.8),[x1,yy1]=P2(an,i%2?r*.88:r);pxLn(x0,yy0,x1,yy1,u);}
  ctx.globalAlpha=al;for(let i=0;i<6;i++){const an=rot+i*1.047,[x,y]=P2(an,r*.9),g=(i*5+3)%7;ctx.fillStyle=pxLite(f.color);pxSq(x,y,u);ctx.fillStyle=f.color;if(g&1)pxSq(x-u,y,u);if(g&2)pxSq(x+u,y,u);if(g&4)pxSq(x,y-u,u);else pxSq(x,y+u,u);}
  ctx.globalAlpha=al*.7;ctx.fillStyle=f.color;for(const o of[0,1.047]){for(let i=0;i<3;i++){const[x0,yy0]=P2(-rot+o+i*2.094,r*.72),[x1,yy1]=P2(-rot+o+(i+1)*2.094,r*.72);pxLn(x0,yy0,x1,yy1,u);}}
  ctx.fillStyle=pxLite(f.color);for(let i=0;i<6;i++){const k=(p*1.4+i/6)%1,[x,y]=P2(i*1.047+.5,r*(.3+.5*((i*3)%5)/5));ctx.globalAlpha=al*Math.sin(Math.PI*k);pxSq(x,y-k*R*.7,u);}
  ctx.globalAlpha=Math.min(1,a*1.4)*.9;ctx.font=`900 ${Math.round(R*.42)}px 'Hahmlet',serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=f.color;ctx.fillText(f.g,cx,cy-R*.62-p*R*.2);}
 else if(f.type==='imp'){/* 계열 타격 무늬 (u=반 K 격자, 밝은 심 + 어두운 그림자 면) */const p=1-a,c=f.color,L=pxLite(c),D=pxDark(c),u=pxU();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.strokeStyle=c;ctx.fillStyle=c;ctx.lineWidth=Math.max(1,u*1.6);
  switch(f.k){
   case'flame':for(let i=0;i<5;i++){const x=cx+(i-2)*R*.15,H=R*(.22+.28*Math.sin(f.seed+i*1.7)**2)*(1+p)*a,yb=cy+R*.2-p*R*.25;for(const[cc,w,hm]of[[c,3,1],[L,2,.7],['#fff4d8',1,.4]]){ctx.fillStyle=cc;ctx.fillRect(Math.round(x-w*u/2),Math.round(yb-H*hm),w*u,Math.round(H*hm*.7));ctx.fillRect(Math.round(x-Math.max(1,(w-1))*u/2),Math.round(yb-H*hm*1.25),Math.max(1,w-1)*u,Math.round(H*hm*.55));}}
    ctx.fillStyle=L;for(let i=0;i<5;i++){const k=(p+i*.2)%1;pxSq(cx+Math.sin(f.seed*3+i*2.4)*R*.35,cy-k*R*.7,u);}break;
   case'shard':for(let i=0;i<6;i++){const an=f.seed+i*1.047,r1=R*.1,r2=R*(.25+.32*p),w=R*.07,ca=Math.cos(an),sa=Math.sin(an);ctx.fillStyle=L;ctx.beginPath();ctx.moveTo(cx+ca*r1,cy+sa*r1);ctx.lineTo(cx+ca*(r1+r2)/2-sa*w,cy+sa*(r1+r2)/2+ca*w);ctx.lineTo(cx+ca*r2,cy+sa*r2);ctx.closePath();ctx.fill();ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(cx+ca*r1,cy+sa*r1);ctx.lineTo(cx+ca*(r1+r2)/2+sa*w,cy+sa*(r1+r2)/2-ca*w);ctx.lineTo(cx+ca*r2,cy+sa*r2);ctx.closePath();ctx.fill();ctx.fillStyle='#fff';pxSq(cx+ca*r2,cy+sa*r2,u);}pxStar(cx,cy,u*4*a,u,L);break;
   case'spark':ctx.lineJoin='bevel';for(let i=0;i<3;i++){let x=cx+(i-1)*R*.16,y=cy-R*.45;const pts=[[x,y]];for(let j=0;j<4;j++){x+=(Math.sin(f.seed*7+i*3.7+j*5.3)*.15+(i-1)*.06)*R;y+=R*.21;pts.push([x,y]);}for(const[cc,w]of[[c,u*2.2],['#ffffff',Math.max(1,u*.7)]]){ctx.strokeStyle=cc;ctx.lineWidth=w;ctx.beginPath();pts.forEach(([x,y],k)=>k?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();}pxStar(x,y,u*3,u,c);}break;
   case'rock':{ctx.globalCompositeOperation='source-over';ctx.globalAlpha=a*.4;ctx.fillStyle='#2a2018';pxRing(cx,cy+R*.3,R*.5*p+R*.1,R*.16,u);ctx.globalAlpha=a;
    for(let i=0;i<7;i++){const an=f.seed+i*.9,d=R*.42*p,x=cx+Math.cos(an)*d,y=cy+Math.sin(an)*d*.6-R*p*(1-p)*.9+R*p*p*.3,s=(i%3?2:3)*u;ctx.fillStyle=D;ctx.fillRect(Math.round(x-s/2),Math.round(y-s/2),s,s);ctx.fillStyle=c;ctx.fillRect(Math.round(x-s/2),Math.round(y-s/2),s-u,s-u);ctx.fillStyle=L;ctx.fillRect(Math.round(x-s/2),Math.round(y-s/2),u,u);}break;}
   case'swirl':for(let i=0;i<3;i++){const r0=R*(.16+.2*p+i*.1),a0=f.seed+p*5+i*2.1;ctx.fillStyle=i?c:L;pxRing(cx,cy,r0,r0*.8,u,a0,a0+2.3);ctx.fillStyle='#fff';pxSq(cx+Math.cos(a0+2.3)*r0,cy+Math.sin(a0+2.3)*r0*.8,u);}break;
   case'slash':for(const d of[-1,1]){const x0=cx-R*.4,y0=cy+d*R*.4*(1-.2*p),x1=cx+R*.4,y1=cy-d*R*.4*(1-.2*p),mx=(x0+x1)/2+d*R*.06,my=(y0+y1)/2+R*.06;ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo(mx+R*.07,my+R*.07,x1,y1);ctx.quadraticCurveTo(mx-R*.03,my-R*.03,x0,y0);ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=Math.max(1,u*.7);ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo(mx,my,x1,y1);ctx.stroke();}pxStar(cx,cy,u*5*a,u,L);
    ctx.fillStyle=L;for(let i=0;i<6;i++){const an=f.seed+i*1.05,d=R*(.15+.35*p);pxSq(cx+Math.cos(an)*d,cy+Math.sin(an)*d,u);}break;
   case'drip':for(let i=0;i<5;i++){const x=cx+(i-2)*R*.13,y=cy-R*.1+R*.45*p*(1+.3*Math.sin(f.seed+i));ctx.fillStyle=c;ctx.fillRect(Math.round(x-u),Math.round(y),2*u,2*u);ctx.fillRect(Math.round(x-u/2),Math.round(y-u),u,u);ctx.fillStyle=L;ctx.fillRect(Math.round(x-u),Math.round(y),u,u);ctx.globalAlpha=a*.4;ctx.fillStyle=c;ctx.fillRect(Math.round(x-u/2),Math.round(y-R*.15*p-u),Math.max(1,u>>1),Math.round(R*.15*p));ctx.globalAlpha=a;}break;
   case'spray':for(let i=0;i<9;i++){const an=-1.57+(i-4)*.3+Math.sin(f.seed)*.2,d=R*.5*p*(.7+(i%3)*.2),x=cx+Math.cos(an)*d,y=cy+Math.sin(an)*d+R*p*p*.5,s=(i%3?1:2)*u;ctx.fillStyle=c;ctx.fillRect(Math.round(x-s/2),Math.round(y-s/2),s,s);if(s>u){ctx.fillStyle=L;ctx.fillRect(Math.round(x-s/2),Math.round(y-s/2),u,u);}ctx.globalAlpha=a*.4;ctx.fillStyle=c;pxSq(x-Math.cos(an)*u*2,y-Math.sin(an)*u*2,u);ctx.globalAlpha=a;}break;
   case'implode':ctx.fillStyle=c;pxRing(cx,cy,R*.55*a,R*.55*a,u);ctx.fillStyle=L;for(let i=0;i<10;i++){const an=f.seed+i*.628+p*3,d=R*(.6-.5*p)*(1+(i%2)*.15);pxSq(cx+Math.cos(an)*d,cy+Math.sin(an)*d,u);}
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=a*.7;ctx.fillStyle='#0a0612';pxDisc(cx,cy,R*.16*a+u,u);ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.fillStyle=c;pxRing(cx,cy,R*.16*a+u*1.5,R*.16*a+u*1.5,u);break;
   case'cross':{const h=R*.5*(.5+p),w=R*.35*(.5+p);for(const[cc,t2]of[[c,2],[L,1]]){ctx.fillStyle=cc;ctx.fillRect(Math.round(cx-t2*u/2),Math.round(cy-h),t2*u,Math.round(h*2));ctx.fillRect(Math.round(cx-w),Math.round(cy-R*.18-t2*u/2),Math.round(w*2),t2*u);}
    ctx.globalAlpha=a*.5;ctx.fillStyle=c;for(let i=0;i<8;i++){const an=i*.785+.39,d=R*(.2+.25*p);pxSq(cx+Math.cos(an)*d,cy-R*.18+Math.sin(an)*d,u);}ctx.globalAlpha=a;pxStar(cx,cy-R*.18,u*4,u,L);break;}
   case'hex':{const r=R*(.2+.3*p),hx=(i,rr,o)=>{const an=f.seed+i*1.047+p+o;return[cx+Math.cos(an)*rr,cy+Math.sin(an)*rr];};for(const[rr,o,cc]of[[r,0,c],[r*.7,-p*2,L]]){ctx.fillStyle=cc;for(let i=0;i<6;i++){const[x0,y0]=hx(i,rr,o),[x1,y1]=hx(i+1,rr,o);pxLn(x0,y0,x1,y1,u);}}ctx.fillStyle='#fff';for(let i=0;i<6;i++){const[x,y]=hx(i,r,0);pxSq(x,y,2*u);}break;}}}
 else if(f.type==='tierup'){const p=1-a,y=cy-R*(.9+.6*easeOut(Math.min(1,p*2))),al=p<.15?p/.15:a<.3?a/.3:1;ctx.globalAlpha=al;
  ctx.fillStyle='#0b0709cc';ctx.beginPath();ctx.arc(cx,y,R*.42,0,6.283);ctx.fill();ctx.strokeStyle=f.color;ctx.lineWidth=Math.max(2,K);ctx.beginPath();ctx.arc(cx,y,R*.42,0,6.283);ctx.stroke();
  ctx.globalCompositeOperation='lighter';ctx.globalAlpha=al*.5;ctx.beginPath();ctx.arc(cx,y,R*(.42+.25*p),0,6.283);ctx.stroke();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=al;
  ctx.font=`900 ${Math.round(R*.44)}px 'Hahmlet',serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=f.color;ctx.fillText(f.g,cx,y+1);
  ctx.font=`900 ${Math.round(R*.26)}px 'Hahmlet',serif`;ctx.fillStyle='#fff2c0';ctx.fillText((CT.TIER_NAME||[])[f.t]||'',cx,y+R*.62);}
 ctx.restore();}
/* 상태 입자 */
const STP={burn:['#ff8a3a',-1],poison:['#9be36a',-1],chill:['#dff3ff',1],frozen:['#dff3ff',1],shock:['#fff6a0',0],bleed:['#e0304a',1]};
function moStatus(dt,camX,camY){MO.stT-=dt;if(MO.stT<=0){MO.stT=.12;const lim=UI.amb==='off'?0:UI.amb==='low'?.5:1;
  if(lim)for(const e of enemies){if(e.dead||!vis[idx(e.x,e.y)])continue;for(const k in STP){if(!(e.st[k]>0))continue;if(Math.random()>.35*lim)continue;MO.st.push({x:e.dx+.25+Math.random()*.5,y:e.dy+.2+Math.random()*.4,k,life:.7,max:.7});break;}}}
 ctx.save();for(let i=MO.st.length-1;i>=0;i--){const p=MO.st[i];p.life-=dt;if(p.life<=0){MO.st.splice(i,1);continue;}const[c,dir]=STP[p.k],f=1-p.life/p.max;
  const x=Math.round(p.x*TILE-camX+(p.k==='shock'?Math.sin(f*40)*K:0)),y=Math.round(p.y*TILE-camY+dir*f*TILE*.35);ctx.globalAlpha=Math.sin(Math.PI*f)*.85;ctx.fillStyle=c;
  const u=pxU(),L=pxLite(c);
  if(p.k==='poison'){const r=u*(1.2+f*1.5);pxRing(x,y,r,r,u);ctx.fillStyle=L;pxSq(x-r*.5,y-r*.5,u);}
  else if(p.k==='chill'||p.k==='frozen'){for(let i=0;i<3;i++){const an=i*1.047+f*.8,dx=Math.cos(an)*u*2,dy=Math.sin(an)*u*2;pxSq(x+dx,y+dy,u);pxSq(x-dx,y-dy,u);}ctx.fillStyle='#ffffff';pxSq(x,y,u);}
  else if(p.k==='shock'){pxSq(x,y,u);pxSq(x+u,y+u,u);pxSq(x,y+2*u,u);pxSq(x+u,y+3*u,u);ctx.fillStyle='#ffffff';pxSq(x+u,y+u,Math.max(1,u>>1));}
  else if(p.k==='bleed'){ctx.fillRect(x-u,y,2*u,2*u);ctx.fillRect(x-u/2,y-u,u,u);ctx.fillStyle=L;ctx.fillRect(x-u,y,u,u);}
  else{ctx.fillRect(x-u,y-u,2*u,2*u);ctx.fillStyle=L;ctx.fillRect(x-u,y-u,u,u);ctx.globalAlpha*=.5;ctx.fillStyle=c;ctx.fillRect(x-u/2,y+u,u,2*u);}}
 ctx.restore();ctx.globalAlpha=1;}
/* 긴장감: 화면 테두리 */
function moVign(col,W,H){const key=col+W+'x'+H;if(MO.vc[key])return MO.vc[key];const c=mkC(W,H),g=c.getContext('2d');const gr=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.7);gr.addColorStop(0,`rgba(${col},0)`);gr.addColorStop(1,`rgba(${col},.6)`);g.fillStyle=gr;g.fillRect(0,0,W,H);return MO.vc[key]=c;}
function moTension(dt,W,H){if(!P||dead)return;const st=S(),low=P.hp/st.maxHp;
 if(low<=.3&&inCombat()){const sp=low<=.15?7:4.5,pl=.5+.5*Math.sin(T*sp);ctx.globalAlpha=(.25+.35*pl)*(1-low/.3*.5);ctx.drawImage(moVign('200,20,30',W,H),0,0);ctx.globalAlpha=1;
  MO.beat-=dt;if(MO.beat<=0){MO.beat=low<=.15?.75:1.1;if(typeof sfx==='function')sfx('beat');}}
 else MO.beat=0;
 /* 다음 걸음에 내 칸이 맞는 예고 */
 let warn=false;for(const e of enemies){if(e.dead||!e.tg||e.tg.t>1)continue;if(tgHitTiles(e.tg).some(([x,y])=>x===P.x&&y===P.y)){warn=true;break;}}
 if(warn){ctx.globalAlpha=.22+.12*Math.sin(T*9);ctx.drawImage(moVign('255,120,40',W,H),0,0);ctx.globalAlpha=1;}}
