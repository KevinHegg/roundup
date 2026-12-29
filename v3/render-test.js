const fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0];
const check=`
// Check each first-encounter banner and the long-press path against the
// same cells a player can see. This checks coverage, not human recall.
const taught=new Set(),inspected=new Set();
function testHints(){
 const cells=new Map();
 for(let p=0;p<108;p++){
  const kinds=elements(p);
  for(const kind of kinds)if(!cells.has(kind))cells.set(kind,p);
 }
 for(const [kind,p] of cells){
  if(!taught.has(kind)){
   seen=new Set(priority.filter(k=>k!==kind));teach();status();
   if(lesson?.shown){
    assert.equal(lesson.kind,kind);
    assert.equal($('#status').textContent,description(kind));
    assert($('#focus').innerHTML.includes('translate'));
    taught.add(kind);
   }
  }
  if(!inspected.has(kind)){
   for(let j=0;j<elements(p).length;j++){
    assert(inspect(p));
    if(lesson.kind===kind){
     assert(lesson.shown);assert.equal($('#status').textContent,description(kind));
     assert(description(kind).includes(' · '));inspected.add(kind);break
    }
   }
  }
 }
}
for(const [i,r] of results.entries()){
 start(i);testHints();
 for(const c of r.optimal.path){
  s=turn(l,s,letters.indexOf(c)).s;
  if(s.t===2||s.t===6||s.t===8||s.t===13)testHints();
 }
}
start(7);s.dog=65;s=turn(l,s,4).s;testHints();
start(6);Object.assign(s,{dog:46,weed:46,ids:[0],tail:[55],stuck:[0]});
s=turn(l,s,1).s;testHints();
start(8);s.dog=66;s=turn(l,s,7).s;testHints();
console.log('Inspected',inspected.size,'Taught',taught.size,'Missing',priority.filter(k=>!taught.has(k)||!inspected.has(k)));
assert.equal(inspected.size,priority.length);assert.equal(taught.size,priority.length);

for(let [i,r] of results.entries()){
 for(const route of [r.optimal.path,r.noShot.path,r.longestTested.separate]){
  start(i);
  for(const c of route){
   const result=turn(l,s,letters.indexOf(c));const old=s;
   s=result.s;draw(old,result.e);hud();
   assert(!actors.innerHTML.includes('NaN'));
  }
  assert(won(l,s)); console.log(i+1,s.t,s.trips);
 }
}
`;
const nodes={};
class Node{
 style={};
 setAttribute(){}querySelectorAll(){return []}addEventListener(){}close(){}
}
const doc={querySelector:k=>nodes[k]??=new Node(),addEventListener(){}};
new Function('document','window','location','assert','results',source+check)(doc,doc,{search:'?testing=yes'},assert,require('./results.json'));
