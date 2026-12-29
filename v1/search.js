// The graph is finite. Merge only identical physical states, retaining the
// shot history when comparing target choices. Each edge costs one step.
function key(s) {
  return [s.dog,s.tail.join('.'),s.loose.join('.'),s.barrel,+s.latch,s.pos,s.dir,s.phase,s.darts].join('/');
}
function search(l,{armed=true,byShot=false,relax=false,first=false,startState=null}={}) {
  const start=startState||initial(l);
  const queue=[{s:start,moves:'',hits:''}],seen=new Set([key(start)+'|']);
  const wins=new Map(), choices=new Set();
  const actions=armed?dirs+shots:dirs;
  for(let i=0;i<queue.length;i++){
    const {s,moves,hits}=queue[i];
    queue[i]=null;
    for(const a of actions) {
      const r=step(l,s,a,relax);
      if(!r) continue;
      const record=r.hit?[hits,r.hit.kind].filter(Boolean).join(' / '):hits;
      if(r.hit)choices.add(record);
      if(r.loss)continue;
      const id=key(r.s)+'|'+(byShot?record:'');
      if(seen.has(id))continue;
      seen.add(id);
      if(r.win){
        if(!wins.has(record)) wins.set(record,moves+a);
        if(first)return {wins,choices,count:seen.size};
      } else queue.push({s:r.s,moves:moves+a,hits:record});
    }
  }
  return {wins,choices,count:seen.size};
}
function replay(l,moves,relax=false) {
  let s=initial(l),log=[];
  for(const a of moves) {
    const r=step(l,s,a,relax);
    if(!r||r.loss||log.at(-1)?.win)throw Error('Invalid replay '+moves+' at step '+(log.length+1));
    log.push(r);s=r.s;
  }
  if(!log.at(-1)?.win) throw Error('Incomplete route '+moves);
  return log;
}
