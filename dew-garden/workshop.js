import {stop,beginWorkshopMix} from './mix.js?v=mix-song-choice-1';
const $=id=>document.getElementById(id),KEY='dew-workshop-v2';
const stages=[
 {
  "id": "garden",
  "name": "日常玉盘",
  "url": "./garden/index.html?workshop=1&life=1",
  "purpose": "在日常里留一句旋律",
  "prompt": "先接玉盘，找到喜欢的名曲；再捏珠编出一首 16 小节的小曲，带去给牛弹。",
  "guide": "选一首熟悉小曲，再点手绘场景里的手绘物件。厨房搅汤、楼下踩影子、树荫碰叶子、球场拍球、书架翻页、窗边放飞机、水面点涟漪。捏珠仍是四下碎壳后揉泥；触碰会编成 16 小节，有主题、变化和收尾，整首带去下一段。"
 },
 {
  "id": "pasture",
  "name": "和牛合奏",
  "url": "./garden/cow-piano.html?look=ink&workshop=1&life=1",
  "purpose": "听见自己留下的那一句",
  "prompt": "先试听伴奏，再和牛轮流弹一句。曲目和伴奏会带进调配。",
  "guide": "先试听并选一个伴奏，再让牛先弹名曲、你用自己的小曲接奏；可以跟着琴谱弹，也可以一键接一句。选好的曲目和伴奏会直接带去调配。",
  "question": "这一句，想怎样再调一调？",
  "options": [
   "留一点空白",
   "不用赶节奏",
   "有人回应就好"
  ],
  "next": "最后，把同一段旋律调成自己喜欢的声音。",
  "heading": "同一段小曲，\n可以有自己的口味。",
  "body": "你和牛已经选过伴奏，轮流接过旋律。\n下一段直接从这份合奏开始；音色、和弦、速度和留白都会保留，再比较两种调配。",
  "invite": "两人轮换调配与聆听。旋律相同，听听口味怎样变化。",
  "action": "调配音乐"
 },
 {
  "id": "mix",
  "name": "调配同一首",
  "purpose": "我的偏好，值得被听见",
  "prompt": "选一首想调配的曲子，再用同一首做 A、B 两版。先复述需求，再调音色、速度和轻重，最后盲听比较。",
  "guide": "需求卡会带来日常场景、偏好和刚才的合奏。你也可以另选曲目，两版会使用你选定的同一首。一人调、另一人盲听，再交换。不同的选择不代表谁错了。"
 }
];
const fresh=()=>({version:2,parcel:null,gardenParcel:null,started:false,furthest:0,notes:['','',''],collected:[false,false,false],dailyScene:'',instrument:'',mixStarted:false,result:null});
let state=fresh();try{const value=JSON.parse(sessionStorage.getItem(KEY));if(value?.version===2&&Array.isArray(value.notes)&&Array.isArray(value.collected))state={...state,...value,furthest:Math.max(0,Math.min(2,Number(value.furthest)||0))}}catch{}
let route={kind:'welcome',index:0},retireTimer,storyCleanup=()=>{},lastScene='';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function save(){try{sessionStorage.setItem(KEY,JSON.stringify(state))}catch{}}
function gardenParcel(){
 return state.gardenParcel||state.parcel?.cowOriginal||state.parcel;
}
function updateGardenParcel(parcel){
 const previous=gardenParcel();
 const changed=!previous||['mode','baseId','phase'].some(key=>previous[key]!==parcel[key])
  ||JSON.stringify(previous.gestures||[])!==JSON.stringify(parcel.gestures||[]);
 state.gardenParcel=parcel;
 if(changed||!state.parcel?.rehearsal){
  state.parcel=parcel;
  state.dailyScene=parcel.scene;
  state.notes[2]=parcel.scene;
  state.mixStarted=false;
 }
 save();
}
function cowNextLabel(rehearsal){
 return rehearsal?.step>0?'调配音乐':'下一段：和牛一人一句';
}
function cowBackLabel(rehearsal){
 return rehearsal?.step>0?'回到试伴奏':'回到日常玉盘';
}
function enterCow(){
 state.furthest=Math.max(state.furthest,1);
 save();
 go('play',1);
}
function go(kind,index=0){const hash=kind==='welcome'?'#welcome':kind==='end'?'#takeaway':`#${kind}-${index+1}`;if(location.hash===hash)render();else location.hash=hash}
function pause(){stop();const frame=$('scene').querySelector('iframe');frame?.contentWindow?.postMessage({type:'dew-workshop',action:'pause'},location.origin)}
function retire(){pause();const frame=$('scene').querySelector('iframe');if(frame){clearTimeout(retireTimer);retireTimer=setTimeout(()=>frame.remove(),500)}}
function parse(){const match=location.hash.match(/^#(play|between)-(\d)$/);if(match){let i=Number(match[2])-1;if(i>=0&&i<stages.length&&state.started&&i<=state.furthest)return{kind:match[1],index:i};}if(location.hash==='#takeaway'&&state.started&&state.furthest===stages.length-1)return{kind:'end',index:stages.length-1};return{kind:'welcome',index:0}}
function frame(index){const item=stages[index];$('scene').hidden=index===stages.length-1;$('mix-panel').hidden=index!==stages.length-1;if(index===stages.length-1){$('scene').replaceChildren();if(!state.mixStarted){const scene=state.notes[2]||state.dailyScene||'独处时';const note=state.notes.slice(0,2).filter(Boolean).join('，');beginWorkshopMix({melody:state.parcel,scene,note:note||'想听得舒适一些，先轻轻试。',slow:note.includes('慢')||note.includes('节奏')});state.mixStarted=true;save()}$('workshopBrief').textContent='从前面带来的需求：'+(state.notes.slice(0,2).filter(Boolean).join('，')||'先轻轻试，听听哪种更合适')+'。想放回的场景：'+(state.notes[2]||state.dailyScene||'在需求卡里慢慢写')+'。';return}const existing=$('scene').querySelector('iframe');if(existing?.dataset.stage===item.id)return;const f=document.createElement('iframe');f.dataset.stage=item.id;f.title=item.name;const frameUrl=new URL(item.url,location.href);frameUrl.searchParams.set('v','workshop-stage-tabs-1');f.src=frameUrl.href;f.allow='autoplay';$('scene').replaceChildren(f)}
function collage(index=-1){return '<div class="story-collage"><img class="story-illustration" src="'+DrawnArt.url(index<0?'cover-cow-catching.webp':'story-mixer.webp')+'" alt="">'+'<span class="story-words">'+(index<0?'慢慢接。\n让一颗声音，落进日常。':'日常，\n也有下一句。')+'</span>'+(index>=0?'<button class="story-bead" type="button" aria-label="收好这一颗声音珠">'+DrawnArt.html('pearl')+'</button>':'')+'<span class="story-margin">'+(index<0?'不用每颗都接住。\n留几声喜欢的就好。':'碰一下声音珠，\n带去下一段。')+'</span></div>'}
function setStory(html){storyCleanup();$('journeyStory').innerHTML=html;$('journeyStory').scrollTop=0;$('journeyStory').focus({preventScroll:true})}
const tuneIntroductions={
 moonlight:'低音上方反复流动的三连音，带出安静、连贯的旋律。',
 bach:'从低音到高音依次展开和弦，形成均匀的律动。',
 ode:'旋律大多沿着相邻的音级移动，节奏平稳，容易跟唱。',
 clairDeLune:'柔和的和弦在长短不一的停顿间浮现。',
 mozart:'熟悉的小星星旋律，适合听同一主题如何重复和变化。',
 mozartAdagio:'慢板主题像一段舒展的歌，旋律有宽阔的起伏。',
 blueDanube:'三拍子的圆舞曲，旋律轻轻扬起再落回。',
 traumerei:'舒缓的乐句带着细微的起伏，像轻声哼唱。',
 gymnopedie:'稀疏的低音与和弦托着缓慢的旋律。'
};

const sceneIntroductions={
 kitchen:['炉边摆着勺子和食材，锅里的汤正慢慢冒泡。','沿着锅边拖动勺子，或轻点一下。搅出的声音会留在捏珠小曲里。'],
 downstairs:['楼下的小路有一串脚印，影子斜斜地落在路面上。','轻点脚印走一步，或沿着小路拖动脚印，听几步连在一起的节奏。'],
 shade:['树枝垂在小路上方，叶子之间透进一块块光斑。','轻碰叶尖，或拖着枝条晃一晃，让每一次触碰给小曲添一个音。'],
 court:['球场边线旁放着一颗球，前面留出一块空地。','轻拍手绘球，看它弹起再落下。试试隔一拍再拍，听节奏怎么变。'],
 book:['书架前摊着一本书，翻开的纸页旁还有空白。','点一下书页留一个音。想停一拍时，点「留一小段空白」，把这个停顿也编进去。'],
 window:['窗边有一架折好的纸飞机，窗外留着一片开阔的天空。','轻点纸飞机，或拖着它划过一条路线再松手，把这一声留进小曲。'],
 water:['水面近处有一颗水滴，远处倒映着岸边的轮廓。','点水滴，或在水面物件上拖动，看涟漪一圈圈散开，听触碰留下的音。']
};

function openJourneySetup(){
 const dialog=$('journeySetup');
 const scenes=$('journeySelection');
 const tunes=$('journeyTunes');
 const intro=$('journeyGameIntro');
 const tune=$('setupTune');
 const audio=$('setupTuneAudio');
 let sceneIndex=0;
 const chosenScene=()=>LIFE_MODES[sceneIndex];
 const chosenTune=()=>LIFE_TUNES.find(item=>item.id===tune.value);

 tune.replaceChildren(...LIFE_TUNES.map(item=>new Option(item.name,item.id)));

 function stopPreview(){
  audio.pause();
  audio.removeAttribute('src');
  audio.load();
 }

 function showPage(page,title){
  if(page!==tunes)stopPreview();
  for(const section of [scenes,tunes,intro])section.hidden=section!==page;
  dialog.setAttribute('aria-labelledby',title);
  dialog.scrollTop=0;
  $(title).focus();
 }

 function renderScene(){
  const item=chosenScene();
  const [description,task]=sceneIntroductions[item.id];
  $('setupSceneImage').src=new URL('./catalog-images/'+item.id+'.webp',import.meta.url).href;
  $('setupSceneName').textContent=item.name+' · '+item.title;
  $('setupSceneDescription').textContent=description;
  $('setupSceneTask').textContent=task;
  $('setupScenePage').textContent=(sceneIndex+1)+' / '+LIFE_MODES.length;
  $('setupScenePrev').disabled=sceneIndex===0;
  $('setupSceneNext').disabled=sceneIndex===LIFE_MODES.length-1;
 }

 function changeScene(offset){
  sceneIndex+=offset;
  renderScene();
  const other=offset<0?'setupSceneNext':'setupScenePrev';
  if(sceneIndex===0||sceneIndex===LIFE_MODES.length-1)$(other).focus();
 }

 function renderTune(){
  const item=chosenTune();
  $('setupTuneHint').textContent=tuneIntroductions[item.id];
  audio.src=new URL('./previews/'+item.id+'.mp3',import.meta.url);
 }

 function showTunes(){
  $('setupSelectedScene').textContent='已选场景 · '+chosenScene().name;
  renderTune();
  showPage(tunes,'journeyTunesTitle');
 }

 $('setupScenePrev').onclick=()=>changeScene(-1);
 $('setupSceneNext').onclick=()=>changeScene(1);
 $('setupChooseScene').onclick=showTunes;
 $('setupBack').onclick=showTunes;
 $('setupBackToScenes').onclick=()=>showPage(scenes,'journeySelectionTitle');
 tune.onchange=renderTune;
 dialog.onclose=()=>{if(!dialog.open)stopPreview()};

 tunes.onsubmit=event=>{
  event.preventDefault();
  $('setupSummary').textContent=chosenScene().name+' · '+chosenTune().name;
  showPage(intro,'journeyGameTitle');
 };

 for(const [buttonId,phase] of [['setupCatch','catch'],['setupSqueeze','compose']]){
  $(buttonId).onclick=()=>{
   const selectedScene=chosenScene(),selectedTune=chosenTune();
   state={
    ...fresh(),started:true,selectedAtWelcome:true,dailyScene:selectedScene.name,
    parcel:{
     mode:selectedScene.id,scene:selectedScene.name,name:selectedTune.name,
     baseId:selectedTune.id,theme:selectedTune.name,bpm:selectedTune.bpm,
     notes:lifeCompose(selectedTune.id),gestures:[],composed:true,phase,source:'touch'
    }
   };
   save();
   dialog.close();
   $('scene').replaceChildren();
   go('play',0);
  };
 }
 $('setupOpen').onclick=()=>{
  if(dialog.open)return;
  dialog.showModal();
  renderScene();
  showPage(scenes,'journeySelectionTitle');
 };
 $('setupOpen').click();
}

function welcome(){setStory(`<div class="story-spread"><section class="story-copy"><p class="story-kicker">一条慢慢走的声音小路</p><h1>把注意力，\n借给一点生活。</h1><p>在厨房、楼下、树荫和球场旁，留下一句小曲；\n把同一句弹给牛，再调成自己喜欢的声音。</p><p class="story-invite">日常玉盘 · 和牛合奏 · 调配同一首</p><p class="story-smallprint">这是一次声音探索与交流活动。音量从舒适、轻柔开始，随时能暂停、跳过互动或休息。它不用于诊断或治疗耳鸣。</p><button class="story-action" id="setupOpen">选择场景和曲目</button>${state.started?'<button class="story-secondary" id="resumeJourney">回到上次走到的地方</button>':''}<button class="facilitator-link" id="facilitator">主持人：看看这条小路怎么带</button></section>${collage()}</div>`);openJourneySetup();if($('resumeJourney'))$('resumeJourney').onclick=()=>go('play',state.furthest);$('facilitator').onclick=facilitator}
function between(index){if(index===stages.length-1){ending();return}const item=stages[index];setStory(`<div class="story-spread"><section class="story-copy"><p class="story-kicker">${esc(item.next)}</p><h1>${esc(item.heading)}</h1><p>${esc(item.body)}</p><p class="story-invite">${state.parcel?esc(state.parcel.name)+'：'+state.parcel.notes.slice(0,8).map(n=>n.midi===null?'·':({60:'1',62:'2',64:'3',65:'4',67:'5',69:'6',71:'7',72:'1̇'}[n.midi]||'♪')).join(' ')+' … · '+(state.parcel.cowOriginal?'4 小节':'16 小节')+' / '+state.parcel.notes.length+' 音':'这一小句，等你慢慢留下。'}</p><p class="story-choice-label">${esc(item.question)} · 可以不选</p><div class="story-options">${item.options.map((text,i)=>`<button type="button" data-option="${i}" aria-pressed="${state.notes[index]===text}">${esc(text)}</button>`).join('')}</div><p class="story-note-status" id="noteStatus">${state.notes[index]?'已留住：'+esc(state.notes[index]):'不急着总结，留白也可以。'}</p><p class="story-invite">${esc(item.invite)}</p>${index===1&&state.parcel?.rehearsal?'<p class="story-invite">从牛旁带来的：'+esc(lifeCowBrief(state.parcel))+'</p>':''}<button class="story-action" id="continueJourney">${esc(item.action)}</button><br><button class="story-secondary" id="backToGame">再留在刚才一会儿</button></section>${collage(index)}</div>`);document.querySelectorAll('[data-option]').forEach(b=>b.onclick=()=>{const chosen=item.options[+b.dataset.option];state.notes[index]=state.notes[index]===chosen?'':chosen;save();document.querySelectorAll('[data-option]').forEach(p=>p.setAttribute('aria-pressed',String(item.options[+p.dataset.option]===state.notes[index])));$('noteStatus').textContent=state.notes[index]?'已留住：'+state.notes[index]:'不急着总结，留白也可以。'});$('continueJourney').onclick=()=>{state.furthest=Math.max(state.furthest,index+1);save();go('play',index+1)};$('backToGame').onclick=()=>go('play',index);wireBead(index)}
function wireBead(index){const bead=document.querySelector('.story-bead'),collage=bead.parentElement;let active=null,moved=false;if(state.collected[index])bead.classList.add('collected');function collect(){state.collected[index]=true;save();bead.classList.remove('dragging');bead.classList.add('collected');bead.setAttribute('aria-label','这颗声音珠已收好');$('noteStatus').textContent='收好这一声。不用装满，继续走就好。'}bead.onclick=()=>{if(!moved)collect();moved=false};bead.onpointerdown=e=>{const r=bead.getBoundingClientRect();active={id:e.pointerId,x:e.clientX,y:e.clientY};moved=false;bead.setPointerCapture(e.pointerId)};bead.onpointermove=e=>{if(!active)return;if(Math.hypot(e.clientX-active.x,e.clientY-active.y)<5)return;moved=true;const b=collage.getBoundingClientRect();bead.classList.add('dragging');bead.style.left=(e.clientX-b.left-20)+'px';bead.style.top=(e.clientY-b.top-20)+'px'};bead.onpointerup=e=>{if(!active)return;active=null;const b=collage.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;if(moved&&x>.34&&x<.72&&y>.38&&y<.88)collect();else{bead.classList.remove('dragging');bead.style.left='';bead.style.top=''}};bead.onpointercancel=()=>{active=null;bead.classList.remove('dragging');bead.style.left='';bead.style.top=''};storyCleanup=()=>{bead.onpointermove=null}}
function recipe(){if(!state.result)return '这次没有留下调配结果。想再听时，可以回到调配环节慢慢试。';const r=state.result,v=['钢琴','长笛','竖琴','弦乐'][r.mix.voice]||'钢琴';return `${r.track} · ${v} · ${r.mix.bpm} BPM · ${r.mix.meter}/4 拍 · 重拍 ${r.mix.accent}% · 旋律音量 ${r.mix.melody??70}% · 和弦音色 ${["钢琴","长笛","竖琴","弦乐"][r.mix.chordVoice??0]} · ${r.mix.pattern===1?"流动的分解和弦":"铺开的长和弦"} · 和弦音量 ${r.mix.chords??48}% · 低音音量 ${r.mix.bass}%`}
function ending(){setStory(`<section class="story-summary"><p class="story-kicker">不必带走所有声音，带走一点自己的偏好就好。</p><h1>这一杯，\n有一点自己的味道。</h1><div class="summary-paper"><h2><span class="note-mark">♪</span>我的声音小纸条</h2><p>我想保留：${esc(state.notes.slice(0,2).filter(Boolean).join('，')||'留一点空白，之后再慢慢发现。')}</p><p>我想放回的日常：${esc(state.notes[2]||state.dailyScene||'还没决定，也很好。')}</p><p class="recipe">${esc(recipe())}</p>${state.parcel?.rehearsal?'<p class="recipe">和牛一起带来的：'+esc(lifeCowBrief(state.parcel))+' · 牛一句，我一句</p>':''}${state.parcel?'<p class="recipe">从生活里带来的音：'+state.parcel.notes.map(n=>n.midi===null?'·':({60:'1',62:'2',64:'3',65:'4',67:'5',69:'6',71:'7',72:'1̇'}[n.midi]||'♪')).join(' ')+'</p>':''}<p class="story-smallprint">这是一张本次体验的偏好记录，不是耳鸣改善或听力测试结果。偏好保存在本机，不会上传。</p></div><p>愿意的话，和身边的人说一句：<br>「我想在 ______ 的时候，听到 ______ 一点的声音。」</p><div class="summary-actions"><button id="downloadNote" class="story-action">带走这张小纸条</button><button id="returnMix" class="story-secondary">再调一小会儿</button><button id="startAgain" class="story-secondary">再走一遍小路</button></div><button class="facilitator-link" id="facilitator">主持人：看看收尾讨论</button><p id="downloadStatus" role="status" class="story-smallprint"></p></section>`);$('downloadNote').onclick=()=>{const text=['我的声音小纸条','我想保留：'+(state.notes.slice(0,2).filter(Boolean).join('，')||'留一点空白'),'想放回的日常：'+(state.notes[2]||state.dailyScene||'还没决定'),recipe(),state.parcel?'名曲底曲：'+state.parcel.theme:'',state.parcel?'小曲简谱：'+state.parcel.notes.map(n=>n.midi===null?'·':({60:'1',62:'2',64:'3',65:'4',67:'5',69:'6',71:'7',72:'1̇'}[n.midi]||'♪')).join(' '):'',state.parcel?'每音拍数：'+state.parcel.notes.map(n=>n.beats).join(' '):'','这是一张声音偏好记录，不是耳鸣改善或听力测试结果。'].join('\n');const localized=window.DewLanguage?.current==='en'?window.DewLanguage.translate(text):text;const url=URL.createObjectURL(new Blob([localized],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='我的声音小纸条.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);$('downloadStatus').textContent='小纸条已交给浏览器下载。'};$('returnMix').onclick=()=>go('play',stages.length-1);$('startAgain').onclick=()=>go('welcome');$('facilitator').onclick=facilitator}
function facilitator(){$('guideContent').innerHTML=`<h2>同一句小曲，走过三段体验。</h2><p>建议 20–30 分钟，可由主持人按现场状态缩短或延长。没有强制停留时间，两人搭档或独自体验都可以。</p><ol><li><b>日常玉盘 · 从具体生活生成小曲（约 5–8 分钟）</b><br>让参与者试着捏一下，也试试停手。问：「刚才哪一下，你愿意多留一会儿？」</li><li><b>和牛合奏 · 试伴奏与轮流接奏（约 4–6 分钟）</b><br>先选伴奏，再让牛先来、参与者接一句。可以一键接奏，也可以直接去调配，不必弹完四轮。问：「哪种陪伴方式，你想带到下一段？」</li><li><b>调配 · 偏好协商（约 6–8 分钟）</b><br>两版保留同一段实际旋律。两人轮换调配者与聆听者，先复述需求；盲听后讨论差异，不判断谁对。最后把偏好写成一句话。</li></ol><p>观察的是能否自在停手、说出偏好、听见彼此的不同。不要把互动次数、弹对多少或自述变化当作疗效。</p><p>声音保持个人舒适水平，随时能暂停或选择无声参与。这是声音探索与交流活动，不替代专业诊疗。</p><p>设计边界参考：<a href="https://www.nidcd.nih.gov/health/tinnitus" target="_blank" rel="noopener">NIDCD 耳鸣说明</a>、<a href="https://www.healthquality.va.gov/guidelines/CD/tinnitus/" target="_blank" rel="noopener">VA/DoD 耳鸣指南</a>。这些资料不能证明本游戏具有治疗效果。</p>`;$('guideDialog').showModal()}
function render(){
 if(location.hash==='#between-1'&&state.started){
  state.furthest=Math.max(state.furthest,1);
  save();
  history.replaceState(history.state,'','#play-2');
 }
 if($('journeySetup').open)$('journeySetup').close();route=parse();storyCleanup();storyCleanup=()=>{};const playing=route.kind==='play';$('journeyStory').hidden=playing;$('journeyPlay').hidden=!playing;document.querySelectorAll('#journeySteps li').forEach((li,i)=>{const control=li.querySelector('button')||li;if(control!==li)control.disabled=!state.started;li.classList.toggle('passed',state.started&&i<route.index);if(state.started&&i===route.index&&route.kind!=='welcome')control.setAttribute('aria-current','step');else control.removeAttribute('aria-current')});document.title=playing?stages[route.index].name+' · 露间工作坊':'露间 · 一条慢慢走的声音小路';if(!playing){retire();if(route.kind==='welcome')welcome();else if(route.kind==='end')ending();else between(route.index)}else{clearTimeout(retireTimer);$('journeyPrompt').textContent=route.index===0&&state.selectedAtWelcome?'在选好的场景里玩一小段，把曲子带去和牛合奏。':stages[route.index].prompt;$('journeyBack').textContent=route.index===0?'回到出发页':route.index===1?cowBackLabel(state.parcel?.rehearsal):'回看上一段';$('journeyNext').textContent=route.index===stages.length-1?'收好自己的声音小纸条':(route.index===0?'试玩下一个小游戏':(cowNextLabel(state.parcel?.rehearsal)));frame(route.index)}$('journeyStatus').textContent=playing?'现在来到'+stages[route.index].name:'给这一段留一点空白。'}
$('journeyGardenTab').onclick=()=>{if(route.kind!=='play'||route.index!==0)go('play',0)};
$('journeyCowTab').onclick=()=>{if(route.kind!=='play'||route.index!==1)enterCow()};
$('journeyNext').onclick=()=>{
 if(route.index===0){
  enterCow();
  return;
 }
 if(route.index===1){
  $('scene').querySelector('iframe')?.contentWindow?.postMessage({type:'dew-workshop',action:'cow-next'},location.origin);
  return;
 }
 go('end');
};
$('journeyBack').onclick=()=>{
 if(route.index===1&&(state.parcel?.rehearsal?.step||0)>0){
  $('scene').querySelector('iframe')?.contentWindow?.postMessage({type:'dew-workshop',action:'cow-back'},location.origin);
  return;
 }
 if(route.index===0)go('welcome');
 else if(route.index===1)go('play',0);
 else go('between',route.index-1);
};
$('journeyRest').onclick=()=>{pause();$('restDialog').showModal()};$('restReturn').onclick=()=>$('restDialog').close();$('journeyGuide').onclick=()=>{$('guideContent').innerHTML=`<p class="story-kicker">${esc(stages[route.index].purpose)}</p><h2>${esc(stages[route.index].name)}</h2><p>${esc(stages[route.index].guide)}</p><p>想停就停，没有完成门槛。</p>`;$('guideDialog').showModal()};$('guideClose').onclick=()=>$('guideDialog').close();
window.addEventListener('hashchange',render);window.addEventListener('pagehide',pause);window.addEventListener('message',e=>{const f=$('scene').querySelector('iframe');if(e.origin!==location.origin||e.source!==f?.contentWindow||e.data?.type!=='dew-workshop')return;if(e.data.event==='ready'){if(route.index===1&&state.parcel&&!state.parcel.rehearsal){const preferences=state.notes.slice(0,2).join('，');state.parcel.rehearsal=lifeRehearsal({soft:preferences.includes('轻'),slow:preferences.includes('慢'),space:preferences.includes('空白')});save()}f.contentWindow.postMessage({type:'dew-workshop',action:'parcel',value:route.index===0?gardenParcel():state.parcel},location.origin)}if((e.data.event==='cow-progress'||e.data.event==='cow-done')&&route.index===1&&lifeValidate(e.data.value)){
 const p=e.data.value;p.rehearsal=lifeRehearsal(p.rehearsal);state.parcel=p;state.dailyScene=p.scene;state.notes[2]=p.scene;state.mixStarted=false;save();$('journeyNext').textContent=cowNextLabel(p.rehearsal);$('journeyBack').textContent=cowBackLabel(p.rehearsal);
 if(e.data.event==='cow-done'&&p.rehearsal.ready)go('between',1);
 }if(e.data.event==='parcel'&&route.kind==='play'&&route.index===0){const p=e.data.value;if(p&&typeof p.mode==='string'&&['kitchen','downstairs','shade','court','book','window','water'].includes(p.mode)&&Array.isArray(p.notes)&&p.notes.length>0&&p.notes.length<=128&&p.notes.every(n=>(n.midi===null||Number.isInteger(n.midi)&&n.midi>=60&&n.midi<=72)&&Number.isFinite(n.beats)&&n.beats>=.5&&n.beats<=2)){updateGardenParcel(p)}}if(e.data.event==='daily-scene'&&['树荫下','厨房里','球场旁','楼下','书架间','窗边','水面上'].includes(e.data.value)){state.dailyScene=e.data.value;save()}if(e.data.event==='instrument'&&['piano','violin'].includes(e.data.value)){state.instrument=e.data.value;save()}});document.addEventListener('workshop:mix-result',e=>{state.result=e.detail;save();$('journeyFootnote').textContent='两版已揭晓，想聊一聊或收好小纸条都可以。'});
render();
