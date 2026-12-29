const xy=i=>[i%9*100+50,Math.floor(i/9)*100+50];
const point=i=>xy(i).join(',');
const move=(x,y,s)=>group('translate('+x+' '+y+')',s);
const stamp=(i,s)=>move(xy(i)[0]-50,xy(i)[1]-50,s);
const spin=(d,s)=>group('rotate('+d*90+' 50 50)',s);
const shrink=(s,f)=>group('translate('+(50-f*50)+' '+(50-f*50)+') scale('+f+')',s);
const plank=[0,1,2,3].map(i=>rect(7,7+i*22,86,20,3,'#b97136',wood,3)+oval(17,16+i*22,3,3,ink)+oval(83,16+i*22,3,3,ink)).join('');
const valve=shade+path('M19 87L37 33H62L81 87M29 65L72 83M71 65L30 83','none',wood,6)+rect(15,21,70,39,4,'#4caca7',ink,4)+path('M10 23L50 4L90 23Z','#b44631')+rect(14,43,72,9,1,'#227678',ink,3)+oval(50,60,17,17,cream,ink,4)+path('M40 50L60 70M60 50L40 70','none','#da4225',6)+oval(50,60,5,5,ink);
const stone=shade+path('M12 63L21 30L51 14L78 27L90 61L71 84L32 86Z','#806171',ink,5)+path('M21 54L26 33L51 19L72 29L55 38L39 58Z','#c39d89','none')+path('M35 79L64 63L78 44L83 59L68 78Z','#614859','none');
const weed=shade+oval(50,49,35,34,'#bd702d',wood,4)+Array.from({length:7},(_,i)=>group('rotate('+51*i+' 50 50)',path('M20 14Q69 3 74 64L88 85M8 43Q55 14 62 63L55 88M37 77L24 91','none',i%2?'#834124':'#f3bf53',4))).join('');
const cowboyHat=path('M20 30Q29 29 31 11Q33 4 44 9L58 10Q70 5 71 16L76 30L94 23Q99 43 52 43Q3 43 6 24Z','#da8843')+path('M31 26H73','none','#963a25',7);
function marshal(s){
 let face=oval(50,46,26,22,'#f4b678',ink,4)+oval(40,46,3,4,ink)+oval(60,46,3,4,ink)+path('M50 52Q39 48 28 58Q41 64 50 58Q65 63 72 56Q57 47 50 52Z',ink);
 let body=shade+path('M29 61L24 80L34 84V92H47L50 81L54 92H70L67 82L79 76L69 59Z','#34758a')+path('M28 59L54 76L73 58Z','#bb492c')+face;
 if(s.hat)return group('translate(22 34) scale(.6)',body+move(15,48,cowboyHat));
 return body+cowboyHat+oval(75,s.draw?49:76,9,9,'#f4b678',ink,3)+(s.draw?badge(84,17,'!'):'');
}
const badge=(x,y,t,f=ink)=>oval(x,y,16,16,f,cream,2)+label(x,y+9,25,t);
const warningMark=oval(50,58,44,25,'#51426466','#58435b',3)+path('M53 8H79L56 36H73L32 86L43 49H26Z','#ffe18a',ink,4);
function dogSprite(face){
 let body=dog(l.darts);
 if(face===3)body=group('translate(100 0) scale(-1 1)',body);
 if(face===0||face===2){
  // Front and rear views share ears, body, bandana and holster.
  body=shade+path('M27 48L30 87H43L50 72L57 87H71L74 47Z','#433d48')+
   path('M30 81V89H43V82M58 82V89H71V81',cream,ink,3)+
   path('M24 43L50 71L77 43V61L50 77L24 61Z','#ed4932')+
   path('M22 41L17 11Q17 2 38 19Q51 15 62 19Q84 1 83 12L78 41Q85 63 50 62Q14 63 22 41Z','#433d48');
  if(face===0)body+=path('M44 62L47 37L54 38L59 62M47 83Q34 58 56 53Q69 69 51 84Z',cream,ink,3);
  else body+=path('M26 40Q26 66 50 64Q76 66 74 40L57 44L55 20H45L43 44Z',cream,'none')+
   oval(35,35,4,5,ink)+oval(65,35,4,5,ink)+oval(35,33,1.6,2,'white')+oval(65,33,1.6,2,'white')+
   oval(50,47,9,6,ink)+path('M43 58Q50 77 57 58Z','#ff8674',ink,2);
  if(l.darts)body+=holster;
 }
 return body+spin(face,path('M33 7L50 -3L67 7','none',ink,10)+path('M33 7L50 -3L67 7','none',cream,5));
}
function slideCell(p,q,body,rotate=false){
 if(p===q||q==null||q<0)return stamp(p,body);
 const [x,y]=xy(p),[u,v]=xy(q);
 return stamp(p,'<g><animateTransform attributeName="transform" type="translate" from="'+(u-x)+' '+(v-y)+'" to="0 0" dur=".15s"/><g>'+(rotate?'<animateTransform attributeName="transform" type="rotate" from="'+((u-x+v-y)*1.6)+' 50 50" to="0 50 50" dur=".16s"/>':'')+body+'</g></g>');
}
function sand(i){
 const seed=i*7919%127;
 let a=rect(0,0,100,100,4,['#f9cd80','#f8c778','#f7c679','#fbcf87'][seed%4],'#df9e54',1.8);
 for(let j=0;j<3;j++)a+=oval(10+(seed*(j+6))%80,10+(seed*(j+2))%80,2+j,1.9,j%2?'#ffdf9c':'#e5ac65');
 if(seed%7===0)a+=path('M15 83L11 75M21 83L25 70M27 83L34 78','none','#ce954c',3);
 return stamp(i,a);
}
const basePad=rect(4,5,92,90,20,'#ffdfa1','#b37a43',3);
function ground(i){
 let c=l.map[i];
 if(rock(l,s,i))return stone+(i===l.plate?badge(78,78,'◆',wood):'');
 if(mud(l,s,i))return terrain({map:{[i]:'~'}},s,i);
 if(c==='~')return path('M12 73Q30 44 50 57T87 48','none','#b58657',4);
 if(c==='V')return basePad+shrink(valve,.88)+(s.dry?badge(82,76,s.dry,turq):'');
 if('!BT'.includes(c))return basePad+shrink(terrain(l,s,i),.83);
 if(c==='M')return marshal(s)+(s.hat?badge(20,20,s.hat):'');
 if(c==='|'){
  let a=track;
  if(!s.phase)a+=i===l.rails.at(-1)?train:rect(13,1,74,95,6,'#aa4f34',ink,5)+rect(23,12,54,74,3,'#724838',ink,4)+path('M28 24L72 75M72 24L28 75','none','#d89854',6);
  if(i===l.rails[0]||i===l.rails.at(-1))a+=badge(50,50,s.phase?l.period-s.phase:'♪');
  return a;
 }
 if(c==='C')return pen+badge(83,80,countBits(s.home),turq);
 if(c==='G'&&isOpen(l,s))return post+group('translate(68 0)',post)+path('M34 60L50 44L66 60','none',turq,7);
 if(c==='#'&&l.rocks&&i%3===1)return shrink(stone,.86);
 return terrain(l,s,i);
}
function trailDots(arr,col='#98492f'){
 return '<polyline points="'+arr.map(point).join(' ')+'" stroke="'+col+'" fill="none" stroke-width="6" stroke-dasharray="8 13" stroke-linecap="round"/>';
}
function previews(){
 let a='';
 if(l.patrol.length)a+=trailDots([...l.patrol,l.patrol[0]]);
 if(s.wolf>=0){
  const p=wolfStep(l,s);if(p!==s.wolf)a+=trailDots([s.wolf,p],ink)+stamp(p,oval(50,50,15,15,'#564157',cream,4));
 }
 if(s.weed>=0){
  const path3=weedPath(l,s);
  a+=trailDots([s.weed,...path3.map(v=>v.p)],wood);
  path3.forEach(({p},i)=>a+=stamp(p,badge(50,19+i*28,i+1,wood)));
 }
 if(l.gun!=null&&!s.hat)a+=trailDots([l.gun,...sight(l,s)],'#7e4642')+stamp(l.gun,spin(l.gaze,path('M34 10L50 0L66 10','none',ink,6)));
 const storm=stormInfo(l,s),slide=rockInfo(l,s);
 if(storm&&storm.in<=2){
  a+=stamp(storm.p,warningMark+badge(80,20,storm.in));
  if(storm.rain!=null)a+=stamp(storm.rain,oval(50,64,39,18,'#5bb3bb99',turq,3)+path('M50 15Q31 43 50 45Q69 43 50 15Z','#b4f4ff',turq,3));
 }
 if(slide){
  const y=Math.floor(slide.p/9);
  a+=stamp(slide.p,oval(50,62,40,20,'#5d405877',ink,3)+badge(76,30,slide.in));
  a+=stamp(slide.p-9*Math.min(2,y),path('M28 8L50 23L72 8M28 36L50 51L72 36M50 58V192','none','#7a4354',6));
 }
 return a;
}
function lanes(){
 let a='';
 for(const d of card)if(d!==(s.face+2)%4){
  const h=ray(l,s,d),[x,y]=xy(h.p),p=neighbor(s.dog,d),delta=h.edge?46:0;
  const line='M'+point(s.dog)+'L'+(x+[0,delta,0,-delta][d])+' '+(y+[-delta,0,delta,0][d]);
  a+=path(line,'none','#3a283bd9',13)+'<g stroke-dasharray="12 14">'+path(line,'none',cream,6)+'</g>';
  a+=stamp(s.dog,spin(d,move(0,p<0?9:-18,oval(50,8,21,21,ink,cream,3)+path('M41 11L50 2L59 11','none',cream,5))));
 }
 return a;
}
function animateNow(){for(let a of field.querySelectorAll('animate,animateTransform'))a.beginElement?.()}
function draw(prev=s,e={}){
 let a='';
 for(let i=0;i<108;i++){
  const t=ground(i);
  if(t)a+=stamp(i,e.hit?.p===i&&/bell|switch|plate|valve/.test(e.hit.kind)?group('',t,'ring'):t);
 }
 a+=previews();
 if(s.barrel>=0)a+=slideCell(s.barrel,prev.barrel,covered(l,s)?plank+shrink(barrel,.65):barrel,prev.barrel!==s.barrel);
 const stars=group('',label(50,14,36,'✦★✦','#fff5b9'),'stars');
 if(l.patrol.length){
  const p=l.patrol[s.pos],q=l.patrol[(s.pos+s.dir+l.patrol.length)%l.patrol.length],d=grid[p].indexOf(q);
  a+=slideCell(p,l.patrol[prev.pos],(d===3?group('translate(100 0) scale(-1 1)',coyote()):coyote())+spin(d,path('M35 5L50 -4L65 5','none',ink,8))+(e.hit?.kind==='coyote'?stars:''));
 }
 if(s.wolf>=0)a+=slideCell(s.wolf,prev.wolf,coyote().replaceAll('#e28642','#8792ae').replaceAll('#db763b','#52667d').replaceAll('#b45735','#454568')+badge(18,19,2-s.t%2));
 if(s.weed>=0)a+=slideCell(s.weed,prev.weed,shrink(weed,.78)+badge(83,79,s.rest||2-s.t%2,s.rest?turq:wood),true);
 const blink=p=>e.hit?.kind==='sheep'&&e.hit.p===p;
 l.starts.forEach((p,i)=>{
  if(!loose(s,i))return;
  const back=e.back?.find(x=>x.id===i);
  a+=slideCell(p,back?.p,group('',sheep(blink(p)),back?'poof':''));
 });
 if(s.tail.length)a+='<polyline points="'+[s.dog,...s.tail].map(point).join(' ')+'" fill="none" stroke="#237e70" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>';
 const cells=[s.dog,...s.tail];
 for(let j=cells.length-1;j>=0;j--){
  const p=cells[j],id=s.ids[j-1],old=j?prev.tail[prev.ids.indexOf(id)]:prev.dog,k=cells.filter(x=>x===p).length,
  index=cells.slice(0,j).filter(x=>x===p).length;
  let body=j?sheep(blink(old))+path('M37 71L50 83L64 71Z','#3dac9f',ink,2):dogSprite(s.face);
  if(j&&s.stuck[j-1])body+=path('M12 47L84 65L40 30L68 83','none',wood,5)+badge(75,21,s.stuck[j-1]);
  if(k>1){
   const offset=26*(index/(k-1)-.5);
   body=move(offset,offset,body);
  }
  if(k>1&&!index)body+=badge(79,20,k);
  if(j&&e.squeeze)body=group('',body,'squeeze');
  if(id===e.collect&&j)body=group('',body,'poof');
  if(!j&&e.startle)body+=stars;
  a+=slideCell(p,old,body);
 }
 if(e.deposit?.length)a+=stamp(s.dog,group('',badge(51,5,'+'+e.deposit.length,turq),'cheer'));
 if(e.strike!=null)a+=stamp(e.strike,group('',warningMark,'flash'));
 if(e.rock!=null)a+=stamp(e.rock,group('',stone,'drop'));
 if(e.hit?.kind==='wall')a+=stamp(e.hit.p,spin((e.hit.d+3)%4,move(e.hit.edge?25:-14,0,group('',shrink(dart,.76),'wobble'))));
 if(e.shot!=null)a+=projectile(l.gun,e.shot,l.gaze,260);
 if(e.hit?.kind==='wolf')a+=stamp(e.hit.p,group('',coyote().replaceAll('#e28642','#8792ae'),'flee'));
 if(e.hit?.kind==='hat')a+=stamp(l.gun,group('',cowboyHat,'toss'));
 if(e.hit?.kind==='valve')a+=trailDots([e.hit.p,l.valve],'#46d0ee');
 if(aiming)a+=lanes();
 actors.innerHTML=a;
 animateNow();
}
function projectile(p,q,d,ms){
 const [x,y]=xy(p),[u,v]=xy(q);
 return stamp(p,'<g style="--flight:'+(ms+115)+'ms"><animateTransform attributeName="transform" type="translate" from="0 0" to="'+(u-x)+' '+(v-y)+'" dur="'+ms+'ms" fill="freeze"/><animate attributeName="opacity" from="1" to="0.9" dur="'+ms+'ms" fill="freeze"/>'+group('',spin((d+3)%4,shrink(dart,.85)),'flight')+'</g>');
}
