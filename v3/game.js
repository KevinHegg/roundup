// A turn is a pure function of town, state and one cardinal action.
// Commands 0..3 walk clockwise from north. Commands 4..7 shoot.
const letters='URDLurdl',card=[0,1,2,3],steps=[-W,1,W,-1];
const grid=Array.from({length:W*H},(_,i)=>steps.map((v,d)=>
 i+v<0||i+v>=W*H||(d===1&&i%W===W-1)||(d===3&&i%W===0)?-1:i+v));
const neighbor=(p,d)=>grid[p][d];
const dist=(a,b)=>Math.abs(a%W-b%W)+Math.abs((a/W|0)-(b/W|0));
const countBits=mask=>{let n=0;while(mask){mask&=mask-1;n++}return n};
function initial(l){
 return {dog:l.dog,face:l.face,t:0,muddy:0,trips:0,home:0,ids:[],tail:[],stuck:[],darts:l.darts,barrel:l.barrel,
 latch:false,phase:l.phase||0,pos:l.offset||0,dir:1,dry:0,weed:l.weed??-1,drift:l.drift??0,
 rest:0,hat:0,draw:false,wolf:l.wolf??-1,rain:0,fallen:0};
}
const won=(l,s)=>s.home===l.all;
const loose=(s,i)=>!(s.home&(1<<i))&&!s.ids.includes(i);
const strayAt=(l,s,p)=>{const i=l.starts.indexOf(p);return i>=0&&loose(s,i)?i:-1};
const rock=(l,s,p)=>l.rocks&&l.rocks.indexOf(p)>=0&&l.rocks.indexOf(p)<s.fallen;
function isOpen(l,s){
 const p=l.plate;
 return s.latch||(p>=0&&(s.dog===p||s.tail.includes(p)||s.barrel===p||rock(l,s,p)));
}
function mud(l,s,p){
 return (l.map[p]==='~'&&!(p===l.valve&&s.dry))||
  (l.rain&&l.rain.indexOf(p)>=0&&l.rain.indexOf(p)<s.rain&& !s.dry);
}
function solid(l,s,p){
 const v=l.map[p];
 return p<0||'#H'.includes(v)||v==='M'&&!s.hat||v==='G'&&!isOpen(l,s)||rock(l,s,p);
}
const covered=(l,s)=>s.barrel>=0&&l.map[s.barrel]==='~';
function rollTo(l,s,d){
 if(covered(l,s))return -1;
 const p=neighbor(s.barrel,d);
 if(p<0||!'.=~'.includes(l.map[p])||s.dog===p||s.tail.includes(p)||l.starts.includes(p)||l.rocks?.includes(p)||
    l.patrol.includes(p)||s.wolf===p||s.weed===p||rock(l,s,p))return -1;
 return p;
}
function block(l,s,d){
 const p=neighbor(s.dog,d);
 if(p<0)return 'Town boundary';
 if(p===s.barrel&&!covered(l,s))return rollTo(l,s,d)<0?'Barrel needs an empty square':'';
 if(mud(l,s,p)&&p!==s.barrel)return 'Mud blocks the lane';
 if(solid(l,s,p))return l.map[p]==='G'?(l.plate<0?'Gate shut · shoot the switch':'Gate shut · weight on brass opens it'):l.map[p]==='M'?'The gunslinger blocks this lane':'Lane blocked';
 return '';
}
function ray(l,s,d){
 let p=s.dog,n,cells=[];
 while((n=neighbor(p,d))>=0){
  p=n; cells.push(p);
  const v=l.map[p],id=strayAt(l,s,p);
  const kind=p===s.wolf?'wolf':p===s.weed?'weed':p===l.patrol[s.pos]?'coyote':
    s.tail.includes(p)||id>=0?'sheep':p===s.barrel&&!covered(l,s)?'barrel':
    v==='M'&&!s.hat?'hat':v==='V'?'valve':
    v==='!'?'switch':v==='='&&!rock(l,s,p)?'plate':v==='T'?'rail bell':v==='B'?'bell':
    solid(l,s,p)?'wall':null;
  if(kind)return {d,p,cells,kind};
 }
 return {d,p,cells,kind:'wall',edge:true};
}
function sight(l,s){
 const a=[];if(l.gun==null||s.hat)return a;
 for(let p=neighbor(l.gun,l.gaze);p>=0&&!solid(l,s,p)&&p!==s.barrel;p=neighbor(p,l.gaze))a.push(p);
 return a;
}
function weedPath(l,s,n=3){
 let p=s.weed,d=s.drift;const out=[];
 for(let i=0;i<n;i++){
  let next=neighbor(p,d);
  const stops=q=>solid(l,s,q)||q===s.barrel||q===l.home;
  if(stops(next)){d=(d+2)%4;next=neighbor(p,d)}
  if(!stops(next))p=next;
  out.push({p,d});
 }
 return out;
}
// A stable breadth-first search gives the visible wolf step. An unescorted
// sheep can be stalked but only a following sheep can be sent back.
function wolfStep(l,s){
 if(s.wolf<0)return -1;
 const strays=l.starts.filter((_,i)=>loose(s,i)),targets=[...s.tail,...strays];
 // Keep two yards of space around lone strays so the wolf cannot camp
 // on the final pickup when a player has already used the dart.
 if(!s.tail.length){
  const near=p=>Math.min(...targets.map(q=>dist(p,q)));
  if(near(s.wolf)<2){
   return [s.wolf,...grid[s.wolf].filter(q=>q>=0&&!solid(l,s,q)&&!mud(l,s,q)&&q!==l.home)].sort((a,b)=>near(b)-near(a))[0];
  }
  if(near(s.wolf)===2)return s.wolf;
 }
 const queue=[s.wolf],first=new Int16Array(W*H).fill(-1);first[s.wolf]=s.wolf;
 for(let i=0;i<queue.length;i++){
  let p=queue[i];
  if(targets.includes(p)){
   if(!s.tail.includes(p)&&dist(s.wolf,p)<=2)return s.wolf;
   return first[p];
  }
  for(let q of grid[p])if(q>=0&&first[q]<0&&!solid(l,s,q)&&!mud(l,s,q)&&q!==l.home){
   first[q]=p===s.wolf?q:first[p];queue.push(q);
  }
 }
 return s.wolf;
}
const stormInfo=(l,s)=>l.storm?{in:l.storm-s.t%l.storm,p:l.strikes[Math.floor(s.t/l.storm)%l.strikes.length],rain:l.rain[s.rain]}:null;
const rockInfo=(l,s)=>l.rocks&&s.fallen<l.rocks.length?{in:l.rockEvery-s.t%l.rockEvery,p:l.rocks[s.fallen]}:null;
// The solver can isolate the cost of hazards touching followers.
function turn(l,old,a,ignoreTailHits=false){
 if(won(l,old)||!Number.isInteger(a)||a<0||a>7)return null;
 const d=a%4,shoot=a>=4;
 if(shoot?(!old.darts||d===(old.face+2)%4):block(l,old,d))return null;
 const s={...old,t:old.t+1,tail:[],ids:old.ids.slice(),stuck:old.stuck.map(n=>Math.max(0,n-1))};
 const e={a,back:[],hit:null},from=old.dog;
 if(shoot){
  s.darts--;
  const h=e.hit=ray(l,old,d);
  switch(h.kind){
   case 'switch':case 'plate':s.latch=!s.latch;break;
   case 'rail bell':s.phase=(s.phase+l.period+l.shift)%l.period;break;
   case 'barrel':{const p=rollTo(l,old,d);if(p>=0)s.barrel=p;break}
   case 'coyote':s.dir*=-1;break;
   case 'wolf':s.wolf=-1;break;
   case 'weed':s.rest=5;break;
   case 'hat':s.hat=4;break;

   case 'valve':s.dry=l.dryFor;break;
  }
 }else{
  s.dog=neighbor(from,d);s.face=d;
  if(l.map[s.dog]==='~'||l.rain?.slice(0,s.rain).includes(s.dog))s.muddy++;
  if(s.dog===s.barrel&&!covered(l,old))s.barrel=rollTo(l,old,d);
  e.squeeze=old.tail.includes(s.dog);
 }
 // Sheep follow the previous footprint. Crossing the line is always legal.
 const collect=strayAt(l,old,s.dog);
 if(collect>=0){s.ids.push(collect);s.stuck.push(0);e.collect=collect}
 for(let i=0;i<s.ids.length;i++)s.tail.push(old.stuck[i]?old.tail[i]:i===0?from:old.tail[i-1]);
 const scatter=(i,why,head=false)=>{
  if(i<0||ignoreTailHits&&!head)return;
  e.back.push({id:s.ids[i],p:s.tail[i],why});
  s.ids.splice(i,1);s.tail.splice(i,1);s.stuck.splice(i,1);
 };
 function touch(p,why,swap=-1){
  let dogHit=s.dog===p||s.dog===swap&&from===p;
  let struck=false;
  if(!ignoreTailHits)for(let i=s.tail.length-1;i>=0;i--){
   const j=old.ids.indexOf(s.ids[i]);
   if(s.tail[i]===p||(swap>=0&&s.tail[i]===swap&&old.tail[j]===p)){scatter(i,why);struck=true}
  }
  if(dogHit){e.startle=why;if(!struck&&s.ids.length)scatter(0,why,true)}
 }
 if(l.period>1){
  s.phase=(s.phase+1)%l.period;
  if(!s.phase){e.train=true;for(let p of l.rails)touch(p,'train')}
 }
 if(l.patrol.length){
  s.pos=(old.pos+s.dir+l.patrol.length)%l.patrol.length;
  touch(l.patrol[s.pos],'coyote',l.patrol[old.pos]);
 }
 if(s.wolf>=0){
  if(s.t%2===0)s.wolf=wolfStep(l,old);
  touch(s.wolf,'wolf',old.wolf);
 }
 if(s.weed>=0){
  if(!s.rest){
   if(!(s.t%2)){const next=weedPath(l,old,1)[0];s.weed=next.p;s.drift=next.d}
   if(!ignoreTailHits)s.tail.forEach((p,i)=>{
    if(!old.stuck[i]&&(p===s.weed||p===old.weed&&s.weed!==old.weed||old.tail[i]===s.weed&&s.weed!==old.weed)){s.stuck[i]=2;e.tangle=true}
   });
  }else if(old.rest&&e.hit?.kind!=='weed')s.rest--;
 }
 if(l.gun!=null){
  if(s.hat){s.draw=false;if(e.hit?.kind!=='hat')s.hat--}
  else{
   const lane=sight(l,s);
   if(old.draw){
    e.shot=lane.at(-1);
    for(let p of lane){
     const i=s.tail.indexOf(p);
     if(i>=0||strayAt(l,s,p)>=0){e.shot=p;scatter(i,'hat');break}
    }
   }
   s.draw=lane.includes(s.dog)&&!lane.includes(from);
  }
 }
 const storm=stormInfo(l,old),slide=rockInfo(l,old);
 if(storm?.in===1){
  e.strike=storm.p;
  for(let i=s.tail.length-1;i>=0;i--)if(s.tail[i]===storm.p)scatter(i,'storm');
  if(s.rain<l.rain.length)s.rain++;
 }
 if(slide?.in===1){
  e.rock=slide.p;s.fallen++;
  for(let i=s.tail.length-1;i>=0;i--)if(s.tail[i]===slide.p)scatter(i,'rock');
  if(s.dog===slide.p){
   // A rock rolls into place and the dog hops to a nearby open square.
   s.dog=[from,...grid[s.dog]].find(p=>!solid(l,s,p)&&!mud(l,s,p)&&strayAt(l,s,p)<0)??l.dog;
  }
 }
 if(s.dry&&e.hit?.kind!=='valve')s.dry--;
 if(s.dog===l.home&&s.ids.length){
  e.deposit=[];
  for(let i=s.ids.length-1;i>=0;i--)if(!s.stuck[i]&&!old.stuck[old.ids.indexOf(s.ids[i])]){
   s.home|=1<<s.ids[i];e.deposit.push(s.ids[i]);s.ids.splice(i,1);s.tail.splice(i,1);s.stuck.splice(i,1);
  }
  if(e.deposit.length)s.trips++;
 }
 return {s,e};
}
