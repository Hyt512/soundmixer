"use strict";

const scenes = ["睡前放松", "安静阅读", "午后休息", "独处时", "自定场景"];
const hints = ["节奏慢一些", "想要更明亮的音色", "想要柔和绵长的声音", "希望重拍更明显", "想听到轻盈的拨弦", "希望伴奏低音轻一些", "想要平稳均匀的律动"];
const instruments = {
  piano: ["钢琴", "piano", "C3 G3 C4 G4 C5 G5 C6 G6"],
  violin: ["小提琴", "violin", "G3 C4 G4 C5 G5 C6"],
  flute: ["长笛", "flute", "C4 E4 A4 C5 E5 A5 C6"],
  clarinet: ["单簧管", "clarinet", "D3 As3 D4 As4 D5 As5 D6"],
  cello: ["大提琴", "cello", "C3 G3 C4 G4 C5"],
  harp: ["竖琴", "harp", "C3 G3 D4 A4 C5 G5 D6"],
  guitar: ["木吉他", "guitar-acoustic", "C3 G3 C4 G4 C5 D5"],
  xylophone: ["木琴", "xylophone", "G4 C5 G5 C6 G6"]
};
const labels = ["写需求卡", "调配两版", "盲听选择", "一起拆封"];
const key = "cow-duet-v1";
const initial = () => ({
  step: "request", track: "moonlight", scene: scenes[0], customScene: "", hints: [], note: "",
  mix: {
    A: {instrument:"piano", bpm:60, meter:4, accent:20, bass:35},
    B: {instrument:"harp", bpm:60, meter:4, accent:20, bass:35}
  },
  mixer:"", mixerReason:"", guess:"", listener:"", listenerReason:"",
  order: Math.random() < .5 ? ["A","B"] : ["B","A"]
});
let data = {round:initial(), history:[]};
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (saved?.round && Array.isArray(saved.history)) data = saved;
} catch {}
let round = data.round;
if (round.step !== "result") {
  for (const mix of Object.values(round.mix)) {
    if (mix.instrument === "marimba") mix.instrument = "xylophone";
  }
}
const stage = document.querySelector("#stage");
const archive = document.querySelector("#archive");
const escape = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[char]);
const trackFor = r => Object.hasOwn(tracks, r.track) ? tracks[r.track] : tracks.moonlight;
function showTrack() {
  const track = trackFor(round);
  document.querySelector("#track-title").textContent = track.title;
  document.querySelector("#track-description").textContent = track.description;
}
const sceneName = r => r.scene === "自定场景" ? r.customScene : r.scene;
const choices = (name, items, value) => items.map(([id,label]) =>
  `<label class="chip"><input type="radio" name="${name}" value="${escape(id)}" ${id === value ? "checked" : ""} required>${escape(label)}</label>`).join("");
const options = (items, value) => items.map(([id,label]) =>
  `<option value="${escape(id)}" ${id === value ? "selected" : ""}>${escape(label)}</option>`).join("");
function save() {
  try { localStorage.setItem(key, JSON.stringify(data)); }
  catch { return false; }
  return true;
}
function warn(message) {
  const error = stage.querySelector(".error");
  if (error) error.textContent = message;
}
function heading(role, title, text) {
  return `<p class="role">${role}</p><h2>${title}</h2><p class="muted">${text}</p>`;
}
function request(r) {
  return `<div class="request"><strong>${escape(sceneName(r))}</strong><div class="muted">${escape(trackFor(r).title)}</div><p class="reason">${escape([...r.hints, r.note].filter(Boolean).join(" · "))}</p></div>`;
}
function range(id, field, name, min, max, suffix) {
  const value = round.mix[id][field];
  return `<label>${name} <output id="${id}-${field}">${value}${suffix}</output>
    <input type="range" aria-label="${name}" name="${id}.${field}" min="${min}" max="${max}" value="${value}" data-suffix="${suffix}">
  </label>`;
}
function mixCard(id) {
  const settings = round.mix[id];
  return `<section class="card"><h3>版本 ${id}</h3>
    <label>乐器音色<select name="${id}.instrument">${options(Object.entries(instruments).map(([key,[label]])=>[key,label]),settings.instrument)}</select></label>
    ${range(id,"bpm","速度",40,108," BPM")}
    <label>拍号<select name="${id}.meter">${options([2,3,4].map(n=>[n,`${n}/4`]),settings.meter)}</select></label>
    ${range(id,"accent","重拍力度",0,60,"%")}
    ${range(id,"bass","低音比例",0,65,"%")}
    <button type="button" class="quiet" data-play="${id}">试听版本 ${id}</button></section>`;
}
function volume() {
  return `<div class="volume-control"><label for="volume">试听音量 <output id="volume-value">${volumeLevel}%</output></label>
    <input id="volume" type="range" min="0" max="100" value="${volumeLevel}"><p class="muted">从轻柔音量开始。再次点击试听按钮即可停止。</p></div>`;
}
function reason(name, label, value) {
  return `<label>${label}<textarea name="${name}" required maxlength="600">${escape(value)}</textarea></label>`;
}
function result(r) {
  const listener = r.order[Number(r.listener)];
  return `${request(r)}
    <div class="grid">${["A","B"].map(id=>{
      const m = r.mix[id];
      return `<article class="card"><h3>版本 ${id} · 试听 ${r.order.indexOf(id)+1}</h3>
      <p>${(instruments[m.instrument]?.[0] ?? "马林巴")} · ${m.bpm} BPM · ${m.meter}/4<br>重拍 ${m.accent}% · 低音 ${m.bass}%</p></article>`;
    }).join("")}</div>
    <div class="grid"><article class="card"><h3>调配员选了版本 ${r.mixer}</h3><p class="reason">${escape(r.mixerReason)}</p></article>
    <article class="card"><h3>聆听者选了版本 ${listener}</h3><p class="reason">${escape(r.listenerReason)}</p></article></div>
    <p>两人的偏好${r.mixer === listener ? "一致" : "不同"}。调配员猜聆听者会选版本 ${r.guess}，${r.guess === listener ? "猜中了" : "这次猜偏了"}。</p>`;
}
function render() {
  stopAudio();
  showTrack();
  stage.dataset.step = round.step;
  stage.scrollTop = 0;
  const active = {request:0,toMixer:1,mix:1,toListener:2,listen:2,result:3}[round.step];
  document.querySelector("#progress").innerHTML = labels.map((name,index)=>`<span ${active===index?'aria-current="step"':""}>${name}</span>`).join("");
  const versions = [["A","版本 A"],["B","版本 B"]];
  const submit = text => `<div class="actions"><button>${text}</button></div><p class="error" role="status"></p>`;
  const form = html => `<form id="turn">${html}</form>`;
  const handoff = (title, copy, button) => `<div class="handoff"><h2>${title}</h2><p class="muted">${copy}</p><div class="actions"><button data-next>${button}</button></div><p class="error" role="status"></p></div>`;
  switch(round.step) {
    case "request":
      stage.innerHTML = heading("玩家一 · 聆听者","设置聆听需求","选好曲目和场景，再给调配员留几条声音提示。") + form(`
        <div class="request-column"><fieldset><label>曲目<select name="track">${options(Object.entries(tracks).map(([id,track])=>[id,track.title]),round.track ?? "moonlight")}</select></label></fieldset>
        <fieldset><legend>聆听场景</legend><div class="chips">${choices("scene",scenes.map(scene=>[scene,scene]),round.scene)}</div>
        <label id="custom" ${round.scene==="自定场景"?"":"hidden"}>你的场景<textarea name="customScene" maxlength="100">${escape(round.customScene)}</textarea></label></fieldset></div>
        <div class="request-column"><fieldset><legend>声音提示 · 可多选</legend><div class="chips">${hints.map(hint=>`<label class="chip"><input type="checkbox" name="hints" value="${hint}" ${round.hints.includes(hint)?"checked":""}>${hint}</label>`).join("")}</div></fieldset>
        <label>自己写一条提示<textarea name="note" maxlength="600" placeholder="例如，希望读书时还能听清翻页声。">${escape(round.note)}</textarea></label></div>${submit("封好需求卡")}`);
      break;
    case "toMixer":
      stage.innerHTML = handoff("请把设备交给调配员","需求卡已封好。换人后，由调配员打开。","我是调配员，打开需求卡");
      break;
    case "mix":
      stage.innerHTML = heading("玩家二 · 调配员","为同一个场景调两版","试听时可直接调整参数。BPM 决定速度，拍号决定重拍分组。")
        + request(round) + form(`<div class="audio-settings">${volume()}<div class="grid">${mixCard("A")}${mixCard("B")}</div></div><div class="preferences">
        <fieldset><legend>你自己更喜欢哪版？</legend><div class="chips">${choices("mixer",versions,round.mixer)}</div></fieldset>
        <fieldset>${reason("mixerReason","你为什么喜欢这版？",round.mixerReason)}</fieldset>
        <fieldset><legend>你猜聆听者会选哪版？</legend><div class="chips">${choices("guess",versions,round.guess)}</div></fieldset>
        ${submit("封好选择，交给聆听者")}</div>`);
      break;
    case "toListener":
      stage.innerHTML = handoff("请把设备交回给聆听者","调配员的选择、理由和猜测已封存。两版音乐会以随机顺序呈现。","我是聆听者，开始盲听");
      break;
    case "listen":
      stage.innerHTML = heading("玩家一 · 聆听者","听完两版，再选一次","按你原来的场景想象一下，哪版更适合此刻？") + request(round) + form(`
        <div class="audio-settings">${volume()}<div class="grid">${round.order.map((id,index)=>`<section class="card"><h3>试听 ${index+1}</h3>
        <button type="button" class="quiet" data-play="${id}">播放试听 ${index+1}</button></section>`).join("")}</div></div><div class="preferences">
        <fieldset><legend>你更喜欢哪一版？</legend><div class="chips">${choices("listener",[["0","试听 1"],["1","试听 2"]],round.listener)}</div></fieldset>
        ${reason("listenerReason","你为什么喜欢这版？",round.listenerReason)}${submit("保存选择，一起拆封")}</div>`);
      break;
    case "result":
      stage.innerHTML = heading("两位玩家","一起拆封","看看自己的偏好、对伙伴的猜测和实际选择。") + result(round) +
        `<div class="actions"><button data-export>导出本局 JSON</button><button class="quiet" data-new>开始新一局</button></div><p class="muted">本局已加入当前浏览器的历史记录。</p><p class="error" role="status"></p>`;
  }
}
function move(next) {
  const previous = round.step;
  round.step = next;
  if (!save()) {
    round.step = previous;
    warn("浏览器无法保存记录。请检查存储权限后重试。");
    return false;
  }
  render();
  stage.querySelector("h2")?.setAttribute("tabindex","-1");
  stage.querySelector("h2")?.focus();
  return true;
}
stage.addEventListener("input", ({target}) => {
  if (target.id === "volume") {
    volumeLevel = Number(target.value);
    document.querySelector("#volume-value").textContent = volumeLevel+"%";
    if (master) master.gain.setTargetAtTime(volumeLevel/100*.24, audio.currentTime,.03);
    return;
  }
  if (!target.name) return;
  const [id, field] = target.name.split(".");
  if (field) {
    round.mix[id][field] = field === "instrument" ? target.value : Number(target.value);
    if (playing?.id === id && playing.ready) {
      if (field === "instrument") changeSamples(playing, target.value);
      if (field === "bass" && playing.bassBus) {
        playing.bassBus.gain.setTargetAtTime(Number(target.value)/100, audio.currentTime, .03);
      }
    }
    const output = document.querySelector(`#${id}-${field}`);
    if (output) output.textContent = target.value + target.dataset.suffix;
  } else if (id === "hints") {
    round.hints = [...stage.querySelectorAll('[name="hints"]:checked')].map(box=>box.value);
  } else {
    round[id] = target.value;
    if (id === "track") showTrack();
    if (id === "scene") document.querySelector("#custom").hidden = target.value !== "自定场景";
  }
  save();
});
stage.addEventListener("submit", event => {
  event.preventDefault();
  if (round.step === "request") {
    if (!sceneName(round).trim()) return warn("请写下你的自定场景。");
    if (!round.hints.length && !round.note.trim()) return warn("请至少选一条提示，或写一条自己的。");
    move("toMixer");
  } else if (round.step === "mix") {
    if (!round.mixerReason.trim()) return warn("请写下你更喜欢这版的理由。");
    if (JSON.stringify(round.mix.A) === JSON.stringify(round.mix.B)) return warn("请为两版设置至少一项不同的参数。");
    move("toListener");
  } else if (round.step === "listen") {
    if (!round.listenerReason.trim()) return warn("请写下你更喜欢这版的理由。");
    round.timbreSource = "tonejs-instruments";
    round.completedAt = new Date().toISOString();
    data.history.unshift({...structuredClone(round), step:"result", piece:trackFor(round).title});
    if (!move("result")) data.history.shift();
  }
});
function exportRound(record) {
  const payload = {...record, piece:trackFor(record).title, listenerVersion:record.order[Number(record.listener)]};
  const url = URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}));
  const link = document.createElement("a");
  link.href = url;
  link.download = `声音调配-${record.completedAt.slice(0,10)}.json`;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
stage.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  if (button.dataset.play) play(button);
  if ("next" in button.dataset) move(round.step === "toMixer" ? "mix" : "listen");
  if ("export" in button.dataset) exportRound(round);
  if ("new" in button.dataset) {
    const previous = round;
    data.round = round = initial();
    if (save()) render();
    else {
      data.round = round = previous;
      warn("浏览器无法保存新一局，请检查存储权限。");
    }
  }
});
document.querySelector("#records").onclick = () => {
  stopAudio();
  document.querySelector("#entries").innerHTML = data.history.length ? data.history.map((r,index)=>`
    <details><summary>${escape(sceneName(r))} · ${escape(new Date(r.completedAt).toLocaleString("zh-CN"))}</summary>
    ${result(r)}<button class="quiet" data-record="${index}">导出 JSON</button></details>`).join("")
    : '<p class="muted">完成拆封后，本局会保存在当前浏览器。</p>';
  archive.showModal();
};
document.querySelector("#close").onclick = () => archive.close();
archive.addEventListener("click", event => {
  if (event.target.dataset.record !== undefined) exportRound(data.history[Number(event.target.dataset.record)]);
});

let audio, master, playing, volumeLevel = 35;
const sampleCache = new Map();
function stopAudio() {
  clearInterval(playing?.scheduler);
  clearTimeout(playing?.finish);
  clearTimeout(playing?.rippleTimer);
  if (master) {
    const bus = master;
    bus.gain.setTargetAtTime(0,audio.currentTime,.012);
    setTimeout(()=>bus.disconnect(),70);
    master = undefined;
  }
  if (playing) playing.button.textContent = playing.label;
  playing = undefined;
  document.querySelectorAll(".drop").forEach(drop=>drop.remove());
}
function loadSamples(instrument) {
  if (sampleCache.has(instrument)) return sampleCache.get(instrument);
  const [, folder, filenames] = instruments[instrument];
  const pitchClasses = {C:0,D:2,E:4,F:5,G:7,A:9,B:11};
  const pending = Promise.all(filenames.split(" ").map(async name => {
    const [, pitch, sharp, octave] = /^([A-G])(s?)([0-9])$/.exec(name);
    const midi = 12*(Number(octave)+1)+pitchClasses[pitch]+Number(Boolean(sharp));
    const response = await fetch(`samples/${folder}/${name}.mp3`);
    if (!response.ok) throw new Error("Sample request failed");
    return {midi, buffer:await audio.decodeAudioData(await response.arrayBuffer())};
  })).catch(error => {
    sampleCache.delete(instrument);
    throw error;
  });
  sampleCache.set(instrument,pending);
  return pending;
}
function note(midi,time,duration,strength,samples,bus) {
  const sample = samples.reduce((nearest,next) =>
    Math.abs(next.midi-midi) < Math.abs(nearest.midi-midi) ? next : nearest);
  const source = audio.createBufferSource();
  const envelope = audio.createGain();
  source.buffer = sample.buffer;
  source.playbackRate.value = 2 ** ((midi-sample.midi)/12);
  const end = time+duration;
  const release = .15;
  envelope.gain.setValueAtTime(0,time);
  envelope.gain.linearRampToValueAtTime(strength,Math.min(time+.008,end));
  envelope.gain.setValueAtTime(strength,end);
  envelope.gain.linearRampToValueAtTime(0,end+release);
  source.connect(envelope).connect(bus);
  source.start(time);
  source.stop(end+release);
}
function ripple(index) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const drop = document.createElement("b");
  drop.className = "drop";
  const angle = index*2.4;
  drop.style.left = 50+32*Math.cos(angle)+"%";
  drop.style.top = 50+32*Math.sin(angle)+"%";
  drop.addEventListener("animationend",()=>drop.remove(),{once:true});
  document.querySelector("#plate").append(drop);
}
function startPreview(playback) {
  const track = trackFor(round);
  const settings = round.mix[playback.id];
  master = audio.createGain();
  master.gain.value = volumeLevel/100*.24;
  master.connect(audio.destination);
  playback.bassBus = audio.createGain();
  playback.bassBus.gain.value = settings.bass/100;
  playback.bassBus.connect(master);
  const steps = track.bars.flatMap(([bass,pitches]) => pitches.map((pitch, index) => {
    const next = pitches.findIndex((note, later) => later > index && note !== null);
    return {
      bass: index === 0 ? bass : null,
      barLength: pitches.length,
      pitches: pitch === null ? [] : Array.isArray(pitch) ? pitch : [pitch],
      length: (next === -1 ? pitches.length : next)-index
    };
  }));
  let index = 0;
  let lastBeat = audio.currentTime;
  playback.scheduler = setInterval(() => {
    const secondsPerStep = track.stepBeats * 60/settings.bpm;
    const nextBeat = index === 0 ? lastBeat : lastBeat+secondsPerStep;
    const now = audio.currentTime;
    if (nextBeat > now+.045) return;
    if (index === steps.length) {
      clearInterval(playback.scheduler);
      playback.finish = setTimeout(stopAudio, 600);
      return;
    }
    const time = Math.max(now+.008,nextBeat);
    const step = steps[index];
    const {samples, bassBus} = playback;
    if (step.bass !== null) {
      note(step.bass,time,step.barLength*secondsPerStep*.78,.37,samples,bassBus);
    }
    if (step.pitches.length) {
      const group = index*track.stepBeats/settings.meter;
      const strong = Math.abs(group-Math.round(group)) < .001;
      const strength = .25*(track.dynamics ?? 1)*(1+(strong?settings.accent/100:0))/step.pitches.length;
      for (const midi of step.pitches) note(midi,time,step.length*secondsPerStep*.65,strength,samples,master);
      const animationIndex = index;
      playback.rippleTimer = setTimeout(()=>ripple(animationIndex), (time-now)*1000);
    }
    lastBeat = time;
    index++;
  }, 20);
}
async function changeSamples(playback, instrument) {
  const request = Symbol();
  playback.sampleRequest = request;
  playback.button.textContent = playback.samples ? "停止试听（切换音色中…）" : "正在载入音色…";
  try {
    const samples = await loadSamples(instrument);
    if (playing !== playback || playback.sampleRequest !== request) return;
    playback.samples = samples;
    if (!playback.scheduler) startPreview(playback);
    playback.button.textContent = "停止试听";
    warn("");
  } catch {
    if (playing !== playback || playback.sampleRequest !== request) return;
    stopAudio();
    warn("音色载入或播放失败，请重新点击试听。");
  }
}
async function play(button) {
  const wasPlaying = playing?.button === button;
  stopAudio();
  if (wasPlaying) return;
  const playback = {button, label:button.textContent, id:button.dataset.play};
  playing = playback;
  warn("");
  button.textContent = "正在载入音色…";
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    await audio.resume();
    if (playing !== playback) return;
    playback.ready = true;
    await changeSamples(playback, round.mix[playback.id].instrument);
  } catch {
    if (playing === playback) {
      stopAudio();
      warn("无法开启音频，请重新点击试听。");
    }
  }
}
render();
