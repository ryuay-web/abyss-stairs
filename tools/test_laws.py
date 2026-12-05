"""5단계 검증: 5층 구간(테마·종류·보스) + 층 법칙
- 구간: B1~5 기본, 직전 3구간과 테마 안 겹침, 보스 = 테마 보스, 같은 보스 두 번째부터 진화체, 수치는 원래 구간 값
- 저장 후 다시 불러와도 같은 구간·법칙
- 법칙: B1~2·보스층 없음, 개수 상한 3, 효과 표본(시야·방어·MP·흡혈·회복·공명·보호막 감소·재생 한도)
사용: python3 tools/test_laws.py
"""
import asyncio, sys
from pathlib import Path
from playwright.async_api import async_playwright
URL = (Path(__file__).resolve().parent.parent / 'index.html').as_uri()
CLOSE="()=>{const G=window.__abyss;let g=0;while(G.modalOpen&&g++<12){const mk=G.MK;if(mk.num&&mk.num.length)mk.num[0]();else if(mk.esc)mk.esc();else if(mk.enter)mk.enter();}}"
CHECK = r"""()=>{const G=window.__abyss,P=G.P,out={};
 // 1) 구간
 P.bands=[];for(let i=0;i<12;i++)bandAt(i);const B=P.bands;
 /* 기본 구간은 직전 3구간과 테마가 겹치지 않음. 강화·특이는 이미 기본으로 지난 테마이며 바로 앞 구간과 다름 */const rep=B.some((b,i)=>b.ty==='base'?B.slice(Math.max(0,i-3),i).some(x=>x.th===b.th):(i>0&&B[i-1].th===b.th)||!B.slice(0,i).some(x=>x.ty==='base'&&x.th===b.th));
 const bossOK=B.every(b=>b.bk===THEMES[b.th].boss);
 const evoOK=B.every((b,i)=>b.evo===(i>=4||B.slice(0,i).some(x=>x.bk===b.bk)));
 out.band={first:B[0].ty,rep,bossOK,evoOK,types:B.map(b=>b.ty[0]).join(''),ok:B[0].ty==='base'&&!rep&&bossOK&&evoOK};
 const d=bossDef(10),o=BOSSES[1];out.bossStat={kind:d.kind,hp:d.hp,orig:o.hp,ok:d.hp===o.hp&&d.atk===o.atk&&d.kind===B[1].bk};
 // 2) 법칙 개수
 let bad=[];for(const f of [1,2,5,10,15,20,25]){floor=f;const l=lawPick();if(l.length)bad.push(f);}
 let mx=0,later=0;for(let t=0;t<300;t++){floor=3+Math.floor(Math.random()*40);if(floor%5===0)continue;const l=lawPick();mx=Math.max(mx,l.length);if(l.some(id=>CT.LAWS[id].later))later++;if(new Set(l).size!==l.length)bad.push('dup'+floor);}
 out.count={noLawFloors:bad,max:mx,later,ok:!bad.length&&mx<=3&&!later};
 floor=12;G.setFloor(12);
 // 3) 효과
 const eff={};const set=ids=>{P.laws=ids;};
 set([]);computeFOV();const v0=[...vis].reduce((a,b)=>a+b,0);set(['dark']);computeFOV();const v1=[...vis].reduce((a,b)=>a+b,0);eff.dark=v1<v0;
 const id0=Object.keys(SK).find(k=>!SK[k].combo&&SK[k].mp>=4);set([]);const c0=skCost(id0);set(['mpcost']);eff.mpcost=skCost(id0)>c0;
 set([]);P.hp=1;const h0=healP(40,false);P.hp=1;set(['weakheal']);const h1=healP(40,false);eff.weakheal=h1<h0;
 set([]);const r0=regenCap();set(['dryspring']);eff.dryspring=regenCap()<r0||r0===0;
 P.ups.ember=8;recalcRes();set([]);const t0=rt('fire');set(['broken']);const t1=rt('fire');eff.broken=t0>1&&t1===t0-1;set(['broken']);
 P.ups={};recalcRes();set(['broken']);eff.brokenMin=rt('fire')===0;
 set(['nokillheal']);KILLH=1;P.hp=1;eff.nokill=healP(20,false)===0;KILLH=0;eff.nokillOut=healP(20,false)>0;
 set([]);let e=G.enemies.find(x=>!x.dead&&!x.boss);e.st.chill=0;e.st.frozen=0;e.st.fimm=0;set(['iceguard']);let tot=0;for(let i=0;i<40;i++){e.st.chill=0;addSt(e,'chill',2);tot+=e.st.chill;}eff.iceguard=tot<=45;
 set([]);out.eff=Object.assign(eff,{ok:Object.values(eff).every(Boolean)});
 return out;}"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        pg = await b.new_page(viewport={'width': 1200, 'height': 800})
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto(URL); await pg.wait_for_timeout(500)
        await pg.evaluate("()=>{localStorage.clear();performance.now=(()=>{let t=0;return()=>(t+=1000)})();}")
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(200); await pg.evaluate(CLOSE)
        r = await pg.evaluate(CHECK)
        # 4) 저장·불러오기 후 같은 구간·법칙
        await pg.evaluate(CLOSE)
        before = await pg.evaluate("()=>{const G=window.__abyss;G.setFloor(7);saveGame();return JSON.stringify({b:G.P.bands,l:G.P.laws,t:theme().name})}")
        await pg.reload(); await pg.wait_for_timeout(600)
        await pg.evaluate("()=>{performance.now=(()=>{let t=0;return()=>(t+=1000)})();}")
        await pg.evaluate("()=>{const b=[...document.querySelectorAll('.t-mi')].find(x=>x.dataset.i==='0');b&&b.click();}"); await pg.wait_for_timeout(500); await pg.evaluate(CLOSE)
        after = await pg.evaluate("()=>{const G=window.__abyss;return JSON.stringify({b:G.P.bands,l:G.P.laws,t:theme().name})}")
        r['resume'] = {'same': before == after, 'ok': before == after}
        if before != after: print(before, '\n', after)
        for k, v in r.items(): print(k, v)
        ok = all(isinstance(v, dict) and v.get('ok') for v in r.values())
        print('RESULT', 'PASS' if ok and not errs else 'FAIL', 'ERR', errs)
        await b.close(); sys.exit(0 if ok and not errs else 1)
asyncio.run(main())
