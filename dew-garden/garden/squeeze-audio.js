'use strict';
let squeezeBuffers=[],squeezeLoading=null,lastSqueezeTime=-10,squeezeVariant=0,squeezeVoices=[];
function prepareSqueezeSounds(){if(squeezeLoading)return squeezeLoading;squeezeLoading=Promise.all([1,2,3,4].map(async i=>{const response=await fetch('sounds/squeeze-'+i+'.wav');if(!response.ok)throw new Error('Squeeze audio unavailable');return ac.decodeAudioData(await response.arrayBuffer())})).then(buffers=>{squeezeBuffers=buffers}).catch(error=>{squeezeLoading=null;console.error(error);$('#status').textContent='捏珠音效加载失败，再点一次可重试。'});return squeezeLoading}
function playSqueezeSound(){if(!ac||!playing||mode!=='play'||muted)return;const time=ac.currentTime;if(time-lastSqueezeTime<.16)return;lastSqueezeTime=time;if(!squeezeBuffers.length){prepareSqueezeSounds().then(()=>{if(squeezeBuffers.length&&playing&&mode==='play'&&!muted){lastSqueezeTime=-10;playSqueezeSound()}});return}const source=ac.createBufferSource(),gain=ac.createGain();source.buffer=squeezeBuffers[squeezeVariant++%squeezeBuffers.length];gain.gain.value=.9;source.connect(gain).connect(channels.touch);source.start();squeezeVoices.push(source);if(squeezeVoices.length>3){try{squeezeVoices.shift().stop()}catch{}}source.onended=()=>{source.disconnect();gain.disconnect();squeezeVoices=squeezeVoices.filter(v=>v!==source)}}
// The exposed core has a soft, continuous squelch rather than shell crackle.
let claySoundBuffers=[],lastClaySoundTime=-10,claySoundVariant=0,claySoundVoices=[];
function prepareClaySounds(){
 if(claySoundBuffers.length||!ac)return;
 for(let variant=0;variant<4;variant++){
  const duration=.44+variant*.025,buffer=ac.createBuffer(1,Math.ceil(ac.sampleRate*duration),ac.sampleRate),data=buffer.getChannelData(0);let phase=0,formant=0,soft=0;
  for(let i=0;i<data.length;i++){
   const t=i/ac.sampleRate,u=t/duration;
   // Two rounded liquid pockets, with pitch falling as pressure is released.
   const first=Math.max(0,(t-.015)/.035)*Math.exp(-Math.max(0,t-.015)/.10);
   const second=Math.max(0,(t-.205)/.032)*Math.exp(-Math.max(0,t-.205)/.058)*.48;
   const envelope=(first+second)*Math.min(1,(duration-t)/.08);
   const f=(95+variant*5)+110*Math.exp(-t/.065)+42*Math.exp(-(((t-.22)/.055)**2));
   phase+=2*Math.PI*f/ac.sampleRate;formant+=2*Math.PI*(260+230*Math.exp(-t/.09))/ac.sampleRate;
   soft+=.09*((Math.random()*2-1)-soft);
   const rounded=Math.sin(phase)*.64+Math.sin(phase*2+.3)*.15+Math.sin(formant)*.10;
   data[i]=Math.tanh((rounded+soft*.08)*envelope)*.54;
  }
  claySoundBuffers.push(buffer);
 }
}
function playClaySound(strength=1){
 if(!ac||!playing||mode!=='play'||muted)return;
 const time=ac.currentTime;if(time-lastClaySoundTime<.29)return;lastClaySoundTime=time;prepareClaySounds();
 const source=ac.createBufferSource(),gain=ac.createGain(),low=ac.createBiquadFilter(),high=ac.createBiquadFilter();source.buffer=claySoundBuffers[claySoundVariant++%claySoundBuffers.length];source.playbackRate.value=.92+Math.random()*.13;
 low.type='lowpass';low.frequency.setValueAtTime(1050,time);low.frequency.exponentialRampToValueAtTime(580,time+.25);low.frequency.linearRampToValueAtTime(740,time+.43);low.Q.value=.65;
 high.type='highpass';high.frequency.value=70;high.Q.value=.4;gain.gain.value=.95*Math.max(.35,Math.min(1,strength));
 if(typeof musicBus!=='undefined'&&musicBus?.gain){musicBus.gain.cancelScheduledValues(time);musicBus.gain.setTargetAtTime(.88,time,.07);musicBus.gain.setTargetAtTime(1,time+.46,.18)}
 source.connect(high).connect(low).connect(gain).connect(channels.touch);source.start(time+.005);claySoundVoices.push(source);
 if(claySoundVoices.length>2){try{claySoundVoices.shift().stop()}catch{}}
 source.onended=()=>{source.disconnect();low.disconnect();high.disconnect();gain.disconnect();claySoundVoices=claySoundVoices.filter(v=>v!==source)};
}
