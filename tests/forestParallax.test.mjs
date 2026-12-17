import {test} from 'node:test';
import assert from 'node:assert/strict';
import {forestDepthOffsets} from '../src/components/forestParallax.mjs';
const still={sky:0,mountain:0,ridge:0,woodland:0,foreground:0};
test('the forest starts still and stays still for reduced motion',()=>{
 assert.deepEqual(forestDepthOffsets(0,640),still);assert.deepEqual(forestDepthOffsets(-10,640),still);
 assert.deepEqual(forestDepthOffsets(1200,640,true),still);
});
test('near trees move faster than distant layers without leaving the viewport edge',()=>{
 const depths=forestDepthOffsets(600,640),next=forestDepthOffsets(1200,640),end=forestDepthOffsets(100000,640);
 for(const k of Object.keys(depths))assert.ok(next[k]<depths[k]);
 assert.ok(depths.foreground<depths.woodland&&depths.woodland<depths.ridge&&depths.ridge<depths.mountain&&depths.mountain<depths.sky);
 assert.ok(Math.abs(end.foreground)<=116);
});
