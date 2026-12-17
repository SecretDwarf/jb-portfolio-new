// Card bounds use coordinates relative to the homepage.
export function planDuckTrail(width,cards){
 if(!cards.length)return [];
 const rows=[];
 for(const c of cards){
  const row=rows.find(r=>Math.abs(r.top-c.top)<5);
  if(row){row.bottom=Math.max(row.bottom,c.bottom);row.left=Math.min(row.left,c.left);row.right=Math.max(row.right,c.right);}
  else rows.push({top:c.top,bottom:c.bottom,left:c.left,right:c.right});
 }
 rows.sort((a,b)=>a.top-b.top);
 const left=Math.max(18,Math.min(...rows.map(r=>r.left))-17);
 const right=Math.min(width-18,Math.max(...rows.map(r=>r.right))+17);
 const bottom=rows.at(-1).bottom,finish=bottom+95;
 const work=cards.find(c=>c.kind==='work'),about=cards.find(c=>c.kind==='about');
 if(work&&about&&Math.abs(work.top-about.top)<5&&about.left-work.right>=32){
  const gap=(work.right+about.left)/2;
  const togetherTop=Math.min(work.top,about.top),togetherBottom=Math.max(work.bottom,about.bottom);
  const prior=rows.filter(r=>r.bottom<=togetherTop).at(-1);
  const next=rows.find(r=>r.top>togetherBottom);
  const approach=prior?(prior.bottom+togetherTop)/2:togetherTop-22;
  const exit=next?(togetherBottom+next.top)/2:togetherBottom+24;
  return [{x:left,y:approach},{x:gap,y:approach},{x:gap,y:exit},{x:right,y:exit},{x:right,y:finish},{x:width/2,y:finish}];
 }
 // Keep the duck in the outside aisle when the cards are stacked.
 const points=[{x:left,y:rows[0].bottom+22}];
 if(cards.length===rows.length){
  points.push({x:left,y:bottom+24},{x:left,y:finish},{x:width/2,y:finish});
 }else{
  rows.slice(1).forEach((r,i)=>{const x=i%2?left:right;points.push({x,y:points.at(-1).y},{x,y:r.bottom+20});});
  points.push({x:points.at(-1).x,y:finish},{x:width/2,y:finish});
 }
 return points;
}

export function isStraightDown(duck,target){
 return !!target&&Math.abs(duck.x-target.x)<.8&&target.y-duck.y>.8;
}

export function isDuckCovered(duck,umbrella,target){
 const dx=duck.x-umbrella.x,dy=duck.y-umbrella.y;
 return Math.hypot(dx,dy-36)<58 || (isStraightDown(duck,target)&&Math.abs(dx)<50&&dy>=28);
}

export function isInUmbrellaShadow(pixel,umbrella){
 return !!umbrella&&Math.abs(pixel.x+((pixel.size||2)/2)-umbrella.x)<34&&pixel.y>=umbrella.y-15;
}
