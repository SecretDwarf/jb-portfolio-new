export const START=.08, FINISH=.89, DURATION=12;
export function newWalk(){return {duck:START,umbrella:START,elapsed:0,phase:'idle',moving:false};}
export function startWalk(state){
 if(state.phase==='walking')return state;
 return {...newWalk(),phase:'walking'};
}
export function moveUmbrella(state,x){return {...state,umbrella:Math.max(.07,Math.min(.93,x))};}
export function advanceWalk(state,seconds,coverWidth){
 if(state.phase!=='walking')return state;
 const range=Math.max(0,coverWidth);
 const dt=Math.max(0,Math.min(seconds,DURATION-state.elapsed));
 const speed=(FINISH-START)/DURATION;
 if(Math.abs(state.umbrella-state.duck)>range+1e-8)return {...state,moving:false};
 const distance=Math.min(dt*speed,Math.max(0,state.umbrella+range-state.duck),FINISH-state.duck);
 const duck=state.duck+distance,elapsed=Math.min(DURATION,state.elapsed+distance/speed);
 const reached=duck>=FINISH-1e-8;
 return {...state,duck:reached?FINISH:duck,elapsed:reached?DURATION:elapsed,moving:distance>1e-8&&!reached,phase:reached?'thanks':'walking'};
}
