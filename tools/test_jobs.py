"""직업 승급 보상·각성 스킬 검증"""
import asyncio,json
from pathlib import Path
from playwright.async_api import async_playwright
URL=(Path(__file__).resolve().parent.parent/'index.html').as_uri()
CLOSE="()=>{const G=window.__abyss;let g=0;while(G.modalOpen&&g++<12){const mk=G.MK;if(mk.num&&mk.num.length)mk.num[0]();else if(mk.esc)mk.esc();else if(mk.enter)mk.enter();}}"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();errs=[]
        for vp,t in [({'width':1600,'height':900},'pc'),({'width':390,'height':760},'mob')]:
            pg=await b.new_page(viewport=vp,device_scale_factor=1 if t=='pc' else 2);pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto(URL);await pg.wait_for_timeout(500)
            await pg.evaluate("performance.now=(()=>{let t=0;return()=>(t+=1000)})()")
            await pg.keyboard.press('Enter');await pg.wait_for_timeout(300);await pg.evaluate(CLOSE)
            await pg.evaluate("()=>{const G=window.__abyss;G.setFloor(8);G.P.lvHp=500;G.P.hp=545;G.P.ups={};G.P.skills=[];G.checkJobs(true)}")
            # 화염 카드 7장까지 → I,II,III 승급
            for i,cid in enumerate(['ember','ember','fireball','ember','fireball','ember','ember']):
                await pg.evaluate(f"()=>{{const G=window.__abyss;G.applyCard('{cid}');}}")
                await pg.wait_for_timeout(250)
                st=await pg.evaluate("()=>{const G=window.__abyss;return {job:G.jobName(),modal:G.modalOpen,awk:G.P.awk,promo:!!document.querySelector('.promo')}}")
                if st['promo'] and i==5: await pg.screenshot(path=f'/tmp/job_{t}_promo.png')
                await pg.evaluate(CLOSE);await pg.wait_for_timeout(200)
            r=await pg.evaluate("()=>{const G=window.__abyss;return {job:G.jobName(),awk:G.P.awk,ups:JSON.stringify(G.P.ups)}}")
            print(t,r)
            # 적 배치 후 각성 시전
            r=await pg.evaluate("""()=>{const G=window.__abyss,P=G.P;const es=G.enemies.filter(e=>!e.dead).slice(0,3);es.forEach((e,i)=>{const p=[[P.x+1,P.y],[P.x+2,P.y],[P.x,P.y+1]][i];if(G.walk(p[0],p[1])){e.x=e.dx=p[0];e.y=e.dy=p[1];e.dormant=false;e.alert=true;}});G.updateUI();const h0=es.map(e=>e.hp);G.castAwk();return {cd:P.awkCd,dmg:es.map((e,i)=>h0[i]-e.hp)}}""")
            print(t,'awk cast',r)
            await pg.wait_for_timeout(400);await pg.evaluate(CLOSE);await pg.evaluate("()=>window.__abyss.updateUI()")
            await pg.screenshot(path=f'/tmp/job_{t}_bar.png')
            # 모든 각성 스킬 시전 확인
            r=await pg.evaluate("""()=>{const G=window.__abyss,P=G.P,out={};for(const k in G.AWK){P.awk=k;P.awkCd=0;P.res[k]=8;let g=0;while(G.modalOpen&&g++<9){const mk=G.MK;if(mk.esc)mk.esc();}const es=G.enemies.filter(e=>!e.dead).slice(0,2);es.forEach((e,i)=>{const p=[[P.x+1,P.y],[P.x,P.y+1]][i];if(G.walk(p[0],p[1])){e.x=e.dx=p[0];e.y=e.dy=p[1];e.dormant=false;e.alert=true;}});G.castAwk();out[k]=P.awkCd>0;}return out}""")
            print(t,'all awk',r)
        print('ERR',errs);await b.close()
asyncio.run(main())
