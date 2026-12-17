import React, { useRef, useEffect } from 'react';
import {isInUmbrellaShadow} from './duckTrail.mjs';

// Blue-rain adaptation of the existing CodePen-inspired pixel waterfall.
export default function FallingPixels({dark=false,ambientOnly=false,getWeather,precipitation='rain'}) {
 const canvasRef = useRef(null), darkMode=useRef(dark),weather=useRef(getWeather);
 darkMode.current=dark;weather.current=getWeather;
 useEffect(()=>{
  const canvas=canvasRef.current, context=canvas.getContext('2d');
  if(!context)return;
  const particles=[];
  const day=['#123d75','#19549f','#2f72c2','#4a89d3','#559ce4','#6aafeb'];
  const night=['#4c97e8','#63abf3','#82c6ff','#75d5fb','#aadfff','#d1eeff'];
  const snow=precipitation==='snow';
  const snowDay=['#f6fbff','#ffffff','#dcecf7','#cbddeb','#eef7fd','#ffffff'];
  const snowNight=['#a9c2db','#deefff','#bcd4e7','#8cafd0','#f2faff','#d4e9fb'];
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const fingers=new Map();
  let frame=0, width=0,height=0, px=0,py=0,last=0,autoAt=0,pointerAt=0,trailBudget=0,rainBudget=0;
  const range=(min,max)=>Math.random()*(max-min)+min;
  const resize=()=>{
   const bounds=canvas.parentElement.getBoundingClientRect();
   width=bounds.width;height=bounds.height;
   const dpr=Math.min(window.devicePixelRatio||1,ambientOnly&&width<=700?1:2);
   canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
   canvas.style.width=width+'px';canvas.style.height=height+'px';context.setTransform(dpr,0,0,dpr,0,0);
   px=width/2;py=height/4;particles.length=0;fingers.clear();
  };
  const emit=(x,y,spark=false)=>{
   if(reduced.matches||particles.length>=1600||x<0||x>width||y<0||y>height)return;
   const flake=snow&&!spark;
   particles.push({x,y,size:Math.floor(flake?range(2,6):range(2,9)),speed:flake?range(.35,1.25):range(.6,2),accel:flake?1:range(1.018,1.055),phase:range(0,Math.PI*2),drift:flake?range(.11,.46):0,tone:Math.floor(range(0,day.length)),spark,flake,life:spark?Math.floor(range(8,16)):Infinity});
  };
  const localPoint=(event)=>{
   const bounds=canvas.getBoundingClientRect();
   return {x:event.clientX-bounds.left,y:event.clientY-bounds.top};
  };
  const follow=point=>{
   if(point.x<0||point.x>width||point.y<0||point.y>height)return;
   px=point.x;py=point.y;pointerAt=performance.now();
  };
  const burst=point=>{
   follow(point);
   for(let i=0;i<16;i++)emit(point.x+range(-12,12),point.y+range(-12,12));
  };
  const trail=(previous,point)=>{
   follow(point);
   if(!previous){burst(point);return;}
   const distance=Math.hypot(point.x-previous.x,point.y-previous.y);
   const steps=Math.max(1,Math.min(48,Math.ceil(distance/7)));
   for(let i=1;i<=steps;i++){
    const t=i/steps;
    emit(previous.x+(point.x-previous.x)*t,previous.y+(point.y-previous.y)*t);
   }
  };
  let previousPointer=null,lastSpark=0;
  const sparkAt=e=>{
   const state=weather.current?.();
   if(state?.suppressCursor||e.target?.closest?.('.journey-umbrella')||performance.now()-lastSpark<32)return;
   lastSpark=performance.now();
   const p=localPoint(e);
   for(let i=0;i<3;i++)emit(p.x+range(-7,7),p.y+range(-7,7),true);
  };
  const move=e=>{
   if(e.pointerType==='touch')return;
   if(ambientOnly){sparkAt(e);return;}
   const point=localPoint(e);
   trail(previousPointer,point);previousPointer=point;
  };
  const press=e=>{if(e.pointerType!=='touch'){if(ambientOnly)sparkAt(e);else burst(localPoint(e));}};
  // Passive touch listeners keep links and ordinary vertical page scrolling usable.
  // Touch events continue tracking swipes even if native scrolling cancels a pointer.
  const touchStart=e=>{
   for(const touch of Array.from(e.changedTouches)){
    const point=localPoint(touch);fingers.set(touch.identifier,point);burst(point);
   }
  };
  const touchMove=e=>{
   for(const touch of Array.from(e.changedTouches)){
    const point=localPoint(touch);trail(fingers.get(touch.identifier),point);
    fingers.set(touch.identifier,point);
   }
  };
  const touchEnd=e=>{for(const touch of Array.from(e.changedTouches))fingers.delete(touch.identifier);};
  function animate(now){
   const step=Math.min(2,(now-(last||now))/16.667);last=now;
   context.clearRect(0,0,width,height);
   if(reduced.matches){particles.length=0;frame=requestAnimationFrame(animate);return;}
   if(!ambientOnly&&now-pointerAt>1300&&now-autoAt>1000){px=range(0,width);py=range(0,height*.65);autoAt=now;}
   if(!ambientOnly)trailBudget+=step*3;
   rainBudget+=step*(snow?1.25:ambientOnly?1.8:.8);
   while(trailBudget>=1){emit(px,py);trailBudget--;}
   while(rainBudget>=1){emit(range(0,width),range(0,height*.7));rainBudget--;}
   const state=weather.current?.();
   for(let i=particles.length-1;i>=0;i--){
    const p=particles[i];p.y+=p.speed*step;p.speed=Math.min(30,p.speed*Math.pow(p.accel,step));
    if(p.flake){p.phase+=step*.032;p.x+=(Math.sin(p.phase)*p.drift+.14)*step;}
    if(p.y>height||p.x<-10||p.x>width+10||(p.spark&&(state?.suppressCursor||(p.life-=step)<=0))){particles.splice(i,1);continue;}
    if(isInUmbrellaShadow(p,state?.umbrella))continue;
    context.fillStyle=(p.flake?(darkMode.current?snowNight:snowDay):(darkMode.current?night:day))[p.tone];
    if(p.flake&&p.size>=5){context.fillRect(p.x+2,p.y,1,5);context.fillRect(p.x,p.y+2,5,1);}
    else context.fillRect(p.x,p.y,p.size,p.size);
   }
   frame=requestAnimationFrame(animate);
  }
  const listeners=ambientOnly?{pointermove:move,pointerdown:press}:{pointermove:move,pointerdown:press,touchstart:touchStart,touchmove:touchMove,touchend:touchEnd,touchcancel:touchEnd};
  resize();frame=requestAnimationFrame(animate);
  for(const [type,handler] of Object.entries(listeners))window.addEventListener(type,handler,{passive:true});
  window.addEventListener('resize',resize);
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;
  observer?.observe(canvas.parentElement);
  return()=>{
   cancelAnimationFrame(frame);observer?.disconnect();
   for(const [type,handler] of Object.entries(listeners))window.removeEventListener(type,handler);
   window.removeEventListener('resize',resize);
  };
 },[ambientOnly,precipitation]);
 return <canvas ref={canvasRef} aria-hidden="true" data-rain-theme={dark?'night':'day'} data-rain-pattern={ambientOnly?'ambient':'interactive'} data-precipitation={precipitation}/>;
}
