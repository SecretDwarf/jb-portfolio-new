import ArcadeForest from './components/ArcadeForest';
import {stopWeatherLabel} from './components/arcadeWeather.mjs';
import {readDuckRewards,winDuckAdventure,selectDuckBackdrop,umbrellaDucklings,clearDuckRewards,duckRewardsKey,forestUnlockKey} from './components/duckRewards.mjs';
import {checkerHoldMs,checkerEraseMs,checkerPhase} from './components/checkerSweep.mjs';
import React,{useEffect,useState,lazy,Suspense} from 'react';
import {Link,NavLink,Route,Routes,useLocation,useNavigate} from 'react-router-dom';
import resume from './assets/JacobBriggsResume.pdf';
import logo from './assets/JB.png';
import {TypeAnimation} from 'react-type-animation';
import ContactForm from './components/ContactForm';
import ResumePlay from './components/ResumePlay';
import DuckJourney from './components/DuckJourney';
import './modern.css';
import projectPreviews from './projectPreviews';
import {isSneekePreview,sneekePreviewUrl,withoutSneeke} from './portfolioNavigation.mjs';

const Sneeke=lazy(()=>import('./Sneeke').then(m=>({default:m.Sneeke})));
const github='https://github.com/SecretDwarf';
const linkedin='https://www.linkedin.com/in/jacob-briggs-541b27253';
const email='mailto:Briggsjjacob@gmail.com';
const templeSample={"name":"Aba Nigeria Temple","location":"Aba, Abia, Nigeria","status":"Complete","dedication_date":"7 August 2005"};
const projectList=[
  {name:'Código Sión',image:'/portfolio-media/codigo-sion-home.webp',imageAlt:'Código Sión homepage with its logo and Más conocimiento headline',privateSource:true,type:'Research platform · In development',desc:'Spanish-language digital library with intelligent search, editorial workflows and AI integration.'},
  {name:'Sneeke',preview:'sneeke',previewLabel:'Browser game preview',type:'Python / Pygame · HackUSU 2023',desc:'Award-winning maze arcade game, co-developed with Warren Hewlett. Procedurally generated corridors and progressive levels.',code:github+'/sneeke',game:true},
  {name:'Temples API',art:'temples-json',type:'Archived JSON sample',desc:'A snapshot of 338 temple records, with locations, project status and milestone dates. The example shows four fields from one record; it is not a live endpoint.'},
  {name:'Computing Society',type:'Web application · 2024',desc:'Scheduling and management web application for BYU–Idaho’s Computing Society.'},
  {name:'D1/D9 accountability dashboard',dashboard:true,type:'Google Sheets automation · 2025–2026',desc:'Charts for attendance, outreach, and follow-up across service areas. The portfolio preview uses fictional data.'},
  {name:'Cedar Badge',image:'/portfolio-media/cedar-badge-hero.webp',imageAlt:'Recreated Cedar Badge homepage banner with the original logo and forest artwork',code:github+'/Final-Crew-Anthony-Page',type:'Commissioned site · 2023–2024',desc:'Website for a youth leadership-training program.'},
  {name:'Noteo',preview:'noteo',previewLabel:'MIDI piano demo',type:'Music education game',desc:'A game project designed to help players learn to read music.',code:github+'/Noteo'},
  {name:'Llama Adventure',image:'https://i.ytimg.com/vi/c66EMTVGkzo/hqdefault.jpg',video:'c66EMTVGkzo',previewLabel:'Play 1:00–2:12 clip',type:'Unity / game development',desc:'Team-led pixel-art game project combining several arcade-inspired gameplay mechanics.',code:'https://github.com/dhodgdon/TheGameIsOver'},
  {name:'ReactQuestBoard',preview:'quest',type:'React / Firebase · Prototype',desc:'A gamified task board prototype with account login, task tracking and a 3D character customization screen.',code:github+'/ReactQuestBoard'},
  {name:'Style Stage',type:'CSS / Sass · Interface design',desc:'A customized responsive stylesheet for the Style Stage CSS showcase starter, using a dark palette and rose accents.',code:github+'/StyleStageJB',art:'style'},
  {name:'Java Brick Breaker',image:'/portfolio-media/java-brick-breaker.png',imageAlt:'Java Brick Breaker midgame: white bricks, yellow ball, green paddle and a score of 60',art:'brick',type:'Java · Game development exercise',desc:'An early Java learning project exploring brick-breaker game mechanics.',code:github+'/Java-Brick-Breaker-Game'},
  {name:'Smoothie company website',preview:'smoothie',type:'Responsive web development',desc:'A class web project extended with responsive styles and persistent order counts.',code:github+'/wdd230/tree/main/Final/Term_Project'},

];
const skills=['JavaScript','TypeScript','React','Python','C#','C++','HTML & CSS','Git & GitHub','REST APIs','Responsive UI','Vite','Automation'];
export function ControllerIcon(){return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M7 7h10c3 0 4.2 3.5 4.7 7 .4 3-1.8 4.4-3.6 2.5l-2.2-2H8.1l-2.2 2c-1.8 1.9-4 .5-3.6-2.5C2.8 10.5 4 7 7 7Z"/><path d="M7.5 9.5v4m-2-2h4m7-.5h.01m2 2h.01"/></svg>;}
function SunMoon({dark}){return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{dark?<><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></>:<path d="M21 13.5A9 9 0 0 1 10.5 3 9 9 0 1 0 21 13.5Z"/>}</svg>;}
function CheckerOutline(){
 const [shape,setShape]=useState({cols:0,rows:0}),[progress,setProgress]=useState(-1);
 const outline=React.useRef(null);
 const {cols,rows}=shape,lap=cols&&rows?2*(cols+rows)-4:0;
 useEffect(()=>{
  const el=outline.current;if(!el)return;
  const size=()=>{const {width,height}=el.getBoundingClientRect();const cols=Math.max(3,Math.round(width/16)),rows=Math.max(3,Math.round(height/16));setShape(prev=>prev.cols===cols&&prev.rows===rows?prev:{cols,rows});};
  size();
  if(!window.ResizeObserver){window.addEventListener('resize',size);return()=>window.removeEventListener('resize',size);}
  const observer=new ResizeObserver(size);observer.observe(el);return()=>observer.disconnect();
 },[]);
 useEffect(()=>{
  const el=outline.current,motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0,started=null,visible=false,complete=false,lastBucket=-1;
  const advance=now=>{
   if(started===null)started=now;
   const elapsed=now-started-checkerHoldMs;
   if(elapsed>=0){
    const bucket=Math.min(120,Math.floor(elapsed/checkerEraseMs*120));
    if(bucket!==lastBucket){lastBucket=bucket;setProgress(bucket/120);}
   }
   if(lastBucket<120)frame=requestAnimationFrame(advance);
   else{complete=true;frame=0;}
  };
  const sync=()=>{
   cancelAnimationFrame(frame);frame=0;
   if(motion.matches){started=null;lastBucket=-1;if(!complete)setProgress(-1);return;}
   if(visible&&!complete)frame=requestAnimationFrame(advance);
  };
  const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
   if(!entries.some(entry=>entry.isIntersecting))return;
   visible=true;observer.disconnect();sync();
  },{threshold:.14}):null;
  if(observer)observer.observe(el);else{visible=true;sync();}
  motion.addEventListener('change',sync);
  return()=>{cancelAnimationFrame(frame);observer?.disconnect();motion.removeEventListener('change',sync);};
 },[]);
 const tiles=[];
 if(lap&&progress<1){
  for(let x=0;x<cols;x++)tiles.push([x,0]);
  for(let y=1;y<rows;y++)tiles.push([cols-1,y]);
  for(let x=cols-2;x>=0;x--)tiles.push([x,rows-1]);
  for(let y=rows-2;y>0;y--)tiles.push([0,y]);
 }
 return <div ref={outline} className="checker-outline" aria-hidden="true" style={lap?{gridTemplateColumns:'repeat('+cols+',1fr)',gridTemplateRows:'repeat('+rows+',1fr)'}:undefined}>{tiles.map(([x,y],i)=><span key={x+','+y} className={((x+y)%2?'checker-dark ':'')+'checker-'+checkerPhase(i,lap,progress)} style={{gridColumn:x+1,gridRow:y+1}}/>)}</div>;
}
const profileRole='Software engineer',profileLocation='Idaho, USA';
const profileHeadline=profileRole+' · '+profileLocation;
const profileKeywords=[profileHeadline,'web-developer','game-developer','software-design','ui-design','ai-automation','collaborator'];
function PreviewIcon({variant}){
 if(variant==='arcade')return <ControllerIcon/>;
 return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/>{variant==='minimal'?<path d="M12 4v16M3 12h18"/>:<path d="M3 9h18M9 9v11m3-7 2 2-2 2m4 0h3"/>}</svg>;
}
const sitePreviews=[
 {mode:'minimal',name:'Minimalist',desc:'Editorial typography and a responsive checkerboard.'},
 {mode:'arcade',name:'Arcade',desc:'Pixel art, interactive games and playful animations.'},
 {mode:'studio',name:'Studio',desc:'A code-editor workspace with animated details.'}
];
function SitePreview({mode,onMode,children}){
 if(mode!=='minimal'){
  const view=sitePreviews.find(option=>option.mode===mode);
  return <section className="modern-feature site-preview site-preview-current"><p className="modern-kicker">Interactive portfolio</p><h2>{view.name} view</h2><p>{view.desc} Switch views in the navigation or footer.</p>{children}</section>;
 }
 return <section className="modern-feature site-preview">{mode==="minimal"&&<CheckerOutline/>}<p className="modern-kicker">Interactive portfolio</p><h2>Explore the site</h2><p>Three designs, the same work. Try each to see how I approach different interfaces.</p><div className="site-preview-options" role="group" aria-label="Preview a site design">{sitePreviews.map(option=><button key={option.mode} type="button" aria-pressed={mode===option.mode} className="site-preview-option" onClick={()=>onMode(option.mode)}><PreviewIcon variant={option.mode}/><span><strong>{option.name}</strong><small>{option.desc}</small></span><span className="site-preview-arrow" aria-hidden="true">{mode===option.mode?'✓':'↗'}</span></button>)}</div></section>;
}
function UmbrellaIcon(){return <svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square"><path d="M3 16h26C28 7 23 3 16 3S4 7 3 16Z" fill="currentColor"/><path d="M16 16v10c0 5 8 5 8 0"/><path d="M16 1v2"/></svg>;}
function ActionGlyph({type}){
 const common={viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.7,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true};
 return type==='download'?<svg {...common}><path d="M12 3v12m-4-4 4 4 4-4M5 15v5h14v-5"/></svg>:<svg {...common}><path d="M11 5H5v14h14v-6M14 5h5v5m0-5-8 8"/></svg>;
}
function PortfolioLinkedIn({className='modern-secondary portfolio-action'}){
 return <a className={className+' portfolio-linkedin'} href={linkedin} target="_blank" rel="noreferrer"><ContactIcon kind="linkedin"/><span>LinkedIn</span></a>;
}
function BackgroundPicker({reward,onSelect}){
 return <div className="arcade-backdrop-picker">
  <span>Unlocked backdrops</span>
  <div role="group" aria-label="Arcade backdrop">
   <button type="button" aria-pressed={reward.scene==='forest'} onClick={()=>onSelect('forest')}>Forest</button>
   <button type="button" aria-pressed={reward.scene==='lake'} onClick={()=>onSelect('lake')}>Alpine Lake</button>
  </div>
  {umbrellaDucklings(reward.wins)>0&&<small>Umbrella ducklings: {umbrellaDucklings(reward.wins)}</small>}
 </div>;
}
function HeroHeadline({mode}){
 const [animate,setAnimate]=useState(()=>!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const sync=()=>setAnimate(!motion.matches);
  motion.addEventListener('change',sync);
  return()=>motion.removeEventListener('change',sync);
 },[]);
 return <>
  <p className="hero-headline"><span className="hero-headline-reveal"><strong>{profileRole}</strong>{' '}<span className="hero-headline-location">· {profileLocation}</span></span></p>
  {mode==='arcade'&&animate&&<div className="arcade-type-slot" aria-hidden="true"><TypeAnimation className="arcade-type" sequence={[1550,'Web Developer',1600,'Game Developer',1600,'Software Design',1600,'Collaborator',1600]} repeat={Infinity}/></div>}
  {mode==='studio'&&<div className="studio-code-line" aria-hidden="true"><span>export default</span> <b>function</b> Profile() <i>{'{'}</i></div>}
 </>;
}
function Home({mode,launch,onMode,dark}){
 const page=React.useRef(null),rainTrigger=React.useRef(null),[journey,setJourney]=useState(false),[happy,setHappy]=useState(false),[reward,setReward]=useState(()=>{try{return readDuckRewards(window.localStorage.getItem(duckRewardsKey),window.localStorage.getItem(forestUnlockKey)==='1');}catch{return readDuckRewards(null,false);}}),[forestReveal,setForestReveal]=useState(false),[forestFlight,setForestFlight]=useState(0),[journeyRun,setJourneyRun]=useState(0),[replayDucklings,setReplayDucklings]=useState(1);
 const [confirmReset,setConfirmReset]=useState(false);
 const resetButton=React.useRef(null);
 const cancelReset=()=>{setConfirmReset(false);resetButton.current?.focus();};
 const resetJourney=()=>{
  let cleared=readDuckRewards(null,false);
  try{cleared=clearDuckRewards(window.localStorage);}catch{}
  setReward(cleared);setJourney(false);setHappy(false);
  setForestReveal(false);setForestFlight(0);setJourneyRun(0);setReplayDucklings(1);
  setConfirmReset(false);rainTrigger.current?.focus();
 };
 const forest=reward.wins>0;
 const activeBackdrop=journey&&journeyRun>0&&reward.wins===1?'lake':reward.scene;
 const weatherStop=stopWeatherLabel(activeBackdrop);
 const rewardMessage=reward.wins===1?'Forest unlocked!':reward.wins===2?'Alpine Lake unlocked!':'An umbrella duckling joined the flock.';
 React.useEffect(()=>{if(reward.wins>0){try{window.localStorage.setItem(duckRewardsKey,JSON.stringify(reward));}catch{}}},[reward]);
 const replayJourney=()=>{setReplayDucklings(1+umbrellaDucklings(reward.wins));setHappy(false);setJourney(true);setJourneyRun(n=>n+1);};
 const toggleJourney=()=>{if(happy||(!journey&&forest))replayJourney();else setJourney(v=>!v);};
 const showReplay=happy||(!journey&&forest);
 const welcomeHome=()=>{setHappy(true);setForestFlight(n=>n+1);if(reward.wins<2)setForestReveal(true);setReward(winDuckAdventure);};
 useEffect(()=>{if(mode!=='arcade'){setJourney(false);setHappy(false);setConfirmReset(false);}},[mode]);
 return <main ref={page} className={"modern-main modern-home"+(mode==="arcade"&&journey?" journey-active":"")}>{mode==='arcade'&&forest&&<ArcadeForest key={activeBackdrop} celebrate={forestReveal} flight={forestFlight} raining={journey&&!happy} dark={dark} backdrop={activeBackdrop} umbrellaCount={umbrellaDucklings(reward.wins)}/>}<section className="modern-hero"><h1>Jacob<br/>Briggs<span className="modern-dot">.</span></h1><HeroHeadline key={mode} mode={mode}/><p className="modern-intro">I build practical software for people, from web applications and automation to interactive experiences.</p><div className="modern-actions home-resume-actions" role="group" aria-label="Résumé and LinkedIn"><a className="modern-secondary portfolio-action home-action-view" href={resume} target="_blank" rel="noreferrer"><ActionGlyph type="open"/><span>View {mode==="minimal"?"résumé":"resume"}</span></a><a className="modern-secondary portfolio-action" href={resume} download="Jacob-Briggs-Resume.pdf" aria-label={mode==="minimal"?"Download résumé PDF":"Download resume PDF"}><ActionGlyph type="download"/><span>Download PDF</span></a><PortfolioLinkedIn/></div>{mode==='arcade'&&<button ref={rainTrigger} type="button" className={"rain-trigger"+(journey?" rain-on":"")} aria-pressed={journey&&!happy} aria-label={showReplay?"Replay duckling adventure":journey?weatherStop:"Learn more: help the duckling"} onClick={()=>{setConfirmReset(false);toggleJourney();}}><UmbrellaIcon/><span>{showReplay?"Replay":journey?weatherStop:"Learn more"}</span></button>}{mode==='arcade'&&forest&&<div className="duck-reset"><button ref={resetButton} type="button" className="duck-reset-link" aria-expanded={confirmReset} aria-controls={confirmReset?'duck-reset-confirm':undefined} onClick={()=>setConfirmReset(v=>!v)}>Reset game</button>{confirmReset&&<div className="duck-reset-confirm" id="duck-reset-confirm" role="group" aria-labelledby="duck-reset-text" onKeyDown={e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();cancelReset();}}}><p id="duck-reset-text">Start from scratch? This clears your unlocked backdrops and umbrella ducklings on this browser.</p><button type="button" onClick={cancelReset}>Keep progress</button><button type="button" onClick={resetJourney}>Reset duckling progress</button></div>}</div>}</section><aside className="modern-aside selected-work"><p className="modern-kicker">Portfolio</p><h2>Selected work</h2><p>Explore projects in web development, automation, research and game design.</p><ul><li><strong>Código Sión</strong><span>Digital research platform</span></li><li><strong>Sneeke</strong><span>HackUSU award-winning maze game</span></li><li><strong>Computing Society</strong><span>Web application</span></li></ul><Link className="modern-primary" to="/portfolio">View projects ↗</Link></aside><section className="modern-about"><h2>About</h2><p>I earned my B.S. in Software Engineering at BYU–Idaho in 2024 and mentored approximately 90 students in web development and programming. I enjoy thoughtful interfaces, reliable systems, and making technology useful. My two years of Spanish-speaking volunteer service strengthened my ability to communicate across cultures.</p></section><SitePreview mode={mode} onMode={onMode}>{mode==='arcade'&&reward.wins>=2&&<BackgroundPicker reward={reward} onSelect={scene=>setReward(value=>selectDuckBackdrop(value,scene))}/>}</SitePreview>{mode==="arcade"&&journey&&<DuckJourney key={journeyRun} replay={journeyRun>0} pair={journeyRun>0} ducklings={replayDucklings} backdrop={activeBackdrop} rewardMessage={rewardMessage} dark={dark} trigger={rainTrigger} page={page} list={page} onHappy={welcomeHome} onReplay={replayJourney} onDismiss={()=>{setJourney(false);setHappy(false);}}/>}</main>;}
function DashboardPreview(){
 const [selected,setSelected]=useState(null),[hovered,setHovered]=useState(false),[dialogTheme,setDialogTheme]=useState('light');
 const dialog=React.useRef(null);
 const theme=selected||(hovered?'dark':'light');
 const asset=t=>'/portfolio-media/d9-dashboard-'+t+'.webp';
 return <div className="dashboard-project-preview">
   <button type="button" className="project-card-media project-card-link dashboard-image-swap" data-preview-theme={theme}
     onPointerEnter={e=>{if(e.pointerType==='mouse'&&window.matchMedia('(hover: hover)').matches)setHovered(true);}}
     onPointerLeave={()=>setHovered(false)}
     onClick={()=>{setDialogTheme(theme);dialog.current?.showModal();}} aria-label={'Enlarge '+theme+' dashboard preview'}>
     {['light','dark'].map(t=><img className="project-card-image" key={t} data-theme={t} src={asset(t)} alt="" aria-hidden="true" loading="lazy" decoding="async"/>)}
     <span className="project-card-hover">Enlarge preview ↗</span>
   </button>
   <div className="dashboard-preview-controls" role="group" aria-label="Dashboard preview theme">
     {['light','dark'].map(t=><button type="button" key={t} aria-pressed={theme===t} onClick={()=>setSelected(t)}>{t==='light'?'Light':'Dark'}</button>)}
   </div>
   <dialog ref={dialog} className="project-video-dialog dashboard-preview-dialog" aria-label="D1/D9 dashboard preview" onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close();}}>
     <div className="project-video-heading"><div><h2>D1/D9 dashboard</h2><p>Original dashboard layout. Chart values and area names are samples.</p></div><button type="button" aria-label="Close dashboard preview" onClick={()=>dialog.current?.close()}>×</button></div>
     <img src={asset(dialogTheme)} alt={'Six dashboard charts in '+dialogTheme+' mode, with sample data'}/>
   </dialog>
 </div>;
}
function ProjectMedia({project:p,onClip}){
 const [failed,setFailed]=useState(false);
 const image=p.preview?projectPreviews[p.preview]:p.image;
 const play=p.game===true;
 const target=p.live||p.code;
 const label=play?'Play Sneeke':p.video||p.live?p.previewLabel:p.code?(p.repoOnly?'View GitHub repository':p.preview==='noteo'?'View MIDI demo source':'View GitHub source'):p.privateSource?'Private repository':p.preview?'Project preview':'No public preview';
 const contents=<>{image&&!failed?<img className={'project-card-image'+(p.art==='brick'?' project-brick-image':'')} src={image} alt={p.imageAlt||(p.preview==='noteo'?'MIDI piano keyboard demo':p.preview==='sneeke'?'Sneeke browser adaptation':p.name+' project preview')} loading="lazy" decoding="async" onError={()=>setFailed(true)}/>:p.art==='style'?<div className="project-style-art"><strong>Style Stage</strong><span>CSS / Sass</span><div><i/><i/><i/></div></div>:<div className="project-card-placeholder"><img src={logo} alt="" aria-hidden="true"/><span>{p.video||p.live?'Demo available':p.code?'Source available':'Preview not available'}</span></div>}<span className="project-card-hover">{label}{(target||play)&&' ↗'}</span></>;
 const className='project-card-media'+(target||play||p.video?' project-card-link':'');
 if(p.video)return <button type="button" className={className+' project-video-media'} onClick={()=>onClip(p)} aria-label={p.name+': '+p.previewLabel}>{contents}<span className="project-video-play" aria-hidden="true">▶</span></button>;
 if(play)return <Link className={className} to={sneekePreviewUrl} aria-label="Sneeke: play browser preview">{contents}</Link>;
 if(target)return <a className={className} href={target} target="_blank" rel="noreferrer" aria-label={p.name+': '+(p.live||p.repoOnly?label:'view source')}>{contents}</a>;
 return <div className={className}>{contents}</div>;
}
function VideoClip({project,onClose}){
 const dialog=React.useRef(null);
 useEffect(()=>{dialog.current?.showModal();},[]);
 return <dialog ref={dialog} className="project-video-dialog" aria-labelledby="project-video-title" onClose={onClose} onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close();}}><div className="project-video-heading"><div><h2 id="project-video-title">{project.name}</h2><p>Gameplay demo · 1:00–2:12</p></div><button type="button" aria-label="Close gameplay clip" onClick={()=>dialog.current.close()}>×</button></div><iframe title={project.name+' gameplay, 1:00 to 2:12'} src={'https://www.youtube-nocookie.com/embed/'+project.video+'?start=60&end=132&autoplay=1&rel=0'} allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen/><a href={'https://www.youtube.com/watch?v='+project.video+'&t=60s'} target="_blank" rel="noreferrer">Watch original video from 1:00 on YouTube ↗</a></dialog>;
}
function Projects(){
 const list=React.useRef(null),[clip,setClip]=useState(null);
 useEffect(()=>{
  if(!list.current||window.matchMedia('(prefers-reduced-motion: reduce)').matches||!window.IntersectionObserver)return;
  const items=[...list.current.querySelectorAll('article')];items.forEach(el=>el.classList.add('reveal-pending'));
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('reveal-visible');observer.unobserve(entry.target);}}),{threshold:.12});
  items.forEach(el=>observer.observe(el));return()=>{observer.disconnect();items.forEach(el=>el.classList.remove('reveal-pending'));};
 },[]);
 return <main className="modern-main modern-page"><h1>Selected work<span className="modern-dot">.</span></h1><p className="modern-intro">Projects spanning web development, automation, research and games.</p><section ref={list} className="modern-projects" aria-label="Project portfolio">{projectList.map((p,i)=><article key={p.name} style={{"--card-delay":(i%3)*90+"ms"}}>{p.dashboard?<DashboardPreview/>:p.art==='temples-json'?<figure className="project-card-media project-json-preview"><figcaption>temples.json · excerpt</figcaption><pre><code>{JSON.stringify(templeSample,null,2)}</code></pre></figure>:<ProjectMedia project={p} onClip={setClip}/>}<div className="project-card-main"><p className="modern-kicker">{p.type}</p><h2>{p.name}</h2><p>{p.desc}</p></div><div className="modern-project-links">{p.privateSource&&<span className="project-private-source">Private repository</span>}{p.video&&<button type="button" onClick={()=>setClip(p)}>Play 1:00–2:12 ↗</button>}{p.live&&<a href={p.live} target="_blank" rel="noreferrer">{p.previewLabel} ↗</a>}{p.game&&<Link to={sneekePreviewUrl}>Play Sneeke ↗</Link>}{p.code&&<a className="project-github" href={p.code} target="_blank" rel="noreferrer" aria-label={(p.repoOnly?'GitHub repository for ':'GitHub source for ')+p.name} title={p.repoOnly?'GitHub repository':'GitHub source'}><ContactIcon kind="github"/></a>}</div></article>)}</section>{clip&&<VideoClip project={clip} onClose={()=>setClip(null)}/>}</main>;
}
function Resume({mode}){return <main className="modern-main modern-page modern-resume-page"><h1>{mode==="minimal"?"Résumé":"Resume"}<span className="modern-dot">.</span></h1><div className="modern-actions"><a className="modern-primary portfolio-action" href={resume} download="Jacob-Briggs-Resume.pdf"><ActionGlyph type="download"/><span>Download PDF</span></a><a className="modern-secondary portfolio-action" href={resume} target="_blank" rel="noreferrer"><ActionGlyph type="open"/><span>Open PDF</span></a><PortfolioLinkedIn/></div><section className="modern-resume"><div><h2>Experience</h2><h3>BYU–Idaho</h3><p>Student Mentor, Teaching Assistant & Web Development Tutor · Apr 2023 – Aug 2024</p><p>Mentored approximately 90 students, developed course resources, and taught JavaScript, React, APIs and graphic design. Vice President, Web Development Society.</p><h3>Full-Time Missionary</h3><p>Volunteer service · Dallas, Texas · Sep 2024 – Sep 2026</p><h2>Education</h2><h3>B.S. Software Engineering</h3><p>Brigham Young University–Idaho · 2022–July 2024</p><p>Software Design & Web Full-Stack certificates · GPA 3.7.</p></div><aside><h2>Technical skills</h2><ul>{skills.map(s=><li key={s}>{s}</li>)}</ul><p><strong>Spanish:</strong> Advanced proficiency</p><h2>Recognition</h2><p>1st place, HackUSU beginner video game design (2023)</p><p>Led the BPA website design team: second in Idaho and sixth nationally (2023)</p></aside></section>{mode==='arcade'&&<ResumePlay/>}</main>;}
function SnakeIcon(){return <svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="square" strokeLinejoin="miter"><path d="M5 25h15V17H8V7h16"/><rect x="23" y="4" width="6" height="6" fill="currentColor" stroke="none"/><rect x="26" y="5" width="1.5" height="1.5" fill="var(--surface)" stroke="none"/></svg>;}
function ContactIcon({kind}){
 const common={viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.7,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true};
 if(kind==='email')return <svg {...common}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>;
 if(kind==='linkedin')return <svg {...common} fill="currentColor" stroke="none"><path d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm2.1 6.5v8h2.5v-8H7.1Zm1.25-4.2a1.45 1.45 0 1 0 0 2.9 1.45 1.45 0 0 0 0-2.9ZM12 9.5v8h2.5v-4.2c0-1.6 2-1.8 2-.1v4.3H19v-5c0-3.2-3.15-3.95-4.5-2.05V9.5H12Z" fillRule="evenodd"/></svg>;
 return <svg {...common}><path d="M9 19c-4 .8-4-2-6-2.5m12 5v-3.3c0-1 .1-1.5-.5-2.1 3.2-.35 6.5-1.6 6.5-7A5.5 5.5 0 0 0 19.5 5a5 5 0 0 0-.2-4S18.1.6 15 2.5a12 12 0 0 0-6 0C5.9.6 4.7 1 4.7 1a5 5 0 0 0-.2 4A5.5 5.5 0 0 0 3 9.1c0 5.3 3.3 6.6 6.5 7-.5.5-.6 1.1-.5 2.1v3.3"/></svg>;
}
function ContactLinks(){return <nav className="contact-links" aria-label="Other ways to connect"><a href={email} title="Open your email app"><ContactIcon kind="email"/><span>Email</span></a>{linkedin&&<PortfolioLinkedIn className="contact-profile-link"/>}<a href={github} target="_blank" rel="noreferrer"><ContactIcon kind="github"/><span>GitHub</span></a></nav>;}
function Contact({launch,mode}){
 const [status,setStatus]=useState('idle');
 return <main className="modern-main modern-page modern-contact-page"><h1>Let's connect<span className="modern-dot">.</span></h1><p className="modern-intro">I'm open to software development, automation and technical collaboration.</p><section className={"modern-contact"+(mode!=="arcade"?" contact-quiet":"")}><div>{mode==='studio'&&<div className="studio-contact-chrome" aria-hidden="true"><span>{'{ }'}</span> contact.tsx</div>}<h2>Get in touch</h2><ContactForm mode={mode} onStatusChange={setStatus} onSent={()=>{if(mode==='arcade')launch(true);}}/><ContactLinks/></div>{mode==="arcade"&&<article className="contact-game"><div className="contact-game-screen"><SnakeIcon/><h2>Take a game break.</h2><p>Play Sneeke, my HackUSU award-winning maze game, adapted for the web.</p><button className="modern-primary snake-launch" type="button" disabled={status==='sending'} onClick={()=>launch(false)} aria-label="Launch Sneeke"><SnakeIcon/> Launch Sneeke ↗</button></div>{mode==='arcade'&&<div className="crt-controls" aria-hidden="true"><span className="crt-led"/><span className="crt-speaker"/><span className="crt-dial"/></div>}</article>}</section></main>;
}
const studioFiles=[
 {path:'/',file:'profile.tsx',kind:'TSX',label:'Profile'},
 {path:'/portfolio',file:'projects.tsx',kind:'TSX',label:'Projects'},
 {path:'/resume',file:'resume.md',kind:'MD',label:'Resume'},
 {path:'/contact',file:'contact.tsx',kind:'TSX',label:'Contact'}
];
function StudioProfilePath(){
 const [stage,setStage]=useState(0),[keyword,setKeyword]=useState(0);
 useEffect(()=>{
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  if(motion.matches){setStage(2);return;}
  const about=setTimeout(()=>setStage(1),2200);
  let interval;
  const keywords=setTimeout(()=>{setStage(2);interval=setInterval(()=>setKeyword(k=>(k+1)%profileKeywords.length),2800);},3500);
  return()=>{clearTimeout(about);clearTimeout(keywords);clearInterval(interval);};
 },[]);
 return <><span>portfolio</span><span aria-hidden="true">/</span><span>profile.tsx</span>{stage>=1&&<><span aria-hidden="true">/</span><span className="studio-path-about">about</span></>}{stage>=2&&<><span aria-hidden="true">/</span><span className="studio-path-keyword" key={keyword} aria-hidden="true">{profileKeywords[keyword]}</span></>}</>;
}
function StudioWorkspace({children,dark}){
 const {pathname}=useLocation();
 const active=studioFiles.find(f=>f.path===pathname);
 const [expanded,setExpanded]=useState(true);
 return <div className={'studio-workbench'+(!expanded?' explorer-closed':'')}>
  <aside className="studio-explorer" aria-label="Portfolio file explorer">
   <button type="button" className="studio-explorer-toggle" aria-expanded={expanded} onClick={()=>setExpanded(v=>!v)}><span aria-hidden="true">{expanded?'▾':'▸'}</span> Explorer</button>
   {expanded&&<div className="studio-tree"><p>jacob-briggs</p>{studioFiles.map(f=><NavLink key={f.path} end to={f.path}><span className={'file-type '+f.kind.toLowerCase()} aria-hidden="true">{f.kind}</span><span>{f.file}</span><span className="studio-tree-dot" aria-hidden="true"/></NavLink>)}</div>}
  </aside>
  <section className="studio-editor" aria-label="Portfolio editor">
   <div className="studio-editor-bar"><nav aria-label="Editor tabs">{studioFiles.map(f=><NavLink end key={f.path} to={f.path}><span className={'file-type '+f.kind.toLowerCase()} aria-hidden="true">{f.kind}</span>{f.file}</NavLink>)}</nav></div>
   <div className="studio-breadcrumb">{pathname==="/"?<StudioProfilePath/>:<><span>portfolio</span><span aria-hidden="true">/</span><span>{active?.file||'not-found'}</span></>}<span className="studio-cursor" aria-hidden="true"/></div>
   <div className="studio-editor-content" key={pathname}>{children}</div>
   <div className="studio-status"><span><i aria-hidden="true"/> {active?.label||'Page'} open</span><span>{dark?'Night':'Day'} theme</span><a href={github} target="_blank" rel="noreferrer">GitHub ↗</a></div>
  </section>
 </div>;
}
function ViewModeButtons({mode,onMode,footer=false}){
 return <div className={'view-mode-buttons'+(footer?' footer-view-buttons':'')} role="group" aria-label="Site design">
  {sitePreviews.map(option=><button type="button" key={option.mode} aria-label={footer?option.name+' view':option.mode==='minimal'?'Basic theme':option.name+' theme'} aria-pressed={mode===option.mode} title={option.name} onClick={()=>onMode(option.mode)}>
   <PreviewIcon variant={option.mode}/>{footer&&<span>{option.name}</span>}
  </button>)}
 </div>;
}
export default function Modern({dark,mode,onTheme,onMode}) {
 const [playing,setPlaying]=useState(null);const logoClicks=React.useRef({count:0,time:0});const secret=e=>{if(mode==='arcade')return;const now=Date.now();const n=logoClicks.current;logoClicks.current={count:now-n.time<1100?n.count+1:1,time:now};if(logoClicks.current.count>=3){e.preventDefault();logoClicks.current.count=0;setPlaying({thanks:false});}};const launch=(thanks=false)=>setPlaying({thanks:thanks===true});const location=useLocation(),navigate=useNavigate(),{pathname}=location;
 const preview=isSneekePreview(location);
 const closeGame=()=>{setPlaying(null);if(preview)navigate(withoutSneeke(location),{replace:true});};
 useEffect(()=>setPlaying(null),[pathname]);
 const page=<Routes><Route path="/" element={<Home mode={mode} launch={launch} onMode={onMode} dark={dark}/>}/><Route path="/portfolio" element={<Projects/>}/><Route path="/resume" element={<Resume mode={mode}/>}/><Route path="/contact" element={<Contact launch={launch} mode={mode}/>}/><Route path="*" element={<main className="modern-main modern-page"><h1>Page not found.</h1><Link to="/">Back home</Link></main>}/></Routes>;
 return <div className={'modern-shell style-'+mode+(dark?' modern-dark':'')}>
  <header className="modern-nav"><Link to="/" className="modern-brand" onClick={secret} aria-label="Jacob Briggs home"><img className="jb-logo" src={logo} alt=""/></Link><nav aria-label="Main navigation"><NavLink to="/portfolio">Projects</NavLink><NavLink to="/resume">{mode==="minimal"?"Résumé":"Resume"}</NavLink><NavLink to="/contact">Contact</NavLink></nav><div className="modern-toggles"><button className="theme-switch" type="button" role="switch" aria-label="Night mode" aria-checked={dark} title={dark?"Switch to day mode":"Switch to night mode"} onClick={onTheme}><span className="theme-switch-day"><SunMoon dark={true}/></span><span className="theme-switch-night"><SunMoon dark={false}/></span><span className="theme-switch-thumb" aria-hidden="true"/></button><ViewModeButtons mode={mode} onMode={onMode}/></div></header>
  {mode==='studio'?<StudioWorkspace dark={dark}>{page}</StudioWorkspace>:page}
  <footer className="modern-footer"><Link className="footer-logo" to="/" aria-label="Jacob Briggs home"><img className="jb-logo" src={logo} alt=""/> <span>Jacob Briggs</span></Link>{mode!=='minimal'&&<div className="footer-design-options"><span className="footer-design-label">Site style</span><ViewModeButtons mode={mode} onMode={onMode} footer/></div>}<nav className="portfolio-social-links" aria-label="Professional profiles"><PortfolioLinkedIn className="footer-link"/><a className="footer-link" href={github} target="_blank" rel="noreferrer"><ContactIcon kind="github"/><span>GitHub</span></a></nav></footer>
  {(preview||playing)&&<Suspense fallback={<div role="status">Loading Sneeke…</div>}><Sneeke arcade={preview||mode==='arcade'} thanks={playing?.thanks??false} onClose={closeGame}/></Suspense>}
 </div>;
}






