"""계열 고유 카드 24 검증: 해금 단계 · 승급 보상 포함 · 대표 효과 · 절대 규칙(한도·연쇄 없음)
사용: python3 tools/test_unique.py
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
ROOM="const G=window.__abyss;const r=rooms.reduce((a,b)=>a.w*a.h>b.w*b.h?a:b);const P=G.P;P.x=P.dx=r.cx;P.y=P.dy=r.cy;P.permHp=900;P.hp=S().maxHp;G.enemies.length=0;stopTravel();"
MK="const mk=(t,dx,dy)=>{const e=makeEnemy(t,P.x+dx,P.y+dy);e.alert=true;e.dormant=false;e.hp=e.maxHp=500;G.enemies.push(e);return e;};"
async def main():
    ok=True
    async with async_playwright() as p:
        b=await p.chromium.launch();errs=[]
        ctx=await b.new_context(viewport={'width':390,'height':760},has_touch=True,is_mobile=True)
        pg=await ctx.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(URL);await pg.wait_for_timeout(400)
        await pg.evaluate("()=>{localStorage.clear();}");await pg.reload();await pg.wait_for_timeout(400)
        await pg.evaluate("()=>titleAct(1)");await pg.wait_for_timeout(1800);await pg.evaluate(CLOSE)
        await pg.evaluate("()=>{const G=window.__abyss;G.setFloor(6);CT.DMG_VAR=0;BAL.eggFail.base=0;BAL.eggFail.step=0;BAL.critCard.p=0;}");await pg.wait_for_timeout(1500);await pg.evaluate(CLOSE)
        # 1) 24장 등록 · 해금 단계
        r=await pg.evaluate("""()=>{const G=window.__abyss;const n=Object.keys(UQ_OF).length;G.P.el='steel';G.P.at='ward';G.P.ups={};recalcRes();
          const before=pool(false).some(x=>x.id==='u_steel1');G.P.ups={atk:2,rage:2};recalcRes();const t2=rt('steel');const at2=pool(false).some(x=>x.id==='u_steel1'),at2b=pool(false).some(x=>x.id==='u_steel2');
          const pr=promoCards('steel',2);return{n,before,t2,at2,at2b,promo:pr,ok:n===24&&!before&&at2&&!at2b&&pr.includes('u_steel1')};}""")
        print('gate',r);ok&=r['ok']
        # 2) 연속 베기: 3걸음째 +25%
        r=await pg.evaluate("()=>{"+ROOM+MK+"""P.ups.u_steel2=1;const e=mk('golem',1,0);e.def=0;const d=[];for(let i=0;i<3;i++){d.push(hitEnemy(e,20,{melee:true}));turn++;}delete P.ups.u_steel2;return{d,ok:d[2]>d[1]&&d[0]===d[1]};}""")
        print('steel2',r);ok&=r['ok']
        # 3) 반격의 방패: 보호막 있을 때 근접 피격 → 반사, 보호막 없으면 없음
        r=await pg.evaluate("()=>{"+ROOM+MK+"""P.ups.u_ward2=1;const e=mk('skel',1,0);const h0=e.hp;P.shield=0;hurtPlayer(5,e,'t');const noSh=e.hp===h0;P.shield=20;hurtPlayer(5,e,'t');const ref=e.hp<h0;delete P.ups.u_ward2;return{noSh,ref,ok:noSh&&ref};}""")
        print('ward2',r);ok&=r['ok']
        # 4) 혹한: 빙결 +1걸음, 면역 유지
        r=await pg.evaluate("()=>{"+ROOM+MK+"""const e=mk('skel',2,0);freeze(e,2);const a=e.st.frozen;e.st.frozen=0;e.st.fimm=0;P.ups.u_frost2=1;freeze(e,2);const b=e.st.frozen,im=e.st.fimm>b;delete P.ups.u_frost2;return{a,b,im,ok:b===a+1&&im};}""")
        print('frost2',r);ok&=r['ok']
        # 5) 과부하: 감전 5 처치 → 주변 피해, 연쇄 폭발 없음
        r=await pg.evaluate("()=>{"+ROOM+MK+"""P.ups.u_storm2=3;const a=mk('rat',2,0),b=mk('rat',3,0),c=mk('rat',5,0);a.hp=1;a.st.shock=6;b.hp=1;b.st.shock=6;c.st.shock=0;hitEnemy(a,50,{pierce:true});const res={a:a.dead,b:b.dead,cHurt:c.hp<c.maxHp};delete P.ups.u_storm2;res.ok=res.a&&res.b&&!res.cHurt;return res;}""")
        print('storm2',r);ok&=r['ok']
        # 6) 받는 피해 감소 합계 상한 30%
        r=await pg.evaluate("()=>{"+ROOM+MK+"""P.el='frost';P.at='ward';Object.assign(P.ups,{u_frost1:3,u_ward1:3,u_earth1:3});const e=mk('skel',1,0);e.st.chill=4;const st=mk('rat',0,1);st.st.stun=2;const m=uqTaken(e);for(const k of['u_frost1','u_ward1','u_earth1'])delete P.ups[k];return{m,ok:Math.abs(m-(1-BAL.uq.cutMax))<1e-9};}""")
        print('cutCap',r);ok&=r['ok']
        # 7) 마력 공명: MP 자연 회복 층 한도를 넘지 않음
        r=await pg.evaluate("()=>{"+ROOM+MK+"""P.el='fire';P.ups.u_arcane1=3;const e=mk('skel',2,0);e.st.burn=3;P.mp=0;P.mpUsed=mpCap();castingId='fireball';hitEnemy(e,10,{pierce:true});castingId=null;const capped=P.mp===0;P.mpUsed=0;turn++;castingId='fireball';hitEnemy(e,10,{pierce:true});castingId=null;const got=P.mp;delete P.ups.u_arcane1;return{capped,got,ok:capped&&got===Math.min(BAL.uq.arcane1*3,S().maxMp)};}""")
        print('arcane1',r);ok&=r['ok']
        # 8) 선혈 갑주: 흡혈 회복 → 보호막, 상한 60%
        r=await pg.evaluate("()=>{"+ROOM+MK+"""P.el='fire';P.ups.u_blood2=3;P.ups.leech=3;const e=mk('skel',1,0);e.st.burn=3;P.hp=Math.round(S().maxHp*.5);P.shield=0;turn++;hitEnemy(e,40,{melee:true});const sh=P.shield;P.shield=shieldCap();turn++;hitEnemy(e,40,{melee:true});const cap=P.shield<=shieldCap();delete P.ups.u_blood2;delete P.ups.leech;return{sh,cap,ok:sh>0&&cap};}""")
        print('blood2',r);ok&=r['ok']
        # 9) 원소 군주: 원소 1개 고정 규칙에서도 얻을 수 있음 (혼돈 4 + 원소 7)
        r=await pg.evaluate("()=>{"+ROOM+"""const o=recalcRes;window.recalcRes=()=>{};P.hjob=null;P.mjob=null;P.el='fire';P.at='ward';P.res={chaos:4,fire:7};checkJobs(true);const h=P.hjob;window.recalcRes=o;return{h,ok:h==='elemlord'};}""")
        print('elemlord',r);ok&=r['ok']
        # 10) 신화 직업: 히든 직업 + 계열 IV + 실적 → 진홍의 성창, 근접 +30%
        r=await pg.evaluate("()=>{"+ROOM+MK+"""const o=recalcRes;window.recalcRes=()=>{};P.hjob='bloodknight';P.mjob=null;P.el='steel';P.at='blood';P.res={steel:10,blood:10};cnt().eliteKill=7;checkJobs(true);const before=P.mjob;cnt().eliteKill=8;checkJobs(true);const after=P.mjob;window.recalcRes=o;
          const e=mk('golem',1,0);e.def=0;P.mjob=null;turn++;const d0=hitEnemy(e,20,{melee:true});P.mjob='m_crimson';turn++;const d1=hitEnemy(e,20,{melee:true});return{before,after,d0,d1,ok:!before&&after==='m_crimson'&&d1>d0,name:jobName()};}""")
        print('myth',r);ok&=r['ok']
        await b.close()
    ok=ok and not errs
    print('RESULT','PASS' if ok else 'FAIL','ERR',errs[:3])
asyncio.run(main())
