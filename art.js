// Each sprite uses a 100-unit local coordinate system.
const ink='#382837',cream='#fff4cf';
function path(d,f,s=ink,w=4) {return '<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"/>'}
function oval(x,y,rx,ry,f,s="none",w=3) {return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>'}
function group(t,a,cls=""){return '<g class="'+cls+'" transform="'+t+'">'+a+'</g>'}
const shade=oval(50,86,37,8,'#60351938');
const dart=path('M8 42H73V57H8L16 50Z','#ffcf59',ink,5)+path('M6 33L30 42V57L6 67L12 50Z','#52ccc1',ink,5)+path('M62 40Q78 41 82 25Q94 19 94 31V69Q94 81 82 75Q78 59 62 60Z','#ff3528',ink,5)+path('M88 33V49','none','#ffc190',4);
const holster=path('M14 61L35 70L28 90L10 84Z','#ad5532')+path('M15 64L13 43H24L30 66Z','#39bebf')+path('M14 48L11 34L23 32L25 46Z','#f7cd50',ink,3)+path('M10 36L3 32L2 25L28 21L29 28L23 34Z','#ff3329',ink,3)+path('M6 28L22 25','none','#ffbf99',3)+path('M11 61L33 65L31 74L9 70Z','#eb9951',ink,3)+oval(21,68,2,2,cream);
function dog(armed){
 return shade+path('M24 57Q9 78 6 51Q-5 78 26 83Z','#5a4140')+
 path('M29 53Q14 57 22 82Q18 93 41 89L45 83L57 85Q62 94 77 87L73 76Q83 56 64 50Z','#3c3540')+
 path('M35 70L46 73L42 89Q24 94 29 84Z M62 71L72 74L79 87Q60 94 61 84Z',cream,ink,3)+
 path('M27 47L24 72L41 68L57 79L76 53Z','#ed4932')+path('M32 61L49 69','none','#ffbd58',3)+
 path('M28 39L21 12Q22 3 39 15L46 21Q55 15 66 20L78 5Q88 2 87 28L84 42Q99 61 71 64Q52 72 35 55Q24 57 28 39Z','#433d48')+
 path('M30 30L27 16L41 26 M73 24L82 12L81 29','#bd7155','none')+
 path('M49 20Q60 17 62 25L64 42Q93 37 88 53Q86 63 71 63Q45 70 42 50L54 40Z',cream,'none')+
 path('M51 51Q55 76 68 64L68 54Z','#fc8069',ink,3)+oval(44,36,4,6,ink)+oval(73,34,3.5,5.5,ink)+oval(45,34,1.6,2,'white')+oval(74,32,1.5,2,'white')+
 path('M60 42Q67 38 76 42Q78 48 68 52Q60 51 60 42Z',ink,ink,2)+oval(66,44,3,1.5,'white')+path('M68 51Q69 60 83 54M68 52Q64 61 53 54','none',ink,3)+
 path('M35 29L43 26M69 25L75 25','none','#f3ac57',4)+(armed?holster:'');
}
function sheep(blink=false){
 return shade+path('M27 65V86H36L40 70M60 66L64 86H73V64',ink)+
 path('M21 70Q5 64 13 50Q4 33 22 28Q21 13 39 16Q56 3 66 19Q83 14 86 34Q99 40 88 55Q94 73 75 74Q67 88 51 79Q33 86 21 70Z','#fff9df')+
 path('M19 57Q26 76 39 67Q49 80 65 68Q78 75 85 57Q86 73 74 71Q68 84 51 75Q37 83 23 68Z','#ebc68a','none')+
 path('M38 40Q11 27 18 45Q27 54 37 49M63 40Q89 27 83 45Q78 54 64 49','#865653',ink,3)+
 path('M33 43Q29 69 50 70Q73 69 68 43L58 32L44 34Z','#554350',ink,3)+
 path('M31 38Q24 27 39 26Q46 14 57 24Q72 22 70 34Q66 44 55 39Q48 47 40 39Q34 43 31 38Z','#fffbe6',ink,3)+
 (blink?path('M39 52H47M55 52H63','none',cream,3):oval(43,51,3,4,cream)+oval(59,51,3,4,cream))+oval(51,61,4,2,'#ffafa1');
}
function coyote(){
 return shade+path('M41 76Q2 92 8 54L4 43L20 49L28 63L47 54Z','#b45735')+
 path('M33 50Q22 69 38 85L48 84L46 76H63L67 86H79L73 53Z','#db763b')+
 path('M32 43L19 7Q28 1 47 25L61 24L79 5Q85 18 79 40L92 51L80 54L83 61L63 65Q47 69 33 57L21 55L29 49L21 44Z','#e28642')+
 path('M33 32L26 15L42 29M66 30L77 15L74 33','#864549','none')+
 path('M36 45L56 54L66 48L87 47L80 54Q77 64 57 62Z',cream,'none')+
 oval(84,49,7,5,ink)+oval(48,42,4,5,ink)+oval(70,40,3,4,ink)+path('M41 32L51 35M66 34L73 31M58 54Q65 61 75 55','none',ink,3);
}
const barrel=shade+path('M19 23Q49 6 81 23Q92 50 81 78Q50 95 19 78Q8 52 19 23Z','#bd662e')+
 path('M34 25Q27 49 34 81M52 25V84M69 23Q76 49 69 81','none','#813e27',3)+
 path('M15 32Q50 45 85 32V43Q50 56 15 43Z M15 60Q50 72 85 60V71Q50 83 16 71Z','#92a0a0',ink,3)+oval(50,22,31,10,'#e8a94f',ink,4)+oval(50,22,22,5,'#a4532e');
const bell=shade+oval(50,21,8,11,'#efa737',ink,4)+oval(50,75,10,10,'#ed8c20',ink,4)+path('M20 63Q32 53 30 39C32 12 68 12 70 39Q69 53 80 63V71H20Z','#ffb52e')+path('M40 39L38 50M28 63H72','none','#ffef91',6);
function rect(x,y,w,h,r,f,s='none',sw=3){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+sw+'"/>'}
function label(x,y,size,t,f=cream){return '<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" font-weight="1000" fill="'+f+'">'+t+'</text>'}
const wood='#69371f',gold='#ffce57',turq='#267e75';
const post=rect(9,21,14,62,3,'#bb6432',wood,4)+rect(9,20,14,9,3,'#ffd075',wood,3);
function fence(seed){
 let a=shade+path('M4 66H96V79H4Z M4 40H96V54H4Z','#c57d3f',wood,4)+path('M6 43H94M6 68H94','none','#ffc56f',3)+post+group('translate(68 0)',post);
 for(let x of [16,84])for(let y of [47,72])a+=oval(x,y,2.5,2.5,wood);
 return a+path(seed%2?'M20 87L19 74L26 82L34 72L30 87Z':'M62 84L55 75L67 78L74 63L75 82L83 78L80 86Z','#778438','#526029',2)
}
const cactus=shade+path('M40 85V65Q9 67 12 37Q19 26 26 37V46Q26 50 40 50V19Q51 4 62 19V57Q76 57 76 47V35Q84 23 91 35V49Q92 72 62 72V85Z','#579453','#36583b',4)+path('M48 23V79M20 39V44M83 36V46','none','#a4c961',5)+path('M41 15L34 6L48 8L56 1L58 14Z','#f4563f',wood,3)+oval(31,84,13,6,'#d88e56',wood,3);
const shop=shade+rect(9,21,82,64,3,'#b75035',wood,4)+rect(16,6,68,32,3,'#db8143',wood,4)+label(50,27,16,'STORE')+rect(33,51,34,34,1,wood)+path('M3 49L12 33H88L97 49Z',cream,wood,4)+path('M17 36H30L26 48H11Z M43 36H57V48H43Z M70 36H83L89 48H74Z','#e15039','none')+rect(14,57,12,16,1,'#88c3be',wood)+rect(73,57,12,16,1,'#88c3be',wood);
const pen=rect(4,12,92,80,11,'#89b985','#3e6353',4)+rect(11,20,78,64,8,'#459287')+post+group('translate(68 0)',post)+rect(3,4,94,30,4,turq,ink,4)+label(50,25,17,'CORRAL')+path('M18 38V49M18 63V74M86 38V49M86 63V74','none',cream,9)+path('M30 61L50 44L70 61H59V76H41V61Z',cream,'none');
const train=rect(14,0,72,98,10,'#344454',ink,4)+rect(20,7,60,43,6,'#bb5138',ink,4)+rect(27,15,46,23,3,'#89babc',ink,4)+oval(50,63,14,14,gold,ink,4)+path('M14 82H86L93 97H7Z','#ce5b3b',ink,4)+path('M24 87H76','none',cream,5);
const track=rect(0,0,100,100,0,'#b8815b')+[0,33,66].map(y=>rect(4,y,92,19,2,'#834527',wood,3)).join('')+[19,69].map(x=>rect(x,0,12,100,0,'#99adad',ink,3)+rect(x+2,0,3,100,0,cream)).join('');
const plate=oval(50,64,43,24,'#c17a31',wood,5)+oval(50,55,43,24,gold,wood,4)+oval(50,55,31,15,'#ffdd76','#ad622a',3)+path('M50 44L63 55L50 66L37 55Z',wood,'none');
const lever=rect(18,24,64,61,8,'#b8692d',wood,4)+rect(25,29,50,48,5,gold,wood,3)+rect(44,35,12,36,4,wood)+path('M50 55L68 25','none',ink,8)+oval(68,25,13,13,'#ee4e29',ink,4);
const cross=path('M16 11L84 47M16 47L84 11','none',ink,14)+path('M16 11L84 47M16 47L84 11','none',cream,8);
function terrain(l,s,i) {
 const c=l.map[i];
 switch(c){
 case '#':return i%4===2?cactus:fence(i);
 case 'H':return shop;
 case 'C':return pen;
 case '!':return s.latch?group('translate(0 100) scale(1 -1)',lever):lever;
 case 'G':return post+group('translate(68 0)',post)+(isOpen(l,s)?'':rect(4,34,92,38,3,gold,wood,5)+path('M15 66L30 40M40 66L55 40M65 66L80 40','none','#b34f29',9));
 case '=':return plate;
 case '~':return path('M2 46Q14 13 40 29Q80 4 97 46Q105 77 78 80Q60 98 26 83Q-3 82 2 46Z','#905032',wood,3)+path('M20 52H44M48 65H78','none','#d58a52',5);
 case '_':return path('M8 0H88L97 34L83 51L94 72L87 100H14L6 70L18 47L4 29Z','#59364a',wood,4)+path('M19 15L31 31L25 49M70 65L78 84','none','#a95735',6);
 case '|':return track+(!s.phase?train:'');
 case 'B':return bell;
 case 'T':return cross+group('translate(7 20) scale(.85)',bell)+rect(59,63,40,30,6,turq,ink)+label(79,85,22,l.shift>0?'+1':'−1');
 default:return '';
 }
}
