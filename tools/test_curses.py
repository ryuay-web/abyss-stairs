"""8단계 검증: 저주 12 · 정화의 샘 · 보관함·계승 · 인도서 · 가호 환급
사용: python3 tools/test_curses.py
"""
import asyncio, sys, json
from pathlib import Path
from playwright.async_api import async_playwright
URL = (Path(__file__).resolve().parent.parent / 'index.html').as_uri()
CLOSE="()=>{const G=window.__abyss;let g=0;while(G.modalOpen&&g++<12){const mk=G.MK;if(mk.num&&mk.num.length)mk.num[0]();else if(mk.esc)mk.esc();else if(mk.enter)mk.enter();}}"
CHECK = r"""()=>{BAL.eggFail.base=0;BAL.eggFail.step=0;CT.DMG_VAR=0;/* 상호작용 실패 확률은 따로 검사 */const G=window.__abyss,P=G.P,out={};G.setFloor(8);P.lvHp=500;P.hp=545;
 const mk=(c,type='sword')=>{const w=makeWeapon(type,1);curseApply(w,c);return w;};
 // 1) 정체 숨김 → 장착 시 공개, 등급 +1
 const w0=makeWeapon('sword',1),w1=mk('hunger');out.hide={hidLines:wLines(w1)[0].includes('정체'),tier:w1.r===w0.r+1,ok:wLines(w1)[0].includes('정체')&&w1.r===2};
 // 2) 효과 표본
 const e={};P.wM=makeWeapon('sword',1);setActive('wM');const s0=S();
 P.wM=mk('hunger');setActive('wM');P.wM.atk=P.wM.atk;const s1=S();e.hunger=s1.maxHp<s0.maxHp;
 P.wM=mk('thirst');setActive('wM');P.pot.hp=3;P.hp=10;modalOpen=false;usePot('hp');e.thirst=P.pot.hp===3;
 P.wM=mk('greed');setActive('wM');P.hp=500;P.shield=0;const h0=P.hp;hurtPlayer(20,null,'테스트');const dG=h0-P.hp;P.wM=makeWeapon('sword',1);setActive('wM');const h1=P.hp;hurtPlayer(20,null,'테스트');e.greed=dG>h1-P.hp;
 P.wM=mk('blind');setActive('wM');computeFOV();const v1=[...vis].reduce((a,b)=>a+b,0);P.wM=makeWeapon('sword',1);setActive('wM');computeFOV();e.blind=v1<[...vis].reduce((a,b)=>a+b,0);
 // 봉인 사슬 절반 · 계약 무효
 P.wM=mk('greed');setActive('wM');P.relics=['sealchain'];e.seal=cPen('greed')===.5;P.relics=['abysspact'];e.pact=cPen('greed')===0&&cBen('greed')===1;P.relics=[];
 out.eff=Object.assign(e,{ok:Object.values(e).every(Boolean)});
 // 3) 속박
 P.wM=mk('bind');setActive('wM');const b1=boundSlot('wM');curseOnBoss();out.bind={bound:b1,after:boundSlot('wM'),ok:b1&&!boundSlot('wM')};
 // 4) 정화의 샘: 저주 0, 장점 절반
 P.wM=mk('greed');setActive('wM');pending.length=0;springUse({});out.spring={pen:cPen('greed'),ben:cBen('greed'),ok:cPen('greed')===0&&cBen('greed')===BAL.curse.pure};pending.length=0;
 // 5) 법칙: 저주 층은 전부 저주
 P.laws=['cursefl'];let all=true;for(let i=0;i<20;i++)if(!randWeapon(0).curse)all=false;P.laws=[];out.law={all,ok:all};
 // 6) 보관함
 META.stash={vault:[],heir:[],cap:10};const lw=makeWeapon('sword',4);let n=0;for(let i=0;i<12;i++)if(vaultPut(lw))n++;META.stone=1000;const c0=vaultCost();vaultBuy();const c1=vaultCost();
 out.vault={stored:n,cap:stash().cap,c0,c1,ok:n===10&&stash().cap===11&&c0===100&&c1===200};
 // 7) 계승
 META.stash.heir=[];P.ups={};const fc=Object.keys(CARDS).filter(id=>(CARD_SCH[id]||[]).length===1&&CARD_SCH[id][0]==='fire');for(const id of fc)P.ups[id]=CARDS[id].max;recalcRes();P.el='fire';heirCheck();heirCheck();
 const hw=stash().heir[0];P.ups={};recalcRes();const r0=rc('fire');P.wM=JSON.parse(JSON.stringify(hw));setActive('wM');const r1=rc('fire');
 out.heir={n:stash().heir.length,name:hw&&hw.name,cards:r1-r0,ok:stash().heir.length===1&&r1-r0===2};
 return out;}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        pg = await b.new_page(viewport={'width': 1200, 'height': 800})
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(500)
        # 가호 환급: 이전 메타에 가호 2개
        await pg.evaluate("()=>{localStorage.clear();const m=JSON.parse(JSON.stringify(window.__abyss.META));m.shop={b_fire:1,b_ward:1,hp:1};m.stone=5;localStorage.setItem('abyss_meta_v2',JSON.stringify(m));}")
        await pg.reload(); await pg.wait_for_timeout(600)
        ref = await pg.evaluate("()=>{const M=window.__abyss.META;return {stone:M.stone,shop:M.shop}}")
        rr = {'stone': ref['stone'], 'shop': ref['shop'], 'ok': ref['stone'] == 205 and 'b_fire' not in ref['shop'] and ref['shop'].get('hp') == 1}
        await pg.evaluate("()=>{performance.now=(()=>{let t=0;return()=>(t+=1000)})();}")
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(200)
        # 시작 시 '새 도전'
        await pg.evaluate("()=>{const b=[...document.querySelectorAll('.t-mi')].find(x=>x.dataset.i==='1');b&&b.click();}"); await pg.wait_for_timeout(300); await pg.evaluate(CLOSE)
        r = await pg.evaluate(CHECK); r['refund'] = rr
        for k, v in r.items(): print(k, v)
        ok = all(isinstance(v, dict) and v.get('ok') for v in r.values())
        print('RESULT', 'PASS' if ok and not errs else 'FAIL', 'ERR', errs)
        await b.close(); sys.exit(0 if ok and not errs else 1)
asyncio.run(main())
