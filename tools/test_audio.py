"""배경음악·소리 설정: 첫 입력 후 재생, 층 테마·보스 전환, 설정 창(뒤로·Esc), 음량 저장"""
import asyncio, http.server, threading, functools
from pathlib import Path
from playwright.async_api import async_playwright
ROOT = Path(__file__).resolve().parent.parent
CLOSE = "()=>{const G=window.__abyss;let g=0;while(G.modalOpen&&g++<12){const mk=G.MK;if(mk.num&&mk.num.length)mk.num[0]();else if(mk.esc)mk.esc();else if(mk.enter)mk.enter();}}"


def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    h = functools.partial(Q, directory=str(ROOT))
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s


async def main():
    srv = serve()
    url = f'http://127.0.0.1:{srv.server_port}/index.html'
    ok = True
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        errs = []
        for vp, t, d in [({'width': 1600, 'height': 900}, 'pc', 1), ({'width': 390, 'height': 760}, 'mob', 2)]:
            pg = await b.new_page(viewport=vp, device_scale_factor=d)
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
            await pg.goto(url); await pg.wait_for_timeout(500)
            st = await pg.evaluate("window.__abyss.bgmState()")
            print(t, 'before gesture', st); ok &= st['want'] == 'crypt' and not st['cur']
            await pg.mouse.click(5, vp['height'] - 5); await pg.wait_for_timeout(2500)
            st = await pg.evaluate("window.__abyss.bgmState()")
            print(t, 'title', st); ok &= st['cur'] == 'crypt' and not st['el']
            # 설정 창 (메인 → 설정 → Esc → 메인)
            await pg.click('#tCfg'); await pg.wait_for_timeout(300)
            await pg.screenshot(path=f'/tmp/cfg_{t}.png')
            n = await pg.evaluate("document.querySelectorAll('#mbox .cfr').length")
            ok &= n >= 5
            await pg.evaluate("()=>{const r=document.querySelector('#mbox input[data-k=bgm]');r.value=30;r.dispatchEvent(new Event('input'))}")
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(400)
            back = await pg.evaluate("window.__abyss.titleOn()")
            vol = await pg.evaluate("JSON.parse(localStorage.abyss_ui_v1).snd.bgm")
            print(t, 'esc→title', back, 'saved bgm', vol); ok &= back and abs(vol - .3) < 1e-6
            # 런 시작 → 층 테마
            await pg.evaluate("performance.now=(()=>{let t=0;return()=>(t+=1000)})()")
            await pg.evaluate("window.__abyss.titleAct(1)"); await pg.wait_for_timeout(300); await pg.evaluate(CLOSE)
            # 테마는 구간마다 무작위 → 구간 테마를 고정해서 확인 (base 0~3 = 묘지·늪·용암·얼음)
            for f, th, want in [(7, 1, 'swamp'), (12, 2, 'lava'), (17, 3, 'ice'), (2, 0, 'crypt')]:
                await pg.evaluate(f"()=>{{const P=window.__abyss.P;bandAt(3);P.bands[Math.floor(({f}-1)/5)].th={th};window.__abyss.setFloor({f})}}"); await pg.wait_for_timeout(2200)
                st = await pg.evaluate("window.__abyss.bgmState()")
                print(t, 'B', f, st); ok &= st['cur'] == want
            # 보스
            await pg.wait_for_timeout(400); await pg.evaluate(CLOSE)
            await pg.evaluate("""()=>{const G=window.__abyss;G.setFloor(10);const d=G.bossDoors[0],P=G.P;P.x=P.dx=d.x+(d.x-d.ix);P.y=P.dy=d.y+(d.y-d.iy);G.openBossDoor();}""")
            await pg.wait_for_timeout(2200)
            st = await pg.evaluate("window.__abyss.bgmState()")
            print(t, 'boss', st); ok &= st['cur'] == 'boss'
            await pg.evaluate("()=>window.__abyss.closeBossIntro&&window.__abyss.closeBossIntro()"); await pg.evaluate(CLOSE)
            # 게임 안 설정 버튼 + 음소거
            await pg.wait_for_timeout(800); await pg.evaluate(CLOSE)
            await pg.click('#menuBtn' if vp['width']<600 else '#sndBtn');await pg.wait_for_timeout(250)
            if vp['width']<600: await pg.click('.mlist [data-a="cfg"]'); await pg.wait_for_timeout(250)
            ok &= await pg.evaluate("!!document.getElementById('mBack')")
            await pg.click('#mBack'); await pg.wait_for_timeout(350)
            if vp['width']<600: await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
            ok &= not await pg.evaluate("window.__abyss.modalOpen")
            await pg.keyboard.press('m'); await pg.wait_for_timeout(1500)
            st = await pg.evaluate("window.__abyss.bgmState()")
            print(t, 'muted', st); ok &= not st['cur']
            await pg.keyboard.press('m'); await pg.wait_for_timeout(2000)
            st = await pg.evaluate("window.__abyss.bgmState()")
            print(t, 'unmuted', st); ok &= st['cur'] == 'boss'
            await pg.close()
        print('ERR', errs); ok &= not errs
        await b.close()
    srv.shutdown()
    print('PASS' if ok else 'FAIL')

asyncio.run(main())
