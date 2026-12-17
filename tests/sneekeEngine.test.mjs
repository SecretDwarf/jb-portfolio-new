import assert from 'node:assert/strict';
import {SIZE,maze,start,advance,steerDirection} from '../src/sneekeEngine.mjs';
for(let i=0;i<200;i++){
 const grid=maze();
 assert.equal(grid.length,SIZE);assert.ok(grid.every(r=>r.length===SIZE));
 const seen=new Set(['0,0']),q=[[0,0]];
 for(let j=0;j<q.length;j++){const [x,y]=q[j];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const a=x+dx,b=y+dy,k=a+','+b;if(grid[b]?.[a]&&!seen.has(k)){seen.add(k);q.push([a,b]);}}}
 assert.equal(seen.size,grid.flat().filter(Boolean).length);
 const g=start();assert.ok(g.fruit);assert.ok(g.grid[g.fruit[1]][g.fruit[0]]);
 const first=advance({...g,status:'playing'},'left');assert.deepEqual(first.body[0],[1,0]);
}
const base=start();const g={...base,status:'playing',fruit:[1,0]};const eat=advance(g,'right');assert.equal(eat.total,1);assert.equal(eat.body.length,2);
const level=advance({...g,score:4},'right');assert.equal(level.level,2);assert.equal(level.status,'ready');
assert.equal(advance({...g,fruit:[2,0]},'up').status,'over');
assert.equal(advance({...g,status:'paused'},'right').status,'paused');
console.log('200 generated mazes checked; fruit, movement, reversal, scoring, level progression, collision, and pause tests passed.');

assert.equal(steerDirection(0,0),null);
assert.equal(steerDirection(.12,.08),null);
assert.equal(steerDirection(0,-.9),'up');
assert.equal(steerDirection(0,.9),'down');
assert.equal(steerDirection(-.9,.1),'left');
assert.equal(steerDirection(.9,-.1),'right');
assert.equal(steerDirection(1,.8),'right');
assert.equal(steerDirection(NaN,0),null);
assert.deepEqual(advance({...start(),status:'playing'},steerDirection(0,1)).body[0],[0,1]);
console.log('Both controller geometries: dead zone, all directions, diagonals and engine movement passed.');
