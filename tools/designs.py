from px import *
Y='#fff27a';W='#fffbe8';RED='#ff3a2a';CY='#c8ffff';PU='#e6c4ff';DK='#1a0a10'
def lord():
    p=Px(32,32)
    p.poly([(15,12),(3,3),(1,9),(3,10),(0,15),(4,15),(2,21),(7,18),(9,22),(13,17)],MEM)   # 날개
    for a,b in[((14,12),(3,4)),((13,14),(1,15)),((13,15),(3,21))]:p.line(*a,*b,OBS)
    p.poly([(13,8),(10,6),(8,3),(7,0),(9,1),(11,4),(14,6),(15,7)],OBS)                      # 뿔
    p.ell(16,9,5,4,CRIM)                                                                     # 머리
    p.poly([(9,14),(16,12),(16,24),(12,24),(11,20)],CRIM)                                    # 몸통
    p.ell(10,14,3,2.5,OBS)                                                                   # 어깨 갑주
    p.path([(9,15),(6,19),(5,23)],CRIM,3)                                                    # 팔
    p.rect(3,24,7,25,BONE);p.put(3,26,BONE);p.put(5,26,BONE);p.put(7,26,BONE)                  # 손톱
    p.rect(11,24,16,25,IRON);p.rect(12,26,14,29,CRIM);p.rect(11,30,14,31,OBS)               # 허리·다리
    p.mirror()
    for x,y in[(7,0),(24,0)]:p.put(x,y,glow('#ff5a3a'))
    for x,y in[(13,8),(14,8),(17,8),(18,8)]:p.put(x,y,glow(Y))
    p.rect(13,11,18,12,DK);[p.put(x,11,W) for x in(13,15,16,18)];p.put(14,12,W);p.put(17,12,W)
    p.poly([(15,15),(17,15),(18,18),(16,21),(14,18)],LAVA);p.put(16,17,glow(W));p.put(15,17,glow('#fff2b0'))
    p.line(14,18,12,20,glow('#f39032'));p.line(18,18,20,21,glow('#f39032'))
    p.rect(15,24,16,25,GOLD)
    for x,y,c in[(4,22,'#ff9a3a'),(5,21,'#ffd36a'),(26,22,'#ff9a3a'),(27,21,'#ffd36a'),(4,20,'#ff5a2a'),(27,19,'#ff5a2a')]:p.put(x,y,glow(c))
    return p.render()
def lord2():
    p=Px(40,40)
    p.poly([(19,15),(4,2),(2,8),(0,7),(1,14),(3,15),(0,21),(5,20),(3,27),(9,23),(12,27),(16,21)],('#a8301a','#e0601e','#ffb040'))  # 불꽃 날개
    for a,b in[((18,15),(4,4)),((17,17),(1,15)),((16,19),(4,25))]:p.line(*a,*b,LAVA)
    p.poly([(16,9),(12,6),(10,2),(9,0),(11,0),(13,3),(17,7)],OBS);p.poly([(18,8),(16,4),(16,0),(18,1),(19,5)],OBS)       # 네 뿔
    p.ell(20,11,5.5,4.5,CRIM)
    p.poly([(11,17),(20,15),(20,30),(15,30),(13,25)],CRIM)
    p.ell(12,17,4,3,OBS);p.poly([(9,15),(8,12),(11,14)],OBS)                                                            # 어깨 갑주·가시
    p.path([(11,19),(8,24),(7,28)],CRIM,3);p.rect(5,29,9,30,BONE)
    p.rect(14,30,20,32,IRON);p.rect(15,33,18,36,CRIM);p.rect(14,37,18,39,OBS)
    p.mirror()
    # 오른손 대검 (비대칭)
    for y in range(2,30):
        for x in range(30,40):p.m[y][x]=None
    p.poly([(31,29),(34,29),(38,3),(36,1),(35,3)],OBS);p.rect(28,29,37,30,GOLD);p.rect(31,31,33,35,OBS);p.put(32,36,GOLD)
    for y in range(4,28):p.put(34.6+(28-y)*.13,y,glow('#ffb040'))
    for y in range(6,27,4):p.put(35.6+(28-y)*.13,y,glow('#fff2b0'))
    for x,y in[(9,0),(16,0),(23,0),(30,0)]:p.put(x,y,glow('#ffd36a'))
    for x,y in[(17,10),(18,10),(21,10),(22,10)]:p.put(x,y,glow(Y))
    p.rect(17,13,22,14,DK);[p.put(x,13,W) for x in(17,19,20,22)];p.put(18,14,W);p.put(21,14,W)
    p.poly([(18,18),(21,18),(23,22),(20,26),(16,22)],LAVA);p.ell(19.5,21.5,1,1.5,glow(W))
    for a,b in[((17,23),(14,27)),((22,23),(25,27)),((15,18),(12,21)),((23,18),(27,21)),((19,27),(19,30))]:p.line(*a,*b,glow('#f39032'))
    p.line(12,16,10,18,glow('#ff7a2a'));p.line(27,16,29,18,glow('#ff7a2a'))
    for x in range(6,34,2):p.put(x,39,glow('#ff3a2a'))
    p.put(5,38,glow('#ff3a2a'));p.put(34,38,glow('#ff3a2a'))
    return p.render()
def queen():
    p=Px(32,32)
    legs=[[(12,16),(6,9),(1,15)],[(12,18),(5,14),(0,22)],[(12,20),(6,20),(2,28)],[(13,22),(9,26),(6,31)]]
    for L in legs:p.line(*L[0],*L[1],CHIT,2);p.line(*L[1],*L[2],CHIT,1)
    p.ell(16,9,9,7,CHIT)                         # 복부
    p.ell(16,20,6,4.5,CHIT)                      # 머리가슴
    p.mirror()
    for L in legs:p.put(*L[1],glow('#8e2430'));p.put(31-L[1][0],L[1][1],glow('#8e2430'))
    p.poly([(13,4),(19,4),(16,8.5),(19,13),(13,13),(16,8.5)],('#6a1420','#b8283a','#ff5a5a'));p.put(16,8,glow('#ff7a6a'))   # 붉은 문양
    for x,y in[(10,7),(9,10),(22,7),(23,10)]:p.put(x,y,glow('#b8283a'))
    for x in(12,14,16,18,20):p.put(x,15,glow('#f8d86a'));p.put(x,14,glow('#c8962e')) if x in(12,16,20) else None   # 왕관 가시
    p.rect(13,18,14,19,glow(Y));p.rect(17,18,18,19,glow(Y))
    for x,y in[(12,17),(15,17),(16,17),(19,17)]:p.put(x,y,glow('#ffb040'))
    p.rect(14,24,14,26,BONE);p.rect(17,24,17,26,BONE);p.put(14,27,glow('#a8f070'));p.put(17,28,glow('#a8f070'));p.put(14,29,glow('#4fa040'))
    return p.render()
def queen2():
    p=Px(40,40)
    legs=[[(14,22),(6,13),(1,20)],[(14,24),(5,19),(0,28)],[(14,26),(7,26),(2,35)],[(15,28),(10,33),(8,39)]]
    for L in legs:p.line(*L[0],*L[1],CHIT,2);p.line(*L[1],*L[2],BONE,1)
    p.ell(20,12,12,9,CHIT)
    p.ell(20,26,7,5,CHIT)
    p.poly([(17,25),(17,17),(15,12),(17,10),(20,15),(20,25)],BONE)    # 여왕 상반신
    p.ell(20,8,3,3,BONE)
    p.path([(17,15),(13,13),(11,9)],BONE,1)
    p.mirror()
    for L in legs:
        for (x,y) in[L[2]]:p.put(x,y,glow('#f6efda'));p.put(39-x,y,glow('#f6efda'))
    for c in[(9,9,2),(31,9,2),(12,15,1.5),(28,15,1.5),(20,4,0)]:
        if c[2]:p.ell(c[0],c[1],c[2],c[2],('#3a8a30','#7be36a','#d8ffb0'))
    for x,y in[(9,9),(31,9)]:p.put(x,y,glow('#f0ffe0'))
    p.poly([(18,2),(19,0),(20,2),(21,0),(22,2),(22,4),(18,4)],GOLD)
    p.put(20,3,glow(RED))
    p.rect(18,7,19,8,DK);p.rect(21,7,22,8,DK);p.put(18,8,glow(Y));p.put(22,8,glow(Y))
    p.rect(19,10,21,10,DK);p.put(20,10,W)
    for x,y in[(17,24),(23,24)]:p.rect(x,y,x+0,y+1,glow(Y))
    for y in(16,18,20,22):p.line(18,y,22,y,'#8a7c62')
    p.line(20,13,20,25,'#8a7c62')
    p.rect(18,30,18,32,BONE);p.rect(22,30,22,32,BONE);p.put(18,33,glow('#a8f070'));p.put(22,34,glow('#a8f070'))
    for x,y in[(3,4),(36,6),(1,30),(38,24),(5,38),(34,36),(10,1),(29,2)]:p.put(x,y,glow('#7be36a'))
    for x,y in[(4,5),(35,7),(2,31),(37,25)]:p.put(x,y,glow('#a8f070'))
    return p.render()
def giant():
    p=Px(32,32)
    p.poly([(5,10),(6,3),(8,9)],ICE);p.poly([(8,9),(10,4),(12,10)],ICE)
    p.ell(7,13,4.5,4,STONE)                                    # 어깨
    p.rect(10,11,16,25,STONE)                                  # 몸통
    p.ell(16,8,4,3.5,STONE)                                    # 머리
    p.path([(6,16),(5,21)],STONE,4);p.ell(5,24,3.5,3,STONE)    # 팔·주먹
    p.rect(10,26,14,29,STONE);p.rect(9,30,14,31,('#2a3650','#46587a','#6a80a8'))
    p.mirror()
    p.rect(12,7,19,7,('#26304a','#26304a','#26304a'))
    p.rect(13,8,14,8,glow(CY));p.rect(17,8,18,8,glow(CY))
    p.rect(14,11,17,11,'#26304a')
    for x,y in[(15,15),(16,15),(14,16),(17,16),(15,17),(16,17),(15,18),(16,18),(14,19),(17,19),(15,20),(16,20)]:p.put(x,y,glow('#7cf0ff'))
    p.put(15,17,glow('#ffffff'));p.put(16,18,glow('#ffffff'))
    for x,y in[(11,13),(20,13),(12,22),(19,22)]:p.rect(x,y,x,y+1,ICE)
    for a,b in[((11,16),(13,19)),((20,17),(18,20)),((5,12),(7,14)),((26,12),(24,14)),((3,23),(5,25)),((28,23),(26,25))]:p.line(*a,*b,'#26304a')
    p.rect(12,6,19,6,STONE)
    for x,y in[(2,27),(29,27),(3,28),(28,28),(12,5),(19,5)]:p.put(x,y,glow('#dcf6ff'))
    return p.render()
def giant2():
    p=Px(40,40)
    p.poly([(4,15),(3,1),(7,14)],ICE);p.poly([(7,13),(9,4),(12,13)],ICE);p.poly([(11,12),(13,7),(14,12)],ICE)
    p.ell(9,17,5,4.5,STONE)
    p.rect(13,14,20,31,STONE)
    p.ell(20,11,4,3.5,STONE)
    p.path([(8,21),(7,27)],STONE,4);p.ell(7,30,4,3,STONE)
    p.rect(13,32,18,35,STONE);p.rect(12,36,18,38,('#2a3650','#46587a','#6a80a8'))
    p.mirror()
    # 오른팔: 얼음 망치
    for y in range(17,34):
        for x in range(28,40):p.m[y][x]=None
    p.ell(30,17,5,4.5,STONE);p.path([(31,21),(33,27)],STONE,4);p.rect(30,27,38,35,ICE);p.rect(33,24,35,27,STONE)
    p.rect(15,10,24,10,'#26304a');p.rect(16,11,17,11,glow(CY));p.rect(22,11,23,11,glow(CY))
    p.rect(18,14,21,14,'#26304a')
    for i,c in enumerate(['#7cf0ff','#8affc8','#b8a0ff','#7cf0ff','#ffffff']):
        p.ell(19.5,22,4-i*.7,4-i*.7,glow(c))
    for a in range(0,360,40):
        import math;x=19.5+math.cos(math.radians(a))*9;y=3+math.sin(math.radians(a))*2.2;p.put(x,y,glow('#dcf6ff'))
    for x,y in[(1,39),(38,39),(3,38),(36,38),(6,39),(33,39),(10,39),(29,39)]:p.put(x,y,glow('#dcf6ff'))
    for x,y in[(31,30),(34,32),(36,29)]:p.put(x,y,glow('#ffffff'))
    return p.render()
def king():
    p=Px(32,32)
    p.poly([(9,10),(16,9),(16,31),(12,29),(9,31),(5,29),(7,18)],CLOTH)    # 망토
    p.ell(16,6,4.5,4,BONE)                                                   # 두개골
    p.rect(13,9,16,10,BONE)
    p.poly([(11,3),(11,0),(13,2),(15,0),(16,2),(16,4),(11,4)],GOLD)          # 왕관
    p.ell(11,12,2.5,2,GOLD)                                                  # 견갑
    p.rect(15,11,16,22,BONE)                                                 # 척추
    for y in(13,15,17):p.line(12,y,15,y+1,BONE)
    p.path([(10,13),(9,18),(10,22)],BONE)
    p.rect(13,21,16,22,GOLD)
    p.path([(14,23),(13,27),(13,30)],BONE);p.rect(12,31,14,31,BONE)
    p.mirror()
    for x in(13,18):p.rect(x,5,x+1,6,DK)
    p.put(13,6,glow('#d2aaff'));p.put(18,6,glow('#d2aaff'));p.put(14,5,glow(PU));p.put(17,5,glow(PU))
    p.put(15,8,DK);p.put(16,8,DK);[p.put(x,10,DK) for x in(14,16,18)]
    p.put(15,1,glow(RED));p.put(16,1,glow(RED))
    # 활 (왼손)
    p.path([(5,8),(3,12),(3,20),(5,24)],('#5c3a22','#a06e3c','#d8a060'),1);p.line(5,8,5,24,glow('#efe6d0'));p.rect(3,15,4,16,GOLD)
    for x,y in[(24,4),(26,8),(7,3),(27,14)]:p.put(x,y,glow('#b86cff'))
    return p.render()
def king2():
    p=Px(40,40)
    for a,b in[((14,12),(3,3)),((14,13),(1,10)),((14,14),(2,17))]:p.line(*a,*b,BONE,2)       # 해골 날개
    for x,y in[(3,3),(1,10),(2,17)]:p.put(x,y,glow('#f6efda'))
    p.poly([(11,13),(20,12),(20,39),(15,37),(11,39),(6,37),(8,22)],CLOTH)
    p.ell(20,8,4.5,4,BONE);p.rect(17,11,20,12,BONE)
    p.poly([(14,5),(14,1),(16,3),(18,0),(20,2),(20,6),(14,6)],GOLD)
    p.ell(13,15,3.5,2.5,IRON);p.poly([(10,14),(9,11),(12,13)],GOLD)
    p.rect(14,14,20,27,IRON);p.rect(19,14,20,27,BONE)
    for y in(17,20,23):p.line(15,y,18,y,GOLD)
    p.path([(12,16),(11,22),(12,27)],BONE)
    p.rect(15,28,20,29,GOLD)
    p.path([(17,30),(16,35),(16,38)],IRON,2);p.rect(15,39,17,39,GOLD)
    p.mirror()
    for x in(17,22):p.rect(x,7,x+1,8,DK)
    for x,y in[(17,8),(22,8),(18,7),(21,7)]:p.put(x,y,glow('#e6c4ff'))
    p.put(19,10,DK);p.put(20,10,DK);[p.put(x,12,DK) for x in(18,20,22)]
    for x,y,c in[(15,0,'#b86cff'),(18,0,'#d2aaff'),(21,0,'#d2aaff'),(24,0,'#b86cff'),(16,1,'#e6c4ff'),(23,1,'#e6c4ff'),(19,1,'#ffffff'),(20,1,'#ffffff')]:p.put(x,y,glow(c))
    p.put(19,4,glow(RED));p.put(20,4,glow(RED))
    # 뼈 장궁 + 영혼 시위 (왼손)
    p.path([(6,6),(3,12),(3,26),(6,32)],BONE,2);p.line(6,6,6,32,glow('#d2aaff'));p.rect(2,18,4,20,SOUL)
    for x,y in[(32,6),(35,14),(33,22),(8,3)]:
        p.put(x,y,glow('#f6efda'));p.put(x+1,y,glow('#f6efda'));p.put(x,y+1,glow('#43237a'));p.put(x+1,y+1,glow('#d2aaff'))
    return p.render()
ALL=[('lord','심연의 군주',lord),('lord2','멸망의 화염왕',lord2),('queen','거미 여왕',queen),('queen2','역병의 여제',queen2),('giant','서리 거인',giant),('giant2','빙하 거신',giant2),('king','해골 왕',king),('king2','불멸의 망자왕',king2)]
