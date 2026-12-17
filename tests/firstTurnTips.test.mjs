import {test} from 'node:test';
import assert from 'node:assert/strict';
import {clearedFirstTurn} from '../src/components/duckTrail.mjs';
test('tips stay visible at the corner and dismiss only after the duck passes it',()=>{
 const path=[{x:30,y:50},{x:105,y:50},{x:105,y:160},{x:34,y:160}];
 assert.equal(clearedFirstTurn(path,1,{x:104,y:50}),false);
 assert.equal(clearedFirstTurn(path,2,{x:105,y:50}),false);
 assert.equal(clearedFirstTurn(path,2,{x:105,y:71}),false);
 assert.equal(clearedFirstTurn(path,2,{x:105,y:74}),true);
 assert.equal(clearedFirstTurn(path,3,{x:100,y:160}),true);
});
