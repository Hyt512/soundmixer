"use strict";

const scenes = ["睡前放松", "安静阅读", "午后休息", "独处时", "自定场景"];
const hints = ["节奏慢一些", "想要更明亮的音色", "想要柔和绵长的声音", "希望重拍更明显", "想听到轻盈的拨弦", "希望伴奏低音轻一些", "想要平稳均匀的律动"];
const instruments = {
  piano: ["钢琴", [1, .36, .16, .07], .008, .28],
  violin: ["小提琴", [1, .48, .36, .25, .17], .075, .19],
  flute: ["长笛", [1, .13, .06], .055, .13],
  clarinet: ["单簧管", [1, 0, .5, 0, .22], .045, .15],
  cello: ["大提琴", [1, .58, .19, .12], .085, .19],
  harp: ["竖琴", [1, .29, .20, .07], .012, .39],
  guitar: ["木吉他", [1, .62, .28, .10], .012, .22],
  marimba: ["马林巴", [1, 0, 0, .24], .004, .11]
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
      <p>${instruments[m.instrument][0]} · ${m.bpm} BPM · ${m.meter}/4<br>重拍 ${m.accent}% · 低音 ${m.bass}%</p></article>`;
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
      stage.innerHTML = heading("玩家二 · 调配员","为同一个场景调两版","BPM 决定每分钟有几拍，拍号决定每小节怎样分组。")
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
let timers = [];
function stopAudio() {
  timers.forEach(clearTimeout);
  timers = [];
  if (master) {
    const bus = master;
    bus.gain.setTargetAtTime(0,audio.currentTime,.012);
    setTimeout(()=>bus.disconnect(),70);
    master = undefined;
  }
  if (playing) playing.textContent = playing.dataset.label;
  playing = undefined;
  document.querySelectorAll(".drop").forEach(drop=>drop.remove());
}
function note(midi,time,duration,strength,instrument,bus) {
  const [,partials,attack,release] = instruments[instrument];
  const envelope = audio.createGain();
  const peak = strength / partials.reduce((sum,n)=>sum+n,0);
  envelope.gain.setValueAtTime(.0001,time);
  envelope.gain.exponentialRampToValueAtTime(peak,time+attack);
  envelope.gain.exponentialRampToValueAtTime(Math.max(.00011,peak*.44),time+attack+duration);
  envelope.gain.exponentialRampToValueAtTime(.0001,time+attack+duration+release);
  envelope.connect(bus);
  const frequency = 440 * 2 ** ((midi-69)/12);
  partials.forEach((amplitude,index)=>{
    if (!amplitude) return;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    gain.gain.value = amplitude;
    oscillator.frequency.value = frequency*(index+1);
    oscillator.connect(gain).connect(envelope);
    oscillator.start(time);
    oscillator.stop(time+attack+duration+release+.02);
  });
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
async function play(button) {
  const wasPlaying = playing === button;
  stopAudio();
  if (wasPlaying) return;
  button.dataset.label = button.textContent;
  playing = button;
  button.textContent = "停止试听";
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    await audio.resume();
    if (playing !== button) return;
    master = audio.createGain();
    master.gain.value = volumeLevel/100*.24;
    master.connect(audio.destination);
    const settings = {...round.mix[button.dataset.play]};
    const beat = 60/settings.bpm;
    const start = audio.currentTime+.08;
    const track = trackFor(round);
    const stepDuration = track.stepBeats * beat;
    let elapsed = 0;
    for (const [bass, pitches] of track.bars) {
      const barLength = pitches.length * stepDuration;
      if (settings.bass > 0) note(bass, start+elapsed, barLength*.78, settings.bass/100*.37, settings.instrument, master);
      pitches.forEach((pitch, step) => {
        if (pitch === null) return;
        const offset = elapsed + step*stepDuration;
        const beatIndex = offset / beat;
        const strong = Math.abs(beatIndex / settings.meter - Math.round(beatIndex / settings.meter)) < .001;
        const pitchesAtStep = Array.isArray(pitch) ? pitch : [pitch];
        const next = pitches.findIndex((note, index) => index > step && note !== null);
        const duration = ((next === -1 ? pitches.length : next)-step)*stepDuration*.65;
        const strength = .25*(track.dynamics ?? 1)*(1+(strong?settings.accent/100:0))/pitchesAtStep.length;
        for (const midi of pitchesAtStep) note(midi,start+offset,duration,strength,settings.instrument,master);
        timers.push(setTimeout(()=>ripple(Math.round(offset/stepDuration)),80+offset*1000));
      });
      elapsed += barLength;
    }
    timers.push(setTimeout(stopAudio, (elapsed+.6)*1000));
  } catch {
    if (playing === button) {
      stopAudio();
      warn("当前浏览器无法播放，请重试或换一个浏览器。");
    }
  }
}
render();
