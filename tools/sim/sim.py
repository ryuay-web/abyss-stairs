"""심연의 계단 밸런스 시뮬레이터 (몬테카를로, 게임 코드와 독립)
사용: python3 tools/sim/sim.py [시나리오]
- 게임 공식(js/*.js, 수치는 js/balance.js)을 단순화해 옮긴 모델. 절대값보다 '현재 수치 대비 변경안' 비교용.
- 숙련도 tac: 사람의 위치 선정(통로 싸움·예고 회피) 정도. 0 = 단순 봇, 1 = 숙련자.
"""
import random, math, statistics, json, sys
from dataclasses import dataclass, field

# ---------------- 데이터 (js/data.js EN·BOSSES와 같은 값) ----------------
EN = {  # hp atk def xp min  ranged  resist weak  undead
 'rat':(9,3,0,3,1,0,'wind','fire',0),'slime':(15,3,1,4,1,0,'steel','storm',0),'bat':(8,4,0,4,2,0,'earth','wind',0),
 'thief':(16,3,1,7,2,0,'wind','storm',0),'skel':(22,6,2,7,3,0,'steel','earth',1),'archer':(14,5,1,7,3,1,'frost','wind',1),
 'bomber':(10,10,0,6,3,0,'fire','frost',0),'spider':(16,4,1,7,4,0,'wind','fire',0),'spear':(24,8,2,10,5,0,'steel','earth',1),
 'healer':(18,4,1,11,5,1,'frost','wind',0),'wraith':(18,7,0,10,5,0,'earth','storm',1),'orc':(34,8,3,11,6,0,'earth','steel',0),
 'imp':(12,5,0,9,6,0,'fire','frost',0),'shaman':(20,6,1,11,7,1,'fire','frost',0),'wisp':(14,4,0,10,8,1,'frost','fire',0),
 'gargoyle':(45,10,7,16,8,0,'storm','earth',0),'golem':(60,11,6,18,9,0,'storm','steel',0),
}
BOSS = [(130,9,3,60),(150,8,3,70),(210,12,5,80),(170,10,4,90)]
BOSS2 = [(175,11,4,120),(200,10,4,130),(280,14,6,140),(220,12,5,150)]
ELEMENTS = ['fire','frost','storm','earth','wind','steel']
ATTRS = ['venom','blood','shadow','light','arcane','ward']
TRAITS = ['vamp','regen','split','volatile','thorny','swift','armored','fiery','venomous','frosty','berserk','unstoppable','blink']

# ---------------- 수치 세트 ----------------
CUR = dict(
 name='현재', hm=(.22,.012), am=(.13,.006), atk_b6=1.0, count=(5,1.4,26), pack=0.0, elite=(.06,.02,.50), elite_mul=(2.2,1.3),
 elite_traits=lambda f:1, trait_chance=lambda f:min(.35,(f-3)*.045), pot_drop=(.10,.06), pot_cap=(99,99), wdrop=.03,
 floor_heal=.15, lv_heal=.25, explore_steps=150, resist=False, telegraph=False, regen_trait=.06, chest=(1.35),
 shock_per=.08, shock_max=10, lock=False, rider=False, breath=None, stone=dict(floor=1,elite=2,boss=10),
)
NEW = dict(CUR, name='변경안', hm=(.26,.014), am=(.15,.007), atk_b6=1.2, count=(4,1.2,22), pack=.40, elite=(.05,.015,.35),
 elite_mul=(2.4,1.35), elite_traits=lambda f:1+(f>=8)+(f>=16), pot_drop=(.04,.03), pot_cap=(5,3), wdrop=.02,
 floor_heal=.10, lv_heal=.20, explore_steps=100, resist=True, telegraph=True, regen_trait=.06,
 shock_per=.06, shock_max=8, lock=True, rider=True, breath=300)

# 상점·특전 묶음 (변경안 가격표 기준 전부 구매)
SHOP0 = dict(hp=0,atk=0,defn=0,mp=0,crit=0,evd=0,pot50=False,startpot=0,feather=0,startlv=1,startw=0,shield0=0)
SHOP_HALF = dict(hp=8,atk=1,defn=1,mp=5,crit=.02,evd=.02,pot50=False,startpot=1,feather=0,startlv=1,startw=0,shield0=0)
SHOP_FULL = dict(hp=24+8,atk=4+2,defn=3,mp=10+10,crit=.04,evd=.04,pot50=True,startpot=2,feather=0,startlv=2,startw=1,shield0=10)

# ---------------- 플레이어 ----------------
@dataclass
class Pl:
    el:str; at:str; shop:dict; P:dict; tac:float
    lv:int=1; xp:int=0; xnext:int=19; lvHp:int=0; lvAtk:int=0; lvDef:int=0
    hp:float=45; mp:float=24; shield:float=0
    ec:int=0; ac:int=0; c_atk:int=0; c_def:int=0; c_vit:int=0; c_mind:int=0
    w_atk:int=2; w_tier:int=0; pot_hp:int=2; pot_mp:int=1; potused:int=0; feather:int=0
    floor_heal_used:float=0; floor_mp_used:float=0; kills:int=0; stone:float=0; steps:int=0
    skill_cd:int=0; hidden:bool=False; maxpot:int=0; r_dmg:float=1.0; r_hp:float=1.0; law:float=1.0
    def tier(self,n): return sum(n>=t for t in (2,4,7,10))
    @property
    def et(self): return self.tier(self.ec)
    @property
    def att(self): return self.tier(self.ac)
    def maxHp(self):
        s=45+self.shop['hp']+15*self.c_vit+self.lvHp+(self.P.get('light_hp',8)*self.att if self.at=='light' else 0)
        return s*self.r_hp
    def maxMp(self): return 24+self.shop['mp']+10*self.c_mind+(6*self.att if self.at=='arcane' else 0)
    def atk(self):
        a=6+self.shop['atk']+3*self.c_atk+self.lvAtk+self.w_atk
        if self.el=='steel': a+=2*self.et
        return a
    def defn(self):
        d=1+self.shop['defn']+2*self.c_def+self.lvDef
        if self.at=='ward': d+=self.att+self.P.get('ward_def',2)*min(self.ac,4)//2
        return d
    def crit(self):
        c=.05+self.shop['crit']
        if self.at=='shadow': c+=.07*min(self.ac,6)/1.5+.03*self.att
        return min(c,.75)
    def evade(self):
        e=self.shop['evd']
        if self.el=='wind': e+=self.P.get('wind_card',.05)*min(self.ec,6)/1.5+self.P.get('wind_tier',.03)*self.et
        return min(e,self.P.get('evade_cap',.5))
    def leech(self):
        return (.04*min(self.ac,6)/1.5+.01*self.att) if self.at=='blood' else 0
    # 원소 상태 부여량 (근접 1회)
    def status_per_hit(self):
        return 0 if self.el in('earth','wind') else min(8,(self.ec+1)//2+(1 if self.et>=2 else 0))

def pick_card(pl,rng):
    """레벨업·상자 카드 1장. 변경안: 원소 2 · 속성 1 · 공용 1 비율 (고정 후 같은 계열만)."""
    r=rng.random()
    if r<.42: pl.ec+=1
    elif r<.72: pl.ac+=1
    else:
        k=rng.choice(['atk','def','vit','vit','mind','atk'])
        if k=='atk':pl.c_atk+=1
        elif k=='def':pl.c_def+=1
        elif k=='vit':pl.c_vit+=1;pl.hp+=15
        else:pl.c_mind+=1
    if pl.P['name']=='현재' and r<.72 and rng.random()<.25:  # 현재: 계열 제한 없음 → 일부 카드가 제3 계열로 흩어짐
        if r<.42: pl.ec-=1
        else: pl.ac-=1
        pl.c_atk+=1

@dataclass
class En:
    hp:float; mhp:float; atk:float; df:float; xp:float; ranged:int; resist:str; weak:str; undead:int
    elite:bool=False; boss:bool=False; tr:list=field(default_factory=list)
    burn:float=0; poison:float=0; chill:float=0; shock:float=0; bleed:float=0; frozen:int=0; fimm:int=0; stun:int=0; simm:int=0
    approach:int=1; tele:int=0; alive:bool=True; summoned:bool=False

def make_enemy(P,f,rng,elite=False,boss=None):
    hm=1+P['hm'][0]*(f-1)+P['hm'][1]*(f-1)**2; am=1+P['am'][0]*(f-1)+P['am'][1]*(f-1)**2
    if f>=6: am*=P['atk_b6']
    if boss:
        hp,a,d,xp=boss; bh=P.get('boss_hm');hb=hm if not bh else 1+bh[0]*(f-1)+bh[1]*(f-1)**2
        e=En(hp*hb,hp*hb,a*am,d+f//3,xp,1,'','',0,boss=True); e.approach=0; return e
    pool=[(k,v) for k,v in EN.items() if v[4]<=f]
    ws=[1+(2 if v[4]>=f-3 else 0)+(1 if v[4]>=f-1 else 0) for k,v in pool]
    k,v=rng.choices(pool,ws)[0]
    hp,a,d,xp,mn,rg,rs,wk,ud=v
    em,am2=P['elite_mul'] if elite else (1,1)
    e=En(hp*hm*em,hp*hm*em,a*am*am2,d+f//3,xp*(1+.12*(f-1))*(3 if elite else 1),rg,rs,wk,ud,elite=elite)
    e.approach=0 if rg else rng.choice([1,1,2])
    if elite:
        n=P['elite_traits'](f); e.tr=rng.sample(TRAITS,n)
        if P.get('trait_excl') and 'regen' in e.tr and 'vamp' in e.tr: e.tr.remove('vamp')
        if P.get('elite_hp_by_traits'): k=P['elite_hp_by_traits'][min(len(e.tr),3)-1]/em; e.hp*=k; e.mhp*=k
    elif rng.random()<P['trait_chance'](f) and f>=4:
        e.tr=[rng.choice(TRAITS)]
    if 'armored' in e.tr: e.df*=1.5
    return e

def roll_weapon_tier(P,f,rng,bonus=0):
    if P['name']=='현재':
        w=[max(18,62-1.6*f),26+.8*f,10+.6*f,2+.25*f]; t=rng.choices(range(4),w)[0]
        return min(3,t+bonus), [0,1,3,5][min(3,t+bonus)]
    tab=[[60,30,9,1,0],[45,33,16,5,1],[32,32,22,11,3],[22,30,27,16,5],[15,27,30,20,8]][min(4,(f-1)//5)]
    t=min(4,rng.choices(range(5),tab)[0]+bonus)
    return t,[0,1,2,4,6][t]

def weapon_atk(P,f,t,extra):
    base=2+math.floor(f*.6)+extra
    if P['name']!='현재': base=round(base*[1,1.1,1.2,1.35,1.5][t])
    return base

# ---------------- 전투 ----------------
def player_hit(pl,e,P,f,rng,mult=1.0,melee=True,skill=False):
    if not e.alive: return 0
    m=mult
    crit=rng.random()<pl.crit()
    if crit: m*=1.8+(.1*pl.att if pl.at=='shadow' else 0)+(.7 if pl.at=='shadow' and pl.att>=4 else 0)
    if e.shock>0: m*=1+(P['shock_per']+.01*pl.et)*min(e.shock,P['shock_max']+2*pl.et)
    if (e.chill>0 or e.frozen>0) and pl.el=='frost': m*=1+.08*pl.et
    if e.stun>0 and pl.el=='earth': m*=1+P.get('stun_dmg',.15)*pl.et
    if P['resist']:
        if e.weak==pl.el: m*=1.25
        if e.resist==pl.el: m*=.75
    if skill and 'armored' in e.tr: m*=.7
    if P['rider'] and pl.at=='shadow' and pl.et>=2 and pl.att>=2 and has_status(e): m*=1+[0,0,.06,.10,.15][min(pl.att,pl.et)]*0.8
    raw=(pl.atk() if not skill else (10+pl.atk()*.8)*(1+.12*pl.et)*(1+(P.get('arcane_skill',.1)*min(pl.att,4) if pl.at=='arcane' else 0)))
    if melee and pl.el=='steel': raw*=1+.04*pl.et
    dmg=max(1,raw*pl.r_dmg*rng.uniform(.85,1.15)*m-(0 if skill else e.df*.7*(1-(.3 if pl.el=='steel' and pl.et>=3 else 0))))
    if melee and 'thorny' in e.tr: pl.hp-=dmg*.25*(1-pl.tac*.3)
    e.hp-=dmg
    if melee:
        apply_status(pl,e,P,rng)
        lee=pl.leech()+((.03+.02*(min(pl.att,pl.et)-2)) if P['rider'] and pl.at=='blood' and min(pl.att,pl.et)>=2 and has_status(e) else 0)
        if lee:
            lee=min(lee,P.get('leech_cap',9))
            g=dmg*lee
            if P.get('leech_step'): g=min(g,pl.maxHp()*P['leech_step'])
            pl.hp=min(pl.maxHp(),pl.hp+g)
    return dmg

def has_status(e): return e.burn>0 or e.chill>0 or e.frozen>0 or e.shock>0 or e.bleed>0 or e.stun>0 or e.poison>0

def apply_status(pl,e,P,rng):
    s=pl.status_per_hit()
    mul=1.0
    if P['resist']:
        if e.resist==pl.el: mul=.5
        if e.weak==pl.el: mul=1.5
    if pl.el=='fire': e.burn=min(e.burn+s*mul,20 if P['resist'] else 99)
    elif pl.el=='frost':
        if e.frozen<=0 and e.fimm<=0:
            e.chill+=s*mul
            if e.chill>=3 and 'unstoppable' not in e.tr: e.frozen=(1 if (e.boss or (e.elite and P.get('elite_freeze1'))) else 2)+(1 if pl.et>=3 and not e.boss and not e.elite else 0); e.chill=0; e.fimm=P.get('fimm',3)
    elif pl.el=='storm': e.shock=min(e.shock+s*mul,P['shock_max']+2*pl.et)
    elif pl.el=='steel': e.bleed=min(e.bleed+max(1,s-1)*mul,15 if P['resist'] else 99)
    elif pl.el=='earth':
        if e.simm<=0 and 'unstoppable' not in e.tr and rng.random()<(P.get('stun_card',.06)*min(pl.ec,6)/1.5+P.get('stun_tier',.04)*pl.et)*mul: e.stun=1; e.simm=4
    elif pl.el=='wind':
        if rng.random()<(.1+.05*pl.et)*mul and not e.boss: e.stun=max(e.stun,1)  # 넉백 = 한 걸음 손실
    if pl.at=='venom': e.poison=min(e.poison+max(1,(pl.ac+1)//2),30)
    if P['rider'] and pl.at=='ward' and min(pl.att,pl.et)>=2:
        pl.shield=min(pl.maxHp()*.6,pl.shield+[0,0,1,2,3][min(pl.att,pl.et)])

def tick_enemy(pl,e,P):
    if not e.alive: return
    fm=1+P.get('fire_tier',.15)*pl.et if pl.el=='fire' else 1
    vm=1+.2*pl.att if pl.at=='venom' else 1
    d=e.burn*fm+e.poison*vm*(0.5 if e.undead and P['resist'] else 1)+(e.bleed*(2 if e.approach>0 else .7))
    e.hp-=d
    if e.burn>0: e.burn-=1
    if e.poison>0 and pl.at!='venom': e.poison-=1/3
    elif e.poison>0: e.poison-=1/5
    if e.bleed>0: e.bleed-=1
    if e.shock>0: e.shock-=1
    if e.fimm>0 and e.frozen<=0: e.fimm-=1
    if e.simm>0 and e.stun<=0: e.simm-=1
    if 'regen' in e.tr and not (P.get('regen_block') and (e.burn>0 or e.poison>0 or e.bleed>0)): e.hp=min(e.mhp,e.hp+e.mhp*P['regen_trait'])

def enemy_dmg(pl,e,P,rng,mul=1.0):
    a=e.atk*mul*(1.5 if 'berserk' in e.tr and e.hp<e.mhp*.4 else 1)
    return max(1,a*pl.law*rng.uniform(.85,1.15)*22/(22+pl.defn()))

def hurt(pl,d,P):
    if pl.at=='ward' and pl.att>=4: d*=.85
    if pl.shield>0:
        a=min(pl.shield,d); pl.shield-=a; d-=a
    pl.hp-=d

def use_pot(pl,P):
    if pl.pot_hp<=0: return False
    pl.pot_hp-=1; pl.potused+=1
    pl.hp=min(pl.maxHp(),pl.hp+pl.maxHp()*(.5 if pl.shop['pot50'] else .4)); return True

def fight(pl,group,P,f,rng,stats):
    """그룹 하나와 싸움. 반환: 걸음 수. 사망 시 pl.hp<=0."""
    turns=0
    adj_cap=3-round(pl.tac)  # 숙련자는 통로로 끌어들여 동시에 붙는 근접 적을 2마리로 제한
    if P['pack']: adj_cap+=0  # 무리는 수가 많아 제한을 넘는 경우가 늘어남(아래 그룹 크기로 반영)
    while True:
        alive=[e for e in group if e.alive]
        if not alive: return turns
        turns+=1
        if turns>400:
            stats['stall']+=1; stats.setdefault('stall_info',[]).append((f,[(round(e.hp),round(e.mhp),e.tr,e.elite,e.boss) for e in alive][:3],pl.el,pl.at,round(pl.atk())))
            pl.hp=-1; return turns
        mh=pl.maxHp()
        # 플레이어 행동
        if pl.hp<mh*.35 and pl.pot_hp>0 and P['name']: use_pot(pl,P)
        else:
            if pl.skill_cd<=0 and pl.ec>=2 and pl.mp>=7 and (len(alive)>=2 or alive[0].boss or alive[0].elite):
                pl.mp-=7*(1-(.08*pl.att if pl.at=='arcane' else 0)); pl.skill_cd=3
                tg=alive if pl.el in('frost','storm','earth','wind','steel') or len(alive)>1 else alive[:1]
                tg=tg[:4] if pl.el!='fire' else alive[:3]
                for e in tg: player_hit(pl,e,P,f,rng,mult=1.0 if len(tg)>1 else 1.3,melee=False,skill=True); apply_status(pl,e,P,rng)
            else:
                tgt=min(alive,key=lambda e:(e.approach>0, e.hp))
                if tgt.approach>0 and pl.tac>.5 and rng.random()<.5:
                    pass  # 기다렸다 먼저 치기(근접 적이 다가오는 걸음)
                else:
                    player_hit(pl,tgt,P,f,rng)
        pl.skill_cd-=1
        # 상태이상·사망 처리
        for e in alive:
            tick_enemy(pl,e,P)
            if e.hp<=0 and e.alive:
                e.alive=False; on_kill(pl,e,P,f,rng,stats,group)
        # 적 행동
        alive=[e for e in group if e.alive]
        melee_now=0
        for e in alive:
            if e.frozen>0: e.frozen-=1; continue
            if e.stun>0: e.stun-=1; continue
            acts=2 if 'swift' in e.tr else 1
            for _ in range(acts):
                if e.approach>0 and not e.ranged: e.approach-=1; continue
                if not e.ranged:
                    if melee_now>=adj_cap: continue
                    melee_now+=1
                mul=1.0
                if (P['telegraph'] and (e.elite or e.mhp>60)) or e.boss:
                    e.tele+=1
                    if e.tele%4==0:  # 예고 강타: 숙련도만큼 피함
                        if rng.random()<.55+.4*pl.tac: continue
                        mul=2.0
                if e.boss and e.tele%4!=0 and P['telegraph']: pass
                if rng.random()<pl.evade(): continue
                d=enemy_dmg(pl,e,P,rng,mul)
                if not e.ranged: d*=1-.15*pl.tac   # 측면 잡기·후퇴로 줄이는 몫
                hurt(pl,d,P)
                if 'vamp' in e.tr: e.hp=min(e.mhp,e.hp+d*P.get('vamp',.4))
                if any(t in e.tr for t in('fiery','venomous')): hurt(pl,2.5,P)
                if pl.hp<=0 and pl.feather>0: pl.feather-=1; pl.hp=mh*.3
                if pl.hp<=0: return turns
        # 보스 소환
        for e in alive:
            if e.boss and turns%7==0 and len([x for x in group if x.alive])<6:
                for _ in range(2):
                    s=make_enemy(P,max(1,f-2),rng); s.summoned=True; s.xp=0; group.append(s)

def on_kill(pl,e,P,f,rng,stats,group):
    pl.kills+=1
    if not e.summoned: gain_xp(pl,e.xp,P,rng,stats)
    if 'split' in e.tr and not e.boss:
        for _ in range(2):
            s=En(e.mhp*.35,e.mhp*.35,e.atk*.7,e.df,0,0,e.resist,e.weak,0); s.summoned=True; group.append(s)
    if 'volatile' in e.tr and rng.random()>pl.tac*.7: hurt(pl,e.atk*.8,P)
    if P['rider'] and min(pl.att,pl.et)>=2:
        lv=min(pl.att,pl.et)
        if pl.at=='light' and has_status(e) or pl.at=='light':
            cap=pl.maxHp()*P.get('light_cap',.25)
            g=min(P.get('light_rider',[0,0,2,3,5])[lv],cap-pl.floor_heal_used)
            if g>0: pl.hp=min(pl.maxHp(),pl.hp+g); pl.floor_heal_used+=g
        if pl.at=='arcane':
            g=min([0,0,1,1,2][lv],pl.maxMp()*.5-pl.floor_mp_used)
            if g>0: pl.mp=min(pl.maxMp(),pl.mp+g); pl.floor_mp_used+=g
        if pl.at=='venom':
            sp=[0,0,.4,.6,.8][lv]
            for o in group:
                if o.alive: o.burn+=e.burn*sp*.5; o.poison+=e.poison*sp*.5; o.shock+=e.shock*sp*.3; o.bleed+=e.bleed*sp*.5
    if pl.at=='arcane' and pl.att>=3: pl.mp=min(pl.maxMp(),pl.mp+1)
    if e.boss:
        pl.stone+=P['stone']['boss'] if f<25 else 20
        if P.get('relics'): give_relic(pl,rng)
    elif e.elite:
        pl.stone+=P['stone']['elite']; pick_card(pl,rng)
        if P.get('relics') and rng.random()<.05: give_relic(pl,rng)
        if rng.random()<(.45 if P['name']=='현재' else .30):
            t,ex=roll_weapon_tier(P,f,rng,1); maybe_weapon(pl,P,f,t,ex)
    if not e.boss and not e.summoned:
        r=rng.random(); ph,pm=P['pot_drop']
        if r<ph: pl.pot_hp=min(P['pot_cap'][0],pl.pot_hp+1)
        elif r<ph+pm: pl.pot_mp=min(P['pot_cap'][1],pl.pot_mp+1)
        elif r<ph+pm+P['wdrop']:
            t,ex=roll_weapon_tier(P,f,rng); maybe_weapon(pl,P,f,t,ex)
    pl.maxpot=max(pl.maxpot,pl.pot_hp)

def give_relic(pl,rng):
    if rng.random()<.5: pl.r_dmg+=.06
    else:
        hp0=pl.maxHp(); pl.r_hp+=.06; pl.hp+=pl.maxHp()-hp0

def maybe_weapon(pl,P,f,t,ex):
    a=weapon_atk(P,f,t,ex)
    if a>pl.w_atk: pl.w_atk=a; pl.w_tier=t

def gain_xp(pl,x,P,rng,stats):
    pl.xp+=x
    while pl.xp>=pl.xnext:
        pl.xp-=pl.xnext; pl.lv+=1; pl.xnext=10+pl.lv*9; pl.lvHp+=4; pl.lvAtk+=1
        if pl.lv%3==0: pl.lvDef+=1
        pl.hp=min(pl.maxHp(),pl.hp+pl.maxHp()*P['lv_heal'])
        pick_card(pl,rng)

def run(P,el,at,shop,tac,rng,maxf=40,stats=None):
    stats=stats if stats is not None else {'stall':0}
    pl=Pl(el,at,shop,P,tac)
    pl.lv=shop['startlv']; pl.xnext=10+pl.lv*9
    pl.pot_hp=2+shop['startpot']; pl.feather=shop['feather']; pl.shield=shop['shield0']
    pl.w_atk=2+[0,1,2][shop['startw']]
    pl.ec=1; pick=None   # 시작 카드 1장 (원소)
    pl.hp=pl.maxHp(); pl.mp=pl.maxMp()
    steps=0; fl_steps=[]
    for f in range(1,maxf+1):
        pl.floor_heal_used=0; pl.floor_mp_used=0; fs=0
        if P.get('laws'): pl.law=1+P['laws'][min(4,(f-1)//5)]
        if f>1: pl.hp=min(pl.maxHp(),pl.hp+pl.maxHp()*P['floor_heal'])
        boss_f=f%5==0
        a,b,cap=P['count']; n=min(cap,round((a+b*f)*(.6 if boss_f else 1)))
        el_rate=min(P['elite'][2],P['elite'][0]+P['elite'][1]*f) if f>=2 else 0
        foes=[make_enemy(P,f,rng,elite=rng.random()<el_rate) for _ in range(n)]
        # 그룹 나누기
        groups=[]; i=0
        while i<len(foes):
            g=1
            if P['pack'] and f>=3 and rng.random()<P['pack']: g=rng.randint(2,4)
            elif rng.random()<.25: g=2   # 현재도 가끔 둘이 함께 옴
            groups.append(foes[i:i+g]); i+=g
        # 상자
        for _ in range(1+(rng.random()<.35)):
            if rng.random()<.3 and P['name']=='현재': t,ex=roll_weapon_tier(P,f,rng); maybe_weapon(pl,P,f,t,ex)
            else:
                pick_card(pl,rng)
                if P.get('relics') and rng.random()<.04: give_relic(pl,rng)
        # 함정 피해(층당 평균 1회, 숙련자는 절반 회피)
        if rng.random()>pl.tac*.5: hurt(pl,3+f*.5,P)
        for g in groups:
            t=fight(pl,g,P,f,rng,stats); fs+=t
            stats.setdefault('ttk',{}).setdefault(f,[]).append(t/len(g)); 
            if any(e.elite for e in g): stats.setdefault('ttk_el',{}).setdefault(f,[]).append(t)
            if pl.hp<=0: return dict(floor=f,lv=pl.lv,steps=steps+fs,pots=pl.pot_hp,maxpot=pl.maxpot,potused=pl.potused,stone=pl.stone+f,ec=pl.ec,ac=pl.ac,fl_steps=fl_steps,cause='foe')
            # 전투 사이 MP 회복(자연 회복 층 한도 근사)
            pl.mp=min(pl.maxMp(),pl.mp+3)
        if boss_f:
            bt=(BOSS2 if f>=25 else BOSS)[(f//5-1)%4]
            boss=make_enemy(P,f,rng,boss=bt); grp=[boss]+[make_enemy(P,f,rng) for _ in range(2)]
            for e in grp[1:]: e.summoned=True; e.xp=0
            if pl.hp<pl.maxHp()*.6 and pl.pot_hp>0: use_pot(pl,P)
            t=fight(pl,grp,P,f,rng,stats); fs+=t
            stats.setdefault('boss_turns',{}).setdefault(f,[]).append(t)
            if pl.hp<=0: return dict(floor=f,lv=pl.lv,steps=steps+fs,pots=pl.pot_hp,maxpot=pl.maxpot,potused=pl.potused,stone=pl.stone+f,ec=pl.ec,ac=pl.ac,fl_steps=fl_steps,cause='boss')
            t2,ex=roll_weapon_tier(P,f,rng,1 if P['name']!='현재' else 2); maybe_weapon(pl,P,f,t2,ex)
        fs+=P['explore_steps']
        if P['breath'] and fs>P['breath']: hurt(pl,pl.maxHp()*.01*(fs-P['breath']),P)
        steps+=fs; fl_steps.append(fs); pl.stone+=1
        if pl.hp<=0: return dict(floor=f,lv=pl.lv,steps=steps,pots=pl.pot_hp,maxpot=pl.maxpot,potused=pl.potused,stone=pl.stone,ec=pl.ec,ac=pl.ac,fl_steps=fl_steps,cause='breath')
    return dict(floor=maxf+1,lv=pl.lv,steps=steps,pots=pl.pot_hp,maxpot=pl.maxpot,potused=pl.potused,stone=pl.stone,ec=pl.ec,ac=pl.ac,fl_steps=fl_steps,cause='clear')

def batch(P,shop,tac,n=400,el=None,at=None,seed=1,maxf=40):
    rng=random.Random(seed); out=[]; stats={'stall':0}
    for i in range(n):
        e=el or rng.choice(ELEMENTS); a=at or rng.choice(ATTRS)
        out.append(run(P,e,a,shop,tac,rng,maxf,stats))
    fl=sorted(r['floor'] for r in out)
    q=lambda p:fl[min(len(fl)-1,int(p*len(fl)))]
    return dict(median=statistics.median(fl),p10=q(.1),p25=q(.25),p75=q(.75),p90=q(.9),
                steps=round(statistics.mean(r['steps'] for r in out)),
                maxpot=round(statistics.mean(r['maxpot'] for r in out),1),
                stone=round(statistics.mean(r['stone'] for r in out),1),
                stall=stats['stall'],stall_info=stats.get('stall_info',[])[:3],ttk={k:round(statistics.mean(v),1) for k,v in sorted(stats.get('ttk',{}).items()) if k%5==1 or k%5==0},ttk_el={k:round(max(v)) for k,v in sorted(stats.get('ttk_el',{}).items()) if k%5==0},boss_turns={k:round(statistics.mean(v)) for k,v in sorted(stats.get('boss_turns',{}).items())},
                causes={c:sum(r['cause']==c for r in out) for c in('foe','boss','breath','clear')},
                floors=fl)

NEW2 = dict(NEW, name='조정안', hm=(.24,.010), boss_hm=(.20,.006), regen_trait=.025, regen_block=True, vamp=.2, trait_excl=True,
 elite_hp_by_traits=(2.4,2.0,1.8))

NEW3 = dict(NEW2, hm=(.26,.012), am=(.17,.009), leech_cap=.15, leech_step=.03, elite_freeze1=True, fimm=4, evade_cap=.40,
 light_rider=[0,0,3,5,8], light_cap=.35, light_hp=10, stun_card=.08, stun_tier=.05, stun_dmg=.20, shock_per=.07)

NEW4 = dict(NEW3, hm=(.25,.011), wind_card=.04, wind_tier=.02, arcane_skill=.07, shock_per=.08, fire_tier=.20, stun_dmg=.25)

NEW5 = dict(NEW4, relics=True, laws=(0,.05,.10,.15,.20))

FINAL = dict(NEW5, name='확정안', laws=(0,.05,.10,.20,.35), ward_def=1, shock_per=.09, stun_card=.10, evade_cap=.35)

def report(P,sh,tac,n=300,**kw):
    r=batch(P,sh,tac,n,**kw); return {k:v for k,v in r.items() if k!='floors'}

if __name__=='__main__' and len(sys.argv)>1 and sys.argv[1]=='quick':
    import pprint
    for nm,sh in (('강화0',SHOP0),('상점절반',SHOP_HALF),('상점전부',SHOP_FULL)):
        PP=FINAL if len(sys.argv)<3 else globals()[sys.argv[2]]
        print(PP['name'],nm); pprint.pprint(report(PP,sh,1,300),width=200,compact=True)
    sys.exit()
if __name__=='__main__':
    for P in (CUR,NEW):
        for nm,sh in (('강화0',SHOP0),('상점절반',SHOP_HALF),('상점전부',SHOP_FULL)):
            for tac in (0,.6,1):
                r=batch(P,sh,tac,300)
                print(P['name'],nm,f'tac{tac}',{k:v for k,v in r.items() if k!='floors'})
