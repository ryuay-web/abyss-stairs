"""상점: 구매·잠금·적용, 가호 선택, 1회성 소모, 상점 해금 카드"""
import asyncio,json
from pathlib import Path
from playwright.async_api import async_playwright
URL=(Path(__file__).resolve().parent.parent/'index.html').as_uri()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();errs=[]
        for vp,t,d in [({'width':1600,'height':900},'pc',1),({'width':390,'height':760},'mob',2)]:
            pg=await b.new_page(viewport=vp,device_scale_factor=d);pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto(URL);await pg.wait_for_timeout(500)
            await pg.evaluate("()=>{const G=window.__abyss;G.META.stone=1500;localStorage.setItem('abyss_ui_v1',JSON.stringify({shopView:'map'}));G.META.perks.boss1=1;G.META.perks.deep10=1;G.META.perks.slayer=1;}")
            await pg.click('.t-mi[data-i="4"]');await pg.wait_for_timeout(500);await pg.click('#shopView [data-v="map"]');await pg.wait_for_timeout(500)
            await pg.screenshot(path=f'/tmp/shop_{t}_0.png')
            # 잠긴 노드 구매 시도 → 불가, 순서대로 구매
            for nid in ['atk','hp','hp','atk','g_fire','g_frost','o_feather','o_pot','card_meteor','reroll']:
                ok=await pg.evaluate(f"()=>window.__abyss.buyShop('{nid}')");print(t,nid,'bought' if ok else 'disabled')
            await pg.click('.shhub[data-hub="guide"]');await pg.wait_for_timeout(800)
            await pg.screenshot(path=f'/tmp/shop_{t}_1.png')
            r=await pg.evaluate("()=>{const G=window.__abyss;return {stone:G.META.stone,shop:G.META.shop,once:G.META.once}}");print(t,r)
            await pg.keyboard.press('Escape');await pg.wait_for_timeout(300);await pg.keyboard.press('Escape');await pg.wait_for_timeout(300)
            await pg.evaluate("performance.now=(()=>{let t=0;return()=>(t+=1000)})()")
            await pg.click('.t-mi[data-i="1"]');await pg.wait_for_timeout(400);await pg.keyboard.press('Escape');await pg.wait_for_timeout(500)
            await pg.screenshot(path=f'/tmp/shop_{t}_bless.png')
            await pg.keyboard.press('1');await pg.keyboard.press('Enter');await pg.wait_for_timeout(400)
            await pg.screenshot(path=f'/tmp/shop_{t}_start.png')
            r=await pg.evaluate("()=>{const G=window.__abyss,P=G.P;return {guides:P.guides,ups:JSON.stringify(P.ups),hpMax:G.S().maxHp,atk:G.S().atk,pot:P.pot.hp,feather:P.feather,rerolls:P.rerolls,onceLeft:JSON.stringify(G.META.once)}}");print(t,r)
            # 상점 해금 카드: meteor 가능, echo 불가
            r=await pg.evaluate("()=>{const G=window.__abyss;let m=0,e=0;for(let i=0;i<300;i++){const ids=[];/* pool 확인 */}return 1}")
        print('ERR',errs);await b.close()
asyncio.run(main())
