import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { fk } from './model.mjs';

// ENG-654 convention: robotics z-up, represented through an Rx(-pi/2) root.
export function robotView(host) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#f4f7fb');
  const camera = new THREE.PerspectiveCamera(38, 1, .05, 70); camera.position.set(5.8, 4.8, 6.4);
  const renderer = new THREE.WebGLRenderer({antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); host.replaceChildren(renderer.domElement);
  const controls = new OrbitControls(camera, renderer.domElement); controls.target.set(1, .3, 0);
  controls.minDistance = 3; controls.maxDistance = 24; controls.update();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x586a78, 2.5));
  const light = new THREE.DirectionalLight(0xffffff, 2); light.position.set(4, 8, 5); scene.add(light);
  const world = new THREE.Group(); world.rotation.x = -Math.PI / 2; scene.add(world);
  const grid = new THREE.GridHelper(12, 12, '#b1bdc9', '#dce3e9'); grid.rotation.x = Math.PI / 2; grid.position.z = -3.6; world.add(grid);
  world.add(new THREE.AxesHelper(1.2));
  const robots = new THREE.Group(); world.add(robots);
  const target = new THREE.Mesh(new THREE.SphereGeometry(.10, 16, 12), new THREE.MeshStandardMaterial({color:'#111827'})); world.add(target);
  const sphere = new THREE.SphereGeometry(.12, 16, 12), tube = new THREE.CylinderGeometry(.055, .055, 1, 14);
  let active = true;
  function render() { if (active) renderer.render(scene, camera); }
  const resize = new ResizeObserver(() => {
    renderer.setSize(Math.max(1,host.clientWidth),Math.max(1,host.clientHeight),false);
    camera.aspect = host.clientWidth / Math.max(1,host.clientHeight); camera.updateProjectionMatrix(); render();
  }); resize.observe(host); controls.addEventListener('change', render);
  function clear() {
    const materials = new Set(); robots.traverse(o => { if (o.material) materials.add(o.material); });
    robots.clear(); materials.forEach(m => m.dispose());
  }
  function robot(q, offset, color, opacity) {
    const [q1,q2] = q, c=Math.cos(q1),s=Math.sin(q1);
    const points = [[0,0,0],[offset*c,offset*s,0],
      [c*(offset+2*Math.cos(q2))+s,s*(offset+2*Math.cos(q2))-c,2*Math.sin(q2)],fk(q,offset)].map(p=>new THREE.Vector3(...p));
    const material = new THREE.MeshStandardMaterial({color,transparent:opacity<1,opacity,depthWrite:opacity===1});
    const group = new THREE.Group(); robots.add(group);
    points.forEach(p => { const joint=new THREE.Mesh(sphere,material); joint.position.copy(p); group.add(joint); });
    for(let i=1;i<points.length;i++) {
      const delta=points[i].clone().sub(points[i-1]); if(delta.length()<1e-8)continue;
      const link=new THREE.Mesh(tube,material);link.position.copy(points[i]).add(points[i-1]).multiplyScalar(.5);
      link.scale.y=delta.length();link.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());group.add(link);
    }
    if(opacity===1) {
      const directions=[[0,0,1],[s,-c,0],[c*Math.sin(q2),s*Math.sin(q2),-Math.cos(q2)]];
      directions.forEach((d,i)=>group.add(new THREE.ArrowHelper(new THREE.Vector3(...d),points[i],.7,[0xb33227,0x245e96,0x277448][i],.15,.08)));
    }
  }
  const visibility=new IntersectionObserver(entries=>{active=entries[0].isIntersecting;if(active)render();});visibility.observe(host);
  window.addEventListener('pagehide',()=>{active=false;resize.disconnect();visibility.disconnect();controls.dispose();clear();sphere.dispose();tube.dispose();target.geometry.dispose();target.material.dispose();renderer.dispose();},{once:true});
  return {
    update(configurations,offset,targetPoint) {
      clear(); configurations.forEach(r=>robot(r.q,offset,r.color,r.opacity));
      target.visible=Boolean(targetPoint);if(targetPoint)target.position.set(...targetPoint);render();
    },
    reset() { camera.position.set(5.8,4.8,6.4);controls.target.set(1,.3,0);controls.update();render(); }
  };
}
