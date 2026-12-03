"""보스 2페이즈: 50%에서 컷인·패턴 변화"""
import asyncio
from pathlib import Path
from playwright.async_api import async_playwright
URL=(Path(__file__).resolve().parent.parent/'index.html').as_uri()
CLOSE="()=>{const G=window.__abyss;let g=0;while(G.modalOpen&&g++<12){const mk=G.MK;if(mk.num&&mk.num.length)mk.num[0]();else if(mk.esc)mk.esc();else if(mk.enter)mk.enter();}}"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();errs=[]
        for vp,t,d in [({'width':1600,'height':900},'pc',1),({'width':390,'height':760},'mob',2)]:
            pg=await b.new_page(viewport=vp,device_scale_factor=d);pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto(URL);await pg.wait_for_timeout(400)
            await pg.evaluate("performance.now=(()=>{let t=0;return()=>(t+=1000)})()")
            await pg.keyboard.press('Enter');await pg.wait_for_timeout(300);await pg.evaluate(CLOSE)
            for f in [25,40]:
                await pg.evaluate(CLOSE)
                r=await pg.evaluate(f"""()=>{{const G=window.__abyss;G.setFloor({f});G.P.lvHp=3000;G.P.hp=3045;const d=G.bossDoors[0];const P=G.P;P.x=P.dx=d.x+(d.x-d.ix);P.y=P.dy=d.y+(d.y-d.iy);G.openBossDoor();return 1}}""")
                await pg.wait_for_timeout(1200);await pg.evaluate("()=>window.__abyss.closeBossIntro&&window.__abyss.closeBossIntro()");await pg.evaluate(CLOSE)
                r=await pg.evaluate("""()=>{const G=window.__abyss;const b=G.enemies.find(e=>e.boss);const atk0=b.atk;b.alert=true;b.hp=Math.round(b.maxHp*.52);G.P.lvAtk=0;
                   G.dmgE(b,Math.round(b.maxHp*.03));return {ph2:b.ph2,atk0,atk:b.atk,hp:b.hp,max:b.maxHp,name:b.name}}""")
                await pg.wait_for_timeout(700);await pg.screenshot(path=f'/tmp/p2_{t}_{f}.png')
                print(t,f,r)
                await pg.wait_for_timeout(1600)
                r=await pg.evaluate("""()=>{const G=window.__abyss;let n0=G.enemies.length;for(let i=0;i<8;i++){let g=0;while(G.modalOpen&&g++<9){const mk=G.MK;if(mk.esc)mk.esc();else if(mk.enter)mk.enter();}G.waitTurn();}return {enemies:G.enemies.length,n0,modal:G.modalOpen}}""")
                print(t,f,'after 8 turns',r)
        print('ERR',errs);await b.close()
asyncio.run(main())
