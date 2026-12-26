(()=>{'use strict';
const $=id=>document.getElementById(id),canvas=$('view'),ctx=canvas.getContext('2d');
const state={x:0,y:0,dir:0,hp:100,maxHp:100,xp:0,level:1,gold:12,power:8,potions:2,day:1,met:false,won:false,enemyHp:45,inCombat:false,guard:false,log:['Ты приходишь в себя на старом тракте. Впереди мерцает огонёк.']};
const zones=[{name:'Старый тракт',caption:'Ветер гонит пепел по разбитой дороге…'},{name:'Пепельная роща',caption:'Между мёртвыми деревьями кто-то движется.'},{name:'Разрушенный дозор',caption:'Среди камней виднеется след недавнего костра.'}];
let toastTimer;
const zone=()=>state.y<3?0:state.y<5?1:2;
function log(s){state.log.unshift(s);state.log=state.log.slice(0,8);$('log').innerHTML=state.log.map(x=>'<p>'+safely(x)+'</p>').join('')}
function safely(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),1900)}
function update(){
$('hpText').textContent=state.hp+' / '+state.maxHp;$('hpBar').style.width=state.hp/state.maxHp*100+'%';
$('xpText').textContent=state.xp+' / '+(state.level*40);$('xpBar').style.width=state.xp/(state.level*40)*100+'%';
$('level').textContent='УР. '+state.level;$('powerText').textContent=state.power;$('goldText').textContent=state.gold;
$('dayLabel').textContent='День '+['I','II','III','IV','V'][Math.min(4,state.day-1)];
$('inventory').innerHTML='<span>🗡️ Ржавый меч · сила '+state.power+'</span><span>🧪 Зелье ×'+state.potions+'</span><span>🧥 Дорожный плащ</span>';
$('questTitle').textContent=state.won?'Следующая дорога':state.met?'Чёрный дозор':'Пепел на ветру';
$('questText').textContent=state.won?'Разбойник побеждён. Теперь можно исследовать тракт дальше.':state.met?'Доберись до разрушенного дозора и расправься с главарём.': 'Найди путника у старого тракта и узнай, что случилось с деревней.';
$('questProgress').textContent=state.won?'✓ Главарь побеждён':state.met?'○ Победить главаря у дозора':'○ Поговорить с путником';
$('sceneCaption').textContent=zones[zone()].caption;$('locationName').textContent=zones[zone()].name;
$('combatPanel').classList.toggle('active',state.inCombat);
$('enemyHpText').textContent=Math.max(0,state.enemyHp)+' / 45 HP';$('enemyHpBar').style.width=Math.max(0,state.enemyHp)/45*100+'%';
$('attackBtn').disabled=!state.inCombat;$('blockBtn').disabled=!state.inCombat;$('fleeBtn').disabled=!state.inCombat;
}
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=Math.floor(r.width*d);canvas.height=Math.floor(r.height*d);ctx.setTransform(d,0,0,d,0,0);draw()}
function poly(points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.fill()}
function draw(){
const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;ctx.clearRect(0,0,w,h);
const z=zone(),turn=state.dir;
let sky=ctx.createLinearGradient(0,0,0,h*.65);sky.addColorStop(0,z===2?'#202d32':'#263b3b');sky.addColorStop(.58,z===2?'#69675c':'#78806b');sky.addColorStop(1,'#b18a60');ctx.fillStyle=sky;ctx.fillRect(0,0,w,h*.66);
ctx.fillStyle='#d2a879';ctx.globalAlpha=.48;ctx.beginPath();ctx.arc(w*(.68+turn*.035),h*.2,25,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
poly([[0,h*.53],[w*.16,h*.31],[w*.28,h*.48],[w*.42,h*.29],[w*.61,h*.5],[w*.78,h*.32],[w,h*.51],[w,h],[0,h]],z===2?'#34332b':'#26372b');
poly([[0,h*.67],[w*.18,h*.53],[w*.33,h*.68],[w*.53,h*.49],[w*.76,h*.68],[w,h*.54],[w,h],[0,h]],z===1?'#253329':'#1c2a20');
poly([[w*.42,h*.53],[w*.58,h*.53],[w*.98,h],[w*.02,h]],'#65543c');poly([[w*.47,h*.53],[w*.53,h*.53],[w*.64,h],[w*.36,h]],'#8b7451');
for(let i=0;i<34;i++){let x=(i*83+17+turn*19)%w,y=h*.58+(i*47%(h*.42)),s=1+(y/h)*3;ctx.fillStyle=i%3?'#a49369':'#343e2c';ctx.fillRect(x,y,s*2,s)}
for(let side of [-1,1])for(let i=0;i<5;i++){let x=side<0?w*(.03+i*.075):w*(.97-i*.075),base=h*(.61+i*.035),scale=.6+i*.16;ctx.fillStyle='#1b251e';ctx.fillRect(x-4*scale,base-55*scale,8*scale,60*scale);poly([[x,base-115*scale],[x-31*scale,base-42*scale],[x+31*scale,base-42*scale]],i%2?'#29392b':'#354331');poly([[x,base-85*scale],[x-26*scale,base-25*scale],[x+27*scale,base-25*scale]],'#202e24')}
if(!state.met){const x=w*(.53-turn*.025),y=h*.57;ctx.fillStyle='#171d19';ctx.fillRect(x-9,y-38,18,37);ctx.beginPath();ctx.arc(x,y-45,9,0,7);ctx.fill();ctx.fillStyle='#c78a48';ctx.fillRect(x-3,y-48,2,2);ctx.fillRect(x+3,y-48,2,2)}
else if(!state.won&&z===2){const x=w*.52,y=h*.56;ctx.fillStyle='#211c1a';ctx.fillRect(x-13,y-44,26,44);ctx.beginPath();ctx.arc(x,y-51,11,0,7);ctx.fill();ctx.strokeStyle='#b9a17a';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+14,y-28);ctx.lineTo(x+33,y-57);ctx.stroke()}
if(z===2){poly([[w*.76,h*.55],[w*.91,h*.55],[w*.88,h*.34],[w*.79,h*.34]],'#49473b');poly([[w*.77,h*.34],[w*.835,h*.23],[w*.9,h*.34]],'#302f29')}
for(let i=0;i<24;i++){let x=(i*137+17+state.day*31)%w,y=(i*71+13)%h;ctx.fillStyle='rgba(215,187,137,'+(0.08+(i%4)*.035)+')';ctx.fillRect(x,y,2,2)}
ctx.strokeStyle='#b79b68';ctx.globalAlpha=.35;ctx.beginPath();ctx.arc(w/2,h/2,4,0,7);ctx.moveTo(w/2-9,h/2);ctx.lineTo(w/2-4,h/2);ctx.moveTo(w/2+4,h/2);ctx.lineTo(w/2+9,h/2);ctx.stroke();ctx.globalAlpha=1;
}
function move(a){if(state.inCombat){toast('Сначала закончи бой или отступи');return}
if(a==='left'){state.dir=(state.dir+3)%4;toast('Поворачиваешь налево')}
if(a==='right'){state.dir=(state.dir+1)%4;toast('Поворачиваешь направо')}
if(a==='forward'){state.y=Math.min(7,state.y+1);state.day=Math.max(1,1+Math.floor(state.y/4));toast('Ты продвигаешься по тракту')}
if(a==='back'){state.y=Math.max(0,state.y-1);toast('Возвращаешься назад')}
update();draw()}
function interact(){
if(!state.met&&state.y<=2){state.met=true;log('Путник: «Деревня сгорела. У дозора засел человек в чёрном. Он забрал всё, что осталось».');log('Новое задание: найти главаря у разрушенного дозора.');toast('Новый этап задания!')}
else if(state.met&&!state.won&&state.y>=5){state.inCombat=true;state.enemyHp=45;log('Главарь выходит из-за руин: «Ещё один желающий умереть?»');toast('Начался бой!')}
else if(state.won){state.gold+=3;log('Ты находишь у дороги 3 золотые монеты.');toast('+3 золота')}
else toast('Здесь пока ничего нет. Исследуй тракт дальше.');
update();draw()}
function enemyTurn(){if(state.guard){log('Ты успешно блокируешь ответный удар.');state.guard=false;return}
const hit=5+Math.floor(Math.random()*7);state.hp=Math.max(0,state.hp-hit);log('Главарь наносит тебе '+hit+' урона.');if(state.hp<=0){state.hp=50;state.y=2;state.inCombat=false;state.enemyHp=45;log('Ты потерпел поражение и очнулся у путника. Здоровье восстановлено до 50.');toast('Ты отступил, потеряв часть сил.')}}
function attack(){if(!state.inCombat)return;const hit=state.power+Math.floor(Math.random()*6);state.enemyHp=Math.max(0,state.enemyHp-hit);log('Ты наносишь главарю '+hit+' урона.');if(state.enemyHp<=0){state.inCombat=false;state.won=true;state.xp+=55;state.gold+=24;log('Главарь повержен! Получено 55 опыта и 24 золота.');toast('Победа! +55 опыта · +24 золота');levelUp()}else enemyTurn();update();draw()}
function levelUp(){while(state.xp>=state.level*40){state.xp-=state.level*40;state.level++;state.maxHp+=15;state.hp=Math.min(state.maxHp,state.hp+25);state.power+=3;log('Уровень повышен до '+state.level+'. Сила +3, максимум здоровья +15.');toast('Новый уровень!')}}
function block(){if(!state.inCombat)return;state.guard=true;log('Ты поднимаешь меч и готовишься отразить удар.');enemyTurn();update()}
function flee(){if(!state.inCombat)return;state.inCombat=false;state.y=4;state.enemyHp=45;log('Ты отступаешь от дозора, не поворачиваясь спиной к врагу.');toast('Ты отступил.');update();draw()}
function potion(){if(!state.potions){toast('Зелий больше нет');return}if(state.hp===state.maxHp){toast('Здоровье уже полное');return}state.potions--;const healed=Math.min(35,state.maxHp-state.hp);state.hp+=healed;log('Ты выпил зелье. Восстановлено '+healed+' здоровья.');update()}
function save(){try{localStorage.setItem('fbl_ashtrail_save',JSON.stringify(state));toast('Игра сохранена на устройстве')}catch(e){toast('Не удалось сохранить игру')}}
function load(){try{const s=JSON.parse(localStorage.getItem('fbl_ashtrail_save'));if(s&&typeof s==='object')Object.assign(state,s)}catch(e){}}
document.querySelectorAll('[data-move]').forEach(b=>b.addEventListener('click',()=>move(b.dataset.move)));
$('potionBtn').addEventListener('click',potion);$('saveBtn').addEventListener('click',save);canvas.addEventListener('click',interact);
$('attackBtn').addEventListener('click',attack);$('blockBtn').addEventListener('click',block);$('fleeBtn').addEventListener('click',flee);
document.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key))e.preventDefault();if(e.repeat)return;({ArrowLeft:()=>move('left'),a:()=>move('left'),ArrowRight:()=>move('right'),d:()=>move('right'),ArrowUp:()=>move('forward'),w:()=>move('forward'),ArrowDown:()=>move('back'),s:()=>move('back'),e:interact,' ':attack})[e.key]?.()});
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{const key=b.dataset.tab;document.querySelectorAll('.sidebar .panel').forEach((p,i)=>p.style.outline=(key==='status'&&i===0||key==='quest'&&i===1||key==='inventory'&&i===2)?'1px solid #c7a66a':'none');document.querySelector('.sidebar').scrollIntoView({behavior:'smooth',block:'nearest'})}));
load();update();resize();new ResizeObserver(resize).observe(canvas);window.addEventListener('beforeunload',()=>{try{localStorage.setItem('fbl_ashtrail_save',JSON.stringify(state))}catch(e){}});
})();