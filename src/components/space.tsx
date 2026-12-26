'use client';

import { useEffect, useRef } from 'react';

type P = [number,number,number];
type XY = [number,number];
type Face = { vertices:P[], tone:number, edge:number };
const {sin,cos,PI,hypot,min,max,floor} = Math;
const tau = PI*2;
const point = (x:number,y:number,z=0):P => [x,y,z];

// Build layered solids with a cut bevel, in camera-facing coordinates.
function sculptures(){
  const models:Face[][]=[];
  let faces:Face[]=[];
  function begin(){faces=[];models.push(faces);}
  function solid(outline:XY[],z:number,depth:number,tone:number,cut=.06){
    if(outline.reduce((sum,[x,y],i)=>{
      const [a,b]=outline[(i+1)%outline.length];
      return sum+x*b-y*a;
    },0)<0)outline.reverse();
    const ring=(d:number,scale:number)=>{
      const cx=outline.reduce((s,v)=>s+v[0],0)/outline.length;
      const cy=outline.reduce((s,v)=>s+v[1],0)/outline.length;
      return outline.map(([x,y])=>point(cx+(x-cx)*scale,cy+(y-cy)*scale,d));
    };
    const rear=ring(z-depth,1), rim=ring(z-min(depth*.35,.045),1), front=ring(z,1-cut);
    for(let i=0;i<outline.length;i++){
      const j=(i+1)%outline.length;
      faces.push({vertices:[rear[i],rear[j],rim[j],rim[i]],tone,edge:-1},
        {vertices:[rim[i],rim[j],front[j],front[i]],tone,edge:1});
    }
    faces.push({vertices:front,tone,edge:0});
  }
  function panel(x:number,y:number,w:number,h:number,z:number,d:number,t:number,r=min(w,h)*.15){
    const l=x-w/2,b=y+h/2,a=y-h/2,q=x+w/2;
    solid([[l+r,a],[q-r,a],[q,a+r],[q,b-r],[q-r,b],[l+r,b],[l,b-r],[l,a+r]],z,d,t);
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
  panel(0,-.14,1.68,1.13,0,.16,1,.1);
  panel(0,-.14,1.54,.99,.045,.04,3,.065);
  for(let i=0;i<3;i++)panel(-.62+i*.105,-.51,.065,.065,.07,.024,[4,1,0][i]);
  solid([[-.59,-.31],[-.34,-.14],[-.59,.03],[-.59,-.06],[-.46,-.14],[-.59,-.22]],.09,.04,0);
  panel(-.16,0,.27,.055,.09,.04,2);
  panel(.23,-.24,.65,.055,.09,.04,1);
  panel(.12,-.11,.43,.045,.09,.04,0);
  panel(0,.49,1.77,.115,.87,.96,2,.04);
  for(let j=0;j<3;j++)for(let i=-4;i<=4;i++)panel(i*.16,.42,.13,.035,.18+j*.16,.12,3,.008);
  panel(0,.42,.5,.03,.8,.18,1);
  // Projects — exploded stack of modules.
  begin();
  for(let i=0;i<3;i++){
    const y=.58-i*.57;
    panel(0,y,1.36,.21,.68,1.36,[1,0,3][i],.055);
    for(let j=0;j<4;j++)panel(-.51+j*.14,y,.085,.053,.696,.014,j===i?4:2);
  }
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
    panel(i*.39,-.76,.34,.16,.17+j*.39,.34,i===0&&j===0?0:1,.025);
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
    panel(s*.78,i*.164,.27,.074,0,.09,2);
    panel(i*.164,s*.78,.074,.27,0,.09,2);
  }
  panel(0,0,1.4,1.4,.14,.29,3,.13);
  panel(0,0,1.12,1.12,.19,.045,0,.09);
  panel(0,0,1.03,1.03,.26,.07,1,.08);
  panel(0,0,.88,.88,.29,.03,3,.06);
  code(.34,0,.37);
  // Patent — wraparound headset with a split cyan visor.
  begin();
  panel(0,-.16,1.48,.61,-.48,.25,1);
  for(const s of [-1,1])panel(s*.84,-.05,.24,.42,.18,.79,3);
  const visor:XY[]=[[-.99,-.23],[-.81,-.44],[.81,-.44],[.99,-.23],[.91,.32],[.72,.47],[.29,.47],[.1,.25],[-.1,.25],[-.29,.47],[-.72,.47],[-.91,.32]];
  solid(visor,.22,.45,2);
  solid(visor.map(([x,y])=>[x*.94,y*.88]),.31,.085,3);
  for(const s of [-1,1]){
    solid([[s*.14,-.23],[s*.68,-.23],[s*.78,-.11],[s*.71,.19],[s*.36,.19],[s*.15,.04]],.36,.05,1);
    panel(s*.45,-.04,.39,.048,.38,.02,0);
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
    const marks=models[0].filter(f=>!f.edge).map(f=>f.vertices);
    const dust=Array.from({length:230},(_,i)=>[tau*i*.618034,.58+((i*.359)%1)*.64,((i*.841)%1)]);
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    let width=0,height=0,frame=0,last=0,time=0,current=-1;
    let mx=0,my=0,px=0,py=0,quiet=false;
    let anchors:number[]=[], ranges:number[]=[];
    let position=scrollY, mobile=false, travel=0, vertical=0;
    function measure(){
      mobile=innerWidth<900;
      const focus=innerHeight*(mobile ? .57 : .5);
      anchors=sections.map(s=>s.getBoundingClientRect().top+scrollY-focus);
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
      const a=models[index], b=models[index+1];
      const bridge=quiet ? 0 : ease(clamp((surge-.16)/.84));
      const radius=min(width,height)*(mobile ? .365 : .34)*(1-.09*bridge+.048*sin(tau*p));
      const yaw=mix(turns[index],turns[index+1],p)*(1-bridge)+.33*sin(tau*p)*direction+.16*sin(time*.68)+px*.2;
      const tilt=mix(tilts[index],tilts[index+1],p)*(1-bridge)+.08*sin(time*.89)+py*.13;
      const roll=.045*sin(time*.65)+direction*.24*sin(tau*p);
      const cy=cos(yaw),sy=sin(yaw),ct=cos(tilt),st=sin(tilt),cr=cos(roll),sr=sin(roll);
      const cx=width*.5,center=height*.5+radius*.032*sin(time*1.1);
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
      // Project in perspective and paint back to front. Each face leaves its own
      // solid on an arc, turning edge-on as the next sculpture takes its place.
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
      const paletteStops=[
        ['#e3ffff','#45f9ef','#118adb','#1251bc'],
        ['#efeaff','#a995ff','#6347ee','#302081'],
        ['#ffffff','#c9efff','#849cf6','#51469d'],
        ['#6476bc','#26336c','#101839','#090e27'],
        ['#fffdd4','#ffda91','#fb8477','#bb3877']
      ];
      const painted:{points:P[],depth:number,tone:number,edge:number,alpha:number}[]=[];
      function assemble(model:Face[],amount:number,sign:number){
        if(amount>=1)return;
        model.forEach(({vertices,tone,edge},i)=>{
          const seed=(i*.618034+tone*.17)%1;
          const phase=seed*tau+index*1.7;
          const open=ease(clamp((amount-seed*.22)/.78));
          if(open>=1 || (edge!==0 && open>.53))return;
          let x=0,y=0,z=0;
          for(const v of vertices){x+=v[0];y+=v[1];z+=v[2];}
          x/=vertices.length;y/=vertices.length;z/=vertices.length;
          const spin=sign*direction*open*(2.6+seed*2);
          const angle=phase+spin+time*.32;
          const spread=(.45+((i*.413)%1)*.75)*sin(open*PI*.79);
          const dx=x*(1-open)+spread*cos(angle);
          const dy=y*(1-open)+spread*sin(angle)*(.84+.14*cos(index));
          const dz=z*(1-open)+spread*sin(phase*4+spin);
          const size=1-.75*open;
          const points=vertices.map(([u,v,w])=>{
            const a=(u-x)*size,b=(v-y)*size,d=(w-z)*size;
            return project(dx+a*cos(spin)-b*sin(spin),dy+(a*sin(spin)+b*cos(spin))*cos(spin*.65)-d*sin(spin*.65),
              dz+d*cos(spin*.65)+(a*sin(spin)+b*cos(spin))*sin(spin*.65));
          });
          let area=0,depth=0;
          points.forEach(([a,b,d],j)=>{
            const next=points[(j+1)%points.length];
            area+=a*next[1]-b*next[0];depth+=d;
          });
          if(area<.12 && (open<.04||Math.abs(area)<.12))return;
          // Keep inlaid details above their housings until the faces lift apart.
          painted.push({points,tone,edge,depth:mix(i/model.length,depth/points.length,ease(clamp(open*3))),alpha:edge===0 ? 1-ease(clamp((open-.65)/.35)) : 1-ease(clamp((open-.16)/.37))});
        });
      }
      assemble(a,clamp((p-.08)/.72),1);
      assemble(b,clamp((.92-p)/.72),-1);
      painted.sort((a,b)=>a.depth-b.depth);
      c.lineJoin='round';
      for(const {points,tone,edge,alpha} of painted){
        c.globalAlpha=alpha;
        c.beginPath();
        let l=width,r=0,t=height,bottom=0;
        for(const [x,y] of points){
          c.lineTo(x,y);l=min(l,x);r=max(r,x);t=min(t,y);bottom=max(bottom,y);
        }
        c.closePath();
        const colors=paletteStops[tone];
        if(edge){
          const dx=points[1][0]-points[0][0],dy=points[1][1]-points[0][1];
          const light=(dx-dy)/(hypot(dx,dy)||1);
          c.fillStyle=colors[edge>0 ? light>.4?0:light>-.6?1:2 : light>0?2:3];
        }else{
          const sheen=.34+.17*sin(time*.86+yaw*4+t*.014);
          const g=c.createLinearGradient(l,t,r,bottom);
          g.addColorStop(0,colors[0]);g.addColorStop(sheen,colors[1]);
          g.addColorStop(sheen+.08,colors[1]);g.addColorStop(.85,colors[2]);g.addColorStop(1,colors[3]);
          c.fillStyle=g;
        }
        c.fill();
        c.lineWidth=mobile ? .48 : .78;
        c.strokeStyle=edge<0?'#726df059':'#d0faff88';
        c.stroke();
      }
      c.globalAlpha=1;
    }
    function tick(now:number){
      const moving=Math.abs(scrollY-position)>.2;
      if(now-last>=(moving ? 12 : 31)){
        const dt=min(50,now-last);
        time+=dt/1000;last=now;
        // Dampen wheel steps while keeping the crossing aligned on fast flings.
        const delta=scrollY-position;
        const limit=innerHeight*.08;
        position=scrollY-min(limit,max(-limit,delta*Math.exp(-dt/78)));
        const follow=1-Math.exp(-dt/210);
        px+=(mx-px)*follow;py+=(my-py)*follow;
        draw();
      }
      if(!idle) frame=requestAnimationFrame(tick);
    }
    function sync(){
      cancelAnimationFrame(frame);
      quiet=reduce.matches||document.documentElement.classList.contains('motion-off');
      if(document.hidden)return;
      idle=false;
      if(quiet||scrollY<=0){position=scrollY;px=py=0;draw();}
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
      sync();
    }
    function scroll(){
      if(quiet){position=scrollY;draw();}
      else if(idle && scrollY>0) sync();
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
      document.body.classList.remove("past-home");
      reduce.removeEventListener('change',sync);
      window.removeEventListener('resize',resize);
      window.removeEventListener('scroll',scroll);
      window.removeEventListener('pointermove',move);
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
