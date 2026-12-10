(async()=>{const story=document.getElementById('journeyStory');
try{await import('./workshop.js?v=workshop-stage-tabs-1')}catch(error){
 console.error('Workshop startup failed',error);
 document.getElementById('journeyPlay').hidden=true;story.hidden=false;
 story.innerHTML='<section class="story-summary"><h1>小路还没打开，<br>再试一次。</h1><p>本机保存的内容会保留。</p><button id="retryWorkshop" class="story-action" type="button">重新加载</button></section>';
 document.getElementById('retryWorkshop').onclick=()=>location.reload();
}})();