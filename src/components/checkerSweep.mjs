export const checkerHoldMs=1300;
export const checkerEraseMs=16600;

// Three sweep heads divide the perimeter into non-overlapping sectors.
export function checkerPhase(index,total,progress){
 if(total<3||progress<0)return 'waiting';
 if(progress>=1)return 'erased';
 for(let lane=0;lane<3;lane++){
  const start=Math.floor(lane*total/3),end=Math.floor((lane+1)*total/3);
  if(index<start||index>=end)continue;
  const offset=index-start,head=Math.floor((end-start)*progress);
  return offset<head?'erased':offset===head?'moving':'waiting';
 }
 return 'waiting';
}
