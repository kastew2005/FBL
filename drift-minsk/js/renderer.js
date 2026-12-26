import * as THREE from 'three';

export function createRenderer(canvas){
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
 renderer.setSize(innerWidth,innerHeight,false);
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.18;

 const scene=new THREE.Scene();
 scene.background=new THREE.Color(0x101a2a);
 scene.fog=new THREE.Fog(0x101a2a,65,260);
 const camera=new THREE.PerspectiveCamera(67,innerWidth/innerHeight,.1,420);
 camera.position.set(0,4.3,9.5);
 scene.add(new THREE.HemisphereLight(0x9ebde0,0x252326,1.35));
 const moon=new THREE.DirectionalLight(0xc5d8ff,1.6);
 moon.position.set(-25,40,20);moon.castShadow=true;
 moon.shadow.mapSize.set(1024,1024);moon.shadow.camera.left=-35;moon.shadow.camera.right=35;
 moon.shadow.camera.top=35;moon.shadow.camera.bottom=-35;scene.add(moon);
 const ambient=new THREE.AmbientLight(0x647080,.28);scene.add(ambient);

 const mat=(color,roughness=.72,metalness=.05)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 const asphalt=mat(0x292d32,.94),sidewalk=mat(0x55575a),concrete=mat(0x343b43),windowMat=new THREE.MeshStandardMaterial({color:0x182b3c,roughness:.22,metalness:.5,emissive:0x07121d});
 const road=new THREE.Mesh(new THREE.PlaneGeometry(18,12000),asphalt);road.rotation.x=-Math.PI/2;road.position.set(0,-.08,-5700);road.receiveShadow=true;scene.add(road);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(260,12000),mat(0x20272a));ground.rotation.x=-Math.PI/2;ground.position.set(0,-.18,-5700);ground.receiveShadow=true;scene.add(ground);
 for(const x of [-9.4,9.4]){const curb=new THREE.Mesh(new THREE.BoxGeometry(.65,.22,12000),sidewalk);curb.position.set(x,0,-5700);curb.receiveShadow=true;scene.add(curb)}
 for(const x of [-.12,.12]){const line=new THREE.Mesh(new THREE.PlaneGeometry(.12,12000),mat(0xaaa99c));line.rotation.x=-Math.PI/2;line.position.set(x,-.065,-5700);scene.add(line)}
 const dashes=[];
 for(let z=8;z>-11900;z-=18){const dash=new THREE.Mesh(new THREE.BoxGeometry(.13,.018,7),mat(0xd0cbb4));dash.position.set(0,-.045,z);scene.add(dash);dashes.push(dash)}

 const buildings=[];
 const palettes=[0x343d48,0x4a4b4a,0x38434a,0x55514b,0x293943,0x454b50];
 for(let i=0;i<36;i++){
  for(const side of [-1,1]){
   const w=7+(i*7%7),h=10+(i*13%25),depth=12+(i*5%12),x=side*(15+w/2),z=-i*245-35-(side===1?35:0);
   const group=new THREE.Group();
   const body=new THREE.Mesh(new THREE.BoxGeometry(w,h,depth),mat(palettes[(i+(side===1?2:0))%palettes.length]));
   body.position.y=h/2;body.castShadow=true;body.receiveShadow=true;group.add(body);
   const rows=Math.max(2,Math.floor(h/3.3)),cols=Math.max(2,Math.floor(w/2.5));
   for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
    const lit=(i*17+r*7+c*11)%5===0;
    const wm=lit?new THREE.MeshStandardMaterial({color:0xffdca0,emissive:0x8c5720,emissiveIntensity:.65,roughness:.3}):windowMat;
    const win=new THREE.Mesh(new THREE.PlaneGeometry(.85,1.15),wm);
    win.position.set(-w/2+1.35+c*((w-2.2)/Math.max(1,cols-1)),2+r*2.9,depth/2+.012);group.add(win);
   }
   const roof=new THREE.Mesh(new THREE.BoxGeometry(w+.2,.35,depth+.2),mat(0x20272d));roof.position.y=h+.15;group.add(roof);
   group.position.set(x,0,z);scene.add(group);buildings.push({group,baseZ:z,side});
  }
 }
 const lamps=[];
 const lampMat=mat(0x30363a,.4,.7),glowMat=new THREE.MeshBasicMaterial({color:0xffdca0});
 for(let i=0;i<30;i++)for(const side of [-1,1]){
  const group=new THREE.Group(),x=side*10.6,z=-i*280-10;
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.055,.09,7,8),lampMat);pole.position.y=3.5;pole.castShadow=true;group.add(pole);
  const arm=new THREE.Mesh(new THREE.BoxGeometry(.9,.07,.07),lampMat);arm.position.set(-side*.38,6.85,0);group.add(arm);
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.18,10,8),glowMat);bulb.position.set(-side*.78,6.72,0);group.add(bulb);
  if(i%5===0){const light=new THREE.PointLight(0xffd99b,12,16,2);light.position.copy(bulb.position);light.position.y+=.05;group.add(light)}
  group.position.set(x,0,z);scene.add(group);lamps.push({group,baseZ:z,side});
 }

 const carRoot=new THREE.Group();scene.add(carRoot);
 let currentCarId=null,carVisual=null;
 const tireMat=mat(0x101214,.94),rimMat=mat(0x9da5aa,.32,.82),glassMat=new THREE.MeshPhysicalMaterial({color:0x172b38,roughness:.16,metalness:.45,clearcoat:1});
 const wheelMeshes=[];
 const smokeParticles=[],skidMeshes=[];
 const smokeGeometry=new THREE.SphereGeometry(.22,8,7);
 let renderedSkids=0;
 function box(parent,w,h,d,material,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
 function buildCar(car){
  carRoot.clear();wheelMeshes.length=0;currentCarId=car.id;
  const paint=new THREE.MeshPhysicalMaterial({color:car.color,roughness:.27,metalness:.72,clearcoat:1,clearcoatRoughness:.18});
  const dark=mat(0x11161a,.55,.3),chrome=mat(0x89949a,.24,.85);
  const sedan=car.id==='vaz2107';
  box(carRoot,1.86,.52,4.25,paint,0,.78,0);
  box(carRoot,1.72,.24,1.05,paint,0,1.12,-1.52);
  box(carRoot,1.74,.22,.75,paint,0,1.12,1.72);
  const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.48,.72,sedan?2.45:2.12),paint);cabin.position.set(0,1.36,sedan?-.02:-.1);cabin.castShadow=true;carRoot.add(cabin);
  const roof=box(carRoot,1.38,.12,sedan?1.55:1.22,paint,0,1.76,sedan?-.02:-.15);
  const frontGlass=new THREE.Mesh(new THREE.PlaneGeometry(1.32,.62),glassMat);frontGlass.position.set(0,1.42,-1.17);frontGlass.rotation.x=-.48;carRoot.add(frontGlass);
  const rearGlass=new THREE.Mesh(new THREE.PlaneGeometry(1.32,.58),glassMat);rearGlass.position.set(0,1.43,.97);rearGlass.rotation.x=Math.PI+.48;carRoot.add(rearGlass);
  for(const side of [-1,1]){
   const win=new THREE.Mesh(new THREE.PlaneGeometry(1.6,.48),glassMat);win.position.set(side*.746,1.42,sedan?-.02:-.08);win.rotation.y=side*Math.PI/2;carRoot.add(win);
   box(carRoot,.13,.17,.22,paint,side*.96,1.24,-.55);
  }
  for(const z of [-1.55,1.55])for(const x of [-.94,.94]){
   const pivot=new THREE.Group();pivot.position.set(x,.47,z);carRoot.add(pivot);
   const tire=new THREE.Mesh(new THREE.CylinderGeometry(.39,.39,.24,24),tireMat);tire.rotation.z=Math.PI/2;tire.castShadow=true;pivot.add(tire);
   const rim=new THREE.Mesh(new THREE.CylinderGeometry(.23,.23,.255,16),rimMat);rim.rotation.z=Math.PI/2;pivot.add(rim);
   const hub=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.27,12),chrome);hub.rotation.z=Math.PI/2;pivot.add(hub);
   for(let k=0;k<8;k++){const spoke=box(pivot,.035,.035,.31,chrome,0,0,0);spoke.rotation.x=k*Math.PI/4;spoke.position.set(0,Math.cos(k*Math.PI/4)*.13,Math.sin(k*Math.PI/4)*.13)}
   wheelMeshes.push(pivot);
  }
  for(const x of [-.62,.62]){
   const head=new THREE.Mesh(new THREE.BoxGeometry(.42,.17,.06),new THREE.MeshStandardMaterial({color:0xfff0c7,emissive:0xffd58a,emissiveIntensity:2}));head.position.set(x,.88,-2.14);carRoot.add(head);
   const tail=new THREE.Mesh(new THREE.BoxGeometry(.43,.17,.07),new THREE.MeshStandardMaterial({color:0xff1726,emissive:0xb00010,emissiveIntensity:1.6}));tail.position.set(x,.9,2.15);carRoot.add(tail);
  }
  box(carRoot,1.94,.12,.16,dark,0,.62,-2.15);
  box(carRoot,1.94,.12,.16,dark,0,.62,2.15);
  box(carRoot,1.35,.1,.13,dark,0,.72,-2.2);
  if(car.id==='e36'||car.id==='s15'){box(carRoot,1.65,.12,.22,paint,0,1.65,1.65);box(carRoot,.09,.28,.1,dark,-.58,1.5,1.64);box(carRoot,.09,.28,.1,dark,.58,1.5,1.64)}
  if(car.id==='vaz2107'){for(const x of [-.62,-.2,.2,.62]){const lamp=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.045,16),new THREE.MeshStandardMaterial({color:0xffe6a8,emissive:0xffd070,emissiveIntensity:1.5}));lamp.rotation.x=Math.PI/2;lamp.position.set(x,.86,-2.17);carRoot.add(lamp)}}
  const under=new THREE.PointLight(0x8dbbff,1.4,5);under.position.set(0,.15,0);carRoot.add(under);
  carVisual={paint};
 }
 function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
 addEventListener('resize',resize);
 function draw(state){
  if(!state)return;
  if(currentCarId!==state.car.id)buildCar(state.car);
  const z=-state.y*.012,x=state.x*.7;
  carRoot.position.set(x,.02,z);
  carRoot.rotation.y=-state.heading*.65-state.slip*.0028;
  const wheelSpin=state.speed*.015;
  wheelMeshes.forEach((wheel,i)=>{wheel.rotation.x=wheelSpin;wheel.rotation.y=(i<2?state.slip*.0015:0)});
  camera.position.x+=(x*.48-camera.position.x)*.075;
  camera.position.y+=(4.2-camera.position.y)*.07;
  camera.position.z+=(z+9.3-camera.position.z)*.09;
  camera.lookAt(x*.72,1.05,z-7.5);
  for(const item of buildings){const rel=((z-item.baseZ)%8820+8820)%8820;item.group.position.z=z-rel}
  for(const item of lamps){const rel=((z-item.baseZ)%8400+8400)%8400;item.group.position.z=z-rel}
  if(Math.abs(state.slip)>11&&state.speed>30&&state.time-(state.renderSmokeAt||0)>.055){
   state.renderSmokeAt=state.time;
   for(let i=0;i<2;i++){
    const material=new THREE.MeshBasicMaterial({color:0xcbd1d3,transparent:true,opacity:.32,depthWrite:false});
    const puff=new THREE.Mesh(smokeGeometry,material);
    puff.position.set(x+(Math.random()-.5)*1.25,.42,z+1.15+Math.random()*.4);
    puff.scale.setScalar(.7+Math.random()*.55);scene.add(puff);
    smokeParticles.push({mesh:puff,age:0,life:1.05,drift:(Math.random()-.5)*.8});
   }
   if(smokeParticles.length>46){const expired=smokeParticles.splice(0,4);expired.forEach(p=>{scene.remove(p.mesh);p.mesh.material.dispose()})}
  }
  for(let i=smokeParticles.length-1;i>=0;i--){
   const p=smokeParticles[i];p.age+=.016;
   p.mesh.position.x+=p.drift*.016;p.mesh.position.y+=.32*.016;p.mesh.position.z+=.5*.016;
   p.mesh.scale.multiplyScalar(1.012);p.mesh.material.opacity=Math.max(0,.32*(1-p.age/p.life));
   if(p.age>=p.life){scene.remove(p.mesh);p.mesh.material.dispose();smokeParticles.splice(i,1)}
  }
  while(renderedSkids<state.skid.length){
   const mark=state.skid[renderedSkids++];
   const skidMat=new THREE.MeshBasicMaterial({color:0x101214,transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide});
   const markMesh=new THREE.Mesh(new THREE.PlaneGeometry(.24,1.25),skidMat);
   markMesh.rotation.x=-Math.PI/2;markMesh.rotation.z=state.heading*.55;
   markMesh.position.set(mark.x*.7,-.052,-mark.y*.012);scene.add(markMesh);skidMeshes.push(markMesh);
  }
  if(skidMeshes.length>180){const expired=skidMeshes.splice(0,30);expired.forEach(m=>{scene.remove(m);m.material.dispose()});renderedSkids=Math.max(0,renderedSkids-30)}
  renderer.render(scene,camera);
 }
 return {draw,get size(){return {width:innerWidth,height:innerHeight}}};
}
