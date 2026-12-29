const $=q=>document.querySelector(q),field=$('#field'),modal=$('#modal');
const svg=a=>'<svg viewBox="0 0 100 100" aria-hidden="true">'+a+'</svg>';
const X=i=>100*(i%9),Y=i=>100*Math.floor(i/9);
const xy=i=>(X(i)+50)+','+(Y(i)+50);
const names=['Up','Right','Down','Left'];
let n,l,s,historyStack=[],aim=-1,armed=false,busy=false,end=null,version=0,muted=false,audio,noticeTimer;
let best={};
try{best=JSON.parse(localStorage.getItem('roundup-v1')||'{}')}catch{}
function tone(freq,to,duration,vol=.05,type='sine'){
 if(muted)return;
 try{
  audio??=new (window.AudioContext||window.webkitAudioContext)();
  if(audio.state==='suspended')audio.resume();
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
  o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(to,t+duration);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  o.connect(g);g.connect(audio.destination);o.start();o.stop(t+duration);
 }catch{}
}
function soundIcon(){
 $('#sound').innerHTML=svg(path('M10 35H30L56 13V87L30 65H10Z',ink)+path(muted?'M69 36L92 64M69 64L92 36':'M67 31Q86 50 67 69M78 16Q110 50 78 84','none',ink,8));
 $('#sound').setAttribute('aria-pressed',String(!muted));
}
$('#sound').onclick=()=>{muted=!muted;soundIcon();tone(520,350,.12)};
soundIcon();
const turnIcon=path('M43 22L15 42L43 63M17 42H59Q94 42 81 71Q73 84 51 83','none',ink,10);
$('#undo').innerHTML=svg(turnIcon)+'Undo';
$('#retry').innerHTML=svg(path('M28 38H5V13M9 36A39 39 0 1 1 14 70','none',ink,10))+'Restart';
names.forEach((a,d)=>{
 const b=document.createElement('button');b.setAttribute('aria-label',a);
 b.style.gridArea=['1/2','2/3','3/2','2/1'][d];
 b.innerHTML=svg(group('rotate('+d*90+' 50 50)',path('M50 10L89 51H66V86H34V51H11Z',ink)));
 b.onclick=()=>direction(d);$('#pad').append(b);
});
$('#pad').insertAdjacentHTML('beforeend','<span style="grid-area:2/2"></span>');
function message(t=''){
 clearTimeout(noticeTimer);$('#notice').hidden=!t;$('#notice').textContent=t;
 if(t)noticeTimer=setTimeout(()=>message(),1850);
}
let pointer=null;
function start(i){
 version++;pointer=null;n=i;l=levels[i];s=initial(l);historyStack=[];busy=false;end=null;armed=false;aim=-1;
 modal.close();message();render();
}
function undo(){
 if(!historyStack.length||busy)return;
 version++;s=historyStack.pop();busy=false;end=null;armed=false;aim=-1;modal.close();message();render();
}
function renderHud(){
 $('nav').innerHTML=levels.map((v,i)=>'<button aria-label="Level '+(i+1)+' · '+v.name+'" class="'+(best[i]?'done':'')+'" aria-current="'+(i===n)+'">'+(i+1)+'</button>').join('');
 $('nav').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>start(i));
 $('#level').textContent='Level '+(n+1)+' / 6'+(best[n]?'   ·   Best '+best[n]:'');
 $('h2').textContent=l.name;
 $('#hint').textContent=armed?'Tap a direction to aim. Fire spends one dart and advances one step.':l.hint;
 $('#flock').innerHTML=svg(sheep())+s.tail.length+'/'+(s.loose.length+s.tail.length);
 $('#steps').textContent=historyStack.length;
 $('#darts').innerHTML=Array.from({length:l.darts},(_,i)=>svg(i<s.darts?dart:'<g opacity=".19">'+dart+'</g>')).join('')||'–';
 $('#darts').setAttribute('aria-label',s.darts+(s.darts===1?' dart remaining':' darts remaining'));
 $('#gun').hidden=!l.darts;$('#guide').hidden=!!l.darts;
 $('#aim').disabled=!s.darts||busy||!!end;
 $('#aim').innerHTML=armed?'Cancel':svg(dart)+(l.darts?(s.darts?'Aim':'Out of darts'):'Darts from L3');
 $('#fire').hidden=!armed;$('#fire').disabled=aim<0||busy;
 $('#train').hidden=l.period===1;
 $('#train').innerHTML='<span>Train '+(s.phase?'in '+(l.period-s.phase):'now')+'</span><div>'+Array.from({length:l.period},(_,i)=>'<i class="'+(s.phase===i?'on':'')+'"></i>').join('')+'</div><span>Bell '+(l.shift>0?'+1':'−1')+'</span>';
 $('#undo').disabled=busy||!historyStack.length;
 $('#pad').className=armed?'aiming':'';
 $('#pad span').innerHTML=svg(armed?dart:dog(l.darts));
 $('#pad').querySelectorAll('button').forEach((b,d)=>b.className=d===aim?'chosen':'');
}
function at(i,body,cls=''){return group('translate('+X(i)+' '+Y(i)+')',body,cls)}
function slide(i,from,body,roll=false){
 const dx=X(from)-X(i),dy=Y(from)-Y(i);
 if(from===i)return at(i,body);
 return at(i,'<g><animateTransform attributeName="transform" type="translate" from="'+dx+' '+dy+'" to="0 0" dur=".15s"/><g>'+(roll?'<animateTransform attributeName="transform" type="rotate" from="'+(dx+dy)*1.8+' 50 50" to="0 50 50" dur=".19s"/>':'')+body+'</g></g>');
}
function tile(i){
 const seed=(i*7919+335)%127;
 let v=rect(X(i),Y(i),100,100,5,['#f8cd80','#f6c476','#f7c87b','#facf85'][seed%4],'#dd9e55',1.7);
 let flecks='';
 for(let j=0;j<4;j++)flecks+=oval(9+(seed*(j+6))%81,8+(seed*(j+2))%85,2+j,1.8,j%2?'#ffdc99':'#e6af66');
 if(seed%6===0)flecks+=path('M15 83L11 75M21 83L25 70M27 83L34 78','none','#cf984d',3);
 return v+at(i,flecks);
}
function rayLine(){
 if(!armed||aim<0)return '';
 const h=trace(l,s,aim),ex=X(h.p)+50+(h.edge?[0,48,0,-48][aim]:0),ey=Y(h.p)+50+(h.edge?[-48,0,48,0][aim]:0);
 const d='M'+xy(s.dog)+'L'+ex+' '+ey;
 return path(d,'none','#432634aa',9)+'<g stroke-dasharray="14 10">'+path(d,'none','#fff9e0',5)+'</g>';
}
function animateNow(){
 // SVG's timeline starts when the board mounts. Restart newly inserted
 // animations at the time of the turn, even after a long pause.
 for(const a of field.querySelectorAll('animate,animateTransform'))a.beginElement?.();
}
function render(prev=s,hit=null){
 renderHud();
 let a=Array.from({length:63},(_,i)=>tile(i)).join('');
 for(let i=0;i<63;i++){
  const t=terrain(l,s,i);
  if(t)a+=at(i,t,hit?.p===i&&['bell','rail bell','switch','plate'].includes(hit.kind)?'ring':'');
 }
 if(l.patrol.length){
  const pts=[...l.patrol,l.patrol[0]].map(xy).join(' ');
  a+='<polyline points="'+pts+'" stroke="#aa4b35" fill="none" stroke-width="6" stroke-dasharray="9 11"/>';
  const next=l.patrol[(s.pos+s.dir+l.patrol.length)%l.patrol.length],p=l.patrol[s.pos],d=[-9,1,9,-1].indexOf(next-p);
  a+=at(p,group('rotate('+d*90+' 50 50)',path('M32 9L50 -6L68 9','none',ink,8)));
  let coy=coyote();
  if(hit?.kind==='coyote')coy+='<g><animate attributeName="opacity" values="1;1;0" dur=".95s" fill="freeze"/>'+'<g stroke="#673129" stroke-width="4" paint-order="stroke">'+label(50,10,34,'✦ ★ ✦','#ffeb56')+'</g>'+'</g>';
  a+=slide(p,l.patrol[prev.pos],d===3?group('translate(100 0) scale(-1 1)',coy):coy);
 }
 if(s.barrel>=0)a+=slide(s.barrel,prev.barrel,('_~'.includes(l.map[s.barrel])?group('translate(5 20) scale(.9 .7)',barrel):barrel),true);
 const blink=i=>hit?.kind==='sheep'&&hit.p===i;
 for(const p of s.loose)a+=at(p,sheep(blink(p)));
 if(s.tail.length)a+='<polyline points="'+[s.dog,...s.tail].map(xy).join(' ')+'" stroke="#388478" fill="none" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>';
 const all=[s.dog,...s.tail],old=[prev.dog,...prev.tail];
 for(let j=all.length-1;j>=0;j--){
  const p=all[j],k=all.filter(x=>p===x).length,rank=all.indexOf(p);
  let body=j?group('translate(5 5) scale(.9)',sheep(blink(old[j])))+path('M37 71L50 81L64 71Z','#3dac9f',ink,2):dog(l.darts);
  if(k>1)body=group('translate('+(j===rank?0:36)+' '+(j===rank?0:34)+') scale(.66)',body);
  if(k>2&&j===rank)body+=label(77,24,25,'×'+k,ink);
  a+=slide(p,old[j]??p,body);
 }
 if(hit?.kind==='wall'){
   const i=hit.p;
   a+=at(i,group('rotate('+((hit.d+3)%4*90)+' 50 50) translate('+(hit.edge?29:-10)+' 15) scale(.7)',group('',dart,'wobble')));
 }
 if(hit?.kind==='sheep'){
  const ver=version;
  setTimeout(()=>{if(ver===version&&!busy)render()},280);
 }
 field.innerHTML=a+rayLine();animateNow();
}
function direction(d){
 if(busy||end)return;
 if(armed){aim=d;render();return}
 act(dirs[d]);
}
function aimMode(){
 if(!s.darts||busy||end)return;
 armed=!armed;aim=-1;message();render();
}
function fire(){if(armed&&aim>=0&&!busy)act(shots[aim])}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function act(a){
 if(busy||end)return;
 const r=step(l,s,a);
 if(!r){message(blocked(l,s,neighbor(l,s.dog,dirs.indexOf(a))));tone(125,75,.12);return}
 const v=++version,prev=s;
 message();busy=true;armed=false;aim=-1;
 if(r.hit){
  render();
  const h=r.hit,to=h.p,ms=110+h.cells.length*62;
  const dx=X(to)-X(s.dog)+(h.edge?[0,42,0,-42][h.d]:0),dy=Y(to)-Y(s.dog)+(h.edge?[-42,0,42,0][h.d]:0);
  field.insertAdjacentHTML('beforeend',at(s.dog,'<g><animateTransform attributeName="transform" type="translate" from="0 0" to="'+dx+' '+dy+'" dur="'+ms+'ms" fill="freeze"/>'+group('rotate('+((h.d+3)%4*90)+' 50 50) translate(13 13) scale(.74)',dart)+'</g>'));
  animateNow();tone(720,170,.17,.08);
  await wait(ms);if(v!==version)return;
  if(h.kind.includes('bell')){tone(990,988,.8);tone(1985,1982,.45,.03)}
  else if(h.kind==='coyote')tone(250,820,.28,.07,'triangle');
  else tone(340,95,.2,.07,'triangle');
 }else tone(r.grow?370:158,r.grow?740:89,r.grow?.21:.09);
 historyStack.push(prev);s=r.s;busy=false;end=r.loss||(r.win?'win':null);
 render(prev,r.hit);
 if(l.period>1&&!s.phase)tone(155,130,.44,.04,'triangle');
 if(end){
  if(r.win){best[n]=Math.min(best[n]||Infinity,historyStack.length);try{localStorage.setItem('roundup-v1',JSON.stringify(best))}catch{}}
  await wait(420);if(v===version)finish();
 }
}
function show(title,copy,buttons){
 $('#title').textContent=title;$('#copy').innerHTML=copy;$('#dialogue').replaceChildren();
 buttons.forEach(([txt,fn],i)=>{const b=document.createElement('button');b.textContent=txt;b.className=i===buttons.length-1?'primary':'';b.onclick=()=>{modal.close();fn()};$('#dialogue').append(b)});
 if(!modal.open)modal.showModal();
}
function finish(){
 const win=end==='win';
 show(win?'All tucked in!':'Whoops!',win?'<p>'+s.tail.length+' sheep home in '+historyStack.length+' steps. Your best is '+best[n]+'.</p>':'<p>'+end+' Everyone’s fine. Try the last turn again.</p>',win?[['Replay',()=>start(n)],[n===5?'Back to L1':'Next level',()=>start((n+1)%6)]]:[['Restart',()=>start(n)],['Undo',undo]]);
}
modal.oncancel=e=>{if(end)e.preventDefault()};
$('#help').onclick=()=>{
 if(end||busy)return;
 show('How to play','<p>Walk onto every sheep and reach the striped corral. Tap an arrow, swipe the board or use the arrow keys. Each sheep follows one step behind. You can enter the last sheep’s cell as it leaves.</p><p><b>From level 3</b> · Tap Aim, choose a direction, then Fire. The dog stays put while the flock advances and bunches up. The dart stops at the first obstacle or target. A sheep just blinks.</p><p>Switches and plates toggle the latch. A dog, sheep or barrel on the plate holds the gate open. Roll barrels one cell to cover mud or gaps.</p><p>A bonk reverses the coyote. The rail bell shifts the train one beat in the marked direction. Keep the whole flock off the rails when the train arrives.</p><p><b>Keys</b> · A to aim or cancel, Space to fire, Z to undo, R to restart.</p>',[['Got it',()=>{}]]);
};
$('#undo').onclick=undo;$('#retry').onclick=()=>start(n);$('#aim').onclick=aimMode;$('#fire').onclick=fire;
document.addEventListener('keydown',e=>{
 if(modal.open||e.ctrlKey||e.metaKey||e.altKey)return;
 const d=names.findIndex(v=>e.key==='Arrow'+v),k=e.key.toLowerCase();
 if(d>=0){e.preventDefault();direction(d);return}
 if(e.repeat)return;
 if(k==='z')undo();else if(k==='r')start(n);else if(k==='a'||(k==='escape'&&armed))aimMode();
 else if(k===' '&&armed){e.preventDefault();fire()}
});
field.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||busy||end)return;
 field.setPointerCapture(e.pointerId);
 pointer=[e.clientX,e.clientY,e.pointerId];
};
field.onpointercancel=field.onlostpointercapture=e=>{if(pointer?.[2]===e.pointerId)pointer=null};
field.onpointerup=e=>{
 if(!pointer||pointer[2]!==e.pointerId)return;
 const b=field.getBoundingClientRect();
 let dx=e.clientX-pointer[0],dy=e.clientY-pointer[1];pointer=null;
 if(Math.hypot(dx,dy)<13){
  dx=e.clientX-b.left-(s.dog%9+.5)*b.width/9;
  dy=e.clientY-b.top-(Math.floor(s.dog/9)+.5)*b.height/7;
  if(Math.hypot(dx,dy)<b.width/19){aimMode();return}
 }
 direction(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0));
};
start(0);
