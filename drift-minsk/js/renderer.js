export function createRenderer(canvas){
 const ctx=canvas.getContext('2d');let width=0,height=0,ratio=1;
 function resize(){ratio=Math.min(devicePixelRatio||1,2);width=innerWidth;height=innerHeight;canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0)}
 addEventListener('resize',resize);resize();
 function roadPoint(t){const curve=Math.sin(t*.0018)*.19+Math.sin(t*.00073)*.13;return width/2+curve*width}
 function draw(state){
  if(!state)return;const horizon=height*.37,van=Math.max(1,height-horizon);
  const sky=ctx.createLinearGradient(0,0,0,horizon);sky.addColorStop(0,'#101a2a');sky.addColorStop(1,'#66717a');ctx.fillStyle=sky;ctx.fillRect(0,0,width,horizon);
  for(let i=0;i<18;i++){const x=i*137-(state.y*.12)%137,bw=38+(i*19)%54,bh=35+(i*31)%90;ctx.fillStyle=i%3?'#1a2830':'#26333a';ctx.fillRect(x,horizon-bh,bw,bh);for(let wx=x+7;wx<x+bw-4;wx+=13)for(let wy=horizon-bh+10;wy<horizon-8;wy+=15){ctx.fillStyle=(i+Math.floor(wy))%4?'#b3a87855':'#f4d88b99';ctx.fillRect(wx,wy,5,7)}}
  ctx.fillStyle='#252b2d';ctx.fillRect(0,horizon,width,height-horizon);
  for(let i=0;i<24;i++){const p=i/24,y=horizon+p*p*van,half=width*.045+p*width*.55,center=roadPoint(state.y+p*1000);ctx.fillStyle=i%2?'#383d3e':'#33393b';ctx.beginPath();ctx.moveTo(center-half,y);ctx.lineTo(center+half,y);ctx.lineTo(center+half+width*.025,y+van/24);ctx.lineTo(center-half-width*.025,y+van/24);ctx.fill();if(i%3===0){ctx.strokeStyle='#c9c4a0aa';ctx.lineWidth=1+p*2;ctx.beginPath();ctx.moveTo(center,y);ctx.lineTo(center,y+van/24);ctx.stroke()}}
  for(const side of [-1,1])for(let i=0;i<5;i++){const p=((i/5+(state.y*.0003)%1)%1),y=horizon+p*p*van,scale=.12+p*.95,x=roadPoint(state.y+p*900)+side*(width*.055+p*width*.52);ctx.strokeStyle='#11191d';ctx.lineWidth=3*scale;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-95*scale);ctx.lineTo(x+side*25*scale,y-95*scale);ctx.stroke();ctx.fillStyle='#ffe5a0';ctx.beginPath();ctx.arc(x+side*25*scale,y-95*scale,5*scale,0,7);ctx.fill()}
  drawCar(state);drawEffects(state);
 }
 function drawCar(state){
  ctx.save();ctx.translate(width/2,height*.79);ctx.rotate(state.slip*.14);const scale=Math.min(width/430,height/700);ctx.scale(scale,scale);
  ctx.fillStyle='#0008';ctx.beginPath();ctx.ellipse(0,24,76,23,0,0,7);ctx.fill();
  ctx.fillStyle='#080b0d';ctx.fillRect(-62,-36,17,45);ctx.fillRect(45,-36,17,45);ctx.fillRect(-62,20,17,42);ctx.fillRect(45,20,17,42);
  ctx.fillStyle=state.car.color;ctx.beginPath();ctx.moveTo(-54,50);ctx.lineTo(-60,-12);ctx.quadraticCurveTo(-54,-48,-36,-57);ctx.lineTo(36,-57);ctx.quadraticCurveTo(54,-48,60,-12);ctx.lineTo(54,50);ctx.quadraticCurveTo(0,63,-54,50);ctx.fill();
  ctx.fillStyle='#182a36';ctx.beginPath();ctx.moveTo(-37,-31);ctx.lineTo(-29,-48);ctx.lineTo(29,-48);ctx.lineTo(37,-31);ctx.lineTo(32,-5);ctx.lineTo(-32,-5);ctx.fill();
  ctx.fillStyle='#f6e8bd';ctx.fillRect(-48,37,18,6);ctx.fillRect(30,37,18,6);ctx.fillStyle='#c72b29';ctx.fillRect(-49,-48,15,5);ctx.fillRect(34,-48,15,5);ctx.restore();
 }
 function drawEffects(state){
  for(const p of state.smoke){ctx.globalAlpha=p.life*.28;ctx.fillStyle='#d9e0e0';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill()}ctx.globalAlpha=1;
  for(const p of state.skid){ctx.globalAlpha=p.life*.3;ctx.fillStyle='#080b0d';ctx.fillRect(p.x,p.y,3,13)}ctx.globalAlpha=1;
 }
 return {resize,draw,get size(){return {width,height}}};
}
