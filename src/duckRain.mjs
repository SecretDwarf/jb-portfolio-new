export const START=.08, FINISH=.89, DURATION=12;
export function newWalk(){return {duck:START,umbrella:START,elapsed:0,dry:0,phase:'idle'};}
export function startWalk(state){
 if(state.phase==='walking')return state;
 return {...newWalk(),phase:'walking'};
}
export function moveUmbrella(state,x){return {...state,umbrella:Math.max(.07,Math.min(.93,x))};}
export function advanceWalk(state,seconds,coverWidth){
 if(state.phase!=='walking')return state;
 const dt=Math.max(0,Math.min(seconds,DURATION-state.elapsed));
 const elapsed=state.elapsed+dt,duck=START+(FINISH-START)*elapsed/DURATION;
 const dry=state.dry+(Math.abs(state.umbrella-(state.duck+duck)/2)<=coverWidth?dt:0);
 return {...state,duck,elapsed,dry,phase:elapsed>=DURATION?(dry/DURATION>=.75?'thanks':'retry'):'walking'};
}
