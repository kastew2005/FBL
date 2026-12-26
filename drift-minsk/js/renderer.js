import * as THREE from 'three';

const M=(color,roughness=.65,metalness=.08,extra={})=>new THREE.MeshStandardMaterial({color,roughness,metalness,...extra});
const box=(parent,w,h,d,material,x,y,z,bevel=0)=>{
 const geo=bevel?new THREE.BoxGeometry(w,h,d):new THREE.BoxGeometry(w,h,d);
 const mesh=new THREE.Mesh(geo,material);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
};
function buildVehicle(parent,car){
 const root=new THREE.Group();parent.add(root);
 const paint=new THREE.MeshPhysicalMaterial({color:car.color,roughness:.24,metalness:.72,clearcoat:1,clearcoatRoughness:.16});
 const trim=M(0x101419,.38,.35),chrome=M(0xaab4ba,.2,.9),rubber=M(0x090b0d,.94),glass=new THREE.MeshPhysicalMaterial({color:0x142b3b,roughness:.12,metalness:.42,clearcoat:1,transparent:true,opacity:.94});
 const lamp=new THREE.MeshStandardMaterial({color:0xfff0ce,emissive:0xffd58b,emissiveIntensity:2.2});
 const red=new THREE.MeshStandardMaterial({color:0xff1a2d,emissive:0xd00018,emissiveIntensity:1.8});
 const darkGlass=M(0x08131b,.16,.4);
 const sedan=car.id==='vaz2107';
 const long=car.id==='s15'?4.48:4.22;
 // Lower chassis and sculpted body layers
 box(root,1.82,.38,long,paint,0,.72,0);
 box(root,1.94,.27,3.55,paint,0,.88,.05);
 box(root,1.86,.24,1.12,paint,0,1.02,-1.55);
 box(root,1.82,.2,.86,paint,0,1.0,1.68);
 // Side skirts and bumpers
 for(const s of [-1,1]){
  box(root,.12,.19,2.7,trim,s*.91,.49,.05);
  box(root,.1,.13,1.05,paint,s*.91,.58,-1.53);
  // mirror stems and housings
  box(root,.12,.07,.17,trim,s*.83,1.34,-.78);
  const mirror=box(root,.2,.13,.25,paint,s*1.0,1.39,-.79);
  mirror.rotation.z=s*.08;
 }
 // Cabin: distinct proportions
 const cabinLen=sedan?2.45:(car.id==='s15'?1.92:2.12);
 const cabin=new THREE.Group();root.add(cabin);
 box(cabin,1.48,.62,cabinLen,paint,0,1.34,sedan?-.02:-.1);
 box(cabin,1.39,.1,cabinLen*.72,paint,0,1.71,sedan?-.03:-.1);
 // Glass panels
 const wind=box(cabin,1.31,.53,.045,glass,0,1.39,sedan?-1.22:-1.08);wind.rotation.x=-.48;
 const rear=box(cabin,1.3,.48,.045,glass,0,1.39,sedan?1.19:.99);rear.rotation.x=Math.PI+.48;
 for(const s of [-1,1]){
  const frontSide=box(cabin,.035,.43,.78,glass,s*.75,1.4,-.54);
  const rearSide=box(cabin,.035,.43,.72,glass,s*.75,1.4,.39);
  // B pillars and window trim
  box(cabin,.045,.49,.055,trim,s*.77,1.4,-.08);
  box(cabin,.035,.48,.05,chrome,s*.77,1.4,-.94);
  box(cabin,.035,.48,.05,chrome,s*.77,1.4,.86);
  // door handles
  box(root,.035,.045,.19,chrome,s*.935,1.0,.22);
  // subtle door shut lines
  box(root,.012,.34,.018,trim,s*.936,.83,-.66);
  box(root,.012,.34,.018,trim,s*.936,.83,.88);
 }
 // Front fascia, grille and lower intake
 box(root,1.48,.22,.07,trim,0,.78,-2.13);
 box(root,.56,.27,.055,trim,0,.91,-2.17);
 for(let i=0;i<7;i++)box(root,.025,.21,.012,chrome,-.24+i*.08,.91,-2.205);
 box(root,1.38,.13,.07,trim,0,.57,-2.16);
 for(const s of [-1,1]){
  box(root,.48,.19,.055,lamp,s*.64,.91,-2.17);
  box(root,.16,.12,.06,chrome,s*.64,.91,-2.205);
  box(root,.42,.13,.055,red,s*.67,.91,2.12);
  box(root,.22,.09,.04,chrome,s*.67,.9,2.16);
  // wheel arch lips as curved fender strips
  for(const z of [-1.48,1.48]){
   const arch=new THREE.Mesh(new THREE.TorusGeometry(.48,.045,7,24,Math.PI),paint);
   arch.rotation.z=Math.PI;arch.rotation.y=Math.PI/2*s;
   arch.position.set(s*.91,.49,z);root.add(arch);
  }
 }
 // Model-specific front identities
 if(car.id==='e36'||car.id==='e46'){
  const width=car.id==='e46'?.58:.62;
  box(root,width,.29,.035,trim,0,.94,-2.19);
  for(const s of [-1,1]){
   const kidney=box(root,.2,.24,.04,chrome,s*.16,.94,-2.22);
   box(root,.14,.19,.025,trim,s*.16,.94,-2.245);
  }
  if(car.id==='e46')for(const s of [-1,1])box(root,.23,.09,.04,lamp,s*.72,.76,-2.17);
 }else if(car.id==='vaz2107'){
  box(root,1.12,.1,.045,chrome,0,1.04,-2.19);
  for(let i=0;i<6;i++)box(root,.035,.25,.035,chrome,-.2+i*.08,.91,-2.21);
  for(const s of [-1,1])for(let i=0;i<2;i++){
   const round=new THREE.Mesh(new THREE.CylinderGeometry(.115,.115,.045,20),lamp);round.rotation.x=Math.PI/2;round.position.set(s*(.55+i*.24),.91,-2.2);root.add(round);
  }
 }else{
  box(root,1.35,.17,.055,trim,0,.79,-2.19);
  for(const s of [-1,1]){
   const pop=new THREE.Mesh(new THREE.BoxGeometry(.4,.1,.06),lamp);pop.position.set(s*.68,1.02,-2.16);root.add(pop);
   box(root,.27,.08,.08,red,s*.7,.73,-2.18);
  }
 }
 // Bumpers, rear diffuser and exhaust
 box(root,1.98,.16,.2,trim,0,.55,-2.17);
 box(root,1.98,.16,.2,trim,0,.55,2.17);
 box(root,1.35,.12,.24,trim,0,.43,2.12);
 for(const s of [-1,1]){
  const exhaust=new THREE.Mesh(new THREE.CylinderGeometry(.075,.075,.16,12),chrome);exhaust.rotation.x=Math.PI/2;exhaust.position.set(s*.67,.49,2.24);root.add(exhaust);
 }
 // Wheels with detailed alloys and brake hardware
 const wheels=[];
 for(const z of [-1.48,1.48])for(const x of [-.94,.94]){
  const pivot=new THREE.Group();pivot.position.set(x,.47,z);root.add(pivot);
  const tire=new THREE.Mesh(new THREE.CylinderGeometry(.39,.39,.25,32),rubber);tire.rotation.z=Math.PI/2;tire.castShadow=true;pivot.add(tire);
  const sidewall=new THREE.Mesh(new THREE.CylinderGeometry(.31,.31,.257,32),M(0x171b1f,.8));sidewall.rotation.z=Math.PI/2;pivot.add(sidewall);
  const rim=new THREE.Mesh(new THREE.CylinderGeometry(.255,.255,.265,32),chrome);rim.rotation.z=Math.PI/2;pivot.add(rim);
  const inner=new THREE.Mesh(new THREE.CylinderGeometry(.19,.19,.27,32),trim);inner.rotation.z=Math.PI/2;pivot.add(inner);
  const disc=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.275,32),M(0x737b80,.4,.85));disc.rotation.z=Math.PI/2;pivot.add(disc);
  for(let n=0;n<10;n++){
   const spoke=box(pivot,.045,.045,.29,chrome,0,0,0);
   spoke.position.set(0,Math.cos(n*Math.PI/5)*.135,Math.sin(n*Math.PI/5)*.135);
   spoke.rotation.x=n*Math.PI/5;
  }
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.29,16),M(0xc8d0d5,.2,.9));cap.rotation.z=Math.PI/2;pivot.add(cap);
  wheels.push(pivot);
 }
 // Spoilers / stance
 if(car.id==='e36'||car.id==='s15'){
  box(root,1.55,.09,.25,paint,0,1.53,1.65);
  for(const s of [-1,1])box(root,.07,.22,.09,trim,s*.53,1.42,1.62);
 }
 if(car.id==='s15'){box(root,1.82,.12,.32,paint,0,1.58,1.76)}
 if(car.id==='vaz2107')box(root,1.5,.1,.16,trim,0,1.43,1.65);
 // Underglow and local light sources
 const under=new THREE.PointLight(0x7aaeff,.75,4);under.position.set(0,.15,0);root.add(under);
 return {root,wheels,paint};
}


export function createRenderer(canvas){
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.35));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.18;
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x101923);scene.fog=new THREE.Fog(0x101923,95,230);
 const camera=new THREE.PerspectiveCamera(62,innerWidth/innerHeight,.1,420);
 scene.add(new THREE.HemisphereLight(0xb7d2ef,0x29302e,1.55));
 const moon=new THREE.DirectionalLight(0xd2e1ff,1.7);moon.position.set(-45,65,35);moon.castShadow=true;moon.shadow.mapSize.set(1536,1536);moon.shadow.camera.left=-55;moon.shadow.camera.right=55;moon.shadow.camera.top=55;moon.shadow.camera.bottom=-55;scene.add(moon);
 const fill=new THREE.DirectionalLight(0x789bc2,.55);fill.position.set(35,18,-35);scene.add(fill);
 const mat=(c,r=.7,m=.05)=>M(c,r,m);
 const asphalt=mat(0x292d31,.97),groundMat=mat(0x151d20),paintLine=mat(0xd7d5c9,.8),yellow=mat(0xe4c64d,.65),barrierMat=mat(0x343d43,.75),red=mat(0x9e3430,.55),white=mat(0xd9d8d1,.65);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(600,600),groundMat);ground.rotation.x=-Math.PI/2;ground.position.y=-.42;ground.receiveShadow=true;scene.add(ground);
 // A compact, closed test pad: one continuous surface, no scrolling road.
 const pad=new THREE.Mesh(new THREE.PlaneGeometry(176,142),asphalt);pad.rotation.x=-Math.PI/2;pad.position.y=-.18;pad.receiveShadow=true;scene.add(pad);
 // Concrete apron and kerbs
 const apron=new THREE.Mesh(new THREE.PlaneGeometry(184,150),mat(0x55595a));apron.rotation.x=-Math.PI/2;apron.position.y=-.23;scene.add(apron);
 const padTop=pad.clone();padTop.position.y=-.175;scene.add(padTop);
 // Perimeter edge lines and parking bays
 function stripe(x,z,w,d,material=paintLine,rot=0){const m=new THREE.Mesh(new THREE.BoxGeometry(w,.025,d),material);m.position.set(x,-.145,z);m.rotation.y=rot;scene.add(m);return m}
 for(const x of [-86,86])stripe(x,0,.24,134,yellow);
 for(const z of [-69,69])stripe(0,z,174,.24,yellow);
 for(let x=-70;x<=70;x+=14){stripe(x,-57,8,.13);stripe(x,57,8,.13)}
 // Practice circles and drift figure-eight guide lines
 for(const radius of [18,19.5,34]){
  const ring=new THREE.Mesh(new THREE.TorusGeometry(radius,.11,5,120),radius===34?yellow:paintLine);
  ring.rotation.x=Math.PI/2;ring.position.y=-.13;ring.position.z=radius===34?0:0;scene.add(ring);
 }
 const eight=new THREE.Group();
 for(const sign of [-1,1]){
  const curve=new THREE.EllipseCurve(sign*16,0,17,25,0,Math.PI*2,false,0);
  const pts=curve.getPoints(100).map(p=>new THREE.Vector3(p.x,-.13,p.y));
  const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x858d91,transparent:true,opacity:.38}));eight.add(line);
 }
 scene.add(eight);
 // Parking lot lamps and perimeter safety barriers
 const poleMat=mat(0x28323a,.35,.7),bulbMat=new THREE.MeshBasicMaterial({color:0xffe0aa});
 for(const x of [-92,92])for(const z of [-58,0,58]){
  const g=new THREE.Group();const pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.14,9,10),poleMat);pole.position.y=4.5;g.add(pole);
  const arm=new THREE.Mesh(new THREE.BoxGeometry(1.7,.1,.13),poleMat);arm.position.set(x<0?-.75:.75,8.7,0);g.add(arm);
  const bulb=new THREE.Mesh(new THREE.BoxGeometry(.8,.12,.55),bulbMat);bulb.position.set(x<0?-1.35:1.35,8.55,0);g.add(bulb);
  const light=new THREE.PointLight(0xffd49a,32,34,2);light.position.copy(bulb.position);g.add(light);
  g.position.set(x,0,z);scene.add(g);
 }
 for(let i=-8;i<=8;i++){
  const z=i*8;
  for(const x of [-88,88]){
   const block=new THREE.Mesh(new THREE.BoxGeometry(2.4,1.15,7.4),i%2?red:white);block.position.set(x,.35,z);block.castShadow=true;scene.add(block);
  }
 }
 for(const z of [-72,72])for(let x=-80;x<=80;x+=8){
  const block=new THREE.Mesh(new THREE.BoxGeometry(7.5,1.15,2.4),(Math.round(x/8)%2)?red:white);block.position.set(x,.35,z);block.castShadow=true;scene.add(block);
 }
 // Cones arranged as a technical slalom and clipping points.
 const cones=[],colliders=[];
 const coneMat=new THREE.MeshStandardMaterial({color:0xff6a24,roughness:.72});
 const coneBand=new THREE.MeshStandardMaterial({color:0xf4eee0,roughness:.55});
 function addCone(x,z){
  const g=new THREE.Group();const base=new THREE.Mesh(new THREE.CylinderGeometry(.43,.48,.12,12),mat(0x202326));base.position.y=.06;g.add(base);
  const body=new THREE.Mesh(new THREE.CylinderGeometry(.035,.31,.78,12),coneMat);body.position.y=.48;body.castShadow=true;g.add(body);
  const band=new THREE.Mesh(new THREE.CylinderGeometry(.12,.19,.12,12),coneBand);band.position.y=.55;g.add(band);
  g.position.set(x,0,z);scene.add(g);const id=cones.length;cones.push(g);colliders.push({id,x,z,radius:.52});
 }
 for(const z of [-43,-30,-17,17,30,43]){addCone(-42,z);addCone(42,z)}
 for(const x of [-28,-14,0,14,28]){addCone(x,-48);addCone(x,48)}
 // A few industrial containers and floodlit paddock buildings outside the driving surface.
 const containerColors=[0x354b55,0x58605d,0x4d4140];
 for(let i=0;i<8;i++){
  const side=i%2?1:-1,z=-62+Math.floor(i/2)*41,x=side*(111+(i%3)*5);
  const g=new THREE.Group(),body=new THREE.Mesh(new THREE.BoxGeometry(17,5.2,12),mat(containerColors[i%3],.8,.22));body.position.y=2.6;body.castShadow=true;g.add(body);
  for(let n=-7;n<=7;n+=1.2){const rib=new THREE.Mesh(new THREE.BoxGeometry(.055,4.7,.08),mat(0x9aa3a3,.55,.35));rib.position.set(n,2.6,6.06);g.add(rib)}
  g.position.set(x,0,z);scene.add(g);
 }
 const carRoot=new THREE.Group();scene.add(carRoot);let currentCarId=null,carVisual=null;
 const smokeParticles=[],skidMeshes=[];const smokeGeometry=new THREE.SphereGeometry(.28,9,8);let renderedSkids=0;
 function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
 addEventListener('resize',resize);
 function draw(state){
  if(!state)return;
  if(currentCarId!==state.car.id){carRoot.clear();carVisual=buildVehicle(carRoot,state.car);currentCarId=state.car.id}
  const x=state.x,z=state.y,speed=state.speed||0;
  carRoot.position.set(x,.025,z);carRoot.rotation.y=-state.heading;
  const steerAngle=state.steerAngle||0;
  carVisual.wheels.forEach((wheel,i)=>{wheel.rotation.x+=speed*.0008;if(i===0||i===1)wheel.rotation.y=steerAngle});
  carRoot.rotation.z=-(state.lateralVelocity||0)*.0018;
  carRoot.rotation.x=Math.max(-.035,Math.min(.035,(state.longitudinalAcceleration||0)*-.001));
  for(let i=0;i<cones.length;i++){
   const hit=state.coneHits&&state.coneHits[i];
   cones[i].rotation.z=hit?hit.tilt:0;
   cones[i].rotation.x=hit?hit.tilt*.35:0;
  }
  const forwardX=Math.sin(state.heading),forwardZ=-Math.cos(state.heading);
  const desiredCamX=x-forwardX*10,desiredCamZ=z-forwardZ*10;
  camera.position.x+=(desiredCamX-camera.position.x)*.09;
  camera.position.y+=(6.5+speed*.006-camera.position.y)*.07;
  camera.position.z+=(desiredCamZ-camera.position.z)*.09;
  camera.lookAt(x+forwardX*5,1.0,z+forwardZ*5);
  if(Math.abs(state.slip)>9&&speed>22&&state.time-(state.renderSmokeAt||0)>.065){
   state.renderSmokeAt=state.time;
   for(let i=0;i<2;i++){const material=new THREE.MeshBasicMaterial({color:0xd9dce0,transparent:true,opacity:.4,depthWrite:false});const puff=new THREE.Mesh(smokeGeometry,material);puff.position.set(x+(Math.random()-.5)*1.5,.45,z+(Math.random()-.5)*1.5);puff.scale.setScalar(.7+Math.random()*.5);scene.add(puff);smokeParticles.push({mesh:puff,age:0,life:1.3,drift:(Math.random()-.5)*.8})}
  }
  for(let i=smokeParticles.length-1;i>=0;i--){const p=smokeParticles[i];p.age+=.016;p.mesh.position.x+=p.drift*.016;p.mesh.position.y+=.36*.016;p.mesh.scale.multiplyScalar(1.01);p.mesh.material.opacity=Math.max(0,.4*(1-p.age/p.life));if(p.age>=p.life){scene.remove(p.mesh);p.mesh.material.dispose();smokeParticles.splice(i,1)}}
  while(renderedSkids<state.skid.length){
   const mark=state.skid[renderedSkids++],geo=new THREE.PlaneGeometry(.24,.95),material=new THREE.MeshBasicMaterial({color:0x080a0b,transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide});
   const mesh=new THREE.Mesh(geo,material);mesh.rotation.x=-Math.PI/2;mesh.rotation.z=mark.heading;mesh.position.set(mark.x,-.135,mark.y);scene.add(mesh);skidMeshes.push(mesh);
  }
  if(skidMeshes.length>600){for(const m of skidMeshes.splice(0,100)){scene.remove(m);m.geometry.dispose();m.material.dispose()}renderedSkids=Math.max(0,renderedSkids-100)}
  renderer.render(scene,camera);
 }
 return {draw,colliders,get size(){return {width:innerWidth,height:innerHeight}}};
}
export function createGaragePreview(canvas){
 const gl=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 gl.setPixelRatio(Math.min(devicePixelRatio||1,1.25));gl.outputColorSpace=THREE.SRGBColorSpace;gl.toneMapping=THREE.ACESFilmicToneMapping;gl.toneMappingExposure=1.15;
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x111a22);
 const camera=new THREE.PerspectiveCamera(35,1,.1,60);camera.position.set(5.2,3.1,-7.1);camera.lookAt(0,.85,0);
 scene.add(new THREE.HemisphereLight(0xc6ddf7,0x202a34,2));
 const key=new THREE.DirectionalLight(0xffffff,3);key.position.set(-4,7,-5);scene.add(key);
 const rim=new THREE.DirectionalLight(0x86b9ff,2.5);rim.position.set(4,3,5);scene.add(rim);
 const floor=new THREE.Mesh(new THREE.CircleGeometry(5,64),M(0x1b2832,.5,.4));floor.rotation.x=-Math.PI/2;floor.position.y=-.12;scene.add(floor);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(3.2,.012,6,80),new THREE.MeshBasicMaterial({color:0x9ac7e8,transparent:true,opacity:.3}));ring.rotation.x=Math.PI/2;ring.position.y=-.1;scene.add(ring);
 let vehicle=null,active=true,angle=0,lastW=0,lastH=0,raf=0;
 function setCar(car){if(vehicle){scene.remove(vehicle.root);vehicle.root.traverse(o=>{if(o.geometry)o.geometry.dispose()})}vehicle=buildVehicle(scene,car);vehicle.root.scale.setScalar(.9)}
 function resize(){const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);if(w!==lastW||h!==lastH){lastW=w;lastH=h;gl.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}}
 function animate(){if(!active)return;resize();angle+=.004;if(vehicle){vehicle.root.rotation.y=Math.sin(angle*.65)*.22;vehicle.wheels.forEach(w=>w.rotation.x+=.001)}gl.render(scene,camera);raf=requestAnimationFrame(animate)}
 animate();return {setCar,dispose(){active=false;cancelAnimationFrame(raf);gl.dispose()}};
}
