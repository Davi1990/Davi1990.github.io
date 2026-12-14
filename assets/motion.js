/* Procedural artwork. The waves and highlights do not represent study data. */
(() => {
  const el=id=>document.getElementById(id), select=q=>document.querySelector(q);
  const {sin,cos,PI,min,max,exp,pow}=Math, TAU=2*PI;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const hero=select('.hero'), scene=select('.portrait-scene'), view=select('.brain-view');
  const motion=select('.hero-foot .motion'), spin=select('.brain-motion'), cortex=el('brain');
  const back=el('field').getContext('2d'),front=el('ribbon').getContext('2d'),brain=cortex.getContext('2d');
  let moving=!reduced.matches,rotating=moving,heroVisible=true,brainVisible=false;
  let w,h,d,clock=0,mouseX=0,mouseY=0,rx=0,ry=0,phase=0;
  function size(ctx,ratio){
    let c=ctx.canvas;
    c.width=Math.round(c.clientWidth*ratio);c.height=Math.round(c.clientHeight*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
  }
  function sizeAll(){
    d=min(2,window.devicePixelRatio||1);
    size(back,d);size(front,d);size(brain,d);
    w=back.canvas.clientWidth;h=back.canvas.clientHeight;
    waves(clock);paint();
  }
  const particles=Array.from({length:205},(_,i)=>[Math.random(),Math.random(),Math.random(),Math.random()]);
  function waves(t){
    if(!h||!w)return;
    back.clearRect(0,0,w,h);front.clearRect(0,0,w,h);
    const x=rx*.075,y=ry*.085;
    const layers=w<660?36:58;
    // An animated fan of fibres curls around the shoulders, crossing the portrait at front.
    for(let pass=0;pass<2;pass++){
      const c=pass?front:back;
      c.globalCompositeOperation='lighter';
      const g=c.createLinearGradient(0,0,1,0);
      g.addColorStop(0,'rgba(170,220,52,0)');
      g.addColorStop(.18,pass?'#95cb21':'#a9dd37');
      g.addColorStop(.42,pass?'#c4ec62':'#deff70');
      g.addColorStop(.66,pass?'#5c8f30':'#b7fc30');
      g.addColorStop(.83,'#daff54');
      g.addColorStop(1,'#84b33b');
      c.strokeStyle=g;
      c.save();c.scale(w,h);
      const swing=sin(t*.48),twist=cos(t*.37);
      for(let i=0;i<layers;i++){
        const u=i/(layers-1), v=u-.5;
        const a=sin(4.3*u+t*.43),b=cos(3.8*u-t*.35);
        c.globalAlpha=pass?.17+.25*u*u:.22+.43*u;
        c.lineWidth=(i%11===0?1.18:.65)/w;
        c.beginPath();
        if(!pass){
          c.moveTo(-.02,.54+.09*v);
          c.bezierCurveTo(.16,.69+.12*a,.18+.06*twist,.47+.31*v,x+.268,.38+.085*b+y);
          c.bezierCurveTo(.325+x,.18+.065*swing-.31*v,.47,.025+.14*u,.65,.24+.19*u);
          c.bezierCurveTo(.78,.44+.34*v+.075*a,.88+x,.34+.33*v+y,1.06,.17-.15*v+.11*twist);
        }else{
          c.moveTo(-.025,.81+.18*v);
          c.bezierCurveTo(.065,.65+.1*a,.18+x,.97+.09*swing+v*.14,.33,.85+.086*b);
          c.bezierCurveTo(.46,.73+.105*b,.59,.997+.064*twist+.17*v,.74,.74+.17*v+.04*swing);
          c.bezierCurveTo(.82+x,.62+.13*v+.1*a, .91,.57-.17*v+y,1.032,.71+.24*v+.095*a);
        }
        c.stroke();
      }
      c.restore();c.globalCompositeOperation='source-over';c.globalAlpha=1;
    }
    back.fillStyle='#ddff78';
    for(let i=0;i<particles.length;i++){
      const [u,v,l,k]=particles[i];
      let ax=(u+sin(t*.15+k*15)*.011)*w,ay=(v*.92+.035+.014*sin(t*.25+13*k))*h;
      let r=l>.95?1.45:l+.15;
      back.globalAlpha=(.15+.66*k)*(.69+.29*sin(l*24+t*.9))*Math.sin(Math.PI*v);
      back.beginPath();back.arc(ax,ay,r,0,TAU);back.fill();
    }
    back.globalAlpha=1;
  }
  let points,baseAngle=-.38,angle=baseAngle,tilt=.13,hold=null,chapter=0;
  const palettes=[[208,251,76],[108,218,255],[234,171,255]];
  const buckets=Array.from({length:32},()=>[]);
  let colors=[];
  function palette(index){
    const accent=palettes[index];
    colors=Array.from({length:32},(_,i)=>{
      const cyan=i>=16,l=(i%16+1)/16;
      return 'rgb('+(cyan?accent:[221,228,227]).map(c=>Math.round(c*l)).join(',')+')';
    });
  }
  palette(0);
  function loadBrain(){
    const data=atob(window.corticalPoints);
    const bytes=Uint8Array.from(data,ch=>ch.charCodeAt(0));
    window.corticalPoints=null;
    let dv=new DataView(bytes.buffer);
    points=new Float32Array(bytes.length/10*8);
    for(let j=0,p=0;j<bytes.length;j+=10,p+=8){
      const x=dv.getInt16(j,true)/200-.57,y=dv.getInt16(j+2,true)/200+17.74,z=dv.getInt16(j+4,true)/200-15.46;
      points[p]=x;points[p+1]=y;points[p+2]=z;
      points[p+3]=dv.getInt8(j+6)/125;points[p+4]=dv.getInt8(j+7)/125;points[p+5]=dv.getInt8(j+8)/125;
      points[p+6]=1-dv.getUint8(j+9)/255;points[p+7]=Math.hypot(x+34,y-52,z-24);
    }
    paint();
  }
  function paint(){
    if(!points)return;
    const bw=cortex.clientWidth,bh=cortex.clientHeight;
    if(!bw||!bh)return;
    brain.clearRect(0,0,bw,bh);
    const scale=min(bw/192,bh/160),a=cos(angle),b=sin(angle),f=cos(tilt),g=sin(tilt),s=points;
    const ring=(phase*25+19)%207;
    for(const k of buckets)k.length=0;
    for(let i=0;i<s.length;i+=8){
      const x=s[i],y=s[i+1],z=s[i+2],nx=s[i+3],ny=s[i+4],nz=s[i+5];
      const side=-x*a+y*b, depth=side*f+z*g, normal=(-nx*a+ny*b)*f+nz*g;
      if(depth<-13||normal<-.26)continue;
      const u=-y*a-x*b,v=-z*f+side*g, size=scale*470/(495-depth);
      const px=bw*.5+u*size,py=bh*.49+v*size;
      const bright=max(.04,min(1,(.25+normal*.38+s[i+6]*.43+.08*nz)*(.46+.59*max(0,depth/65))));
      let intensity;
      if(chapter===0)intensity=min(1,max(0,1-Math.abs(s[i+7]-ring)/15)+max(0,1-s[i+7]/43));
      else if(chapter===1)intensity=pow(.5+.5*cos(.085*x+.09*y-.065*z+phase*2.1),5);
      else intensity=pow(.5+.5*cos(y*.16+x*.11+sin(z*.12)+phase*2),8);
      const k=(intensity>.2?16:0)+min(15,Math.floor((bright+intensity*.4)*15));
      buckets[k].push(px,py);
    }
    for(let k=0;k<32;k++){
      const bucket=buckets[k];brain.fillStyle=colors[k];
      const size=max(.9,min(2.9,(.43+(k%16)*.027)*scale))+(k>=16?.38:0);
      for(let j=0;j<bucket.length;j+=2)brain.fillRect(bucket[j],bucket[j+1],size,size);
    }
  }
  function button(b,run,on,off){
    b.classList.toggle('stopped',!run);
    b.title=run?on:off;
    b.setAttribute('aria-label',b.title);
  }
  function controls(){
    button(motion,moving,'Pause animation','Play animation');
    button(spin,rotating,'Pause rotation','Play rotation');
    hero.classList.toggle('paused',!moving);
  }
  controls();
  motion.addEventListener('click',()=>{moving=!moving;controls();schedule()});
  spin.addEventListener('click',()=>{rotating=!rotating;controls();schedule()});
  select('.brain-tools .reset').addEventListener('click',()=>{
    angle=baseAngle;tilt=.13;phase=0;paint();
  });
  reduced.addEventListener('change',()=>{
    moving=rotating=!reduced.matches;controls();schedule();
  });
  hero.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return;
    const r=scene.getBoundingClientRect();
    mouseX=max(-.65,min(.65,(e.clientX-r.left)/r.width-.5));mouseY=(e.clientY-r.top)/r.height-.5;
  });
  hero.addEventListener('pointerleave',()=>{mouseX=mouseY=0});
  cortex.addEventListener('pointerdown',e=>{
    hold=[e.clientX,e.clientY,angle,tilt];cortex.setPointerCapture(e.pointerId);
  });
  cortex.addEventListener('pointermove',e=>{
    if(!hold)return;
    angle=hold[2]-(e.clientX-hold[0])*.012;
    tilt=max(-1.45,min(1.45,hold[3]+(e.clientY-hold[1])*.009));paint();
  });
  cortex.addEventListener('lostpointercapture',()=>hold=null);
  cortex.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key))return;
    e.preventDefault();
    if(e.key===' '){spin.click();return}
    angle+=e.key==='ArrowLeft'?.16:e.key==='ArrowRight'?-.16:0;
    tilt=max(-1.45,min(1.45,tilt+(e.key==='ArrowUp'?.12:e.key==='ArrowDown'?-.12:0)));
    paint();
  });
  document.addEventListener('topic-change',e=>{chapter=e.detail;palette(chapter);phase=0;paint()});
  let last=0,frame,requested=false;
  function schedule(){
    if(!frame&&!document.hidden&&((heroVisible&&moving)||(brainVisible&&rotating)))frame=requestAnimationFrame(tick);
  }
  function tick(now){
    frame=0;
    if(now-last>=33){
      const delta=min(.06,(now-last)/1000);last=now;
      if(moving&&heroVisible){
        clock+=delta;rx+=(mouseX-rx)*.09;ry+=(mouseY-ry)*.09;waves(clock);
      }
      if(rotating&&brainVisible&&!hold&&points){
        angle+=delta*.16;phase+=delta;paint();
      }
    }
    schedule();
  }
  const visible=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.target===hero)heroVisible=entry.isIntersecting;
      else{
        brainVisible=entry.isIntersecting;
        if(brainVisible&&!requested){
          requested=true;
          const script=document.createElement('script');script.src='assets/cortex.js';
          script.onload=loadBrain;document.head.append(script);
        }
      }
    }
    schedule();
  },{rootMargin:'90px'});
  visible.observe(hero);visible.observe(view);
  const ro=new ResizeObserver(sizeAll);ro.observe(scene);ro.observe(cortex);
  document.addEventListener('visibilitychange',schedule);
  addEventListener('scroll',()=>{
    if(heroVisible)scene.style.setProperty('--parallax',moving&&innerWidth>740?min(85,scrollY*.14)+'px':'0px');
  },{passive:true});
  sizeAll();schedule();
})();
