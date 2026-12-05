"""이스터에그 2차 검증
- 작은 축복 6 · 특수 NPC 3 · 보스 메모: 줍기 효과, 1회성(아이템 사라짐), 그림 존재
- 마지막 촛불: 다음 피해 절반 1회 · 망토: 다음 층 첫 함정 피해 절반 · 성상: 다음 회복약 +50%
- 회복이 층 재생 한도(regUsed)·MP 한도(mpUsed)를 바꾸지 않음
사용: python3 tools/test_eggs.py
"""
import asyncio, sys
from pathlib import Path
from playwright.async_api import async_playwright
URL = (Path(__file__).resolve().parent.parent / 'index.html').as_uri()

CHECK = r"""()=>{BAL.eggFail.base=0;BAL.eggFail.step=0;CT.DMG_VAR=0;/* 상호작용 실패 확률은 따로 검사 */const G=window.__abyss,P=G.P,out={},st=()=>S();
 const take=(o)=>{items.push(Object.assign({x:P.x,y:P.y},o));pickup();const left=items.some(i=>i.x===P.x&&i.y===P.y&&(i.kind==='egg'||i.kind==='memo'));pending.length=0;return left;};
 const spr=['candle','tomb','coin','well','statue','cloak','npcG','npcM','npcC'].filter(k=>!SPR[k]);
 out.sprites={missing:spr,ok:!spr.length};
 P.regUsed=3;P.mpUsed=2;
 P.hp=10;let left=take({kind:'egg',egg:'tomb'});out.tomb={hp:P.hp,left,ok:P.hp>10&&!left};
 P.mp=0;take({kind:'egg',egg:'well'});out.well={mp:P.mp,ok:P.mp>0};out.budget={reg:P.regUsed,mp:P.mpUsed,ok:P.regUsed===3&&P.mpUsed===2};
 const s0=META.stone||0;take({kind:'egg',egg:'coin'});out.coin={d:(META.stone||0)-s0,ok:(META.stone||0)-s0===BAL.egg.bless.coin};
 P.hp=999;P.shield=0;P.evadeOff=1;take({kind:'egg',egg:'candle'});const h0=P.hp;hurtPlayer(20,null,'테스트');const a=h0-P.hp;const h1=P.hp;hurtPlayer(20,null,'테스트');const b=h1-P.hp;
 out.candle={first:a,second:b,ok:a<b&&P.eggCut===0};
 take({kind:'egg',egg:'statue'});P.hp=1;P.pot.hp=3;modalOpen=false;const hb=P.hp;usePot('hp');const g1=P.hp-hb;P.hp=1;modalOpen=false;usePot('hp');const g2=P.hp-1;out.statue={g1,g2,ok:g1>g2};
 take({kind:'egg',egg:'cloak'});out.cloak={next:P.cloakNext,ok:P.cloakNext===1};
 seen[idx(stairs.x,stairs.y)]=0;take({kind:'egg',egg:'guide'});out.guide={seen:seen[idx(stairs.x,stairs.y)],ok:!!seen[idx(stairs.x,stairs.y)]};
 P.hp=5;take({kind:'egg',egg:'monk'});out.monk={hp:P.hp,ok:P.hp>5};
 take({kind:'egg',egg:'child'});out.child={next:P.eliteNext,ok:P.eliteNext===1};
 take({kind:'memo',bk:nextBoss().kind});out.memo={found:!!META.found['memo_'+nextBoss().kind],ok:!!META.found['memo_'+nextBoss().kind]};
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
