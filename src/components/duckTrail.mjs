// Card bounds use coordinates relative to the homepage.
export function planDuckTrail(width,cards,phoneOpening=false,{startSide='left',exitSide=startSide==='right'?'left':'right'}={}){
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
 const start=startSide==='right'?right:left,end=exitSide==='right'?right:left;
 const bottom=rows.at(-1).bottom,finish=bottom+95;
 const work=cards.find(c=>c.kind==='work'),about=cards.find(c=>c.kind==='about');
 if(work&&about&&Math.abs(work.top-about.top)<5&&about.left-work.right>=32){
  const gap=(work.right+about.left)/2;
  const togetherTop=Math.min(work.top,about.top),togetherBottom=Math.max(work.bottom,about.bottom);
  const prior=rows.filter(r=>r.bottom<=togetherTop).at(-1);
  const next=rows.find(r=>r.top>togetherBottom);
  const approach=prior?(prior.bottom+togetherTop)/2:togetherTop-22;
  const exit=next?(togetherBottom+next.top)/2:togetherBottom+24;
  return [{x:start,y:approach},{x:gap,y:approach},{x:gap,y:exit},{x:end,y:exit},{x:end,y:finish},{x:width/2,y:finish}];
 }
 // On stacked layouts, cross each real gap and go around the next card
 // on the opposite edge. Never cut diagonally across a card.
 const points=[{x:phoneOpening?Math.round(width*(startSide==='right'?.72:.28)):start,y:rows[1]?(rows[0].bottom+rows[1].top)/2:bottom+24}];
 let side=start;
 for(let i=1;i<rows.length;i++){
  const before=points.at(-1).y;
  if(rows[i].top-rows[i-1].bottom>=30){
   side=side===left?right:left;
   points.push({x:side,y:before});
  }
  const after=rows[i+1]?(rows[i].bottom+rows[i+1].top)/2:bottom+24;
  points.push({x:side,y:after});
 }
 points.push({x:side,y:finish},{x:width/2,y:finish});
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

export const phoneCanopyHeight=34;
export const phoneCanopyReach=30;
export function phoneCanopyX(x,width){
 return Math.max(18,Math.min(Math.max(18,width-18),x));
}
export function phoneFollowDelta(duckScreenY,viewHeight,dt){
 // Scroll only when the duck approaches the lower half, never backwards.
 const drift=Math.max(0,duckScreenY-viewHeight*.54);
 return Math.min(drift*(1-Math.exp(-4.4*dt)),155*dt);
}

export function phoneIntroScroll(duckPageY,currentScroll,visibleHeight,visibleOffset=0,allowBack=false){
 // Leave the lower part of the visual viewport free for browser chrome and steering.
 return Math.max(allowBack?0:currentScroll,duckPageY-visibleOffset-visibleHeight*.43);
}

export function ducklingBehind(points,gap=21){
 if(!points.length)return null;
 for(let i=points.length-1;i>0;i--){
  const a=points[i],b=points[i-1],length=Math.hypot(a.x-b.x,a.y-b.y);
  if(length>=gap&&length>0)return {x:a.x+(b.x-a.x)*gap/length,y:a.y+(b.y-a.y)*gap/length};
  gap-=length;
 }
 return points[0];
}

export function desktopCanopyGap(viewWidth){
 return Math.min(184,Math.max(118,Math.round((Number.isFinite(viewWidth)?viewWidth:900)*.142)));
}
export function shouldFollowDownhill(pointerType,viewWidth,duck,target){
 return viewWidth>700&&(pointerType==='mouse'||pointerType==='pen')&&!!duck&&isStraightDown(duck,target);
}

export function duckTrainBehind(points,count,spacing=22){
 if(points.length<2||!Number.isFinite(count)||!(spacing>0))return [];
 // Leave the rest of the flock at the start until there is space along the route.
 const max=Math.min(12,Math.max(0,Math.floor(count))),train=[];
 let travelled=0,nextSlot=spacing;
 for(let i=points.length-1;i>0&&train.length<max;i--){
  const a=points[i],b=points[i-1],length=Math.hypot(b.x-a.x,b.y-a.y);
  if(!length)continue;
  while(train.length<max&&nextSlot<=travelled+length+1e-7){
   const part=Math.min(1,(nextSlot-travelled)/length);
   train.push({x:a.x+(b.x-a.x)*part,y:a.y+(b.y-a.y)*part});
   nextSlot+=spacing;
  }
  travelled+=length;
 }
 if(!train.length&&max&&travelled>0)train.push(points[0]);
 return train;
}

export function clearedFirstTurn(points,index,duck,margin=24){
 for(let i=1;i<points.length-1;i++){
  const a=points[i-1],b=points[i],c=points[i+1];
  const x=b.x-a.x,y=b.y-a.y,nextX=c.x-b.x,nextY=c.y-b.y;
  const length=Math.hypot(nextX,nextY);
  if(!length||!Math.hypot(x,y))continue;
  if(Math.abs(x*nextY-y*nextX)<.1)continue;
  return index>i+1||(index===i+1&&Math.hypot(duck.x-b.x,duck.y-b.y)>=Math.min(margin,length*.8));
 }
 return false;
}

export function randomDuckRoute(random=Math.random){
 return {startSide:random()<.5?'left':'right',exitSide:random()<.5?'left':'right'};
}
export function umbrellaOpeningX(width,viewWidth,duckX,phone){
 const fromLeft=duckX<width/2;
 if(phone)return Math.round(width*(fromLeft?.74:.26));
 const gap=desktopCanopyGap(viewWidth);
 return Math.max(38,Math.min(width-38,duckX+(fromLeft?gap:-gap)));
}
