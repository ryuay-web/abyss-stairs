"""공격 버튼(F): 근접 무기는 닿는 적을 제자리에서 공격(1걸음), 사슬추 2칸, 대상 없으면 걸음 소모 없음"""
import asyncio
from pathlib import Path
from playwright.async_api import async_playwright
URL=(Path(__file__).resolve().parent.parent/'index.html').as_uri()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':760});errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(URL);await pg.wait_for_timeout(800);await pg.evaluate('performance.now=(()=>{let t=0;return()=>(t+=1000)})()');await pg.keyboard.press('Enter');await pg.wait_for_timeout(400)
        CL="()=>{const G=window.__abyss;let g=0;while(G.modalOpen&&g++<30){const mk=G.MK;if(mk.esc)mk.esc();else if(mk.num)mk.num[0]();else if(mk.enter)mk.enter();else break;}}"
        for _ in range(4):
            await pg.evaluate(CL);await pg.wait_for_timeout(400)
        r=await pg.evaluate("""()=>{const G=window.__abyss;let g=0;while(G.modalOpen&&g++<30){const mk=G.MK;if(mk.esc)mk.esc();else if(mk.num)mk.num[0]();else if(mk.enter)mk.enter();else break;}
        const res={};const P=G.P;P.weapon=Object.assign({},P.wM||P.weapon,{type:'sword'});P.wM=P.weapon;P.wAct='wM';
        // place enemy to the right
        let dx=0,dy=0;for(const[a,b]of [[1,0],[-1,0],[0,1],[0,-1]])if(walk(P.x+a,P.y+b)){dx=a;dy=b;break;}
        enemies.length=0;const e=makeEnemy('rat',P.x+dx,P.y+dy);e.alert=true;e.dormant=false;e.hp=e.maxHp=500;enemies.push(e);computeFOV();G.updateUI();
        res.label=document.querySelector('#bShoot span').textContent;res.hit=document.getElementById('bShoot').classList.contains('hit');res.dis=document.getElementById('bShoot').disabled;
        const h0=e.hp,t0=G.turn,x0=P.x,y0=P.y;document.getElementById('bShoot').click();res.dmg=h0-e.hp;res.turn=G.turn-t0;res.moved=(P.x!==x0||P.y!==y0);
        // no target case
        enemies.length=0;G.updateUI();const t1=G.turn;document.getElementById('bShoot').click();res.noTargetTurn=G.turn-t1;res.hit2=document.getElementById('bShoot').classList.contains('hit');
        // flail reach 2
        P.weapon=Object.assign({},P.weapon,{type:'flail'});P.wM=P.weapon;let ok=null;for(const[a,b]of [[1,0],[-1,0],[0,1],[0,-1]])if(walk(P.x+a,P.y+b)&&walk(P.x+2*a,P.y+2*b)){ok=[a,b];break;}
        if(ok){const f=makeEnemy('rat',P.x+2*ok[0],P.y+2*ok[1]);f.alert=true;f.dormant=false;f.hp=f.maxHp=500;enemies.push(f);computeFOV();const h=f.hp;document.getElementById('bShoot').click();res.flail=h-f.hp;}
        return res;}""")
        ok=r['label']=='공격' and r['hit'] and r['dmg']>0 and r['turn']==1 and not r['moved'] and r['noTargetTurn']==0 and r['flail']>0
        print(r);print('RESULT','PASS' if ok and not errs else 'FAIL','ERR',errs);await b.close()
asyncio.run(main())
