// The tutorial and inspect gesture share the same descriptions.
const lessons={
 stray:'Sheep · Walk onto one to lead it home.',
 home:'Corral · Enter from any side to bank your flock.',
 dog:'Dog · Tap along a lane. Hold open ground to trot.',
 flock:'Followers · Double back through them to squeeze past.',
 fence:'Fence · Walk around it. It stops darts too.',
 cactus:'Cactus · Go around it. It blocks darts.',
 shop:'Store · Walk around it. Darts stick to the wall.',
 barrel:'Barrel · Push or dart it onto mud to make a path.',
 mud:'Mud · Go around it or roll a barrel over it.',
 plate:'Brass plate · A sheep here keeps the gate open.',
 switch:'Latch switch · Shoot it to toggle the gate.',
 gate:'Striped gate · Open it before you step through.',
 rail:'Train · Get the last sheep off the rails before zero.',
 bell:'Rail bell · Shoot it to advance the train one beat.',
 coyote:'Coyote · Guard your tail. A dart reverses its patrol.',
 wolf:'Wolf · It hunts every other step. Dart it to chase it off.',
 weed:'Tumbleweed · Tangles sheep for two steps. Dart to pause.',
 stuck:'Tangled · Walk two steps to free this sheep.',
 gun:'Gunslinger · Cross his gaze and he fires next step.',
 hat:'Hat · Shoot it to open his lane for four steps.',
 sight:'Sight line · His dart sends the first sheep back.',
 valve:'Valve · Shoot it to dry the mud for 6 steps.',
 storm:'Lightning · Move sheep off the shadow before zero.',
 wet:'Rain · The wet square becomes mud at the strike.',
 chute:'Rockslide · The numbered rock can hold brass down.',
 rock:'Boulder · Go around it. It stays where it lands.',
 crossing:'Covered mud · Cross on the barrel from any side.',
 patrol:'Patrol · Time your crossing for the last sheep.',
 bounce:'Rolls · Three dots trace the bounce. Dart to pause for five.',
 hunt:'Wolf track · The dot shows its next step.',
 boards:'Dry crossing · Get through before the timer runs out.'
};
const priority=['stray','home','dog','barrel','mud','switch','plate','gate','rail','bell','coyote','wolf','weed','gun','hat','sight','valve','storm','wet','chute','flock','stuck','crossing','rock','fence','shop','cactus','patrol','bounce','hunt','boards'];
let seen=new Set(),lesson=null;
function elements(p){
 const v=l.map[p],items=[];
 const add=k=>{if(k&&!items.includes(k))items.push(k)};
 if(p===s.dog)add('dog');
 if(p===l.patrol[s.pos])add('coyote');
 if(p===s.wolf)add('wolf');
 if(p===s.weed)add('weed');
 if(strayAt(l,s,p)>=0)add('stray');
 if(s.tail.includes(p))add(s.stuck[s.tail.indexOf(p)]?'stuck':'flock');
 if(p===s.barrel)add(covered(l,s)?'crossing':'barrel');
 const storm=stormInfo(l,s);
 if(storm?.in<=2){
  if(p===storm.p)add('storm');
  if(p===storm.rain)add('wet');
 }
 if(rockInfo(l,s)?.p===p)add('chute');
 if(rock(l,s,p))add('rock');
 if(p===l.gun){add('gun');if(!s.hat)add('hat')}
 if(mud(l,s,p)&&p!==s.barrel)add('mud');
 if(!mud(l,s,p)&&(v==='~'||l.rain?.slice(0,s.rain).includes(p)))add('boards');
 if(v==='#')add(l.rocks&&p%3===1?'rock':p%4===2?'cactus':'fence');
 add(({C:'home',H:'shop','!':'switch','=':'plate',G:'gate','|':'rail',T:'bell',B:'bell',V:'valve'})[v]);
 if(l.patrol.includes(p))add('patrol');
 if(sight(l,s).includes(p))add('sight');
 if(s.weed>=0&&weedPath(l,s).some(w=>w.p===p))add('bounce');
 if(s.wolf>=0&&wolfStep(l,s)===p)add('hunt');
 return items;
}
function description(key){
 if(key==='stray'&&!n&&!s.t)return 'Sheep · Tap the one straight above you to lead it.';
 if(key==='barrel'&&!l.darts)return 'Barrel · Push it onto mud to make a path.';
 if(key==='gate'&&l.rocks)return 'Striped gate · Let the rock land on brass to open it.';
 if(key==='boards')return 'Dry crossing · Walk through within '+s.dry+' steps.';
 if(key==='mud'&&l.valve!=null)return 'Mud · Shoot the water tower for six dry steps.';
 if(key==='mud'&&l.barrel<0)return 'Mud · Skirt the puddle. You cannot step in it.';
 if(key==='gate'&&l.plate<0)return 'Gate · Shoot the red switch to open this shortcut.';
 if(key==='plate'&&l.rocks)return 'Brass plate · A falling rock holds this gate open.';
 if(key==='gun'&&s.hat)return 'Hat down · Cross his square while he bends down.';
 if(key==='switch'&&s.latch)return 'Switch on · Shoot again to release the latch.';
 if(key==='dog'&&l.darts)return 'Dog · Aim fires ahead or sideways, never behind.';
 return lessons[key];
}
function pointOut(card){
 lesson=card;
 $('#focus').innerHTML=card?stamp(card.p,rect(3,3,94,94,18,'none',ink,9)+rect(3,3,94,94,18,'none','#fff4b4',5)):'';
}
function teach(){
 pointOut(null);
 const cells=new Map();
 for(let p=0;p<W*H;p++)for(const kind of elements(p))if(!seen.has(kind)&&!cells.has(kind))cells.set(kind,p);
 const first=[['stray','home','dog'],['barrel','mud'],['switch','plate','gate'],['rail','bell'],['coyote','patrol'],['wolf','hunt'],['weed','bounce'],['gun','hat','sight'],['valve','storm','wet'],['chute','plate'],['chute','coyote','plate']][n];
 const kind=['storm','wet','stuck','boards',...first,...priority].find(k=>cells.has(k));
 if(kind)pointOut({kind,p:cells.get(kind)});
}
function dismiss(){
 if(!lesson)return;
 seen.add(lesson.kind);
 if(!testMode)try{localStorage.setItem(scores+'-seen',JSON.stringify([...seen]))}catch{}
 pointOut(null);
}
function inspect(p){
 const list=elements(p);if(!list.length)return false;
 const j=lesson?.manual&&lesson.p===p?(list.indexOf(lesson.kind)+1)%list.length:0;
 dismiss();pointOut({p,kind:list[j],manual:true});notice();return true;
}
function nextLesson(){
 if(!lesson)return;
 const manual=lesson.manual;dismiss();if(!manual)teach();
 status();
}
