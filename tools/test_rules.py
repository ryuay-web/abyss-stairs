"""절대 규칙 검증 (CLAUDE.md '지켜야 할 게임 규칙')
- 보호막 상한: 수호 계열을 최대로 쌓아도 최대 HP 60%
- 흡혈: 근접·사격만. 주문(피의 의식처럼 type:'spell')에는 흡혈 없음
- 소환된 적: 경험치 0
사용: python3 tools/test_rules.py
"""
import asyncio, sys
from pathlib import Path
from playwright.async_api import async_playwright
URL = (Path(__file__).resolve().parent.parent / 'index.html').as_uri()

CHECK = r"""()=>{const G=window.__abyss,P=G.P,out={};
 // 1) 보호막 상한
 Object.assign(P.ups,{def:8,thorns:8,titan:3,guard:5,tremor:6});recalcRes();
 const cap=shieldCap(),mx=S().maxHp;addShield(9999);
 out.shield={ward:rt('ward'),cap,max:mx,shield:P.shield,ok:P.shield<=Math.round(mx*.6)&&cap===Math.round(mx*.6)};
 // 2) 흡혈
 P.ups.leech=6;recalcRes();P.acc.leech=0;
 const e=G.enemies.find(x=>!x.dead)||null;
 if(!e){out.leech='no enemy';return out;}
 e.hp=e.maxHp=99999;e.def=0;
 P.hp=10;hitEnemy(e,200,{melee:true,silent:true});const afterMelee=P.hp;
 P.hp=10;P.acc.leech=0;P.leechStep=0;hitEnemy(e,200,{melee:true,ranged:true,silent:true});const afterShot=P.hp;
 P.hp=10;P.acc.leech=0;P.leechStep=0;hitEnemy(e,200,{melee:true,ranged:true,silent:true,type:DT.SPELL});const afterSpell=P.hp;
 P.hp=10;P.acc.leech=0;P.leechStep=0;hitEnemy(e,200,{pierce:true,silent:true});const afterSkill=P.hp;
 out.leech={melee:afterMelee,shot:afterShot,spell:afterSpell,skill:afterSkill,ok:afterMelee>10&&afterShot>10&&afterSpell===10&&afterSkill===10};
 // 3) 소환 적 경험치
 const xp0=P.xp,lv0=P.lv;const s=spawnNear('rat',P.x,P.y,{summoned:true});
 const m=G.enemies.find(x=>x.summoned&&!x.dead);
 if(m){m.hp=1;hitEnemy(m,999,{pierce:true,silent:true});}
 out.summon={found:!!m,xpGain:P.xp-xp0+(P.lv-lv0)*999,ok:!!m&&P.xp===xp0&&P.lv===lv0};
 return out;}"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        pg = await b.new_page(viewport={'width': 1200, 'height': 800})
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(500)
        await pg.evaluate("()=>{localStorage.clear();performance.now=(()=>{let t=0;return()=>(t+=1000)})();}")
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(200)
        await pg.evaluate("()=>{const G=window.__abyss;let g=0;while(G.modalOpen&&g++<8){const mk=G.MK;if(mk.num&&mk.num.length)mk.num[0]();else if(mk.esc)mk.esc();else if(mk.enter)mk.enter();}}")
        r = await pg.evaluate(CHECK)
        for k, v in r.items(): print(k, v)
        ok = all(isinstance(v, dict) and v.get('ok') for v in r.values())
        print('RESULT', 'PASS' if ok and not errs else 'FAIL', 'ERR', errs)
        await b.close()
        sys.exit(0 if ok and not errs else 1)
asyncio.run(main())
