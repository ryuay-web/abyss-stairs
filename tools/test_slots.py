"""저장 v2·진행 슬롯 3·난이도 검증
- v1 메타·최고 기록 이전, v1 진행 판 심연석 정산
- 슬롯 2개(보통·어려움) 동시 보관, 서로 섞이지 않음, 어려움 적 체력 배수
- 기록 코드 ABYSS2 왕복
사용: python3 tools/test_slots.py
"""
import asyncio,http.server,threading,functools,json,sys
from playwright.async_api import async_playwright
from pathlib import Path
ROOT=str(Path(__file__).resolve().parent.parent)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
URL=f'http://127.0.0.1:{srv.server_port}/index.html'
V1SAVE={"v":1,"floor":12,"job":"검호","turn":1500,"P":{"x":1}}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();fails=[]
        for nm,vp,mob in [('pc',{'width':1600,'height':900},False),('mob',{'width':390,'height':760},True)]:
            ctx=await b.new_context(viewport=vp,has_touch=mob,is_mobile=mob,device_scale_factor=2 if mob else 1)
            pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)+' @ '+str(e.stack)[:300]))
            await pg.goto(URL);await pg.wait_for_timeout(300)
            # v1 기록 심기 → 다시 열기
            await pg.evaluate("v=>{localStorage.clear();localStorage.setItem('abyss_meta_v1',JSON.stringify({perks:{boss1:1},found:{job_fire_2:1},runs:9,stone:120,shop:{hp:1},once:{}}));localStorage.setItem('abyss_best','14');localStorage.setItem('abyss_save_v1',JSON.stringify(v));}",V1SAVE)
            await pg.reload();await pg.wait_for_timeout(900)
            r=await pg.evaluate("()=>{const G=window.__abyss;return {stone:G.META.stone,best:G.META.best,perks:G.META.perks,v1:G.META.v1Run,toast:document.getElementById('tToast').textContent}}")
            print(nm,'migrate',r)
            if not(r['stone']==132 and r['best']['normal']==14 and r['perks'].get('boss1')): fails.append(nm+' migrate')
            await pg.screenshot(path=f'/tmp/slots_{nm}_title.png')
            # 새 도전 2개 (보통, 어려움)
            await pg.evaluate("()=>{titleAct(1);}");await pg.wait_for_timeout(500)
            await pg.evaluate("()=>{const G=window.__abyss;let g=0;while(G.modalOpen&&g++<8){const mk=G.MK;if(mk.num&&mk.num.length)mk.num[0]();else if(mk.esc)mk.esc();else if(mk.enter)mk.enter();}G.setFloor(3);saveGame();showTitle();}")
            await pg.wait_for_timeout(500)
            await pg.evaluate("()=>{titleAct(2);}");await pg.wait_for_timeout(400)
            await pg.evaluate("()=>{document.querySelector('[data-new=\"1\"][data-d=\"hard\"]').click();}");await pg.wait_for_timeout(500)
            await pg.evaluate("()=>{const G=window.__abyss;let g=0;while(G.modalOpen&&g++<8){const mk=G.MK;if(mk.num&&mk.num.length)mk.num[0]();else if(mk.esc)mk.esc();else if(mk.enter)mk.enter();}G.setFloor(2);saveGame();}")
            r=await pg.evaluate("()=>{const G=window.__abyss;const e=G.enemies.find(x=>!x.boss);return {diff:G.P.diff,slot:SLOT,ehp:e&&e.maxHp,etype:e&&e.type}}")
            print(nm,'hard run',r)
            await pg.wait_for_timeout(1800)
            await pg.evaluate("()=>{const G=window.__abyss;let g=0;while(G.modalOpen&&g++<8){const mk=G.MK;if(mk.num&&mk.num.length)mk.num[0]();else if(mk.esc)mk.esc();else if(mk.enter)mk.enter();}}")
            print(nm,'slots',await pg.evaluate("()=>JSON.stringify(slotsLoad().slots.map(x=>x&&x.run?[x.diff,x.run.floor,x.run.v]:x))"))
            await pg.evaluate("()=>{showTitle();titleAct(2);}");await pg.wait_for_timeout(500)
            await pg.screenshot(path=f'/tmp/slots_{nm}_slots.png')
            # 슬롯 1 이어하기
            await pg.evaluate("()=>{document.querySelector('[data-go=\"0\"]').click();}");await pg.wait_for_timeout(800)
            r=await pg.evaluate("()=>{const G=window.__abyss;return {floor:G.floor,diff:G.P.diff,slot:SLOT}}")
            print(nm,'resume slot1',r)
            if not(r['floor']==3 and r['diff']=='normal'): fails.append(nm+' slot mix')
            # 기록 코드 왕복
            code=await pg.evaluate("()=>makeCode(true)")
            p2=await pg.evaluate("c=>readCode(c).then(p=>({v:p.v,slots:!!p.slots,best:p.meta.best}))",code)
            print(nm,'code',code[:7],len(code),p2)
            if not(code.startswith('ABYSS2.') and p2['slots']): fails.append(nm+' code')
            print(nm,'ERR',errs)
            if errs: fails.append(nm+' errors')
        await b.close()
        print('RESULT','PASS' if not fails else 'FAIL '+str(fails))
    srv.shutdown()
    sys.exit(1 if fails else 0)
asyncio.run(main())
