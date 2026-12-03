"""4단계 원소·속성 검증
- 고정: 첫 원소 카드 후 다른 원소 카드 미출현, 첫 속성 카드 후 다른 속성 카드 미출현
- 상태 상한: 화상 20 · 출혈 15 · 독 30
- 빛 조합 회복: 층 한도(최대 HP 35%) 초과 없음
- 바람 넉백: 면역 걸음 동안 재적용 없음
사용: python3 tools/test_elements.py
"""
import asyncio, sys
from pathlib import Path
from playwright.async_api import async_playwright
URL = (Path(__file__).resolve().parent.parent / 'index.html').as_uri()

CHECK = r"""()=>{const G=window.__abyss,P=G.P,out={};
 const of=s=>Object.keys(CARDS).filter(id=>(CARD_SCH[id]||[]).length===1&&CARD_SCH[id][0]===s&&!CARDS[id].hs);
 // 1) 고정
 P.el=null;P.at=null;P.ups={};recalcRes();
 const f=of('fire')[0];applyCard(f);const a=of('light')[0];applyCard(a);
 const ids=pool().map(x=>x.id),bad=ids.filter(id=>(CARD_SCH[id]||[]).some(s=>schKind(s)&&s!=='fire'&&s!=='light'));
 out.lock={el:P.el,at:P.at,pool:ids.length,bad:bad.slice(0,5),ok:P.el==='fire'&&P.at==='light'&&!bad.length&&ids.length>0};
 // 2) 상한
 let e=G.enemies.find(x=>!x.dead&&!x.boss);if(!e){e=spawnNear('rat',P.x,P.y);e=G.enemies.find(x=>!x.dead);}
 e.maxHp=e.hp=99999;addSt(e,'burn',99);addSt(e,'bleed',99);addSt(e,'poison',99);
 out.cap={burn:e.st.burn,bleed:e.st.bleed,poison:e.st.poison,ok:e.st.burn<=20&&e.st.bleed<=15&&e.st.poison<=30};
 // 3) 빛 회복 한도
 for(const id of of('fire'))P.ups[id]=CARDS[id].max;for(const id of of('light'))P.ups[id]=CARDS[id].max;recalcRes();
 const L=riderLv();P.lightUsed=0;let healed=0;
 for(let i=0;i<40;i++){spawnNear('rat',P.x,P.y);const m=G.enemies.filter(x=>!x.dead&&!x.summoned&&!x.boss).pop();if(!m)break;m.st.burn=3;P.hp=1;m.hp=1;hitEnemy(m,999,{pierce:true,silent:true});healed+=P.hp-1;}
 const capL=Math.round(S().maxHp*BAL.rider.lightCap);
 out.light={lv:L,healed,cap:capL,used:P.lightUsed,ok:L>0&&P.lightUsed<=capL&&P.lightUsed>0};
 // 4) 넉백 면역
 P.el='wind';const k=G.enemies.find(x=>!x.dead&&!x.boss)||(spawnNear('rat',P.x,P.y),G.enemies.find(x=>!x.dead&&!x.boss));
 k.x=P.x+1;k.y=P.y;k.st.kimm=0;const r1=knockE(k,1),r2=knockE(k,1);
 out.knock={first:r1,second:r2,kimm:k.st.kimm,ok:r2===false&&k.st.kimm>0};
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
