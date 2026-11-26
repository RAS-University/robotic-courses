import test from 'node:test';
import assert from 'node:assert/strict';
import { fk, determinant, inverseSection, section, torusDistance, singularCurves, liftSectionPath, cuspWitness, realRoots } from './model.mjs';
import { searchAspectPath } from './aspect_planner.mjs';

const norm = a => Math.hypot(...a);
const difference = (a, b) => a.map((x, i) => x - b[i]);
const det = a => a[0][0]*(a[1][1]*a[2][2]-a[1][2]*a[2][1])
  -a[0][1]*(a[1][0]*a[2][2]-a[1][2]*a[2][0])+a[0][2]*(a[1][0]*a[2][1]-a[1][1]*a[2][0]);

// An independent standard-DH matrix implementation checks the compact model.
function dhForward(q, offset) {
  let result=Array.from({length:4},(_,i)=>Array.from({length:4},(_,j)=>Number(i===j)));
  const rows=[[offset,0,Math.PI/2],[2,1,Math.PI/2],[1.5,0,0]];
  rows.forEach(([a,d,alpha],i)=>{
    const c=Math.cos(q[i]),s=Math.sin(q[i]),ca=Math.cos(alpha),sa=Math.sin(alpha);
    const next=[[c,-s*ca,s*sa,a*c],[s,c*ca,-c*sa,a*s],[0,sa,ca,d],[0,0,0,1]];
    result=result.map(row=>row.map((_,j)=>row.reduce((sum,value,k)=>sum+value*next[k][j],0)));
  });
  return result.slice(0,3).map(row=>row[3]);
}

test('compact FK and determinant agree with independent DH and central differences',()=>{
  for(const offset of [0,.25,1,1.5])for(let i=0;i<80;i++){
    const q=[.27*i,-3+6*(i+.3)/80,-3+6*((i*37)%80+.2)/80];
    assert.ok(norm(difference(fk(q,offset),dhForward(q,offset)))<1e-12);
    const step=1e-5;
    const columns=q.map((_,j)=>{
      const plus=q.slice(),minus=q.slice();plus[j]+=step;minus[j]-=step;
      return difference(dhForward(plus,offset),dhForward(minus,offset)).map(x=>x/(2*step));
    });
    const jacobian=columns[0].map((_,i)=>columns.map(col=>col[i]));
    assert.ok(Math.abs(det(jacobian)-determinant(q,offset))<2e-8);
  }
});

test('IK recovers known regular configurations across the teaching family',()=>{
  for(const offset of [0,.25,1,1.5])for(let i=0;i<160;i++){
    const q=[.03*i,-3+6*(i+.3)/160,-3+6*((i*67)%160+.2)/160];
    if(Math.abs(determinant(q,offset))<1e-3)continue;
    const point=dhForward(q,offset),rho=Math.hypot(point[0],point[1]),yaw=Math.atan2(point[1],point[0]);
    const solutions=inverseSection([rho,point[2]],offset).map(r=>[r[0]+yaw,...r.slice(1)]);
    assert.ok(solutions.some(r=>torusDistance(r,q)<1e-5),JSON.stringify({offset,q}));
    for(const r of solutions)assert.ok(norm(difference(dhForward(r,offset),point))<1e-6);
    assert.ok(solutions.length<=4);
  }
});

test('IK explicitly covers the omitted half-angle chart q3=pi',()=>{
  for(const offset of [0,.25,1]){
    const q=[.3,.6,Math.PI],p=dhForward(q,offset),yaw=Math.atan2(p[1],p[0]);
    const roots=inverseSection([Math.hypot(p[0],p[1]),p[2]],offset).map(r=>[r[0]+yaw,...r.slice(1)]);
    assert.ok(roots.some(r=>torusDistance(r,q)<1e-5));
  }
});

test('default target has four distinct validated IKS in both geometries',()=>{
  for(const offset of [0,1]){
    const roots=inverseSection([2.5,.5],offset);assert.equal(roots.length,4);
    roots.forEach(q=>assert.ok(norm(difference(dhForward(q,offset),[2.5,0,.5]))<1e-7));
    for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)assert.ok(torusDistance(roots[i],roots[j])>.1);
  }
});

test('parameterized singular curves satisfy the actual Jacobian determinant',()=>{
  for(const offset of [0,.25,1,1.5])for(const curve of singularCurves(offset)){
    for(const q of curve)assert.ok(Math.abs(determinant([0,...q],offset))<1e-11);
  }
});

test('periodic search connects distinct IKS and the full lifted tool path closes',()=>{
  const roots=inverseSection([2.5,.5],1);
  const result=searchAspectPath(roots[1].slice(1),roots[3].slice(1),{
    determinant:q=>determinant([0,...q],1),clearance:.04,resolution:120,maxStep:.01,
    edgeValidator:(_,__,samples)=>samples.every(q=>section(q,1)[0]>.04)
  });
  assert.ok(result.found);assert.ok(result.minAbsDet>.04);
  const path=liftSectionPath(result.path,1);
  assert.ok(torusDistance(path[0],roots[1])<1e-8);
  assert.ok(torusDistance(path.at(-1),roots[3])<1e-8);
  assert.ok(torusDistance(path[0],path.at(-1))>.1);
  assert.ok(norm(difference(dhForward(path[0],1),dhForward(path.at(-1),1)))<1e-7);
  for(let i=0;i<path.length;i++){
    assert.ok(determinant(path[i],1)<-.04);
    assert.ok(Math.abs(dhForward(path[i],1)[1])<1e-10);
    if(i)assert.ok(norm(difference(path[i],path[i-1]))<.1);
  }
});

test('same determinant sign does not connect the zero-offset example',()=>{
  const roots=inverseSection([2.5,.5],0);
  assert.equal(Math.sign(determinant(roots[0],0)),Math.sign(determinant(roots[2],0)));
  const result=searchAspectPath(roots[0].slice(1),roots[2].slice(1),{
    determinant:q=>determinant([0,...q],0),clearance:.04,resolution:90
  });
  assert.equal(result.found,false);
  // Independent analytic barriers: the two sign factors distinguish these IKS.
  assert.notEqual(Math.sign(Math.cos(roots[0][1])),Math.sign(Math.cos(roots[2][1])));
});

test('cusp witness has different inverse endpoints, a closed image and analytical clearance',()=>{
  const first=cuspWitness(0),last=cuspWitness(1);
  assert.ok(Math.abs(first.u-last.u)<1e-12&&Math.abs(first.w-last.w)<1e-12);
  assert.equal(first.v,-1);assert.equal(last.v,1);
  for(let i=0;i<=1000;i++){
    const s=i/1000,state=cuspWitness(s),t=Math.sin(Math.PI*s);
    assert.ok(state.determinant>=1-1e-12);
    assert.ok(Math.abs(state.determinant-(2+2*t-3*t*t))<1e-12);
    assert.ok(realRoots([-state.w,state.u,0,1]).some(r=>Math.abs(r-state.v)<1e-6));
  }
});

test('polynomial roots distinguish simple, double, and triple cases',()=>{
  const simple=realRoots([0,-1,0,1]);
  assert.equal(simple.length,3);
  simple.forEach((x,i)=>assert.ok(Math.abs(x-[-1,0,1][i])<1e-7));
  assert.equal(realRoots([0,0,0,1]).length,1);
  const roots=realRoots([-2,3,0,-1]); // -(t-1)^2(t+2)
  assert.equal(roots.length,2);
  assert.ok(Math.abs(roots[0]+2)<1e-7&&Math.abs(roots[1]-1)<1e-7);
});
