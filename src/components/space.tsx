'use client';

import { useEffect, useRef } from 'react';

type Point = [number, number, number];
const tau = Math.PI * 2;
const {sin, cos, max, min} = Math;
const mix = (a:number,b:number,t:number) => a+(b-a)*t;
function ease(n:number) {
  const t = min(1,max(0,n));
  return t*t*(3-2*t);
}
function rotate([x,y,z]:Point, yaw:number, tilt:number, roll:number):Point {
  const u = x*cos(yaw)-z*sin(yaw);
  const v = x*sin(yaw)+z*cos(yaw);
  const h = y*cos(tilt)-v*sin(tilt);
  return [u*cos(roll)-h*sin(roll),h*cos(roll)+u*sin(roll),y*sin(tilt)+v*cos(tilt)];
}

const technologies = ['Java','Node.js','SQL','Flask','Git','Python','AWS S3','C#','MongoDB','Express','REST','JavaScript'];

export default function Space({ globe = false }: {globe?:boolean}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const context = canvas.getContext('2d');
    if (!context) return;
    const c = context;
    const stage = canvas.parentElement!;
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    let w=0,h=0,t=0,frame=0,previous=0,visible=false,still=false;
    let pointerX=0,pointerY=0,dx=0,dy=0;
    const dust = Array.from({length:250},(_,i) => [tau*((i*.618034)%1),.18+(i*.413)%1,(i*.3175)%1]);
    const stars:Point[] = Array.from({length:1200},(_,i)=>{
      const y=1-2*(i+.5)/1200, r=Math.sqrt(1-y*y);
      return [cos(i*2.39996)*r,y,sin(i*2.39996)*r];
    });
    function render() {
      if(!w || !h) return;
      const box=stage.getBoundingClientRect();
      const p=still ? .25 : ease((innerHeight-box.top)/(innerHeight+box.height));
      const open=globe ? 0 : ease((p-.36)/.37);
      const zoom=globe ? 1 : 1+.3*open+1.65*ease((p-.72)/.28);
      const radius=min(w*(globe? 0.29:.32),h*(globe? 0.36:.35))*zoom;
      const spin=t*.21;
      const yaw=globe ? p*4+spin : (1-open)*(p*4.3-1.35+.23*sin(spin))+dx*.32;
      const tilt=globe ? -.24+dy*.2 : mix(-.28+.38*sin(spin),.07,open)+dy*.3;
      const roll=globe ? -.18 : p*2.9+spin;
      function project(q:Point):Point {
        const [x,y,z]=rotate(q,yaw,tilt,roll);
        const k=radius*4/(4-z);
        return [w/2+x*k,h/2+y*k,z];
      }
      c.clearRect(0,0,w,h);
      const glow=c.createRadialGradient(w/2,h/2,0,w/2,h/2,radius*1.8);
      glow.addColorStop(0,'rgba(91,70,240,.22)');
      glow.addColorStop(1,'rgba(57,54,203,0)');
      c.fillStyle=glow;
      c.fillRect(0,0,w,h);
      c.fillStyle='#b6cfff';
      for(const [angle,d,z] of dust){
        const a=angle+spin*.24+p*z;
        const r=d*(.8+z*.6)*zoom;
        const x=w/2+cos(a)*w*.56*r, y=h/2+sin(a)*h*.54*r;
        c.globalAlpha=.16+.48*z;
        c.fillRect(x,y,1+z,1+z);
      }
      c.globalAlpha=1;
      if(globe) {
        for(const point of stars){
          const [x,y,z]=project(point);
          c.fillStyle=z>.45?'#86eaff':'#998aff';
          c.globalAlpha=.48+.43*z;
          const s=1.6+.78*z;
          c.fillRect(x,y,s,s);
        }
        c.globalAlpha=1;
        const tags=technologies.map((name,i)=>{
          const a=(i%6)*tau/6+(i>=6? 0.48:0);
          return {name,point:project([1.16*cos(a),i>=6? 0.48:-.48,1.16*sin(a)])};
        }).sort((a,b)=>a.point[2]-b.point[2]);
        for(const {name,point:[x,y,z]} of tags) {
          if(z<-.6) continue;
          c.globalAlpha=ease((z+.6)/1.35);
          const scale=.9+.17*z;
          c.font='600 '+(w<540?12:15)*scale+'px monospace';
          const width=c.measureText(name).width+20;
          c.fillStyle='#10132b';
          c.strokeStyle='#839fff';
          c.beginPath();
          c.roundRect(x-width/2,y-14,width,28,9);
          c.fill(); c.stroke();
          c.fillStyle='#effaff';
          c.textAlign='center'; c.textBaseline='middle';
          c.fillText(name,x,y);
        }
        c.globalAlpha=1;
        return;
      }
      // A twisted loop unwinds into a torus. Each cross section is normal to the tangent.
      function path(u:number):Point {
        const a=u+spin*.5, r=.86+.36*cos(3*a)*(1-open);
        const wind=u+(1-open)*1.02*sin(3*a);
        return [r*cos(wind),r*sin(wind),.52*sin(3*a)*(1-open)];
      }
      const rows=w<550?114:164, sides=w<550?16:22;
      const mesh:Point[][]=[];
      for(let i=0;i<rows;i++){
        const u=tau*i/rows;
        const [x,y,z]=path(u), [a,b,d]=path(u+.001);
        const tangent=Math.hypot(a-x,b-y,d-z)||1;
        const tx=(a-x)/tangent,ty=(b-y)/tangent,tz=(d-z)/tangent;
        const length=Math.hypot(tx,ty)||1;
        const nx=-ty/length,ny=tx/length;
        const ring:Point[]=[];
        for(let j=0;j<sides;j++){
          const v=tau*j/sides+u*2+spin;
          const l=.184*cos(v),m=.184*sin(v);
          ring.push(project([x+l*nx-m*tz*ny,y+l*ny+m*tz*nx,z+m*length]));
        }
        mesh.push(ring);
      }
      const faces=[];
      for(let i=0;i<rows;i++){
        const left=mesh[i],right=mesh[(i+1)%rows];
        for(let j=0;j<sides;j++){
          const k=(j+1)%sides;
          const a=left[j],b=right[j],d=left[k],e=right[k];
          const ux=b[0]-a[0],uy=b[1]-a[1],uz=(b[2]-a[2])*radius;
          const vx=d[0]-a[0],vy=d[1]-a[1],vz=(d[2]-a[2])*radius;
          const nz=ux*vy-uy*vx;
          if(nz>=0) continue;
          const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz;
          const len=Math.hypot(nx,ny,nz)||1;
          const edge=1-Math.abs(nz)/len;
          const light=(nx*.4+ny*.62-nz*.67)/len;
          const gleam=Math.pow(max(0,light),12);
          const hue=223+48*sin(i*tau/rows+spin)+30*ny/len;
          const level=20+20*max(0,light)+gleam*52+edge*36+7*a[2];
          faces.push({a,b,d,e,z:(a[2]+e[2])/2,color:'hsl('+hue+' 92% '+level+'%)',line:j%4===0});
        }
      }
      faces.sort((a,b)=>a.z-b.z);
      c.lineWidth=.9;
      for(const {a,b,d,e,color,line} of faces) {
        c.beginPath(); c.moveTo(a[0],a[1]); c.lineTo(b[0],b[1]); c.lineTo(e[0],e[1]); c.lineTo(d[0],d[1]); c.closePath();
        c.fillStyle=c.strokeStyle=color; c.fill(); c.stroke();
        if(line) {
          c.beginPath(); c.moveTo(a[0],a[1]); c.lineTo(b[0],b[1]);
          c.strokeStyle='rgba(193,241,255,.42)'; c.stroke();
        }
      }
    }
    function tick(now:number) {
      if(now-previous>=32) {
        t+=min(50,now-previous)/1000;
        previous=now;
        dx+=(pointerX-dx)*.09; dy+=(pointerY-dy)*.09;
        render();
      }
      frame=requestAnimationFrame(tick);
    }
    function sync(){
      cancelAnimationFrame(frame);
      still=mq.matches || document.documentElement.classList.contains('motion-off');
      if(!visible || document.hidden) return;
      if(still) { dx=dy=0; render(); }
      else frame=requestAnimationFrame(tick);
    }
    function resize(){
      w=canvas.clientWidth; h=canvas.clientHeight;
      const ratio=min(devicePixelRatio,1.75);
      canvas.width=w*ratio; canvas.height=h*ratio;
      c.setTransform(ratio,0,0,ratio,0,0);
      sync();
    }
    function move(event:PointerEvent) {
      if(event.pointerType!=='mouse') return;
      const rect=canvas.getBoundingClientRect();
      pointerX=(event.clientX-rect.left)/w*2-1;
      pointerY=(event.clientY-rect.top)/h*2-1;
    }
    const reset=()=>{pointerX=pointerY=0;};
    const view=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();});
    const size=new ResizeObserver(resize);
    const settings=new MutationObserver(sync);
    settings.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
    view.observe(canvas); size.observe(canvas);
    mq.addEventListener('change',sync);
    document.addEventListener('visibilitychange',sync);
    canvas.addEventListener('pointermove',move);
    canvas.addEventListener('pointerleave',reset);
    return ()=>{
      view.disconnect(); size.disconnect(); settings.disconnect();
      mq.removeEventListener('change',sync);
      document.removeEventListener('visibilitychange',sync);
      canvas.removeEventListener('pointermove',move);
      canvas.removeEventListener('pointerleave',reset);
      cancelAnimationFrame(frame);
    };
  },[globe]);
  return <div className={globe?'tech-sphere':'work-sculpture'} aria-hidden="true">
    <canvas ref={ref} className="block w-full h-full" />
  </div>;
}
