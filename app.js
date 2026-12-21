'use strict';
const $=id=>document.getElementById(id);
const gate=$('gate'),composition=$('composition'),portfolio=$('portfolio'),transition=$('transition');
const media=[$('formation'),$('ambient'),$('impact'),$('identity')];
const point=$('point'),enter=$('enter'),explore=$('explore'),tools=$('tools'),sound=$('sound'),restart=$('restart');
const loading=$('loading'),loadText=$('loadText'),retry=$('retry'),canvas=$('living'),ctx=canvas.getContext('2d',{alpha:true});
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let stage=0,mode='intro',portrait,ready=false,muted=true,serial=0,activeVideo=null,animationID=0,loadTimeout=0,transitionTimers=[];
let mouse={x:0,y:0,dx:0,dy:0,tx:0,ty:0,active:0,last:0},board={w:1920,h:1080,dpr:1};
const fmt=n=>String(n|0).padStart(2,'0');
function timecode(t){return '00:'+fmt(t/60)+':'+fmt(t%60)+':'+fmt((t%1)*60)}
function sizeComposition(){
 const w=innerWidth,h=innerHeight,p=w/h<1.10;
 const ratio=p?9/16:16/9,fw=p?1080:1920,fh=p?1920:1080;
 // Fit for tablets and ultrawide without trimming the lettering or touch targets.
 let s=Math.max(w/fw,h/fh),maxScale=p?Math.min(w/fw*1.32,h/fh*1.6):Math.min(w/fw*1.62,h/fh*1.42);
 s=Math.min(s,maxScale);
 composition.style.width=fw*s+'px';composition.style.height=fh*s+'px';
 composition.style.top=(h*.5-(p?Math.max(0,fh*s-h*1.35)*.27:Math.max(0,fh*s-h*1.17)*.23))+'px';
 composition.classList.toggle('portrait',p);
 const rect=composition.getBoundingClientRect();
 board.w=fw;board.h=fh;board.dpr=Math.min(1.35,Math.max(.7,devicePixelRatio*Math.min(1,rect.width/fw)));
 canvas.width=Math.round(fw*board.dpr);canvas.height=Math.round(fh*board.dpr);
 ctx.setTransform(board.dpr,0,0,board.dpr,0,0);
 if(p===portrait)return;
 const first=portrait===undefined,oldTime=activeVideo?.currentTime||0;
 portrait=p;
 serial++;
 media.forEach((v,i)=>{
   v.pause();v.classList.remove('current');v.style.zIndex='0';
   v.preload=(i===stage||i===stage+1)?'auto':'none';
   v.src='media/'+(p?'mobile':'desktop')+'/0'+(i+1)+'.mp4';
   v.load();
 });
 activeVideo=null;
 if(first)return;
 const target=mode==='portfolio'?3:stage;
 stage=target;
 const next=media[target];const expectedMode=mode;
 if(mode==='portfolio'){next.preload='auto';return}
 next.addEventListener('loadedmetadata',()=>{if(mode===expectedMode&&stage===target){next.currentTime=Math.max(0,Math.min(oldTime,next.duration-.06));playStage(target,false,false)}},{once:true});
 if(next.readyState>=1){next.currentTime=Math.max(0,Math.min(oldTime,next.duration-.06));playStage(target,false,false)}
}
function updateControls(){
 const interact=mode==='intro'&&ready;
 point.hidden=enter.hidden=!(interact&&stage===1);
 explore.hidden=!(interact&&stage===3);
 $('brandSignature').hidden=explore.hidden;
 tools.hidden=mode!=='intro';
 restart.hidden=stage<3;
 sound.setAttribute('aria-label',muted?'Enable intro sound':'Mute intro sound');
 sound.title=muted?'Enable intro sound':'Mute intro sound';
 $('soundwaves').setAttribute('d',muted?'M16 9l5 6m0-6-5 6':'M16 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12');
}
function setLoading(on,status='Loading experience',canRetry=false){
 clearTimeout(loadTimeout);
 if(on){
  loading.hidden=false;loading.classList.remove('out');loadText.textContent=status;retry.hidden=!canRetry;
  if(!canRetry)loadTimeout=setTimeout(()=>{if(!ready&&mode==='intro'){loadText.textContent='Ready when you are';retry.hidden=false}},8500)
 } else {
  loading.classList.add('out');retry.hidden=true;
  const n=serial;setTimeout(()=>{if(n===serial&&loading.classList.contains('out'))loading.hidden=true},380)
 }
}
function preload(i){
 if(i<0||i>3||mode==='portfolio')return;
 const v=media[i];if(v.preload!=='auto')v.preload='auto';
}
function playStage(i,cross=true,reset=true){
 if(mode!=='intro')return;
 const token=++serial,v=media[i],old=activeVideo;
 stage=i;ready=false;updateControls();
 v.preload='auto';v.muted=i!==2||muted;
 if(i===2)v.volume=.16;
 if(reset){try{v.currentTime=0}catch{}}
 v.style.zIndex='2';v.style.transition='none';
 if(old&&old!==v)old.style.zIndex='1';
 const reveal=()=>{
  if(serial!==token||mode!=='intro')return;
  activeVideo=v;
  if(cross&&old&&old!==v){
   v.classList.remove('current');void v.offsetWidth;v.style.transition='opacity 130ms linear';
  }
  v.classList.add('current');
  ready=true;
  setLoading(false);updateControls();
  // Let the incoming video cover the previous final frame. Retain the old image until playback actually starts.
  setTimeout(()=>{if(serial!==token)return;media.forEach(m=>{if(m!==v){m.classList.remove('current');m.pause();m.style.zIndex='0'}})},cross?150:0)
  preload(i+1);
 };
 if(i===0&&!old)setLoading(true);
 if(i===2)preload(3);
 v.play().then(reveal).catch(async(e)=>{
  if(serial!==token||mode!=='intro')return;
  if(e?.name==='AbortError')return;
  if(i===2&&!v.muted){try{v.muted=true;await v.play();muted=true;reveal();return}catch{}}
  setLoading(true,'Tap to start the experience',true)
 });
}
function ignition(){
 if(mode!=='intro'||stage!==1||!ready)return;
 composition.classList.remove('reactive');mouse.active=0;
 playStage(2,true,true)
}
function replay(){
 clearTimeout(loadTimeout);transitionTimers.forEach(clearTimeout);transitionTimers=[];
 serial++;mode='intro';stage=0;ready=false;mouse.active=0;
 deactivateWorkspace();document.body.classList.remove('in-work');transition.classList.remove('active');portfolio.hidden=true;gate.hidden=false;gate.classList.remove('recede');
 window.scrollTo(0,0);
 media.forEach(v=>{v.pause();v.classList.remove('current');v.style.zIndex='0';try{v.currentTime=0}catch{}})
 activeVideo=null;playStage(0,false,true);ensureFrame()
}
media[0].addEventListener('ended',()=>{if(mode==='intro'&&stage===0)playStage(1,true,true)});
// Start the already-buffered identity slightly before the last impact frame.
media[2].addEventListener('timeupdate',()=>{const v=media[2];if(mode==='intro'&&stage===2&&Number.isFinite(v.duration)&&v.duration-v.currentTime<.20&&media[3].readyState>=2)playStage(3,true,true)});
media[2].addEventListener('ended',()=>{if(mode==='intro'&&stage===2)playStage(3,true,true)});
media.forEach((v,i)=>v.addEventListener('error',()=>{
 if(mode==='intro'&&stage===i)setLoading(true,'Video could not load. Try again.',true)
}));
retry.onclick=()=>{
 const v=media[stage];if(v.error)v.load();playStage(stage,false,false)
};
point.onclick=enter.onclick=ignition;restart.onclick=replay;
sound.onclick=()=>{muted=!muted;media[2].muted=muted;updateControls()};
function openWork(){
 if(mode!=='intro'||stage!==3||!ready)return;
 mode='transition';ready=false;updateControls();mouse.active=0;composition.classList.remove('reactive');
 transition.classList.remove('active');void transition.offsetWidth;transition.classList.add('active');gate.classList.add('recede');
 transitionTimers.push(setTimeout(()=>{
  if(mode!=='transition')return;
  portfolio.hidden=false;portfolio.classList.remove('arrived');void portfolio.offsetWidth;portfolio.classList.add('arrived');
  document.body.classList.add('in-work');window.scrollTo(0,0);
  gate.hidden=true;media.forEach(v=>v.pause());mode='portfolio';cancelAnimationFrame(animationID);animationID=0;
  portfolio.focus({preventScroll:true});
  activateWorkspace();
 },reduced?30:1050));
 transitionTimers.push(setTimeout(()=>transition.classList.remove('active'),reduced?100:1890))
}
explore.onclick=openWork;
function backToScene(){
 if(mode!=='portfolio')return;
 deactivateWorkspace();document.body.classList.remove('in-work');portfolio.hidden=true;portfolio.classList.remove('arrived');gate.hidden=false;gate.classList.remove('recede');
 window.scrollTo(0,0);mode='intro';stage=3;ready=false;playStage(3,false,false);ensureFrame()
}
$('backScene').onclick=backToScene;
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(mode==='portfolio')backToScene();return}
 if(mode!=='intro'||(e.key!=='Enter'&&e.key!==' '))return;
 if(document.activeElement instanceof HTMLButtonElement&&!document.activeElement.hidden)return;
 if(!retry.hidden&&!loading.hidden){e.preventDefault();retry.click();return}
 if(stage===1&&ready){e.preventDefault();ignition()}
 if(stage===3&&ready){e.preventDefault();openWork()}
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){media.forEach(v=>v.pause());cancelAnimationFrame(animationID);animationID=0}
 else if(mode==='intro'){if(activeVideo&&!activeVideo.ended)activeVideo.play().catch(()=>{});ensureFrame()}
});
window.addEventListener('resize',sizeComposition,{passive:true});
window.addEventListener('pointermove',ev=>{
 if(mode!=='intro')return;
 const r=composition.getBoundingClientRect();
 mouse.x=(ev.clientX-r.left)/r.width*board.w;mouse.y=(ev.clientY-r.top)/r.height*board.h;
 mouse.tx=(ev.clientX/innerWidth-.5)*12;mouse.ty=(ev.clientY/innerHeight-.5)*9;
 mouse.active=ev.pointerType==='mouse'?1:.45;mouse.last=performance.now();
},{passive:true});
window.addEventListener('pointerdown',ev=>{
 if(mode!=='intro'||ev.pointerType==='mouse')return;
 const r=composition.getBoundingClientRect();mouse.x=(ev.clientX-r.left)/r.width*board.w;mouse.y=(ev.clientY-r.top)/r.height*board.h;mouse.active=.8;mouse.last=performance.now()
},{passive:true});
document.addEventListener('mouseleave',()=>{mouse.active=0;mouse.tx=mouse.ty=0});
const motes=Array.from({length:110},()=>[Math.random(),Math.random(),Math.random(),Math.random()]);
const sparkPaths=Array.from({length:3},(_,i)=>({offset:.4+i*2.17,rx:160+i*75,ry:45+i*27,angle:i*.55-.6}));
function strokeAlpha(a){return 'rgba(218,228,255,'+Math.max(0,Math.min(.95,a))+')'}
function diamond(x,y,r,a){
 ctx.strokeStyle=strokeAlpha(a);ctx.lineWidth=.85;
 ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r,y);ctx.closePath();ctx.stroke()
}
function renderLiving(t){
 const w=board.w,h=board.h,cx=w*.5,cy=h*(stage===3?(portrait?.39:.40):(portrait?.44:.4722));
 if(!ready||!(stage===1||stage===3)||mode!=='intro'||reduced){
  composition.style.setProperty('--pan-x','0px');composition.style.setProperty('--pan-y','0px');composition.classList.remove('reactive');ctx.clearRect(0,0,w,h);return
 }
 const a=mouse.active*(1-Math.max(0,Math.min(1,(t-mouse.last-1500)/1300)));
 mouse.dx+=(mouse.tx*a-mouse.dx)*.045;mouse.dy+=(mouse.ty*a-mouse.dy)*.045;
 composition.style.setProperty('--pan-x',mouse.dx.toFixed(2)+'px');composition.style.setProperty('--pan-y',mouse.dy.toFixed(2)+'px');
 composition.classList.toggle('reactive',a>.13);
 ctx.clearRect(0,0,w,h);
 // Ambient particles acquire depth and are pulled into a luminous cursor wake.
 for(const [u,v,z,p] of motes){
  let x=u*w+Math.sin(t*.00028+p*6.283)*(9+z*28)+mouse.dx*(.8+z*2),y=v*h+Math.cos(t*.0003+u*6.283)*(6+z*22)+mouse.dy*(.7+z*1.8);
  const dist=Math.hypot(mouse.x-x,mouse.y-y),force=a*Math.exp(-dist*dist/(portrait?46000:56000));
  const strength=(.26+.54*z)*(.38+.55*(.5+.5*Math.sin(t*.001+p*23)))+force*.80;
  x+=(mouse.x-x)*force*.26;y+=(mouse.y-y)*force*.26;
  ctx.fillStyle=strokeAlpha(strength*.62);ctx.beginPath();ctx.arc(x,y,.4+z*.91+force*.9,0,Math.PI*2);ctx.fill();
  if(force>.33&&z>.78){
   ctx.strokeStyle=strokeAlpha(force*.13);ctx.lineWidth=.7;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(mouse.x,mouse.y);ctx.stroke()
  }
 }
 if(a>.015){
  const x=mouse.x,y=mouse.y,r=portrait?170:205;
  const glow=ctx.createRadialGradient(x,y,0,x,y,r);glow.addColorStop(0,'rgba(210,226,255,'+(.105*a)+')');glow.addColorStop(.28,'rgba(184,200,230,'+(.04*a)+')');glow.addColorStop(1,'rgba(184,200,230,0)');
  ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,2*r,2*r)
  // Tracking box, bezier handles and a rotating keyframe diamond.
  ctx.strokeStyle=strokeAlpha(.38*a);ctx.lineWidth=.9;
  for(let ix of [-1,1])for(let iy of [-1,1]){ctx.beginPath();ctx.moveTo(x+ix*26,y+iy*15);ctx.lineTo(x+ix*26,y+iy*26);ctx.lineTo(x+ix*15,y+iy*26);ctx.stroke()}
  diamond(x,y,3.8,.7*a);
  ctx.strokeStyle=strokeAlpha(.18*a);ctx.setLineDash([2,8]);ctx.beginPath();ctx.moveTo(cx,cy);ctx.quadraticCurveTo(cx+(x-cx)*.58,cy+(y-cy)*.10,x,y);ctx.stroke();ctx.setLineDash([])
 }
 // Orbit and animated Bezier-style keyframes stay alive even when idle.
 sparkPaths.forEach((p,i)=>{
  const phase=t*.00034+p.offset;
  const rad=(stage===3?1.8:1)*(portrait?.85:1);
  let u=Math.cos(phase)*p.rx*rad,v=Math.sin(phase)*p.ry*rad;
  const an=p.angle+(mouse.dx*.003),x=cx+u*Math.cos(an)-v*Math.sin(an)+mouse.dx*(1.3+i*.3),y=cy+u*Math.sin(an)+v*Math.cos(an)+mouse.dy*(1.3+i*.3);
  const alpha=.35+.44*a;
  diamond(x,y,3.1,alpha);
  if(a>.08){
   ctx.strokeStyle=strokeAlpha(.25*a);ctx.beginPath();ctx.moveTo(x-15,y-8);ctx.lineTo(x+15,y+8);ctx.stroke();
   for(let j of [-1,1]){ctx.fillStyle=strokeAlpha(.54*a);ctx.fillRect(x+j*15-1,y+j*8-1,2.4,2.4)}
  }
 });
}
function tick(t){
 animationID=0;
 if(document.hidden||mode==='portfolio')return;
 renderLiving(t);
 ensureFrame()
}
function ensureFrame(){if(!animationID&&!document.hidden&&mode!=='portfolio')animationID=requestAnimationFrame(tick)}
// A single workspace. The three compositions travel along one scrollable ribbon.
const workViewport=$('workViewport'),workCanvas=$('workField'),workCtx=workCanvas.getContext('2d',{alpha:true});
const film=$('showreel'),filmMachine=$('filmMachine'),scrub=$('scrubber'),filmVolume=$('filmVolume');
film.volume=.65;
const sequenceClips=[...document.querySelectorAll('.sequence-clip')];
let workspaceRAF=0,scene=0,scrollProgress=0,workW=1,workH=1,workDpr=1,wheelLast=0,wheelSum=0,pendingSeek=null;
const workPointer={x:0,y:0,dx:0,dy:0,tx:0,ty:0,active:0,want:0};
function clamp(n,lo,hi){return Math.max(lo,Math.min(hi,n))}
const elapsed=t=>`${Math.floor(Math.max(0,t)/60)}:${fmt(Math.floor(Math.max(0,t)%60))}`;
function updateFilm(){
 const d=Number.isFinite(film.duration)?film.duration:51.136,t=film.currentTime||0;
 scrub.max=d.toFixed(3);if(!scrub.matches(':active'))scrub.value=t;
 $('filmSeek').style.setProperty('--seek',(100*clamp(t/d,0,1)).toFixed(3)+'%');
 $('filmTime').textContent=elapsed(t);$('filmDuration').textContent=elapsed(d);
 scrub.setAttribute('aria-valuetext',`${elapsed(t)} of ${elapsed(d)}`);
 const playing=!film.paused&&!film.ended;
 filmMachine.classList.toggle('playing',playing);$('filmPlayIcon').setAttribute('d',playing?'M6 5h4v14H6zM14 5h4v14h-4z':'M8 5.2 19 12 8 18.8Z');
 $('filmPlay').setAttribute('aria-label',playing?'Pause showreel':'Play showreel');$('videoHit').setAttribute('aria-label',playing?'Pause product showreel':'Play product showreel');
 $('filmSound').setAttribute('aria-label',film.muted?'Unmute showreel':'Mute showreel');$('filmSoundWave').setAttribute('d',film.muted?'M16 9l5 6m0-6-5 6':'M16 9a5 5 0 0 1 0 6m2-9a9 9 0 0 1 0 12');
}
function startFilm(){
 $('filmError').hidden=true;if(film.error)film.load();
 if(film.ended)film.currentTime=0;
 film.play().then(updateFilm).catch(e=>{if(e?.name!=='AbortError'){$('filmError').hidden=false;updateFilm()}});
}
function toggleFilm(){if(film.paused||film.ended)startFilm();else film.pause();}
$('filmPlay').onclick=$('videoHit').onclick=toggleFilm;
$('filmSound').onclick=()=>{film.muted=!film.muted;if(!film.muted&&film.volume===0){film.volume=.65;filmVolume.value=.65}updateFilm()};
filmVolume.addEventListener('input',()=>{film.volume=Number(filmVolume.value);film.muted=film.volume===0;updateFilm()});
$('filmFullscreen').onclick=()=>{
 if(document.fullscreenElement){document.exitFullscreen().catch(()=>{});return}
 if(typeof filmMachine.requestFullscreen==='function') filmMachine.requestFullscreen().catch(()=>{try{film.webkitEnterFullscreen?.()}catch{}});
 else try{film.webkitEnterFullscreen?.()}catch{}
};
function seekFilm(t){
 const duration=Number.isFinite(film.duration)?film.duration:51.136;
 t=clamp(t,0,duration-.03);
 if(film.readyState>=1){try{film.currentTime=t;pendingSeek=null;updateFilm()}catch{pendingSeek=t}}else{pendingSeek=t;film.preload='metadata';film.load()}
}
scrub.addEventListener('input',()=>{let t=Number(scrub.value);$('filmSeek').style.setProperty('--seek',(100*t/Number(scrub.max))+'%');$('filmTime').textContent=elapsed(t);seekFilm(t)});
film.addEventListener('loadedmetadata',()=>{if(pendingSeek!==null){film.currentTime=clamp(pendingSeek,0,film.duration-.03);pendingSeek=null;}updateFilm()});
for(const evt of ['timeupdate','playing','play','pause','ended','volumechange','durationchange','seeked'])film.addEventListener(evt,updateFilm);
film.addEventListener('error',()=>{if(mode==='portfolio')$('filmError').hidden=false});
function resizeWorkspace(){
 if(portfolio.hidden)return;
 workW=portfolio.clientWidth;workH=portfolio.clientHeight;workDpr=Math.min(1.5,devicePixelRatio||1);
 workCanvas.width=Math.round(workW*workDpr);workCanvas.height=Math.round(workH*workDpr);workCtx.setTransform(workDpr,0,0,workDpr,0,0);
 workViewport.scrollTo({left:scene*workViewport.clientWidth,behavior:'instant'});
}
function goPanel(index){
 if(mode!=='portfolio')return;
 index=clamp(index,0,2);workViewport.scrollTo({left:index*workViewport.clientWidth,behavior:reduced?'instant':'smooth'});
}
function updateScene(){
 const max=workViewport.clientWidth||1;scrollProgress=clamp(workViewport.scrollLeft/max,0,2);scene=clamp(Math.round(scrollProgress),0,2);
 const old=portfolio.getAttribute('data-scene');portfolio.setAttribute('data-scene',String(scene));
 portfolio.style.setProperty('--scene-progress',scrollProgress.toFixed(4));
 sequenceClips.forEach((b,i)=>{const a=i===scene;b.classList.toggle('active',a);if(a)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 if(old==='0'&&scene!==0&&!film.paused)film.pause();
}
workViewport.addEventListener('scroll',updateScene,{passive:true});
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>goPanel(Number(b.dataset.go)));
// Service concepts are independent of the showreel. Selecting one never changes or plays the film.
const serviceOptions=[...document.querySelectorAll('.service-option')], conceptImages=[...document.querySelectorAll('.concept-image')];
const conceptDescriptions=[
 'Premium product advertising with dramatic lighting, precise camera movement and seamless transitions.',
 'Photoreal 3D visualisation, exploded views, material details and dynamic product reveals.',
 'Feature animations, creative typography, brand motion and visual explanations designed to hold attention.',
 'Natural, creator-style tech reviews, product demonstrations and short-form social edits that feel authentic.'
];
function selectService(index){if(!Number.isInteger(index)||index<0||index>=serviceOptions.length)return;
 serviceOptions.forEach((b,i)=>{const a=i===index;b.classList.toggle('active',a);b.setAttribute('aria-pressed',String(a));});
 conceptImages.forEach((v,i)=>v.classList.toggle('active',i===index));
 $('conceptMonitor').dataset.concept=String(index);
 $('conceptDescription').textContent=conceptDescriptions[index];
}
serviceOptions.forEach((b,i)=>{b.addEventListener('click',()=>selectService(i));});

portfolio.addEventListener('wheel',e=>{
 if(mode!=='portfolio'||Math.abs(e.deltaX)>Math.abs(e.deltaY)||e.ctrlKey||document.fullscreenElement||e.target.matches('input[type=range]'))return;
 if(!e.deltaY)return;e.preventDefault();
 const now=performance.now();if(now-wheelLast<800)return;
 wheelSum+=e.deltaY*(e.deltaMode===1?28:1);
 if(Math.abs(wheelSum)<38)return;
 goPanel(scene+(wheelSum>0?1:-1));wheelLast=now;wheelSum=0;
},{passive:false});
let touchStart=null;
workViewport.addEventListener('touchstart',e=>{if(e.target.matches('input[type=range]')||e.touches.length!==1){touchStart=null;return}const t=e.touches[0];touchStart=[t.clientX,t.clientY]},{passive:true});
workViewport.addEventListener('touchend',e=>{if(!touchStart||!e.changedTouches.length)return;const t=e.changedTouches[0],dx=t.clientX-touchStart[0],dy=t.clientY-touchStart[1];touchStart=null;if(Math.abs(dy)>65&&Math.abs(dy)>Math.abs(dx)*1.5)goPanel(scene+(dy<0?1:-1))},{passive:true});
portfolio.addEventListener('pointermove',ev=>{const r=portfolio.getBoundingClientRect();workPointer.x=ev.clientX-r.left;workPointer.y=ev.clientY-r.top;workPointer.tx=clamp((workPointer.x/workW-.5)*60,-30,30);workPointer.ty=clamp((workPointer.y/workH-.5)*44,-22,22);workPointer.want=1},{passive:true});
portfolio.addEventListener('pointerleave',()=>{workPointer.want=0;workPointer.tx=workPointer.ty=0});
portfolio.addEventListener('keydown',e=>{if(e.target===scrub||document.fullscreenElement||e.target.tagName==='INPUT'||e.target.closest('.service-options'))return;if(['ArrowRight','ArrowDown','PageDown'].includes(e.key)){e.preventDefault();goPanel(scene+1)}else if(['ArrowLeft','ArrowUp','PageUp'].includes(e.key)){e.preventDefault();goPanel(scene-1)}else if(e.key==='Home'){e.preventDefault();goPanel(0)}else if(e.key==='End'){e.preventDefault();goPanel(2)}});
window.addEventListener('resize',()=>{if(mode==='portfolio')resizeWorkspace()},{passive:true});
window.addEventListener('orientationchange',()=>{if(mode==='portfolio')requestAnimationFrame(resizeWorkspace)});
const editMotes=Array.from({length:84},()=>[Math.random(),Math.random(),Math.random(),Math.random()]);
function workDiamond(c,x,y,size,alpha,fill=false){c.strokeStyle=`rgba(223,230,244,${alpha})`;c.fillStyle=`rgba(240,244,255,${alpha})`;c.beginPath();c.moveTo(x,y-size);c.lineTo(x+size,y);c.lineTo(x,y+size);c.lineTo(x-size,y);c.closePath();fill?c.fill():c.stroke()}
function animateWorkspace(t){
 workspaceRAF=0;if(mode!=='portfolio'||document.hidden)return;
 const c=workCtx,w=workW,h=workH,time=reduced?0:t*.001,p=workPointer;
 p.dx+=(p.tx-p.dx)*.052;p.dy+=(p.ty-p.dy)*.052;p.active+=(p.want-p.active)*.05;
 if(reduced){p.dx=p.dy=p.active=0;}
 portfolio.style.setProperty('--mx',p.dx.toFixed(2)+'px');portfolio.style.setProperty('--my',p.dy.toFixed(2)+'px');
 c.clearRect(0,0,w,h);
 const step=w<650?32:48,offset=scrollProgress*w*.29+p.dx*.28;
 // A deep, infinite editing canvas: a graph grid and timeline rulers flow behind the compositions.
 c.lineWidth=.6;c.strokeStyle='#c9d0df12';c.beginPath();
 for(let x=-(offset%step);x<w;x+=step){c.moveTo(x,0);c.lineTo(x,h)}
 for(let y=(p.dy*.22)%step;y<h;y+=step){c.moveTo(0,y);c.lineTo(w,y)}c.stroke();
 c.strokeStyle='#d5daea22';c.lineWidth=.9;c.beginPath();
 const top=h*.035,bottom=h*.84;
 c.moveTo(0,top);c.lineTo(w,top);c.moveTo(0,bottom);c.lineTo(w,bottom);
 for(let x=-(offset%(step/2));x<w;x+=step/2){let major=Math.round((x+offset)/(step/2))%4===0;c.moveTo(x,top);c.lineTo(x,top+(major?12:5));c.moveTo(x,bottom);c.lineTo(x,bottom-(major?11:4));}c.stroke();
 // Actual look of Bezier interpolation: long animated spatial paths with moving editable keyframes.
 const graphOffsets=[[-.05,.26,.33,.10,.41,.69,.79,.53,1.08,.33],[-.07,.69,.25,.85,.40,.19,.68,.19,1.08,.57],[-.10,.44,.17,.12,.43,.70,.74,.45,1.07,.09]];
 for(let j=0;j<graphOffsets.length;j++){
  const a=graphOffsets[j],drift=Math.sin(time*.15+j*1.8)*h*.035,shift=Math.sin(scrollProgress*1.6+j)*w*.04;
  const pts=[[a[0]*w+shift,a[1]*h+drift],[a[2]*w+shift,a[3]*h+drift+p.dy*.7],[a[4]*w+shift,a[5]*h-drift],[a[6]*w+shift,a[7]*h+drift],[a[8]*w+shift,a[9]*h-drift]];
  const center=pts[2];c.beginPath();c.moveTo(...pts[0]);c.bezierCurveTo(...pts[1],center[0]-w*.12,center[1],...center);c.bezierCurveTo(center[0]+w*.11,center[1],...pts[3],...pts[4]);
  c.strokeStyle=`rgba(218,225,240,${.16-j*.027})`;c.lineWidth=1;c.stroke();c.setLineDash([2,5]);c.strokeStyle='#d6dce645';c.beginPath();c.moveTo(center[0]-w*.12,center[1]);c.lineTo(center[0]+w*.11,center[1]);c.stroke();c.setLineDash([]);
  for(const x of [center[0]-w*.12,center[0]+w*.11]){c.beginPath();c.arc(x,center[1],2.2,0,Math.PI*2);c.strokeStyle='#e2e8fc65';c.stroke();}
  workDiamond(c,...center,4.0,.62);
  // Moving point on a cubic segment.
  const k=(time*.035+j*.26)%1,u=1-k,x=u*u*u*pts[0][0]+3*u*u*k*pts[1][0]+3*u*k*k*(center[0]-w*.12)+k*k*k*center[0],y=u*u*u*pts[0][1]+3*u*u*k*pts[1][1]+3*u*k*k*center[1]+k*k*k*center[1];
  c.shadowColor='#dde5ff';c.shadowBlur=10;workDiamond(c,x,y,2.6,.64,true);c.shadowBlur=0;
 }
 // Time-sampled audio waveform on both edges, not an intrusive fake editor interface.
 if(typeof realWave!=='undefined'){
  c.strokeStyle='#d3d9ec32';c.lineWidth=1;const cells=Math.floor(w/4),base=h*.88;
  c.beginPath();for(let i=0;i<cells;i++){const idx=(i+Math.floor(time*5)+Math.round(scrollProgress*56))%realWave.length;const z=realWave[idx];let height=(5+z*28)*(w<650?.60:1);c.moveTo(i*4,base-height*.5);c.lineTo(i*4,base+height*.5);}c.stroke();
 }
 for(const [u,v,z,r] of editMotes){let x=((u*w-offset*.3+(Math.sin(time*.21+r*6)*12)+w*10)%w),y=v*h+Math.cos(time*.15+u*6)*8;const force=p.active*Math.exp(-((x-p.x)**2+(y-p.y)**2)/21000);x+=(p.x-x)*force*.16;y+=(p.y-y)*force*.16;c.fillStyle=`rgba(220,229,248,${.13+z*.24+force*.44})`;c.beginPath();c.arc(x,y,.4+z*.75+force*.9,0,Math.PI*2);c.fill();if(force>.25&&z>.75){c.beginPath();c.strokeStyle=`rgba(220,229,248,${force*.24})`;c.moveTo(x,y);c.lineTo(p.x,p.y);c.stroke()}}
 if(p.active>.04){const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,150);g.addColorStop(0,`rgba(205,220,250,${.095*p.active})`);g.addColorStop(1,'rgba(205,220,250,0)');c.fillStyle=g;c.fillRect(p.x-150,p.y-150,300,300);c.strokeStyle=`rgba(241,245,255,${.42*p.active})`;c.lineWidth=.8;const l=18;for(let i of [-1,1])for(let j of [-1,1]){c.beginPath();c.moveTo(p.x+i*l,p.y+j*10);c.lineTo(p.x+i*l,p.y+j*l);c.lineTo(p.x+i*10,p.y+j*l);c.stroke()}workDiamond(c,p.x,p.y,3,.6*p.active)}
 if(!reduced)workspaceRAF=requestAnimationFrame(animateWorkspace);
}
function activateWorkspace(){scene=0;scrollProgress=0;workViewport.scrollLeft=0;resizeWorkspace();updateScene();film.preload='metadata';updateFilm();cancelAnimationFrame(workspaceRAF);workspaceRAF=requestAnimationFrame(animateWorkspace)}
function deactivateWorkspace(){film.pause();if(workspaceRAF)cancelAnimationFrame(workspaceRAF);workspaceRAF=0;}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='portfolio'){film.pause();cancelAnimationFrame(workspaceRAF);workspaceRAF=0}else if(mode==='portfolio'){workspaceRAF=requestAnimationFrame(animateWorkspace)}});

const realWave=[0.726,0.703,0.764,0.725,0.663,0.514,0.504,0.503,0.534,0.569,0.388,0.392,0.417,0.431,0.322,0.258,0.229,0.328,0.25,0.217,0.169,0.149,0.151,0.231,0.252,0.215,0.12,0.084,0.082,0.128,0.406,0.328,0.119,0.147,0.32,0.294,0.149,0.07,0.082,0.158,0.349,0.839,0.491,0.609,0.652,0.488,0.445,0.293,0.293,0.269,0.251,0.213,0.21,0.244,0.263,0.211,0.178,0.173,0.181,0.168,0.35,0.276,0.404,0.352,0.21,0.253,0.148,0.088,0.102,0.163,0.231,0.247,0.111,0.106,0.067,0.108,0.115,0.197,0.233,0.505,0.357,0.69,0.66,0.637,0.709,0.71,0.56,0.555,0.526,0.514,0.369,0.352,0.376,0.342,0.379,0.278,0.278,0.236,0.288,0.264,0.245,0.231,0.206,0.165,0.224,0.168,0.229,0.142,0.095,0.205,0.081,0.154,0.158,0.163,0.233,0.102,0.188,0.227,0.105,0.421,0.592,0.269,0.179,0.131,0.121,0.14,0.296,0.55,0.574,0.951,0.803,0.792,0.698,0.621,0.526,0.393,0.495,0.453,0.698,0.63,0.649,0.611,0.831,0.687,0.679,0.504,0.441,0.452,0.42,0.826,0.628,0.543,0.856,0.594,0.646,0.557,0.504,0.519,0.722,0.452,0.619,0.489,0.849,0.641,0.649,0.579,0.431,0.505,0.543,0.685,0.802,0.587,0.857,0.715,0.598,0.764,0.609,0.445,0.673,0.579,0.53,0.639,0.85,0.647,0.568,0.612,0.6,0.563,0.52,0.47,0.867,0.652,0.899,0.68,0.518,0.657,0.509,0.509,0.525,0.668,0.495,0.542,0.736,0.646,0.542,0.563,0.532,0.545,0.722,0.577,0.743,0.641,0.64,0.6,0.478,0.549,0.614,0.504,0.541,0.689,0.516,0.565,0.546,0.729,0.583,0.596,0.486,0.445,0.55,0.511,0.756,0.605,0.578,0.755,0.636,0.622,0.562,0.434,0.503,0.636,0.513,0.575,0.429,0.789,0.636,0.63,0.63,0.46,0.533,0.498,0.571,0.656,0.551,0.716,0.654,0.552,0.65,0.55,0.505,0.681,0.584,0.51,0.56,0.817,0.591,0.535,0.59,0.531,0.55,0.52,0.437,0.824,0.659,0.789,0.587,0.495,0.593,0.516,0.505,0.5,0.592,0.596,0.584,0.646,0.701,0.483,0.646,0.445,0.445,0.462,0.453,0.826,0.653,0.655,0.597,0.584,0.606,0.565,0.532,0.557,0.559,0.572,0.541,0.407,0.508,0.422,0.569,0.523,0.488,0.487,0.393,0.505,0.765,0.755,0.636,0.512,0.514,0.517,0.508,0.487,0.417,0.437,0.546,0.597,0.593,0.44,0.528,0.423,0.297,0.28,0.306,0.424,0.812,0.77,0.667,0.616,0.715,0.602,0.494,0.684,0.45,0.541,0.653,0.489,0.448,0.425,0.389,0.54,0.515,0.432,0.505,0.45,0.597,0.583,0.636,0.634,0.611,0.604,0.527,0.474,0.49,0.43,0.666,0.607,0.539,0.629,0.526,0.604,0.606,0.479,0.432,0.462,0.778,0.591,0.71,0.649,0.497,0.372,0.336,0.186,0.098,0.051,0.017,0.002];
sizeComposition();playStage(0,false,true);ensureFrame();
