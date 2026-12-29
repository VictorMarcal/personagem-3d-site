'use strict';
const SUPABASE_URL = "https://vnqjaepjfqlhgmlrhzlr.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_5o0ebiPFcC8jKjQbpbok2A_p1ozZMEz";
(() => {
 const get=id=>document.getElementById(id);
 const dialog=get('conta'), message=get('aviso'), reset=get('repor');
 const hash=new URLSearchParams(location.hash.slice(1));
 const type=hash.get('type');
 let token=hash.get('access_token');
 if(token||hash.has('error')||hash.has('refresh_token')){
   history.replaceState(null,'',location.pathname);
   hash.forEach((v,k)=>hash.set(k,''));
   dialog.showModal();
   if(type==='recovery'&&token){
     get('assunto').textContent='Redefinir palavra-passe';
     reset.hidden=false;
   } else {
     message.textContent=token&&type==='signup'?'Email confirmado. Volta à app Bootlands para iniciar sessão.':'Este link não é válido ou já expirou. Pede um novo na app.';
     token=null;
   }
 }
 get('fechar').onclick=()=>dialog.close();
 dialog.onclose=()=>{token=null;reset.reset();reset.hidden=true};
 reset.onsubmit=async event=>{
   event.preventDefault();
   const [first,second,submit]=reset.elements;
   if(!token||submit.disabled)return;
   if(first.value!==second.value){message.textContent='As palavras-passe são diferentes.';return}
   submit.disabled=true;
   try{
     const resp=await fetch(SUPABASE_URL+'/auth/v1/user',{method:'PUT',headers:{apikey:SUPABASE_PUBLISHABLE_KEY,Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({password:first.value})});
     if(!resp.ok){message.textContent=resp.status===422?'Escolhe outra palavra-passe.':'Não foi possível atualizar. Pede um novo link na app.';return}
     token=null;reset.reset();reset.hidden=true;
     message.textContent='Palavra-passe atualizada. Volta à Bootlands e inicia sessão.';
   }catch{message.textContent='Verifica a ligação e tenta novamente.'}
   finally{submit.disabled=false}
 };
 const form=get('pedido'),status=get('estado'),btn=form.querySelector('button');
 let pending=false,loading=false;
 function verify(){
   if(loading||window.turnstile||token)return;
   loading=true;
   const script=document.createElement('script');
   script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
   script.onload=()=>window.turnstile.render('#validar',{sitekey:'0x4AAAAAAFhQmxnP0ToBa0BT',size:'flexible',callback:()=>{if(pending)form.requestSubmit()},'error-callback':()=>{pending=false;status.textContent='A verificação falhou. Recarrega a página ou contacta o suporte.'}});
   script.onerror=()=>{loading=false;pending=false;status.textContent='Não foi possível carregar a verificação. Tenta novamente ou escreve para a7creathor@gmail.com.'};
   document.head.appendChild(script);
 }
 get('email').addEventListener('focus',verify);
 form.onsubmit=async event=>{
   event.preventDefault();
   if(btn.disabled||form.elements.website.value)return;
   const turnstileToken=new FormData(form).get('cf-turnstile-response');
   if(!turnstileToken){pending=true;status.textContent='A aguardar a verificação de segurança…';verify();return}
   pending=false;btn.disabled=true;status.textContent='A enviar…';
   try{
     const email=get('email').value.trim().toLowerCase();
     const res=await fetch(SUPABASE_URL+'/functions/v1/submit-tester-request',{method:'POST',headers:{apikey:SUPABASE_PUBLISHABLE_KEY,'Content-Type':'application/json'},body:JSON.stringify({email,turnstileToken})});
     const data=await res.json();
     if(!res.ok&&data.error!=='duplicate')throw Error();
     form.reset();status.textContent='Pedido registado. Se houver vaga, receberás um convite por email.';
   }catch{status.textContent='Não foi possível enviar. Tenta novamente ou escreve para a7creathor@gmail.com.'}
   finally{btn.disabled=false;window.turnstile?.reset()}
 };
})();
