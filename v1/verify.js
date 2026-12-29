// Run at the project root with Node.js 20+.
// Extract the shared turn engine from the exact game being tested.
const fs=require('node:fs');
const code=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0];
const engine=code.split('// Each sprite')[0];
const read=name=>fs.readFileSync(name,'utf8');
const test=`
const report=[];
const expected=[[18,18],[26,26],[28,31],[21,25],[20,null],[36,null]];
for(const [i,l] of levels.entries()){
 const full=search(l,{byShot:true});
 const no=search(l,{armed:false,first:true});
 const ghost=search(l,{relax:true,first:true});
 const best=[...full.wins.values()][0].length;
 const unarmed=no.wins.get('')?.length??null;
 assert.deepEqual([best,unarmed],expected[i]);
 assert.equal(full.wins.get('')?.length??null,unarmed);
 for(const moves of full.wins.values())replay(l,moves);
 const shortest=[...full.wins].filter(([k,m])=>m.length===best).map(([k])=>k||'none');
 if(i===2){
   assert.ok(shortest.includes('switch'));
   assert.ok(replay(l,no.wins.get('')).some(r=>r.s.tail.includes(l.plate)&&l.map[r.s.dog]==='G'));
 }
 if(i===3)assert.deepEqual(shortest.sort(),['barrel / rail bell','rail bell / barrel']);
 if(i===4)assert.deepEqual([...full.wins.keys()],['coyote']);
 if(i===5){
   assert.deepEqual([...full.wins.keys()],['barrel']);
   assert.deepEqual([0,1,3].map(d=>trace(l,initial(l),d).kind),['rail bell','barrel','switch']);
   replay(l,'rURUUDULLDLDDDDRRRUURRRRDDDLLURRUUUU');
   const log=replay(l,full.wins.get('barrel'));
   assert.ok(log.some(r=>r.s.tail.includes(l.plate)&&l.map[r.s.dog]==='G'));
 }
 const record={level:i+1,name:l.name,darts:l.darts,best,unarmed,shortest,
 relaxed:[...ghost.wins.values()][0].length,states:full.count,observedShots:[...full.choices],
 winningRoutes:Object.fromEntries([...full.wins].map(([k,v])=>[k||'none',v]))};
 console.log(record.level,record.name,record.best,record.unarmed,record.relaxed,shortest);
 if(i===4){record.bonks=bonkTest(l);assert.equal(record.bonks.filter(x=>x.solution).length,2);assert.equal(record.bonks[0].solution,null);}
 report.push(record);
}
fs.writeFileSync('results.json',JSON.stringify(report,null,2)+'\\n');
`;
new Function("fs","require",[engine,read('search.js'),read('timing.js'),read('dart-tests.js'),test].join('\n'))(fs,require);
