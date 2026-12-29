const assert=require('node:assert/strict'),fs=require('node:fs');
const {levels,initial,turn,ray,weedPath,wolfStep,isOpen,sight,rock,mud,letters,grid}=new Function(
 ['levels','game'].map(x=>fs.readFileSync(x+'.js','utf8')).join('\n')+
 ';return {levels,initial,turn,ray,weedPath,wolfStep,isOpen,sight,rock,mud,letters,grid}')();
let l,s;
function set(level,custom){l=levels[level-1];s={...initial(l),...custom}}
function step(c){const r=turn(l,s,letters.indexOf(c));assert(r,'blocked '+c+' on '+l.name);s=r.s;return r.e}
for(let i=0;i<11;i++){
 set(i+1);
 assert.equal(turn(l,s,4+(s.face+2)%4),null);
 for(const a of [0,1,2,3,4,5,6,7]){
  const before=JSON.stringify(s),r=turn(l,s,a);
  assert.equal(JSON.stringify(s),before);
  if(r){assert.equal(r.s.t,1);assert.equal(r.s.darts,s.darts-(a>=4?1:0))}
 }
}
set(1,{dog:15,tail:[14],ids:[0],stuck:[0]});
step('R');assert.equal(s.home,1);step('L');assert.equal(s.home,1);
set(1,{dog:15,tail:[14,13],ids:[0,1],stuck:[0,0]});
assert(step('L').squeeze);assert.deepEqual(s.tail,[15,14]);
for(const a of ['U','u']){
 set(4,{dog:84,face:0});step(a);assert.equal(s.barrel,66);assert.equal(s.darts,a==='u'?1:2)
}
set(3);step('r');assert(isOpen(l,s));
set(4,{dog:29,face:1});step('r');assert.equal(s.phase,4);
set(5,{dog:45,face:1});step('r');assert.equal(s.dir,-1);
set(3,{dog:59});step('R');assert.equal(s.dog,60);
set(6,{dog:32});step('u');assert.equal(s.wolf,-1);
set(7,{weed:46,dog:47,face:3});step('l');assert.equal(s.rest,5);for(const a of 'RLRLR')step(a);assert.equal(s.rest,0);assert.equal(s.weed,46);
set(7,{weed:46,dog:46,ids:[0],tail:[55],stuck:[0]});step('R');assert.equal(s.stuck[0],2);step('R');step('R');assert.equal(s.tail[0],46);assert.equal(s.stuck[0],0);
set(8,{dog:66});step('R');assert(s.draw);step('R');assert(!s.draw);
set(8,{dog:67});step('u');assert.equal(s.hat,4);step('U');step('U');step('U');step('L');assert.equal(s.hat,0);
set(9,{dog:66});step('l');assert.equal(s.dry,6);assert(!mud(l,s,58));
set(9,{dog:40,ids:[0],tail:[41],stuck:[0],t:7});let e=step('L');assert.equal(e.back[0].why,'storm');assert(mud(l,s,39));
set(11,{t:19,fallen:1});step('L');assert(rock(l,s,40));assert(isOpen(l,s));
console.log('Behavior checks passed');
set(4,{dog:29});step('R');assert.equal(s.dog,30);
set(9,{dog:66});step('L');assert.equal(s.dog,65);
set(8,{dog:60});assert.equal(turn(l,s,0),null);
set(8,{dog:59});step('r');assert(isOpen(l,s));
set(8,{dog:65});step('u');step('U');step('U');assert.equal(s.muddy,1);
set(10,{t:11});step('L');assert(isOpen(l,s));assert(rock(l,s,42));
const {dailyIndex,starsFor}=new Function(fs.readFileSync('levels.js','utf8')+';return {dailyIndex,starsFor}')();
const choice=dailyIndex('2026-12-29');
assert.equal(dailyIndex('2026-12-29'),choice);assert(choice>=0&&choice<levels.length);
for(let par of require('./results.json').map(r=>r.par)){
 assert.equal(starsFor({t:par.steps-1,trips:1},par),3);
 assert.equal(starsFor({t:par.steps,trips:1},par),2);
 assert.equal(starsFor({t:par.steps-1,trips:2},par),2);
 assert.equal(starsFor({t:par.steps+1,trips:1},par),1);
}
console.log('Walkable controls, competing targets, canyon, daily and star tiers passed');
