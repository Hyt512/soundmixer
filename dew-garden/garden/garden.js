'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const canvas=$('#garden'),c=canvas.getContext('2d');
const tracks=[
 {name:'玉盘清响',bpm:76,chords:[[48,52,55],[45,48,52],[53,57,60],[43,47,50]],melody:[[64,1],[67,.5],[69,.5],[72,1.5],[67,.5],[64,1],[62,1],[60,2],[64,1],[69,.5],[72,.5],[76,1],[72,1],[69,1.5],[67,.5],[64,2],[65,1],[69,.5],[72,.5],[74,1.5],[72,.5],[69,1],[65,1],[64,2],[67,.5],[69,.5],[67,1],[62,1],[59,1],[62,2],[60,2]]},
 {name:'风栖叶间',bpm:58,chords:[[45,48,52],[41,45,48],[48,52,55],[43,47,50]],melody:[[64,2],[69,2],[71,1],[72,1],[71,2],[69,2],[65,2],[64,2],[60,2],[64,2],[67,1],[72,1],[71,2],[67,2],[62,2],[59,2],[62,2],[64,2]]},
 {name:'月下微澜',bpm:54,chords:[[41,45,48],[48,52,55],[50,53,57],[46,50,53]],melody:[[65,3],[69,1],[72,2],[69,2],[67,3],[64,1],[60,2],[64,2],[65,2],[69,2],[74,2],[72,2],[70,3],[69,1],[65,4]]}
];
if(typeof CLASSICAL_SCORES!=='undefined')tracks.push(...CLASSICAL_SCORES);
let experience='relax';
let instrument='piano',mode='play',trackIndex=tracks.length>3?3:0,playing=false,muted=false,timerEnd=0,pauseTimer=0;
const levels={music:.35,water:.25,wind:.15,touch:.30,master:.45};
const workshopWindScale=new URLSearchParams(location.search).get('life')==='1' ? .7 : 1;
let ac,master,compressor,channels={},convolver,wet,musicBus,notes=[],schedulerId,beat=0,nextBeat=0,melodyBeat=0,melodyIndex=0,lastTouch=-10,holdVoice=null;
let scheduledPulses=[];
const FALL_TIME=.95;
const freq=n=>440*2**((n-69)/12);
function smooth(param,value,duration=.4){const t=ac.currentTime;param.cancelScheduledValues(t);param.setTargetAtTime(value,t,duration/4)}
function makeBus(destination,gain=1){const g=ac.createGain();g.gain.value=gain;g.connect(destination);return g}
function channelLevel(key){
 if(key==='wind')return levels.wind*workshopWindScale;
 return key==='touch'&&mode==='listen'?0:levels[key];
}
function initializeAudio(){
 ac=new (window.AudioContext||window.webkitAudioContext)();
 master=ac.createGain();master.gain.value=0;compressor=ac.createDynamicsCompressor();compressor.threshold.value=-18;compressor.knee.value=18;compressor.ratio.value=4;compressor.attack.value=.01;compressor.release.value=.3;
 master.connect(compressor).connect(ac.destination);
 for(const k of ['music','water','wind','touch'])channels[k]=makeBus(master,channelLevel(k));
 convolver=ac.createConvolver();const length=ac.sampleRate*2.6,impulse=ac.createBuffer(2,length,ac.sampleRate);
 for(let ch=0;ch<2;ch++){let a=impulse.getChannelData(ch);for(let i=0;i<length;i++)a[i]=(Math.random()*2-1)*Math.exp(-i/(ac.sampleRate*.55))*.35}
 convolver.buffer=impulse;wet=makeBus(master,.19);convolver.connect(wet);
 for(const k of ['music','touch']){const send=makeBus(convolver,.24);channels[k].connect(send)}
 musicBus=makeBus(channels.music);nature('water');nature('wind');prepareSqueezeSounds();prepareClaySounds();
}
function nature(kind){
 const n=ac.sampleRate*8,buffer=ac.createBuffer(1,n,ac.sampleRate),a=buffer.getChannelData(0);let brown=0;
 for(let i=0;i<n;i++){brown=(brown+(Math.random()*2-1)*.025)/1.025;a[i]=kind==='wind'?brown*4:(Math.random()*2-1)*.24+brown*1.4}
 const source=ac.createBufferSource();source.buffer=buffer;source.loop=true;
 const low=ac.createBiquadFilter();low.type='lowpass';low.frequency.value=kind==='water'?1600:500;low.Q.value=.35;
 const high=ac.createBiquadFilter();high.type='highpass';high.frequency.value=kind==='water'?170:65;
 const amplitude=ac.createGain();amplitude.gain.value=kind==='water'?.28:.35;
 source.connect(high).connect(low).connect(amplitude).connect(channels[kind]);
 const lfo=ac.createOscillator(),depth=ac.createGain();lfo.frequency.value=kind==='wind'?.075:.31;depth.gain.value=kind==='wind'?.13:.04;lfo.connect(depth).connect(amplitude.gain);lfo.start();source.start();
}
function voice(midi,time,duration,bus,strength=.17,type=instrument){
 if(!ac)return null;const sampled=window.DewSamples?.play(ac,type,midi,time,duration,bus,strength);if(sampled){notes.push(sampled);setTimeout(()=>{notes=notes.filter(n=>n!==sampled)},Math.max(0,(sampled.end-ac.currentTime)*1000+100));return sampled}time=Math.max(time,ac.currentTime+.005);
 const envelope=ac.createGain(),tone=ac.createBiquadFilter();tone.type='lowpass';tone.frequency.value=type==='violin'?2700:3600;tone.Q.value=.4;
 tone.connect(envelope);envelope.connect(bus);
 const oscillators=[],attack=type==='violin'?.24:.012,release=type==='violin'?.55:1.15;
 envelope.gain.setValueAtTime(0,time);envelope.gain.linearRampToValueAtTime(strength,time+attack);
 if(type==='piano'){
  envelope.gain.exponentialRampToValueAtTime(Math.max(.006,strength*.28),time+Math.max(.15,duration*.55));
  envelope.gain.setTargetAtTime(.0001,time+duration,.28);
  [1,2,3,4,6].forEach((harmonic,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='sine';o.frequency.value=freq(midi)*harmonic*(1+i*i*.00012);g.gain.value=[.75,.19,.085,.035,.009][i];o.connect(g).connect(tone);o.start(time);o.stop(time+duration+release);oscillators.push(o)})
 }else{
  const real=new Float32Array(14),imag=new Float32Array(14);for(let i=1;i<14;i++)imag[i]=1/(i**1.35);const wave=ac.createPeriodicWave(real,imag);
  const o=ac.createOscillator();o.setPeriodicWave(wave);o.frequency.value=freq(midi);
  const vibrato=ac.createOscillator(),depth=ac.createGain();vibrato.frequency.value=4.7;depth.gain.setValueAtTime(0,time);depth.gain.linearRampToValueAtTime(5,time+.7);vibrato.connect(depth).connect(o.detune);o.connect(tone);
  envelope.gain.setValueAtTime(strength,time+Math.max(attack,duration-.1));envelope.gain.linearRampToValueAtTime(0,time+duration+release);o.start(time);vibrato.start(time);o.stop(time+duration+release+.1);vibrato.stop(time+duration+release+.1);oscillators.push(o,vibrato);
 }
 const v={envelope,oscillators,end:time+duration+release+.15,release(){let t=ac.currentTime;envelope.gain.cancelScheduledValues(t);envelope.gain.setTargetAtTime(0,t,.16)}};
 notes.push(v);setTimeout(()=>{envelope.disconnect();tone.disconnect();notes=notes.filter(x=>x!==v)},Math.max(0,(v.end-ac.currentTime)*1000+100));return v;
}
function switchMusic(){if(!ac)return;const old=musicBus;smooth(old.gain,0,.35);setTimeout(()=>old.disconnect(),700);musicBus=makeBus(channels.music,0);smooth(musicBus.gain,1,.6);beat=0;melodyBeat=0;melodyIndex=0;nextBeat=ac.currentTime+flightDuration()+.12;scheduledPulses=[];restartScore();if(typeof resetPearls==='function')resetPearls();}
function schedule(){if(!playing||ac.state!=='running')return;const song=tracks[trackIndex];if(song.score){scheduleScore(song);return}const step=60/song.bpm;
 if(nextBeat<ac.currentTime-.2){nextBeat=ac.currentTime+flightDuration()+.12;scheduledPulses=[];}
 while(nextBeat<ac.currentTime+flightDuration()+.16){const chord=song.chords[Math.floor(beat/8)%4];
  if(experience!=='catch'&&beat%4===0){voice(chord[0]-12,nextBeat,step*3.2,musicBus,.045,'piano');chord.forEach((n,i)=>voice(n,nextBeat+i*.035,step*3.0,musicBus,.025,instrument==='violin'?'violin':'piano'))}
  if(experience!=='catch'&&instrument==='piano'&&beat%2===0)voice(chord[(beat/2)%3]+12,nextBeat,step*1.25,musicBus,.035,'piano');
  if(beat>=melodyBeat){let [n,len]=song.melody[melodyIndex%song.melody.length];if(experience!=='catch')voice(n,nextBeat,step*len*.83,musicBus,instrument==='piano'?.25:.115);scheduledPulses.push({at:nextBeat,n,duration:step*len*.83,id:melodyIndex,flight:flightDuration()});melodyBeat=beat+len;melodyIndex++}
  beat+=.5;nextBeat+=step*.5;
 }
 if(timerEnd&&Date.now()>=timerEnd){setPlaying(false);$('#status').textContent='定时结束，花园为你保留安静。';timerEnd=0}
}
async function setPlaying(want){try{if(want){if(!ac)initializeAudio();await ac.resume();playing=true;switchMusic();smooth(master.gain,muted?0:levels.master,.9);if(nextBeat<ac.currentTime){nextBeat=ac.currentTime+.12}clearInterval(schedulerId);schedulerId=setInterval(schedule,45);schedule();if(pauseTimer){timerEnd=Date.now()+pauseTimer;pauseTimer=0}else if(!timerEnd&&+$('#timer').value)timerEnd=Date.now()+(+$('#timer').value)*60000;}else{playing=false;plateFollowing=false;catchGesture=null;clearInterval(schedulerId);if(ac){smooth(master.gain,0,.45);notes.forEach(v=>v.release());scheduledPulses=[];if(typeof resetPearls==='function')resetPearls()}if(timerEnd){pauseTimer=Math.max(0,timerEnd-Date.now());timerEnd=0}}
 $('#start').textContent=playing?'Ⅱ 暂停聆听':'♫ 继续聆听';$('#status').textContent=playing?'正在播放 · '+tracks[trackIndex].name:'已暂停，随时回来听一会儿';$('#sceneTitle').textContent=playing?tracks[trackIndex].name+' · '+(instrument==='piano'?'钢琴':'小提琴'):'珠落玉盘 · 余音待续';
 }catch(e){playing=false;$('#status').textContent='声音暂未开启，请再次点击。';console.error(e)}}
$('#start').onclick=()=>setPlaying(!playing);
$('#mute').onclick=()=>{muted=!muted;$('#mute').textContent=muted?'已静音':'声音开';$('#mute').setAttribute('aria-pressed',String(muted));if(ac)smooth(master.gain,playing&&!muted?levels.master:0,.25)};
function selectButtons(key,value){$$('[data-'+key+']').forEach(b=>{let active=b.dataset[key]===String(value);b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))})}
$$('[data-instrument]').forEach(b=>b.onclick=()=>{instrument=b.dataset.instrument;selectButtons('instrument',instrument);if(ac){holdVoice?.release();switchMusic()}$('#sceneTitle').textContent=tracks[trackIndex].name+' · '+(instrument==='piano'?'钢琴':'小提琴')});
$$('[data-track]').forEach(b=>b.onclick=()=>{trackIndex=+b.dataset.track;selectButtons('track',trackIndex);if(ac)switchMusic();$('#sceneTitle').textContent=tracks[trackIndex].name+' · '+(instrument==='piano'?'钢琴':'小提琴');if(playing)$('#status').textContent='正在播放 · '+tracks[trackIndex].name});
$$('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;selectButtons('mode',mode);holdVoice?.release();if(ac)smooth(channels.touch.gain,mode==='play'?levels.touch:0,.25);$('#modeHint').textContent=mode==='play'?'大约五颗里一颗大珠可捏，放着也会自然消散。':'旋律自在流淌，触碰只留下光与余韵。'});
function levelInput(key,value){levels[key]=value/100;const input=$('#'+key);input.value=value;input.style.background=`linear-gradient(to right,#b0c58f ${value}%,#365047 ${value}%)`;$('#'+key+'Out').textContent=value+'%';if(ac){if(key==='master')smooth(master.gain,playing&&!muted?levels.master:0);else smooth(channels[key].gain,channelLevel(key))}}
for(const key of Object.keys(levels)){$('#'+key).oninput=e=>levelInput(key,+e.target.value);levelInput(key,Math.round(levels[key]*100))}
$('#restore').onclick=()=>{for(const [k,v]of Object.entries({music:35,water:25,wind:15,touch:30,master:45}))levelInput(k,v)};
$('#timer').onchange=()=>{pauseTimer=playing?0:+$('#timer').value*60000;timerEnd=playing&&+$('#timer').value?Date.now()+(+$('#timer').value)*60000:0};
$('#collapse').onclick=()=>{const collapsed=$('.panel').classList.toggle('collapsed');$('#collapse').textContent=collapsed?'+':'−';$('#collapse').setAttribute('aria-expanded',String(!collapsed))};
function currentChord(){const song=tracks[trackIndex];return (song.chords||[[48,52,55],[45,48,52],[53,57,60],[43,47,50]])[Math.floor(Math.max(0,beat-1)/8)%4]}
function touchNote(index,sustain=false){if(!playing||mode!=='play'||!ac)return null;let now=ac.currentTime;if(now-lastTouch<.18)return null;lastTouch=now;const chord=currentChord(),n=chord[index%3]+12+(index%5===4?12:0),step=60/tracks[trackIndex].bpm/2;let at=now+.025;const nearest=nextBeat-step*Math.round((nextBeat-at)/step);if(nearest>now&&nearest-now<.09)at=nearest;return voice(n,at,sustain?1.6:.65,channels.touch,instrument==='violin'?.16:.25)}
