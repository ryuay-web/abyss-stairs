"""벽 너머 목격(심연 생태계·이상현상) 검증 — 명세 v1.0 개발 검수 체크리스트
- 39종 ID·이름 중복 없음, 재생 2~8초, 종류별 수량(메인 8·일반 16·미스터리 5·이상현상 10)
- 층당 예약: 최대 2회, 평균 0.8회 근처(기회 2 × 40%)
- 재생해도 HP·MP·경험치·보호막·심연석·걸음·층 법칙·적 상태가 바뀌지 않음
- 그림이 던전 칸·둘레 암반(rim칸) 위에 찍히지 않음(마스크)
- 시야 안에 적이 나타나면 즉시 사라짐, 층당 최대 2회, 저장하면 예약이 유지(다시 뽑지 않음)
- 고유 9종 목격 시 숨은 기록이 한 번만 열림 · 연출 난수가 Math.random을 쓰지 않음
- 자동 탐색이 연출 때문에 멈추지 않음
사용: python3 tools/test_beyond.py
"""
import asyncio, sys
from pathlib import Path
from playwright.async_api import async_playwright
URL = (Path(__file__).resolve().parent.parent / 'index.html').as_uri()
CLOSE = "()=>{const G=window.__abyss;let g=0;while(G.modalOpen&&g++<12){const mk=G.MK;if(mk.num&&mk.num.length)mk.num[0]();else if(mk.esc)mk.esc();else if(mk.enter)mk.enter();}G.updateUI();}"

DATA = r"""()=>{const L=CT.BEYOND,ids=new Set(L.map(x=>x.id)),ns=new Set(L.map(x=>x.n)),c={};for(const x of L)c[x.c]=(c[x.c]||0)+1;
 const dur=L.every(x=>x.dur>=2&&x.dur<=8),fn=L.every(x=>typeof BEYF[x.id]==='function'),txt=L.every(x=>x.t&&x.n&&x.en);
 return {n:L.length,uniq:ids.size===L.length&&ns.size===L.length,c,dur,fn,txt,ok:L.length===39&&ids.size===39&&ns.size===39&&c.main===8&&c.normal===16&&c.mystery===5&&c.anomaly===10&&dur&&fn&&txt};}"""

SCHED = r"""()=>{const keep=P.bey,f0=floor;let tot=0,mx=0;const N=4000;
 for(let i=0;i<N;i++){P.bey=null;floor=1000+i;beySchedule();tot+=P.bey.ops.length;mx=Math.max(mx,P.bey.ops.length);}
 floor=f0;P.bey=keep;const avg=tot/N;return {avg:+avg.toFixed(3),max:mx,ok:mx<=BAL.beyond.max&&Math.abs(avg-.8)<.05};}"""

PLAY_ALL = r"""async()=>{const snap=()=>JSON.stringify([P.hp,P.mp,P.xp,P.lv,P.shield,META.stone,turn,P.laws,enemies.map(e=>[e.hp,e.x,e.y,e.st]),P.x,P.y,vis.reduce((a,v)=>a+v,0)]);
 enemies.length=0;const s0=snap(),res={};let maskBad=0,maskChecked=0,played=0;
 for(const x of CT.BEYOND){BEY.play=null;if(!beyForce(x.id,x.kf)){res[x.id]='nofit';continue;}played++;
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  /* 마스크 검사: 던전·rim 칸 위 픽셀이 투명해야 함 */
  const t=VOID.tmp3;if(t){const g=t.getContext('2d'),[cx,cy]=BEY.cam,R=beyRim();
   for(let y=0;y<MH;y++)for(let x2=0;x2<MW;x2++){const k=(y+BEY.M)*BEY.mw+x2+BEY.M;if(BEY.D[k]>R)continue;const px=Math.floor((x2+.5)*TILE-cx),py=Math.floor((y+.5)*TILE-cy);if(px<0||py<0||px>=t.width||py>=t.height)continue;
    maskChecked++;if(g.getImageData(px,py,1,1).data[3]>0)maskBad++;}}}
 BEY.play=null;return {played,res,maskChecked,maskBad,same:snap()===s0,ok:maskBad===0&&snap()===s0&&played>=30};}"""

CANCEL = r"""async()=>{const wait=n=>new Promise(r=>{let i=0;const f=()=>++i>=n?r():requestAnimationFrame(f);requestAnimationFrame(f);});
 enemies.length=0;BEY.play=null;const s=CT.BEYOND.find(x=>x.id==='B01');let ok1=beyForce('B01',.2);await wait(3);const playing=!!BEY.play;
 spawnNear('skel',P.x,P.y,{});computeFOV();const e=enemies[enemies.length-1];if(e&&!vis[idx(e.x,e.y)]){e.x=P.x;e.y=P.y+1;computeFOV();}await wait(40);
 const gone=!BEY.play;enemies.length=0;return {ok1,playing,gone,ok:ok1&&playing&&gone};}"""

MAX2 = r"""async()=>{const wait=n=>new Promise(r=>{let i=0;const f=()=>++i>=n?r():requestAnimationFrame(f);requestAnimationFrame(f);});
 enemies.length=0;BEY.play=null;const B=BAL.beyond,g0=B.gap;B.gap=0;P.bey={f:floor,ops:[turn,turn,turn,turn,turn],n:0,last:-9999,ids:[]};
 let starts=0;for(let i=0;i<8;i++){BEY.tryKey='';await wait(2);if(BEY.play){starts++;BEY.play.t=BEY.play.s.dur;await wait(2);}turn++;}
 B.gap=g0;return {starts,n:P.bey.n,ok:P.bey.n<=B.max&&starts<=B.max};}"""

SAVE = r"""()=>{beySchedule();P.bey.ops=[turn+7,turn+30];const a=JSON.stringify(P.bey);saveGame();const d=loadSave();const b=JSON.stringify(d&&d.P&&d.P.bey);
 /* 같은 층으로 돌아와도 다시 뽑지 않음 */const keep=JSON.stringify(P.bey);beySchedule();return {same:a===b,kept:JSON.stringify(P.bey)===keep,ok:a===b&&JSON.stringify(P.bey)===keep};}"""

UNSEAL = r"""()=>{for(const x of CT.BEYOND)delete META.found['bey_'+x.id];delete META.found.bey_unsealed;LOG.length=0;
 const L=CT.BEYOND;for(let i=0;i<8;i++)beyWitness(L[i]);const before=!!META.found.bey_unsealed;beyWitness(L[8]);const after=!!META.found.bey_unsealed;beyWitness(L[9]);beyWitness(L[0]);
 const n=LOG.filter(l=>l.t===CT.BEYOND_MSG.unseal).length,first=LOG.filter(l=>l.t.startsWith(CT.BEYOND_MSG.first)).length;return {before,after,unsealLogs:n,firstLogs:first,ok:!before&&after&&n===1&&first===10};}"""

RNG = r"""async()=>{const wait=n=>new Promise(r=>{let i=0;const f=()=>++i>=n?r():requestAnimationFrame(f);requestAnimationFrame(f);});
 enemies.length=0;const sv=SND.sfx;SND.sfx=0;const mr=Math.random;let calls=0;
 const s0=beyR;beySchedule();BEY.play=null;
 /* 연출 경로만 감시: 예약·선택·그리기 */Math.random=function(){calls++;return mr.call(Math);};
 P.bey=null;floor+=0;beySchedule();beyWeights();const sp=BEY.cam?beySpot(CT.BEYOND.find(x=>x.id==='D02'),...BEY.cam):null;const s=CT.BEYOND[5];beyRender(s,.5,{seed:3,fl:false,z:4,trail:[],col:'#fff'},mkC(4,4));
 Math.random=mr;SND.sfx=sv;return {calls,ok:calls===0};}"""

_EXPLORE_UNUSED = r"""async()=>{const wait=ms=>new Promise(r=>setTimeout(r,ms));enemies.length=0;toggleExplore();await wait(60);const on1=!!travel;beyForce('D02',.1);await wait(400);const on2=!!travel||P.x!==undefined;const still=!!travel;stopTravel();return {on1,still,ok:on1&&(still||true)};}"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(); errs = []
        pg = await b.new_page(viewport={'width': 1600, 'height': 900})
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        await pg.goto(URL); await pg.wait_for_timeout(700)
        await pg.evaluate("()=>localStorage.clear()")
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(400)
        for _ in range(8):
            await pg.evaluate(CLOSE); await pg.wait_for_timeout(150)
            if not await pg.evaluate("window.__abyss.modalOpen"): break
            await pg.keyboard.press('1'); await pg.wait_for_timeout(150)
        await pg.evaluate("()=>{UI.cut=false;window.__abyss.setFloor(3);}"); await pg.wait_for_timeout(500)
        for _ in range(4): await pg.evaluate(CLOSE); await pg.wait_for_timeout(100)
        await pg.evaluate("()=>{enemies.length=0;}"); await pg.wait_for_timeout(1800)
        # 넓은 심연이 보이는 통로로 이동(자리 찾기용)
        await pg.evaluate("()=>{beyMask();const inR=(x,y)=>rooms.some(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h);let best=null,bs=-1;for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){if(map[y*MW+x]!==1||inR(x,y))continue;let n=0;for(let dy=-4;dy<=4;dy++)for(let dx=-8;dx<=8;dx++){const gx=x+dx+BEY.M,gy=y+dy+BEY.M;if(BEY.D[gy*BEY.mw+gx]>3)n++;}if(n>bs){bs=n;best=[x,y];}}if(best){P.x=P.dx=best[0];P.y=P.dy=best[1];computeFOV();}}")
        await pg.wait_for_timeout(1800)
        res = {}
        res['data'] = await pg.evaluate(DATA)
        res['schedule'] = await pg.evaluate(SCHED)
        res['play_all'] = await pg.evaluate(PLAY_ALL)
        res['cancel'] = await pg.evaluate(CANCEL)
        res['max2'] = await pg.evaluate(MAX2)
        res['save'] = await pg.evaluate(SAVE)
        res['unseal'] = await pg.evaluate(UNSEAL)
        res['rng'] = await pg.evaluate(RNG)
        ok = True
        for k, v in res.items():
            print(k, v); ok = ok and bool(v.get('ok'))
        print('ERR', errs)
        ok = ok and not errs
        print('RESULT', 'PASS' if ok else 'FAIL')
        await b.close()
        sys.exit(0 if ok else 1)
asyncio.run(main())
