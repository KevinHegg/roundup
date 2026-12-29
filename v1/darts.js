// Darts use the same cell indices as the rest of the simulation.
// A preview only needs cells. No state change occurs until impact.
const dirs = 'URDL', shots = 'urdl';
function neighbor(l,p,d) {
  const x=p%l.w+[0,1,0,-1][d], y=Math.floor(p/l.w)+[-1,0,1,0][d];
  return x<0 || x>=l.w || y<0 || y>=l.h ? -1 : y*l.w+x;
}
function trace(l,s,d) {
  let p=s.dog;
  const cells=[];
  for (;;) {
    const next=neighbor(l,p,d);
    if(next<0) return {cells,p,kind:'wall',edge:true,d};
    cells.push(p=next);
    const tile=l.map[p];
    const kind= s.tail.includes(p)||s.loose.includes(p)? 'sheep':
      p===s.barrel?'barrel':p===l.patrol[s.pos]?'coyote':
      tile==='!'?'switch':tile==='='?'plate':
      tile==='B'?'bell':tile==='T'?'rail bell':
      tile==='#'||tile==='H'||(tile==='G'&&!isOpen(l,s))?'wall':null;
    if(kind) return {cells,p,kind,d};
  }
}
function impact(l,s,hit) {
  const out={...s,darts:s.darts-1};
  switch(hit.kind) {
    case 'plate':
    case 'switch': out.latch=!s.latch;break;
    case 'barrel': {
      const n=neighbor(l,s.barrel,hit.d);
      if(n>=0 && '.=~_'.includes(l.map[n]) && n!==s.dog &&
         !s.tail.includes(n) && !s.loose.includes(n) && !l.patrol.includes(n)) out.barrel=n;
      break;
    }
    case 'coyote': out.dir=-s.dir;break;
    case 'rail bell':out.phase=(s.phase+l.period+l.shift)%l.period;break;
  }
  return out;
}
