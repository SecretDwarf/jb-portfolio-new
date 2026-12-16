import React, { useRef, useEffect } from 'react';

// Blue-rain adaptation of the existing CodePen-inspired pixel waterfall.
export default function FallingPixels() {
 const canvasRef = useRef(null);
 useEffect(()=>{
  const canvas=canvasRef.current, context=canvas.getContext('2d');
  if(!context)return;
  const particles=[], colors=['#174b91','#2563b9','#3979d0','#58a0ef','#77bafa','#b8ddff'];
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0, width=0,height=0, px=0,py=0,last=0,autoAt=0,pointerAt=0,trailBudget=0,rainBudget=0;
  const range=(min,max)=>Math.random()*(max-min)+min;
  const resize=()=>{
   width=window.innerWidth;height=window.innerHeight;
   const dpr=Math.min(window.devicePixelRatio||1,2);
   canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
   canvas.style.width=width+'px';canvas.style.height=height+'px';context.setTransform(dpr,0,0,dpr,0,0);
   px=width/2;py=height/4;particles.length=0;
  };
  const emit=(x,y)=>{if(particles.length>=1600)return;particles.push({x,y,size:Math.floor(range(2,9)),speed:range(.6,2),accel:range(1.018,1.055),color:colors[Math.floor(range(0,colors.length))]});};
  const move=e=>{px=e.clientX;py=e.clientY;pointerAt=performance.now();};
  function animate(now){
   const step=Math.min(2,(now-(last||now))/16.667);last=now;
   context.clearRect(0,0,width,height);
   if(reduced.matches){particles.length=0;frame=requestAnimationFrame(animate);return;}
   if(now-pointerAt>1300&&now-autoAt>1000){px=range(0,width);py=range(0,height*.65);autoAt=now;}
   trailBudget+=step*3;rainBudget+=step*.8;
   while(trailBudget>=1){emit(px,py);trailBudget--;}
   while(rainBudget>=1){emit(range(0,width),range(0,height*.7));rainBudget--;}
   for(let i=particles.length-1;i>=0;i--){
    const p=particles[i];p.y+=p.speed*step;p.speed=Math.min(30,p.speed*Math.pow(p.accel,step));
    if(p.y>height){particles.splice(i,1);continue;}
    context.fillStyle=p.color;context.fillRect(p.x,p.y,p.size,p.size);
   }
   frame=requestAnimationFrame(animate);
  }
  resize();frame=requestAnimationFrame(animate);
  window.addEventListener('pointermove',move,{passive:true});window.addEventListener('resize',resize);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('pointermove',move);window.removeEventListener('resize',resize);};
 },[]);
 return <canvas ref={canvasRef} aria-hidden="true"/>;
}
