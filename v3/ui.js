const $=q=>document.querySelector(q), field=$('#field'),actors=$('#actors'),modal=$('#modal');
const svg=a=>'<svg viewBox="0 0 100 100" aria-hidden="true">'+a+'</svg>';
let n,l,s,aiming=false,historyList=[],best={},message='',messageId,version=0;
const arrows=['↑','→','↓','←'],names=['north','east','south','west'];
const testMode=new URLSearchParams(location.search).has('testing');
const scores='roundup-v3';
if(!testMode)try{seen=new Set(JSON.parse(localStorage.getItem(scores+"-seen"))||[]);best=JSON.parse(localStorage.getItem(scores))||{};muted=localStorage.getItem(scores+'-mute')==='yes'}catch{}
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
function looseSheep(){return l.starts.some((_,i)=>loose(s,i))}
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
 if(s.ids.length&&!l.starts.some((_,i)=>loose(s,i)))return 'Enter the corral from any side to deliver.';
 if(!s.t)return l.tip;
 if(s.dog===l.home&&!s.ids.length)return 'These sheep stay home. Head out for the others.';
 if(n>=4&&s.ids.length>=2&&looseSheep())return 'One trip saves steps. Deliver now to shorten the exposed tail.';
 return l.tip;
}
let daily='';
function status(){
 const hazard=s.draw||stormInfo(l,s)?.in<=2||rockInfo(l,s)?.in<=2;
 let text=feedbackLine(),card=false;
 if(lesson&&(lesson.manual||!hazard&&!s.hat&&(!s.dry||lesson.kind==='boards')&&!s.rest||["storm","wet","chute"].includes(lesson.kind))&&!aiming&&!auto&&!queue.length&&!message){
  text=description(lesson.kind);card=true;
 }else if(aiming)text=message||'Tap a marked lane to fire or tap the dog to cancel.';
 else if(queue.length)text='Queued '+queue.length+'   '+queue.slice(0,10).map(c=>c.type==='undo'?'↶':c.shot?'◎':arrows[c.d]||'•').join(' ');
 else if(auto&&!hazard)text=arrows[auto.d]+' '+(auto.hold?'Release to stop':'Tap anywhere to stop')+(l.period>1?' · Train '+(s.phase?'in '+(l.period-s.phase):'now'):'');
 else if(message&&(!hazard||message.startsWith('Startled')))text=message;
 const bar=$('#status');bar.className=card?'teaching':'';
 if(bar.textContent!==text)bar.textContent=text;
 $('#focus').style.display=card?'':'none';
 if(card)lesson.shown=true;
}
function notice(t='',ms=1600){
 clearTimeout(messageId);message=t;status();
 if(t)messageId=setTimeout(()=>{message='';status()},ms);
}
function hud(){
 $('#levels').textContent=(daily?'Daily':townNumber(n))+' · '+l.name+' ▾';
 $('#home').innerHTML=svg(pen)+'Home '+countBits(s.home)+'/'+l.starts.length;
 $('#flock').innerHTML=svg(sheep())+'Trail '+s.ids.length;
 $('#steps').textContent=s.t+(s.t===1?' step':' steps');$('#trips').textContent=s.trips+(s.trips===1?' trip':' trips');
 $('#stepPar').textContent='Par '+pars[n].steps;$('#tripPar').textContent='Par '+pars[n].trips;
 $('#undo').disabled=!historyList.length&&!busy;
 $('#aim').setAttribute('aria-pressed',String(aiming));
 $('#aim').setAttribute('aria-label',aiming?'Cancel aim':'Aim dart');
 $('#aim').innerHTML=aiming?'Cancel':(s.darts?Array(s.darts).fill(svg(dart)).join('')+' Aim':l.darts?'No darts':'Darts · L3');
 $('#aim').disabled=!s.darts||!!flying;
 status();showPaws();
}
function show(title,html,buttons){
 stopAuto();$('#title').textContent=title;$('#copy').innerHTML=html;$('#buttons').replaceChildren();
 for(const [txt,fn,stay] of buttons){
  const b=document.createElement('button');b.textContent=txt;
  b.onclick=()=>{if(!stay)modal.close();fn?.()};$('#buttons').append(b);
 }
 $('#buttons').lastChild.className='primary';
 if(!modal.open)modal.showModal();
}
function menu(){
 const day=dateKey(),index=dailyIndex(day);
 show('Choose a town','<button id="daily">Daily trail · '+levels[index].name+'<small>'+day+' · Par '+pars[index].steps+' / '+pars[index].trips+(best[day]?' · '+'★'.repeat(best[day].stars):'')+'</small></button><div id="towns"></div>',[['Back']]);
 $('#daily').onclick=()=>start(index,day);
 levels.forEach((t,i)=>{
  const b=document.createElement('button');b.className=n===i&&!daily?'selected':'';
  b.innerHTML=townNumber(i)+' · '+t.name+'<small>'+(best[i]?'★'.repeat(best[i].stars)+' '+best[i].steps+' steps':'Par '+pars[i].steps+' steps')+'</small>';
  b.onclick=()=>{if(n!==i||daily)start(i);else modal.close()};$('#towns').append(b);
 });
}
function help(){
 show(l.name,'<p><b>'+l.tip+'</b></p><p>Tap in a straight lane to walk. Tap again to stop. Hold open ground in the lane to trot. Swipe once for one step or hold a swipe to keep going. Arrow keys and WASD work too.</p><p>Hold an object to inspect it. Tap its banner to dismiss. Step on a sheep to pick it up. Enter the corral from any side to bank all free followers. Double back through the flock anytime.</p><p>Tap Aim, then tap a marked lane to shoot. The dog faces its last move. Tap the dog to cancel. Z undoes and R restarts.</p><p>★ Finish the town.<br>★★ Match or beat step par.<br>★★★ Beat step par within trip par.</p><p>Muddy crossings count steps onto covered or temporarily dry mud. Choose Daily trail from the town menu to play today’s town and share a route image.</p>',[['Got it']]);
}
function finish(){
 const par=pars[n],stars=starsFor(s,par),key=daily||n,record=best[key];
 const improved=!record||stars>record.stars||stars===record.stars&&s.t+5*s.trips<record.steps+5*record.trips;
 if(improved){best[key]={steps:s.t,trips:s.trips,stars};if(!testMode)try{localStorage.setItem(scores,JSON.stringify(best))}catch{}}
 const last=n===levels.length-1||daily;
 let share;
 show(daily?'Daily trail complete':last?'Last gate closed!':'All tucked in!',
  '<div id="medals">'+'★'.repeat(stars)+'☆'.repeat(3-stars)+'</div>'+
  '<b>'+l.starts.length+' sheep home in '+s.t+' steps on '+s.trips+(s.trips===1?' trip.':' trips.')+'</b>'+
  '<div>Par '+par.steps+' steps · '+par.trips+' trip'+(improved?' · New best!':'')+'</div>'+
  '<canvas id="recap" width="1200" height="1040" aria-label="Route and score"></canvas><div id="shareNote">'+
  (stars<3?'For three stars, finish in under '+par.steps+' steps on one trip.':'Three stars earned!')+'</div>',
  [['Replay',()=>start(n,daily)],['Share',()=>share(),true],[last?'Towns':'Next town',last?()=>{start(n);menu()}:()=>start(n+1)]]);
 share=makeRecap();
}
modal.oncancel=e=>{if(won(l,s)){e.preventDefault();start(n,daily)}};
