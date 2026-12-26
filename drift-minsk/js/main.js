import {CARS,createCarState} from './cars.js';
import {initInput,resetInput} from './input.js';
import {stepCar} from './physics.js';
import {createRenderer,createGaragePreview} from './renderer.js';
const $=id=>document.getElementById(id);
const input=initInput(),renderer=createRenderer($('world')),garagePreview=createGaragePreview($('garage3d'));
let selected=0,state=null,raf=0,paused=false,last=0;
function selectCar(index){
 selected=(index+CARS.length)%CARS.length;const car=CARS[selected];
 $('carName').textContent=car.name;$('carDesc').textContent=car.desc;$('power').textContent=car.power+' л.с.';
 $('grip').textContent=car.grip>65?'Высокое':car.grip>50?'Среднее':'Низкое';
 $('powerBar').style.width=(car.power/450*100)+'%';$('gripBar').style.width=car.grip+'%';
 garagePreview.setCar(car);$('carCount').textContent=String(selected+1).padStart(2,'0')+' / '+String(CARS.length).padStart(2,'0');
 $('dots').innerHTML=CARS.map((_,i)=>'<i class="'+(i===selected?'active':'')+'"></i>').join('');
}
$('prevCar').addEventListener('click',()=>selectCar(selected-1));
$('nextCar').addEventListener('click',()=>selectCar(selected+1));
function updateHud(result){
 $('speed').textContent=Math.round(state.speed);
 $('angle').textContent=result.angle+'°';
 $('angle').style.color=result.collision?'#ff795f':'';
 $('gear').textContent=state.speed<2?'N':state.speed<45?'1':state.speed<85?'2':state.speed<130?'3':'4';
 $('score').textContent=String(Math.floor(state.score)).padStart(6,'0');
 $('street').textContent='DRIFT ARENA • ТЕСТОВАЯ ПЛОЩАДКА';
}
function frame(now){
 if(!state||paused)return;
 const dt=Math.min((now-last)/1000,.04);last=now;
 const result=stepCar(state,input,dt,renderer.colliders);
 updateHud(result);renderer.draw(state);raf=requestAnimationFrame(frame);
}
function startRun(){
 state=createCarState(CARS[selected]);$('score').textContent='000000';
 $('street').textContent='DRIFT ARENA • СЛАЛОМ И КРУГИ';$('menu').classList.add('hidden');$('game').classList.remove('hidden');
 $('pausePanel').classList.add('hidden');paused=false;resetInput();last=performance.now();
 cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);
}
function pause(){if(!state)return;paused=true;resetInput();$('pausePanel').classList.remove('hidden');cancelAnimationFrame(raf)}
function resume(){if(!state)return;paused=false;$('pausePanel').classList.add('hidden');last=performance.now();raf=requestAnimationFrame(frame)}
function quit(){paused=true;state=null;resetInput();cancelAnimationFrame(raf);$('game').classList.add('hidden');$('menu').classList.remove('hidden');$('pausePanel').classList.add('hidden')}
$('start').addEventListener('click',startRun);$('pause').addEventListener('click',pause);
$('backMenu').addEventListener('click',pause);$('resume').addEventListener('click',resume);
$('restart').addEventListener('click',startRun);$('quit').addEventListener('click',quit);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state&&!paused)pause()});
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('touchmove',e=>{if(e.target.closest('#game'))e.preventDefault()},{passive:false});
selectCar(0);
