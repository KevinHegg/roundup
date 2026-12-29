// Inspect the distinct states from which a coyote shot is possible.
function bonkTest(l) {
 const queue=[{s:initial(l),moves:''}],seen=new Set(),results=[];
 for(const {s,moves} of queue){
   if(seen.has(key(s)))continue;
   seen.add(key(s));
   for(const a of dirs+shots){
     const r=step(l,s,a);
     if(!r)continue;
     if(!r.hit){
       if(!r.loss&&!r.win)queue.push({s:r.s,moves:moves+a});
     }else if(r.hit.kind==='coyote'){
       const solution=r.loss?null:[...search(l,{first:true,startState:r.s}).wins.values()][0]??null;
       results.push({moves,shot:a,solution});
     }
   }
 }
 return results;
}
