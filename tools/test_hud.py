"""모바일 HUD: 투명 조이스틱(끌면 반복 이동, 놓으면 멈춤) · 짧게 누르면 칸 이동"""
import asyncio
from pathlib import Path
from playwright.async_api import async_playwright
URL=(Path(__file__).resolve().parent.parent/'index.html').as_uri()
CLOSE="()=>{const G=window.__abyss;let g=0;while(G.modalOpen&&g++<20){const mk=G.MK;if(mk.num&&mk.num.length)mk.num[0]();else if(mk.esc)mk.esc();else if(mk.enter)mk.enter();else break;}}"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();ctx=await b.new_context(viewport={'width':390,'height':760},device_scale_factor=2,has_touch=True,is_mobile=True)
        pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(URL);await pg.wait_for_timeout(1200);await pg.keyboard.press('Enter');await pg.wait_for_timeout(900)
        for _ in range(5):
            await pg.evaluate(CLOSE);await pg.wait_for_timeout(300)
        await pg.evaluate("()=>{const G=window.__abyss;enemies.length=0;G.P.hp=999;}")
        # 걸을 수 있는 방향 찾기
        d=await pg.evaluate("()=>{const P=window.__abyss.P;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){let n=0;while(n<4&&walk(P.x+a*(n+1),P.y+b*(n+1)))n++;if(n>=3)return[a,b,n];}return[1,0,0]}")
        p0=await pg.evaluate("()=>[window.__abyss.P.x,window.__abyss.P.y]")
        cx,cy=195,330
        async def ev(t,x,y): await pg.evaluate("([t,x,y])=>{const e=new PointerEvent(t,{pointerId:7,pointerType:'touch',clientX:x,clientY:y,bubbles:true,isPrimary:true});(t==='pointerdown'?document.getElementById('cv'):document.getElementById('cv')).dispatchEvent(e);}",[t,x,y])
        await ev('pointerdown',cx,cy);await pg.wait_for_timeout(60)
        vis=await pg.evaluate("()=>getComputedStyle(document.getElementById('joy')).opacity")
        for i in range(1,6):
            await ev('pointermove',cx+d[0]*i*9,cy+d[1]*i*9);await pg.wait_for_timeout(16)
        await pg.wait_for_timeout(450)
        act=await pg.evaluate("()=>document.getElementById('joy').className")
        await pg.screenshot(path='/tmp/hud_joy.png')
        await ev('pointerup',cx+d[0]*45,cy+d[1]*45);await pg.wait_for_timeout(300)
        p1=await pg.evaluate("()=>[window.__abyss.P.x,window.__abyss.P.y]")
        moved=abs(p1[0]-p0[0])+abs(p1[1]-p0[1])
        # 놓은 뒤 더 움직이지 않음
        await pg.wait_for_timeout(500);p2=await pg.evaluate("()=>[window.__abyss.P.x,window.__abyss.P.y]")
        # 짧게 누르기 = 칸 이동/대기 (턴 증가)
        t0=await pg.evaluate("()=>window.__abyss.turn")
        await ev('pointerdown',cx,cy);await pg.wait_for_timeout(50);await ev('pointerup',cx,cy);await pg.wait_for_timeout(300)
        t1=await pg.evaluate("()=>window.__abyss.turn")
        print({'dir':d,'opacityAtDown':vis,'cls':act,'moved':moved,'stopped':p1==p2,'tapTurn':t1-t0,'err':errs})
        ok=moved>=2 and p1==p2 and t1>t0 and not errs
        print('RESULT','PASS' if ok else 'FAIL')
        await b.close()
asyncio.run(main())

# 보스방: 배율·카메라 고정 · 탭 좌표가 카메라와 맞는지
async def boss():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':760},device_scale_factor=2);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(URL);await pg.wait_for_timeout(1100);await pg.keyboard.press('Enter');await pg.wait_for_timeout(800)
        for _ in range(3):
            await pg.evaluate(CLOSE);await pg.wait_for_timeout(250)
        await pg.evaluate("()=>window.__abyss.setFloor(10)");await pg.wait_for_timeout(1000)
        for _ in range(4):
            await pg.evaluate(CLOSE);await pg.wait_for_timeout(250)
        r=await pg.evaluate("""()=>{const G=window.__abyss,P=G.P;const S0=VIEW.S0;const rm=rooms.find(r=>r.boss);P.x=P.dx=rm.x+2;P.y=P.dy=rm.cy;computeFOV();return [S0,rm.w,rm.h]}""")
        await pg.wait_for_timeout(500)
        v=await pg.evaluate("""()=>{const P=window.__abyss.P;const[cx,cy]=camOf();const rc=cv.getBoundingClientRect();const x=((P.x+.5)*TILE-cx)/DPR+rc.left,y=((P.y+.5)*TILE-cy)/DPR+rc.top;const t=tileAt({clientX:x,clientY:y});
          const rm=VIEW.room;const fits=rm&&rm.w*TILE<=cv.width;return {mode:VIEW.mode,S:VIEW.S,tile:t,me:[P.x,P.y],fits}}""")
        print('boss',r,v,errs)
        ok=v['mode']=='boss' and v['S']<r[0] and v['tile']==v['me'] and v['fits'] and not errs
        print('RESULT','PASS' if ok else 'FAIL');await b.close()
asyncio.run(boss())
