function level(name,hint,darts,rows,opts={}){
  const w=rows[0].length,h=rows.length;
  if(rows.some(r=>r.length!==w))throw Error(name);
  const map=rows.join(''),patrol=(opts.patrol||[]).map(([x,y])=>y*w+x);
  const all=c=>[...map].flatMap((v,i)=>c===v?[i]:[]);
  return {name,hint,darts,map:map.replace(/[DSO]/g,'.'),w,h,patrol,
    loose:all('S'),dog:map.indexOf('D'),barrel:map.indexOf('O'),home:map.indexOf('C'),
    plate:map.indexOf('='),period:1,phase:0,shift:0,offset:0,...opts,patrol};
}
function initial(l){
  return {dog:l.dog,tail:l.startTail||[],loose:l.loose,darts:l.darts,barrel:l.barrel,
          pos:l.offset,dir:1,phase:l.phase,latch:false};
}
function isOpen(l,s){
  return s.latch || (l.plate>=0 && (s.dog===l.plate || s.tail.includes(l.plate) || s.barrel===l.plate));
}
function blocked(l,s,p,relax=false){
  if(p<0)return 'Fence at the edge of town.';
  const c=l.map[p];
  if('#H!BT'.includes(c))return 'That way is blocked.';
  if(p===s.barrel && !'~_'.includes(c))return 'A barrel is in the way.';
  if('~_'.includes(c)&&p!==s.barrel)return c==='~'?'Too muddy to cross.':'The bridge is out.';
  if(c==='G'&&!isOpen(l,s))return 'The gate is shut.';
  if(p===l.home&&s.loose.length)return 'Gather every sheep first.';
  const kept=s.loose.includes(p)?s.tail:s.tail.slice(0,-1);
  if(!relax&&kept.includes(p))return 'The flock is in the way.';
  return '';
}
// An action consumes one slot in the trail. A shot records the dog's
// current cell again. It can temporarily bunch two followers together.
function step(l,state,a,relax=false){
  const firing=shots.includes(a),d=(firing?shots:dirs).indexOf(a);
  if(d<0 || (firing&&!state.darts))return null;
  const hit=firing?trace(l,state,d):null;
  const p=firing?state.dog:neighbor(l,state.dog,d);
  if(!firing&&blocked(l,state,p,relax))return null;
  const s=firing?impact(l,state,hit):{...state};
  const grow=s.loose.includes(p);
  if(grow)s.loose=s.loose.filter(i=>i!==p);
  s.tail=[state.dog,...state.tail].slice(0,state.tail.length+Number(grow));
  s.dog=p;
  s.phase=(s.phase+1)%l.period;
  const n=l.patrol.length;
  if(n)s.pos=(s.pos+s.dir+n)%n;
  const group=relax?[p]:[p,...s.tail];
  let loss='';
  if(n&&group.includes(l.patrol[s.pos]))loss='The coyote scattered the flock!';
  if(n && group.some((v,i)=>v===l.patrol[state.pos]&&[state.dog,...state.tail][i]===l.patrol[s.pos]))loss='The coyote cut across the trail!';
  if(l.period>1&&!s.phase&&group.some(v=>l.map[v]==='|'))loss='The train cut off the trail!';
  return {s,hit,grow,loss,win:!loss&&p===l.home&&!s.loose.length};
}
