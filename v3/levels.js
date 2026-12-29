// Town coordinates are zero-based. A row is nine yards wide.
const W=9,H=12,atCell=(x,y)=>y*W+x;
function town(name,tip,darts,rows,opts={}){
 const line=rows.join('');
 if(rows.length!==H||rows.some(r=>r.length!==W)||line.split('D').length!==2||line.split('C').length!==2)throw Error(name);
 const find=c=>line.indexOf(c),all=c=>Array.from(line,(v,i)=>v===c?i:-1).filter(i=>i>=0);
 const l={name,tip,darts,map:line.replace(/[DSO]/g,'.'),dog:find('D'),home:find('C'),starts:all('S'),
  plate:find('='),barrel:find('O'),gate:find('G'),rails:all('|'),patrol:[],face:0,period:1,shift:0,
  ...opts};
 l.all=(1<<l.starts.length)-1;
 return l;
}
const levels=[
town('First roundup','Tap along a clear lane. Tap again to stop. Hold an object to learn about it.',0,[
'..H...H..',
'.S..#..C.',
'..#.#.#..',
'..#...#..',
'....H..S.',
'H.#...#..',
'..###..#.',
'....S....',
'.#..#..H.',
'.D..#....',
'...#..#..',
'.H......#'],{face:1}),
town('Mud Street','Push a barrel one square to cover mud. Double back through your flock anytime.',0,[
'H...#..H.',
'..S...S..',
'.#.#.#.#.',
'...#.#...',
'H..#.#..H',
'...#~#...',
'.#S.OD.#.',
'...#.#...',
'.#...#.#.',
'.S.#...C.',
'...#.#...',
'.H.....H.'],{face:3}),
town('Two ways in','A sheep on brass holds the striped gate. A dart flips the latch. The west lane stays open.',1,[
'...H.....',
'.S...#..S',
'..##.#.#.',
'..#......',
'H...H.##.',
'..#....S.',
'.D=...!..',
'..#..#...',
'.###G####',
'..#...#..',
'...#C....',
'.H....H..'],{face:1}),
town('Barrel Junction','Push or dart the barrel. Watch the rail clock for the last sheep. The bell adds one beat.',2,[
'..H.|..H.',
'.S..|.#C.',
'..#.|....',
'H..T|.##.',
'..#.|..S.',
'....|.#..',
'....|....',
'...~|....',
'.#SO|.#..',
'..#.|..H.',
'..D.|.S..',
'H...|...#'],{period:8,phase:2,shift:1}),
town('Coyote Bend','A long line crosses the patrol. Reverse it or bank a smaller flock.',1,[
'.H.....H.',
'...#C#...',
'.S.....S.',
'.##.G.##.',
'..#...#..',
'.........',
'H..#=#..H',
'..S......',
'.#.#.#.S.',
'...#.#...',
'.D...!..H',
'..H......'],{patrol:[46,47,48,49,50,51,52,61,70,69,68,67,66,65,64,55],offset:0}),
town('Timber Hollow','Bank strays before the wolf closes in, or spend your dart to keep the flock together.',1,[
'..H...H..',
'.S..#..C.',
'.#..#.#..',
'....#....',
'..H.#.S.#',
'.S..~....',
'..#.#..H.',
'....#....',
'.#..#.##.',
'...D#.S..',
'.H.....#.',
'...#.....'],{wolf:23,face:0}),
town('Tumbleweed Row','A long tail can tangle. Pause the weed or roll the barrel for a shorter crossing.',1,[
'.H.....H.',
'...#.#...',
'.S..#..S.',
'..#...#..',
'..H.#.H..',
'#.......#',
'.....#.C.',
'.#..~..#.',
'.S..O..S.',
'..#...#..',
'..H.D.H..',
'.........'],{weed:49,drift:1}),
town('High Noon','One dart for a hat, switch or barrel. His shot catches the first sheep in sight.',1,[
'..H...#..',
'.S..#..C.',
'..#..#.#.',
'....#....',
'.#...#.S.',
'.#~#M#G#.',
'..O...!..',
'.S.......',
'.#....#S.',
'....H...H',
'.D.......',
'..#......'],{gun:49,gaze:2}),
town('Cloudburst','The storm scatters followers. Take the long way or dry a shortcut for six steps.',1,[
'.#...H...',
'...S.#.C.',
'H.#....#.',
'....#....',
'.S.....S.',
'..#...#..',
'.###~###.',
'..V.S.#..',
'...#.#...',
'.#....#..',
'....D..H.',
'H...#....'],{storm:8,strikes:[40,11,34],rain:[39,68,24],valve:58,dryFor:6}),
town('Brass Canyon','Watch where the rock lands. Weight on the plate keeps the gate open.',1,[
'...H.C.H.',
'.........',
'###.#G###',
'....#....',
'.S..#.=S.',
'..#...#..',
'..H.#.H..',
'.........',
'.##...##.',
'.S..D..S.',
'..#...#..',
'H.......H'],{rockEvery:12,rocks:[42,48]}),
town('Rattlesnake Pass','Let a rock hold the plate or shoot it early. Watch the patrol until the last sheep clears.',1,[
'..H.C.H..',
'.......#.',
'####G###.',
'.........',
'..#.=.#..',
'.........',
'.S...#.S.',
'H...~...H',
'.#..#..#.',
'.S.....S.',
'....D....',
'..H...H..'],{rockEvery:10,rocks:[57,40,60],patrol:[28,29,30,31,32,33,34,43,52,51,50,49,48,47,46,37],offset:5})
];
const townNumber=i=>i<9?String(i+1):i===9?'9½':'10';
function dailyIndex(day){
 // Each local calendar date uses the same town on every device.
 let seed=17;
 for(const c of day)seed=(Math.imul(seed,31)+c.charCodeAt(0))>>>0;
 seed=Math.imul(seed^(seed>>>16),0x45d9f3b);
 return ((seed^(seed>>>16))>>>0)%levels.length;
}
function starsFor(run,par){
 if(run.t<par.steps&&run.trips<=par.trips)return 3;
 return run.t<=par.steps?2:1;
}
