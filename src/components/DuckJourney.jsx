import React,{useEffect,useRef,useState} from 'react';

const speed=155,cover=58;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function trail(page,list){
 const base=page.getBoundingClientRect(), cards=[...list.querySelectorAll(':scope > section, :scope > aside')].map(el=>{let x=0,y=0,node=el;while(node&&node!==page){x+=node.offsetLeft;y+=node.offsetTop;node=node.offsetParent;}return {left:base.left+x,top:base.top+y,right:base.left+x+el.offsetWidth,bottom:base.top+y+el.offsetHeight};});
 if(!cards.length)return [];
 const rows=[];
 for(const c of cards){let row=rows.find(r=>Math.abs(r.top-c.top)<5);if(!row){row={top:c.top,bottom:c.bottom,left:c.left,right:c.right};rows.push(row);}else{row.bottom=Math.max(row.bottom,c.bottom);row.left=Math.min(row.left,c.left);row.right=Math.max(row.right,c.right);}}
 const left=Math.max(18,Math.min(...rows.map(r=>r.left))-base.left-17),right=Math.min(base.width-18,Math.max(...rows.map(r=>r.right))-base.left+17);
 const points=[{x:left,y:rows[0].bottom-base.top+22}];
 const remaining=rows.slice(1);
 // Walk through the aisles between rows, alternating direction. One-column
 // layouts use the same route down the outer edge to avoid covering card text.
 if(cards.length===rows.length){points.push({x:left,y:rows.at(-1).bottom-base.top+24},{x:base.width/2,y:rows.at(-1).bottom-base.top+48});}
 else{remaining.forEach((r,i)=>{const x=i%2?left:right,y=r.bottom-base.top+20;points.push({x,y:points.at(-1).y},{x,y});});points.push({x:base.width/2,y:rows.at(-1).bottom-base.top+52});}
 return points;
}
function Duck({adult=false}){return <svg viewBox="0 0 40 34" aria-hidden="true" shapeRendering="crispEdges"><path d="M4 18h7v-4h15v-4h11v21H8V25H4Z" fill={adult?'#f2b74a':'#f8cf62'}/><path d="M24 2h12v4h3v13H23V6h1Z" fill="#ffe58a"/><path d="M36 11h4v6h-4Z" fill="#d78336"/><path d="M32 7h3v3h-3Z" fill="#273a48"/><path d="M12 19h15v7H12Z" fill="#e9ad45"/><path className="duck-feet" d="M13 31h7v3h-7Zm12 0h7v3h-7Z" fill="#c47a35"/></svg>}
export default function DuckJourney({page,list,onHappy,onDismiss}){
 const [phase,setPhase]=useState('idle'),[moving,setMoving]=useState(false),[pos,setPos]=useState(null),[umbrella,setUmbrella]=useState(null),[finish,setFinish]=useState(null);
 const game=useRef({points:[],index:1,duck:null,umbrella:null,phase:'idle',drag:null,moving:false}),button=useRef(null),happy=useRef(onHappy);happy.current=onHappy;
 const changePhase=p=>{game.current.phase=p;setPhase(p);};
 const place=(x,y)=>{const g=game.current;g.umbrella={x,y};setUmbrella(g.umbrella);};
 const start=()=>{if(game.current.phase==='idle')changePhase('walking');};
 const down=e=>{if(game.current.phase==='thanks')return;e.preventDefault();start();const g=game.current,base=page.current.getBoundingClientRect();g.drag={id:e.pointerId,dx:e.clientX-base.left-g.umbrella.x,dy:e.clientY-base.top-g.umbrella.y,clientX:e.clientX,clientY:e.clientY};e.currentTarget.setPointerCapture(e.pointerId);e.currentTarget.focus({preventScroll:true});};
 const move=e=>{const g=game.current;if(!g.drag||g.drag.id!==e.pointerId)return;const base=page.current.getBoundingClientRect();g.drag.clientX=e.clientX;g.drag.clientY=e.clientY;place(e.clientX-base.left-g.drag.dx,e.clientY-base.top-g.drag.dy);};
 const release=e=>{if(game.current.drag?.id===e.pointerId)game.current.drag=null;};
 const key=e=>{const directions={ArrowLeft:[-28,0],ArrowRight:[28,0],ArrowUp:[0,-28],ArrowDown:[0,28]};if(e.key==='Enter'||e.key===' '){e.preventDefault();start();}else if(directions[e.key]){e.preventDefault();start();const [x,y]=directions[e.key],u=game.current.umbrella;place(u.x+x,u.y+y);button.current?.scrollIntoView({block:'nearest',inline:'nearest'});}};
 useEffect(()=>{
  let frame=0,last=0;
  const measure=()=>{const points=trail(page.current,list.current),g=game.current;if(!points.length)return;const initial=!g.duck;g.points=points;g.index=Math.min(g.index,points.length-1);if(initial){g.duck=points[0];g.umbrella={x:g.duck.x,y:g.duck.y-36};setPos(g.duck);setUmbrella(g.umbrella);}setFinish(points.at(-1));};
  measure();const observer=new ResizeObserver(measure);observer.observe(list.current);observer.observe(page.current);
  const tick=now=>{
   const dt=Math.min(.05,(now-(last||now))/1000);last=now;const g=game.current;
   if(g.phase==='walking'&&g.duck&&g.umbrella){
    if(g.drag){const y=g.drag.clientY;let delta=y>window.innerHeight-80?8:y<70?-8:0;if(delta){window.scrollBy(0,delta);const b=page.current.getBoundingClientRect();place(g.drag.clientX-b.left-g.drag.dx,g.drag.clientY-b.top-g.drag.dy);}}
    const target=g.points[g.index],covered=dist(g.duck,{x:g.umbrella.x,y:g.umbrella.y+36})<cover;
    if(covered&&target){const d=dist(g.duck,target),step=Math.min(speed*dt,d);if(d>0){g.duck={x:g.duck.x+(target.x-g.duck.x)*step/d,y:g.duck.y+(target.y-g.duck.y)*step/d};setPos(g.duck);}if(d<=step+.01){if(g.index===g.points.length-1){g.drag=null;changePhase('thanks');happy.current?.();}else g.index++;}}
    if(g.moving!==covered){g.moving=covered;setMoving(covered);}
   }
   frame=requestAnimationFrame(tick);
  };frame=requestAnimationFrame(tick);return()=>{cancelAnimationFrame(frame);observer.disconnect();};
 },[]);
 const at=p=>({left:p.x,top:p.y});
 if(!pos||!umbrella||!finish)return null;
 return <div className={'duck-journey '+(phase==='thanks'?'journey-happy':'')} aria-label="Duckling adventure">
  {phase!=='thanks'&&<div className="journey-rain" aria-hidden="true"/>}
  <div className="journey-family" style={at(finish)} aria-label="Duckling family"><span className="journey-shelter"/><Duck adult/><Duck/><Duck adult/></div>
  <div className={'journey-duck'+(moving&&phase==='walking'?' duck-walking':'')} style={at(pos)} aria-hidden="true"><Duck/>{phase==='thanks'&&<span className="journey-thanks">Thank you! ♡</span>}</div>
  {phase!=='thanks'&&<button ref={button} type="button" className="journey-umbrella" aria-label="Drag umbrella or use arrow keys to keep the duckling dry" style={at(umbrella)} onPointerDown={down} onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release} onKeyDown={key} onClick={e=>{if(e.detail===0)start();}}><svg viewBox="0 0 88 76" aria-hidden="true" shapeRendering="crispEdges"><path d="M2 34h7V25h10V15h15V8h20v7h15v10h10v9h7v7H2Z" fill="#2f78ce"/><path d="M19 25h14V15h20v10h16v9H19Z" fill="#79b8fa"/><path d="M42 41h4v28h12v-9h5v13H42Z" fill="#3e6690"/></svg></button>}
  <div className="journey-hud"><p role="status">{phase==='thanks'?'The duckling made it back to its family!':phase==='idle'?'Drag the umbrella to guide the duckling to its family.':moving?'Keep the umbrella over the duckling.':'The duckling is waiting for cover.'}</p><button type="button" onClick={onDismiss} aria-label="Close duckling adventure">×</button></div>
 </div>;
}
