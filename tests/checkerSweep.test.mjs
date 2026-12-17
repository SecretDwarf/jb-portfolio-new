import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkerHoldMs,checkerEraseMs,checkerPhase} from '../src/components/checkerSweep.mjs';
test('a full border starts still and clears in 17.9 seconds',()=>{
 assert.equal(checkerHoldMs+checkerEraseMs,17900);
 for(let i=0;i<104;i++){assert.equal(checkerPhase(i,104,-1),'waiting');assert.equal(checkerPhase(i,104,1),'erased');}
});
test('three evenly spaced heads erase gradually without bringing back a tile',()=>{
 for(const total of [22,77,104,159]){
  let prev=0;
  for(let step=0;step<=100;step++){
   const state=Array.from({length:total},(_,i)=>checkerPhase(i,total,step/100));
   const done=state.filter(x=>x==='erased').length;
   assert.ok(done>=prev);prev=done;
   assert.equal(state.filter(x=>x==='moving').length,step<100?3:0);
   if(step===50)assert.ok(Math.abs(done-total/2)<=2);
  }
 }
});
