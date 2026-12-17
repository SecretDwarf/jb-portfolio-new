import React,{useId,useLayoutEffect,useRef} from 'react';

const inkPaths=[
 "M20 59 Q35 48 73 51 Q81 50 85 47",
 "M55 52 Q55 60 46 75 Q37 88 29 87",
 "M55 88 Q62 72 70 54 Q78 38 83 43 Q89 49 76 63 Q70 71 64 76 Q77 66 82 74 Q85 78 78 86 Q76 92 88 83",
 "M108 74 Q103 67 94 73 Q86 78 88 85 Q89 92 98 86 Q103 81 107 72 Q103 80 103 86 Q106 90 115 82",
 "M113 87 Q116 80 119 71 Q116 77 116 82 Q128 67 132 72 Q136 76 128 86 Q126 91 140 82",
 "M138 88 Q145 72 152 54 Q160 39 164 44 Q169 52 156 64 Q149 71 146 75 Q157 66 162 71 Q165 76 150 81 Q153 92 166 83",
 "M177 74 Q184 68 188 73 Q190 76 184 83 Q180 89 188 88 Q197 85 202 72 Q195 87 187 102 Q177 116 171 110 Q167 102 183 95 Q194 90 206 84",
 "M225 72 Q215 66 209 77 Q201 92 213 88 Q225 85 225 73 Q225 68 220 72 Q221 80 234 75",
 "M234 75 Q228 84 232 88 Q239 94 249 73 Q244 84 246 88 Q250 92 262 81",
 "M270 87 l1 .2"
];
const inkX=322,inkY=90;
const rest=`translate(${inkX} ${inkY+4}) rotate(-16)`;
const blend=(a,b,k)=>a+(b-a)*k;
const ease=k=>k*k*(3-2*k);

export default function QuillReceipt({onRestart}){
 const scene=useRef(null),gradient=useId();
 useLayoutEffect(()=>{
  const svg=scene.current,motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  if(!svg||motion.matches)return;
  const paths=[...svg.querySelectorAll('.quill-ink-stroke')],pen=svg.querySelector('.quill-pen'),ripple=svg.querySelector('.quill-ripple');
  let frame=0;
  const reveal=()=>{for(const p of paths){p.style.removeProperty('stroke-dasharray');p.style.removeProperty('stroke-dashoffset');}pen.setAttribute('transform',rest);ripple.setAttribute('opacity','0');};
  if(!paths.length||!paths[0].getTotalLength){reveal();return;}
  const lines=paths.map(p=>({p,len:p.getTotalLength()}));
  const distance=lines.reduce((sum,line)=>sum+line.len,0);
  if(!distance){reveal();return;}
  let time=260;
  const segments=[];
  lines.forEach(({p,len},index)=>{
   const start=p.getPointAtLength(0),end=p.getPointAtLength(len);
   p.style.strokeDasharray=`${len} ${len+1}`;p.style.strokeDashoffset=String(len);
   if(index){const lift=85;segments.push({start:time,end:time+lift,from:segments.at(-1).last,to:start});time+=lift;}
   const duration=Math.max(65,2870*len/distance);
   segments.push({start:time,end:time+duration,p,len,last:end});
   time+=duration;
  });
  const first=lines[0].p.getPointAtLength(0),last=segments.at(-1).last;
  const place=(x,y,angle)=>pen.setAttribute('transform',`translate(${x} ${y}) rotate(${angle})`);
  const started=performance.now();
  const paint=now=>{
   if(motion.matches){reveal();return;}
   const t=now-started;
   for(const sg of segments){
    if(sg.p)sg.p.style.strokeDashoffset=String(sg.len*(1-Math.min(1,Math.max(0,(t-sg.start)/(sg.end-sg.start)))));
   }
   const sg=segments.find(({start,end})=>t>=start&&t<end);
   if(t<260)place(first.x,first.y-8*(1-t/260),-7);
   else if(sg?.p){
    const k=(t-sg.start)/(sg.end-sg.start),pt=sg.p.getPointAtLength(sg.len*k);
    place(pt.x,pt.y,Math.sin(t/123)*3);
   }else if(sg){
    const k=(t-sg.start)/(sg.end-sg.start);
    place(blend(sg.from.x,sg.to.x,ease(k)),blend(sg.from.y,sg.to.y,ease(k))-8*Math.sin(Math.PI*k),-7);
   }else if(t<time+680){
    const k=ease((t-time)/680),c=1-k;
    place(c*c*last.x+2*c*k*292+k*k*inkX,c*c*last.y+2*c*k*26+k*k*(inkY-13),-18*k);
   }else if(t<time+1010){
    const k=ease((t-time-680)/330);place(inkX,blend(inkY-13,inkY+4,k),blend(-18,-16,k));
    ripple.setAttribute('opacity',String(.65*Math.sin(Math.PI*k)));
   }else{reveal();return;}
   frame=requestAnimationFrame(paint);
  };
  place(first.x,first.y-8,-7);frame=requestAnimationFrame(paint);
  return()=>cancelAnimationFrame(frame);
 },[]);
 return <div className="parchment-receipt"><div className="receipt-paper">
  <div className="quill-stage">
  <strong className="receipt-accessible">Thank you.</strong>
  <svg ref={scene} className="quill-scene" viewBox="0 0 388 132" aria-hidden="true">
   <defs><linearGradient id={gradient} x1="0%" y1="100%" x2="100%" y2="0%"><stop stopColor="#ad7b48"/><stop offset=".48" stopColor="#ede1c6"/><stop offset="1" stopColor="#fff8e9"/></linearGradient></defs>
   <path d="M17 111H277" fill="none" stroke="#9a784b" strokeOpacity=".22" strokeDasharray="2 5"/>
   <g className="quill-ink" fill="none" stroke="#49301f" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">{inkPaths.map(d=><path key={d} className="quill-ink-stroke" d={d}/>)}</g>
   <g className="quill-inkwell">
    <ellipse cx="322" cy="121" rx="29" ry="4" fill="#5b442a" opacity=".21"/>
    <path d="M307 92h30l9 21q3 8-24 8t-24-8Z" fill="#263743" stroke="#172b35" strokeWidth="2"/>
    <path d="m307 99-4 13m31-12 4 11" stroke="#779aa5" strokeWidth="2.5" strokeLinecap="round"/>
    <ellipse cx="322" cy="90" rx="15" ry="5.5" fill="#162933" stroke="#79929b" strokeWidth="2"/>
   </g>
   <ellipse className="quill-ripple" cx="322" cy="90" rx="9" ry="2.5" fill="none" stroke="#a7c9ca" strokeWidth="1.5" opacity="0"/>
   <g className="quill-pen" transform={rest}>
    <path d="M0 0C8-11 8-32 25-48C35-58 49-63 59-66C57-50 50-35 41-25C32-14 15-10 0 0Z" fill={`url(#${gradient})`} stroke="#856441" strokeWidth="1"/>
    <path d="M0 0C19-24 38-48 55-62M14-20l-1-14m10 5 1-15m8 5 3-13m-22 35 14-4m-7-3 18-6m-10-2 18-7" fill="none" stroke="#87663f" strokeLinecap="round" strokeWidth="1.15"/>
    <path d="m0 0 7-13 3 2Z" fill="#38271e"/>
   </g>
   <path d="M307 91q6 5 15 5t15-5" fill="none" stroke="#79929b" strokeWidth="2"/>
   <path className="quill-inkwell-arrow" d="M372 111q3-27-18-21m6-7-8 7 10 5" fill="none" stroke="#79512f" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
  <button className="quill-inkwell-button" type="button" aria-label="Send another message" onClick={onRestart}/>
  </div>
  <p role="status">Your message has been sent. I appreciate you reaching out.</p>
  <p className="quill-restart-tip">Use the inkwell to send another message.</p>
 </div></div>;
}
