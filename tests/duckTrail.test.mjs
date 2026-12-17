import {test} from 'node:test';
import assert from 'node:assert/strict';
import {isDuckCovered,isInUmbrellaShadow,planDuckTrail,phoneCanopyX,phoneCanopyHeight,phoneCanopyReach,phoneFollowDelta,phoneIntroScroll,desktopCanopyGap,shouldFollowDownhill,randomDuckRoute,umbrellaOpeningX} from '../src/components/duckTrail.mjs';
test('desktop crosses the gap without crossing the cards',()=>{
 const cards=[{kind:'hero',left:100,right:900,top:30,bottom:510},{kind:'work',left:36,right:475,top:564,bottom:814},{kind:'about',left:525,right:964,top:564,bottom:814},{left:36,right:964,top:868,bottom:1130}];
 const pts=planDuckTrail(1000,cards);
 assert.deepEqual(pts.slice(0,3),[{x:19,y:537},{x:500,y:537},{x:500,y:841}]);
 assert.equal(pts.at(-1).y,1225);
 // Sample each leg, including corners, with the 16px horizontal radius of the sprite.
 for(let i=1;i<pts.length;i++)for(let k=0;k<=100;k++){
  const a=pts[i-1],b=pts[i],x=a.x+(b.x-a.x)*k/100,y=a.y+(b.y-a.y)*k/100;
  assert.ok(cards.every(c=>y+13<c.top||y-13>c.bottom||x+16<c.left||x-16>c.right));
 }
});
test('stacked phone cards weave right, left, then right without overlapping',()=>{
 const cards=[{left:32,right:328,top:0,bottom:350},{kind:'work',left:32,right:328,top:405,bottom:640},{kind:'about',left:32,right:328,top:695,bottom:874},{left:32,right:328,top:928,bottom:1300}];
 const pts=planDuckTrail(360,cards);
 assert.deepEqual(pts.slice(0,6),[{x:18,y:377.5},{x:342,y:377.5},{x:342,y:667.5},{x:18,y:667.5},{x:18,y:901},{x:342,y:901}]);
 assert.deepEqual(pts.at(-1),{x:180,y:1395});
 for(let i=1;i<pts.length;i++)for(let k=0;k<=100;k++){
  const a=pts[i-1],b=pts[i],x=a.x+(b.x-a.x)*k/100,y=a.y+(b.y-a.y)*k/100;
  assert.ok(cards.every(c=>y+13<c.top||y-13>c.bottom||x+13<c.left||x-13>c.right));
 }
});

test('long umbrella reach works only while moving directly downhill',()=>{
 const duck={x:90,y:460},high={x:112,y:90},below={x:90,y:530},side={x:150,y:90};
 assert.equal(isDuckCovered(duck,high,{x:90,y:560}),true);
 assert.equal(isDuckCovered(duck,high,{x:150,y:460}),false);
 assert.equal(isDuckCovered(duck,high,{x:91,y:560}),false);
 assert.equal(isDuckCovered(duck,high,{x:90,y:360}),false);
 assert.equal(isDuckCovered(duck,below,{x:90,y:560}),false);
 assert.equal(isDuckCovered(duck,side,{x:90,y:560}),false);
 assert.equal(isDuckCovered(duck,{x:90,y:430},{x:150,y:460}),true);
});

test('umbrella clips pixels below the canopy but not overhead or beside it',()=>{
 const umbrella={x:190,y:110};
 assert.equal(isInUmbrellaShadow({x:189,y:300,size:4},umbrella),true);
 assert.equal(isInUmbrellaShadow({x:189,y:80,size:4},umbrella),false);
 assert.equal(isInUmbrellaShadow({x:232,y:300,size:4},umbrella),false);
 assert.equal(isInUmbrellaShadow({x:189,y:300},null),false);
});

test('phone steering reaches both aisles at common mobile widths',()=>{
 for(const width of [320,360,390,430,700]){
  const cards=[{left:36,right:width-36,top:0,bottom:300},{left:36,right:width-36,top:354,bottom:540},{left:36,right:width-36,top:594,bottom:780},{left:36,right:width-36,top:834,bottom:1200}];
  for(const duck of planDuckTrail(width,cards)){
   const steer=phoneCanopyX(duck.x,width);
   assert.ok(Math.abs(duck.x-steer)<phoneCanopyReach);
   assert.ok(isInUmbrellaShadow(duck,{x:steer,y:duck.y-phoneCanopyHeight}));
  }
  assert.equal(phoneCanopyX(-10,width),18);
  assert.equal(phoneCanopyX(width+10,width),width-18);
 }
});
test('phone camera starts after the duck reaches the lower half and never jumps backward',()=>{
 assert.equal(phoneFollowDelta(350,720,.016),0);
 assert.ok(phoneFollowDelta(382,720,.016)<1);
 assert.ok(phoneFollowDelta(740,720,.016)>2);
 assert.ok(phoneFollowDelta(740,720,.016)<2.5);
 assert.ok(phoneFollowDelta(391,720,.016)>0);
 assert.ok(phoneFollowDelta(414,720,.016)<phoneFollowDelta(740,720,.016));
});

test('phone opening stages the duck inside the first gap, not at the edge',()=>{
 const rows=[{left:36,right:354,top:20,bottom:580},{left:36,right:354,top:634,bottom:950},{left:36,right:354,top:1004,bottom:1300}];
 const route=planDuckTrail(390,rows,true);
 assert.deepEqual(route[0],{x:109,y:607});
 assert.equal(route[1].x,371);
 const scroll=phoneIntroScroll(685,145,640,24);
 assert.ok(Math.abs((685-scroll-24)-275.2)<.001);
 assert.equal(phoneIntroScroll(200,145,640,0),145);
});

test('replay can frame the start from the end on both desktop and phone',()=>{
 assert.equal(phoneIntroScroll(350,1000,700,0),1000);
 assert.equal(phoneIntroScroll(350,1000,700,0,true),49);
 assert.equal(phoneIntroScroll(200,1000,700,0,true),0);
});

test('cursor-follow is limited to desktop downhill and larger windows give the umbrella more room',()=>{
 const duck={x:100,y:200};
 assert.equal(shouldFollowDownhill('mouse',1440,duck,{x:100,y:400}),true);
 for(const target of [{x:145,y:220},{x:100,y:170},null])assert.equal(shouldFollowDownhill('mouse',1440,duck,target),false);
 assert.equal(shouldFollowDownhill('touch',1024,duck,{x:100,y:400}),false);
 assert.equal(shouldFollowDownhill('mouse',680,duck,{x:100,y:400}),false);
 assert.ok(desktopCanopyGap(1440)>desktopCanopyGap(900));
 assert.equal(desktopCanopyGap(2400),184);
});

test('all four desktop T routes enter from an outside edge, descend in the middle, and clear the cards',()=>{
 const cards=[{left:100,right:900,top:30,bottom:510},{kind:'work',left:36,right:475,top:564,bottom:814},{kind:'about',left:525,right:964,top:564,bottom:814},{left:36,right:964,top:868,bottom:1130}];
 for(const startSide of ['left','right'])for(const exitSide of ['left','right']){
  const points=planDuckTrail(1000,cards,false,{startSide,exitSide});
  assert.equal(points[0].x,startSide==='left'?19:981);
  assert.equal(points[1].x,500);assert.equal(points[2].x,500);
  assert.equal(points[3].x,exitSide==='left'?19:981);
  for(let i=1;i<points.length;i++)for(let k=0;k<=30;k++){
   const a=points[i-1],b=points[i],x=a.x+(b.x-a.x)*k/30,y=a.y+(b.y-a.y)*k/30;
   assert.ok(cards.every(c=>y+13<c.top||y-13>c.bottom||x+16<c.left||x-16>c.right));
  }
 }
});
test('phone right start mirrors the weave and drops the umbrella on the opposite side',()=>{
 const cards=[{left:36,right:354,top:0,bottom:350},{kind:'work',left:36,right:354,top:405,bottom:640},{kind:'about',left:36,right:354,top:695,bottom:874},{left:36,right:354,top:928,bottom:1300}];
 const left=planDuckTrail(390,cards,true,{startSide:'left'});
 const right=planDuckTrail(390,cards,true,{startSide:'right'});
 assert.deepEqual(right,left.map(p=>({y:p.y,x:390-p.x})));
 assert.ok(umbrellaOpeningX(390,390,right[0].x,true)<195);
 assert.ok(umbrellaOpeningX(390,390,left[0].x,true)>195);
 assert.ok(umbrellaOpeningX(1000,1400,981,false)<900);
 let next=[.9,.1];assert.deepEqual(randomDuckRoute(()=>next.shift()),{startSide:'right',exitSide:'left'});
});
