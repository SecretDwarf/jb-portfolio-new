import React,{useEffect,useRef,useState} from 'react';
import {planDuckTrail} from './duckTrail.mjs';

const speed=155,cover=58;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function trail(page,list){
 const base=page.getBoundingClientRect();
 return planDuckTrail(base.width,[...list.querySelectorAll(':scope > section, :scope > aside')].map(el=>{
  const b=el.getBoundingClientRect();
  return {kind:el.classList.contains('selected-work')?'work':el.classList.contains('modern-about')?'about':null,left:b.left-base.left,top:b.top-base.top,right:b.right-base.left,bottom:b.bottom-base.top};
 }));
}
function PixelHouse(){return <svg className="journey-house" viewBox="0 0 104 68" aria-hidden="true" shapeRendering="crispEdges"><path d="M15 59h74v5H15z" fill="#21334b"/><path d="M23 30h58v29H23Z" fill="#bd7d50"/><path d="M26 31h52v4H26zm0 11h52v2H26zm0 9h52v2H26z" fill="#e7ad73"/><path d="M68 9h9v19h-9z" fill="#764257"/><path d="M66 7h13v4H66z" fill="#a8656b"/><path d="M17 30h7v-5h7v-5h7v-5h7v-5h14v5h7v5h7v5h7v5h7v5H17Z" fill="#473c61"/><path d="M23 30h8v-5h7v-5h7v-5h14v5h7v5h7v5h8v2H23Z" fill="#a9626c"/><path d="M29 38h14v12H29zm32 0h14v12H61Z" fill="#6e4650"/><path d="M31 40h4v8h-4zm6 0h4v8h-4zm26 0h4v8h-4zm6 0h4v8h-4z" fill="#ffdc84"/><path d="M46 43h12v16H46z" fill="#303c53"/><path d="M48 45h8v5h-8z" fill="#f3ba79"/><path d="M54 53h2v2h-2z" fill="#ffd785"/><path d="M43 59h18v4H43z" fill="#e4bda0"/><path d="M4 63h24v3H4zm71 0h25v3H75z" fill="#628a78"/></svg>}
function Duck({adult=false}){return <svg className={adult?'journey-adult':undefined} viewBox="0 0 40 34" aria-hidden="true" shapeRendering="crispEdges"><path d="M4 18h7v-4h15v-4h11v21H8V25H4Z" fill={adult?'#f2b74a':'#f8cf62'}/><path d="M24 2h12v4h3v13H23V6h1Z" fill="#ffe58a"/><path d="M36 11h4v6h-4Z" fill="#d78336"/><path d="M32 7h3v3h-3Z" fill="#273a48"/><path d="M12 19h15v7H12Z" fill="#e9ad45"/><path className="duck-feet" d="M13 31h7v3h-7Zm12 0h7v3h-7Z" fill="#c47a35"/></svg>}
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
  <div className="journey-family" style={at(finish)} role="img" aria-label="Duckling family waiting at their pixel house"><PixelHouse/><Duck adult/><Duck/><Duck adult/></div>
  <div className={'journey-duck'+(moving&&phase==='walking'?' duck-walking':'')} style={at(pos)} aria-hidden="true"><Duck/>{phase==='thanks'&&<span className="journey-thanks">Thank you! ♡</span>}</div>
  {phase!=='thanks'&&<button ref={button} type="button" className="journey-umbrella" aria-label="Drag umbrella or use arrow keys to keep the duckling dry" style={at(umbrella)} onPointerDown={down} onPointerMove={move} onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release} onKeyDown={key} onClick={e=>{if(e.detail===0)start();}}><svg viewBox="0 0 88 76" aria-hidden="true" shapeRendering="crispEdges"><path d="M2 34h7V25h10V15h15V8h20v7h15v10h10v9h7v7H2Z" fill="#2f78ce"/><path d="M19 25h14V15h20v10h16v9H19Z" fill="#79b8fa"/><path d="M42 41h4v28h12v-9h5v13H42Z" fill="#3e6690"/></svg></button>}
  <div className="journey-hud"><p role="status">{phase==='thanks'?'The duckling made it back to its family!':phase==='idle'?'Drag the umbrella to guide the duckling to its family.':moving?'Keep the umbrella over the duckling.':'The duckling is waiting for cover.'}</p><button type="button" onClick={onDismiss} aria-label="Close duckling adventure">×</button></div>
 </div>;
}
