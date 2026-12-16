import React,{useState} from 'react';
import emailjs from 'emailjs-com';

export default function ContactForm(){
 const [name,setName]=useState(''),[email,setEmail]=useState(''),[message,setMessage]=useState(''),[status,setStatus]=useState('idle');
 async function send(e){
  e.preventDefault();if(status==='sending')return;setStatus('sending');
  try{
   await emailjs.send('service_ngdq8ip','template_etzkr3j',{to_name:'Jacob Briggs',from_name:name,email,message},'a873oImiRmtnwL9lK');
   setName('');setEmail('');setMessage('');setStatus('sent');
  }catch{setStatus('error');}
 }
 return <form className="shared-contact-form" onSubmit={send}>
  <label>Name<input name="name" autoComplete="name" required value={name} onChange={e=>setName(e.target.value)}/></label>
  <label>Email<input name="email" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
  <label>Message<textarea name="message" rows={5} required value={message} onChange={e=>setMessage(e.target.value)}/></label>
  <button className="modern-primary" type="submit" disabled={status==='sending'}>{status==='sending'?'Sending…':'Send message ↗'}</button>
  {status==='sent'&&<p role="status">Thanks! Your message was sent.</p>}
  {status==='error'&&<p role="alert">Message could not be sent. Please use the email link above or try again.</p>}
 </form>;
}
