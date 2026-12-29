// A share card is composed locally. Nothing is sent without a player action.
const dateKey=()=>{
 const now=new Date();
 return [now.getFullYear(),now.getMonth()+1,now.getDate()].map(v=>String(v).padStart(2,'0')).join('-');
};
function makeRecap(){
 const canvas=$('#recap'),ctx=canvas.getContext('2d'),par=pars[n];
 const trace=[...historyList,s],left=54,top=137,unit=29;
 const x=p=>left+(p%9)*unit,y=p=>top+Math.floor(p/9)*unit;
 function dot(p,color,r){
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(x(p),y(p),r,0,2*Math.PI);ctx.fill();
 }
 function textAt(t,u,v,size,color='#422531'){
  ctx.font='bold '+size+'px system-ui';ctx.fillStyle=color;ctx.fillText(t,u,v);
 }
 ctx.scale(2,2);ctx.fillStyle='#ffedc5';ctx.fillRect(0,0,600,520);
 ctx.fillStyle='#154f50';ctx.fillRect(0,0,600,95);
 textAt('ROUNDUP    /    '+(daily?'DAILY   '+daily:'TOWN   '+townNumber(n)),28,32,18,'#ffe299');
 textAt(l.name,28,72,32,'#fff8d6');
 for(let i=0;i<108;i++){
  ctx.fillStyle='#H'.includes(l.map[i])?'#ae815e':'#f5cd86';
  ctx.fillRect(x(i)-13,y(i)-13,26,26);
 }
 let trip=0;
 for(let i=1;i<trace.length;i++){
  const a=trace[i-1],b=trace[i];
  if(a.darts>b.darts){dot(a.dog,'#ac3825',7);continue}
  ctx.strokeStyle=['#14675e','#aa4629','#684f98','#26618e'][trip%4];ctx.lineWidth=5;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(x(a.dog),y(a.dog));ctx.lineTo(x(b.dog),y(b.dog));ctx.stroke();
  if(b.trips>a.trips)trip++;
 }
 for(const p of [...l.starts,l.dog,l.home]){dot(p,'#442a30',10);dot(p,'#fffbe5',7)}
 for(const [p,t] of [[l.dog,'D'],[l.home,'C']]){dot(p,'#442a30',12);textAt(t,x(p)-6,y(p)+6,16,'#fff3c4')}
 textAt('★'.repeat(starsFor(s,par))+'☆'.repeat(3-starsFor(s,par)),335,165,38,'#b24b1d');
 textAt(s.t+' steps',335,227,32);textAt('Par '+par.steps,335,257,21);
 textAt(s.trips+(s.trips===1?' trip':' trips'),335,314,32);textAt('Par '+par.trips,335,344,21);
 textAt('Muddy crossings',335,400,20);textAt(String(s.muddy),335,439,33);
 textAt('D  Start     C  Corral     ○  Sheep     •  Dart',34,498,16);
 let file;
 canvas.toBlob(b=>{if(b)file=new File([b],'roundup-'+(daily||townNumber(n))+'.png',{type:'image/png'})});
 return async()=>{
  const note=$('#shareNote');
  if(file&&navigator.canShare?.({files:[file]})){
   try{await navigator.share({title:'Roundup',files:[file]});return}
   catch(e){if(e.name==='AbortError')return}
  }
  const link=document.createElement('a');
  link.href=canvas.toDataURL('image/png');link.download=file?.name||'roundup.png';
  link.click();note.textContent='Route image ready to save.';
 };
}
