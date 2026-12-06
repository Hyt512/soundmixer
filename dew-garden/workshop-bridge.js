(()=>{'use strict';if(window.parent===window)return;
const send=(type,detail={})=>parent.postMessage({type:'dew-workshop',event:type,...detail},location.origin);
if(new URLSearchParams(location.search).get('workshop')==='1')document.querySelectorAll('button').forEach(b=>{if(b.textContent.trim()==='日常共奏')b.hidden=true});
window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent||e.data?.type!=='dew-workshop'||e.data.action!=='pause')return;if(typeof setPlaying==='function')setPlaying(false);else{const b=document.getElementById('dailyPlay');if(b?.getAttribute('aria-pressed')==='true')b.click()}});
// Only explicit preferences and a scene label cross into the parent. No recordings.
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.instrument)send('instrument',{value:b.dataset.instrument});if(b.id==='feed')send('cow',{value:'feed'});if(b.id==='say')send('cow',{value:'reply'})});
document.addEventListener('workshop:daily-scene',e=>send('daily-scene',{value:e.detail.name}));send('ready');
})();
