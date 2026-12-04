"""밸런스 측정 — 봇으로 여러 판을 돌려 도달 층·사망 원인·심연석을 모은다
사용: python3 tools/bal.py 판수 [상점프로필] [난이도] [동시실행=2]
상점프로필: none(강화 없음) / s1 / s2 / s3 / max — PROFILES 참고
"""
import asyncio,sys,json,statistics
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from bot import BOT,URL
from playwright.async_api import async_playwright
CAP=9000
BOTX=BOT.replace('G.turn>4000',f'G.turn>{CAP}')
PROFILES={
 'none':{},
 's1':{'hp':2,'mp':1,'trap':1},
 's2':{'hp':4,'atk':2,'def':1,'mp':2,'trap':1,'potion':1,'reroll':1},
 's3':{'hp':6,'atk':4,'def':3,'mp':2,'crit':2,'evd':2,'trap':1,'potion':1,'reroll':2,'stone':2,'xp':2},
}
PROFILES['max']=PROFILES['s3']
INFO=r"""()=>{const G=window.__abyss,P=G.P,S=G.S();const b=G.enemies.find(e=>e.boss&&!e.dead);
return {floor:G.floor,turn:G.turn,lv:P.lv,hp:Math.round(100*P.hp/S.maxHp),pot:P.pot.hp,stone:P.stoneRun||0,by:P.stoneBy||{},
 cause:(typeof deathCause!=='undefined'?deathCause:''),boss:b?Math.round(100*b.hp/b.maxHp):null,dead:G.dead}}"""
async def one(b,shop,diff,strat,sem):
    async with sem:
        pg=await b.new_page(viewport={'width':900,'height':700});errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(URL);await pg.wait_for_timeout(300)
        await pg.evaluate("([shop,diff])=>{localStorage.clear();performance.now=(()=>{let t=0;return()=>(t+=1000)})();META.shop=Object.assign({},shop);META.lastDiff=diff;}",[shop,diff])
        await pg.keyboard.press('Enter');await pg.wait_for_timeout(150)
        trace=[];last=0;r=None
        for _ in range(900):
            r=await pg.evaluate(BOTX,[strat,60])
            i=await pg.evaluate(INFO)
            if i['floor']!=last:trace.append((i['floor'],i['lv'],i['hp'],i['pot']));last=i['floor']
            if r['out'] in('dead','cap') or i['turn']>CAP:break
        i=await pg.evaluate(INFO);await pg.close()
        return dict(by=i['by'],floor=i['floor'],out=r['out'] or 'cap',cause=i['cause'],boss=i['boss'],stone=i['stone'],lv=i['lv'],turn=i['turn'],job=r['job'],trace=trace,errs=errs[:2])
async def main():
    N=int(sys.argv[1]) if len(sys.argv)>1 else 6
    prof=sys.argv[2] if len(sys.argv)>2 else 'none';diff=sys.argv[3] if len(sys.argv)>3 else 'normal'
    par=int(sys.argv[4]) if len(sys.argv)>4 else 2
    async with async_playwright() as p:
        b=await p.chromium.launch();sem=asyncio.Semaphore(par)
        rs=await asyncio.gather(*[one(b,PROFILES[prof],diff,'focus' if k%2==0 else 'random',sem) for k in range(N)])
        await b.close()
    fl=sorted(r['floor'] for r in rs)
    print(f'[{prof}/{diff}] n={N} floors {fl} median {statistics.median(fl)} B10+ {sum(f>=10 for f in fl)}/{N}  stone avg {statistics.mean(r["stone"] for r in rs):.0f}')
    for r in rs:print(f"  B{r['floor']:<3}{r['out']:<5} lv{r['lv']:<3} t{r['turn']:<5} ◆{r['stone']:<4} {r['cause'][:14]:<14} boss%{r['boss']}  {r['job']}  {' '.join(f'B{f}:L{l}/{h}%/p{p}' for f,l,h,p in r['trace'][-4:])} {r['errs'] or ''}")
    Path('/tmp/bal_last.json').write_text(json.dumps(rs,ensure_ascii=False))
if __name__=='__main__':asyncio.run(main())
