export function stepCar(state,input,dt,colliders=[]){
 const car=state.car,steer=(input.left?-1:0)+(input.right?1:0);
 const gas=input.gas?1:0,brake=input.brake?1:0,handbrake=input.handbrake;
 state.time+=dt;
 // Arcade rear-wheel-drive model: velocity has forward and lateral components.
 const fx=Math.sin(state.heading),fz=-Math.cos(state.heading);
 const lx=Math.cos(state.heading),lz=Math.sin(state.heading);
 let forward=state.vx*fx+state.vz*fz;
 let lateral=state.vx*lx+state.vz*lz;
 const power=car.power/280;
 forward+=gas*(30+power*13)*dt;
 forward-=forward*(gas?0.12:0.72)*dt;
 if(brake)forward=Math.max(0,forward-78*dt);
 if(handbrake){forward=Math.max(0,forward-7*dt);lateral*=Math.max(0,1-2.2*dt)}
 forward=Math.max(0,Math.min(39,forward));
 const speed=Math.hypot(forward,lateral);
 const steerRate=(.22+Math.min(speed/24,1.25))*(handbrake?1.65:1);
 state.heading+=steer*steerRate*dt*(forward>=0?1:-1);
 // Rear grip falls sharply with handbrake, creating a controllable drift.
 const grip=car.grip/75;
 const lateralGrip=handbrake?1.15:2.9+grip*2.0;
 lateral+=steer*forward*(handbrake?0.9:0.34)*dt;
 lateral*=Math.max(0,1-lateralGrip*dt);
 // Mild self-aligning force when the driver releases the steering.
 if(!steer)lateral*=Math.max(0,1-(handbrake?0.18:0.85)*dt);
 const f2x=Math.sin(state.heading),f2z=-Math.cos(state.heading);
 const l2x=Math.cos(state.heading),l2z=Math.sin(state.heading);
 state.vx=f2x*forward+l2x*lateral;
 state.vz=f2z*forward+l2z*lateral;
 state.x+=state.vx*dt;state.y+=state.vz*dt;
 state.speed=Math.hypot(state.vx,state.vz)*3.6;
 state.lateralVelocity=lateral;
 state.steerAngle=steer*.42;
 const velocityAngle=Math.atan2(state.vx,-state.vz);
 let slip=velocityAngle-state.heading;
 while(slip>Math.PI)slip-=Math.PI*2;while(slip<-Math.PI)slip+=Math.PI*2;
 state.slip=slip*180/Math.PI;
 // Physical contact with the slalom cones.
 state.coneCooldown=state.coneCooldown||{};state.coneHits=state.coneHits||{};
 let collision=false;
 for(const obstacle of colliders){
  const dx=state.x-obstacle.x,dz=state.y-obstacle.z,dist=Math.hypot(dx,dz),minDist=obstacle.radius+.92;
  if(dist<minDist){
   const nx=dx/(dist||1),nz=dz/(dist||1),impact=Math.max(0,state.vx*nx+state.vz*nz);
   state.x=obstacle.x+nx*minDist;state.y=obstacle.z+nz*minDist;
   if(impact>0){state.vx-=nx*impact*1.35;state.vz-=nz*impact*1.35;collision=true}
   if(!state.coneCooldown[obstacle.id]){state.coneCooldown[obstacle.id]=.45;state.coneHits[obstacle.id]={tilt:(nx||1)*.9};state.score=Math.max(0,state.score-150)}
  }
 }
 for(const id in state.coneCooldown){state.coneCooldown[id]-=dt;if(state.coneCooldown[id]<=0)delete state.coneCooldown[id]}
 state.collision=collision;
 // Soft boundary response keeps the test session inside the pad.
 const bx=82,bz=65;
 if(Math.abs(state.x)>bx){state.x=Math.sign(state.x)*bx;state.vx*=-.28;state.vz*=.78}
 if(Math.abs(state.y)>bz){state.y=Math.sign(state.y)*bz;state.vz*=-.28;state.vx*=.78}
 const drifting=state.speed>28&&Math.abs(state.slip)>12;
 if(drifting){state.combo+=dt;state.score+=Math.floor(Math.abs(state.slip)*state.speed*dt*.045)}else state.combo=Math.max(0,state.combo-dt*1.25);
 if(drifting&&state.time-(state.lastSkid||0)>.055){
  state.lastSkid=state.time;
  state.skid.push({x:state.x-Math.sin(state.heading)*1.1,y:state.y+Math.cos(state.heading)*1.1,heading:state.heading,life:1});
  if(state.skid.length>800)state.skid.splice(0,100);
 }
 state.skid=state.skid.filter(p=>(p.life-=dt*.012)>0);
 return {drifting,collision,angle:Math.round(Math.abs(state.slip))};
}
