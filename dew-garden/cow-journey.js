(()=>{'use strict';
if(new URLSearchParams(location.search).get('life')!=='1'||!document.getElementById('pasture'))return;
window.cowWorkshopJourney=true;
const q=id=>document.getElementById(id),bar=document.querySelector('.life-toolbar');
const legacy=document.createElement('div');legacy.hidden=true;legacy.className='cow-legacy-labels';while(bar.firstChild)legacy.append(bar.firstChild);bar.append(legacy);q('lessonSong').disabled=true;
let parcel,state=lifeRehearsal(),generation=0,phraseTimer,handles=new Set(),turn='idle',active=false,internalStart=false;
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const titles=['① 陪我试伴奏','② 和牛一人一句','③ 弹一段今天的心情'];
document.body.classList.add('cow-journey');
bar.classList.add('cow-journey-bar');
q('play').textContent='♫ 听这一段';q('play').onclick=()=>playing?setPlaying(false):audition();
const originalPlaying=setPlaying;
setPlaying=async want=>{if(!want){cancelAudio();turn='idle';CowFeedback.notify('pause',true);render()}await originalPlaying(want)};
function emit(event='cow-progress'){if(!parcel)return;parcel.rehearsal={...state};parent.postMessage({type:'dew-workshop',event,value:parcel},location.origin)}
function cancelAudio(keepLesson=false){generation++;CowFeedback.clearWait();clearTimeout(phraseTimer);for(const h of handles){try{h.release?.();h.stop?.()}catch{}}handles.clear();if(typeof stopNotes==='function')stopNotes();active=false;if(keepLesson!==true)document.dispatchEvent(new Event('workshop:lesson-stop'))}
function voice(midi,at,duration,level,kind='piano'){
 if(midi===null)return;for(const n of (Array.isArray(midi)?midi:[midi])){
 const h=window.DewSamples?.play(ac,kind,n,at,duration,pianoBus,level/Math.sqrt(Array.isArray(midi)?midi.length:1));
 if(h)handles.add(h);else note(n,at,duration,level/Math.sqrt(Array.isArray(midi)?midi.length:1));
 }
}
function accompaniment(event,at,beat){const mix=lifeCowSettings({...parcel,rehearsal:state}),kind=mix.chordVoice===3?'violin':'piano';for(const n of lifeCowAccompaniment(event,beat,mix.pattern))voice(n.midi,at+n.offset,n.duration,(n.bass?.12*mix.bass/65:.32*mix.chords/100)*n.level,kind)}
async function playScore(sequence,{onEnd,highlight=false}={}){
 cancelAudio();const token=generation;internalStart=true;try{if(!playing)await setPlaying(true);else await ac.resume()}finally{internalStart=false}
 if(token!==generation||!playing)return;active=true;render();const beat=60/lifeCowSettings({...parcel,rehearsal:state}).bpm;let index=0;
 function tick(){if(token!==generation||!playing)return;if(index>=sequence.length){active=false;onEnd?.();return}const n=sequence[index],at=ac.currentTime+.02;
 accompaniment(n,at,beat);if(n.midi!==null)voice(n.midi,at,n.beats*beat*.92,(turn==='preview'?.065:turn==='cow'?.12:.17)*(state.soft?.75:1));
 if(highlight)document.dispatchEvent(new CustomEvent('workshop:lesson-position',{detail:{cursor:index}}));
 index++;phraseTimer=setTimeout(tick,n.beats*beat*1000)
 }tick();
}
function bindLesson(notes=parcel.notes){document.dispatchEvent(new CustomEvent('workshop:melody',{detail:{...parcel,bpm:lifeCowSettings({...parcel,rehearsal:state}).bpm,notes}}))}
function chooseSong(id){
 const original=parcel.cowOriginal||parcel;
 const tune=LIFE_TUNES.find(item=>item.id===id);
 cancelAudio();
 turn='idle';
 state.round=0;
 state.ready=false;
 if(tune){
  const notes=lifeCatchBars(tune).flatMap(([bass,pitches],bar)=>pitches.map((pitch,index)=>{
   let midi=Array.isArray(pitch)?Math.max(...pitch):pitch;
   if(midi!==null){
    while(midi<60)midi+=12;
    while(midi>72)midi-=12;
   }
   return {midi,beats:tune.step,bar:bar+1,...(index===0?{
    bass,chord:lifeHarmonyFor(tune.id,bass),harmonyBeats:pitches.length*tune.step
   }:{})};
  }));
  parcel={...parcel,cowOriginal:original,name:tune.name,theme:tune.name,baseId:tune.id,bpm:tune.bpm,notes};
 }else{
  parcel={...original,mode:parcel.mode,scene:parcel.scene};
 }
 bindLesson(state.step===1?lifeCowReply(parcel,0):parcel.notes);
 emit();
 render();
 q('cowSong').focus();
}

function render(){if(!parcel)return;const step=state.step;window.workshopPianoGain=state.soft?.75:1;const bpm=lifeCowSettings({...parcel,rehearsal:state}).bpm;q('lessonTempo').value=bpm;q('lessonTempoOut').textContent=bpm+' 拍 / 分';
 const heads=titles.map((text,i)=>`<li ${i===step?'aria-current="step"':''}>${text}</li>`).join('');
 const songSelect=`<label>曲目 <select id="cowSong"><option value="">日常玉盘的小曲</option>${LIFE_TUNES.map(item=>`<option value="${item.id}" ${parcel.cowOriginal&&item.id===parcel.baseId?'selected':''}>${escape(item.name)}</option>`).join('')}</select></label>`;
 let body='';
 if(step===0)body=`<p>选一首想弹的曲子，再试试伴奏。</p><p class="cow-compare-hint">先单独听一小节伴奏，再轻轻加入旋律。分解：逐颗短弹；长和弦：同时铺开。</p><div class="cow-actions">${songSelect}<button data-pattern="1" aria-pressed="${state.pattern===1}">流动的分解和弦 · 逐颗短弹</button><button data-pattern="0" aria-pressed="${state.pattern===0}">铺开的长和弦 · 同时延续</button><label>伴奏音色 <select id="cowChordVoice"><option value="0" ${state.chordVoice===0?'selected':''}>钢琴</option><option value="3" ${state.chordVoice===3?'selected':''}>弦乐</option></select></label><button id="cowListen" class="cow-primary">${active&&turn==='preview'?'Ⅱ 暂停试听':'▶ 试听这个伴奏'}</button></div>`;
 if(step===1)body=`<p class="cow-task" id="cowTurn" role="status">${turn==='cow'?'牛在弹。听完这一句，会自动开始跟弹。':turn==='you'?(active?'正在帮你弹这一句。':'轮到你：按下方亮起的琴键，谱子会等你。'):state.round===4?'四句都接好啦。点右下角，去弹今天的心情。':'先点「牛先弹」，下一句会自动进入跟弹。'}</p><div class="cow-actions">${songSelect}<span class="cow-round">第 ${Math.min(4,state.round+1)} / 4 轮</span>${turn==='you'?'<span class="cow-key-cue">↓ 跟着下方亮起的琴键弹</span>':`<button id="cowCall" class="cow-primary" ${turn==='cow'?'disabled':''}>${turn==='cow'?'♪ 牛在弹…':state.round===4?'再合奏一遍':'▶ 牛先弹 → 我来跟弹'}</button>`}<details class="cow-help"><summary>想直接弹，或需要帮忙？</summary>${turn==='you'?'<button id="cowReply">从这一句重新跟弹</button>':'<button id="cowDirect">接一句，直接跟弹</button>'}<button id="cowAuto" ${turn==='cow'||state.round===4||active?'disabled':''}>帮我弹这一句</button></details></div>`;

 if(step===2)body=`<p>把刚才的合奏，放回今天想待的地方。</p><div class="cow-actions">${songSelect}<label>今天的场景 <select id="cowScene">${LIFE_MODES.map(m=>`<option value="${m.id}" ${parcel.mode===m.id?'selected':''}>${escape(m.name)}</option>`).join('')}</select></label><button data-mood="soft" aria-pressed="${state.soft}">轻一点</button><button data-mood="slow" aria-pressed="${state.slow}">慢一点</button><button data-mood="space" aria-pressed="${state.space}">多留一点空白</button><button id="cowListen" class="cow-primary">${active&&turn==='preview'?'Ⅱ 暂停试听':'▶ 试听今天这一版'}</button></div>`;
 bar.innerHTML=`<ol class="cow-substeps" aria-label="和牛合奏的三小段">${heads}</ol>${body}<div class="cow-carry"><button id="cowChat" type="button">听听牛怎么说</button><span id="cowCarry">${escape(lifeCowBrief({...parcel,rehearsal:state}))}</span><button id="cowPrevious" hidden>← 上一小段</button><button id="cowNext" hidden>${step===0?'带着伴奏，轮流弹一句 →':step===1?'把合奏放回今天 →':'把合奏和心情带去调配 →'}</button></div>`;
 bar.append(legacy);
 q('cowSong').onchange=event=>chooseSong(event.target.value);
 bar.querySelectorAll('[data-pattern]').forEach(b=>b.onclick=()=>{state.pattern=+b.dataset.pattern;emit();render();audition()});
 bar.querySelectorAll('[data-mood]').forEach(b=>b.onclick=()=>{state[b.dataset.mood]=!state[b.dataset.mood];emit();render();audition()});
 if(q('cowChordVoice'))q('cowChordVoice').onchange=()=>{state.chordVoice=+q('cowChordVoice').value;emit();audition();q('cowCarry').textContent=lifeCowBrief({...parcel,rehearsal:state})};
 if(q('cowScene'))q('cowScene').onchange=()=>{parcel.mode=q('cowScene').value;parcel.scene=LIFE_MODES.find(m=>m.id===parcel.mode).name;document.dispatchEvent(new CustomEvent('cow:scene',{detail:{mode:parcel.mode}}));emit();CowFeedback.notify(parcel.mode,true)};
 document.body.dataset.cowStep=step;q('lessonHint').textContent=['① 点上面试听伴奏，选好后点右下角进入下一步。',turn==='you'?'按下方亮起的琴键，或按键盘上对应的字母。':'② 牛弹完会自动跟弹。想停就停，不限时。','③ 选场景和心情，听满意后点右下角带去调配。'][step];if(q('cowListen'))q('cowListen').onclick=()=>active?setPlaying(false):audition();
 if(q('cowCall'))q('cowCall').onclick=startCall;
 if(q('cowReply'))q('cowReply').onclick=beginFollow;if(q('cowDirect'))q('cowDirect').onclick=beginFollow;if(q('cowAuto'))q('cowAuto').onclick=reply;
 q('cowNext').onclick=advance;q('cowPrevious').onclick=()=>changeStep(step-1);
}
function audition(){if(!parcel)return;if(state.step===1){startCall();return}turn='preview';CowFeedback.notify(state.step===0?(state.pattern?'arp':'sustained'):parcel.mode,true);const score=state.step===0?parcel.notes.slice(0,16):lifeCowSequence({...parcel,rehearsal:state}).slice(0,lifeCowCall(parcel,0).length+17);if(state.step===0){const harmony=score.find(n=>n.chord)||lifeCowCall(parcel,0)[0];score.unshift({midi:null,beats:4,chord:harmony.chord,bass:harmony.bass,harmonyBeats:4})}playScore(score,{onEnd:()=>{turn='idle';render()}})}
function beginFollow(){if(!parcel||state.round>=4)return;cancelAudio();turn='you';bindLesson(lifeCowReply(parcel,state.round));document.dispatchEvent(new Event('workshop:follow'));CowFeedback.notify('follow',true);CowFeedback.wait()}
function startCall(){if(state.round>=4)state.round=0;turn='cow';bindLesson(lifeCowReply(parcel,state.round));render();CowFeedback.notify('call',true);playScore(lifeCowCall(parcel,state.round),{onEnd:beginFollow})}
function reply(){if(turn==='cow'||state.round>=4)return;turn='you';bindLesson(lifeCowReply(parcel,state.round));playScore(lifeCowReply(parcel,state.round),{highlight:true,onEnd:finishReply})}
function finishReply(keepLastNote=false){CowFeedback.clearWait();if(state.step!==1||turn!=='you')return;if(keepLastNote){generation++;clearTimeout(phraseTimer);active=false}else cancelAudio();state.round=Math.min(4,state.round+1);turn='idle';emit();render();CowFeedback.notify(state.round===4?'complete':'round',true)}
function changeStep(step){cancelAudio();turn='idle';state.step=Math.max(0,Math.min(2,step));emit();bindLesson(state.step===1?lifeCowReply(parcel,Math.min(3,state.round)):parcel.notes);render();speak(['先给你的小曲找伴奏。<br>选你喜欢的就好。','一人一句。<br>我先来，你慢慢接。','今天的声音，<br>你来决定。'][state.step])}
function advance(){if(!parcel)return;if(state.step<2)changeStep(state.step+1);else{cancelAudio();state.ready=true;emit('cow-done')}}
window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent||e.data?.type!=='dew-workshop')return;
 if(e.data.action==='parcel'&&lifeValidate(e.data.value)){cancelAudio();parcel=JSON.parse(JSON.stringify(e.data.value));state=lifeRehearsal(parcel.rehearsal);turn='idle';bindLesson(state.step===1?lifeCowReply(parcel,Math.min(3,state.round)):parcel.notes);render();emit();}
 if(e.data.action==='cow-next')advance();if(e.data.action==='cow-back'&&state.step>0)changeStep(state.step-1);
});
document.addEventListener('workshop:lesson-start',()=>{if(!parcel)return;cancelAudio(true);if(state.step===1){turn='you';render()}});
let playedSinceReply=0;
document.addEventListener('workshop:lesson-note',e=>{if(parcel&&!active){CowFeedback.clearWait();if(e.detail.following&&e.detail.midi!==e.detail.expected)CowFeedback.notify('explore');else if(++playedSinceReply%4===0)CowFeedback.notify('progress');if(e.detail.following)CowFeedback.wait()}if(!parcel||active||!e.detail.following||e.detail.midi!==e.detail.expected)return;const notes=state.step===1?lifeCowReply(parcel,Math.min(3,state.round)):parcel.notes,n=notes[e.detail.cursor];if(n?.chord){for(const h of handles)h.release?.();handles.clear();turn='you';accompaniment(n,ac.currentTime+.015,60/lifeCowSettings({...parcel,rehearsal:state}).bpm)}});
document.addEventListener('workshop:lesson-complete',()=>{if(state.step===1){turn='you';finishReply(true)}});
window.addEventListener('pagehide',cancelAudio);
})();
