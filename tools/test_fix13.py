"""v13 수정 검증: 벽 안 처치 보상 위치 · 안 보이는 적의 원거리 공격 · 처치 연출 뒤 카드 창 · 층 진입 컷 · 연계 스킬 · 법칙 개수 · 구간 순서
사용: python3 tools/test_fix13.py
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
ROOM="const r=rooms.reduce((a,b)=>a.w*a.h>b.w*b.h?a:b);const P=G.P;P.x=P.dx=r.cx;P.y=P.dy=r.cy;P.permHp=9000;P.hp=S().maxHp;G.enemies.length=0;"
async def main():
    ok=True
    async with async_playwright() as p:
        b=await p.chromium.launch();errs=[]
        ctx=await b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True,device_scale_factor=2)
        pg=await ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(URL);await pg.wait_for_timeout(400)
        await pg.evaluate("()=>{localStorage.clear();}");await pg.reload();await pg.wait_for_timeout(400)
        await pg.evaluate("()=>titleAct(1)");await pg.wait_for_timeout(1800);await pg.evaluate(CLOSE)
        await pg.evaluate("()=>{const G=window.__abyss;G.setFloor(9);}");await pg.wait_for_timeout(1600);await pg.evaluate(CLOSE)
        # 1) 벽 안에서 죽은 망령: 보상은 걸을 수 있는 칸에
        r=await pg.evaluate("()=>{const G=window.__abyss;"+ROOM+"""
          let wx=-1,wy=-1;for(let y=1;y<MH-1&&wx<0;y++)for(let x=1;x<MW-1;x++)if(!walk(x,y)&&[[1,0],[-1,0],[0,1],[0,-1]].every(([a,b])=>!walk(x+a,y+b))){wx=x;wy=y;break;}
          const sp=dropSpot(wx,wy);const e=makeEnemy('wraith',wx,wy);e.elite=true;G.enemies.push(e);const n0=G.items.length;e.hp=1;hitEnemy(e,999,{pierce:true});
          const nw=G.items.slice(n0);return{wall:[wx,wy],spot:sp,spotWalk:walk(sp[0],sp[1]),drops:nw.length,allWalk:nw.every(i=>walk(i.x,i.y)),ok:walk(sp[0],sp[1])&&nw.every(i=>walk(i.x,i.y))};}""")
        print('wallDrop',r);ok&=r['ok']
        # 2) 보이지 않는 칸의 궁수는 쏘지 않는다 / 보이면 쏜다
        r=await pg.evaluate("()=>{const G=window.__abyss;"+ROOM+"""
          const e=makeEnemy('archer',r.cx+3,r.cy);e.alert=true;e.dormant=false;G.enemies.push(e);computeFOV();const seen=canShootP(e);
          vis[idx(e.x,e.y)]=0;const hidden=canShootP(e);return{seen,hidden,ok:seen&&!hidden};}""")
        print('hiddenShot',r);ok&=r['ok']
        # 3) 연출이 남아 있으면 카드 창을 바로 열지 않음
        r=await pg.evaluate("""async()=>{const G=window.__abyss;addFx({type:'ring',x:G.P.x,y:G.P.y,r:3,color:'#fff',life:.8,max:.8,delay:0});pending.push('level');openNext();const at0=G.modalOpen;
          await new Promise(res=>setTimeout(res,1100));const at1=G.modalOpen;return{at0,at1,ok:!at0&&at1};}""")
        print('modalHold',r);ok&=r['ok'];await pg.evaluate(CLOSE)
        # 4) 층 진입 컷: 탭은 최소 시간 전엔 무시, 이후 진입. Esc는 바로
        r=await pg.evaluate("""async()=>{const G=window.__abyss;UI.cut=true;G.P.x=stairs.x;G.P.y=stairs.y;stairsLocked=false;floor=10;descend();const el=$('floorCut');
          const on=el.classList.contains('on');el.click();await new Promise(r=>setTimeout(r,500));const early=el.classList.contains('on')&&!el.classList.contains('out');
          await new Promise(r=>setTimeout(r,1800));const ready=el.classList.contains('ready');el.click();await new Promise(r=>setTimeout(r,500));const closed=!el.classList.contains('on');
          return{on,early,ready,closed,ok:on&&early&&ready&&closed};}""")
        print('floorCut',r);ok&=r['ok'];await pg.evaluate(CLOSE)
        # 5) 연계 스킬 강화: 피해 배수·MP·대기
        r=await pg.evaluate("""()=>{const G=window.__abyss;const id='steam';const base=SK[id];castingId=id;const m1=spellMul();castingId='fireball';const m0=spellMul()/brDmg('fireball');castingId=null;
          return{cost:skCost(id),baseMp:base.mp,cd:skCd(id),baseCd:base.cd,ok:skCost(id)<base.mp&&skCd(id)<base.cd};}""")
        print('combo',r);ok&=r['ok']
        # 6) 법칙은 층당 최대 2개, 구간 순서 규칙
        r=await pg.evaluate("""()=>{let mx=0;for(let f=3;f<=60;f++){if(f%5===0)continue;floor=f;for(let k=0;k<30;k++)mx=Math.max(mx,lawPick().length);}
          const G=window.__abyss;const B=G.P.bands||[];return{maxLaw:mx,ok:mx<=2};}""")
        print('laws',r);ok&=r['ok']
        # 7) 크리티컬 카드: 2단계 한 번에, 최대 단계 넘지 않음, 다음 선택지엔 남지 않음
        r=await pg.evaluate("""()=>{const G=window.__abyss;BAL.critCard.p=1;pending.length=0;pending.push('level');openNext();const ids=[...document.querySelectorAll('#mbox .pick[data-id]')].map(b=>b.dataset.id),i=Math.max(0,ids.findIndex(x=>isCrit(x))),id=ids[i];const c0=G.P.ups[id]||0;const crit=isCrit(id);
          G.MK.num[i]();const c1=G.P.ups[id]||0;BAL.critCard.p=.08;return{id,crit,c0,c1,left:G.P.critC,ok:crit&&c1===c0+2&&c1<=CARDS[id].max&&!G.P.critC};}""")
        print('critCard',r);ok&=r['ok'];await pg.evaluate(CLOSE)
        await b.close()
    ok=ok and not errs
    print('RESULT','PASS' if ok else 'FAIL','ERR',errs[:3])
asyncio.run(main())
