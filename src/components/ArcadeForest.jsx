import React,{useEffect,useId,useRef,useState} from 'react';
import {forestDepthOffsets} from './forestParallax.mjs';

const pines=[[10,135,3.2],[50,168,2.1],[90,146,2.45],[128,177,1.4],[182,193,1.2],[218,184,1.25],[257,168,1.75],[296,188,1.55],[325,143,2.55],[362,134,3.3]];
const stars=[[12,21,3],[34,38,1.5],[52,14,2.5],[82,44,2],[106,21,3],[128,34,1.5],[140,57,2],[159,17,2],[185,32,3],[213,42,1.5],[231,13,2],[256,34,1.5],[271,53,3],[297,9,1.5],[322,31,3],[349,20,2],[335,67,1.5]];
export function Pine({x,y,size}){
 return <g transform={`translate(${x} ${y}) scale(${size})`}>
  <path fill="var(--forest-trunk)" d="M-2-5h4v16h-4z"/>
  <path fill="var(--forest-evergreen)" d="M-2-45h4v5h3v5h3v5h3v5h-3v3h5v5h3v5h-5v3h8v6h-38v-6h8v-3h-5v-5h3v-5h5v-3h-3v-5h3v-5h3v-5h3z"/>
  <path fill="var(--forest-leaf)" d="M-2-41h2v16h-8v-3h4v-7h2zm0 20h2v8h-13v-3h7v-4h4zm0 12h2v4h-16v-3h14z"/>
 </g>;
}
function FlyingDuck({x,y,scale}){
 return <g transform={`translate(${x} ${y}) scale(${scale})`}>
  <path d="M1 10h4V7h7V5h2V2h6v2h2v2h3v3h-4v4h-4v2H7v-2H3v-1H1z" fill="var(--forest-bird)"/>
  <path d="M21 6h5v3h-5z" fill="var(--forest-beak)"/>
  <path d="M18 4h2v2h-2z" fill="var(--forest-eye)"/>
  <path className="arcade-flock-wing" d="M7 11V8H5V6H3V3h5v2h3v2h5v4h-3v2h-4v-2z" fill="var(--forest-wing)"/>
 </g>;
}

function ForestSky({dark,raining}){
 const glow=useId();
 return <div className="arcade-forest-sky">
  {raining?<svg className="arcade-storm-clouds" viewBox="0 0 360 115" preserveAspectRatio="none" shapeRendering="crispEdges">
   <path fill="var(--storm-cloud-back)" d="M0 12h31V7h21V3h48v6h21v5h41V9h26V4h46v5h23v5h31v-4h19V4h53v47h-42v5h-43v-5h-46v-6h-49v6h-44v7h-36v-6H67v-7H20v5H0z"/>
   <path fill="var(--storm-cloud-front)" d="M0 21h23v-5h39v5h27v5h42v-4h26v-4h31v5h38v6h24v-5h26v-6h41v4h43v32h-35v7h-35v5h-46v-5h-21v-4h-47v4h-30v8h-48v-7H58v-6H32v5H0z"/>
   <path fill="var(--storm-cloud-back)" opacity=".48" d="M28 74h31v-4h53v6h33v6h-29v4H60v-5H28zm170 11h42v-7h54v6h39v7h-26v4h-63v-4h-46z"/>
  </svg>:dark?<><div className="arcade-night-haze"/>
   <svg className="arcade-night-stars" viewBox="0 0 360 100" preserveAspectRatio="none" shapeRendering="crispEdges">{stars.map(([x,y,d],i)=>d>2?<path key={x} d={`M${x-d} ${y}h${d*2}v1h-${d*2}z M${x} ${y-d}h1v${d*2}h-1z`} fill="var(--forest-star)" opacity={i%3?.55:.9}/>:<rect key={x} x={x} y={y} width={d} height={d} fill="var(--forest-star)" opacity=".55"/>)}</svg>
   <svg className="arcade-forest-moon" viewBox="0 0 64 64" shapeRendering="crispEdges">
    <path fill="var(--forest-moon)" d="M30 6h13v3h-6v5h-6v8h-4v15h4v8h6v4h11v-3h7v6h-5v4h-8v4H25v-4h-8v-5h-5v-9H8V22h4v-8h6v-4h12z"/>
    <path d="M11 23h5v7h-2v8h-3zm7 24h5v6h-5zm12 9h9v2h-9z" fill="#a8b6eb" opacity=".55"/>
   </svg></>:<>
   <svg className="arcade-forest-sun" viewBox="0 0 64 64">
    <defs><radialGradient id={glow} gradientUnits="userSpaceOnUse" cx="32" cy="32" r="145">
     <stop stopColor="#fff1a8" stopOpacity=".76"/><stop offset=".32" stopColor="#ffdd83" stopOpacity=".36"/><stop offset="1" stopColor="#ffd36d" stopOpacity="0"/>
    </radialGradient></defs>
    <circle cx="32" cy="32" r="145" fill={`url(#${glow})`}/>
    <g className="arcade-sun-rays" fill="#fff1ad">
     <path d="M32 32-260 158-220 190Z" opacity=".27"/>
     <path d="M32 32-167 239-119 242Z" opacity=".31"/>
     <path d="M32 32-55 248-12 250Z" opacity=".25"/>
     <path d="M32 32 93 221 126 226Z" opacity=".18"/>
    </g>
    <g className="arcade-sun-disc" shapeRendering="crispEdges">
    <path fill="var(--forest-sun)" d="M26 12h12v4h8v5h5v8h4v6h-4v8h-5v5h-8v4H26v-4h-8v-5h-5v-8H9v-6h4v-8h5v-5h8z"/>
    <path fill="var(--forest-sun)" d="M30 0h4v8h-4zm0 56h4v8h-4zM0 30h7v4H0zm57 0h7v4h-7zM8 8h5v5H8zm43 43h5v5h-5zM8 51h5v5H8zm43-43h5v5h-5z" opacity=".72"/>
    </g>
   </svg></>}
 </div>;
}
export default function ArcadeForest({celebrate,flight=0,raining=false,dark=false,backdrop='forest',umbrellaCount=0}){
 const root=useRef(null);
 const [umbrellaWave,setUmbrellaWave]=useState(0);
 const totalWaves=Math.max(1,Math.ceil(umbrellaCount/16)),wave=umbrellaWave%totalWaves;
 const visibleDucklings=Math.min(16,Math.max(0,umbrellaCount-wave*16));
 useEffect(()=>{
  setUmbrellaWave(0);
  if(totalWaves<=1||raining)return;
  const timer=window.setInterval(()=>setUmbrellaWave(w=>w+1),20000);
  return()=>window.clearInterval(timer);
 },[umbrellaCount,totalWaves,raining]);
 useEffect(()=>{
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0;
  const paint=()=>{
   frame=0;
   const el=root.current;if(!el)return;
   const offsets=forestDepthOffsets(window.scrollY,document.documentElement.clientHeight,motion.matches);
   for(const [layer,y] of Object.entries(offsets))el.style.setProperty('--forest-depth-'+layer,y+'px');
  };
  const update=()=>{if(!frame)frame=requestAnimationFrame(paint);};
  paint();
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update);
  motion.addEventListener('change',update);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',update);window.removeEventListener('resize',update);motion.removeEventListener('change',update);};
 },[]);
 return <div ref={root} data-forest-scene={dark?'night':'day'} data-forest-backdrop={backdrop} className={'arcade-forest'+(celebrate?' arcade-forest-reveal':'')+(raining?' arcade-forest-raining':'')} aria-hidden="true">
  <ForestSky dark={dark} raining={raining}/>
  <svg className="arcade-forest-mountains" viewBox="0 0 360 204" preserveAspectRatio="none" shapeRendering="crispEdges">
   <path fill="var(--mountain-back)" d="M0 164h19v-8h9v-9h10v-11h8v-10h8v-11h7v-11h8v-10h6v-10h10v9h7v11h10v7h8v10h12v8h12v9h14v8h17v7h16v-4h10v-9h8v-11h10v-9h9v-10h8v-13h8v-8h13v10h9v11h10v9h9v10h12v7h14v8h14v10h10v7h20v8h5v27H0z"/>
   <path fill="var(--mountain-main)" d="M0 173h27v-8h15v-10h12v-9h7v-11h8v-12h7v-12h8V99h8V86h7V74h6V62h7V49h5V39h9v9h7v12h8v12h9v11h10v11h9v9h9v13h13v9h12v10h14v7h15v8h16v10h22v11h27v8h45v13h18v12H0z"/>
   <path fill="var(--mountain-shadow)" d="M123 39h3v9h7v12h8v12h9v11h10v11h9v9h9v13h13v9h12v10h14v7h15v8h16v10h22v11h27v8h45v13h-67v-8h-33v-9h-19v-8h-16v-10h-18v-9h-11v-11h-9v-9h-11v-9h-7v-13h-8V92h-8V80h-8V68h-6V56h-5z"/>
   <path fill="var(--mountain-snow)" d="M117 39h9v9h7v12h8v12h9v11h10v11h-7v-5h-10v6h-6v-8h-8v-9h-6V67h-8v11h-8v10h-7v-8h-6v4h6V73h5V62h7V49h5z"/>
   <path fill="var(--mountain-ice)" d="M123 39h3v9h7v12h8v12h9v11h10v11h-7v-5h-10v6h-6v-8h-8v-9h-6V67h-4v-9h-1V49h5z"/>
  </svg>
  <svg className="arcade-forest-ridge" viewBox="0 0 360 204" preserveAspectRatio="none" shapeRendering="crispEdges">
   <path fill="var(--forest-far)" d="M0 130h14v-8h19v10h21v-9h21v12h24v12h26v9h27v-7h24v6h43v-7h30v-13h24v6h10v-17h25v7h15v-15h37v88H0z"/>
  </svg>
  <svg className="arcade-forest-woodland" viewBox="0 0 360 204" preserveAspectRatio="none" shapeRendering="crispEdges">
   <path fill="var(--forest-near)" d="M0 151h32v6h50v10h49v10h72v-8h29v-8h43v-10h34v-10h37v-9h14v72H0z"/>
   {pines.filter(([, ,size])=>size<2).map(([x,y,size])=><Pine key={x} x={x} y={y} size={size}/>)}
  </svg>
  {backdrop==='lake'?<svg className="arcade-forest-silhouette arcade-lake-shore" viewBox="0 0 360 204" preserveAspectRatio="none" shapeRendering="crispEdges">
   <path fill="var(--alpine-water)" d="M0 153h41v-5h47v-3h58v-4h82v5h58v4h50v5h24v49H0z"/>
   <path fill="var(--alpine-reflection)" d="M92 150h66v2H92zm88 2h36v2h-36zm-67 6h91v2h-91zm112 5h47v2h-47zM63 169h44v2H63zm55 3h91v3h-91zm101 7h69v2h-69zM82 185h61v2H82zm70 8h90v2h-90z" opacity=".7"/>
   <path fill="var(--forest-ground)" d="M0 159h24v7h21v7h19v8h19v9h27v7h37v7H0zm360-2h-22v6h-23v9h-18v9h-17v10h-20v7h-28v6h128z"/>
   <path fill="var(--alpine-snow-shadow)" d="M0 159h24v7h21v7h19v8h19v9h27v7h37v7h-19v-4h-22v-5H77v-8H57v-8H39v-7H19v-7H0zm360-2h-22v6h-23v9h-18v9h-17v10h-20v7h-28v6h15v-4h18v-6h19v-8h18v-9h17v-8h21v-6h20z"/>
   <path fill="var(--alpine-snow-light)" d="M6 173h14v3h19v5h18v2H32v-4H12v-2H6zm25 17h23v3h17v3H43v-2H31zm269-14h19v-5h23v-4h11v4h-8v4h-19v4h-26zm-23 15h17v-4h25v2h-16v5h-26z"/>
   <path fill="var(--alpine-dock)" d="M280 183h71v5h-71zm22 5h4v9h-4zm38 0h4v10h-4z"/>
   <path fill="var(--alpine-snow-light)" d="M282 181h56v2h-56z"/>
   <path fill="var(--forest-evergreen)" opacity=".68" d="M10 154h4v8h-4zm6-4h2v9h-2zm25 17h4v8h-4zm279 0h4v9h-4zm8-7h3v10h-3zm23-7h3v10h-3z"/>
  </svg>:<svg className="arcade-forest-silhouette" viewBox="0 0 360 204" preserveAspectRatio="none" shapeRendering="crispEdges">
   {pines.filter(([, ,size])=>size>=2).map(([x,y,size])=><Pine key={x} x={x} y={y} size={size}/>)}
   <path fill="var(--forest-ground)" d="M0 178h39v5h44v5h32v5h53v-2h34v-5h50v-8h41v-6h39v-5h28v37H0z"/>
   <path fill="var(--forest-leaf)" opacity=".8" d="M38 190h4v4h-4zm11-4h4v4h-4zm42 9h3v3h-3zm166-6h5v3h-5zm23 6h4v4h-4zm38-13h3v3h-3z"/>
   {dark&&<g className="arcade-fireflies" fill="#e7e69d">
    <rect x="33" y="172" width="2" height="2"/><rect x="51" y="159" width="2" height="2"/><rect x="65" y="173" width="1.5" height="1.5"/><rect x="282" y="167" width="2" height="2"/><rect x="299" y="154" width="1.5" height="1.5"/><rect x="322" y="165" width="2.5" height="2.5"/>
   </g>}
  </svg>}
  <svg key={flight} className={'arcade-flock'+(flight?' arcade-flock-sendoff':'')} viewBox="0 0 118 65" shapeRendering="crispEdges">
   <FlyingDuck x={76} y={4} scale={1.25}/>
   <FlyingDuck x={49} y={27} scale={.82}/>
   <FlyingDuck x={17} y={22} scale={.71}/>
   <FlyingDuck x={0} y={41} scale={1.05}/>
  </svg>
  {Array.from({length:visibleDucklings},(_,slot)=>{const i=umbrellaCount-1-wave*16-slot;return <svg key={'umbrella-'+i} className={"arcade-umbrella-duckling"+(slot===0?" arcade-umbrella-lead":"")} style={{'--umbrella-formation-x':`${slot===0?75:62-((slot-1)%8)*7}vw`,'--umbrella-formation-gap':`${Math.max(0,(slot-1)%8)*7}vw`,'--umbrella-flight-lane':`${slot===0?14:15+Math.floor((slot-1)/8)*8+((slot-1)%8)*.65}vh`,'--umbrella-tint':['#77b6ef','#e9aa68','#bca5ef','#7bd1ac'][i%4]}} viewBox="0 0 36 34" shapeRendering="crispEdges">
   <path d="M2 10h3V7h4V4h5V2h7v2h5v3h5v3h3v3H2z" fill="var(--umbrella-tint)"/>
   <path d="M17 12h2v14h3v-3h2v5h-7z" fill="#537291"/>
   <FlyingDuck x={7} y={18} scale={.9}/>
  </svg>;})}
 </div>;
}
