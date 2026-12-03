"""특전·도감·사망 화면 검증"""
import asyncio
from pathlib import Path
from playwright.async_api import async_playwright
URL=(Path(__file__).resolve().parent.parent/'index.html').as_uri()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();errs=[]
        for vp,tag in [({'width':1600,'height':900},'pc'),({'width':390,'height':760},'mob')]:
            ctx=await b.new_context(viewport=vp,device_scale_factor=2 if tag=='mob' else 1);pg=await ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto(URL);await pg.wait_for_timeout(600)
            await pg.evaluate("performance.now=(()=>{let t=0;return()=>(t+=1000)})()")
            await pg.keyboard.press('Enter');await pg.wait_for_timeout(200);await pg.keyboard.press('1');await pg.wait_for_timeout(200)
            r=await pg.evaluate("""()=>{const G=window.__abyss;G.setFloor(5);const d=G.bossDoors[0];const P=G.P;P.x=P.dx=d.x+(d.x-d.ix);P.y=P.dy=d.y+(d.y-d.iy);G.openBossDoor();return G.bossState}""")
            await pg.wait_for_timeout(1500);await pg.keyboard.press('Enter');await pg.wait_for_timeout(300)
            r=await pg.evaluate("""()=>{const G=window.__abyss;const b=G.enemies.find(e=>e.boss);b.hp=1;b.st.burn=3;G.waitTurn();return {dead:b.dead,perks:Object.keys(G.META.perks)}}""")
            print(tag,r)
            await pg.wait_for_timeout(300)
            await pg.evaluate("()=>{const G=window.__abyss;let g=0;while(G.modalOpen&&g++<5){const mk=G.MK;if(mk.esc)mk.esc();else if(mk.num)mk.num[0]();}G.P.hp=1;G.P.pst.burn=5;G.waitTurn();}")
            await pg.wait_for_timeout(1600);await pg.screenshot(path=f'/tmp/perk_{tag}_death.png')
            await pg.click('#codexD');await pg.wait_for_timeout(400);await pg.screenshot(path=f'/tmp/perk_{tag}_codex.png')
            await pg.keyboard.press('Escape');await pg.wait_for_timeout(400)
            await pg.keyboard.press('Enter');await pg.wait_for_timeout(500)
            r=await pg.evaluate("()=>{const G=window.__abyss;return {hp:G.P.pot.hp,shield:G.P.shield,runs:G.META.runs}}")
            print(tag,'new run',r)
            await pg.screenshot(path=f'/tmp/perk_{tag}_start.png')
        print('ERR',errs);await b.close()
asyncio.run(main())
