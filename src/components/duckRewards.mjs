const isScene=scene=>scene==='forest'||scene==='lake';
export function readDuckRewards(raw,legacyUnlocked){
 let saved;
 try{saved=JSON.parse(raw);}catch{}
 const wins=Number.isSafeInteger(saved?.wins)&&saved.wins>=0?saved.wins:(legacyUnlocked?1:0);
 const scene=wins>=2&&isScene(saved?.scene)?saved.scene:'forest';
 return {wins,scene};
}
export function winDuckAdventure(current){
 const wins=Math.min(current.wins+1,Number.MAX_SAFE_INTEGER);
 return {wins,scene:wins===2?'lake':current.scene};
}
export function selectDuckBackdrop(current,scene){
 return current.wins>=2&&isScene(scene)?{...current,scene}:current;
}
export const umbrellaDucklings=wins=>Math.max(0,wins-2);

export const forestUnlockKey='portfolio.arcade.sunny-forest.v1';
export const duckRewardsKey='portfolio.arcade.duck-rewards.v2';
export function clearDuckRewards(storage){
 storage.removeItem(forestUnlockKey);
 storage.removeItem(duckRewardsKey);
 return readDuckRewards(null,false);
}
