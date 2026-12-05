/* 심연의 계단 — 도감·상점·설정·기록 코드·화면 갱신·툴팁
 * js 파일들은 index.html 순서대로 읽히며 최상위 선언을 서로 공유한다 (빌드 단계 없음). */
/* ================= 도감 (전체 화면) ================= */
let cxTab='school',cxSel='fire',cxBack=null,cxRAF=0,cxFocus=null,cxTier=0;
const FXP={fire:{c:['#ffb040','#ff6a2a','#ffd36a'],dir:-1,n:46,sz:3,sp:60},frost:{c:['#e8f8ff','#9fe6ff'],dir:1,n:40,sz:3,sp:28,sway:1},storm:{c:['#fff6a0','#ffe14d'],dir:0,n:18,sz:2,sp:0,bolt:1},venom:{c:['#9be36a','#c6ff5a'],dir:-1,n:30,sz:4,sp:26,bub:1},blood:{c:['#ff4d6a','#a01020'],dir:1,n:26,sz:3,sp:50},steel:{c:['#ffffff','#d8d2e6'],dir:0,n:10,sz:2,sp:0,glint:1},shadow:{c:['#9a6aff','#3a2060'],dir:-1,n:36,sz:6,sp:18,smoke:1},ward:{c:['#7cc7ff','#bfe6ff'],dir:0,n:0,ring:1},arcane:{c:['#c8a0ff','#8f6cff'],dir:-1,n:30,sz:2,sp:20,rune:1},light:{c:['#fff3c4','#ffe9a8'],dir:-1,n:34,sz:2,sp:22,rays:1},earth:{c:['#c8a46a','#7a5a3a'],dir:-1,n:16,sz:5,sp:14},wind:{c:['#bff7e4','#9ff0d0'],dir:0,n:30,sz:2,sp:0,swirl:1},void:{c:['#7a5cff','#d8c8ff'],dir:0,n:30,sz:2,sp:0,inward:1},chaos:{c:['#ff5ac8','#7a5cff','#ffd36a','#7cf0c0'],dir:-1,n:40,sz:3,sp:40}};
function cxFx(canvas,sc){cancelAnimationFrame(cxRAF);if(!canvas)return;const g=canvas.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1),P0=FXP[sc]||FXP.fire;const ps=[];let lt=performance.now(),T=0;
 const fit=()=>{canvas.width=Math.round(canvas.clientWidth*dpr);canvas.height=Math.round(canvas.clientHeight*dpr);};fit();
 const spawn=()=>{const W=canvas.width,H=canvas.height;const p={x:Math.random()*W,y:P0.dir<0?H+8:P0.dir>0?-8:Math.random()*H,l:0,m:2+Math.random()*3,c:P0.c[Math.floor(Math.random()*P0.c.length)],s:(P0.sz||2)*(.6+Math.random()*.8)*dpr,vx:(Math.random()-.5)*14*dpr,vy:P0.dir*(P0.sp||0)*(.6+Math.random()*.8)*dpr,a0:Math.random()*6.28};if(P0.inward){const a=Math.random()*6.28,r=Math.max(W,H)*.6;p.x=W/2+Math.cos(a)*r;p.y=H/2+Math.sin(a)*r;}ps.push(p);};
 const loop=now=>{if(!canvas.isConnected)return;cxRAF=requestAnimationFrame(loop);const dt=Math.min(.05,Math.max(0,(now-lt)/1000));lt=now;T+=dt;const W=canvas.width,H=canvas.height;if(canvas.width!==Math.round(canvas.clientWidth*dpr))fit();
  g.clearRect(0,0,W,H);g.globalCompositeOperation='lighter';
  if(P0.ring||P0.rune){const r=(Math.min(W,H)*.42)*(P0.rune?1:(1+.05*Math.sin(T*2)));g.save();g.translate(W/2,H*.55);g.rotate(P0.rune?T*.25:0);g.strokeStyle=P0.c[0];g.globalAlpha=.35+.15*Math.sin(T*2);g.lineWidth=2*dpr;g.beginPath();g.arc(0,0,r,0,6.283);g.stroke();if(P0.rune){g.beginPath();for(let i=0;i<7;i++){const a=i*6.283/7*3;g.lineTo(Math.cos(a)*r,Math.sin(a)*r);}g.closePath();g.stroke();}g.restore();}
  if(P0.rays){g.save();g.translate(W/2,H*.2);for(let i=0;i<9;i++){const a=-1.2+i*.3+Math.sin(T*.5)*.05;g.globalAlpha=.07+.05*Math.sin(T*1.5+i);g.fillStyle=P0.c[0];g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a+1.57-.04)*H*1.5,Math.sin(a+1.57-.04)*H*1.5);g.lineTo(Math.cos(a+1.57+.04)*H*1.5,Math.sin(a+1.57+.04)*H*1.5);g.fill();}g.restore();}
  if(P0.bolt&&Math.random()<.04){g.globalAlpha=.8;g.strokeStyle=P0.c[0];g.lineWidth=2*dpr;g.beginPath();let x=Math.random()*W,y=0;g.moveTo(x,y);while(y<H){x+=(Math.random()-.5)*40*dpr;y+=20*dpr;g.lineTo(x,y);}g.stroke();g.globalAlpha=.12;g.fillStyle=P0.c[0];g.fillRect(0,0,W,H);}
  if(P0.glint){const x=((T*.35)%1.6-.3)*W;const gr=g.createLinearGradient(x-60*dpr,0,x+60*dpr,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,255,255,.16)');gr.addColorStop(1,'rgba(255,255,255,0)');g.globalAlpha=1;g.fillStyle=gr;g.fillRect(0,0,W,H);}
  while(ps.length<(P0.n||0)&&Math.random()<.5)spawn();
  for(let i=ps.length-1;i>=0;i--){const p=ps[i];p.l+=dt;if(P0.swirl){const a=p.a0+T*1.2;p.x=W/2+Math.cos(a+p.l)*W*.35*(1-p.l/p.m*.3);p.y=H*.55+Math.sin(a+p.l)*H*.28;}else if(P0.inward){p.x+=(W/2-p.x)*dt*.8;p.y+=(H*.55-p.y)*dt*.8;}else{p.x+=p.vx*dt+(P0.sway?Math.sin(p.l*2+i)*.6*dpr:0);p.y+=p.vy*dt;}
   if(p.l>p.m||p.y<-20||p.y>H+20){ps.splice(i,1);continue;}const a=Math.min(1,p.l*2)*(1-p.l/p.m);g.globalAlpha=a*(P0.smoke?.25:.85);g.fillStyle=p.c;
   if(P0.bub||P0.smoke){g.beginPath();g.arc(p.x,p.y,p.s*(P0.smoke?3:1),0,6.283);P0.bub?(g.strokeStyle=p.c,g.lineWidth=dpr,g.stroke()):g.fill();}else g.fillRect(Math.round(p.x),Math.round(p.y),Math.ceil(p.s),Math.ceil(p.s));}
  g.globalAlpha=1;g.globalCompositeOperation='source-over';};
 cxRAF=requestAnimationFrame(loop);}
const jobFound=(sc,t)=>!!META.found['job_'+sc+'_'+t];
const jobTopFound=sc=>{for(let t=4;t>=1;t--)if(jobFound(sc,t))return t;return 0;};
function portrait(sc,t,found){const art=jobArt(sc,4)&&t>=4?jobArt(sc,4):(t>=1?jobArt(sc,t):null);const src=art||AS('assets/hero/hero.webp');
 return found?`<div class="cpt on" style="--c:${SCH[sc].c}"><canvas class="cfx"></canvas><img src="${src}" alt=""></div>`:`<div class="cpt sil" style="--c:${SCH[sc].c}"><img src="${src}" alt=""><div class="cq">?</div></div>`;}
function showCodex(back){cxBack=back||null;cxFocus=null;hideTip();if(modalOpen&&!$('codexScr').classList.contains('on')){$('modal').classList.remove('on');}modalOpen=true;SHEET.cx=false;MK={esc:()=>{if(sheetClose('cx'))return;if(cxFocus){cxFocus=null;cxTier=0;renderCodex();}else closeCodex();}};$('codexScr').classList.add('on');renderCodex();}
function closeCodex(){cancelAnimationFrame(cxRAF);$('codexScr').classList.remove('on');modalOpen=false;MK={};if(cxBack)setTimeout(cxBack,60);else if(P&&!dead)updateUI();}
function cxPct(a,b){return`<span class="cxp"><i style="width:${b?Math.round(100*a/b):0}%"></i></span><b>${a}/${b}</b>`;}
function renderCodex(){const TN=CT.TIER_NAME;const tabs=isMobile()?[['school','계열'],['hidden','히든'],['perk','특전'],['mon','몬스터'],['bey','목격'],['rec','기록']]:[['school','계열 · 직업'],['hidden','히든 직업'],['perk','특전'],['mon','몬스터'],['bey','목격록'],['rec','기록']];
 const BD=CT.BEYOND||[],beyF=BD.filter(x=>META.found['bey_'+x.id]).length;
 const jobsAll=SCHK.length*4,jobsF=SCHK.reduce((n,k)=>n+[1,2,3,4].filter(t=>jobFound(k,t)).length,0),hjF=HJ.filter(h=>META.found['hj_'+h.id]).length,pkF=perkCount(),pkN=(CT.PERKS||[]).length;
 const MON=Object.keys(EN).map(k=>({k,n:EN[k].n,d:EN[k].d,img:sIcon(k),found:!!META.found['mon_'+k]})),BS=[...BOSSES,...BOSSES2].map(b=>({k:'B:'+b.spr,spr:b.spr,n:b.n,d:b.d,evo:b.evo,found:!!META.found['mon_B:'+b.spr]||!!META.found['boss_'+b.spr]}));const monF=MON.filter(m=>m.found).length+BS.filter(b=>b.found).length,monN=MON.length+BS.length;
 $('cxTabs').innerHTML=tabs.map(([k,n])=>`<button class="${cxTab===k?'on':''}" data-t="${k}">${n}</button>`).join('');
 $('cxProg').innerHTML={school:`직업 발견 ${cxPct(jobsF,jobsAll)}`,hidden:`히든 직업 ${cxPct(hjF,HJ.length)}`,perk:`특전 ${cxPct(pkF,pkN)}`,mon:`몬스터 ${cxPct(monF,monN)}`,bey:`목격 ${cxPct(beyF,BD.length)}`,rec:`도전 <b>${META.runs||0}</b>회 · 최고 <b>${bestAll()?'B'+bestAll():'—'}</b>`}[cxTab];
 let h='',det='';
 if(cxTab==='school'){const CXc=430,CYc=400,R=262;let svg=`<circle cx="${CXc}" cy="${CYc}" r="${R}" fill="none" stroke="#c9a25c" stroke-opacity=".16"/><circle cx="${CXc}" cy="${CYc}" r="${R+86}" fill="none" stroke="#c9a25c" stroke-opacity=".07" stroke-dasharray="2 6"/>`;let nodes='';
  const main=SCHK.filter(k=>!SCH[k].hidden),hid=SCHK.filter(k=>SCH[k].hidden);
  main.forEach((k,i)=>{const a=(-90+i*30)*Math.PI/180,x=CXc+R*Math.cos(a),y=CYc+R*Math.sin(a),t=jobTopFound(k),live=P&&!dead?rt(k):0;svg+=`<line class="${cxFocus&&cxFocus!==k?'off':''}" x1="${CXc}" y1="${CYc}" x2="${x.toFixed(0)}" y2="${y.toFixed(0)}" stroke="${t?SCH[k].c:'#5a4030'}" stroke-opacity="${t?.6:.3}" stroke-width="${k===cxSel?2.4:1.2}"${t?'':' stroke-dasharray="4 6"'}/>`;
   nodes+=`<button class="cxn${k===cxSel?' sel':''}${t?'':' dim'}${cxFocus&&cxFocus!==k?' off':''}" data-k="${k}" style="left:${(x-46).toFixed(0)}px;top:${(y-46).toFixed(0)}px;--c:${SCH[k].c}">${emb(k,'cxe')}<b>${esc(SCH[k].n)}</b><span class="pips">${[1,2,3,4].map(j=>`<i class="${jobFound(k,j)?'on':''}${live>=j?' live':''}"></i>`).join('')}</span></button>`;});
  let zpts=null;if(cxFocus&&main.includes(cxFocus)){const i=main.indexOf(cxFocus),a=(-90+i*30)*Math.PI/180,sx=CXc+R*Math.cos(a),sy=CYc+R*Math.sin(a);zpts=[[sx,sy]];
   [1,2,3,4].forEach((t,j)=>{const b=a+(-63+j*42)*Math.PI/180,jx=sx+128*Math.cos(b),jy=sy+128*Math.sin(b),f=jobFound(cxFocus,t),live=P&&!dead&&rt(cxFocus)>=t;zpts.push([jx,jy]);
    svg+=`<line class="jl" x1="${sx.toFixed(0)}" y1="${sy.toFixed(0)}" x2="${jx.toFixed(0)}" y2="${jy.toFixed(0)}" stroke="${f?SCH[cxFocus].c:'#6b4a2a'}" stroke-width="${f?2:1.2}"${f?'':' stroke-dasharray="3 5"'}/>`;
    nodes+=`<button class="cxj${f?' on':''}${live?' live':''}${cxTier===t?' sel':''}" data-tier="${t}" style="left:${(jx-30).toFixed(0)}px;top:${(jy-30).toFixed(0)}px;--c:${SCH[cxFocus].c}"><img src="${AS('assets/emblem/frame.webp')}" alt=""><em>${TN[t]}</em><b>${f?esc(SCH[cxFocus].job[t-1]):'???'}</b></button>`;});}
  const HP6=[[-330,-300],[330,-300],[-330,300],[330,300],[-170,-345],[170,-345]];hid.forEach((k,i)=>{const x=CXc+HP6[i%6][0],y=CYc+HP6[i%6][1],f=META.found['sch_'+k];nodes+=`<button class="cxn hid${k===cxSel?' sel':''}${f?'':' lock'}${cxFocus&&cxFocus!==k?' off':''}" data-k="${k}" style="left:${x-40}px;top:${y-40}px;--c:${SCH[k].c}">${f?emb(k,'cxe'):`<img class="cxe" src="${AS('assets/emblem/frame.webp')}" alt=""><em>?</em>`}<b>${f?esc(SCH[k].n):'???'}</b></button>`;svg+=`<line x1="${CXc}" y1="${CYc}" x2="${x}" y2="${y}" stroke="#6b4a2a" stroke-opacity=".4" stroke-dasharray="2 7"/>`;});
  for(const hj of HJ){if(!META.found['hj_'+hj.id])continue;const ks=Object.keys(hj.need).filter(k=>main.includes(k));for(let i=1;i<ks.length;i++){const a1=(-90+main.indexOf(ks[i-1])*30)*Math.PI/180,a2=(-90+main.indexOf(ks[i])*30)*Math.PI/180;svg+=`<path d="M${(CXc+(R+52)*Math.cos(a1)).toFixed(0)},${(CYc+(R+52)*Math.sin(a1)).toFixed(0)} Q${CXc},${CYc} ${(CXc+(R+52)*Math.cos(a2)).toFixed(0)},${(CYc+(R+52)*Math.sin(a2)).toFixed(0)}" fill="none" stroke="#ffb43a" stroke-opacity=".5" stroke-dasharray="5 5"/>`;}}
  const ct=P&&!dead?jobName():'모험가',cp=P&&!dead?primary():null;
  nodes+=`<div class="cxc"><div class="cxcp"><img src="${AS('assets/hero/hero.webp')}" alt=""></div><img class="cxcf" src="${AS('assets/emblem/frame.webp')}" alt=""><b>${esc(ct)}</b><span>${cp?esc(SCH[cp].n)+' '+TN[rt(cp)]:'이번 도전 시작 전'}</span></div>`;
  const prevT=($('cxZoom')||{}).dataset?$('cxZoom').dataset.t:null;
  h=`<div class="cxsz" id="cxSz"><div class="cxmap" id="cxMap"><div id="cxZoom" class="zoomw${cxFocus?' foc':''}" data-t="${prevT||'translate(0px,0px) scale(1)'}"><svg width="860" height="800">${svg}</svg>${nodes}</div></div>${cxFocus?'<button class="zoomout" id="cxAll">⤢ 전체 보기</button>':'<div class="zoomhint">계열을 누르면 직업 가지가 펼쳐집니다</div>'}</div>`;
  h+=`<!--z:${zpts?zoomT(zpts,860,800,1.8):''}-->`;
  const sc=cxSel,S0=SCH[sc],found=sc&&(!S0.hidden||META.found['sch_'+sc]),top=cxTier&&jobFound(sc,cxTier)?cxTier:jobTopFound(sc);
  det=found?`<div class="lab2">${S0.hidden?'HIDDEN ':''}SCHOOL · ${esc(S0.n)}</div>${portrait(sc,top,top>0)}<div class="cdn"><div class="ttl2">${top?esc(S0.job[top-1]):'미발견'}</div><small>${esc(S0.d)}</small></div>
   <div class="ctree">${[1,2,3,4].map(t=>{const f=jobFound(sc,t),live=P&&!dead&&rt(sc)>=t;return`<div class="ctn${f?' done':''}${live?' live':''}"><div class="h"><b>${f?esc(S0.job[t-1]):'???'}</b><em>${TN[t]} · ${tiersArr()[t-1]}장</em></div><p>${t===1?esc(S0.res):t===2?'승급 보상: 계열 카드 1장 선택':t===3?`각성 스킬 「${f?esc(AWK[sc].n):'???'}」`:`마스터: ${f?esc(S0.master):'???'}`}</p></div>`;}).join('')}</div>
   ${S0.hidden?`<p class="sdr">해금 조건: ${esc(S0.unlock)}</p>`:''}`:`<div class="lab2">HIDDEN SCHOOL</div>${portrait('void',0,false)}<div class="cdn"><div class="ttl2">???</div><small>조건을 만족하면 열리는 숨겨진 계열</small></div>`;}
 else if(cxTab==='hidden'){h=`<div class="cxgrid">${HJ.map(hj=>{const f=META.found['hj_'+hj.id],ks=Object.keys(hj.need);return`<button class="cxcard${f?' on':''}${hj.id===cxSel?' sel':''}" data-k="${hj.id}">${portraitMini(ks[0],f)}<b>${f?esc(hj.n):'???'}</b><span>${ks.map(k=>f||META.found['sch_'+k]||!SCH[k].hidden?emb(k,'cxm'):'<i class="cxm q">?</i>').join('')}</span></button>`;}).join('')}</div>`;
  const hj=HJ.find(x=>x.id===cxSel)||HJ[0],f=META.found['hj_'+hj.id],k0=Object.keys(hj.need)[0];det=`<div class="lab2">HIDDEN JOB</div>${portrait(k0,f?4:0,!!f)}<div class="cdn"><div class="ttl2">${f?esc(hj.n):'???'}</div><small>${f?esc(hj.d):'조건을 만족하면 정체가 드러납니다'}</small></div><div class="creq">${Object.entries(hj.need).map(([k,v])=>`<span style="--c:${SCH[k].c}">${f||!SCH[k].hidden?emb(k,'cxm'):''}${f||!SCH[k].hidden?esc(SCH[k].n):'???'} <b>${f?v:'?'}장</b></span>`).join('')}</div>`;}
 else if(cxTab==='perk'){const M=CT.PERK_MILESTONES||[];h=`<div class="cxsum"><div class="cbig"><b>${pkF}</b><span>/ ${pkN}</span></div><div class="lab2">PERKS · 누적 보상</div></div><div class="ctree cxms2">${M.map(m=>`<div class="ctn${pkF>=m.n?' done live':''}"><div class="h"><b>특전 ${m.n}개</b><em>${pkF>=m.n?'적용 중':`${m.n-pkF}개 남음`}</em></div><p>${esc(m.d)}</p></div>`).join('')}</div><div class="lab2" style="margin:18px 0 8px">PERK · 달성 조건</div><div class="cxgrid perks">${(CT.PERKS||[]).map(p=>`<div class="cxpk${META.perks[p.id]?' on':''}">${gImg('perk',p.id,'')}<b>${META.perks[p.id]?'✓ ':''}${esc(p.n)}</b><span>${esc(p.cond)}</span><em>${esc(p.d)}</em></div>`).join('')}</div>`;det='';}
 else if(cxTab==='mon'){h=`<div class="lab2" style="margin:4px 0 8px">BOSS</div><div class="cxgrid boss">${BS.map(b=>`<button class="cxboss${b.found?' on':''}${b.k===cxSel?' sel':''}" data-k="${b.k}"><img src="${(window.BOSSIMG||{})[b.spr]||''}" alt=""><b>${b.found?esc(b.n):'???'}</b>${b.evo?'<em>진화체</em>':''}</button>`).join('')}</div><div class="lab2" style="margin:14px 0 8px">MONSTER</div><div class="cxgrid mon">${MON.map(m=>`<button class="cxmon${m.found?' on':''}${m.k===cxSel?' sel':''}" data-k="${m.k}"><img src="${m.img}" alt=""><b>${m.found?esc(m.n):'???'}</b></button>`).join('')}</div>`;
  const b=BS.find(x=>x.k===cxSel),m=MON.find(x=>x.k===cxSel);if(b)det=`<div class="lab2">BOSS${b.evo?' · 진화체':''}</div><div class="cpt ${b.found?'on':'sil'} boss" style="--c:#ff6a3a"><canvas class="cfx"></canvas><img src="${(window.BOSSIMG||{})[b.spr]||''}" alt="">${b.found?'':'<div class="cq">?</div>'}</div><div class="cdn"><div class="ttl2">${b.found?esc(b.n):'???'}</div><small>${b.found?esc(b.d):'아직 만나지 못했습니다'}</small></div>`;
  else if(m)det=`<div class="lab2">MONSTER</div><div class="cmon ${m.found?'on':'sil'}"><img src="${m.img}" alt=""></div><div class="cdn"><div class="ttl2">${m.found?esc(m.n):'???'}</div><small>${m.found?esc(m.d):'아직 만나지 못했습니다'}</small></div>`;else det='<div class="lab2">MONSTER</div><p class="sdr">항목을 고르세요</p>';}
 else if(cxTab==='bey'){const CN=CT.BEYOND_CAT||{},SEC=CT.BEYOND_SECRET||{},TN2=k=>k>=0?(THEMES[k]||{}).name:'공통';
  h=`${META.found.bey_unsealed?`<button class="cxbey sec on${cxSel==='SEC'?' sel':''}" data-k="SEC"><span class="bt"><i>封</i></span><b>${esc(SEC.n||'')}</b><em>숨겨진 기록</em></button>`:''}`+['main','normal','mystery','anomaly'].map(c=>`<div class="lab2 cxbh">${esc(CN[c]||c)}<span>${BD.filter(x=>x.c===c&&META.found['bey_'+x.id]).length} / ${BD.filter(x=>x.c===c).length}</span></div><div class="cxgrid bey">${BD.filter(x=>x.c===c).map(x=>{const f=META.found['bey_'+x.id];return`<button class="cxbey${f?' on':''}${x.id===cxSel?' sel':''}" data-k="${x.id}"><span class="bt">${f?`<img src="${beyThumb(x)}" alt="">`:'<i>?</i>'}</span><b>${f?esc(x.n):'????'}</b><em>${f?esc(TN2(x.th)):'미발견 기록'}</em></button>`;}).join('')}</div>`).join('');
  if(cxSel==='SEC'&&META.found.bey_unsealed)det=`<div class="lab2">HIDDEN RECORD · ${esc(SEC.en||'')}</div><div class="cxbsec">${(SEC.t||[]).map(l=>`<p>${esc(l)}</p>`).join('')}<small>${esc(SEC.by||'')}</small></div><div class="cdn"><div class="ttl2">${esc(SEC.n||'')}</div><small>서로 다른 목격 ${BAL.beyond.unlock}종으로 열린 기록</small></div>`;
  else{const x=BD.find(y=>y.id===cxSel)||BD[0],f=META.found['bey_'+x.id],n=(META.beyN||{})[x.id]||0;det=`<div class="lab2">${esc(CN[x.c]||'')} · ${f?esc(TN2(x.th)):'???'}</div><div class="cxbimg ${f?'on':'sil'}">${f?`<img src="${beyThumb(x)}" alt="">`:'<i>?</i>'}</div><div class="cdn"><div class="ttl2">${f?esc(x.n):'????'}</div><small>${f?esc(x.en):'아직 목격하지 못한 존재'}</small></div>${f?`<p class="cxbt">${esc(x.t)}</p><p class="sdr">목격 ${n}회</p>`:'<p class="sdr">벽 너머 어둠을 지켜볼 것</p>'}`;}}
 else{const hs=META.hist||[];h=`<div class="cxrec"><div class="rs"><span>최고 기록<b>${bestAll()?'B'+bestAll():'—'}</b></span><span>도전<b>${META.runs||0}회</b></span><span>특전<b>${pkF}/${pkN}</b></span><span>직업 발견<b>${jobsF}/${jobsAll}</b></span></div><p class="sdd">기록 내보내기·불러오기는 <b>설정</b>에 있습니다.</p></div><div class="lab2" style="margin:18px 0 8px">HISTORY · 최근 도전</div><div class="legend cxhist">${hs.map(r=>`<div><b>B${r.f}</b>&nbsp;Lv${r.lv} · ${esc(r.job)} · 처치 ${r.k} · ${r.t}걸음${r.c?' · '+esc(r.c):''} · ${new Date(r.d).toLocaleDateString('ko-KR')}</div>`).join('')||'<div class="none">아직 기록이 없습니다</div>'}</div>`;det='';}
 $('codexScr').classList.toggle('nodet',!det);
 if(det){const ttl=(det.match(/<div class="ttl2">([^<]*)<\/div>/)||[])[1]||'',lb=(det.match(/<div class="lab2">([^<]*)<\/div>/)||[])[1]||'';det=sheetHead('cx',ttl,lb)+det;}
 $('cxBody').innerHTML=h;$('cxDet').innerHTML=det;sheetSync('cx',$('cxDet'));
 $('cxTabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{cxTab=b.dataset.t;SHEET.cx=false;cxFocus=null;cxTier=0;cxSel={school:'fire',hidden:HJ[0].id,mon:'B:lord',bey:META.found.bey_unsealed?'SEC':'A01',perk:null,rec:null}[cxTab];renderCodex();});
 $('cxBody').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(cxTab==='school'){if(cxFocus&&cxFocus!==k)return;if(SCH[k]&&SCH[k].hidden&&!META.found['sch_'+k]){cxSel=k;SHEET.cx=true;renderCodex();return;}if(cxFocus===k){SHEET.cx=true;}else{cxFocus=k;cxTier=0;}}else SHEET.cx=true;cxSel=k;renderCodex();});
 $('cxBody').querySelectorAll('.cxj').forEach(b=>b.onclick=()=>{cxTier=+b.dataset.tier;SHEET.cx=true;renderCodex();});
 {const ca=$('cxAll');if(ca)ca.onclick=()=>{cxFocus=null;cxTier=0;SHEET.cx=false;renderCodex();};const zc=$('cxZoom');if(zc){const m=h.match(/<!--z:([^>]*)-->/);applyZoom(zc,m&&m[1]?m[1]:'translate(0px,0px) scale(1)');}}
 if(cxTab==='school')fitCodex();
 const fxc=$('cxDet').querySelector('.cpt.on .cfx');cxFx(fxc,cxTab==='mon'?'fire':(cxTab==='hidden'?Object.keys((HJ.find(x=>x.id===cxSel)||HJ[0]).need)[0]:cxSel));
 const ex=$('cxEx');if(ex){const re=()=>showCodex(cxBack);ex.onclick=()=>{closeCodexSilent();showExport(re);};$('cxIm').onclick=()=>{closeCodexSilent();showImport(re,cxBack);};}}
function closeCodexSilent(){cancelAnimationFrame(cxRAF);$('codexScr').classList.remove('on');modalOpen=false;MK={};}
const portraitMini=(sc,f)=>`<span class="cpm ${f?'on':'sil'}" style="--c:${SCH[sc].c}"><img src="${AS('assets/hero/hero.webp')}" alt=""></span>`;
function fitCodex(){const z=$('cxSz'),m=$('cxMap');if(!z)return;const w=z.parentElement;if(isMobile()){/* 모바일: 여백을 잘라 내용 영역(x 50~810, y 40~780)에 맞추고 세로 가운데 */const X0=50,Y0=40,CW=760,CH=740,sc=Math.min(w.clientWidth/CW,(w.clientHeight-8)/CH);m.style.transform=`translate(${(-X0*sc).toFixed(1)}px,${(-Y0*sc).toFixed(1)}px) scale(${sc})`;z.style.width=Math.round(CW*sc)+'px';z.style.height=Math.round(CH*sc)+'px';z.style.margin=`${Math.max(0,(w.clientHeight-CH*sc)/2).toFixed(0)}px auto 0`;z.style.overflow='hidden';return;}let sc=Math.min(w.clientWidth/860,(w.clientHeight||600)/800);m.style.transform=`scale(${sc})`;z.style.width=Math.round(860*sc)+'px';z.style.height=Math.round(800*sc)+'px';z.style.margin='0 auto';z.style.overflow='';}

const TITLE_ACTS=[['cont','이어하기'],['start','새 도전'],['slots','도전 슬롯'],['codex','도감'],['shop','상점'],['help','설명집'],['stash','보관함']];
let tSel=0,tSV=null,tConfirm=false,tRAF=0;
const titleOn=()=>$('title').classList.contains('on');


/* ================= 상점 ================= */
const BR={card:{n:'비전서',en:'GRIMOIRE',c:'#ff9a5a',a:-100},eff:{n:'효과',en:'EFFECTS',c:'#e0b46a',a:-30},guide:{n:'인도서',en:'GUIDES',c:'#b88cff',a:48},once:{n:'1회성',en:'ONE-TIME',c:'#7cd0ff',a:140},stat:{n:'능력치',en:'STATS',c:'#e05a5a',a:205}};
function shopNodes(){const L=[...(CT.SHOP||[]).map(x=>Object.assign({},x)),...(CT.SHOP_CARDS||[]).map(x=>({id:'card_'+x.id,cat:'card',card:x.id,cost:[x.cost]}))];
 for(const x of L){if(x.cat==='guide'){x.n=SCH[x.s].n+' 인도서';x.d=`다음 도전 1회: 시작 선택지에 ${SCH[x.s].n} 카드 1장 보장, B1~5 ${SCH[x.s].n} 카드 등장 +50%`;}if(x.cat==='card'){x.n=CARDS[x.card].n;x.d=`카드 선택지에 등장 · ${RAR[CARDS[x.card].r].n}`;}}
 const CX=550,CY=430,out=[];
 for(const k in BR){const b=BR[k],list=L.filter(x=>x.cat===k);const base=list.filter(x=>!x.req),kids=list.filter(x=>x.req);
  if(k==='guide'){list.forEach((x,i)=>{const ring=i%2,col=Math.floor(i/2);const ang=b.a+(col-2.5)*15+(ring?7.5:0)-3.75;const r=ring?335:245;x.x=CX+r*Math.cos(ang*Math.PI/180);x.y=CY+r*Math.sin(ang*Math.PI/180);x.sm=1;out.push(x);});continue;}
  base.forEach((x,i)=>{const ang=b.a+(i-(base.length-1)/2)*(k==='card'?11:18);const r=k==='card'?(i%2?350:255):265;x.x=CX+r*Math.cos(ang*Math.PI/180);x.y=CY+r*Math.sin(ang*Math.PI/180);out.push(x);});
  kids.forEach(x=>{const p=out.find(o=>o.id===x.req);const ang=Math.atan2(p.y-CY,p.x-CX)+(kids.filter(o=>o.req===x.req).indexOf(x)-.5*(kids.filter(o=>o.req===x.req).length-1))*.3;const r=Math.hypot(p.x-CX,p.y-CY)+95;x.x=CX+r*Math.cos(ang);x.y=CY+r*Math.sin(ang);x.from=x.req;out.push(x);});}
 return out;}
const isOnce=x=>x.cat==='once'||x.cat==='guide';
const shopLv=x=>isOnce(x)?(META.once[x.id]||0):(META.shop[x.id]||0);
function shopState(x){const lv=shopLv(x);if(!isOnce(x)&&lv>=x.cost.length)return'max';if(x.req&&!(META.shop[x.req]>0))return'lock';const c=x.cost[isOnce(x)?0:lv];return META.stone>=c?'can':'poor';}
let shopSel=null,shopBack=null,shopFocus=null,shopView=null;
const UIK='abyss_ui_v1';let UI={};try{UI=JSON.parse(localStorage.getItem(UIK)||'{}');}catch(e){}
const saveUI=()=>{try{localStorage.setItem(UIK,JSON.stringify(UI));}catch(e){}};
/* ================= 소리: 설정 · 배경음악 ================= */
const SND=Object.assign({bgm:.6,sfx:.8,bgmOn:true,sfxOn:true,mute:false},UI.snd||{});
const saveSnd=()=>{UI.snd=SND;saveUI();};
const BGM_LEN={"crypt": 2688000, "swamp": 2785263, "lava": 2761043, "ice": 3024000, "boss": 2454260}; // 44.1kHz 루프 길이(샘플) — tools/music/compose.py
const BGM_NAME={crypt:'지하 묘지',swamp:'독안개 늪',lava:'용암 동굴',ice:'얼음 심연',boss:'봉인된 결전'};
const THEME_BGM=['crypt','swamp','lava','ice'];
let bgmWant=null,bgmCur=null,bgmG=null,gestured=false,menuMode=true;const bgmBuf={},bgmReq={};
const bgmVol=()=>SND.mute||!SND.bgmOn?0:SND.bgm*SND.bgm;
function bgmBus(a){if(!bgmG){bgmG=a.createGain();bgmG.connect(a.destination);}bgmG.gain.setTargetAtTime(bgmVol(),a.currentTime,.06);return bgmG;}
function bgmFetch(k,a){if(bgmBuf[k])return Promise.resolve(bgmBuf[k]);if(bgmReq[k])return bgmReq[k];const u=AS('assets/bgm/'+k+'.mp3');if(location.protocol==='file:'&&!u.startsWith('data:'))return Promise.resolve(null);
 return bgmReq[k]=fetch(AS('assets/bgm/'+k+'.mp3')).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).then(b=>new Promise((ok,no)=>a.decodeAudioData(b,ok,no))).then(buf=>bgmBuf[k]=buf).catch(()=>null);}
function bgmStop(fade=1.2){const c=bgmCur;if(!c)return;bgmCur=null;
 if(c.el){const el=c.el,v0=el.volume,t0=performance.now();const tk=()=>{const r=Math.min(1,(performance.now()-t0)/(fade*1000));el.volume=v0*(1-r);if(r<1)setTimeout(tk,50);else el.pause();};tk();return;}
 const t=AC.currentTime;c.g.gain.cancelScheduledValues(t);c.g.gain.setValueAtTime(c.g.gain.value,t);c.g.gain.linearRampToValueAtTime(0,t+fade);try{c.s.stop(t+fade+.05);}catch(e){}}
function bgm(k){bgmWant=k;if(!gestured)return;if(!k||!bgmVol()){bgmStop(.6);return;}if(bgmCur&&bgmCur.k===k)return;const a=actx();if(!a)return;
 bgmFetch(k,a).then(buf=>{if(bgmWant!==k||(bgmCur&&bgmCur.k===k)||!bgmVol())return;bgmStop(1.4);
  if(!buf){const el=new Audio(AS('assets/bgm/'+k+'.mp3'));el.loop=true;el.volume=bgmVol();el.play().catch(()=>{});bgmCur={k,el};return;}
  const s=a.createBufferSource(),g=a.createGain(),L=BGM_LEN[k]/44100,ex=buf.duration-L,ls=ex>.01?Math.min(ex,1105/44100):0;
  s.buffer=buf;s.loop=true;s.loopStart=ls;s.loopEnd=Math.min(buf.duration,ls+L);
  const t=a.currentTime;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+1.6);s.connect(g).connect(bgmBus(a));s.start(t,ls);bgmCur={k,s,g};});}
function bgmPick(){const k=menuMode?'crypt':!P?null:bossState==='sealed'?'boss':THEME_BGM[theme().base];if(k!==bgmWant)bgm(k);}
function sndApply(){if(AC){if(SG)SG.gain.value=SND.sfx*SND.sfx;if(bgmG)bgmG.gain.setTargetAtTime(bgmVol(),AC.currentTime,.06);}
 if(bgmCur&&bgmCur.el)bgmCur.el.volume=bgmVol();if(!bgmVol())bgmStop(.4);else if(!bgmCur)bgm(bgmWant);
 $('sndBtn').classList.toggle('mute',!!SND.mute);saveSnd();}
{const unlock=()=>{if(gestured)return;gestured=true;actx();bgm(bgmWant);};addEventListener('pointerdown',unlock,true);addEventListener('keydown',unlock,true);
 document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend().catch(()=>{});else AC.resume().catch(()=>{});if(bgmCur&&bgmCur.el){if(document.hidden)bgmCur.el.pause();else bgmCur.el.play().catch(()=>{});}});}
function showMenu(){if(modalOpen)return;const go=f=>{closeModal();setTimeout(f,160);};
 openModal(`<h2>메뉴</h2><div class="mlist"><button data-a="cfg"><b>설정</b><small>배경음악 · 효과음 · 조이스틱</small></button><button data-a="help"><b>설명집</b><small>조작 · 규칙 · 계열 공명</small></button><button data-a="codex"><b>도감</b><small>계열 · 직업 · 특전 · 몬스터</small></button><button data-a="main"><b>메인 화면</b><small>진행 상황은 자동 저장됩니다</small></button></div>`,{esc:closeModal},{back:1});
 $('mbox').querySelectorAll('.mlist button').forEach(b=>b.onclick=()=>{const a=b.dataset.a;if(a==='cfg')go(()=>showSettings(showMenu));else if(a==='help')go(()=>showHelp(showMenu));else if(a==='codex')go(()=>showCodex(showMenu));else{saveGame();go(showTitle);}});}
function applyDpad(){document.body.classList.toggle('nodpad',UI.dpad===false);requestAnimationFrame(()=>{resize();});}
/* 모바일 상세 시트 */
const SHEET={cx:false,shop:false};
const sheetHead=(k,t,sub)=>`<button class="shd" type="button" data-sheet="${k}"><i class="grip"></i><b>${t}</b><span>${sub||''}</span><em></em></button>`;
function sheetSync(k,el){el.classList.toggle('open',!!SHEET[k]);const h=el.querySelector('.shd');if(h)h.onclick=()=>{SHEET[k]=!SHEET[k];el.classList.toggle('open',SHEET[k]);};}
function sheetClose(k){if(!SHEET[k])return false;SHEET[k]=false;const el=$(k==='cx'?'cxDet':'shopDet');el.classList.remove('open');return true;}
document.querySelectorAll('.s2dim').forEach(d=>d.onclick=()=>sheetClose(d.dataset.sheet));
/* 터치 길게 누르기: 정보 */
let lpFired=false;
{let lp=null;
 document.addEventListener('pointerdown',ev=>{if(ev.pointerType==='mouse')return;lpFired=false;hideTip();tip.classList.remove('touch');if(lp)clearTimeout(lp.t);lp=null;const t=ev.target.closest&&ev.target.closest('[data-tip]'),onCv=ev.target===cv;if(!t&&!onCv)return;const x=ev.clientX,y=ev.clientY,cx=ev.clientX,cy=ev.clientY;
  lp={x,y,t:setTimeout(()=>{lp=null;const h=t?t.dataset.tip:(P&&!modalOpen?canvasTip({clientX:cx,clientY:cy}):null);if(!h)return;lpFired=true;showTip(h,x,y);tip.classList.add('touch');if(navigator.vibrate)try{navigator.vibrate(10);}catch(e){}},420)};},true);
 const cancel=ev=>{if(!lp)return;if(ev.type==='pointermove'&&Math.hypot(ev.clientX-lp.x,ev.clientY-lp.y)<10)return;clearTimeout(lp.t);lp=null;};
 ['pointermove','pointerup','pointercancel'].forEach(t=>document.addEventListener(t,cancel,true));
 document.addEventListener('click',ev=>{if(lpFired){lpFired=false;ev.stopPropagation();ev.preventDefault();}},true);
 document.addEventListener('contextmenu',ev=>{if(ev.target.closest&&(ev.target===cv||ev.target.closest('[data-tip]')))ev.preventDefault();});}
function showSettings(back){if(modalOpen)return;const close=()=>{closeModal();if(back)setTimeout(back,160);};
 const row=(k,on,lab,note)=>`<div class="cfr${SND[on]&&!SND.mute?'':' dis'}" data-r="${k}"><span class="cfl">${lab}</span><button class="cft${SND[on]?' on':''}" data-t="${on}">${SND[on]?'켬':'끔'}</button><input type="range" min="0" max="100" step="5" value="${Math.round(SND[k]*100)}" data-k="${k}" aria-label="${lab} 음량"><output>${Math.round(SND[k]*100)}</output>${note?`<small>${note}</small>`:''}</div>`;
 const paint=()=>{openModal(`<h2>설정</h2><div class="cfg">${row('bgm','bgmOn','배경음악',`재생 중 — ${BGM_NAME[bgmWant]||'없음'}`)}${row('sfx','sfxOn','효과음')}
  <div class="cfr cfr2"><span class="cfl">전체 소리</span><button class="cft${SND.mute?'':' on'}" data-t="mute">${SND.mute?'끔':'켬'}</button><small>단축키 M</small></div>
  ${isMobile()?`<div class="cfr cfr2"><span class="cfl">조이스틱</span><button class="cft${UI.dpad===false?'':' on'}" data-t="dpad">${UI.dpad===false?'끔':'켬'}</button><small>끄면 화면 탭으로만 이동</small></div>`:''}<div class="cfr cfr2"><span class="cfl">화면 흔들림</span><button class="cft${UI.shake===false?'':' on'}" data-t="shake">${UI.shake===false?'끔':'켬'}</button><small>타격·폭발 시 화면 흔들림, 치명타 순간 정지</small></div><div class="cfr cfr2"><span class="cfl">층 진입 연출</span><button class="cft${UI.cut===false?'':' on'}" data-t="cut">${UI.cut===false?'끔':'켬'}</button><small>구간 첫 층 진입 시 테마 일러스트</small></div><div class="cfr cfr2"><span class="cfl">배경 모션</span><button class="cft${UI.amb==="off"?"":" on"}" data-t="amb">${UI.amb==="off"?"끔":UI.amb==="low"?"줄임":"켬"}</button><small>독 거품·용암·눈·거미 등. 보스층 연출은 줄임에서도 유지</small></div><div class="cfr cfx"><span class="cfl">기록 옮기기</span><div class="cfb"><button class="btn" id="cfEx">내보내기</button><button class="btn" id="cfIm">불러오기</button></div><small>특전·도감·심연석·상점 강화·진행 중인 판을 코드 하나로 옮깁니다. 기기를 바꾸거나 브라우저 기록을 지우기 전에 보관하세요.</small></div></div>
  <div class="mrow"><button class="btn pri" id="okB">닫기 <kbd>Esc</kbd></button></div>`,{enter:close,esc:close,m:()=>{SND.mute=!SND.mute;sndApply();paint();}},{back:1});
  $('okB').onclick=close;const re=()=>showSettings(back);$('cfEx').onclick=()=>{closeModal();setTimeout(()=>showExport(re),160);};$('cfIm').onclick=()=>{closeModal();setTimeout(()=>showImport(re,back),160);};
  $('mbox').querySelectorAll('input[type=range]').forEach(r=>{const set=()=>{r.style.setProperty('--v',r.value+'%');r.nextElementSibling.textContent=r.value;};set();
   r.oninput=()=>{SND[r.dataset.k]=r.value/100;set();sndApply();};r.onchange=()=>{if(r.dataset.k==='sfx')sfx('pick');};});
  $('mbox').querySelectorAll('.cft').forEach(b=>b.onclick=()=>{const t=b.dataset.t;if(t==='cut'){UI.cut=UI.cut===false;saveUI();}else if(t==='amb'){UI.amb=UI.amb==='off'?'on':UI.amb==='low'?'off':'low';saveUI();}else if(t==='shake'){UI.shake=UI.shake===false;saveUI();}else if(t==='dpad'){UI.dpad=UI.dpad===false;saveUI();applyDpad();}else if(t==='mute')SND.mute=!SND.mute;else SND[t]=!SND[t];sndApply();paint();sfx('pick');});};
 paint();}

const zoomT=(pts,W,H,zmax)=>{if(!pts||!pts.length)return'translate(0px,0px) scale(1)';const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);const x0=Math.min(...xs)-70,x1=Math.max(...xs)+70,y0=Math.min(...ys)-70,y1=Math.max(...ys)+90;const z=Math.min(zmax,W*.92/(x1-x0),H*.92/(y1-y0));const cx=(x0+x1)/2,cy=(y0+y1)/2;return`translate(${(W/2-cx*z).toFixed(1)}px,${(H/2-cy*z).toFixed(1)}px) scale(${z.toFixed(3)})`;};
function applyZoom(el,t){if(!el)return;const prev=el.dataset.t||'translate(0px,0px) scale(1)';el.style.transition='none';el.style.transform=prev;void el.offsetWidth;el.style.transition='';el.style.transform=t;el.dataset.t=t;}
function showShop(back){shopBack=back||null;shopFocus=null;shopView=UI.shopView||(isMobile()?'list':'map');modalOpen=true;SHEET.shop=false;MK={esc:()=>{if(sheetClose('shop'))return;if(shopFocus){shopFocus=null;renderShop();}else closeShop();}};$('shopScr').classList.add('on');renderShop();fitShop();}
function closeShop(){$('shopScr').classList.remove('on');modalOpen=false;MK={};if(shopBack)setTimeout(shopBack,60);}
function fitShop(){if(shopView==='list')return;const m=$('shopMap'),z=$('shopSizer'),w=z.parentElement;let sc=Math.min(w.clientWidth/1100,w.clientHeight/860);if(isMobile())sc=Math.max(sc,.55);m.style.transform=`scale(${sc})`;z.style.width=Math.round(1100*sc)+'px';z.style.height=Math.round(860*sc)+'px';z.style.marginLeft=Math.max(0,(w.clientWidth-1100*sc)/2)+'px';if(isMobile()){w.scrollLeft=(z.clientWidth-w.clientWidth)/2;}}
function shopIcon(x,cls){if(x.cat==='guide')return emb(x.s,cls);if(x.cat==='card'){const sc=(CARD_SCH[x.card]||[])[0];return sc?emb(sc,cls):'';}{const u=GI('shop',x.id);if(u)return`<span class="${cls} gi gxs"><img src="${u}" alt=""></span>`;}return`<span class="${cls} gi"><img src="${AS('assets/emblem/frame.webp')}" alt=""><em>${x.ic||'◆'}</em></span>`;}

function shopBuy(x){const st=shopState(x),lv=shopLv(x);if(st!=='can')return false;const cost=x.cost[isOnce(x)?0:lv];META.stone-=cost;if(isOnce(x))META.once[x.id]=(META.once[x.id]||0)+1;else META.shop[x.id]=(META.shop[x.id]||0)+1;saveMeta();sfx('level');return true;}
function renderShopList(N){const cats=['stat','eff','guide','once','card'];
 let h=`<div class="shl-chips">${cats.map(k=>`<button data-go="${k}" style="--c:${BR[k].c}">${BR[k].n}</button>`).join('')}</div><div class="shl-list" id="shopList">`;
 for(const k of cats){const b=BR[k];h+=`<section id="shc-${k}" style="--c:${b.c}"><h3><span>${b.en}</span>${b.n}</h3>`;
  for(const x of N.filter(o=>o.cat===k)){const st=shopState(x),lv=shopLv(x),mx=x.cost.length,cost=x.cost[isOnce(x)?0:Math.min(lv,mx-1)];
   const pips=x.cat!=='once'&&mx>1?`<span class="pip">${x.cost.map((c,i)=>`<i class="${i<lv?'on':''}"></i>`).join('')}</span>`:'';
   const btn=st==='max'?`<span class="sbt done">${mx>1?'최대':'보유'}</span>`:st==='lock'?`<span class="sbt lock">🔒 ${esc((N.find(o=>o.id===x.req)||{}).n||'')} 필요</span>`:`<button class="sbt${st==='poor'?' poor':''}" data-buy="${x.id}"${st==='can'?'':' disabled'}><i></i>${cost}</button>`;
   h+=`<div class="srow ${st}${x.id===shopSel?' sel':''}" data-id="${x.id}">${shopIcon(x,'sri')}<div class="srt"><b>${esc(x.n)}${isOnce(x)&&lv?` <em>보유 ${lv}</em>`:''}</b><small>${esc(x.d||'')}</small>${pips}</div>${btn}</div>`;}
  h+='</section>';}
 h+='</div>';$('shopMap').innerHTML=h;$('shopStone').textContent=META.stone.toLocaleString();
 const sz=$('shopSizer');sz.style.width='';sz.style.height='';sz.style.marginLeft='';$('shopMap').style.transform='none';
 $('shopMap').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const el=$('shc-'+b.dataset.go);if(el)el.scrollIntoView({behavior:'smooth',block:'start'});});
 $('shopMap').querySelectorAll('.srow').forEach(r=>r.onclick=ev=>{if(ev.target.closest('[data-buy]'))return;shopSel=r.dataset.id;const keep=$('shopList').scrollTop;renderShopList(N);$('shopList').scrollTop=keep;renderShopDet(N);});
 $('shopMap').querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const x=N.find(o=>o.id===b.dataset.buy);const keep=$('shopList').scrollTop;if(shopBuy(x)){shopSel=x.id;renderShopList(shopNodes());$('shopList').scrollTop=keep;const row=$('shopMap').querySelector(`[data-id="${x.id}"]`);if(row)row.classList.add('bought');renderShopDet(shopNodes());}});
 renderShopDet(N);}
function renderShopDet(N){if(!shopSel||!N.find(o=>o.id===shopSel))shopSel=N[0].id;
 const x=N.find(o=>o.id===shopSel),st=shopState(x),lv=shopLv(x),cost=x.cost[isOnce(x)?0:Math.min(lv,x.cost.length-1)];
 const nextTxt=isOnce(x)?`보유 ${lv}개 · 다음 도전 시작 때 1개 사용`:x.cost.length>1?`${lv} / ${x.cost.length}단계`:lv?'보유':'미보유';
 $('shopDet').innerHTML=sheetHead('shop',esc(x.n),st==='max'?'완료':st==='can'?'◆ '+cost:st==='lock'?'잠김':'◆ '+cost)+`<div class="lab2">${BR[x.cat].en} · ${BR[x.cat].n}</div><div class="sdh">${shopIcon(x,'sdi')}<div><div class="ttl2">${esc(x.n)}</div><small>${nextTxt}</small></div></div><div class="dvd"></div><p class="sdd">${esc(x.d||'')}</p>${x.cat==='card'?`<div class="sdc">${esc(CARDS[x.card].d(1))}</div>`:''}${x.req?`<p class="sdr">필요: ${esc(N.find(o=>o.id===x.req).n)}</p>`:''}${x.cat==='bless'?`<p class="sdr">장착 슬롯 ${perkCount()>=7?2:1}개 · 특전 7개 달성 시 2개</p>`:''}
  ${st==='max'?'<div class="sdcost done">구매 완료</div>':`<div class="sdcost${st==='poor'?' poor':''}"><i></i><b>${cost}</b><span>보유 ${META.stone.toLocaleString()}</span></div>`}
  <button class="btn pri sdbuy" id="shopBuy"${st==='can'?'':' disabled'}>${st==='lock'?'앞 단계 필요':st==='poor'?'심연석 부족':st==='max'?'완료':isOnce(x)?'구매':'강화'}</button>`;sheetSync('shop',$('shopDet'));
 const bb=$('shopBuy');if(bb)bb.onclick=()=>{if(!shopBuy(x))return;renderShop();const el=$('shopMap').querySelector(`[data-id="${x.id}"]`);if(el){el.classList.add('bought');}};}
function renderShop(){const N=shopNodes();$('shopScr').classList.toggle('list',shopView==='list');$('shopView').innerHTML=`<button class="${shopView==='map'?'on':''}" data-v="map">지도</button><button class="${shopView==='list'?'on':''}" data-v="list">목록</button>`;$('shopView').querySelectorAll('button').forEach(b=>b.onclick=()=>{shopView=UI.shopView=b.dataset.v;saveUI();shopFocus=null;renderShop();fitShop();});if(shopView==='list'){renderShopList(N);return;}if(!shopSel||!N.find(x=>x.id===shopSel))shopSel=N[0].id;const CX=550,CY=430;
 let svg='';for(const k in BR){const b=BR[k],hx=CX+150*Math.cos(b.a*Math.PI/180),hy=CY+150*Math.sin(b.a*Math.PI/180);b.hx=hx;b.hy=hy;svg+=`<line class="${shopFocus&&shopFocus!==k?'off':''}" x1="${CX}" y1="${CY}" x2="${hx.toFixed(0)}" y2="${hy.toFixed(0)}" stroke="${b.c}" stroke-width="2.2" stroke-opacity=".8"/>`;}
 for(const x of N){const b=BR[x.cat],p=x.from?N.find(o=>o.id===x.from):null,fx=p?p.x:b.hx,fy=p?p.y:b.hy,st=shopState(x),on=shopLv(x)>0;svg+=`<line class="${shopFocus&&shopFocus!==x.cat?'off':''}" x1="${fx.toFixed(0)}" y1="${fy.toFixed(0)}" x2="${x.x.toFixed(0)}" y2="${x.y.toFixed(0)}" stroke="${on||st==='can'?b.c:'#5a4030'}" stroke-width="${on?2:1.2}" stroke-opacity="${on?.85:.45}"${on||st==='can'?'':' stroke-dasharray="3 6"'}/>`;}
 let h=`<svg class="shl" width="1100" height="860">${svg}<circle cx="${CX}" cy="${CY}" r="150" fill="none" stroke="#c9a25c" stroke-opacity=".14"/></svg><div class="shcore"><div class="gem"></div><b>심연석</b><span>${META.stone.toLocaleString()}</span></div>`;
 for(const k in BR){const b=BR[k];h+=`<button class="shhub${shopFocus&&shopFocus!==k?' off':''}${shopFocus===k?' foc':''}" data-hub="${k}" style="left:${(b.hx-56).toFixed(0)}px;top:${(b.hy-56).toFixed(0)}px;--c:${b.c}"><div class="dia"></div><b>${b.n}</b><span>${b.en}</span></button>`;}
 for(const x of N){const st=shopState(x),lv=shopLv(x),c=BR[x.cat].c;const info=isOnce(x)?(lv?`보유 ${lv}`:`◆ ${x.cost[0]}`):st==='max'?(x.cost.length>1?`Lv ${lv} 최대`:'보유'):st==='lock'?'잠김':`${lv?`Lv ${lv} · `:''}◆ ${x.cost[lv]}`;
  h+=`<button class="shn ${x.sm?'sm ':''}${shopFocus&&shopFocus!==x.cat?'off ':''}${st}${lv?' own':''}${x.id===shopSel?' sel':''}" data-id="${x.id}" style="left:${(x.x-(x.sm?29:36)).toFixed(0)}px;top:${(x.y-(x.sm?29:36)).toFixed(0)}px;--c:${c}">${shopIcon(x,'shi')}<b>${esc(x.n)}</b><i>${info}</i></button>`;}
 const zt=shopFocus?zoomT([[BR[shopFocus].hx,BR[shopFocus].hy],...N.filter(o=>o.cat===shopFocus).map(o=>[o.x,o.y])],1100,860,1.7):'translate(0px,0px) scale(1)';
 const prevT=($('shopZoom')||{}).dataset?$('shopZoom').dataset.t:null;
 $('shopMap').innerHTML=`<div id="shopZoom" class="zoomw${shopFocus?' foc':''}" data-t="${prevT||'translate(0px,0px) scale(1)'}">${h}</div>${shopFocus?'<button class="zoomout" id="shopAll">⤢ 전체 보기</button>':'<div class="zoomhint">갈래를 누르면 확대됩니다</div>'}`;applyZoom($('shopZoom'),zt);
 $('shopStone').textContent=META.stone.toLocaleString();
 $('shopMap').querySelectorAll('.shn').forEach(el=>el.onclick=()=>{const n=N.find(o=>o.id===el.dataset.id);if(shopFocus&&n.cat!==shopFocus)return;shopSel=el.dataset.id;if(shopFocus===n.cat||!isMobile())SHEET.shop=true;shopFocus=n.cat;renderShop();});
 $('shopMap').querySelectorAll('.shhub').forEach(el=>el.onclick=()=>{const k=el.dataset.hub;shopFocus=shopFocus===k?null:k;if(shopFocus){const f=N.find(o=>o.cat===k);if(f&&(N.find(o=>o.id===shopSel)||{}).cat!==k)shopSel=f.id;}renderShop();});
 const sa=$('shopAll');if(sa)sa.onclick=()=>{shopFocus=null;SHEET.shop=false;renderShop();};
 renderShopDet(N);}
/* ================= 기록 코드 (기기 이전) ================= */
/* 기록 코드: ABYSS2.(v2 메타 + 슬롯). ABYSS1.(v1)도 계속 읽는다 — 진행 판은 도달 층만큼 심연석으로 정산 */
const XPRE='ABYSS2';
const fnv=s=>{let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return(h>>>0).toString(16).padStart(8,'0');};
const u8to64=u=>{let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');};
const b64to8=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;};
async function zipU8(data,inflate){if(typeof CompressionStream==='undefined'||typeof DecompressionStream==='undefined')return null;
 const cs=inflate?new DecompressionStream('deflate-raw'):new CompressionStream('deflate-raw');return new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(cs)).arrayBuffer());}
async function makeCode(withRun){const p={v:2,t:Date.now(),meta:META};if(withRun){const S=slotsLoad();if(S.slots.some((x,i)=>slotRun(i)))p.slots=S;}
 const js=JSON.stringify(p),raw=new TextEncoder().encode(js);let z=null;try{z=await zipU8(raw);}catch(e){}
 return`${XPRE}.${z?'Z'+u8to64(z):'J'+u8to64(raw)}.${fnv(js)}`;}
async function readCode(code){code=(code||'').replace(/\s+/g,'');if(!code)throw new Error('코드를 붙여 넣어 주세요');
 const m=code.match(/^ABYSS([12])\.([ZJ])([A-Za-z0-9_-]+)\.([0-9a-f]{8})$/);if(!m)throw new Error(code.startsWith('ABYSS')?'코드 일부가 빠졌거나 잘렸습니다':'심연의 계단 기록 코드가 아닙니다');
 let u;try{u=b64to8(m[3]);}catch(e){throw new Error('코드가 손상되었습니다');}
 if(m[2]==='Z'){let r=null;try{r=await zipU8(u,true);}catch(e){throw new Error('코드가 손상되었습니다');}if(!r)throw new Error('이 브라우저는 압축 코드를 읽지 못합니다. 최신 크롬·사파리에서 열어 주세요');u=r;}
 const js=new TextDecoder().decode(u);if(fnv(js)!==m[4])throw new Error('코드가 손상되었습니다 (검증값 불일치)');
 const p=JSON.parse(js);if(!p||!p.meta||(p.v!==1&&p.v!==2)||String(p.v)!==m[1])throw new Error('지원하지 않는 코드 버전입니다');
 if(p.v===1){const b=+p.best||0;p.meta=Object.assign({},p.meta,{best:{easy:0,normal:Math.max(b,+((p.meta.best||{}).normal)||0),hard:0}});if(p.save&&p.save.P){p.settle={f:p.save.floor,stone:Math.round((p.save.floor||1)*BAL.migrate.floorStone)};}delete p.save;}
 return p;}
function mergeMeta(p){const m=p.meta||{};let add=0;META.perks=META.perks||{};META.found=META.found||{};
 for(const k in m.perks||{})if(!META.perks[k]){META.perks[k]=m.perks[k];add++;}
 for(const k in m.found||{})META.found[k]=1;fixMeta();META.stone=Math.max(META.stone||0,(m.stone||0)+((p.settle||{}).stone||0));{const mb=typeof m.best==='object'&&m.best?m.best:{normal:+m.best||0};for(const k in mb)META.best[k]=Math.max(META.best[k]||0,+mb[k]||0);}for(const k in m.shop||{})META.shop[k]=Math.max(META.shop[k]||0,m.shop[k]);for(const k in m.once||{})META.once[k]=Math.max(META.once[k]||0,m.once[k]);META.runs=Math.max(META.runs||0,m.runs||0);
 const seenH=new Set();META.hist=[...(META.hist||[]),...(m.hist||[])].filter(r=>{const k=r.d+'_'+r.f+'_'+r.t;if(seenH.has(k))return false;seenH.add(k);return true;}).sort((a,b)=>b.d-a.d).slice(0,12);saveMeta();
 saveMeta();return add;}
const codeInfo=p=>{const n=Object.keys((p.meta||{}).perks||{}).length,mb=(p.meta||{}).best||{},bm=Math.max(0,...Object.values(mb).map(v=>+v||0));
 const runs=p.slots?p.slots.slots.map((x,i)=>x&&x.run?`슬롯${i+1} B${x.run.floor}`:'').filter(Boolean):[];
 return`특전 ${n}개 · 심연석 ${((p.meta||{}).stone||0).toLocaleString()}${p.settle?` (+${p.settle.stone} 이전 판 정산)`:''} · 최고 ${bm?'B'+bm:'—'} · 도전 ${(p.meta||{}).runs||0}회${runs.length?' · 진행 중 '+runs.join(', '):''} · ${new Date(p.t).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})} 생성`;};
function dlText(name,text){try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);}catch(e){}}
async function copyText(t,ta){try{await navigator.clipboard.writeText(t);return true;}catch(e){}try{ta.focus();ta.select();return document.execCommand('copy');}catch(e){return false;}}
function showExport(back){const SV=slotsLoad().slots.some((x,i)=>slotRun(i));const close=()=>{closeModal();if(back)setTimeout(back,160);};
 openModal(`<h2>기록 내보내기</h2><p class="sub">아래 코드를 복사해 메모장·카톡 나에게 보내기 등에 보관하세요. 새 기기에서 <b>도감 → 기록 불러오기</b>에 붙여 넣으면 특전·도감·최고 기록이 옮겨집니다.</p>
 <label class="xchk${SV?'':' dis'}"><input type="checkbox" id="xRun"${SV?'':' disabled'}><span>진행 중인 도전 슬롯도 함께 옮기기${SV?` <small>(슬롯 ${slotsLoad().slots.filter((x,i)=>slotRun(i)).length}개 — 코드가 수천 자로 길어집니다)</small>`:' <small>(진행 중인 도전 없음)</small>'}</span></label>
 <textarea class="xcode" id="xCode" readonly spellcheck="false">코드를 만드는 중…</textarea><div class="xmeta" id="xMeta"></div>
 <div class="mrow"><button class="btn" id="xFile">파일로 저장</button><button class="btn" id="xBack">뒤로 (Esc)</button><button class="btn pri" id="xCopy">코드 복사</button></div>`,{esc:close},{back:1});
 let cur='';const gen=async()=>{$('xCode').value='코드를 만드는 중…';cur=await makeCode($('xRun').checked);$('xCode').value=cur;$('xMeta').textContent=`${cur.length.toLocaleString()}자 · ${codeInfo(await readCode(cur))}`;};
 gen();$('xRun').onchange=gen;$('xBack').onclick=close;
 $('xCopy').onclick=async()=>{if(!cur)return;const ok=await copyText(cur,$('xCode'));$('xMeta').textContent=ok?'복사했습니다. 안전한 곳에 붙여 넣어 보관하세요.':'자동 복사가 막혀 있습니다. 코드 칸을 길게 눌러 전체 선택 후 복사해 주세요.';if(ok)sfx('pick');};
 $('xFile').onclick=()=>{if(cur)dlText(`심연의계단_기록_${new Date().toISOString().slice(0,10)}.txt`,cur);};}
function showImport(back,codexBack){const close=()=>{closeModal();if(back)setTimeout(back,160);};
 openModal(`<h2>기록 불러오기</h2><p class="sub">다른 기기에서 내보낸 기록 코드를 붙여 넣으세요. 특전·도감은 <b>지금 기록과 합쳐지고</b>(사라지지 않음), 최고 기록·심연석·상점 강화는 더 높은 쪽이 남습니다.</p>
 <textarea class="xcode" id="iCode" spellcheck="false" placeholder="ABYSS2. 또는 ABYSS1.로 시작하는 코드"></textarea><div class="xmeta" id="iMeta"></div>
 <div class="mrow"><label class="btn xfile">파일에서 열기<input type="file" id="iFile" accept=".txt,text/plain" hidden></label><button class="btn" id="iBack">뒤로 (Esc)</button><button class="btn pri" id="iGo">확인</button></div>`,{esc:close},{back:1});
 let parsed=null,step=0;const chk=async()=>{parsed=null;step=0;$('iGo').textContent='확인';const v=$('iCode').value;if(!v.trim()){$('iMeta').textContent='';return;}
  try{parsed=await readCode(v);const SV=slotsLoad().slots.some((x,i)=>slotRun(i));$('iMeta').innerHTML=`<span class="ok">✓ 올바른 코드</span> ${esc(codeInfo(parsed))}${parsed.slots&&SV?`<br><span class="warn">이 기기의 도전 슬롯은 코드의 슬롯으로 바뀝니다.</span>`:''}${parsed.settle?`<br><span class="warn">코드 안의 이전 버전 판(B${parsed.settle.f})은 새 규칙과 맞지 않아 심연석 ${parsed.settle.stone}개로 정산됩니다.</span>`:''}`;$('iGo').textContent='적용하기';step=1;}
  catch(e){$('iMeta').innerHTML=`<span class="warn">✕ ${esc(e.message||'코드를 읽을 수 없습니다')}</span>`;}};
 $('iCode').addEventListener('input',chk);$('iBack').onclick=close;
 $('iFile').onchange=async ev=>{const f=ev.target.files[0];if(!f)return;$('iCode').value=(await f.text()).trim();chk();};
 $('iGo').onclick=async()=>{if(step!==1){await chk();return;}const p=parsed;const add=mergeMeta(p);let msg=`불러오기 완료 — 새 특전 ${add}개`;
  if(p.slots){slotsPut(p.slots);msg+=` · 도전 슬롯을 옮겼습니다. 메인 화면 '이어하기' 또는 '도전 슬롯'에서 시작하세요`;}
  sfx('level');closeModal();if(p.slots){setTimeout(()=>{showTitle();titleToast(msg);},160);}else setTimeout(()=>{if(back)back();log(msg,'gold');const t=$('toast');if(t)t.innerHTML=`<div>${esc(msg)}</div>`;},160);};}
function showTitle(){menuMode=true;stopTravel();hideTip();$('modal').classList.remove('on');$('side').classList.remove('open');modalOpen=true;MK={};tSV=loadSave();tConfirm=false;
 const seen=['lord','queen','giant','king','lord2','queen2','giant2','king2'].filter(k=>META.found['boss_'+k]);const k=seen.length?pick(seen):'lord',m=INTRO[k]||INTRO.lord;
 $('tBoss').src=(window.BOSSIMG||{})[k]||'';const t=$('title');t.style.setProperty('--c1',m.c1);t.style.setProperty('--c2',m.c2);
 {const S=slotsLoad();SLOT=S.last||0;tSV=loadSave(SLOT);}tSel=tSV?0:1;renderTitle();
 if(META.v1Run&&META.v1Run.f&&!META.v1Run.shown){META.v1Run.shown=true;saveMeta();setTimeout(()=>titleToast(`이전 버전의 B${META.v1Run.f} 도전은 새 규칙과 맞지 않아 종료했습니다 — 심연석 +${META.v1Run.stone}`),400);}t.classList.add('on');titleFx();}
function hideTitle(){$('title').classList.remove('on');cancelAnimationFrame(tRAF);modalOpen=false;}
function renderTitle(){if(META.refundMsg){const m=META.refundMsg;delete META.refundMsg;saveMeta();setTimeout(()=>titleToast(m),400);}const SV=tSV,np=(CT.PERKS||[]).length,pk=(CT.PERKS||[]).filter(p=>META.perks[p.id]).length,jobs=Object.keys(META.found||{}).filter(k=>k.startsWith('job_')||k.startsWith('hj_')).length;
 const used=slotsLoad().slots.filter((x,i)=>slotRun(i)).length,emp=firstEmptySlot(),ld=META.lastDiff||'normal';
 const sub={cont:SV?`슬롯 ${SLOT+1} · ${BAL.diff[SV.diff||'normal'].n} · B${SV.floor}${SV.job?' · '+SV.job:''} · ${SV.turn}걸음`:'저장된 도전 없음',start:emp>=0?`빈 슬롯 ${emp+1} · ${BAL.diff[ld].n}`:'빈 슬롯 없음 — 도전 슬롯에서 정리',slots:`${used}/${BAL.slots} 사용 중 · 난이도 선택`,codex:`특전 ${pk}/${np} · 직업 ${jobs}종 발견`,help:'조작 · 규칙 · 계열 공명',stash:`전설·신화 ${stash().vault.length}/${stash().cap} · 계승 ${stash().heir.length}`,shop:`심연석 ${(META.stone||0).toLocaleString()}`};
 const mi=([a,n],i)=>{const cls=`t-mi${i===tSel?' on':''}${(a==='cont'&&!SV)||(a==='start'&&emp<0)?' dis':''}`;if(i<2)return`<button class="${cls} pri" data-i="${i}"><b>${n}</b><small>${esc(sub[a])}</small></button>`;const u=GI('menu',a);return`<button class="${cls} sec" data-i="${i}"><i>${u?`<img src="${u}" alt="">`:''}</i><b>${n}</b><small>${esc(sub[a])}</small></button>`;};
 $('tMenu').innerHTML=`<div class="t-pri">${TITLE_ACTS.slice(0,2).map((x,i)=>mi(x,i)).join('')}</div><div class="t-sec">${TITLE_ACTS.slice(2).map((x,i)=>mi(x,i+2)).join('')}</div>`;
 const B=META.best||{};$('tFoot').innerHTML=`최고 기록 ${['easy','normal','hard'].map(k=>`${BAL.diff[k].n} <b>${B[k]?'B'+B[k]:'—'}</b>`).join(' · ')} · 도전 ${META.runs||0}회 · v11`;
 $('tConfirm').classList.toggle('on',tConfirm);}
function titleAct(i){const a=TITLE_ACTS[i][0];tSel=i;
 if(a==='cont'){if(!tSV){titleToast('저장된 도전이 없습니다');sfx('deny');renderTitle();return;}hideTitle();resumeRun();}
 else if(a==='start'){const e=firstEmptySlot();if(e<0){titleToast('빈 슬롯이 없습니다 — 도전 슬롯에서 비우거나 이어하세요');sfx('deny');hideTitle();showSlots();return;}SLOT=e;hideTitle();startRun(META.lastDiff||'normal');}
 else if(a==='slots'){hideTitle();showSlots();}
 else if(a==='codex'){hideTitle();showCodex(showTitle);}
 else if(a==='shop'){hideTitle();showShop(showTitle);}
 else if(a==='help'){hideTitle();showHelp(showTitle);}
 else if(a==='stash'){hideTitle();showStash(showTitle);}}
/* 도전 슬롯: 3칸. 빈 칸은 난이도를 골라 시작, 찬 칸은 이어하기·비우기(두 번 눌러 확인) */
function showSlots(){const back=()=>{closeModal();setTimeout(showTitle,140);};let arm=-1;
 const draw=()=>{const S=slotsLoad(),D=BAL.diff;
  const card=i=>{const r=slotRun(i);if(r)return`<div class="slot full"><div class="sh"><b>슬롯 ${i+1}</b><span class="dtag d-${r.diff||'normal'}">${D[r.diff||'normal'].n}</span></div><div class="sb">B${r.floor}${r.job?' · '+esc(r.job):''} · ${r.turn}걸음</div><div class="sbtn"><button class="btn pri" data-go="${i}">이어하기</button><button class="btn${arm===i?' warn':''}" data-del="${i}">${arm===i?'정말 비울까요?':'비우기'}</button></div></div>`;
   return`<div class="slot"><div class="sh"><b>슬롯 ${i+1}</b><span class="dtag">비어 있음</span></div><div class="sbtn">${['easy','normal','hard'].map(k=>`<button class="btn${k===(META.lastDiff||'normal')?' pri':''}" data-new="${i}" data-d="${k}">${D[k].n}</button>`).join('')}</div></div>`;};
  openModal(`<h2>도전 슬롯</h2><p class="sub">슬롯마다 따로 도전합니다. 심연석·상점·특전·도감은 모든 슬롯이 함께 씁니다. 난이도는 시작할 때 정하고 바꿀 수 없습니다.</p>
  <div class="slots">${S.slots.map((x,i)=>card(i)).join('')}</div>
  <div class="dlegend"><span><b>쉬움</b> 적 ×0.75 · 심연석 ×0.5</span><span><b>보통</b> 기준</span><span><b>어려움</b> 적 ×1.25 · 정예 +50% · 심연석 ×1.5</span></div>
  <div class="mrow"><button class="btn" id="slBack">뒤로 (Esc)</button></div>`,{esc:back},{back:1});
  $('slBack').onclick=back;
  for(const b of $('mbox').querySelectorAll('[data-go]'))b.onclick=()=>{SLOT=+b.dataset.go;closeModal();resumeRun();};
  for(const b of $('mbox').querySelectorAll('[data-new]'))b.onclick=()=>{SLOT=+b.dataset.new;META.lastDiff=b.dataset.d;saveMeta();closeModal();startRun(b.dataset.d);};
  for(const b of $('mbox').querySelectorAll('[data-del]'))b.onclick=()=>{const i=+b.dataset.del;if(arm!==i){arm=i;sfx('card');draw();return;}clearSlot(i);arm=-1;sfx('deny');draw();};};
 draw();}
function titleToast(t){const el=$('tToast');el.textContent=t;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');}
function titleKey(k,ev){if(tConfirm){if(k==='enter'){ev.preventDefault();tConfirm=false;hideTitle();startRun(META.lastDiff);}else if(k==='escape'||k==='backspace'){tConfirm=false;renderTitle();}return;}
 if(k==='arrowdown'||k==='s'){ev.preventDefault();tSel=(tSel+1)%TITLE_ACTS.length;renderTitle();sfx('pick');}
 else if(k==='arrowup'||k==='w'){ev.preventDefault();tSel=(tSel+TITLE_ACTS.length-1)%TITLE_ACTS.length;renderTitle();sfx('pick');}
 else if(k==='enter'||k===' '){ev.preventDefault();titleAct(tSel);}
 else if(k==='m'){SND.mute=!SND.mute;sndApply();titleToast(SND.mute?'소리 끔':'소리 켬');}
 else if(/^[1-6]$/.test(k))titleAct(+k-1);}
/* 메인 장면: 열쇠 그림 → 테마 그림들을 천천히 넘김(수많은 운명). 두 장을 번갈아 겹쳐 흐림 없이 바꾼다 */
let tScT=0,tScI=0;function titleScene(){clearInterval(tScT);const L=[{s:AS('assets/ui/title_key.webp'),c:''}];THEMES.forEach((t,i)=>{const s=themeArt(i);if(s)L.push({s,c:`${t.name} — ${(CT.THEME_LORE||[])[i]||''}`});});
 tScI=0;const a=$('tBgA'),b=$('tBgB'),cap=$('tCap');a.src=L[0].s;a.classList.add('on');b.classList.remove('on');cap.textContent='';cap.classList.remove('on');
 tScT=setInterval(()=>{if(!titleOn()){clearInterval(tScT);return;}tScI=(tScI+1)%L.length;const f=L[tScI],[cur,nx]=a.classList.contains('on')?[a,b]:[b,a];
  nx.onload=()=>{nx.classList.remove('on');void nx.offsetWidth;nx.classList.add('on');cur.classList.remove('on');cap.classList.remove('on');setTimeout(()=>{cap.textContent=f.c;if(f.c)cap.classList.add('on');},700);};nx.src=f.s;},(BAL.view||{}).titleMs||8000);}
function titleFx(){titleScene();const c=$('tFx'),g=c.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1);const ps=[];let lt=performance.now();
 const fit=()=>{c.width=Math.round(c.clientWidth*dpr);c.height=Math.round(c.clientHeight*dpr);};fit();
 const loop=now=>{if(!titleOn())return;tRAF=requestAnimationFrame(loop);const dt=Math.min(.05,Math.max(0,(now-lt)/1000));lt=now;if(c.width!==Math.round(c.clientWidth*dpr))fit();
  const W=c.width,H=c.height,col=getComputedStyle($('title')).getPropertyValue('--c1').trim()||'#ff6a3a';
  if(ps.length<70&&Math.random()<.6)ps.push({x:Math.random()*W,y:H+10,vx:(Math.random()-.5)*20*dpr,vy:-(30+Math.random()*60)*dpr,l:0,m:3+Math.random()*4,s:(1+Math.random()*2)*dpr});
  g.clearRect(0,0,W,H);g.globalCompositeOperation='lighter';
  for(let i=ps.length-1;i>=0;i--){const p=ps[i];p.l+=dt;p.x+=p.vx*dt+Math.sin(p.l*2+i)*.3*dpr;p.y+=p.vy*dt;if(p.l>p.m||p.y<-10){ps.splice(i,1);continue;}const a=Math.min(1,p.l*2)*(1-p.l/p.m);g.globalAlpha=a*.9;g.fillStyle=col;g.fillRect(Math.round(p.x),Math.round(p.y),Math.ceil(p.s),Math.ceil(p.s));}
  g.globalAlpha=1;g.globalCompositeOperation='source-over';};
 cancelAnimationFrame(tRAF);tRAF=requestAnimationFrame(loop);}
function showHelp(back){if(modalOpen)return;const close=()=>{closeModal();if(back)setTimeout(back,160);};openModal(`<h2>설명집</h2>${isMobile()?helpMobile():HELP_HTML()}<div class="mrow">${back?'':'<button class="btn" id="mainH">메인 화면</button>'}<button class="btn" id="cxH">도감 · 특전 (C)</button><button class="btn pri" id="okB">닫기 (Esc)</button></div>`,{enter:close,esc:close},{back:1});$('okB').onclick=close;$('cxH').onclick=()=>{closeModal();setTimeout(()=>showCodex(back||null),160);};if(!back)$('mainH').onclick=()=>{saveGame();closeModal();setTimeout(showTitle,160);};}
function showDeath(){if(!dead||!P)return;const ids=Object.keys(P.ups);
 openModal(`${themeArt()?`<div class="thArt dead" style="--lt:${theme().lt}"><img src="${themeArt()}" alt=""><span>${esc(theme().name)} — ${esc((CT.THEME_LORE||[])[tIdx()]||'')}</span></div>`:''}<h2>B${floor}에서 쓰러졌습니다</h2><p class="sub">${deathCause?esc(deathCause)+'에게 당했습니다. ':''}${DIFF().n} 최고 기록 B${bestOf(P.diff||'normal')}</p><div class="gstat"><div><b>B${floor}</b><small>도달 층</small></div><div><b>${P.lv}</b><small>레벨</small></div><div><b>${P.kills}</b><small>처치</small></div><div><b>${turn}</b><small>걸음</small></div></div>${P.stoneRun?`<div class="stoneget"><i></i>심연석 <b>+${P.stoneRun}</b><small>보유 ${META.stone}</small></div>`:''}<div class="hsec">직업 · 공명</div><div class="blist"><span class="bchip r2"><span>${esc(jobName())}</span></span>${SCHK.filter(k=>rc(k)>0).sort((a,b)=>rc(b)-rc(a)).map(k=>`<span class="sch" style="--c:${SCH[k].c}">${emb(k,"schi")}${esc(SCH[k].n)} ${rt(k)?CT.TIER_NAME[rt(k)]+'단계 · ':''}${rc(k)}장</span>`).join('')}</div>${(P.newPerks||[]).length?`<div class="hsec">이번 도전에서 달성한 특전</div><div class="legend">${P.newPerks.map(id=>{const p=CT.PERKS.find(x=>x.id===id);return p?`<div><b>${esc(p.n)}</b>&nbsp;다음 도전부터 ${esc(p.d)}</div>`:'';}).join('')}</div>`:''}<div class="hsec">무기 · 빌드</div><div class="blist"><span class="bchip r${P.weapon.r}"><span>${esc(P.weapon.name)}</span></span>${ids.map(id=>`<span class="bchip r${CARDS[id].r}">${glyph(id)}<span>${esc(CARDS[id].n)}</span><b>${CARDS[id].skill?'Lv'+P.ups[id]:'×'+P.ups[id]}</b></span>`).join('')}</div><div class="mrow"><button class="btn" id="mainD">메인 화면</button><button class="btn" id="codexD">도감</button><button class="btn pri" id="againB">다시 도전 (Enter)</button></div>`,{enter:()=>startRun(P.diff)});
 $('againB').onclick=()=>startRun(P.diff);$('codexD').onclick=()=>showCodex(showDeath);$('mainD').onclick=()=>{closeModal();setTimeout(showTitle,160);};}
/* 층 법칙 설명 창 */
function showLaws(){if(modalOpen||!P)return;const done=()=>closeModal(),bt=bandOf(floor);
 openModal(`${themeArt()?`<div class="thArt" style="--lt:${theme().lt}"><img src="${themeArt()}" alt=""><span>${esc((CT.THEME_LORE||[])[tIdx()]||'')}</span></div>`:''}<h2>B${floor} 층 법칙</h2><p class="sub">${esc(theme().name)} · ${BAND_TY[bt.ty].n} 구간 — 다음 층에서 다시 정해집니다.</p><div class="lawl">${(P.laws||[]).map(id=>`<div class="lawi"><i>${gImg('law',id,esc((CT.LAWS[id]||{}).g||'法'))}</i><div><b>${esc(lawN(id))}${lawUndone(id)?' — 유물로 무효':''}</b><small>${esc(lawD(id))}</small></div></div>`).join('')||'<p class="sub">이 층에는 법칙이 없다.</p>'}</div><div class="mrow"><button class="btn pri" id="lOk">닫기 (Enter)</button></div>`,{esc:done,enter:done});$('lOk').onclick=done;}
function startRun(diff){menuMode=false;$('cv').classList.remove('dead');hideTitle();clearSlot(SLOT);stopTravel();curOpen=null;$('modal').classList.remove('on');modalOpen=false;MK={};floor=1;turn=0;dead=false;pending=[];LOG.length=0;fx=[];parts=[];fts=[];projs=[];banners=[];
 P={el:null,at:null,x:0,y:0,dx:0,dy:0,face:1,fdir:[1,0],hp:45,mp:24,lv:1,xp:0,xpNext:19,lvHp:0,lvAtk:0,lvDef:0,shield:0,rage:0,pst:{burn:0,poison:0,bleed:0,chill:0,pT:0},pot:{hp:2,mp:1},skills:[],cds:{},ups:{},kills:0,acc:{hp:0,mp:0,leech:0},hurtT:0,hurtD:0,weapon:null,anim:null,combo:0,lastSkill:null,comboT:9,storm:0,stormLv:1,phoenixUsed:false,notified:{},regUsed:0,mpUsed:0,skip:0,skipImm:0,res:{},hid:{},prim:null,jobMax:0,jobHp:0,hjob:null,reacts:0,lastMove:-9,sbReady:false,cycl:0,turnKills:0};
 P.diff=BAL.diff[diff]?diff:(META.lastDiff||'normal');P.slot=SLOT;
 P.wM=null;P.wR=null;P.wAct='wM';P.swapAt=-99;P.swapBuff=null;P.reload=0;P.guardT=0;P.weapon=null;equipWeapon(makeWeapon('sword',META.perks.smith?1:0,true),true);
 const pk=META.perks,act=[];META.runs=(META.runs||0)+1;saveMeta();
 if(pk.boss1){P.pot.hp++;act.push('회복약 +1');}if(pk.slayer){P.permAtk=2;act.push('공격력 +2');}if(pk.ascetic){P.permMp=10;P.mp+=10;act.push('MP +10');}
 if(pk.deep20){P.lv=2;P.lvHp+=4;P.lvAtk+=1;P.xpNext=28;P.hp+=4;act.push('레벨 2');}
 if(pk.alchemist){const c=pick(['ember','venom','frost','serrate','static']);P.ups[c]=1;act.push(CARDS[c].n);}
 if(pk.smith)act.push('희귀 무기');if(pk.deep10)act.push('시작 선택지 4장');if(pk.secret)act.push('경험치 +10%');if(pk.master)act.push('공명 I단계 1장');
 {const L=id=>META.shop[id]||0,pc=perkCount();P.permHp=(P.permHp||0)+4*L('hp');P.permAtk=(P.permAtk||0)+L('atk');P.permDef=L('def');P.permMp=(P.permMp||0)+5*L('mp');P.rerolls=L('reroll');P.chestLuck=L('chest');P.trapSense=L('trap');P.potBoost=L('potion');P.stoneRun=0;
  if(pc>=5){P.pot.hp++;}if(pc>=10){P.permAtk+=2;P.permHp+=10;}
  const used=[];for(const o of['o_pot','o_dice','o_map','o_feather','o_mark','o_chest'])if((META.once[o]||0)>0){META.once[o]--;used.push((CT.SHOP||[]).find(x=>x.id===o).n);if(o==='o_pot')P.pot.hp+=2;if(o==='o_dice')P.lucky=1;if(o==='o_map')P.mapTo=5;if(o==='o_feather')P.feather=1;if(o==='o_mark')P.mark=1;if(o==='o_chest')P.chestLuck=(P.chestLuck||0)+1;}
  P.guides=[];for(const x of(CT.SHOP||[]))if(x.cat==='guide'&&(META.once[x.id]||0)>0){META.once[x.id]--;P.guides.push(x.s);used.push(SCH[x.s].n+' 인도서');}
  if(used.length){saveMeta();act.push(...used);}P.hp=S().maxHp;P.mp=S().maxMp;
  P.permCrit=.02*L('crit');P.permEvd=.02*L('evd');if(L('wpick'))pending.push({t:'wpick'});}
 checkJobs(true);
 if(stash().vault.length||stash().heir.length)pending.push({t:'stash'});
 genFloor();if(pk.flawless){P.shield=15;act.push('보호막 15');}banner('B1',theme().name,'#c4b4ff');if(act.length)log('특전 적용: '+act.join(' · '),'gold');log('B1 · '+theme().name,'floor');pending.push('start');updateUI();showFloorCut(openNext);}

/* ================= UI ================= */
function stTxt(e){return['burn','poison','chill','bleed','shock'].filter(k=>e.st[k]>0).map(k=>`${STN[k]} ${e.st[k]}`).concat(e.st.frozen?['빙결']:[],e.st.stun?['기절']:[]).join(' · ');}
function foeTip(e){return`<b>${esc(e.name)}</b>\nHP ${Math.max(0,e.hp)} / ${e.maxHp} · 공격 ${e.atk} · 방어 ${e.def}\n${esc(e.desc||'')}${e.tr.length?'\n특성: '+e.tr.map(t=>`${TR[t].n}(${TR[t].d})`).join(', '):''}${stTxt(e)?'\n상태: '+stTxt(e):''}`;}
function updateUI(){if(!P)return;const st=S();P.hp=Math.min(P.hp,st.maxHp);P.mp=Math.min(P.mp,st.maxMp);$('stage').classList.toggle('lowhp',!dead&&P.hp>0&&P.hp<=st.maxHp*.3);
 const onSt=P.x===stairs.x&&P.y===stairs.y,w=P.weapon,wt=WT[w.type],bf=floor%5===0;
 document.body.classList.toggle('lowhp',P.hp/S().maxHp<=.3);$('hFloor').textContent='B'+floor;{const lb=$('lawBar'),key=(P.laws||[]).join(',')+floor+'|'+(P.relics||[]).join(',');if(lb&&lb.dataset.k!==key){lb.dataset.k=key;lb.innerHTML=(P.laws||[]).map(id=>`<button class="law${lawUndone(id)?' off':''}" data-id="${id}"><i>${gImg('law',id,esc((CT.LAWS[id]||{}).g||'法'))}</i><span>${esc(lawN(id))}</span></button>`).join('');lb.querySelectorAll('.law').forEach(b=>b.onclick=()=>showLaws());}}
 const bt=bandOf(floor);$('hTheme').innerHTML=esc(theme().name)+(bt.ty!=='base'?` <span class="bty ${bt.ty}">${BAND_TY[bt.ty].n}</span>`:'')+(bf?` · <span class="boss">${stairsLocked?'보스층':'봉인 해제'}</span>`:'');$('hTurn').textContent='걸음 '+String(turn).padStart(3,'0');
 $('comboTxt').textContent=P.combo>0&&P.comboT<=2?`연계 ×${P.combo+1} · +${15*P.combo}%`:'';
 const hpP=100*Math.max(0,P.hp)/st.maxHp,shP=Math.min(100,100*P.shield/st.maxHp),mpP=100*P.mp/st.maxMp;
 $('hpF').style.width=$('mHpF').style.width=hpP+'%';$('shF').style.width=$('mShF').style.width=shP+'%';$('mpF').style.width=$('mMpF').style.width=mpP+'%';
 $('hpT').textContent=$('mHpT').textContent=`${Math.max(0,P.hp)} / ${st.maxHp}${P.shield?` (+${P.shield})`:''}`;$('mpT').textContent=$('mMpT').textContent=`${P.mp} / ${st.maxMp}`;
 $('lvT').textContent=`레벨 ${P.lv} · ${jobName()}`;renderRes();renderRelics();$('xpT').textContent=`${P.xp} / ${P.xpNext}`;$('xpF').style.width=(100*P.xp/P.xpNext)+'%';
 const ch=[],ci=(src,n,col,tt)=>`<span class="chip ci" title="${tt}" style="color:${col}"><img src="${src}" alt="">${n}</span>`;
 if(P.shield>0)ch.push(ci(HUDI('shield'),P.shield,'#a8c8ff','보호막'));if(P.storm>0)ch.push(ci(HUDI('storm'),P.storm,'#ffd0e0','칼날 폭풍'));if(P.rage)ch.push(ci(HUDI('rage'),P.rage,'#ff9a7a','분노'));
 for(const k of['burn','poison','bleed','chill'])if(P.pst[k])ch.push(ci(vfxIconURL(k),P.pst[k],STC[k],STN[k]));
 if(u('regen'))ch.push(ci(HUDI('regen'),Math.max(0,regenCap()-P.regUsed),'#9be38f','재생 남은 양(층마다 한도)'));
 ch.push(ci(HUDI('mpregen'),Math.max(0,mpCap()-P.mpUsed),'#9cc4ff','MP 자연 회복 남은 양(층마다 한도)'));
 if(u('phoenix')&&!P.phoenixUsed)ch.push(ci(HUDI('phoenix'),1,'var(--r3)','부활'));ch.push(ci(HUDI('kills'),P.kills,'#d8d2e6','처치'));$('chips').innerHTML=ch.join('');renderHud(st);
 const wb=$('weap');wb.className=`weap wr${w.r}`;const oth=P[P.wAct==='wR'?'wM':'wR'];wb.innerHTML=`<span class="ic"><img src="${wIcon(w.type)}" alt=""></span><span><span class="wn">${esc(w.name)}</span><br><span class="wd">${WRAR[w.r].n} ${WT[w.type].n} · 공격력 +${w.atk}${w.aff.length?'<br>'+w.aff.map(a=>esc(AFX[a.id].d(a.v))).join(' · '):''}${w.spec?'<br>★ '+esc(SPEC[w.spec]):''}${w.spec2?'<br>★ '+esc(SPEC[w.spec2]):''}</span><br><span class="wo">${oth?`⇄ ${esc(oth.name)} <small>${WRAR[oth.r].n} · 공격력 +${oth.atk}</small>`:`⇄ ${P.wAct==='wR'?'근접':'원거리'} 칸 비어 있음`}</span></span>`;
 wb.dataset.tip=`<b>${esc(w.name)}</b>\n${[...wLines(w),w.spec?'★ '+SPEC[w.spec]:''].filter(Boolean).map(esc).join('\n')}`;
 $('pots').innerHTML=`<span><img src="${sIcon('hp')}" alt="">회복약 <b>${P.pot.hp}</b></span><span><img src="${sIcon('mp')}" alt="">마나약 <b>${P.pot.mp}</b></span>`;
 const fs=visFoes().sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y));$('foeN').textContent=fs.length?fs.length+'마리':'';
 $('foes').innerHTML=fs.length?fs.slice(0,6).map((e,i)=>`<div class="foe" data-foe="${i}"><img src="${sIcon(e.spr)}" alt=""><div><div class="fn"><b style="color:${e.boss?'#ff7a6a':e.elite?'#f7d98e':'inherit'}">${esc(e.name)}</b><span>${Math.max(0,e.hp)}/${e.maxHp}</span></div><div class="hb2"><i style="width:${100*Math.max(0,e.hp)/e.maxHp}%"></i></div><div>${e.tr.map(t=>`<span class="tr" style="color:${TR[t].c}">${TR[t].n}</span>`).join('')}${stTxt(e)?`<span class="tr" style="color:#a39eb2;border-color:transparent">${stTxt(e)}</span>`:''}</div></div></div>`).join(''):'<p class="none">—</p>';
 $('foes').querySelectorAll('[data-foe]').forEach(r=>{const e=fs[+r.dataset.foe];r.dataset.tip=foeTip(e);});
 $('skills').innerHTML=[0,1,2,3,4,5].map(i=>{const id=P.skills[i];if(!id)return`<button class="sk empty" disabled>빈 칸 ${i+1}</button>`;const d=SK[id],cd=P.cds[id]||0,no=P.mp<skCost(id),mx=skCd(id)+1;const rd=skReady(id,cd);return`<button class="sk r${d.r}${no?' nomp':''}${d.combo?' combo':''}${rd?' ready':''}"${rd?` style="--rd:${rd}"`:''} data-i="${i}" data-tip="${esc(`<b>${esc(d.n)} Lv${P.ups[id]}</b>${skRange(id,P.ups[id])?' · 피해 '+skRange(id,P.ups[id]):''}\n[${RAR[d.r].n}${d.combo?' 연계':''}] ${esc(d.d(P.ups[id]))}`)}"><span class="key">${i+1}</span>${glyph(id)}<span class="t"><b>${esc(d.n)}</b><small><span class="lvp">Lv${P.ups[id]} · </span><i class="mpl">MP </i>${skCost(id)}</small></span>${cd>0?`<span class="cd" style="--p:${Math.round(100*cd/mx)}%">${cd}</span>`:''}</button>`;}).join('')+(P.awk?(()=>{const A=AWK[P.awk],cd=P.awkCd||0;return`<button class="sk awk" style="--c:${SCH[P.awk].c}" data-awk="1" data-tip="${esc(`<b>${esc(A.n)}</b> · 각성 (7)${A.dm?' · 피해 '+rng(A.dm(awkLv(),S().atk)*spellMul()):''}\n${esc(A.d)}\n재사용 대기 ${A.cd}걸음 · MP 소모 없음`)}"><span class="key">7</span><span class="awf">${emb(P.awk,'awi')}</span><span class="t"><b>${esc(A.n)}</b><small>${cd>0?cd+'걸음':'각성'}</small></span>${cd>0?`<span class="cd" style="--p:${Math.round(100*cd/(A.cd+1))}%">${cd}</span>`:''}</button>`;})():'');
 $('nHp').textContent=P.pot.hp;$('nMp').textContent=P.pot.mp;
 {const wi=!dead&&items.find(i=>i.kind==='weapon'&&i.x===P.x&&i.y===P.y),ch=$('wChip');if(wi){const cmp=P[wSlotOf(wi.w)];ch.style.setProperty('--rc',WRAR[wi.w.r].c);ch.innerHTML=`<img src="${wIcon(wi.w.type)}" alt=""><span><b>${esc(wi.w.name)}</b><small>${WRAR[wi.w.r].n} · 공격력 ${wi.w.atk}${!cmp||wi.w.atk>cmp.atk?' ▲':''}</small></span><em>${isMobile()?'보기':'보기 G'}</em>`;ch.onclick=()=>{if(!modalOpen)showWeapon(wi);};}ch.classList.toggle('on',!!wi);}
 const ad=!!adjDoor()&&bossState==='closed';$('bDownT').textContent=ad?'문 열기':'내려가기';$('bDown').disabled=!((onSt&&!stairsLocked)||ad)||dead;{const rg=!!wt.range,bs=$('bShoot'),ib=$('icBow');bs.disabled=rg&&(P.reload||0)>0;bs.querySelector('span').textContent=rg?((P.reload||0)>0?`장전 ${P.reload}`:'사격'):'공격';if(ib){const want=rg?ib.dataset.bow:ib.dataset.atk;if(want&&ib.dataset.cur!==want){ib.src=want;ib.dataset.cur=want;}ib.classList.toggle('px',rg);}bs.classList.toggle('hit',!rg&&meleeTargets().length>0);bs.classList.toggle('rld',rg&&(P.reload||0)>0);bs.dataset.n=P.reload||'';}
 {const sb=$('bSwap');if(sb){const two=!!(P.wM&&P.wR);sb.disabled=!two||dead;sb.classList.toggle('rdy',two&&swapReady());sb.title=two?'무기 바꾸기 (R)':'원거리 무기를 얻으면 바꿀 수 있습니다';}}
 {const sw=$('wSwap');if(sw){const m=P.wM,r=P.wR,ic=(w2,on)=>w2?`<i class="${on?'on':''}" style="--rc:${WRAR[w2.r].c}"><img src="${wIcon(w2.type)}" alt=""></i>`:`<i class="none"></i>`;sw.innerHTML=`${ic(m,P.wAct==='wM')}<b>⇄</b>${ic(r,P.wAct==='wR')}${swapReady()&&m&&r?'<u></u>':''}`;sw.classList.toggle('on',!!(m&&r));sw.title=m&&r?'무기 바꾸기 (Tab)':'원거리 무기를 얻으면 바꿀 수 있습니다';}}
 {const now=Date.now();if(lastSt)for(const[k]of STATK)if(st[k]>lastSt[k]+1e-9)stFlash[k]=now;lastSt=Object.assign({},st);
 $('stats').innerHTML=[['근접 피해',rng(st.atk*(wt.range?.6:1)),'atk'],['공격력',st.atk,'atk'],['방어력',st.def,'def'],['치명',Math.round(st.crit*100)+'%','crit'],['흡혈',Math.round(st.leech*100)+'%','leech'],['회피',Math.round(st.evade*100)+'%','evade'],['반사',3*u('thorns')],['최고','B'+Math.max(bestOf(P.diff||'normal'),floor)]].map(([a,b,k])=>`<span class="${k&&now-(stFlash[k]||0)<2200?'chg':''}">${a} <b>${b}</b></span>`).join('');}
 const ord=['combo','skill','synergy','effect','stat'];const ids=Object.keys(P.ups).sort((a,b)=>ord.indexOf(CARDS[a].c)-ord.indexOf(CARDS[b].c)||CARDS[b].r-CARDS[a].r);
 $('bCount').textContent=ids.length?`${ids.length}종 · ${ids.reduce((a,k)=>a+P.ups[k],0)}장`:'';
 $('build').innerHTML=ids.length?ids.map(id=>{const c=CARDS[id];return`<button class="bchip r${c.r}" data-id="${id}" data-tip="${esc(`<b>${esc(c.n)} ${c.skill?'Lv'+P.ups[id]:'×'+P.ups[id]}</b>\n[${RAR[c.r].n} ${CATN[c.c]}] ${esc(c.d(P.ups[id]))}`)}">${glyph(id)}<span>${esc(c.n)}</span><b>${c.skill?'Lv'+P.ups[id]:'×'+P.ups[id]}</b></button>`;}).join(''):'<p class="none">—</p>';
 const cl=COMBOS.map(k=>{const s=SK[k],n=s.req.filter(x=>P.skills.includes(x)).length;if(!n&&!P.ups[k])return'';const ok=P.ups[k],ready=n===s.req.length;return`<div class="${ok?'ok':''}">${s.req.map(x=>`<span class="${P.skills.includes(x)?'on':''}">${esc(SK[x].n)}</span>`).join(' + ')} → <b>${esc(s.n)}</b>${ok?' ✓':ready?' · 해금':''}</div>`;}).filter(Boolean);
 $('combos').innerHTML=cl.length?cl.join(''):'';}


function renderRes(){const el=$('resList');if(!el)return;const T=tiersArr(),TN=CT.TIER_NAME||['—','I','II','III','IV'];
 const p=primary(),hjd=P.hjob?HJ.find(h=>h.id===P.hjob):null;
 let h=`<div class="jobl"><div><small>직업</small><b>${esc(jobName())}</b></div><span>${p?`${esc(SCH[p].n)} ${TN[rt(p)]}단계`:'공명 없음'}${hjd?' · 히든':''}</span></div>`;
 if(hjd)h+=`<div class="hjob">★ ${esc(hjd.n)} — ${esc(hjd.d)}</div>`;
 {const L=riderLv(),nm=comboName();h+=`<div class="elcombo">원소 <b>${P.el?esc(SCH[P.el].n):'미정'}</b> · 속성 <b>${P.at?esc(SCH[P.at].n):'미정'}</b>${nm?` → 「${esc(nm)}」 ${L?TN[L]+'단계':'(둘 다 II단계부터)'}`:''}</div>`;}
 const list=SCHK.filter(k=>rc(k)>0).sort((a,b)=>rc(b)-rc(a));
 h+=list.length?list.map(k=>{const sc=SCH[k],n=rc(k),t=tierOf(n),nx=T[t]||null,pv=t?T[t-1]:0;const pct=Math.min(100,100*n/T[T.length-1]);
  const tip=`<b>${esc(sc.n)} 계열 · ${TN[t]}단계 (${n}장)</b>\n${esc(sc.d)}\n공명: ${esc(sc.res)}\n계열 스킬 위력 +${Math.round((CT.SKILL_POW||.12)*100*t)}%\n단계 기준 ${T.join(' / ')}장\nIV단계: ${esc(sc.master)}\n직업: ${sc.job.map(esc).join(' → ')}`;
  return`<div class="resr${t>=4?' m':''}" style="--c:${sc.c}" data-tip="${esc(tip)}"><span class="rg">${emb(k,"rgi")}</span><span class="rn">${esc(sc.n)}</span><span class="rp"><i style="width:${pct}%"></i>${T.map(v=>`<em style="left:${100*v/T[T.length-1]}%"></em>`).join('')}</span><span class="rt">${TN[t]}</span><span class="rc">${n}${nx?'/'+nx:''}</span></div>`;}).join(''):'<p class="none">—</p>';
 const hidden=SCHK.filter(k=>SCH[k].hidden&&!(P.hid&&P.hid[k]));if(hidden.length&&!P.hs)h+=`<div class="rhint">히든 계열 ${hidden.length}개 (하나만 고를 수 있음)${hidden.map(k=>{const[v,n]=hidProg(k);return`<div class="hprog"><span>${META.found['sch_'+k]?esc(SCH[k].n):'???'}</span><i style="--p:${Math.min(100,Math.round(100*v/n))}%"></i><small>${META.found['sch_'+k]?`${Math.min(v,n)}/${n}`:'?'}</small></div>`;}).join('')}</div>`;
 else if(P.hs)h+=`<div class="rhint">히든 ${esc(SCH[P.hs].n)} 고정 — 다른 히든 카드는 나오지 않음</div>`;
 el.innerHTML=h;}
/* ================= 툴팁 ================= */
const tip=$('tip');function showTip(html,x,y){tip.innerHTML=html;tip.style.display='block';const r=tip.getBoundingClientRect();let tx=x+14,ty=y+14;if(tx+r.width>innerWidth-6)tx=x-r.width-14;if(ty+r.height>innerHeight-6)ty=y-r.height-14;tip.style.left=Math.max(6,tx)+'px';tip.style.top=Math.max(6,ty)+'px';}
function hideTip(){tip.style.display='none';}
document.addEventListener('pointermove',ev=>{if(ev.pointerType!=='mouse')return;const t=ev.target.closest&&ev.target.closest('[data-tip]');if(t){showTip(t.dataset.tip,ev.clientX,ev.clientY);return;}if(ev.target===cv&&P&&!modalOpen){const h=canvasTip(ev);if(h){showTip(h,ev.clientX,ev.clientY);return;}}hideTip();});
function tileAt(ev){const r=cv.getBoundingClientRect();const[camX,camY]=camOf();return[Math.floor(((ev.clientX-r.left)*DPR+camX)/TILE),Math.floor(((ev.clientY-r.top)*DPR+camY)/TILE)];}
function canvasTip(ev){const[x,y]=tileAt(ev);if(x<0||y<0||x>=MW||y>=MH||!seen[idx(x,y)])return null;const k=idx(x,y);
 const e=enemies.find(e=>!e.dead&&e.x===x&&e.y===y&&vis[k]);if(e&&!e.dormant)return foeTip(e);if(e&&e.ai==='mimic')return'<b>보물상자</b>\n밟으면 열린다';
 if(x===P.x&&y===P.y)return`<b>나</b>\nHP ${P.hp}/${S().maxHp} · MP ${P.mp}`;
 const t=trapAt(x,y);if(t&&!t.hidden)return`<b>${TRAPS[t.type].n}</b>\n${TRAPS[t.type].d}`;
 const h=haz.get(k);if(h)return`<b>${HAZ[h.type].n}</b>\n${HAZ[h.type].d}`;
 const it=items.find(i=>i.x===x&&i.y===y);if(it)return it.kind==='weapon'?`<b style="color:${WRAR[it.w.r].c}">${esc(it.w.name)}</b>\n${RAR[it.w.r].n} ${WT[it.w.type].n} · 공격력 +${it.w.atk}`:`<b>${{hp:'회복약',mp:'마나약',chest:'보물상자'}[it.kind]}</b>`;
 if(x===stairs.x&&y===stairs.y)return`<b>계단</b>\n${stairsLocked?'보스를 쓰러뜨려야 열린다':isMobile()?'「내려가기」 버튼':'Enter로 내려가기'}`;return null;}
document.addEventListener('click',ev=>{const t=ev.target.closest&&ev.target.closest('.bchip,.foe,#weap');if(t&&t.dataset.tip&&isMobile()){$('toast').innerHTML=`<div>${t.dataset.tip.replace(/\n/g,' · ')}</div>`;}});


/* 재사용 대기가 끝난 순간부터 0.7초 동안 'ready' (다시 그려도 애니메이션이 이어지게 음수 지연) */
const SKR={};function skReady(id,cd){const now=performance.now(),o=SKR[id];if(cd>0){SKR[id]={cd,t:0};return'';}if(o&&o.cd>0){SKR[id]={cd:0,t:now};}const r=SKR[id];if(r&&r.t&&now-r.t<700)return(-(now-r.t)|0)+'ms';SKR[id]={cd:0,t:0};return'';}
/* ===== HUD (순례자의 기록): 왼쪽 위 카드 · 상태 아이콘 · 층 표시 ===== */
const HUDC={};
function renderHud(st){const set=(id,v)=>{if(HUDC[id]!==v){HUDC[id]=v;const el=$(id);if(el)el.textContent=v;}},sty=(id,k,v)=>{const key=id+k;if(HUDC[key]!==v){HUDC[key]=v;const el=$(id);if(el)el.style.setProperty(k,v);}};
 const p=primary(),c=p?SCH[p].c:'#c9a25c',t=p?rt(p):0;sty('hCard','--sc',c);
 set('hJob',jobName());set('hLv',String(P.lv));
 const tk=p+':'+t;if(HUDC.tier!==tk){HUDC.tier=tk;$('hTier').innerHTML=p?[0,1,2,3].map(i=>`<i class="${i<t?'on':''}"></i>`).join(''):'';}
 const hp=Math.max(0,P.hp)/st.maxHp,sh=Math.min(1-hp,P.shield/st.maxHp);
 sty('hHpF','width',(100*hp).toFixed(1)+'%');sty('hHpG','width',(100*hp).toFixed(1)+'%');sty('hMpG','width',(100*P.mp/st.maxMp).toFixed(1)+'%');hudFx(hp);sty('hShF','left',(100*hp).toFixed(1)+'%');sty('hShF','width',(100*Math.max(0,sh)).toFixed(1)+'%');
 set('hHpT',`${Math.max(0,P.hp)} / ${st.maxHp}`);sty('hMpF','width',(100*P.mp/st.maxMp).toFixed(1)+'%');set('hMpT',`${P.mp} / ${st.maxMp}`);
 const xp=(100*P.xp/P.xpNext).toFixed(1)+'%';sty('hXpF','width',xp);sty('hXpG','left',xp);
 set('hFl','B'+floor);{const bt=bandOf(floor),k=theme().name+'|'+bt.ty+'|'+(floor%5===0);if(HUDC.th!==k){HUDC.th=k;$('hTh').innerHTML=esc(theme().name)+(bt.ty!=='base'?` · <span style="color:${BAND_TY[bt.ty].c}">${BAND_TY[bt.ty].n}</span>`:'')+(floor%5===0?' · <span style="color:#ff8a7a">보스</span>':'');}}
 /* 상태 아이콘: 그림 + 숫자. 뜻은 길게 누르기·마우스 올리기 */
 const it=[],add=(src,n,tt,px)=>it.push(`<span class="hs${px?' px':''}" data-tip="${esc(tt)}"><img src="${src}" alt=""><b>${n}</b></span>`);
 if(P.combo>0&&P.comboT<=2)it.push(`<span class="hs cmb" data-tip="연계 ×${P.combo+1} · 스킬 피해 +${15*P.combo}%">×${P.combo+1}</span>`);
 if(P.shield>0)add(HUDI('shield'),P.shield,'보호막');if(P.storm>0)add(HUDI('storm'),P.storm,'칼날 폭풍');if(P.rage)add(HUDI('rage'),P.rage,'분노');
 for(const k of['burn','poison','bleed','chill'])if(P.pst[k])add(vfxIconURL(k),P.pst[k],STN[k],1);
 if(u('regen'))add(HUDI('regen'),Math.max(0,regenCap()-P.regUsed),'재생 남은 양 (층마다 한도)');
 add(HUDI('mpregen'),Math.max(0,mpCap()-P.mpUsed),'MP 자연 회복 남은 양 (층마다 한도)');
 if(u('phoenix')&&!P.phoenixUsed)add(HUDI('phoenix'),1,'부활');add(HUDI('kills'),P.kills,'처치');
 const h=it.join('');if(HUDC.st!==h){HUDC.st=h;$('hSt').innerHTML=h;}
 hudPort(c);
 {const ti=tIdx();if(HUDC.bg!==ti){HUDC.bg=ti;stage.style.setProperty('--thl',THEMES[ti].lt);stage.style.setProperty('--thf',THEMES[ti].mo);}}}
/* 피격 흔들림 · 위급 맥박 · 레벨업 */
function hudFx(hp){const c=$('hCard');if(!c)return;const pulse=(k,ms)=>{c.classList.remove(k);void c.offsetWidth;c.classList.add(k);clearTimeout(HUDC['t'+k]);HUDC['t'+k]=setTimeout(()=>c.classList.remove(k),ms);};
 if(HUDC.php!=null&&P.hp<HUDC.php&&HUDC.pfl===floor)pulse('hit',460);if(HUDC.plv!=null&&P.lv>HUDC.plv)pulse('lvup',720);
 HUDC.php=P.hp;HUDC.plv=P.lv;HUDC.pfl=floor;c.classList.toggle('low',P.hp>0&&hp<=.3);}
function hudPort(c){const cv2=$('hPort');if(!cv2)return;const src=SPR.player;if(!src||HUDC.port===src)return;HUDC.port=src;const g=cv2.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,32,32);const w=src.width,h=src.height;g.drawImage(src,0,0,w,h,(32-w*32/Math.max(w,h))/2,4,w*32/Math.max(w,h),h*32/Math.max(w,h));}
