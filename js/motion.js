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
 if(f.type==='rune'){const p=1-a,r=R*(.45+.45*easeOut(p));ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.min(1,a*1.6);ctx.strokeStyle=f.color;ctx.lineWidth=Math.max(1,K*.8);
  ctx.beginPath();ctx.ellipse(cx,cy+R*.32,r,r*.42,0,0,6.283);ctx.stroke();const rot=p*2.4;for(let i=0;i<6;i++){const an=rot+i*1.047;ctx.fillStyle=f.color;ctx.fillRect(Math.round(cx+Math.cos(an)*r-K/2),Math.round(cy+R*.32+Math.sin(an)*r*.42-K/2),K,K);}
  ctx.globalAlpha=Math.min(1,a*1.4)*.9;ctx.font=`900 ${Math.round(R*.42)}px 'Hahmlet',serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=f.color;ctx.fillText(f.g,cx,cy-R*.62-p*R*.2);}
 else if(f.type==='imp'){const p=1-a,c=f.color;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.strokeStyle=c;ctx.fillStyle=c;ctx.lineWidth=Math.max(1,K*.9);const s=K;
  switch(f.k){
   case'flame':for(let i=0;i<5;i++){const x=cx+(i-2)*R*.14,h=R*(.2+.25*Math.sin(f.seed+i*1.7)**2)*(1+p);ctx.fillRect(Math.round(x),Math.round(cy-h*p*1.2),s*2,Math.round(h*a));}break;
   case'shard':for(let i=0;i<6;i++){const an=f.seed+i*1.047,r1=R*.12,r2=R*(.25+.3*p);ctx.beginPath();ctx.moveTo(cx+Math.cos(an)*r1,cy+Math.sin(an)*r1);ctx.lineTo(cx+Math.cos(an)*r2,cy+Math.sin(an)*r2);ctx.stroke();}break;
   case'spark':for(let i=0;i<3;i++){let x=cx,y=cy-R*.4;ctx.beginPath();ctx.moveTo(x,y);for(let j=0;j<4;j++){x+=(Math.sin(f.seed*7+i*3+j*5)*R*.18);y+=R*.2;ctx.lineTo(x,y);}ctx.stroke();}break;
   case'rock':for(let i=0;i<6;i++){const an=f.seed+i*1.05,d=R*.4*p;ctx.fillRect(Math.round(cx+Math.cos(an)*d),Math.round(cy+Math.sin(an)*d*.6+R*p*p*.4),s*2,s*2);}ctx.globalAlpha=a*.35;ctx.beginPath();ctx.ellipse(cx,cy+R*.3,R*.5*p+R*.1,R*.16,0,0,6.283);ctx.fill();break;
   case'swirl':for(let i=0;i<2;i++){ctx.beginPath();ctx.arc(cx,cy,R*(.18+.22*p+i*.12),f.seed+p*5+i*3,f.seed+p*5+i*3+2.2);ctx.stroke();}break;
   case'slash':ctx.lineWidth=Math.max(1,K*1.4*a);for(const d of[-1,1]){ctx.beginPath();ctx.moveTo(cx-R*.38,cy+d*R*.38*(1-.2*p));ctx.lineTo(cx+R*.38,cy-d*R*.38*(1-.2*p));ctx.stroke();}break;
   case'drip':for(let i=0;i<5;i++){const x=cx+(i-2)*R*.13,y=cy-R*.1+R*.45*p*(1+.3*Math.sin(f.seed+i));ctx.fillRect(Math.round(x),Math.round(y),s*1.5,s*2);}break;
   case'spray':for(let i=0;i<7;i++){const an=-1.57+(i-3)*.35+Math.sin(f.seed)*.2,d=R*.5*p;ctx.fillRect(Math.round(cx+Math.cos(an)*d),Math.round(cy+Math.sin(an)*d+R*p*p*.5),s*1.5,s*1.5);}break;
   case'implode':ctx.beginPath();ctx.arc(cx,cy,R*.55*a,0,6.283);ctx.stroke();ctx.globalAlpha=a*.4;ctx.beginPath();ctx.arc(cx,cy,R*.2*a,0,6.283);ctx.fill();break;
   case'cross':ctx.fillRect(Math.round(cx-s),Math.round(cy-R*.5*(.5+p)),s*2,Math.round(R*(.5+p)));ctx.fillRect(Math.round(cx-R*.35*(.5+p)),Math.round(cy-R*.18),Math.round(R*.7*(.5+p)),s*2);break;
   case'hex':ctx.beginPath();for(let i=0;i<=6;i++){const an=f.seed+i*1.047+p,r=R*(.2+.3*p);i?ctx.lineTo(cx+Math.cos(an)*r,cy+Math.sin(an)*r):ctx.moveTo(cx+Math.cos(an)*r,cy+Math.sin(an)*r);}ctx.stroke();break;}}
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
  if(p.k==='poison'){ctx.strokeStyle=c;ctx.lineWidth=Math.max(1,K*.5);ctx.beginPath();ctx.arc(x,y,K*(.6+f),0,6.283);ctx.stroke();}
  else if(p.k==='chill'||p.k==='frozen'){ctx.fillRect(x-K,y,K*3,Math.max(1,K>>1));ctx.fillRect(x,y-K,Math.max(1,K>>1),K*3);}
  else ctx.fillRect(x,y,K,p.k==='bleed'?K*2:K);}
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
