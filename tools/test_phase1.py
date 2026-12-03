"""저장·이어하기, 탭 이동, 자동 탐색 검증"""
import asyncio,json
from pathlib import Path
from playwright.async_api import async_playwright
URL=(Path(__file__).resolve().parent.parent/'index.html').as_uri()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();ctx=await b.new_context(viewport={'width':1600,'height':900});errs=[]
        pg=await ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(URL);await pg.wait_for_timeout(600)
        await pg.keyboard.press('Enter');await pg.wait_for_timeout(200);await pg.keyboard.press('1');await pg.wait_for_timeout(200)
        # 적 제거 후 자동 탐색
        await pg.evaluate("()=>{const G=window.__abyss;for(const e of G.enemies)e.hp=0,e.dead=true;G.enemies.length=0;}")
        await pg.keyboard.press('x')
        for i in range(60):
            await pg.wait_for_timeout(250)
            st=await pg.evaluate("()=>{const G=window.__abyss;return {t:!!G.travel,m:G.modalOpen,x:G.P.x,y:G.P.y,s:G.stairs}}")
            if st['m']: await pg.keyboard.press('1')
            elif not st['t']: break
        print('explore end',st)
        await pg.screenshot(path='/tmp/p1_explore.png')
        before=await pg.evaluate("()=>{const G=window.__abyss;G.saveGame();return {x:G.P.x,y:G.P.y,f:G.floor,ups:JSON.stringify(G.P.ups),hp:G.P.hp,items:G.items.length}}")
        await pg.reload();await pg.wait_for_timeout(600)
        await pg.screenshot(path='/tmp/p1_title.png')
        await pg.keyboard.press('Enter');await pg.wait_for_timeout(400)
        after=await pg.evaluate("()=>{const G=window.__abyss;return {x:G.P.x,y:G.P.y,f:G.floor,ups:JSON.stringify(G.P.ups),hp:G.P.hp,items:G.items.length}}")
        print('save==load',before==after,before,after)
        # 탭 이동: 본 적 있는 먼 칸
        r=await pg.evaluate("""()=>{const G=window.__abyss;const P=G.P;let best=null;for(let y=0;y<40;y++)for(let x=0;x<56;x++){if(G.walk(x,y)&&Math.abs(x-P.x)+Math.abs(y-P.y)>6&&Math.abs(x-P.x)+Math.abs(y-P.y)<12){best=[x,y];}}G.startTravel('go',best[0],best[1]);return best}""")
        await pg.wait_for_timeout(2500)
        pos=await pg.evaluate("()=>[window.__abyss.P.x,window.__abyss.P.y,!!window.__abyss.travel]")
        print('go',r,pos)
        # 모바일
        pg2=await b.new_page(viewport={'width':390,'height':760},device_scale_factor=2);pg2.on('pageerror',lambda e:errs.append(str(e)))
        await pg2.goto(URL);await pg2.wait_for_timeout(600);await pg2.screenshot(path='/tmp/p1_mob_title.png')
        await pg2.keyboard.press('Enter');await pg2.wait_for_timeout(500);await pg2.screenshot(path='/tmp/p1_mob_play.png')
        print('ERR',errs);await b.close()
asyncio.run(main())
