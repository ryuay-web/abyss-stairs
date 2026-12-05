"""자동 플레이 봇 — 밸런스 통계
사용: python3 tools/bot.py [판수=6]
전략 focus: 가장 많이 가진 계열 카드 우선 / random: 무작위 선택
"""
import asyncio,sys,json,statistics
from pathlib import Path
from playwright.async_api import async_playwright
URL=(Path(__file__).resolve().parent.parent/'index.html').as_uri()
BOT=r"""(args)=>{const [strategy,n]=args;const G=window.__abyss;let out=null;
for(let k=0;k<n;k++){
 if(G.dead){out='dead';break;}
 const P=G.P,S=G.S();
 if(G.modalOpen){const bi=document.getElementById('bossIntro');if(bi.classList.contains('on')){G.closeBossIntro();continue;}
  const picks=[...document.querySelectorAll('#mbox .pick[data-id]')].map(b=>b.dataset.id);const MK=G.MK;
  if(picks.length&&MK.num){let i=Math.floor(Math.random()*picks.length);
   if(strategy==='focus'){let best=-1;picks.forEach((id,j)=>{const ss=G.CARD_SCH[id]||[];const sc=ss.length?Math.max(...ss.map(x=>G.rc(x))):0;const v=sc*10+(G.SK[id]&&!P.skills.includes(id)&&P.skills.length<4?25:0)+Math.random();if(v>best){best=v;i=j;}});}
   MK.num[i]();}
  else if(document.querySelector('#mbox [data-s]')&&MK.esc)MK.esc();
  else if(MK.enter)MK.enter();else if(MK.esc)MK.esc();else break;continue;}
 const t0=G.turn;
 /* 예고 피하기: 지금 칸이 보스 예고·곧 터질 몬스터 예고 안이면 안전한 옆 칸으로 (사람처럼) */
 {const dz=new Set([...tele.map(t=>t.x+','+t.y),...tgSoon()]);if(dz.has(P.x+','+P.y)){const ok=[[1,0],[-1,0],[0,1],[0,-1]].filter(([a,b])=>{const x=P.x+a,y=P.y+b;return walk(x,y)&&!enemyAt(x,y)&&!dz.has(x+','+y)&&!haz.has(idx(x,y));});if(ok.length){const[a,b]=ok[0];G.tryMove(a,b);if(G.turn!==t0)continue;}}}
 let foes=G.visFoes();
 /* 도망치는 적(도둑 등)을 30걸음 넘게 쫓으면 60걸음 동안 붙은 적만 상대 */
 if((window.__ign||0)>G.turn)foes=foes.filter(e=>Math.abs(e.x-P.x)+Math.abs(e.y-P.y)<=1);
 if(P.hp<S.maxHp*.35&&P.pot.hp>0){G.usePot('hp');if(G.turn!==t0)continue;}
 if(P.mp<10&&P.pot.mp>0&&foes.length){G.usePot('mp');if(G.turn!==t0)continue;}
 if(foes.length){const adj=foes.find(e=>Math.abs(e.x-P.x)+Math.abs(e.y-P.y)===1);
  let cast=false;for(let i=0;i<P.skills.length&&!cast;i++){const id=P.skills[i];if((P.cds[id]||0)>0||P.mp<G.skCost(id))continue;if(id==='guard'&&P.shield>S.maxHp*.3)continue;if(id==='prayer'&&P.hp>S.maxHp*.6)continue;G.castSkill(i);if(G.turn!==t0)cast=true;}
  if(cast)continue;
  if(adj){window.__ch=0;G.tryMove(adj.x-P.x,adj.y-P.y);if(G.turn!==t0)continue;}
  else if(G.turn!==window.__ct){window.__ct=G.turn;window.__ch=(window.__ch||0)+1;if(window.__ch>30){window.__ch=0;window.__ign=G.turn+60;}}
  G.shoot();if(G.turn!==t0)continue;
  const e=foes.sort((a,b)=>Math.abs(a.x-P.x)+Math.abs(a.y-P.y)-Math.abs(b.x-P.x)-Math.abs(b.y-P.y))[0];
  const d=G.nextStep((x,y)=>Math.abs(x-e.x)+Math.abs(y-e.y)===1)||G.nextStepLoose((x,y)=>Math.abs(x-e.x)+Math.abs(y-e.y)===1,true);if(d){G.tryMove(d[0],d[1]);if(G.turn!==t0)continue;}
  if(G.turn>4000){out='cap';break;}
  /* 닿을 수 없는 적이면 탐색을 계속 */if(!d&&(G.turn%3)){}else{G.waitTurn();continue;}}
 if(P.x===G.stairs.x&&P.y===G.stairs.y&&!G.stairsLocked){G.descend();continue;}
 if(G.adjDoor()&&G.bossState==='closed'){G.openBossDoor();continue;}
 let d=G.nextStep((x,y)=>G.isFront(x,y)||G.items.some(i=>i.x===x&&i.y===y&&i.kind!=='weapon'&&i.kind!=='spring'&&!(i.x===P.x&&i.y===P.y)));
 if(!d&&!G.stairsLocked)d=G.nextStep((x,y)=>x===G.stairs.x&&y===G.stairs.y);
 if(!d&&G.bossState==='closed')d=G.nextStep((x,y)=>G.bossDoors.some(o=>Math.abs(o.x-x)+Math.abs(o.y-y)===1));
 if(!d&&G.bossState==='sealed'){const b=G.enemies.find(e=>e.boss&&!e.dead);if(b)d=G.nextStep((x,y)=>Math.abs(x-b.x)+Math.abs(y-b.y)===1);}
 /* 게임 자동 탐색처럼: 드러난 함정·지형이 막으면 지나가는 경로 */
 if(!d)d=G.nextStepLoose((x,y)=>G.isFront(x,y),true);
 if(!d&&!G.stairsLocked)d=G.nextStepLoose((x,y)=>x===G.stairs.x&&y===G.stairs.y,true)||G.nextStepLoose((x,y)=>x===G.stairs.x&&y===G.stairs.y);
 if(!d&&G.bossState==='closed')d=G.nextStepLoose((x,y)=>G.bossDoors.some(o=>Math.abs(o.x-x)+Math.abs(o.y-y)===1),true);
 if(d)G.tryMove(d[0],d[1]);else G.waitTurn();
 if(G.turn===t0)G.waitTurn();
 if(G.turn>4000){out='cap';break;}
}
const P=G.P;return {out,floor:G.floor,turn:G.turn,lv:P.lv,job:G.jobName(),hjob:P.hjob,res:JSON.stringify(P.res),dead:G.dead};}"""
async def run(b,strategy):
    pg=await b.new_page(viewport={'width':1200,'height':800});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(URL);await pg.wait_for_timeout(400)
    await pg.evaluate("()=>{localStorage.clear();performance.now=(()=>{let t=0;return()=>(t+=1000)})();}")
    await pg.keyboard.press('Enter');await pg.wait_for_timeout(150)
    r=None
    for _ in range(400):
        r=await pg.evaluate(BOT,[strategy,60])
        if r['out'] in('dead','cap'):break
        await pg.wait_for_timeout(5)
    await pg.close();r['errs']=errs[:3];return r
async def main():
    N=int(sys.argv[1]) if len(sys.argv)>1 else 6
    async with async_playwright() as p:
        b=await p.chromium.launch();res={}
        for strat in ['focus','random']:
            rs=[await run(b,strat) for _ in range(N)]
            res[strat]=rs
            fl=[r['floor'] for r in rs]
            print(strat,'floors',fl,'median',statistics.median(fl))
            for r in rs:print('  ',r['floor'],'lv',r['lv'],r['out'],r['turn'],r['job'],r['res'],r['errs'] or '')
        await b.close()
if __name__=='__main__':asyncio.run(main())
