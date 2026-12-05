/* 심연의 계단 — 게임 데이터: 적·보스·특성·함정·무기·카드·스킬
 * js 파일들은 index.html 순서대로 읽히며 최상위 선언을 서로 공유한다 (빌드 단계 없음). */
/* ================= 데이터 ================= */
const RAR=[{n:'일반',c:'#b9b4c8'},{n:'희귀',c:'#4fa3ff'},{n:'영웅',c:'#b86cff'},{n:'전설',c:'#ffb43a'}];
const STC={burn:'#ff8a3a',poison:'#7be36a',chill:'#8fe0ff',bleed:'#ff4d6a',shock:'#ffe14d'};
const STN={burn:'화상',poison:'독',chill:'냉기',bleed:'출혈',shock:'감전'};
const EN={
 rat:{n:'굴쥐',hp:9,atk:3,def:0,xp:3,min:1,d:'떼로 몰려드는 약한 쥐'},
 slime:{n:'슬라임',hp:15,atk:3,def:1,xp:4,min:1,d:'느리지만 단단하다'},
 bat:{n:'흡혈박쥐',hp:8,atk:4,def:0,xp:4,min:2,speed:2,erratic:true,fly:true,d:'한 걸음에 두 칸, 불규칙하게 날아다닌다'},
 thief:{n:'도둑 고블린',hp:16,atk:3,def:1,xp:7,min:2,ai:'thief',d:'물약을 훔쳐 달아난다. 잡으면 돌려받는다'},
 skel:{n:'해골 전사',hp:22,atk:6,def:2,xp:7,min:3,d:'평범한 근접 전사'},
 archer:{n:'해골 궁수',hp:14,atk:5,def:1,xp:7,min:3,range:5,proj:'arrow',d:'5칸 밖에서 활을 쏜다'},
 bomber:{n:'폭탄 딱정벌레',hp:10,atk:10,def:0,xp:6,min:3,ai:'bomb',d:'옆에 붙으면 다음 걸음 자폭. 죽을 때도 터진다'},
 spider:{n:'독거미',hp:16,atk:4,def:1,xp:7,min:4,poison:2,d:'물리면 독 2'},
 mimic:{n:'미믹',hp:40,atk:9,def:3,xp:16,min:4,ai:'mimic',d:'보물상자로 위장한다. 잡으면 진짜 상자를 남긴다'},
 spear:{n:'해골 창병',hp:24,atk:8,def:2,xp:10,min:5,ai:'spear',d:'일직선 2칸 찌르기를 예고한다 — 비켜서라'},
 healer:{n:'역병 사제',hp:18,atk:4,def:1,xp:11,min:5,ai:'healer',range:4,proj:'poison',poison:2,d:'3걸음마다 주변 적을 치유한다. 먼저 잡아라'},
 wraith:{n:'망령',hp:18,atk:7,def:0,xp:10,min:5,ai:'phase',fly:true,d:'벽을 통과하고 물리 공격을 30% 회피'},
 orc:{n:'오크 광전사',hp:34,atk:8,def:3,xp:11,min:6,trait:'berserk',d:'체력이 낮아지면 1.5배로 친다'},
 imp:{n:'화염 임프',hp:12,atk:5,def:0,xp:9,min:6,ai:'imp',speed:2,erratic:true,burn:2,fly:true,d:'지나간 자리에 불길을 남긴다'},
 shaman:{n:'화염 주술사',hp:20,atk:6,def:1,xp:11,min:7,range:4,burn:2,proj:'efire',d:'불덩이를 던진다'},
 wisp:{n:'서리 정령',hp:14,atk:4,def:0,xp:10,min:8,range:4,proj:'ice',chill:1,fly:true,d:'냉기를 쌓아 3스택이면 1걸음 얼린다'},
 gargoyle:{n:'가고일',hp:45,atk:10,def:7,xp:16,min:8,ai:'statue',d:'가까이 가기 전까지 석상인 척한다. 단단하다'},
 golem:{n:'바위 골렘',hp:60,atk:11,def:6,xp:18,min:9,speed:.5,trait:'unstoppable',d:'느리지만 강하고 빙결·기절이 안 통한다'}
};
const BOSSES=[
 {spr:'lord',n:'심연의 군주',hp:130,atk:9,def:3,xp:60,range:4,burn:3,proj:'efire',kind:'lord',d:'발밑에 화염진을 예고 후 폭발, 망자 소환'},
 {spr:'queen',n:'거미 여왕',hp:150,atk:8,def:3,xp:70,range:4,poison:3,proj:'poison',kind:'queen',d:'거미줄을 깔고 새끼 거미를 부른다'},
 {spr:'giant',n:'서리 거인',hp:210,atk:12,def:5,xp:80,chill:2,kind:'giant',speed:.5,d:'주변 2칸 냉기 폭발을 예고한다. 느리다'},
 {spr:'king',n:'해골 왕',hp:170,atk:10,def:4,xp:90,range:5,proj:'arrow',kind:'king',d:'해골 군단을 부르고, 한 번 되살아난다'}
];
const BOSSES2=[
 {spr:'lord2',n:'멸망의 화염왕',hp:175,atk:11,def:4,xp:120,range:5,burn:4,proj:'efire',kind:'lord',evo:true,d:'화염진을 두 곳에 동시에 그리고, 불꽃 날개로 망자를 부른다'},
 {spr:'queen2',n:'역병의 여제',hp:200,atk:10,def:4,xp:130,range:5,poison:4,proj:'poison',kind:'queen',evo:true,d:'거미줄을 넓게 뿌리고 새끼 거미 떼를 부른다'},
 {spr:'giant2',n:'빙하 거신',hp:280,atk:14,def:6,xp:140,chill:3,kind:'giant',speed:.5,evo:true,d:'주변 3칸 냉기 폭발. 얼음 망치가 무겁다'},
 {spr:'king2',n:'불멸의 망자왕',hp:220,atk:12,def:5,xp:150,range:6,proj:'arrow',kind:'king',evo:true,d:'더 큰 군단을 부르고, 두 번 되살아난다'}
];
/* 구간 보스: 종류는 테마(P.bands), 수치는 원래 그 구간 보스 값 (난이도 곡선 유지). 이미 만난 종류면 진화체 */
const bossDef=f=>{const i=f/5-1,orig=(i>=4?BOSSES2:BOSSES)[i%4];if(!P)return orig;const b=bandAt(i),src=(b.evo?BOSSES2:BOSSES).find(x=>x.kind===b.bk)||orig;return Object.assign({},src,{hp:orig.hp,atk:orig.atk,def:orig.def,xp:orig.xp});};
/* 이번 구간의 보스 (보스층이면 이 층) */
const nextBoss=()=>bossDef(Math.ceil(floor/5)*5);
const TR={
 vamp:{n:'흡혈',c:'#ff4d6a',d:'준 피해의 40% 회복'},regen:{n:'재생',c:'#7be36a',d:'매 걸음 최대 HP 6% 회복'},split:{n:'분열',c:'#94dc62',d:'죽으면 둘로 갈라진다'},
 volatile:{n:'폭발',c:'#ff8a3a',d:'죽을 때 주변 1칸 폭발'},thorny:{n:'가시',c:'#c9a0ff',d:'근접 피해의 25% 반사'},swift:{n:'신속',c:'#a6e6ff',d:'한 걸음에 두 번 움직인다'},
 armored:{n:'강철',c:'#d8d2e6',d:'방어력 +50%, 스킬 피해 -30%'},fiery:{n:'화염',c:'#ff8a3a',d:'공격 시 화상 2'},venomous:{n:'맹독',c:'#7be36a',d:'공격 시 독 2'},
 frosty:{n:'냉기',c:'#8fe0ff',d:'공격 시 냉기 1'},berserk:{n:'광폭',c:'#ff6a5a',d:'HP 40% 이하에서 공격력 1.5배'},unstoppable:{n:'불굴',c:'#f7d98e',d:'빙결·기절 면역'},blink:{n:'순간이동',c:'#b86cff',d:'4걸음마다 플레이어 옆으로 이동'}
};
const TRAPS={spike:{n:'가시 함정',d:'밟으면 피해 + 출혈 2'},dart:{n:'화살 함정',d:'밟으면 벽에서 화살이 날아온다'},gas:{n:'독가스 함정',d:'밟으면 4걸음 동안 독가스 구름'},alarm:{n:'경보 함정',d:'층의 적이 모두 몰려오고 2마리가 더 나타난다'},web:{n:'거미줄',d:'걸리면 1걸음 행동 불가'},vent:{n:'화염 분사구',d:'3걸음마다 불을 뿜는다. 직전 걸음에 붉게 달아오른다'}};
const HAZ={lava:{n:'용암',d:'밟을 때마다 화상 4 + 피해'},mire:{n:'독늪',d:'밟을 때마다 독 3'},frost:{n:'얼음 바닥',d:'밟을 때마다 냉기 1'},fire:{n:'불길',d:'밟으면 화상 3'},gas:{n:'독가스',d:'안에 있으면 매 걸음 독 2'}};
const WT={
 sword:{n:'검',atk:2,anim:'swing',d:'균형 잡힌 휘두르기'},axe:{n:'도끼',atk:4,anim:'cleave',d:'크게 베기 · 양옆 적도 50% 피해'},
 dagger:{n:'단검',atk:1,anim:'stab',crit:.12,d:'두 번 찌르기 (각 65%) · 치명 +12%'},spear:{n:'창',atk:2,anim:'thrust',d:'찌르기 · 바로 뒤의 적까지 관통 (70%)'},
 hammer:{n:'망치',atk:5,anim:'slam',d:'내려찍기 · 25% 확률로 1걸음 기절'},bow:{n:'활',atk:2,anim:'bow',range:6,d:'F 사격 (사거리 6) · 근접은 60%'},
 staff:{n:'지팡이',atk:1,anim:'staff',range:5,spell:.2,d:'F 마력탄 (사거리 5) · 스킬 피해 +20%'},
 /* 3단계 신규: 근접 4 · 원거리 4 */
 scythe:{n:'대낫',atk:3,anim:'cleave',d:'앞쪽 휩쓸기 · 정면과 양 대각 3칸 (옆 70%)'},
 flail:{n:'사슬추',atk:3,anim:'swing',reach:2,d:'2칸 앞의 적까지 닿음 (사이가 비어 있을 때) · 맞은 적을 1칸 끌어옴'},
 gauntlet:{n:'건틀릿',atk:2,anim:'stab',d:'두 번 치기 (각 60%) · 10% 확률 기절 · 흡혈·상태이상은 첫 타만'},
 shield:{n:'전투 방패',atk:1,anim:'slam',d:'방패 치기 · 친 뒤 1걸음 동안 받는 피해 -30%'},
 crossbow:{n:'석궁',atk:4,anim:'bow',range:7,reload:1,shotMul:1.3,d:'F 정밀 사격 (사거리 7, 피해 130%) · 쏜 뒤 1걸음 장전'},
 sling:{n:'투석구',atk:2,anim:'staff',range:5,arc:true,d:'F 투척 (사거리 5, 장애물 너머) · 15% 기절 · 1칸 밀어냄'},
 chakram:{n:'차크람',atk:2,anim:'staff',range:4,line:true,shotMul:.7,d:'F 직선 투척 (사거리 4) · 길 위의 모든 적 70%, 같은 적은 한 번만'},
 musket:{n:'화승총',atk:5,anim:'bow',range:7,reload:2,shotMul:1.6,loud:true,d:'F 강한 사격 (사거리 7, 피해 160%) · 쏜 뒤 2걸음 장전 · 소리에 적이 깸'}
};
/* 무기 분류: 근접 칸 / 원거리 칸 */
const wCls=t=>WT[t]&&WT[t].range?'ranged':'melee';
/* 무기 등급 6단계 (계승·저주는 8단계에서). 카드 등급 RAR과 따로 쓴다 */
const WRAR=[{n:'일반',c:'#9a96a6'},{n:'고급',c:'#5fd068'},{n:'희귀',c:'#4fa3ff'},{n:'영웅',c:'#b86cff'},{n:'전설',c:'#ffb43a'},{n:'신화',c:'#ff5a3a'}];
const AFX={burn:{n:'화염',d:v=>`공격 시 화상 +${v}`},poison:{n:'맹독',d:v=>`공격 시 독 +${v}`},chill:{n:'서리',d:v=>`공격 시 냉기 +${v}`},bleed:{n:'톱니',d:v=>`공격 시 출혈 +${v}`},shock:{n:'뇌전',d:v=>`공격 시 감전 +${v}`},leech:{n:'흡혈',d:v=>`흡혈 +${v}% (근접·사격)`},crit:{n:'예리함',d:v=>`치명타 +${v}%`},atk:{n:'강철',d:v=>`공격력 +${v}`},mana:{n:'마나',d:v=>`처치 시 MP +${v}`},hp:{n:'생명',d:v=>`최대 HP +${v}`}};
const LEG={scythe:['수확자의 대낫','vamp'],flail:['종지기의 사슬','nova'],gauntlet:['거인의 주먹','frenzy'],shield:['맹세의 방패','nova'],crossbow:['저격자의 석궁','thunder'],sling:['별똥 투석구','frenzy'],chakram:['달무리 차크람','thunder'],musket:['용의 숨결','nova'],sword:['여명의 검','nova'],axe:['피의 도끼','vamp'],dagger:['그림자 송곳니','frenzy'],spear:['폭풍 창','thunder'],hammer:['지진의 망치','nova'],bow:['천둥의 활','thunder'],staff:['별무리 지팡이','frenzy']};
const SPEC={nova:'처치 시 빛의 파동 (주변에 공격력 60%)',thunder:'공격 시 25% 확률 낙뢰 (공격력 80% + 감전 3)',vamp:'흡혈 +6%, 처치 시 HP +4',frenzy:'처치 시 모든 스킬 재사용 대기 -1'};
const CATN={stat:'강화',effect:'상태이상',synergy:'시너지',skill:'스킬',combo:'연계 스킬',essence:'정수',unique:'전직'};
const has=k=>(P.ups[k]||0)>0;
const CARDS={
 atk:{n:'날카로운 칼날',g:'검',c:'stat',r:0,max:10,d:n=>`공격력 +3\n합계 +${3*n}`},
 def:{n:'강철 피부',g:'갑',c:'stat',r:0,max:8,d:n=>`방어력 +2 (받는 피해 감소)\n합계 +${2*n}`},
 vit:{n:'활력',g:'생',c:'stat',r:0,max:10,d:n=>`최대 HP +15, 즉시 15 회복\n합계 +${15*n}`},
 mind:{n:'명상',g:'명',c:'stat',r:0,max:6,d:n=>`최대 MP +10\n합계 +${10*n}`},
 regen:{n:'재생',g:'재',c:'stat',r:0,max:6,d:n=>`전투 중 매 걸음 HP +${(.5*n).toFixed(1)}\n층마다 최대 HP의 ${15+10*n}%까지`},
 thorns:{n:'가시 갑옷',g:'가',c:'stat',r:0,max:8,d:n=>`근접 피격 시 공격자에게 ${3*n} 반사 피해`},
 crit:{n:'급소 간파',g:'급',c:'stat',r:1,max:6,d:n=>`치명타 확률 +7% (피해 1.8배)\n카드 합계 +${7*n}%`},
 leech:{n:'흡혈',g:'혈',c:'stat',r:1,max:6,d:n=>`근접·사격 피해의 ${4*n}%만큼 HP 회복`},
 rage:{n:'광전사',g:'분',c:'stat',r:1,max:5,d:n=>`근접 공격마다 분노 +1 (최대 ${4*n})\n분노 1당 공격력 +1, 피격 시 절반 소멸`},
 manaflow:{n:'마나 순환',g:'순',c:'stat',r:1,max:5,d:n=>`적 처치 시 MP +${3*n}`},
 luck:{n:'행운의 동전',g:'운',c:'stat',r:1,max:4,d:n=>`높은 등급 카드·무기가 더 자주 등장\n함정 발견 확률 +${10*n}%`},
 focus:{n:'집중',g:'집',c:'stat',r:2,max:2,d:n=>`모든 스킬 재사용 대기 -${n}걸음`},
 titan:{n:'거인의 심장',g:'거',c:'stat',r:2,max:3,d:n=>`최대 HP +30, 방어력 +2, 즉시 30 회복\n합계 HP +${30*n}, 방어 +${2*n}`},
 echo:{n:'메아리',g:'메',c:'stat',r:3,max:2,d:n=>`스킬 사용 시 ${20*n}% 확률로\nMP 없이 한 번 더 시전`},
 phoenix:{n:'불사조의 깃털',g:'봉',c:'stat',r:3,max:1,d:()=>`쓰러질 때 한 번 HP 50%로 부활`},
 ember:{n:'불씨 타격',g:'불',c:'effect',r:0,max:8,d:n=>`공격 시 화상 +${n}\n화상: 매 걸음 스택만큼 피해, 1씩 감소`},
 venom:{n:'전염',g:'독',c:'effect',r:0,max:8,d:n=>`원소 상태 걸린 적을 처치하면\n그 상태의 ${10*n}%를 주변 1칸 적에게 옮김\n(옮겨 간 상태는 다시 퍼지지 않음)`},
 serrate:{n:'톱날',g:'톱',c:'effect',r:0,max:8,d:n=>`공격 시 출혈 +${n}\n출혈: 적이 움직일 때마다 스택×2 피해`},
 frost:{n:'서리 손길',g:'빙',c:'effect',r:1,max:6,d:n=>`공격 시 냉기 +${n}\n냉기 3스택마다 2걸음 빙결 (이후 3걸음 면역)`},
 static:{n:'정전기',g:'전',c:'effect',r:1,max:8,d:n=>`공격 시 감전 +${n}\n감전: 스택당 받는 피해 +8% (최대 80%)`},
 hemo:{n:'혈류',g:'류',c:'synergy',r:1,max:4,req:()=>has('serrate'),d:n=>`출혈 중인 적을 공격하면\n출혈 스택×${n} 추가 피해`},
 combust:{n:'연소 폭발',g:'폭',c:'synergy',r:2,max:4,req:()=>has('ember'),d:n=>`화상 걸린 적 처치 시 폭발\n화상 스택×${2*n} 피해, 주변에 화상 절반 전이`},
 plague:{n:'역병',g:'역',c:'synergy',r:2,max:4,req:()=>has('venom'),d:n=>`퍼짐 반경 +1, 퍼짐 양 +${20*n}%`},
 shatter:{n:'산산조각',g:'쇄',c:'synergy',r:2,max:4,req:()=>has('frost'),d:n=>`빙결된 적에게 피해 +${50*n}%\n빙결된 적 처치 시 주변 냉기 +2`},
 conduct:{n:'전도',g:'도',c:'synergy',r:2,max:3,req:()=>has('static'),d:n=>`감전된 적을 때리면 ${30*n}% 확률로\n주변 적에게 번개 전이`},
 execute:{n:'처형',g:'처',c:'synergy',r:2,max:3,req:()=>(P.ups.crit||0)>=2,d:n=>`HP ${8+4*n}% 이하 일반 적을\n근접 공격하면 즉사`},
 neuro:{n:'신경독',g:'신',c:'synergy',r:1,max:3,req:()=>has('venom')||has('toxic'),d:n=>`원소 상태 걸린 적은 매 걸음 ${8*n}% 확률로 마비 1걸음\n(마비 후 4걸음 면역, 보스 제외)`},
 mastery:{n:'무기 숙련',g:'숙',c:'stat',r:1,max:4,d:n=>`무기 공격력 +${25*n}%`},
 holy:{n:'신성 타격',g:'성',c:'effect',r:0,max:6,d:n=>`언데드(해골·망령·해골왕)에게\n근접 피해 +${20*n}%`},
 stone:{n:'바위 주먹',g:'권',c:'effect',r:0,max:6,d:n=>`근접 공격 시 ${6*n}% 확률로 1걸음 기절\n(기절 후 4걸음 면역)`},
 tremor:{n:'대지의 갑주',g:'갑',c:'stat',r:0,max:6,d:n=>`방어력 +1, 최대 HP +8\n합계 방어 +${n}, HP +${8*n}`},
 aftershock:{n:'여진',g:'여',c:'synergy',r:1,max:4,req:()=>has('stone')||has('quake'),d:n=>`기절한 적에게 피해 +${25*n}%`},
 evade:{n:'바람걸음',g:'풍',c:'stat',r:0,max:6,d:n=>`적의 공격 회피 +${5*n}%\n(회피 합계 최대 50%)`},
 tailwind:{n:'순풍',g:'순',c:'effect',r:1,max:5,d:n=>`이동한 바로 다음 걸음 근접 공격\n피해 +${15*n}%`},
 voidtouch:{n:'공허의 손길',g:'촉',c:'effect',r:2,max:4,hs:'void',d:n=>`근접 공격 시 적 최대 HP의 ${(1.5*n).toFixed(1)}%\n추가 피해 (보스는 절반)`},
 voidshell:{n:'공허의 껍질',g:'각',c:'stat',r:2,max:3,hs:'void',d:n=>`받은 피해의 ${10*n}%를 MP로 전환`},
 entropy:{n:'엔트로피',g:'혼',c:'effect',r:2,max:4,hs:'chaos',d:n=>`근접 공격 시 무작위 상태이상 +${n}`},
 chaosheart:{n:'혼돈의 심장',g:'심',c:'stat',r:3,max:2,hs:'chaos',d:n=>`원소 반응이 일어날 때마다 MP +${2*n}`},
 decay:{n:'부식',g:'식',c:'stat',r:2,max:4,hs:'plague',d:n=>`화상·독·출혈 중인 적의 방어 -${n}`},
 miasma:{n:'독기',g:'기',c:'effect',r:2,max:3,hs:'plague',d:n=>`적 처치 시 주변 1칸 적에게\n원소 상태(없으면 독) +${n}`},
 sentence:{n:'죄의 낙인',g:'죄',c:'effect',r:2,max:4,hs:'judge',d:n=>`정예·보스를 칠 때마다 죄 1 (최대 5)\n죄 1당 받는 피해 +${3*n}%`},
 penance:{n:'참회',g:'참',c:'stat',r:2,max:3,hs:'judge',d:n=>`체력 30% 이하 적에게 피해 +${10*n}%`},
 moltenstep:{n:'녹은 발자국',g:'발',c:'effect',r:2,max:3,hs:'magma',d:n=>`이동할 때 ${25*n}% 확률로 떠난 칸에 불길\n(적만 화상 +2/걸음, 2걸음)`},
 eruptcore:{n:'분화핵',g:'핵',c:'effect',r:2,max:4,hs:'magma',d:n=>`화상 걸린 적 처치 시 주변 1칸에\n화상 +${n}, 피해 ${3*n}`},
 galestep:{n:'돌풍 걸음',g:'질',c:'effect',r:2,max:4,hs:'tempest',d:n=>`이동 직후 첫 근접 공격에\n원소 상태 +${n}`},
 stormeye:{n:'폭풍의 눈',g:'눈',c:'effect',r:2,max:3,hs:'tempest',d:n=>`회피 성공 시 주변 1칸 적에게\n공격력 ${40*n}% 피해`},
 reso:{n:'원소 공명',g:'공',c:'synergy',r:3,max:4,req:()=>['ember','venom','frost','serrate','static'].filter(has).length>=2,d:n=>`적에게 걸린 상태이상 종류마다\n주는 피해 +${12*n}%`}
};
const SK={
 fireball:{n:'화염구',g:'炎',col:'#ff7a2f',r:0,mp:6,cd:2,d:l=>`MP 6 · 대기 2걸음\n가장 가까운 적에게 ${8+3*l}+공격력×0.6 피해, 화상 +${3+l}\n주변 적 화상 +${l>=3?2:1}`},
 whirl:{n:'회전베기',g:'旋',col:'#e6e0f0',r:0,mp:5,cd:3,d:l=>`MP 5 · 대기 3걸음\n주변 8칸 모든 적에게 공격력×${(1+.25*l).toFixed(2)} 피해\n공격 효과 적용 (분노는 1회만)`},
 guard:{n:'수호 결계',g:'護',col:'#7cc7ff',r:0,mp:6,cd:5,d:l=>`MP 6 · 대기 5걸음\n보호막 +${10+6*l} (최대 HP의 60%까지, 매 걸음 8% 감소)`},
 toxic:{n:'부식 안개',g:'毒',col:'#7be36a',r:1,mp:6,cd:4,d:l=>`MP 6 · 대기 4걸음\n가장 가까운 적 주변 반경 ${1+Math.floor(l/3)}에\n내 원소 상태 +${2+l}, 피해 ${4+2*l}`},
 nova:{n:'서리 폭발',g:'氷',col:'#8fe0ff',r:1,mp:8,cd:4,d:l=>`MP 8 · 대기 4걸음\n반경 ${2+(l>>1)} 적에게 냉기 +${2+l}, 피해 ${4+2*l}`},
 chain:{n:'번개 사슬',g:'雷',col:'#ffe14d',r:1,mp:7,cd:3,d:l=>`MP 7 · 대기 3걸음\n적 ${2+l}명을 연쇄 타격, ${6+3*l}+공격력×0.5 피해\n감전 +2`},
 dash:{n:'그림자 질주',g:'影',col:'#c9a0ff',r:1,mp:5,cd:3,d:l=>`MP 5 · 대기 3걸음\n적 방향으로 최대 ${3+(l>>1)}칸 돌진, 지나친 적에게\n공격력×${(1+.3*l).toFixed(1)} 피해 + 출혈 ${2+l}`},
 meteor:{n:'메테오',g:'隕',col:'#ff5a3a',r:3,mp:14,cd:7,d:l=>`MP 14 · 대기 7걸음\n적이 가장 많이 모인 곳에 운석 낙하\n반경 2에 ${25+10*l}+공격력 피해, 화상 +${5+l}`},
 quake:{n:'지진',g:'震',col:'#c8a46a',r:1,mp:8,cd:5,d:l=>`MP 8 · 대기 5걸음\n주변 2칸 적에게 공격력×${(.9+.2*l).toFixed(1)} 피해\n${40+5*l}% 확률로 1걸음 기절`},
 gust:{n:'돌풍',g:'颯',col:'#9ff0d0',r:0,mp:5,cd:3,d:l=>`MP 5 · 대기 3걸음\n가장 가까운 적 방향 4칸 안의 적을 2칸 밀어냄\n${6+3*l}+공격력×0.4 피해, 벽에 부딪히면 +50%·기절 1걸음`},
 cyclone:{n:'회오리',g:'颱',col:'#bff7e4',r:2,mp:9,cd:6,d:l=>`MP 9 · 대기 6걸음\n주변 2칸 적에게 공격력×${(.9+.25*l).toFixed(2)} 피해, 1칸 밀어냄\n3걸음 동안 회피 +25%`},
 prayer:{n:'치유의 기도',g:'祈',col:'#ffe9a8',r:1,mp:9,cd:7,d:l=>`MP 9 · 대기 7걸음\nHP ${18+7*l} 회복, 화상·독·출혈 제거`},
 smite:{n:'심판의 빛',g:'審',col:'#fff3c4',r:1,mp:7,cd:3,d:l=>`MP 7 · 대기 3걸음\n가장 가까운 적에게 ${10+4*l}+공격력×0.7 피해\n언데드에게 2배`},
 bloodrite:{n:'피의 의식',g:'儀',col:'#ff4d6a',r:1,mp:4,cd:5,d:l=>`MP 4 · HP 8% 소모 · 대기 5걸음\n주변 2칸 적에게 공격력×${(.8+.2*l).toFixed(1)} 피해\n내 원소 상태 +${2+l} (주문 — 흡혈 없음)`},
 voidrift:{n:'공허 균열',g:'裂',col:'#7a5cff',r:3,mp:12,cd:6,hs:'void',d:l=>`MP 12 · 대기 6걸음\n적이 가장 많이 모인 곳 반경 2의 적을 중심으로 끌어당기고\n${18+7*l}+공격력 피해`},
 chaosbolt:{n:'혼돈의 화살',g:'混',col:'#ff5ac8',r:2,mp:8,cd:3,hs:'chaos',d:l=>`MP 8 · 대기 3걸음\n보이는 적 ${3+(l>>1)}명에게 무작위 원소 탄\n${8+3*l}+공격력×0.5 피해, 무작위 상태이상 +3`},
 rotfield:{n:'부패 영역',g:'腐',col:'#9ad04a',r:3,mp:10,cd:7,hs:'plague',d:l=>`MP 10 · 대기 7걸음\n적이 가장 많은 곳에 ${l>=3?'5×5':'3×3'} 부패 영역 4걸음\n걸음마다 원소 상태 +2, 지속 피해 ${4+2*l}`},
 verdict:{n:'최후 선고',g:'判',col:'#ffd86a',r:3,mp:10,cd:8,hs:'judge',d:l=>`MP 10 · 대기 8걸음\n체력 비율이 가장 낮은 적에게 공격력×${(1.8+.3*l).toFixed(1)} (죄 1당 +15%)\n일반 적은 체력 25% 이하면 즉사`},
 eruption:{n:'분출',g:'噴',col:'#ff7a2a',r:3,mp:11,cd:7,hs:'magma',d:l=>`MP 11 · 대기 7걸음\n적이 가장 많은 곳 3×3에 공격력×${(1.2+.2*(l-1)).toFixed(1)}, 화상 +4\n그 칸에 불길 2걸음`},
 stormlane:{n:'폭풍 회랑',g:'颶',col:'#8ad8ff',r:3,mp:9,cd:6,hs:'tempest',d:l=>`MP 9 · 대기 6걸음\n바라보는 방향으로 최대 4칸 돌진\n지나친 적에게 공격력×${(1+.25*l).toFixed(2)}, 원소 상태 +2`},
 steam:{n:'증기 폭발',g:'蒸',col:'#e8f4ff',r:2,mp:10,cd:4,combo:true,req:['fireball','nova'],d:l=>`MP 10 · 대기 4걸음\n가장 가까운 적 주변 반경 2에 ${12+5*l} 피해\n화상과 냉기가 함께 걸린 적은 2배, 화상·냉기 +2`},
 plasma:{n:'플라스마 창',g:'槍',col:'#ff9ae8',r:2,mp:10,cd:4,combo:true,req:['fireball','chain'],d:l=>`MP 10 · 대기 4걸음\n적 방향 일직선 관통 광선\n${14+6*l}+공격력×0.8 피해, 화상·감전 +${2+l}`},
 thunderspin:{n:'뇌전 회오리',g:'嵐',col:'#fff09a',r:2,mp:9,cd:4,combo:true,req:['whirl','chain'],d:l=>`MP 9 · 대기 4걸음\n주변 2칸 모든 적에게 공격력×${(1.2+.3*l).toFixed(1)} 피해\n감전 +3`},
 toxicfire:{n:'독화 폭발',g:'爆',col:'#c6ff5a',r:2,mp:9,cd:4,combo:true,req:['toxic','fireball'],d:l=>`MP 9 · 대기 4걸음\n화상 걸린 모든 적이 폭발: 화상 스택×${3+l} 피해\n화상 절반 소모, 주변 1칸 화상 +2`},
 icecage:{n:'빙결 감옥',g:'獄',col:'#bfefff',r:2,mp:10,cd:6,combo:true,req:['nova','guard'],d:l=>`MP 10 · 대기 6걸음\n보호막 +${15+6*l}, 주변 2칸 적 2걸음 빙결 (면역 중인 적 제외)\n피해 ${6+3*l}`},
 bladestorm:{n:'칼날 폭풍',g:'刃',col:'#ffd0e0',r:2,mp:10,cd:7,combo:true,req:['whirl','dash'],d:l=>`MP 10 · 대기 7걸음\n${3+(l>>1)}걸음 동안 매 걸음 주변 적을 자동 공격\n공격력×${(.6+.2*l).toFixed(1)}`},
 cataclysm:{n:'원소 대붕괴',g:'滅',col:'#ffb43a',r:3,mp:18,cd:8,combo:true,req:['fireball','nova','chain'],d:l=>`MP 18 · 대기 8걸음\n시야 안 모든 적에게 ${20+8*l}+공격력 피해\n화상 4 · 냉기 3 · 감전 4 (원소 반응 유발)`}
};
for(const k in SK){const s=SK[k];CARDS[k]={n:s.n,g:s.g,hs:s.hs,c:s.combo?'combo':'skill',r:s.r,max:s.combo?3:5,skill:true,combo:!!s.combo,req:s.combo?()=>s.req.every(x=>P.skills.includes(x)):null,d:l=>s.d(l)+(s.combo?`\n연계 스킬: 피해 ×${BAL.comboSk.dmg} · MP -${Math.round(BAL.comboSk.mp*100)}% · 대기 -${BAL.comboSk.cd} · 쓰면 재료 스킬 대기 -${BAL.comboSk.feed}`:'')};}
const COMBOS=Object.keys(SK).filter(k=>SK[k].combo);
const glyphCol=id=>{const c=CARDS[id];if(c.skill)return SK[id].col;if(c.uq)return SCH[(CARD_SCH[id]||[])[0]].c;return({ember:STC.burn,venom:STC.poison,frost:STC.chill,serrate:STC.bleed,static:STC.shock})[id]||({stat:'#d8d2e6',synergy:'#f7d98e'})[c.c]||'#ddd';};
/* 스킬은 도트 아이콘(js/icons.js) + 등급 테두리(r0~3)·연계(cb)·히든(hd). 그 밖의 카드는 글자 칸 */
const glyph=id=>{const c=CARDS[id];if(c.skill&&typeof hasIcon==='function'&&hasIcon(id)){const s=SK[id];return`<span class="gl px r${c.r}${s.combo?' cb':''}${s.hs?' hd':''}" style="--i:${iconIdx(id)};--sc:${s.col}"></span>`;}/* 스킬 외 카드: 계열 문장(그림이 없는 히든 계열은 도트 아이콘) + 등급 테두리 + 분류 배지(강화·효과·시너지) */const sc=(typeof CARD_SCH!=='undefined'&&CARD_SCH[id]||[])[0];if(sc&&typeof EMB_HAVE!=='undefined'){const bd=`<i class="cbdg b-${c.c}"></i>`;if(EMB_HAVE.has(sc))return`<span class="gl px em r${c.r}" style="--emb:url('${new URL(AS('assets/emblem/'+sc+'.webp'),document.baseURI).href}')">${bd}</span>`;if(hasIcon('awk_'+sc))return`<span class="gl px r${c.r}" style="--i:${iconIdx('awk_'+sc)}">${bd}</span>`;}
 return`<span class="gl r${c.r}" style="background:${glyphCol(id)}">${esc(c.g)}</span>`;};

