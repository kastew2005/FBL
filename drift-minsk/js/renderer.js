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
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.35));renderer.setSize(innerWidth,innerHeight,false);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x111a26);scene.fog=new THREE.Fog(0x111a26,80,330);
 const camera=new THREE.PerspectiveCamera(64,innerWidth/innerHeight,.1,520);
 scene.add(new THREE.HemisphereLight(0x9dbce0,0x26242a,1.45));
 const moon=new THREE.DirectionalLight(0xb9d1f4,1.35);moon.position.set(-35,50,25);moon.castShadow=true;moon.shadow.mapSize.set(1024,1024);moon.shadow.camera.left=-30;moon.shadow.camera.right=30;moon.shadow.camera.top=30;moon.shadow.camera.bottom=-30;scene.add(moon);
 scene.add(new THREE.AmbientLight(0x65788e,.3));
 const mat=(c,r=.7,m=.05)=>M(c,r,m);
 const asphalt=mat(0x252a30,.96),concrete=mat(0x55595c),curbMat=mat(0x85817a),lineMat=mat(0xc8c3ad),dark=mat(0x182028);
 const road=new THREE.Mesh(new THREE.PlaneGeometry(19,16000),asphalt);road.rotation.x=-Math.PI/2;road.position.set(0,-.12,-7800);road.receiveShadow=true;scene.add(road);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(320,16000),mat(0x182126));ground.rotation.x=-Math.PI/2;ground.position.set(0,-.22,-7800);scene.add(ground);
 for(const side of [-1,1]){
  const walk=new THREE.Mesh(new THREE.BoxGeometry(3,.22,16000),concrete);walk.position.set(side*11,.0,-7800);walk.receiveShadow=true;scene.add(walk);
  const curb=new THREE.Mesh(new THREE.BoxGeometry(.22,.28,16000),curbMat);curb.position.set(side*9.55,.02,-7800);scene.add(curb);
  const edge=new THREE.Mesh(new THREE.BoxGeometry(.08,.02,16000),lineMat);edge.position.set(side*8.95,-.045,-7800);scene.add(edge);
 }
 // Dashed lane lines and road reflectors
 for(let z=8;z>-15900;z-=17){
  for(const x of [-3,3]){
   const dash=new THREE.Mesh(new THREE.BoxGeometry(.11,.018,6.4),lineMat);dash.position.set(x,-.045,z);scene.add(dash);
  }
 }
 // City blocks: layered facades, lit windows, storefront bands and rooftops
 const buildings=[],lamps=[],trees=[];
 const palette=[0x343e49,0x4b4c4a,0x39464d,0x5b554d,0x293943,0x454c54,0x3d3b43];
 for(let i=0;i<42;i++)for(const side of [-1,1]){
  const w=9+(i*7%8),h=12+(i*13%27),depth=16+(i*5%15),x=side*(17+w/2),z=-i*245-35-(side===1?38:0);
  const g=new THREE.Group(),facade=mat(palette[(i+(side===1?2:0))%palette.length],.82,.12);
  const body=new THREE.Mesh(new THREE.BoxGeometry(w,h,depth),facade);body.position.y=h/2;body.castShadow=true;body.receiveShadow=true;g.add(body);
  const rows=Math.floor(h/2.7),cols=Math.floor(w/2.15);
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
   const lit=(i*17+r*7+c*11)%6===0;
   const wm=lit?new THREE.MeshStandardMaterial({color:0xffdca0,emissive:0xa56526,emissiveIntensity:.65,roughness:.35}):new THREE.MeshStandardMaterial({color:0x182d3e,roughness:.24,metalness:.35});
   const win=new THREE.Mesh(new THREE.PlaneGeometry(.92,1.15),wm);win.position.set(-w/2+1.25+c*((w-2.2)/Math.max(1,cols-1)),2+r*2.65,depth/2+.012);g.add(win);
  }
  const roof=new THREE.Mesh(new THREE.BoxGeometry(w+.35,.35,depth+.35),mat(0x20272d));roof.position.y=h+.16;g.add(roof);
  // Ground-floor shopfront and sign panel
  const shop=new THREE.Mesh(new THREE.BoxGeometry(w*.72,2.4,.12),mat(0x101b23,.35,.3));shop.position.set(0,1.55,depth/2+.08);g.add(shop);
  const sign=new THREE.Mesh(new THREE.BoxGeometry(w*.62,.34,.1),new THREE.MeshBasicMaterial({color:i%3===0?0xc7efb1:0x91bde1}));sign.position.set(0,3.05,depth/2+.1);g.add(sign);
  g.position.set(x,0,z);scene.add(g);buildings.push({group:g,baseZ:z});
 }
 // Streetlights with actual light pools
 const poleMat=mat(0x303a42,.35,.75),bulbMat=new THREE.MeshBasicMaterial({color:0xffd9a0});
 for(let i=0;i<48;i++)for(const side of [-1,1]){
  const g=new THREE.Group(),x=side*10.4,z=-i*210-15;
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.055,.095,7.2,9),poleMat);pole.position.y=3.6;pole.castShadow=true;g.add(pole);
  const arm=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,1.05,8),poleMat);arm.rotation.z=Math.PI/2;arm.position.set(-side*.48,6.95,0);g.add(arm);
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.16,12,10),bulbMat);bulb.position.set(-side*.94,6.9,0);g.add(bulb);
  if(i%4===0){const light=new THREE.PointLight(0xffd49a,9,19,2);light.position.copy(bulb.position);g.add(light)}
  g.position.set(x,0,z);scene.add(g);lamps.push({group:g,baseZ:z});
 }
 // Planters and low-poly trees give sidewalks scale and depth
 const trunkMat=mat(0x4a382c),leafMat=mat(0x243e35,.95),leaf2=mat(0x345346,.9);
 for(let i=0;i<80;i++)for(const side of [-1,1]){
  const g=new THREE.Group(),z=-i*125-30,x=side*(12.8+(i%3)*.35);
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.13,.2,2.1,7),trunkMat);trunk.position.y=1.05;g.add(trunk);
  const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.05,1),i%2?leafMat:leaf2);crown.position.y=2.65;crown.scale.set(1,1.35,1);g.add(crown);
  g.position.set(x,0,z);scene.add(g);trees.push({group:g,baseZ:z});
 }
 const carRoot=new THREE.Group();scene.add(carRoot);
 let currentCarId=null,carVisual=null;
 const smokeParticles=[],skidMeshes=[];const smokeGeometry=new THREE.SphereGeometry(.25,9,8);let renderedSkids=0;
 function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
 addEventListener('resize',resize);
 function draw(state){
  if(!state)return;
  if(currentCarId!==state.car.id){carRoot.clear();carVisual=buildVehicle(carRoot,state.car);currentCarId=state.car.id}
  const z=-state.y*.012,x=state.x*.7;
  carRoot.position.set(x,.02,z);carRoot.rotation.y=-state.heading*.65-state.slip*.0028;
  const speed=state.speed||0,steer=(state.slip||0)*.001;
  carVisual.wheels.forEach((wheel,i)=>{wheel.rotation.x+=speed*.0008;wheel.rotation.y=i<2?steer:0});
  carRoot.rotation.z=Math.sin(state.heading*.7)*Math.min(.07,speed/1200);
  camera.position.x+=(x*.43-camera.position.x)*.075;camera.position.y+=(4.15-camera.position.y)*.07;camera.position.z+=(z+10.2-camera.position.z)*.09;
  camera.lookAt(x*.72,1.05,z-7.5);
  for(const item of buildings){const rel=((z-item.baseZ)%10290+10290)%10290;item.group.position.z=z-rel}
  for(const item of lamps){const rel=((z-item.baseZ)%10080+10080)%10080;item.group.position.z=z-rel}
  for(const item of trees){const rel=((z-item.baseZ)%10000+10000)%10000;item.group.position.z=z-rel}
  if(Math.abs(state.slip)>11&&speed>30&&state.time-(state.renderSmokeAt||0)>.055){
   state.renderSmokeAt=state.time;
   for(let i=0;i<2;i++){const material=new THREE.MeshBasicMaterial({color:0xd7dce0,transparent:true,opacity:.34,depthWrite:false});const puff=new THREE.Mesh(smokeGeometry,material);puff.position.set(x+(Math.random()-.5)*1.3,.4,z+1.2+Math.random()*.4);puff.scale.setScalar(.7+Math.random()*.5);scene.add(puff);smokeParticles.push({mesh:puff,age:0,life:1.15,drift:(Math.random()-.5)*.9})}
   if(smokeParticles.length>42){for(const p of smokeParticles.splice(0,4)){scene.remove(p.mesh);p.mesh.material.dispose()}}
  }
  for(let i=smokeParticles.length-1;i>=0;i--){const p=smokeParticles[i];p.age+=.016;p.mesh.position.x+=p.drift*.016;p.mesh.position.y+=.3*.016;p.mesh.position.z+=.45*.016;p.mesh.scale.multiplyScalar(1.012);p.mesh.material.opacity=Math.max(0,.34*(1-p.age/p.life));if(p.age>=p.life){scene.remove(p.mesh);p.mesh.material.dispose();smokeParticles.splice(i,1)}}
  while(renderedSkids<state.skid.length){const mark=state.skid[renderedSkids++],skidMat=new THREE.MeshBasicMaterial({color:0x080a0c,transparent:true,opacity:.52,depthWrite:false,side:THREE.DoubleSide});const mesh=new THREE.Mesh(new THREE.PlaneGeometry(.25,1.4),skidMat);mesh.rotation.x=-Math.PI/2;mesh.rotation.z=state.heading*.55;mesh.position.set(mark.x*.7,-.052,-mark.y*.012);scene.add(mesh);skidMeshes.push(mesh)}
  if(skidMeshes.length>180){for(const m of skidMeshes.splice(0,30)){scene.remove(m);m.material.dispose()}renderedSkids=Math.max(0,renderedSkids-30)}
  renderer.render(scene,camera);
 }
 return {draw,get size(){return {width:innerWidth,height:innerHeight}}};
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
 animate();
 return {setCar,dispose(){active=false;cancelAnimationFrame(raf);gl.dispose()}};
}
