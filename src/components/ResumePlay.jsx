import React,{useEffect,useRef,useState} from 'react';

const CELL=18;
const COLORS=['#174b91','#2563b9','#3979d0','#58a0ef','#77bafa','#b8ddff'];

// Sample each segment at less than half a tile, so quick swipes leave no gaps.
export function visitTiles(from,to,visit){
 const count=Math.max(1,Math.ceil(Math.hypot(to.x-from.x,to.y-from.y)/(CELL/3)));
 let last='';
 for(let i=0;i<=count;i++){
  const x=Math.floor((from.x+(to.x-from.x)*i/count)/CELL);
  const y=Math.floor((from.y+(to.y-from.y)*i/count)/CELL);
  const key=x+':'+y;
  if(key!==last){visit(x,y);last=key;}
 }
}

export default function ResumePlay(){
 const canvas=useRef(null),target=useRef(null),board=useRef(null),paths=useRef(new Map());
 const [caught,setCaught]=useState(false);
 const [round,setRound]=useState(0);
 useEffect(()=>{
  const el=canvas.current,ctx=el.getContext('2d');
  if(!ctx)return;
  const resize=()=>{
   const {width,height}=el.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);
   el.width=Math.round(width*dpr);el.height=Math.round(height*dpr);
   ctx.setTransform(dpr,0,0,dpr,0,0);paths.current.clear();
  };
  resize();
  const observer=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;
  observer?.observe(el);window.addEventListener('resize',resize);
  return()=>{observer?.disconnect();window.removeEventListener('resize',resize);};
 },[]);
 const paint=e=>{
  const el=canvas.current,rect=el.getBoundingClientRect(),ctx=el.getContext('2d');
  if(!ctx)return;
  const point={x:e.clientX-rect.left,y:e.clientY-rect.top};
  const previous=paths.current.get(e.pointerId)||point;
  visitTiles(previous,point,(x,y)=>{
   if(x<0||y<0||x*CELL>=rect.width||y*CELL>=rect.height)return;
   ctx.fillStyle=COLORS[Math.floor(Math.random()*COLORS.length)];
   ctx.fillRect(x*CELL+1,y*CELL+1,CELL-2,CELL-2);
  });
  paths.current.set(e.pointerId,point);
  if(e.pointerType!=='mouse'&&target.current){
   const t=target.current.getBoundingClientRect();
   if(e.clientX>=t.left&&e.clientX<=t.right&&e.clientY>=t.top&&e.clientY<=t.bottom)setCaught(true);
  }
 };
 const down=e=>{
  if(e.target===canvas.current&&e.pointerType!=='mouse')e.currentTarget.setPointerCapture(e.pointerId);
  paint(e);
 };
 const move=e=>{if(e.pointerType==='mouse'||paths.current.has(e.pointerId))paint(e);};
 const end=e=>paths.current.delete(e.pointerId);
 const reset=()=>{
  const el=canvas.current;el.getContext('2d')?.clearRect(0,0,el.width,el.height);
  paths.current.clear();setCaught(false);setRound(r=>r+1);
 };
 return <section className="resume-play">
  <div className="resume-play-heading"><h2>Catch the fly</h2><button type="button" onClick={reset}>Reset</button></div>
  <p>Move your mouse or swipe to paint the pixel grid. Catch the moving target!</p>
  <div className="resume-play-field" ref={board} onPointerDown={down} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onPointerLeave={end} onLostPointerCapture={end}>
   <canvas ref={canvas} aria-hidden="true"/>
   {!caught&&<button key={round} ref={target} type="button" className="resume-fly" onClick={()=>setCaught(true)} aria-label="Catch the fly">Click me!</button>}
   {caught&&<div className="resume-fly-caught" role="status">Thank you! You caught me.</div>}
  </div>
 </section>;
}
