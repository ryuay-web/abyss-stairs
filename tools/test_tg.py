"""몬스터 공격 예고 16종: 예고 생성 → 1걸음 이상 뒤 실행(제자리면 피해) 검증
사용: python3 tools/test_tg.py
"""
import asyncio,http.server,threading,functools,json,sys
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=str(Path(__file__).resolve().parent.parent)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
URL=f'http://127.0.0.1:{srv.server_port}/index.html'
CLOSE="()=>{const G=window.__abyss;let g=0;while(G.modalOpen&&g++<12){const mk=G.MK;if(mk.num&&mk.num.length)mk.num[0]();else if(mk.esc)mk.esc();else if(mk.enter)mk.enter();}}"
SETUP=r"""([type,ox,oy])=>{const G=window.__abyss;G.enemies.length=0;const r=rooms.reduce((a,b)=>a.w*a.h>b.w*b.h?a:b);
 const P=G.P;P.x=P.dx=r.cx;P.y=P.dy=r.cy;P.permHp=9000;P.hp=S().maxHp;P.skip=0;P.pot.hp=3;
 const e=makeEnemy(type,r.cx+ox,r.cy+oy);e.alert=true;e.dormant=false;e.tc=50;if(type==='slime')e.hp=Math.round(e.maxHp*.5);G.enemies.push(e);computeFOV();return [r.w,r.h,walk(r.cx+ox,r.cy+oy)];}"""
CASES=[('rat',3,0),('slime',1,0),('bat',2,1),('thief',3,0),('skel',1,0),('archer',4,0),('spider',3,0),('mimic',1,0),('healer',3,1),('wraith',4,0),('orc',1,0),('imp',3,1),('shaman',3,0),('wisp',2,0),('gargoyle',3,0),('golem',3,0)]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();errs=[]
        ctx=await b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True,device_scale_factor=2)
        pg=await ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(URL);await pg.wait_for_timeout(400)
        await pg.evaluate("()=>{localStorage.clear();}");await pg.reload();await pg.wait_for_timeout(400)
        await pg.evaluate("()=>titleAct(1)");await pg.wait_for_timeout(1800);await pg.evaluate(CLOSE)
        await pg.evaluate("()=>{const G=window.__abyss;G.setFloor(9);}");await pg.wait_for_timeout(1600);await pg.evaluate(CLOSE)
        fails=[]
        for t,ox,oy in CASES:
            ok=await pg.evaluate(SETUP,[t,ox,oy])
            # 매 걸음 정확하게: performance.now 우회 없이 canAct 대기
            await pg.wait_for_timeout(120);await pg.evaluate("()=>{lastAct=0;window.__abyss.waitTurn();}")
            tg=await pg.evaluate("()=>{const e=window.__abyss.enemies[0];return e&&e.tg?{k:e.tg.kind,n:e.tg.tiles.length,t:e.tg.t,l:e.tg.label}:null}")
            await pg.wait_for_timeout(500);await pg.screenshot(path=f'/tmp/tg_{t}.png')
            hp0=await pg.evaluate("()=>window.__abyss.P.hp")
            for i in range(3):
                await pg.wait_for_timeout(120);await pg.evaluate("()=>{lastAct=0;window.__abyss.waitTurn();}")
            hp1=await pg.evaluate("()=>window.__abyss.P.hp")
            lg=await pg.evaluate("()=>document.getElementById('log').innerText.split('\\n').slice(-2).join(' | ')")
            print(f'{t:9s} room{ok} tg={tg} dmg={hp0-hp1} | {lg[:80]}',flush=True)
            if not tg or tg['t']<1: fails.append(t)
        print('ERR',errs);await b.close()
        print('RESULT','PASS' if not fails and not errs else f'FAIL {fails}')
        if fails or errs: sys.exit(1)
    srv.shutdown()
asyncio.run(main())
