import sys;sys.path.insert(0,__import__('os').path.dirname(__file__))
from sim import *
P=FINAL
sh=SHOP_FULL if len(sys.argv)<2 else globals()[sys.argv[1]]
rows=[]
for el in ELEMENTS:
    line=[]
    for at in ATTRS:
        r=batch(P,sh,1,90,el=el,at=at,seed=7)
        line.append(r['median']);rows.append((el,at,r['median'],r['p90']))
    print(el,line,flush=True)
import statistics
ms=[r[2] for r in rows];mu=statistics.mean(ms)
print('mean',round(mu,1),'min',min(rows,key=lambda r:r[2]),'max',max(rows,key=lambda r:r[2]))
print('out of ±20%:',[(r[0],r[1],r[2]) for r in rows if abs(r[2]-mu)>.2*mu])
