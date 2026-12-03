/* 심연의 계단 — 몬스터 공격 예고 (2단계)
 * 구조: 예고(타일·아이콘 표시) → 플레이어 1걸음 이상 대응 → 실행 → 반격 기회
 * - 예고 칸은 만든 뒤 플레이어를 따라가지 않는다(고정).
 * - 예고 중인 적이 기절·빙결되면 예고가 취소된다(제어의 보상).
 * - 다음 걸음에 터질 예고들이 플레이어의 모든 피할 칸을 덮으면 새 예고를 1걸음 늦춘다(안전 경로 보장).
 * - 아군 오폭은 ff:true 패턴만(오크 광전사·바위 골렘·폭탄 딱정벌레). 소환 적은 원래 경험치가 없다.
 * 수치: balance.js BAL.tg
 */
const TGK={LINE:'line',AREA:'area',LAND:'land',ORDER:'order'};
const tgLine=(x,y,dx,dy,n,stopAtWall=true)=>{const out=[];for(let i=1;i<=n;i++){const tx=x+dx*i,ty=y+dy*i;if(!walk(tx,ty)){if(stopAtWall)break;else continue;}out.push([tx,ty]);}return out;};
const tgRing=(x,y,r)=>{const out=[];for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){if(!a&&!b)continue;if(walk(x+a,y+b))out.push([x+a,y+b]);}return out;};
const tgCross=(x,y)=>[[x,y],...DIR4.map(([a,b])=>[x+a,y+b])].filter(([a,b])=>walk(a,b));
const tgDir=e=>{const dx=P.x-e.x,dy=P.y-e.y;return Math.abs(dx)>=Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)];};
const inLine=e=>(e.x===P.x||e.y===P.y)&&los(e.x,e.y,P.x,P.y);
/* 패턴: when(e,d,c) 조건, make(e) → {kind, tiles, t(걸음), mul, fx, ff, label} */
const TGDEF={
 rat:{cd:4,when:(e,d)=>d>=2&&d<=3&&inLine(e),make(e){const[dx,dy]=tgDir(e);return{kind:TGK.LINE,tiles:tgLine(e.x,e.y,dx,dy,3),t:1,mul:'rat',fx:'leap',dir:[dx,dy],label:'도약'};}},
 slime:{cd:5,when:(e,d,c)=>c<=1&&e.hp<e.maxHp*.7,make(e){return{kind:TGK.AREA,tiles:tgRing(e.x,e.y,1),t:1,mul:'slime',label:'팽창'};}},
 bat:{cd:4,when:(e,d)=>d>=2&&d<=3,make(e){return{kind:TGK.LAND,tiles:[[P.x,P.y]],t:1,mul:'bat',fx:'drain',label:'급강하'};}},
 thief:{cd:5,when:(e,d)=>!e.stolen.length&&d>=2&&d<=3&&inLine(e),make(e){const[dx,dy]=tgDir(e);return{kind:TGK.LINE,tiles:tgLine(e.x,e.y,dx,dy,3),t:1,mul:'thief',fx:'steal',dir:[dx,dy],label:'돌진'};}},
 skel:{cd:4,when:(e,d)=>d===1,make(e){return{kind:TGK.LAND,tiles:[[P.x,P.y]],t:1,mul:'skel',label:'내려찍기'};}},
 archer:{cd:4,when:(e,d)=>d>=2&&d<=6&&inLine(e),make(e){const[dx,dy]=tgDir(e);return{kind:TGK.LINE,tiles:tgLine(e.x,e.y,dx,dy,6),t:1,mul:'archer',fx:'shot',dir:[dx,dy],label:'관통 사격'};}},
 spider:{cd:5,when:(e,d)=>d>=2&&d<=4&&los(e.x,e.y,P.x,P.y),make(e){return{kind:TGK.LAND,tiles:[[P.x,P.y]],t:1,mul:'spider',fx:'web',label:'거미줄'};}},
 mimic:{cd:4,when:(e,d)=>d===1,make(e){const[dx,dy]=tgDir(e),fx=e.x+dx,fy=e.y+dy,side=dx?[[fx,fy-1],[fx,fy+1]]:[[fx-1,fy],[fx+1,fy]];return{kind:TGK.AREA,tiles:[[fx,fy],...side].filter(([a,b])=>walk(a,b)),t:1,mul:'mimic',label:'포식'};}},
 healer:{cd:6,when:(e,d)=>d<=5&&los(e.x,e.y,P.x,P.y),make(e){return{kind:TGK.AREA,tiles:tgCross(P.x,P.y),t:1,mul:'healer',fx:'gas',label:'부패 의식'};}},
 wraith:{cd:6,when:(e,d)=>d>=3&&d<=6,make(e){const spots=DIR4.map(([a,b])=>[P.x+a,P.y+b]).filter(([a,b])=>!occ(a,b,e)).sort((p,q)=>(Math.abs(q[0]-e.x)+Math.abs(q[1]-e.y))-(Math.abs(p[0]-e.x)+Math.abs(p[1]-e.y)));if(!spots.length)return null;return{kind:TGK.LAND,tiles:[spots[0]],t:1,mul:'wraith',fx:'phase',label:'그림자 이동'};}},
 orc:{cd:4,when:(e,d,c)=>c<=1,make(e){return{kind:TGK.AREA,tiles:tgRing(e.x,e.y,1),t:1,mul:'orc',ff:true,label:'회전 참격'};}},
 imp:{cd:6,when:(e,d)=>d>=2&&d<=5&&los(e.x,e.y,P.x,P.y),make(e){const ns=DIR4.map(([a,b])=>[P.x+a,P.y+b]).filter(([a,b])=>walk(a,b)).sort(()=>Math.random()-.5).slice(0,2);return{kind:TGK.ORDER,tiles:[[P.x,P.y],...ns],t:1,mul:'imp',fx:'burn',label:'연속 화염구'};}},
 shaman:{cd:7,when:(e,d)=>d>=2&&d<=4&&los(e.x,e.y,P.x,P.y),make(e){const[dx,dy]=tgDir(e),mx=P.x-dx,my=P.y-dy,tiles=(dx?[[mx,my-1],[mx,my],[mx,my+1]]:[[mx-1,my],[mx,my],[mx+1,my]]).filter(([a,b])=>walk(a,b)&&!(a===e.x&&b===e.y));if(!tiles.length)return null;return{kind:TGK.AREA,tiles,t:1,mul:'shaman',fx:'wall',label:'화염 장벽'};}},
 wisp:{cd:5,when:(e,d,c)=>c<=2,make(e){return{kind:TGK.AREA,tiles:tgRing(e.x,e.y,2),t:1,mul:'wisp',fx:'chill',label:'서리 파동'};}},
 gargoyle:{cd:6,when:(e,d)=>d>=2&&d<=5,make(e){return{kind:TGK.LAND,tiles:tgCross(P.x,P.y),core:[P.x,P.y],t:2,mul:'gargoyle',fx:'dive',label:'공중 강하'};}},
 golem:{cd:6,when:(e,d)=>d<=5&&inLine(e),make(e){const[dx,dy]=tgDir(e);return{kind:TGK.LINE,tiles:tgLine(e.x,e.y,dx,dy,5),t:2,mul:'golem',ff:true,fx:'stun',dir:[dx,dy],label:'지면 균열'};}}
};
/* 다음 걸음에 터지는 예고 칸 */
function tgSoon(skip){const s=new Set();for(const o of enemies){if(o.dead||!o.tg||o===skip)continue;if(o.tg.t<=1)for(const[x,y]of tgHitTiles(o.tg))s.add(x+','+y);}return s;}
const tgHitTiles=g=>g.kind===TGK.ORDER?[g.tiles[g.step||0]].filter(Boolean):g.tiles;
/* 예고 칸 위에 있는가 (자동 탐색 회피용) */
function tgDanger(x,y){for(const o of enemies){if(o.dead||!o.tg)continue;for(const[a,b]of o.tg.tiles)if(a===x&&b===y)return true;}return false;}
/* 적 행동 시작 때 호출: 예고 진행·실행·새 예고. 이번 걸음을 썼으면 true */
function tgAct(e,d,c){
 if(e.tg){e.tg.t--;if(e.tg.t>0){if(e.tg.t===1)ft(e.x,e.y,'!','#ff6a5a',true);return true;}tgResolve(e);return true;}
 const D=TGDEF[e.type];if(!D||e.boss||e.dormant)return false;
 const cd=Math.max(2,D.cd-(e.elite?1:0));if(e.tc-(e.tgLast||-99)<cd)return false;
 if(!D.when(e,d,c))return false;
 const g=D.make(e);if(!g||!g.tiles.length)return false;
 /* 안전 경로 보장: 다음 걸음에 터질 칸 + 이 예고가 지금 칸과 상하좌우를 모두 덮으면 1걸음 늦춤 */
 if(g.t===1){const soon=tgSoon(e);for(const[x,y]of tgHitTiles(g))soon.add(x+','+y);const outs=[[P.x,P.y],...DIR4.map(([a,b])=>[P.x+a,P.y+b])].filter(([x,y])=>walk(x,y)&&!(enemyAt(x,y)&&!(x===P.x&&y===P.y)));if(outs.every(([x,y])=>soon.has(x+','+y)))g.t=2;}
 g.max=g.t;g.step=0;g.aim=tgHitTiles(g).some(([x,y])=>x===P.x&&y===P.y);e.tg=g;e.tgLast=e.tc;
 ft(e.x,e.y,g.label,'#ffb070');sfx('trap');if(!e.alertT||e.alertT<=0)e.alertT=1.2;
 return true;}
function tgResolve(e){const g=e.tg;const B=BAL.tg,mul=(B.mul||{})[g.mul]||1;
 const tiles=tgHitTiles(g),onMe=tiles.some(([x,y])=>x===P.x&&y===P.y);if(g.aim&&!onMe)hidOnDodge();
 const lunge=()=>{e.lunge={dx:Math.sign(P.x-e.x),dy:Math.sign(P.y-e.y),t:0};};
 const dmgP=(m=mul)=>{fxDelay=.08;const dl=hurtPlayer(enemyDmg(e,m),e);onEnemyHit(e,dl);fxDelay=0;return dl;};
 const hitFoes=m=>{if(!g.ff)return;for(const[x,y]of tiles){const t=enemyAt(x,y);if(t&&t!==e&&!t.dead){const dd=Math.max(1,Math.round(enemyDmg(e,m)*B.ffMul));dmgEnemy(t,dd,'#ffb070');}}};
 for(const[x,y]of tiles){burst(x,y,g.fx==='chill'?'#bfefff':g.fx==='gas'||g.fx==='web'?'#7be36a':'#ff7a4a',5,2,.6);}
 switch(g.fx){
  case'leap':{lunge();if(onMe)dmgP();let last=null;for(const[x,y]of g.tiles){if(x===P.x&&y===P.y)break;if(enemyAt(x,y))break;last=[x,y];}if(last){e.x=last[0];e.y=last[1];}break;}
  case'steal':{lunge();if(onMe){const k=P.pot.hp>0?'hp':P.pot.mp>0?'mp':null;if(k){P.pot[k]--;e.stolen.push(k);ft(P.x,P.y,'물약 도난!','#ffd23a',true);log(`${e.name}이(가) ${k==='hp'?'회복약':'마나약'}을 낚아챘다!`,'warn');}else dmgP();}else ft(e.x,e.y,'빗나감','#c9c2d6');break;}
  case'shot':{e.anim={kind:'bow',ang:Math.atan2(g.dir[1],g.dir[0]),t:0,dur:.3};const end=g.tiles[g.tiles.length-1];proj(e.x,e.y,end[0],end[1],'arrow',.18,.1);if(onMe)dmgP();else ft(e.x,e.y,'빗나감','#c9c2d6');break;}
  case'drain':{lunge();if(onMe){const dl=dmgP();if(dl>0){const h=Math.round(dl*B.batDrain);e.hp=Math.min(e.maxHp,e.hp+h);ft(e.x,e.y,'+'+h,'#ff4d6a');}}else ft(e.x,e.y,'빗나감','#c9c2d6');break;}
  case'web':{const[x,y]=tiles[0];if(onMe){dmgP();log('독성 거미줄에 걸렸다! 1걸음 움직일 수 없다','warn');if(!(P.skipImm>0))P.skip=Math.min(1,(P.skip||0)+1);addPSt('poison',B.webPoison);}else if(!trapAt(x,y)&&!enemyAt(x,y))traps.push({x,y,type:'web',hidden:false,cd:0,hot:false,fx:0});break;}
  case'gas':{for(const[x,y]of tiles)if(!haz.has(idx(x,y)))haz.set(idx(x,y),{type:'gas',life:B.gasLife});if(onMe)addPSt('poison',2);log(`${e.name}의 부패 의식 — 독가스가 퍼진다`,'warn');sfx('poison');break;}
  case'phase':{const[x,y]=tiles[0];if(!occ(x,y,e)){burst(e.x,e.y,'#3a2c4a',10,2);e.x=x;e.y=y;burst(x,y,'#3a2c4a',10,2);}if(Math.abs(e.x-P.x)+Math.abs(e.y-P.y)===1){lunge();dmgP();}break;}
  case'burn':{const[x,y]=tiles[0];proj(e.x,e.y,x,y,'efire',.14,0);if(onMe){dmgP();addPSt('burn',2);}g.step=(g.step||0)+1;if(g.step<g.tiles.length){g.t=1;return;}break;}
  case'wall':{for(const[x,y]of tiles)haz.set(idx(x,y),{type:'fire',life:B.wallLife});if(onMe){dmgP();addPSt('burn',3);}sfx('fire');break;}
  case'chill':{ring(e.x,e.y,2.5,'#bfefff');if(onMe){dmgP();addPSt('chill',2);}sfx('ice');break;}
  case'dive':{const[cx,cy]=g.core;const core=cx===P.x&&cy===P.y;shake=Math.max(shake,.8);sfx('heavy');if(core)dmgP(mul);else if(onMe)dmgP(mul*.5);hitFoes(mul*.5);if(!occ(cx,cy,e)){e.x=cx;e.y=cy;}else{const n=DIR4.map(([a,b])=>[cx+a,cy+b]).find(([a,b])=>!occ(a,b,e));if(n){e.x=n[0];e.y=n[1];}}break;}
  case'stun':{shake=Math.max(shake,1);sfx('heavy');if(onMe){dmgP();if(!(P.skipImm>0)){P.skip=Math.min(1,(P.skip||0)+1);ft(P.x,P.y,'휘청','#c8a46a');}}hitFoes(mul);break;}
  default:{lunge();if(g.kind===TGK.AREA){ring(e.x,e.y,1.6,'#ff7a4a');shake=Math.max(shake,.5);}if(onMe)dmgP();else ft(e.x,e.y,'빗나감','#c9c2d6');hitFoes(mul);}}
 e.tg=null;}
/* 기절·빙결 시 예고 취소 */
function tgCancel(e){if(e&&e.tg){e.tg=null;ft(e.x,e.y,'끊김','#a6e6ff');}}
/* 그리기: 직선 빗금, 범위 점선, 착지 원, 순서 숫자. 마지막 걸음일수록 진하게 */
function drawTG(T,sp){for(const e of enemies){if(e.dead||!e.tg)continue;const g=e.tg,last=g.t<=1,a=last?.30+.12*Math.sin(T*8):.14;
 const col=g.fx==='chill'?[150,220,255]:g.fx==='gas'||g.fx==='web'?[120,230,110]:[255,80,50];
 g.tiles.forEach(([x,y],i)=>{if(!seen[idx(x,y)])return;const[px,py]=sp(x,y);
  if(g.kind===TGK.ORDER&&i<(g.step||0))return;
  ctx.fillStyle=`rgba(${col[0]},${col[1]},${col[2]},${a})`;ctx.fillRect(px,py,TILE,TILE);
  ctx.strokeStyle=`rgba(${col[0]},${col[1]},${col[2]},${last?.95:.6})`;ctx.lineWidth=Math.max(1,K*.7);
  if(g.kind===TGK.LINE){ctx.save();ctx.beginPath();ctx.rect(px,py,TILE,TILE);ctx.clip();for(let s=-TILE;s<TILE;s+=Math.max(4,K*3)){ctx.beginPath();ctx.moveTo(px+s,py+TILE);ctx.lineTo(px+s+TILE,py);ctx.stroke();}ctx.restore();}
  else if(g.kind===TGK.AREA){ctx.setLineDash([K*2,K*2]);ctx.strokeRect(px+K,py+K,TILE-2*K,TILE-2*K);ctx.setLineDash([]);}
  else if(g.kind===TGK.LAND){const core=!g.core||(g.core[0]===x&&g.core[1]===y);ctx.beginPath();ctx.ellipse(px+TILE/2,py+TILE*.55,TILE*(core?.42:.3),TILE*(core?.3:.2),0,0,PI*2);ctx.stroke();if(core){ctx.fillStyle=`rgba(0,0,0,${last?.45:.25})`;ctx.fill();}}
  else if(g.kind===TGK.ORDER){ctx.strokeRect(px+K,py+K,TILE-2*K,TILE-2*K);const n=String(i-(g.step||0)+1),c=pxText(n,'#fff2b0',Math.max(1,Math.round(K*.8)));ctx.drawImage(c,Math.round(px+TILE/2-c.width/2),Math.round(py+TILE/2-c.height/2));}
 });}}
