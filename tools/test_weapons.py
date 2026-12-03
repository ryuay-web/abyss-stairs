"""무기 슬롯·스위칭·신규 무기(석궁 장전, 사슬추 2칸) 검증
사용: python3 tools/test_weapons.py
"""
import asyncio,http.server,threading,functools,sys
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=str(Path(__file__).resolve().parent.parent)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
URL=f'http://127.0.0.1:{srv.server_port}/index.html'
CLOSE="()=>{const G=window.__abyss;let g=0;while(G.modalOpen&&g++<12){const mk=G.MK;if(mk.num&&mk.num.length)mk.num[0]();else if(mk.esc)mk.esc();else if(mk.enter)mk.enter();}}"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();fails=[]
        for nm,vp,mob in [('mob',{'width':390,'height':760},True),('pc',{'width':1600,'height':900},False)]:
            ctx=await b.new_context(viewport=vp,has_touch=mob,is_mobile=mob,device_scale_factor=2 if mob else 1)
            pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto(URL);await pg.wait_for_timeout(400);await pg.evaluate("()=>localStorage.clear()");await pg.reload();await pg.wait_for_timeout(400)
            await pg.evaluate("()=>titleAct(1)");await pg.wait_for_timeout(1800);await pg.evaluate(CLOSE)
            await pg.evaluate("()=>{const G=window.__abyss;G.setFloor(6);}");await pg.wait_for_timeout(1500);await pg.evaluate(CLOSE)
            # 원거리 무기 발견 → 비교창
            await pg.evaluate("()=>{const G=window.__abyss;const w=makeWeapon('crossbow',3);items.push({x:G.P.x,y:G.P.y,kind:'weapon',w});showWeapon(items[items.length-1]);}")
            await pg.wait_for_timeout(500);await pg.screenshot(path=f'/tmp/w_{nm}_cmp.png')
            await pg.evaluate("()=>window.__abyss.MK.enter()");await pg.wait_for_timeout(400)
            r=await pg.evaluate("()=>{const P=window.__abyss.P;return {act:P.wAct,m:P.wM&&P.wM.type,r:P.wR&&P.wR.type,w:P.weapon.type}}")
            print(nm,'after equip',r)
            if not(r['m']=='sword' and r['r']=='crossbow' and r['act']=='wM'): fails.append(nm+' equip')
            # 전환 (적 없음 → 무료)
            t0=await pg.evaluate("()=>window.__abyss.turn");await pg.evaluate("()=>{lastAct=0;swapWeapon();}")
            r=await pg.evaluate("()=>{const G=window.__abyss,P=G.P;return {act:P.wAct,w:P.weapon.type,buff:P.swapBuff,turn:G.turn}}")
            print(nm,'swap',r,'turn before',t0)
            # 적 배치 후 사격
            await pg.evaluate("()=>{const G=window.__abyss;G.enemies.length=0;const r=rooms.reduce((a,b)=>a.w*a.h>b.w*b.h?a:b);G.P.x=G.P.dx=r.cx;G.P.y=G.P.dy=r.cy;const e=makeEnemy('orc',r.cx+3,r.cy);e.alert=true;e.hp=e.maxHp=500;G.enemies.push(e);computeFOV();}")
            await pg.wait_for_timeout(300);await pg.evaluate("()=>{lastAct=0;shoot();}");await pg.wait_for_timeout(150)
            r=await pg.evaluate("()=>{const G=window.__abyss,e=G.enemies[0];return {ehp:e.hp,reload:G.P.reload,buff:G.P.swapBuff}}")
            print(nm,'shoot',r)
            if not(r['ehp']<500 and r['reload']>=1 and r['buff'] is None): fails.append(nm+' shoot')
            await pg.wait_for_timeout(500);await pg.screenshot(path=f'/tmp/w_{nm}_game.png')
            # 사슬추 2칸 공격
            await pg.evaluate("()=>{const G=window.__abyss;equipWeapon(makeWeapon('flail',2),true);const e=G.enemies[0];e.x=e.dx=G.P.x+2;e.y=e.dy=G.P.y;e.tg=null;}")
            h0=await pg.evaluate("()=>window.__abyss.enemies[0].hp");await pg.evaluate("()=>{lastAct=0;tryMove(1,0);}")
            r=await pg.evaluate("()=>{const G=window.__abyss,e=G.enemies[0];return {dhp:%d-e.hp,ex:e.x-G.P.x}}"%h0)
            print(nm,'flail',r,'ERR',errs)
            if not(r['dhp']>0 and r['ex']==1) or errs: fails.append(nm+' flail')
        await b.close()
        print('RESULT','PASS' if not fails else f'FAIL {fails}')
    srv.shutdown()
    sys.exit(1 if fails else 0)
asyncio.run(main())
