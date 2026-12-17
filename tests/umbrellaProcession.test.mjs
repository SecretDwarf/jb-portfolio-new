import {test} from 'node:test';
import assert from 'node:assert/strict';
import {duckTrainBehind} from '../src/components/duckTrail.mjs';
test('little umbrella ducklings space out behind the leader without cutting the bend',()=>{
 const path=[{x:8,y:0},{x:48,y:0},{x:48,y:24},{x:48,y:50}];
 assert.deepEqual(duckTrainBehind(path,5,22),[{x:48,y:28},{x:48,y:6},{x:32,y:0},{x:10,y:0}]);
});
test('a new replay stages the first follower without stacking more on top of it',()=>{
 const path=[{x:13,y:0},{x:19,y:0}];
 assert.deepEqual(duckTrainBehind(path,5),[{x:13,y:0}]);
 assert.deepEqual(duckTrainBehind(path,0),[]);
 assert.equal(duckTrainBehind([{x:10,y:1},{x:10,y:990}],999).length,12);
});
