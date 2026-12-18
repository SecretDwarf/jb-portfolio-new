import React,{useLayoutEffect,useState} from 'react';
import {BrowserRouter as Router,useLocation} from 'react-router-dom';
import Modern from './Modern';
import {toggleView} from './portfolioNavigation.mjs';

function read(key,fallback){try{return localStorage.getItem(key)??fallback;}catch{return fallback;}}
function write(key,value){try{localStorage.setItem(key,value);}catch{}}
function Site(){
 const [mode,setMode]=useState(()=>{if(new URLSearchParams(window.location.search).get('duck-preview')==='8')return 'arcade';const stored=read('jb-mode','minimal');return ['minimal','arcade','studio'].includes(stored)?stored:'minimal';});
 const [dark,setDark]=useState(()=>read('jb-theme',window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')==='dark');
 const {pathname}=useLocation();
 useLayoutEffect(()=>{window.scrollTo({top:0,left:0,behavior:'instant'});},[pathname,mode]);
 const theme=()=>setDark(d=>{write('jb-theme',d?'light':'dark');return !d;});
 const changeMode=next=>{const selected=toggleView(mode,next);if(selected!==mode){setMode(selected);write('jb-mode',selected);}};
 return <Modern dark={dark} mode={mode} onTheme={theme} onMode={changeMode}/>;
}
export default function App(){return <Router><Site/></Router>;}
