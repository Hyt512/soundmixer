/* Shared, deterministic transport for the three-part rehearsal. */
(()=>{'use strict';
window.lifeRehearsal=value=>{
 const v=value||{};
 return{version:1,step:Number.isInteger(v.step)?Math.max(0,Math.min(1,v.step)):0,round:Number.isInteger(v.round)?Math.max(0,Math.min(4,v.round)):0,pattern:v.pattern===0?0:1,chordVoice:v.chordVoice===3?3:0,soft:!!v.soft,slow:!!v.slow,space:!!v.space,ready:!!v.ready};
};
window.lifeCowSettings=p=>{const v=lifeRehearsal(p?.rehearsal);return{pattern:v.pattern,chordVoice:v.chordVoice,bpm:v.slow?52:p?.bpm||60,melody:v.soft?52:70,chords:v.soft?34:48,bass:v.soft?22:35}};
window.lifeCowCall=(p,round=0)=>{
 const t=lifeBase(p),[bass,notes]=t.bars[round%Math.min(4,t.bars.length)];
 return notes.map((midi,i)=>({midi,beats:t.step,...(i===0?{bass,chord:lifeHarmonyFor(t.id,bass),harmonyBeats:notes.length*t.step}:{}),part:'cow'}));
};
window.lifeCowReply=(p,round=0)=>{
 const notes=p.cowOriginal?p.notes.filter(n=>n.bar===round+1):p.notes.slice(round*16,round*16+16);
 return notes.map(n=>({...n,part:'you',...(n.chord?{harmonyBeats:n.harmonyBeats??4}:{})}));
};
window.lifeCowSequence=p=>{
 const v=lifeRehearsal(p?.rehearsal),sequence=[];
 for(let i=0;i<4;i++){sequence.push(...lifeCowCall(p,i),{midi:null,beats:v.space?2:.5,part:'breath'},...lifeCowReply(p,i));if(v.space)sequence.push({midi:null,beats:2,part:'breath'})}
 return sequence;
};
window.lifeCowAccompaniment=(event,beat,pattern)=>{if(!event.chord)return[];const chord=event.chord,span=(event.harmonyBeats||4)*beat,low=chord.map(n=>n-12);const events=pattern?[0,1,2,1,0,1,2,1].map((degree,i)=>({midi:low[degree]+(i>=4?12:0),offset:i*span/8,duration:span/8*.48,level:1})): [{midi:[low[0],low[1],chord[2],chord[0]],offset:0,duration:span*.97,level:1}];events.push({midi:(event.bass??chord[0])-12,offset:0,duration:span*.85,level:.46,bass:true});return events};
window.lifeCowBrief=p=>{const v=lifeRehearsal(p?.rehearsal);return[v.pattern?'流动的分解和弦':'铺开的长和弦',v.chordVoice===3?'弦乐伴奏':'钢琴伴奏',v.soft?'轻一点':'',v.slow?'慢一点':'',v.space?'多留一点空白':''].filter(Boolean).join(' · ')};
})();
