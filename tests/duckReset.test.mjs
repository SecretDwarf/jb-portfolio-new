import test from 'node:test';
import assert from 'node:assert/strict';
import {clearDuckRewards,readDuckRewards,winDuckAdventure,forestUnlockKey,duckRewardsKey} from '../src/components/duckRewards.mjs';

test('reset removes current and legacy progress while keeping unrelated settings',()=>{
 const saved=new Map([[forestUnlockKey,'1'],[duckRewardsKey,JSON.stringify({wins:5,scene:'lake'})],['other-setting','retained']]);
 const reset=clearDuckRewards({removeItem:key=>saved.delete(key)});
 assert.deepEqual(reset,{wins:0,scene:'forest'});
 assert.deepEqual(readDuckRewards(saved.get(duckRewardsKey),saved.get(forestUnlockKey)==='1'),reset);
 assert.equal(saved.get('other-setting'),'retained');
 assert.deepEqual(winDuckAdventure(reset),{wins:1,scene:'forest'});
});
