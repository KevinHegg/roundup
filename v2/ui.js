const $=q=>document.querySelector(q), field=$('#field'),actors=$('#actors'),modal=$('#modal');
const svg=a=>'<svg viewBox="0 0 100 100" aria-hidden="true">'+a+'</svg>';
let n,l,s,aiming=false,historyList=[],best={},message='',messageId,version=0;
const arrows=['↑','→','↓','←'],names=['north','east','south','west'];
const testMode=new URLSearchParams(location.search).has('testing');
const scores='roundup-v2';
if(!testMode)try{best=JSON.parse(localStorage.getItem(scores))||{};muted=localStorage.getItem(scores+'-mute')==='yes'}catch{}
const turnIcon=path('M43 22L15 42L43 63M17 42H59Q94 42 81 71Q73 84 51 83','none',ink,10);
$('#undo').innerHTML=svg(turnIcon)+'Undo';
$('#retry').innerHTML=svg(path('M28 38H5V13M9 36Q21 0 59 12A39 39 0 1 1 15 70','none',ink,10))+'Restart';
$('#tiles').innerHTML=Array.from({length:108},(_,i)=>sand(i)).join('');
function soundIcon(){
 $('#sound').innerHTML=svg(path('M10 35H30L56 13V87L30 65H10Z',ink)+path(muted?'M69 36L92 64M69 64L92 36':'M67 31Q86 50 67 69M78 16Q110 50 78 84','none',ink,8));
 $('#sound').setAttribute('aria-pressed',String(!muted));
}
$('#sound').onclick=()=>{stopAuto();muted=!muted;if(master)master.gain.value=muted?0:.62;unlock();soundIcon();fx(512,384,.14);if(!testMode)try{localStorage.setItem(scores+'-mute',muted?'yes':'no')}catch{}};
soundIcon();
function feedbackLine(){
 const storm=stormInfo(l,s),slide=rockInfo(l,s);
 if(s.draw)return 'Draw! A rubber dart flies along the dots next step.';
 if(storm?.in<=2)return 'Lightning in '+storm.in+' · '+(storm.rain!=null?'Wet ground turns to mud.':'Watch the shadow.');
 if(slide?.in<=2)return 'Rock falls in '+slide.in+' · The landing square stays blocked.';
 if(s.stuck.some(Boolean))return 'Tangled for '+Math.max(...s.stuck)+' more steps. Keep walking.';
 if(s.hat)return 'Hat down · Passage open for '+s.hat+' more steps.';
 if(s.dry)return 'Dry ground for '+s.dry+' more steps.';
 if(s.rest)return 'Tumbleweed paused for '+s.rest+' more steps.';
 if(l.period>1)return 'Train '+(s.phase?'in '+(l.period-s.phase):'now')+' · Bell '+(l.shift>0?'+1':'−1')+' beat · Clear the rails with the whole flock.';
 if(slide)return 'Rock in '+slide.in+' · The number marks its landing.';
 if(s.ids.length&&!l.starts.some((_,i)=>loose(s,i)))return 'Bring the whole line home. Step onto the striped corral to deliver.';
 if(!s.t)return l.tip;
 if(s.dog===l.home&&!s.ids.length)return 'These sheep stay home. Head out for the others.';
 if(n===0)return 'Tap along a clear lane. Tap again to stop. Swipe and hold to keep going.';
 return l.tip;
}
function status(){
 const pending=queue.map(c=>c.d!=null?arrows[c.d]:c.type==='aim'?'◎':c.p!=null?'•':'↶').join(' ');
 let text=aiming&&!message?'Tap one of the three lanes to fire. Tap the dog to cancel.':
  message||feedbackLine();
 if(pending)text='Queued '+queue.length+'   '+pending.slice(0,21)+(queue.length>11?' …':'');
 else if(auto&&!aiming&&!message&&!s.draw&&!(stormInfo(l,s)?.in<=2||rockInfo(l,s)?.in<=2))text=arrows[auto.d]+' '+(auto.hold?'Release to stop':'Tap to stop')+(l.period>1?' · Train '+(s.phase?'in '+(l.period-s.phase):'now'):'');
 const bar=$('#status');if(bar.textContent!==text)bar.textContent=text;
}
function notice(t='',ms=1600){
 clearTimeout(messageId);message=t;status();
 if(t)messageId=setTimeout(()=>{message='';status()},ms);
}
function hud(){
 $('#levels').textContent=(n+1)+' · '+l.name+' ▾';
 $('#home').innerHTML=svg(pen)+'Home '+countBits(s.home)+'/'+l.starts.length;
 $('#flock').innerHTML=svg(sheep())+'Trail '+s.ids.length;
 $('#steps').textContent=s.t+(s.t===1?' step':' steps');$('#trips').textContent=s.trips+(s.trips===1?' trip':' trips');
 $('#undo').disabled=!historyList.length&&!busy;
 $('#aim').setAttribute('aria-pressed',String(aiming));
 $('#aim').setAttribute('aria-label',aiming?'Cancel aim':'Aim dart');
 $('#aim').innerHTML=aiming?'Cancel':(s.darts?Array(s.darts).fill(svg(dart)).join('')+' Aim':l.darts?'No darts':'Darts · L3');
 $('#aim').disabled=!s.darts&&!busy;
 status();
}
function show(title,html,buttons){
 stopAuto();
 $('#title').textContent=title;$('#copy').innerHTML=html;$('#buttons').replaceChildren();
 for(const [txt,fn] of buttons){
  const b=document.createElement('button');b.textContent=txt;b.onclick=()=>{modal.close();fn?.()};$('#buttons').append(b);
 }
 $('#buttons').lastChild.className='primary';
 if(!modal.open)modal.showModal();
}
function menu(){
 show('Choose a town','<div id="towns"></div>',[['Back']]);
 levels.forEach((t,i)=>{
  const b=document.createElement('button');b.className=n===i?'selected':'';
  b.innerHTML=(i+1)+' · '+t.name+'<small>'+(best[i]?'★ '+best[i].steps+' steps · '+best[i].trips+' trips':'—')+'</small>';
  b.onclick=()=>{modal.close();if(n!==i)start(i)};$('#towns').append(b);
 });
}
function help(){
 show(l.name,'<p><b>'+l.tip+'</b></p><p>Step onto a sheep to collect it. Step onto the corral to deliver your followers. Tied-up sheep need two steps to get free. You can walk through your own flock.</p><p>Tap along a row or column to walk. Tap again to stop. Swipe once for one step, or keep your finger down after a swipe to trot. Use the arrow keys or WASD on a keyboard.</p><p>Tap <b>Aim</b>, then tap ahead or to either side. The chevron shows where the dog faces. One shot costs one step. Space toggles aim, Z undoes and R restarts.</p><p>A barrel rolls one square when pushed or shot. It settles in mud. Shoot a switch or brass plate to toggle a gate. A sheep, dog, rock or barrel can hold a plate down.</p><p>Trains and predators send startled sheep back to their starting spots. A coyote reverses when bonked. A wolf runs away. The gunslinger fires one turn after you enter his sight line. The first sheep in that lane runs back.</p><p>Your score starts at 1,000. Each step costs one point and each extra delivery costs five.</p>',[['Got it']]);
}
function finish(){
 const score=1000-s.t-5*(s.trips-1),improved=!best[n]||score>best[n].score;
 if(improved){best[n]={steps:s.t,trips:s.trips,score};if(!testMode)try{localStorage.setItem(scores,JSON.stringify(best))}catch{}}
 show(n===9?'Last gate closed!':'All tucked in!','<p>'+l.starts.length+' sheep home in '+s.t+' steps on '+s.trips+(s.trips===1?' trip.':' trips.')+'</p><p><b>'+score+' points</b> · '+(improved?'New best!':'Best '+best[n].score)+'</p>',[['Replay',()=>start(n)],[n===9?'Towns':'Next town',n===9?menu:()=>start(n+1)]]);
}
modal.oncancel=e=>{if(won(l,s)){e.preventDefault();start(n)}};
const queue=[];
let busy=false,auto=null,autoTimer,ptr=null,heldKey=null,clockTimer;
function stopAuto(){auto=null;clearTimeout(autoTimer);heldKey=null;if(s)status()}
function resetInput(){
 version++;queue.length=0;busy=false;ptr=null;clearTimeout(clockTimer);stopAuto();aiming=false;
}
function start(i){
 resetInput();modal.close();n=i;l=levels[i];s=initial(l);historyList=[];
 notice();hud();draw();
}
function undo(){
 if(!historyList.length)return;
 s=historyList.pop();aiming=false;notice();hud();draw();fx(330,160,.1);
}
function enqueue(c){
 unlock();stopAuto();
 if(won(l,s)||modal.open)return;
 queue.push(c);status();pump();
}
function route(p){
 if(p===s.dog)return {type:'aim'};
 const delta=p-s.dog;
 if(p%W!==s.dog%W&&(p/W|0)!==(s.dog/W|0))return null;
 return {d:Math.abs(delta)>=W?(delta>0?2:0):delta>0?1:3,goal:p};
}
function schedule(){
 clearTimeout(autoTimer);
 if(!auto||busy||queue.length||modal.open)return;
 const run=auto;
 // The next cell is never buffered. A pointer-down or release during
 // this interval cancels it, including the step after a warning.
 const warning=s.draw||stormInfo(l,s)?.in<=2||rockInfo(l,s)?.in<=2||l.period>1&&s.phase>=l.period-2;
 autoTimer=setTimeout(()=>{
  if(auto!==run||busy||modal.open)return;
  queue.push({d:run.d,automatic:true});pump();
 },warning?560:run.hold?125:230);
}
function pump(){
 if(busy||modal.open)return;
 while(queue.length){
  let c=queue.shift();
  if(c.type==='undo'){undo();continue}
  if(c.type==='help'||c.type==='menu'){(c.type==='help'?help:menu)();return}
  if(c.p!=null){
   if(aiming){
    const [x,y]=xy(s.dog),dx=c.x-x,dy=c.y-y;
    if(Math.hypot(dx,dy)<34)c={type:'aim'};
    else if(Math.min(Math.abs(dx),Math.abs(dy))>50){notice('Tap a marked lane.');continue}
    else c={d:Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):dy>0?2:0};
   }else c=route(c.p);
   if(!c){notice('Tap in the dog’s row or column.');continue}
  }
  if(c.type==='aim'){
   if(s.darts){aiming=!aiming;notice();draw();hud()}else notice('No darts left');
   continue;
  }
  if(aiming&&c.d===(s.face+2)%4){notice('No backward shots. Tap a marked lane.');continue}
  if(!aiming&&c.goal!=null&&!queue.length){
   // Check straight-line geometry only. Moving hazards still tick normally.
   let wall=false;
   for(let p=neighbor(s.dog,c.d);p>=0;p=neighbor(p,c.d)){
    if('#H!BTV'.includes(l.map[p])){wall=true;break}
    if(p===c.goal)break;
   }
   if(wall){notice('Choose a clear lane.');continue}
   auto={d:c.d,goal:c.goal};
  }
  const a=c.d+(aiming?4:0),r=turn(l,s,a);
  if(!r){stopAuto();notice(block(l,s,c.d)||'No darts left');continue}
  busy=true;aiming=false;notice();
  const token=version;
  if(r.e.hit){
   const h=r.e.hit,ms=105+Math.max(1,h.cells.length)*44;
   hud();draw();thwip();actors.insertAdjacentHTML('beforeend',projectile(s.dog,h.p,h.d,ms));animateNow();
   clockTimer=setTimeout(()=>{if(token===version)commit(r)},ms);
  }else commit(r);
  return;
 }
 status();schedule();
}
function commit({s:next,e}){
 const old=s,token=version;historyList.push(old);s=next;
 if(auto?.goal===s.dog||!auto?.hold&&(e.back.length||e.startle||s.draw||e.tangle)||won(l,s))stopAuto();
 draw(old,e);hud();feedback(l,old,s,e);
 if(testMode)document.dispatchEvent(new CustomEvent('roundup-step',{detail:letters[e.a]}));
 if(e.back.length)notice('Startled! '+e.back.length+' sheep ran back.',1450);
 else if(e.deposit?.length)notice(e.deposit.length+' delivered · '+(l.starts.length-countBits(s.home))+' left');
 else if(e.hit?.kind==='barrel'&&old.barrel===s.barrel)notice('The barrel needs an empty square.');
 else if(old.barrel!==s.barrel)notice(covered(l,s)?'Mud covered. Walk across the boards.':'Barrel rolled one square.');
 else if(e.squeeze&&e.collect==null&&!auto&&!s.draw)notice('The flock squeezes past.',600);
 const duration=e.hit?265:165;
 clockTimer=setTimeout(()=>{
  if(token!==version)return;
  busy=false;
  if(e.hit?.kind==='sheep')draw();
  if(won(l,s)){queue.length=0;finish();return}
  hud();pump();
 },duration);
}
modal.addEventListener('close',()=>{if(!modal.open)pump()});
$('#levels').onclick=()=>enqueue({type:'menu'});
$('#help').onclick=()=>enqueue({type:'help'});
$('#undo').onclick=()=>enqueue({type:'undo'});
$('#retry').onclick=()=>start(n);
$('#aim').onclick=()=>enqueue({type:'aim'});
const keys={arrowup:0,w:0,arrowright:1,d:1,arrowdown:2,s:2,arrowleft:3,a:3};
document.addEventListener('keydown',e=>{
 if(modal.open||e.metaKey||e.ctrlKey||e.altKey)return;
 const k=e.key.toLowerCase();
 if(!(k in keys)&&![' ','escape','z','r'].includes(k))return;
 e.preventDefault();if(e.repeat)return;
 if(k==='z')enqueue({type:'undo'});
 else if(k==='r')start(n);
 else if(k===' '||k==='escape'&&aiming)enqueue({type:'aim'});
 else if(k==='escape')stopAuto();
 else{
  const firing=aiming;
  enqueue({d:keys[k]});heldKey=k;
  if(!firing)setTimeout(()=>{if(heldKey===k&&!modal.open&&!aiming&&!won(l,s)){auto={d:keys[k],hold:true};schedule()}},240);
 }
});
document.addEventListener('keyup',e=>{if(heldKey===e.key.toLowerCase())stopAuto()});
field.onpointerdown=e=>{
 if(e.button!==0||!e.isPrimary||modal.open)return;
 unlock();
 const stopped=!!auto;
 if(stopped){stopAuto();notice('Stopped',420)}
 field.setPointerCapture(e.pointerId);
 ptr={stopped,x:e.clientX,y:e.clientY,id:e.pointerId};
};
function swipeDir(e,p){
 const dx=e.clientX-p.x,dy=e.clientY-p.y;
 return Math.max(Math.abs(dx),Math.abs(dy))<13?null:Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):dy>0?2:0;
}
field.onpointermove=e=>{
 const ref=ptr;if(!ref||e.pointerId!==ref.id||ref.moved)return;
 const d=swipeDir(e,ref);if(d==null)return;
 ref.moved=true;
 const firing=aiming;enqueue({d});
 if(!firing)setTimeout(()=>{if(ptr===ref&&!modal.open&&!aiming&&!won(l,s)){auto={d,hold:true};schedule();status()}},230);
};
field.onpointerup=e=>{
 if(!ptr||e.pointerId!==ptr.id)return;
 const p=ptr;ptr=null;
 if(p.moved){if(auto?.hold)stopAuto();return}
 const d=swipeDir(e,p);
 if(d!=null){enqueue({d});return}
 if(p.stopped)return;
 const b=field.getBoundingClientRect(),x=(e.clientX-b.left)/b.width*900,y=(e.clientY-b.top)/b.height*1200;
 if(x>=0&&y>=0&&x<900&&y<1200)enqueue({p:atCell(x/100|0,y/100|0),x,y});
};
field.onpointercancel=field.onlostpointercapture=e=>{if(ptr?.id===e.pointerId){ptr=null;stopAuto()}};
window.addEventListener('blur',()=>{ptr=null;stopAuto()});
document.addEventListener('visibilitychange',()=>{if(document.hidden){ptr=null;stopAuto()}});
start(0);
