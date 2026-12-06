'use strict';
let plateFollowing=false,catchGesture=null;
function togglePlateFollowing(){plateFollowing=!plateFollowing;$('#burstLabel').textContent=plateFollowing?'移动已开启 · 再点圆盘暂停':'圆盘已停住 · 点一下继续';canvas.style.cursor=plateFollowing?'ew-resize':'pointer';}
function pointOnPlate(pos){return ((pos.x-plate.x)/plate.rx)**2+((pos.y-plate.y)/plate.ry)**2<=1.12}

function flightDuration(){return experience==='catch'?2.1:FALL_TIME}
function catchLayout(){if(experience!=='catch')return;plate.rx=Math.min(w*.23,145);plate.ry=plate.rx*.42;plate.x=w*.5;plate.y=h*.79;}
function moveCatchPlate(x){const before=plate.x;plate.x=clamp(x,plate.rx+8,w-plate.rx-8);const shift=plate.x-before;for(const p of pearls)if(p.impacted){p.x+=shift;p.targetX+=shift}for(const r of rings)r.x+=shift;}
function plateCanCatch(p){const radius=p.r||0,dx=(p.x-plate.x)/(plate.rx+radius),dy=(p.y-plate.y)/(plate.ry+radius);return dx*dx+dy*dy<=1}
function soundCaughtPearl(p){if(p.notePlayed||!playing||!ac||ac.state!=='running')return;p.notePlayed=true;voice(p.n,ac.currentTime+.008,p.duration,musicBus,instrument==='piano'?.25:.115);}
function setExperience(next){if(next===experience)return;if(active)release(true);experience=next;plateFollowing=false;catchGesture=null;notes.forEach(note=>note.release());scheduledPulses=[];pearls=[];rings=[];shellBits=[];focusPearl=null;resize();$$('[data-experience]').forEach(button=>{const selected=button.dataset.experience===next;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected))});$('.scene').classList.toggle('catch-mode',next==='catch');$('#heroDescription').innerHTML=next==='catch'?'点一下圆盘，开启移动接珠。<br>碰到盘面或盘沿，就有一声旋律。':'小珠随乐声流过，大珠偶尔来做客。<br>想捏就捏一会儿，静静听也很好。';$('.scene-caption div>span').textContent=next==='catch'?'点圆盘开始移动 · 再点暂停 · 接住才响':'小珠随乐流过 · 偶尔捏捏大珠 · 不必全部捏完';canvas.setAttribute('aria-label',next==='catch'?'接珠演奏。点击圆盘切换移动和暂停，开启移动后用鼠标、手指或左右键移盘。碰到盘面或盘沿就奏出音符。':'轻松捏珠。点击碎壳，按压软芯形成凹坑，拖动推动附近材料。');$('#experienceHint').textContent=next==='catch'?'点一下圆盘开启移动，再点一下停住；移动鼠标或手指来接珠。':'按哪里就凹下去，揉捏时周围软芯会鼓起。';$('#touchTip').textContent=next==='catch'?'移动盘子，让珠子落进一声旋律':'按压软芯 · 推开材料 · 随手捏一会儿';$('#interactionSetting').hidden=next==='catch';if(ac)switchMusic();$('#burstLabel').textContent='';}
$$('[data-experience]').forEach(button=>button.onclick=()=>setExperience(button.dataset.experience));
