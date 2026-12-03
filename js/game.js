{
'use strict';
const $=id=>document.getElementById(id);
const cv=$('cv'),ctx=cv.getContext('2d'),stage=$('stage');
const rnd=(a,b)=>a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),PI=Math.PI;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MW=56,MH=40,DIR4=[[0,-1],[1,0],[0,1],[-1,0]],SLOTS=6;
const mkC=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const wpick=ws=>{let r=Math.random()*ws.reduce((a,b)=>a+b,0);for(let i=0;i<ws.length;i++){r-=ws[i];if(r<=0)return i;}return ws.length-1;};
const easeOut=f=>1-(1-f)*(1-f);
const isMobile=()=>matchMedia('(max-width:860px),(max-aspect-ratio:5/6)').matches;

/* ================= 도트 ================= */
const PAL={k:'#16111f',K:'#2b2238',w:'#f6f2ea',W:'#c9c2d6',g:'#8d859c',G:'#5b546a',s:'#efc19c',S:'#bf8563',b:'#5b95ea',B:'#2f509c',c:'#a6e6ff',r:'#e6493d',R:'#8e2430',o:'#f39032',y:'#f8d455',Y:'#b8902a',l:'#94dc62',e:'#53a043',E:'#2d5d2b',p:'#b671e6',P:'#613890',n:'#a06e3c',N:'#5c3a22',m:'#ff93b3',v:'#ece0c0',V:'#ab9d7c'};
const recol=(rows,map)=>rows.map(r=>[...r].map(c=>map[c]||c).join(''));
const SRC={
player:["................","......kkkkk.....",".....kBBBBBk....","....kBbbbbbBk...","....kBbbsssssk..","....kBbssksskk..","....kBbsssssk...",".....kBSSSSk....","....kkBbbbBkk...","...kBBbbbbbbBk..","...ksBbbybbBsk..","...kkBBbybBBkk..","....kNnnnnnNk...","....kBBk.kBBk...","....kNNk.kNNk...",".....kk...kk...."],
rat:["................","................","................","................","................","........kkkk....",".......kgggGk...","..kk..kggggggk..",".kmk.kgggggwkgk.",".kk.kgggggggggmk","...kgggggggggkk.","..kGggggggggGk..","..kGGggggGGGk...","mmkkGkkGkkGk....","....kk.kk.kk....","................"],
slime:["................","................","................","................","......kkkk......","....kkllllkk....","...klllwllllk...","..kllwwllllllk..","..kllllllllllk..",".kllkkllllkkllk.",".klllkllllklllk.",".kelllllllllllk.",".keeelllllleeek.","..keeeeeeeeeek..","...kkkkkkkkkk...","................"],
bat:["................","................","................",".kk..........kk.",".kPk...kk...kPk.",".kPPk.kppk.kPPk.",".kPpPkppppkPpPk.",".kPppPpppppPppk.","..kPpprpprppPk..","..kPppppppppPk..","...kPPpwwpPPk...","....kk.pp.kk....","........kk......","................","................","................"],
skel:["................","......kkkk......",".....kvvvvk.....","....kvvvvvvk....","....kvkkvkkk....","....kvvvvvvk....",".....kvkvkk.....","......kvvk......","....kkvvvvkk....","...kvkvkkvkvk...","...kvkvvvvkvk...","....kkvkkvkk....","......kvvk......",".....kvkkvk.....",".....kvk.kvk....","....kkk..kkk...."],
spider:["................","................","................","................","......kkkk......",".k...kPPPPk...k.","k.k.kPPPPPPk.k.k","...kkPPrPrPPkk..","..k.kPPPPPPPk.k.",".k..kKPPPPPKk..k","k..k.kKKKKKk.k..","..k..k.kk.k..k..",".k..k..k.k..k..k","................","................","................"],
orc:["................",".....kkkkkk.....","....keeeeeek....","...keeeeeeeek...","...kerkeekreek..","...keeeeeeeeek..","...kewkeekwek...","....keeeeeek....","...kNNNNNNNNk...","..keNNnnnnNNek..","..keNNnnnnNNek..","..kekNNYYNNkek..","....kNNkkNNk....","....kEEk.kEEk...","....kEEk.kEEk...","....kkkk.kkkk..."],
shaman:["..........o.....",".....kkk.ky.....","....kpppk.kn....","...kpppppk.n....","...kpkyykpkn....","...kpppppk.n....","....kPPPkk.n....","...kPPpPPPksn...","..kPPPpPPPPkn...","..kPPPpPPPPkn...","..kPPPpPPPPk.n..","..kPPPPPPPPk.n..","..kPPPPPPPPk....","...kkkkkkkk.....","................","................"],
golem:["................","....kkkkkkkk....","...kggggggggk...","..kgGggggggGgk..","..kgkcgggckggk..","..kggggggggggk..",".kkgGGggggGGgkk.","kggkgggggggkggk.","kgggkGggggGkgggk","kgGgkggggggkgGgk",".kkkkgggggggkkk.","....kgGGGGgk....","...kggk..kggk...","...kGGk..kGGk...","...kkkk..kkkk...","................"],
boss:[".rk..........kr.",".rrk........krr.","..rRk.kkkk.kRr..","...kRkRRRRkRk...","...kRRRRRRRRk...","..kRRyRRRRyRRk..","..kRRRRRRRRRRk..","..kRRkwkkwkRRk..",".kRRRRkwwkRRRRk.","kRRkRRRRRRRRkRRk","kRk.kRRooRRk.kRk","kk..kRRRRRRk..kk","....kRRkkRRk....","...kRRk..kRRk...","...kkk....kkk...","................"],
bomber:["................","................","..........yo....",".........kk.....","......kkkkk.....","....kkRRRRRkk...","...kRRrrrrrRRk..","..kRrrRRRRrrrRk.","..kRrRwkRRRrrRk.","..kRrrRRRRRrrRk.","...kRRrrrrrRRk..","....kkRRRRRkk...","...k.k.k.k.k.k..","................","................","................"],
mimic:["................","................","..kkkkkkkkkkkk..",".kNnnnnnnnnnnNk.",".kNwkwkwkwkwkNk.",".kRRRRRRRRRRRRk.",".kRRrrrrrrrrRRk.",".kRrRRmmmmRRrRk.",".kRRRRRRRRRRRRk.",".kwkwkwkwkwkwkk.",".kNnnnyyynnnnNk.",".kNnnnnnnnnnnNk.",".kNNNNNNNNNNNNk.",".kkkkkkkkkkkkkk.","................","................"],
wraith:["................",".....kkkkk......","....kWWWWWk.....","...kWWWWWWWk....","...kWckWckWk....","...kWWWWWWWk....","..kWWWkkkWWWk...","..kWWWWWWWWWk...",".kWWgWWWWWgWWk..",".kWWWWWWWWWWWk..","..kWWgWWWgWWk...","...kWWkWWkWk....","....kk.kk.k.....","................","................","................"],
healer:["..........w.....",".....kkk.kwk....","....keeek.kn....","...keeeeek.n....","...kekllkekn....","...keeeeek.n....","....kEEEkk.n....","...kEEeEEEksn...","..kEEEeEEEEkn...","..kEEyeyEEEkn...","..kEEEeEEEEk.n..","..kEEEEEEEEk.n..","..kEEEEEEEEk....","...kkkkkkkk.....","................","................"],
wisp:["................","................",".......kk.......","......kcck......",".....kcwwck.....","....kcwwwwck....","...kccwkkwcck...","...kcwwwwwwck...","...kccwwwwcck...","....kccwwcck....",".....kcccck.....","......kcck......",".......kk.......","................","................","................"],
imp:["................","...k......k.....","...rk....kr.....","....rkkkkr......","...krrrrrrk.....","...kryrryrk.....","...krrrrrrk.....","....krwwrk......","...kkrrrrkk.....","..kokrrrrkok....","..k.krrrrk.k....","....kRkkRk......","....kk..kk......","................","................","................"],
thief:["................",".....kkkkk......","....kNNNNNk.....","...kNNNNNNNk....","...kNlkllklk....","...kNllllllk....","....kllwllk.....","...kkNNNNNkk....","..klNNnnnNNlk...","..kkNNnnnNNkvvk.","....kNNNNNkvVvk.","....kNNkNNkkvk..","....kllkllk.....","....kkk.kkk.....","................","................"],
gargoyle:["................","..k..kkkkkk..k..","..gk.kGGGGk.kg..","..ggkGGGGGGkgg..","..kgkGrGGrGkgk..","...kGGGGGGGGk...","..kgGGkwwkGGgk..",".kggGGGGGGGGggk.",".kgkGGGGGGGGkgk.",".kk.kGGGGGGk.kk.","....kGGkkGGk....","...kGGk..kGGk...","...kkkk..kkkk...","................","................","................"],
stairs:["kkkkkkkkkkkkkkkk","kggggggggggggggk","kGGGGGGGGGGGGGGk","kKggggggggggggGk","kKKGGGGGGGGGGGGk","kKKKggggggggggGk","kKKKKGGGGGGGGGGk","kKKKKKgggggggggk","kKKKKKKGGGGGGGGk","kKKKKKKKgggggggk","kKKKKKKKKGGGGGGk","kKKKKKKKKKgggggk","kKKKKKKKKKKGGGGk","kkKKKKKKKKKKgggk","kkkkkkkkkkkkkkkk","................"],
hp:["................","................","......kkkk......","......knnk......",".......kk.......","......kWWk......",".....kWrrWk.....","....kWrrrrWk....","....kWrwrrrk....","....kWrrrrRk....",".....kRRRRk.....","......kkkk......","................","................","................","................"],
chest:["................","................","................","..kkkkkkkkkkkk..",".kNnnnnnnnnnnNk.",".kNnnnnnnnnnnNk.",".kYYYYYYYYYYYYk.",".kNnnnnkknnnnNk.",".kNnnnkyykknnNk.",".kNnnnnkknnnnNk.",".kNnnnnnnnnnnNk.",".kNNNNNNNNNNNNk.",".kkkkkkkkkkkkkk.","................","................","................"]
};
SRC.mp=recol(SRC.hp,{r:'b',R:'B'});SRC.archer=recol(SRC.skel,{v:'W'});SRC.spear=recol(SRC.skel,{v:'V'});

const WSRC={
sword:["..............kk",".............kWk","............kWwk","...........kWwk.","..........kWwk..",".........kWwk...","........kWwk....",".......kWwk.....","..kk..kWwk......","..kYkkWwk.......","...kYYwk........","....kYYk........","...knkYYk.......","..knk..kk.......",".knk............",".kk............."],
axe:["..........kkk...",".........kWWWk..","........kWwwWWk.",".......kWwwwWWk.","........kWwkWWk.",".......knkkWWk..","......knk.kkk...",".....knk........","....knk.........","...knk..........","..knk...........",".knk............",".kk.............","................","................","................"],
dagger:["................","................","................","................","...........kk...","..........kWk...",".........kWwk...","........kWwk....",".......kWwk.....","....kk.kwk......","....kYkkk.......",".....kYYk.......","....knkYk.......","...knk.kk.......","...kk...........","................"],
spear:[".............kkk","............kWwk","...........kWwWk","..........kWwkk.",".........knkk...","........knk.....",".......knk......","......knk.......",".....knk........","....knk.........","...knk..........","..knk...........",".knk............",".kk.............","................","................"],
hammer:["........kkkk....",".......kGgggk...","......kGgWWggk..",".....kGggWggggk.","......kGgggggGk.",".....knkGgggGk..","....knk.kGGGk...","...knk...kkk....","..knk...........",".knk............",".kk.............","................","................","................","................","................"],
bow:[".....kk.........",".....knk........",".....w.nk.......",".....w..nk......",".....w...nk.....",".....w...nk.....",".....w....nk....",".....w....Yk....",".....w....Yk....",".....w....nk....",".....w...nk.....",".....w...nk.....",".....w..nk......",".....w.nk.......",".....knk........",".....kk........."],
staff:["...........kkk..","..........kcccK.","..........kcwcck","..........kcccck",".........knkckk.","........knk.k...",".......knk......","......knk.......",".....knk........","....knk.........","...knk..........","..knk...........",".knk............",".kk.............","................","................"]
};
const ISRC={
heart:[".kk...kk.","krrk.krrk","krwrkrrrk","krrrrrrrk",".krrrrrk.","..krrrk..","...krk...","....k...."],
drop:["....k....","...kbk...","..kbbbk..",".kbwbbbk.",".kbwbbbk.",".kbbbbbk.","..kbbbk..","...kkk..."],
star:["....k....","...kyk...","kkkkyykkk","kyyyyyyyk",".kyyyyyk.","..kyyyk..",".kyk.kyk.",".kk...kk."],
eye:[".........","..kkkkk..",".kwwwwwk.","kwwkkkwwk","kwwkckwwk","kwwkkkwwk",".kwwwwwk.","..kkkkk.."],
book:["kkkkkkkk.","kppppppkk","kpyyyypkW","kppppppkW","kpyyyppkW","kppppppkW","kkkkkkkkW",".WWWWWWWW"],
scroll:[".kkkkkkk.","kvvvvvvvk",".kvVVVvk.",".kvvvvvk.",".kvVVvvk.",".kvvvvvk.","kvvvvvvvk",".kkkkkkk."],
search:["..kkk....",".kcccK...","kcwccck..","kcccccK..","kcccccK..",".kcccKk..","..kKKnk..","......nk."],
stair:["kkkkkkkkk","kgggggggk","kKGGGGGGk","kKKgggggk","kKKKGGGGk","kKKKKgggk","kKKKKKGGk","kkkkkkkkk"]
};
function mkS(rows,fill,w=16){const h=rows.length,c=mkC(w,Math.max(h,w)),g=c.getContext('2d');rows.forEach((r,y)=>{r=r.padEnd(w,'.').slice(0,w);[...r].forEach((ch,x)=>{if(ch==='.')return;const col=fill||PAL[ch];if(col){g.fillStyle=col;g.fillRect(x,y,1,1);}});});return c;}
const SPR={},SPRW={},SPRG={},SPRR={},WSPR={};
for(const k in SRC){SPR[k]=mkS(SRC[k]);SPRW[k]=mkS(SRC[k],'#ffffff');SPRG[k]=mkS(SRC[k],'#ffcf5a');SPRR[k]=mkS(SRC[k],'#ff4040');}
for(const k in WSRC)WSPR[k]=mkS(WSRC[k]);
const BIG={"lord":{"pal":{"a":"#ff5a3a","b":"#120d18","c":"#6a5060","d":"#3a2c3a","e":"#1c1622","f":"#9a3040","g":"#cc4648","h":"#6e1e2a","i":"#952634","j":"#5a1420","k":"#3a0e18","l":"#fff27a","m":"#fffbe8","n":"#1a0a10","o":"#ffd36a","p":"#c0461a","q":"#fff2b0","r":"#f39032","s":"#ff5a2a","t":"#ff9a3a","u":"#f6efda","v":"#575774","w":"#f8d86a","x":"#8a7c62","y":"#d4c8a6","z":"#16161f","A":"#7a5418"},"rows":[".......ab..............ba.......","......bccb............bccb......","...b...bdcb..........bceb...b...","..bfb..bcdcb........bcdeb..bfb..","..bcfb..bedcb.bbbbbbcdeb..bfcb..",".bffccbb.bedcbgggggcdeb.bbccffb.",".bfhffcfb.beegiiiijceb.bfcffhkb.",".bfhhhfccb.bgjjiijjggbbccfhhhkb.","bfhhhhhfefbgjllijlliigfcfhhhhhfb",".bkhhhhhfccgiggiiggijccfhhhhhkb.","..bhhhhhhffgijjjjjjijffhhhhhkb..",".bfhhhhhkkkfjmnmmnmjfkkkhhhhhfb.",".bfhhhhkcccccnmnnmnccccckhhhhkb.","bfhhhhkcdedddcggggcdddedchhhhhfb","fkkkkkkcegeddegjjjcddegeefkkkkkf","bccccccegigddegoojcdegigeccccccb",".bbbfffgijceegjopggeeciigfffbbb.","..bfhkgiijgggjoqmojgggjiighhfb..","..bfhkgijfjiijroopriijfjijfkkb..","..bfkgijfhfijrgopgrgjfhfiigskb..",".bfbsgijfkbgrgiggigrrbkkgijcbfb.","..bcgoijbbbggiiiiiigr.bbgijocb..","...btgjb...biiiiiiijb...bjtgb...","...bgjjb...bgjjjjjjjb...bggjb...","..buuuuub.bvvvvwwvvvvb.buuuuub..","..buxyxxb.bvzzzwAvzzzb.buxyxxb..","..bubxbxb..bgggbbgggb..bubxbxb..","...b.b.b...bgijbbgijb...b.b.b...","...........bgijbbgijb...........","...........bgjjbbgjjb...........","..........bccccbbccccb..........","..........bceeebbceeeb.........."]},"lord2":{"pal":{"a":"#ffd36a","b":"#6a5060","c":"#120d18","d":"#1c1622","e":"#ffb040","f":"#3a2c3a","g":"#a8301a","h":"#e0601e","i":"#fff2b0","j":"#cc4648","k":"#952634","l":"#5a1420","m":"#fff27a","n":"#fffbe8","o":"#1a0a10","p":"#ff7a2a","q":"#f39032","r":"#c0461a","s":"#f6efda","t":"#f8d86a","u":"#8a7c62","v":"#575774","w":"#7a5418","x":"#2e2e44","y":"#16161f","z":"#ff3a2a"},"rows":[".........abc....ac....ca....cba.........","....c....cbbc..cbbc..cbbc..cbdc....cc...","...cec...cbfbc.cbdc..cbdc.cbfdc...cbbc..","...ceec...cfdc.cbfbccbfdc.cbdc....cbfbc.","..ceagec..cbfbccbfdccbfdccbfdc....cbfde.","..ceeaaec..cdfbccfdccbdccbfdc.....cbfde.","c.ceheeaec..cdfbcbdccbdcbfdc.....cbfdei.","ecehhhheaec..cdfbjjjjjjbfdc..c...cbfde..","eehhhhhheaacc.cdjkkkkkkjdc.ccac..cbfde..","ehhhhhhhheeaeccjkllkkllkjjceaec..cbfde..","ehhhhhhhhhgaeecjlmmklmmkklegaec..cbfdei.","chhhhhhhghheaaejkjjkkjjkleaaegc..cbfde..","cehhhhhgbghheeajkllllllklaeehgc..cbfde..","cehhhhhgbbhgggejlnonnonkleggggc.cbfdce..",".cgggghhedebbbgelonoonojegbbbgc.cbfdei..","caaaaagggbbfdfbbejjjjjjebbfdfbc.cbfde...",".ceeeeaabffdpfffbjkkkklbffdpddc.cbfde...",".cehhheebfdpbffddjlllklbfffbpdc.cbfde...","cehhhhhgbdpjbfdqdjaaallqddfdjp..cbfdei..","cehgghhhedjkjdqbjaqrrakjqqdjkjccbfdce...","eggcchhhhejklqqjlarnnrjkjqqjklccbfdce...","ccc.cehhgjklqjjlaqrnnaakkjjqllccbfdce...","...cehhgjklejkklarrnnarjkkkjelccbfdei...","...cehggjkleekkkjqrnnaqjkklegjccbfde....","...cegajklehgjklqjaaajjqlkleheccbfde....","..ceaacjklcggjlqqjjrjklqqklegc.cbfde....","..ceccjkklcccclqjkkjkkkjqjccc.cbfdcei...","...c.cjklc....qjkklqkkkkjq....cbfdce....",".....cjllc...cjkkklqjkkkkjc.cccbddcccc..","....csssssc...cllllqjllllc.cttttttttttc.","....csuuuuc..cvvvvvqvvvvvvcctwwwwwwwwwc.",".....ccccc...cvxxxxvxxxxxyc.cccbbbcccc..",".............cvyyyyyyyyyyyc...cbfdc.....","..............cjjjjccjjjjc....cbfdc.....","..............cjkklccjkklc....cbfdc.....","..............cjkklccjkklc....cbddc.....","..............cjlllccjlllc.....ctc......",".............cbbbbbccbbbbbc.....c.......",".....z.......cbfdfdccbdfddc.......z.....","......z.z.z.z.zdzdz.zbzdzdz.z.z.z......."]},"queen":{"pal":{"a":"#120d18","b":"#64354c","c":"#1a1018","d":"#3a1e2e","e":"#ff5a5a","f":"#6a1420","g":"#b8283a","h":"#ff7a6a","i":"#8e2430","j":"#c8962e","k":"#f8d86a","l":"#ffb040","m":"#fff27a","n":"#f6efda","o":"#a8f070","p":"#4fa040"},"rows":["................................","..............aaaaa.............","...........aaabbbbbaaa..........","..........abbbcccccbbba.........",".........abdceeeeeedddba........","........abdddbfggfbddddba.......",".......abdcdddbgfbddddcdba......",".......abcgdddcefbdddcgdca......","......abddbddddbhbddddbddba.....",".....aibdcddddceebdddddccia.....","....ababcgddddcefbddddcgdbba....","...aabaadbdddceggecddddbcacaa...","..abba.abdddceffffedddddcaabba..",".abaa.a.acddcbbbbbbdcddcaa.aaba.",".abaaiba.accjdccjdccjdcaabiaaba.","abaabaabaaackbkckbkckbaabaabaaba",".a.aba.abbaabdbcbdbcaabba.aba.a.","..aba...aabalccllcclbbaa...aba..",".abca.....abbmmbbmmbdca....abba.",".aba...aaabdcmmbcmmbddbaa...aca.","aba...ibbbdddbbddbbddddbbi...aba","aba..abaaacdddddddddddcaaba..aba","ba..aba...acdddddddddca..aba..ab","a...aba....acdcddcddca...aba...a","...aba....abacnccnccca....aba...","..aba....aba.anaanaaaba....aba..","..aba...aia..anaana..aia...aba..",".aba...aba....o..a....aba...aba.",".aba...aba.......o....aba...aba.","..a...aba.....p........aba...a..",".....aba................aba.....",".....aba................aba....."]},"queen2":{"pal":{"a":"#120d18","b":"#7be36a","c":"#f8d86a","d":"#c8962e","e":"#7a5418","f":"#64354c","g":"#ff3a2a","h":"#3a1e2e","i":"#a8f070","j":"#1a1018","k":"#f6efda","l":"#8a7c62","m":"#d4c8a6","n":"#d8ffb0","o":"#1a0a10","p":"#3a8a30","q":"#fff27a","r":"#f0ffe0","s":"#fffbe8"},"rows":["..................aaaa..................","..........b......acccca.................",".................acdeeaa.....b..........","..............aaafcegeffaaa.............","...b........aafffhffffhhfffaa...........","....i......affhhhhjkkjhhhhhffa..........","........aaafhhhhhjklmkjhhhhhhfaaa...b...",".......annnfhhhhjkooloohhhhhhjnnna.i....","......anbpbnhhhhjkqokoqfhhhhjnbpbna.....","......anprbpfhhhjkkklkkfhhhjknprbpa.....","......anbnbpfhhhjflosofjhhhjknbnbpa.....",".......apppfkjhjkkfkkfkkjhjkffpppa......","......aafffhfkjkmlfffjkmkjkfhhfffa......",".....akafhhjjkkfmmkjlkmlfklfjjhhjka.....","....akafhhjnnnfkmmmklkmmkffnnnhhjaka....","....akaahhjnbpfflmlllkllfhjnbpfjaaka....","...aka.afhjnppfhfllllllfhhjnppfja.aka...","..aka...ajhfffhhjkkklkkfhhhfffja...aka..",".aka.a...ajjhhhhjklllllfhhhhhja...a.aka.",".akaakaaa.aahjhhjkkklkkfhhhhja.aaakaaka.",".kaakafffa.afajjjklllllfjjhja.afffakaak.","...akaaaafaaafaaakkklkkfaajaaafaaaaka...","...aka...affaafafklllllfffaaffa...aka...","..aka.....aafaffjkkklkkfhhffaa.....aka..",".aka........afhhjqlllklqhhja........akb.",".aka...aaaaaafhhjqfflffqfhhfaaaaa....ia.","aka...akfffffhhhhfhhfhhfhhhhffffka...aka","ka...akaaaaaajhhhhhhhhhhhhhjaaaaaka...ak","k....aka.....ahhhhhhhhhhhhja....aka....k","....aaka....aafjhhjhhhjhhjja....akaa....",".b.akka....affaajjkhhjkjjajfa....akka...","..iaka.....afa..aakfjjkaa.aja.....ala...","...aka....afa....akaaaka...afa....aka...","..aka....aka......i...a.....aka....aka..",".aka.....aka..........i.....aka.....aka.","..k.....aka..................aka.....k..","........aka..................aka..b.....","........aka..................aka........",".....b.aka....................aka.......","........k......................k........"]},"giant":{"pal":{"a":"#120d18","b":"#dcf6ff","c":"#9db2d4","d":"#33405e","e":"#3c6fb0","f":"#26304a","g":"#c8ffff","h":"#5f7298","i":"#7cf0ff","j":"#ffffff","k":"#6a80a8","l":"#2a3650"},"rows":["................................","................................","................................","................................","......a..a....aaaaa...a..a......",".....abaaba.bacccccb.abaaba.....",".....abaabbaccdddddcabeaaba.....","....abeaabeaffffffffcbeaabba....","....abebbeeacggccggcdbebbeea....","....abcccaebccchhccdbeacccea....","...acchhhccaahddddhdacchhhcca...","..achdhhhhhccdffffhhchhhhhdhca..","..acdfdhhhhdhhcccchhdhhhhdfhda..","..achcfdhhdbhhhhhhhdbhhhdfchda..","..achhcfhhdbchhddhhdbchdfchhda..","..achhhchhhchhdiidhhchhhchhhda..","...adhhhhddfddiccihhdhdhhhhda...","....ahhhdahcfhcjichdfdadhhda....","...achhdaacdfcdijcdffcaahhhca...","...achhdaachcficcifccdaachhda...","...achda.achhcciicfchda.ahhda...","..aachdaaachdhhcchcdhdaaachdaa..",".acchhhccacdbhhhhhdbhdacchhhcca.",".acfdhhhdacdbchhhhdbcdachhhdfda.",".accfdhhdachchhhhhhchdachhdfcda.",".achcfhhdachhhhddhhhhdachdfchda.",".acdhchddachhhdaahhhhdacdhchdda.","..badddaaachhhdaachhhdaaadddab..","...baaa..achhhdaachhhda..aaab...",".........acddddaacdddda.........","........akkkkkkaakkkkkka........","........aklllllaakllllla........"]},"giant2":{"pal":{"a":"#dcf6ff","b":"#120d18","c":"#3c6fb0","d":"#9db2d4","e":"#82c6f0","f":"#33405e","g":"#26304a","h":"#c8ffff","i":"#5f7298","j":"#7cf0ff","k":"#8affc8","l":"#b8a0ff","m":"#ffffff","n":"#6a80a8","o":"#46587a","p":"#2a3650"},"rows":["........................................","...............a.....a..................","...b.......a..............a.........b...","..bab.......................a......bab..","..bab......a..............a........bab..","..bab...bb.....a.....a........bb...bab..","..baab.baab..................baab.bacb..","..bacb.bacb.b.....bbbbb....b.bacb.bacb..","...bcb.bacbbab...bdddddb..babbacb.bab...","...baabbaeabab.bbdfffffdb.babaecbbacb...","...bacbbaecbaabggggggggggbacbaecbbacb...","...bacbaeeeaccbbhhddddhhdbacaeeeabacb...","...baeacccccbb.bddiiiiddfbbbcccccaecb...","...bacdddddddbbbbiffffifbbbdddddddccb...","...badiiiiiiiddddfggggiidddiiiiiiidcb...","....bdiiiiiiiiiiiiddddiiiiiiiiiiiifb....","...bdiiiiiiiiiiiiiiiiiiiiiiiiiiiiiidb...","...bdiiiiiiiiiiiiiffffiiiiiiiiiiiiifb...","...bdiiiiiiiiiiiifjjjjfiiiiiiiiiiiifb...","....biiiiiiiiiiifjkkkkjfiiiiiiiiiifb....","....bdiiiiiiiiifjkljjlkjiiiiiiiiiifb....",".....bfiiifffiifkljmmjlkdiifffiiifb.....","......biifbbbiifklmmmmlkdifbbbiiifb.....",".....bdiifb.bdifkljmmjlkdifb.bdiifbb....",".....bdiifb.bdifjkljjlkjdifb..biiiddb...",".....bdiifb.bdiidjkkkkjdiifb..bdiiifb...",".....bdifb..bdiiidjjjjdiiifb..bdfiifbbb.","....bbdifbb.bdiiiiddddiiiifb.baaafffaaab","...bddiiiddbbdiiiiiiiiiiiifb.baeeaaacecb","..bdiiiiiiidbdiiiiiiiiiiiifb.baceeecmecb","..bdiiiiiiifbdiiiiiiiiiiiifb.bameeeeaecb","..bdiiiiiiifbdiiiiiffiiiiifb.baaeeceeecb","...bffiiiffbbdiiiifbbiiiiifb.baeecmeeecb","....bbfffbb.bdiiiifbbdiiiifb.baeeeaeeecb","......bbb...bdiiiifbbdiiiifb.baeeeeeeecb","............bdfffffbbdfffffb.baccccccccb","...........bnnnnnnnbbnnnnnnnb.bbbbbbbbb.","...........bnooooopbbnooooopb...........","...a.......bnppppppbbnppppppb.......a...",".a....a...a.bbbbbbb..bbbbbbb.a...a....a."]},"king":{"pal":{"a":"#120d18","b":"#f8d86a","c":"#ff3a2a","d":"#c8962e","e":"#7a5418","f":"#b86cff","g":"#f6efda","h":"#1a0a10","i":"#e6c4ff","j":"#d4c8a6","k":"#8a7c62","l":"#d2aaff","m":"#efe6d0","n":"#d8a060","o":"#5c4682","p":"#1f1630","q":"#3a2a56"},"rows":["...........a..a..a..a...........","..........abaabccbaaba..........","..........abbbdbbdbbea..........",".......f..abeeeeeeeeea..........","...........aggggggggga..f.......","...........aghijkihhka..........","...........aglhgjglhga..........","...........agggkkjggka..........",".....m.....agjkhhjjjka....f.....","....am...aaaajkggjkkaaa.........","...anm..aobbbghkhkhbbboa........","..anam..abdddboggobdddba........","..anam.aobedeeogkobedeeoa.......","..anam.aobgeggogkoggegeoa.......","..anam.aoogbbogjjgobegopa..f....","..abbm.aopgoggojkoggogopa.......","..abemaopgkooogjjgoopggqoa......","..anamaopgopggojkoggqokopa......","..anamaopgoqoogjjgooqpgopa......","..anamaopgoqqqojkoqqqpgopa......","..anamaopggqqppgkopqpgkopa......","..anamoqqokopbbbbbbqpgoqqoa.....","...anmoqqpgopbeeeeeopgoqqpa.....","....amoqqqoqqogoogoqqoqqqpa.....",".....moqqqqqqpgopgoqqqqqqpa.....",".....aoqqqqqpgkopggqqqqqqpa.....","....aoqqqqqqpgoqqokoqqqqqqoa....","....aoqqqqqqpgoqqpgoqqqqqqpa....","....aoqqqqqppgoqqpgopqqqqqpa....",".....appqqpaagoqqpgaapqqppa.....","......aappa.agappaga.appaa......","........aa.agkgaagkga.aa........"]},"king2":{"pal":{"a":"#b86cff","b":"#120d18","c":"#d2aaff","d":"#e6c4ff","e":"#f8d86a","f":"#ffffff","g":"#c8962e","h":"#f6efda","i":"#7a5418","j":"#43237a","k":"#ff3a2a","l":"#1a0a10","m":"#d4c8a6","n":"#8a7c62","o":"#5c4682","p":"#575774","q":"#1f1630","r":"#2e2e44","s":"#16161f","t":"#3a2a56","u":"#8450d0"},"rows":["...............a.bc..cb.a...............","..............b.deeffeed.b..............",".............bebeggeeggebeb.............","...hbb..hh...beegggiigggeib.......bbh...","...bhhb.jc...begggikkggggib......bhhb...","....bbhb.....beiiiieeiiiiib.....bhbb....","......chb.....bbhhhhhhhhhb.....bhh......",".....bcbhb.....bhldmndllnb....bhjc......","....bhcbhhb....bhdlhmhdlhb...bhnb.......","..bbhnc.bbhbb..bhhhnnmhhnb.bbhbb....bb..",".hhhnbcb.bbhhb.bhmnllmmmnbbhhbb.bbbbhhh.","..bmnhchbebbbhb.bmnhhmnnbbhbbbebhhhhbb..","..bhbbcbheehbbhbohlnlnlobhbbheihbbbb....","..bhb.c.bbipppppoooooooqpppppebb........","..bhb.c.bbprrrrrppphhppprrrrrpbb...hh...","..bhbbcbhhprsrrrrrshnprrrrrsrshhbbbjc...","..bhbhchnbpshrrsssshnpsssrshrsbnhhhbb...","..hhhbcbbboshpseeeehneeeershpobbbbbhhh..",".bcccbc.botohorpppphnppppsohotob...bb...",".bcujbc.boqhnopsssshnpssssohhtqb........",".bcjjbc.boqhoqpeeeehneeeesoonoqb........","..bhb.cbotqhoqppppphnppppsoqhotob.......","..bhb.cbotqhoqpsssshnpssssoqhotqbhh.....","..bhb.cbotqhoqpeeeehneeeesoqhotqbjc.....","..bhb.cbotqhhqppppphnppppsohnotqb.......","..bhb.cbottonoprrrshnprrrsohottqb.......","..bhb.cotttqhoprrrshnprrrsohotttob......","..bhb.cotttqhopsssshnpssssohotttqb......","...bhbcottttotoeeeeeeeeeeotottttqb......","...bhhcottttttqeiiiiiiiiiottttttqb......","....bncotttttttoopoooopootttttttqb......",".....bcottttttttqpottqpottttttttqb......","......cotttttttqpsottqppttttttttqb......",".....bottttttttqpottttosottttttttob.....",".....bottttttttqpottttqpottttttttqb.....",".....bottttttttqpottttqpottttttttqb.....",".....botttttttqqpottttqpoqtttttttqb.....","......bqqqttqqbbpoqttqqpbbqqttqqqb......",".......bbbqqbb.bpbbqqbbpb.bbqqbbb.......","..........bb..beeebbbbeeeb..bb.........."]}};
function mkB(o,fill){const h=o.rows.length,w=o.rows[0].length,c=mkC(w,h),g=c.getContext('2d');o.rows.forEach((r,y)=>{[...r].forEach((ch,x)=>{if(ch==='.')return;g.fillStyle=fill||o.pal[ch];g.fillRect(x,y,1,1);});});return c;}
for(const k in BIG){SPR[k]=mkB(BIG[k]);SPRW[k]=mkB(BIG[k],'#ffffff');SPRG[k]=mkB(BIG[k],'#ffcf5a');SPRR[k]=mkB(BIG[k],'#ff4040');}
const sprSc=n=>SPR[n].su||SPR[n].width/16;
/* 32도트 스프라이트 묶음(assets/px/atlas.png + js/px_atlas.js): 불러오면 16도트 그림을 교체 */
const FACE_L=new Set(['rat']);
function tintC(src,col){const c=mkC(src.width,src.height),g=c.getContext('2d');g.drawImage(src,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,c.width,c.height);c.su=src.su;return c;}
let PX_ON=false;
{const A=window.PXA;if(A){const im=new Image();im.onload=()=>{for(const n in A){const[x,y,w,h,su]=A[n],c=mkC(w,h);c.getContext('2d').drawImage(im,x,y,w,h,0,0,w,h);c.su=su;
  if(n.startsWith('w_')){WSPR[n.slice(2)]=c;continue;}SPR[n]=c;SPRW[n]=tintC(c,'#ffffff');SPRG[n]=tintC(c,'#ffcf5a');SPRR[n]=tintC(c,'#ff4040');}
  PX_ON=true;for(const k of Object.keys(urlCache)){if(k.startsWith('_'))continue;urlCache['_'+k]=urlCache[k];delete urlCache[k];}try{$('icSword').src=wIcon('sword');$('icBow').src=wIcon('bow');$('icPotR').src=sIcon('hp');$('icPotB').src=sIcon('mp');}catch(e){}if(P)updateUI();};im.src=(window.ASSET&&window.ASSET['assets/px/atlas.png'])||'assets/px/atlas.png';}}
const urlCache={};
function cURL(c,key,size=48){if(urlCache[key])return urlCache[key];const o=mkC(size,size),g=o.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(c,0,0,size,size);try{return urlCache[key]=o.toDataURL();}catch(e){return urlCache['_'+key]||'';}}
const wIcon=t=>cURL(WSPR[t],'w'+t);const sIcon=t=>cURL(SPR[t],'s'+t);
const iIcon=k=>cURL(mkS(ISRC[k],null,9),'i'+k,27);
[['icHeart','heart'],['icHp','heart'],['icMp','drop'],['icXp','star'],['icEye','eye'],['icBook','book'],['icRes','star'],['icScroll','scroll'],['icSearch','search'],['icExplore','eye'],['icStair','stair'],['miHp','heart'],['miMp','drop']].forEach(([id,k])=>$(id).src=iIcon(k));
$('icSword').src=wIcon('sword');$('icBow').src=wIcon('bow');$('icPotR').src=sIcon('hp');$('icPotB').src=sIcon('mp');

/* ================= 테마 ================= */
const THEMES=[
 {name:'지하 묘지',fl:'#2a2533',fl2:'#2e2938',mo:'#1b1723',hi:'#3a3347',wa:'#4a4258',waH:'#685e7c',waM:'#2c2637',cap:'#1b1724',capH:'#262130',lt:'#ffb46a'},
 {name:'독안개 늪',fl:'#1f2a22',fl2:'#223026',mo:'#131b16',hi:'#2f4134',wa:'#3a4c3e',waH:'#58735c',waM:'#223026',cap:'#141c17',capH:'#1d2820',lt:'#c6ff8a',acc:'#3f7a4a',haz:'mire'},
 {name:'용암 동굴',fl:'#2c1c18',fl2:'#311f1a',mo:'#1b100d',hi:'#45291f',wa:'#55342a',waH:'#7d4b36',waM:'#311f1a',cap:'#1d120f',capH:'#2a1a16',lt:'#ff8a3a',acc:'#ff6a20',haz:'lava'},
 {name:'얼음 심연',fl:'#1c2535',fl2:'#202a3c',mo:'#111826',hi:'#2c3a52',wa:'#3a4c6a',waH:'#5c76a0',waM:'#202a3c',cap:'#121927',capH:'#1b2434',lt:'#a8dcff',acc:'#bfe8ff',haz:'frost'}
];
function seeded(s){s=s%2147483647;if(s<=0)s+=2147483646;return()=>(s=s*16807%2147483647)/2147483647;}
/* 32도트 타일: 0~3 바닥 변형 · 4 벽면 · 5 벽 윗면 · 6 벽 아래 그늘진 바닥. 석판 16×16, 줄마다 8 어긋남(타일 경계에서 무늬가 이어짐) */
const TS=32;
function mixH(a,b,t){const p=h=>{const v=parseInt(h.slice(1,7),16);return[v>>16&255,v>>8&255,v&255];};const A=p(a),B=p(b);return`rgb(${A.map((c,i)=>Math.round(c+(B[i]-c)*t)).join(',')})`;}
function makeTiles(th,seed){const N=TS,c=mkC(N*7,N),g=c.getContext('2d'),R=seeded(seed);const px=(x,y,col)=>{g.fillStyle=col;g.fillRect(x,y,1,1);};
 const ti=THEMES.indexOf(th);
 const slab=(ox,v)=>{for(let row=0;row<2;row++){const y0=row*16,off=(row+v)%2?8:0;for(let k=-1;k<3;k++){const x0=off+k*16;const tone=R();const base=tone<.33?th.fl:tone<.66?th.fl2:mixH(th.fl,th.hi,.18);
    for(let y=y0;y<y0+16;y++)for(let x=Math.max(0,x0);x<Math.min(N,x0+16);x++){const lx=x-x0,ly=y-y0;let col=base;
     if(lx===0||ly===0)col=mixH(th.mo,base,.2);else if(ly===1||lx===1)col=mixH(base,th.hi,.42);else if(ly===15||lx===15)col=mixH(base,th.mo,.45);
     else{const n=R();if(n<.035)col=mixH(base,th.mo,.32);else if(n<.06)col=mixH(base,th.hi,.25);}
     px(ox+x,y,col);}
    if(R()<.25){const cx=x0+3+Math.floor(R()*10),cy=y0+3+Math.floor(R()*10);if(cx>=0&&cx<N){px(ox+cx,cy,mixH(th.mo,base,.3));px(ox+Math.min(N-1,cx+1),cy,mixH(th.mo,base,.6));}}}}};
 for(let v=0;v<4;v++){const ox=v*N;slab(ox,v);
  if(v===3){let x=6+Math.floor(R()*6),y=2;for(let i=0;i<26&&y<N-2;i++){px(ox+x,y,th.mo);if(R()<.35)px(ox+x+1,y,mixH(th.mo,th.fl,.5));const r=R();if(r<.3)x++;else if(r<.5)x--;y++;x=Math.max(1,Math.min(N-2,x));}}
  if(ti===1&&v>=1){for(let i=0;i<(v===2?9:4);i++){const x=1+Math.floor(R()*30),y=1+Math.floor(R()*30);px(ox+x,y,th.acc);if(R()<.6)px(ox+x+1,y,mixH(th.acc,th.fl,.4));if(R()<.4)px(ox+x,y+1,mixH(th.acc,th.mo,.4));}}
  if(ti===2&&v===2){let x=4,y=4+Math.floor(R()*8);for(let i=0;i<24;i++){px(ox+x,y,'#ff7a2a');px(ox+x,y+1,'#7a2a10');x++;if(R()<.4)y+=R()<.5?1:-1;y=Math.max(2,Math.min(N-3,y));if(x>=N-2)break;}}
  if(ti===3&&v===2){for(let i=0;i<3;i++){const x=2+Math.floor(R()*28),y=2+Math.floor(R()*28);px(ox+x,y,mixH(th.fl,'#dff3ff',.45));}}
  }
 {const ox=4*N;g.fillStyle=th.wa;g.fillRect(ox,0,N,N);
  for(let row=0;row<4;row++){const y0=row*8,off=row%2?8:0;for(let k=-1;k<3;k++){const x0=off+k*16,t=R(),base=t<.2?mixH(th.wa,th.waM,.35):t<.4?mixH(th.wa,th.waH,.18):th.wa;
    for(let y=y0;y<y0+8;y++)for(let x=Math.max(0,x0);x<Math.min(N,x0+16);x++){const lx=x-x0,ly=y-y0;let col=base;if(ly===7||lx===15)col=th.waM;else if(ly===0)col=mixH(base,th.waH,.6);else if(lx===0)col=mixH(base,th.waH,.3);else if(ly===6)col=mixH(base,th.waM,.45);else if(R()<.06)col=mixH(base,th.waM,.4);px(ox+x,y,col);}}}
  g.fillStyle=th.waH;g.fillRect(ox,0,N,2);g.fillStyle=mixH(th.waH,'#ffffff',.15);for(let x=0;x<N;x+=2)if(R()<.5)px(ox+x,0,mixH(th.waH,'#ffffff',.25));
  const sh=g.createLinearGradient(0,N-7,0,N);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=sh;g.fillRect(ox,N-7,N,7);
  if(ti===1){for(let i=0;i<6;i++){const x=Math.floor(R()*N);let y=2;const L=3+Math.floor(R()*9);for(let j=0;j<L;j++)px(ox+x,y+j,j%3?th.acc:mixH(th.acc,'#000000',.3));}}
  if(ti===3){for(let i=0;i<5;i++){const x=Math.floor(R()*N);const L=2+Math.floor(R()*5);for(let j=0;j<L;j++)px(ox+x,2+j,'#dff3ff');}}}
 {const ox=5*N;g.fillStyle=th.cap;g.fillRect(ox,0,N,N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const n=R();if(n<.12)px(ox+x,y,th.capH);else if(n<.16)px(ox+x,y,mixH(th.cap,'#000000',.35));}
  for(let i=0;i<5;i++){const x=2+Math.floor(R()*26),y=2+Math.floor(R()*26);g.fillStyle=mixH(th.capH,th.cap,.3);g.fillRect(ox+x,y,3+Math.floor(R()*4),2);}}
 {g.drawImage(c,0,0,N,N,6*N,0,N,N);const sh=g.createLinearGradient(0,0,0,12);sh.addColorStop(0,'rgba(0,0,0,.62)');sh.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=sh;g.fillRect(6*N,0,N,12);}
 return c;}
const TILES=THEMES.map((t,i)=>makeTiles(t,i*977+131));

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
const bossDef=f=>{const i=f/5-1;return(i>=4?BOSSES2:BOSSES)[i%4];};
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
 staff:{n:'지팡이',atk:1,anim:'staff',range:5,spell:.2,d:'F 마력탄 (사거리 5) · 스킬 피해 +20%'}
};
const AFX={burn:{n:'화염',d:v=>`공격 시 화상 +${v}`},poison:{n:'맹독',d:v=>`공격 시 독 +${v}`},chill:{n:'서리',d:v=>`공격 시 냉기 +${v}`},bleed:{n:'톱니',d:v=>`공격 시 출혈 +${v}`},shock:{n:'뇌전',d:v=>`공격 시 감전 +${v}`},leech:{n:'흡혈',d:v=>`흡혈 +${v}% (근접·사격)`},crit:{n:'예리함',d:v=>`치명타 +${v}%`},atk:{n:'강철',d:v=>`공격력 +${v}`},mana:{n:'마나',d:v=>`처치 시 MP +${v}`},hp:{n:'생명',d:v=>`최대 HP +${v}`}};
const LEG={sword:['여명의 검','nova'],axe:['피의 도끼','vamp'],dagger:['그림자 송곳니','frenzy'],spear:['폭풍 창','thunder'],hammer:['지진의 망치','nova'],bow:['천둥의 활','thunder'],staff:['별무리 지팡이','frenzy']};
const SPEC={nova:'처치 시 빛의 파동 (주변에 공격력 60%)',thunder:'공격 시 25% 확률 낙뢰 (공격력 80% + 감전 3)',vamp:'흡혈 +6%, 처치 시 HP +4',frenzy:'처치 시 모든 스킬 재사용 대기 -1'};
const CATN={stat:'강화',effect:'상태이상',synergy:'시너지',skill:'스킬',combo:'연계 스킬'};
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
 venom:{n:'맹독 칼날',g:'독',c:'effect',r:0,max:8,d:n=>`공격 시 독 +${n}\n독: 매 걸음 스택만큼 피해, 3걸음마다 1 감소`},
 serrate:{n:'톱날',g:'톱',c:'effect',r:0,max:8,d:n=>`공격 시 출혈 +${n}\n출혈: 적이 움직일 때마다 스택×2 피해`},
 frost:{n:'서리 손길',g:'빙',c:'effect',r:1,max:6,d:n=>`공격 시 냉기 +${n}\n냉기 3스택마다 2걸음 빙결 (이후 3걸음 면역)`},
 static:{n:'정전기',g:'전',c:'effect',r:1,max:8,d:n=>`공격 시 감전 +${n}\n감전: 스택당 받는 피해 +8% (최대 80%)`},
 hemo:{n:'혈류',g:'류',c:'synergy',r:1,max:4,req:()=>has('serrate'),d:n=>`출혈 중인 적을 공격하면\n출혈 스택×${n} 추가 피해`},
 combust:{n:'연소 폭발',g:'폭',c:'synergy',r:2,max:4,req:()=>has('ember'),d:n=>`화상 걸린 적 처치 시 폭발\n화상 스택×${2*n} 피해, 주변에 화상 절반 전이`},
 plague:{n:'역병',g:'역',c:'synergy',r:2,max:4,req:()=>has('venom'),d:n=>`독 걸린 적 처치 시 독 스택의 ${40*n}%를\n반경 2 적에게 전염`},
 shatter:{n:'산산조각',g:'쇄',c:'synergy',r:2,max:4,req:()=>has('frost'),d:n=>`빙결된 적에게 피해 +${50*n}%\n빙결된 적 처치 시 주변 냉기 +2`},
 conduct:{n:'전도',g:'도',c:'synergy',r:2,max:3,req:()=>has('static'),d:n=>`감전된 적을 때리면 ${30*n}% 확률로\n주변 적에게 번개 전이`},
 execute:{n:'처형',g:'처',c:'synergy',r:2,max:3,req:()=>(P.ups.crit||0)>=2,d:n=>`HP ${8+4*n}% 이하 일반 적을\n근접 공격하면 즉사`},
 neuro:{n:'신경독',g:'經',c:'synergy',r:1,max:3,req:()=>has('venom')||has('toxic'),d:n=>`독 6 이상인 적은 매 걸음 ${15*n}% 확률로 마비 1걸음\n(마비 후 4걸음 면역)`},
 mastery:{n:'무기 숙련',g:'練',c:'stat',r:1,max:4,d:n=>`무기 공격력 +${25*n}%`},
 holy:{n:'신성 타격',g:'淨',c:'effect',r:0,max:6,d:n=>`언데드(해골·망령·해골왕)에게\n근접 피해 +${20*n}%`},
 stone:{n:'바위 주먹',g:'拳',c:'effect',r:0,max:6,d:n=>`근접 공격 시 ${6*n}% 확률로 1걸음 기절\n(기절 후 4걸음 면역)`},
 tremor:{n:'대지의 갑주',g:'甲',c:'stat',r:0,max:6,d:n=>`방어력 +1, 최대 HP +8\n합계 방어 +${n}, HP +${8*n}`},
 aftershock:{n:'여진',g:'餘',c:'synergy',r:1,max:4,req:()=>has('stone')||has('quake'),d:n=>`기절한 적에게 피해 +${25*n}%`},
 evade:{n:'바람걸음',g:'步',c:'stat',r:0,max:6,d:n=>`적의 공격 회피 +${5*n}%\n(회피 합계 최대 50%)`},
 tailwind:{n:'순풍',g:'順',c:'effect',r:1,max:5,d:n=>`이동한 바로 다음 걸음 근접 공격\n피해 +${15*n}%`},
 voidtouch:{n:'공허의 손길',g:'觸',c:'effect',r:2,max:4,hs:'void',d:n=>`근접 공격 시 적 최대 HP의 ${(1.5*n).toFixed(1)}%\n추가 피해 (보스는 절반)`},
 voidshell:{n:'공허의 껍질',g:'殼',c:'stat',r:2,max:3,hs:'void',d:n=>`받은 피해의 ${10*n}%를 MP로 전환`},
 entropy:{n:'엔트로피',g:'亂',c:'effect',r:2,max:4,hs:'chaos',d:n=>`근접 공격 시 무작위 상태이상 +${n}`},
 chaosheart:{n:'혼돈의 심장',g:'心',c:'stat',r:3,max:2,hs:'chaos',d:n=>`원소 반응이 일어날 때마다 MP +${2*n}`},
 reso:{n:'원소 공명',g:'공',c:'synergy',r:3,max:4,req:()=>['ember','venom','frost','serrate','static'].filter(has).length>=2,d:n=>`적에게 걸린 상태이상 종류마다\n주는 피해 +${12*n}%`}
};
const SK={
 fireball:{n:'화염구',g:'炎',col:'#ff7a2f',r:0,mp:6,cd:2,d:l=>`MP 6 · 대기 2걸음\n가장 가까운 적에게 ${8+3*l}+공격력×0.6 피해, 화상 +${3+l}\n주변 적 화상 +${l>=3?2:1}`},
 whirl:{n:'회전베기',g:'旋',col:'#e6e0f0',r:0,mp:5,cd:3,d:l=>`MP 5 · 대기 3걸음\n주변 8칸 모든 적에게 공격력×${(1+.25*l).toFixed(2)} 피해\n공격 효과 적용 (분노는 1회만)`},
 guard:{n:'수호 결계',g:'護',col:'#7cc7ff',r:0,mp:6,cd:5,d:l=>`MP 6 · 대기 5걸음\n보호막 +${10+6*l} (최대 HP의 60%까지, 매 걸음 8% 감소)`},
 toxic:{n:'독 안개',g:'毒',col:'#7be36a',r:1,mp:6,cd:4,d:l=>`MP 6 · 대기 4걸음\n가장 가까운 적 주변 반경 ${1+Math.floor(l/3)}에 독 +${3+2*l}`},
 nova:{n:'서리 폭발',g:'氷',col:'#8fe0ff',r:1,mp:8,cd:4,d:l=>`MP 8 · 대기 4걸음\n반경 ${2+(l>>1)} 적에게 냉기 +${2+l}, 피해 ${4+2*l}`},
 chain:{n:'번개 사슬',g:'雷',col:'#ffe14d',r:1,mp:7,cd:3,d:l=>`MP 7 · 대기 3걸음\n적 ${2+l}명을 연쇄 타격, ${6+3*l}+공격력×0.5 피해\n감전 +2`},
 dash:{n:'그림자 질주',g:'影',col:'#c9a0ff',r:1,mp:5,cd:3,d:l=>`MP 5 · 대기 3걸음\n적 방향으로 최대 ${3+(l>>1)}칸 돌진, 지나친 적에게\n공격력×${(1+.3*l).toFixed(1)} 피해 + 출혈 ${2+l}`},
 meteor:{n:'메테오',g:'隕',col:'#ff5a3a',r:3,mp:14,cd:7,d:l=>`MP 14 · 대기 7걸음\n적이 가장 많이 모인 곳에 운석 낙하\n반경 2에 ${25+10*l}+공격력 피해, 화상 +${5+l}`},
 quake:{n:'지진',g:'震',col:'#c8a46a',r:1,mp:8,cd:5,d:l=>`MP 8 · 대기 5걸음\n주변 2칸 적에게 공격력×${(.9+.2*l).toFixed(1)} 피해\n${40+5*l}% 확률로 1걸음 기절`},
 gust:{n:'돌풍',g:'颯',col:'#9ff0d0',r:0,mp:5,cd:3,d:l=>`MP 5 · 대기 3걸음\n가장 가까운 적 방향 4칸 안의 적을 2칸 밀어냄\n${6+3*l}+공격력×0.4 피해, 벽에 부딪히면 +50%·기절 1걸음`},
 cyclone:{n:'회오리',g:'颱',col:'#bff7e4',r:2,mp:9,cd:6,d:l=>`MP 9 · 대기 6걸음\n주변 2칸 적에게 공격력×${(.9+.25*l).toFixed(2)} 피해, 1칸 밀어냄\n3걸음 동안 회피 +25%`},
 prayer:{n:'치유의 기도',g:'祈',col:'#ffe9a8',r:1,mp:9,cd:7,d:l=>`MP 9 · 대기 7걸음\nHP ${18+7*l} 회복, 화상·독·출혈 제거`},
 smite:{n:'심판의 빛',g:'審',col:'#fff3c4',r:1,mp:7,cd:3,d:l=>`MP 7 · 대기 3걸음\n가장 가까운 적에게 ${10+4*l}+공격력×0.7 피해\n언데드에게 2배`},
 bloodrite:{n:'피의 의식',g:'儀',col:'#ff4d6a',r:1,mp:4,cd:5,d:l=>`MP 4 · HP 8% 소모 · 대기 5걸음\n주변 2칸 적에게 공격력×${(.8+.2*l).toFixed(1)} 피해, 출혈 +${4+2*l}\n흡혈 적용`},
 voidrift:{n:'공허 균열',g:'裂',col:'#7a5cff',r:3,mp:12,cd:6,hs:'void',d:l=>`MP 12 · 대기 6걸음\n적이 가장 많이 모인 곳 반경 2의 적을 중심으로 끌어당기고\n${18+7*l}+공격력 피해`},
 chaosbolt:{n:'혼돈의 화살',g:'混',col:'#ff5ac8',r:2,mp:8,cd:3,hs:'chaos',d:l=>`MP 8 · 대기 3걸음\n보이는 적 ${3+(l>>1)}명에게 무작위 원소 탄\n${8+3*l}+공격력×0.5 피해, 무작위 상태이상 +3`},
 steam:{n:'증기 폭발',g:'蒸',col:'#e8f4ff',r:2,mp:10,cd:4,combo:true,req:['fireball','nova'],d:l=>`MP 10 · 대기 4걸음\n가장 가까운 적 주변 반경 2에 ${12+5*l} 피해\n화상과 냉기가 함께 걸린 적은 2배, 화상·냉기 +2`},
 plasma:{n:'플라스마 창',g:'槍',col:'#ff9ae8',r:2,mp:10,cd:4,combo:true,req:['fireball','chain'],d:l=>`MP 10 · 대기 4걸음\n적 방향 일직선 관통 광선\n${14+6*l}+공격력×0.8 피해, 화상·감전 +${2+l}`},
 thunderspin:{n:'뇌전 회오리',g:'嵐',col:'#fff09a',r:2,mp:9,cd:4,combo:true,req:['whirl','chain'],d:l=>`MP 9 · 대기 4걸음\n주변 2칸 모든 적에게 공격력×${(1.2+.3*l).toFixed(1)} 피해\n감전 +3`},
 toxicfire:{n:'독화 폭발',g:'爆',col:'#c6ff5a',r:2,mp:9,cd:4,combo:true,req:['toxic','fireball'],d:l=>`MP 9 · 대기 4걸음\n독 걸린 모든 적이 폭발: 독 스택×${3+l} 피해\n독 절반 소모, 화상 +3`},
 icecage:{n:'빙결 감옥',g:'獄',col:'#bfefff',r:2,mp:10,cd:6,combo:true,req:['nova','guard'],d:l=>`MP 10 · 대기 6걸음\n보호막 +${15+6*l}, 주변 2칸 적 2걸음 빙결 (면역 중인 적 제외)\n피해 ${6+3*l}`},
 bladestorm:{n:'칼날 폭풍',g:'刃',col:'#ffd0e0',r:2,mp:10,cd:7,combo:true,req:['whirl','dash'],d:l=>`MP 10 · 대기 7걸음\n${3+(l>>1)}걸음 동안 매 걸음 주변 적을 자동 공격\n공격력×${(.6+.2*l).toFixed(1)}`},
 cataclysm:{n:'원소 대붕괴',g:'滅',col:'#ffb43a',r:3,mp:18,cd:8,combo:true,req:['fireball','nova','chain'],d:l=>`MP 18 · 대기 8걸음\n시야 안 모든 적에게 ${20+8*l}+공격력 피해\n화상 4 · 냉기 3 · 감전 4 (원소 반응 유발)`}
};
for(const k in SK){const s=SK[k];CARDS[k]={n:s.n,g:s.g,hs:s.hs,c:s.combo?'combo':'skill',r:s.r,max:s.combo?3:5,skill:true,combo:!!s.combo,req:s.combo?()=>s.req.every(x=>P.skills.includes(x)):null,d:l=>s.d(l)};}
const COMBOS=Object.keys(SK).filter(k=>SK[k].combo);
const glyphCol=id=>{const c=CARDS[id];if(c.skill)return SK[id].col;return({ember:STC.burn,venom:STC.poison,frost:STC.chill,serrate:STC.bleed,static:STC.shock})[id]||({stat:'#d8d2e6',synergy:'#f7d98e'})[c.c]||'#ddd';};
const glyph=id=>`<span class="gl r${CARDS[id].r}" style="background:${glyphCol(id)}">${esc(CARDS[id].g)}</span>`;

/* ================= 상태 ================= */

const META_KEY='abyss_meta_v1';let META={perks:{},found:{},runs:0,stone:0,shop:{},once:{}};try{const m=JSON.parse(localStorage.getItem(META_KEY)||'null');if(m)META=Object.assign(META,m);}catch(e){}
const fixMeta=()=>{META.stone=META.stone||0;META.shop=META.shop||{};META.once=META.once||{};META.perks=META.perks||{};META.found=META.found||{};};fixMeta();
const saveMeta=()=>{try{localStorage.setItem(META_KEY,JSON.stringify(META));}catch(e){}};
function metaFind(k){if(!META.found[k]){META.found[k]=1;saveMeta();}}
const perkCount=()=>(CT.PERKS||[]).filter(p=>META.perks[p.id]).length;
const stoneMul=()=>1+(perkCount()>=3?.1:0)+.1*((META.shop||{}).stone||0)+(P&&P.mark?0:0);
function gainStone(n,why){if(!P||n<=0)return;const g=Math.max(1,Math.round(n*stoneMul()));META.stone=(META.stone||0)+g;P.stoneRun=(P.stoneRun||0)+g;saveMeta();if(why)ft(P.x,P.y,`◆ +${g}`,'#e0b8ff');}
function earnPerk(id){if(META.perks[id])return;setTimeout(()=>gainStone((CT.STONE||{}).perk||15,'perk'),0);const p=(CT.PERKS||[]).find(x=>x.id===id);if(!p)return;META.perks[id]=Date.now();saveMeta();if(P){(P.newPerks=P.newPerks||[]).push(id);}banner('특전 달성',p.n+' — 다음 도전부터 '+p.d,'#7cf0c0');log(`특전 「${p.n}」 달성 — 다음 도전부터 ${p.d}`,'gold');}

/* ================= 계열 공명 · 직업 ================= */
const AS=p=>(window.ASSET&&window.ASSET[p])||p;
const emb=(k,c='emb')=>`<img class="${c}" src="${AS('assets/emblem/'+k+'.webp')}" alt="">`;
const CT=window.ABYSS_CONTENT||{},SCH=CT.SCHOOLS||{},CARD_SCH={};
for(const id in (CT.CARD_SCHOOL||{})){const v=CT.CARD_SCHOOL[id];CARD_SCH[id]=Array.isArray(v)?v:[v];}
const SCHK=Object.keys(SCH),HJ=CT.HIDDEN_JOBS||[];
const tiersArr=()=>{const t=(CT.TIERS||[2,4,7,10]).slice();if(META.perks&&META.perks.master)t[0]=1;return t;};
const tierOf=n=>{const t=tiersArr();let r=0;for(let i=0;i<t.length;i++)if(n>=t[i])r=i+1;return r;};
const rc=s=>P&&P.res?(P.res[s]||0):0;
const rt=s=>tierOf(rc(s));
const hasM=s=>rt(s)>=4;
const hj=id=>!!(P&&P.hjob===id);
const undead=e=>['skel','archer','spear','wraith'].includes(e.type)||e.kind==='king';
const reactMul=()=>(1+.25*rt('chaos'))*(hasM('chaos')?2:1)*(hj('elemlord')?2:1);
let castingId=null;const AWK={};
function primary(){let b=null,bn=0;for(const s of SCHK){const n=rc(s);if(n>bn||(n===bn&&n>0&&s===P.prim)){b=s;bn=n;}}return tierOf(bn)>0?b:null;}
function jobName(){if(P.hjob){const h=HJ.find(x=>x.id===P.hjob);if(h)return h.n;}const p=primary();return p?SCH[p].job[rt(p)-1]:'모험가';}
function recalcRes(){P.res={};for(const id in P.ups){for(const s of CARD_SCH[id]||[])P.res[s]=(P.res[s]||0)+P.ups[id];}}
function checkJobs(silent){recalcRes();if(!P.hid)P.hid={};
 const unl=[];if(!P.hid.void&&rt('arcane')>=2&&rt('shadow')>=2)unl.push('void');if(!P.hid.chaos&&(P.reacts||0)>=15)unl.push('chaos');
 for(const h of unl){P.hid[h]=true;metaFind('sch_'+h);if(!silent){banner('히든 계열 해금',SCH[h].n+' — 이제 카드에 등장합니다',SCH[h].c);log(`히든 계열 「${SCH[h].n}」 해금`,'gold');sfx('r3');}}
 const p=primary();if(p)P.prim=p;const t=p?rt(p):0;
 if(t>(P.jobMax||0)){const up=t-(P.jobMax||0);P.jobMax=t;P.jobHp=(P.jobHp||0)+(CT.PROMOTE?CT.PROMOTE.hp:6)*up;
  if(!silent){healP(Math.round(S().maxHp*(CT.PROMOTE?CT.PROMOTE.heal:.25)),false);const nm=SCH[p].job[t-1];banner(t>=4?'마스터 달성':'직업 승급',`${nm} · ${SCH[p].n} ${CT.TIER_NAME[t]}단계`,SCH[p].c);log(`직업 승급: ${nm}${t>=4?' — '+SCH[p].master:''}`,'gold');sfx('level');burst(P.x,P.y,SCH[p].c,24,3,1);}
  metaFind('job_'+p+'_'+t);if(t>=4)earnPerk('master');if(!silent)pending.unshift({t:'promo',s:p,tier:t});}
 awkCheck(silent);
 if(!P.hjob){for(const h of HJ){if(Object.entries(h.need).every(([k,v])=>rc(k)>=v)){P.hjob=h.id;metaFind('hj_'+h.id);earnPerk('secret');if(!silent){banner('히든 직업',h.n,'#ffb43a');log(`히든 직업 「${h.n}」 — ${h.d}`,'gold');sfx('r3');flash('#ffd36a',.35);}break;}}}}
function onReact(){P.reacts=(P.reacts||0)+1;if(hj('elemlord'))P.mp=Math.min(S().maxMp,P.mp+3);if(u('chaosheart'))P.mp=Math.min(S().maxMp,P.mp+2*u('chaosheart'));if(P.reacts===15&&!(P.hid&&P.hid.chaos))checkJobs();if(P.reacts>=20)earnPerk('alchemist');}
function addShield(n){const cap=shieldCap();if(P.shield>=cap)return 0;const g=Math.min(cap-P.shield,Math.round(n*(1+.1*rt('ward'))));P.shield+=g;if(hj('paladin')&&g>0)healP(Math.round(g*.2),false);return g;}
function stunE(e,t=1){if(e.dead||e.boss&&Math.random()<.5||hasTr(e,'unstoppable')||e.st.simm>0)return false;e.st.stun=Math.max(e.st.stun,t);e.st.simm=t+4;ft(e.x,e.y,'기절','#ffe9a0');return true;}
function pushE(e,dx,dy,n){let hitWall=false;for(let i=0;i<n;i++){const nx=e.x+dx,ny=e.y+dy;if(!walk(nx,ny)||enemyAt(nx,ny)||(nx===P.x&&ny===P.y)){hitWall=true;break;}e.x=nx;e.y=ny;}return hitWall;}
const RAND_ST=['burn','poison','chill','bleed','shock'];

let floor=1,map,seen,vis,dist,noise,rooms=[],props=[],enemies=[],items=[],torches=[],corpses=[],traps=[],haz=new Map(),stairs={x:0,y:0},stairsLocked=false,tele=[],turn=0;
let bossDoors=[],bossState='none';
let P=null,pending=[],modalOpen=false,dead=false,stairHint=false,deathCause='',MK={},seenFoes=new Set();
let fx=[],parts=[],fts=[],projs=[],banners=[],shake=0,fxDelay=0,reacting=false;
/* 머리 위 아이콘(16도트 10종): 0 경계 1 탐색 2 수면 3 기절 4 빙결 5 분노 6 정예 7 보스 8 조준 9 공격 예고 */
const OHI=new Image();OHI.src=AS('assets/ui/oh16.png');
function ohIcon(i,cx,by,s){if(!OHI.complete||!OHI.naturalWidth)return;ctx.drawImage(OHI,i*16,0,16,16,Math.round(cx-8*s),Math.round(by-16*s),16*s,16*s);}
/* 피해 숫자: 3×5 도트 글꼴 */
const PXG={'0':'111101101101111','1':'010110010010111','2':'111001111100111','3':'111001011001111','4':'101101111001001','5':'111100111001111','6':'111100111101111','7':'111001001010010','8':'111101111101111','9':'111101111001111','+':'000010111010000','-':'000000111000000','!':'010010010000010'};
const PXC=new Map();
function pxText(t,col,p){const key=t+col+p;let c=PXC.get(key);if(c)return c;if(PXC.size>300)PXC.clear();
 const n=t.length,gw=n*4-1,gh=5,W=(gw+2)*p,H=(gh+3)*p;c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 const on=(x,y)=>{const i=Math.floor(x/4),cx=x%4;if(i<0||i>=n||cx>2||y<0||y>4)return false;const gl=PXG[t[i]];return gl&&gl[y*3+cx]==='1';};
 g.fillStyle='#120d18';for(let y=-1;y<=gh+1;y++)for(let x=-1;x<=gw;x++){let a=false;for(let dy=-1;dy<=1&&!a;dy++)for(let dx=-1;dx<=1;dx++)if(on(x+dx,y+dy-(dy===1&&dx===0?0:0))){a=true;break;}if(!a&&on(x,y-1))a=true;if(a)g.fillRect((x+1)*p,(y+1)*p,p,p);}
 const hi=lighten(col,.45);for(let y=0;y<gh;y++)for(let x=0;x<gw;x++)if(on(x,y)){g.fillStyle=y<2?hi:col;g.fillRect((x+1)*p,(y+1)*p,p,p);}
 PXC.set(key,c);return c;}
function lighten(h,f){const m=/^#([0-9a-f]{6})$/i.exec(h);if(!m)return h;const v=parseInt(m[1],16);const r=v>>16&255,g=v>>8&255,b=v&255;const L=c=>Math.round(c+(255-c)*f);return`rgb(${L(r)},${L(g)},${L(b)})`;}
let bossGhost=0,bossUI=false,hitStop=0,slowMo=0;const AMB=[];
const FLY=new Set(['bat','wraith','wisp','imp']);
const shk=v=>{if(UI.shake!==false)shake=Math.max(shake,v);};
/* 층 전환: 어둠이 위에서 아래로 걷힘 */
/* 테마 공기 입자: 묘지 먼지 · 늪 포자·안개 · 용암 불티 · 얼음 눈 (월드 좌표, 화면 밖으로 나가면 재배치) */
function drawAmb(dt,camX,camY){const W=cv.width,H=cv.height,ti=tIdx(),vw=W/TILE,vh=H/TILE,x0=camX/TILE,y0=camY/TILE,N=[22,20,30,26][ti];
 if(AMB.ti!==ti){AMB.length=0;AMB.ti=ti;}
 const spawn=(top)=>{const a={x:x0+Math.random()*vw,y:top?y0-.5:y0+Math.random()*vh,ph:Math.random()*6.3,sz:Math.random()<.25?2:1,fog:ti===1&&Math.random()<.3};
  if(ti===2){a.y=top?y0+vh+.3:a.y;}AMB.push(a);};
 while(AMB.length<N)spawn(false);
 ctx.save();
 for(let i=AMB.length-1;i>=0;i--){const a=AMB[i];
  if(ti===0){a.x+=Math.sin(T*.4+a.ph)*dt*.12;a.y+=dt*.05;}
  else if(ti===1){a.x+=dt*(a.fog?.18:.08);a.y+=Math.sin(T*.6+a.ph)*dt*.06-dt*.02;}
  else if(ti===2){a.y-=dt*(.5+a.sz*.3);a.x+=Math.sin(T*2+a.ph)*dt*.25;}
  else{a.y+=dt*(.45+a.sz*.25);a.x+=Math.sin(T*.9+a.ph)*dt*.3;}
  if(a.x<x0-1||a.x>x0+vw+1||a.y<y0-1||a.y>y0+vh+1){AMB.splice(i,1);spawn(ti!==2?true:true);continue;}
  const sx=Math.round(a.x*TILE-camX),sy=Math.round(a.y*TILE-camY),tx=Math.floor(a.x),ty=Math.floor(a.y);
  if(tx<0||ty<0||tx>=MW||ty>=MH||!seen[idx(tx,ty)]||!walk(tx,ty))continue;
  if(a.fog){const r=TILE*1.6;const g=ctx.createRadialGradient(sx,sy,0,sx,sy,r);g.addColorStop(0,'rgba(120,170,90,.07)');g.addColorStop(1,'rgba(120,170,90,0)');ctx.fillStyle=g;ctx.fillRect(sx-r,sy-r,2*r,2*r);continue;}
  const tw=.55+.45*Math.sin(T*3+a.ph),k=K*a.sz;
  if(ti===0){ctx.globalAlpha=.18+.14*tw;ctx.fillStyle='#d8ccb4';}
  else if(ti===1){ctx.globalAlpha=.3+.3*tw;ctx.fillStyle='#b6e36a';}
  else if(ti===2){ctx.globalAlpha=.55+.45*tw;ctx.fillStyle=a.sz>1?'#ffb040':'#ff7a2a';ctx.globalCompositeOperation='lighter';}
  else{ctx.globalAlpha=.5+.35*tw;ctx.fillStyle='#eaf6ff';}
  ctx.fillRect(sx,sy,k,k);ctx.globalCompositeOperation='source-over';}
 ctx.restore();ctx.globalAlpha=1;}
function floorTrans(){const el=$('fTrans');if(!el)return;el.classList.remove('go');void el.offsetWidth;el.classList.add('go');}
/* 각성 컷인 */
function awkCut(sc,name,job){const el=$('awkCut');if(!el)return;const art=jobArt(sc,Math.min(4,rt(sc)));el.style.setProperty('--c',SCH[sc].c);
 el.innerHTML=`<div class="ab"></div>${art?`<img src="${art}" alt="">`:emb(sc,'aemb')}<div class="at"><small>${esc(job)}</small><b>${esc(name)}</b></div>`;el.classList.remove('go');void el.offsetWidth;el.classList.add('go');}
const LOG=[];
let best=0;try{best=+localStorage.getItem('abyss_best')||0;}catch(e){}
const u=k=>P?(P.ups[k]||0):0;
const aff=k=>P&&P.weapon?P.weapon.aff.filter(a=>a.id===k).reduce((s,a)=>s+a.v,0):0;
function S(){const w=P.weapon,wt=WT[w.type],wa=Math.round(w.atk*(1+.25*u('mastery')));return{atk:6+3*u('atk')+P.lvAtk+P.rage+wa+aff('atk')+2*rt('steel')+(P.permAtk||0),def:1+(P.permDef||0)+2*u('def')+2*u('titan')+P.lvDef+u('tremor')+rt('ward'),maxHp:45+(P.permHp||0)+15*u('vit')+30*u('titan')+P.lvHp+aff('hp')+8*u('tremor')+8*rt('light')+(P.jobHp||0),maxMp:24+10*u('mind')+6*rt('arcane')+(P.permMp||0),crit:.05+(P.permCrit||0)+.07*u('crit')+(wt.crit||0)+aff('crit')/100+.03*rt('shadow'),critM:1.8+.1*rt('shadow')+(hasM('shadow')?.7:0),leech:.04*u('leech')+aff('leech')/100+(w.spec==='vamp'?.06:0)+.01*rt('blood')+(hj('bloodknight')?.04:0),evade:(P.eye||0)>0?.75:Math.min(.5,(P.permEvd||0)+.05*u('evade')+.03*rt('wind')+((P.cycl||0)>0?.25:0))};}
const tIdx=()=>Math.floor((floor-1)/5)%THEMES.length;
const theme=()=>THEMES[tIdx()];
const tiles=()=>TILES[tIdx()];
const idx=(x,y)=>y*MW+x;
const walk=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH&&map[idx(x,y)]===1;
const inb=(x,y)=>x>0&&y>0&&x<MW-1&&y<MH-1;
const enemyAt=(x,y)=>enemies.find(e=>!e.dead&&e.x===x&&e.y===y);
const trapAt=(x,y)=>traps.find(t=>t.x===x&&t.y===y);
const cheb=(a,b,c,d)=>Math.max(Math.abs(a-c),Math.abs(b-d));
const near=(x,y,r,excl)=>enemies.filter(e=>!e.dead&&e!==excl&&cheb(e.x,e.y,x,y)<=r);
const hasTr=(e,t)=>e.tr&&e.tr.includes(t);
function rarWeights(){const L=u('luck');return[Math.max(18,62-floor*1.6-L*7),26+floor*.8+L*3,10+floor*.6+L*2.5,2+floor*.25+L*1.4];}
const regenCap=()=>Math.round(S().maxHp*(.15+.1*u('regen')));
const mpCap=()=>Math.round(S().maxMp*1.2);
const inCombat=()=>enemies.some(e=>!e.dead&&e.alert&&!e.dormant&&vis[idx(e.x,e.y)]);

/* ================= 소리 ================= */
let AC=null,SG=null;
function actx(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();}catch(e){return null;}}if(AC.state==='suspended'&&!document.hidden)AC.resume().catch(()=>{});return AC;}
function ac(){if(SND.mute||!SND.sfxOn||SND.sfx<=0)return null;return actx();}
function sfxOut(a){if(!SG){SG=a.createGain();SG.connect(a.destination);}SG.gain.value=SND.sfx*SND.sfx;return SG;}
function tone(f0,f1,dur,type='square',vol=.05,delay=0){const a=ac();if(!a)return;const t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(sfxOut(a));o.start(t);o.stop(t+dur+.02);}
function hiss(dur,vol=.07,freq=1200,delay=0,type='lowpass'){const a=ac();if(!a)return;const t=a.currentTime+delay,len=Math.floor(a.sampleRate*dur),b=a.createBuffer(1,len,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);const s=a.createBufferSource();s.buffer=b;const f=a.createBiquadFilter();f.type=type;f.frequency.value=freq;const g=a.createGain();g.gain.value=vol;s.connect(f).connect(g).connect(sfxOut(a));s.start(t);}
const SFX={door:()=>{tone(90,55,.6,'sawtooth',.05);hiss(.5,.06,500);tone(160,120,.2,'square',.03,.45)},intro:()=>{hiss(1.4,.08,380);tone(58,38,1.6,'sine',.13);tone(116,80,1.2,'triangle',.05,.1)},slam:()=>{tone(190,55,.4,'square',.07);hiss(.45,.13,900);tone(880,860,.9,'triangle',.03,.05);tone(1320,1300,.7,'sine',.02,.08)},hit:()=>tone(240,110,.07,'square',.04),crit:()=>{tone(520,180,.12,'sawtooth',.05);hiss(.08,.05,3000)},kill:()=>{tone(330,60,.18,'triangle',.07);hiss(.12,.05,900)},hurt:()=>tone(150,70,.15,'sawtooth',.055),pick:()=>tone(660,990,.09,'sine',.06),
 level:()=>[523,659,784,1047].forEach((f,i)=>tone(f,f,.12,'square',.04,i*.07)),fire:()=>hiss(.25,.08,1400),ice:()=>{tone(1200,600,.2,'sine',.05);hiss(.15,.03,6000,0,'highpass')},zap:()=>{tone(900,200,.12,'square',.04);tone(1400,300,.1,'sawtooth',.03,.03)},
 poison:()=>tone(300,520,.18,'triangle',.05),guard:()=>tone(400,800,.2,'sine',.06),swing:()=>hiss(.12,.06,2600,0,'bandpass'),heavy:()=>{hiss(.18,.08,900,0,'bandpass');tone(110,50,.2,'sine',.08,.05)},bow:()=>{tone(320,180,.12,'triangle',.06);hiss(.08,.03,4000,.02,'highpass')},
 stairs:()=>[392,330,262,196].forEach((f,i)=>tone(f,f,.14,'triangle',.05,i*.09)),card:()=>tone(880,1320,.1,'sine',.05),boom:()=>{hiss(.35,.1,700);tone(120,40,.3,'sine',.09)},deny:()=>tone(160,140,.1,'square',.03),
 dash:()=>hiss(.2,.07,1800,0,'bandpass'),combo:()=>tone(660+P.combo*120,990+P.combo*160,.12,'square',.04),react:()=>{tone(880,440,.15,'triangle',.05);hiss(.15,.05,2500)},trap:()=>{tone(200,90,.2,'square',.06);hiss(.1,.05,2000)},alarm:()=>[880,660,880,660].forEach((f,i)=>tone(f,f,.1,'square',.05,i*.12)),found:()=>tone(500,900,.1,'triangle',.05),
 r1:()=>tone(700,1050,.12,'sine',.05),r2:()=>[660,880,1100].forEach((f,i)=>tone(f,f*1.01,.1,'triangle',.05,i*.06)),r3:()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,f,.16,'square',.045,i*.08)),equip:()=>{tone(300,600,.08,'square',.04);tone(900,900,.1,'triangle',.04,.07)}};
function sfx(k){const d=fxDelay;try{if(d>0)setTimeout(()=>{try{SFX[k]&&SFX[k]();}catch(e){}},d*1000);else SFX[k]&&SFX[k]();}catch(e){}}

/* ================= 연출 ================= */
function burst(x,y,color,n=10,spd=3,up=0){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=rnd(.35,1)*spd;parts.push({x:x+.5,y:y+.5,vx:Math.cos(a)*v,vy:Math.sin(a)*v-up,life:rnd(.3,.65),color,delay:fxDelay});}}
function ft(x,y,text,color,big=false){const n=Math.min(3,fts.filter(f=>f.tx===x&&f.ty===y&&f.life>.6).length);fts.push({tx:x,ty:y,x:x+.5,y:y+.1-n*.32,text:String(text),color,life:.95,big,delay:fxDelay});}
function proj(x0,y0,x1,y1,kind,dur=.16,delay=0){projs.push({x0,y0,x1,y1,kind,t:0,dur,delay:delay+(fxDelay&&!delay?fxDelay:0)});}
function addFx(o){o.delay=o.delay??fxDelay;o.max=o.max||o.life;fx.push(o);}
function ring(x,y,r,color){addFx({type:'ring',x,y,r,color,life:.38});}
function zapfx(x0,y0,x1,y1){addFx({type:'zap',x0,y0,x1,y1,life:.26,seed:Math.random()*1000});}
function flash(color='#fff',a=.5){addFx({type:'flash',color,a,life:.25});}
function lightAt(x,y,r,col,life=.4){addFx({type:'light',x,y,r,col,life});}
function banner(text,sub,color){banners.push({text,sub,color,t:0,dur:2});}

/* ================= 기록 ================= */
function log(t,cls=''){LOG.push({t,cls});if(LOG.length>80)LOG.shift();renderLog();}
function renderLog(){const el=$('log');el.innerHTML=LOG.slice(-40).map(l=>`<div class="${l.cls?'l-'+l.cls:''}">${esc(l.t)}</div>`).join('');el.scrollTop=el.scrollHeight;$('toast').innerHTML=LOG.slice(-2).map(l=>`<div class="${l.cls?'l-'+l.cls:''}">${esc(l.t)}</div>`).join('');}

/* ================= 무기 ================= */
function affVal(id,r){const f=floor;switch(id){case'burn':case'poison':case'chill':case'bleed':case'shock':return 1+(r>=2?1:0)+(f>=10?1:0);case'leech':return 3+2*r;case'crit':return 4+3*r;case'atk':return 2+r+Math.floor(f/4);case'mana':return 2+r;case'hp':return 10+5*r+f;}return 1;}
function makeWeapon(type,r,starter){const wt=WT[type];const w={type,r,atk:wt.atk+(starter?0:Math.floor(floor*.6))+[0,1,3,5][r],aff:[],spec:null};
 const ids=Object.keys(AFX).sort(()=>Math.random()-.5).slice(0,r);w.aff=ids.map(id=>({id,v:affVal(id,r)}));
 if(r===3){w.name=LEG[type][0];w.spec=LEG[type][1];}else if(starter)w.name='낡은 '+wt.n;else w.name=(w.aff[0]?AFX[w.aff[0].id].n+'의 ':pick(['평범한 ','튼튼한 ','손때 묻은 ']))+wt.n;
 return w;}
function randWeapon(bonus=0){return makeWeapon(pick(Object.keys(WT)),Math.min(3,wpick(rarWeights())+bonus));}
function wLines(w){return[`공격력 +${w.atk}`,WT[w.type].d,...w.aff.map(a=>AFX[a.id].d(a.v))];}
function dropWeapon(x,y,bonus){for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const nx=x+a,ny=y+b;if(walk(nx,ny)&&!items.some(i=>i.x===nx&&i.y===ny)&&!(nx===stairs.x&&ny===stairs.y)&&!trapAt(nx,ny)){items.push({x:nx,y:ny,kind:'weapon',w:randWeapon(bonus)});return;}}}

/* ================= 던전 ================= */
/* 맵 소품: 큰 소품은 길을 막는 엄폐물(map=3, 시야는 통과·사격은 막음), 바닥 소품은 지나갈 수 있음 */
const PROPDEF=[{k:'c',blk:[0,2,4,5],flat:[1,6],corner:3,light:{2:'#ffb46a'}},
 {k:'s',blk:[0,2],flat:[1,3,5,6,7],hang:4,light:{0:'#c6ff8a',3:'#9be36a'}},
 {k:'l',blk:[1,2,4,5,7],flat:[0,3,6],light:{2:'#ff8a3a',5:'#ff6a20',0:'#ff7a2a'}},
 {k:'i',blk:[0,1,2,5,7],flat:[3,6],hang:4,light:{2:'#a8dcff',7:'#8fd0ff'}}];
function reachCount(sx,sy){const q=[idx(sx,sy)],v=new Uint8Array(MW*MH);v[q[0]]=1;let n=0;while(q.length){const k=q.pop();n++;const x=k%MW,y=(k/MW)|0;for(const[a,b]of DIR4){const nx=x+a,ny=y+b;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const j=idx(nx,ny);if(!v[j]&&(map[j]===1||map[j]===2)){v[j]=1;q.push(j);}}}return n;}
function placeProps(start,bossRoom){const D=PROPDEF[tIdx()];if(!D||!window.PXA)return;const base=reachCount(P.x,P.y);let cur=base;
 const inR=(r,x,y)=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h;
 const used=new Set([idx(P.x,P.y),idx(stairs.x,stairs.y)]);
 for(const r of rooms){if(r===bossRoom)continue;
  const near=(x,y)=>{for(let b=-1;b<=1;b++)for(let a=-1;a<=1;a++){const nx=x+a,ny=y+b;if(!inR(r,nx,ny)&&walk(nx,ny))return true;}return false;};
  const cand=[];for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++){if(used.has(idx(x,y))||(x===r.cx&&y===r.cy)||near(x,y))continue;const wallN=DIR4.some(([a,b])=>map[idx(x+a,y+b)]===0);cand.push({x,y,wallN});}
  for(let i=cand.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[cand[i],cand[j]]=[cand[j],cand[i]];}
  const far=(x,y)=>!props.some(p=>Math.abs(p.x-x)+Math.abs(p.y-y)<2);
  let nb=r===start?1:Math.min(3,Math.floor(r.w*r.h/16)),nf=Math.min(3,Math.floor(r.w*r.h/14));
  for(const c of cand){if(nb<=0)break;if(!c.wallN||!far(c.x,c.y))continue;const k=idx(c.x,c.y);map[k]=3;const n=reachCount(P.x,P.y);if(n<cur-1){map[k]=1;continue;}cur=n;used.add(k);props.push({x:c.x,y:c.y,n:'p'+D.k+pick(D.blk),b:1});nb--;}
  for(const c of cand){if(nf<=0)break;const k=idx(c.x,c.y);if(used.has(k)||!far(c.x,c.y))continue;used.add(k);props.push({x:c.x,y:c.y,n:'p'+D.k+pick(D.flat),b:0});nf--;}
  if(D.corner!=null&&Math.random()<.6&&!used.has(idx(r.x,r.y))&&!near(r.x,r.y)){used.add(idx(r.x,r.y));props.push({x:r.x,y:r.y,n:'p'+D.k+D.corner,b:0});}
  if(D.hang!=null&&Math.random()<.5){const x=r.x+1+Math.floor(Math.random()*Math.max(1,r.w-2)),y=r.y;if(!used.has(idx(x,y))&&map[idx(x,y-1)]===0&&!near(x,y)){used.add(idx(x,y));props.push({x,y,n:'p'+D.k+D.hang,b:0});}}}
 for(const p of props){const li=D.light&&D.light[+p.n.slice(2)];if(li)p.l=li;}}
function genFloor(){
 map=new Uint8Array(MW*MH);seen=new Uint8Array(MW*MH);vis=new Uint8Array(MW*MH);dist=new Int32Array(MW*MH);noise=new Float32Array(MW*MH).map(()=>Math.random());
 rooms=[];props=[];enemies=[];items=[];tele=[];torches=[];corpses=[];projs=[];fx=[];traps=[];haz=new Map();stairHint=false;
 const bossF=floor%5===0;let tries=0;const target=ri(8,12);
 const tryRoom=(w,h,boss)=>{const xmax=bossF&&!boss?MW-18-w:MW-w-2;if(xmax<1)return false;const x=boss?MW-w-2:ri(1,xmax),y=ri(2,MH-h-2);if(rooms.some(o=>x-1<o.x+o.w&&x+w+1>o.x&&y-2<o.y+o.h&&y+h+1>o.y))return false;rooms.push({x,y,w,h,cx:x+(w>>1),cy:y+(h>>1),boss:!!boss});return true;};
 bossDoors=[];bossState='none';if(bossF){let t=0;while(!tryRoom(12,9,true)&&t++<200);}
 while(rooms.length<target&&tries++<600)tryRoom(ri(5,10),ri(4,8));
 for(const r of rooms)for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++)map[idx(x,y)]=1;
 const order=[...rooms].sort((a,b)=>a.cx-b.cx);
 const hz=(x0,x1,y)=>{for(let x=Math.min(x0,x1);x<=Math.max(x0,x1);x++)map[idx(x,y)]=1;};
 const vt=(y0,y1,x)=>{for(let y=Math.min(y0,y1);y<=Math.max(y0,y1);y++)map[idx(x,y)]=1;};
 const link=(a,b)=>{if(Math.random()<.5){hz(a.cx,b.cx,a.cy);vt(a.cy,b.cy,b.cx);}else{vt(a.cy,b.cy,a.cx);hz(a.cx,b.cx,b.cy);}};
 const bossRoom=bossF?rooms.find(r=>r.boss):null;
 for(let i=1;i<order.length;i++){const a=order[i-1],b=order[i];if(b===bossRoom){vt(a.cy,b.cy,a.cx);hz(a.cx,b.cx,b.cy);}else link(a,b);}
 {const nb=order.filter(r=>r!==bossRoom);for(let i=0;i<2;i++)link(pick(nb),pick(nb));}
 if(bossRoom){const r=bossRoom;for(let y=r.y-1;y<=r.y+r.h;y++)for(let x=r.x-1;x<=r.x+r.w;x++){const ring=x===r.x-1||x===r.x+r.w||y===r.y-1||y===r.y+r.h;if(!ring||!walk(x,y))continue;const inn=DIR4.map(([a,b])=>[x+a,y+b]).find(([ix,iy])=>ix>=r.x&&ix<r.x+r.w&&iy>=r.y&&iy<r.y+r.h);if(inn)bossDoors.push({x,y,ix:inn[0],iy:inn[1]});}}
 const start=order.find(r=>r!==bossRoom)||order[0];
 P.x=P.dx=start.cx;P.y=P.dy=start.cy;
 bfs();
 let far=bossRoom,fd=-1;
 if(!far)for(const r of rooms){const d=dist[idx(r.cx,r.cy)];if(d<9999&&d>fd&&r!==start){fd=d;far=r;}}
 if(!far)far=order[order.length-1];
 stairs={x:far.cx,y:far.cy};stairsLocked=bossF;
 for(const d of bossDoors)map[idx(d.x,d.y)]=2;if(bossDoors.length)bossState='closed';
 for(const r of rooms){const n=r.w>=8?2:1;for(let i=0;i<n;i++){const x=r.x+Math.floor((i+.5)*r.w/n),y=r.y-1;if(y>=0&&map[idx(x,y)]===0&&map[idx(x,y+1)]===1&&!torches.some(t=>Math.abs(t.x-x)<3&&t.y===y))torches.push({x,y,seed:Math.random()*10});}}
 placeProps(start,bossRoom);
 const inStart=(x,y)=>x>=start.x-1&&x<=start.x+start.w&&y>=start.y-1&&y<=start.y+start.h;
 const taken=(x,y)=>enemyAt(x,y)||(x===P.x&&y===P.y)||(x===stairs.x&&y===stairs.y)||items.some(i=>i.x===x&&i.y===y)||trapAt(x,y);
 const free=(r)=>{for(let t=0;t<40;t++){const x=ri(r.x,r.x+r.w-1),y=ri(r.y,r.y+r.h-1);if(walk(x,y)&&!taken(x,y)&&!haz.has(idx(x,y)))return{x,y};}return null;};
 const others=rooms.filter(r=>r!==start);
 // 지형 위험
 const th=theme();if(th.haz&&floor>1){const np=2+Math.floor(floor/4);for(let i=0;i<np;i++){const r=pick(others);if(r===bossRoom&&Math.random()<.5)continue;let x=ri(r.x,r.x+r.w-1),y=ri(r.y,r.y+r.h-1);const n=ri(3,7);for(let j=0;j<n;j++){if(walk(x,y)&&!(x===stairs.x&&y===stairs.y)&&!inStart(x,y))haz.set(idx(x,y),{type:th.haz,life:1e9});const[a,b]=pick(DIR4);if(x+a>=r.x&&x+a<r.x+r.w)x+=a;if(y+b>=r.y&&y+b<r.y+r.h)y+=b;}}}
 // 함정
 const tw=[['spike',4],['dart',floor>=2?3:0],['web',floor>=3?2:0],['gas',floor>=3?2:0],['vent',floor>=4?2:0],['alarm',floor>=4?1:0]];
 const nT=Math.min(16,2+Math.floor(floor*.9));
 const corridor=[];for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++)if(walk(x,y)&&!rooms.some(r=>x>=r.x&&x<r.x+r.w&&y>=r.y&&y<r.y+r.h))corridor.push([x,y]);
 for(let i=0;i<nT;i++){const type=tw[wpick(tw.map(t=>t[1]))][0];let p=null;
  if((type==='spike'||type==='dart')&&corridor.length&&Math.random()<.55){const[x,y]=pick(corridor);if(!taken(x,y)&&!inStart(x,y))p={x,y};}
  if(!p){const q=free(pick(others));if(q&&!inStart(q.x,q.y))p=q;}
  if(p)traps.push({x:p.x,y:p.y,type,hidden:!(type==='web'||type==='vent'),cd:ri(0,2),hot:false,fx:0});}
 // 적
 const count=Math.min(26,Math.round((5+floor*1.4)*(bossF?.6:1)));
 for(let i=0;i<count;i++){const p=free(pick(others));if(!p||Math.abs(p.x-P.x)+Math.abs(p.y-P.y)<6)continue;enemies.push(makeEnemy(pickType(),p.x,p.y,floor>=2&&Math.random()<Math.min(.5,(.06+.02*floor)*(P.mark?1.5:1))));}
 if(bossF){let p={x:stairs.x,y:stairs.y-2};if(!walk(p.x,p.y))p={x:stairs.x+1,y:stairs.y};enemies.push(makeEnemy('boss',p.x,p.y,false,bossDef(floor)));}
 const put=(kind,n)=>{for(let i=0;i<n;i++){const p=free(pick(rooms));if(p)items.push({x:p.x,y:p.y,kind});}};
 put('hp',ri(1,2));put('mp',ri(0,1));
 const nChest=1+(Math.random()<.35?1:0);for(let i=0;i<nChest;i++){const p=free(pick(others));if(!p)continue;if(floor>=4&&Math.random()<.3)enemies.push(makeEnemy('mimic',p.x,p.y));else items.push({x:p.x,y:p.y,kind:'chest'});}
 if(floor===1||Math.random()<.45){const p=free(pick(others));if(p)items.push({x:p.x,y:p.y,kind:'weapon',w:randWeapon(floor===1?1:0)});}
 if(P.mapTo&&floor<=P.mapTo)seen.fill(1);
 computeFOV();
}
function pickType(){const list=Object.entries(EN).filter(([k,d])=>d.min<=floor&&k!=='mimic');const ws=list.map(([k,d])=>1+(d.min>=floor-3?2:0)+(d.min>=floor-1?1:0));return list[wpick(ws)][0];}
function makeEnemy(type,x,y,elite=false,bd=null){const d=bd||EN[type],f=floor-1,hm=1+.22*f+.012*f*f,am=1+.13*f+.006*f*f;const hp=Math.round(d.hp*hm*(elite?2.2:1));
 const e={type,name:(elite?'정예 ':'')+d.n,spr:bd?bd.spr:type,x,y,dx:x,dy:y,hp,maxHp:hp,atk:Math.round(d.atk*am*(elite?1.3:1)),def:d.def+Math.floor(floor/3),xp:Math.round(d.xp*(1+.12*f)*(elite?3:1)),range:d.range||0,speed:d.speed||1,erratic:!!d.erratic,fly:!!d.fly,poison:d.poison||0,burn:d.burn||0,chill:d.chill||0,proj:d.proj,ai:d.ai||null,boss:!!bd,kind:bd?bd.kind:null,evo:!!(bd&&bd.evo),revives:bd&&bd.kind==='king'?(bd.evo?2:1):0,desc:d.d,elite,tr:[],
  st:{burn:0,poison:0,chill:0,bleed:0,shock:0,frozen:0,stun:0,fimm:0,simm:0,pT:0,cT:0},alert:false,dormant:d.ai==='mimic'||d.ai==='statue',flash:0,flashD:0,hitT:0,hitD:0,kx:0,ky:0,lunge:null,anim:null,acc:false,tc:0,dead:false,fuse:0,charge:null,stolen:[]};
 if(d.trait)e.tr.push(d.trait);
 const pool=Object.keys(TR).filter(t=>!e.tr.includes(t)&&!(bd&&(t==='split'||t==='blink'))&&!(e.ai==='mimic'&&t==='blink'));
 let nt=elite?2:bd?(floor>=15?2:floor>=10?1:0):(floor>=4&&Math.random()<Math.min(.35,(floor-3)*.045)?1:0);
 while(nt-->0&&pool.length){const t=pool.splice(Math.floor(Math.random()*pool.length),1)[0];e.tr.push(t);}
 if(hasTr(e,'armored'))e.def=Math.round(e.def*1.5)+1;
 return e;}
function bfs(){dist.fill(9999);const q=new Int32Array(MW*MH);let h=0,t=0;const s=idx(P.x,P.y);dist[s]=0;q[t++]=s;while(h<t){const k=q[h++],x=k%MW,y=(k/MW)|0,d=dist[k]+1;for(const[ox,oy]of DIR4){const nx=x+ox,ny=y+oy;if(!walk(nx,ny))continue;const nk=idx(nx,ny);if(dist[nk]>d){dist[nk]=d;q[t++]=nk;}}}}
function computeFOV(){vis.fill(0);const R=8,px=P.x+.5,py=P.y+.5;for(let a=0;a<360;a+=.7){const rad=a*PI/180,cx=Math.cos(rad)*.3,cy=Math.sin(rad)*.3;let x=px,y=py;for(let i=0;i<40;i++){const tx=Math.floor(x),ty=Math.floor(y);if(tx<0||ty<0||tx>=MW||ty>=MH)break;const k=idx(tx,ty);vis[k]=1;seen[k]=1;if(map[k]!==1)break;x+=cx;y+=cy;if((x-px)**2+(y-py)**2>R*R)break;}}
 for(const e of enemies)if(!e.dead&&!e.dormant&&vis[idx(e.x,e.y)]){const k=e.boss?'B:'+e.spr:e.type;if(!seenFoes.has(k)){seenFoes.add(k);metaFind('mon_'+k);}}}
function los(x0,y0,x1,y1){let dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1,err=dx+dy,x=x0,y=y0;for(let i=0;i<80;i++){if(x===x1&&y===y1)return true;const e2=2*err;if(e2>=dy){err+=dy;x+=sx;}if(e2<=dx){err+=dx;y+=sy;}if(x===x1&&y===y1)return true;if(map[idx(x,y)]!==1)return false;}return false;}

/* ================= 전투 ================= */
const frozenOK=e=>!hasTr(e,'unstoppable')&&e.st.fimm<=0;
function freeze(e,turns){if(e.dead||!frozenOK(e))return false;e.st.frozen=Math.max(e.st.frozen,e.boss?1:turns+(rt('frost')>=3?1:0)+(hasM('frost')?1:0));e.st.chill=0;e.st.fimm=e.st.frozen+3;ft(e.x,e.y,'빙결','#8fe0ff');return true;}
function addSt(e,k,n){if(!e||e.dead||n<=0)return;if(hj('chaoslord'))n+=1;
 if(k==='chill'){if(!frozenOK(e)){e.st.chill=Math.min(2,e.st.chill+n);}else{e.st.chill+=n;if(e.st.chill>=3)freeze(e,2);}}else e.st[k]+=n;react(e,k);}
function react(e,k){if(reacting||e.dead)return;const s=e.st;reacting=true;
 try{
 if((k==='burn'||k==='chill')&&s.burn>=2&&(s.chill>=2||s.frozen)){const d=(s.burn+s.chill+(s.frozen?4:0))*3*reactMul();s.burn=0;s.chill=0;s.frozen=0;ft(e.x,e.y,'증발!','#e8f4ff',true);addFx({type:'cloud',x:e.x,y:e.y,r:1.2,color:'#e8f4ff',life:.8});sfx('react');onReact();hitEnemy(e,d,{pierce:true,silent:true,spell:true});}
 else if(k==='burn'&&s.poison>=3){const d=s.poison*2*reactMul();s.poison=Math.floor(s.poison/2);ft(e.x,e.y,'점화!','#c6ff5a',true);ring(e.x,e.y,1.5,'#c6ff5a');sfx('react');onReact();for(const t of[e,...near(e.x,e.y,1,e)])hitEnemy(t,d,{pierce:true,silent:true,spell:true});}
 else if(k==='shock'&&s.frozen){s.frozen+=1;s.shock+=2;ft(e.x,e.y,'초전도!','#d9f4ff',true);zapfx(e.x,e.y-1,e.x,e.y);sfx('react');onReact();}
 else if(k==='shock'&&s.poison>=3&&!e.corroded){e.corroded=true;e.def=Math.max(0,e.def-2);ft(e.x,e.y,'부식!','#b5f07a',true);sfx('react');onReact();}
 }finally{reacting=false;}}
function dmgEnemy(e,d,color,big=false){if(e.dead)return 0;d=Math.max(1,Math.round(d));e.hp-=d;e.flash=.12;e.flashD=fxDelay;e.hitT=.18;e.hitD=fxDelay;const dx=e.x-P.x,dy=e.y-P.y,m=Math.hypot(dx,dy)||1;e.kx=dx/m;e.ky=dy/m;ft(e.x,e.y,d,color,big);if(big&&!fxDelay&&UI.shake!==false)hitStop=Math.max(hitStop,.06);if(e.dormant)wake(e);if(e.hp<=0)kill(e);else if(e.boss&&!e.ph2&&e.hp<=e.maxHp*.5)bossPhase2(e);return d;}
function hitEnemy(e,raw,o={}){
 if(!e||e.dead)return 0;
 if(e.ai==='phase'&&o.melee&&Math.random()<.3){ft(e.x,e.y,'회피','#c9c2d6');return 0;}
 if(o.melee&&u('execute')&&!e.boss&&e.hp<=e.maxHp*(.08+.04*u('execute'))){ft(e.x,e.y,'처형','#ff3b3b',true);sfx('crit');burst(e.x,e.y,'#ff3b3b',14);return dmgEnemy(e,e.hp,'#ff3b3b',true);}
 let m=1,crit=false;
 if(o.canCrit&&Math.random()<S().crit){crit=true;m*=S().critM;}
 if(e.st.shock)m*=1+(.08+.01*rt('storm'))*(hasM('storm')?1.5:1)*Math.min(e.st.shock,10+2*rt('storm'));
 if((e.st.chill>0||e.st.frozen>0)&&rt('frost'))m*=1+.08*rt('frost');
 if(e.st.stun>0)m*=1+.1*rt('earth')+.25*u('aftershock')+(hasM('earth')?.5:0);
 if(undead(e)){if(o.melee)m*=1+.2*u('holy');if(hj('paladin'))m*=1.5;}
 if(hj('bloodknight')&&e.st.bleed>0)m*=1.25;
 if(o.melee&&!o.ranged){m*=1+.04*rt('steel');if(turn===P.lastMove+1)m*=1+.15*u('tailwind')+.08*rt('wind');if(P.sbReady&&hj('spellblade'))m*=1.4;}
 if(o.melee&&u('voidtouch'))raw+=e.maxHp*.015*u('voidtouch')*(e.boss?.5:1);
 if(e.st.frozen&&u('shatter'))m*=1+.5*u('shatter');
 if(u('reso')){const kinds=['burn','poison','chill','bleed','shock'].filter(k=>e.st[k]>0).length+(e.st.frozen?1:0);m*=1+.12*u('reso')*kinds;}
 if(!o.melee&&hasTr(e,'armored'))m*=.7;
 if(o.melee&&u('hemo')&&e.st.bleed)raw+=e.st.bleed*u('hemo');
 const shockBefore=e.st.shock;
 const d=Math.max(1,Math.round(raw*dmgRoll()*m-(o.pierce?0:e.def*.7)));
 if(o.melee){const fb=(rt('fire')>=2?1:0)+(rt('fire')>=4?1:0);const rs=u('entropy')+(rt('chaos')>=2?1:0)+(rt('chaos')>=4?1:0);if(rs>0)addSt(e,pick(RAND_ST),rs);if(!e.dead&&Math.random()<.06*u('stone')+.04*rt('earth'))stunE(e,1);addSt(e,'burn',u('ember')+aff('burn')+fb);addSt(e,'poison',u('venom')+aff('poison'));addSt(e,'chill',u('frost')+aff('chill'));addSt(e,'bleed',u('serrate')+aff('bleed'));addSt(e,'shock',u('static')+aff('shock'));}
 if(e.dead)return 0;
 const dealt=dmgEnemy(e,d,crit?'#ffe14d':'#ffffff',crit);
 if(!o.silent)sfx(crit?'crit':'hit');
 if(crit){burst(e.x,e.y,'#ffe14d',8,4);if(hj('poisoner')&&!e.dead)addSt(e,'poison',4);}
 if(o.melee){const st=S();if(st.leech&&dealt){P.acc.leech+=dealt*st.leech;if(P.acc.leech>=1){const g=Math.floor(P.acc.leech);P.acc.leech-=g;healP(g,false);}}
  if(hasTr(e,'thorny')&&dealt&&!o.ranged){const r=Math.max(1,Math.round(dealt*.25));hurtPlayer(r,null,'가시 반사');}}
 if(u('conduct')&&shockBefore>0&&!o.noChain&&Math.random()<.3*u('conduct')){const t=near(e.x,e.y,3,e).sort((a,b)=>cheb(a.x,a.y,e.x,e.y)-cheb(b.x,b.y,e.x,e.y))[0];if(t){zapfx(e.x,e.y,t.x,t.y);hitEnemy(t,shockBefore*2+2,{noChain:true,pierce:true,silent:true});addSt(t,'shock',1);}}
 return dealt;}
function legendThunder(t){if(P.weapon.spec!=='thunder'||!t||t.dead||Math.random()>=.25)return;addFx({type:'bolt',x:t.x,y:t.y,life:.3});lightAt(t.x,t.y,3,'#fff6a0',.3);sfx('zap');hitEnemy(t,S().atk*.8,{pierce:true,silent:true});for(const n of[t,...near(t.x,t.y,1,t)])addSt(n,'shock',3);}
function spawnNear(type,x,y,opts={}){for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1],[2,0],[0,2],[-2,0],[0,-2]]){const nx=x+a,ny=y+b;if(walk(nx,ny)&&!enemyAt(nx,ny)&&!(nx===P.x&&ny===P.y)){const m=makeEnemy(type,nx,ny);Object.assign(m,opts);m.alert=true;m.dormant=false;enemies.push(m);burst(nx,ny,'#b06ce0',10,2,1);return m;}}return null;}
function kill(e){
 if(e.dead)return;
 if(e.kind==='king'&&e.revives>0){e.revives--;if(e.ph2&&e.evo)for(let i=0;i<2;i++)spawnNear('skel',e.x,e.y,{summoned:true});e.ph2=false;e.hp=Math.round(e.maxHp*.5);ring(e.x,e.y,2,'#f8d455');burst(e.x,e.y,'#f8d455',30,4,1);banner(e.name+' 부활',e.revives?'한 번 더 되살아날 수 있다':'더는 되살아나지 못한다','#f8d455');log(`${e.name}이(가) 되살아났다!`,'warn');return;}
 e.dead=true;P.kills++;sfx('kill');burst(e.x,e.y,e.boss?'#ff4a3a':'#e8e0f0',e.boss?34:12,3.5);
 corpses.push({spr:e.dormant?'chest':e.spr,dx:e.dx,dy:e.dy,t:0,delay:fxDelay,flip:e.x>P.x,sc:sprSc(e.dormant?'chest':e.spr)});
 const st=e.st,w=P.weapon,summoned=e.summoned;
 if(!summoned){if(rt('void'))P.mp=Math.min(S().maxMp,P.mp+rt('void'));if(hj('voidwalker'))for(const k in P.cds)if(P.cds[k]>1)P.cds[k]--;if(hasM('blood')&&st.bleed>0)healP(5);if(hj('plaguedoc')&&st.poison>0)healP(3);P.turnKills=(P.turnKills||0)+1;if(u('manaflow'))P.mp=Math.min(S().maxMp,P.mp+3*u('manaflow'));if(aff('mana'))P.mp=Math.min(S().maxMp,P.mp+aff('mana'));if(w.spec==='vamp')healP(4);if(w.spec==='frenzy')for(const k in P.cds)if(P.cds[k]>1)P.cds[k]--;}
 if(w.spec==='nova'){ring(e.x,e.y,1.6,'#fff2c0');for(const t of near(e.x,e.y,1,e))hitEnemy(t,S().atk*.6,{pierce:true,silent:true});}
 if(u('combust')&&st.burn>0){const dmg=st.burn*2*u('combust'),tr=Math.ceil(st.burn/2);ring(e.x,e.y,1.6,'#ff8a3a');burst(e.x,e.y,'#ff8a3a',18,5);lightAt(e.x,e.y,3,'#ff8a3a');sfx('boom');shake=Math.max(shake,.6);for(const t of near(e.x,e.y,1,e)){addSt(t,'burn',tr);hitEnemy(t,dmg,{pierce:true,silent:true,spell:true});}}
 if(u('plague')&&st.poison>0){const amt=Math.ceil(st.poison*.4*u('plague'));ring(e.x,e.y,2.5,'#7be36a');for(const t of near(e.x,e.y,2,e)){addSt(t,'poison',amt);burst(t.x,t.y,'#7be36a',5,1.5);}}
 if(u('shatter')&&st.frozen>0){ring(e.x,e.y,1.6,'#8fe0ff');burst(e.x,e.y,'#cfefff',14,4);for(const t of near(e.x,e.y,1,e))addSt(t,'chill',2);}
 if(hasTr(e,'volatile')||e.ai==='bomb')explodeAt(e.x,e.y,Math.round(e.atk*(e.ai==='bomb'?1.4:1)),e.name);
 if(hasTr(e,'split')&&!e.isSplit){for(let i=0;i<2;i++){const m=spawnNear(e.type,e.x,e.y,{isSplit:true,summoned:true});if(m){m.hp=m.maxHp=Math.max(4,Math.round(e.maxHp*.35));m.tr=e.tr.filter(t=>t!=='split');m.name=e.name.replace('정예 ','')+' 조각';m.xp=Math.round(e.xp*.25);m.summoned=false;m.noDrop=true;}}log(`${e.name}이(가) 둘로 갈라졌다`,'warn');}
 if(e.stolen.length){for(const k of e.stolen)P.pot[k]++;log(`도둑에게서 물약 ${e.stolen.length}개를 되찾았다`,'good');}
 if(!summoned)gainXP(e.xp);
 if(e.boss){slowMo=.5;fx.push({type:'ring',x:e.x,y:e.y,r:7,color:'#ffd36a',life:1.1,max:1.1,delay:0});fx.push({type:'ring',x:e.x,y:e.y,r:4,color:'#fff2c0',life:.8,max:.8,delay:.15});gainStone(e.evo?(CT.STONE||{}).bossEvo||20:(CT.STONE||{}).boss||10,'boss');if(floor>=5)earnPerk('boss1');if(P.bossFight&&!P.bossHit)earnPerk('flawless');P.bossFight=false;P.bossKills=(P.bossKills||0)+1;stairsLocked=false;for(const d of bossDoors)map[idx(d.x,d.y)]=1;bossState='open';items.push({x:e.x,y:e.y,kind:'chest'});dropWeapon(e.x,e.y,2);log(`${e.name}을(를) 쓰러뜨렸다. 계단의 봉인이 풀렸다.`,'gold');banner('봉인 해제',e.name+' 처치','#ffb43a');}
 else if(e.ai==='mimic'){items.push({x:e.x,y:e.y,kind:'chest'});log('미믹이 진짜 보물을 남겼다','gold');}
 else if(summoned||e.noDrop){}
 else if(e.elite){gainStone(((CT.STONE||{}).elite||2)*(P.mark?2:1),'elite');items.push({x:e.x,y:e.y,kind:'chest'});if(Math.random()<.45)dropWeapon(e.x,e.y,1);log(`${e.name} 처치 — 전리품이 떨어졌다`,'gold');}
 else{const r=Math.random();if(r<.1)items.push({x:e.x,y:e.y,kind:'hp'});else if(r<.16)items.push({x:e.x,y:e.y,kind:'mp'});else if(r<.19)dropWeapon(e.x,e.y,0);}}
function explodeAt(x,y,dmg,src){ring(x,y,1.6,'#ff8a3a');burst(x,y,'#ffa040',22,5,.5);lightAt(x,y,3,'#ff8a3a');sfx('boom');shake=Math.max(shake,.7);
 if(cheb(P.x,P.y,x,y)<=1){hurtPlayer(dmg,null,src+' 폭발');}
 for(const t of near(x,y,1))if(!(t.x===x&&t.y===y))hitEnemy(t,dmg*.6,{pierce:true,silent:true});}
function gainXP(x){x=Math.round(x*(META.perks.secret?1.1:1)*(1+.05*((META.shop||{}).xp||0)));P.xp+=x;while(P.xp>=P.xpNext){P.xp-=P.xpNext;P.lv++;P.xpNext=10+P.lv*9;P.lvHp+=4;P.lvAtk+=1;if(P.lv%3===0)P.lvDef+=1;healP(Math.round(S().maxHp*.25),false);pending.push('level');sfx('level');banner(`LEVEL ${P.lv}`,'강화 카드를 고르세요','#c4b0ff');log(`레벨 ${P.lv} 달성`,'gold');}}
function healP(n,show=true){n=Math.round(n*(1+.1*rt('light')));const before=P.hp;P.hp=Math.min(S().maxHp,P.hp+n);if(show&&P.hp>before)ft(P.x,P.y,'+'+(P.hp-before),'#7be36a');return P.hp-before;}
function hurtPlayer(d,src,cause){
 lastDodge=false;if(dead)return 0;
 if(src&&!src.dead&&S().evade>0&&Math.random()<S().evade){lastDodge=true;ft(P.x,P.y,'회피','#9ff0d0');if(hasM('wind')&&cheb(src.x,src.y,P.x,P.y)<=1)hitEnemy(src,S().atk,{melee:true,silent:true});return 0;}
 if((P.invul||0)>0){ft(P.x,P.y,'불괴','#7cc7ff');return 0;}
 if(src&&P.bossFight)P.bossHit=true;
 let dmg=Math.max(1,Math.round(d*(hasM('ward')?.85:1)*(hj('fortress')?.88:1)));
 if(P.shield>0){const a=Math.min(P.shield,dmg);P.shield-=a;dmg-=a;if(a)ft(P.x,P.y,'막음 '+a,'#7cc7ff');}
 if(dmg>0){if(u('voidshell'))P.mp=Math.min(S().maxMp,P.mp+Math.round(dmg*.1*u('voidshell')));P.hp-=dmg;P.hurtT=.2;P.hurtD=fxDelay;ft(P.x,P.y,'-'+dmg,'#ff5a5a',dmg>=12);sfx('hurt');shake=Math.max(shake,Math.min(1,dmg/12));if(u('rage'))P.rage=Math.floor(P.rage/2);}
 if(src&&!src.dead&&u('thorns')&&cheb(src.x,src.y,P.x,P.y)<=1)hitEnemy(src,3*u('thorns')*(hj('fortress')?2:1),{pierce:true,silent:true});
 if(P.hp<=0)die(cause||(src?src.name:''));
 return dmg;}
function hurtRaw(d,color,cause){if(dead)return;P.hp-=d;ft(P.x,P.y,'-'+d,color);if(P.hp<=0)die(cause);}
function addPSt(k,n){if(n<=0||dead)return;if(k==='chill'){if(P.skipImm>0){P.pst.chill=Math.min(2,P.pst.chill+n);return;}P.pst.chill+=n;if(P.pst.chill>=3){P.pst.chill=0;P.skip=Math.min(1,(P.skip||0)+1);ft(P.x,P.y,'빙결!','#8fe0ff',true);addFx({type:'ice',x:P.x,y:P.y,life:.8});}}else P.pst[k]=(P.pst[k]||0)+n;}
function die(cause){if(dead)return;
 if(P.feather){P.feather=0;P.hp=Math.round(S().maxHp*.3);burst(P.x,P.y,'#e0b8ff',30,4,1);flash('#e0b8ff',.4);banner('부활','부활 깃털','#e0b8ff');log('부활 깃털로 되살아났다','gold');return;}
 if(u('phoenix')&&!P.phoenixUsed){P.phoenixUsed=true;P.hp=Math.round(S().maxHp*.5);P.pst={burn:0,poison:0,bleed:0,chill:0,pT:0};burst(P.x,P.y,'#ffb43a',40,4,1);flash('#ffb43a',.45);ring(P.x,P.y,2.5,'#ffb43a');banner('부활','불사조의 깃털이 타올랐다','#ffb43a');log('불사조의 깃털로 되살아났다','gold');return;}
 dead=true;P.hp=0;deathCause=cause||'';stopTravel();clearSave();try{(META.hist=META.hist||[]).unshift({f:floor,lv:P.lv,job:jobName(),k:P.kills,t:turn,c:cause||'',d:Date.now()});META.hist=META.hist.slice(0,12);saveMeta();}catch(e){}burst(P.x,P.y,'#ff5a5a',30,4);burst(P.x,P.y,'#4f7fd0',22,3);burst(P.x,P.y,'#e8d6b0',14,2.5);$('cv').classList.add('dead');slowMo=.8;log(`쓰러졌다${cause?' — '+cause:''}`,'warn');if(floor>best){best=floor;try{localStorage.setItem('abyss_best',best);}catch(e){}}setTimeout(showDeath,1000);}
function enemyDmg(e,mul=1){const a=e.atk*mul*(hasTr(e,'berserk')&&e.hp<e.maxHp*.4?1.5:1),def=S().def;return Math.max(1,Math.round(a*rnd(.85,1.15)*22/(22+def)));}
let lastDodge=false;
function onEnemyHit(e,dealt){if(dead||lastDodge)return;if(e.poison||hasTr(e,'venomous'))addPSt('poison',e.poison||2);if(e.burn||hasTr(e,'fiery'))addPSt('burn',e.burn||2);if(e.chill||hasTr(e,'frosty'))addPSt('chill',e.chill||1);if(hasTr(e,'vamp')&&dealt){e.hp=Math.min(e.maxHp,e.hp+Math.ceil(dealt*.4));}}

/* ================= 함정·지형 ================= */
function playerEnter(){const t=trapAt(P.x,P.y);if(t)triggerTrap(t);const h=haz.get(idx(P.x,P.y));if(h&&!dead)hazHit(h);}
function triggerTrap(t){t.hidden=false;const nm=TRAPS[t.type].n;
 switch(t.type){
  case'spike':t.fx=.5;sfx('trap');log(`${nm}을 밟았다!`,'warn');hurtPlayer(5+floor*1.6,null,nm);addPSt('bleed',2);break;
  case'dart':{const dirs=DIR4.map(([a,b])=>{let x=P.x,y=P.y;for(let i=0;i<8;i++){if(!walk(x+a,y+b))break;x+=a;y+=b;}return{x,y,d:Math.abs(x-P.x)+Math.abs(y-P.y)};}).sort((a,b)=>b.d-a.d)[0];sfx('bow');proj(dirs.x,dirs.y,P.x,P.y,'arrow',.15);fxDelay=.15;log(`${nm}! 화살이 날아왔다`,'warn');hurtPlayer(4+floor*1.3,null,nm);fxDelay=0;break;}
  case'gas':sfx('poison');log(`${nm}! 독가스가 퍼진다`,'warn');for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(walk(P.x+a,P.y+b))haz.set(idx(P.x+a,P.y+b),{type:'gas',life:4});addPSt('poison',2);traps.splice(traps.indexOf(t),1);break;
  case'alarm':sfx('alarm');banner('경보!','층의 적이 몰려온다','#ff6a5a');log('경보가 울렸다! 적이 몰려온다','warn');for(const e of enemies)if(!e.dormant)e.alert=true;for(let i=0;i<2;i++){const r=pick(rooms);const x=ri(r.x,r.x+r.w-1),y=ri(r.y,r.y+r.h-1);if(walk(x,y)&&!enemyAt(x,y)&&cheb(x,y,P.x,P.y)>4){const m=makeEnemy(pickType(),x,y);m.alert=true;enemies.push(m);}}traps.splice(traps.indexOf(t),1);break;
  case'web':log('거미줄에 걸렸다! 1걸음 움직일 수 없다','warn');sfx('trap');if(!(P.skipImm>0))P.skip=Math.min(1,(P.skip||0)+1);traps.splice(traps.indexOf(t),1);break;
  case'vent':break;}}
function hazHit(h){switch(h.type){case'lava':addPSt('burn',4);hurtRaw(3+Math.floor(floor/2),'#ff8a3a','용암');ft(P.x,P.y,'용암','#ff8a3a');break;case'mire':addPSt('poison',3);ft(P.x,P.y,'독늪','#7be36a');break;case'frost':addPSt('chill',1);break;case'fire':addPSt('burn',3);ft(P.x,P.y,'불길','#ff8a3a');break;case'gas':addPSt('poison',2);break;}}
function tickHazards(){
 for(const t of traps)if(t.type==='vent'){t.cd++;if(t.hot){t.hot=false;const tiles=[[0,0],...DIR4];addFx({type:'vent',x:t.x,y:t.y,life:.5});lightAt(t.x,t.y,2.5,'#ff7a2a');sfx('fire');
   for(const[a,b]of tiles){const x=t.x+a,y=t.y+b;if(P.x===x&&P.y===y){hurtPlayer(4+floor,null,'화염 분사구');addPSt('burn',3);}const e=enemyAt(x,y);if(e){addSt(e,'burn',3);hitEnemy(e,4+floor,{pierce:true,silent:true});}}}
  else if(t.cd%3===0)t.hot=true;}
 for(const[k,h]of haz){if(h.life<1e8){h.life--;if(h.life<=0){haz.delete(k);continue;}}}
 const hp=haz.get(idx(P.x,P.y));if(hp&&(hp.type==='gas'||hp.type==='fire'))hazHit(hp);
 for(const e of enemies){if(e.dead||e.fly)continue;const h=haz.get(idx(e.x,e.y));if(h&&h.type==='gas')addSt(e,'poison',2);}
 const det=.3+.1*u('luck');for(const t of traps)if(t.hidden&&cheb(t.x,t.y,P.x,P.y)<=1&&Math.random()<det){t.hidden=false;ft(t.x,t.y,'함정!','#ffd23a');log(`${TRAPS[t.type].n}을 발견했다`,'good');sfx('found');}}
function search(){let n=0;for(const t of traps)if(t.hidden&&cheb(t.x,t.y,P.x,P.y)<=2&&Math.random()<.8+.05*u('luck')){t.hidden=false;n++;ft(t.x,t.y,'함정!','#ffd23a');}if(n){log(`주변을 살펴 함정 ${n}개를 찾았다`,'good');sfx('found');}}

/* ================= 플레이어 행동 ================= */
let lastAct=0;
function canAct(){if(dead||modalOpen||!P)return false;const n=performance.now();if(n-lastAct<85)return false;lastAct=n;return true;}
function tryMove(ox,oy){if(!canAct())return;if(ox)P.face=ox;P.fdir=[ox,oy];const nx=P.x+ox,ny=P.y+oy;const e=enemyAt(nx,ny);
 if(e){playerMelee(e,ox,oy);endTurn();return;}
 {const dr=bossDoors.find(d=>d.x===nx&&d.y===ny);if(dr&&map[idx(nx,ny)]===2){if(bossState==='closed'){log(isMobile()?'거대한 문이 앞을 막고 있다. 「문 열기」를 누르세요':'거대한 문이 앞을 막고 있다. Enter로 연다','floor');ft(nx,ny,'Enter','#f7d98e');}else log('문이 봉인되어 있다. 보스를 쓰러뜨려야 열린다','dim');return;}}
 if(!walk(nx,ny))return;P.x=nx;P.y=ny;P.lastMove=turn;if(P.trapSense)for(const t of traps)if(t.hidden&&cheb(t.x,t.y,P.x,P.y)<=1&&Math.random()<.25){t.hidden=false;ft(t.x,t.y,'함정!','#ffd23a');}if(hj('stormblade'))for(const t of near(P.x,P.y,1))if(!t.dormant&&Math.random()<.3){addFx({type:'bolt',x:t.x,y:t.y,life:.3});sfx('zap');hitEnemy(t,S().atk*.5,{pierce:true,silent:true});addSt(t,'shock',2);}if(P.pst.bleed>0)hurtRaw(P.pst.bleed,'#ff4d6a','출혈');pickup();if(!dead)playerEnter();endTurn();}
function playerMelee(e,ox,oy){const st=S(),w=P.weapon,wt=WT[w.type],kind=wt.range?'bash':wt.anim;
 P.anim={kind,ang:Math.atan2(oy,ox),t:0,dur:{swing:.2,cleave:.26,stab:.2,thrust:.2,slam:.26,bash:.18}[kind]};
 sfx(kind==='slam'||kind==='cleave'?'heavy':'swing');fxDelay=kind==='slam'?.14:.07;
 if(e.dormant){wake(e);}
 const base=st.atk*(wt.range?.6:1);
 if(w.type==='dagger'){hitEnemy(e,base*.65,{melee:true,canCrit:true});fxDelay=.15;if(!e.dead)hitEnemy(e,base*.65,{melee:true,canCrit:true,silent:true});}
 else hitEnemy(e,base,{melee:true,canCrit:true});
 if(w.type==='axe')for(const t of near(P.x,P.y,1,e))if(cheb(t.x,t.y,e.x,e.y)<=1&&!t.dormant)hitEnemy(t,base*.5,{melee:true,silent:true});
 if(w.type==='spear'){const t=enemyAt(e.x+ox,e.y+oy);if(t)hitEnemy(t,base*.7,{melee:true,silent:true});}
 if(w.type==='hammer'){shake=Math.max(shake,.5);ring(e.x,e.y,1.1,'#e8dcc0');burst(e.x,e.y,'#bdb3a0',8,2.5);if(!e.dead&&Math.random()<.25&&!hasTr(e,'unstoppable')&&e.st.simm<=0){e.st.stun=1;e.st.simm=4;ft(e.x,e.y,'기절','#ffe9a0');}}
 if(hasM('steel')&&!e.dead&&Math.random()<.2){fxDelay=.16;hitEnemy(e,base*.6,{melee:true,silent:true});ft(e.x,e.y,'연타','#d8d2e6');}
 P.sbReady=false;
 legendThunder(e);
 if(u('rage'))P.rage=Math.min(P.rage+1,4*u('rage'));
 fxDelay=0;}
function shoot(){if(dead||modalOpen||!P)return;const w=P.weapon,wt=WT[w.type];
 if(!wt.range){log('원거리 무기가 아니다 — 활이나 지팡이를 찾아보자','dim');sfx('deny');return;}
 const t=enemies.filter(e=>!e.dead&&!e.dormant&&vis[idx(e.x,e.y)]&&Math.hypot(e.x-P.x,e.y-P.y)<=wt.range+.5&&los(P.x,P.y,e.x,e.y)).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];
 if(!t){log(`사거리 ${wt.range}칸 안에 보이는 적이 없다`,'dim');sfx('deny');return;}
 if(!canAct())return;
 const ang=Math.atan2(t.y-P.y,t.x-P.x);P.face=Math.cos(ang)<0?-1:1;P.anim={kind:wt.anim,ang,t:0,dur:.3};
 const dd=Math.hypot(t.x-P.x,t.y-P.y),dur=.07+dd*.035,draw=.13;
 sfx(w.type==='bow'?'bow':'zap');proj(P.x,P.y,t.x,t.y,w.type==='bow'?'arrow':'bolt',dur,draw);
 fxDelay=draw+dur;hitEnemy(t,S().atk*(w.type==='bow'?1:.9),{melee:true,canCrit:true,silent:true,ranged:true});burst(t.x,t.y,w.type==='bow'?'#e8dcc0':'#a6e6ff',6,2);legendThunder(t);fxDelay=0;endTurn();}
function pickup(){for(const it of items.filter(i=>i.x===P.x&&i.y===P.y)){
  if(it.kind==='weapon'){if(!it.asked){it.asked=1;pending.push({t:'weapon',it});}continue;}
  items.splice(items.indexOf(it),1);sfx('pick');
  if(it.kind==='hp'){P.pot.hp++;log('회복약을 주웠다','good');ft(P.x,P.y,'회복약','#ff7a7a');}
  else if(it.kind==='mp'){P.pot.mp++;log('마나약을 주웠다','good');ft(P.x,P.y,'마나약','#6aa3ff');}
  else{pending.push('chest');log('보물상자를 열었다','gold');burst(P.x,P.y,'#f2c14e',18,3,1);lightAt(P.x,P.y,3,'#ffd36a',.6);if(Math.random()<.3){dropWeapon(P.x,P.y,0);log('상자 안에 무기가 들어 있었다','gold');}}}
 if(P.x===stairs.x&&P.y===stairs.y&&!stairHint){stairHint=true;log(stairsLocked?'계단이 봉인되어 있다. 보스를 쓰러뜨려야 한다.':(isMobile()?'계단 발견 — 「내려가기」를 누르세요':'계단 발견 — Enter 또는 내려가기'),'floor');}}
function adjDoor(){return bossDoors.find(d=>Math.abs(d.x-P.x)+Math.abs(d.y-P.y)===1);}
function openBossDoor(){if(!P||dead||modalOpen)return false;const d=adjDoor();if(!d)return false;if(bossState!=='closed'){log('문이 봉인되어 있다','dim');sfx('deny');return true;}
 bossState='sealed';P.bossFight=true;P.bossHit=false;for(const o of bossDoors)map[idx(o.x,o.y)]=1;addFx({type:'door',x:d.x,y:d.y,life:.55});sfx('door');
 P.x=d.ix;P.y=d.iy;for(const o of bossDoors)map[idx(o.x,o.y)]=2;computeFOV();
 const b=enemies.find(e=>e.boss&&!e.dead);if(b)b.alert=true;log('문이 닫히며 봉인됐다. 도망칠 곳은 없다.','warn');updateUI();
 modalOpen=true;setTimeout(()=>{modalOpen=false;if(b)showBossIntro(b);else updateUI();},520);return true;}
const INTRO={
 lord:{en:'LORD OF THE ABYSS',tag:'심연의 첫 번째 문지기',hint:'화염진 예고 · 망자 소환',c1:'#ff4a1a',c2:'#ffb040',fx:'ember'},
 lord2:{en:'THE CINDER KING OF RUIN',tag:'재가 된 왕좌의 주인',hint:'이중 화염진 · 망자 소환',c1:'#ff3010',c2:'#ffd36a',fx:'ember'},
 queen:{en:'QUEEN OF THE WEB',tag:'거미줄 아래 모든 것은 먹이다',hint:'거미줄 살포 · 새끼 거미 소환',c1:'#e0283a',c2:'#a6f070',fx:'spore'},
 queen2:{en:'EMPRESS OF PESTILENCE',tag:'죽음을 낳는 어미',hint:'광역 거미줄 · 거미 떼',c1:'#c8203a',c2:'#c0ff60',fx:'spore'},
 giant:{en:'THE FROST GIANT',tag:'얼어붙은 심연의 수문장',hint:'주변 2칸 냉기 폭발 · 느림',c1:'#3aa8ff',c2:'#c8ffff',fx:'snow'},
 giant2:{en:'GLACIER TITAN',tag:'오로라를 품은 빙하',hint:'주변 3칸 냉기 폭발 · 얼음 망치',c1:'#30c8ff',c2:'#b8a0ff',fx:'snow'},
 king:{en:'THE BONE KING',tag:'망자들이 섬기는 왕',hint:'해골 군단 · 1회 부활',c1:'#9a5cff',c2:'#f8d86a',fx:'soul'},
 king2:{en:'THE UNDYING KING',tag:'죽음조차 그를 거부했다',hint:'대군단 소환 · 2회 부활',c1:'#b45cff',c2:'#ffd36a',fx:'soul'}};
let biRAF=0,introT=0;
function biLoop(kind,c1,c2){const c=$('biFx'),g=c.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1);const W=c.width=Math.round(innerWidth*dpr),H=c.height=Math.round(innerHeight*dpr);let ps=[],last=performance.now();
 const down=kind==='snow',round=kind==='soul'||kind==='spore';
 const spawn=init=>{ps.push({x:Math.random()*W,y:init?Math.random()*H:(down?-10:H+10),vx:(Math.random()-.5)*24*dpr,vy:(down?1:-1)*(25+Math.random()*70)*dpr,s:(1+Math.random()*(round?3.5:2.4))*dpr,a:.35+Math.random()*.6,c:Math.random()<.55?c1:c2,ph:Math.random()*6.28});};
 for(let i=0;i<90;i++)spawn(true);
 const step=now=>{const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;g.clearRect(0,0,W,H);g.globalCompositeOperation='lighter';
  for(const p of ps){p.x+=(p.vx+Math.sin(now/700+p.ph)*14*dpr)*dt;p.y+=p.vy*dt;g.globalAlpha=p.a;g.fillStyle=p.c;if(round){g.beginPath();g.arc(p.x,p.y,p.s,0,6.283);g.fill();}else g.fillRect(Math.round(p.x),Math.round(p.y),Math.ceil(p.s),Math.ceil(p.s));}
  ps=ps.filter(p=>p.y>-20&&p.y<H+20&&p.x>-20&&p.x<W+20);while(ps.length<90)spawn(false);g.globalAlpha=1;biRAF=requestAnimationFrame(step);};
 cancelAnimationFrame(biRAF);biRAF=requestAnimationFrame(step);}
function showBossIntro(e){metaFind('boss_'+e.spr);const m=INTRO[e.spr]||INTRO.lord,el=$('bossIntro');el.style.setProperty('--c1',m.c1);el.style.setProperty('--c2',m.c2);el.classList.toggle('evo',!!e.evo);
 $('biImg').src=(window.BOSSIMG||{})[e.spr]||'';$('biFloor').innerHTML=`<span>B${floor} · BOSS</span>${e.evo?'<span class="bi-evo">진화체</span>':''}`;$('biEn').textContent=m.en;$('biName').textContent=e.name;$('biTag').textContent=m.tag;
 $('biHint').textContent='패턴 · '+m.hint+(e.tr.length?'  /  특성 · '+e.tr.map(t=>TR[t].n).join(' · '):'');
 const st=el.querySelector('.bi-stage');st.classList.remove('shake');el.classList.remove('on');void el.offsetWidth;el.classList.add('on');
 modalOpen=true;MK={enter:closeBossIntro,esc:closeBossIntro,num:[]};introT=performance.now();hideTip();sfx('intro');
 setTimeout(()=>{if(el.classList.contains('on')){sfx('slam');st.classList.add('shake');}},760);biLoop(m.fx,m.c1,m.c2);}
function closeBossIntro(){const el=$('bossIntro');if(!el.classList.contains('on')||performance.now()-introT<650)return;el.classList.remove('on');cancelAnimationFrame(biRAF);modalOpen=false;MK={};updateUI();openNext();}

/* ================= 저장 · 자동 이동 ================= */
const SAVE_KEY='abyss_save_v1';let curOpen=null,travel=null;
const b64=a=>{let s='';for(let i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s);};
const unb64=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a;};
function saveGame(){if(!P||dead)return;try{
 const strip=e=>Object.assign({},e,{anim:null,lunge:null,flash:0,hitT:0,dx:e.x,dy:e.y,kx:0,ky:0});
 const pend=[...(curOpen?[curOpen]:[]),...pending].filter(p=>typeof p==='string'||(p&&(p.t==='combo'||p.t==='promo'||p.t==='bless'||p.t==='wpick')));
 const d={v:1,job:jobName(),floor,turn,P:Object.assign({},P,{anim:null,dx:P.x,dy:P.y,hurtT:0}),map:b64(map),seen:b64(seen),rooms,props,enemies:enemies.filter(e=>!e.dead).map(strip),items,torches,traps,haz:[...haz],stairs,stairsLocked,tele,bossDoors,bossState,pending:pend,log:LOG.slice(-30),seenFoes:[...seenFoes],t:Date.now()};
 localStorage.setItem(SAVE_KEY,JSON.stringify(d));}catch(e){}}
function loadSave(){try{const s=localStorage.getItem(SAVE_KEY);const d=s?JSON.parse(s):null;return d&&d.v===1&&d.P?d:null;}catch(e){return null;}}
function clearSave(){try{localStorage.removeItem(SAVE_KEY);}catch(e){}}
function resumeRun(){menuMode=false;$('cv').classList.remove('dead');hideTitle();const d=loadSave();if(!d){startRun();return;}
 stopTravel();$('cv').classList.remove('dead');$('modal').classList.remove('on');modalOpen=false;MK={};dead=false;fx=[];parts=[];fts=[];projs=[];banners=[];corpses=[];curOpen=null;
 floor=d.floor;turn=d.turn;P=d.P;map=unb64(d.map);seen=unb64(d.seen);vis=new Uint8Array(MW*MH);dist=new Int32Array(MW*MH);noise=new Float32Array(MW*MH).map(()=>Math.random());
 rooms=d.rooms;props=d.props||[];enemies=d.enemies;items=d.items;torches=d.torches;traps=d.traps;haz=new Map(d.haz);stairs=d.stairs;stairsLocked=d.stairsLocked;tele=d.tele||[];bossDoors=d.bossDoors||[];bossState=d.bossState||'none';
 pending=d.pending||[];LOG.length=0;LOG.push(...(d.log||[]));seenFoes=new Set(d.seenFoes||[]);stairHint=true;
 for(const it of items)if(it.kind==='weapon'&&it.x===P.x&&it.y===P.y&&!it.asked){it.asked=1;pending.push({t:'weapon',it});}
 if(typeof onResume==='function')onResume();
 bfs();computeFOV();renderLog();log(`이어하기 — B${floor} · ${turn}걸음`,'floor');banner(`B${floor}`,'이어하기','#c4b4ff');updateUI();openNext();}
function onResume(){if(!P.res)Object.assign(P,{res:{},hid:{},jobMax:0,jobHp:0,reacts:0,lastMove:-9});checkJobs(true);}
/* 적 발견: 방향을 글과 화살표로 알림 */
let foeHint=null;const DIRN=(dx,dy)=>{const h=dx>0?'오른쪽':dx<0?'왼쪽':'',v=dy>0?'아래':dy<0?'위':'';return(h&&v)?`${h} ${v}`:(h||v);};
function foeAlert(){const fs=visFoes();if(!fs.length)return;fs.sort((a,b)=>cheb(a.x,a.y,P.x,P.y)-cheb(b.x,b.y,P.x,P.y));const e=fs[0],d=cheb(e.x,e.y,P.x,P.y);
 for(const f of fs){if(!f.alertT||f.alertT<=0)f.alertT=1.4;}foeHint={t:2.4,list:fs.slice(0,3).map(f=>f)};
 log(`적 발견 — ${DIRN(e.x-P.x,e.y-P.y)} ${d}칸 · ${e.name}${fs.length>1?` 외 ${fs.length-1}`:''}`,'warn');sfx('trap');}
function stopTravel(){if(travel){clearInterval(travel.h);travel=null;}const b=$('bExplore');if(b)b.classList.remove('on');}
const knownDanger=(x,y)=>{const t=trapAt(x,y);return(t&&!t.hidden)||haz.has(idx(x,y));};
/* 달아오른 화염 분사구: 다음 걸음에 자기 칸 + 상하좌우를 태움 */
const ventHot=(x,y)=>traps.some(t=>t.type==='vent'&&t.hot&&!t.hidden&&Math.abs(t.x-x)+Math.abs(t.y-y)<=1);
function nextStep(goal){const N=MW*MH,prev=new Int32Array(N).fill(-1),q=new Int32Array(N),s=idx(P.x,P.y);prev[s]=s;let h=0,t=0;q[t++]=s;
 while(h<t){const c=q[h++],cx=c%MW,cy=(c/MW)|0;if(c!==s&&goal(cx,cy)){let k=c;while(prev[k]!==s)k=prev[k];return[(k%MW)-P.x,((k/MW)|0)-P.y];}
  for(const[a,b]of DIR4){const nx=cx+a,ny=cy+b;if(!walk(nx,ny))continue;const n=idx(nx,ny);if(prev[n]>=0||!seen[n]||enemyAt(nx,ny))continue;if(knownDanger(nx,ny)&&!goal(nx,ny))continue;prev[n]=c;q[t++]=n;}}
 return null;}
const isFront=(x,y)=>DIR4.some(([a,b])=>{const nx=x+a,ny=y+b;return nx>=0&&ny>=0&&nx<MW&&ny<MH&&!seen[idx(nx,ny)]&&map[idx(nx,ny)]!==0;});
function nextStepLoose(goal,traps=false){/* 지형 위험(늪·용암·서리)은 지나가되 드러난 함정은 피하는 경로(마지막 수단, HP 50% 초과일 때만) */const N=MW*MH,prev=new Int32Array(N).fill(-1),q=new Int32Array(N),s=idx(P.x,P.y);prev[s]=s;let h=0,t=0;q[t++]=s;
 while(h<t){const c=q[h++],cx=c%MW,cy=(c/MW)|0;if(c!==s&&goal(cx,cy)){let k=c;while(prev[k]!==s)k=prev[k];return[(k%MW)-P.x,((k/MW)|0)-P.y];}
  for(const[a,b]of DIR4){const nx=cx+a,ny=cy+b;if(!walk(nx,ny))continue;const n=idx(nx,ny);if(prev[n]>=0||!seen[n])continue;const e=enemyAt(nx,ny);if(e&&!e.dormant)continue;const tr=trapAt(nx,ny);if(!traps&&tr&&!tr.hidden&&!goal(nx,ny))continue;prev[n]=c;q[t++]=n;}}
 return null;}
function exploreStep(){
 const want=(x,y)=>isFront(x,y)||items.some(i=>i.x===x&&i.y===y&&i.kind!=='weapon');
 let d=nextStep(want);if(d)return d;
 /* 안전한 길이 없으면: 1) 계단을 이미 봤다면 계단으로 가서 멈춤 2) 계단을 못 봤을 때만 함정·지형 위험을 지나서라도 안 가본 곳으로 */
 const onSt=P.x===stairs.x&&P.y===stairs.y;
 if(seen[idx(stairs.x,stairs.y)]&&!stairsLocked){
  if(onSt){log(isMobile()?'탐색 완료 — 계단 위. 「내려가기」를 누르세요':'탐색 완료 — 계단 위. Enter로 내려간다','floor');return null;}
  d=nextStep((x,y)=>x===stairs.x&&y===stairs.y)||nextStepLoose((x,y)=>x===stairs.x&&y===stairs.y);if(d){if(!travel.note){travel.note=1;log('탐색 완료 — 계단으로 이동','dim');}return d;}}
 const hpOk=P.hp>S().maxHp*.6;
 if(hpOk){d=nextStepLoose(want);if(d){if(!travel.loose){travel.loose=1;log('안전한 길이 없어 위험 지대를 지나 남은 곳으로 이동','warn');}return d;}
  /* 그래도 막히면 드러난 함정을 건너서라도(밟으면 멈춤) */
  d=nextStepLoose(want,true)||(seen[idx(stairs.x,stairs.y)]&&!stairsLocked&&!(P.x===stairs.x&&P.y===stairs.y)?nextStepLoose((x,y)=>x===stairs.x&&y===stairs.y,true):null);
  if(d){if(!travel.trapNote){travel.trapNote=1;log('남은 길에 함정이 있다 — 건너간다','warn');}return d;}}
 else if(nextStepLoose(want,true)){log('남은 곳은 위험 지대·함정을 지나야 한다 — HP를 회복한 뒤 다시 누르세요','dim');return null;}
 if(seen[idx(stairs.x,stairs.y)]&&!stairsLocked){if(P.x===stairs.x&&P.y===stairs.y){log(isMobile()?'탐색 완료 — 계단 위. 「내려가기」를 누르세요':'탐색 완료 — 계단 위. Enter로 내려간다','floor');return null;}d=nextStep((x,y)=>x===stairs.x&&y===stairs.y);if(d){if(!travel.note){travel.note=1;log('탐색 완료 — 계단으로 이동','dim');}return d;}}
 if(bossState==='closed'&&bossDoors.some(o=>seen[idx(o.x,o.y)])){if(adjDoor()){log(isMobile()?'보스 문 앞 — 「문 열기」를 누르세요':'보스 문 앞 — Enter로 연다','floor');return null;}d=nextStep((x,y)=>bossDoors.some(o=>Math.abs(o.x-x)+Math.abs(o.y-y)===1));if(d)return d;}
 log('더 탐색할 곳이 없다','dim');return null;}
function travelStep(){if(!travel)return;if(!P||dead){stopTravel();return;}if(modalOpen){if(travel.mode!=='explore')stopTravel();return;}
 if(visFoes().length){stopTravel();foeAlert();return;}
 if(P.hp<travel.hp){stopTravel();return;}
 let d;if(travel.mode==='go'){if(P.x===travel.x&&P.y===travel.y){stopTravel();return;}d=nextStep((x,y)=>x===travel.x&&y===travel.y);}else d=exploreStep();
 if(!d){stopTravel();return;}
 /* 같은 칸을 오가는 반복 감지: 최근 16걸음 중 같은 칸 4번 이상이면 멈춤 */
 /* 다음 칸이 달아오른 분사구 범위면 한 걸음 기다림 (지금 칸도 범위면 그냥 지나감) */
 if(ventHot(P.x+d[0],P.y+d[1])&&!ventHot(P.x,P.y)&&(travel.waits=(travel.waits||0)+1)<=3){const tr=travel;waitTurn();if(travel===tr)travel.hp=P.hp;return;}
 travel.waits=0;
 const k=idx(P.x,P.y),tl=travel.trail||(travel.trail=[]);tl.push(k);if(tl.length>16)tl.shift();
 if(tl.filter(v=>v===k).length>=4){stopTravel();log('같은 곳을 오가고 있어 자동 이동을 멈췄다','dim');return;}
 const tr=travel;tryMove(d[0],d[1]);if(travel===tr)travel.hp=P.hp;}
function startTravel(mode,x,y){stopTravel();if(!P||dead||modalOpen)return;if(visFoes().length){log('적이 보이는 동안은 자동 이동할 수 없다','dim');sfx('deny');return;}
 travel={mode,x,y,hp:P.hp,h:setInterval(travelStep,115)};if(mode==='explore'){const b=$('bExplore');if(b)b.classList.add('on');}travelStep();}
function toggleExplore(){if(travel&&travel.mode==='explore'){stopTravel();return;}startTravel('explore');}
function waitTurn(){if(!canAct())return;search();endTurn();}
function usePot(k){if(!canAct())return;const st=S();if(P.pot[k]<=0){log(k==='hp'?'회복약이 없다':'마나약이 없다','dim');sfx('deny');return;}
 if(k==='hp'){if(P.hp>=st.maxHp&&!P.pst.burn&&!P.pst.poison&&!P.pst.bleed){log('HP가 가득 차 있다','dim');return;}P.pot.hp--;P.potUsed=true;healP(Math.round(st.maxHp*(P.potBoost?.5:.4)));P.pst.burn=0;P.pst.bleed=0;P.pst.poison=Math.floor(P.pst.poison/2);burst(P.x,P.y,'#7be36a',12,2,1);}
 else{if(P.mp>=st.maxMp){log('MP가 가득 차 있다','dim');return;}P.pot.mp--;P.potUsed=true;P.mp=Math.min(st.maxMp,P.mp+Math.round(st.maxMp*.6));ft(P.x,P.y,'MP','#6aa3ff');burst(P.x,P.y,'#6aa3ff',12,2,1);}
 sfx('pick');endTurn();}
function nearestVisible(){let b=null,bd=1e9;for(const e of enemies){if(e.dead||e.dormant||!vis[idx(e.x,e.y)])continue;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<bd){bd=d;b=e;}}return b;}
const visFoes=()=>enemies.filter(e=>!e.dead&&!e.dormant&&vis[idx(e.x,e.y)]);
const spellMul=()=>(1+(WT[P.weapon.type].spell||0))*(1+.15*P.combo)*(1+(CT.SKILL_POW||.12)*(castingId?Math.max(0,...(CARD_SCH[castingId]||[]).map(rt)):0))*(1+.06*rt('void'));
const shieldCap=()=>Math.round(S().maxHp*(.6+.05*rt('ward')));
function castAnim(t){const ang=t?Math.atan2(t.y-P.y,t.x-P.x):-PI/2;if(t)P.face=Math.cos(ang)<0?-1:1;P.anim={kind:'cast',ang,t:0,dur:.24};}
const CAST={
 fireball(l){const t=nearestVisible();if(!t)return false;const D=fxDelay,dur=.1+Math.hypot(t.x-P.x,t.y-P.y)*.04;castAnim(t);sfx('fire');proj(P.x,P.y,t.x,t.y,'fire',dur,D);fxDelay=D+dur;
  addSt(t,'burn',3+l);for(const n of near(t.x,t.y,1,t))addSt(n,'burn',l>=3?2:1);ring(t.x,t.y,1.3,'#ff8a3a');burst(t.x,t.y,'#ffa040',16,4,.5);lightAt(t.x,t.y,3.2,'#ff8a3a');
  hitEnemy(t,(8+3*l+S().atk*.6)*spellMul(),{canCrit:true,silent:true});fxDelay=D;return true;},
 whirl(l){const ts=near(P.x,P.y,1).filter(e=>!e.dormant);if(!ts.length)return false;const D=fxDelay;P.anim={kind:'spin',ang:0,t:0,dur:.3};sfx('swing');fxDelay=D+.1;ring(P.x,P.y,1.5,'#e6e0f0');const st=S();
  for(const t of ts)hitEnemy(t,st.atk*(1+.25*l)*spellMul(),{melee:true,canCrit:true,silent:true});if(u('rage'))P.rage=Math.min(P.rage+1,4*u('rage'));fxDelay=D;return true;},
 guard(l){if(P.shield>=shieldCap()){log('보호막이 이미 최대다','dim');return false;}addShield(10+6*l);sfx('guard');castAnim(null);ring(P.x,P.y,1.2,'#7cc7ff');ft(P.x,P.y,'보호막','#7cc7ff');lightAt(P.x,P.y,2.5,'#7cc7ff');return true;},
 toxic(l){const t=nearestVisible();if(!t)return false;const D=fxDelay;castAnim(t);sfx('poison');proj(P.x,P.y,t.x,t.y,'poison',.18,D);fxDelay=D+.18;const r=1+Math.floor(l/3);addFx({type:'cloud',x:t.x,y:t.y,r:r+.7,color:'#7be36a',life:1});
  for(const e of[t,...near(t.x,t.y,r,t)]){addSt(e,'poison',3+2*l);hitEnemy(e,2,{pierce:true,silent:true});}fxDelay=D;return true;},
 nova(l){const r=2+(l>>1);const ts=visFoes().filter(e=>Math.hypot(e.x-P.x,e.y-P.y)<=r+.5);if(!ts.length)return false;const D=fxDelay;castAnim(null);sfx('ice');ring(P.x,P.y,r+.5,'#8fe0ff');burst(P.x,P.y,'#cfefff',24,6);lightAt(P.x,P.y,r+2,'#8fe0ff');fxDelay=D+.12;
  for(const t of ts){addSt(t,'chill',2+l);hitEnemy(t,(4+2*l)*spellMul(),{pierce:true,silent:true});}fxDelay=D;return true;},
 chain(l){let cur=nearestVisible();if(!cur)return false;const D=fxDelay;castAnim(cur);sfx('zap');const hit=new Set();let from={x:P.x,y:P.y};const dmg=(6+3*l+S().atk*.5)*spellMul();
  for(let i=0;i<2+l&&cur;i++){fxDelay=D+i*.06;hit.add(cur);zapfx(from.x,from.y,cur.x,cur.y);lightAt(cur.x,cur.y,2,'#fff6a0',.25);hitEnemy(cur,dmg,{canCrit:true,silent:true,noChain:true});addSt(cur,'shock',2);from={x:cur.x,y:cur.y};const f=from;cur=enemies.filter(e=>!e.dead&&!e.dormant&&!hit.has(e)&&cheb(e.x,e.y,f.x,f.y)<=4).sort((a,b)=>cheb(a.x,a.y,f.x,f.y)-cheb(b.x,b.y,f.x,f.y))[0];}
  fxDelay=D;return true;},
 dash(l){const t=nearestVisible();let dx,dy;if(t){const ax=t.x-P.x,ay=t.y-P.y;if(Math.abs(ax)>=Math.abs(ay)){dx=Math.sign(ax);dy=0;}else{dx=0;dy=Math.sign(ay);}}else[dx,dy]=P.fdir;
  const R=3+(l>>1);let last=null;const hits=[];for(let i=1;i<=R;i++){const nx=P.x+dx*i,ny=P.y+dy*i;if(!walk(nx,ny))break;const e=enemyAt(nx,ny);if(e){hits.push(e);continue;}last=[nx,ny];}
  if(!last&&!hits.length)return false;const D=fxDelay,sx=P.x,sy=P.y;if(dx)P.face=dx;if(last){P.x=last[0];P.y=last[1];}
  addFx({type:'ghost',x0:sx,y0:sy,x1:P.x,y1:P.y,face:P.face,life:.4});sfx('dash');fxDelay=D+.08;
  for(const e of hits){addSt(e,'bleed',2+l);hitEnemy(e,S().atk*(1+.3*l)*spellMul(),{melee:true,canCrit:true,silent:true});burst(e.x,e.y,'#c9a0ff',8,3);}
  fxDelay=D;if(last){pickup();playerEnter();}return true;},
 meteor(l){const vs=visFoes();if(!vs.length)return false;const t=vs.sort((a,b)=>near(b.x,b.y,2).length-near(a.x,a.y,2).length)[0];const D=fxDelay;castAnim(t);
  addFx({type:'meteor',x:t.x,y:t.y,life:.42,delay:D});fxDelay=D+.42;sfx('boom');ring(t.x,t.y,2.6,'#ff7a3a');ring(t.x,t.y,1.6,'#ffd36a');burst(t.x,t.y,'#ff8a3a',40,7,1);flash('#ff9a5a',.35);lightAt(t.x,t.y,5,'#ff7a3a',.6);
  setTimeout(()=>{shake=Math.max(shake,1.3);},(D+.42)*1000);
  const dmg=(25+10*l+S().atk)*spellMul();for(const e of vs)if(Math.hypot(e.x-t.x,e.y-t.y)<=2.3){addSt(e,'burn',5+l);hitEnemy(e,dmg,{pierce:true,silent:true});}fxDelay=D;return true;},
 quake(l){const ts=near(P.x,P.y,2).filter(e=>!e.dormant);if(!ts.length)return false;const D=fxDelay;P.anim={kind:'cast',ang:PI/2,t:0,dur:.3};sfx('heavy');shake=Math.max(shake,1);ring(P.x,P.y,2.6,'#c8a46a');burst(P.x,P.y,'#a88a5a',26,5,.3);fxDelay=D+.12;
  for(const t of ts){hitEnemy(t,S().atk*(.9+.2*l)*spellMul(),{canCrit:true,silent:true});if(!t.dead&&Math.random()<.4+.05*l)stunE(t,1);}fxDelay=D;return true;},
 gust(l){const t=nearestVisible();if(!t)return false;let dx,dy;const ax=t.x-P.x,ay=t.y-P.y;if(Math.abs(ax)>=Math.abs(ay)){dx=Math.sign(ax);dy=0;}else{dx=0;dy=Math.sign(ay);}
  const hits=[];for(let i=1;i<=4;i++){const x=P.x+dx*i,y=P.y+dy*i;if(!walk(x,y))break;const e=enemyAt(x,y);if(e&&!e.dormant)hits.push(e);}if(!hits.length)return false;
  const D=fxDelay;castAnim(t);sfx('dash');addFx({type:'beam',x0:P.x,y0:P.y,x1:P.x+dx*4,y1:P.y+dy*4,color:'#9ff0d0',life:.3});fxDelay=D+.08;
  for(const e of hits.reverse()){const wall=pushE(e,dx,dy,2);e.dx=e.x;e.dy=e.y;burst(e.x,e.y,'#9ff0d0',8,3);hitEnemy(e,(6+3*l+S().atk*.4)*spellMul()*(wall?1.5:1),{silent:true});if(wall&&!e.dead){stunE(e,1);ft(e.x,e.y,'충돌','#9ff0d0');}}fxDelay=D;return true;},
 cyclone(l){const ts=near(P.x,P.y,2).filter(e=>!e.dormant);P.cycl=3;const D=fxDelay;P.anim={kind:'spin',ang:0,t:0,dur:.34};sfx('swing');ring(P.x,P.y,2.6,'#bff7e4');addFx({type:'cloud',x:P.x,y:P.y,r:2.4,color:'#bff7e4',life:.7});fxDelay=D+.1;
  for(const t of ts){hitEnemy(t,S().atk*(.9+.25*l)*spellMul(),{canCrit:true,silent:true});if(!t.dead){pushE(t,Math.sign(t.x-P.x),Math.sign(t.y-P.y),1);}}ft(P.x,P.y,'회피 +25%','#9ff0d0');fxDelay=D;return true;},
 prayer(l){if(P.hp>=S().maxHp&&!P.pst.burn&&!P.pst.poison&&!P.pst.bleed){log('회복할 것이 없다','dim');return false;}castAnim(null);sfx('level');ring(P.x,P.y,1.6,'#ffe9a8');lightAt(P.x,P.y,3,'#ffe9a8',.6);burst(P.x,P.y,'#fff3c4',18,2,1);healP(18+7*l);P.pst.burn=0;P.pst.poison=0;P.pst.bleed=0;return true;},
 smite(l){const t=nearestVisible();if(!t)return false;const D=fxDelay;castAnim(t);sfx('zap');addFx({type:'bolt',x:t.x,y:t.y,life:.35});lightAt(t.x,t.y,3,'#fff3c4',.5);ring(t.x,t.y,1.2,'#fff3c4');fxDelay=D+.1;
  hitEnemy(t,(10+4*l+S().atk*.7)*spellMul()*(undead(t)?2:1),{canCrit:true,silent:true,pierce:undead(t)});if(undead(t))ft(t.x,t.y,'정화','#fff3c4');fxDelay=D;return true;},
 bloodrite(l){const ts=near(P.x,P.y,2).filter(e=>!e.dormant);if(!ts.length)return false;const cost=Math.max(1,Math.round(S().maxHp*.08));if(P.hp<=cost+1){log('HP가 부족하다','dim');return false;}hurtRaw(cost,'#ff4d6a','피의 의식');
  const D=fxDelay;castAnim(null);sfx('heavy');ring(P.x,P.y,2.5,'#ff4d6a');burst(P.x,P.y,'#ff4d6a',22,4,.5);fxDelay=D+.1;
  for(const t of ts){addSt(t,'bleed',4+2*l);hitEnemy(t,S().atk*(.8+.2*l)*spellMul(),{melee:true,ranged:true,silent:true});}fxDelay=D;return true;},
 voidrift(l){const vs=visFoes();if(!vs.length)return false;const c=vs.sort((a,b)=>near(b.x,b.y,2).length-near(a.x,a.y,2).length)[0];const D=fxDelay;castAnim(c);sfx('boom');flash('#7a5cff',.3);addFx({type:'cloud',x:c.x,y:c.y,r:2.6,color:'#7a5cff',life:1});ring(c.x,c.y,2.6,'#7a5cff');lightAt(c.x,c.y,4,'#7a5cff',.6);fxDelay=D+.15;
  const ts=[c,...near(c.x,c.y,2,c)].filter(e=>!e.dormant);for(const t of ts){if(t!==c)pushE(t,Math.sign(c.x-t.x),Math.sign(c.y-t.y),1);hitEnemy(t,(18+7*l+S().atk)*spellMul(),{pierce:true,silent:true});}fxDelay=D;return true;},
 chaosbolt(l){const vs=visFoes();if(!vs.length)return false;const D=fxDelay;castAnim(vs[0]);const n=3+(l>>1),cols={burn:'fire',poison:'poison',chill:'ice',bleed:'blood',shock:'bolt'};
  for(let i=0;i<n;i++){const t=pick(vs);if(t.dead)continue;const k=pick(RAND_ST),dur=.1+Math.hypot(t.x-P.x,t.y-P.y)*.04;proj(P.x,P.y,t.x,t.y,cols[k],dur,D+i*.07);fxDelay=D+i*.07+dur;sfx('zap');addSt(t,k,3);hitEnemy(t,(8+3*l+S().atk*.5)*spellMul(),{canCrit:true,silent:true});burst(t.x,t.y,STC[k],8,3);}fxDelay=D;return true;},
 steam(l){const t=nearestVisible();if(!t)return false;const D=fxDelay;castAnim(t);sfx('fire');fxDelay=D+.1;addFx({type:'cloud',x:t.x,y:t.y,r:2.6,color:'#eef6ff',life:1});ring(t.x,t.y,2.4,'#e8f4ff');lightAt(t.x,t.y,3,'#e8f4ff');
  for(const e of[t,...near(t.x,t.y,2,t)].filter(e=>!e.dormant)){const both=e.st.burn>0&&(e.st.chill>0||e.st.frozen>0);hitEnemy(e,(12+5*l)*spellMul()*(both?2:1),{pierce:true,silent:true});if(both)ft(e.x,e.y,'×2','#eef6ff');addSt(e,'chill',2);addSt(e,'burn',2);}fxDelay=D;return true;},
 plasma(l){const t=nearestVisible();if(!t)return false;const D=fxDelay;castAnim(t);sfx('zap');const vx=t.x-P.x,vy=t.y-P.y,m=Math.hypot(vx,vy);let ex=P.x,ey=P.y;const hit=new Set();
  for(let s=.5;s<=10;s+=.5){const x=Math.round(P.x+vx/m*s),y=Math.round(P.y+vy/m*s);if(!walk(x,y))break;ex=x;ey=y;const e=enemyAt(x,y);if(e&&!e.dormant)hit.add(e);}
  addFx({type:'beam',x0:P.x,y0:P.y,x1:ex,y1:ey,color:'#ff9ae8',life:.35});lightAt((P.x+ex)/2,(P.y+ey)/2,4,'#ff9ae8',.4);fxDelay=D+.05;
  for(const e of hit){addSt(e,'burn',2+l);addSt(e,'shock',2+l);hitEnemy(e,(14+6*l+S().atk*.8)*spellMul(),{pierce:true,silent:true,canCrit:true});}fxDelay=D;return true;},
 thunderspin(l){const ts=near(P.x,P.y,2).filter(e=>!e.dormant);if(!ts.length)return false;const D=fxDelay;P.anim={kind:'spin',ang:0,t:0,dur:.34};sfx('zap');ring(P.x,P.y,2.5,'#fff09a');lightAt(P.x,P.y,4,'#fff09a');fxDelay=D+.12;
  for(const t of ts){zapfx(P.x,P.y,t.x,t.y);hitEnemy(t,S().atk*(1.2+.3*l)*spellMul(),{canCrit:true,silent:true});addSt(t,'shock',3);}fxDelay=D;return true;},
 toxicfire(l){const ts=visFoes().filter(e=>e.st.poison>0);if(!ts.length)return false;const D=fxDelay;castAnim(null);sfx('boom');fxDelay=D+.1;
  for(const e of ts){const d=e.st.poison*(3+l)*spellMul();e.st.poison=Math.floor(e.st.poison/2);ring(e.x,e.y,1.4,'#c6ff5a');burst(e.x,e.y,'#ffb040',14,4);lightAt(e.x,e.y,2.5,'#c6ff5a');addSt(e,'burn',3);hitEnemy(e,d,{pierce:true,silent:true});}fxDelay=D;return true;},
 icecage(l){addShield(15+6*l);const D=fxDelay;castAnim(null);sfx('ice');ring(P.x,P.y,2.5,'#bfefff');lightAt(P.x,P.y,3.5,'#bfefff');fxDelay=D+.1;
  for(const t of near(P.x,P.y,2).filter(e=>!e.dormant)){if(freeze(t,2))addFx({type:'ice',x:t.x,y:t.y,life:.7});hitEnemy(t,(6+3*l)*spellMul(),{pierce:true,silent:true});}fxDelay=D;return true;},
 bladestorm(l){P.storm=3+(l>>1);P.stormLv=l;P.stormSkip=true;sfx('swing');castAnim(null);ring(P.x,P.y,1.6,'#ffd0e0');stormTick();return true;},
 cataclysm(l){const vs=visFoes();if(!vs.length)return false;const D=fxDelay;castAnim(null);sfx('boom');flash('#ffffff',.55);shake=Math.max(shake,1.5);fxDelay=D+.15;
  const dmg=(20+8*l+S().atk)*spellMul();for(const e of vs){ring(e.x,e.y,1.3,pick(['#ff8a3a','#8fe0ff','#ffe14d']));lightAt(e.x,e.y,2.5,'#ffd36a');hitEnemy(e,dmg,{pierce:true,silent:true});addSt(e,'burn',4);addSt(e,'chill',3);addSt(e,'shock',4);}fxDelay=D;return true;}
};
function stormTick(){if(!(P.storm>0))return;const ts=near(P.x,P.y,1).filter(e=>!e.dormant);if(!ts.length)return;P.anim={kind:'spin',ang:0,t:0,dur:.28};const D=fxDelay;fxDelay=D+.08;for(const t of ts)hitEnemy(t,S().atk*(.6+.2*P.stormLv),{melee:true,silent:true});fxDelay=D;sfx('swing');}
const skCost=id=>Math.max(1,Math.round(SK[id].mp*(1-.08*rt('arcane'))));
const skCd=id=>Math.max(1,SK[id].cd-u('focus')-(hasM('arcane')?1:0));

/* ================= 직업 각성 스킬 (주 계열 III단계) ================= */
const awkLv=()=>Math.max(1,rt(P.awk)-2);
function awkHit(ts,raw,o={}){for(const t of ts){hitEnemy(t,raw*spellMul(),Object.assign({silent:true},o));}}
Object.assign(AWK,{
 fire:{n:'업화 강림',g:'業',cd:12,d:'시야 안 모든 적에게 화상 +8, 15+공격력×1.2 피해',dm:(l,a)=>(15+a*1.2)*(1+.25*(l-1)),cast(){const vs=visFoes();if(!vs.length)return false;flash('#ff7a2f',.4);shake=Math.max(shake,1.2);sfx('boom');for(const e of vs){addFx({type:'meteor',x:e.x,y:e.y,life:.35});ring(e.x,e.y,1.3,'#ff8a3a');addSt(e,'burn',8);}awkHit(vs,AWK.fire.dm(awkLv(),S().atk),{canCrit:true});return true;}},
 frost:{n:'절대영도',g:'零',cd:13,d:'반경 3 모든 적 3걸음 빙결(면역 무시, 보스 1걸음), 10+공격력×0.8 피해',dm:(l,a)=>(10+a*.8)*(1+.25*(l-1)),cast(){const ts=near(P.x,P.y,3).filter(e=>!e.dormant);if(!ts.length)return false;flash('#bfefff',.45);sfx('ice');ring(P.x,P.y,3.6,'#bfefff');for(const e of ts){if(!hasTr(e,'unstoppable')){e.st.frozen=e.boss?1:3;e.st.fimm=e.st.frozen+3;addFx({type:'ice',x:e.x,y:e.y,life:.8});}}awkHit(ts,AWK.frost.dm(awkLv(),S().atk),{pierce:true});return true;}},
 storm:{n:'뇌신 강림',g:'神',cd:12,d:'시야 안 적 최대 8명에게 낙뢰, 공격력×1.4 피해, 감전 +5',dm:(l,a)=>a*1.4*(1+.25*(l-1)),cast(){const vs=visFoes().slice(0,8);if(!vs.length)return false;flash('#fff6a0',.4);sfx('zap');for(const e of vs){addFx({type:'bolt',x:e.x,y:e.y,life:.35});lightAt(e.x,e.y,2.5,'#fff6a0',.4);addSt(e,'shock',5);}awkHit(vs,AWK.storm.dm(awkLv(),S().atk),{canCrit:true,pierce:true});return true;}},
 venom:{n:'역병의 숨결',g:'疫',cd:12,d:'시야 안 모든 적에게 독 +12, 공격력×0.5 피해',dm:(l,a)=>a*.5*(1+.25*(l-1)),cast(){const vs=visFoes();if(!vs.length)return false;sfx('poison');for(const e of vs){addFx({type:'cloud',x:e.x,y:e.y,r:1.4,color:'#7be36a',life:1});addSt(e,'poison',12);}awkHit(vs,AWK.venom.dm(awkLv(),S().atk),{pierce:true});return true;}},
 blood:{n:'피의 축제',g:'祭',cd:12,d:'주변 2칸 적에게 공격력×1.6 피해, 준 피해의 30% 회복 (최대 HP 25%까지)',dm:(l,a)=>a*1.6*(1+.25*(l-1)),cast(){const ts=near(P.x,P.y,2).filter(e=>!e.dormant);if(!ts.length)return false;sfx('heavy');ring(P.x,P.y,2.6,'#ff4d6a');burst(P.x,P.y,'#ff4d6a',30,5,.5);let sum=0;for(const t of ts)sum+=hitEnemy(t,AWK.blood.dm(awkLv(),S().atk)*spellMul(),{silent:true,canCrit:true});healP(Math.min(Math.round(sum*.3),Math.round(S().maxHp*.25)));return true;}},
 steel:{n:'천검',g:'劍',cd:11,d:'주변 8칸 적을 세 번 연속 벤다 (각 공격력×0.8)',dm:(l,a)=>a*.8*(1+.25*(l-1)),cast(){const ts=near(P.x,P.y,1).filter(e=>!e.dormant);if(!ts.length)return false;const D=fxDelay;for(let i=0;i<3;i++){fxDelay=D+i*.12;P.anim={kind:'spin',ang:i,t:0,dur:.3};sfx('swing');awkHit(ts.filter(e=>!e.dead),AWK.steel.dm(awkLv(),S().atk),{melee:true,canCrit:true});}fxDelay=D;return true;}},
 shadow:{n:'그림자 처형',g:'刑',cd:11,d:'가장 가까운 적 옆으로 이동해 확정 치명 공격력×2.5. 일반 적은 HP 30% 이하면 즉사',dm:(l,a)=>a*2.5*(1+.25*(l-1)),cast(){const t=nearestVisible();if(!t)return false;const spot=DIR4.map(([a,b])=>[t.x+a,t.y+b]).filter(([x,y])=>walk(x,y)&&!enemyAt(x,y)).sort((a,b)=>Math.hypot(a[0]-P.x,a[1]-P.y)-Math.hypot(b[0]-P.x,b[1]-P.y))[0];if(spot){addFx({type:'ghost',x0:P.x,y0:P.y,x1:spot[0],y1:spot[1],face:P.face,life:.4});P.x=spot[0];P.y=spot[1];}sfx('dash');if(!t.boss&&t.hp<=t.maxHp*.3){ft(t.x,t.y,'처형','#c9a0ff',true);dmgEnemy(t,t.hp,'#c9a0ff',true);}else hitEnemy(t,AWK.shadow.dm(awkLv(),S().atk)*S().critM*spellMul(),{silent:true});burst(t.x,t.y,'#c9a0ff',20,4);return true;}},
 ward:{n:'불괴',g:'壁',cd:14,d:'3걸음 동안 받는 피해 0, 보호막 최대치',cast(){P.invul=3;P.shield=shieldCap();sfx('guard');ring(P.x,P.y,2,'#7cc7ff');flash('#7cc7ff',.35);ft(P.x,P.y,'불괴','#7cc7ff',true);return true;}},
 arcane:{n:'시간 왜곡',g:'時',cd:15,d:'다른 스킬 재사용 대기 초기화, MP 50% 회복',cast(){for(const k in P.cds)P.cds[k]=0;P.mp=Math.min(S().maxMp,P.mp+Math.round(S().maxMp*.5));sfx('level');ring(P.x,P.y,2.2,'#b8a0ff');flash('#b8a0ff',.35);ft(P.x,P.y,'시간 왜곡','#b8a0ff',true);return true;}},
 light:{n:'성역',g:'域',cd:14,d:'HP 40% 회복, 상태이상 해제, 주변 3칸 언데드에게 공격력×2 피해',dm:(l,a)=>a*2*(1+.25*(l-1)),cast(){healP(Math.round(S().maxHp*.4));P.pst={burn:0,poison:0,bleed:0,chill:0,pT:0};sfx('level');ring(P.x,P.y,3.5,'#ffe9a8');flash('#fff3c4',.4);lightAt(P.x,P.y,5,'#ffe9a8',.8);awkHit(near(P.x,P.y,3).filter(e=>!e.dormant&&undead(e)),AWK.light.dm(awkLv(),S().atk),{pierce:true});return true;}},
 earth:{n:'대지 붕괴',g:'崩',cd:13,d:'반경 3 적 2걸음 기절(면역 무시, 보스 1걸음), 공격력×1.2 피해',dm:(l,a)=>a*1.2*(1+.25*(l-1)),cast(){const ts=near(P.x,P.y,3).filter(e=>!e.dormant);if(!ts.length)return false;sfx('heavy');shake=Math.max(shake,1.4);ring(P.x,P.y,3.6,'#c8a46a');burst(P.x,P.y,'#a88a5a',40,6,.3);for(const e of ts)if(!hasTr(e,'unstoppable')){e.st.stun=e.boss?1:2;e.st.simm=e.st.stun+4;}awkHit(ts,AWK.earth.dm(awkLv(),S().atk),{canCrit:true});return true;}},
 wind:{n:'폭풍의 눈',g:'眼',cd:13,d:'4걸음 동안 회피 75%',cast(){P.eye=4;sfx('dash');ring(P.x,P.y,2,'#9ff0d0');addFx({type:'cloud',x:P.x,y:P.y,r:2,color:'#bff7e4',life:.8});ft(P.x,P.y,'폭풍의 눈','#9ff0d0',true);return true;}},
 void:{n:'소멸',g:'滅',cd:14,d:'시야 안 적에게 최대 HP의 15% 피해 (보스 5%)',cast(){const vs=visFoes();if(!vs.length)return false;sfx('boom');flash('#7a5cff',.4);for(const e of vs){addFx({type:'cloud',x:e.x,y:e.y,r:1.2,color:'#7a5cff',life:.8});dmgEnemy(e,e.maxHp*(e.boss?.05:.15),'#b8a0ff',true);}return true;}},
 chaos:{n:'혼돈 폭주',g:'暴',cd:12,d:'시야 안 적에게 모든 상태이상 +4 (원소 반응 유발)',cast(){const vs=visFoes();if(!vs.length)return false;sfx('react');flash('#ff5ac8',.35);for(const e of vs){for(const k of RAND_ST)addSt(e,k,4);burst(e.x,e.y,'#ff5ac8',10,3);}return true;}}
});
function castAwk(){if(dead||modalOpen||!P||!P.awk)return;const a=AWK[P.awk];if(!a)return;if((P.awkCd||0)>0){log(`${a.n} 재사용 대기 ${P.awkCd}걸음`,'dim');sfx('deny');return;}if(!canAct())return;
 castingId=null;const ok=a.cast();if(!ok){log('대상이 없다','dim');sfx('deny');return;}awkCut(P.awk,a.n,SCH[P.awk].job[Math.min(4,rt(P.awk))-1]);P.awkCd=a.cd+1;endTurn();}
function awkCheck(silent){const p=primary();if(!P.awk&&p&&rt(p)>=3){P.awk=p;metaFind('awk_'+p);if(!silent){log(`각성 스킬 해금: ${AWK[p].n} (7번 칸)`,'gold');banner('각성',AWK[p].n,SCH[p].c);}}}
/* 승급 보상: 그 계열 카드 3장 중 1장 */
function promoCards(sc){const ids=Object.keys(CARDS).filter(id=>(CARD_SCH[id]||[]).includes(sc)&&cardAvail(id)&&(P.ups[id]||0)<CARDS[id].max&&!(CARDS[id].req&&!CARDS[id].req())&&!(CARDS[id].skill&&!P.ups[id]&&P.skills.length>=SLOTS));
 const out=[];while(out.length<3&&ids.length){out.push(ids.splice(Math.floor(Math.random()*ids.length),1)[0]);}return out;}
const jobArt=(sc,t)=>{const L=CT.JOB_ART||[];for(let i=t;i>=1;i--)if(L.includes(sc+'_'+i))return AS(`assets/job/${sc}_${i}.webp`);return null;};
function showPromo(p){const sc=p.s,t=p.tier,SCx=SCH[sc],ids=promoCards(sc),art=jobArt(sc,t);sfx('level');flash(SCx.c,.25);
 openModal(`<div class="promo" style="--c:${SCx.c}"><div class="pa">${art?`<img class="pj" src="${art}" alt="">`:`<img class="pj hero" src="${AS('assets/hero/hero.webp')}" alt="">`}${emb(sc,'pe')}</div><div class="pb"><div class="plab">PROMOTION · ${CT.TIER_NAME[t]}</div><h2>${esc(SCx.job[t-1])}</h2><p class="sub">${esc(SCx.n)} ${CT.TIER_NAME[t]}단계 · 최대 HP +${CT.PROMOTE?CT.PROMOTE.hp:6}${t===3?` · 각성 「${esc(AWK[sc].n)}」`:''}${t===4?` · ${esc(SCx.master)}`:''}</p>${ids.length?`<div class="plab">승급 보상 · 1장 선택</div><div class="cards">${ids.map((id,i)=>cardHTML(id,i)).join('')}</div>`:''}<div class="mrow"><button class="btn pri" id="promoOk">${ids.length?'보상 없이 계속 (Esc)':'계속 (Enter)'}</button></div></div></div>`,
  {num:ids.map(id=>()=>takeCard(id)),esc:()=>closeModal(),enter:ids.length?null:()=>closeModal()});
 bindPicks(takeCard);$('promoOk').onclick=()=>closeModal();}
function castSkill(i){if(dead||modalOpen||!P)return;const id=P.skills[i];if(!id)return;const def=SK[id],l=P.ups[id];
 if((P.cds[id]||0)>0){log(`${def.n} 재사용 대기 ${P.cds[id]}걸음`,'dim');sfx('deny');return;}
 const cost=skCost(id);if(P.mp<cost){log('MP가 부족하다','dim');sfx('deny');return;}
 if(!canAct())return;
 const prev=P.combo;P.combo=(P.lastSkill&&P.lastSkill!==id&&P.comboT<=2)?Math.min(4,P.combo+1):0;
 castingId=id;const ok=CAST[id](l);castingId=null;
 if(!ok){P.combo=prev;if(id!=='guard')log(id==='whirl'||id==='thunderspin'?'주변에 적이 없다':id==='toxicfire'?'독에 걸린 적이 보이지 않는다':'시야에 적이 없다','dim');sfx('deny');return;}
 if(P.combo>0){ft(P.x,P.y,`연계 ×${P.combo+1}`,'#ffd36a',true);sfx('combo');}
 P.lastSkill=id;P.comboT=0;if(hasM('void')&&Math.random()<.25)ft(P.x,P.y,'공허: MP 0','#7a5cff',true);else P.mp-=cost;P.cds[id]=skCd(id)+1;P.sbReady=true;
 if(u('echo')&&id!=='bladestorm'&&id!=='guard'&&id!=='icecage'&&Math.random()<.2*u('echo')){fxDelay=.4;ft(P.x,P.y,'메아리','#ffb43a',true);castingId=id;CAST[id](l);castingId=null;fxDelay=0;}
 endTurn();}

const THEME_IMG=['assets/theme/crypt.webp','assets/theme/swamp.webp','assets/theme/lava.webp','assets/theme/ice.webp'];
let fcT=0;
function showFloorCut(cb){const ti=tIdx(),src=THEME_IMG[ti];if(!src||!(floor%5===1)||UI.cut===false){cb&&cb();return;}
 const el=$('floorCut'),deep=floor>20;el.classList.toggle('deep',deep);$('fcImg').src=AS(src);$('fcFloor').textContent=`B${floor}${deep?' · 심층':''}`;$('fcName').textContent=theme().name;
 modalOpen=true;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');sfx('stairs');
 const done=()=>{if(!el.classList.contains('on')||el.classList.contains('out'))return;clearTimeout(fcT);el.classList.add('out');setTimeout(()=>{el.classList.remove('on','out');modalOpen=false;MK={};cb&&cb();},280);};
 MK={enter:done,esc:done};el.onclick=done;fcT=setTimeout(done,1700);}
function descend(){if(dead||modalOpen||!P)return;if(P.x!==stairs.x||P.y!==stairs.y){log('계단 위에서만 내려갈 수 있다','dim');sfx('deny');return;}
 if(stairsLocked){log('봉인된 계단이다. 보스를 쓰러뜨려야 한다.','warn');sfx('deny');return;}
 floor++;const st=S();healP(Math.round(st.maxHp*(hasM('light')?.3:.15)),false);P.cycl=0;P.mp=Math.min(st.maxMp,P.mp+Math.round(st.maxMp*.4));P.pst={burn:0,poison:0,bleed:0,chill:0,pT:0};P.storm=0;P.shield=0;P.regUsed=0;P.mpUsed=0;P.skip=0;
 gainStone((CT.STONE||{}).floor||1);if(floor>=10)earnPerk('deep10');if(floor>=20)earnPerk('deep20');if(floor>=10&&!P.potUsed)earnPerk('ascetic');
 genFloor();floorTrans();sfx('stairs');const bf=floor%5===0?bossDef(floor):null;banner(`B${floor}`,theme().name+(bf?' · '+bf.n:''),bf?'#ff6a5a':'#c4b4ff');log(`B${floor} · ${theme().name}${bf?` — ${bf.n}의 기운이 느껴진다`:''}`,'floor');updateUI();showFloorCut(()=>{updateUI();openNext();});}

/* ================= 턴 ================= */
function cycle(){turn++;playerUpkeep();if(!dead)tickHazards();if(!dead)resolveTele();if(!dead)enemyPhase();computeFOV();}
function endTurn(){cycle();let g=0;while(!dead&&P.skip>0&&g++<2){P.skip--;P.skipImm=3;log('몸이 움직이지 않는다!','warn');ft(P.x,P.y,'행동 불가','#8fe0ff');cycle();}updateUI();openNext();saveGame();}
function playerUpkeep(){if(P.awkCd>0)P.awkCd--;if(P.invul>0)P.invul--;if(P.eye>0)P.eye--;if((P.turnKills||0)>=4)earnPerk('slayer');P.turnKills=0;if(P.cycl>0)P.cycl--;const st=S();
 for(const k in P.cds)if(P.cds[k]>0)P.cds[k]--;
 P.comboT++;if(P.comboT>2)P.combo=0;
 if(P.skipImm>0)P.skipImm--;
 if(P.shield>0)P.shield=Math.max(0,P.shield-Math.max(1,Math.ceil(P.shield*.08)));
 if(P.mpUsed<mpCap()&&P.mp<st.maxMp){P.acc.mp+=.5;if(P.acc.mp>=1){const g=Math.min(Math.floor(P.acc.mp),mpCap()-P.mpUsed);P.acc.mp-=Math.floor(P.acc.mp);P.mp=Math.min(st.maxMp,P.mp+g);P.mpUsed+=g;}}
 if(u('regen')&&P.hp<st.maxHp&&P.regUsed<regenCap()&&inCombat()){P.acc.hp+=.5*u('regen');if(P.acc.hp>=1){const g=Math.min(Math.floor(P.acc.hp),regenCap()-P.regUsed);P.acc.hp-=Math.floor(P.acc.hp);P.regUsed+=healP(g,false);}}
 if(P.storm>0){if(P.stormSkip)P.stormSkip=false;else{P.storm--;stormTick();}}
 if(P.pst.burn>0){hurtRaw(P.pst.burn,'#ff8a3a','화상');P.pst.burn--;}
 if(!dead&&P.pst.poison>0){hurtRaw(P.pst.poison,'#7be36a','독');if(++P.pst.pT>=2){P.pst.pT=0;P.pst.poison--;}}
 if(P.pst.bleed>0&&turn%2===0)P.pst.bleed--;
 if(P.pst.chill>0&&turn%2===0)P.pst.chill--;}
function resolveTele(){if(!tele.length)return;sfx('boom');shake=Math.max(shake,.8);for(const t of tele){burst(t.x,t.y,t.chill?'#bfefff':'#ff5a2a',6,2.5,1);lightAt(t.x,t.y,1.5,t.chill?'#bfefff':'#ff5a2a',.4);if(t.x===P.x&&t.y===P.y){hurtPlayer(t.dmg,null,t.src);if(t.chill)addPSt('chill',t.chill);else addPSt('burn',3);log(t.chill?'냉기 폭발에 휩쓸렸다':'화염진에 휩싸였다','warn');}}tele=[];}
function enemyPhase(){bfs();
 for(const e of enemies){if(dead)break;if(e.dead)continue;const s=e.st;
  if(s.burn>0){dmgEnemy(e,s.burn*(1+.2*rt('fire'))*(hasM('fire')?1.5:1),STC.burn);s.burn--;}if(e.dead)continue;
  if(s.poison>0){dmgEnemy(e,s.poison*(1+.2*rt('venom')),STC.poison);if(!hasM('venom')&&++s.pT>=(rt('venom')>=2?5:3)){s.pT=0;s.poison--;}}
  if(u('neuro')&&s.poison>=6&&!e.dead&&Math.random()<.15*u('neuro')&&stunE(e,1))ft(e.x,e.y,'마비','#7be36a');if(e.dead)continue;
  if(hasTr(e,'regen')&&e.hp<e.maxHp&&!e.dormant)e.hp=Math.min(e.maxHp,e.hp+Math.ceil(e.maxHp*.06));
  if(s.shock>0)s.shock--;
  if(s.chill>0&&++s.cT>=2){s.cT=0;s.chill--;}
  if(s.simm>0)s.simm--;
  if(s.stun>0){s.stun--;continue;}
  if(s.frozen>0){s.frozen--;continue;}
  if(s.fimm>0)s.fimm--;
  act(e);
  if(s.bleed>0)s.bleed--;}
 enemies=enemies.filter(e=>!e.dead);}
function stepTo(e,nx,ny){const ox=e.x,oy=e.y;e.x=nx;e.y=ny;if(e.ai==='imp'&&walk(ox,oy)&&!haz.has(idx(ox,oy)))haz.set(idx(ox,oy),{type:'fire',life:3});if(e.st.bleed>0)dmgEnemy(e,e.st.bleed*2*(1+.2*rt('blood')),STC.bleed);}
const occ=(x,y,e)=>{if(x===P.x&&y===P.y)return true;if(enemyAt(x,y))return true;if(e&&e.ai==='phase')return!inb(x,y);if(!walk(x,y))return true;if(e&&!e.fly){if(trapAt(x,y))return true;const h=haz.get(idx(x,y));if(h&&h.type!=='frost')return true;}return false;};
function stepRandom(e){const opts=DIR4.map(([a,b])=>[e.x+a,e.y+b]).filter(([x,y])=>!occ(x,y,e));if(opts.length){const[x,y]=pick(opts);stepTo(e,x,y);}}
function stepToward(e){if(e.ai==='phase'){const opts=DIR4.map(([a,b])=>[e.x+a,e.y+b]).filter(([x,y])=>!occ(x,y,e)).sort((a,b)=>Math.abs(a[0]-P.x)+Math.abs(a[1]-P.y)-Math.abs(b[0]-P.x)-Math.abs(b[1]-P.y));if(opts.length&&Math.abs(opts[0][0]-P.x)+Math.abs(opts[0][1]-P.y)<Math.abs(e.x-P.x)+Math.abs(e.y-P.y))stepTo(e,...opts[0]);return;}
 const cd=walk(e.x,e.y)?dist[idx(e.x,e.y)]:9999;if(cd>=60){stepRandom(e);return;}let b=null,bd=cd;for(const[a,c]of DIR4){const x=e.x+a,y=e.y+c;if(occ(x,y,e))continue;const d=dist[idx(x,y)];if(d<bd){bd=d;b=[x,y];}}if(b)stepTo(e,b[0],b[1]);}
function stepAway(e){let b=null,bd=-1;for(const[a,c]of DIR4){const x=e.x+a,y=e.y+c;if(occ(x,y,e))continue;const d=Math.abs(x-P.x)+Math.abs(y-P.y);if(d>bd){bd=d;b=[x,y];}}if(b)stepTo(e,b[0],b[1]);}
function wake(e){if(!e.dormant)return;e.dormant=false;e.alert=true;ft(e.x,e.y,e.ai==='mimic'?'미믹!':'깨어났다!','#ff6a5a',true);sfx('trap');shake=Math.max(shake,.4);log(e.ai==='mimic'?'보물상자가 이빨을 드러냈다!':`${e.name}이(가) 움직이기 시작했다!`,'warn');}
function act(e){const d=Math.abs(e.x-P.x)+Math.abs(e.y-P.y),c=cheb(e.x,e.y,P.x,P.y),seenBy=vis[idx(e.x,e.y)];
 if(e.dormant){if((e.ai==='mimic'&&c<=1)||(e.ai==='statue'&&c<=2))wake(e);return;}
 if(!e.alert&&((seenBy&&d<=8)||d<=3)){e.alert=true;e.alertT=1.1;}
 if(e.boss)return bossAct(e,d);
 if(!e.alert){if(Math.random()<.3)stepRandom(e);return;}
 e.tc++;
 if(hasTr(e,'blink')&&e.tc%4===0&&d>2){const spots=[[1,0],[-1,0],[0,1],[0,-1]].map(([a,b])=>[P.x+a,P.y+b]).filter(([x,y])=>!occ(x,y,e));if(spots.length){const[x,y]=pick(spots);burst(e.x,e.y,'#b86cff',10,2);e.x=e.dx=x;e.y=e.dy=y;burst(x,y,'#b86cff',10,2);ft(x,y,'순간이동','#b86cff');return;}}
 switch(e.ai){
  case'bomb':if(e.fuse){e.fuse=0;ft(e.x,e.y,'펑!','#ff8a3a',true);e.hp=0;kill(e);return;}if(c<=1){e.fuse=1;ft(e.x,e.y,'치익…','#ffb040');sfx('trap');return;}break;
  case'thief':if(e.stolen.length){stepAway(e);stepAway(e);return;}if(d===1){e.lunge={dx:P.x-e.x,dy:P.y-e.y,t:0};const k=P.pot.hp>0?'hp':P.pot.mp>0?'mp':null;if(k){P.pot[k]--;e.stolen.push(k);ft(P.x,P.y,'물약 도난!','#ffd23a',true);log(`${e.name}이(가) ${k==='hp'?'회복약':'마나약'}을 훔쳐 달아난다!`,'warn');sfx('pick');return;}enemyMelee(e);return;}break;
  case'spear':if(e.charge){const hit=e.charge.some(([x,y])=>x===P.x&&y===P.y);e.lunge={dx:Math.sign(e.charge[0][0]-e.x),dy:Math.sign(e.charge[0][1]-e.y),t:0};if(hit){fxDelay=.08;const dl=hurtPlayer(enemyDmg(e,1.4),e);onEnemyHit(e,dl);fxDelay=0;}else ft(e.x,e.y,'빗나감','#c9c2d6');e.charge=null;return;}
   if((e.x===P.x||e.y===P.y)&&d<=2&&los(e.x,e.y,P.x,P.y)){const dx=Math.sign(P.x-e.x),dy=Math.sign(P.y-e.y);e.charge=[[e.x+dx,e.y+dy],[e.x+2*dx,e.y+2*dy]].filter(([x,y])=>walk(x,y));ft(e.x,e.y,'!','#ff6a5a',true);return;}break;
  case'healer':if(e.tc%3===0){const hurt=near(e.x,e.y,3,e).filter(t=>t.hp<t.maxHp&&!t.dormant);if(hurt.length){ring(e.x,e.y,3,'#7be36a');for(const t of hurt){const h=Math.ceil(t.maxHp*.25);t.hp=Math.min(t.maxHp,t.hp+h);ft(t.x,t.y,'+'+h,'#7be36a');}log(`${e.name}이(가) 주변 적을 치유했다`,'warn');sfx('poison');return;}}break;}
 const moves=(e.speed===2||hasTr(e,'swift'))?2:1;if(e.speed<1&&!hasTr(e,'swift')){e.acc=!e.acc;if(!e.acc)return;}
 for(let i=0;i<moves&&!e.dead;i++){const dd=Math.abs(e.x-P.x)+Math.abs(e.y-P.y);
  if(dd===1&&e.ai!=='bomb'){enemyMelee(e);return;}
  if(e.range&&dd<=e.range&&los(e.x,e.y,P.x,P.y)){enemyShoot(e);return;}
  if(e.erratic&&Math.random()<.35){stepRandom(e);continue;}
  stepToward(e);if(e.ai==='bomb'&&cheb(e.x,e.y,P.x,P.y)<=1){e.fuse=1;ft(e.x,e.y,'치익…','#ffb040');return;}}}
function enemyMelee(e,mul=1){e.lunge={dx:P.x-e.x,dy:P.y-e.y,t:0};fxDelay=.09;const dl=hurtPlayer(enemyDmg(e,mul),e);onEnemyHit(e,dl);fxDelay=0;}
function enemyShoot(e,mul=1){const ang=Math.atan2(P.y-e.y,P.x-e.x),dd=Math.hypot(P.x-e.x,P.y-e.y),draw=e.proj==='arrow'?.14:.08,dur=.07+dd*.04;
 e.anim={kind:e.proj==='arrow'?'bow':'cast',ang,t:0,dur:.3};proj(e.x,e.y,P.x,P.y,e.proj||'efire',dur,draw);fxDelay=draw+dur;const dl=hurtPlayer(enemyDmg(e,mul),e);onEnemyHit(e,dl);fxDelay=0;}

/* ================= 보스 2페이즈 ================= */
function bossPhase2(e){e.ph2=true;e.atk=Math.round(e.atk*(e.evo?1.15:1.1));const L=(CT.BOSS_P2||{})[e.spr]||{};
 shake=Math.max(shake,1.6);flash(L.c||'#ff3a2a',.55);ring(e.x,e.y,3,L.c||'#ff5a3a');burst(e.x,e.y,L.c||'#ff5a3a',50,6,1);sfx('boom');
 log(`${e.name} — 「${L.line||'...'}」`,'warn');if(e.kind==='king'&&e.evo)e.revives+=0;
 const el=$('bossP2');if(!el)return;const art=(CT.BOSS_P2_ART||[]).includes(e.spr)?AS(`assets/boss/${e.spr}_p2.webp`):(window.BOSSIMG||{})[e.spr]||'';
 $('p2Img').src=art;el.classList.toggle('raw',!(CT.BOSS_P2_ART||[]).includes(e.spr));el.style.setProperty('--c',L.c||'#ff3a2a');$('p2Name').textContent=e.name+(e.evo?' · 진화체':'');$('p2Line').textContent=L.line||'';$('p2Sub').textContent=e.evo?'2페이즈 — 패턴이 바뀐다':'2페이즈 — 공격이 거세진다';
 const wasOpen=modalOpen;modalOpen=true;el.classList.remove('on','out');void el.offsetWidth;el.classList.add('on');
 const done=()=>{if(!el.classList.contains('on'))return;clearTimeout(el._t);el.classList.add('out');setTimeout(()=>{el.classList.remove('on','out');if(!wasOpen){modalOpen=false;MK={};}updateUI&&updateUI();},260);};
 MK={enter:done,esc:done};el.onclick=done;el._t=setTimeout(done,1900);}
function bossAct(e,d){if(!e.alert)return;e.tc++;const live=enemies.filter(x=>!x.dead).length;
 switch(e.kind){
  case'lord':
   if(e.tc%(e.ph2?3:4)===0&&d<=8){const cs=[[P.x,P.y]];if(e.evo){const os=[[3,0],[-3,0],[0,3],[0,-3]].sort(()=>Math.random()-.5);cs.push([P.x+os[0][0],P.y+os[0][1]]);if(e.ph2)cs.push([P.x+os[1][0],P.y+os[1][1]]);}for(const[cx,cy]of cs)for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(walk(cx+a,cy+b)&&!tele.some(t=>t.x===cx+a&&t.y===cy+b))tele.push({x:cx+a,y:cy+b,dmg:Math.round(e.atk*1.6),src:'화염진'});log(e.evo?'화염왕이 두 곳에 화염진을 그린다 — 피하라!':'군주가 발밑에 화염진을 그린다 — 피하라!','warn');e.anim={kind:'cast',ang:0,t:0,dur:.4};return;}
   if(e.tc%6===3&&live<12){let n=0;for(let i=0;i<2;i++)if(spawnNear(pick(e.ph2&&e.evo?['imp','imp','skel']:['skel','archer']),e.x,e.y,{summoned:true}))n++;if(n){log('군주가 망자를 불러냈다','warn');return;}}break;
  case'queen':
   if(e.tc%4===0&&d<=8){let n=0;if(e.ph2&&e.evo)for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++){const x=P.x+a,y=P.y+b;if(walk(x,y)&&Math.random()<.35&&!haz.has(idx(x,y)))haz.set(idx(x,y),{type:'gas',life:5});}
   for(let i=0;i<30&&n<(e.evo?(e.ph2?8:5):3);i++){const x=P.x+ri(-2,2),y=P.y+ri(-2,2);if(walk(x,y)&&!(x===P.x&&y===P.y)&&!trapAt(x,y)&&!enemyAt(x,y)){traps.push({x,y,type:'web',hidden:false,cd:0,hot:false,fx:0});n++;}}log('여왕이 거미줄을 뿌렸다','warn');e.anim={kind:'cast',ang:0,t:0,dur:.4};return;}
   if(e.tc%5===2&&live<12){for(let i=0;i<(e.evo?(e.ph2?4:3):2);i++)spawnNear('spider',e.x,e.y,{summoned:true});log('새끼 거미들이 쏟아져 나온다','warn');return;}break;
  case'giant':
   e.acc=!e.acc;if(!e.acc&&d>1&&!(e.ph2&&e.evo))return;
   if(e.tc%(e.ph2&&e.evo?2:3)===0){const rr=e.evo?3:2;for(let a=-rr;a<=rr;a++)for(let b=-rr;b<=rr;b++)if(walk(e.x+a,e.y+b)&&!(a===0&&b===0))tele.push({x:e.x+a,y:e.y+b,dmg:Math.round(e.atk*1.4),chill:2,src:'냉기 폭발'});log(e.evo?'거신이 냉기를 모은다 — 3칸 밖으로 피하라!':'거인이 냉기를 모은다 — 2칸 밖으로 피하라!','warn');e.anim={kind:'cast',ang:0,t:0,dur:.4};return;}break;
  case'king':
   if(e.tc%5===0&&live<14){for(let i=0;i<(e.evo?(e.ph2?6:4):3);i++)spawnNear(pick(['skel','archer','spear']),e.x,e.y,{summoned:true});log('해골 왕이 군단을 불러낸다','warn');e.anim={kind:'cast',ang:0,t:0,dur:.4};return;}break;}
 if(d===1){enemyMelee(e,1.2);return;}
 if(e.range&&d<=e.range&&los(e.x,e.y,P.x,P.y)&&Math.random()<.6){enemyShoot(e);return;}
 stepToward(e);}


/* ================= 피해 범위 · 수치 미리보기 ================= */
const DV=()=>CT.DMG_VAR??.15;
const dmgRoll=()=>1-DV()+Math.random()*2*DV();
const rng=v=>{const a=Math.max(1,Math.round(v*(1-DV()))),b=Math.max(1,Math.round(v*(1+DV())));return a===b?`${a}`:`${a}~${b}`;};
const SKDM={fireball:(l,a)=>8+3*l+a*.6,whirl:(l,a)=>a*(1+.25*l),nova:(l,a)=>4+2*l,chain:(l,a)=>6+3*l+a*.5,dash:(l,a)=>a*(1+.3*l),meteor:(l,a)=>25+10*l+a,steam:(l,a)=>12+5*l,plasma:(l,a)=>14+6*l+a*.8,thunderspin:(l,a)=>a*(1.2+.3*l),icecage:(l,a)=>6+3*l,bladestorm:(l,a)=>a*(.6+.2*l),cataclysm:(l,a)=>20+8*l+a,quake:(l,a)=>a*(.9+.2*l),gust:(l,a)=>6+3*l+a*.4,cyclone:(l,a)=>a*(.9+.25*l),smite:(l,a)=>10+4*l+a*.7,bloodrite:(l,a)=>a*(.8+.2*l),voidrift:(l,a)=>18+7*l+a,chaosbolt:(l,a)=>8+3*l+a*.5};
function skRange(id,l){const f=SKDM[id]||(AWK[id]&&AWK[id].dm);if(!f||!P)return'';const prev=castingId,pc=P.combo;castingId=id;P.combo=0;const v=f(l,S().atk)*spellMul();castingId=prev;P.combo=pc;return rng(v);}
const STATK=[['atk','공격력',v=>v],['def','방어력',v=>v],['maxHp','최대 HP',v=>v],['maxMp','최대 MP',v=>v],['crit','치명',v=>Math.round(v*100)+'%'],['evade','회피',v=>Math.round(v*100)+'%'],['leech','흡혈',v=>Math.round(v*100)+'%'],['critM','치명 피해',v=>'×'+v.toFixed(1)]];
function cardPreview(id){if(!P)return'';const c=CARDS[id],cur=P.ups[id]||0,a=S();P.ups[id]=cur+1;recalcRes();const b=S();const rNext=c.skill?skRange(id,cur+1):'';if(cur)P.ups[id]=cur;else delete P.ups[id];recalcRes();const rNow=c.skill&&cur?skRange(id,cur):'';
 const out=[];if(rNext)out.push(`<span class="dmg">피해 ${rNow?`${rNow} <i>→</i> `:''}<b>${rNext}</b></span>`);
 for(const[k,n,f]of STATK){if(Math.abs(b[k]-a[k])>1e-9)out.push(`<span>${n} ${f(a[k])} <i>→</i> <b>${f(b[k])}</b></span>`);}
 return out.length?`<div class="dif">${out.join('')}</div>`:'';}
let lastSt=null;const stFlash={};
/* ================= 카드 ================= */
const LOCKED_CARDS=new Set(CT.SHOP_CARDS?CT.SHOP_CARDS.map(x=>x.id):[]);
const cardAvail=id=>!LOCKED_CARDS.has(id)||!!(META.shop&&META.shop['card_'+id]);
function pool(onlySkills){const out=[];for(const id in CARDS){const c=CARDS[id],cur=P.ups[id]||0;if(cur>=c.max)continue;if(c.req&&!c.req())continue;if(c.skill&&!c.combo&&!cur&&P.skills.length>=SLOTS)continue;if(c.hs&&!(P.hid&&P.hid[c.hs]))continue;if(!cardAvail(id))continue;
  if(onlySkills&&(!c.skill||c.combo||cur||c.r>1))continue;let w=c.c==='synergy'?1.8:c.c==='combo'?3:1;if(c.skill&&cur)w*=1.25;{const ss=CARD_SCH[id]||[];const best=ss.length?Math.max(...ss.map(rc)):0;if(best>0)w*=1.2+.12*Math.min(best,10);if(c.hs)w*=1.6;if(P.bless&&ss.some(x=>P.bless.includes(x)))w*=1.3;}out.push({id,w,r:c.r});}return out;}
function roll(n,onlySkills,lucky){const p=pool(onlySkills),res=[];const rw=onlySkills?[3,2,0,0]:rarWeights().map((w,i)=>lucky&&i>=1?w*(1+.6*lucky):w);
 while(res.length<n&&p.length){const tier=wpick(rw);let cand=p.filter(x=>x.r===tier);for(let d=1;!cand.length&&d<4;d++){cand=p.filter(x=>x.r===tier-d);if(!cand.length)cand=p.filter(x=>x.r===tier+d);}
  const c=cand[wpick(cand.map(x=>x.w))];res.push(c.id);p.splice(p.indexOf(c),1);}return res;}
function schTags(id){const ss=CARD_SCH[id]||[];if(!ss.length)return'';return`<div class="schs">${ss.map(sc=>{const n=rc(sc),up=tierOf(n+1)>tierOf(n);return`<span class="sch${up?' up':''}" style="--c:${SCH[sc].c}">${emb(sc,"schi")}${esc(SCH[sc].n)} ${n}→${n+1}${up?` · 공명 ${CT.TIER_NAME[tierOf(n+1)]}`:''}</span>`;}).join('')}</div>`;}
function bindPicks(fn){const bs=[...$('mbox').querySelectorAll('.pick')];bs.forEach(b=>b.onclick=()=>{if(isMobile()&&bs.length>1){if(!b.classList.contains('ex')){bs.forEach(o=>o.classList.remove('ex'));b.classList.add('ex');b._t=performance.now();b.scrollIntoView({block:'nearest',behavior:'smooth'});return;}if(performance.now()-(b._t||0)<280)return;}fn(b.dataset.id);});if(isMobile()&&bs.length>1)$('mbox').querySelector('.cards').classList.add('cmp');}
function cardMob(id,c,cur){const lv=c.skill?(cur?`Lv ${cur} → <b>${cur+1}</b>`:'<b>새로 배움</b>'):(cur?`×${cur} → <b>×${cur+1}</b>`:'<b>×1</b>');
 const rng=c.skill?skRange(id,cur+1):'',pv=cardPreview(id).replace(/<span class="dmg">.*?<\/span>/,'');
 return`<button class="pick mk r${c.r}" data-id="${id}" style="--rc:${RAR[c.r].c}"><div class="mh">${glyph(id)}<div class="mt"><div class="nm">${esc(c.n)}</div><div class="mm"><span class="rar">${RAR[c.r].n}</span><span class="cat">${CATN[c.c]}</span><span class="lv">${lv}</span></div></div>${rng?`<div class="mv"><small>피해</small><b>${rng}</b></div>`:''}</div>${schTags(id)}${pv.replace('class="dif"','class="dif mdf"')}<div class="ds">${esc(c.d(cur+1))}</div>${c.combo?`<div class="req">연계: ${SK[id].req.map(x=>esc(SK[x].n)).join(' + ')}</div>`:''}<span class="mhint">자세히</span></button>`;}
function cardHTML(id,i){const c=CARDS[id],cur=P.ups[id]||0;
 if(isMobile())return cardMob(id,c,cur);
 return`<button class="pick r${c.r}" data-id="${id}">${i!=null?`<kbd>${i+1}</kbd>`:''}<div class="top">${glyph(id)}<span class="rar">${RAR[c.r].n}</span><span class="cat">${CATN[c.c]}</span></div>${schTags(id)}<div class="nm">${esc(c.n)}</div><div class="lv">${c.skill?(cur?`Lv ${cur} → <b>Lv ${cur+1}</b>`:'<b>새로 배움</b>'):(cur?`×${cur} → <b>×${cur+1}</b>`:'<b>×1</b>')}</div><div class="ds">${esc(c.d(cur+1))}</div>${cardPreview(id)}${c.combo?`<div class="req">연계: ${SK[id].req.map(x=>esc(SK[x].n)).join(' + ')}</div>`:''}</button>`;}
function openModal(html,mk,opt){modalOpen=true;$('mbox').innerHTML=(opt&&opt.back&&mk&&mk.esc?`<button class="mback" id="mBack">← 뒤로 <kbd>Esc</kbd></button>`:'')+html;$('modal').classList.add('on');MK=mk||{};hideTip();$('side').classList.remove('open');;const mb=$('mBack');if(mb)mb.onclick=()=>MK.esc&&MK.esc();}
function closeModal(){$('modal').classList.remove('on');modalOpen=false;MK={};curOpen=null;updateUI();saveGame();setTimeout(openNext,140);}
function openNext(){if(modalOpen||dead||!pending.length)return;const p=pending.shift();curOpen=p;
 if(typeof p==='string')showChoice(p);
 else if(p.t==='combo'){if(P.ups[p.id])openNext();else showCombo(p.id);}
 else if(p.t==='promo'){showPromo(p);}
 else if(p.t==='bless'){showBless();}
 else if(p.t==='wpick'){showWpick();}
 else if(p.t==='weapon'){if(items.includes(p.it)&&p.it.x===P.x&&p.it.y===P.y)showWeapon(p.it);else openNext();}}
function showChoice(src,keep){let ids=src==='start'?roll(META.perks.deep10?4:3,true):roll(3,false,src==='chest'?P.chestLuck:0);if(!ids.length){openNext();return;}
 if(src==='level'&&P.lucky){const leg=pool(false).filter(x=>x.r===3&&!ids.includes(x.id));if(leg.length){ids[0]=pick(leg).id;P.lucky=0;}}
 const bst=Math.max(...ids.map(i=>CARDS[i].r));sfx(bst>=1?'r'+bst:'card');
 const title=src==='start'?'시작 스킬':src==='level'?`레벨 ${P.lv}`:'보물상자';
 const rr=P.rerolls>0?`<button class="btn" id="rerollC">다시 뽑기 · ${P.rerolls}회 (R)</button>`:'';
 openModal(`<h2>${title}</h2><div class="cards">${ids.map((id,i)=>cardHTML(id,i)).join('')}</div><div class="mrow">${rr}${src==='start'?'':'<button class="btn" id="skipC">건너뛰기 · HP 20% (Esc)</button>'}</div>`,
  {num:ids.map(id=>()=>takeCard(id)),esc:src==='start'?null:()=>{healP(Math.round(S().maxHp*.2));closeModal();},r:P.rerolls>0?()=>{P.rerolls--;sfx('card');showChoice(src);}:null});
 bindPicks(takeCard);
 const sk=$('skipC');if(sk)sk.onclick=MK.esc;const rb=$('rerollC');if(rb)rb.onclick=MK.r;}
function showWpick(){const types=Object.keys(WT),r=META.perks.smith?1:0;
 openModal(`<h2>무기 선택</h2><div class="wpk">${types.map((t,i)=>`<button class="wp" data-t="${t}"><kbd>${i+1}</kbd><img src="${wIcon(t)}" alt=""><b>${esc(WT[t].n)}</b><small>${esc(WT[t].d)}</small></button>`).join('')}</div><div class="mrow"><button class="btn" id="wpSkip">검 유지 (Esc)</button></div>`,
  {num:types.map(t=>()=>pickW(t)),esc:()=>closeModal()});
 const pickW=t=>{P.weapon=makeWeapon(t,r,true);log(`${P.weapon.name} 장착`,'good');closeModal();};
 $('mbox').querySelectorAll('.wp').forEach(b=>b.onclick=()=>pickW(b.dataset.t));$('wpSkip').onclick=()=>closeModal();}
function showBless(){const L=id=>META.shop[id]||0,own=(CT.SHOP||[]).filter(x=>x.cat==='bless'&&L(x.id)),slots=perkCount()>=7?2:1;const sel=new Set();
 const draw=()=>{openModal(`<h2>가호 선택</h2><p class="sub">${slots}개 장착 · 시작 카드 1장 + 그 계열 카드 등장 증가</p><div class="bless">${own.map((b,i)=>`<button class="bl${sel.has(b.s)?' on':''}" data-s="${b.s}" style="--c:${SCH[b.s].c}">${emb(b.s,'ble')}<b>${esc(SCH[b.s].n)}의 가호</b><small>${esc(CARDS[b.card].n)}</small><kbd>${i+1}</kbd></button>`).join('')}</div><div class="mrow"><button class="btn" id="blSkip">가호 없이 (Esc)</button><button class="btn pri" id="blGo">${sel.size?'장착':'선택하세요'} (Enter)</button></div>`,
   {num:own.map(b=>()=>toggle(b.s)),esc:()=>done([]),enter:()=>done([...sel])});
  $('mbox').querySelectorAll('.bl').forEach(el=>el.onclick=()=>toggle(el.dataset.s));$('blSkip').onclick=()=>done([]);$('blGo').onclick=()=>done([...sel]);};
 const toggle=sc=>{if(sel.has(sc))sel.delete(sc);else{if(sel.size>=slots)sel.delete([...sel][0]);sel.add(sc);}draw();};
 const done=list=>{P.bless=list;for(const sc of list){const b=own.find(x=>x.s===sc);P.ups[b.card]=(P.ups[b.card]||0)+1;if(b.card==='vit')P.hp+=15;log(`${SCH[sc].n}의 가호 — ${CARDS[b.card].n}`,'gold');}checkJobs(true);closeModal();};
 draw();}
function showCombo(id){const s=SK[id];sfx('r3');flash('#ffd36a',.3);
 openModal(`<h2 class="gold">연계 스킬 해금!</h2><p class="sub">${s.req.map(x=>esc(SK[x].n)).join(' + ')}</p><div class="cards one">${cardHTML(id,0)}</div><div class="mrow"><button class="btn" id="laterC">나중에 (Esc)</button><button class="btn pri" id="takeC">배우기 (Enter)</button></div>`,
  {enter:()=>takeCard(id),num:[()=>takeCard(id)],esc:()=>closeModal()});
 $('mbox').querySelector('.pick').onclick=()=>takeCard(id);$('takeC').onclick=MK.enter;$('laterC').onclick=MK.esc;}
function takeCard(id){const c=CARDS[id];if(c.skill&&!P.skills.includes(id)&&P.skills.length>=SLOTS){showReplace(id);return;}applyCard(id);}
function showReplace(id){openModal(`<h2>스킬 칸이 가득 찼습니다</h2><p class="sub"><b>${esc(SK[id].n)}</b>을(를) 배우려면 교체할 스킬을 고르세요. 교체한 스킬은 레벨이 사라집니다.</p><div class="rlist">${P.skills.map((s,i)=>`<button class="pick r${SK[s].r}" data-s="${s}"><kbd>${i+1}</kbd><div class="top">${glyph(s)}<span class="rar">${RAR[SK[s].r].n}</span></div><div class="nm">${esc(SK[s].n)}</div><div class="lv">Lv ${P.ups[s]}</div></button>`).join('')}</div><div class="mrow"><button class="btn" id="cancelR">배우지 않기 (Esc)</button></div>`,
  {num:P.skills.map(s=>()=>doReplace(s,id)),esc:()=>closeModal()});
 $('mbox').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>doReplace(b.dataset.s,id));$('cancelR').onclick=MK.esc;}
function doReplace(old,id){P.skills.splice(P.skills.indexOf(old),1);delete P.ups[old];recalcRes();delete P.cds[old];if(P.lastSkill===old)P.lastSkill=null;log(`${SK[old].n}을(를) 잊었다`,'dim');applyCard(id);}
function applyCard(id){const c=CARDS[id];P.ups[id]=(P.ups[id]||0)+1;
 if(c.skill&&!P.skills.includes(id))P.skills.push(id);
 if(id==='vit')P.hp+=15;if(id==='titan')P.hp+=30;if(id==='mind')P.mp+=10;if(id==='tremor')P.hp+=8;checkJobs();
 log(`${c.n} ${c.skill?'Lv '+P.ups[id]:'×'+P.ups[id]}`,c.r>=2?'gold':'good');sfx(c.r>=1?'r'+c.r:'card');
 for(const k of COMBOS){if(!P.notified[k]&&!P.ups[k]&&cardAvail(k)&&SK[k].req.every(x=>P.skills.includes(x))){P.notified[k]=true;pending.unshift({t:'combo',id:k});log(`연계 스킬 해금: ${SK[k].n}`,'gold');banner('연계 해금',SK[k].n,'#ffb43a');}}
 closeModal();}
function showWeapon(it){const cur=P.weapon,nw=it.w,diff=nw.atk-cur.atk;sfx(nw.r>=1?'r'+nw.r:'pick');
 const card=(w,label,isNew)=>`<div class="wcard r${w.r}${isNew?' new':''}"><div class="k">${label}</div><div class="h"><img src="${wIcon(w.type)}" alt=""><div><div class="nm">${esc(w.name)}</div><div class="k">${RAR[w.r].n} · ${WT[w.type].n}</div></div></div><ul>${wLines(w).map((s,i)=>`<li>${esc(s)}${i===0&&isNew?` <span class="${diff>=0?'up':'dn'}">${diff>=0?'▲':'▼'}${Math.abs(diff)}</span>`:''}</li>`).join('')}${w.spec?`<li class="sp">★ ${esc(SPEC[w.spec])}</li>`:''}</ul></div>`;
 openModal(`<h2${nw.r===3?' class="gold"':''}>무기 발견</h2><div class="cmp">${card(cur,'지금 무기',false)}${card(nw,'발견한 무기',true)}</div><div class="mrow"><button class="btn" id="leaveW">두고 가기 (Esc)</button><button class="btn pri" id="equipW">장착 (Enter)</button></div>`,
  {enter:()=>{it.w=cur;P.weapon=nw;if(nw.r===3)earnPerk('smith');P.hp=Math.min(P.hp,S().maxHp);log(`${nw.name} 장착`,nw.r>=2?'gold':'good');sfx('equip');burst(P.x,P.y,RAR[nw.r].c,16,3,1);closeModal();},esc:()=>closeModal()});
 $('equipW').onclick=MK.enter;$('leaveW').onclick=MK.esc;}

/* ================= 안내 ================= */
function helpMobile(){const d=document.createElement('div');d.innerHTML=HELP_HTML();d.querySelector('.keys').outerHTML='';let h=`<details class="hacc" open><summary>터치 조작</summary>${TOUCH_HELP}</details>`;
 d.querySelectorAll('.hsec').forEach(sec=>{let body='',n=sec.nextElementSibling;while(n&&!n.classList.contains('hsec')){body+=n.outerHTML;n=n.nextElementSibling;}h+=`<details class="hacc"><summary>${sec.innerHTML}</summary>${body}</details>`;});return h;}
const TOUCH_HELP=`<div class="tkeys"><div><b>화면 탭</b><span>옆 칸은 이동·공격, 먼 칸은 그곳까지 자동 이동(적이 보이면 멈춤)</span></div><div><b>길게 누르기</b><span>적·칸·스킬·카드 정보 보기</span></div><div><b>방향키</b><span>한 칸 이동 · 적 쪽이면 근접 공격. 설정에서 숨길 수 있음</span></div><div><b>스킬 칸</b><span>가장 가까운 적에게 자동 조준</span></div><div><b>대기·탐색</b><span>한 걸음 쉬고 주변 2칸 함정 탐색</span></div><div><b>자동 탐색</b><span>안 가본 곳으로 이동, 적이 보이면 멈춤</span></div><div><b>빌드·정보</b><span>능력치 · 장비 · 계열 공명 · 기록</span></div><div><b>≡ 메뉴</b><span>설정 · 설명집 · 도감 · 메인 화면</span></div></div>`;
const HELP_HTML=()=>`<div class="keys"><kbd>방향키 / WASD</kbd><span>이동 · 적 쪽으로 이동하면 근접 공격 (모바일: 방향키 버튼, 화면 탭)</span><kbd>1 – 6</kbd><span>스킬 · 가장 가까운 적 자동 조준</span><kbd>F</kbd><span>사격 · 활·지팡이 장착 시</span><kbd>Space</kbd><span>대기 + 주변 2칸 함정 탐색</span><kbd>X · 먼 칸 탭</kbd><span>자동 탐색 · 그 칸까지 자동 이동 (적이 보이면 멈춤)</span><kbd>7</kbd><span>각성 스킬 (주 계열 III단계)</span><kbd>R</kbd><span>카드 다시 뽑기 (상점 강화)</span><kbd>C</kbd><span>도감</span><kbd>M</kbd><span>전체 소리 켬/끔 (음량은 상단 「설정」)</span><kbd>Q / E · Enter</kbd><span>회복약 / 마나약 · 계단 내려가기</span></div>
<div class="hsec">계열 공명 · 직업</div><div class="legend wide"><div><span>카드마다 계열이 있습니다. 같은 계열을 <b>2·4·7·10장</b> 모으면 공명 I~IV단계</span></div><div><span>단계마다 계열 효과 2종 + 그 계열 스킬 위력 +12%</span></div><div><span>가장 깊은 계열이 직업이 되고, 단계가 오르면 승급 (최대 HP +6)</span></div><div><span>IV단계 = 마스터 고유 효과. 특정 계열 조합은 <b>히든 직업</b>, 조건을 채우면 <b>히든 계열</b></span></div></div><div class="hsec">회복 규칙</div><div class="legend"><div>재생 카드는 <b>전투 중</b>에만, 층마다 정해진 양까지만 회복</div><div>MP 자연 회복도 층마다 최대 MP의 120%까지</div><div>보호막은 최대 HP의 60%까지, 매 걸음 8%씩 줄어듦</div><div>빙결·기절 후 3걸음 면역 — 무한 빙결 불가</div></div>
<div class="hsec">상태이상 · 원소 반응</div><div class="legend">${Object.keys(STC).map(k=>`<div><span class="dot" style="background:${STC[k]}"></span><span><b>${STN[k]}</b> ${{burn:'매 걸음 스택만큼 피해',poison:'매 걸음 스택만큼, 천천히 감소',chill:'3스택이면 빙결',bleed:'움직일 때마다 피해',shock:'받는 피해 스택당 +8%'}[k]}</span></div>`).join('')}<div><b>증발</b>&nbsp;화상+냉기 → 큰 폭발</div><div><b>점화</b>&nbsp;독 3+에 화상 → 주변 폭발</div><div><b>초전도</b>&nbsp;빙결에 감전 → 빙결 연장</div><div><b>부식</b>&nbsp;독 3+에 감전 → 방어 -2</div><div><b>스킬 연계</b>&nbsp;다른 스킬을 2걸음 안에 이어 쓰면 단계당 +15%</div></div>
<div class="hsec">함정 · 지형</div><div class="legend">${Object.values(TRAPS).map(t=>`<div><b>${t.n}</b>&nbsp;${t.d}</div>`).join('')}${['lava','mire','frost'].map(k=>`<div><b>${HAZ[k].n}</b>&nbsp;${HAZ[k].d}</div>`).join('')}</div>
<div class="hsec">몬스터 특성</div><div class="legend">${Object.values(TR).map(t=>`<div><span class="dot" style="background:${t.c}"></span><b>${t.n}</b>&nbsp;${t.d}</div>`).join('')}</div>
<div class="hsec">만난 몬스터 ${seenFoes.size?'':'<small style="font-size:12px;color:var(--muted)">— 아직 없음</small>'}</div><div class="legend">${[...seenFoes].map(k=>{const b=k.startsWith('B:')?[...BOSSES,...BOSSES2].find(x=>'B:'+x.spr===k):null,d=b||EN[k];return d?`<div><img src="${sIcon(b?b.spr:k)}" alt=""><span><b>${esc(d.n)}</b>&nbsp;${esc(d.d)}</span></div>`:'';}).join('')}</div>`;

/* ================= 도감 (전체 화면) ================= */
let cxTab='school',cxSel='fire',cxBack=null,cxRAF=0,cxFocus=null,cxTier=0;
const FXP={fire:{c:['#ffb040','#ff6a2a','#ffd36a'],dir:-1,n:46,sz:3,sp:60},frost:{c:['#e8f8ff','#9fe6ff'],dir:1,n:40,sz:3,sp:28,sway:1},storm:{c:['#fff6a0','#ffe14d'],dir:0,n:18,sz:2,sp:0,bolt:1},venom:{c:['#9be36a','#c6ff5a'],dir:-1,n:30,sz:4,sp:26,bub:1},blood:{c:['#ff4d6a','#a01020'],dir:1,n:26,sz:3,sp:50},steel:{c:['#ffffff','#d8d2e6'],dir:0,n:10,sz:2,sp:0,glint:1},shadow:{c:['#9a6aff','#3a2060'],dir:-1,n:36,sz:6,sp:18,smoke:1},ward:{c:['#7cc7ff','#bfe6ff'],dir:0,n:0,ring:1},arcane:{c:['#c8a0ff','#8f6cff'],dir:-1,n:30,sz:2,sp:20,rune:1},light:{c:['#fff3c4','#ffe9a8'],dir:-1,n:34,sz:2,sp:22,rays:1},earth:{c:['#c8a46a','#7a5a3a'],dir:-1,n:16,sz:5,sp:14},wind:{c:['#bff7e4','#9ff0d0'],dir:0,n:30,sz:2,sp:0,swirl:1},void:{c:['#7a5cff','#d8c8ff'],dir:0,n:30,sz:2,sp:0,inward:1},chaos:{c:['#ff5ac8','#7a5cff','#ffd36a','#7cf0c0'],dir:-1,n:40,sz:3,sp:40}};
function cxFx(canvas,sc){cancelAnimationFrame(cxRAF);if(!canvas)return;const g=canvas.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1),P0=FXP[sc]||FXP.fire;const ps=[];let lt=performance.now(),T=0;
 const fit=()=>{canvas.width=Math.round(canvas.clientWidth*dpr);canvas.height=Math.round(canvas.clientHeight*dpr);};fit();
 const spawn=()=>{const W=canvas.width,H=canvas.height;const p={x:Math.random()*W,y:P0.dir<0?H+8:P0.dir>0?-8:Math.random()*H,l:0,m:2+Math.random()*3,c:P0.c[Math.floor(Math.random()*P0.c.length)],s:(P0.sz||2)*(.6+Math.random()*.8)*dpr,vx:(Math.random()-.5)*14*dpr,vy:P0.dir*(P0.sp||0)*(.6+Math.random()*.8)*dpr,a0:Math.random()*6.28};if(P0.inward){const a=Math.random()*6.28,r=Math.max(W,H)*.6;p.x=W/2+Math.cos(a)*r;p.y=H/2+Math.sin(a)*r;}ps.push(p);};
 const loop=now=>{if(!canvas.isConnected)return;cxRAF=requestAnimationFrame(loop);const dt=Math.min(.05,Math.max(0,(now-lt)/1000));lt=now;T+=dt;const W=canvas.width,H=canvas.height;if(canvas.width!==Math.round(canvas.clientWidth*dpr))fit();
  g.clearRect(0,0,W,H);g.globalCompositeOperation='lighter';
  if(P0.ring||P0.rune){const r=(Math.min(W,H)*.42)*(P0.rune?1:(1+.05*Math.sin(T*2)));g.save();g.translate(W/2,H*.55);g.rotate(P0.rune?T*.25:0);g.strokeStyle=P0.c[0];g.globalAlpha=.35+.15*Math.sin(T*2);g.lineWidth=2*dpr;g.beginPath();g.arc(0,0,r,0,6.283);g.stroke();if(P0.rune){g.beginPath();for(let i=0;i<7;i++){const a=i*6.283/7*3;g.lineTo(Math.cos(a)*r,Math.sin(a)*r);}g.closePath();g.stroke();}g.restore();}
  if(P0.rays){g.save();g.translate(W/2,H*.2);for(let i=0;i<9;i++){const a=-1.2+i*.3+Math.sin(T*.5)*.05;g.globalAlpha=.07+.05*Math.sin(T*1.5+i);g.fillStyle=P0.c[0];g.beginPath();g.moveTo(0,0);g.lineTo(Math.cos(a+1.57-.04)*H*1.5,Math.sin(a+1.57-.04)*H*1.5);g.lineTo(Math.cos(a+1.57+.04)*H*1.5,Math.sin(a+1.57+.04)*H*1.5);g.fill();}g.restore();}
  if(P0.bolt&&Math.random()<.04){g.globalAlpha=.8;g.strokeStyle=P0.c[0];g.lineWidth=2*dpr;g.beginPath();let x=Math.random()*W,y=0;g.moveTo(x,y);while(y<H){x+=(Math.random()-.5)*40*dpr;y+=20*dpr;g.lineTo(x,y);}g.stroke();g.globalAlpha=.12;g.fillStyle=P0.c[0];g.fillRect(0,0,W,H);}
  if(P0.glint){const x=((T*.35)%1.6-.3)*W;const gr=g.createLinearGradient(x-60*dpr,0,x+60*dpr,0);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(255,255,255,.16)');gr.addColorStop(1,'rgba(255,255,255,0)');g.globalAlpha=1;g.fillStyle=gr;g.fillRect(0,0,W,H);}
  while(ps.length<(P0.n||0)&&Math.random()<.5)spawn();
  for(let i=ps.length-1;i>=0;i--){const p=ps[i];p.l+=dt;if(P0.swirl){const a=p.a0+T*1.2;p.x=W/2+Math.cos(a+p.l)*W*.35*(1-p.l/p.m*.3);p.y=H*.55+Math.sin(a+p.l)*H*.28;}else if(P0.inward){p.x+=(W/2-p.x)*dt*.8;p.y+=(H*.55-p.y)*dt*.8;}else{p.x+=p.vx*dt+(P0.sway?Math.sin(p.l*2+i)*.6*dpr:0);p.y+=p.vy*dt;}
   if(p.l>p.m||p.y<-20||p.y>H+20){ps.splice(i,1);continue;}const a=Math.min(1,p.l*2)*(1-p.l/p.m);g.globalAlpha=a*(P0.smoke?.25:.85);g.fillStyle=p.c;
   if(P0.bub||P0.smoke){g.beginPath();g.arc(p.x,p.y,p.s*(P0.smoke?3:1),0,6.283);P0.bub?(g.strokeStyle=p.c,g.lineWidth=dpr,g.stroke()):g.fill();}else g.fillRect(Math.round(p.x),Math.round(p.y),Math.ceil(p.s),Math.ceil(p.s));}
  g.globalAlpha=1;g.globalCompositeOperation='source-over';};
 cxRAF=requestAnimationFrame(loop);}
const jobFound=(sc,t)=>!!META.found['job_'+sc+'_'+t];
const jobTopFound=sc=>{for(let t=4;t>=1;t--)if(jobFound(sc,t))return t;return 0;};
function portrait(sc,t,found){const art=jobArt(sc,4)&&t>=4?jobArt(sc,4):(t>=1?jobArt(sc,t):null);const src=art||AS('assets/hero/hero.webp');
 return found?`<div class="cpt on" style="--c:${SCH[sc].c}"><canvas class="cfx"></canvas><img src="${src}" alt=""></div>`:`<div class="cpt sil" style="--c:${SCH[sc].c}"><img src="${src}" alt=""><div class="cq">?</div></div>`;}
function showCodex(back){cxBack=back||null;cxFocus=null;hideTip();if(modalOpen&&!$('codexScr').classList.contains('on')){$('modal').classList.remove('on');}modalOpen=true;SHEET.cx=false;MK={esc:()=>{if(sheetClose('cx'))return;if(cxFocus){cxFocus=null;cxTier=0;renderCodex();}else closeCodex();}};$('codexScr').classList.add('on');renderCodex();}
function closeCodex(){cancelAnimationFrame(cxRAF);$('codexScr').classList.remove('on');modalOpen=false;MK={};if(cxBack)setTimeout(cxBack,60);else if(P&&!dead)updateUI();}
function cxPct(a,b){return`<span class="cxp"><i style="width:${b?Math.round(100*a/b):0}%"></i></span><b>${a}/${b}</b>`;}
function renderCodex(){const TN=CT.TIER_NAME;const tabs=isMobile()?[['school','계열'],['hidden','히든'],['perk','특전'],['mon','몬스터'],['rec','기록']]:[['school','계열 · 직업'],['hidden','히든 직업'],['perk','특전'],['mon','몬스터'],['rec','기록']];
 const jobsAll=SCHK.length*4,jobsF=SCHK.reduce((n,k)=>n+[1,2,3,4].filter(t=>jobFound(k,t)).length,0),hjF=HJ.filter(h=>META.found['hj_'+h.id]).length,pkF=perkCount(),pkN=(CT.PERKS||[]).length;
 const MON=Object.keys(EN).map(k=>({k,n:EN[k].n,d:EN[k].d,img:sIcon(k),found:!!META.found['mon_'+k]})),BS=[...BOSSES,...BOSSES2].map(b=>({k:'B:'+b.spr,spr:b.spr,n:b.n,d:b.d,evo:b.evo,found:!!META.found['mon_B:'+b.spr]||!!META.found['boss_'+b.spr]}));const monF=MON.filter(m=>m.found).length+BS.filter(b=>b.found).length,monN=MON.length+BS.length;
 $('cxTabs').innerHTML=tabs.map(([k,n])=>`<button class="${cxTab===k?'on':''}" data-t="${k}">${n}</button>`).join('');
 $('cxProg').innerHTML={school:`직업 발견 ${cxPct(jobsF,jobsAll)}`,hidden:`히든 직업 ${cxPct(hjF,HJ.length)}`,perk:`특전 ${cxPct(pkF,pkN)}`,mon:`몬스터 ${cxPct(monF,monN)}`,rec:`도전 <b>${META.runs||0}</b>회 · 최고 <b>${best?'B'+best:'—'}</b>`}[cxTab];
 let h='',det='';
 if(cxTab==='school'){const CXc=430,CYc=400,R=262;let svg=`<circle cx="${CXc}" cy="${CYc}" r="${R}" fill="none" stroke="#c9a25c" stroke-opacity=".16"/><circle cx="${CXc}" cy="${CYc}" r="${R+86}" fill="none" stroke="#c9a25c" stroke-opacity=".07" stroke-dasharray="2 6"/>`;let nodes='';
  const main=SCHK.filter(k=>!SCH[k].hidden),hid=SCHK.filter(k=>SCH[k].hidden);
  main.forEach((k,i)=>{const a=(-90+i*30)*Math.PI/180,x=CXc+R*Math.cos(a),y=CYc+R*Math.sin(a),t=jobTopFound(k),live=P&&!dead?rt(k):0;svg+=`<line class="${cxFocus&&cxFocus!==k?'off':''}" x1="${CXc}" y1="${CYc}" x2="${x.toFixed(0)}" y2="${y.toFixed(0)}" stroke="${t?SCH[k].c:'#5a4030'}" stroke-opacity="${t?.6:.3}" stroke-width="${k===cxSel?2.4:1.2}"${t?'':' stroke-dasharray="4 6"'}/>`;
   nodes+=`<button class="cxn${k===cxSel?' sel':''}${t?'':' dim'}${cxFocus&&cxFocus!==k?' off':''}" data-k="${k}" style="left:${(x-46).toFixed(0)}px;top:${(y-46).toFixed(0)}px;--c:${SCH[k].c}">${emb(k,'cxe')}<b>${esc(SCH[k].n)}</b><span class="pips">${[1,2,3,4].map(j=>`<i class="${jobFound(k,j)?'on':''}${live>=j?' live':''}"></i>`).join('')}</span></button>`;});
  let zpts=null;if(cxFocus&&main.includes(cxFocus)){const i=main.indexOf(cxFocus),a=(-90+i*30)*Math.PI/180,sx=CXc+R*Math.cos(a),sy=CYc+R*Math.sin(a);zpts=[[sx,sy]];
   [1,2,3,4].forEach((t,j)=>{const b=a+(-63+j*42)*Math.PI/180,jx=sx+128*Math.cos(b),jy=sy+128*Math.sin(b),f=jobFound(cxFocus,t),live=P&&!dead&&rt(cxFocus)>=t;zpts.push([jx,jy]);
    svg+=`<line class="jl" x1="${sx.toFixed(0)}" y1="${sy.toFixed(0)}" x2="${jx.toFixed(0)}" y2="${jy.toFixed(0)}" stroke="${f?SCH[cxFocus].c:'#6b4a2a'}" stroke-width="${f?2:1.2}"${f?'':' stroke-dasharray="3 5"'}/>`;
    nodes+=`<button class="cxj${f?' on':''}${live?' live':''}${cxTier===t?' sel':''}" data-tier="${t}" style="left:${(jx-30).toFixed(0)}px;top:${(jy-30).toFixed(0)}px;--c:${SCH[cxFocus].c}"><img src="${AS('assets/emblem/frame.webp')}" alt=""><em>${TN[t]}</em><b>${f?esc(SCH[cxFocus].job[t-1]):'???'}</b></button>`;});}
  hid.forEach((k,i)=>{const x=CXc+(i?1:-1)*330,y=CYc-300,f=META.found['sch_'+k];nodes+=`<button class="cxn hid${k===cxSel?' sel':''}${f?'':' lock'}${cxFocus&&cxFocus!==k?' off':''}" data-k="${k}" style="left:${x-40}px;top:${y-40}px;--c:${SCH[k].c}">${f?emb(k,'cxe'):`<img class="cxe" src="${AS('assets/emblem/frame.webp')}" alt=""><em>?</em>`}<b>${f?esc(SCH[k].n):'???'}</b></button>`;svg+=`<line x1="${CXc}" y1="${CYc}" x2="${x}" y2="${y}" stroke="#6b4a2a" stroke-opacity=".4" stroke-dasharray="2 7"/>`;});
  for(const hj of HJ){if(!META.found['hj_'+hj.id])continue;const ks=Object.keys(hj.need).filter(k=>main.includes(k));for(let i=1;i<ks.length;i++){const a1=(-90+main.indexOf(ks[i-1])*30)*Math.PI/180,a2=(-90+main.indexOf(ks[i])*30)*Math.PI/180;svg+=`<path d="M${(CXc+(R+52)*Math.cos(a1)).toFixed(0)},${(CYc+(R+52)*Math.sin(a1)).toFixed(0)} Q${CXc},${CYc} ${(CXc+(R+52)*Math.cos(a2)).toFixed(0)},${(CYc+(R+52)*Math.sin(a2)).toFixed(0)}" fill="none" stroke="#ffb43a" stroke-opacity=".5" stroke-dasharray="5 5"/>`;}}
  const ct=P&&!dead?jobName():'모험가',cp=P&&!dead?primary():null;
  nodes+=`<div class="cxc"><div class="cxcp"><img src="${AS('assets/hero/hero.webp')}" alt=""></div><img class="cxcf" src="${AS('assets/emblem/frame.webp')}" alt=""><b>${esc(ct)}</b><span>${cp?esc(SCH[cp].n)+' '+TN[rt(cp)]:'이번 도전 시작 전'}</span></div>`;
  const prevT=($('cxZoom')||{}).dataset?$('cxZoom').dataset.t:null;
  h=`<div class="cxsz" id="cxSz"><div class="cxmap" id="cxMap"><div id="cxZoom" class="zoomw${cxFocus?' foc':''}" data-t="${prevT||'translate(0px,0px) scale(1)'}"><svg width="860" height="800">${svg}</svg>${nodes}</div></div>${cxFocus?'<button class="zoomout" id="cxAll">⤢ 전체 보기</button>':'<div class="zoomhint">계열을 누르면 직업 가지가 펼쳐집니다</div>'}</div>`;
  h+=`<!--z:${zpts?zoomT(zpts,860,800,1.8):''}-->`;
  const sc=cxSel,S0=SCH[sc],found=sc&&(!S0.hidden||META.found['sch_'+sc]),top=cxTier&&jobFound(sc,cxTier)?cxTier:jobTopFound(sc);
  det=found?`<div class="lab2">${S0.hidden?'HIDDEN ':''}SCHOOL · ${esc(S0.n)}</div>${portrait(sc,top,top>0)}<div class="cdn"><div class="ttl2">${top?esc(S0.job[top-1]):'미발견'}</div><small>${esc(S0.d)}</small></div>
   <div class="ctree">${[1,2,3,4].map(t=>{const f=jobFound(sc,t),live=P&&!dead&&rt(sc)>=t;return`<div class="ctn${f?' done':''}${live?' live':''}"><div class="h"><b>${f?esc(S0.job[t-1]):'???'}</b><em>${TN[t]} · ${tiersArr()[t-1]}장</em></div><p>${t===1?esc(S0.res):t===2?'승급 보상: 계열 카드 1장 선택':t===3?`각성 스킬 「${f?esc(AWK[sc].n):'???'}」`:`마스터: ${f?esc(S0.master):'???'}`}</p></div>`;}).join('')}</div>
   ${S0.hidden?`<p class="sdr">해금 조건: ${esc(S0.unlock)}</p>`:''}`:`<div class="lab2">HIDDEN SCHOOL</div>${portrait('void',0,false)}<div class="cdn"><div class="ttl2">???</div><small>조건을 만족하면 열리는 숨겨진 계열</small></div>`;}
 else if(cxTab==='hidden'){h=`<div class="cxgrid">${HJ.map(hj=>{const f=META.found['hj_'+hj.id],ks=Object.keys(hj.need);return`<button class="cxcard${f?' on':''}${hj.id===cxSel?' sel':''}" data-k="${hj.id}">${portraitMini(ks[0],f)}<b>${f?esc(hj.n):'???'}</b><span>${ks.map(k=>f||META.found['sch_'+k]||!SCH[k].hidden?emb(k,'cxm'):'<i class="cxm q">?</i>').join('')}</span></button>`;}).join('')}</div>`;
  const hj=HJ.find(x=>x.id===cxSel)||HJ[0],f=META.found['hj_'+hj.id],k0=Object.keys(hj.need)[0];det=`<div class="lab2">HIDDEN JOB</div>${portrait(k0,f?4:0,!!f)}<div class="cdn"><div class="ttl2">${f?esc(hj.n):'???'}</div><small>${f?esc(hj.d):'조건을 만족하면 정체가 드러납니다'}</small></div><div class="creq">${Object.entries(hj.need).map(([k,v])=>`<span style="--c:${SCH[k].c}">${f||!SCH[k].hidden?emb(k,'cxm'):''}${f||!SCH[k].hidden?esc(SCH[k].n):'???'} <b>${f?v:'?'}장</b></span>`).join('')}</div>`;}
 else if(cxTab==='perk'){const M=CT.PERK_MILESTONES||[];h=`<div class="cxsum"><div class="cbig"><b>${pkF}</b><span>/ ${pkN}</span></div><div class="lab2">PERKS · 누적 보상</div></div><div class="ctree cxms2">${M.map(m=>`<div class="ctn${pkF>=m.n?' done live':''}"><div class="h"><b>특전 ${m.n}개</b><em>${pkF>=m.n?'적용 중':`${m.n-pkF}개 남음`}</em></div><p>${esc(m.d)}</p></div>`).join('')}</div><div class="lab2" style="margin:18px 0 8px">PERK · 달성 조건</div><div class="cxgrid perks">${(CT.PERKS||[]).map(p=>`<div class="cxpk${META.perks[p.id]?' on':''}"><b>${META.perks[p.id]?'✓ ':''}${esc(p.n)}</b><span>${esc(p.cond)}</span><em>${esc(p.d)}</em></div>`).join('')}</div>`;det='';}
 else if(cxTab==='mon'){h=`<div class="lab2" style="margin:4px 0 8px">BOSS</div><div class="cxgrid boss">${BS.map(b=>`<button class="cxboss${b.found?' on':''}${b.k===cxSel?' sel':''}" data-k="${b.k}"><img src="${(window.BOSSIMG||{})[b.spr]||''}" alt=""><b>${b.found?esc(b.n):'???'}</b>${b.evo?'<em>진화체</em>':''}</button>`).join('')}</div><div class="lab2" style="margin:14px 0 8px">MONSTER</div><div class="cxgrid mon">${MON.map(m=>`<button class="cxmon${m.found?' on':''}${m.k===cxSel?' sel':''}" data-k="${m.k}"><img src="${m.img}" alt=""><b>${m.found?esc(m.n):'???'}</b></button>`).join('')}</div>`;
  const b=BS.find(x=>x.k===cxSel),m=MON.find(x=>x.k===cxSel);if(b)det=`<div class="lab2">BOSS${b.evo?' · 진화체':''}</div><div class="cpt ${b.found?'on':'sil'} boss" style="--c:#ff6a3a"><canvas class="cfx"></canvas><img src="${(window.BOSSIMG||{})[b.spr]||''}" alt="">${b.found?'':'<div class="cq">?</div>'}</div><div class="cdn"><div class="ttl2">${b.found?esc(b.n):'???'}</div><small>${b.found?esc(b.d):'아직 만나지 못했습니다'}</small></div>`;
  else if(m)det=`<div class="lab2">MONSTER</div><div class="cmon ${m.found?'on':'sil'}"><img src="${m.img}" alt=""></div><div class="cdn"><div class="ttl2">${m.found?esc(m.n):'???'}</div><small>${m.found?esc(m.d):'아직 만나지 못했습니다'}</small></div>`;else det='<div class="lab2">MONSTER</div><p class="sdr">항목을 고르세요</p>';}
 else{const hs=META.hist||[];h=`<div class="cxrec"><div class="rs"><span>최고 기록<b>${best?'B'+best:'—'}</b></span><span>도전<b>${META.runs||0}회</b></span><span>특전<b>${pkF}/${pkN}</b></span><span>직업 발견<b>${jobsF}/${jobsAll}</b></span></div><p class="sdd">기록 내보내기·불러오기는 <b>설정</b>에 있습니다.</p></div><div class="lab2" style="margin:18px 0 8px">HISTORY · 최근 도전</div><div class="legend cxhist">${hs.map(r=>`<div><b>B${r.f}</b>&nbsp;Lv${r.lv} · ${esc(r.job)} · 처치 ${r.k} · ${r.t}걸음${r.c?' · '+esc(r.c):''} · ${new Date(r.d).toLocaleDateString('ko-KR')}</div>`).join('')||'<div class="none">아직 기록이 없습니다</div>'}</div>`;det='';}
 $('codexScr').classList.toggle('nodet',!det);
 if(det){const ttl=(det.match(/<div class="ttl2">([^<]*)<\/div>/)||[])[1]||'',lb=(det.match(/<div class="lab2">([^<]*)<\/div>/)||[])[1]||'';det=sheetHead('cx',ttl,lb)+det;}
 $('cxBody').innerHTML=h;$('cxDet').innerHTML=det;sheetSync('cx',$('cxDet'));
 $('cxTabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{cxTab=b.dataset.t;SHEET.cx=false;cxFocus=null;cxTier=0;cxSel={school:'fire',hidden:HJ[0].id,mon:'B:lord',perk:null,rec:null}[cxTab];renderCodex();});
 $('cxBody').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(cxTab==='school'){if(cxFocus&&cxFocus!==k)return;if(SCH[k]&&SCH[k].hidden&&!META.found['sch_'+k]){cxSel=k;SHEET.cx=true;renderCodex();return;}if(cxFocus===k){SHEET.cx=true;}else{cxFocus=k;cxTier=0;}}else SHEET.cx=true;cxSel=k;renderCodex();});
 $('cxBody').querySelectorAll('.cxj').forEach(b=>b.onclick=()=>{cxTier=+b.dataset.tier;SHEET.cx=true;renderCodex();});
 {const ca=$('cxAll');if(ca)ca.onclick=()=>{cxFocus=null;cxTier=0;SHEET.cx=false;renderCodex();};const zc=$('cxZoom');if(zc){const m=h.match(/<!--z:([^>]*)-->/);applyZoom(zc,m&&m[1]?m[1]:'translate(0px,0px) scale(1)');}}
 if(cxTab==='school')fitCodex();
 const fxc=$('cxDet').querySelector('.cpt.on .cfx');cxFx(fxc,cxTab==='mon'?'fire':(cxTab==='hidden'?Object.keys((HJ.find(x=>x.id===cxSel)||HJ[0]).need)[0]:cxSel));
 const ex=$('cxEx');if(ex){const re=()=>showCodex(cxBack);ex.onclick=()=>{closeCodexSilent();showExport(re);};$('cxIm').onclick=()=>{closeCodexSilent();showImport(re,cxBack);};}}
function closeCodexSilent(){cancelAnimationFrame(cxRAF);$('codexScr').classList.remove('on');modalOpen=false;MK={};}
const portraitMini=(sc,f)=>`<span class="cpm ${f?'on':'sil'}" style="--c:${SCH[sc].c}"><img src="${AS('assets/hero/hero.webp')}" alt=""></span>`;
function fitCodex(){const z=$('cxSz'),m=$('cxMap');if(!z)return;const w=z.parentElement;if(isMobile()){/* 모바일: 여백을 잘라 내용 영역(x 50~810, y 40~780)에 맞추고 세로 가운데 */const X0=50,Y0=40,CW=760,CH=740,sc=Math.min(w.clientWidth/CW,(w.clientHeight-8)/CH);m.style.transform=`translate(${(-X0*sc).toFixed(1)}px,${(-Y0*sc).toFixed(1)}px) scale(${sc})`;z.style.width=Math.round(CW*sc)+'px';z.style.height=Math.round(CH*sc)+'px';z.style.margin=`${Math.max(0,(w.clientHeight-CH*sc)/2).toFixed(0)}px auto 0`;z.style.overflow='hidden';return;}let sc=Math.min(w.clientWidth/860,(w.clientHeight||600)/800);m.style.transform=`scale(${sc})`;z.style.width=Math.round(860*sc)+'px';z.style.height=Math.round(800*sc)+'px';z.style.margin='0 auto';z.style.overflow='';}

const TITLE_ACTS=[['cont','이어하기'],['start','시작하기'],['codex','도감'],['shop','상점'],['help','설명집']];
let tSel=0,tSV=null,tConfirm=false,tRAF=0;
const titleOn=()=>$('title').classList.contains('on');


/* ================= 상점 ================= */
const BR={card:{n:'비전서',en:'GRIMOIRE',c:'#ff9a5a',a:-100},eff:{n:'효과',en:'EFFECTS',c:'#e0b46a',a:-30},bless:{n:'가호',en:'BLESSINGS',c:'#b88cff',a:48},once:{n:'1회성',en:'ONE-TIME',c:'#7cd0ff',a:140},stat:{n:'능력치',en:'STATS',c:'#e05a5a',a:205}};
function shopNodes(){const L=[...(CT.SHOP||[]).map(x=>Object.assign({},x)),...(CT.SHOP_CARDS||[]).map(x=>({id:'card_'+x.id,cat:'card',card:x.id,cost:[x.cost]}))];
 for(const x of L){if(x.cat==='bless'){x.n=SCH[x.s].n+'의 가호';x.d=`도전 시작 시 장착하면 「${CARDS[x.card].n}」 1장으로 시작, ${SCH[x.s].n} 카드 등장 +30%`;}if(x.cat==='card'){x.n=CARDS[x.card].n;x.d=`카드 선택지에 등장 · ${RAR[CARDS[x.card].r].n}`;}}
 const CX=550,CY=430,out=[];
 for(const k in BR){const b=BR[k],list=L.filter(x=>x.cat===k);const base=list.filter(x=>!x.req),kids=list.filter(x=>x.req);
  if(k==='bless'){list.forEach((x,i)=>{const ring=i%2,col=Math.floor(i/2);const ang=b.a+(col-2.5)*15+(ring?7.5:0)-3.75;const r=ring?335:245;x.x=CX+r*Math.cos(ang*Math.PI/180);x.y=CY+r*Math.sin(ang*Math.PI/180);x.sm=1;out.push(x);});continue;}
  base.forEach((x,i)=>{const ang=b.a+(i-(base.length-1)/2)*(k==='card'?11:18);const r=k==='card'?(i%2?350:255):265;x.x=CX+r*Math.cos(ang*Math.PI/180);x.y=CY+r*Math.sin(ang*Math.PI/180);out.push(x);});
  kids.forEach(x=>{const p=out.find(o=>o.id===x.req);const ang=Math.atan2(p.y-CY,p.x-CX)+(kids.filter(o=>o.req===x.req).indexOf(x)-.5*(kids.filter(o=>o.req===x.req).length-1))*.3;const r=Math.hypot(p.x-CX,p.y-CY)+95;x.x=CX+r*Math.cos(ang);x.y=CY+r*Math.sin(ang);x.from=x.req;out.push(x);});}
 return out;}
const shopLv=x=>x.cat==='once'?(META.once[x.id]||0):(META.shop[x.id]||0);
function shopState(x){const lv=shopLv(x);if(x.cat!=='once'&&lv>=x.cost.length)return'max';if(x.req&&!(META.shop[x.req]>0))return'lock';if(x.from&&x.cat==='bless'&&!(META.shop[x.from]>0))return'lock';const c=x.cost[x.cat==='once'?0:lv];return META.stone>=c?'can':'poor';}
let shopSel=null,shopBack=null,shopFocus=null,shopView=null;
const UIK='abyss_ui_v1';let UI={};try{UI=JSON.parse(localStorage.getItem(UIK)||'{}');}catch(e){}
const saveUI=()=>{try{localStorage.setItem(UIK,JSON.stringify(UI));}catch(e){}};
/* ================= 소리: 설정 · 배경음악 ================= */
const SND=Object.assign({bgm:.6,sfx:.8,bgmOn:true,sfxOn:true,mute:false},UI.snd||{});
const saveSnd=()=>{UI.snd=SND;saveUI();};
const BGM_LEN={"crypt": 2688000, "swamp": 2785263, "lava": 2761043, "ice": 3024000, "boss": 2454260}; // 44.1kHz 루프 길이(샘플) — tools/music/compose.py
const BGM_NAME={crypt:'지하 묘지',swamp:'독안개 늪',lava:'용암 동굴',ice:'얼음 심연',boss:'봉인된 결전'};
const THEME_BGM=['crypt','swamp','lava','ice'];
let bgmWant=null,bgmCur=null,bgmG=null,gestured=false,menuMode=true;const bgmBuf={},bgmReq={};
const bgmVol=()=>SND.mute||!SND.bgmOn?0:SND.bgm*SND.bgm;
function bgmBus(a){if(!bgmG){bgmG=a.createGain();bgmG.connect(a.destination);}bgmG.gain.setTargetAtTime(bgmVol(),a.currentTime,.06);return bgmG;}
function bgmFetch(k,a){if(bgmBuf[k])return Promise.resolve(bgmBuf[k]);if(bgmReq[k])return bgmReq[k];const u=AS('assets/bgm/'+k+'.mp3');if(location.protocol==='file:'&&!u.startsWith('data:'))return Promise.resolve(null);
 return bgmReq[k]=fetch(AS('assets/bgm/'+k+'.mp3')).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer();}).then(b=>new Promise((ok,no)=>a.decodeAudioData(b,ok,no))).then(buf=>bgmBuf[k]=buf).catch(()=>null);}
function bgmStop(fade=1.2){const c=bgmCur;if(!c)return;bgmCur=null;
 if(c.el){const el=c.el,v0=el.volume,t0=performance.now();const tk=()=>{const r=Math.min(1,(performance.now()-t0)/(fade*1000));el.volume=v0*(1-r);if(r<1)setTimeout(tk,50);else el.pause();};tk();return;}
 const t=AC.currentTime;c.g.gain.cancelScheduledValues(t);c.g.gain.setValueAtTime(c.g.gain.value,t);c.g.gain.linearRampToValueAtTime(0,t+fade);try{c.s.stop(t+fade+.05);}catch(e){}}
function bgm(k){bgmWant=k;if(!gestured)return;if(!k||!bgmVol()){bgmStop(.6);return;}if(bgmCur&&bgmCur.k===k)return;const a=actx();if(!a)return;
 bgmFetch(k,a).then(buf=>{if(bgmWant!==k||(bgmCur&&bgmCur.k===k)||!bgmVol())return;bgmStop(1.4);
  if(!buf){const el=new Audio(AS('assets/bgm/'+k+'.mp3'));el.loop=true;el.volume=bgmVol();el.play().catch(()=>{});bgmCur={k,el};return;}
  const s=a.createBufferSource(),g=a.createGain(),L=BGM_LEN[k]/44100,ex=buf.duration-L,ls=ex>.01?Math.min(ex,1105/44100):0;
  s.buffer=buf;s.loop=true;s.loopStart=ls;s.loopEnd=Math.min(buf.duration,ls+L);
  const t=a.currentTime;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+1.6);s.connect(g).connect(bgmBus(a));s.start(t,ls);bgmCur={k,s,g};});}
function bgmPick(){const k=menuMode?'crypt':!P?null:bossState==='sealed'?'boss':THEME_BGM[tIdx()];if(k!==bgmWant)bgm(k);}
function sndApply(){if(AC){if(SG)SG.gain.value=SND.sfx*SND.sfx;if(bgmG)bgmG.gain.setTargetAtTime(bgmVol(),AC.currentTime,.06);}
 if(bgmCur&&bgmCur.el)bgmCur.el.volume=bgmVol();if(!bgmVol())bgmStop(.4);else if(!bgmCur)bgm(bgmWant);
 $('sndBtn').classList.toggle('mute',!!SND.mute);saveSnd();}
{const unlock=()=>{if(gestured)return;gestured=true;actx();bgm(bgmWant);};addEventListener('pointerdown',unlock,true);addEventListener('keydown',unlock,true);
 document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend().catch(()=>{});else AC.resume().catch(()=>{});if(bgmCur&&bgmCur.el){if(document.hidden)bgmCur.el.pause();else bgmCur.el.play().catch(()=>{});}});}
function showMenu(){if(modalOpen)return;const go=f=>{closeModal();setTimeout(f,160);};
 openModal(`<h2>메뉴</h2><div class="mlist"><button data-a="cfg"><b>설정</b><small>배경음악 · 효과음 · 방향키</small></button><button data-a="help"><b>설명집</b><small>조작 · 규칙 · 계열 공명</small></button><button data-a="codex"><b>도감</b><small>계열 · 직업 · 특전 · 몬스터</small></button><button data-a="main"><b>메인 화면</b><small>진행 상황은 자동 저장됩니다</small></button></div>`,{esc:closeModal},{back:1});
 $('mbox').querySelectorAll('.mlist button').forEach(b=>b.onclick=()=>{const a=b.dataset.a;if(a==='cfg')go(()=>showSettings(showMenu));else if(a==='help')go(()=>showHelp(showMenu));else if(a==='codex')go(()=>showCodex(showMenu));else{saveGame();go(showTitle);}});}
function applyDpad(){document.body.classList.toggle('nodpad',UI.dpad===false);requestAnimationFrame(()=>{resize();});}
/* 모바일 상세 시트 */
const SHEET={cx:false,shop:false};
const sheetHead=(k,t,sub)=>`<button class="shd" type="button" data-sheet="${k}"><i class="grip"></i><b>${t}</b><span>${sub||''}</span><em></em></button>`;
function sheetSync(k,el){el.classList.toggle('open',!!SHEET[k]);const h=el.querySelector('.shd');if(h)h.onclick=()=>{SHEET[k]=!SHEET[k];el.classList.toggle('open',SHEET[k]);};}
function sheetClose(k){if(!SHEET[k])return false;SHEET[k]=false;const el=$(k==='cx'?'cxDet':'shopDet');el.classList.remove('open');return true;}
document.querySelectorAll('.s2dim').forEach(d=>d.onclick=()=>sheetClose(d.dataset.sheet));
/* 터치 길게 누르기: 정보 */
let lpFired=false;
{let lp=null;
 document.addEventListener('pointerdown',ev=>{if(ev.pointerType==='mouse')return;lpFired=false;hideTip();tip.classList.remove('touch');if(lp)clearTimeout(lp.t);lp=null;const t=ev.target.closest&&ev.target.closest('[data-tip]'),onCv=ev.target===cv;if(!t&&!onCv)return;const x=ev.clientX,y=ev.clientY,cx=ev.clientX,cy=ev.clientY;
  lp={x,y,t:setTimeout(()=>{lp=null;const h=t?t.dataset.tip:(P&&!modalOpen?canvasTip({clientX:cx,clientY:cy}):null);if(!h)return;lpFired=true;showTip(h,x,y);tip.classList.add('touch');if(navigator.vibrate)try{navigator.vibrate(10);}catch(e){}},420)};},true);
 const cancel=ev=>{if(!lp)return;if(ev.type==='pointermove'&&Math.hypot(ev.clientX-lp.x,ev.clientY-lp.y)<10)return;clearTimeout(lp.t);lp=null;};
 ['pointermove','pointerup','pointercancel'].forEach(t=>document.addEventListener(t,cancel,true));
 document.addEventListener('click',ev=>{if(lpFired){lpFired=false;ev.stopPropagation();ev.preventDefault();}},true);
 document.addEventListener('contextmenu',ev=>{if(ev.target.closest&&(ev.target===cv||ev.target.closest('[data-tip]')))ev.preventDefault();});}
function showSettings(back){if(modalOpen)return;const close=()=>{closeModal();if(back)setTimeout(back,160);};
 const row=(k,on,lab,note)=>`<div class="cfr${SND[on]&&!SND.mute?'':' dis'}" data-r="${k}"><span class="cfl">${lab}</span><button class="cft${SND[on]?' on':''}" data-t="${on}">${SND[on]?'켬':'끔'}</button><input type="range" min="0" max="100" step="5" value="${Math.round(SND[k]*100)}" data-k="${k}" aria-label="${lab} 음량"><output>${Math.round(SND[k]*100)}</output>${note?`<small>${note}</small>`:''}</div>`;
 const paint=()=>{openModal(`<h2>설정</h2><div class="cfg">${row('bgm','bgmOn','배경음악',`재생 중 — ${BGM_NAME[bgmWant]||'없음'}`)}${row('sfx','sfxOn','효과음')}
  <div class="cfr cfr2"><span class="cfl">전체 소리</span><button class="cft${SND.mute?'':' on'}" data-t="mute">${SND.mute?'끔':'켬'}</button><small>단축키 M</small></div>
  ${isMobile()?`<div class="cfr cfr2"><span class="cfl">방향키</span><button class="cft${UI.dpad===false?'':' on'}" data-t="dpad">${UI.dpad===false?'끔':'켬'}</button><small>끄면 화면 탭으로만 이동, 맵이 넓어짐</small></div>`:''}<div class="cfr cfr2"><span class="cfl">화면 흔들림</span><button class="cft${UI.shake===false?'':' on'}" data-t="shake">${UI.shake===false?'끔':'켬'}</button><small>타격·폭발 시 화면 흔들림, 치명타 순간 정지</small></div><div class="cfr cfr2"><span class="cfl">층 진입 연출</span><button class="cft${UI.cut===false?'':' on'}" data-t="cut">${UI.cut===false?'끔':'켬'}</button><small>B1·B6·B11·B16 진입 시 테마 일러스트</small></div><div class="cfr cfx"><span class="cfl">기록 옮기기</span><div class="cfb"><button class="btn" id="cfEx">내보내기</button><button class="btn" id="cfIm">불러오기</button></div><small>특전·도감·심연석·상점 강화·진행 중인 판을 코드 하나로 옮깁니다. 기기를 바꾸거나 브라우저 기록을 지우기 전에 보관하세요.</small></div></div>
  <div class="mrow"><button class="btn pri" id="okB">닫기 <kbd>Esc</kbd></button></div>`,{enter:close,esc:close,m:()=>{SND.mute=!SND.mute;sndApply();paint();}},{back:1});
  $('okB').onclick=close;const re=()=>showSettings(back);$('cfEx').onclick=()=>{closeModal();setTimeout(()=>showExport(re),160);};$('cfIm').onclick=()=>{closeModal();setTimeout(()=>showImport(re,back),160);};
  $('mbox').querySelectorAll('input[type=range]').forEach(r=>{const set=()=>{r.style.setProperty('--v',r.value+'%');r.nextElementSibling.textContent=r.value;};set();
   r.oninput=()=>{SND[r.dataset.k]=r.value/100;set();sndApply();};r.onchange=()=>{if(r.dataset.k==='sfx')sfx('pick');};});
  $('mbox').querySelectorAll('.cft').forEach(b=>b.onclick=()=>{const t=b.dataset.t;if(t==='cut'){UI.cut=UI.cut===false;saveUI();}else if(t==='shake'){UI.shake=UI.shake===false;saveUI();}else if(t==='dpad'){UI.dpad=UI.dpad===false;saveUI();applyDpad();}else if(t==='mute')SND.mute=!SND.mute;else SND[t]=!SND[t];sndApply();paint();sfx('pick');});};
 paint();}

const zoomT=(pts,W,H,zmax)=>{if(!pts||!pts.length)return'translate(0px,0px) scale(1)';const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);const x0=Math.min(...xs)-70,x1=Math.max(...xs)+70,y0=Math.min(...ys)-70,y1=Math.max(...ys)+90;const z=Math.min(zmax,W*.92/(x1-x0),H*.92/(y1-y0));const cx=(x0+x1)/2,cy=(y0+y1)/2;return`translate(${(W/2-cx*z).toFixed(1)}px,${(H/2-cy*z).toFixed(1)}px) scale(${z.toFixed(3)})`;};
function applyZoom(el,t){if(!el)return;const prev=el.dataset.t||'translate(0px,0px) scale(1)';el.style.transition='none';el.style.transform=prev;void el.offsetWidth;el.style.transition='';el.style.transform=t;el.dataset.t=t;}
function showShop(back){shopBack=back||null;shopFocus=null;shopView=UI.shopView||(isMobile()?'list':'map');modalOpen=true;SHEET.shop=false;MK={esc:()=>{if(sheetClose('shop'))return;if(shopFocus){shopFocus=null;renderShop();}else closeShop();}};$('shopScr').classList.add('on');renderShop();fitShop();}
function closeShop(){$('shopScr').classList.remove('on');modalOpen=false;MK={};if(shopBack)setTimeout(shopBack,60);}
function fitShop(){if(shopView==='list')return;const m=$('shopMap'),z=$('shopSizer'),w=z.parentElement;let sc=Math.min(w.clientWidth/1100,w.clientHeight/860);if(isMobile())sc=Math.max(sc,.55);m.style.transform=`scale(${sc})`;z.style.width=Math.round(1100*sc)+'px';z.style.height=Math.round(860*sc)+'px';z.style.marginLeft=Math.max(0,(w.clientWidth-1100*sc)/2)+'px';if(isMobile()){w.scrollLeft=(z.clientWidth-w.clientWidth)/2;}}
function shopIcon(x,cls){if(x.cat==='bless')return emb(x.s,cls);if(x.cat==='card'){const sc=(CARD_SCH[x.card]||[])[0];return sc?emb(sc,cls):'';}return`<span class="${cls} gi"><img src="${AS('assets/emblem/frame.webp')}" alt=""><em>${x.ic||'◆'}</em></span>`;}

function shopBuy(x){const st=shopState(x),lv=shopLv(x);if(st!=='can')return false;const cost=x.cost[x.cat==='once'?0:lv];META.stone-=cost;if(x.cat==='once')META.once[x.id]=(META.once[x.id]||0)+1;else META.shop[x.id]=(META.shop[x.id]||0)+1;saveMeta();sfx('level');return true;}
function renderShopList(N){const cats=['stat','eff','bless','once','card'];
 let h=`<div class="shl-chips">${cats.map(k=>`<button data-go="${k}" style="--c:${BR[k].c}">${BR[k].n}</button>`).join('')}</div><div class="shl-list" id="shopList">`;
 for(const k of cats){const b=BR[k];h+=`<section id="shc-${k}" style="--c:${b.c}"><h3><span>${b.en}</span>${b.n}</h3>`;
  for(const x of N.filter(o=>o.cat===k)){const st=shopState(x),lv=shopLv(x),mx=x.cost.length,cost=x.cost[x.cat==='once'?0:Math.min(lv,mx-1)];
   const pips=x.cat!=='once'&&mx>1?`<span class="pip">${x.cost.map((c,i)=>`<i class="${i<lv?'on':''}"></i>`).join('')}</span>`:'';
   const btn=st==='max'?`<span class="sbt done">${mx>1?'최대':'보유'}</span>`:st==='lock'?`<span class="sbt lock">🔒 ${esc((N.find(o=>o.id===x.req)||{}).n||'')} 필요</span>`:`<button class="sbt${st==='poor'?' poor':''}" data-buy="${x.id}"${st==='can'?'':' disabled'}><i></i>${cost}</button>`;
   h+=`<div class="srow ${st}${x.id===shopSel?' sel':''}" data-id="${x.id}">${shopIcon(x,'sri')}<div class="srt"><b>${esc(x.n)}${x.cat==='once'&&lv?` <em>보유 ${lv}</em>`:''}</b><small>${esc(x.d||'')}</small>${pips}</div>${btn}</div>`;}
  h+='</section>';}
 h+='</div>';$('shopMap').innerHTML=h;$('shopStone').textContent=META.stone.toLocaleString();
 const sz=$('shopSizer');sz.style.width='';sz.style.height='';sz.style.marginLeft='';$('shopMap').style.transform='none';
 $('shopMap').querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{const el=$('shc-'+b.dataset.go);if(el)el.scrollIntoView({behavior:'smooth',block:'start'});});
 $('shopMap').querySelectorAll('.srow').forEach(r=>r.onclick=ev=>{if(ev.target.closest('[data-buy]'))return;shopSel=r.dataset.id;const keep=$('shopList').scrollTop;renderShopList(N);$('shopList').scrollTop=keep;renderShopDet(N);});
 $('shopMap').querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>{const x=N.find(o=>o.id===b.dataset.buy);const keep=$('shopList').scrollTop;if(shopBuy(x)){shopSel=x.id;renderShopList(shopNodes());$('shopList').scrollTop=keep;const row=$('shopMap').querySelector(`[data-id="${x.id}"]`);if(row)row.classList.add('bought');renderShopDet(shopNodes());}});
 renderShopDet(N);}
function renderShopDet(N){if(!shopSel||!N.find(o=>o.id===shopSel))shopSel=N[0].id;
 const x=N.find(o=>o.id===shopSel),st=shopState(x),lv=shopLv(x),cost=x.cost[x.cat==='once'?0:Math.min(lv,x.cost.length-1)];
 const nextTxt=x.cat==='once'?`보유 ${lv}개 · 다음 도전 시작 때 1개 사용`:x.cost.length>1?`${lv} / ${x.cost.length}단계`:lv?'보유':'미보유';
 $('shopDet').innerHTML=sheetHead('shop',esc(x.n),st==='max'?'완료':st==='can'?'◆ '+cost:st==='lock'?'잠김':'◆ '+cost)+`<div class="lab2">${BR[x.cat].en} · ${BR[x.cat].n}</div><div class="sdh">${shopIcon(x,'sdi')}<div><div class="ttl2">${esc(x.n)}</div><small>${nextTxt}</small></div></div><div class="dvd"></div><p class="sdd">${esc(x.d||'')}</p>${x.cat==='card'?`<div class="sdc">${esc(CARDS[x.card].d(1))}</div>`:''}${x.req?`<p class="sdr">필요: ${esc(N.find(o=>o.id===x.req).n)}</p>`:''}${x.cat==='bless'?`<p class="sdr">장착 슬롯 ${perkCount()>=7?2:1}개 · 특전 7개 달성 시 2개</p>`:''}
  ${st==='max'?'<div class="sdcost done">구매 완료</div>':`<div class="sdcost${st==='poor'?' poor':''}"><i></i><b>${cost}</b><span>보유 ${META.stone.toLocaleString()}</span></div>`}
  <button class="btn pri sdbuy" id="shopBuy"${st==='can'?'':' disabled'}>${st==='lock'?'앞 단계 필요':st==='poor'?'심연석 부족':st==='max'?'완료':x.cat==='once'?'구매':'강화'}</button>`;sheetSync('shop',$('shopDet'));
 const bb=$('shopBuy');if(bb)bb.onclick=()=>{if(!shopBuy(x))return;renderShop();const el=$('shopMap').querySelector(`[data-id="${x.id}"]`);if(el){el.classList.add('bought');}};}
function renderShop(){const N=shopNodes();$('shopScr').classList.toggle('list',shopView==='list');$('shopView').innerHTML=`<button class="${shopView==='map'?'on':''}" data-v="map">지도</button><button class="${shopView==='list'?'on':''}" data-v="list">목록</button>`;$('shopView').querySelectorAll('button').forEach(b=>b.onclick=()=>{shopView=UI.shopView=b.dataset.v;saveUI();shopFocus=null;renderShop();fitShop();});if(shopView==='list'){renderShopList(N);return;}if(!shopSel||!N.find(x=>x.id===shopSel))shopSel=N[0].id;const CX=550,CY=430;
 let svg='';for(const k in BR){const b=BR[k],hx=CX+150*Math.cos(b.a*Math.PI/180),hy=CY+150*Math.sin(b.a*Math.PI/180);b.hx=hx;b.hy=hy;svg+=`<line class="${shopFocus&&shopFocus!==k?'off':''}" x1="${CX}" y1="${CY}" x2="${hx.toFixed(0)}" y2="${hy.toFixed(0)}" stroke="${b.c}" stroke-width="2.2" stroke-opacity=".8"/>`;}
 for(const x of N){const b=BR[x.cat],p=x.from?N.find(o=>o.id===x.from):null,fx=p?p.x:b.hx,fy=p?p.y:b.hy,st=shopState(x),on=shopLv(x)>0;svg+=`<line class="${shopFocus&&shopFocus!==x.cat?'off':''}" x1="${fx.toFixed(0)}" y1="${fy.toFixed(0)}" x2="${x.x.toFixed(0)}" y2="${x.y.toFixed(0)}" stroke="${on||st==='can'?b.c:'#5a4030'}" stroke-width="${on?2:1.2}" stroke-opacity="${on?.85:.45}"${on||st==='can'?'':' stroke-dasharray="3 6"'}/>`;}
 let h=`<svg class="shl" width="1100" height="860">${svg}<circle cx="${CX}" cy="${CY}" r="150" fill="none" stroke="#c9a25c" stroke-opacity=".14"/></svg><div class="shcore"><div class="gem"></div><b>심연석</b><span>${META.stone.toLocaleString()}</span></div>`;
 for(const k in BR){const b=BR[k];h+=`<button class="shhub${shopFocus&&shopFocus!==k?' off':''}${shopFocus===k?' foc':''}" data-hub="${k}" style="left:${(b.hx-56).toFixed(0)}px;top:${(b.hy-56).toFixed(0)}px;--c:${b.c}"><div class="dia"></div><b>${b.n}</b><span>${b.en}</span></button>`;}
 for(const x of N){const st=shopState(x),lv=shopLv(x),c=BR[x.cat].c;const info=x.cat==='once'?(lv?`보유 ${lv}`:`◆ ${x.cost[0]}`):st==='max'?(x.cost.length>1?`Lv ${lv} 최대`:'보유'):st==='lock'?'잠김':`${lv?`Lv ${lv} · `:''}◆ ${x.cost[lv]}`;
  h+=`<button class="shn ${x.sm?'sm ':''}${shopFocus&&shopFocus!==x.cat?'off ':''}${st}${lv?' own':''}${x.id===shopSel?' sel':''}" data-id="${x.id}" style="left:${(x.x-(x.sm?29:36)).toFixed(0)}px;top:${(x.y-(x.sm?29:36)).toFixed(0)}px;--c:${c}">${shopIcon(x,'shi')}<b>${esc(x.n)}</b><i>${info}</i></button>`;}
 const zt=shopFocus?zoomT([[BR[shopFocus].hx,BR[shopFocus].hy],...N.filter(o=>o.cat===shopFocus).map(o=>[o.x,o.y])],1100,860,1.7):'translate(0px,0px) scale(1)';
 const prevT=($('shopZoom')||{}).dataset?$('shopZoom').dataset.t:null;
 $('shopMap').innerHTML=`<div id="shopZoom" class="zoomw${shopFocus?' foc':''}" data-t="${prevT||'translate(0px,0px) scale(1)'}">${h}</div>${shopFocus?'<button class="zoomout" id="shopAll">⤢ 전체 보기</button>':'<div class="zoomhint">갈래를 누르면 확대됩니다</div>'}`;applyZoom($('shopZoom'),zt);
 $('shopStone').textContent=META.stone.toLocaleString();
 $('shopMap').querySelectorAll('.shn').forEach(el=>el.onclick=()=>{const n=N.find(o=>o.id===el.dataset.id);if(shopFocus&&n.cat!==shopFocus)return;shopSel=el.dataset.id;if(shopFocus===n.cat||!isMobile())SHEET.shop=true;shopFocus=n.cat;renderShop();});
 $('shopMap').querySelectorAll('.shhub').forEach(el=>el.onclick=()=>{const k=el.dataset.hub;shopFocus=shopFocus===k?null:k;if(shopFocus){const f=N.find(o=>o.cat===k);if(f&&(N.find(o=>o.id===shopSel)||{}).cat!==k)shopSel=f.id;}renderShop();});
 const sa=$('shopAll');if(sa)sa.onclick=()=>{shopFocus=null;SHEET.shop=false;renderShop();};
 renderShopDet(N);}
/* ================= 기록 코드 (기기 이전) ================= */
const XPRE='ABYSS1';
const fnv=s=>{let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return(h>>>0).toString(16).padStart(8,'0');};
const u8to64=u=>{let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');};
const b64to8=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;};
async function zipU8(data,inflate){if(typeof CompressionStream==='undefined'||typeof DecompressionStream==='undefined')return null;
 const cs=inflate?new DecompressionStream('deflate-raw'):new CompressionStream('deflate-raw');return new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(cs)).arrayBuffer());}
async function makeCode(withRun){const p={v:1,t:Date.now(),best,meta:META};if(withRun){const sv=loadSave();if(sv)p.save=sv;}
 const js=JSON.stringify(p),raw=new TextEncoder().encode(js);let z=null;try{z=await zipU8(raw);}catch(e){}
 return`${XPRE}.${z?'Z'+u8to64(z):'J'+u8to64(raw)}.${fnv(js)}`;}
async function readCode(code){code=(code||'').replace(/\s+/g,'');if(!code)throw new Error('코드를 붙여 넣어 주세요');
 const m=code.match(/^ABYSS1\.([ZJ])([A-Za-z0-9_-]+)\.([0-9a-f]{8})$/);if(!m)throw new Error(code.startsWith('ABYSS')?'코드 일부가 빠졌거나 잘렸습니다':'심연의 계단 기록 코드가 아닙니다');
 let u;try{u=b64to8(m[2]);}catch(e){throw new Error('코드가 손상되었습니다');}
 if(m[1]==='Z'){let r=null;try{r=await zipU8(u,true);}catch(e){throw new Error('코드가 손상되었습니다');}if(!r)throw new Error('이 브라우저는 압축 코드를 읽지 못합니다. 최신 크롬·사파리에서 열어 주세요');u=r;}
 const js=new TextDecoder().decode(u);if(fnv(js)!==m[3])throw new Error('코드가 손상되었습니다 (검증값 불일치)');
 const p=JSON.parse(js);if(!p||p.v!==1||!p.meta)throw new Error('지원하지 않는 코드 버전입니다');return p;}
function mergeMeta(p){const m=p.meta||{};let add=0;META.perks=META.perks||{};META.found=META.found||{};
 for(const k in m.perks||{})if(!META.perks[k]){META.perks[k]=m.perks[k];add++;}
 for(const k in m.found||{})META.found[k]=1;fixMeta();META.stone=Math.max(META.stone||0,m.stone||0);for(const k in m.shop||{})META.shop[k]=Math.max(META.shop[k]||0,m.shop[k]);for(const k in m.once||{})META.once[k]=Math.max(META.once[k]||0,m.once[k]);META.runs=Math.max(META.runs||0,m.runs||0);
 const seenH=new Set();META.hist=[...(META.hist||[]),...(m.hist||[])].filter(r=>{const k=r.d+'_'+r.f+'_'+r.t;if(seenH.has(k))return false;seenH.add(k);return true;}).sort((a,b)=>b.d-a.d).slice(0,12);saveMeta();
 if((p.best||0)>best){best=p.best;try{localStorage.setItem('abyss_best',best);}catch(e){}}return add;}
const codeInfo=p=>{const n=Object.keys((p.meta||{}).perks||{}).length;return`특전 ${n}개 · 심연석 ${((p.meta||{}).stone||0).toLocaleString()} · 최고 ${p.best?'B'+p.best:'—'} · 도전 ${(p.meta||{}).runs||0}회${p.save?` · 진행 중인 판 B${p.save.floor}${p.save.job?' '+p.save.job:''}`:''} · ${new Date(p.t).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})} 생성`;};
function dlText(name,text){try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},500);}catch(e){}}
async function copyText(t,ta){try{await navigator.clipboard.writeText(t);return true;}catch(e){}try{ta.focus();ta.select();return document.execCommand('copy');}catch(e){return false;}}
function showExport(back){const SV=loadSave();const close=()=>{closeModal();if(back)setTimeout(back,160);};
 openModal(`<h2>기록 내보내기</h2><p class="sub">아래 코드를 복사해 메모장·카톡 나에게 보내기 등에 보관하세요. 새 기기에서 <b>도감 → 기록 불러오기</b>에 붙여 넣으면 특전·도감·최고 기록이 옮겨집니다.</p>
 <label class="xchk${SV?'':' dis'}"><input type="checkbox" id="xRun"${SV?'':' disabled'}><span>진행 중인 판도 함께 옮기기${SV?` <small>(B${SV.floor}${SV.job?' · '+esc(SV.job):''} — 코드가 수천 자로 길어집니다)</small>`:' <small>(저장된 판 없음)</small>'}</span></label>
 <textarea class="xcode" id="xCode" readonly spellcheck="false">코드를 만드는 중…</textarea><div class="xmeta" id="xMeta"></div>
 <div class="mrow"><button class="btn" id="xFile">파일로 저장</button><button class="btn" id="xBack">뒤로 (Esc)</button><button class="btn pri" id="xCopy">코드 복사</button></div>`,{esc:close},{back:1});
 let cur='';const gen=async()=>{$('xCode').value='코드를 만드는 중…';cur=await makeCode($('xRun').checked);$('xCode').value=cur;$('xMeta').textContent=`${cur.length.toLocaleString()}자 · ${codeInfo(await readCode(cur))}`;};
 gen();$('xRun').onchange=gen;$('xBack').onclick=close;
 $('xCopy').onclick=async()=>{if(!cur)return;const ok=await copyText(cur,$('xCode'));$('xMeta').textContent=ok?'복사했습니다. 안전한 곳에 붙여 넣어 보관하세요.':'자동 복사가 막혀 있습니다. 코드 칸을 길게 눌러 전체 선택 후 복사해 주세요.';if(ok)sfx('pick');};
 $('xFile').onclick=()=>{if(cur)dlText(`심연의계단_기록_${new Date().toISOString().slice(0,10)}.txt`,cur);};}
function showImport(back,codexBack){const close=()=>{closeModal();if(back)setTimeout(back,160);};
 openModal(`<h2>기록 불러오기</h2><p class="sub">다른 기기에서 내보낸 기록 코드를 붙여 넣으세요. 특전·도감은 <b>지금 기록과 합쳐지고</b>(사라지지 않음), 최고 기록·심연석·상점 강화는 더 높은 쪽이 남습니다.</p>
 <textarea class="xcode" id="iCode" spellcheck="false" placeholder="ABYSS1.로 시작하는 코드"></textarea><div class="xmeta" id="iMeta"></div>
 <div class="mrow"><label class="btn xfile">파일에서 열기<input type="file" id="iFile" accept=".txt,text/plain" hidden></label><button class="btn" id="iBack">뒤로 (Esc)</button><button class="btn pri" id="iGo">확인</button></div>`,{esc:close},{back:1});
 let parsed=null,step=0;const chk=async()=>{parsed=null;step=0;$('iGo').textContent='확인';const v=$('iCode').value;if(!v.trim()){$('iMeta').textContent='';return;}
  try{parsed=await readCode(v);const SV=loadSave();$('iMeta').innerHTML=`<span class="ok">✓ 올바른 코드</span> ${esc(codeInfo(parsed))}${parsed.save&&SV?`<br><span class="warn">이 기기의 진행 중인 판(B${SV.floor})은 코드의 판으로 바뀝니다.</span>`:''}`;$('iGo').textContent='적용하기';step=1;}
  catch(e){$('iMeta').innerHTML=`<span class="warn">✕ ${esc(e.message||'코드를 읽을 수 없습니다')}</span>`;}};
 $('iCode').addEventListener('input',chk);$('iBack').onclick=close;
 $('iFile').onchange=async ev=>{const f=ev.target.files[0];if(!f)return;$('iCode').value=(await f.text()).trim();chk();};
 $('iGo').onclick=async()=>{if(step!==1){await chk();return;}const p=parsed;const add=mergeMeta(p);let msg=`불러오기 완료 — 새 특전 ${add}개`;
  if(p.save){try{localStorage.setItem(SAVE_KEY,JSON.stringify(p.save));}catch(e){}msg+=` · B${p.save.floor} 판은 메인 화면 '이어하기'로 시작하세요`;}
  sfx('level');closeModal();if(p.save){setTimeout(()=>{showTitle();titleToast(msg);},160);}else setTimeout(()=>{if(back)back();log(msg,'gold');const t=$('toast');if(t)t.innerHTML=`<div>${esc(msg)}</div>`;},160);};}
function showTitle(){menuMode=true;stopTravel();hideTip();$('modal').classList.remove('on');$('side').classList.remove('open');modalOpen=true;MK={};tSV=loadSave();tConfirm=false;
 const seen=['lord','queen','giant','king','lord2','queen2','giant2','king2'].filter(k=>META.found['boss_'+k]);const k=seen.length?pick(seen):'lord',m=INTRO[k]||INTRO.lord;
 $('tBoss').src=(window.BOSSIMG||{})[k]||'';const t=$('title');t.style.setProperty('--c1',m.c1);t.style.setProperty('--c2',m.c2);
 tSel=tSV?0:1;renderTitle();t.classList.add('on');titleFx();}
function hideTitle(){$('title').classList.remove('on');cancelAnimationFrame(tRAF);modalOpen=false;}
function renderTitle(){const SV=tSV,np=(CT.PERKS||[]).length,pk=(CT.PERKS||[]).filter(p=>META.perks[p.id]).length,jobs=Object.keys(META.found||{}).filter(k=>k.startsWith('job_')||k.startsWith('hj_')).length;
 const sub={cont:SV?`B${SV.floor}${SV.job?' · '+SV.job:''} · ${SV.turn}걸음`:'저장된 도전 없음',start:SV?'진행 중인 도전은 사라집니다':'새로운 도전',codex:`특전 ${pk}/${np} · 직업 ${jobs}종 발견`,help:'조작 · 규칙 · 계열 공명',shop:`심연석 ${(META.stone||0).toLocaleString()}`};
 $('tMenu').innerHTML=TITLE_ACTS.map(([a,n],i)=>`<button class="t-mi${i===tSel?' on':''}${a==='cont'&&!SV?' dis':''}" data-i="${i}"><b>${n}</b><small>${esc(sub[a])}</small></button>`).join('');
 $('tFoot').innerHTML=`최고 기록 <b>${best?'B'+best:'—'}</b> · 도전 ${META.runs||0}회 · v10`;
 $('tConfirm').classList.toggle('on',tConfirm);}
function titleAct(i){const a=TITLE_ACTS[i][0];tSel=i;
 if(a==='cont'){if(!tSV){titleToast('저장된 도전이 없습니다');sfx('deny');renderTitle();return;}hideTitle();resumeRun();}
 else if(a==='start'){if(tSV&&!tConfirm){tConfirm=true;renderTitle();sfx('card');return;}hideTitle();startRun();}
 else if(a==='codex'){hideTitle();showCodex(showTitle);}
 else if(a==='shop'){hideTitle();showShop(showTitle);}
 else if(a==='help'){hideTitle();showHelp(showTitle);}}
function titleToast(t){const el=$('tToast');el.textContent=t;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');}
function titleKey(k,ev){if(tConfirm){if(k==='enter'){ev.preventDefault();tConfirm=false;hideTitle();startRun();}else if(k==='escape'||k==='backspace'){tConfirm=false;renderTitle();}return;}
 if(k==='arrowdown'||k==='s'){ev.preventDefault();tSel=(tSel+1)%TITLE_ACTS.length;renderTitle();sfx('pick');}
 else if(k==='arrowup'||k==='w'){ev.preventDefault();tSel=(tSel+TITLE_ACTS.length-1)%TITLE_ACTS.length;renderTitle();sfx('pick');}
 else if(k==='enter'||k===' '){ev.preventDefault();titleAct(tSel);}
 else if(k==='m'){SND.mute=!SND.mute;sndApply();titleToast(SND.mute?'소리 끔':'소리 켬');}
 else if(/^[1-5]$/.test(k))titleAct(+k-1);}
function titleFx(){const c=$('tFx'),g=c.getContext('2d'),dpr=Math.min(2,devicePixelRatio||1);const ps=[];let lt=performance.now();
 const fit=()=>{c.width=Math.round(c.clientWidth*dpr);c.height=Math.round(c.clientHeight*dpr);};fit();
 const loop=now=>{if(!titleOn())return;tRAF=requestAnimationFrame(loop);const dt=Math.min(.05,Math.max(0,(now-lt)/1000));lt=now;if(c.width!==Math.round(c.clientWidth*dpr))fit();
  const W=c.width,H=c.height,col=getComputedStyle($('title')).getPropertyValue('--c1').trim()||'#ff6a3a';
  if(ps.length<70&&Math.random()<.6)ps.push({x:Math.random()*W,y:H+10,vx:(Math.random()-.5)*20*dpr,vy:-(30+Math.random()*60)*dpr,l:0,m:3+Math.random()*4,s:(1+Math.random()*2)*dpr});
  g.clearRect(0,0,W,H);g.globalCompositeOperation='lighter';
  for(let i=ps.length-1;i>=0;i--){const p=ps[i];p.l+=dt;p.x+=p.vx*dt+Math.sin(p.l*2+i)*.3*dpr;p.y+=p.vy*dt;if(p.l>p.m||p.y<-10){ps.splice(i,1);continue;}const a=Math.min(1,p.l*2)*(1-p.l/p.m);g.globalAlpha=a*.9;g.fillStyle=col;g.fillRect(Math.round(p.x),Math.round(p.y),Math.ceil(p.s),Math.ceil(p.s));}
  g.globalAlpha=1;g.globalCompositeOperation='source-over';};
 cancelAnimationFrame(tRAF);tRAF=requestAnimationFrame(loop);}
function showHelp(back){if(modalOpen)return;const close=()=>{closeModal();if(back)setTimeout(back,160);};openModal(`<h2>설명집</h2>${isMobile()?helpMobile():HELP_HTML()}<div class="mrow">${back?'':'<button class="btn" id="mainH">메인 화면</button>'}<button class="btn" id="cxH">도감 · 특전 (C)</button><button class="btn pri" id="okB">닫기 (Esc)</button></div>`,{enter:close,esc:close},{back:1});$('okB').onclick=close;$('cxH').onclick=()=>{closeModal();setTimeout(()=>showCodex(back||null),160);};if(!back)$('mainH').onclick=()=>{saveGame();closeModal();setTimeout(showTitle,160);};}
function showDeath(){if(!dead||!P)return;const ids=Object.keys(P.ups);
 openModal(`<h2>B${floor}에서 쓰러졌습니다</h2><p class="sub">${deathCause?esc(deathCause)+'에게 당했습니다. ':''}최고 기록 B${best}</p><div class="gstat"><div><b>B${floor}</b><small>도달 층</small></div><div><b>${P.lv}</b><small>레벨</small></div><div><b>${P.kills}</b><small>처치</small></div><div><b>${turn}</b><small>걸음</small></div></div>${P.stoneRun?`<div class="stoneget"><i></i>심연석 <b>+${P.stoneRun}</b><small>보유 ${META.stone}</small></div>`:''}<div class="hsec">직업 · 공명</div><div class="blist"><span class="bchip r2"><span>${esc(jobName())}</span></span>${SCHK.filter(k=>rc(k)>0).sort((a,b)=>rc(b)-rc(a)).map(k=>`<span class="sch" style="--c:${SCH[k].c}">${emb(k,"schi")}${esc(SCH[k].n)} ${rt(k)?CT.TIER_NAME[rt(k)]+'단계 · ':''}${rc(k)}장</span>`).join('')}</div>${(P.newPerks||[]).length?`<div class="hsec">이번 도전에서 달성한 특전</div><div class="legend">${P.newPerks.map(id=>{const p=CT.PERKS.find(x=>x.id===id);return p?`<div><b>${esc(p.n)}</b>&nbsp;다음 도전부터 ${esc(p.d)}</div>`:'';}).join('')}</div>`:''}<div class="hsec">무기 · 빌드</div><div class="blist"><span class="bchip r${P.weapon.r}"><span>${esc(P.weapon.name)}</span></span>${ids.map(id=>`<span class="bchip r${CARDS[id].r}">${glyph(id)}<span>${esc(CARDS[id].n)}</span><b>${CARDS[id].skill?'Lv'+P.ups[id]:'×'+P.ups[id]}</b></span>`).join('')}</div><div class="mrow"><button class="btn" id="mainD">메인 화면</button><button class="btn" id="codexD">도감</button><button class="btn pri" id="againB">다시 도전 (Enter)</button></div>`,{enter:startRun});
 $('againB').onclick=startRun;$('codexD').onclick=()=>showCodex(showDeath);$('mainD').onclick=()=>{closeModal();setTimeout(showTitle,160);};}
function startRun(){menuMode=false;$('cv').classList.remove('dead');hideTitle();clearSave();stopTravel();curOpen=null;$('modal').classList.remove('on');modalOpen=false;MK={};floor=1;turn=0;dead=false;pending=[];LOG.length=0;fx=[];parts=[];fts=[];projs=[];banners=[];
 P={x:0,y:0,dx:0,dy:0,face:1,fdir:[1,0],hp:45,mp:24,lv:1,xp:0,xpNext:19,lvHp:0,lvAtk:0,lvDef:0,shield:0,rage:0,pst:{burn:0,poison:0,bleed:0,chill:0,pT:0},pot:{hp:2,mp:1},skills:[],cds:{},ups:{},kills:0,acc:{hp:0,mp:0,leech:0},hurtT:0,hurtD:0,weapon:null,anim:null,combo:0,lastSkill:null,comboT:9,storm:0,stormLv:1,phoenixUsed:false,notified:{},regUsed:0,mpUsed:0,skip:0,skipImm:0,res:{},hid:{},prim:null,jobMax:0,jobHp:0,hjob:null,reacts:0,lastMove:-9,sbReady:false,cycl:0,turnKills:0};
 P.weapon=makeWeapon('sword',META.perks.smith?1:0,true);
 const pk=META.perks,act=[];META.runs=(META.runs||0)+1;saveMeta();
 if(pk.boss1){P.pot.hp++;act.push('회복약 +1');}if(pk.slayer){P.permAtk=2;act.push('공격력 +2');}if(pk.ascetic){P.permMp=10;P.mp+=10;act.push('MP +10');}
 if(pk.deep20){P.lv=2;P.lvHp+=4;P.lvAtk+=1;P.xpNext=28;P.hp+=4;act.push('레벨 2');}
 if(pk.alchemist){const c=pick(['ember','venom','frost','serrate','static']);P.ups[c]=1;act.push(CARDS[c].n);}
 if(pk.smith)act.push('희귀 무기');if(pk.deep10)act.push('시작 선택지 4장');if(pk.secret)act.push('경험치 +10%');if(pk.master)act.push('공명 I단계 1장');
 {const L=id=>META.shop[id]||0,pc=perkCount();P.permHp=(P.permHp||0)+4*L('hp');P.permAtk=(P.permAtk||0)+L('atk');P.permDef=L('def');P.permMp=(P.permMp||0)+5*L('mp');P.rerolls=L('reroll');P.chestLuck=L('chest');P.trapSense=L('trap');P.potBoost=L('potion');P.stoneRun=0;
  if(pc>=5){P.pot.hp++;}if(pc>=10){P.permAtk+=2;P.permHp+=10;}
  const used=[];for(const o of['o_pot','o_dice','o_map','o_feather','o_mark'])if((META.once[o]||0)>0){META.once[o]--;used.push((CT.SHOP||[]).find(x=>x.id===o).n);if(o==='o_pot')P.pot.hp+=2;if(o==='o_dice')P.lucky=1;if(o==='o_map')P.mapTo=5;if(o==='o_feather')P.feather=1;if(o==='o_mark')P.mark=1;}
  if(used.length){saveMeta();act.push(...used);}P.hp=S().maxHp;P.mp=S().maxMp;
  P.permCrit=.02*L('crit');P.permEvd=.02*L('evd');if(L('wpick'))pending.push({t:'wpick'});const owned=(CT.SHOP||[]).filter(x=>x.cat==='bless'&&L(x.id));if(owned.length)pending.push({t:'bless'});}
 checkJobs(true);
 genFloor();if(pk.flawless){P.shield=15;act.push('보호막 15');}banner('B1','지하 묘지','#c4b4ff');if(act.length)log('특전 적용: '+act.join(' · '),'gold');log('B1 · 지하 묘지','floor');pending.push('start');updateUI();showFloorCut(openNext);}

/* ================= UI ================= */
function stTxt(e){return['burn','poison','chill','bleed','shock'].filter(k=>e.st[k]>0).map(k=>`${STN[k]} ${e.st[k]}`).concat(e.st.frozen?['빙결']:[],e.st.stun?['기절']:[]).join(' · ');}
function foeTip(e){return`<b>${esc(e.name)}</b>\nHP ${Math.max(0,e.hp)} / ${e.maxHp} · 공격 ${e.atk} · 방어 ${e.def}\n${esc(e.desc||'')}${e.tr.length?'\n특성: '+e.tr.map(t=>`${TR[t].n}(${TR[t].d})`).join(', '):''}${stTxt(e)?'\n상태: '+stTxt(e):''}`;}
function updateUI(){if(!P)return;const st=S();P.hp=Math.min(P.hp,st.maxHp);P.mp=Math.min(P.mp,st.maxMp);$('stage').classList.toggle('lowhp',!dead&&P.hp>0&&P.hp<=st.maxHp*.3);
 const onSt=P.x===stairs.x&&P.y===stairs.y,w=P.weapon,wt=WT[w.type],bf=floor%5===0;
 $('hFloor').textContent='B'+floor;$('hTheme').innerHTML=esc(theme().name)+(bf?` · <span class="boss">${stairsLocked?'보스층':'봉인 해제'}</span>`:'');$('hTurn').textContent='걸음 '+String(turn).padStart(3,'0');
 $('comboTxt').textContent=P.combo>0&&P.comboT<=2?`연계 ×${P.combo+1} · +${15*P.combo}%`:'';
 const hpP=100*Math.max(0,P.hp)/st.maxHp,shP=Math.min(100,100*P.shield/st.maxHp),mpP=100*P.mp/st.maxMp;
 $('hpF').style.width=$('mHpF').style.width=hpP+'%';$('shF').style.width=$('mShF').style.width=shP+'%';$('mpF').style.width=$('mMpF').style.width=mpP+'%';
 $('hpT').textContent=$('mHpT').textContent=`${Math.max(0,P.hp)} / ${st.maxHp}${P.shield?` (+${P.shield})`:''}`;$('mpT').textContent=$('mMpT').textContent=`${P.mp} / ${st.maxMp}`;
 $('lvT').textContent=`레벨 ${P.lv} · ${jobName()}`;renderRes();$('xpT').textContent=`${P.xp} / ${P.xpNext}`;$('xpF').style.width=(100*P.xp/P.xpNext)+'%';
 const ch=[];if(P.storm>0)ch.push(`<span class="chip" style="color:#ffd0e0">칼날 폭풍 ${P.storm}</span>`);if(P.rage)ch.push(`<span class="chip" style="color:#ff9a7a">분노 ${P.rage}</span>`);
 for(const k of['burn','poison','bleed','chill'])if(P.pst[k])ch.push(`<span class="chip" style="color:${STC[k]}">${STN[k]} ${P.pst[k]}</span>`);
 if(u('regen'))ch.push(`<span class="chip" style="color:#9be38f" title="층마다 재생 한도">재생 ${Math.max(0,regenCap()-P.regUsed)} 남음</span>`);
 ch.push(`<span class="chip" style="color:#9cc4ff" title="층마다 MP 자연 회복 한도">MP 회복 ${Math.max(0,mpCap()-P.mpUsed)} 남음</span>`);
 if(u('phoenix')&&!P.phoenixUsed)ch.push(`<span class="chip" style="color:var(--r3)">부활 1</span>`);ch.push(`<span class="chip">처치 ${P.kills}</span>`);$('chips').innerHTML=ch.join('');
 const wb=$('weap');wb.className=`weap r${w.r}`;wb.innerHTML=`<span class="ic"><img src="${wIcon(w.type)}" alt=""></span><span><span class="wn">${esc(w.name)}</span><br><span class="wd">${RAR[w.r].n} ${WT[w.type].n} · 공격력 +${w.atk}${w.aff.length?'<br>'+w.aff.map(a=>esc(AFX[a.id].d(a.v))).join(' · '):''}${w.spec?'<br>★ '+esc(SPEC[w.spec]):''}</span></span>`;
 wb.dataset.tip=`<b>${esc(w.name)}</b>\n${[...wLines(w),w.spec?'★ '+SPEC[w.spec]:''].filter(Boolean).map(esc).join('\n')}`;
 $('pots').innerHTML=`<span><img src="${sIcon('hp')}" alt="">회복약 <b>${P.pot.hp}</b></span><span><img src="${sIcon('mp')}" alt="">마나약 <b>${P.pot.mp}</b></span>`;
 const fs=visFoes().sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y));$('foeN').textContent=fs.length?fs.length+'마리':'';
 $('foes').innerHTML=fs.length?fs.slice(0,6).map((e,i)=>`<div class="foe" data-foe="${i}"><img src="${sIcon(e.spr)}" alt=""><div><div class="fn"><b style="color:${e.boss?'#ff7a6a':e.elite?'#f7d98e':'inherit'}">${esc(e.name)}</b><span>${Math.max(0,e.hp)}/${e.maxHp}</span></div><div class="hb2"><i style="width:${100*Math.max(0,e.hp)/e.maxHp}%"></i></div><div>${e.tr.map(t=>`<span class="tr" style="color:${TR[t].c}">${TR[t].n}</span>`).join('')}${stTxt(e)?`<span class="tr" style="color:#a39eb2;border-color:transparent">${stTxt(e)}</span>`:''}</div></div></div>`).join(''):'<p class="none">—</p>';
 $('foes').querySelectorAll('[data-foe]').forEach(r=>{const e=fs[+r.dataset.foe];r.dataset.tip=foeTip(e);});
 $('skills').innerHTML=[0,1,2,3,4,5].map(i=>{const id=P.skills[i];if(!id)return`<button class="sk empty" disabled>빈 칸 ${i+1}</button>`;const d=SK[id],cd=P.cds[id]||0,no=P.mp<skCost(id),mx=skCd(id)+1;return`<button class="sk r${d.r}${no?' nomp':''}${d.combo?' combo':''}" data-i="${i}" data-tip="${esc(`<b>${esc(d.n)} Lv${P.ups[id]}</b>${skRange(id,P.ups[id])?' · 피해 '+skRange(id,P.ups[id]):''}\n[${RAR[d.r].n}${d.combo?' 연계':''}] ${esc(d.d(P.ups[id]))}`)}"><span class="key">${i+1}</span>${glyph(id)}<span class="t"><b>${esc(d.n)}</b><small><span class="lvp">Lv${P.ups[id]} · </span><i class="mpl">MP </i>${skCost(id)}</small></span>${cd>0?`<span class="cd" style="--p:${Math.round(100*cd/mx)}%">${cd}</span>`:''}</button>`;}).join('')+(P.awk?(()=>{const A=AWK[P.awk],cd=P.awkCd||0;return`<button class="sk awk" style="--c:${SCH[P.awk].c}" data-awk="1" data-tip="${esc(`<b>${esc(A.n)}</b> · 각성 (7)${A.dm?' · 피해 '+rng(A.dm(awkLv(),S().atk)*spellMul()):''}\n${esc(A.d)}\n재사용 대기 ${A.cd}걸음 · MP 소모 없음`)}"><span class="key">7</span>${emb(P.awk,'awi')}<span class="t"><b>${esc(A.n)}</b><small>${cd>0?cd+'걸음':'각성'}</small></span>${cd>0?`<span class="cd" style="--p:${Math.round(100*cd/(A.cd+1))}%">${cd}</span>`:''}</button>`;})():'');
 $('nHp').textContent=P.pot.hp;$('nMp').textContent=P.pot.mp;
 {const wi=!dead&&items.find(i=>i.kind==='weapon'&&i.x===P.x&&i.y===P.y),ch=$('wChip');if(wi){ch.style.setProperty('--rc',RAR[wi.w.r].c);ch.innerHTML=`<img src="${wIcon(wi.w.type)}" alt=""><span><b>${esc(wi.w.name)}</b><small>${RAR[wi.w.r].n} · 공격력 ${wi.w.atk}${wi.w.atk>P.weapon.atk?' ▲':''}</small></span><em>${isMobile()?'보기':'보기 G'}</em>`;ch.onclick=()=>{if(!modalOpen)showWeapon(wi);};}ch.classList.toggle('on',!!wi);}
 const ad=!!adjDoor()&&bossState==='closed';$('bDownT').textContent=ad?'문 열기':'내려가기';$('bDown').disabled=!((onSt&&!stairsLocked)||ad)||dead;$('bShoot').disabled=!wt.range;
 {const now=Date.now();if(lastSt)for(const[k]of STATK)if(st[k]>lastSt[k]+1e-9)stFlash[k]=now;lastSt=Object.assign({},st);
 $('stats').innerHTML=[['근접 피해',rng(st.atk*(wt.range?.6:1)),'atk'],['공격력',st.atk,'atk'],['방어력',st.def,'def'],['치명',Math.round(st.crit*100)+'%','crit'],['흡혈',Math.round(st.leech*100)+'%','leech'],['회피',Math.round(st.evade*100)+'%','evade'],['반사',3*u('thorns')],['최고','B'+Math.max(best,floor)]].map(([a,b,k])=>`<span class="${k&&now-(stFlash[k]||0)<2200?'chg':''}">${a} <b>${b}</b></span>`).join('');}
 const ord=['combo','skill','synergy','effect','stat'];const ids=Object.keys(P.ups).sort((a,b)=>ord.indexOf(CARDS[a].c)-ord.indexOf(CARDS[b].c)||CARDS[b].r-CARDS[a].r);
 $('bCount').textContent=ids.length?`${ids.length}종 · ${ids.reduce((a,k)=>a+P.ups[k],0)}장`:'';
 $('build').innerHTML=ids.length?ids.map(id=>{const c=CARDS[id];return`<button class="bchip r${c.r}" data-id="${id}" data-tip="${esc(`<b>${esc(c.n)} ${c.skill?'Lv'+P.ups[id]:'×'+P.ups[id]}</b>\n[${RAR[c.r].n} ${CATN[c.c]}] ${esc(c.d(P.ups[id]))}`)}">${glyph(id)}<span>${esc(c.n)}</span><b>${c.skill?'Lv'+P.ups[id]:'×'+P.ups[id]}</b></button>`;}).join(''):'<p class="none">—</p>';
 const cl=COMBOS.map(k=>{const s=SK[k],n=s.req.filter(x=>P.skills.includes(x)).length;if(!n&&!P.ups[k])return'';const ok=P.ups[k],ready=n===s.req.length;return`<div class="${ok?'ok':''}">${s.req.map(x=>`<span class="${P.skills.includes(x)?'on':''}">${esc(SK[x].n)}</span>`).join(' + ')} → <b>${esc(s.n)}</b>${ok?' ✓':ready?' · 해금':''}</div>`;}).filter(Boolean);
 $('combos').innerHTML=cl.length?cl.join(''):'';}


function renderRes(){const el=$('resList');if(!el)return;const T=tiersArr(),TN=CT.TIER_NAME||['—','I','II','III','IV'];
 const p=primary(),hjd=P.hjob?HJ.find(h=>h.id===P.hjob):null;
 let h=`<div class="jobl"><div><small>직업</small><b>${esc(jobName())}</b></div><span>${p?`${esc(SCH[p].n)} ${TN[rt(p)]}단계`:'공명 없음'}${hjd?' · 히든':''}</span></div>`;
 if(hjd)h+=`<div class="hjob">★ ${esc(hjd.n)} — ${esc(hjd.d)}</div>`;
 const list=SCHK.filter(k=>rc(k)>0).sort((a,b)=>rc(b)-rc(a));
 h+=list.length?list.map(k=>{const sc=SCH[k],n=rc(k),t=tierOf(n),nx=T[t]||null,pv=t?T[t-1]:0;const pct=Math.min(100,100*n/T[T.length-1]);
  const tip=`<b>${esc(sc.n)} 계열 · ${TN[t]}단계 (${n}장)</b>\n${esc(sc.d)}\n공명: ${esc(sc.res)}\n계열 스킬 위력 +${Math.round((CT.SKILL_POW||.12)*100*t)}%\n단계 기준 ${T.join(' / ')}장\nIV단계: ${esc(sc.master)}\n직업: ${sc.job.map(esc).join(' → ')}`;
  return`<div class="resr${t>=4?' m':''}" style="--c:${sc.c}" data-tip="${esc(tip)}"><span class="rg">${emb(k,"rgi")}</span><span class="rn">${esc(sc.n)}</span><span class="rp"><i style="width:${pct}%"></i>${T.map(v=>`<em style="left:${100*v/T[T.length-1]}%"></em>`).join('')}</span><span class="rt">${TN[t]}</span><span class="rc">${n}${nx?'/'+nx:''}</span></div>`;}).join(''):'<p class="none">—</p>';
 const hidden=SCHK.filter(k=>SCH[k].hidden&&!(P.hid&&P.hid[k]));if(hidden.length)h+=`<div class="rhint">히든 계열 ${hidden.length}개 · ${hidden.map(k=>META.found['sch_'+k]?esc(SCH[k].n)+'('+esc(SCH[k].unlock)+')':'???').join(' · ')}</div>`;
 el.innerHTML=h;}
/* ================= 툴팁 ================= */
const tip=$('tip');function showTip(html,x,y){tip.innerHTML=html;tip.style.display='block';const r=tip.getBoundingClientRect();let tx=x+14,ty=y+14;if(tx+r.width>innerWidth-6)tx=x-r.width-14;if(ty+r.height>innerHeight-6)ty=y-r.height-14;tip.style.left=Math.max(6,tx)+'px';tip.style.top=Math.max(6,ty)+'px';}
function hideTip(){tip.style.display='none';}
document.addEventListener('pointermove',ev=>{if(ev.pointerType!=='mouse')return;const t=ev.target.closest&&ev.target.closest('[data-tip]');if(t){showTip(t.dataset.tip,ev.clientX,ev.clientY);return;}if(ev.target===cv&&P&&!modalOpen){const h=canvasTip(ev);if(h){showTip(h,ev.clientX,ev.clientY);return;}}hideTip();});
function tileAt(ev){const r=cv.getBoundingClientRect();const camX=Math.round(P.dx*TILE+TILE/2-cv.width/2),camY=Math.round(P.dy*TILE+TILE/2-cv.height/2);return[Math.floor(((ev.clientX-r.left)*DPR+camX)/TILE),Math.floor(((ev.clientY-r.top)*DPR+camY)/TILE)];}
function canvasTip(ev){const[x,y]=tileAt(ev);if(x<0||y<0||x>=MW||y>=MH||!seen[idx(x,y)])return null;const k=idx(x,y);
 const e=enemies.find(e=>!e.dead&&e.x===x&&e.y===y&&vis[k]);if(e&&!e.dormant)return foeTip(e);if(e&&e.ai==='mimic')return'<b>보물상자</b>\n밟으면 열린다';
 if(x===P.x&&y===P.y)return`<b>나</b>\nHP ${P.hp}/${S().maxHp} · MP ${P.mp}`;
 const t=trapAt(x,y);if(t&&!t.hidden)return`<b>${TRAPS[t.type].n}</b>\n${TRAPS[t.type].d}`;
 const h=haz.get(k);if(h)return`<b>${HAZ[h.type].n}</b>\n${HAZ[h.type].d}`;
 const it=items.find(i=>i.x===x&&i.y===y);if(it)return it.kind==='weapon'?`<b style="color:${RAR[it.w.r].c}">${esc(it.w.name)}</b>\n${RAR[it.w.r].n} ${WT[it.w.type].n} · 공격력 +${it.w.atk}`:`<b>${{hp:'회복약',mp:'마나약',chest:'보물상자'}[it.kind]}</b>`;
 if(x===stairs.x&&y===stairs.y)return`<b>계단</b>\n${stairsLocked?'보스를 쓰러뜨려야 열린다':isMobile()?'「내려가기」 버튼':'Enter로 내려가기'}`;return null;}
document.addEventListener('click',ev=>{const t=ev.target.closest&&ev.target.closest('.bchip,.foe,#weap');if(t&&t.dataset.tip&&isMobile()){$('toast').innerHTML=`<div>${t.dataset.tip.replace(/\n/g,' · ')}</div>`;}});

/* ================= 그리기 ================= */
let DPR=1,K=3,TILE=48,vign=null,lc=null,lctx=null,last=performance.now(),T=0;
const titleEmbers=[];
function resize(){const r=stage.getBoundingClientRect();if(r.width<2||r.height<2)return;DPR=Math.min(3,window.devicePixelRatio||1);cv.width=Math.max(1,Math.round(r.width*DPR));cv.height=Math.max(1,Math.round(r.height*DPR));
 const mob=r.width<620;const across=mob?9.5:19,down=mob?9:11;K=clamp(Math.round(Math.min(cv.width/across,cv.height/down)/32)*2,2,10);TILE=K*16;
 lc=mkC(cv.width,cv.height);lctx=lc.getContext('2d');
 vign=mkC(cv.width,cv.height);const g=vign.getContext('2d');const R=Math.max(cv.width,cv.height)*.65;const gr=g.createRadialGradient(cv.width/2,cv.height/2,R*.4,cv.width/2,cv.height/2,R);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=gr;g.fillRect(0,0,cv.width,cv.height);}
function sprite(name,px,py,scale=1,flip=false,set=SPR){const c=set[name],s=TILE*scale,ox=Math.round(px+(TILE-s)/2),oy=Math.round(py+TILE-s);if(flip){ctx.save();ctx.translate(ox+s,oy);ctx.scale(-1,1);ctx.drawImage(c,0,0,s,s);ctx.restore();}else ctx.drawImage(c,ox,oy,s,s);}
function drawW(type,cx,cy,ang,sc=.78){const s=K*sc;ctx.save();ctx.translate(cx,cy);ctx.rotate(ang+PI/4);ctx.drawImage(WSPR[type],-2.5*s,-13.5*s,16*s,16*s);ctx.restore();}
function drawBow(cx,cy,ang,pull,sc=.8){const s=K*sc;ctx.save();ctx.translate(cx,cy);if(PX_ON){ctx.save();ctx.rotate(ang+PI*.75);ctx.drawImage(WSPR.bow,-8*s,-8*s,16*s,16*s);ctx.restore();ctx.rotate(ang);if(pull<=0){ctx.restore();return;}}else{ctx.rotate(ang);ctx.drawImage(WSPR.bow,-10*s,-8*s,16*s,16*s);}
 const sx=(-5-pull*4)*s;ctx.strokeStyle='#efe6d0';ctx.lineWidth=Math.max(1,s*.7);ctx.beginPath();ctx.moveTo(-5*s,-6*s);ctx.lineTo(sx,0);ctx.lineTo(-5*s,6*s);ctx.stroke();
 if(pull>0){ctx.fillStyle='#a06e3c';ctx.fillRect(sx,-s*.5,9*s,s);ctx.fillStyle='#f6f2ea';ctx.fillRect(sx+8*s,-s,2*s,2*s);}ctx.restore();}
function drawSlash(cx,cy,a0,a1,r,f,col,w=2.6){if(a1<a0)[a0,a1]=[a1,a0];const al=Math.max(0,1-f);ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=col;ctx.globalAlpha=al*.9;ctx.lineWidth=K*w*(1-f*.4);ctx.lineCap='round';ctx.beginPath();ctx.arc(cx,cy,r,a0,a1);ctx.stroke();ctx.globalAlpha=al*.4;ctx.lineWidth=K*w*2.2;ctx.beginPath();ctx.arc(cx,cy,r*.82,a0+(a1-a0)*.3,a1);ctx.stroke();ctx.restore();}
function drawTorch(px,py,seed){const k=K,fr=Math.floor(T*7+seed)%3;ctx.fillStyle='#3a2a1a';ctx.fillRect(px+7*k,py+9*k,2*k,5*k);ctx.fillStyle='#5c3a22';ctx.fillRect(px+6*k,py+8*k,4*k,2*k);
 const fl=[[[7,4,2,4],[6,5,4,3],[7,2,1,2]],[[7,4,2,4],[6,5,4,3],[8,2,1,2]],[[7,3,2,5],[6,5,4,3],[7,1,1,2]]][fr];ctx.fillStyle='#ff7a2a';for(const[a,b,c,d]of fl)ctx.fillRect(px+a*k,py+b*k,c*k,d*k);ctx.fillStyle='#ffd36a';ctx.fillRect(px+7*k,py+5*k,2*k,3*k);ctx.fillStyle='#fff6d0';ctx.fillRect(px+7*k,py+6*k,1*k,2*k);}
function drawHaz(h,px,py,x,y){const k=K,n=noise[idx(x,y)];
 if(h.type==='lava'){ctx.fillStyle='#b8401a';ctx.fillRect(px,py,TILE,TILE);const p=.5+.5*Math.sin(T*1.6+n*6);ctx.fillStyle=`rgba(255,170,60,${.35+.25*p})`;ctx.fillRect(px+2*k,py+3*k,5*k,3*k);ctx.fillRect(px+9*k,py+9*k,5*k,3*k);ctx.fillStyle='#4a1c10';ctx.fillRect(px+8*k,py+2*k,4*k,2*k);ctx.fillRect(px+2*k,py+10*k,4*k,2*k);ctx.fillRect(px+(6+Math.floor(n*4))*k,py+6*k,2*k,2*k);}
 else if(h.type==='mire'){ctx.fillStyle='#2c4a26';ctx.fillRect(px,py,TILE,TILE);ctx.fillStyle='#3f6a32';ctx.fillRect(px+k,py+k,TILE-2*k,TILE-2*k);const b=Math.floor((T*1.5+n*5)%3);ctx.fillStyle='#9be36a';ctx.fillRect(px+(4+b*3)*k,py+(5+b)*k,2*k,2*k);ctx.fillStyle='#1e3018';ctx.fillRect(px+10*k,py+3*k,3*k,k);}
 else if(h.type==='frost'){ctx.fillStyle='#8fb8d8';ctx.globalAlpha=.55;ctx.fillRect(px,py,TILE,TILE);ctx.globalAlpha=1;ctx.fillStyle='#e8f6ff';ctx.fillRect(px+3*k,py+4*k,k,k);ctx.fillRect(px+11*k,py+9*k,k,k);ctx.fillRect(px+7*k,py+12*k,k,k);ctx.fillStyle='#ffffff55';ctx.fillRect(px+2*k,py+2*k,6*k,k);}
 else if(h.type==='fire'){const fr=Math.floor(T*8+n*3)%2;ctx.fillStyle='#2a1410';ctx.fillRect(px+3*k,py+13*k,10*k,k);for(const[q,hh]of[[4,5+fr],[7,8-fr],[10,6+fr]]){ctx.fillStyle='#e0501a';ctx.fillRect(px+q*k,py+(13-hh)*k,3*k,hh*k);ctx.fillStyle='#ff9a3a';ctx.fillRect(px+q*k,py+(14-hh)*k+k,2*k,(hh-2)*k);ctx.fillStyle='#ffe08a';ctx.fillRect(px+(q+.5)*k,py+10*k,k,3*k);}}
 else if(h.type==='gas'){ctx.globalAlpha=.32;ctx.fillStyle='#7be36a';ctx.beginPath();ctx.arc(px+TILE/2+Math.sin(T+n*6)*k*2,py+TILE/2,TILE*.55,0,6.283);ctx.fill();ctx.globalAlpha=1;}}
function drawDoor(px,py,sealed){if(PX_ON&&SPR.doorC){sprite(sealed?"doorS":"doorC",px,py);return;}const k=K,b=enemies.find(e=>e.boss),col=b?(INTRO[b.spr]||INTRO.lord).c1:'#f7d98e';
 ctx.fillStyle='#120d18';ctx.fillRect(px,py,TILE,TILE);ctx.fillStyle='#5a5170';ctx.fillRect(px,py,TILE,2*k);ctx.fillRect(px,py,2*k,TILE);ctx.fillRect(px+TILE-2*k,py,2*k,TILE);ctx.fillStyle='#8a80a0';ctx.fillRect(px,py,TILE,k);
 ctx.fillStyle='#5c3a22';ctx.fillRect(px+2*k,py+2*k,12*k,14*k);ctx.fillStyle='#43291a';for(const i of[4,7,10,12])ctx.fillRect(px+i*k,py+2*k,k,14*k);ctx.fillStyle='#1a1018';ctx.fillRect(px+8*k-Math.max(1,k>>2),py+2*k,Math.max(1,k>>1),14*k);
 ctx.fillStyle='#2e2e44';ctx.fillRect(px+2*k,py+5*k,12*k,2*k);ctx.fillRect(px+2*k,py+12*k,12*k,2*k);ctx.fillStyle='#a6a0c0';for(const i of[3,6,10,13]){ctx.fillRect(px+i*k,py+5*k,k,k);ctx.fillRect(px+i*k,py+12*k,k,k);}
 ctx.fillStyle=col;ctx.fillRect(px+7*k,py+8*k,2*k,3*k);ctx.fillRect(px+6*k,py+9*k,4*k,k);ctx.fillStyle='#fff6d0';ctx.fillRect(px+7*k,py+9*k,k,k);
 if(sealed){ctx.strokeStyle='#ff4a5a';ctx.lineWidth=k;ctx.beginPath();ctx.moveTo(px+2*k,py+3*k);ctx.lineTo(px+14*k,py+15*k);ctx.moveTo(px+14*k,py+3*k);ctx.lineTo(px+2*k,py+15*k);ctx.stroke();}}
function drawTrap(t,px,py){const k=K;
 switch(t.type){
  case'spike':ctx.fillStyle='#4a4458';ctx.fillRect(px+2*k,py+2*k,12*k,12*k);ctx.fillStyle='#211c2a';for(const[a,b]of[[4,4],[10,4],[4,10],[10,10],[7,7]])ctx.fillRect(px+a*k,py+b*k,2*k,2*k);if(t.fx>0){ctx.fillStyle='#d8d2e6';for(const[a,b]of[[4,4],[10,4],[4,10],[10,10],[7,7]]){ctx.fillRect(px+a*k,py+(b-3)*k,2*k,3*k);ctx.fillRect(px+(a+.5)*k,py+(b-4)*k,k,k);}}break;
  case'dart':ctx.fillStyle='#4a4458';ctx.fillRect(px+5*k,py+5*k,6*k,6*k);ctx.fillStyle='#16111f';ctx.fillRect(px+7*k,py+7*k,2*k,2*k);ctx.fillStyle='#8d859c';ctx.fillRect(px+5*k,py+5*k,6*k,k);break;
  case'gas':ctx.fillStyle='#2e3a2c';ctx.fillRect(px+3*k,py+3*k,10*k,10*k);ctx.fillStyle='#7be36a';for(let i=0;i<4;i++)ctx.fillRect(px+(4+i*2)*k,py+4*k,k,8*k);break;
  case'alarm':ctx.strokeStyle='#ff5a5a';ctx.lineWidth=k;ctx.strokeRect(px+3*k,py+3*k,10*k,10*k);ctx.fillStyle='#ff5a5a';ctx.fillRect(px+7*k,py+5*k,2*k,4*k);ctx.fillRect(px+7*k,py+10*k,2*k,k);break;
  case'web':ctx.strokeStyle='rgba(240,236,250,.85)';ctx.lineWidth=Math.max(1,k*.6);ctx.beginPath();for(let i=0;i<4;i++){const a=i*PI/4;ctx.moveTo(px+TILE/2-Math.cos(a)*TILE*.45,py+TILE/2-Math.sin(a)*TILE*.45);ctx.lineTo(px+TILE/2+Math.cos(a)*TILE*.45,py+TILE/2+Math.sin(a)*TILE*.45);}ctx.stroke();ctx.beginPath();ctx.arc(px+TILE/2,py+TILE/2,TILE*.2,0,6.283);ctx.arc(px+TILE/2,py+TILE/2,TILE*.36,0,6.283);ctx.stroke();break;
  case'vent':ctx.fillStyle='#2a2028';ctx.fillRect(px+2*k,py+2*k,12*k,12*k);ctx.fillStyle=t.hot?`rgba(255,${90+Math.floor(60*Math.sin(T*10))},40,.95)`:'#4a3a38';for(let i=0;i<4;i++)ctx.fillRect(px+3*k,py+(3+i*3)*k,10*k,2*k);if(t.hot){ctx.strokeStyle='#ff8a3a';ctx.lineWidth=k;ctx.strokeRect(px+k,py+k,TILE-2*k,TILE-2*k);}break;}}
function drawTitle(dt){const W=cv.width,H=cv.height,tl=TILES[0];ctx.fillStyle='#07060b';ctx.fillRect(0,0,W,H);
 const cols=Math.ceil(W/TILE)+1,rows=Math.ceil(H/TILE)+1,cx=Math.floor(cols/2),ox=Math.round(W/2-(cx+.5)*TILE);
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const px=ox+x*TILE,py=y*TILE;const fl=Math.abs(x-cx)<=2;if(fl)ctx.drawImage(tl,((x*7+y*3)%4)*TS,0,TS,TS,px,py,TILE,TILE);else ctx.drawImage(tl,(Math.abs(x-cx)===3?4:5)*TS,0,TS,TS,px,py,TILE,TILE);}
 const sy=Math.floor(rows*.62);ctx.drawImage(SPR.stairs,ox+cx*TILE,sy*TILE,TILE,TILE);
 const ty=[1,4,7].filter(r=>r<rows);for(const r of ty){drawTorch(ox+(cx-3)*TILE,r*TILE,r);drawTorch(ox+(cx+3)*TILE,r*TILE,r+3);}
 sprite('player',ox+cx*TILE,(sy-2)*TILE);drawW('sword',ox+cx*TILE+TILE*.72,(sy-2)*TILE+TILE*.62,-PI/3);
 if(titleEmbers.length<40&&Math.random()<.5)titleEmbers.push({x:Math.random()*W,y:H+10,v:rnd(15,40)*DPR,s:rnd(1,2.5)*DPR,a:rnd(.3,.8)});
 const g=lctx;g.globalCompositeOperation='source-over';g.fillStyle='rgba(4,3,10,.9)';g.fillRect(0,0,W,H);g.globalCompositeOperation='destination-out';
 const L=(x,y,r,a)=>{const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(0,0,0,${a})`);gr.addColorStop(.5,`rgba(0,0,0,${a*.7})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);};
 for(const r of ty){const p=3.3+.12*Math.sin(T*2.2+r);L(ox+(cx-2.5)*TILE,r*TILE+TILE*.4,p*TILE,1);L(ox+(cx+3.5)*TILE,r*TILE+TILE*.4,p*TILE,1);}L(ox+(cx+.5)*TILE,(sy+.5)*TILE,2.5*TILE,.8);L(ox+(cx+.5)*TILE,(sy-1.5)*TILE,3*TILE,.9);
 ctx.drawImage(lc,0,0);
 ctx.globalCompositeOperation='lighter';for(const e of titleEmbers){e.y-=e.v*dt;e.x+=Math.sin(e.y*.02)*.3*DPR;ctx.globalAlpha=e.a*Math.min(1,e.y/(H*.4));ctx.fillStyle='#ff9a4a';ctx.fillRect(Math.round(e.x),Math.round(e.y),e.s,e.s);}ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
 for(let i=titleEmbers.length-1;i>=0;i--)if(titleEmbers[i].y<-10)titleEmbers.splice(i,1);
 if(vign)ctx.drawImage(vign,0,0);}
function draw(now){requestAnimationFrame(draw);bgmPick();let dt=Math.min(.05,(now-last)/1000);last=now;if(hitStop>0){hitStop-=dt;dt=0;}else if(slowMo>0){slowMo-=dt;dt*=.3;}T+=dt;ctx.imageSmoothingEnabled=false;
 if(!lc)return;if(!P||!map){drawTitle(dt);return;}
 const L=Math.min(1,dt*16);P.dx+=(P.x-P.dx)*L;P.dy+=(P.y-P.dy)*L;if(Math.abs(P.x-P.dx)<.01)P.dx=P.x;if(Math.abs(P.y-P.dy)<.01)P.dy=P.y;
 for(const e of enemies){e.dx+=(e.x-e.dx)*L;e.dy+=(e.y-e.dy)*L;if(e.flashD>0)e.flashD-=dt;else e.flash=Math.max(0,e.flash-dt);if(e.hitD>0)e.hitD-=dt;else e.hitT=Math.max(0,e.hitT-dt);if(e.lunge){e.lunge.t+=dt;if(e.lunge.t>.22)e.lunge=null;}if(e.anim){e.anim.t+=dt;if(e.anim.t>e.anim.dur)e.anim=null;}}
 for(const t of traps)if(t.fx>0)t.fx-=dt;
 if(P.hurtD>0)P.hurtD-=dt;else P.hurtT=Math.max(0,P.hurtT-dt);if(P.anim){P.anim.t+=dt;if(P.anim.t>P.anim.dur)P.anim=null;}
 let sx=0,sy=0;if(UI.shake===false)shake=0;if(shake>0){shake=Math.max(0,shake-dt*5);const m=shake*K*1.6;sx=Math.round(Math.sin(T*83)*m);sy=Math.round(Math.cos(T*71)*m);}
 const th=theme(),tl=tiles(),camX=Math.round(P.dx*TILE+TILE/2-cv.width/2)+sx,camY=Math.round(P.dy*TILE+TILE/2-cv.height/2)+sy;
 const W=cv.width,H=cv.height;ctx.fillStyle='#05040a';ctx.fillRect(0,0,W,H);
 const x0=Math.max(0,Math.floor(camX/TILE)),y0=Math.max(0,Math.floor(camY/TILE)),x1=Math.min(MW-1,Math.ceil((camX+W)/TILE)),y1=Math.min(MH-1,Math.ceil((camY+H)/TILE));
 const sp=(x,y)=>[Math.round(x*TILE-camX),Math.round(y*TILE-camY)];
 const lights=[{x:P.dx+.5,y:P.dy+.5,r:8.2,a:1}];
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const k=idx(x,y);if(!seen[k])continue;const[px,py]=sp(x,y);let t;
  if(map[k])t=(y>0&&map[k-MW]===0)?6:Math.floor(noise[k]*4);else t=(y+1<MH&&map[k+MW]>=1)?4:5;
  ctx.drawImage(tl,t*TS,0,TS,TS,px,py,TILE,TILE);
  if(map[k]===2){drawDoor(px,py,bossState==='sealed');if(vis[k]||seen[k])lights.push({x:x+.5,y:y+.5,r:1.6,a:.65,col:bossState==='sealed'?'#ff4a5a':'#f7d98e'});}
  const h=map[k]&&haz.get(k);if(h){drawHaz(h,px,py,x,y);if(vis[k]&&(h.type==='lava'||h.type==='fire')&&(x+y)%2===0)lights.push({x:x+.5,y:y+.5,r:1.4,a:.55,col:'#ff7a2a'});}}
 for(const tc of torches){if(!seen[idx(tc.x,tc.y)])continue;const[px,py]=sp(tc.x,tc.y);if(px<-TILE||py<-TILE||px>W||py>H)continue;drawTorch(px,py,tc.seed);}
 for(const t of traps){if(t.hidden||!seen[idx(t.x,t.y)])continue;const[px,py]=sp(t.x,t.y);if(px<-TILE||py<-TILE||px>W||py>H)continue;drawTrap(t,px,py);if(t.hot&&vis[idx(t.x,t.y)])lights.push({x:t.x+.5,y:t.y+.5,r:1.8,a:.7,col:'#ff5a2a'});}
 for(const pr of props){const k=idx(pr.x,pr.y);if(!seen[k]||!SPR[pr.n])continue;const[px,py]=sp(pr.x,pr.y);if(pr.b){ctx.fillStyle='rgba(0,0,0,.32)';ctx.beginPath();ctx.ellipse(px+TILE/2,py+TILE-1.5*K,TILE*.36,TILE*.09,0,0,6.283);ctx.fill();}sprite(pr.n,px,py);if(pr.l&&vis[k])lights.push({x:pr.x+.5,y:pr.y+.4,r:2.6+.15*Math.sin(T*3+pr.x),a:.85,col:pr.l});}
 if(seen[idx(stairs.x,stairs.y)]){const[px,py]=sp(stairs.x,stairs.y);sprite('stairs',px,py);if(stairsLocked){ctx.fillStyle='rgba(200,40,60,.32)';ctx.fillRect(px,py,TILE,TILE);ctx.strokeStyle='#ff4a5a';ctx.lineWidth=K*1.5;ctx.beginPath();ctx.moveTo(px+4*K,py+4*K);ctx.lineTo(px+12*K,py+12*K);ctx.moveTo(px+12*K,py+4*K);ctx.lineTo(px+4*K,py+12*K);ctx.stroke();}}
 for(const it of items){const k=idx(it.x,it.y);if(!seen[k])continue;const[px,py]=sp(it.x,it.y);const bob=Math.round(Math.sin(T*2.4+it.x)*K*1.2);ctx.globalAlpha=vis[k]?1:.45;
  if(it.kind==='weapon'){const r=it.w.r;if(r>=1&&vis[k]){const gr=ctx.createLinearGradient(0,py-TILE*1.2,0,py+TILE);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,RAR[r].c+'66');ctx.fillStyle=gr;ctx.fillRect(px+TILE*.3,py-TILE*1.2,TILE*.4,TILE*2.1);}
   ctx.fillStyle='rgba(0,0,0,.35)';ctx.fillRect(px+4*K,py+13*K,8*K,K);ctx.drawImage(WSPR[it.w.type],px+2*K,py+bob-K,12*K,12*K);}
  else{ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(px+4*K,py+13*K,8*K,K);sprite(it.kind,px,py+(it.kind==='chest'?0:bob));}ctx.globalAlpha=1;}
 for(const t of tele){const[px,py]=sp(t.x,t.y);ctx.fillStyle=t.chill?`rgba(150,220,255,${.2+.14*Math.sin(T*6)})`:`rgba(255,70,40,${.22+.14*Math.sin(T*6)})`;ctx.fillRect(px,py,TILE,TILE);ctx.strokeStyle=t.chill?'rgba(200,240,255,.9)':'rgba(255,140,70,.9)';ctx.lineWidth=K;ctx.strokeRect(px+K,py+K,TILE-2*K,TILE-2*K);}
 for(const e of enemies){if(e.dead||!vis[idx(e.x,e.y)])continue;const warn=e.charge?e.charge:e.fuse?[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]].map(([a,b])=>[e.x+a,e.y+b]):null;if(!warn)continue;for(const[x,y]of warn){const[px,py]=sp(x,y);ctx.fillStyle=`rgba(255,${e.fuse?140:60},40,${.2+.15*Math.sin(T*9)})`;ctx.fillRect(px,py,TILE,TILE);ctx.strokeStyle=e.fuse?'#ffb040':'#ff5a5a';ctx.lineWidth=Math.max(1,K*.7);ctx.strokeRect(px+K,py+K,TILE-2*K,TILE-2*K);}}
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const k=idx(x,y);if(seen[k]&&!vis[k]){const[px,py]=sp(x,y);ctx.fillStyle='rgba(3,2,8,.55)';ctx.fillRect(px,py,TILE,TILE);}}
 corpses=corpses.filter(c=>{if(c.delay>0){c.delay-=dt;return true;}c.t+=dt;return c.t<.5;});
 for(const c of corpses){if(c.delay>0)continue;const f=c.t/.5,[px,py]=sp(c.dx,c.dy);ctx.globalAlpha=1-f;sprite(c.spr,px,py+Math.round(f*TILE*.25),c.sc,c.flip,f<.25?SPRW:SPR);ctx.globalAlpha=1;}
 const ents=enemies.filter(e=>!e.dead&&vis[idx(e.x,e.y)]);const order=[...ents];if(!dead)order.push(P);order.sort((a,b)=>a.dy-b.dy);
 const over=[];
 for(const o of order){if(o===P){drawPlayer(camX,camY);drawFoeHint(dt,camX,camY);continue;}const e=o;let ox=0,oy=0;
  if(e.lunge){const m=Math.sin(PI*Math.min(1,e.lunge.t/.22))*.32;ox=e.lunge.dx*m;oy=e.lunge.dy*m;}
  if(e.hitT>0&&e.hitD<=0){const m=e.hitT/.18*.14;ox+=e.kx*m;oy+=e.ky*m;}
  const rem=Math.hypot(e.x-e.dx,e.y-e.dy),ph=e.x*.37+e.y*.61+(e.seed||0);let hop=0,bob=0;
  if(FLY.has(e.type))bob=Math.round(Math.sin(T*3+ph*3)*1.4)*K;
  else if(rem>.03&&!e.boss)hop=-Math.round(Math.sin(PI*Math.min(1,rem))*TILE*.12/K)*K;
  else if(!e.anim&&!e.lunge&&e.alert!==false)bob=(Math.floor(T*1.3+ph)%2)*K;
  if(rem>.5)e.mv=1;else if(e.mv&&rem<.06){e.mv=0;if(!FLY.has(e.type))for(let i=0;i<2;i++)parts.push({x:e.x+.5+rnd(-.25,.25),y:e.y+.92,vx:rnd(-.5,.5),vy:rnd(-.5,-.2),life:rnd(.2,.32),color:'#8a7f78',delay:0});}
  const px=Math.round((e.dx+ox)*TILE-camX),py=Math.round((e.dy+oy)*TILE-camY)+hop,sc=sprSc(e.spr),flip=FACE_L.has(e.spr)?e.x<P.x:e.x>P.x;
  if(e.dormant&&e.ai==='mimic'){ctx.fillStyle='rgba(0,0,0,.3)';ctx.fillRect(px+4*K,py+13*K,8*K,K);sprite('chest',px,py);continue;}
  const inWall=!walk(e.x,e.y);
  ctx.fillStyle='rgba(0,0,0,.38)';ctx.beginPath();ctx.ellipse(px+TILE/2,py-hop+TILE-1.5*K,TILE*.32*sc*(1-Math.abs(hop)/TILE),TILE*.09*sc,0,0,6.283);ctx.fill();
  if(e.ai==='phase')ctx.globalAlpha=inWall?.45:.78;
  if(e.elite||e.boss){const o2=Math.max(1,Math.floor(K/2));for(const[a,b]of[[o2,0],[-o2,0],[0,o2],[0,-o2]])sprite(e.spr,px+a,py+b,sc,flip,SPRG);}
  sprite(e.spr,px,py+bob,sc,flip,e.flash>0&&e.flashD<=0?SPRW:SPR);ctx.globalAlpha=1;
  if(e.type==='archer'){const a=e.anim,ang=a?a.ang:(flip?PI:0);drawBow(px+TILE/2+Math.cos(ang)*TILE*.25,py+TILE*.62+Math.sin(ang)*TILE*.2,ang,a&&a.t<a.dur*.5?a.t/(a.dur*.5):0,.7);}
  if(e.type==='spear')drawW('spear',px+TILE*.5+(flip?-1:1)*TILE*.22,py+TILE*.62,e.charge?Math.atan2(e.charge[0][1]-e.y,e.charge[0][0]-e.x):(flip?-PI*.75:-PI*.25),.7);
  if(e.fuse){const g=ctx.createRadialGradient(px+TILE/2,py+TILE/2,0,px+TILE/2,py+TILE/2,TILE*.7);g.addColorStop(0,`rgba(255,120,40,${.5+.3*Math.sin(T*16)})`);g.addColorStop(1,'rgba(255,120,40,0)');ctx.fillStyle=g;ctx.fillRect(px-TILE,py-TILE,TILE*3,TILE*3);}
  if(e.stolen.length){ctx.drawImage(SPR[e.stolen[0]],px+TILE*.55,py-TILE*.15,TILE*.5,TILE*.5);}
  if(e.anim&&e.anim.kind==='cast'){const g=ctx.createRadialGradient(px+TILE/2,py+TILE*.3,0,px+TILE/2,py+TILE*.3,TILE*.6*sc);g.addColorStop(0,'rgba(255,140,60,.55)');g.addColorStop(1,'rgba(255,140,60,0)');ctx.fillStyle=g;ctx.fillRect(px-TILE,py-TILE,TILE*3,TILE*3);}
  if(e.st.frozen){ctx.fillStyle='rgba(150,225,255,.32)';ctx.fillRect(px+K,py+K,TILE-2*K,TILE-2*K);ctx.strokeStyle='#d8f6ff';ctx.lineWidth=K*.8;ctx.strokeRect(px+K,py+K,TILE-2*K,TILE-2*K);}
  if(e.dormant)continue;
  over.push({e,px,py:py-Math.round((sc-1)*TILE)});}
 projs=projs.filter(p=>{if(p.delay>0){p.delay-=dt;return true;}p.t+=dt;return p.t<p.dur;});
 const PC={blood:'#ff4d6a',void:'#9a7cff',fire:'#ff8a3a',efire:'#ff5a2a',bolt:'#a6e6ff',poison:'#9be36a',ice:'#cfefff'};
 for(const p of projs){if(p.delay>0)continue;const f=p.t/p.dur,wx=p.x0+(p.x1-p.x0)*f+.5,wy=p.y0+(p.y1-p.y0)*f+.5;const x=wx*TILE-camX,y=wy*TILE-camY;const ang=Math.atan2(p.y1-p.y0,p.x1-p.x0);
  if(p.kind==='arrow'){ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.fillStyle='#a06e3c';ctx.fillRect(-6*K,-K/2,10*K,K);ctx.fillStyle='#f6f2ea';ctx.fillRect(4*K,-K,2*K,2*K);ctx.fillStyle='#e6493d';ctx.fillRect(-7*K,-K,2*K,2*K);ctx.restore();}
  else{const col=PC[p.kind]||'#fff';const r=TILE*(p.kind==='bolt'||p.kind==='ice'?.14:.2);lights.push({x:wx,y:wy,r:2.2,a:.8,col});
   ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(x,y,0,x,y,r*2.6);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(x-r*3,y-r*3,r*6,r*6);ctx.fillStyle='#fff8e0';ctx.fillRect(Math.round(x-r*.45),Math.round(y-r*.45),Math.round(r*.9),Math.round(r*.9));ctx.restore();
   if(Math.random()<.7)parts.push({x:wx+rnd(-.08,.08),y:wy+rnd(-.08,.08),vx:rnd(-.4,.4),vy:rnd(-.6,.1),life:rnd(.15,.3),color:col,delay:0});}}
 fx=fx.filter(f=>{if(f.delay>0){f.delay-=dt;return true;}f.life-=dt;return f.life>0;});
 for(const f of fx){if(f.delay>0)continue;const a=f.life/f.max;
  if(f.type==='ring'){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=f.color;ctx.globalAlpha=a;ctx.lineWidth=K*(1+2*a);ctx.beginPath();ctx.arc((f.x+.5)*TILE-camX,(f.y+.5)*TILE-camY,f.r*TILE*(1-a*.65),0,6.283);ctx.stroke();ctx.restore();}
  else if(f.type==='zap'||f.type==='bolt'){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='#fff6a0';ctx.globalAlpha=a;ctx.lineWidth=Math.max(1,K*1.1);ctx.beginPath();const ax=f.type==='bolt'?(f.x+.5)*TILE-camX:(f.x0+.5)*TILE-camX,ay=f.type==='bolt'?-10:(f.y0+.5)*TILE-camY,bx=f.type==='bolt'?ax:(f.x1+.5)*TILE-camX,by=f.type==='bolt'?(f.y+.5)*TILE-camY:(f.y1+.5)*TILE-camY;ctx.moveTo(ax,ay);const sd=f.seed||f.x*13.7;for(let i=1;i<7;i++){const t=i/7,j=Math.sin(sd+i*12.9898)*TILE*.22;ctx.lineTo(ax+(bx-ax)*t+j,ay+(by-ay)*t-j*.5);}ctx.lineTo(bx,by);ctx.stroke();ctx.lineWidth=K*3;ctx.globalAlpha=a*.25;ctx.stroke();ctx.restore();}
  else if(f.type==='cloud'){ctx.save();for(let i=0;i<7;i++){const an=i*.9+f.x,rr=f.r*TILE*(.35+.12*(i%3))*(1.25-a*.25);const cx=(f.x+.5)*TILE-camX+Math.cos(an)*f.r*TILE*.45,cy=(f.y+.5)*TILE-camY+Math.sin(an)*f.r*TILE*.35;ctx.globalAlpha=.28*a;ctx.fillStyle=f.color;ctx.beginPath();ctx.arc(cx,cy,rr,0,6.283);ctx.fill();}ctx.restore();}
  else if(f.type==='beam'){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle=f.color;ctx.lineCap='round';const ax=(f.x0+.5)*TILE-camX,ay=(f.y0+.5)*TILE-camY,bx=(f.x1+.5)*TILE-camX,by=(f.y1+.5)*TILE-camY;ctx.globalAlpha=a*.5;ctx.lineWidth=TILE*.45*a;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke();ctx.globalAlpha=a;ctx.strokeStyle='#fff';ctx.lineWidth=K*2;ctx.stroke();ctx.restore();}
  else if(f.type==='ice'){const[px,py]=sp(f.x,f.y);ctx.globalAlpha=Math.min(1,a*1.5);ctx.fillStyle='#bfefff';for(const[q,w,h]of[[2,8,7],[6,4,11],[11,7,8]])ctx.fillRect(px+q*K,py+(15-h)*K,3*K,h*K);ctx.fillStyle='#ffffff';ctx.fillRect(px+7*K,py+5*K,K,4*K);ctx.globalAlpha=1;}
  else if(f.type==='vent'){for(const[a2,b2]of[[0,0],...DIR4]){const[px,py]=sp(f.x+a2,f.y+b2);if(!walk(f.x+a2,f.y+b2))continue;ctx.globalAlpha=a;ctx.fillStyle='#ff7a2a';ctx.fillRect(px+3*K,py+(4-Math.round(a*3))*K,10*K,(10+Math.round(a*3))*K);ctx.fillStyle='#ffd36a';ctx.fillRect(px+6*K,py+7*K,4*K,6*K);ctx.globalAlpha=1;}}
  else if(f.type==='door'){const[px,py]=sp(f.x,f.y),o=Math.round((1-a)*7*K);ctx.globalAlpha=a;ctx.fillStyle='#5c3a22';ctx.fillRect(px+2*K-o,py+2*K,6*K,14*K);ctx.fillRect(px+8*K+o,py+2*K,6*K,14*K);ctx.fillStyle='#2e2e44';ctx.fillRect(px+2*K-o,py+5*K,6*K,2*K);ctx.fillRect(px+8*K+o,py+5*K,6*K,2*K);ctx.globalAlpha=1;}
  else if(f.type==='ghost'){for(let i=0;i<4;i++){const t=i/4;ctx.globalAlpha=a*.35*(1-t*.5);sprite('player',Math.round((f.x0+(f.x1-f.x0)*t)*TILE-camX),Math.round((f.y0+(f.y1-f.y0)*t)*TILE-camY),1,f.face<0,SPRG);}ctx.globalAlpha=1;}
  else if(f.type==='meteor'){const t=1-a,x=(f.x+.5+3*(1-t))*TILE-camX,y=(f.y+.5-6*(1-t))*TILE-camY;ctx.save();ctx.globalCompositeOperation='lighter';const r=TILE*.45;const g=ctx.createRadialGradient(x,y,0,x,y,r*2.5);g.addColorStop(0,'#ffe0a0');g.addColorStop(.4,'#ff6a20');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(x-r*3,y-r*3,r*6,r*6);ctx.restore();ctx.fillStyle='#5a3a2a';ctx.fillRect(Math.round(x-r*.4),Math.round(y-r*.4),Math.round(r*.8),Math.round(r*.8));parts.push({x:(x+camX)/TILE,y:(y+camY)/TILE,vx:rnd(.5,1.5),vy:rnd(-1.5,-.5),life:.35,color:'#ff8a3a',delay:0});}}
 parts=parts.filter(p=>{if(p.delay>0){p.delay-=dt;return true;}p.life-=dt;return p.life>0;});
 for(const p of parts){if(p.delay>0)continue;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.9;p.vy=p.vy*.9+dt*1.2;ctx.globalAlpha=Math.min(1,p.life*3);ctx.fillStyle=p.color;ctx.fillRect(Math.round(p.x*TILE-camX-K/2),Math.round(p.y*TILE-camY-K/2),K,K);}ctx.globalAlpha=1;
 for(const tc of torches)if(seen[idx(tc.x,tc.y)])lights.push({x:tc.x+.5,y:tc.y+.7,r:3.4+.12*Math.sin(T*2.2+tc.seed),a:.95,col:th.lt});
 for(const it of items)if(it.kind==='weapon'&&it.w.r>=1&&vis[idx(it.x,it.y)])lights.push({x:it.x+.5,y:it.y+.5,r:1.4,a:.7,col:RAR[it.w.r].c});
 if(seen[idx(stairs.x,stairs.y)])lights.push({x:stairs.x+.5,y:stairs.y+.5,r:1.6,a:.6,col:stairsLocked?'#ff4a5a':'#c4b4ff'});
 for(const f of fx)if(f.delay<=0&&f.type==='light')lights.push({x:f.x+.5,y:f.y+.5,r:f.r,a:Math.min(1,f.life/f.max*1.4),col:f.col});
 for(const e of ents)if(e.boss)lights.push({x:e.dx+.5,y:e.dy,r:e.evo?3.4:2.6,a:.7,col:{lord:'#ff4a3a',queen:'#9be36a',giant:'#9fe0ff',king:'#c49aff'}[e.kind]});
 {const g=lctx;g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);g.fillStyle='rgba(4,3,10,.78)';g.fillRect(0,0,W,H);g.globalCompositeOperation='destination-out';
  for(const l of lights){const x=l.x*TILE-camX,y=l.y*TILE-camY,r=l.r*TILE;if(x<-r||y<-r||x>W+r||y>H+r)continue;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,`rgba(0,0,0,${l.a})`);gr.addColorStop(.5,`rgba(0,0,0,${l.a*.75})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r);}
  ctx.drawImage(lc,0,0);
  ctx.save();ctx.globalCompositeOperation='lighter';for(const l of lights){if(!l.col)continue;const x=l.x*TILE-camX,y=l.y*TILE-camY,r=l.r*TILE*.8;if(x<-r||y<-r||x>W+r||y>H+r)continue;const gr=ctx.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,l.col+'2e');gr.addColorStop(1,l.col+'00');ctx.fillStyle=gr;ctx.fillRect(x-r,y-r,2*r,2*r);}ctx.restore();}
 for(const f of fx)if(f.delay<=0&&f.type==='flash'){ctx.globalAlpha=f.a*(f.life/f.max);ctx.fillStyle=f.color;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;}
 drawAmb(dt,camX,camY);
 if(vign)ctx.drawImage(vign,0,0);
 for(const{e,px,py}of over){const w=TILE-4*K;if(!e.boss&&(e.hp<e.maxHp||e.tr.length)){ctx.fillStyle='#000c';ctx.fillRect(px+2*K-1,py-2*K-1,w+2,K+2);ctx.fillStyle=e.elite?'#f2c14e':'#e5484d';ctx.fillRect(px+2*K,py-2*K,w*Math.max(0,e.hp/e.maxHp),K);}
  e.tr.forEach((t,i)=>{ctx.fillStyle='#000';ctx.fillRect(px+2*K+i*3*K-1,py-4*K-1,2*K+2,2*K+2);ctx.fillStyle=TR[t].c;ctx.fillRect(px+2*K+i*3*K,py-4*K,2*K,2*K);});
  let n=0;const pw=Math.max(8,Math.floor(TILE/3.4));ctx.font=`700 ${Math.round(pw*.8)}px 'Hahmlet',serif`;ctx.textAlign='center';ctx.textBaseline='middle';
  for(const k of['burn','poison','chill','bleed','shock']){const v=e.st[k];if(!v)continue;const bx=px+(n%3)*pw+K,by=py-5*K-pw*(1+Math.floor(n/3));ctx.fillStyle='#000a';ctx.fillRect(bx-1,by-1,pw+1,pw+1);ctx.fillStyle=STC[k];ctx.fillRect(bx,by,pw-1,pw-1);ctx.fillStyle='#120e18';ctx.fillText(v>99?'99':v,bx+pw/2,by+pw/2+1);n++;}
  {const md=Math.abs(e.x-P.x)+Math.abs(e.y-P.y);if(e.alertT>0)e.alertT-=dt;let ic=-1;
   if(e.st.stun)ic=3;else if(e.st.frozen)ic=4;
   else if(!dead&&e.alert&&e.ai!=='bomb'&&md===1)ic=9;
   else if(!dead&&e.alert&&e.range&&md<=e.range&&los(e.x,e.y,P.x,P.y))ic=8;
   else if(e.alertT>0)ic=0;else if(e.boss&&e.ph2)ic=5;else if(!e.alert&&!e.boss)ic=2;else if(e.elite)ic=6;
   if(ic>=0){const s2=Math.max(1,Math.round(K*.5)),scB=sprSc(e.spr),bob=ic===2?Math.round(Math.sin(T*2+e.x)*s2):ic===9||ic===8?0:Math.round(Math.sin(T*5+e.x)*s2*.6);
    /* 적 칸 오른쪽 위 모서리에 붙여 어느 적의 표시인지 분명하게 */
    const cx=px+Math.round(TILE*(scB>1?scB*.8:.8)),by2=py+Math.round(TILE*.42)+bob;
    ctx.globalAlpha=ic===0?Math.min(1,e.alertT*3):1;ohIcon(ic,cx,by2,s2);ctx.globalAlpha=1;}}}
 const boss=ents.find(e=>e.boss);if(boss!==undefined!==bossUI){bossUI=!!boss;document.body.classList.toggle('bossfight',bossUI);}
 if(boss){const mobB=W/DPR<620,bw=Math.round(Math.min(W*(mobB?.9:.56),560*DPR)),bh=Math.round((mobB?9:11)*DPR),bx=Math.round((W-bw)/2),by=Math.round((mobB?30:34)*DPR),fr=boss.hp/boss.maxHp;
  if(!bossGhost||bossGhost<fr)bossGhost=fr;else bossGhost=Math.max(fr,bossGhost-dt*.35);
  const g0=ctx.createLinearGradient(0,by-24*DPR,0,by+bh+10*DPR);g0.addColorStop(0,'rgba(8,4,6,0)');g0.addColorStop(.35,'rgba(8,4,6,.78)');g0.addColorStop(1,'rgba(8,4,6,0)');ctx.fillStyle=g0;ctx.fillRect(bx-30*DPR,by-24*DPR,bw+60*DPR,bh+34*DPR);
  ctx.fillStyle='#0b0507';ctx.fillRect(bx-2*DPR,by-2*DPR,bw+4*DPR,bh+4*DPR);ctx.fillStyle='#8a6a3a';ctx.fillRect(bx-DPR,by-DPR,bw+2*DPR,DPR);ctx.fillRect(bx-DPR,by+bh,bw+2*DPR,DPR);ctx.fillRect(bx-DPR,by-DPR,DPR,bh+2*DPR);ctx.fillRect(bx+bw,by-DPR,DPR,bh+2*DPR);
  ctx.fillStyle='#2a0a10';ctx.fillRect(bx,by,bw,bh);ctx.fillStyle='#f2d6a0';ctx.fillRect(bx,by,Math.round(bw*bossGhost),bh);
  const gf=ctx.createLinearGradient(0,by,0,by+bh);if(boss.ph2){const pl=.5+.5*Math.sin(T*6);gf.addColorStop(0,`rgb(255,${90+Math.round(40*pl)},120)`);gf.addColorStop(1,'#8a1040');}else{gf.addColorStop(0,'#ff5a4a');gf.addColorStop(1,'#a0141e');}
  ctx.fillStyle=gf;ctx.fillRect(bx,by,Math.max(0,Math.round(bw*fr)),bh);ctx.fillStyle='#ffffff30';ctx.fillRect(bx,by,Math.max(0,Math.round(bw*fr)),Math.max(1,Math.round(bh*.3)));
  if(!boss.ph2){const tx=bx+Math.round(bw/2);ctx.fillStyle='#ecd29a';ctx.fillRect(tx-Math.round(DPR/2),by-3*DPR,DPR,bh+6*DPR);ctx.save();ctx.translate(tx,by-4*DPR);ctx.rotate(PI/4);ctx.fillRect(-2*DPR,-2*DPR,4*DPR,4*DPR);ctx.restore();}
  const s3=Math.max(1,Math.round(DPR));ohIcon(boss.ph2?5:7,bx+8*s3,by-5*DPR,s3);
  ctx.textBaseline='alphabetic';ctx.textAlign='left';ctx.font=`700 ${Math.round((mobB?13:15)*DPR)}px 'Hahmlet',serif`;ctx.fillStyle=boss.ph2?'#ffb0c0':'#ffe7b0';ctx.fillText(boss.name+(boss.ph2?' · 2페이즈':''),bx+19*s3,by-6*DPR);
  ctx.textAlign='right';ctx.font=`700 ${Math.round((mobB?12:13)*DPR)}px 'Cinzel',serif`;ctx.fillStyle='#ecdfc6';ctx.fillText(`${Math.max(0,boss.hp)} / ${boss.maxHp}`,bx+bw,by-6*DPR);
  if(boss.tr.length){ctx.textAlign='center';ctx.font=`700 ${Math.round(11*DPR)}px 'Hahmlet',serif`;ctx.fillStyle='#c9b48a';ctx.fillText(boss.tr.map(t=>TR[t].n).join(' · '),W/2,by+bh+14*DPR);}
  ctx.textBaseline='middle';}else bossGhost=0;
 fts=fts.filter(f=>{if(f.delay>0){f.delay-=dt;return true;}f.life-=dt;return f.life>0;});ctx.textAlign='center';ctx.textBaseline='middle';
 for(const f of fts){if(f.delay>0)continue;const age=.95-f.life,y=(f.y-age*.8)*TILE-camY,x=f.x*TILE-camX,pop=1+.4*Math.max(0,1-age/.12);
  if(/^[+\-]?\d+!?$/.test(f.text)){const p=Math.max(2,Math.round(K*(f.big?.78:.52)))+(age<.1?1:0),im=pxText(f.text,f.color,p);ctx.globalAlpha=Math.min(1,f.life*3);ctx.drawImage(im,Math.round(x-im.width/2),Math.round(y-im.height/2));continue;}
  ctx.font=`700 ${Math.round(TILE*(f.big?.46:.34)*pop)}px 'Hahmlet',serif`;ctx.globalAlpha=Math.min(1,f.life*3);ctx.lineWidth=Math.max(2,K*.9);ctx.strokeStyle='#0a0710';ctx.strokeText(f.text,x,y);ctx.fillStyle=f.color;ctx.fillText(f.text,x,y);}ctx.globalAlpha=1;
 banners=banners.filter(b=>(b.t+=dt)<b.dur);const bn=banners[banners.length-1];if(bn){const f=bn.t/bn.dur,al=f<.15?f/.15:f>.75?(1-f)/.25:1;ctx.globalAlpha=al;const cy=H*.3;const g=ctx.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(10,8,16,0)');g.addColorStop(.5,'rgba(10,8,16,.8)');g.addColorStop(1,'rgba(10,8,16,0)');ctx.fillStyle=g;ctx.fillRect(0,cy-TILE*.75,W,TILE*1.5);ctx.fillStyle=bn.color;ctx.fillRect(W*.3,cy-TILE*.75,W*.4,Math.max(1,K/2));ctx.fillRect(W*.3,cy+TILE*.75,W*.4,Math.max(1,K/2));ctx.font=`700 ${Math.round(TILE*.62)}px 'Hahmlet',serif`;ctx.fillStyle=bn.color;ctx.fillText(bn.text,W/2,cy-TILE*.15);ctx.font=`700 ${Math.round(TILE*.3)}px 'Hahmlet',serif`;ctx.fillStyle='#e9e4f2';ctx.fillText(bn.sub,W/2,cy+TILE*.4);ctx.globalAlpha=1;}
 const mob=W/DPR<620,ms=Math.max(1,Math.round((mob?1.2:2)*DPR)),mw=MW*ms,mh=MH*ms,mx=W-mw-Math.round(8*DPR),my=Math.round((boss&&mob?60:8)*DPR);
 ctx.fillStyle='rgba(8,6,12,.72)';ctx.fillRect(mx-4,my-4,mw+8,mh+8);ctx.strokeStyle='#5a5370';ctx.lineWidth=1;ctx.strokeRect(mx-4.5,my-4.5,mw+9,mh+9);
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const k=idx(x,y);if(!seen[k]||!map[k])continue;const h=haz.get(k);ctx.fillStyle=map[k]===2?'#f7d98e':h?(h.type==='lava'?'#a8401a':h.type==='mire'?'#3f6a32':h.type==='frost'?'#5a7898':'#6b6380'):vis[k]?'#6b6380':'#37313f';ctx.fillRect(mx+x*ms,my+y*ms,ms,ms);}
 for(const t of traps)if(!t.hidden&&seen[idx(t.x,t.y)]){ctx.fillStyle='#ff8a3a';ctx.fillRect(mx+t.x*ms,my+t.y*ms,ms,ms);}
 if(seen[idx(stairs.x,stairs.y)]){ctx.fillStyle=stairsLocked?'#ff4a5a':'#f2c14e';ctx.fillRect(mx+stairs.x*ms-ms/2,my+stairs.y*ms-ms/2,ms*2,ms*2);}
 for(const it of items)if(it.kind==='weapon'&&seen[idx(it.x,it.y)]){ctx.fillStyle=RAR[it.w.r].c;ctx.fillRect(mx+it.x*ms,my+it.y*ms,ms,ms);}
 for(const e of ents)if(!e.dormant){ctx.fillStyle=e.boss?'#ff2a2a':'#e5484d';ctx.fillRect(mx+e.x*ms,my+e.y*ms,ms,ms);}
 ctx.fillStyle='#fff';ctx.fillRect(mx+P.x*ms-ms/2,my+P.y*ms-ms/2,ms*2,ms*2);}
function drawFoeHint(dt,camX,camY){if(!foeHint)return;foeHint.t-=dt;if(foeHint.t<=0){foeHint=null;return;}const al=Math.min(1,foeHint.t/.4),pcx=(P.dx+.5)*TILE-camX,pcy=(P.dy+.5)*TILE-camY;
 for(const e of foeHint.list){if(e.dead)continue;const ex=(e.dx+.5)*TILE-camX,ey=(e.dy+.5)*TILE-camY,an=Math.atan2(ey-pcy,ex-pcx),r=TILE*(.78+.08*Math.sin(T*10));
  ctx.save();ctx.globalAlpha=al;ctx.translate(Math.round(pcx+Math.cos(an)*r),Math.round(pcy+Math.sin(an)*r));ctx.rotate(an);const k=Math.max(2,Math.round(K*.75));
  ctx.fillStyle='#120d18';ctx.beginPath();ctx.moveTo(5*k,0);ctx.lineTo(-3*k,-4.4*k);ctx.lineTo(-1*k,0);ctx.lineTo(-3*k,4.4*k);ctx.closePath();ctx.fill();
  ctx.fillStyle='#ff4a4a';ctx.beginPath();ctx.moveTo(3.6*k,0);ctx.lineTo(-2*k,-3.1*k);ctx.lineTo(-.4*k,0);ctx.lineTo(-2*k,3.1*k);ctx.closePath();ctx.fill();ctx.restore();
  ctx.save();ctx.globalAlpha=al*(.5+.5*Math.sin(T*10));ctx.strokeStyle='#ff4a4a';ctx.lineWidth=Math.max(2,K*.5);const[qx,qy]=[Math.round(e.dx*TILE-camX),Math.round(e.dy*TILE-camY)];ctx.strokeRect(qx+K,qy+K,TILE-2*K,TILE-2*K);ctx.restore();}}
function drawPlayer(camX,camY){const a=P.anim,melee=a&&['swing','cleave','stab','thrust','slam','bash'].includes(a.kind);let ox=0,oy=0;
 if(melee){const m=Math.sin(PI*Math.min(1,a.t/a.dur))*.2;ox=Math.cos(a.ang)*m;oy=Math.sin(a.ang)*m;}
 const rem=Math.hypot(P.x-P.dx,P.y-P.dy),hop=rem>.03?-Math.round(Math.sin(PI*Math.min(1,rem))*TILE*.13/K)*K:0,bob=(!a&&rem<.03)?(Math.floor(T*1.2)%2)*K:0;
 if(rem>.5)P.mv=1;else if(P.mv&&rem<.06){P.mv=0;for(let i=0;i<3;i++)parts.push({x:P.x+.5+rnd(-.25,.25),y:P.y+.92,vx:rnd(-.6,.6),vy:rnd(-.6,-.2),life:rnd(.2,.34),color:'#8a7f78',delay:0});}
 const px=Math.round((P.dx+ox)*TILE-camX),py=Math.round((P.dy+oy)*TILE-camY)+hop+bob;
 ctx.fillStyle='rgba(0,0,0,.38)';ctx.beginPath();ctx.ellipse(px+TILE/2,py-hop-bob+TILE-1.5*K,TILE*.3*(1-Math.abs(hop)/TILE),TILE*.09,0,0,6.283);ctx.fill();
 if(P.storm>0){ctx.save();ctx.globalCompositeOperation='lighter';for(let i=0;i<3;i++){const an=T*5+i*2.094;drawW(P.weapon.type,px+TILE/2+Math.cos(an)*TILE*.75,py+TILE/2+Math.sin(an)*TILE*.55,an+PI/2,.6);}ctx.restore();}
 const hurt=P.hurtT>0&&P.hurtD<=0,w=P.weapon.type,cx=px+TILE/2,cy=py+TILE*.62,f=a?Math.min(1,a.t/a.dur):0;
 if(!a&&w==='bow')drawBow(cx+P.face*TILE*.44,cy,P.face<0?PI:0,0,.85);
 sprite('player',px,py,1,P.face<0,hurt?SPRR:SPR);
 if(!a){if(w==='bow'){}else drawW(w,cx+P.face*TILE*.24,cy+K,P.face<0?-PI*.72:-PI*.28);}
 else switch(a.kind){
  case'swing':case'bash':{const ang=a.ang-1.8+3.2*easeOut(f);drawSlash(cx,cy,a.ang-1.8,ang,TILE*.95,f,'#ffffff',a.kind==='bash'?1.8:3.2);if(w==='bow')drawBow(cx,cy,ang,0);else drawW(w,cx,cy,ang);break;}
  case'cleave':{const ang=a.ang-2.3+4.6*easeOut(f);drawSlash(cx,cy,a.ang-2.3,ang,TILE*1.1,f,'#ffe6c0',3.4);drawW(w,cx,cy,ang,.85);break;}
  case'slam':{const e2=f<.6?f/.6:1,ang=a.ang-2.6+2.7*e2*e2;drawSlash(cx,cy,a.ang-2.6,ang,TILE,f,'#ffe9b0',3.2);drawW(w,cx,cy,ang,.85);break;}
  case'stab':case'thrust':{const reach=(a.kind==='thrust'?.85:.55)*TILE*Math.sin(PI*f);const hx=cx+Math.cos(a.ang)*reach,hy=cy+Math.sin(a.ang)*reach;ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=(1-f)*.8;ctx.strokeStyle='#fff';ctx.lineWidth=K*1.4;ctx.beginPath();ctx.moveTo(cx+Math.cos(a.ang)*TILE*.3,cy+Math.sin(a.ang)*TILE*.3);ctx.lineTo(hx+Math.cos(a.ang)*TILE*.7,hy+Math.sin(a.ang)*TILE*.7);ctx.stroke();ctx.restore();drawW(w,hx,hy,a.ang);break;}
  case'spin':{const ang=a.ang+PI*2*easeOut(f);drawSlash(cx,cy,ang-2.2,ang,TILE*1.05,f*.8,'#ffffff',2.4);if(w==='bow')drawBow(cx,cy,ang,0);else drawW(w,cx,cy,ang);break;}
  case'bow':{const pull=f<.45?f/.45:0;drawBow(cx+Math.cos(a.ang)*TILE*.32,cy+Math.sin(a.ang)*TILE*.25,a.ang,pull);break;}
  case'staff':case'cast':{const ang=a.kind==='staff'?a.ang:-PI/2+.25*P.face;const tx=cx+Math.cos(ang)*TILE*.75,ty=cy+Math.sin(ang)*TILE*.75;if(w==='bow')drawBow(cx+P.face*TILE*.3,cy,P.face<0?PI:0,0);else drawW(w,cx+P.face*TILE*.15,cy,ang);if(f<.7){ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(tx,ty,0,tx,ty,TILE*.5);g.addColorStop(0,a.kind==='staff'?'#c8f0ff':'#ffe6b0');g.addColorStop(1,'rgba(0,0,0,0)');ctx.globalAlpha=1-f/.7;ctx.fillStyle=g;ctx.fillRect(tx-TILE,ty-TILE,TILE*2,TILE*2);ctx.restore();}break;}}
 if(P.shield>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(124,199,255,.65)';ctx.lineWidth=K;ctx.beginPath();ctx.arc(px+TILE/2,py+TILE/2,TILE*.62,0,6.283);ctx.stroke();ctx.restore();}
 if(P.skip>0||P.pst.chill>=2){ctx.strokeStyle='#bfefff';ctx.lineWidth=K*.8;ctx.strokeRect(px+K,py+K,TILE-2*K,TILE-2*K);}}

/* ================= 입력 ================= */
const KM={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
document.addEventListener('keydown',ev=>{const k=ev.key.toLowerCase();
 if(titleOn()){titleKey(k,ev);return;}
 if(travel&&!modalOpen&&k!=='shift'){stopTravel();if(k==='x')return;}
 if(modalOpen){if(k===' '&&$('bossIntro').classList.contains('on')){ev.preventDefault();closeBossIntro();return;}if(/^[1-9]$/.test(k)&&MK.num&&MK.num[+k-1]){ev.preventDefault();MK.num[+k-1]();return;}if(k==='enter'&&MK.enter){ev.preventDefault();MK.enter();return;}if(k==='r'&&MK.r){MK.r();return;}if(k==='m'&&MK.m){MK.m();return;}if(k==='escape'&&MK.esc){MK.esc();}return;}
 if(!P)return;
 if(KM[k]){ev.preventDefault();tryMove(...KM[k]);return;}
 if(/^[1-6]$/.test(k)){castSkill(+k-1);return;}
 if(k==='7'){castAwk();return;}
 if(k===' '||k==='.'){ev.preventDefault();waitTurn();return;}
 if(k==='f'){shoot();return;}if(k==='q'){usePot('hp');return;}if(k==='e'){usePot('mp');return;}
 if(k==='enter'||k==='>'){ev.preventDefault();if(!openBossDoor())descend();return;}
 if(k==='m'){SND.mute=!SND.mute;sndApply();banner(SND.mute?'소리 끔':'소리 켬','M','#c9a25c');return;}
 if(k==='escape'&&$('side').classList.contains('open')){$('side').classList.remove('open');return;}
 if(k==='g'){const ch=$('wChip');if(ch&&ch.classList.contains('on'))ch.click();return;}if(k==='x'){toggleExplore();return;}
 if(k==='c'){if(!modalOpen)showCodex();return;}
 if(k==='?'||k==='h'){showHelp();}});
$('skills').addEventListener('click',ev=>{if(ev.target.closest('.sk[data-awk]')){castAwk();return;}const b=ev.target.closest('.sk[data-i]');if(b)castSkill(+b.dataset.i);});
$('bHp').onclick=()=>usePot('hp');$('bMp').onclick=()=>usePot('mp');$('bWait').onclick=waitTurn;$('bDown').onclick=()=>{if(!openBossDoor())descend();};$('bossIntro').addEventListener('click',closeBossIntro);for(const k in(window.BOSSIMG||{})){const im=new Image();im.src=BOSSIMG[k];}$('bShoot').onclick=shoot;$('bExplore').onclick=toggleExplore;
window.addEventListener('pagehide',saveGame);$('cxBack').onclick=()=>MK.esc&&MK.esc();window.addEventListener('resize',()=>{if($('codexScr').classList.contains('on'))fitCodex();});$('shopBack').onclick=()=>MK.esc&&MK.esc();window.addEventListener('resize',()=>{if($('shopScr').classList.contains('on'))fitShop();});$('tMenu').addEventListener('click',ev=>{const b=ev.target.closest('.t-mi');if(b)titleAct(+b.dataset.i);});$('tYes').onclick=()=>{tConfirm=false;hideTitle();startRun();};$('tNo').onclick=()=>{tConfirm=false;renderTitle();};document.addEventListener('visibilitychange',()=>{if(document.hidden)saveGame();});
$('helpBtn').onclick=showHelp;$('drawerBtn').onclick=()=>{$('side').classList.toggle('open');updateUI();};$('closeD').onclick=()=>$('side').classList.remove('open');
$('sndBtn').onclick=()=>showSettings();$('menuBtn').onclick=showMenu;applyDpad();$('sndBtn').classList.toggle('mute',!!SND.mute);$('tCfg').onclick=()=>{hideTitle();showSettings(showTitle);};
const DP={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]};let hold=null;const stopHold=()=>{if(hold){clearInterval(hold);hold=null;}};
document.querySelectorAll('[data-d]').forEach(b=>{b.addEventListener('pointerdown',ev=>{ev.preventDefault();stopTravel();const d=b.dataset.d;const go=()=>{if(d==='w')waitTurn();else tryMove(...DP[d]);};go();stopHold();if(d!=='w')hold=setInterval(go,170);});['pointerup','pointerleave','pointercancel'].forEach(t=>b.addEventListener(t,stopHold));});
function cvAct(ev){if(!P||modalOpen)return;$('side').classList.remove('open');const[tx,ty]=tileAt(ev);{const dd=adjDoor();if(dd&&dd.x===tx&&dd.y===ty&&bossState==='closed'){openBossDoor();return;}}if(travel){stopTravel();return;}const dx=tx-P.x,dy=ty-P.y;if(cheb(tx,ty,P.x,P.y)>1&&tx>=0&&ty>=0&&tx<MW&&ty<MH&&seen[idx(tx,ty)]&&walk(tx,ty)&&!enemyAt(tx,ty)&&!visFoes().length){startTravel('go',tx,ty);return;}if(!dx&&!dy){if(P.x===stairs.x&&P.y===stairs.y)descend();else waitTurn();return;}if(Math.abs(dx)>=Math.abs(dy))tryMove(Math.sign(dx),0);else tryMove(0,Math.sign(dy));}
let cvPress=null;cv.addEventListener('pointerdown',ev=>{if(ev.pointerType==='mouse'){cvAct(ev);return;}cvPress={x:ev.clientX,y:ev.clientY,ev};});
cv.addEventListener('pointerup',ev=>{const p=cvPress;cvPress=null;if(!p||lpFired)return;if(Math.hypot(ev.clientX-p.x,ev.clientY-p.y)>14)return;cvAct(p.ev);});
window.addEventListener('resize',resize);new ResizeObserver(resize).observe(stage);
resize();requestAnimationFrame(draw);showTitle();renderLog();
window.__abyss={die:c=>die(c),awkCut:(...a)=>awkCut(...a),floorTrans:()=>floorTrans(),get P(){return P},get enemies(){return enemies},get items(){return items},get traps(){return traps},get haz(){return haz},get floor(){return floor},get dead(){return dead},get modalOpen(){return modalOpen},get stairs(){return stairs},get stairsLocked(){return stairsLocked},get MK(){return MK},get bossDoors(){return bossDoors},get bossState(){return bossState},get travel(){return travel},get pending(){return pending},get META(){return META},buyShop:id=>{const x=shopNodes().find(o=>o.id===id);const ok=!!(x&&shopBuy(x));if($('shopScr').classList.contains('on'))renderShop();return ok;},bossPhase2,dmgE:(e,d)=>dmgEnemy(e,d,"#fff"),showShop,showSettings,get SND(){return SND},bgmState:()=>({want:bgmWant,cur:bgmCur&&bgmCur.k,el:!!(bgmCur&&bgmCur.el),gestured}),gainStone,renderShop,castAwk,AWK,showPromo,makeCode,readCode,mergeMeta,showExport,showImport,showCodex,showTitle,titleAct,titleOn,nextStep,visFoes,skCost,adjDoor,usePot,isFront,get SK(){return SK},get CARD_SCH(){return CARD_SCH},get turn(){return turn},openNext,jobName,rt:k=>rt(k),rc:k=>rc(k),checkJobs,saveGame,loadSave,resumeRun,startTravel,toggleExplore,openBossDoor,closeBossIntro,tryMove,castSkill,descend,shoot,waitTurn,startRun,applyCard,makeWeapon,makeEnemy,setFloor:f=>{floor=f;genFloor();updateUI();},walk,updateUI,S,regenCap,mpCap};
}
