import React,{useEffect,useRef,useState} from 'react';
const CELL=18;
const COLORS=['#174b91','#2563b9','#3979d0','#58a0ef','#77bafa','#b8ddff'];
export function visitTiles(from,to,visit){
 const count=Math.max(1,Math.ceil(Math.hypot(to.x-from.x,to.y-from.y)/(CELL/3)));
 let last='';
 for(let i=0;i<=count;i++){
  const x=Math.floor((from.x+(to.x-from.x)*i/count)/CELL),y=Math.floor((from.y+(to.y-from.y)*i/count)/CELL),key=x+':'+y;
  if(key!==last){visit(x,y);last=key;}
 }
}

export default function ResumePlay(){
 const canvas=useRef(null),target=useRef(null);
 const [caught,setCaught]=useState(false),[round,setRound]=useState(0);
 useEffect(()=>{
  const el=canvas.current,ctx=el.getContext('2d'),paths=new Map();
  if(!ctx)return;
  const resize=()=>{
   const {width,height}=el.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);
   el.width=Math.round(width*dpr);el.height=Math.round(height*dpr);
   ctx.setTransform(dpr,0,0,dpr,0,0);paths.clear();
  };
  const paint=(id,x,y,touch=false)=>{
   const rect=el.getBoundingClientRect(),point={x:x-rect.left,y:y-rect.top};
   visitTiles(paths.get(id)||point,point,(col,row)=>{
    if(col<0||row<0||col*CELL>=rect.width||row*CELL>=rect.height)return;
    ctx.fillStyle=COLORS[Math.floor(Math.random()*COLORS.length)];ctx.fillRect(col*CELL+1,row*CELL+1,CELL-2,CELL-2);
   });
   paths.set(id,point);
   if(touch&&target.current){const t=target.current.getBoundingClientRect();if(x>=t.left&&x<=t.right&&y>=t.top&&y<=t.bottom)setCaught(true);}
  };
  const mouse=e=>{if(e.pointerType!=='touch')paint('mouse',e.clientX,e.clientY);};
  const touch=e=>{for(const t of Array.from(e.changedTouches))paint(t.identifier,t.clientX,t.clientY,true);};
  const end=e=>{for(const t of Array.from(e.changedTouches))paths.delete(t.identifier);};
  const listeners={pointermove:mouse,pointerdown:mouse,touchstart:touch,touchmove:touch,touchend:end,touchcancel:end};
  resize();window.addEventListener('resize',resize);
  for(const [type,fn] of Object.entries(listeners))window.addEventListener(type,fn,{passive:true});
  return()=>{window.removeEventListener('resize',resize);for(const [type,fn] of Object.entries(listeners))window.removeEventListener(type,fn);};
 },[]);
 const reset=()=>{const el=canvas.current;el.getContext('2d')?.clearRect(0,0,el.width,el.height);setCaught(false);setRound(r=>r+1);};
 return <>
  <div className="resume-background" aria-hidden="true"><canvas ref={canvas}/></div>
  {!caught&&<button key={round} ref={target} type="button" className="resume-fly" onClick={()=>setCaught(true)} aria-label="Catch the fly">Click me!</button>}
  {caught&&<div className="resume-fly-caught"><span role="status">Thank you!</span><button type="button" onClick={reset}>Play again</button></div>}
 </>;
}
