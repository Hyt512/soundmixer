const tunes = [
  ["月光奏鸣曲", [56,61,64,56,61,64,56,61,64,56,61,64,56,61,64,56,61,64,57,61,64,57,61,64,57,62,66,57,62,66,56,60,66,56,61,64,56,61,63,54,60,63], [37,35,33,32], 3],
  ["欢乐颂", [64,64,65,67,67,65,64,62,60,60,62,64,64,62,62,null,64,64,65,67,67,65,64,62,60,60,62,64,62,60,60,null], [48,43,48,43,48,43,48,48], 1],
  ["小星星", [60,60,67,67,69,69,67,null,65,65,64,64,62,62,60,null,67,67,65,65,64,64,62,null,67,67,65,65,64,64,62,null], [48,53,53,48,48,43,48,43], 1],
];
const voices = [["钢琴","triangle",.21],["长笛","sine",.36],["竖琴","triangle",.14],["弦乐","sine",.46]];
const fields = [["bpm","速度",40,120," BPM"],["accent","重拍力度",0,60,"%"],["bass","低音比例",0,65,"%"]];
const defaultScene = "睡前放松";
const starting = () => ({step:"request",track:0,scene:defaultScene,note:"",
  mixes:[{voice:0,bpm:60,meter:4,accent:20,bass:35},{voice:2,bpm:60,meter:4,accent:20,bass:35}]});
const key = "dew-garden-mixer";
let stored;
try { stored = JSON.parse(localStorage.getItem(key)); } catch {}
let round = stored?.round ?? starting();
const history = stored?.history ?? [];
const stage = document.querySelector("#stage");
const phase = document.querySelector("#step");
let context, timer, playing, master;
let volume = 30;
// A new workshop brings a short listening brief into the existing A/B activity.
export function beginWorkshopMix(brief = {}) {
  stop(); round = starting();
  if (typeof brief.scene === 'string' && brief.scene.trim()) round.scene = brief.scene.slice(0,80);
  if (typeof brief.note === 'string') round.note = brief.note.slice(0,160);
  round.workshopBrief = {scene: round.scene, note: round.note};
  if (brief.slow) round.mixes.forEach(mix => { mix.bpm = 52; });
  save(); render();
}
const notes = new Set();
const escape = value => String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"})[char]);
const suppliedBySite = (entry, field) =>
  (entry.workshopBrief && entry[field] === entry.workshopBrief[field]) || (field === "scene" && entry.scene === defaultScene);
const briefText = (entry, field) => suppliedBySite(entry, field)
  ? escape(entry[field])
  : `<span data-user-text>${escape(entry[field])}</span>`;
const briefValue = (entry, field) => suppliedBySite(entry, field)
  ? DewLanguage.translate(entry[field])
  : entry[field];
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
function tone(midi, voice, level, duration) {
  if (midi === null || level === 0) return;
  const now = context.currentTime;
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  oscillator.type = voices[voice][1];
  oscillator.frequency.value = 440 * 2 ** ((midi-69)/12);
  envelope.gain.setValueAtTime(.0001,now);
  envelope.gain.exponentialRampToValueAtTime(level,now + (voice === 3 ? .07 : .009));
  envelope.gain.exponentialRampToValueAtTime(.0001,now + Math.max(.09,duration));
  oscillator.connect(envelope).connect(master);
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
    master.connect(context.destination);
  }
  playing = index;
  try { await context.resume(); } catch { stop(); return; }
  if (playing !== index) return;
  control.setAttribute("aria-pressed","true");
  const [,melody,bass,subdivision] = tunes[round.track];
  let cursor = 0;
  function tick() {
    const mix = round.mixes[index];
    const interval = 60 / mix.bpm / subdivision;
    const accent = cursor % (mix.meter * subdivision) === 0 ? mix.accent / 100 : 0;
    tone(melody[cursor % melody.length], mix.voice, .28 * (1 + accent), voices[mix.voice][2]);
    if (cursor % subdivision === 0 && mix.bass) {
      const line = Math.floor((cursor % melody.length) / (melody.length / bass.length));
      tone(bass[line], 1, mix.bass / 390, interval * subdivision * 1.2);
    }
    cursor++;
    timer = setTimeout(tick,interval * 1000);
  }
  tick();
}
function card(mix,index) {
  const select = (label,field,options) => `<label>${label}<select data-version="${index}" name="${field}">${options}</select></label>`;
  return `<section><h2>版本 ${"AB"[index]}</h2>
    ${select("音色","voice",voices.map(([label],i)=>option(label,i,mix.voice)).join(""))}
    ${select("拍号","meter",[2,3,4].map(n=>option(n+"/4",n,mix.meter)).join(""))}
    ${fields.map(([field,label,min,max,suffix])=>`<label>${label}<output>${mix[field]}${suffix}</output><input type="range" aria-label="${label}" name="${field}" data-version="${index}" data-suffix="${suffix}" min="${min}" max="${max}" value="${mix[field]}"></label>`).join("")}
    ${button("试听 "+ "AB"[index],`type="button" data-play="${index}" aria-pressed="false"`)}
  </section>`;
}
function render() {
  stop();
  const current = round.step;
  phase.textContent = ({request:"1 / 4 · 选曲与聆听需求",mix:"2 / 4 · 实时调配两版",listen:"3 / 4 · 聆听者盲选",result:"4 / 4 · 揭晓选择"})[current];
  const volumeControl = `<label>试听音量<output>${volume}%</output><input name="volume" aria-label="试听音量" type="range" min="0" max="100" value="${volume}" data-suffix="%"></label>`;
  const trackName = tunes[round.track][0];
  if (current === "request") {
    const scene = briefValue(round, "scene");
    const note = briefValue(round, "note");
    stage.innerHTML = `<form><section><label>曲目<select name="track">${tunes.map(([title],i)=>option(title,i,round.track)).join("")}</select></label>
      <label>聆听场景<input type="text" name="scene" maxlength="80" required value="${escape(scene)}"></label>
      <label>声音提示<input type="text" name="note" maxlength="160" value="${escape(note)}" placeholder="例如，读书时想听得轻一些"></label></section>
      <div class="actions">${button("交给调配员")}</div></form>`;
  } else if (current === "mix") {
    stage.innerHTML = `<p>${trackName} · ${briefText(round, "scene")}${round.note ? ` · ${briefText(round, "note")}` : ""}</p>
      <form>${volumeControl}<div class="grid">${round.mixes.map(card).join("")}</div>
      <label>调配员偏好<select name="preferred"><option value="0">版本 A</option><option value="1">版本 B</option></select></label>
      <div class="actions">${button("封好两版，交给聆听者")}${button("返回需求卡",'type="button" data-back')}</div></form>`;
  } else if (current === "listen") {
    stage.innerHTML = `<p>${trackName} · ${briefText(round, "scene")}</p><form>${volumeControl}
      <div class="actions">${round.order.map((index,i)=>button("试听 "+(i+1),`type="button" data-play="${index}" aria-pressed="false"`)).join("")}</div>
      <label>聆听者偏好<select name="chosen"><option value="0">试听 1</option><option value="1">试听 2</option></select></label>
      <div class="actions">${button("揭晓两版")}</div></form>`;
  } else {
    stage.innerHTML = `<p>${trackName} · ${briefText(round, "scene")}</p><section>
      <p>试听 1 是版本 ${"AB"[round.order[0]]}，试听 2 是版本 ${"AB"[round.order[1]]}。</p>
      <p>调配员选择 ${"AB"[round.preferred]}，聆听者选择 ${"AB"[round.chosen]}。</p>
      </section><div class="actions">${button("再调一轮",'data-new')}</div>`;
  }
  document.querySelector("#history").innerHTML = history.length
    ? history.map(item=>`<li>${briefText(item, "scene")} · ${tunes[item.track][0]} · 调配员 ${"AB"[item.preferred]} / 聆听者 ${"AB"[item.chosen]}</li>`).join("")
    : "<li>完成第一轮后，结果会出现在这里。</li>";
}
document.addEventListener("dew-language-change", () => {
  for (const field of ["scene", "note"]) {
    const input = stage.querySelector(`input[name="${field}"]`);
    if (input && suppliedBySite(round, field) && input.value === input.defaultValue) {
      input.defaultValue = briefValue(round, field);
      input.value = input.defaultValue;
    }
  }
});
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
    const fields = event.target.elements;
    const readBrief = field => {
      const value = data.get(field).trim();
      return suppliedBySite(round, field) && value === fields[field].defaultValue ? round[field] : value;
    };
    Object.assign(round, {
      track: Number(data.get("track")),
      scene: readBrief("scene"),
      note: readBrief("note")
    });
    if (!round.scene) { event.target.elements.scene.focus(); return; }
    step("mix");
  } else if (round.step === "mix") {
    round.preferred = Number(data.get("preferred"));
    round.order = Math.random() < .5 ? [0,1] : [1,0];
    step("listen");
  } else if (round.step === "listen") {
    round.chosen = round.order[Number(data.get("chosen"))];
    history.unshift({track:round.track,scene:round.scene,preferred:round.preferred,chosen:round.chosen,workshopBrief:round.workshopBrief});
    step("result");
    document.dispatchEvent(new CustomEvent('workshop:mix-result', {detail:{scene:round.scene,track:tunes[round.track][0],mix:{...round.mixes[round.chosen]},same:round.preferred===round.chosen}}));
  }
});
window.addEventListener("pagehide",stop);
render();
