"""기록 코드: 기기 A에서 내보내기 → 기기 B에서 불러오기, 손상 코드 거부 검증"""
import asyncio,json
from pathlib import Path
from playwright.async_api import async_playwright
URL=(Path(__file__).resolve().parent.parent/'index.html').as_uri()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();errs=[]
        A=await (await b.new_context(viewport={'width':1600,'height':900})).new_page();A.on('pageerror',lambda e:errs.append(str(e)))
        await A.goto(URL);await A.wait_for_timeout(600)
        await A.evaluate("performance.now=(()=>{let t=0;return()=>(t+=1000)})()")
        await A.keyboard.press('Enter');await A.wait_for_timeout(300);await A.keyboard.press('Escape');await A.wait_for_timeout(500);await A.keyboard.press('1');await A.wait_for_timeout(200)
        await A.evaluate("""()=>{const G=window.__abyss;G.META.perks.boss1=1;G.META.perks.deep10=2;G.META.found.job_fire_2=1;G.META.runs=7;G.setFloor(12);for(let i=0;i<5;i++)G.waitTurn();G.saveGame();}""")
        src=await A.evaluate("()=>{const G=window.__abyss;return {f:G.floor,x:G.P.x,y:G.P.y,ups:JSON.stringify(G.P.ups),hp:G.P.hp}}")
        # 도감 → 내보내기 UI
        await A.keyboard.press('c');await A.wait_for_timeout(300);await A.click('#cxTabs [data-t="rec"]');await A.wait_for_timeout(200);await A.click('#cxEx');await A.wait_for_timeout(500)
        await A.click('#xRun');await A.wait_for_timeout(500)
        code=await A.input_value('#xCode');meta=await A.inner_text('#xMeta')
        await A.screenshot(path='/tmp/x_export_pc.png')
        short=await A.evaluate("()=>window.__abyss.makeCode(false)")
        print('code len (with run)',len(code),'| meta only',len(short),'|',meta)
        # 기기 B
        B=await (await b.new_context(viewport={'width':390,'height':760},device_scale_factor=2)).new_page();B.on('pageerror',lambda e:errs.append(str(e)))
        await B.goto(URL);await B.wait_for_timeout(600)
        await B.evaluate("()=>{const G=window.__abyss;G.META.perks.slayer=5;}")  # B 고유 특전 (합쳐져야 함)
        await B.click('.t-mi[data-i="2"]');await B.wait_for_timeout(400);await B.click('#cxTabs [data-t="rec"]');await B.wait_for_timeout(200);await B.click('#cxIm');await B.wait_for_timeout(300)
        # 손상 코드
        for bad,name in [(code[:-30],'잘림'),(code[:60]+('A' if code[60]!='A' else 'B')+code[61:],'변조'),('hello','엉뚱')]:
            await B.fill('#iCode',bad);await B.wait_for_timeout(300);print(name,'→',await B.inner_text('#iMeta'))
        await B.fill('#iCode',code[:500]+'\n  '+code[500:]);await B.wait_for_timeout(400)  # 줄바꿈 섞여도 통과해야 함
        print('정상 →',await B.inner_text('#iMeta'))
        await B.screenshot(path='/tmp/x_import_mob.png')
        await B.click('#iGo');await B.wait_for_timeout(600)
        r=await B.evaluate("()=>{const G=window.__abyss;return {perks:Object.keys(G.META.perks).sort(),runs:G.META.runs,title:G.titleOn()}}")
        print('B after import',r)
        await B.screenshot(path='/tmp/x_after_mob.png')
        await B.evaluate("performance.now=(()=>{let t=0;return()=>(t+=1000)})()")
        await B.keyboard.press('Enter');await B.wait_for_timeout(500)
        dst=await B.evaluate("()=>{const G=window.__abyss;return {f:G.floor,x:G.P.x,y:G.P.y,ups:JSON.stringify(G.P.ups),hp:G.P.hp}}")
        print('run same',src==dst,src,dst)
        print('ERR',errs);await b.close()
asyncio.run(main())
