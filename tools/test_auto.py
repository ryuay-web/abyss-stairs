"""자동 메뉴 검증: 일반 전투 · 정예 발견 멈춤 · HP 30% 회복약 · 예고 범위 비켜서기/멈춤 · 계단 자동 · 항목 끄기
사용: python3 tools/test_auto.py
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
ROOM="const G=window.__abyss;const r=rooms.reduce((a,b)=>a.w*a.h>b.w*b.h?a:b);const P=G.P;P.x=P.dx=r.cx;P.y=P.dy=r.cy;P.permHp=900;P.hp=S().maxHp;G.enemies.length=0;stopTravel();UI.auto=null;"
async def main():
    ok=True
    async with async_playwright() as p:
        b=await p.chromium.launch();errs=[]
        ctx=await b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True,device_scale_factor=2)
        pg=await ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(URL);await pg.wait_for_timeout(400)
        await pg.evaluate("()=>{localStorage.clear();}");await pg.reload();await pg.wait_for_timeout(400)
        await pg.evaluate("()=>titleAct(1)");await pg.wait_for_timeout(1800);await pg.evaluate(CLOSE)
        await pg.evaluate("()=>{const G=window.__abyss;G.setFloor(4);CT.DMG_VAR=0;BAL.eggFail.base=0;BAL.eggFail.step=0;}");await pg.wait_for_timeout(1600);await pg.evaluate(CLOSE)
        # 1) 일반 전투: 쥐에게 다가가 처치
        await pg.evaluate("()=>{"+ROOM+"const e=makeEnemy('rat',r.cx+3,r.cy);e.alert=true;e.dormant=false;G.enemies.push(e);computeFOV();window.__e=e;toggleExplore();}")
        await pg.wait_for_timeout(4000);await pg.evaluate(CLOSE)
        r=await pg.evaluate("()=>({dead:window.__e.dead,ok:window.__e.dead})");print('fight',r);ok&=r['ok']
        # 2) 정예가 보이면 시작도·진행도 멈춤
        r=await pg.evaluate("()=>{"+ROOM+"const e=makeEnemy('skel',r.cx+3,r.cy);e.elite=true;e.alert=true;e.dormant=false;G.enemies.push(e);computeFOV();toggleExplore();return{travel:!!travel,ok:!travel};}")
        print('elite',r);ok&=r['ok']
        # 3) HP 30% 이하 + 회복약 켬 → 마심 / 끔 → 멈춤
        r=await pg.evaluate("""async()=>{"""+ROOM+"""P.pot.hp=2;P.hp=Math.floor(S().maxHp*.25);toggleExplore();await new Promise(r=>setTimeout(r,400));const drank=P.pot.hp===1;stopTravel();
          UI.auto={pot:false};P.hp=Math.floor(S().maxHp*.25);toggleExplore();await new Promise(r=>setTimeout(r,400));const stopped=!travel;stopTravel();UI.auto=null;return{drank,stopped,ok:drank&&stopped};}""")
        print('hp',r);ok&=r['ok']
        # 4) 내 칸이 공격 예고 범위면 멈춤
        r=await pg.evaluate("""async()=>{"""+ROOM+"""const e=makeEnemy('golem',r.cx+3,r.cy);e.alert=true;e.dormant=false;e.tc=0;e.tg={kind:'area',tiles:[[P.x,P.y]],t:3};G.enemies.push(e);computeFOV();const x0=P.x,y0=P.y;toggleExplore();await new Promise(r=>setTimeout(r,200));const moved=(P.x!==x0||P.y!==y0)&&!tgDanger(P.x,P.y);stopTravel();
          for(const[a,b]of DIR4)e.tg.tiles.push([P.x+a,P.y+b]);e.tg.tiles.push([P.x,P.y]);for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]])e.tg.tiles.push([P.x+a,P.y+b]);
          for(const[a,b]of DIR4){const k=idx(P.x+a,P.y+b);}toggleExplore();await new Promise(r=>setTimeout(r,200));const stopped=!travel;stopTravel();return{moved,stopped,ok:moved&&stopped};}""")
        print('tele',r);ok&=r['ok']
        # 5) 계단 자동: 계단 위 + 탐색 완료 → 내려감
        r=await pg.evaluate("""async()=>{"""+ROOM+"""seen.fill(1);items.length=0;UI.auto={stairs:true};const f0=floor;P.x=stairs.x;P.y=stairs.y;stairsLocked=false;toggleExplore();await new Promise(r=>setTimeout(r,600));const f1=floor;UI.auto=null;return{f0,f1,ok:f1===f0+1};}""")
        print('stairs',r);ok&=r['ok'];await pg.evaluate(CLOSE);await pg.evaluate("()=>stopTravel()")
        # 7) 전투 중 레벨업 → 연출 대기 → 카드 고른 뒤에도 자동 유지
        r=await pg.evaluate("""async()=>{"""+ROOM+"""UI.auto=null;const e=makeEnemy('rat',r.cx+1,r.cy);e.hp=1;e.alert=true;e.dormant=false;G.enemies.push(e);P.xp=P.xpNext-1;computeFOV();toggleExplore();
          let g=0;while(!G.modalOpen&&g++<40)await new Promise(r=>setTimeout(r,100));const opened=G.modalOpen;if(G.MK.num)G.MK.num[0]();await new Promise(r=>setTimeout(r,900));const still=!!travel;stopTravel();return{opened,still,ok:opened&&still};}""")
        print('cardKeep',r);ok&=r['ok'];await pg.evaluate(CLOSE)
        # 6) 메뉴 항목 끄기 저장
        r=await pg.evaluate("()=>{UI.auto=null;autoMenuShow(true,true);const b=document.querySelector('#autoMenu .am[data-k=fight]');b.click();const off=autoCfg().fight===false;const on=document.querySelector('#autoMenu .am[data-k=fight]').classList.contains('on');UI.auto=null;return{off,on,ok:off&&!on};}")
        print('menu',r);ok&=r['ok']
        await b.close()
    ok=ok and not errs
    print('RESULT','PASS' if ok else 'FAIL','ERR',errs[:3])
asyncio.run(main())
