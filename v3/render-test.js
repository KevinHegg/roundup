const fs=require('node:fs'),assert=require('node:assert/strict');
const source=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0];
const check=`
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
