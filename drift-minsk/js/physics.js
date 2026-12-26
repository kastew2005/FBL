export function stepCar(state,input,dt,viewport){
 const car=state.car,steer=(input.left?-1:0)+(input.right?1:0);
 const accelerating=input.gas?1:0,braking=input.brake?1:0,handbrake=input.handbrake;
 const target=accelerating?car.power*.27*car.acc:0;
 const acceleration=accelerating?1.15:0.36;
 state.speed+=(target-state.speed)*Math.min(1,dt*acceleration);
 if(braking)state.speed=Math.max(0,state.speed-dt*105);
 if(handbrake)state.speed=Math.max(0,state.speed-dt*13);
 state.speed=Math.max(0,Math.min(220,state.speed));
 const steerPower=(.28+state.speed/160)*steer;
 state.heading+=steerPower*dt*(handbrake?1.5:1);
 const desired=steer*state.speed*(handbrake?1.05:.42)*(1-car.grip/180);
 state.slip+=(desired-state.slip)*Math.min(1,dt*(handbrake?2.3:1.1));
 state.y+=state.speed*dt*2.1;state.x+=state.slip*dt*1.6;
 const drifting=state.speed>35&&Math.abs(state.slip)>13;
 if(drifting){
  state.combo+=dt;state.score+=Math.floor(Math.abs(state.slip)*state.speed*dt*.08);
  for(let i=0;i<2;i++)state.smoke.push({x:viewport.width/2+(Math.random()-.5)*60,y:viewport.height*.82+Math.random()*25,vx:(Math.random()-.5)*18,vy:Math.random()*-20,r:5+Math.random()*8,life:.8});
  if(state.smoke.length>100)state.smoke.splice(0,10);
 }else state.combo=Math.max(0,state.combo-dt*1.5);
 state.smoke.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt*.8;p.r+=dt*12});
 state.smoke=state.smoke.filter(p=>p.life>0);
 state.skid=state.skid.filter(p=>(p.life-=dt*.15)>0);
 if(drifting&&Math.random()<.5)state.skid.push({x:viewport.width/2+(Math.random()-.5)*75,y:viewport.height*.83,life:1});
 return {drifting,angle:Math.round(Math.abs(state.slip)*.45)};
}
