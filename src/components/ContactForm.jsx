import React,{useEffect,useRef,useState} from 'react';
import emailjs from 'emailjs-com';

function ThankYou({mode}){
 if(mode==='studio')return <div className="terminal-receipt" role="status"><p><span className="terminal-ok">[OK]</span> Message dispatched.</p><p>&gt; Thank you for reaching out!</p><p className="terminal-prompt">jacob@portfolio:~$ <i aria-hidden="true"/></p></div>;
 if(mode==='arcade')return <div className="arcade-receipt" role="status"><strong>THANK YOU!</strong><p>Message successfully sent.</p></div>;
 return <div className="parchment-receipt" role="status"><div className="receipt-paper"><strong className="receipt-accessible">Thank you.</strong><svg className="quill-scene" viewBox="0 0 360 118" aria-hidden="true">
 <defs><clipPath id="quill-ink-reveal"><rect className="quill-ink-reveal" x="0" y="0" width="260" height="100"/></clipPath><linearGradient id="quill-feather" x1="0" x2="1" y1="0" y2="1"><stop stopColor="#fff9e9"/><stop offset="1" stopColor="#ab8451"/></linearGradient></defs>
 <text x="11" y="69" fill="#523e2c" fontSize="42" fontStyle="italic" fontFamily="'Brush Script MT','Segoe Script',cursive" clipPath="url(#quill-ink-reveal)">Thank you.</text>
 <g className="quill-inkwell"><ellipse cx="306" cy="91" rx="22" ry="5" fill="#5b442a" opacity=".2"/><path d="M294 60h24l8 21q0 10-20 10t-20-10Z" fill="#30444e" stroke="#26353b" strokeWidth="2"/><path d="M294 71l-4 11m26-13 5 12" stroke="#8199a1" strokeWidth="3" opacity=".75"/><ellipse cx="306" cy="60" rx="12" ry="5" fill="#1c292d" stroke="#758792" strokeWidth="2"/></g>
 <g className="quill-pen"><path d="M0 0Q7-22 16-36Q30-60 60-66Q58-45 43-30Q30-15 13-11Z" fill="url(#quill-feather)" stroke="#947447" strokeWidth="1"/><path d="M0 0Q20-30 52-58M13-19l-2-13M20-27l1-17M27-36l3-17M19-26l15-1M28-36l15-1M38-47l14-3" fill="none" stroke="#947447" strokeWidth="1.2" strokeLinecap="round"/><path d="M0 0l8-14 3 2Z" fill="#4c3520"/></g>
 </svg><p>Your message has been sent. I appreciate you reaching out.</p></div></div>;
}

export default function ContactForm({mode='minimal',onStatusChange,onSent}){
 const [name,setName]=useState(''),[email,setEmail]=useState(''),[message,setMessage]=useState(''),[status,setStatus]=useState('idle');
 const pending=useRef(false),mounted=useRef(true),afterSend=useRef(onSent),statusCallback=useRef(onStatusChange);
 afterSend.current=onSent;statusCallback.current=onStatusChange;
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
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
 return <form className="shared-contact-form" onSubmit={send}>
  <label>Name<input name="name" autoComplete="name" required value={name} onChange={e=>setName(e.target.value)}/></label>
  <label>Email<input name="email" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
  <label>Message<textarea name="message" rows={5} required value={message} onChange={e=>setMessage(e.target.value)}/></label>
  <button className="modern-primary" type="submit" disabled={status==='sending'}>{status==='sending'?'Sending…':'Send message ↗'}</button>
  {status==='sent'&&<ThankYou mode={mode}/>}
  {status==='error'&&<p role="alert">Message could not be sent. Please use the email link below or try again.</p>}
 </form>;
}

