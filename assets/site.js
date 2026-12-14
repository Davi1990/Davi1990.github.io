const menu=document.querySelector('.menu'), nav=document.querySelector('nav');
function setMenu(open){
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Close menu':'Open menu');
  nav.classList.toggle('show',open);
}
menu.addEventListener('click',()=>setMenu(!nav.classList.contains('show')));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('show')){setMenu(false);menu.focus()}});
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))setMenu(false)});
document.addEventListener('focusin',e=>{if(!e.target.closest('.bar'))setMenu(false)});
if(!document.querySelector('.archive')){
  const links=Array.from(document.querySelectorAll('nav a,.nav-contact'));
  const sections=links.map(el=>document.querySelector(el.hash));
  function onScroll(){
    const cutoff=document.querySelector('header').offsetHeight+Math.min(190,innerHeight/4);
    const current=sections.reduce((idx,s,i)=>s.getBoundingClientRect().top<=cutoff?i:idx,-1);
    for(const [i,el] of links.entries()){
      if(i===current)el.setAttribute('aria-current','location');
      else el.removeAttribute('aria-current');
    }
  }
  addEventListener('scroll',onScroll,{passive:true});onScroll();
}
document.querySelectorAll('[data-open]').forEach(b=>{
  const panel=document.getElementById(b.dataset.open);
  b.setAttribute('aria-haspopup','dialog');
  b.addEventListener('click',()=>{panel.showModal();panel.scrollTop=0});
  panel.addEventListener('click',e=>{
    const r=panel.getBoundingClientRect();
    if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))panel.close()
  });
});
const tabs=[...document.querySelectorAll('[data-tab]')];
function activate(id){
  for(const b of tabs){
    const active=b.dataset.tab===id;
    b.setAttribute('aria-pressed',String(active));
    document.getElementById(b.dataset.tab).hidden=!active;
  }
}
tabs.forEach(b=>b.addEventListener('click',()=>activate(b.dataset.tab)));
function checkSection(){
  const id=location.hash.slice(1);
  if(tabs.some(b=>b.dataset.tab===id)){
    activate(id);
    document.getElementById('talks').scrollIntoView({behavior:'instant'});
  }
}
window.addEventListener('hashchange',checkSection);checkSection();
// The public form ID routes inquiries without publishing the recipient's address.
const contact=document.getElementById('inquiry');
if(contact){
  const send=contact.querySelector('.send');
  const message=contact.querySelector('.send-error');
  const delivered=document.querySelector('.delivered');
  const label=send.querySelector('span');
  const entries=contact.elements;
  const clearError=()=>{message.hidden=true;message.textContent=''};
  contact.addEventListener('input',event=>{
    if(event.target.setCustomValidity)event.target.setCustomValidity('');
    clearError();
  });
  contact.addEventListener('submit',async event=>{
    event.preventDefault();
    if(send.disabled||entries._honey.value)return;
    clearError();
    for(const field of [entries.namedItem('name'),entries.email,entries.message]){
      field.value=field.value.trim();
      if(!field.value)field.setCustomValidity('Please fill out this field.');
    }
    if(!contact.reportValidity())return;
    const data=new FormData(contact);
    data.set('_subject','Davide Momi | '+entries.topic.value);
    const endpoint=new URL(contact.action);
    endpoint.pathname='/ajax'+endpoint.pathname;
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),35000);
    send.disabled=true;
    label.textContent='Sending…';
    contact.setAttribute('aria-busy','true');
    const fields=[...contact.querySelectorAll('input:not([type=hidden]),select,textarea')];
    fields.forEach(field=>field.disabled=true);
    try{
      const response=await fetch(endpoint,{
        method:'POST',headers:{Accept:'application/json'},body:data,
        referrerPolicy:'origin',signal:controller.signal,credentials:'omit'
      });
      const result=await response.json();
      if(!response.ok||!(result.success===true||result.success==='true'))throw new Error('Unconfirmed delivery');
      contact.reset();
      contact.hidden=true;
      delivered.hidden=false;
      delivered.querySelector('h3').focus({preventScroll:true});
      if(delivered.getBoundingClientRect().top<85)delivered.scrollIntoView({block:'center'});
    }catch{
      message.textContent='We couldn’t confirm delivery. Your message is still here. Try again or contact me on LinkedIn.';
      message.hidden=false;
    }finally{
      clearTimeout(timeout);
      fields.forEach(field=>field.disabled=false);
      contact.removeAttribute('aria-busy');
      send.disabled=false;
      label.textContent='Send message';
    }
  });
  delivered.querySelector('.another').addEventListener('click',()=>{
    delivered.hidden=true;contact.hidden=false;
    entries.namedItem('name').focus();
  });
}
const bar=document.querySelector('.header');
function progress(){
  bar.style.setProperty('--read', Math.max(0,Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))));
}
progress();
window.addEventListener('scroll',progress,{passive:true});
window.addEventListener('resize',progress);
const reveals=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(entry.isIntersecting){entry.target.classList.add('enter');reveals.unobserve(entry.target)}
  }
},{rootMargin:'0px 0px -40px 0px'});
document.querySelectorAll('.reveal').forEach(e=>reveals.observe(e));
const chapterBtns=[...document.querySelectorAll('.chapters h3 button')];
chapterBtns.forEach((btn,i)=>btn.addEventListener('click',()=>{
  for(const item of chapterBtns){
    const selected=item===btn;
    item.setAttribute('aria-expanded',String(selected));
    document.getElementById(item.getAttribute('aria-controls')).hidden=!selected;
  }
  document.dispatchEvent(new CustomEvent('topic-change',{detail:i}));
}));
