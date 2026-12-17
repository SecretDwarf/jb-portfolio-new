import React,{useEffect,useRef,useState} from 'react';
import {flushSync} from 'react-dom';
import {isDuckCovered,isStraightDown,planDuckTrail,phoneCanopyX,phoneCanopyHeight,phoneCanopyReach,phoneFollowDelta,phoneIntroScroll,duckTrainBehind,desktopCanopyGap,shouldFollowDownhill} from './duckTrail.mjs';
import FallingPixels from './FallingPixels';

const speed=155;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function trail(page,list){
 const base=page.getBoundingClientRect();
 return planDuckTrail(base.width,[...list.querySelectorAll(':scope > section, :scope > aside')].map(el=>{
  const b=el.getBoundingClientRect();
  return {kind:el.classList.contains('selected-work')?'work':el.classList.contains('modern-about')?'about':null,left:b.left-base.left,top:b.top-base.top,right:b.right-base.left,bottom:b.bottom-base.top};
 }),window.matchMedia('(max-width:700px)').matches);
}
function PixelHouse(){return <svg className="journey-house" viewBox="0 0 112 76" aria-hidden="true" shapeRendering="crispEdges">
 <path d="M8 67h96v5H8zM17 72h77v3H17z" fill="#263c35"/>
 <path d="M8 21h6v-9h10V6h18v4h10v7h8v-6h10V5h17v4h11v7h8v10h5v9h-8v6H9v-6H3v-7h5z" fill="#183f3b"/>
 <path d="M9 21h9v-8h11V8h13v6h10v8h7v6H9zm55-4h8V8h13v5h12v8h9v10H58v-6h6z" fill="#326953"/>
 <path d="M20 14h8v-4h13v5h8v6H16v-4h4zm58-2h11v4h10v6H70v-5h8z" fill="#568764"/>
 <path d="M27 28h13v7h7v7h18v-7h7v-7h13v11h-6v21h7v7H63V55H49v12H25v-6h7V40h-5z" fill="#513b36"/>
 <path d="M31 31h8v9h7v6h20v-6h7v-9h8v8h-7v21h6v5H64V55H48v10H31v-5h5V39h-5z" fill="#916344"/>
 <path d="M39 43h6v4h8v4h6v-4h8v-4h6v11h-7v-2H46v2h-7z" fill="#ac7e53"/>
 <path d="M46 57h4v-4h12v4h4v11H46z" fill="#281f2b"/>
 <path d="M50 58h3v-3h6v3h3v10H50z" fill="#f0b86e"/>
 <path d="M52 60h8v8h-8z" fill="#ffe098"/>
 <path d="M17 65h19v4H17zm57 0h19v4H74zM8 68h10v3H8zm85 0h10v3H93z" fill="#639169"/>
 <path d="M46 68h20v3H46zm-4 3h28v3H42z" fill="#c0a086"/>
 <path d="M12 59h5v4h-5zm-2 4h9v3h-9zm87-5h5v4h-5zm-2 4h9v3h-9z" fill="#c58472"/>
 </svg>}
function Duck({adult=false}){return <svg className={adult?'journey-adult':undefined} viewBox="0 0 40 34" aria-hidden="true" shapeRendering="crispEdges"><path d="M4 18h7v-4h15v-4h11v21H8V25H4Z" fill={adult?'#f2b74a':'#f8cf62'}/><path d="M24 2h12v4h3v13H23V6h1Z" fill="#ffe58a"/><path d="M36 11h4v6h-4Z" fill="#d78336"/><path d="M32 7h3v3h-3Z" fill="#273a48"/><path d="M12 19h15v7H12Z" fill="#e9ad45"/><path className="duck-feet" d="M13 31h7v3h-7Zm12 0h7v3h-7Z" fill="#c47a35"/></svg>}
export default function DuckJourney({page,list,onHappy,onReplay,onDismiss,dark,trigger,replay=false,pair=false,ducklings=1,rewardMessage}){
 const [phase,setPhase]=useState('idle'),[moving,setMoving]=useState(false),[pos,setPos]=useState(null),[umbrella,setUmbrella]=useState(null),[finish,setFinish]=useState(null),[downhill,setDownhill]=useState(false),[drop,setDrop]=useState(null),[laneWidth,setLaneWidth]=useState(0),[facingLeft,setFacingLeft]=useState(false),[followers,setFollowers]=useState([]);
 const game=useRef({points:[],index:1,duck:null,umbrella:null,phase:'idle',drag:null,moving:false,downhill:false,umbrellaHover:false,dropping:false,guided:false,facingLeft:false,track:[],cursor:null}),button=useRef(null),happy=useRef(onHappy);happy.current=onHappy;
 const endDrop=()=>{game.current.dropping=false;setDrop(null);};
 const getWeather=()=>({umbrella:game.current.dropping?null:game.current.umbrella,suppressCursor:game.current.umbrellaHover||!!game.current.drag||!!game.current.cursor||game.current.dropping});
 const changePhase=p=>{game.current.phase=p;setPhase(p);};
 const place=(x,y)=>{const g=game.current;g.umbrella={x,y};setUmbrella(g.umbrella);};
 const placeAtCursor=()=>{const g=game.current;if(!g.cursor)return;const b=page.current.getBoundingClientRect();place(phoneCanopyX(g.cursor.x-b.left,b.width),g.cursor.y-b.top);};
 const start=()=>{if(game.current.dropping)endDrop();if(game.current.phase==='idle')changePhase('walking');};
 const steer=(x,width)=>{
  const g=game.current;
  g.guided=true;
  start();
  place(phoneCanopyX(x,width),g.duck.y-phoneCanopyHeight);
 };
 const down=e=>{if(game.current.phase==='thanks')return;e.preventDefault();start();const g=game.current,base=page.current.getBoundingClientRect();g.cursor=null;if(e.pointerType==='touch'&&window.matchMedia('(max-width:700px)').matches)steer(g.umbrella.x,base.width);else g.guided=false;g.drag={id:e.pointerId,dx:e.clientX-base.left-g.umbrella.x,dy:e.clientY-base.top-g.umbrella.y,clientX:e.clientX,clientY:e.clientY};e.currentTarget.setPointerCapture(e.pointerId);if(e.pointerType!=='touch')e.currentTarget.focus({preventScroll:true});};
 const move=e=>{const g=game.current;if(!g.drag||g.drag.id!==e.pointerId)return;const base=page.current.getBoundingClientRect();g.drag.clientX=e.clientX;g.drag.clientY=e.clientY;if(g.guided)steer(e.clientX-base.left-g.drag.dx,base.width);else place(e.clientX-base.left-g.drag.dx,e.clientY-base.top-g.drag.dy);};
 const release=e=>{if(game.current.drag?.id===e.pointerId)game.current.drag=null;};
 const key=e=>{const directions={ArrowLeft:[-28,0],ArrowRight:[28,0],ArrowUp:[0,-28],ArrowDown:[0,28]};if(e.key==='Enter'||e.key===' '){e.preventDefault();start();}else if(directions[e.key]){e.preventDefault();start();const [x,y]=directions[e.key],u=game.current.umbrella;game.current.guided=false;game.current.cursor=null;place(u.x+x,u.y+y);button.current?.scrollIntoView({block:'nearest',inline:'nearest'});}};
 useEffect(()=>{
  let frame=0,last=0,dropTimer,pageTop=0,scrollCarry=0,intro=null;
  const calm=window.matchMedia('(prefers-reduced-motion: reduce)');
  const measure=()=>{
   const base=page.current.getBoundingClientRect(),points=trail(page.current,list.current),g=game.current;
   if(!points.length)return;
   pageTop=base.top+window.scrollY;
   const initial=!g.duck;
   setLaneWidth(Math.round(base.width));g.points=points;g.index=Math.min(g.index,points.length-1);
   if(initial){
    g.duck=points[0];
    if(pair){g.track=[{x:Math.max(14,g.duck.x-24),y:g.duck.y},g.duck];setFollowers(duckTrainBehind(g.track,ducklings));}
    const phone=window.matchMedia('(max-width:700px)').matches;
    const landing=phone?Math.round(base.width*.74):Math.min(base.width-38,g.duck.x+desktopCanopyGap(window.innerWidth));
    g.umbrella={x:landing,y:g.duck.y-(phone?42:64)};
    if(phone||replay){
     const screen=window.visualViewport;
     const top=window.scrollY,to=phoneIntroScroll(pageTop+g.duck.y,top,screen?.height??window.innerHeight,screen?.offsetTop??0,replay);
     if(Math.abs(to-top)>=2)intro={from:top,to,at:null,lastY:top};
    }
    const from=trigger?.current?.getBoundingClientRect();
    if(from&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
     g.dropping=true;
     setDrop({x:from.left+from.width/2-base.left-g.umbrella.x,y:from.top+from.height/2-base.top-g.umbrella.y});
     dropTimer=setTimeout(endDrop,1030);
    }
    setPos(g.duck);setUmbrella(g.umbrella);
   }
   setFinish(points.at(-1));
  };
  measure();const observer=new ResizeObserver(measure);observer.observe(list.current);observer.observe(page.current);
  const onCursor=e=>{
   const g=game.current;
   if(g.phase!=='walking'||g.drag||g.guided||!shouldFollowDownhill(e.pointerType,window.innerWidth,g.duck,g.points[g.index]))return;
   g.cursor={x:e.clientX,y:e.clientY};placeAtCursor();
  };
  window.addEventListener('pointermove',onCursor,{passive:true});
  const tick=now=>{
   const dt=Math.min(.05,(now-(last||now))/1000);last=now;const g=game.current;
   if(intro){
    // Cancel the opening camera as soon as the player acts or scrolls manually.
    if(g.phase!=='idle'||Math.abs(window.scrollY-intro.lastY)>6)intro=null;
    else{
     intro.at??=now;
     const p=calm.matches?1:Math.min(1,(now-intro.at)/620);
     const eased=p*p*(3-2*p),y=Math.round(intro.from+(intro.to-intro.from)*eased);
     if(y!==intro.lastY){window.scrollTo({top:y,left:0,behavior:'instant'});intro.lastY=window.scrollY;}
     if(p===1)intro=null;
    }
   }
   if(g.phase==='walking'&&g.duck&&g.umbrella){
    const target=g.points[g.index],straightDown=isStraightDown(g.duck,target);
    let covered=g.guided?Math.abs(g.duck.x-g.umbrella.x)<=phoneCanopyReach:isDuckCovered(g.duck,g.umbrella,target);
    if(!covered&&g.drag&&!g.guided){
     const y=g.drag.clientY,dir=y>window.innerHeight-80?1:y<70?-1:0;
     if(dir){
      window.scrollBy({top:dir*240*dt,left:0,behavior:'instant'});
      const b=page.current.getBoundingClientRect();place(g.drag.clientX-b.left-g.drag.dx,g.drag.clientY-b.top-g.drag.dy);
      covered=isDuckCovered(g.duck,g.umbrella,target);
     }
    }
    if(!straightDown)g.cursor=null;
    if(g.downhill!==straightDown){g.downhill=straightDown;setDownhill(straightDown);}
    if(covered&&target){
     const dx=target.x-g.duck.x,d=dist(g.duck,target),step=Math.min((g.guided?110:speed)*dt,d);
     if(Math.abs(dx)>.8&&g.facingLeft!==(dx<0)){g.facingLeft=dx<0;setFacingLeft(g.facingLeft);}
     if(d>0){
      g.duck={x:g.duck.x+dx*step/d,y:g.duck.y+(target.y-g.duck.y)*step/d};
      const updateSprites=()=>{setPos(g.duck);if(pair){g.track.push(g.duck);if(g.track.length>640)g.track.shift();setFollowers(duckTrainBehind(g.track,ducklings));}if(g.guided)place(g.umbrella.x,g.duck.y-phoneCanopyHeight);};
      const before=window.scrollY,duckY=pageTop+g.duck.y-before;
      const follow=calm.matches?0:phoneFollowDelta(duckY,document.documentElement.clientHeight,dt);
      // Retain subpixel travel and keep a desktop drag anchored in page coordinates.
      scrollCarry=follow>0?scrollCarry+follow:0;
      const scroll=Math.floor(scrollCarry);scrollCarry-=scroll;
      if(scroll>0){
       flushSync(updateSprites);
       window.scrollBy({top:scroll,left:0,behavior:'instant'});
       if(g.drag&&!g.guided)g.drag.dy+=window.scrollY-before;
       else if(g.cursor)placeAtCursor();
      }else updateSprites();
     }
     if(d<=step+.01){
      if(g.index===g.points.length-1){g.drag=null;changePhase('thanks');happy.current?.();}
      else g.index++;
     }
    }
    if(g.moving!==covered){g.moving=covered;setMoving(covered);}
   }
   frame=requestAnimationFrame(tick);
  };frame=requestAnimationFrame(tick);return()=>{cancelAnimationFrame(frame);clearTimeout(dropTimer);observer.disconnect();window.removeEventListener('pointermove',onCursor);};
 },[]);
 const at=p=>({left:p.x,top:p.y});
 if(!pos||!umbrella||!finish)return null;
 return <div className={'duck-journey '+(phase==='thanks'?'journey-happy':'')} aria-label="Duckling adventure">
  {phase!=='thanks'&&<div className="journey-rain" aria-hidden="true"><FallingPixels dark={dark} ambientOnly getWeather={getWeather}/></div>}
  <div className="journey-family" style={at(finish)} role="img" aria-label="Duckling family waiting in a home between two trees"><PixelHouse/><Duck adult/><Duck/><Duck adult/></div>
  <div className={'journey-duck'+(moving&&phase==='walking'?' duck-walking':'')+(facingLeft?' duck-facing-left':'')} style={at(pos)} aria-hidden="true"><Duck adult={pair}/>{phase==='thanks'&&<span className="journey-thanks">Thank you! ♡</span>}</div>
  {pair&&followers.map((f,i)=><div key={i} className={'journey-duck journey-duckling-follower'+(moving&&phase==='walking'?' duck-walking':'')+(facingLeft?' duck-facing-left':'')} style={{...at(f),'--duckling-canopy':['#77b6ef','#b99aef','#80caa9','#e7b86c'][i%4]}} aria-hidden="true">
   <svg className="duckling-umbrella" viewBox="0 0 36 28" shapeRendering="crispEdges">
    <path d="M1 13h4V9h4V6h6V3h6v3h6v3h4v4h4v4H1z" fill="var(--duckling-canopy)"/>
    <path d="M10 10h5V7h6v3h5v3H10z" fill="#ebf7ff" opacity=".37"/>
    <path d="M17 17h2v7h3v-2h2v4h-7z" fill="#345372"/>
   </svg><Duck/>
  </div>)}
  {phase!=='thanks'&&<button ref={button} type="button" className={'journey-umbrella'+(drop?' umbrella-dropping':'')} aria-label="Drag umbrella or use arrow keys to keep the duckling dry" style={{...at(umbrella),'--drop-x':(drop?.x||0)+'px','--drop-y':(drop?.y||0)+'px'}} onAnimationEnd={endDrop} onPointerEnter={()=>{game.current.umbrellaHover=true;}} onPointerLeave={()=>{game.current.umbrellaHover=false;}} onPointerDown={down} onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release} onKeyDown={key} onClick={e=>{if(e.detail===0)start();}}><svg viewBox="0 0 88 76" aria-hidden="true" shapeRendering="crispEdges"><path d="M2 34h7V25h10V15h15V8h20v7h15v10h10v9h7v7H2Z" fill="#2f78ce"/><path d="M19 25h14V15h20v10h16v9H19Z" fill="#79b8fa"/><path d="M42 41h4v28h12v-9h5v13H42Z" fill="#3e6690"/></svg></button>}
  <aside className={'journey-hud'+(phase==='thanks'?' journey-hud-happy':'')} aria-label="Duckling adventure instructions">
   <span className="journey-hud-badge" aria-hidden="true"><Duck/></span>
   <div className="journey-hud-copy"><strong>{phase==='thanks'?'Home again!':'Duckling adventure'}</strong>
    <p role="status">{phase==='thanks'?rewardMessage||'The duckling made it back to its family!':laneWidth>0&&laneWidth<=700?(phase==='idle'?'Slide the umbrella over the duck.':'Keep the umbrella over him as he turns.'):phase==='idle'?'Drag the umbrella, or use the arrow keys to guide him.':downhill?'Going downhill? Move the cursor above him.':moving?'Keep the umbrella close when he turns.':'The duckling is waiting for cover.'}</p>
   </div>
   {phase==='thanks'&&<button className="journey-replay-button" type="button" onClick={onReplay} aria-label="Replay from the beginning">Replay</button>}
   <button type="button" onClick={onDismiss} aria-label="Close duckling adventure">×</button>
   {phase!=='thanks'&&laneWidth>40&&<label className="journey-phone-steering">
    <span>Move umbrella</span><input type="range" min="18" max={laneWidth-18} step="1" value={Math.round(phoneCanopyX(umbrella.x,laneWidth))} onChange={e=>steer(Number(e.target.value),laneWidth)}/>
   </label>}
  </aside>
 </div>;
}
