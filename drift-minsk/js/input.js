const controls={left:false,right:false,gas:false,brake:false,handbrake:false};
const keyMap={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'gas',KeyW:'gas',ArrowDown:'brake',KeyS:'brake',Space:'handbrake'};
export function initInput(){
 document.querySelectorAll('[data-control]').forEach(button=>{
  const name=button.dataset.control;
  const down=e=>{e.preventDefault();controls[name]=true;try{button.setPointerCapture(e.pointerId)}catch{}};
  const up=e=>{e.preventDefault();controls[name]=false};
  button.addEventListener('pointerdown',down);
  ['pointerup','pointercancel','lostpointercapture'].forEach(type=>button.addEventListener(type,up));
 });
 addEventListener('keydown',e=>{const name=keyMap[e.code];if(name){e.preventDefault();controls[name]=true}});
 addEventListener('keyup',e=>{const name=keyMap[e.code];if(name){e.preventDefault();controls[name]=false}});
 addEventListener('blur',resetInput);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)resetInput()});
 return controls;
}
export function resetInput(){Object.keys(controls).forEach(key=>controls[key]=false);}
