'use strict';
// A malha e o atlas do Blender são opcionais. Só se pede a variante em uso.
(() => {
  const room=document.querySelector('#room'), canvas=document.querySelector('#stage'),
    motion=matchMedia('(prefers-reduced-motion: reduce)'), pause=document.querySelector('#pause'),
    compact=matchMedia('(pointer:coarse), (max-width:799px)');
  const source=document.currentScript?.src||location.href;
  const lang=()=>(document.documentElement.lang||'pt').slice(0,2).toLowerCase();
  const labels=()=>({
   pt:['Animar a câmara','Pausar a câmara','A iniciar PO95…'],
   en:['Animate camera','Pause camera','Starting PO95…'],
   es:['Animar la cámara','Pausar la cámara','Iniciando PO95…'],
   fr:['Animer la caméra','Mettre la caméra en pause','Démarrage de PO95…']
  })[lang()]||['Animar a câmara','Pausar a câmara','A iniciar PO95…'];
  // Optional locked view for the room demo. Only the camera uses the fixed time.
  const fixedView=new URLSearchParams(location.search).get('camera')==='fixa';
  const constrained=(navigator.deviceMemory||8)<=2||(navigator.hardwareConcurrency||8)<=2;
  let gl, frame=0, last=0, clock=0, cameraClock=0, held=false, count=0, loc={}, ready=false, requested=false;
  const globalPause=()=>document.documentElement.classList.contains('still');
  let localPause=motion.matches, paused=localPause||globalPause(), dragging=false, offset=0, start=0, target=0, pitch=0, mouse=0, powerTime=0, painted=false;
  const rig=room.querySelector('.rig');
  // Zero é reservado ao interruptor. Uma quebra de tensão só atenua a lâmpada.
  let lampLevel=1, lampTimer=0, lastFault=-Infinity;
  function light(value){
    lampLevel=value;
    rig.style.setProperty('--lamp-dark',String(1-value));
  }
  const lampOff=()=>room.classList.contains('lamp-off');
  const canFlicker=()=>!paused&&!motion.matches&&!powerTime&&!lampOff()&&!room.hidden&&
    !document.hidden&&!room.classList.contains('starting');
  function strike(manual=false,first=false){
    const now=performance.now();
    if(!canFlicker()||now-lastFault<1200){resetLamp();return}
    lastFault=now;
    // Sempre acesa. Ao ligar, a luz chega antes da pequena hesitação.
    const dip=(first||manual) ? .48 : .45+Math.random()*.07;
    const steps=[[.74,65],[dip,first?125:100],[.72,72]];
    if(manual)steps.unshift([1,100]);
    let i=0;
    function advance(){
      if(!canFlicker()){resetLamp();return}
      if(i===steps.length){resetLamp();return}
      const [amount,delay]=steps[i++];
      light(amount);lampTimer=setTimeout(advance,delay);
    }
    advance();
  }
  function resetLamp(first=false){
    clearTimeout(lampTimer);lampTimer=0;
    light(lampOff()?0:1);
    if(canFlicker())lampTimer=setTimeout(strike,first?4250:7800+Math.random()*8000,false,first);
  }
  window.addEventListener('po-lamp',()=>{
    clearTimeout(lampTimer);
    if(canFlicker())strike(true);
    else resetLamp();
    if(ready&&paused)schedule();
  });
  document.addEventListener('visibilitychange',()=>resetLamp());
  // Coordenadas no referencial da malha. Os pontos acompanham a câmara e o toque
  // pode incidir diretamente nos objetos, mesmo que o botão esteja numa barra.
  const objects=[
    {key:'lamp',world:[1.952,.835,1.02],size:[.47,.36]},
    {key:'books',world:[-2.125,-.978,.49],size:[.671,.554]},
    {key:'coffee',world:[2.44,-1.405,.99],size:[.339,.334]}
  ];
  function placeSpots(width,height,ex,ey,ez,a,b,focal,shiftX,shiftY){
    const ca=cos(a),sa=sin(a),sb=sin(b),cb=cos(b);
    for(const obj of objects){
      const x=obj.world[0]-ex,y=obj.world[1]-ey,z=obj.world[2]-ez;
      const forward=-x*sa-z*ca, depth=forward*cb-y*sb;
      if(depth<.05)continue;
      const scale=height*focal/depth;
      const px=Math.round(width*(1+shiftX)/2+scale*(x*ca-z*sa));
      const py=Math.round(height*(1-shiftY)/2-scale*(forward*sb+y*cb));
      obj.scale=scale;
      const button=obj.button||(obj.button=document.getElementById('spot-'+obj.key));
      if(button){
        if(px!==obj.x)button.style.setProperty('--spot-x',px+'px');
        if(py!==obj.y)button.style.setProperty('--spot-y',py+'px');
        const out=px<25||px>width-25||py<62||py>height-60;
        if(out!==obj.out)button.toggleAttribute('data-offscreen',obj.out=out);
      }
      obj.x=px;obj.y=py;
    }
  }
  function activateObject(event){
    const rect=canvas.getBoundingClientRect();
    const x=event.clientX-rect.left,y=event.clientY-rect.top;
    for(const obj of objects){
      if(obj.button&&Math.abs(obj.x-x)<obj.size[0]*obj.scale&&Math.abs(obj.y-y)<obj.size[1]*obj.scale){
        obj.button.click();return true;
      }
    }
    return false;
  }
  rig.addEventListener('click',event=>{
    if(powerTime||room.classList.contains('has3d'))return;
    const box=rig.getBoundingClientRect();
    const x=(event.clientX-box.left)/box.width,y=(event.clientY-box.top)/box.height;
    const key=x>.76&&x<.95&&y<.255?'lamp':
      x<.28&&y>.55&&y<.9?'books':
      x>.865&&y>.72&&y<.958?'coffee':null;
    const button=key&&document.getElementById('spot-'+key);
    if(button){event.stopImmediatePropagation();button.click()}
  },true);
  window.addEventListener('po-language',paintButton);
  function paintButton(){
    pause.setAttribute('aria-pressed',String(paused));
    pause.title=labels()[paused?0:1];
    pause.setAttribute('aria-label',pause.title);
    room.classList.toggle('still',paused);
  }
  // The desktop and the games have no dependency on the showroom's GPU state.
  let disposal=0, revealTimer=0;
  function resetView(){
    clearTimeout(revealTimer);
    room.classList.remove('has3d','revealing3d');
  }
  function finishReveal(){
    clearTimeout(revealTimer);
    if(ready)room.classList.replace('revealing3d','has3d');
  }
  // Until opacity reaches 1 keep the original photograph's aspect ratio,
  // lamp, hotspots and touch targets. Only then switch the interaction map.
  canvas.addEventListener('transitionend',event=>{
    if(event.propertyName==='opacity'&&room.classList.contains('revealing3d'))finishReveal();
  });
  const resources=[];
  function retain(kind,resource){ resources.push([kind,resource]);return resource }
  function releaseRoom(){
    disposal=0;
    if(!ready||!room.hidden||!gl)return;
    ready=false;requested=false;
    resetView();
    gl.useProgram(null);
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);
    for(const [kind,object] of resources)gl['delete'+kind](object);
    resources.length=0;loc={};canvas.width=canvas.height=1;
  }
  function stop(){
    cancelAnimationFrame(frame);frame=0;last=0;
    if(!disposal&&ready)disposal=setTimeout(releaseRoom,1800);
  }
  function fallback(){
    stop();ready=false;resources.length=0;loc={};
    resetView();
  }
  function schedule(){
    stop();
    if(room.hidden||document.hidden)return;
    clearTimeout(disposal);disposal=0;
    if(ready)frame=requestAnimationFrame(render);
    else if(painted&&document.documentElement.classList.contains("ready")&&!paused&&!requested&&!powerTime&&!navigator.connection?.saveData)requestScene();
  }
  function requestScene(){
    requested=true;
    if(!('DecompressionStream' in window))return;
    try{
      gl=canvas.getContext('webgl',{antialias:!constrained,preserveDrawingBuffer:false,alpha:false,depth:true,powerPreference:'low-power'});
      if(!gl||gl.getParameter(gl.MAX_TEXTURE_SIZE)<2048)return;
      const script=document.createElement('script');
      const lite=compact.matches||constrained||gl.getParameter(gl.MAX_TEXTURE_SIZE)<4096;
      script.src=new URL(lite?'room-mobile.js':'room.js',source).href;
      script.onload=()=>script.remove();
      script.onerror=fallback;
      document.head.appendChild(script);
    }catch{fallback()}
  }
  function shader(type,src){
    const sh=retain('Shader',gl.createShader(type));
    gl.shaderSource(sh,src);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    return sh;
  }
  async function load(encoded,src){
    try{
      const data=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
      const stream=new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'));
      const img=new Image();img.src=src;
      const [buffer]=await Promise.all([new Response(stream).arrayBuffer(),img.decode()]);
      const vert=shader(gl.VERTEX_SHADER,`
        attribute vec3 pos;
        attribute vec2 uv;
        attribute float kind;
        varying float material;
        varying vec2 tex;
        varying vec3 local;
        uniform vec3 eye,right,up,axis;
        uniform vec2 lens,shift;
        void main(){
          vec3 p=pos*.0005;
          local=vec3(dot(p.xy,vec2(-.73935,.67332))+.3306,p.z-5.14,dot(p.xy,vec2(.67332,.73935))+3.975);
          vec3 q=local-eye;
          float d=dot(q,axis);
          gl_Position=vec4(vec2(dot(q,right),dot(q,up))*lens+shift*d,d*1.004-.1002,d);
          tex=uv;
          material=kind;
        }`);
      const frag=shader(gl.FRAGMENT_SHADER,`
        precision highp float;
        varying float material;
        uniform vec3 eye;
        uniform vec2 firmwareScale;
        varying vec2 tex;
        varying vec3 local;
        uniform sampler2D atlas,firmware;
        uniform float pulse,power,angle,progress;
        uniform vec4 lights;
        uniform vec3 vapour;
        // Correntes de convecção. A onda desloca-se para cima, alarga e perde densidade.
        float strand(float x,float h,float phase,float speed){
          float p=h*8.6-vapour.z*speed+phase;
          float curl=sin(p+.76*sin(1.37*p-phase));
          float drift=(.022+.086*h)*curl+.025*sin(2.11*p+.8*phase);
          float r=(x-drift)/(.034+h*.056+.015*sin(p-.8));
          float density=.76+.24*cos(1.27*p+phase);
          return density*(.75*exp2(-r*r)+.25*exp2(-.18*r*r));
        }
        void main(){
          vec3 c=texture2D(atlas,tex).rgb;
          vec3 v=local;
          float z=v.z+v.y*.079;
          vec3 ray=normalize(eye-v);
          // Small view-dependent highlights preserve the baked lighting.
          if(abs(material-2.)<.1&&v.y>.595&&v.y<1.53){
            vec2 radial=normalize(v.xz-vec2(1.952,.643));
            float spec=pow(max(0.,dot(radial,normalize(vec2(-.18,.98)+ray.xz))),28.);
            c+=vec3(.041,.094,.118)*spec;
          }
          if(abs(material-3.)<.1&&v.x<2.725){
            vec2 radial=normalize(v.xz-vec2(2.44,.735));
            vec2 refl=reflect(-normalize(ray.xz),radial);
            float spec=pow(max(0.,dot(refl,vec2(-.43,.903))),24.);
            c+=vec3(.112,.13,.14)*spec;
            c+=vec3(.11,.053,.024)*pow(max(0.,dot(refl,vec2(.94,-.34))),9.);
          }
          if(abs(material-4.)<.1){
            float paper=sin(v.y*267.+.12*sin(v.x*14.));
            c*=1.+.029*paper;
          }
          // A mesma luz chega ao rebordo metálico, ao quadro, à madeira e à chávena.
          const vec3 bulb=vec3(1.952,.603,.643);
          float lit=lights.w;
          // A queda de tensão afeta apenas a luz local, sem baixar a exposição da sala.
          if(lit>0.&&lit<1.&&v.x>.9){
            float reach=smoothstep(.9,1.94,v.x)*(1.-smoothstep(.75,1.78,v.y));
            float nearLamp=1.-smoothstep(1.38,4.,abs(v.z-bulb.z));
            float strength=reach*mix(.62,1.,nearLamp)*(1.-lit)*.34;
            vec3 cool=c*vec3(.2,.48,.89)+vec3(.002,.047,.16)*c.r;
            c=mix(c,cool,strength);
          }
          // Compensar a luz do halo que se soma à luminância visível do filamento.
          if(abs(material-7.)<.1)c=mix(vec3(.09,.073,.047),vec3(1.,.91,.73),lit*(.59+.41*lit));
          if(abs(material-2.)<.1&&v.y>.594&&v.y<.622&&v.z>0.)
            c=mix(c,vec3(1.,.72,.38),.74*lit);
          if(v.x>.07&&v.y<.95&&v.z<2.3){
            // Projeção do halo no plano da lâmpada, mesmo com a parede ao fundo.
            vec2 glow=v.xy+ray.xy*((bulb.z-v.z)/max(.15,ray.z))-bulb.xy;
            float down=-glow.y;
            float cone=(1.-smoothstep(.16,.71+.41*max(0.,down),abs(glow.x)))
                       *smoothstep(-.19,.08,down)*(1.-smoothstep(.03,1.42,down));
            float lip=1.-smoothstep(.0,.23,length(vec2(max(0.,abs(glow.x)-.27),glow.y)));
            vec2 flatDist=(v.xz-bulb.xz)*vec2(.55,.62);
            float pool=(1.-smoothstep(.0,1.12,dot(flatDist,flatDist)))*smoothstep(.48,2.1,bulb.y-v.y);
            c*=1.+.04*lit*(cone+pool);
            c+=vec3(1.,.61,.26)*lit*(.17*lip+.111*cone+.041*pool);
          }

          if(abs(material-1.)<.1 && z>.066 && z<.095){
            // A soft key on the front bezel keeps adjacent UV islands visually continuous.
            float mask=smoothstep(.86,1.01,abs(v.x))*smoothstep(.68,.87,abs(v.y))
                      *(1.-smoothstep(1.092,1.136,abs(v.x)));
            float warm=smoothstep(.27,1.2,v.x);
            vec3 tint=mix(vec3(.265,.42,.49),vec3(.69,.538,.389),warm);
            tint*=.94-.12*v.y;
            c=mix(c,tint,mask*.44);
          }
          // Só o interruptor retira a luz quente pré-calculada no atlas e nas
          // margens do CRT. A janela à esquerda fornece a única luz ambiente.
          // Mantemos o detalhe dos materiais, sem deixar reflexos amarelos.
          if(lit==0.){
            float sky=1.-smoothstep(-2.78,1.94,v.x);
            float top=smoothstep(-1.88,1.22,v.y);
            float fill=.64+.25*sky+.13*top;
            float value=dot(c,vec3(.11,.42,.47));
            vec3 cool=min(c,c.bbb);
            c=mix(cool,vec3(value),.58)*vec3(.34,.57,.79)*fill;
          }
          if(abs(material-1.)<.1 && abs(v.x)<.904 && abs(v.y)<.743 && z<.067 && z>-.145){
            vec2 g=v.xy*vec2(1.11,1.35);
            float light=smoothstep(.42,.89,dot(g,vec2(-.65,.78))+angle*.55);
            vec2 p=g+vec2(.72+angle*.72,-.46);
            float reflection=1.-smoothstep(.0,.56,length(p));
            vec2 q=g+vec2(-1.28+angle*.67,-.36);
            float bounce=1.-smoothstep(.0,.68,length(q));
            c=vec3(.012,.036,.048)+light*vec3(.029,.073,.1)+c*.26;
            c+=vec3(.04,.112,.13)*reflection+vec3(.147,.089,.048)*bounce*lit;
            c+=vec3(.005,.023,.027)*(1.-smoothstep(.0,1.3,length(g)));

            float halo=1.-smoothstep(.0,1.3,length(g));
            c+=vec3(.018,.1,.07)*halo*power;
            if(power>.5){
              vec2 st=g*vec2(.5,-.5)*firmwareScale+.5;
              float reveal=smoothstep(.04,.19,progress);
              vec4 text=texture2D(firmware,st);
              c+=text.rgb*text.a*reveal*step(st.y,progress*1.72);
              c*=.93+.07*sin(st.y*760.);
            }
            c+=vec3(.5,1.,.79)*(1.-smoothstep(.0,.11,abs(g.y)))*pulse;
          }
          c+=vec3(.055,.175,.1)*power*(1.-smoothstep(0.,.68,abs(z)))*(1.-smoothstep(.87,1.3,length(v.xy)));
          // Centros das lentes na malha. Até o halo fica na superfície do aparelho.
          if(v.z>.12&&v.z<.3&&v.x>.75&&v.x<1.27&&v.y<-.85){
            if(abs(material-1.)<.1){
              float led=length(v.xy-vec2(.932,-.991));
              float core=1.-smoothstep(.015,.023,led);
              float ring=1.-smoothstep(.0,.109,led);
              vec3 tint=mix(vec3(1.,.48,.085),vec3(.18,1.,.55),power);
              c+=tint*mix(lights.x,1.,power)*(.99*core+.32*ring);
            }else if(abs(material-5.)<.1){
              float drive=length(v.xy-vec2(.858,-1.287));
              float upper=length(v.xy-vec2(1.146,-1.5385));
              float lower=length(v.xy-vec2(1.146,-1.606));
              float led=min(drive,min(upper,lower));
              float level=led==drive?lights.y:(led==upper?lights.z:lights.x*.74);
              float core=1.-smoothstep(.008,.015,led);
              c=mix(c,vec3(1.,.55,.092)*(.56+.58*level),core);
              c+=vec3(1.,.36,.055)*(.37*level)*(1.-smoothstep(.0,.065,led));
            }
          }
          // Cada raio termina no primeiro objeto opaco. Só há vapor se atravessar
          // antes disso o plano vertical sobre o café (material 9). Sem mais malhas.
          if(v.z<1.13&&v.y<.33){
            const vec3 coffee=vec3(2.44,-1.19,.735);
            float behind=dot(coffee.xz-v.xz,vapour.xy);
            float facing=dot(ray.xz,vapour.xy);
            if(behind>0.&&facing>.1){
              vec3 plume=v+ray*(behind/facing)-coffee;
              float h=plume.y;
              float x=dot(plume.xz,vec2(vapour.y,-vapour.x));
              if(abs(x)<.46&&h>0.&&h<1.08){
                x-=.083*h*sin(vapour.z*.83-3.1*h);
                float steam=.37*strand(x+.077,h,0.,2.52)+.28*strand(x-.078,h,3.8,2.08);
                steam*=smoothstep(.0,.115,h)*(1.-smoothstep(.38,1.08,h));
                c=mix(c,mix(vec3(.19,.31,.43),vec3(1.,.93,.84),lit),steam);
              }
            }
          }
          gl_FragColor=vec4(c,1.);
        }`);
      const program=retain('Program',gl.createProgram());
      gl.attachShader(program,vert);gl.attachShader(program,frag);gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('link');
      gl.useProgram(program);
      for(const name of ['axis','up','right','eye','lens','shift','pulse','power','angle','progress','firmwareScale','lights','vapour'])loc[name]=gl.getUniformLocation(program,name);
      const n=new Uint32Array(buffer,0,1)[0];
      gl.bindBuffer(gl.ARRAY_BUFFER,retain('Buffer',gl.createBuffer()));
      gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(buffer,4,n*12),gl.STATIC_DRAW);
      for(const [name,size,type,norm,offset] of [['pos',3,gl.SHORT,false,0],['uv',2,gl.UNSIGNED_SHORT,true,6],['kind',1,gl.UNSIGNED_SHORT,false,10]]){
        let at=gl.getAttribLocation(program,name);
        gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,size,type,norm,12,offset);
      }
      const indices=new Uint16Array(buffer,4+n*12);count=indices.length;
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,retain('Buffer',gl.createBuffer()));
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
      gl.bindTexture(gl.TEXTURE_2D,retain('Texture',gl.createTexture()));
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
      for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      // The room atlas has power-of-two dimensions, also in WebGL 1.
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
      if(aniso&&!constrained)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(compact.matches?2:4,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      img.src='';
      const crt=document.createElement('canvas');
      crt.width=512;crt.height=416;
      const pen=crt.getContext('2d');
      pen.font='bold 21px Consolas, monospace';pen.fillStyle='#ccffeb';
      pen.shadowBlur=6;pen.shadowColor='#69ffbd';
      ['PO BIOS 95','POST','','CPU    80486   66 MHz','RAM    65536 KB    OK','',labels()[2],'_'].forEach((line,i)=>pen.fillText(line,99,108+29*i));
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D,retain('Texture',gl.createTexture()));
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,crt);
      gl.uniform1i(gl.getUniformLocation(program,'firmware'),1);
      for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      gl.enable(gl.DEPTH_TEST);
      if(gl.getError()!==gl.NO_ERROR)throw Error('GPU');
      ready=true;schedule();
    }catch{fallback()}
  }
  const sin=Math.sin,cos=Math.cos, ease=x=>x*x*(3-2*x);
  function render(now){
    if(room.hidden||document.hidden)return;
    const small=compact.matches;
    if(last&&now-last<(small?39:31)){frame=requestAnimationFrame(render);return}
    const dt=last?Math.min(.1,(now-last)/1000):0;
    last=now;
    if(!paused&&!powerTime){
      clock+=dt;
      if(!held&&!dragging)cameraClock+=dt;
    }
    const width=room.clientWidth,height=room.clientHeight,aspect=width/height;
    if(!width||!height)return;
    const pixels=constrained?560000:small?780000:2440000;
    const ratio=Math.min(Math.max(devicePixelRatio||1,small||constrained?1:1.26),(constrained?970:small?1220:2100)/Math.max(width,height),Math.sqrt(pixels/(width*height)));
    const w=Math.round(width*ratio),h=Math.round(height*ratio);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)}
    const progress=powerTime?Math.min(1,Math.max(0,(now-powerTime)/1090)):0;
    const zoom=ease(progress);
    const viewTime=fixedView?8.7:cameraClock;
    const intro=1-ease(Math.min(1,viewTime/3.3));
    const portrait=aspect<.95;
    const approach=1-ease(Math.min(1,viewTime/1.26));
    const arc=(.245*sin(viewTime*.34-.5)-.19*intro)*(1-approach);
    if(!held&&!paused)offset+=(target-offset)*(dragging?.32:.12);
    const a=(arc+(fixedView?0:offset+mouse))*(1-zoom);
    const b=(.156+.049*cos(viewTime*.48)+.043*intro-.116*approach+pitch)*(1-zoom)+.078*zoom;
    const dist=(6.07+.22*cos(viewTime*.51)+.446*intro-.63*approach)*(1-zoom)+1.08*zoom;
    // In portrait, keep the full desk in reach, even while the camera turns.
    // Lens and markers share the exact same projection, including during entry.
    const narrow=aspect<=1;
    const vertical=narrow ? .86*aspect : 1.01;
    const reveal=(1-approach)*(1-zoom);
    const shiftX=narrow?-.04*(1-zoom):-.348*ease(Math.min(1,Math.max(0,(1.31-aspect)/.41)))*reveal;
    const shiftY=narrow?(.145+.033*approach)*(1-zoom):0;
    gl.uniform2f(loc.shift,shiftX,shiftY);
    const opening=narrow?vertical:Math.max(1.14,Math.min(1.67,aspect*.97));
    const focal=(vertical+(opening-vertical)*approach)*(1-zoom)+Math.max(.86,.66*aspect)*zoom;
    const y=((portrait?-.91:-.61)+.05*sin(viewTime*.36)+(portrait?.53:.24)*approach)*(1-zoom);
    const ex=sin(a)*cos(b)*dist,ez=cos(a)*cos(b)*dist;
    gl.uniform3f(loc.eye,ex,y+sin(b)*dist,ez);
    if(!powerTime)placeSpots(width,height,ex,y+sin(b)*dist,ez,a,b,focal,shiftX,shiftY);
    const sx=ex-2.44,sz=ez-.735,inv=1/Math.hypot(sx,sz);
    gl.uniform3f(loc.vapour,sx*inv,sz*inv,clock);
    gl.uniform3f(loc.right,cos(a),0,-sin(a));
    gl.uniform3f(loc.up,-sin(a)*sin(b),cos(b),-cos(a)*sin(b));
    gl.uniform3f(loc.axis,-sin(a)*cos(b),-sin(b),-cos(a)*cos(b));
    gl.uniform2f(loc.lens,2*focal/aspect,2*focal);
    const scanScale=Math.min(2.4,Math.max(1.05,1.08/aspect));
    gl.uniform2f(loc.firmwareScale,scanScale,scanScale);
    gl.uniform1f(loc.angle,a);
    gl.uniform1f(loc.progress,progress);
    gl.uniform1f(loc.power,powerTime?1:0);
    gl.uniform1f(loc.pulse,powerTime?Math.max(0,1-(now-powerTime)/440):0);
    // Os LEDs têm o seu próprio circuito. A falha do candeeiro afeta só o canal w.
    gl.uniform4f(loc.lights,.73+.36*cos(clock*1.74),.2+.8*(.5+.5*sin(clock*2.39))**3,
      .58+.4*sin(clock*1.43+.75),lampLevel);
    gl.clearColor(.03,.065,.09,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);
    if(!room.classList.contains('has3d')&&!room.classList.contains('revealing3d')){
      room.classList.add('revealing3d');
      if(paused||powerTime||motion.matches)finishReveal();
      else revealTimer=setTimeout(finishReveal,750); // also covers a cancelled transition
    }
    if(!paused||powerTime)frame=requestAnimationFrame(render);
  }
  function syncPause(){
    const next=localPause||globalPause();
    if(next===paused)return;
    paused=next;paintButton();resetLamp();schedule();
  }
  pause.onclick=()=>{localPause=!localPause;syncPause()};
  motion.addEventListener?.('change',()=>{localPause=motion.matches;syncPause()});
  new MutationObserver(syncPause).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();fallback()});
  canvas.addEventListener('webglcontextrestored',()=>{requested=false;schedule()});
  room.addEventListener('pointermove',e=>{
    if(fixedView||paused||held||powerTime)return;
    if(dragging){target=Math.max(-.36,Math.min(.36,start-e.clientX/innerWidth*1.25));return}
    if(e.pointerType==='mouse'){mouse=(e.clientX/innerWidth-.5)*.19;pitch=(e.clientY/innerHeight-.5)*.09}
  });
  let origin=0,originY=0;
  canvas.onpointerdown=e=>{
    if(e.button!==0||powerTime)return;
    canvas.setPointerCapture(e.pointerId);dragging=true;origin=e.clientX;originY=e.clientY;start=target+e.clientX/innerWidth*1.25;
  };
  canvas.onpointerup=e=>{
    if(!dragging)return;
    dragging=false;
    if(Math.hypot(origin-e.clientX,originY-e.clientY)<7&&!activateObject(e))document.getElementById('power').click();
    target=0;
  };
  canvas.onpointercancel=()=>{dragging=false;target=0};
  window.poScene={
    load,
    hold(value){held=!!value},
    zoom(){powerTime=performance.now();resetLamp();schedule()},
    reset(){powerTime=0;target=0;held=false;resetLamp(true);schedule()},
    stop(){clearTimeout(lampTimer);stop()}
  };
  window.addEventListener('resize',schedule);document.addEventListener('visibilitychange',schedule);
  paintButton();
  // Dar prioridade ao HTML e à imagem de entrada, até em máquinas sem aceleração.
  requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>{painted=true;schedule()},90)));
})();

