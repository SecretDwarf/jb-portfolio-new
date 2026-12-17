// Browser adaptation of Sneeke by Jacob Briggs and Warren Hewlett.
export const SIZE = 20;
const key = ([x,y]) => y*SIZE+x;
const dirs = {up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const opposite = {up:'down',down:'up',left:'right',right:'left'};
export function maze(random=Math.random) {
  const grid=Array.from({length:SIZE},(_,y)=>Array.from({length:SIZE},(_,x)=>+(x===0||y===0||x===SIZE-1||y===SIZE-1)));
  const corners=[];
  for(let y=2;y<SIZE-1;y+=2) {
    if(random()>.9) continue;
    const fromLeft=random()<.5, count=2+Math.floor(random()*(SIZE-5));
    for(let x=1;x<SIZE-1;x++) if(fromLeft ? x<=count : x>=count) grid[y][x]=1;
    corners.push([count,y]);
  }
  for(const [x,y] of corners) {
    const dy=random()<.5?-1:1;
    for(let row=y+dy;row>0&&row<SIZE-1;row+=dy) {
      if(grid[row][x]&&random()<.75) break;
      grid[row][x]=1;
    }
  }
  // Only retain corridors connected to the starting point; every fruit can spawn on a reachable tile.
  const queue=[[0,0]], seen=new Set([0]);
  for(let i=0;i<queue.length;i++) {
    const [x,y]=queue[i];
    for(const [dx,dy] of Object.values(dirs)) {
      const p=[x+dx,y+dy]; const [nx,ny]=p;
      if(grid[ny]?.[nx]&&!seen.has(key(p))) {seen.add(key(p));queue.push(p);}
    }
  }
  return grid.map((row,y)=>row.map((v,x)=>+(v&&seen.has(key([x,y])))));
}
function fruitAt(grid,body,random) {
  const taken=new Set(body.map(key)), options=[];
  grid.forEach((row,y)=>row.forEach((v,x)=>{if(v&&!taken.has(key([x,y])))options.push([x,y]);}));
  return options.length?options[Math.floor(random()*options.length)]:null;
}
export function start(level=1,total=0,random=Math.random) {
  const grid=maze(random),body=[[0,0]];
  return {grid,body,direction:'right',fruit:fruitAt(grid,body,random),level,total,score:0,status:'ready'};
}
export function advance(state,requested,random=Math.random) {
  if(state.status!=='playing') return state;
  const desired=dirs[requested]&&requested!==opposite[state.direction]?requested:state.direction;
  const [x,y]=state.body[0];
  const candidate=direction=>{const [dx,dy]=dirs[direction],head=[x+dx,y+dy];const eating=state.fruit&&key(head)===key(state.fruit);const valid=Boolean(state.grid[head[1]]?.[head[0]])&&!(eating?state.body:state.body.slice(0,-1)).some(p=>key(p)===key(head));return {head,eating,valid};};
  // Buffer premature turns: continue straight until the requested corridor opens.
  let direction=desired,move=candidate(direction);
  if(!move.valid&&direction!==state.direction){direction=state.direction;move=candidate(direction);}
  if(!move.valid)return {...state,status:'over'};
  const {head,eating}=move;
  const body=[head,...state.body];if(!eating)body.pop();
  const total=state.total+Number(eating),score=state.score+Number(eating);
  if(score>=state.level+4) return {...start(state.level+1,total,random),status:'ready'};
  const fruit=eating?fruitAt(state.grid,body,random):state.fruit;
  if(!fruit)return {...start(state.level+1,total,random),status:'ready'};
  return {...state,body,direction,total,score,fruit};
}

// Convert a normalized controller displacement to the closest cardinal direction.
export function steerDirection(x,y,deadZone=.22) {
  if(!Number.isFinite(x)||!Number.isFinite(y)||Math.hypot(x,y)<deadZone)return null;
  return Math.abs(x)>=Math.abs(y)?(x<0?'left':'right'):(y<0?'up':'down');
}

