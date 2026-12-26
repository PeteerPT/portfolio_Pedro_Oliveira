'use strict';
// O cenário é puramente decorativo. O sistema e o fundo estático funcionam sem ele.
(() => {
  const root=document.documentElement, desk=document.getElementById('desktop');
  if(!desk||!window.MutationObserver||!window.matchMedia)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const compact=matchMedia('(pointer:coarse), (max-width:799px), (max-height:549px)');
  const economical=(navigator.deviceMemory||8)<=2||(navigator.hardwareConcurrency||8)<=2;
  const source=new URL('serra.png',document.currentScript?.src||location.href);
  const image=new Image(), W=576,H=342;
  let canvas,ctx,started=false,timer=0,last=0,clock=0,slow=false,asleep=false;
  const {sin,cos,round}=Math;
  function pixel(color,x,y,w=1,h=1){
    ctx.fillStyle=color;
    ctx.fillRect(round(x),round(y),w,h);
  }
  // Duas faixas de nuvens do próprio desenho, sem tocar no sol nem nas montanhas.
  function clouds(y,h,speed,t){
    const dx=Math.floor(t*speed)%W;
    ctx.drawImage(image,0,y,W,h,dx,y,W,h);
    if(dx)ctx.drawImage(image,W-dx,y,dx,h,0,y,dx,h);
    return dx;
  }
  function flight(t,dx){
    // O céu ao lado de cada ave preenche a sua antiga posição na faixa móvel.
    for(const [x,y] of [[394,114],[408,108],[422,102]]){
      const start=(x+dx)%W;
      const height=x===422?6:3;
      ctx.drawImage(image,389,y,1,height,start,y,6,height);
      if(start>W-6)ctx.drawImage(image,389,y,1,height,start-W,y,6,height);
    }
    const lead=(440+t*11)%656-44;
    for(let i=0;i<3;i++){
      const x=round(lead+14*i+sin(t*.78+i)*1.5);
      const y=round(113-i*6-7*sin(.28*t)-3*sin(t*.71+i*.57));
      const flap=(t*1.17+i*.27)%3;
      const wing=flap<1?round(2*cos(flap*Math.PI*2))||1:2;
      const ink='#0b3847';
      pixel(ink,x,y,2);
      for(const d of [-1,1]){
        pixel(ink,x+(d>0?2:-1),y-Math.trunc(wing/2));
        pixel(ink,x+(d>0?3:-2),y-wing);
      }
    }
  }
  function lake(t){
    // Reflexos curtos e intermitentes, contidos entre as margens.
    for(let i=0;i<78;i++){
      const j=(i*17)%37;
      const x=277+(((i*31)%89)/89-.5)*(214-2.8*j)+sin(t*.45+i)*2;
      const phase=t*(.87+(i%7)*.09)+i*2.35;
      ctx.globalAlpha=(.07+.075*(1+sin(phase)))*(1-j*.018);
      pixel(i%3?'#cff9e3':'#134658',x,259+j,2+i%8);
    }
    ctx.globalAlpha=1;
  }
  function cabin(t){
    // Cabana na margem direita. As duas luzes refletem-se na água ao mesmo ritmo.
    const dark='#103846', pine='#134756';
    pixel(dark,360,256,39);
    pixel(dark,362,257,1,2);
    pixel(dark,370,257,1,2);
    for(const [x,h] of [[370,10],[366,6],[389,15],[393,10]]){
      pixel(pine,x,256-h,1,h);
      for(let y=2;y<h;y+=2){
        const w=Math.ceil(y*.24);
        pixel(pine,x-w,256-h+y,w*2+1);
        pixel(pine,x-w+1,257-h+y,w*2-1);
      }
    }
    pixel('#184254',374,250,13,6);
    pixel(dark,382,251,5,5);
    pixel(dark,384,245,2,5);
    for(let y=0;y<5;y++)pixel(dark,377-y,247+y,8+2*y);
    pixel('#795952',377,247,8);
    for(let y=1;y<5;y++)pixel('#bc7950',384+y,247+y);
    for(let i=0;i<2;i++){
      const x=375+4*i;
      const glint=.81+.16*sin(t*1.46+i);
      ctx.globalAlpha=glint;
      pixel('#ffa354',x,253,2,2);
      pixel('#ffeba5',x,253,2);
      for(let k=0;k<4;k++){
        ctx.globalAlpha=glint*(.27+.14*sin(t*1.7+k*4+i));
        pixel('#ffdda1',x-1+sin(t*1.3+k*2+i),259+2*k,k%2?2:4);
      }
    }
    for(let i=0;i<8;i++){
      const a=(t*2.3+i*2)%16;
      ctx.globalAlpha=.35*(1-a/16);
      pixel('#fff0cb',384+a*.35+sin(t*.9-a*.45)*1.25,244-a,2+Math.floor(a/7));
    }
    ctx.globalAlpha=1;
  }
  function draw(){
    const now=performance.now();
    if(last)clock+=Math.min(.4,(now-last)/1000);
    last=now;
    ctx.drawImage(image,0,0);
    clouds(57,20,1.81,clock);
    flight(clock,clouds(77,43,.98,clock));
    lake(clock);
    cabin(clock);
    timer=setTimeout(draw,slow?210:125);
  }
  function sync(){
    const windowOpen=desk.querySelector('#windows > .front:not([hidden])');
    const covered=desk.querySelector('#windows > .max:not([hidden])')||
      (windowOpen&&(compact.matches||windowOpen.classList.contains('game')));
    const active=root.classList.contains('ready')&&!desk.hidden&&!document.hidden&&!asleep&&
      !root.classList.contains('still')&&!reduced.matches&&!navigator.connection?.saveData&&
      !covered&&!document.querySelector('dialog[open]');
    if(!active){
      clearTimeout(timer);timer=last=0;
      return;
    }
    slow=economical||compact.matches||!!windowOpen;
    if(!started){
      started=true;
      image.onload=()=>{
        if(image.naturalWidth!==W||image.naturalHeight!==H)return;
        canvas=document.createElement('canvas');
        canvas.className='lake';
        canvas.width=W;canvas.height=H;
        canvas.setAttribute('aria-hidden','true');
        ctx=canvas.getContext('2d',{alpha:false});
        if(!ctx)return;
        ctx.imageSmoothingEnabled=false;
        sync();
      };
      image.src=source;
    }else if(ctx&&!timer){
      draw();
      if(!canvas.isConnected)desk.prepend(canvas);
    }
  }
  const observer=new MutationObserver(sync);
  for(const node of [root,desk,...document.querySelectorAll('#windows > .window, dialog')]){
    observer.observe(node,{attributes:true,attributeFilter:['class','hidden','open']});
  }
  reduced.addEventListener?.('change',sync);
  compact.addEventListener?.('change',sync);
  navigator.connection?.addEventListener?.('change',sync);
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',()=>{asleep=true;sync()});
  window.addEventListener('pageshow',()=>{asleep=false;sync()});
  sync();
})();
