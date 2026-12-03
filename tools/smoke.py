"""Headless smoke test: load index.html, start run, play random turns, report console errors."""
import asyncio,sys,json,random
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path(__file__).resolve().parent.parent
URL=(ROOT/"index.html").as_uri()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();errs=[]
        pg=await b.new_page(viewport={'width':1600,'height':900})
        pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'fonts' not in m.text else None)
        await pg.goto(URL);await pg.wait_for_timeout(700)
        if not await pg.evaluate("typeof window.__abyss==='object'"):
            print('maxFloor 0 ERR', ['게임 초기화 실패: window.__abyss 없음']+errs);await b.close();return
        await pg.evaluate("performance.now=(()=>{let t=0;return()=>(t+=1000)})()")
        await pg.keyboard.press('Enter');await pg.wait_for_timeout(200);await pg.keyboard.press('1');await pg.wait_for_timeout(200)
        keys=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','1','2','3',' ','f','q','e','Enter']
        maxf=1
        for i in range(int(sys.argv[1]) if len(sys.argv)>1 else 600):
            st=await pg.evaluate("()=>{const G=window.__abyss;return {m:G.modalOpen,d:G.dead,f:G.floor}}")
            maxf=max(maxf,st['f'])
            if st['d']:
                await pg.wait_for_timeout(1100);await pg.keyboard.press('Enter');continue
            if st['m']:
                await pg.keyboard.press(random.choice(['1','2','3','Enter','Escape']));continue
            if i%120==119: await pg.evaluate("f=>{const G=window.__abyss;G.P.lvHp+=40;G.P.hp+=40;G.setFloor(f)}",random.randint(2,40))
            await pg.keyboard.press(random.choice(keys))
        await pg.screenshot(path='/tmp/smoke.png')
        print('maxFloor',maxf,'ERR',errs[:10]);await b.close()
asyncio.run(main())
