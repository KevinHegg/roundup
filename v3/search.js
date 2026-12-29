// A* ignores blocking hazards for its lower bound. All other rules come
// directly from the game. The lower bound visits every stray and ends at C.
function bounds(l){
 let ds=[...l.starts,l.home].map(start=>{
  let q=[start],ds=new Uint8Array(108).fill(255);ds[start]=0;
  for(const p of q)for(let n of grid[p])if(n>=0&&ds[n]===255&&!'#H'.includes(l.map[n])){
   ds[n]=ds[p]+1;q.push(n)
  }
  return ds;
 });
 const last=l.starts.length,cache=new Map();
 function bound(p,m){
  if(!m)return ds[last][p];
  let k=m*108+p;
  if(cache.has(k))return cache.get(k);
  let v=1e6;
  for(let i=0;i<last;i++)if(m&(1<<i))v=Math.min(v,ds[i][p]+bound(l.starts[i],m^(1<<i)));
  cache.set(k,v);return v;
 }
 return bound;
}
function key(l,s){
 const clock=l.storm?s.t%(l.storm*l.strikes.length):l.rocks&&s.fallen<l.rocks.length?s.t%l.rockEvery:
 (l.weed!=null||s.wolf>=0)?s.t%2:0;
 return String.fromCharCode(s.dog,s.darts?s.face:0,s.darts,s.home,s.barrel+1,+s.latch,s.pos,s.dir+1,s.phase,
  s.dry,s.weed+1,s.drift,s.rest,s.hat,+s.draw,s.wolf+1,s.rain,s.fallen,clock,
  ...s.ids.map((id,i)=>id*500+s.tail[i]*4+s.stuck[i]));
}
class Heap{
 data=[];
 less(a,b){return a.f===b.f?a.g>b.g:a.f<b.f}
 push(a){
  let d=this.data,i=d.length,p;
  while(i&&this.less(a,d[p=(i-1)>>1])){d[i]=d[p];i=p}
  d[i]=a;
 }
 pop(){
  const d=this.data,top=d[0],end=d.pop();if(!d.length)return top;
  let i=0;
  while(2*i+1<d.length){
   let j=i*2+1;if(j+1<d.length&&this.less(d[j+1],d[j]))j++;
   if(!this.less(d[j],end))break;
   d[i]=d[j];i=j;
  }
  d[i]=end;return top;
 }
}
function solve(l,{start=initial(l),ignoreTailHits=false,order,onlyHit=null,solo=false,noDarts=false,oneTrip=false,limit=400000,prefer=1}={}){
 const heap=new Heap(),best=new Map(),bound=bounds(l);
 const add=(s,path,index)=>{
  let k=key(l,s)+String.fromCharCode(index),g=path.length;
  if(g>=(best.get(k)??Infinity))return;
  best.set(k,g);
  let left=l.all^s.home;
  for(const id of s.ids)left^=1<<id;
  let h=bound(s.dog,left);
  if(order){
   let p=s.dog,r=0;
   if(solo&&s.ids.length){r+=bound(p,0);p=l.home}
   for(let j=index;j<order.length;j++){
    let dest=l.starts[order[j]];
    r+=bound(p,1<<order[j])-bound(dest,0);p=dest;
    if(solo){r+=bound(p,0);p=l.home}
   }
   h=Math.max(h,r+bound(p,0));
  }
  if(l.rocks)h=Math.max(0,h-(l.rocks.length-s.fallen));
  heap.push({s,path,k,index,g,f:g+prefer*h});
 };
 add(start,'',0);
 let nodes=0;
 while(heap.data.length){
  let {s,path,k,index,g}=heap.pop();
  if(best.get(k)!==g)continue;
  if(won(l,s)&&onlyHit&&!index)continue;
  if(won(l,s))return {steps:g,trips:s.trips,path,nodes};
  if(++nodes>limit)return {limit,nodes};
  for(let a=0;a<(noDarts||!s.darts?4:8);a++){
   const r=turn(l,s,a,ignoreTailHits);if(!r||onlyHit&&r.e.hit&&r.e.hit.kind!==onlyHit||oneTrip&&r.s.trips&&!won(l,r.s)||order&&(r.e.back.length||r.e.tangle||r.e.startle))continue;
   let j=index;
   if(onlyHit&&r.s.darts<l.darts){
    if(onlyHit==='barrel'&&r.s.dog===r.s.barrel&&covered(l,r.s)||
       onlyHit==='switch'&&r.s.dog===l.gate&&r.s.latch||
       onlyHit==='hat'&&r.s.dog===l.gun&&s.hat)j=1;
   }
   if(onlyHit==='barrel'&&r.e.hit&&!covered(l,r.s))continue;
   if(order&&r.e.collect!=null){
    const id=r.e.collect;
    if(order.indexOf(id)>=index){
     if(id!==order[index]||solo&&s.ids.length)continue;
     j++;
    }
   }
   add(r.s,path+letters[a],j);
  }
 }
 return {impossible:true,nodes};
}
function replay(l,path){
 let s=initial(l),picks=[],hits=[],deposits=[],back=0;
 for(let c of path){
  let r=turn(l,s,letters.indexOf(c));if(!r)throw Error(l.name+' '+c+' '+s.t);
  if(r.e.hit)hits.push(r.e.hit.kind);
  if(r.e.collect!=null&&!picks.includes(r.e.collect))picks.push(r.e.collect);
  if(r.e.deposit?.length)deposits.push(r.e.deposit.length);
  back+=r.e.back.length;s=r.s;
 }
 if(!won(l,s))throw Error('unfinished');
 return {picks,hits,deposits,back};
}
function permutations(a){return a.length?a.flatMap(x=>permutations(a.filter(y=>y!==x)).map(rest=>[x,...rest])):[[]]}
