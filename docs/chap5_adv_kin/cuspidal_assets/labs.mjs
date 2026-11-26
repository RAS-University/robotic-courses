import { PI, wrap, fk, section, determinant, inverseSection, singularCurves, liftSectionPath, realRoots, cuspWitness } from './model.mjs';
import { searchAspectPath } from './aspect_planner.mjs';

const colors=['#b33227','#245e96','#277448','#8b4b91'];
const $=(host,selector)=>host.querySelector(selector);
const fmt=x=>Math.abs(x)<1e-9?'0.000':x.toFixed(3);

function plot(canvas,xr,yr,xlabel,ylabel) {
  const width=Math.max(250,canvas.clientWidth),height=Math.max(200,canvas.clientHeight),ratio=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
  const ctx=canvas.getContext('2d');ctx.scale(ratio,ratio);ctx.clearRect(0,0,width,height);
  const box={left:60,top:21,width:width-76,height:height-64};
  const point=([x,y])=>[box.left+(x-xr[0])/(xr[1]-xr[0])*box.width,box.top+(yr[1]-y)/(yr[1]-yr[0])*box.height];
  ctx.font='12px sans-serif';ctx.fillStyle='#334155';ctx.strokeStyle='#c6d0db';ctx.lineWidth=1;
  for(let i=0;i<=4;i++) {
    const x=xr[0]+i*(xr[1]-xr[0])/4,y=yr[0]+i*(yr[1]-yr[0])/4;
    const [px]=point([x,0]),[,py]=point([0,y]);
    ctx.beginPath();ctx.moveTo(px,box.top);ctx.lineTo(px,box.top+box.height);ctx.stroke();
    ctx.beginPath();ctx.moveTo(box.left,py);ctx.lineTo(box.left+box.width,py);ctx.stroke();
    ctx.textAlign='center';ctx.fillText(fmt(x),px,height-25);ctx.textAlign='right';ctx.fillText(fmt(y),box.left-5,py+4);
  }
  ctx.textAlign='center';ctx.fillText(xlabel,box.left+box.width/2,height-6);
  ctx.save();ctx.translate(13,box.top+box.height/2);ctx.rotate(-PI/2);ctx.fillText(ylabel,0,0);ctx.restore();
  return {ctx,box,point,xr,yr,fromEvent(event){const r=canvas.getBoundingClientRect();const x=event.clientX-r.left,y=event.clientY-r.top;
    if(x<box.left||x>box.left+box.width||y<box.top||y>box.top+box.height)return null;
    return [xr[0]+(x-box.left)/box.width*(xr[1]-xr[0]),yr[1]-(y-box.top)/box.height*(yr[1]-yr[0])];}};
}
function line(p,points,color='#172b43',width=2,periodic=false) {
  const {ctx}=p;ctx.save();ctx.beginPath();ctx.rect(p.box.left,p.box.top,p.box.width,p.box.height);ctx.clip();
  ctx.beginPath();let previous=null;
  for(const q of points) {
    const xy=p.point(q),jump=previous&&periodic&&q.some((x,i)=>Math.abs(x-previous[i])>PI);
    if(!previous||jump)ctx.moveTo(...xy);else ctx.lineTo(...xy);previous=q;
  }
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();ctx.restore();
}
function dot(p,q,color,label,radius=6) {
  const {ctx}=p,[x,y]=p.point(q);ctx.beginPath();ctx.arc(x,y,radius,0,2*PI);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=1.5;ctx.stroke();
  if(label!=null){ctx.font='bold 12px sans-serif';ctx.fillStyle=color;
    const flip=x+8+ctx.measureText(String(label)).width>p.box.left+p.box.width;
    ctx.textAlign=flip?'right':'left';ctx.fillText(String(label),x+(flip?-8:8),y-7);}
}
function observe(host,draw) { const r=new ResizeObserver(draw);r.observe(host);window.addEventListener('pagehide',()=>r.disconnect(),{once:true}); }
function animation(host,slider,button,draw,duration=6500) {
  let frame=null,start=0;
  function stop(){if(frame!=null)cancelAnimationFrame(frame);frame=null;button.textContent='Play';button.setAttribute('aria-pressed','false');}
  function tick(time){if(document.hidden||!host.getBoundingClientRect().height||host.getBoundingClientRect().bottom<0||host.getBoundingClientRect().top>innerHeight){stop();return;}
    slider.value=Math.min(1,(time-start)/duration);draw();if(Number(slider.value)<1)frame=requestAnimationFrame(tick);else stop();}
  button.addEventListener('click',()=>{if(frame!=null){stop();return;}start=performance.now()-(Number(slider.value)>=1?0:Number(slider.value))*duration;button.textContent='Pause';button.setAttribute('aria-pressed','true');frame=requestAnimationFrame(tick);});
  slider.addEventListener('input',()=>{stop();draw();});window.addEventListener('pagehide',stop,{once:true});return stop;
}

function twoR(host) {
  host.innerHTML=`<div class="cusp-controls"><label>Second joint q₂ <input data-angle type="range" min="-170" max="170" value="70" step="1"></label><output data-degrees></output></div><div class="cusp-plots"><div class="cusp-plot"><canvas data-arm role="img" aria-label="Planar two-joint arm and the other inverse kinematic solution"></canvas></div><div class="cusp-plot"><canvas data-det role="img" aria-label="Jacobian determinant changes sign at the straight-arm configuration"></canvas></div></div><output class="cusp-readout" data-status aria-live="polite"></output>`;
  const slider=$(host,'[data-angle]');
  function draw(){
    const q1=.5,q2=Number(slider.value)*PI/180,l1=2,l2=1.4;
    const forward=(a,b)=>[[0,0],[l1*Math.cos(a),l1*Math.sin(a)],[l1*Math.cos(a)+l2*Math.cos(a+b),l1*Math.sin(a)+l2*Math.sin(a+b)]];
    const points=forward(q1,q2),target=points[2],otherQ1=Math.atan2(target[1],target[0])-Math.atan2(l2*Math.sin(-q2),l1+l2*Math.cos(q2));
    const arm=plot($(host,'[data-arm]'),[-3.8,3.8],[-3.8,3.8],'x [m]','y [m]');
    line(arm,forward(otherQ1,-q2),'#b4bec9',6);line(arm,points,colors[0],5);points.forEach(p=>dot(arm,p,colors[0],null,5));dot(arm,target,'#111827','tool');
    const det=plot($(host,'[data-det]'),[-PI,PI],[-3.2,3.2],'q₂ [rad]','det J [m²]');
    line(det,Array.from({length:180},(_,i)=>{const x=-PI+2*PI*i/179;return[x,l1*l2*Math.sin(x)];}),colors[1]);
    dot(det,[q2,l1*l2*Math.sin(q2)],colors[0],'selected');
    $(host,'[data-degrees]').textContent=`${slider.value}°`;
    $(host,'[data-status]').textContent=`det J = ${fmt(l1*l2*Math.sin(q2))} m². ${Math.abs(q2)<1e-8?'The two IKS merge here: the arm is singular.':'The grey arm reaches the same point. Its determinant has the opposite sign.'}`;
  }
  slider.addEventListener('input',draw);observe(host,draw);draw();
}

function cuspLab(host) {
  host.innerHTML=`<div class="cusp-controls"><button data-play aria-pressed="false">Play</button><label>Progress s <input data-progress type="range" min="0" max="1" value="0" step=".001"></label><output data-progress-text></output></div><div class="cusp-plots"><div class="cusp-plot"><h4>Task plane: (u,w)</h4><canvas data-work role="img" aria-label="Closed task loop encircling a cusp and crossing critical values"></canvas></div><div class="cusp-plot"><h4>IK equation: v³ + uv − w = 0</h4><canvas data-roots role="img" aria-label="Real roots of the inverse equation with the tracked root highlighted"></canvas></div></div><output class="cusp-readout" data-status aria-live="polite"></output><p class="cusp-caption">Black curves: critical values. Green marker: the continuously followed IKS. Other roots may merge while the green root remains regular. This is a dimensionless local model, not a robot geometry.</p>`;
  const slider=$(host,'[data-progress]');
  function draw(){
    const s=Number(slider.value),state=cuspWitness(s),{u,v,w}=state;
    const work=plot($(host,'[data-work]'),[-3,1.5],[-2.2,2.2],'u','w');
    line(work,Array.from({length:241},(_,i)=>{const r=-1.05+2.1*i/240;return[-3*r*r,-2*r*r*r];}),'#172b43',2.5);
    const witness=Array.from({length:241},(_,i)=>{const r=cuspWitness(i/240);return[r.u,r.w];});
    line(work,witness,'#a2b8a9',2);line(work,witness.slice(0,Math.floor(240*s)+1),colors[2],3);
    dot(work,[0,0],'#172b43','cusp',5);dot(work,[u,w],colors[2],'tracked');
    const roots=realRoots([-w,u,0,1]),rp=plot($(host,'[data-roots]'),[-1.8,1.8],[-3,3],'v','v³ + uv − w');
    line(rp,Array.from({length:241},(_,i)=>{const r=-1.8+3.6*i/240;return[r,r*r*r+u*r-w];}),colors[1]);
    line(rp,[[-1.8,0],[1.8,0]],'#7c8795',1);roots.forEach(r=>dot(rp,[r,0],'#7c8795',null,5));dot(rp,[v,0],colors[2],'followed IKS',7);
    $(host,'[data-progress-text]').textContent=fmt(s);
    $(host,'[data-status]').textContent=`u = ${fmt(u)}, w = ${fmt(w)}, followed v = ${fmt(v)}\n${roots.length} distinct real root${roots.length===1?'':'s'} returned; derivative at the followed root = ${fmt(state.determinant)} ≥ 1.\n${s>=.999?'The tool has returned to (−1,0). The IKS has changed from v = −1 to v = +1.':s<.001?'Start: the tool is at (−1,0), and the followed IKS is v = −1.':'Watch the followed root continue smoothly as other roots disappear or reappear.'}`;
  }
  animation(host,slider,$(host,'[data-play]'),draw);observe(host,draw);draw();
}

function atlas(host) {
  host.innerHTML=`<div class="cusp-controls"><button data-offset="0" aria-pressed="false">Intersecting axes: a₁ = 0</button><button data-offset="1" aria-pressed="true">Offset axes: a₁ = 1 m</button></div><div class="cusp-controls"><label>ρ [m] <input data-rho type="number" value="2.5" min=".05" max="5" step=".01"></label><label>z [m] <input data-z type="number" value=".5" min="-3.5" max="3.5" step=".01"></label><button data-target>Solve IK</button><button data-example>Restore example</button></div><div class="cusp-plots"><div class="cusp-plot"><h4>Joint space: (q₂,q₃)</h4><canvas data-joint role="img" aria-label="Determinant heat map, singular curves, all returned IKS and the nonsingular connecting path"></canvas></div><div class="cusp-plot"><h4>Workspace half-section: (ρ,z)</h4><canvas data-work role="img" aria-label="Clickable workspace section with critical values and the tool path"></canvas></div></div><p class="cusp-caption">Joint map: blue = negative determinant, red = positive, black = singular configurations. Workspace: black = their images (critical values). The displayed position task is (x,y,z) = (ρ,0,z); q₁ is reconstructed for every IKS.</p><div data-iks class="cusp-iks"></div><output data-solutions class="cusp-readout"></output><div class="cusp-controls"><button data-find>Find a nonsingular change of IKS</button><button data-play aria-pressed="false" disabled>Play</button><label>Path progress <input data-progress type="range" min="0" max="1" step=".001" value="0" disabled></label><button data-camera>Reset camera</button></div><p data-status class="cusp-status" role="status">Choose a target, inspect its IKS, then search for a connecting path.</p><div data-robot class="cusp-robot" aria-label="Interactive 3D schematic of the selected 3R inverse kinematic solution">Loading the 3D schematic…</div><p class="cusp-caption">Drag to orbit; scroll to zoom. Coloured arrows show the current joint axes. The geometry is schematic; collisions and joint limits are omitted. The search and determinant clearance are numerical checks at a stated sampling step.</p>`;
  const state={offset:1,target:[2.5,.5],solutions:[],selected:0,path:[],pair:[],curves:[],viewer:null,heat:null,busy:false};
  const progress=$(host,'[data-progress]'),play=$(host,'[data-play]'),status=$(host,'[data-status]');
  let workPlot;
  function heat(){const n=144,c=document.createElement('canvas');c.width=n;c.height=n;const ctx=c.getContext('2d'),data=ctx.createImageData(n,n);
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const value=determinant([0,-PI+2*PI*(i+.5)/n,PI-2*PI*(j+.5)/n],state.offset),end=value<0?[36,94,150]:[184,65,44],t=Math.min(1,Math.abs(value)/14),index=4*(j*n+i);
      for(let k=0;k<3;k++)data.data[index+k]=Math.round(248+(end[k]-248)*t);data.data[index+3]=255;
    }ctx.putImageData(data,0,0);state.heat=c;}
  function current(){return state.path.length?state.path[Math.round(Number(progress.value)*(state.path.length-1))]:state.solutions[state.selected];}
  function draw(){
    const joint=plot($(host,'[data-joint]'),[-PI,PI],[-PI,PI],'q₂ [rad]','q₃ [rad]');
    joint.ctx.drawImage(state.heat,joint.box.left,joint.box.top,joint.box.width,joint.box.height);
    state.curves.forEach(c=>line(joint,c,'#172b43',1.6,true));
    workPlot=plot($(host,'[data-work]'),[0,5],[-3.7,3.7],'ρ [m]','z [m]');
    state.curves.forEach(c=>line(workPlot,c.map(q=>section(q,state.offset)),'#172b43',1.7));
    state.solutions.forEach((q,i)=>dot(joint,q.slice(1),colors[i%4],i+1,i===state.selected?7:5));
    dot(workPlot,state.target,'#111827','target',5);
    if(state.path.length){
      line(joint,state.path.map(q=>q.slice(1).map(wrap)),colors[2],2.6,true);
      line(workPlot,state.path.map(q=>section(q.slice(1),state.offset)),colors[2],2.6);
      dot(joint,current().slice(1).map(wrap),'#111827','now',6);dot(workPlot,section(current().slice(1),state.offset),colors[2],null,6);
    }
    const q=current();
    if(state.viewer){const configs=state.solutions.map((r,i)=>({q:r,color:colors[i%4],opacity:i===state.selected&&!state.path.length?1:.15}));if(state.path.length)configs.push({q,color:colors[2],opacity:1});
      state.viewer.update(configs,state.offset,q?fk(q,state.offset):null);}
    if(state.path.length){
      const s=Number(progress.value);$(host,'[data-solutions]').textContent=`Followed q [rad] = [${q.map(fmt).join(', ')}]\ndet J = ${fmt(determinant(q,state.offset))} m³. Progress = ${fmt(s)}.\n${s>=.999?'Same tool position; a different IKS has been reached.':'The workspace curve is generated by the joint-space path.'}`;
    }
    host.dataset.ready='true';host.dataset.iks=String(state.solutions.length);host.dataset.pathFound=String(Boolean(state.path.length));
  }
  const stop=animation(host,progress,play,draw,8500);
  function list(){
    const area=$(host,'[data-iks]');area.replaceChildren();
    state.solutions.forEach((q,i)=>{
      const b=document.createElement('button');b.textContent=`IKS ${i+1} · det ${fmt(determinant(q,state.offset))}`;b.style.setProperty('--ik-color',colors[i%4]);b.setAttribute('aria-pressed',String(i===state.selected));
      b.addEventListener('click',()=>{stop();state.path=[];play.disabled=true;progress.disabled=true;state.selected=i;list();status.textContent='Selected IKS shown with opaque links; other IKS are translucent.';draw();});area.append(b);
    });
    const q=state.solutions[state.selected];$(host,'[data-solutions]').textContent=`${state.solutions.length} isolated IKS returned for (${state.target.map(fmt).join(', ')}).${q?'\nSelected q [rad] = ['+q.map(fmt).join(', ')+']':''}\nAt critical values, roots may merge; this floating-point solver is not a certified root counter.`;
    $(host,'[data-find]').disabled=state.solutions.length<2;
  }
  function rebuild(){stop();state.path=[];progress.value=0;progress.disabled=true;play.disabled=true;state.selected=0;
    state.curves=singularCurves(state.offset);heat();state.solutions=inverseSection(state.target,state.offset);
    $(host,'[data-rho]').value=state.target[0].toFixed(3);$(host,'[data-z]').value=state.target[1].toFixed(3);
    list();status.textContent='Choose an IKS, or search for a nonsingular connection between two IKS of this target.';draw();}
  function setTarget(){const inputs=[$(host,'[data-rho]'),$(host,'[data-z]')];if(inputs.some(x=>!x.validity.valid||!Number.isFinite(x.valueAsNumber))){status.textContent='Enter finite coordinates within the displayed ranges.';return;}state.target=inputs.map(x=>x.valueAsNumber);rebuild();}
  $(host,'[data-target]').addEventListener('click',setTarget);
  $(host,'[data-example]').addEventListener('click',()=>{state.target=[2.5,.5];rebuild();});
  host.querySelectorAll('[data-offset]').forEach(b=>b.addEventListener('click',()=>{state.offset=Number(b.dataset.offset);host.querySelectorAll('[data-offset]').forEach(o=>o.setAttribute('aria-pressed',String(o===b)));rebuild();}));
  $(host,'[data-work]').addEventListener('pointerdown',e=>{const p=workPlot?.fromEvent(e);if(p&&p[0]>.05&&Math.abs(p[1])<=3.5){state.target=p;rebuild();}});
  $(host,'[data-find]').addEventListener('click',async()=>{
    if(state.busy)return;state.busy=true;stop();status.textContent='Searching both directions on the periodic joint grid…';$(host,'[data-find]').disabled=true;
    await new Promise(resolve=>setTimeout(resolve,25));
    try{
      let best=null;
      for(let i=0;i<state.solutions.length;i++)for(let j=i+1;j<state.solutions.length;j++){
        const result=searchAspectPath(state.solutions[i].slice(1),state.solutions[j].slice(1),{
          determinant:q=>determinant([0,...q],state.offset),clearance:.04,resolution:120,maxStep:.01,
          edgeValidator:(_,__,samples)=>samples.every(q=>section(q,state.offset)[0]>.04)
        });
        if(result.found&&(!best||result.minAbsDet>best.minAbsDet))best={...result,pair:[i,j]};
      }
      if(best){state.path=liftSectionPath(best.path,state.offset);state.pair=best.pair;state.selected=best.pair[0];list();progress.value=0;progress.disabled=false;play.disabled=false;
        status.textContent=`IKS ${best.pair[0]+1} → IKS ${best.pair[1]+1}: ${state.path.length} checked samples, minimum |det J| = ${fmt(best.minAbsDet)} m³. Grid 120 × 120; maximum angular sampling step 0.01 rad in (q₂,q₃). Use Play or the slider. This is numerical evidence, not a continuous certificate.`;
      }else{state.path=[];status.textContent='No connection found with this grid and clearance. Search failure alone does not prove noncuspidality. For a₁ = 0, the separate analytical argument in the lecture establishes noncuspidality.';}
      draw();
    }catch(error){status.textContent=`The search could not finish: ${error.message}`;}
    finally{state.busy=false;$(host,'[data-find]').disabled=state.solutions.length<2;}
  });
  $(host,'[data-camera]').addEventListener('click',()=>state.viewer?.reset());
  observe(host,draw);rebuild();
  import('./robot_view.mjs').then(({robotView})=>{state.viewer=robotView($(host,'[data-robot]'));draw();}).catch(()=>{
    $(host,'[data-robot]').textContent='The 3D view needs WebGL. The workspace, joint-space maps, inverse solver and path search remain available.';
  });
}

for(const [id,init] of [['cusp-2r',twoR],['cusp-normal-form',cuspLab],['cusp-3r-atlas',atlas]]){
  const host=document.getElementById(id);if(host)try{init(host);}catch(error){host.textContent=`This demonstration could not initialize: ${error.message}. The equations and guided exercises below can be used independently.`;}
}
document.querySelectorAll('.cusp-quiz').forEach((quiz,index)=>{
  quiz.querySelectorAll('input').forEach(input=>{input.name=`cusp-question-${index}`;});
  $(quiz,'button').addEventListener('click',()=>{
    const selected=$(quiz,'input:checked'),output=$(quiz,'output');
    if(!selected){output.textContent='Select an answer first.';return;}
    const correct=selected.value===quiz.dataset.answer;quiz.dataset.correct=String(correct);
    output.textContent=correct?`Correct. ${quiz.dataset.explanation}`:`Try again. ${quiz.dataset.hint}`;
  });
});
