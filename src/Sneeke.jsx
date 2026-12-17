import React,{useEffect,useRef,useState} from 'react';
import {SIZE,start,advance,steerDirection} from './sneekeEngine.mjs';

export function Sneeke({onClose,thanks=false,arcade=false}) {
  const [game,setGame]=useState(()=>start()), next=useRef('right'), board=useRef(null), dialog=useRef(null);
  const gesture=useRef(null);
  const [padDirection,setPadDirection]=useState(null),[stick,setStick]=useState({x:0,y:0});
  const [best,setBest]=useState(()=>{try{return Number(localStorage.getItem('sneeke-best'))||0;}catch{return 0;}});
  useEffect(()=>{const element=dialog.current;element.showModal();board.current?.focus({preventScroll:true});return()=>{if(element.open)element.close();};},[]);
  useEffect(()=>{if(game.total>best){setBest(game.total);try{localStorage.setItem('sneeke-best',String(game.total));}catch{}}},[game.total,best]);
  useEffect(()=>{if(game.status!=='playing')return;const t=setInterval(()=>setGame(g=>advance(g,next.current)),Math.max(100,440-game.level*30-game.score*18));return()=>clearInterval(t);},[game.status,game.level,game.score]);
  useEffect(()=>{if(game.status==='ready')next.current='right';},[game.status,game.level]);
  const toggle=()=>{setGame(g=>{if(g.status==='over'){next.current='right';return {...start(),status:'playing'};}return {...g,status:g.status==='playing'?'paused':'playing'};});};
  function turn(dir){next.current=dir;if(game.status==='ready')setGame(g=>({...g,status:'playing'}));}
  const reset=()=>{next.current='right';setGame(start());};
  const actionLabel=game.status==='playing'?'Pause':game.status==='paused'?'Resume':game.status==='over'?'Restart':'Play';
  const moveController=(e,control)=>{
    const g=gesture.current;if(!g||g.id!==e.pointerId||g.control!==control)return;
    const r=e.currentTarget.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2);
    const dir=steerDirection(x,y);
    if(control==='stick'){const length=Math.max(1,Math.hypot(x,y));setStick({x:x/length,y:y/length});}
    else setPadDirection(dir);
    if(dir&&dir!==g.dir){g.dir=dir;turn(dir);}
  };
  const startController=(e,control)=>{
    if(gesture.current||e.button!==0)return;
    e.preventDefault();gesture.current={id:e.pointerId,control,dir:null};e.currentTarget.setPointerCapture(e.pointerId);moveController(e,control);
  };
  const endController=e=>{
    if(gesture.current?.id!==e.pointerId)return;
    gesture.current=null;setPadDirection(null);setStick({x:0,y:0});
  };
  const controllerEvents=control=>({onPointerDown:e=>startController(e,control),onPointerMove:e=>moveController(e,control),onPointerUp:endController,onPointerCancel:endController,onLostPointerCapture:endController});
  const directionButton=(dir,arrow)=><button key={dir} className={'dpad-'+dir} type="button" aria-label={'Move '+dir} onClick={e=>{if(e.detail===0)turn(dir);}}>{arrow}</button>;
  const keyDown=e=>{
    const d={arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right',w:'up',a:'left',s:'down',d:'right'}[e.key.toLowerCase()];
    if(d){e.preventDefault();e.stopPropagation();turn(d);}
    else if(e.code==='Space'&&!(e.target instanceof HTMLButtonElement)){e.preventDefault();e.stopPropagation();if(!e.repeat)toggle();}
  };
  const currentKeyHandler=useRef(keyDown);currentKeyHandler.current=keyDown;
  useEffect(()=>{const handler=e=>{if(dialog.current?.open)currentKeyHandler.current(e);};window.addEventListener('keydown',handler,true);return()=>window.removeEventListener('keydown',handler,true);},[]);
  const tapCell=(x,y)=>{if(game.status!=='playing')return;const [hx,hy]=game.body[0];const dir=steerDirection(x-hx,y-hy,0.5);if(dir)turn(dir);};
  const occupied=new Set(game.body.map(([x,y])=>y*SIZE+x));
  return <dialog ref={dialog} className={'sneeke-dialog'+(arcade?' sneeke-console':'')} onCancel={e=>{e.preventDefault();onClose();}} aria-labelledby="sneeke-title">
    <header className="sneeke-head"><div><h2 id="sneeke-title">Sneeke</h2><p>Maze arcade · HackUSU 2023</p></div><button type="button" className="game-close" onClick={onClose} aria-label="Close game">×</button></header>
    {thanks&&<div className="sneeke-thanks" role="status"><strong>Thank you!</strong> Your message was sent. Enjoy a game while you wait.</div>}
    <div className="game-screen"><div className="game-stats"><b>Score {game.total}</b><b>Level {game.level}</b><b>Best {best}</b></div>
    <div className="game-board" role="application" tabIndex={0} ref={board} aria-label="Sneeke game board; arrow keys or WASD to steer, space to pause">
      {game.grid.flatMap((row,y)=>row.map((open,x)=>{const i=y*SIZE+x;const head=game.body[0][0]===x&&game.body[0][1]===y;const fruit=game.fruit?.[0]===x&&game.fruit?.[1]===y;return <div key={i} onClick={()=>tapCell(x,y)} className={head?'game-head':occupied.has(i)?'game-snake':fruit?'game-fruit':open?'game-floor':'game-wall'}/>;}))}
      {game.status!=='playing'&&<div className="game-overlay"><strong>{game.status==='over'?'Game over':game.status==='paused'?'Paused':game.level>1?'Level '+game.level:'Ready to play?'}</strong><button onClick={()=>{toggle();board.current.focus();}}>{game.status==='over'?'Play again':game.status==='paused'?'Resume':'Start'}</button></div>}
    </div></div>
    {arcade?<div className="console-controller">
   <div className="console-dpad" data-active-direction={padDirection||undefined} role="group" aria-label="Directional pad; tap or drag to steer" {...controllerEvents('pad')}>{directionButton('up','↑')}{directionButton('left','←')}<span className="dpad-center" aria-hidden="true"/>{directionButton('right','→')}{directionButton('down','↓')}</div>
   <div className="console-actions" role="group" aria-label="Game actions"><div><button className="console-b" type="button" onClick={reset} aria-label="B — Reset game">B</button><span>Reset</span></div><div><button className="console-a" type="button" onClick={toggle} aria-label={'A — '+actionLabel}>A</button><span>{actionLabel}</span></div></div>
   <div className="console-thumbstick" role="group" tabIndex={0} aria-label="Analog thumbstick; drag or use arrow keys to steer" {...controllerEvents('stick')}><span aria-hidden="true" className="thumbstick-cap" style={{transform:`translate(${stick.x*17}px,${stick.y*17}px)`}}/></div><div className="console-speaker" aria-hidden="true"/>
  </div>:<div className="game-controls"><button aria-label="Move up" onClick={()=>turn('up')}>↑</button><div><button aria-label="Move left" onClick={()=>turn('left')}>←</button><button aria-label="Move down" onClick={()=>turn('down')}>↓</button><button aria-label="Move right" onClick={()=>turn('right')}>→</button></div><button onClick={()=>{toggle();board.current.focus();}}>{game.status==='playing'?'Pause':game.status==='over'?'Restart':'Play'}</button></div>}
    <p className="game-help">Stay on the dark corridors and collect fruit. {arcade?'Use the arrows, WASD, or drag either steering control.':'Use the arrows, WASD, or the on-screen controls.'} Early turns are buffered until a corridor opens. The maze changes each level.</p>
    <p className="game-credit">Browser adaptation of the original Python game by Jacob Briggs and Warren Hewlett. <a href="https://github.com/SecretDwarf/sneeke" target="_blank" rel="noreferrer">Original source ↗</a></p>
  </dialog>;
}

