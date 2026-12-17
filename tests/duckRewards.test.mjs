import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readDuckRewards,winDuckAdventure,selectDuckBackdrop,umbrellaDucklings} from '../src/components/duckRewards.mjs';
import {ducklingBehind} from '../src/components/duckTrail.mjs';
test('first win is forest, first replay adds Alpine Lake, further wins each add one umbrella duckling',()=>{
 let value=readDuckRewards(null,false);
 value=winDuckAdventure(value);assert.deepEqual(value,{wins:1,scene:'forest'});
 assert.equal(selectDuckBackdrop(value,'lake'),value);
 value=winDuckAdventure(value);assert.deepEqual(value,{wins:2,scene:'lake'});
 value=selectDuckBackdrop(value,'forest');assert.equal(value.scene,'forest');
 for(let n=1;n<=50;n++){value=winDuckAdventure(value);assert.equal(umbrellaDucklings(value.wins),n);}
 assert.deepEqual(readDuckRewards(JSON.stringify(value),true),value);
});
test('existing forest unlock counts as the first win',()=>{
 assert.deepEqual(readDuckRewards('invalid',true),{wins:1,scene:'forest'});
 assert.equal(winDuckAdventure(readDuckRewards(null,true)).scene,'lake');
});
test('the replay duckling follows the route through bends instead of cutting the corner',()=>{
 const p=[{x:15,y:0},{x:25,y:0},{x:25,y:10}];
 assert.deepEqual(ducklingBehind(p,14),{x:21,y:0});
 assert.deepEqual(ducklingBehind(p,6),{x:25,y:4});
});
