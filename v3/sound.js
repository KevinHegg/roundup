// Short procedural effects only. One master gain also mutes delayed cues.
let ac,master,noiseBuffer,muted=false;
function unlock(){
 if(muted)return;
 try{
  if(!ac){
   ac=new (window.AudioContext||window.webkitAudioContext)();
   master=ac.createGain();master.gain.value=.62;master.connect(ac.destination);
   noiseBuffer=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
   const data=noiseBuffer.getChannelData(0);
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  }
  if(ac.state==='suspended')ac.resume().catch(()=>{});
 }catch{}
}
function fx(start,end,dur,g=.09,type='sine',delay=0,wobble=0){
 if(!ac||!master||muted)return;
 const at=ac.currentTime+delay,env=ac.createGain(),noise=type==='noise';
 const src=noise?ac.createBufferSource():ac.createOscillator();
 let o=src;
 if(noise){
  src.buffer=noiseBuffer;
  o=ac.createBiquadFilter();o.type='bandpass';o.Q.value=.8;src.connect(o);
 }else src.type=type;
 o.frequency.setValueAtTime(start,at);o.frequency.exponentialRampToValueAtTime(end,at+dur);
 if(wobble){
  const lfo=ac.createOscillator(),v=ac.createGain();
  lfo.frequency.value=12;v.gain.value=wobble;lfo.connect(v);v.connect(o.frequency);lfo.start(at);lfo.stop(at+dur);
 }
 env.gain.setValueAtTime(.0001,at);env.gain.linearRampToValueAtTime(g,at+.009);env.gain.exponentialRampToValueAtTime(.0001,at+dur);
 o.connect(env);env.connect(master);src.start(at);src.stop(at+dur+.01);
}
const baa=(id,delay=0,g=.095)=>{const pitch=265+id*37;fx(pitch,pitch*.75,.52,g,'triangle',delay,20);fx(pitch*2,pitch*1.55,.43,g*.45,'sawtooth',delay,37)};
const pop=()=>fx(810,124,.145,.19);
const thwip=()=>{fx(1270,250,.14,.08);fx(5600,810,.2,.17,'noise')};
function ding(){fx(1030,1027,.65,.15);fx(2050,2030,.36,.055)}
function feedback(l,old,s,e){
 if(e.hit)pop();else{fx(225,86,.07,.12,'triangle');fx(1310,570,.08,.08,'noise',.07)}
 if(e.collect!=null)baa(e.collect);
 if(e.deposit?.length)e.deposit.forEach((id,j)=>baa(id,.04*j,.065));
 if(won(l,s))l.starts.forEach((_,i)=>baa(i,.24+i*.024,.11));
 if(e.hit?.kind.includes('bell'))ding();
 if(s.barrel!==old.barrel){fx(135,75,.38,.23,'noise');for(let t of [0,.07,.14])fx(126,64,.1,.09,'triangle',t)}
 if(!!isOpen(l,old)!==!!isOpen(l,s))fx(205,595,.35,.06,'triangle',0,27);
 if(l.period>1){if(s.phase===l.period-2)ding();if(s.phase===l.period-1||e.train){fx(500,670,.6,.09);fx(593,815,.6,.07)}}
 if(l.patrol.length&&(e.hit?.kind==='coyote'||[s.dog,...s.tail].some(p=>dist(l.patrol[s.pos],p)===1)))fx(420,1060,.25,.13,'triangle',0,35);
 if(s.wolf>=0&&s.t%2)fx(190,92,.31,.115,'triangle',0,12);
 if(s.weed>=0&&!s.rest&&(s.t%2||e.tangle))fx(2450,790,.34,.11,'noise');
 if(s.draw){fx(480,325,.22,.092,'sawtooth',0,17);fx(415,189,.42,.075,'sawtooth',.12,13)}
 if(e.shot!=null){thwip();fx(731,109,.12,.14,'sine',.21)}
 const rain=stormInfo(l,s),slide=rockInfo(l,s);
 if(rain?.in<=2||slide?.in<=2)fx(146,70,.53,.28,'noise');
 if(e.strike!=null){fx(3840,231,.34,.4,'noise');fx(142,51,.95,.42,'noise')}
 if(e.rock!=null){fx(115,49,.43,.22,'triangle');fx(368,69,.5,.32,'noise')}
 if(e.hit?.kind==='valve')fx(1370,5000,.55,.2,'noise');
 if(e.back.length)baa(e.back[0].id,.14,.12);
}
