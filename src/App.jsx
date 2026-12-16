import React,{useEffect,useState,lazy,Suspense} from 'react';
import {BrowserRouter as Router,Routes,Route,useLocation} from 'react-router-dom';
import Modern,{ControllerIcon} from './Modern';
const Homepage=lazy(()=>import('./Home'));
const Resume=lazy(()=>import('./Resume'));
const Contact=lazy(()=>import('./Contact'));
const Portfolio=lazy(()=>import('./Portfolio'));
const NotFound=lazy(()=>import('./NotFound'));
const Sneeke=lazy(()=>import('./Sneeke').then(m=>({default:m.Sneeke})));
function read(key,fallback){try{return localStorage.getItem(key)??fallback;}catch{return fallback;}}
function write(key,value){try{localStorage.setItem(key,value);}catch{}}
function Site(){
 const [arcade,setArcade]=useState(()=>read('jb-mode','modern')==='arcade');
 const [dark,setDark]=useState(()=>read('jb-theme',window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')==='dark');
 const [playing,setPlaying]=useState(false);
 const {pathname}=useLocation();
 useEffect(()=>{window.scrollTo(0,0);setPlaying(false);},[pathname]);
 const theme=()=>setDark(d=>{write('jb-theme',d?'light':'dark');return !d;});
 const mode=()=>{setPlaying(false);setArcade(a=>{write('jb-mode',a?'modern':'arcade');return !a;});};
 if(!arcade)return <Modern dark={dark} onTheme={theme} onArcade={mode}/>;
 return <div className="retro-shell"><button className="retro-mode-toggle" aria-label="Return to minimalist mode" title="Return to minimalist mode" onClick={mode}><ControllerIcon/> Minimal</button>
 {pathname==='/contact'&&<button className="retro-game-launch" onClick={()=>setPlaying(true)}>Play Sneeke</button>}
 <Suspense fallback={<div className="retro-loading">Loading arcade…</div>}><Routes><Route path="/" element={<Homepage/>}/><Route path="/resume" element={<Resume/>}/><Route path="/portfolio" element={<Portfolio/>}/><Route path="/contact" element={<Contact/>}/><Route path="*" element={<NotFound/>}/></Routes>{playing&&<Sneeke onClose={()=>setPlaying(false)}/>}</Suspense></div>;
}
export default function App(){return <Router><Site/></Router>;}
