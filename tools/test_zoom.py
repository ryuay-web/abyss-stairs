"""마인드맵 줌: 상점 갈래·도감 계열 포커스"""
import asyncio
from pathlib import Path
from playwright.async_api import async_playwright
URL=(Path(__file__).resolve().parent.parent/'index.html').as_uri()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();errs=[]
        for vp,t,d in [({'width':1600,'height':900},'pc',1),({'width':390,'height':760},'mob',2)]:
            pg=await b.new_page(viewport=vp,device_scale_factor=d);pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto(URL);await pg.wait_for_timeout(400)
            await pg.evaluate("()=>{const M=window.__abyss.META;M.stone=900;M.shop.hp=1;M.shop.b_fire=1;Object.assign(M.found,{job_fire_1:1,job_fire_2:1,job_fire_3:1,job_fire_4:1,job_frost_4:1,job_frost_1:1});}")
            await pg.click('.t-mi[data-i="3"]');await pg.wait_for_timeout(500)
            if await pg.evaluate("document.getElementById('shopScr').classList.contains('list')"):await pg.click('#shopView button[data-v="map"]');await pg.wait_for_timeout(400)
            await pg.click('.shhub[data-hub="bless"]');await pg.wait_for_timeout(800);await pg.screenshot(path=f'/tmp/z_{t}_shop.png')
            await pg.keyboard.press('Escape');await pg.wait_for_timeout(700);await pg.screenshot(path=f'/tmp/z_{t}_shop_out.png')
            await pg.keyboard.press('Escape');await pg.wait_for_timeout(300)
            await pg.click('.t-mi[data-i="2"]');await pg.wait_for_timeout(500)
            await pg.click('.cxn[data-k="frost"]');await pg.wait_for_timeout(900);await pg.screenshot(path=f'/tmp/z_{t}_cx.png')
            await pg.click('.cxj[data-tier="4"]');await pg.wait_for_timeout(700);await pg.screenshot(path=f'/tmp/z_{t}_cx4.png')
            await pg.keyboard.press('Escape');await pg.wait_for_timeout(300);await pg.keyboard.press('Escape');await pg.wait_for_timeout(300)
            print(t,'title',await pg.evaluate("window.__abyss.titleOn()"))
        print('ERR',errs);await b.close()
asyncio.run(main())
