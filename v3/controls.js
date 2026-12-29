// Single steps and absolute destinations stay in the FIFO. Automatic
// advances never enter it. A stop cancels only the active continuation.
const queue=[];
let busy=false,auto=null,autoTimer,ptr=null,heldKey=null,clockTimer,flying=null;
const paw=oval(50,59,17,13,ink)+[[-18,-5],[-7,-16],[7,-16],[18,-5]].map(([x,y])=>oval(50+x,48+y,5,7,ink)).join('');
function direction(from,to){
 if(from===to||to==null||to<0)return null;
 if(from%W===to%W)return to>from?2:0;
 if(Math.floor(from/W)===Math.floor(to/W))return to>from?1:3;
 return null;
}
function showPaws(){
 let p=s.dog,a='',count=0;
 const marks=new Set();
 for(const cmd of auto&&!auto.hold?[auto,...queue]:queue){
  if(cmd.type||cmd.shot)continue;
  let d=cmd.d??direction(p,cmd.goal);
  if(d==null)continue;
  const length=cmd.goal==null?1:dist(p,cmd.goal);
  for(let i=0;i<length;i++){
   const q=neighbor(p,d);if(q<0||'#H'.includes(l.map[q]))break;
   p=q;
   if(!marks.has(p)){marks.add(p);a+=stamp(p,spin(d,paw))}
  }
  if(++count>=100)break;
 }
 $('#paws').innerHTML=a;
}
function stopAuto(){
 auto=null;clearTimeout(autoTimer);heldKey=null;
 if(s){showPaws();status()}
}
function resetInput(){
 version++;queue.length=0;busy=false;ptr=null;flying=null;
 clearTimeout(clockTimer);stopAuto();aiming=false;
}
function start(i,day=''){
 resetInput();modal.close();n=i;daily=day;l=levels[i];s=initial(l);historyList=[];
 teach();notice();hud();draw();
}
function undo(){
 if(!historyList.length)return;
 s=historyList.pop();aiming=false;pointOut(null);notice();hud();draw();fx(330,160,.1);
}
function enqueue(cmd){
 if(won(l,s)||modal.open)return;
 unlock();stopAuto();
 if(aiming){aiming=false;draw()}
 queue.push(cmd);hud();pump();
}
function schedule(){
 clearTimeout(autoTimer);
 if(!auto||busy||modal.open)return;
 const run=auto;
 const warning=s.draw||stormInfo(l,s)?.in<=2||rockInfo(l,s)?.in<=2||l.period>1&&s.phase>=l.period-2;
 autoTimer=setTimeout(()=>{
  if(auto!==run||busy||modal.open)return;
  if(!perform(run.d)){stopAuto();pump()}
 },warning?475:run.hold?97:136);
}
function perform(a){
 const r=turn(l,s,a);
 if(!r){notice(a>=4?'Shot unavailable':block(l,s,a),950);return false}
 busy=true;notice();
 if(lesson?.shown)dismiss();else pointOut(null);
 const token=version;
 if(r.e.hit){
  const h=r.e.hit,ms=105+Math.max(1,h.cells.length)*44;
  flying=r;hud();draw();thwip();actors.insertAdjacentHTML('beforeend',projectile(s.dog,h.p,h.d,ms));animateNow();
  clockTimer=setTimeout(()=>{if(token===version){flying=null;commit(r)}},ms);
 }else commit(r);
 return true;
}
function pump(){
 if(busy||modal.open)return;
 if(auto){schedule();return}
 while(queue.length){
  const c=queue.shift();
  if(c.type==='undo'){undo();continue}
  if(c.type==='help'||c.type==='menu'){(c.type==='help'?help:menu)();return}
  if(c.type==='aim'){
   if(c.target!=null){
    const lane=direction(s.dog,c.target);
    if(c.target===s.dog)continue;
    if(lane!=null&&lane!==(s.face+2)%4&&ray(l,s,lane).cells.includes(c.target)){
     if(perform(lane+4))return;
     continue;
    }
   }
   if(s.darts){aiming=true;notice();draw();hud()}else notice('No darts left');
   continue;
  }
  const d=c.d??direction(s.dog,c.goal);
  if(d==null){
   if(c.goal!==s.dog)notice('Tap in the dog’s row or column.');
   continue;
  }
  if(c.goal!=null&&dist(s.dog,c.goal)>1){
   let p=s.dog;
   while(p!==c.goal){
    p=neighbor(p,d);
    if(p<0||'#H'.includes(l.map[p]))break;
   }
   if(p!==c.goal||'#H'.includes(l.map[p])){notice('Choose a clear lane.');continue}
   auto={d,goal:c.goal};
  }
  if(c.hold&&c.hold.active&&!queue.length)auto={d,hold:c.hold};
  if(aiming)cancelAim();
  if(perform(d+(c.shot?4:0))){
   // Repeating can only start after the initiating step has taken its
   // own turn in the queue, even if it waited behind a long burst.
   const token=c.repeat;
   if(token)setTimeout(()=>{
    if(!token.active||token!==ptr&&token!==heldKey||modal.open||aiming||won(l,s)||queue.length)return;
    auto={d,hold:token};status();schedule();
   },245);
   return;
  }
  stopAuto();
 }
 if(!message&&!aiming&&!lesson)teach();
 hud();
}
function commit({s:next,e}){
 const old=s,token=version;historyList.push(old);s=next;
 if(auto&&(auto.goal===s.dog||!auto.hold&&direction(s.dog,auto.goal)!==auto.d||won(l,s)))stopAuto();
 draw(old,e);hud();feedback(l,old,s,e);
 if(testMode)document.dispatchEvent(new CustomEvent('roundup-step',{detail:letters[e.a]}));
 if(e.back.length)notice('Startled! '+e.back.length+' sheep ran back.',1450);
 else if(e.deposit?.length)notice(e.deposit.length+' delivered · '+(l.starts.length-countBits(s.home))+' left');
 else if(e.hit?.kind==='barrel'&&old.barrel===s.barrel)notice('The barrel needs an empty square.');
 else if(old.barrel!==s.barrel)notice(covered(l,s)?'Mud covered. Walk across the boards.':'Barrel rolled one square.');
 const duration=e.hit?245:160;
 clockTimer=setTimeout(()=>{
  if(token!==version)return;
  busy=false;
  if(e.hit?.kind==='sheep')draw();
  if(won(l,s)){queue.length=0;finish();return}
  pump();
 },duration);
}
modal.addEventListener('close',()=>{if(!modal.open)pump()});
$('#levels').onclick=()=>enqueue({type:'menu'});
$('#help').onclick=()=>enqueue({type:'help'});
$('#undo').onclick=()=>enqueue({type:'undo'});
$('#retry').onclick=()=>start(n,daily);
$('#status').onclick=()=>{if($('#status').className==='teaching')nextLesson()};
function cancelAim(){
 aiming=false;notice();draw();hud();
}
$('#aim').onclick=()=>{
 if(aiming){cancelAim();return}
 if(!queue.length&&!flying&&s.darts&&!won(l,s)){
  unlock();stopAuto();aiming=true;notice();draw();hud();return;
 }
 const pending=queue.findIndex(c=>c.type==='aim');
 if(pending>=0){queue.splice(pending,1);hud();return}
 enqueue({type:'aim'});
};
function release(token){
 if(!token)return;
 token.active=false;
 if(auto?.hold===token){stopAuto();pump()}
}
function stepAndRepeat(d,token){
 enqueue({d,repeat:token});
}
const keys={arrowup:0,w:0,arrowright:1,d:1,arrowdown:2,s:2,arrowleft:3,a:3};
document.addEventListener('keydown',e=>{
 if(modal.open||e.metaKey||e.ctrlKey||e.altKey)return;
 const k=e.key.toLowerCase();
 if(!(k in keys)&&!['escape','z','r'].includes(k))return;
 e.preventDefault();if(e.repeat)return;
 if(k==='z')enqueue({type:'undo'});
 else if(k==='r')start(n,daily);
 else if(k==='escape'){stopAuto();cancelAim()}
 else{
  const token={k,active:true};stepAndRepeat(keys[k],token);heldKey=token;
 }
});
document.addEventListener('keyup',e=>{
 if(heldKey?.k===e.key.toLowerCase()){release(heldKey);heldKey=null}
});
function cellAt(e){
 const b=field.getBoundingClientRect(),x=Math.floor((e.clientX-b.left)*W/b.width),y=Math.floor((e.clientY-b.top)*H/b.height);
 return x<0||x>=W||y<0||y>=H?-1:atCell(x,y);
}
document.addEventListener('pointerdown',e=>{
 if(auto&&!field.contains(e.target)){stopAuto();pump()}
},true);
field.oncontextmenu=e=>e.preventDefault();
field.onpointerdown=e=>{
 if(e.button!==0||modal.open||ptr)return;
 unlock();
 const stopped=!!auto;
 if(stopped){stopAuto();notice('Stopped',450);pump()}
 if(field.hasPointerCapture?.(e.pointerId)===false&&e.isTrusted)field.setPointerCapture(e.pointerId);
 const p=cellAt(e),ref=ptr={stopped,x:e.clientX,y:e.clientY,id:e.pointerId,p,active:true};
 if(p<0||stopped)return;
 setTimeout(()=>{
  if(ptr!==ref||ref.moved||modal.open||won(l,s)||aiming)return;
  const d=direction(s.dog,p);
  if(inspect(p)){ref.inspected=true;return}
  if(d!=null){ref.held=true;enqueue({d,hold:ref})}
 },320);
};
function swipeDir(e,p){
 const dx=e.clientX-p.x,dy=e.clientY-p.y;
 return Math.max(Math.abs(dx),Math.abs(dy))<13?null:Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):dy>0?2:0;
}
field.onpointermove=e=>{
 const ref=ptr;if(!ref||e.pointerId!==ref.id||ref.moved||ref.held||ref.inspected)return;
 const d=swipeDir(e,ref);if(d==null)return;
 ref.moved=true;stepAndRepeat(d,ref);
};
field.onpointerup=e=>{
 if(!ptr||e.pointerId!==ptr.id)return;
 const ref=ptr;ptr=null;release(ref);
 if(ref.moved||ref.held||ref.inspected||ref.stopped)return;
 const d=swipeDir(e,ref);
 if(d!=null){enqueue({d});return}
 const p=ref.p;if(p<0)return;
 const pending=queue.find(c=>c.type==='aim'&&c.target==null);
 if(pending){pending.target=p;status();return}
 if(aiming){
  if(p===s.dog){cancelAim();return}
  const lane=direction(s.dog,p);
  if(lane==null||lane===(s.face+2)%4||!ray(l,s,lane).cells.includes(p)){notice('Tap a marked lane.');return}
  enqueue({d:lane,shot:true});return;
 }
 enqueue({goal:p});
};
field.onpointercancel=field.onlostpointercapture=e=>{
 if(ptr?.id===e.pointerId){release(ptr);ptr=null}
};
function pauseInput(){release(ptr);ptr=null;stopAuto()}
window.addEventListener('blur',pauseInput);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseInput()});
start(0);
