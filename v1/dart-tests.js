const assert=require('node:assert/strict');
function testDarts(){
  const l={w:7,h:3,map:[...'.......'+'.......'+'.......'],patrol:[],period:6,shift:1};
  const s={dog:7,barrel:-1,tail:[],loose:[],darts:2,pos:0,dir:1,latch:false,phase:0};
  function shoot(tile,attrs={}){
    l.map[10]=tile;
    const state={...s,...attrs},before=JSON.stringify(state);
    const hit=trace(l,state,1);
    const out=impact(l,state,hit);
    assert.equal(JSON.stringify(state),before);
    assert.equal(out.darts,1);
    assert.deepEqual(hit.cells,[8,9,10]);
    return {hit,out};
  }
  for(const t of ['!','=']){
    assert.equal(shoot(t).out.latch,true);
    assert.equal(shoot(t,{latch:true}).out.latch,false);
  }
  for (const t of ['~','_','=','.' ,'#','H']) {
    l.map[11]=t;
    assert.equal(shoot('.',{barrel:10}).out.barrel,'#H'.includes(t)?10:11);
  }
  l.map[11]='.';
  for(const attrs of [{tail:[11]},{loose:[11]}])assert.equal(shoot('.',{barrel:10,...attrs}).out.barrel,10);
  assert.equal(shoot('B').out.phase,0);
  assert.equal(shoot('T').out.phase,1);
  l.shift=-1;
  assert.equal(shoot('T').out.phase,5);
  l.patrol=[10];
  assert.equal(shoot('.').out.dir,-1);
  l.patrol=[];
  for(const attrs of [{tail:[10]},{loose:[10]}]){
    const {hit,out}=shoot('=',attrs);
    assert.equal(hit.kind,'sheep');
    assert.equal(out.latch,false);
  }
  for(const t of ['#','H'])assert.equal(shoot(t).hit.kind,'wall');
  for(let d=0;d<4;d++)assert.equal(trace(l,{...s,dog:10},d).cells[0],[3,11,17,9][d]);
  assert.equal(trace(l,s,3).edge,true);
  console.log('Dart impact, occlusion, preview purity and direction tests passed.');
}
testDarts();
