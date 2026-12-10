const tunes = [
  ["月光奏鸣曲", [56,61,64,56,61,64,56,61,64,56,61,64,56,61,64,56,61,64,57,61,64,57,61,64,57,62,66,57,62,66,56,60,66,56,61,64,56,61,63,54,60,63], [37,35,33,32], 3],
  ["欢乐颂", [64,64,65,67,67,65,64,62,60,60,62,64,64,62,62,null,64,64,65,67,67,65,64,62,60,60,62,64,62,60,60,null], [48,43,48,43,48,43,48,48], 1],
  ["小星星", [60,60,67,67,69,69,67,null,65,65,64,64,62,62,60,null,67,67,65,65,64,64,62,null,67,67,65,65,64,64,62,null], [48,53,53,48,48,43,48,43], 1],
];
const voices = [["钢琴","triangle",.21],["长笛","sine",.36],["竖琴","triangle",.14],["弦乐","sine",.46]];
const fields = [["bpm","速度",40,120," BPM"],["accent","重拍力度",0,60,"%"],["bass","低音比例",0,65,"%"]];
const starting = () => ({step:"request",track:0,scene:"睡前放松",note:"",
  mixes:[{voice:0,bpm:60,meter:4,accent:20,bass:35},{voice:2,bpm:60,meter:4,accent:20,bass:35}]});
const key = "dew-garden-mixer";
let stored;
try { stored = JSON.parse(localStorage.getItem(key)); } catch {}
const savedRound=stored?.round;
let round=savedRound&&typeof savedRound==='object'&&!Array.isArray(savedRound)?{...starting(),...savedRound}:starting();
if(!['request','mix','listen','result'].includes(round.step))round.step='request';
round.scene=typeof round.scene==='string'?round.scene.slice(0,80):'睡前放松';
round.note=typeof round.note==='string'?round.note.slice(0,160):'';
const savedMixes=Array.isArray(round.mixes)?round.mixes:[];
round.mixes=starting().mixes.map((defaults,i)=>({...defaults,...(savedMixes[i]&&typeof savedMixes[i]==='object'?savedMixes[i]:{})}));
if(!Array.isArray(round.order)||round.order.length!==2||!round.order.includes(0)||!round.order.includes(1)){round.order=[0,1];if(round.step==='listen'||round.step==='result')round.step='mix'}
round.preferred=round.preferred===1?1:0;round.chosen=round.chosen===1?1:0;
const layerDefaults=(mix,i)=>({melody:70,chords:48,chordVoice:i?3:0,pattern:i?0:1,...mix});
round.mixes=round.mixes.map(layerDefaults);
function registerLifeMelody(p) {
  if(!p||typeof p.name!=='string'||!Array.isArray(p.notes)||!p.notes.length||p.notes.length>128||!p.notes.every(n=>(n.midi===null||Number.isInteger(n.midi)&&n.midi>=60&&n.midi<=72)&&Number.isFinite(n.beats)&&n.beats>=.25&&n.beats<=2))return false;
  const sequence=p.rehearsal?.ready?window.lifeCowSequence(p):window.lifeSequence(p);tunes[3]=[p.name.slice(0,140),sequence.map(n=>n.midi),window.lifeBase(p).bars.map(b=>b[0]),1,sequence.map(n=>n.beats),sequence];return true;
}
if(round.workshopMelody){try{if(registerLifeMelody(round.workshopMelody))round.track=3}catch{round.track=0;round.step='request'}}
if(!tunes[round.track])round=starting();
const history=Array.isArray(stored?.history)?stored.history.filter(item=>item&&typeof item==='object').slice(0,100):[];
const historyTitle=item=>typeof item.title==='string'?item.title:(tunes[item.track]?.[0]||'之前的自定义小曲');
const stage = document.querySelector("#stage");
const phase = document.querySelector("#step");
let context, timer, playing, master, layerBuses;
let volume = 30;
// A new workshop brings a short listening brief into the existing A/B activity.
export function beginWorkshopMix(brief = {}) {
  stop(); round = starting();round.mixes=round.mixes.map(layerDefaults);
  if(registerLifeMelody(brief.melody)){round.track=3;round.workshopMelody=JSON.parse(JSON.stringify(brief.melody));round.mixes.forEach(mix=>{mix.bpm=Math.max(40,Math.min(120,brief.melody.bpm||60))});}
  if (typeof brief.scene === 'string' && brief.scene.trim()) round.scene = brief.scene.slice(0,80);
  if (typeof brief.note === 'string') round.note = brief.note.slice(0,160);
  if (brief.slow) round.mixes.forEach(mix => { mix.bpm = 52; });
  if(brief.melody?.rehearsal){const settings=window.lifeCowSettings(brief.melody);round.mixes.forEach(mix=>Object.assign(mix,settings));round.note=[round.note,window.lifeCowBrief(brief.melody)].filter(Boolean).join(' · ');}
  save(); render();
}
const notes = new Set();
const escape = value => String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[char]);
const option = (label,value,current) => `<option value="${value}" ${String(value)===String(current)?"selected":""}>${label}</option>`;
const button = (text, attrs = "") => `<button ${attrs}>${text}</button>`;
function save() {
  try { localStorage.setItem(key, JSON.stringify({round,history})); } catch {}
}
function step(next) {
  round.step = next;
  save();
  render();
}
export function stop() {
  clearTimeout(timer);
  for (const note of notes) note.stop();
  notes.clear();
  playing = undefined;
  for (const control of stage.querySelectorAll("[data-play]")) control.setAttribute("aria-pressed","false");
}
function tone(midi, voice, level, duration, layer="melody", delay=0) {
  if (midi === null || level === 0) return;
  if(Array.isArray(midi)){midi.forEach(n=>tone(n,voice,level/Math.sqrt(midi.length),duration,layer,delay));return;}
  const now = context.currentTime+delay;const bus=layerBuses?.[layer]||master;
  const sampled=window.DewSamples?.play(context,["piano","flute","harp","violin"][voice],midi,now,duration,bus,level);if(sampled){notes.add(sampled);sampled.source.addEventListener("ended",()=>notes.delete(sampled));return;}
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  oscillator.type = voices[voice][1];
  oscillator.frequency.value = 440 * 2 ** ((midi-69)/12);
  envelope.gain.setValueAtTime(.0001,now);
  envelope.gain.exponentialRampToValueAtTime(level,now + (voice === 3 ? .07 : .009));
  envelope.gain.exponentialRampToValueAtTime(.0001,now + Math.max(.09,duration));
  oscillator.connect(envelope).connect(bus);
  notes.add(oscillator);
  oscillator.onended = () => { notes.delete(oscillator); oscillator.disconnect(); envelope.disconnect(); };
  oscillator.start(now);
  oscillator.stop(now + Math.max(.09,duration));
}
async function play(control) {
  const index = Number(control.dataset.play);
  const wasPlaying = playing === index;
  stop();
  if (wasPlaying) return;
  if (!context) {
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = volume / 100;
    const limiter=context.createDynamicsCompressor();limiter.threshold.value=-12;limiter.ratio.value=3;master.connect(limiter).connect(context.destination);
    layerBuses=Object.fromEntries(['melody','chords','bass'].map(name=>{const bus=context.createGain();bus.connect(master);return[name,bus]}));
  }
  playing = index;
  try { await context.resume(); } catch { stop(); return; }
  if (playing !== index) return;
  control.setAttribute("aria-pressed","true");
  const [,melody,bass,subdivision,durations,arrangement] = tunes[round.track];
  let cursor = 0;
  function tick() {
    const mix = layerDefaults(round.mixes[index],index);
    const interval = 60 / mix.bpm / subdivision * (durations?.[cursor % melody.length] || 1);
    const accent = cursor % (mix.meter * subdivision) === 0 ? mix.accent / 100 : 0;
    tone(melody[cursor % melody.length], mix.voice, .28 * mix.melody/100 * (1 + accent), Math.max(voices[mix.voice][2],interval*.85));
    if(arrangement){const event=arrangement[cursor%arrangement.length];if(event.bass!==undefined){
      const chord=event.chord||window.lifeHarmonyFor?.(round.workshopMelody?.baseId,event.bass)||[event.bass,event.bass+4,event.bass+7];
      const span=60/mix.bpm*(event.harmonyBeats||4),strength=.18*mix.chords/100;
      if(mix.chords){if(mix.pattern===1){const pattern=[0,1,2,1,0,1,2,1];pattern.forEach((degree,i)=>tone(chord[degree],mix.chordVoice,strength*.6,span/3,'chords',i*span/8))}else tone(chord,mix.chordVoice,strength,span*.94,'chords')}
      if(mix.bass)tone(event.bass-12,0,.10*mix.bass/65,span*.9,'bass');
    }}
    if (!arrangement && cursor % subdivision === 0 && mix.bass) {
      const line = Math.floor((cursor % melody.length) / (melody.length / bass.length));
      tone(bass[line], 0, mix.bass / 650, interval * subdivision * 1.2,'bass');
      if(cursor%(subdivision*4)===0&&mix.chords)tone(window.lifeHarmonyFor?.(['moonlight','ode','mozart'][round.track],bass[line])||[bass[line],bass[line]+4,bass[line]+7],mix.chordVoice,.18*mix.chords/100,60/mix.bpm*3.8,'chords');
    }
    cursor++;
    timer = setTimeout(tick,interval * 1000);
  }
  tick();
}
function card(mix,index) {
  mix=layerDefaults(mix,index);
  const select=(label,field,options)=>`<label>${label}<select data-version="${index}" name="${field}">${options}</select></label>`;
  const range=(field,label,max=100)=>`<label>${label}<output>${mix[field]}%</output><input type="range" aria-label="${label}" name="${field}" data-version="${index}" data-suffix="%" min="0" max="${max}" value="${mix[field]}"></label>`;
  const voiceOptions=field=>voices.map(([label],i)=>option(label,i,mix[field])).join('');
  return `<section><h2>版本 ${"AB"[index]}</h2><p class="ensemble-note">旋律在前，和弦铺底，低音托住节拍。</p>
    <fieldset class="music-layer"><legend>① 主旋律</legend>${select('旋律音色','voice',voiceOptions('voice'))}${range('melody','旋律音量')}</fieldset>
    <fieldset class="music-layer"><legend>② 和弦伴奏</legend>${select('和弦音色','chordVoice',voiceOptions('chordVoice'))}${select('和弦织法','pattern',option('铺开的长和弦',0,mix.pattern)+option('流动的分解和弦',1,mix.pattern))}${range('chords','和弦音量')}</fieldset>
    <fieldset class="music-layer"><legend>③ 低音</legend>${range('bass','低音音量',65)}</fieldset>
    ${select('拍号','meter',[2,3,4].map(n=>option(n+'/4',n,mix.meter)).join(''))}
    ${fields.filter(([field])=>field!=='bass').map(([field,label,min,max,suffix])=>`<label>${label}<output>${mix[field]}${suffix}</output><input type="range" aria-label="${label}" name="${field}" data-version="${index}" data-suffix="${suffix}" min="${min}" max="${max}" value="${mix[field]}"></label>`).join('')}
    ${button('试听 '+ 'AB'[index],`type="button" data-play="${index}" aria-pressed="false"`)}
  </section>`;
}
function render() {
  stop();
  const current = round.step;
  phase.textContent = ({request:"1 / 4 · 选曲与聆听需求",mix:"2 / 4 · 实时调配两版",listen:"3 / 4 · 聆听者盲选",result:"4 / 4 · 揭晓选择"})[current];
  const volumeControl = `<label>试听音量<output>${volume}%</output><input name="volume" aria-label="试听音量" type="range" min="0" max="100" value="${volume}" data-suffix="%"></label>`;
  const trackName = tunes[round.track][0];
  if (current === "request") {
    stage.innerHTML = `<form><section><label>曲目<select name="track">${tunes.map(([title],i)=>!round.workshopMelody||i===round.track?option(title,i,round.track):'').join("")}</select></label>
      <label>聆听场景<input type="text" name="scene" maxlength="80" required value="${escape(round.scene)}"></label>
      <label>声音提示<input type="text" name="note" maxlength="160" value="${escape(round.note)}" placeholder="例如，读书时想听得轻一些"></label></section>
      <div class="actions">${button("交给调配员")}</div></form>`;
  } else if (current === "mix") {
    stage.innerHTML = `<p>${trackName} · ${escape(round.scene)}${round.note ? " · "+escape(round.note) : ""}</p>
      <form>${volumeControl}<div class="grid">${round.mixes.map(card).join("")}</div>
      <label>调配员偏好<select name="preferred"><option value="0">版本 A</option><option value="1">版本 B</option></select></label>
      <div class="actions">${button("封好两版，交给聆听者")}${button("返回需求卡",'type="button" data-back')}</div></form>`;
  } else if (current === "listen") {
    stage.innerHTML = `<p>${trackName} · ${escape(round.scene)}</p><form>${volumeControl}
      <div class="actions">${round.order.map((index,i)=>button("试听 "+(i+1),`type="button" data-play="${index}" aria-pressed="false"`)).join("")}</div>
      <label>聆听者偏好<select name="chosen"><option value="0">试听 1</option><option value="1">试听 2</option></select></label>
      <div class="actions">${button("揭晓两版")}</div></form>`;
  } else {
    stage.innerHTML = `<p>${trackName} · ${escape(round.scene)}</p><section>
      <p>试听 1 是版本 ${"AB"[round.order[0]]}，试听 2 是版本 ${"AB"[round.order[1]]}。</p>
      <p>调配员选择 ${"AB"[round.preferred]}，聆听者选择 ${"AB"[round.chosen]}。</p>
      </section><div class="actions">${button("再调一轮",'data-new')}</div>`;
  }
  document.querySelector("#history").innerHTML = history.length
    ? history.map(item=>`<li>${escape(item.scene)} · ${escape(historyTitle(item))} · 调配员 ${"AB"[item.preferred]} / 聆听者 ${"AB"[item.chosen]}</li>`).join("")
    : "<li>完成第一轮后，结果会出现在这里。</li>";
}
stage.addEventListener("input", ({target}) => {
  const output = target.closest("label")?.querySelector("output");
  if (output) output.value = target.value + target.dataset.suffix;
  if (target.name === "volume") {
    volume = Number(target.value);
    if (master) master.gain.setTargetAtTime(volume / 100,context.currentTime,.03);
  }
  if (target.dataset.version !== undefined) {
    round.mixes[target.dataset.version][target.name] = Number(target.value);
    save();
  }
});
stage.addEventListener("click", ({target}) => {
  if (target.matches("[data-play]")) play(target);
  if (target.matches("[data-back]")) step("request");
  if (target.matches("[data-new]")) {
    round = starting();
    step("request");
  }
});
stage.addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(event.target);
  if (round.step === "request") {
    Object.assign(round,{track:Number(data.get("track")),scene:data.get("scene").trim(),note:data.get("note").trim()});
    if (!round.scene) { event.target.elements.scene.focus(); return; }
    step("mix");
  } else if (round.step === "mix") {
    round.preferred = Number(data.get("preferred"));
    round.order = Math.random() < .5 ? [0,1] : [1,0];
    step("listen");
  } else if (round.step === "listen") {
    round.chosen = round.order[Number(data.get("chosen"))];
    history.unshift({track:round.track,title:tunes[round.track]?.[0]||round.workshopMelody?.name||"自定义小曲",scene:round.scene,preferred:round.preferred,chosen:round.chosen});
    step("result");
    document.dispatchEvent(new CustomEvent('workshop:mix-result', {detail:{scene:round.scene,track:tunes[round.track][0],mix:{...round.mixes[round.chosen]},same:round.preferred===round.chosen}}));
  }
});
window.addEventListener("pagehide",stop);
render();
