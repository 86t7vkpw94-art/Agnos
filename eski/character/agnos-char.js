/**
 * AGNOS character renderer. Uses the original V13 raster atlases; no external requests.
 * mountCharacter(el,{size}) -> setState, moveTo (normalized coordinates), destroy.
 * No automatic work/mood transitions. Only visual transitions associated with state.
 */
const STATES = new Set(['idle','listen','think','done','error','orb']);
const STATUS = {idle:'Beklemede',listen:'Dinliyor',think:'İşleniyor',done:'Tamamlandı',error:'Hata',orb:'Enerji küresi'};
const PALETTE = {
  idle:[140,214,244], listen:[111,229,239], think:[117,194,255],
  done:[116,245,209], error:[244,137,125], orb:[168,222,255]
};
const TWOPI=Math.PI*2, GOLDEN=2.399963229728653;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=clamp(t);return t*t*(3-2*t);};
const local=name=>new URL(name,import.meta.url).href;
const rgba=(rgb,a)=>'rgba('+rgb.join(',')+','+clamp(a)+')';
const imageCache=new Map();
function getImage(name){
  if(imageCache.has(name)) return imageCache.get(name);
  const promise=new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error(name+' yüklenemedi'));img.src=local(name);});
  imageCache.set(name,promise);promise.catch(()=>imageCache.delete(name));return promise;
}
function drawCell(ctx,image,frame,row,x,y,w,h){
  const columns=row<0?6:8;
  const sx=frame%columns*400;
  const sy=(Math.floor(frame/columns)+(row<0?0:row*2))*250;
  ctx.drawImage(image,sx,sy,400,250,x-w/2,y-h/2,w,h);
}
function particleCloud(start){
  const tmp=document.createElement('canvas');tmp.width=120;tmp.height=75;
  const c=tmp.getContext('2d',{willReadFrequently:true});if(!c)return [];
  c.drawImage(start,0,0,120,75);let data;
  try{data=c.getImageData(0,0,120,75).data;}catch{return [];}
  const points=[];
  for(let y=0;y<75;y+=2)for(let x=0;x<120;x+=2){
    const i=(y*120+x)*4,alpha=data[i+3]/255;
    if(alpha<.12)continue;
    const lum=(data[i]+data[i+1]+data[i+2])/765;
    if(lum<.115)continue;
    points.push({x:x/120-.5,y:y/75-.5,a:alpha,lum});
  }
  const n=points.length;
  return points.map((p,i)=>{const z=1-2*(i+.5)/n;return {...p,z,angle:i*GOLDEN,r:Math.sqrt(1-z*z),phase:(i*.6180339)%1};});
}
export function mountCharacter(el,{size=360}={}){
  if(!el||typeof el.appendChild!=='function')throw new TypeError('AGNOS character host required');
  const desiredSize=Number.isFinite(+size)?clamp(+size,60,1280):360;
  const root=document.createElement('div');root.className='agnos-character';
  Object.assign(root.style,{position:'relative',width:'100%',height:'100%',minHeight:'90px',isolation:'isolate',overflow:'hidden',pointerEvents:'none'});
  const poster=document.createElement('img');poster.src=local('start.webp');poster.alt='AGNOS hologram karakteri';poster.decoding='async';
  Object.assign(poster.style,{position:'absolute',left:'50%',top:'50%',transform:'translate(-50%,-50%)',width:'min(100%, '+desiredSize+'px)',maxHeight:'100%',objectFit:'contain'});
  const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');
  Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',display:'block'});
  const sr=document.createElement('span');sr.setAttribute('role','status');Object.assign(sr.style,{position:'absolute',width:'1px',height:'1px',overflow:'hidden',clipPath:'inset(50%)'});sr.textContent=STATUS.idle;
  root.append(poster,canvas,sr);el.appendChild(root);
  const ctx=canvas.getContext('2d',{alpha:true});
  const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  let reduced=!!media?.matches,visible=!document.hidden,intersect=true,destroyed=false,raf=0,previous=0,elapsed=0;
  let state='idle',stateTime=0,orb=0,fromOrb=0,targetOrb=0,orbTime=0;
  let pos={x:.5,y:.5},fromPos={...pos},targetPos={...pos},moveTime=0,moveProgress=1;
  let posterImage=null,baseImage=null,gestures=null,particles=null,failed=false,loadStarted=false,gesturesRequested=false,assetTimer=0;
  const resize=()=>{if(destroyed)return;draw();resume();};
  const ro=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;ro?.observe(root);
  const io=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
    intersect=entries[0]?.isIntersecting!==false;if(intersect)resume();else pause();
  }):null;io?.observe(root);
  function canRun(){return !destroyed&&visible&&intersect&&root.isConnected;}
  function loadBase(){
    if(loadStarted||!canRun()||reduced||!posterImage)return;loadStarted=true;
    getImage('frames-0.webp').then(img=>{if(destroyed)return;baseImage=img;draw();resume();}).catch(()=>{failed=true;draw();});
  }
  function loadGestures(){
    if(gesturesRequested||!canRun()||reduced||!posterImage||!['listen','think','done'].includes(state))return;gesturesRequested=true;
    getImage('gestures.webp').then(img=>{if(destroyed)return;gestures=img;draw();resume();}).catch(()=>{gesturesRequested=false;});
  }
  async function loadPoster(){
    try{const img=await getImage('start.webp');if(destroyed)return;posterImage=img;particles=particleCloud(img);draw();resume();}
    catch{if(!destroyed)sr.textContent='AGNOS görüntüsü yüklenemedi';}
  }
  function pause(){if(raf)cancelAnimationFrame(raf);raf=0;previous=0;if(assetTimer){clearTimeout(assetTimer);assetTimer=0;}}
  function resume(){if(!canRun())return;if(reduced){draw();return;}if(posterImage&&!assetTimer&&(!loadStarted||(!gesturesRequested&&['listen','think','done'].includes(state))))assetTimer=setTimeout(()=>{assetTimer=0;loadBase();loadGestures();},300);if(!raf)raf=requestAnimationFrame(tick);}
  function tick(now){
    raf=0;if(!canRun()||reduced){previous=0;return;}
    elapsed+=previous?Math.min(.05,(now-previous)/1000):0;previous=now;
    draw();raf=requestAnimationFrame(tick);
  }
  function dimensions(){const w=root.clientWidth,h=root.clientHeight;if(!w||!h)return null;const d=Math.min(window.devicePixelRatio||1,2);
    const pw=Math.round(w*d),ph=Math.round(h*d);
    if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
    ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
    const fw=Math.min(desiredSize,w*.92,h*1.35),fh=fw*.625;
    const x=clamp(pos.x*w,fw*.46,w-fw*.46),y=clamp(pos.y*h,fh*.43,h-fh*.52);
    return {w,h,fw,fh,x,y};
  }
  function pool(x,y,w,color,a){
    if(a<=0)return;const ry=w*.032,rx=w*.27;
    ctx.save();ctx.globalAlpha=a;ctx.strokeStyle=rgba(color,.18);ctx.lineWidth=.8;
    for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(x,y,rx*(.78+i*.11),ry*(.68+i*.19),0,0,TWOPI);ctx.stroke();}
    const g=ctx.createRadialGradient(x,y,0,x,y,rx);g.addColorStop(0,rgba(color,.15));g.addColorStop(1,rgba(color,0));ctx.fillStyle=g;ctx.fillRect(x-rx,y-ry*3,rx*2,ry*6);ctx.restore();
  }
  function circuits(x,y,w,color,alpha,t){
    if(alpha<.02)return;ctx.save();ctx.globalAlpha=alpha;ctx.lineWidth=Math.max(.55,w*.002);ctx.lineCap='round';
    // Thin, restrained fibre cables from the original shoulder silhouette.
    for(const side of [-1,1])for(let i=0;i<3;i++){
      const sx=x+side*w*(.115+i*.013),sy=y-w*(.11-i*.028);
      const ex=x+side*w*(.32+i*.032),ey=y-w*(.11-i*.047);
      ctx.beginPath();ctx.moveTo(sx,sy);ctx.bezierCurveTo(x+side*w*.19,sy-w*.045,ex-side*w*.075,ey+w*.02,ex,ey);
      ctx.strokeStyle=rgba(color,.25+i*.055);ctx.stroke();
      const f=reduced?.55:((t*(state==='think'?.8:.26)+i*.31)%1),u=1-f;
      const px=u*u*u*sx+3*u*u*f*(x+side*w*.19)+3*u*f*f*(ex-side*w*.075)+f*f*f*ex;
      const py=u*u*u*sy+3*u*u*f*(sy-w*.045)+3*u*f*f*(ey+w*.02)+f*f*f*ey;
      ctx.fillStyle=rgba(color,.85);ctx.beginPath();ctx.arc(px,py,Math.max(.8,w*.003),0,TWOPI);ctx.fill();
    }ctx.restore();
  }
  function glow(x,y,r,color,a){if(a<=0)return;const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba([239,252,255],a));g.addColorStop(.2,rgba(color,a*.75));g.addColorStop(1,rgba(color,0));ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);}
  function sphere(x,y,w,m,t){
    if(m<=.001)return;const k=ease(m),radius=w*.115,color=PALETTE.orb,spin=reduced?0:t*.85;ctx.save();ctx.globalCompositeOperation='lighter';
    glow(x,y,radius*2.6,color,.35*k);glow(x,y,radius*.78,color,.91*k);
    for(let i=0;i<3;i++){ctx.save();ctx.translate(x,y);ctx.rotate(spin*.34+i*Math.PI/3);ctx.strokeStyle=rgba(color,k*(.37+i*.1));ctx.lineWidth=Math.max(.65,w*.003);ctx.beginPath();ctx.ellipse(0,0,radius*(1+i*.065),radius*.38,0,0,TWOPI);ctx.stroke();ctx.restore();}
    if(particles?.length){const spread=Math.sin(k*Math.PI)*w*.12;const alpha=Math.min(1,k*3)*(1-k*.12);for(const p of particles){
      const a=p.angle+spin,ox=Math.cos(a)*p.r*radius,oy=p.z*radius*.84,depth=(Math.sin(a)*p.r+1)/2;
      const bx=x+p.x*w,by=y+p.y*w*.625;
      const px=mix(bx,x+ox,k)+Math.cos(p.angle)*spread*p.r,py=mix(by,y+oy,k)+Math.sin(p.angle)*spread*p.r;
      const dot=Math.max(.55,w*(.0017+.0013*depth));ctx.fillStyle=rgba(color,alpha*p.a*(.28+.7*p.lum)*(.5+.5*depth));ctx.fillRect(px,py,dot,dot);
    }}else glow(x,y,radius,color,.8*k);
    ctx.restore();
  }
  function draw(){
    if(destroyed||!ctx||!root.isConnected)return;
    const since=elapsed-stateTime;
    orb=mix(fromOrb,targetOrb,reduced?1:ease((elapsed-orbTime)/1.15));
    moveProgress=reduced?1:ease((elapsed-moveTime)/.65);
    pos={x:mix(fromPos.x,targetPos.x,moveProgress),y:mix(fromPos.y,targetPos.y,moveProgress)};
    const d=dimensions();if(!d)return;const {fw,fh,x,y}=d,color=PALETTE[state];
    const bob=reduced?0:Math.sin(elapsed*1.65)*fw*.004,cy=y+bob;
    if(!posterImage&&!baseImage){poster.style.visibility='visible';return;}poster.style.visibility='hidden';
    const figure=1-ease(orb);const bodyAlpha=figure;
    pool(x,cy+fh*.31,fw,color,figure*.95);
    circuits(x,cy,fw,color,figure*(state==='error'?.46:.8),elapsed);
    if(bodyAlpha>.001){
      ctx.save();ctx.globalAlpha=bodyAlpha;
      // Original hand poses are selected intentionally; no random idle gestures.
      const gest=state==='listen'?0:state==='think'?3:state==='done'?1:-1;
      if(gest>=0&&gestures&&!reduced){
        const attack=ease(since/.6),release=state==='done'?1-ease((since-1.1)/.8):1;
        const frame=Math.round(15*attack*release);
        drawCell(ctx,gestures,frame,gest,x,cy,fw,fh);
      }else if(baseImage&&!reduced)drawCell(ctx,baseImage,Math.round((1-Math.cos(elapsed*1.5))*4),-1,x,cy,fw,fh);
      else if(posterImage)ctx.drawImage(posterImage,x-fw/2,cy-fh/2,fw,fh);
      ctx.restore();
      const intensity=state==='error'?.34:state==='think'?.19:state==='listen'?.15:state==='done'?.15:.07;
      glow(x,cy-fw*.024,fw*.095,color,figure*intensity*(reduced?1:.82+.18*Math.sin(elapsed*3)));
    }
    sphere(x,cy,fw,orb,elapsed);
  }
  function setState(next){
    if(destroyed||!STATES.has(next))return false;
    if(next===state)return true;
    fromOrb=orb;targetOrb=next==='orb'?1:0;orbTime=elapsed;state=next;stateTime=elapsed;
    root.dataset.state=next;sr.textContent=STATUS[next];if(reduced){orb=targetOrb;draw();}resume();return true;
  }
  function moveTo(x,y){
    if(destroyed||!Number.isFinite(x)||!Number.isFinite(y))return false;
    fromPos={...pos};targetPos={x:clamp(x),y:clamp(y)};moveTime=elapsed;
    if(reduced){pos={...targetPos};draw();}resume();return true;
  }
  function onVisibility(){visible=!document.hidden;if(visible)resume();else pause();}
  function onMotion(){reduced=!!media?.matches;if(reduced){pause();draw();}else resume();}
  document.addEventListener('visibilitychange',onVisibility);
  if(media?.addEventListener)media.addEventListener('change',onMotion);else media?.addListener?.(onMotion);
  function destroy(){if(destroyed)return;destroyed=true;pause();io?.disconnect();ro?.disconnect();document.removeEventListener('visibilitychange',onVisibility);if(media?.removeEventListener)media.removeEventListener('change',onMotion);else media?.removeListener?.(onMotion);root.remove();}
  root.dataset.state=state;loadPoster();resume();
  return {setState,moveTo,destroy};
}
