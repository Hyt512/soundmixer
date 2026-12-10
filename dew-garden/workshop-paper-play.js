(()=>{'use strict';
const $=s=>document.querySelector(s), reduced=matchMedia('(prefers-reduced-motion: reduce)');
let saved=false;try{saved=localStorage.getItem('paper-still')==='true'}catch{}
let still=reduced.matches||saved,lastGesture=0;
const sprig=DrawnArt.html('grass'),jar=DrawnArt.html('bottle'),flower=DrawnArt.html('flower');
function sync(){document.body.classList.toggle('paper-still',still);const b=$('.paper-motion-toggle');if(b){b.setAttribute('aria-pressed',String(still));b.textContent=still?'小动态：已暂停':'小动态：开启'}document.dispatchEvent(new CustomEvent('paper-motion',{detail:{still}}))}
function whisper(parent,text){parent.querySelector('.paper-whisper')?.remove();const tip=document.createElement('span');tip.className='paper-whisper';tip.textContent=text;parent.append(tip);setTimeout(()=>tip.remove(),3000)}
function doodle(x,y){if(still||Date.now()-lastGesture<170)return;lastGesture=Date.now();const d=document.createElement('span');d.className='paper-doodle';d.innerHTML=DrawnArt.html(['note','star','notes'][Math.floor(Math.random()*3)]);d.style.left=x+'px';d.style.top=y+'px';document.body.append(d);setTimeout(()=>d.remove(),1550)}
const plateArt=$('.standalone-mixer .hero .plate');if(plateArt)plateArt.innerHTML=DrawnArt.html('plate');
const pasture=$('.pasture');if(pasture){const piano=document.createElement('div');piano.className='drawn-piano';piano.innerHTML=DrawnArt.html('piano');pasture.append(piano)}
const scene=$('.sketch-garden .scene')||$('.sketch-cow-page .pasture');
if(scene){const b=document.createElement('button');b.type='button';b.className='paper-sprig';b.setAttribute('aria-label','轻轻碰一下草叶');b.title='碰一下，草叶也在听';b.innerHTML=sprig;scene.append(b);b.onclick=e=>{b.classList.remove('waving');void b.offsetWidth;if(!still)b.classList.add('waving');whisper(scene,['风也在旁听。','这一小段，留给草叶。','慢慢来，曲子会继续。'][Math.floor(Math.random()*3)]);doodle(e.clientX,e.clientY)};b.onanimationend=()=>b.classList.remove('waving')}
const content=$('.mix-content')||$('.standalone-mixer main');
if(content){const art=document.createElement('div');art.className='paper-mix-art';art.setAttribute('aria-label','桌上的旋律小摆件');[jar,flower,sprig].forEach((drawing,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML=drawing;b.style.setProperty('--turn',[-5,3,-3][i]+'deg');b.setAttribute('aria-label',['轻碰旋律瓶','轻碰小花','轻碰草叶'][i]);b.onclick=e=>{b.classList.remove('tapped');void b.offsetWidth;if(!still)b.classList.add('tapped');doodle(e.clientX,e.clientY)};b.onanimationend=()=>b.classList.remove('tapped');art.append(b)});const heading=content.querySelector('h1');if(heading)heading.after(art);else content.prepend(art)}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.classList.contains('paper-motion-toggle')||b.closest('.keys,.lesson-keys'))return;if(!b.disabled)doodle(e.clientX,e.clientY)});
// A manual pause is remembered; system reduced-motion always takes priority.
const toggle=document.createElement('button');toggle.type='button';toggle.className='paper-motion-toggle';toggle.onclick=()=>{still=!still;try{localStorage.setItem('paper-still',String(still))}catch{}sync();if(document.querySelector('iframe'))document.querySelector('iframe').contentWindow?.postMessage({type:'paper-motion',still},location.origin)};
toggle.hidden=window.self!==window.top;const journeyHeader=$('.workshop-shell .journey-header');(journeyHeader||document.body).append(toggle);sync();
window.addEventListener('message',e=>{if(e.origin!==location.origin||e.data?.type!=='paper-motion')return;still=!!e.data.still||reduced.matches;sync()});
window.addEventListener('storage',e=>{if(e.key==='paper-still'){still=e.newValue==='true'||reduced.matches;sync()}});
reduced.addEventListener('change',()=>{if(reduced.matches)still=true;sync()});
// Cow's existing quiet setting remains the source for its own animated gestures.
document.addEventListener('paper-motion',()=>{if($('.sketch-cow-page')){document.body.classList.toggle('quiet',still||$('#quiet')?.checked)}});
})();
