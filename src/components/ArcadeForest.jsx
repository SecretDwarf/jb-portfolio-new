import React from 'react';

const pines=[[10,111,3.2],[50,144,2.1],[90,122,2.45],[128,153,1.4],[182,169,1.2],[218,160,1.25],[257,144,1.75],[296,164,1.55],[325,119,2.55],[362,110,3.3]];
function Pine({x,y,size}){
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
export default function ArcadeForest({celebrate,flight=0,raining=false}){
 return <div className={'arcade-forest'+(celebrate?' arcade-forest-reveal':'')+(raining?' arcade-forest-raining':'')} aria-hidden="true">
  <div className="arcade-forest-glow"><i/><i/><i/></div>
  <svg className="arcade-forest-sun" viewBox="0 0 64 64" shapeRendering="crispEdges">
   <path fill="var(--forest-sun)" d="M26 12h12v4h8v5h5v8h4v6h-4v8h-5v5h-8v4H26v-4h-8v-5h-5v-8H9v-6h4v-8h5v-5h8z"/>
   <path fill="var(--forest-sun)" d="M30 0h4v8h-4zm0 56h4v8h-4zM0 30h7v4H0zm57 0h7v4h-7zM8 8h5v5H8zm43 43h5v5h-5zM8 51h5v5H8zm43-43h5v5h-5z" opacity=".72"/>
  </svg>
  <svg className="arcade-forest-silhouette" viewBox="0 0 360 204" preserveAspectRatio="none" shapeRendering="crispEdges">
   <path fill="var(--forest-far)" d="M0 130h14v-8h19v10h21v-9h21v12h24v12h26v9h27v-7h24v6h43v-7h30v-13h24v6h10v-17h25v7h15v-15h37v88H0z"/>
   <path fill="var(--forest-near)" d="M0 151h32v6h50v10h49v10h72v-8h29v-8h43v-10h34v-10h37v-9h14v72H0z"/>
   {pines.map(([x,y,size])=><Pine key={x} x={x} y={y+24} size={size}/>)}
   <path fill="var(--forest-ground)" d="M0 178h39v5h44v5h32v5h53v-2h34v-5h50v-8h41v-6h39v-5h28v37H0z"/>
   <path fill="var(--forest-leaf)" opacity=".8" d="M38 190h4v4h-4zm11-4h4v4h-4zm42 9h3v3h-3zm166-6h5v3h-5zm23 6h4v4h-4zm38-13h3v3h-3z"/>
  </svg>
  <svg key={flight} className={'arcade-flock'+(flight?' arcade-flock-sendoff':'')} viewBox="0 0 118 65" shapeRendering="crispEdges">
   <FlyingDuck x={76} y={4} scale={1.25}/>
   <FlyingDuck x={49} y={27} scale={.82}/>
   <FlyingDuck x={17} y={22} scale={.71}/>
   <FlyingDuck x={0} y={41} scale={1.05}/>
  </svg>
 </div>;
}
