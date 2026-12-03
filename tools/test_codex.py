"""도감 화면 탭별 스크린샷"""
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
            await pg.evaluate("()=>{const M=window.__abyss.META;Object.assign(M.found,{job_fire_1:1,job_fire_2:1,job_fire_3:1,job_fire_4:1,job_steel_1:1,job_steel_2:1,job_wind_1:1,job_frost_1:1,hj_elemlord:1,'mon_B:lord':1,boss_lord2:1,mon_rat:1,mon_skel:1,mon_bat:1,sch_void:1});M.perks.boss1=1;M.perks.deep10=1;M.perks.slayer=1;M.runs=4;}")
            await pg.click('.t-mi[data-i="2"]');await pg.wait_for_timeout(900);await pg.screenshot(path=f'/tmp/cx_{t}_school.png')
            await pg.click('.cxn[data-k="steel"]');await pg.wait_for_timeout(600);await pg.screenshot(path=f'/tmp/cx_{t}_steel.png')
            for tab in ['hidden','perk','mon','rec']:
                await pg.click(f'#cxTabs [data-t="{tab}"]');await pg.wait_for_timeout(700);await pg.screenshot(path=f'/tmp/cx_{t}_{tab}.png')
            await pg.click('#cxClose');await pg.wait_for_timeout(300)
            print(t,'title back',await pg.evaluate("window.__abyss.titleOn()"))
        print('ERR',errs);await b.close()
asyncio.run(main())
