"""7단계 히든 6 검증
- 해금 실적 → 해금, 첫 히든 카드로 고정(다른 히든 카드 미출현)
- 신규 스킬 4종 시전, 부패 영역 지속 피해·실적, 예고 피하기 실적, 불길은 플레이어 무해
- 전용 무기: 히든 II 첫 도달 시 1회
- 히든 직업 조건이 원소 1·속성 1·히든 1 규칙과 맞는지 (혼돈은 원소 여럿 허용)
사용: python3 tools/test_hidden.py
"""
import asyncio, sys
from pathlib import Path
from playwright.async_api import async_playwright
URL = (Path(__file__).resolve().parent.parent / 'index.html').as_uri()
CLOSE="()=>{const G=window.__abyss;let g=0;while(G.modalOpen&&g++<12){const mk=G.MK;if(mk.num&&mk.num.length)mk.num[0]();else if(mk.esc)mk.esc();else if(mk.enter)mk.enter();}}"
CHECK = r"""()=>{const G=window.__abyss,P=G.P,out={};
 G.setFloor(8);P.lvHp=900;P.hp=999;P.hid={};P.cnt=null;P.hs=null;P.ups={};P.skills=[];recalcRes();
 // 1) 해금
 const c=cnt();c.dotKill=20;c.eliteKill=4;hidCheck(true);out.unlock={plague:!!P.hid.plague,judge:!!P.hid.judge,magma:!!P.hid.magma,ok:P.hid.plague&&P.hid.judge&&!P.hid.magma};
 // 2) 고정
 applyCard('decay');const ids=pool().map(x=>x.id),other=ids.filter(id=>CARDS[id].hs&&CARDS[id].hs!=='plague');
 out.lock={hs:P.hs,other:other.slice(0,4),ok:P.hs==='plague'&&!other.length};
 // 3) 스킬
 const place=()=>{const es=G.enemies.filter(e=>!e.dead&&!e.boss).slice(0,3);es.forEach((e,i)=>{const p=[[P.x+1,P.y],[P.x+2,P.y],[P.x+1,P.y+1]][i];if(walk(p[0],p[1])&&!enemyAt(p[0],p[1])){e.x=e.dx=p[0];e.y=e.dy=p[1];}e.dormant=false;e.alert=true;e.hp=e.maxHp=500;});computeFOV();return es;};
 const sk={};for(const id of['rotfield','verdict','eruption','stormlane']){const es=place();P.fdir=[1,0];const h0=es.reduce((a,e)=>a+e.hp,0);castingId=id;const ok=CAST[id](2);castingId=null;const h1=es.reduce((a,e)=>a+(e.dead?0:e.hp),0);sk[id]=ok&&(id==='rotfield'?(P.zones||[]).length>0:h1<h0);}
 out.skills=Object.assign(sk,{ok:Object.values(sk).every(Boolean)});
 // 4) 부패 영역 · 지속 피해 처치 실적
 P.zones=[];const es=place();const t=es[0];t.hp=3;t.maxHp=500;P.zones.push({x:t.x,y:t.y,r:1,t:2,dmg:10});const d0=cnt().dotKill;hidUpkeep();out.rot={dead:t.dead,dotKill:cnt().dotKill-d0,ok:t.dead&&cnt().dotKill-d0===1};
 // 5) 예고 피하기
 const e2=place()[1];const dd0=cnt().tgDodge;e2.tg={kind:'line',tiles:[[P.x+5,P.y+5]],t:1,max:1,fx:'hit',mul:'n',aim:true};tgResolve(e2);e2.tg=null;out.dodge={n:cnt().tgDodge-dd0,ok:cnt().tgDodge-dd0===1};
 // 6) 불길 무해
 putPyre(P.x,P.y,2);const hp0=P.hp;tickHazards();hidUpkeep();out.pyre={hp:P.hp-hp0,ok:P.hp===hp0};
 // 7) 전용 무기
 P.hidWpn=0;P.ups.decay=4;P.ups.miasma=3;recalcRes();const n0=items.filter(i=>i.kind==='weapon'&&i.w.hid).length;hidWeaponCheck();hidWeaponCheck();const n1=items.filter(i=>i.kind==='weapon'&&i.w.hid).length;
 out.weapon={tier:rt('plague'),drops:n1-n0,ok:rt('plague')>=2&&n1-n0===1};
 // 8) 히든 직업 조건
 const bad=[...HJ,...MYTH].filter(h=>{const ks=Object.keys(h.need).filter(k=>!NEEDK[k]),nk=Object.keys(h.need).filter(k=>NEEDK[k]),el=ks.filter(k=>ELEM.includes(k)).length+nk.filter(k=>k==='_el').length,at=ks.filter(k=>ATTR.includes(k)).length+nk.filter(k=>k==='_at').length,hd=ks.filter(k=>SCH[k].hidden).length+nk.filter(k=>k==='_hid').length;return at>1||hd>1||el>1;}).map(h=>h.id);
 out.hjobs={bad,ok:!bad.length};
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
        for k, v in r.items(): print(k, v)
        ok = all(isinstance(v, dict) and v.get('ok') for v in r.values())
        print('RESULT', 'PASS' if ok and not errs else 'FAIL', 'ERR', errs)
        await b.close(); sys.exit(0 if ok and not errs else 1)
asyncio.run(main())
