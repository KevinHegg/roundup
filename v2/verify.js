const fs=require('node:fs'),assert=require('node:assert/strict');
const code=['levels','game','search'].map(x=>fs.readFileSync(x+'.js','utf8')).join('\n');
const {levels,turn,initial,solve,replay,permutations,dist,grid,solid,rollTo,mud,ray,card,weedPath,wolfStep,isOpen}=
 new Function(code+';return {levels,turn,initial,solve,replay,permutations,dist,grid,solid,rollTo,mud,ray,card,weedPath,wolfStep,isOpen}')();
function terrainChecks(l){
 // Conservatively remove all projected blocks and the gate. Check the
 // remaining floor for every barrel placement, even pushes from nowhere.
 const s=initial(l);s.rain=l.rain?.length||0;s.fallen=l.rocks?.length||0;
 const locations=new Set([l.barrel]);
 for(const p of locations){
  s.barrel=p;
  if(p>=0)for(const d of card){
   const behind=grid[p][(d+2)%4];if(behind<0||solid(l,s,behind))continue;
   const next=rollTo(l,{...s,dog:-1},d);if(next>=0)locations.add(next);
  }
  const c=new Set([l.home]);
  for(const t of c)for(const q of grid[t])if(q>=0&&q!==p&&!solid(l,s,q)&&!mud(l,s,q))c.add(q);
  for(let j=0;j<108;j++)if(j!==p&&!solid(l,s,j)&&!mud(l,s,j))assert(c.has(j),l.name+' disconnected at '+j+' with barrel '+p);
  assert(l.starts.every(q=>c.has(q)));
 }
 return locations.size;
}
const results=[];
for(const [i,l] of levels.entries()){
 for(const [j,p] of l.patrol.entries()){
  assert.equal(dist(l.patrol[(j+1)%l.patrol.length],p),1);assert.equal(l.map[p],'.');
 }
 let placements=terrainChecks(l);
 const optimal=solve(l),walk=solve(l,{noDarts:true}),single=solve(l,{oneTrip:true});
 assert.ok(optimal.path&&walk.path&&single.path,l.name);
 const immune=solve(l,{ignoreTailHits:true});
 assert(immune.path);
 let normalReplay;
 try{normalReplay=replay(l,immune.path)}catch{normalReplay=false}
 const noShotSingle=solve(l,{noDarts:true,oneTrip:true});assert(noShotSingle.path);
 const paths=[];
 for(const order of permutations(l.starts.map((_,i)=>i))){
  const test=solo=>{
   const r=solve(l,{order,solo,noDarts:true,prefer:2,limit:140000});
   assert.ok(r.path,l.name+' '+order+' '+JSON.stringify(r));
   const report=replay(l,r.path);
   assert.deepEqual(report.picks,order);assert.equal(report.back,0);
   if(solo)assert.ok(report.deposits.every(x=>x===1));
   return r.path;
  };
  paths.push({order:order.join(''),batch:test(false),separate:test(true)});
 }
 const worst=paths.reduce((a,b)=>a.batch.length>b.batch.length?a:b);
 const obj={level:i+1,name:l.name,optimal:{...optimal,...replay(l,optimal.path)},noShot:walk,oneTrip:single,noShotSingle,immune,normalReplay,
   barrelPositions:placements,permutations:paths.length,longestTested:worst,paths};
 results.push(obj);
 console.log(i+1,optimal.steps,walk.steps,single.steps,paths.length,worst.order,worst.batch.length,immune.steps,!!normalReplay);
}
fs.writeFileSync('results.json',JSON.stringify(results,null,2)+'\n');
