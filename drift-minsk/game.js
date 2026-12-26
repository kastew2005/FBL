(()=>{
'use strict';
const $=id=>document.getElementById(id);
const cars=[
{name:'BMW E36',desc:'Лёгкая классика для боковых проходов',power:280,grip:58,color:'#d7dce0',mass:1,acc:1},
{name:'BMW E46',desc:'Сбалансированный корч с цепким задним приводом',power:360,grip:68,color:'#b7c7d4',mass:1.08,acc:1.12},
{name:'ВАЗ 2107',desc:'Жигули на злой подвеске. Дёшево и сердито',power:210,grip:43,color:'#b8a05e',mass:.92,acc:.9},
{name:'Nissan Silvia S15',desc:'Японская легенда для длинных перекладок',power:420,grip:73,color:'#9d2430',mass:1.04,acc:1.25}
];let selected=0,scene=null,raf=0,paused=false;
function selectCar(n){selected=(n+cars.length)%cars.length;const c=cars[selected];$('carName').textContent=c.name;$('carDesc').textContent=c.desc;$('power').textContent=c.power+' л.с.';$('grip').textContent=c.grip>65?'Высокое':c.grip>50?'Среднее':'Низкое';$('powerBar').style.width=(c.power/450*100)+'%';$('gripBar').style.width=c.grip+'%';$('carArt').style.setProperty('--car',c.color);$('carCount').textContent=String(selected+1).padStart(2,'0')+' / 04';$('dots').innerHTML=cars.map((_,i)=>'<i class="'+(i===selected?'active':'')+'"></i>').join('')}
$('prevCar').onclick=()=>selectCar(selected-1);$('nextCar').onclick=()=>selectCar(selected+1);selectCar(0);
const canvas=$('world'),ctx=canvas.getContext('2d');let W=0,H=0,last=0;
const input={left:false,right:false,gas:false,brake:false,handbrake:false};
function resize(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;canvas.width=Math.round(W*d);canvas.height=Math.round(H*d);ctx.setTransform(d,0,0,d,0,0)}addEventListener('resize',resize);resize();
function newRun(){const c=cars[selected];scene={x:0,y:0,speed:0,heading:0,slip:0,score:0,combo:0,car:c,smoke:[],skid:[],time:0};$('score').textContent='000000';$('street').textContent='ПР-Т НЕЗАВИСИМОСТИ';$('menu').classList.add('hidden');$('game').classList.remove('hidden');paused=false;$('pausePanel').classList.add('hidden');last=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}
$('start').onclick=newRun;
function setControl(name,on){input[name]=on}
document.querySelectorAll('[data-control]').forEach(b=>{const n=b.dataset.control;const down=e=>{e.preventDefault();setControl(n,true);try{b.setPointerCapture(e.pointerId)}catch(_){}};const up=e=>{e.preventDefault();setControl(n,false)};b.addEventListener('pointerdown',down);['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,up))});
const keys={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'gas',KeyW:'gas',ArrowDown:'brake',KeyS:'brake',Space:'handbrake'};addEventListener('keydown',e=>{if(keys[e.code]){e.preventDefault();input[keys[e.code]]=true}});addEventListener('keyup',e=>{if(keys[e.code]){e.preventDefault();input[keys[e.code]]=false}});
function roadPoint(t,offset=0){const curve=Math.sin(t*.0018)*.19+Math.sin(t*.00073)*.13;return W/2+curve*W+offset}
function draw(){const s=scene;if(!s)return;const horizon=H*.37;let sky=ctx.createLinearGradient(0,0,0,horizon);sky.addColorStop(0,'#101a2a');sky.addColorStop(1,'#66717a');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 // Minsk skyline
 for(let i=0;i<18;i++){let x=(i*137-(s.y*.12)%137);let bw=38+(i*19)%54,bh=35+(i*31)%90;ctx.fillStyle=i%3?'#1a2830':'#26333a';ctx.fillRect(x,horizon-bh,bw,bh);for(let wx=x+7;wx<x+bw-4;wx+=13)for(let wy=horizon-bh+10;wy<horizon-8;wy+=15){ctx.fillStyle=(i+Math.floor(wy))%4?'#b3a87855':'#f4d88b99';ctx.fillRect(wx,wy,5,7)}}
 ctx.fillStyle='#252b2d';ctx.fillRect(0,horizon,W,H-horizon);
 const van=Math.max(1,H-horizon);for(let i=0;i<24;i++){let p=i/24,y=horizon+p*p*van,half=(W*.045+p*W*.55);let center=roadPoint(s.y+p*1000);ctx.fillStyle=i%2?'#383d3e':'#33393b';ctx.beginPath();ctx.moveTo(center-half,y);ctx.lineTo(center+half,y);ctx.lineTo(center+half+W*.025,y+van/24);ctx.lineTo(center-half-W*.025,y+van/24);ctx.fill();if(i%3===0){ctx.strokeStyle='#c9c4a0aa';ctx.lineWidth=1+p*2;ctx.beginPath();ctx.moveTo(center,y);ctx.lineTo(center,y+van/24);ctx.stroke()}}
 // street lights and road side buildings
 for(let side of [-1,1])for(let i=0;i<5;i++){let p=((i/5+(s.y*.0003)%1)%1),y=horizon+p*p*van,scale=.12+p*.95,x=roadPoint(s.y+p*900)+side*(W*.055+p*W*.52);ctx.strokeStyle='#11191d';ctx.lineWidth=3*scale;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-95*scale);ctx.lineTo(x+side*25*scale,y-95*scale);ctx.stroke();ctx.fillStyle='#ffe5a0';ctx.beginPath();ctx.arc(x+side*25*scale,y-95*scale,5*scale,0,7);ctx.fill()}
 // player's car
 const cx=W/2,cy=H*.79;ctx.save();ctx.translate(cx,cy);ctx.rotate(s.slip*.14);const scale=Math.min(W/430,H/700);ctx.scale(scale,scale);
 ctx.fillStyle='#0008';ctx.beginPath();ctx.ellipse(0,24,76,23,0,0,7);ctx.fill();
 ctx.fillStyle='#080b0d';ctx.fillRect(-62,-36,17,45);ctx.fillRect(45,-36,17,45);ctx.fillRect(-62,20,17,42);ctx.fillRect(45,20,17,42);
 ctx.fillStyle=s.car.color;ctx.beginPath();ctx.moveTo(-54,50);ctx.lineTo(-60,-12);ctx.quadraticCurveTo(-54,-48,-36,-57);ctx.lineTo(36,-57);ctx.quadraticCurveTo(54,-48,60,-12);ctx.lineTo(54,50);ctx.quadraticCurveTo(0,63,-54,50);ctx.fill();
 ctx.fillStyle='#182a36';ctx.beginPath();ctx.moveTo(-37,-31);ctx.lineTo(-29,-48);ctx.lineTo(29,-48);ctx.lineTo(37,-31);ctx.lineTo(32,-5);ctx.lineTo(-32,-5);ctx.fill();
 ctx.fillStyle='#f6e8bd';ctx.fillRect(-48,37,18,6);ctx.fillRect(30,37,18,6);ctx.fillStyle='#c72b29';ctx.fillRect(-49,-48,15,5);ctx.fillRect(34,-48,15,5);
 ctx.restore();
 // tire smoke particles
 for(let i=s.smoke.length-1;i>=0;i--){let p=s.smoke[i];p.life-=.025;p.x+=p.vx;p.y+=p.vy;p.r+=.5;if(p.life<=0){s.smoke.splice(i,1);continue}ctx.globalAlpha=p.life*.28;ctx.fillStyle='#d9e0e0';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill();ctx.globalAlpha=1}
 // skid marks
 s.skid.forEach(p=>{ctx.globalAlpha=p.life*.3;ctx.fillStyle='#080b0d';ctx.fillRect(p.x,p.y,3,13);ctx.globalAlpha=1});
}
function update(dt){const s=scene,c=s.car;const steer=(input.left?-1:0)+(input.right?1:0);const accelerating=input.gas?1:0;const braking=input.brake?1:0;const hb=input.handbrake;
 const target=accelerating?c.power*.27:0;s.speed+=(target-s.speed)*Math.min(1,dt*(accelerating?1.15:0.36));if(braking)s.speed=Math.max(0,s.speed-dt*105);if(hb)s.speed=Math.max(0,s.speed-dt*13);s.speed=Math.max(0,Math.min(220,s.speed));
 const steerPower=(.28+s.speed/160)*steer;s.heading+=steerPower*dt*(hb?1.5:1);const desired=steer*s.speed*(hb?1.05:.42)*(1-c.grip/180);s.slip+=(desired-s.slip)*Math.min(1,dt*(hb?2.3:1.1));s.y+=s.speed*dt*2.1;s.x+=s.slip*dt*1.6;
 const drifting=s.speed>35&&Math.abs(s.slip)>13;if(drifting){s.combo+=dt;s.score+=Math.floor(Math.abs(s.slip)*s.speed*dt*.08);for(let i=0;i<2;i++)s.smoke.push({x:W/2+(Math.random()-.5)*60,y:H*.82+Math.random()*25,vx:(Math.random()-.5)*18,vy:Math.random()*-20,r:5+Math.random()*8,life:.8});if(s.smoke.length>100)s.smoke.splice(0,10)}
 s.smoke.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt});s.skid=s.skid.filter(p=>(p.life-=dt*.15)>0);if(drifting&&Math.random()<.5)s.skid.push({x:W/2+(Math.random()-.5)*75,y:H*.83,life:1});
 $('speed').textContent=Math.round(s.speed);$('angle').textContent=Math.round(Math.abs(s.slip)*.45)+'°';$('gear').textContent=s.speed<2?'N':s.speed<45?'1':s.speed<85?'2':s.speed<130?'3':'4';$('score').textContent=String(Math.floor(s.score)).padStart(6,'0');
 $('street').textContent=Math.floor(s.y/3500)%3===0?'ПР-Т НЕЗАВИСИМОСТИ':Math.floor(s.y/3500)%3===1?'УЛ. НЕМАНСКАЯ':'ПЛОЩАДЬ ПОБЕДЫ';
}
function loop(t){if(!scene||paused)return;const dt=Math.min((t-last)/1000,.04);last=t;update(dt);draw();raf=requestAnimationFrame(loop)}
function pause(){paused=true;$('pausePanel').classList.remove('hidden');cancelAnimationFrame(raf)}function resume(){if(!scene)return;paused=false;$('pausePanel').classList.add('hidden');last=performance.now();raf=requestAnimationFrame(loop)}
$('pause').onclick=pause;$('resume').onclick=resume;$('restart').onclick=newRun;$('quit').onclick=()=>{paused=true;scene=null;cancelAnimationFrame(raf);$('game').classList.add('hidden');$('menu').classList.remove('hidden');$('pausePanel').classList.add('hidden')};$('backMenu').onclick=pause;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&scene&&!paused)pause()});
document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(e.target.closest('#game'))e.preventDefault()},{passive:false});
})();