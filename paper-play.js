(()=>{'use strict';
const $=s=>document.querySelector(s), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const rough=document.createElementNS('http://www.w3.org/2000/svg','svg');rough.setAttribute('aria-hidden','true');rough.style.cssText='position:absolute;width:0;height:0;overflow:hidden';rough.innerHTML='<defs><filter id="pencil-rough"><feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="2" seed="12" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale=".65" xChannelSelector="R" yChannelSelector="G"/></filter></defs>';document.body.append(rough);
let saved=false;try{saved=localStorage.getItem('paper-still')==='true'}catch{}
let still=reduced.matches||saved,lastGesture=0;
const sprig='<svg viewBox="0 0 60 80" aria-hidden="true"><path d="M30 77Q33 49 27 15M30 61Q6 60 12 42Q30 43 30 61M30 45Q51 40 48 24Q31 28 30 45M28 29Q9 24 15 9Q29 12 28 29M31 72Q50 61 52 46Q33 50 31 72"/></svg>';
const jar='<svg viewBox="0 0 70 90" aria-hidden="true"><path d="M25 8h20M28 9v20L11 66q-6 14 9 15h31q15-1 8-15L42 29V9M18 56q12-6 22 0t14 0M23 70l3-5m16 6 3-5"/><path d="M28 42q5 4 13 0"/></svg>';
const flower='<svg viewBox="0 0 70 90" aria-hidden="true"><path d="M34 82q4-28 0-43M35 64Q13 65 18 51q14 0 17 13M35 73Q57 70 52 56q-14 2-17 17"/><path d="M34 32C12 42 9 17 29 22C16 3 46 1 41 21C62 10 65 38 43 35C51 55 22 58 27 39Z"/><circle cx="35" cy="30" r="5"/></svg>';
function sync(){document.body.classList.toggle('paper-still',still);const b=$('.paper-motion-toggle');if(b){b.setAttribute('aria-pressed',String(still));b.textContent=still?'小动态：已暂停':'小动态：开启'}document.dispatchEvent(new CustomEvent('paper-motion',{detail:{still}}))}
function whisper(parent,text){parent.querySelector('.paper-whisper')?.remove();const tip=document.createElement('span');tip.className='paper-whisper';tip.textContent=text;parent.append(tip);setTimeout(()=>tip.remove(),3000)}
function doodle(x,y){if(still||Date.now()-lastGesture<170)return;lastGesture=Date.now();const d=document.createElement('span');d.className='paper-doodle';d.textContent=['♪','·','♩','✳'][Math.floor(Math.random()*4)];d.style.left=x+'px';d.style.top=y+'px';document.body.append(d);setTimeout(()=>d.remove(),1550)}
const scene=$('.sketch-garden .scene')||$('.sketch-cow-page .pasture');
if(scene){const b=document.createElement('button');b.type='button';b.className='paper-sprig';b.setAttribute('aria-label','轻轻碰一下草叶');b.title='碰一下，草叶也在听';b.innerHTML=sprig;scene.append(b);b.onclick=e=>{b.classList.remove('waving');void b.offsetWidth;if(!still)b.classList.add('waving');whisper(scene,['风也在旁听。','这一小段，留给草叶。','慢慢来，曲子会继续。'][Math.floor(Math.random()*3)]);doodle(e.clientX,e.clientY)};b.onanimationend=()=>b.classList.remove('waving')}
const content=$('.mix-content')||$('.standalone-mixer main');
if(content){const art=document.createElement('div');art.className='paper-mix-art';art.setAttribute('aria-label','桌上的旋律小摆件');[jar,flower,sprig].forEach((drawing,i)=>{const b=document.createElement('button');b.type='button';b.innerHTML=drawing;b.style.setProperty('--turn',[-5,3,-3][i]+'deg');b.setAttribute('aria-label',['轻碰旋律瓶','轻碰小花','轻碰草叶'][i]);b.onclick=e=>{b.classList.remove('tapped');void b.offsetWidth;if(!still)b.classList.add('tapped');doodle(e.clientX,e.clientY)};b.onanimationend=()=>b.classList.remove('tapped');art.append(b)});const heading=content.querySelector('h1');if(heading)heading.after(art);else content.prepend(art)}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.classList.contains('paper-motion-toggle')||b.closest('.keys,.lesson-keys'))return;if(!b.disabled)doodle(e.clientX,e.clientY)});
// A manual pause is remembered; system reduced-motion always takes priority.
const toggle=document.createElement('button');toggle.type='button';toggle.className='paper-motion-toggle';toggle.onclick=()=>{still=!still;try{localStorage.setItem('paper-still',String(still))}catch{}sync();if(document.querySelector('iframe'))document.querySelector('iframe').contentWindow?.postMessage({type:'paper-motion',still},location.origin)};
toggle.hidden=window.self!==window.top;document.body.append(toggle);sync();
window.addEventListener('message',e=>{if(e.origin!==location.origin||e.data?.type!=='paper-motion')return;still=!!e.data.still||reduced.matches;sync()});
window.addEventListener('storage',e=>{if(e.key==='paper-still'){still=e.newValue==='true'||reduced.matches;sync()}});
reduced.addEventListener('change',()=>{if(reduced.matches)still=true;sync()});
// Cow's existing quiet setting remains the source for its own animated gestures.
document.addEventListener('paper-motion',()=>{if($('.sketch-cow-page')){document.body.classList.toggle('quiet',still||$('#quiet')?.checked)}});
})();
