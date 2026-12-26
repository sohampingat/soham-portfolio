'use client';

import { useEffect, useRef } from 'react';

type P = [number,number,number];
type XY = [number,number];
type Body = { outline:XY[], z:number, depth:number, tone:number, cut:number };
const {sin,cos,PI,hypot,min,max,floor} = Math;
const tau = PI*2;
const point = (x:number,y:number,z=0):P => [x,y,z];

// Build layered solids with a cut bevel, in camera-facing coordinates.
function sculptures(){
  const models:Body[][]=[];
  let bodies:Body[]=[];
  function begin(){bodies=[];models.push(bodies);}
  function solid(outline:XY[],z:number,depth:number,tone:number,cut=.06){
    if(outline.reduce((sum,[x,y],i)=>{
      const [a,b]=outline[(i+1)%outline.length];
      return sum+x*b-y*a;
    },0)<0)outline.reverse();
    // Round sharp casing corners while keeping the folds of the jet crisp.
    if(models.length<9 && (outline.length<12 || models.length===6) && depth>.04){
      const radius=models.length===6 ? .135 : .038;
      outline=outline.flatMap(([x,y],i)=>{
        const near=([a,b]:XY):XY=>{
          const u=min(.38,radius/(hypot(x-a,y-b)||1));
          return [mix(x,a,u),mix(y,b,u)];
        };
        const [ax,ay]=near(outline[(i+outline.length-1)%outline.length]);
        const [bx,by]=near(outline[(i+1)%outline.length]);
        const steps=models.length===6?5:2;
        return Array.from({length:steps+1},(_,j):XY=>{
          const t=j/steps,u=1-t;
          return [u*u*ax+2*u*t*x+t*t*bx,u*u*ay+2*u*t*y+t*t*by];
        });
      });
    }
    bodies.push({outline,z,depth,tone,cut});
  }
  function panel(x:number,y:number,w:number,h:number,z:number,d:number,t:number,r=min(w,h)*.15){
    const outline:XY[]=[];
    const n=max(w,h)>.7?6:2;
    for(let i=0;i<4;i++){
      const a=x+(i===0||i===3?-1:1)*(w/2-r);
      const b=y+(i<2?-1:1)*(h/2-r);
      for(let j=0;j<=n;j++){
        const angle=PI/2*(i+2+j/n);
        outline.push([a+r*cos(angle),b+r*sin(angle)]);
      }
    }
    solid(outline,z,d,t,.035);
  }
  function code(s:number,y:number,z:number){
    for(const sign of [-1,1]){
      const chevron:XY[]=[[.37,-.48],[.59,-.48],[1,0],[.59,.48],[.37,.48],[.75,0]];
      solid(chevron.map(([a,b])=>[sign*a*s,y+b*s]),z,.19*s,sign===1?1:0);
    }
    solid([[.09*s,y-.7*s],[.31*s,y-.7*s],[-.09*s,y+.7*s],[-.31*s,y+.7*s]],z+.04,.21*s,2);
  }
  begin();code(.94,0,.1);
  // About — a miniature terminal with a raised keyboard.
  begin();
  panel(0,-.14,1.68,1.13,0,.115,2,.1);
  panel(0,-.14,1.58,1.015,.025,.04,3,.065);
  for(let i=0;i<3;i++)panel(-.62+i*.105,-.51,.065,.065,.07,.024,[4,1,0][i]);
  solid([[-.59,-.31],[-.34,-.14],[-.59,.03],[-.59,-.06],[-.46,-.14],[-.59,-.22]],.09,.04,0);
  panel(-.16,0,.27,.055,.09,.04,2);
  panel(.23,-.24,.65,.055,.09,.04,1);
  panel(.12,-.11,.43,.045,.09,.04,0);
  panel(0,.49,1.77,.115,.87,.96,2,.04);
  for(let j=0;j<3;j++)for(let i=-4;i<=4;i++)panel(i*.16,.42,.13,.035,.18+j*.16,.12,3,.008);
  panel(0,.42,.5,.026,.8,.18,5);
  // Projects — exploded stack of modules.
  begin();
  for(let i=0;i<3;i++){
    const y=.58-i*.57;
    panel(0,y,1.36,.21,.68,1.36,[5,1,3][i],.055);
    for(let j=0;j<4;j++)panel(-.51+j*.14,y,.085,.053,.696,.014,j===i?0:5);
  }
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
    panel(i*.39,-.76,.34,.16,.17+j*.39,.34,i===0&&j===0?0:5,.025);
  // Experience — rising columns with a bright, folded arrow.
  begin();
  for(let i=0;i<4;i++){
    const h=.32+i*.28;
    panel(-.65+i*.43,.73-h/2,.34,h,.17,.43,[3,1,1,0][i],.04);
  }
  solid([[-.9,-.07],[-.38,-.54],[.02,-.38],[.45,-.76],[.26,-.8],[.77,-.97],[.66,-.43],[.56,-.62],[.06,-.18],[-.35,-.34],[-.8,.08]],.26,.14,2);
  // Skills — processor package, contacts and inset die.
  begin();
  for(const s of [-1,1])for(let i=-3;i<=3;i++){
    panel(s*.78,i*.164,.27,.074,0,.09,4);
    panel(i*.164,s*.78,.074,.27,0,.09,4);
  }
  panel(0,0,1.4,1.4,.14,.29,3,.13);
  panel(0,0,1.12,1.12,.19,.045,0,.09);
  panel(0,0,1.03,1.03,.26,.07,2,.08);
  panel(0,0,.88,.88,.29,.03,3,.06);
  code(.34,0,.37);
  // Patent — wraparound headset with a split cyan visor.
  begin();
  panel(0,-.16,1.48,.61,-.48,.25,5);
  for(const s of [-1,1])panel(s*.84,-.05,.24,.42,.18,.79,3);
  const visor:XY[]=[[-.99,-.23],[-.81,-.44],[.81,-.44],[.99,-.23],[.91,.32],[.72,.47],[.29,.47],[.1,.25],[-.1,.25],[-.29,.47],[-.72,.47],[-.91,.32]];
  solid(visor,.22,.45,2);
  solid(visor.map(([x,y])=>[x*.94,y*.88]),.31,.085,3);
  for(const s of [-1,1]){
    solid([[s*.14,-.23],[s*.68,-.23],[s*.78,-.11],[s*.71,.19],[s*.36,.19],[s*.15,.04]],.36,.05,1);
    panel(s*.45,-.04,.28,.026,.38,.02,0);
  }
  panel(0,-.317,.17,.04,.335,.02,0);
  // Certifications — enamel shield with an inlaid check.
  begin();
  const shield:XY[]=[[0,-.94],[.78,-.64],[.69,.22],[.48,.58],[0,.94],[-.48,.58],[-.69,.22],[-.78,-.64]];
  for(let i=0;i<3;i++)solid(shield.map(([x,y])=>[x*(1-.13*i),y*(1-.13*i)]),i*.075,i?.07:.26,[2,1,3][i]);
  solid([[-.43,-.03],[-.3,-.17],[-.098,.02],[.295,-.39],[.43,-.25],[-.098,.31]],.29,.13,0);
  // Leadership — cut crystal peaks and summit pennant.
  begin();
  for(const s of [-1,1]){
    solid([[s*1,.57],[s*.62,-.21],[s*.18,.57]],-.22,.16,1);
  }
  panel(.06,-.66,.042,.68,0,.066,2);
  solid([[.08,-1],[.6,-.84],[.08,-.67]],.025,.05,0);
  solid([[-.77,.67],[.06,-.51],[.84,.67]],.16,.33,1);
  solid([[.06,-.51],[.84,.67],[.19,.67]],.18,.015,3,0);
  solid([[-.23,-.1],[.06,-.51],[.34,-.1],[.1,-.19],[-.05,-.06],[-.105,-.17]],.2,.02,2,0);
  // Contact — folded paper jet.
  begin();
  solid([[-.47,.14],[.82,-.76],[-.27,.78]],-.1,.11,3);
  solid([[-.27,.78],[.82,-.76],[.09,.39]],.01,.08,1);
  solid([[-1,-.11],[.82,-.76],[-.47,.14]],.09,.08,0);
  solid([[-.26,.25],[.82,-.76],[.47,.8]],.16,.14,2);
  return models;
}
const chapters=['hero','about','projects','experience','skills','patent','certifications','leadership','contact'];
const names=['Developer','About','Projects','Experience','Skills','Patents','Certifications','Leadership','Contact'];
const tilts=[-.12,-.39,-.46,-.19,-.31,-.25,-.12,-.09,.14];
const turns=[-.19,-.37,.68,.34,-.41,.38,-.32,.28,-.32];
const clamp=(n:number)=>min(1,max(0,n));
const ease=(n:number)=>n*n*n*(n*(n*6-15)+10);
const mix=(a:number,b:number,p:number)=>a+(b-a)*p;

// Pair the main housings in draw order. Small inlays retract flush with their
// parent before its outline changes, then extend out of the new surface.
const links:number[][][]=[
  [[0,0],[1,1],[2,9]],
  [[0,0],[1,5],[9,10]],
  [[0,0],[5,1],[10,2],[22,3]],
  [[0,28],[1,29],[2,30],[3,31],[4,34]],
  [[28,3],[29,4],[30,5],[31,7],[34,9]],
  [[3,0],[4,1],[5,2],[7,3]],
  [[0,0],[1,1],[2,4],[3,6]],
  [[0,0],[1,1],[4,2],[5,3]]
];

function contour(points:XY[]){
  const lengths=[0];
  points.forEach(([x,y],i)=>{
    const [a,b]=points[(i+1)%points.length];
    lengths.push(lengths[i]+hypot(a-x,b-y));
  });
  const knots=lengths.map(n=>n/lengths[points.length]);
  function at(t:number):XY{
    t=(t+1)%1;
    let i=0;
    while(i<points.length-1 && t>=knots[i+1])i++;
    const k=(t-knots[i])/(knots[i+1]-knots[i]||1);
    const [x,y]=points[i], [a,b]=points[(i+1)%points.length];
    return [mix(x,a,k),mix(y,b,k)];
  }
  return {knots,at};
}

function connect(a:Body[],b:Body[],pairs:number[][]){
  const tracks:{from:Body,to:Body,kind:number}[]=[];
  let left=0,right=0;
  for(const [i,j] of [...pairs,[a.length,b.length]]){
    for(;left<i;left++)tracks.push({from:a[left],to:a[left],kind:-1});
    for(;right<j;right++)tracks.push({from:b[right],to:b[right],kind:1});
    if(i===a.length)break;
    const f=a[i],g=b[j], u=contour(f.outline),v=contour(g.outline);
    // Find the cyclic correspondence with the least vertex travel. Preserve
    // corners from both perimeters so chapter boundaries are exact.
    let shift=0,best=Infinity;
    for(let s=0;s<64;s++){
      let score=0;
      for(let n=0;n<32;n++){
        const [x,y]=u.at(n/32),[h,k]=v.at(n/32+s/64);
        score+=(x-h)**2+(y-k)**2;
      }
      if(score<best){best=score;shift=s/64;}
    }
    const samples=[...u.knots,...v.knots.map(t=>(t-shift+1)%1)].sort((x,y)=>x-y)
      .filter((t,k,list)=>t<.999999 && (!k||t-list[k-1]>.000001));
    tracks.push({from:{...f,outline:samples.map(u.at)},
      to:{...g,outline:samples.map(t=>v.at(t+shift))},kind:0});
    left++;right++;
  }
  return tracks;
}

// Studio lighting ramps for anodized blue, violet glass, aluminum,
// black glass, gold contacts and graphite.
const finishes=[
  [0xcfffff,0x5fe7ff,0x1287ad,0x043751],
  [0xe3deff,0x9487ff,0x4633a2,0x17133c],
  [0xffffff,0xd8e1f4,0x7c8ca9,0x303c55],
  [0x687892,0x253451,0x0d1425,0x030710],
  [0xfff5cc,0xf2bf76,0xa2682d,0x553219],
  [0xa0afca,0x576980,0x293546,0x0e1521]
];
function tint(a:number,b:number,t:number){
  const channel=(s:number)=>Math.round(mix((a>>s)&255,(b>>s)&255,t));
  return 'rgb('+channel(16)+','+channel(8)+','+channel(0)+')';
}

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
  const launch=useRef<HTMLCanvasElement>(null);
  const ref=useRef<HTMLCanvasElement>(null);
  const label=useRef<HTMLSpanElement>(null);
  useEffect(()=>{
    const canvas=ref.current!;
    const context=canvas.getContext('2d');
    if(!context) return;
    const c=context, ink=palette();
    const stage=canvas.parentElement!;
    const caption=label.current!;
    const sections=chapters.map(id=>document.getElementById(id)!);
    const count=960, models=sculptures();
    const overlay=launch.current!;
    const transfer=overlay.getContext('2d')!;
    const word=document.querySelector<SVGSVGElement>('.nameplate svg')!;
    const home=document.querySelector<HTMLElement>('.home-content')!;
    const glyphs=Array.from(word.querySelectorAll<SVGPathElement>('[data-glyph]'));
    const lengths=glyphs.map(path=>path.getTotalLength());
    const seeds=Array.from({length:count},(_,i)=>{
      const at=i*glyphs.length/count;
      const j=floor(at);
      return glyphs[j].getPointAtLength(lengths[j]*(at-j));
    });
    const marks=models[0].map(f=>f.outline.map(([x,y])=>point(x,y,f.z)));
    const paths=links.map((pairs,i)=>connect(models[i],models[i+1],pairs));
    const dust=Array.from({length:230},(_,i)=>[tau*i*.618034,.58+((i*.359)%1)*.64,((i*.841)%1)]);
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    let width=0,height=0,frame=0,last=0,time=0,current=-1;
    let px=0,py=0,focus=0,quiet=false,tracking=false;
    let mouseX=0,mouseY=0,originX=0,originY=0,elapsed=0;
    let anchors:number[]=[], ranges:number[]=[];
    let position=scrollY, mobile=false, travel=0, vertical=0;
    function measure(){
      mobile=innerWidth<900;
      const focalLine=innerHeight*(mobile ? .57 : .5);
      anchors=sections.map(s=>s.getBoundingClientRect().top+scrollY-focalLine);
      ranges=anchors.map((y,i)=>min(innerHeight*.88,
        (i ? y-anchors[i-1] : innerHeight)*.91,
        (i+1<anchors.length ? anchors[i+1]-y : innerHeight)*.91));
      travel=mobile ? max(0,(innerWidth-width)/2-54) : innerWidth*.31;
      vertical=mobile ? min(10,height*.065) : min(innerHeight*.16,(innerHeight-height*.72)*.32);
    }
    let idle=true;
    function draw(){
      if(!width||!height||!anchors.length)return;
      // No animation loop or canvas paint while the visitor is at the top.
      const distance=max(0,position);
      const introEnd=min(innerHeight*.32,anchors[1]*.73);
      const progress=clamp(distance/max(1,introEnd));
      const show=quiet ? Number(distance>anchors[1]) : ease(clamp((progress-.80)*5));
      const flying=!quiet && progress>0 && progress<1;
      stage.style.opacity=String(show);
      overlay.style.visibility=flying?'visible':'hidden';
      const fade=quiet ? 0 : ease(clamp(progress*1.32));
      home.style.setProperty('--home-alpha',String(1-fade));
      home.style.visibility=fade===1?'hidden':'visible';
      document.body.classList.toggle('past-home',distance>introEnd*.6);
      if(distance<.25 && scrollY<.25) {
        idle=true;
        stage.style.opacity='0';
        overlay.style.visibility='hidden';
        home.style.setProperty('--home-alpha','1');
        return;
      }
      let step=0;
      for(let i=1;i<anchors.length;i++) {
        const start=i===1 ? introEnd : anchors[i]-ranges[i]*.5;
        const end=anchors[i]+ranges[i]*.5;
        const u=clamp((position-start)/max(1,end-start));
        step+=u*u*(3-2*u);
      }
      const section=Math.round(step);
      if(section!==current){
        current=section;
        caption.textContent='0'+(section+1)+'  /  '+names[section];
      }
      const index=min(models.length-2,floor(step));
      const p=quiet ? section-index : step-index;
      const surge=sin(PI*p);
      const direction=index%2===0 ? 1 : -1;
      const side=direction*(1-2*p);
      // Each crossing passes through the whitespace between adjacent sections.
      const drift=quiet ? 0 : sin(position/max(1,innerHeight)*3.4);
      const fromName=index===0 && !mobile && !quiet;
      const xOffset=index===0 && !quiet ? -travel*(mobile ? .94 : .984+.016*drift)*p : side*travel*(mobile ? .94 : .984+.016*drift);
      const rise=mobile && index===0 && !quiet ? (1-ease(p))*(innerHeight*.45-height/2) : 0;
      stage.style.setProperty("--veil",String(mobile && index===0 && !quiet ? ease(p) : 1));
      const yOffset=quiet ? 0 : rise+vertical*((fromName ? .32 : 1.05)*sin(tau*p)+.15*drift);
      const target=mobile ? canvas : stage;
      target.style.transform='translate3d('+xOffset.toFixed(2)+'px,'+yOffset.toFixed(2)+'px,0)';
      caption.style.opacity=String(index===0 && p<.5 ? 0 : 1-ease(clamp(surge*1.6)));
      const bridge=quiet ? 0 : ease(clamp((surge-.16)/.84));
      const radius=min(width,height)*(mobile ? .365 : .34)*(1-.09*bridge+.048*sin(tau*p));
      // Track the moving object in viewport coordinates, including during scroll.
      const dx=(mouseX-originX-xOffset)/radius;
      const dy=(mouseY-originY-yOffset)/radius;
      const distanceToModel=hypot(dx,dy);
      const weight=tracking && !quiet ? 1-ease(clamp((distanceToModel-1.05)/1.75)) : 0;
      const follow=1-Math.exp(-elapsed/(weight>0 ? 84 : 175));
      px+=(Math.tanh(dx*1.3)*weight-px)*follow;
      py+=(Math.tanh(dy*1.3)*weight-py)*follow;
      focus+=(weight-focus)*follow;
      const response=(1-.65*bridge)*show;
      const float=1-.9*focus*response;
      // Positive depth projects left and up for positive yaw and pitch.
      const baseYaw=mix(turns[index],turns[index+1],p)*(1-.18*bridge);
      const baseTilt=mix(tilts[index],tilts[index+1],p)*(1-.14*bridge);
      const yaw=max(-1.04,min(1.04,baseYaw*(1-.36*focus*response)
        +.19*sin(tau*p)*direction+.16*sin(time*.68)*float-px*.69*response));
      const tilt=max(-.86,min(.69,baseTilt+.065*sin(time*.89)*float-py*.46*response));
      const roll=.045*sin(time*.65)*float+direction*.11*sin(tau*p)+px*.065*response;
      const cy=cos(yaw),sy=sin(yaw),ct=cos(tilt),st=sin(tilt),cr=cos(roll),sr=sin(roll);
      const cx=width*.5,center=height*.5+radius*.032*sin(time*1.1)*float;
      c.clearRect(0,0,width,height);
      const halo=c.createRadialGradient(cx,center,0,cx,center,radius*1.46);
      halo.addColorStop(0,'rgba(86,67,236,.22)');halo.addColorStop(1,'rgba(82,57,255,0)');
      c.fillStyle=halo;c.fillRect(0,0,width,height);
      c.fillStyle='#a6d9ff';
      for(const [angle,d,seed] of dust){
        const phase=angle+time*.07+step*.7;
        const wake=direction*surge*(seed-.5)*radius*1.4;
        const r=radius*d*(1+surge*.18);
        const size=(mobile? 0.65:1.2)*(seed+.38);
        c.globalAlpha=.24+.38*seed;
        const sx=cx+cos(phase)*r*(1-.36*surge)+wake;
        const sy=center+sin(phase)*r*(1-.76*surge)+wake*.19*direction;
        c.fillRect(sx,sy,size*(1+surge*3*seed),size);
      }
      c.globalAlpha=1;
      function project(x:number,y:number,z:number):P{
        const h=x*cy-z*sy, v=x*sy+z*cy, k=y*ct-v*st, depth=y*st+v*ct;
        const scale=radius*4.8/(4.8-depth);
        return point(cx+(h*cr-k*sr)*scale,center+(k*cr+h*sr)*scale,depth);
      }
      if(flying){
        const box=word.getBoundingClientRect(), dest=canvas.getBoundingClientRect();
        transfer.clearRect(0,0,innerWidth,innerHeight);
        transfer.globalAlpha=ease(clamp(progress*5))*(1-show);
        const unit=box.width/852;
        seeds.forEach((seed,i)=>{
          const path=marks[i%3], at=i/count*path.length, j=floor(at);
          const v=path[j], w=path[(j+1)%path.length];
          const dot=project(mix(v[0],w[0],at-j),mix(v[1],w[1],at-j),v[2]);
          const t=ease(clamp(progress+.11*sin(PI*progress)*(1-seed.x/426)));
          const lift=sin(PI*t), angle=i/count*tau*3+progress*3;
          const x=mix(box.left+seed.x*unit,dest.left+dot[0],t)+lift*min(60,innerWidth*.08)*cos(angle);
          const y=mix(box.top+seed.y*unit,dest.top+dot[1],t)+lift*min(78,innerHeight*.1)*sin(angle);
          const size=max(1,mix(5*unit,radius*.021,t)*(1-.73*lift));
          transfer.drawImage(ink[floor((i/count+.05*time)*48)%48],x-size,y-size,size*2,size*2);
        });
      }
      if(!show)return;
      const morph=p*p*(3-2*p);
      const shadowY=center+radius*(1.08+.03*cos(time));
      c.save();
      c.translate(cx,shadowY);c.scale(1,.095);
      const shadow=c.createRadialGradient(0,0,0,0,0,radius*.93);
      shadow.addColorStop(0,'#020416cc');shadow.addColorStop(.65,'#16173466');shadow.addColorStop(1,'#13132900');
      c.fillStyle=shadow;c.fillRect(-radius,-radius,radius*2,radius*2);c.restore();

      for(const {from,to,kind} of paths[index]){
        const detail=kind===0 ? 1 : 1-ease(clamp((kind<0?p:1-p)/.34));
        if(detail<.002)continue;
        const t=kind===0?morph:0;
        const z=mix(from.z,to.z,t), depth=mix(from.depth,to.depth,t)*detail;
        const cut=mix(from.cut,to.cut,t);
        let x0=0,y0=0;
        const contour=from.outline.map(([x,y],i):XY=>{
          const x1=mix(x,to.outline[i][0],t),y1=mix(y,to.outline[i][1],t);
          x0+=x1;y0+=y1;
          return [x1,y1];
        });
        x0/=contour.length;y0/=contour.length;
        const ring=(s:number,d:number)=>contour.map(([x,y])=>{
          const anchor=.72+.28*detail;
          return project(x0*anchor+(x-x0)*s*detail,y0*anchor+(y-y0)*s*detail,d*anchor);
        });
        const rear=ring(1,z-depth),rim=ring(1,z-min(depth*.32,.032)),front=ring(1-cut,z);
        const colors=finishes[from.tone].map((value,i)=>tint(value,finishes[to.tone][i],t));
        const l=min(...front.map(v=>v[0])),r=max(...front.map(v=>v[0]));
        const top=min(...front.map(v=>v[1])),bottom=max(...front.map(v=>v[1]));
        const big=r-l>radius*.32 && bottom-top>radius*.15;
        c.globalAlpha=detail;
        c.lineJoin='round';
        // Render closed side walls and bevels. The projected edge normal
        // determines which of the two studio strip lights it reflects.
        for(const bevel of [false,true]){
          const back=bevel?rim:rear,face=bevel?front:rim;
          for(let i=0;i<face.length;i++){
            const j=(i+1)%face.length;
            const [x,y]=back[i],[u,v]=back[j],[a,b]=face[j],[h,k]=face[i];
            const dx=u-x,dy=v-y;
            if(dx*(b-y)-dy*(a-x)+(a-x)*(k-y)-(b-y)*(h-x)<=.001)continue;
            const normal=Math.atan2(dy,dx);
            const light=.5+.5*cos(normal+.65+yaw*.7);
            const glint=Math.pow(Math.abs(cos(normal+.35-yaw)),14);
            const shade=bevel?clamp(.1+.6*light+.4*glint):clamp(.07+.48*light+.26*glint);
            const g=c.createLinearGradient(x,y,(x+h)/2,(y+k)/2);
            g.addColorStop(0,colors[bevel?2:3]);
            g.addColorStop(1,colors[bevel?0:1]);
            c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineTo(a,b);c.lineTo(h,k);c.closePath();
            c.fillStyle=colors[3];c.fill();c.strokeStyle=colors[3];c.lineWidth=.55;c.stroke();
            c.globalAlpha=detail*shade;c.fillStyle=g;c.fill();c.strokeStyle=g;c.stroke();
            c.globalAlpha=detail;
          }
        }
        c.beginPath();
        for(const [x,y] of front)c.lineTo(x,y);
        c.closePath();
        const sheen=clamp(.36+.21*sin(time*.72+yaw*3+top*.009));
        const finish=c.createLinearGradient(l,top,r,bottom);
        finish.addColorStop(0,colors[0]);finish.addColorStop(.13,colors[1]);
        finish.addColorStop(.63,colors[2]);finish.addColorStop(.94,colors[3]);finish.addColorStop(1,colors[2]);
        c.fillStyle=finish;c.fill();
        if(big){
          c.save();c.clip();
          const reflection=c.createLinearGradient(l,top,r,top+(bottom-top)*.53);
          reflection.addColorStop(0,'#ffffff00');
          reflection.addColorStop(sheen-.14,'#ffffff04');
          reflection.addColorStop(sheen,'#dcefff47');
          reflection.addColorStop(sheen+.019,'#c2eaff0b');
          reflection.addColorStop(.86,'#86baff00');
          reflection.addColorStop(1,'#a1baff38');
          c.fillStyle=reflection;c.fillRect(l,top,r-l,bottom-top);
          c.restore();
          const lip=c.createLinearGradient(l,top,l,bottom);
          lip.addColorStop(0,'#ffffffc4');lip.addColorStop(.55,'#abc4ff22');lip.addColorStop(1,'#a7dfff77');
          c.strokeStyle=lip;c.lineWidth=mobile ? .52 : 1;c.stroke();
        }
      }
      c.globalAlpha=1;
    }
    function tick(now:number){
      const moving=Math.abs(scrollY-position)>.2;
      if(now-last>=(moving || focus>.01 ? 12 : 31)){
        const dt=min(50,now-last);
        time+=dt/1000;last=now;
        // Dampen wheel steps while keeping the crossing aligned on fast flings.
        const delta=scrollY-position;
        const limit=innerHeight*.08;
        position=scrollY-min(limit,max(-limit,delta*Math.exp(-dt/78)));
        elapsed=dt;
        draw();
      }
      if(!idle) frame=requestAnimationFrame(tick);
    }
    function sync(){
      cancelAnimationFrame(frame);
      quiet=reduce.matches||document.documentElement.classList.contains('motion-off');
      if(document.hidden || quiet){
        leave();
        px=py=focus=0;
      }
      if(document.hidden)return;
      idle=false;
      if(quiet||scrollY<=0){position=scrollY;px=py=focus=0;draw();}
      else frame=requestAnimationFrame(tick);
    }
    function resize(){
      width=canvas.clientWidth;height=canvas.clientHeight;
      const ratio=min(devicePixelRatio,2);
      canvas.width=width*ratio;canvas.height=height*ratio;
      c.setTransform(ratio,0,0,ratio,0,0);
      const res=min(1.5,devicePixelRatio);
      overlay.width=innerWidth*res;overlay.height=innerHeight*res;
      transfer.setTransform(res,0,0,res,0,0);
      measure();
      position=scrollY;
      stage.style.removeProperty('transform');
      canvas.style.removeProperty('transform');
      const rect=canvas.getBoundingClientRect();
      originX=rect.left+rect.width/2;
      originY=rect.top+rect.height/2;
      sync();
    }
    function scroll(){
      if(quiet){position=scrollY;draw();}
      else if(idle && scrollY>0) sync();
    }
    function leave(){tracking=false;}
    function move(e:PointerEvent){
      if(quiet || e.pointerType!=='mouse'){leave();return;}
      mouseX=e.clientX;
      mouseY=e.clientY;
      tracking=true;
    }
    const layout=new ResizeObserver(resize);
    layout.observe(canvas);
    sections.forEach(s=>layout.observe(s));
    const settings=new MutationObserver(sync);
    settings.observe(document.documentElement,{attributes:true,attributeFilter:['class']});
    reduce.addEventListener('change',sync);
    window.addEventListener('resize',resize);
    window.addEventListener('scroll',scroll,{passive:true});
    window.addEventListener('pointermove',move,{passive:true});
    window.addEventListener('blur',leave);
    document.documentElement.addEventListener('pointerleave',leave);
    window.addEventListener('pointercancel',leave);
    document.addEventListener('visibilitychange',sync);
    resize();
    return ()=>{
      cancelAnimationFrame(frame);layout.disconnect();settings.disconnect();
      document.body.classList.remove("past-home");
      reduce.removeEventListener('change',sync);
      window.removeEventListener('resize',resize);
      window.removeEventListener('scroll',scroll);
      window.removeEventListener('pointermove',move);
      window.removeEventListener('blur',leave);
      document.documentElement.removeEventListener('pointerleave',leave);
      window.removeEventListener('pointercancel',leave);
      document.removeEventListener('visibilitychange',sync);
    };
  },[]);
  return (
    <>
    <canvas className="name-transfer" ref={launch} aria-hidden="true" />
    <aside className="scroll-art" aria-hidden="true">
      <canvas ref={ref} />
      <span ref={label}>01 / Developer</span>
    </aside>
    </>
  );
}
