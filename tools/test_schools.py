"""계열 공명·직업·히든·신규 스킬 검증"""
import asyncio,json
from pathlib import Path
from playwright.async_api import async_playwright
URL=(Path(__file__).resolve().parent.parent/'index.html').as_uri()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();errs=[]
        pg=await b.new_page(viewport={'width':1600,'height':900});pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(URL);await pg.wait_for_timeout(600)
        await pg.evaluate("performance.now=(()=>{let t=0;return()=>(t+=1000)})()")
        await pg.keyboard.press('Enter');await pg.wait_for_timeout(200);await pg.keyboard.press('1');await pg.wait_for_timeout(200)
        r=await pg.evaluate("""()=>{const G=window.__abyss,P=G.P;const out={};
          const take=(id,n=1)=>{for(let i=0;i<n;i++)G.applyCard(id);};
          take('stone',4);take('tremor',3);out.earth=[G.jobName(),G.rt('earth'),G.S().def];
          take('def',3);take('thorns',1);out.fortress=[P.hjob,G.jobName()];
          take('evade',4);out.evade=G.S().evade;
          take('mind',2);take('manaflow',2);take('crit',3);take('luck',1);out.hid=JSON.stringify(P.hid);
          return out;}""")
        print(r)
        # 모든 신규 스킬 시전
        r=await pg.evaluate("""()=>{const G=window.__abyss;G.setFloor(12);const P=G.P;P.lvHp=900;P.hp=945;P.lvAtk=10;
          const res={};for(const id of['quake','gust','cyclone','prayer','smite','bloodrite','voidrift','chaosbolt']){
            P.skills=[id];P.ups[id]=3;P.cds={};P.mp=99;P.hp=500;
            // 적 2마리를 근처에 배치
            const es=G.enemies.filter(e=>!e.dead).slice(0,3);es.forEach((e,i)=>{const p=[[P.x+1,P.y],[P.x+2,P.y],[P.x,P.y+1]][i];if(G.walk(p[0],p[1])){e.x=e.dx=p[0];e.y=e.dy=p[1];e.dormant=false;e.alert=true;}});
            let g=0;while(G.modalOpen&&g++<9){const mk=G.MK;if(mk.num)mk.num[0]();else if(mk.esc)mk.esc();else if(mk.enter)mk.enter();}G.pending.length=0;G.updateUI();const hp0=es.map(e=>e.hp);const mp0=P.mp;G.castSkill(0);res[id]={mp:mp0-P.mp,dmg:es.map((e,i)=>hp0[i]-e.hp).join(',')};}
          return res;}""")
        print(json.dumps(r,ensure_ascii=False))
        await pg.wait_for_timeout(500)
        await pg.evaluate("()=>{const G=window.__abyss;G.updateUI()}")
        await pg.screenshot(path='/tmp/sch_pc.png')
        el=await pg.query_selector('#side');await el.screenshot(path='/tmp/sch_side.png')
        # 레벨업 카드 화면
        await pg.evaluate("()=>{const G=window.__abyss;G.P.xp=G.P.xpNext-1;}")
        await pg.evaluate("()=>{window.__abyss.pending.push('level');window.__abyss.openNext()}")
        await pg.wait_for_timeout(400);await pg.screenshot(path='/tmp/sch_cards.png')
        print('ERR',errs);await b.close()
asyncio.run(main())
