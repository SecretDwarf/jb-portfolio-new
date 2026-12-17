import React,{useEffect,useRef,useState} from 'react';
import {newWalk,startWalk,advanceWalk,moveUmbrella} from '../duckRain.mjs';

const message={idle:'Drag the umbrella to help the duckling.',walking:'Keep the umbrella over the duckling.',thanks:'Thank you for keeping me dry!',retry:'A little wet! Try again?'};

export default function DuckRain({onStart,onHappy}){
 const canvas=useRef(null),field=useRef(null),game=useRef(newWalk()),drag=useRef(null);
 const [phase,setPhase]=useState('idle'),[position,setPosition]=useState(.08);
 const happyCallback=useRef(onHappy);happyCallback.current=onHappy;
 const start=()=>{
  if(game.current.phase==='walking')return;
  game.current=startWalk(game.current);setPosition(game.current.umbrella);setPhase('walking');onStart?.();
 };
 const move=x=>{game.current=moveUmbrella(game.current,x);setPosition(game.current.umbrella);};
 const down=e=>{
  e.preventDefault();const bounds=canvas.current.getBoundingClientRect();
  start();drag.current={id:e.pointerId,dx:e.clientX-bounds.left-game.current.umbrella*bounds.width};
  e.currentTarget.setPointerCapture(e.pointerId);e.currentTarget.focus({preventScroll:true});
 };
 const motion=e=>{
  if(drag.current?.id!==e.pointerId)return;
  const bounds=canvas.current.getBoundingClientRect();
  move((e.clientX-bounds.left-drag.current.dx)/bounds.width);
 };
 const up=e=>{if(drag.current?.id===e.pointerId)drag.current=null;};
 const keyboard=e=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();start();}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();start();move(game.current.umbrella+(e.key==='ArrowLeft'?-.025:.025));
  }
 };
 useEffect(()=>{
  const el=canvas.current,ctx=el.getContext('2d');
  if(!ctx)return;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let w=0,h=0,frame=0,last=0,rain=[];
  const resize=()=>{
   const r=el.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);
   w=r.width;h=r.height;el.width=Math.round(w*dpr);el.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
   rain=Array.from({length:Math.min(105,Math.floor(w/7))},()=>({x:Math.random()*w,y:Math.random()*h,v:45+Math.random()*125}));
  };
  const rect=(x,y,width,height,color)=>{ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),width,height);};
  const draw=(now)=>{
   const dt=Math.min(.08,(now-(last||now))/1000);last=now;
   const prev=game.current;
   const width=window.innerWidth<700?36:46;
   game.current=advanceWalk(prev,dt,width/Math.max(w,1));
   const g=game.current;
   if(g.phase!==prev.phase){
    setPhase(g.phase);
    if(g.phase==='thanks')happyCallback.current?.();
    if(g.phase==='thanks'||g.phase==='retry'){
     game.current=moveUmbrella(g,.08);setPosition(game.current.umbrella);drag.current=null;
    }
   }
   ctx.clearRect(0,0,w,h);
   const ground=h-26,x=g.duck*w,ux=g.umbrella*w,shelterX=w*.89;
   if(g.phase==='thanks'){rect(w*.96-12,14,24,24,'#f4ca63');rect(w*.96-16,20,32,12,'#f4ca63');}
   // Rain is occluded beneath the movable canopy and the shelter roof.
   if(!reduced.matches&&g.phase!=='thanks'){
    for(const r of rain){
     r.y+=r.v*dt;if(r.y>ground){r.y=0;r.x=Math.random()*w;}
     if((Math.abs(r.x-ux)<width&&r.y>43)||(Math.abs(r.x-shelterX)<31&&r.y>ground-61))continue;
     rect(r.x,r.y,2,8,'#63a6df88');
    }
   }
   rect(0,ground,w,2,'#5385b8');rect(0,ground+2,w,24,'#174b9130');
   // Pixel-art shelter: roof, support posts, dry ground.
   rect(shelterX-34,ground-66,68,6,'#285387');rect(shelterX-26,ground-72,52,6,'#326cac');
   rect(shelterX-28,ground-60,5,60,'#285387');rect(shelterX+23,ground-60,5,60,'#285387');
   rect(shelterX-29,ground-2,58,2,'#3979d0');
   // Original pixel duckling, feet alternate as it walks.
   const y=ground-27;
   rect(x-15,y+9,23,15,'#f8cf62');rect(x-19,y+7,8,9,'#f8cf62');rect(x+2,y,15,16,'#ffe58a');
   rect(x+17,y+8,8,5,'#d78336');rect(x+12,y+4,3,3,'#243445');
   rect(x-10,y+13,13,6,'#e9ad45');rect(x-8,y+24,5,3,'#c47a35');rect(x+5,y+24,5,3,'#c47a35');
   if(g.phase==='walking'&&!reduced.matches){
    const stride=Math.floor(g.elapsed*9)%2;rect(x+(stride?-11:5),y+26,8,2,'#c47a35');
   }
   // Umbrella, drawn on canvas so its wet-weather occlusion matches the rain.
   const span=width,top=24;
   rect(ux-span,top+18,span*2,6,'#194b91');rect(ux-span+9,top+10,span*2-18,8,'#3979d0');
   rect(ux-span+20,top+4,span*2-40,7,'#58a0ef');rect(ux-6,top,12,5,'#b8ddff');
   rect(ux-2,top+24,4,34,'#42698e');rect(ux-2,top+55,13,4,'#42698e');rect(ux+7,top+48,4,8,'#42698e');
   frame=requestAnimationFrame(draw);
  };
  resize();frame=requestAnimationFrame(draw);const observer=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;observer?.observe(el);
  window.addEventListener('resize',resize);
  return()=>{cancelAnimationFrame(frame);observer?.disconnect();window.removeEventListener('resize',resize);};
 },[]);
 return <section className="duck-rain" aria-label="Help the duckling">
  <div className="duck-crt-cabinet"><div ref={field} className="duck-field">
   <canvas ref={canvas} aria-hidden="true"/>
   <button type="button" aria-label="Drag the umbrella to help the duckling; use left and right arrow keys" className="duck-umbrella" style={{left:(position*100)+'%'}} onPointerDown={down} onPointerMove={motion} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up} onKeyDown={keyboard} onClick={e=>{if(e.detail===0)start();}}/>
   {(phase==='thanks'||phase==='retry')&&<div className="duck-speech">{phase==='thanks'?'Thank you!':'Try again?'}</div>}
  </div><div className="crt-controls" aria-hidden="true"><span className="crt-led"/><span className="crt-speaker"/><span className="crt-dial"/></div></div>
  <p role="status">{message[phase]}{phase==='thanks'||phase==='retry'?' Drag or tap the umbrella to play again.':''}</p>
 </section>;
}
