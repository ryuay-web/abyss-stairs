"""6단계 유물 검증
- 보스 처치 → 3개 중 1개 선택, 중복 없음, 신화 1개
- 효과 표본: 숫돌·무쇠 심장·모래시계·피의 왕관·시간의 모래·성배·공명석·주사위
- 절대 규칙: 영원의 방패 + 수호 → 보호막 60% 상한, 피의 왕관이어도 주문 흡혈 없음, 굳은 대지여도 기절 면역 최소 2
사용: python3 tools/test_relics.py
"""
import asyncio, sys
from pathlib import Path
from playwright.async_api import async_playwright
URL = (Path(__file__).resolve().parent.parent / 'index.html').as_uri()
CLOSE="()=>{const G=window.__abyss;let g=0;while(G.modalOpen&&g++<12){const mk=G.MK;if(mk.num&&mk.num.length)mk.num[0]();else if(mk.esc)mk.esc();else if(mk.enter)mk.enter();}}"
CHECK = r"""()=>{CT.DMG_VAR=0;const G=window.__abyss,P=G.P,out={};
 // 1) 보스 처치 → 선택 창
 P.relics=[];G.setFloor(5);const b=G.enemies.find(e=>e.boss);pending.length=0;modalOpen=false;for(let i=0;i<4&&!b.dead;i++){b.hp=1;hitEnemy(b,99999,{pierce:true,silent:true});}/* 해골 왕은 한 번 되살아남 */
 const hasPend=pending.some(p=>p&&p.t==='relic');pending.length=0;showRelicPick();const n=document.querySelectorAll('.rpick').length;MK.num[0]();
 out.pick={pend:hasPend,choices:n,got:P.relics.length,ok:hasPend&&n===3&&P.relics.length===1};
 // 2) 중복·신화
 P.relics=[];let dup=false;for(let i=0;i<200;i++){const r=relicRoll(3,[25,25,25,25]);if(new Set(r).size!==r.length)dup=true;}
 relicGain('sand',1);const myth=relicPool().filter(id=>relicTier(id)===3).length;
 out.pool={dup,mythLeft:myth,ok:!dup&&myth===0};
 // 3) 효과
 const e={};P.relics=[];const s0=S();P.relics=['whet','ironheart'];const s1=S();e.whet=s1.atk===s0.atk+2;e.iron=s1.maxHp===s0.maxHp+20;
 P.relics=['hourglass'];P.hgUsed=0;P.hp=500;P.shield=0;const h0=P.hp;hurtPlayer(10,null,'테스트');const a=h0-P.hp;hurtPlayer(10,null,'테스트');e.hourglass=a===0&&P.hp<h0;
 P.relics=['crown'];e.crown=leechCap()===0.25&&S().maxHp<s0.maxHp;
 P.relics=[];P.laws=['weakheal'];e.weak=hasLaw('weakheal');P.relics=['grail'];e.grail=!hasLaw('weakheal');P.laws=[];
 P.relics=['sand'];let tot=0,tot0=0;for(let i=0;i<200;i++){floor=12;P.relics=['sand'];tot+=lawPick().length;P.relics=[];tot0+=lawPick().length;}e.sand=tot<tot0;
 P.relics=[];P.ups={};const t1=tiersArr()[0];const fc=Object.keys(CARDS).find(id=>(CARD_SCH[id]||[]).length===1&&CARD_SCH[id][0]==='fire');P.ups[fc]=t1-1;recalcRes();const r0=rt('fire');P.relics=['resostone'];e.reso=r0===0&&rt('fire')===1;P.ups={};recalcRes();
 P.relics=['dice'];pending.length=0;modalOpen=false;showChoice('level');e.dice=document.querySelectorAll('#mbox .pick').length===4;closeModal();modalOpen=false;
 out.eff=Object.assign(e,{ok:Object.values(e).every(Boolean)});
 // 4) 절대 규칙
 P.relics=['aegis'];Object.assign(P.ups,{def:8,thorns:8,titan:3,guard:5,tremor:6});recalcRes();P.shield=0;relicFloor();relicFloor();addShield(9999);const mx=S().maxHp;
 const shOK=P.shield<=Math.round(mx*.6);
 P.relics=['crown'];P.ups.leech=6;recalcRes();const m=G.enemies.find(x=>!x.dead&&!x.boss)||spawnNear('rat',P.x,P.y);const t=G.enemies.find(x=>!x.dead&&!x.boss);t.hp=t.maxHp=9999;
 P.hp=10;P.acc.leech=0;P.leechStep=0;hitEnemy(t,200,{melee:true,ranged:true,silent:true,type:DT.SPELL});const spellLeech=P.hp!==10;
 P.relics=['earth'];t.st.stun=0;t.st.simm=0;stunE(t,1);const simm=t.st.simm;
 out.rules={shield:P.shield,cap:Math.round(mx*.6),spellLeech,simm,ok:shOK&&!spellLeech&&simm>=2};
 P.relics=[];return out;}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        pg = await b.new_page(viewport={'width': 1200, 'height': 800})
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(500)
        await pg.evaluate("()=>{localStorage.clear();performance.now=(()=>{let t=0;return()=>(t+=1000)})();}")
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(200); await pg.evaluate(CLOSE)
        r = await pg.evaluate(CHECK)
        for k, v in r.items(): print(k, v)
        ok = all(isinstance(v, dict) and v.get('ok') for v in r.values())
        print('RESULT', 'PASS' if ok and not errs else 'FAIL', 'ERR', errs)
        await b.close(); sys.exit(0 if ok and not errs else 1)
asyncio.run(main())
