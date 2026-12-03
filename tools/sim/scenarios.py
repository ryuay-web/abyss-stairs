import sys,json;sys.path.insert(0,__import__('os').path.dirname(__file__))
from sim import *
out={}
for nm,P in (('현재',CUR),('확정안',FINAL)):
    for sn,sh in (('강화0',SHOP0),('상점절반',SHOP_HALF),('상점전부',SHOP_FULL)):
        for tac in (.6,1):
            r=batch(P,sh,tac,300,seed=21,maxf=40)
            out[f'{nm}|{sn}|{tac}']={k:r[k] for k in ('median','p10','p90','steps','maxpot','stone','stall','boss_turns','ttk_el','causes')}
            print(nm,sn,tac,out[f'{nm}|{sn}|{tac}']['median'],out[f'{nm}|{sn}|{tac}']['p90'],r['stall'],r['maxpot'],flush=True)
json.dump(out,open(__import__('os').path.join(__import__('os').path.dirname(__file__),'out','final.json'),'w'),ensure_ascii=False)
