const form=document.querySelector('#filter');
const reset=document.querySelector('.filter-summary button');
const count=document.getElementById('count'), empty=document.getElementById('empty');
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const records=Array.from(document.querySelectorAll('#results article'),el=>({
  el,search:normalize(el.textContent+' '+el.querySelector('h3 a').href+' '+el.dataset.topic)
}));
const fields=Array.from(form.querySelectorAll('input, select'));
let start=new URLSearchParams(location.search);
for(const field of fields)if(start.has(field.name))field.value=start.get(field.name);
function update(){
  const params=new URLSearchParams();
  for(const f of fields)if(f.value.trim())params.set(f.name,f.value.trim());
  const words=normalize(params.get('q')||'').split(' ');
  let found=0;
  for(const {el,search} of records){
    el.hidden=!words.every(word=>search.includes(word))||['topic','year','kind'].some(key=>params.has(key)&&params.get(key)!==el.dataset[key]);
    if(!el.hidden)found++;
  }
  count.textContent=found+(found===1?' publication':' publications');
  empty.hidden=found!==0;reset.hidden=!params.size;
  if(location.protocol!=='file:'){
    const url=new URL(location.href);url.search=params.toString();history.replaceState(null,'',url);
  }
}
form.addEventListener('submit',e=>{e.preventDefault();update()});
form.addEventListener('input',update);
form.addEventListener('reset',()=>{requestAnimationFrame(()=>{update();form.querySelector('input').focus()})});
document.querySelectorAll('.author-toggle').forEach(button=>button.addEventListener('click',()=>{
  const paper=button.closest('article'), open=button.getAttribute('aria-expanded')==='true';
  button.setAttribute('aria-expanded',String(!open));
  button.textContent=open?'All authors':'Fewer authors';
  paper.querySelector('.short').hidden=!open;
  paper.querySelector('.full').hidden=open;
}));
update();
