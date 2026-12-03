"""화면 확인용 스크린샷 (PC 1600x900, 모바일 390x760) → /tmp/shot_*.png"""
import asyncio
from pathlib import Path
from playwright.async_api import async_playwright
URL=(Path(__file__).resolve().parent.parent/'index.html').as_uri()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();errs=[]
        for vp,t,dsf in [({'width':1600,'height':900},'pc',1),({'width':390,'height':760},'mob',2)]:
            pg=await b.new_page(viewport=vp,device_scale_factor=dsf);pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto(URL);await pg.wait_for_timeout(1500);await pg.screenshot(path=f'/tmp/shot_{t}_title.png')
            await pg.evaluate("performance.now=(()=>{let t=0;return()=>(t+=1000)})()")
            await pg.keyboard.press('Enter');await pg.wait_for_timeout(500);await pg.screenshot(path=f'/tmp/shot_{t}_start.png')
            await pg.keyboard.press('Escape');await pg.wait_for_timeout(400);await pg.keyboard.press('1');await pg.wait_for_timeout(300)
            await pg.evaluate("()=>{const G=window.__abyss;G.setFloor(6);['ember','fireball','ember','crit'].forEach(id=>G.applyCard(id));let g=0;while(G.modalOpen&&g++<9){const mk=G.MK;if(mk.num)mk.num[0]();else if(mk.esc)mk.esc();}G.updateUI();}")
            await pg.wait_for_timeout(600);await pg.screenshot(path=f'/tmp/shot_{t}_play.png')
            await pg.keyboard.press('c');await pg.wait_for_timeout(400);await pg.screenshot(path=f'/tmp/shot_{t}_codex.png')
            await pg.keyboard.press('Escape');await pg.wait_for_timeout(300)
            await pg.evaluate("()=>{const G=window.__abyss;G.saveGame();G.showTitle();}");await pg.wait_for_timeout(900);await pg.screenshot(path=f'/tmp/shot_{t}_title2.png')
            await pg.keyboard.press('ArrowDown');await pg.keyboard.press('Enter');await pg.wait_for_timeout(300);await pg.screenshot(path=f'/tmp/shot_{t}_confirm.png')
        print('ERR',errs);await b.close()
asyncio.run(main())
