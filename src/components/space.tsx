'use client';

import { useEffect, useRef } from 'react';

type P = [number,number,number];
type Shape = P[][];
const {sin,cos,PI,hypot,min,max,floor} = Math;
const tau = PI*2;
const point = (x:number,y:number,z=0):P => [x,y,z];
const line = (...coords:number[][]):P[] => coords.map(([x,y,z])=>point(x,y,z));
function loop(cx:number,cy:number,rx:number,ry:number,angle=0,depth=0,z=0):P[] {
  return Array.from({length:81},(_,i)=>{
    const a=i*tau/80, x=rx*cos(a), y=ry*sin(a);
    return point(cx+x*cos(angle)-y*sin(angle),cy+x*sin(angle)+y*cos(angle),z+depth*sin(a));
  });
}
function box(w:number,h:number,z:number):P[] {
  return line([-w,-h,z],[w,-h,z],[w,h,z],[-w,h,z],[-w,-h,z]);
}
function shapes():Shape[] {
  const cap:P[]=Array.from({length:31},(_,i)=>point(.64*cos(PI*i/30),.32+.26*sin(PI*i/30),.48*sin(PI*i/30)));
  const bulb:P[]=Array.from({length:61},(_,i)=>{
    const a=2.54-i*5.08/60;
    return point(.61*sin(a),-.29-.61*cos(a),.12*cos(a*2));
  });
  const team:Shape=[];
  for(const n of [-1,0,1]){
    const x=n*.64,y=n===0?-.41:-.18,r=n===0?.275:.19,z=n===0?.32:-.32;
    team.push(loop(x,y,r,r,0,0,z),Array.from({length:41},(_,i)=>{
      const a=PI*i/40;
      return point(x+r*1.79*cos(a),.58-r*2.02*sin(a),z+.23*sin(a));
    }));
  }
  return [
    [line([-.51,-.48,.1],[-.98,0,-.2],[-.51,.48,.1]),line([.23,-.79,-.08],[-.23,.79,.25]),line([.51,-.48,.1],[.98,0,-.2],[.51,.48,.1])],
    [line([-1,-.24,0],[0,-.24,-.82],[1,-.24,0],[0,-.24,.82],[-1,-.24,0]),cap,
     line([-.64,-.24,0],[-.64,.32,0]),line([.64,-.24,0],[.64,.32,0]),line([.9,-.24,.08],[.9,.43,.08],[.84,.59,.08],[.96,.59,.08],[.9,.43,.08])],
    [box(.6,.6,-.6),box(.6,.6,.6),...[-1,1].flatMap(x=>[-1,1].map(y=>line([x*.6,y*.6,-.6],[x*.6,y*.6,.6]))),box(.22,.22,0)],
    [box(.85,.54,.22),box(.85,.54,-.22),line([-.32,-.54],[-.32,-.8],[.32,-.8],[.32,-.54]),
     line([-.85,-.14,.22],[0,.08,.27],[.85,-.14,.22]),line([0,.02,.3],[0,.2,.3]),
     ...[-1,1].flatMap(x=>[-1,1].map(y=>line([x*.85,y*.54,-.22],[x*.85,y*.54,.22])))],
    [loop(0,0,.96,.32,0,.75),loop(0,0,.96,.32,PI/3,-.75),loop(0,0,.96,.32,-PI/3,.75),loop(0,0,.102,.102)],
    [bulb,line(bulb[0],[.23,.55],[-.23,.55],bulb[60]),line([-.19,.7],[.19,.7]),line([-.09,.85],[.09,.85]),
     line([0,.48,.13],[0,.03,.13],[-.23,-.23,.13],[0,-.06,.13],[.23,-.23,.13],[0,.03,.13])],
    [loop(0,-.25,.59,.59),loop(0,-.25,.5,.5,0,0,-.18),line([-.25,-.25,.15],[-.08,-.07,.15],[.26,-.44,.15]),
     line([-.39,.16],[-.62,.87],[-.26,.7],[0,.94],[.26,.7],[.62,.87],[.39,.16]),line([0,.34],[0,.94])],
    team,
    [line([-.96,-.06,-.2],[.89,-.83,.05],[.38,.88,-.24],[-.13,.38,.28],[-.44,.74,.08],[-.48,.18,.3],[-.96,-.06,-.2]),
     line([-.48,.18,.3],[.89,-.83,.05],[-.13,.38,.28])]
  ];
}

// Resample each design by arc length so a bead keeps its identity between sections.
function sample(shape:Shape,count:number):P[] {
  let length=0;
  const pieces=shape.flatMap(path=>path.slice(1).map((b,i)=>{
    const a=path[i], start=length;
    length+=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    return {a,b,start,end:length};
  }));
  let j=0;
  return Array.from({length:count},(_,i)=>{
    const d=length*i/count;
    while(j<pieces.length-1 && pieces[j].end<d) j++;
    const {a,b,start,end}=pieces[j], u=(d-start)/(end-start||1);
    return point(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u);
  });
}
const chapters=['hero','about','projects','experience','skills','patent','certifications','leadership','contact'];
const names=['Developer','About','Projects','Experience','Skills','Patents','Certifications','Leadership','Contact'];
const tilts=[-.1,.43,-.45,-.12,.06,-.08,.1,-.08,.16];
const turns=[-.19,-.18,.67,-.3,.04,.24,-.2,.04,-.21];
const clamp=(n:number)=>min(1,max(0,n));
const ease=(n:number)=>n*n*(3-2*n);
const mix=(a:number,b:number,p:number)=>a+(b-a)*p;

function palette() {
  return Array.from({length:48},(_,i)=>{
    const el=document.createElement('canvas');
    el.width=el.height=64;
    const c=el.getContext('2d')!;
    const hue=222+56*sin(tau*i/48);
    const ink=c.createRadialGradient(22,18,1,32,32,32);
    ink.addColorStop(0,'#fbffff');
    ink.addColorStop(.22,'hsl('+hue+' 100% 81%)');
    ink.addColorStop(.54,'hsl('+hue+' 92% 53%)');
    ink.addColorStop(.84,'hsl('+(hue+24)+' 93% 25%)');
    ink.addColorStop(.96,'hsl('+hue+' 100% 76%)');
    ink.addColorStop(1,'transparent');
    c.fillStyle=ink;c.fillRect(0,0,64,64);
    return el;
  });
}

export default function Space() {
  const ref=useRef<HTMLCanvasElement>(null);
  const label=useRef<HTMLSpanElement>(null);
  useEffect(()=>{
    const canvas=ref.current!;
    const context=canvas.getContext('2d');
    if(!context) return;
    const c=context, ink=palette();
    const sections=chapters.map(id=>document.getElementById(id)!);
    const count=960, models=shapes().map(shape=>sample(shape,count));
    const cloud=Array.from({length:count},(_,i)=>({x:0,y:0,z:0,r:0,color:0,i}));
    const dust=Array.from({length:230},(_,i)=>[tau*i*.618034,.58+((i*.359)%1)*.64,((i*.841)%1)]);
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    let width=0,height=0,frame=0,last=0,time=0,current=-1;
    let mx=0,my=0,px=0,py=0,quiet=false;
    let anchors:number[]=[];
    function measure(){
      const focus=innerHeight*(innerWidth<900? 0.57:.48);
      anchors=sections.map(s=>s.getBoundingClientRect().top+scrollY-focus);
    }
    function draw(){
      if(!width||!height||!anchors.length)return;
      const mobile=innerWidth<900;
      let step=0;
      for(let i=1;i<anchors.length;i++) {
        const range=min(innerHeight*.56,(anchors[i]-anchors[i-1])*.84);
        step+=ease(clamp(.5+(scrollY-anchors[i])/max(1,range)));
      }
      const section=Math.round(step);
      if(section!==current){
        current=section;
        label.current!.textContent='0'+(section+1)+'  /  '+names[section];
      }
      const index=min(models.length-2,floor(step));
      const p=quiet?section-index:step-index;
      const surge=sin(PI*p);
      const a=models[index], b=models[index+1];
      const radius=min(width,height)*(mobile? 0.38:.344);
      const yaw=mix(turns[index],turns[index+1],p)+surge*1.85+.19*sin(time*.68)+px*.25;
      const tilt=mix(tilts[index],tilts[index+1],p)+.09*sin(time*.89)+py*.18;
      const roll=.06*sin(time*.65)+.26*surge;
      const cy=cos(yaw),sy=sin(yaw),ct=cos(tilt),st=sin(tilt),cr=cos(roll),sr=sin(roll);
      const cx=width*.5,center=height*.5+radius*.032*sin(time*1.1);
      c.clearRect(0,0,width,height);
      const halo=c.createRadialGradient(cx,center,0,cx,center,radius*1.46);
      halo.addColorStop(0,'rgba(86,67,236,.22)');halo.addColorStop(1,'rgba(82,57,255,0)');
      c.fillStyle=halo;c.fillRect(0,0,width,height);
      c.fillStyle='#a6d9ff';
      for(const [angle,d,seed] of dust){
        const phase=angle+time*.07+step*.7;
        const r=radius*d*(1+surge*.18);
        const size=(mobile? 0.65:1.2)*(seed+.38);
        c.globalAlpha=.24+.38*seed;
        c.fillRect(cx+cos(phase)*r,center+sin(phase)*r,size,size);
      }
      c.globalAlpha=1;
      for(const bead of cloud) {
        const i=bead.i, u=i/count;
        const shift=surge*(.09+.29*((i*.75488)%1));
        const twist=tau*u*3+step*4;
        const x=mix(a[i][0],b[i][0],p)+cos(twist)*shift;
        const y=mix(a[i][1],b[i][1],p)+sin(twist)*shift;
        const z=mix(a[i][2],b[i][2],p)+sin(twist*2)*shift;
        const h=x*cy-z*sy, v=x*sy+z*cy;
        const k=y*ct-v*st;
        bead.z=y*st+v*ct;
        const scale=radius*4/(4-bead.z);
        bead.x=cx+(h*cr-k*sr)*scale;
        bead.y=center+(k*cr+h*sr)*scale;
        bead.r=max(.95,scale*(.055-.041*surge)*(.92+.12*cos(4*tau*u+time*2)));
        bead.color=floor((u+.05*time+.16*step)*48)%48;
      }
      cloud.sort((a,b)=>a.z-b.z);
      for(const {x,y,r,color,z} of cloud){
        c.globalAlpha=clamp(.89+.28*z);
        c.drawImage(ink[color],x-r,y-r,2*r,2*r);
      }
      c.globalAlpha=1;
      c.globalCompositeOperation='lighter';
      for(let n=0;n<4;n++){
        const bead=cloud.find(q=>q.i===floor(count*((n*.25+time*.085+step*.31)%1)))!;
        const r=bead.r*2.6;
        const g=c.createRadialGradient(bead.x,bead.y,0,bead.x,bead.y,r);
        g.addColorStop(0,'#dffaff');g.addColorStop(.26,'#79ccff77');g.addColorStop(1,'#477bff00');
        c.fillStyle=g;c.fillRect(bead.x-r,bead.y-r,2*r,2*r);
      }
      c.globalCompositeOperation='source-over';
    }
    function tick(now:number){
      if(now-last>=32){
        time+=min(55,now-last)/1000;last=now;
        px+=(mx-px)*.08;py+=(my-py)*.08;
        draw();
      }
      frame=requestAnimationFrame(tick);
    }
    function sync(){
      cancelAnimationFrame(frame);
      quiet=reduce.matches||document.documentElement.classList.contains('motion-off');
      if(document.hidden)return;
      if(quiet){px=py=0;draw();}
      else frame=requestAnimationFrame(tick);
    }
    function resize(){
      width=canvas.clientWidth;height=canvas.clientHeight;
      const ratio=min(devicePixelRatio,2);
      canvas.width=width*ratio;canvas.height=height*ratio;
      c.setTransform(ratio,0,0,ratio,0,0);
      measure();sync();
    }
    function scroll(){
      if(quiet) draw();
    }
    function move(e:PointerEvent){
      if(e.pointerType==='mouse'){mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1;}
    }
    const layout=new ResizeObserver(resize);
    layout.observe(canvas);
    sections.forEach(s=>layout.observe(s));
    const settings=new MutationObserver(sync);
    settings.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
    reduce.addEventListener('change',sync);
    window.addEventListener('resize',resize);
    window.addEventListener('scroll',scroll,{passive:true});
    window.addEventListener('pointermove',move);
    document.addEventListener('visibilitychange',sync);
    resize();
    return ()=>{
      cancelAnimationFrame(frame);layout.disconnect();settings.disconnect();
      reduce.removeEventListener('change',sync);
      window.removeEventListener('resize',resize);
      window.removeEventListener('scroll',scroll);
      window.removeEventListener('pointermove',move);
      document.removeEventListener('visibilitychange',sync);
    };
  },[]);
  return (
    <aside className="scroll-art" aria-hidden="true">
      <canvas ref={ref} />
      <span ref={label}>01 / Developer</span>
    </aside>
  );
}
