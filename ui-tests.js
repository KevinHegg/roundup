const routes=['UUUURRDRDRDDRURUUU','RUULLLUUUULDRRRRDDRRDRRUUU','UUUURRDDDRDLUUUUURRDDDRRRdUU','LLUUDDDDRRUUrRdRRRRUU','UURRRDDdDDRRRUULUURR','URUUDULLDLDDrDDRRRUURRRRDDDLLURRUUUU','UUUURRDDDRDLUUUUURRDDDRDDRUURUU','DUDUDDLLUUUURRURRRDDDRRUU'];
async function buttons(){
 muted=true;
 for(const [j,m] of routes.entries()){
  let i=[0,1,2,3,4,5,2,3][j];
  $('nav').children[i].click();
  if(j<6)fs.writeFileSync('board'+(i+1)+'.svg','<svg xmlns="http://www.w3.org/2000/svg" width="720" height="560" viewBox="0 0 900 700" font-family="DejaVu Sans">'+field.innerHTML+'</svg>');
  for(const a of m){
   const d=dirs.indexOf(a.toUpperCase());
   let before=JSON.stringify(s);
   if(a===a.toLowerCase())$('#aim').click();
   $('#pad').children[d].click();
   if(a===a.toLowerCase()){
    assertUI.equal(JSON.stringify(s),before);
    $('#fire').click();
   }
   while(busy)await wait(25);
  }
  await wait(450);
  assertUI.equal(end,'win');assertUI.equal(historyStack.length,m.length);assertUI.ok(modal.open);
  console.log('Controls L'+(i+1)+' PASS '+historyStack.length);
  modal.close();
 }
 start(5);
 let old=JSON.stringify(s);
 aimMode();direction(1);fire();await wait(400);
 assertUI.equal(s.darts,0);assertUI.equal(s.phase,1);assertUI.equal(s.barrel,32);
 undo();assertUI.equal(JSON.stringify(s),old);
}
buttons().catch(e=>{console.error(e);process.exitCode=1})
