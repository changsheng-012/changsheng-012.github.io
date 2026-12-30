// A trefoil tube sampled on a grid of rings. All geometry stays in the browser.
(() => {
  const canvas = document.querySelector('#knot'), ctx = canvas.getContext('2d');
  const motion = document.querySelector('#motion'), tau = Math.PI * 2;
  if (!ctx || !window.ResizeObserver || !window.IntersectionObserver) {
    canvas.closest('figure').hidden = true;
    return;
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let running = !reduced.matches, visible = true, dragging = false, lastX, lastY;
  let angle = -0.32, tilt = -0.23, roll = -0.33, clock=0, before=0, request=0;
  let w=0, h=0, scale=0;
  const {sin,cos} = Math;
  const unit = p => {const a=Math.hypot(...p);return p.map(x=>x/a)};
  const cross = ([a,b,c],[d,e,f]) => [b*f-c*e,c*d-a*f,a*e-b*d];
  const vertices=[], colours=[];
  for(let i=0;i<48;i++){
    const f=i/47;
    const rgb = f<.56 ? [90-72*f/.56,165-90*f/.56,255-7*f/.56] : [18+12*(f-.56)/.44,75-45*(f-.56)/.44,248-87*(f-.56)/.44];
    colours.push('rgba('+rgb.map(Math.round).join(',')+','+(.52+.48*f)+')');
  }
  const compact = matchMedia('(max-width:720px)').matches || navigator.hardwareConcurrency <= 4;
  const rings = compact ? 132 : 224, samples = compact ? 42 : 54;
  for(let i=0; i<rings; i++){
    const t=tau*i/rings;
    const p=[sin(t)+2*sin(2*t),cos(t)-2*cos(2*t),-1.14*sin(3*t)];
    const T=unit([cos(t)+4*cos(2*t),-sin(t)+4*sin(2*t),-3.42*cos(3*t)]);
    const U=unit(cross(T,[0,0,1])),V=cross(T,U);
    for(let j=0;j<samples;j++){
      const a=j*tau/samples + t*.5;
      const n=U.map((v,k)=>v*cos(a)+V[k]*sin(a));
      const r=.72+.08*sin(t*3)+.024*cos(a*5+t*2.5);
      vertices.push([...p.map((v,k)=>v+r*n[k]),...n]);
    }
  }
  const buckets=Array.from({length:52},()=>[]);
  function render(){
    if(!scale)return;
    const ca=cos(angle),sa=sin(angle),cb=cos(tilt),sb=sin(tilt),cc=cos(roll),sc=sin(roll);
    const m00=cc*ca-sc*sb*sa,m01=-sc*cb,m02=cc*sa+sc*sb*ca;
    const m10=sc*ca+cc*sb*sa,m11=cc*cb,m12=sc*sa-cc*sb*ca;
    const m20=-cb*sa,m21=sb,m22=cb*ca;
    for(const a of buckets)a.length=0;
    let x0=10,x1=-10,y0=10,y1=-10;
    for(let k=0;k<vertices.length;k++){
      const v=vertices[k];
      const z=m20*v[0]+m21*v[1]+m22*v[2],persp=12/(12-z);
      const x=(m00*v[0]+m01*v[1]+m02*v[2])*persp,y=(m10*v[0]+m11*v[1]+m12*v[2])*persp;
      x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);
      const ny=m10*v[3]+m11*v[4]+m12*v[5], nz=m20*v[3]+m21*v[4]+m22*v[5];
      const tone=Math.max(0,Math.min(47,Math.floor(22+z*5.5+ny*12+nz*7)));
      const b=Math.max(0,Math.min(51,Math.floor(z*6.5+26)));
      buckets[b].push(x,y,tone,Math.max(.006,(.014+.009*nz+.002*z)*persp));
    }
    const s=Math.min(w*.89/(x1-x0),h*.85/(y1-y0)),dx=w/2-(x0+x1)*s/2,dy=h*.474-(y0+y1)*s/2;
    ctx.clearRect(0,0,w,h);
    // Fine, regular points allow the back face to be seen through the surface.
    for(const b of buckets){
      for(let i=0;i<b.length;i+=4){
        const rad=(compact ? .56 : .43)+s*b[i+3]*.64;
        ctx.fillStyle=colours[b[i+2]];
        ctx.fillRect(dx+s*b[i]-rad,dy+s*b[i+1]-rad,rad*2,rad*2);
      }
    }
  }
  function frame(t){
    request=0;
    if (!running||!visible||document.hidden||dragging||document.querySelector('dialog[open]'))return;
    if(t-before>(compact ? 62 : 46)){
      clock+=Math.min(64,t-before)*.001;before=t;
      roll+=.00155;angle+=.0015*cos(clock*.48);tilt+=.0015*sin(clock*.43);render();
    }
    request=requestAnimationFrame(frame);
  }
  function start(){
    if(!request && visible&&running&&!dragging&&!document.hidden)request=requestAnimationFrame(frame);
  }
  function setMotion(on){
    running=on;
    motion.setAttribute('aria-label',running?'Pause rotation':'Start rotation');
    motion.title=motion.getAttribute('aria-label');
    motion.querySelector('path').setAttribute('d',running?'M4 3h2.5v10H4zM9.5 3H12v10H9.5z':'M4 2l10 6L4 14z');
    start();
  }
  motion.addEventListener('click',()=>setMotion(!running));
  reduced.addEventListener('change',()=>setMotion(!reduced.matches));
  canvas.addEventListener('pointerdown',e=>{
    dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove',e=>{
    if(!dragging)return;
    angle+=(e.clientX-lastX)*.009;tilt-=(e.clientY-lastY)*.009;lastX=e.clientX;lastY=e.clientY;render();
  });
  canvas.addEventListener('lostpointercapture',()=>{dragging=false;start()});
  canvas.addEventListener('keydown',e=>{
    const d={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowUp:[0,.15],ArrowDown:[0,-.15]}[e.key];
    if(d){e.preventDefault();angle+=d[0];tilt+=d[1];render()}
    if(e.key===' '){e.preventDefault();setMotion(!running)}
  });
  new ResizeObserver(()=>{
    w=canvas.clientWidth;h=canvas.clientHeight;scale=Math.min(devicePixelRatio||1,2);
    canvas.width=w*scale;canvas.height=h*scale;ctx.setTransform(scale,0,0,scale,0,0);render();start();
  }).observe(canvas);
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start()}).observe(canvas);
  document.addEventListener('visibilitychange',start);
  document.querySelector('dialog').addEventListener('close',start);
  setMotion(running);
})();
