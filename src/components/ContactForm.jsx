import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import emailjs from 'emailjs-com';
import QuillReceipt from './QuillReceipt';

function ThankYou({mode}){
 if(mode==='studio')return <div className="terminal-receipt" role="status"><p><span className="terminal-ok">[OK]</span> Message dispatched.</p><p>&gt; Thank you for reaching out!</p><p className="terminal-prompt">jacob@portfolio:~$ <i aria-hidden="true"/></p></div>;
 if(mode==='arcade')return <div className="arcade-receipt" role="status"><strong>THANK YOU!</strong><p>Message successfully sent.</p></div>;
 return null;
}

export default function ContactForm({mode='minimal',onStatusChange,onSent}){
 const [name,setName]=useState(''),[email,setEmail]=useState(''),[message,setMessage]=useState(''),[status,setStatus]=useState('idle');
 const nameInput=useRef(null),refocusName=useRef(false);
 const pending=useRef(false),mounted=useRef(true),afterSend=useRef(onSent),statusCallback=useRef(onStatusChange);
 afterSend.current=onSent;statusCallback.current=onStatusChange;
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
 useLayoutEffect(()=>{
  if(status==='idle'&&refocusName.current){refocusName.current=false;nameInput.current?.focus();}
 },[status]);
 function updateStatus(next){if(mounted.current){setStatus(next);statusCallback.current?.(next);}}
 async function send(e){
  e.preventDefault();if(pending.current)return;pending.current=true;updateStatus('sending');
  try{
   await emailjs.send('service_ngdq8ip','template_etzkr3j',{to_name:'Jacob Briggs',from_name:name,email,message},'a873oImiRmtnwL9lK');
   if(mounted.current){
    setName('');setEmail('');setMessage('');updateStatus('sent');afterSend.current?.();
   }
  }catch{updateStatus('error');}
  finally{pending.current=false;}
 }
 if(status==='sent'&&mode==='minimal'){
  return <QuillReceipt onRestart={()=>{refocusName.current=true;updateStatus('idle');}}/>;
 }
 return <form className="shared-contact-form" onSubmit={send}>
  <label>Name<input ref={nameInput} name="name" autoComplete="name" required value={name} onChange={e=>setName(e.target.value)}/></label>
  <label>Email<input name="email" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
  <label>Message<textarea name="message" rows={5} required value={message} onChange={e=>setMessage(e.target.value)}/></label>
  <button className="modern-primary" type="submit" disabled={status==='sending'}>{status==='sending'?'Sending…':'Send message ↗'}</button>
  {status==='sent'&&<ThankYou mode={mode}/>}
  {status==='error'&&<p role="alert">Message could not be sent. Please use the email link below or try again.</p>}
 </form>;
}

