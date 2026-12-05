/* 심연의 계단 — 무기 생성·던전 생성·적 생성·시야
 * js 파일들은 index.html 순서대로 읽히며 최상위 선언을 서로 공유한다 (빌드 단계 없음). */
/* ================= 무기 ================= */
/* 무기 등급 r: 0일반 1고급 2희귀 3영웅 4전설 5신화 (BAL.wtier). 옵션 수치는 affLv 단계로 */
function affVal(id,r){const f=floor,L=BAL.wtier.affLv[r]||0;switch(id){case'burn':case'poison':case'chill':case'bleed':case'shock':return 1+(L>=1?1:0)+(L>=3?1:0)+(f>=10?1:0);case'leech':return 3+2*L;case'crit':return 4+3*L;case'atk':return 2+L+Math.floor(f/4);case'mana':return 2+L;case'hp':return 10+5*L+f;}return 1;}
function makeWeapon(type,r,starter){const wt=WT[type],T=BAL.wtier;r=Math.max(0,Math.min(5,r|0));
 const w={type,r,atk:Math.round((wt.atk+(starter?0:Math.floor(floor*T.floorAtk)))*T.atk[r]),aff:[],spec:null,spec2:null};
 const ids=Object.keys(AFX).sort(()=>Math.random()-.5).slice(0,T.aff[r]);w.aff=ids.map(id=>({id,v:affVal(id,r)}));
 if(T.spec[r]>=1&&LEG[type]){w.name=(r>=5?'심연의 ':'')+LEG[type][0];w.spec=LEG[type][1];if(T.spec[r]>=2)w.spec2=pick(Object.keys(SPEC).filter(k=>k!==w.spec));}
 else if(starter)w.name='낡은 '+wt.n;else w.name=(w.aff[0]?AFX[w.aff[0].id].n+'의 ':pick(['평범한 ','튼튼한 ','손때 묻은 ']))+wt.n;
 return w;}
/* 무기 등급 추첨: 층 구간 표 + 행운 카드 보정. 신화는 allowMyth일 때만 */
function wTierRoll(bonus=0,allowMyth=false){const D=BAL.wdrop,band=D.bands[Math.min(D.bands.length-1,Math.floor((floor-1)/5))].slice(),L=luckN();
 for(let i=0;i<L;i++){band[0]=Math.max(5,band[0]-D.luckShift);band[2]+=D.luckShift*.6;band[3]+=D.luckShift*.4;}
 return Math.min(allowMyth?5:4,wpick(band)+bonus);}
function randWeapon(bonus=0,allowMyth=false){const ks=Object.keys(WT),rg=ks.filter(k=>wCls(k)==='ranged'),ml=ks.filter(k=>wCls(k)==='melee');
 const w=makeWeapon(pick(Math.random()<BAL.wdrop.rangedShare?rg:ml),wTierRoll(bonus,allowMyth));const c=curseRoll();if(c)curseApply(w,c);return w;}
function wLines(w){if(w.curse&&w.cHid)return['정체를 알 수 없는 무기 — 장착하면 드러난다','저주가 깃들어 있다'];return[...(w.curse?[curseLine(w)]:[]),`공격력 +${w.atk}`,WT[w.type].d,...w.aff.map(a=>AFX[a.id].d(a.v)),...(w.spec?[SPEC[w.spec]]:[]),...(w.spec2?[SPEC[w.spec2]]:[])];}
function dropWeapon(x,y,bonus,allowMyth=false){for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const nx=x+a,ny=y+b;if(walk(nx,ny)&&!items.some(i=>i.x===nx&&i.y===ny)&&!(nx===stairs.x&&ny===stairs.y)&&!trapAt(nx,ny)){items.push({x:nx,y:ny,kind:'weapon',w:randWeapon(bonus,allowMyth)});return;}}}

/* ================= 던전 ================= */
/* 맵 소품: 큰 소품은 길을 막는 엄폐물(map=3, 시야는 통과·사격은 막음), 바닥 소품은 지나갈 수 있음 */
const PROPDEF=[{k:'c',blk:[0,2,4,5],flat:[1,6],corner:3,light:{2:'#ffb46a'}},
 {k:'s',blk:[0,2],flat:[1,3,5,6,7],hang:4,light:{0:'#c6ff8a',3:'#9be36a'}},
 {k:'l',blk:[1,2,4,5,7],flat:[0,3,6],light:{2:'#ff8a3a',5:'#ff6a20',0:'#ff7a2a'}},
 {k:'i',blk:[0,1,2,5,7],flat:[3,6],hang:4,light:{2:'#a8dcff',7:'#8fd0ff'}}];
/* 신규 테마 전용 소품(THEMES 번호 → 정의). 없으면 base의 소품을 씀. hang은 위쪽 벽에 거는 것(배열이면 무작위) */
const PROPX={4:{k:'b',blk:[0,5,4],flat:[6,7],hang:[1,2,3],light:{1:'#ffb46a',7:'#ffb46a'}},
 5:{k:'w',blk:[5,6,7,2],flat:[4],corner:0,hang:[1,3],light:{4:'#c6ff8a',7:'#9be36a'}},
 6:{k:'t',blk:[0,1,3,5,6,7],flat:[4],hang:[2],light:{5:'#8af0e0',1:'#6ad0e0'}},
 7:{k:'o',blk:[0,5,6,7],flat:[4],hang:[1,2,3],light:{1:'#ff9a5a',5:'#ffb46a'}}};
function reachCount(sx,sy){const q=[idx(sx,sy)],v=new Uint8Array(MW*MH);v[q[0]]=1;let n=0;while(q.length){const k=q.pop();n++;const x=k%MW,y=(k/MW)|0;for(const[a,b]of DIR4){const nx=x+a,ny=y+b;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const j=idx(nx,ny);if(!v[j]&&(map[j]===1||map[j]===2)){v[j]=1;q.push(j);}}}return n;}
function placeProps(start,bossRoom){const D=PROPX[tIdx()]||PROPDEF[theme().base];if(!D||!window.PXA)return;const base=reachCount(P.x,P.y);let cur=base;
 const inR=(r,x,y)=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h;
 const used=new Set([idx(P.x,P.y),idx(stairs.x,stairs.y)]);
 for(const r of rooms){if(r===bossRoom)continue;
  const near=(x,y)=>{for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const nx=x+a,ny=y+b;if(!inR(r,nx,ny)&&walk(nx,ny))return true;}return false;};
  const cand=[];for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++){if(used.has(idx(x,y))||(x===r.cx&&y===r.cy)||near(x,y))continue;const wallN=DIR4.some(([a,b])=>map[idx(x+a,y+b)]===0);cand.push({x,y,wallN});}
  for(let i=cand.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cand[i],cand[j]]=[cand[j],cand[i]];}
  const far=(x,y)=>!props.some(p=>Math.abs(p.x-x)+Math.abs(p.y-y)<2);
  let nb=r===start?1:Math.min(3,Math.floor(r.w*r.h/16)),nf=Math.min(3,Math.floor(r.w*r.h/14));
  for(const c of cand){if(nb<=0)break;if(!c.wallN||!far(c.x,c.y))continue;const k=idx(c.x,c.y);map[k]=3;const n=reachCount(P.x,P.y);if(n<cur-1){map[k]=1;continue;}cur=n;used.add(k);props.push({x:c.x,y:c.y,n:'p'+D.k+pick(D.blk),b:1});nb--;}
  for(const c of cand){if(nf<=0)break;const k=idx(c.x,c.y);if(used.has(k)||!far(c.x,c.y))continue;used.add(k);props.push({x:c.x,y:c.y,n:'p'+D.k+pick(D.flat),b:0});nf--;}
  if(D.corner!=null&&Math.random()<.6&&!used.has(idx(r.x,r.y))&&!near(r.x,r.y)){used.add(idx(r.x,r.y));props.push({x:r.x,y:r.y,n:'p'+D.k+D.corner,b:0});}
  if(D.hang!=null&&Math.random()<.5){const x=r.x+1+Math.floor(Math.random()*Math.max(1,r.w-2)),y=r.y;if(!used.has(idx(x,y))&&map[idx(x,y-1)]===0&&!near(x,y)){used.add(idx(x,y));props.push({x,y,n:'p'+D.k+(Array.isArray(D.hang)?pick(D.hang):D.hang),b:0});}}}
 for(const p of props){const li=D.light&&D.light[+p.n.slice(2)];if(li)p.l=li;}}
function genFloor(){if(typeof VIEW!=="undefined")VIEW.snap=true;
 map=new Uint8Array(MW*MH);seen=new Uint8Array(MW*MH);vis=new Uint8Array(MW*MH);dist=new Int32Array(MW*MH);noise=new Float32Array(MW*MH).map(()=>Math.random());
 rooms=[];props=[];enemies=[];items=[];tele=[];torches=[];corpses=[];projs=[];fx=[];traps=[];haz=new Map();stairHint=false;
 const bossF=floor%5===0;let tries=0;P.laws=lawPick();const target=ri(8,12);
 const tryRoom=(w,h,boss)=>{const xmax=bossF&&!boss?MW-18-w:MW-w-2;if(xmax<1)return false;const x=boss?MW-w-2:ri(1,xmax),y=ri(2,MH-h-2);if(rooms.some(o=>x-1<o.x+o.w&&x+w+1>o.x&&y-2<o.y+o.h&&y+h+1>o.y))return false;rooms.push({x,y,w,h,cx:x+(w>>1),cy:y+(h>>1),boss:!!boss});return true;};
 bossDoors=[];bossState='none';if(bossF){let t=0;while(!tryRoom(12,9,true)&&t++<200);}
 while(rooms.length<target&&tries++<600)tryRoom(ri(5,10),ri(4,8));
 for(const r of rooms)for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++)map[idx(x,y)]=1;
 const order=[...rooms].sort((a,b)=>a.cx-b.cx);
 const hz=(x0,x1,y)=>{for(let x=Math.min(x0,x1);x<=Math.max(x0,x1);x++)map[idx(x,y)]=1;};
 const vt=(y0,y1,x)=>{for(let y=Math.min(y0,y1);y<=Math.max(y0,y1);y++)map[idx(x,y)]=1;};
 const link=(a,b)=>{if(Math.random()<.5){hz(a.cx,b.cx,a.cy);vt(a.cy,b.cy,b.cx);}else{vt(a.cy,b.cy,a.cx);hz(a.cx,b.cx,b.cy);}};
 const bossRoom=bossF?rooms.find(r=>r.boss):null;
 for(let i=1;i<order.length;i++){const a=order[i-1],b=order[i];if(b===bossRoom){vt(a.cy,b.cy,a.cx);hz(a.cx,b.cx,b.cy);}else link(a,b);}
 {const nb=order.filter(r=>r!==bossRoom);for(let i=0;i<2;i++)link(pick(nb),pick(nb));}
 if(bossRoom){const r=bossRoom;for(let y=r.y-1;y<=r.y+r.h;y++)for(let x=r.x-1;x<=r.x+r.w;x++){const ring=x===r.x-1||x===r.x+r.w||y===r.y-1||y===r.y+r.h;if(!ring||!walk(x,y))continue;const inn=DIR4.map(([a,b])=>[x+a,y+b]).find(([ix,iy])=>ix>=r.x&&ix<r.x+r.w&&iy>=r.y&&iy<r.y+r.h);if(inn)bossDoors.push({x,y,ix:inn[0],iy:inn[1]});}}
 const start=order.find(r=>r!==bossRoom)||order[0];
 P.x=P.dx=start.cx;P.y=P.dy=start.cy;
 bfs();
 let far=bossRoom,fd=-1;
 if(!far)for(const r of rooms){const d=dist[idx(r.cx,r.cy)];if(d<9999&&d>fd&&r!==start){fd=d;far=r;}}
 if(!far)far=order[order.length-1];
 stairs={x:far.cx,y:far.cy};stairsLocked=bossF;
 for(const d of bossDoors)map[idx(d.x,d.y)]=2;if(bossDoors.length)bossState='closed';
 for(const r of rooms){const n=r.w>=8?2:1;for(let i=0;i<n;i++){const x=r.x+Math.floor((i+.5)*r.w/n),y=r.y-1;if(y>=0&&map[idx(x,y)]===0&&map[idx(x,y+1)]===1&&!torches.some(t=>Math.abs(t.x-x)<3&&t.y===y))torches.push({x,y,seed:Math.random()*10});}}
 placeProps(start,bossRoom);
 const inStart=(x,y)=>x>=start.x-1&&x<=start.x+start.w&&y>=start.y-1&&y<=start.y+start.h;
 const taken=(x,y)=>enemyAt(x,y)||(x===P.x&&y===P.y)||(x===stairs.x&&y===stairs.y)||items.some(i=>i.x===x&&i.y===y)||trapAt(x,y);
 const free=(r)=>{for(let t=0;t<40;t++){const x=ri(r.x,r.x+r.w-1),y=ri(r.y,r.y+r.h-1);if(walk(x,y)&&!taken(x,y)&&!haz.has(idx(x,y)))return{x,y};}return null;};
 const others=rooms.filter(r=>r!==start);
 // 지형 위험
 const th=theme();if(th.haz&&floor>1){const np=2+Math.floor(floor/4);for(let i=0;i<np;i++){const r=pick(others);if(r===bossRoom&&Math.random()<.5)continue;let x=ri(r.x,r.x+r.w-1),y=ri(r.y,r.y+r.h-1);const n=ri(3,7);for(let j=0;j<n;j++){if(walk(x,y)&&!(x===stairs.x&&y===stairs.y)&&!inStart(x,y))haz.set(idx(x,y),{type:th.haz,life:1e9});const[a,b]=pick(DIR4);if(x+a>=r.x&&x+a<r.x+r.w)x+=a;if(y+b>=r.y&&y+b<r.y+r.h)y+=b;}}}
 // 함정
 const tw=[['spike',4],['dart',floor>=2?3:0],['web',floor>=3?2:0],['gas',floor>=3?2:0],['vent',floor>=4?2:0],['alarm',floor>=4?1:0]];
 const nT=Math.min(18,2+Math.floor(floor*.9)+(hasLaw('traps')?4:0));
 const corridor=[];for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++)if(walk(x,y)&&!rooms.some(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h))corridor.push([x,y]);
 for(let i=0;i<nT;i++){const type=tw[wpick(tw.map(t=>t[1]))][0];let p=null;
  if((type==='spike'||type==='dart')&&corridor.length&&Math.random()<.55){const[x,y]=pick(corridor);if(!taken(x,y)&&!inStart(x,y))p={x,y};}
  if(!p){const q=free(pick(others));if(q&&!inStart(q.x,q.y))p=q;}
  if(p)traps.push({x:p.x,y:p.y,type,hidden:!(type==='web'||type==='vent'),cd:ri(0,2),hot:false,fx:0});}
 // 적
 const FB=BAL.floor,count=Math.min(FB.foesMax,Math.round((FB.foesBase+floor*FB.foesPerFloor)*(bossF?FB.bossFloorMul:1)));
 for(let i=0;i<count;i++){const p=free(pick(others));if(!p||Math.abs(p.x-P.x)+Math.abs(p.y-P.y)<6)continue;enemies.push(makeEnemy(pickType(),p.x,p.y,floor>=2&&Math.random()<Math.min(BAL.elite.rateMax*DIFF().elite,(BAL.elite.rateBase+BAL.elite.ratePerFloor*floor)*DIFF().elite*(P.mark?1.5:1)*(bandOf(floor).ty==='hard'?BAL.band.hard.elite:1)*(hasLaw('elitefl')?BAL.law.elitefl:1)*(hasR('horn')?BAL.relic.hornRate:1))));}
 lawGen({free,others,inStart});curseGen({free,others,inStart});
 if(bossF){let p={x:stairs.x,y:stairs.y-2};if(!walk(p.x,p.y))p={x:stairs.x+1,y:stairs.y};enemies.push(makeEnemy('boss',p.x,p.y,false,bossDef(floor)));}
 const put=(kind,n)=>{for(let i=0;i<n;i++){const p=free(pick(rooms));if(p)items.push({x:p.x,y:p.y,kind});}};
 put('hp',ri(1,2));put('mp',ri(0,1));
 const nChest=1+(Math.random()<BAL.floor.chestExtra?1:0)+(bandOf(floor).ty==='hard'&&Math.random()<BAL.band.hard.chest?1:0);for(let i=0;i<nChest;i++){const p=free(pick(others));if(!p)continue;if(floor>=BAL.floor.mimicFrom&&Math.random()<BAL.floor.mimicRate)enemies.push(makeEnemy('mimic',p.x,p.y));else items.push({x:p.x,y:p.y,kind:'chest'});}
 /* 이스터에그: 낡은 쪽지 · 작은 제단 · 이전 도전의 흔적 */
 {const E=BAL.egg,nbK=nextBoss().kind,NS=(CT.NOTES||[]).map((n,i)=>Object.assign({i},n)).filter(n=>floor>=n.min&&floor<=n.max&&(!n.boss||n.boss===nbK));
  const odd=bandOf(floor).ty==='odd'?BAL.band.odd:null;
  if(NS.length&&(floor===1||Math.random()<E.noteRate*(odd?odd.note:1))){const fresh=NS.filter(n=>!META.found['note_'+n.i]),n=pick(fresh.length?fresh:NS),p=free(pick(others));if(p)items.push({x:p.x,y:p.y,kind:'note',note:n.i});}
  if(floor>=E.shrineFrom&&Math.random()<E.shrineRate){const p=free(pick(others));if(p)items.push({x:p.x,y:p.y,kind:'shrine'});}
  const g=(META.hist||[]).slice(0,E.grave.recent).find(h=>h.f===floor);if(g&&!bossF){const p=free(pick(others));if(p)items.push({x:p.x,y:p.y,kind:'grave',g:{job:g.job,c:g.c,lv:g.lv}});}
  /* 2차: 작은 축복 · 특수 NPC · 보스 공략 메모 (보스층 제외, 각 층당 최대 1) */
  if(!bossF){const B=E.bless,N=E.npc,put1=(o)=>{const p=free(pick(others));if(p)items.push(Object.assign({x:p.x,y:p.y},o));};
   if(Math.random()<(floor>=B.deepFrom?B.rateDeep:B.rate)*(odd?odd.egg:1))put1({kind:'egg',egg:pick(['candle','tomb','coin','well','statue','cloak'])});
   if(floor>=N.from&&Math.random()<N.rate*(odd?odd.egg:1)){const c=odd?['child']:[];if(floor>=N.guideFrom)c.push('guide');if(P.hp<S().maxHp*N.monkBelow)c.push('monk','monk');if(c.length)put1({kind:'egg',egg:pick(c)});}
   if(floor>=BAL.curse.springFrom&&Math.random()<BAL.curse.spring)put1({kind:'spring'});
   if(floor%5>=3&&Math.random()<E.bossMemo.rate&&(CT.BOSS_MEMO||{})[nbK])put1({kind:'memo',bk:nbK});}}
 if(floor===1||Math.random()<.45){const p=free(pick(others));if(p)items.push({x:p.x,y:p.y,kind:'weapon',w:randWeapon(floor===1?1:0)});}
 if(P.mapTo&&floor<=P.mapTo)seen.fill(1);FA.key='';
 /* 계단의 아이: 이번 층 정예 위치 · 따뜻한 망토: 이번 층 첫 함정·지형 피해 절반 */
 P.eliteMarks=P.eliteNext?enemies.filter(e=>e.elite&&!e.dead).map(e=>({x:e.x,y:e.y})):[];if(P.eliteNext&&P.eliteMarks.length)setTimeout(()=>log(`계단의 아이가 말한 기척 — 정예 ${P.eliteMarks.length}`,'warn'),0);P.eliteNext=0;
 P.envCut=P.cloakNext?1:0;P.cloakNext=0;
 computeFOV();
}
function pickType(){const list=Object.entries(EN).filter(([k,d])=>d.min<=floor&&k!=='mimic');const th=theme(),b=bandOf(floor),mix=b.ty==='odd'?THEMES[(b.th+1+(b.mix||0))%THEMES.length].fav:[];const ws=list.map(([k,d])=>(1+(d.min>=floor-3?2:0)+(d.min>=floor-1?1:0))*(th.fav.includes(k)?BAL.theme.favW:1)*(mix.includes(k)?BAL.band.odd.mixFav:1));return list[wpick(ws)][0];}
/* 구간 보스 배수: BAL.boss의 구간 순서 값 */
const bossMul=f=>{const B=BAL.boss,i=Math.max(0,Math.ceil(f/5)-1),at=a=>a[Math.min(i,a.length-1)];return{hp:at(B.hp),atk:at(B.atk),summon:at(B.summon)};};
function makeEnemy(type,x,y,elite=false,bd=null){const d=bd||EN[type],f=floor-1,C=BAL.curve,hm=1+C.hp[0]*f+C.hp[1]*f*f,am=1+C.atk[0]*f+C.atk[1]*f*f;const DF=DIFF(),bm=bd?bossMul(floor):null,hp=Math.round(d.hp*hm*(elite?BAL.elite.hp:1)*DF.hp*(hasR('scale')?1+BAL.relic.scaleHp:1)*(bm?bm.hp:1));
 const e={type,name:(elite?'정예 ':'')+d.n,spr:bd?bd.spr:type,x,y,dx:x,dy:y,hp,maxHp:hp,atk:Math.round(d.atk*am*(elite?BAL.elite.atk:1)*DF.atk*(bm?bm.atk:1)),def:d.def+Math.floor(floor/BAL.curve.defEvery),xp:Math.round(d.xp*(1+BAL.curve.xpPerFloor*f)*(elite?BAL.elite.xp:1)),range:d.range||0,speed:d.speed||1,erratic:!!d.erratic,fly:!!d.fly,poison:d.poison||0,burn:d.burn||0,chill:d.chill||0,proj:d.proj,ai:d.ai||null,boss:!!bd,kind:bd?bd.kind:null,evo:!!(bd&&bd.evo),revives:bd&&bd.kind==='king'?(bd.evo?2:1):0,desc:d.d,elite,tr:[],
  st:{burn:0,poison:0,chill:0,bleed:0,shock:0,frozen:0,stun:0,fimm:0,simm:0,pT:0,cT:0},alert:false,dormant:d.ai==='mimic'||d.ai==='statue',flash:0,flashD:0,hitT:0,hitD:0,kx:0,ky:0,lunge:null,anim:null,acc:false,tc:0,dead:false,fuse:0,charge:null,stolen:[]};
 if(d.trait)e.tr.push(d.trait);
 const pool=Object.keys(TR).filter(t=>!e.tr.includes(t)&&!(bd&&(t==='split'||t==='blink'))&&!(e.ai==='mimic'&&t==='blink'));
 let nt=elite?2:bd?(floor>=15?2:floor>=10?1:0):(floor>=4&&Math.random()<Math.min(BAL.trait.max,(floor-BAL.trait.from)*BAL.trait.per)?1:0);
 while(nt-->0&&pool.length){const t=pool.splice(Math.floor(Math.random()*pool.length),1)[0];e.tr.push(t);}
 if(hasTr(e,'armored'))e.def=Math.round(e.def*1.5)+1;
 return e;}
function bfs(){dist.fill(9999);const q=new Int32Array(MW*MH);let h=0,t=0;const s=idx(P.x,P.y);dist[s]=0;q[t++]=s;while(h<t){const k=q[h++],x=k%MW,y=(k/MW)|0,d=dist[k]+1;for(const[ox,oy]of DIR4){const nx=x+ox,ny=y+oy;if(!walk(nx,ny))continue;const nk=idx(nx,ny);if(dist[nk]>d){dist[nk]=d;q[t++]=nk;}}}}
function computeFOV(){vis.fill(0);const R=8-lawFov()+u('c_eye'),px=P.x+.5,py=P.y+.5;for(let a=0;a<360;a+=.7){const rad=a*PI/180,cx=Math.cos(rad)*.3,cy=Math.sin(rad)*.3;let x=px,y=py;for(let i=0;i<40;i++){const tx=Math.floor(x),ty=Math.floor(y);if(tx<0||ty<0||tx>=MW||ty>=MH)break;const k=idx(tx,ty);vis[k]=1;seen[k]=1;if(map[k]!==1)break;x+=cx;y+=cy;if((x-px)**2+(y-py)**2>R*R)break;}}
 for(const e of enemies)if(!e.dead&&!e.dormant&&vis[idx(e.x,e.y)]){const k=e.boss?'B:'+e.spr:e.type;if(!seenFoes.has(k)){seenFoes.add(k);metaFind('mon_'+k);}}}
function los(x0,y0,x1,y1){let dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,err=dx+dy,x=x0,y=y0;for(let i=0;i<80;i++){if(x===x1&&y===y1)return true;const e2=2*err;if(e2>=dy){err+=dy;x+=sx;}if(e2<=dx){err+=dx;y+=sy;}if(x===x1&&y===y1)return true;if(map[idx(x,y)]!==1)return false;}return false;}

