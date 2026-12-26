export function stepCar(state,input,dt,viewport){
 const car=state.car;
 const steer=(input.left?-1:0)+(input.right?1:0);
 const accelerating=input.gas?1:0,braking=input.brake?1:0,handbrake=input.handbrake;
 state.time+=dt;
 const target=accelerating?car.power*.31*car.acc:0;
 const acceleration=accelerating?1.45:.48;
 state.speed+=(target-state.speed)*Math.min(1,dt*acceleration);
 if(braking)state.speed=Math.max(0,state.speed-dt*125);
 if(handbrake)state.speed=Math.max(0,state.speed-dt*9);
 state.speed=Math.max(0,Math.min(220,state.speed));

 const speedFactor=.32+state.speed/115;
 const steerPower=steer*speedFactor*(handbrake?1.45:1);
 state.heading+=steerPower*dt;
 const gripFactor=1-car.grip/150;
 const desiredSlip=steer*state.speed*gripFactor*(handbrake?1.35:.52);
 state.slip+=(desiredSlip-state.slip)*Math.min(1,dt*(handbrake?3.2:1.55));
 if(!steer&&!handbrake)state.slip*=Math.max(0,1-dt*.72);

 state.y+=state.speed*dt*2.15;
 state.x+=Math.sin(state.heading)*state.speed*dt*.22+state.slip*dt*.82;
 state.x=Math.max(-7.2,Math.min(7.2,state.x));
 const drifting=state.speed>32&&Math.abs(state.slip)>11;
 if(drifting){
  state.combo+=dt;
  state.score+=Math.floor(Math.abs(state.slip)*state.speed*dt*.09);
  if(state.time-(state.lastSmoke||0)>.045){
   state.lastSmoke=state.time;
   for(let i=0;i<2;i++)state.smoke.push({x:viewport.width/2+(Math.random()-.5)*60,y:viewport.height*.82+Math.random()*25,vx:(Math.random()-.5)*18,vy:Math.random()*-20,r:5+Math.random()*8,life:.8});
  }
 }else state.combo=Math.max(0,state.combo-dt*1.5);
 state.smoke.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt*.8;p.r+=dt*12});
 state.smoke=state.smoke.filter(p=>p.life>0);
 state.skid=state.skid.filter(p=>(p.life-=dt*.15)>0);
 if(drifting&&state.time-(state.lastSkid||0)>.075){
  state.lastSkid=state.time;
  state.skid.push({x:state.x,y:state.y,life:1});
  if(state.skid.length>160)state.skid.splice(0,20);
 }
 return {drifting,angle:Math.round(Math.abs(state.slip)*.45)};
}
