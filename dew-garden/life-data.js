(()=>{'use strict';
window.LIFE_MODES=[
{id:'kitchen',name:'厨房里',title:'给牛煮一碗会唱歌的汤',action:'搅一圈汤',hint:'拖着勺子慢慢搅，或捏一颗料珠。每一下都能留进小曲。',reply:'这一圈，变成下一句。',photo:'kitchen',x:65,y:70,words:['蘑菇','胡萝卜','一小撮留白'],ending:'端着这碗小曲，去给牛听。',cow:'这碗汤的旋律，\n是你刚才搅出来的。'},
{id:'downstairs',name:'楼下',title:'踩着影子，走一小段',action:'踩一下手绘脚印',hint:'点地上的脚印，或拖着脚印走两步。走到哪儿，曲子就记到哪儿。',reply:'这一小步，也有自己的节奏。',photo:'downstairs',x:48,y:77,words:['路过','转个弯','停一停'],ending:'把楼下的脚步，弹给牛听。',cow:'刚才走过的小路，\n现在变成琴谱了。'},
{id:'shade',name:'树荫下',title:'给树荫留一阵小风',action:'碰一下手绘叶子',hint:'轻碰叶子，或拖着枝条晃一晃。叶子接住一声，小曲就多一笔。',reply:'风经过这里，也留了一声。',photo:'shade',x:66,y:51,words:['一片叶','一束光','坐一会儿'],ending:'让牛听听，你留住的这阵风。',cow:'这一段有树荫，\n还有你刚才留的风。'},
{id:'court',name:'球场旁',title:'球落下来，刚好是一拍',action:'轻拍手绘球',hint:'点一下球，看它慢慢落下。捏珠和拍球都能接进同一段小曲。',reply:'不用赶，球自己会落下来。',photo:'court',x:57,y:64,words:['轻拍','弹一下','场边听听'],ending:'把场边的节奏，带去小音乐会。',cow:'刚才那颗球，\n弹到我的琴谱里了。'},
{id:'book',name:'书架间',title:'翻一页，给旋律一点空白',action:'翻一下手绘书页',hint:'轻点书页，一页接一声。点「留一小段空白」，这段停顿也会被带走。',reply:'这一页读到这里，就很好。',photo:'book',x:48,y:66,words:['翻一页','夹书签','读两行'],ending:'请牛听听，这页没有写满的小曲。',cow:'谱子里的空白，\n是你留的书签。'},
{id:'window',name:'窗边',title:'放一架带着琴声的纸飞机',action:'放一架手绘纸飞机',hint:'拖着纸飞机划一条小路，松手让它出发。也可以只轻点一下。',reply:'这一声，沿着窗外走远一点。',photo:'window',x:66,y:34,words:['折一下','放出去','望一望'],ending:'纸飞机把这句曲子，送到牛面前。',cow:'窗外带来的那一句，\n我收到啦。'},
{id:'water',name:'水面上',title:'一声琴音，一圈涟漪',action:'点一下手绘水面',hint:'轻点水滴，或在水面物件上慢慢拖动。涟漪散开，音符留下来。',reply:'涟漪散开了，这一声还在。',photo:'water',x:66,y:77,words:['一点水','一圈纹','看倒影'],ending:'让牛听听，这圈涟漪里的旋律。',cow:'这一圈涟漪，\n我用琴接住了。'}
];
window.LIFE_TUNES_OLD=[{id:'star',name:'小星星 · 留一小句',bpm:66,notes:[60,60,67,67,69,69,67,65,65,64,64,62,62,60],lengths:[1,1,1,1,1,1,2,1,1,1,1,1,1,2]},{id:'joy',name:'欢乐颂 · 慢慢走',bpm:64,notes:[64,64,65,67,67,65,64,62,60,60,62,64,64,62,62],lengths:[1,1,1,1,1,1,1,1,1,1,1,1,1.5,.5,2]},{id:'field',name:'给今天的小调',bpm:60,notes:[60,64,67,64,62,60,64,67,69,67,64,60],lengths:[1,1,1,2,1,1,1,1,2,1,1,2]}];
window.LIFE_TUNES=LIFE_REPERTOIRE.map(t=>({...t,notes:t.bars.flatMap(b=>b[1]).filter(n=>n!==null).map(n=>{n=Array.isArray(n)?Math.max(...n):n;while(n<60)n+=12;while(n>72)n-=12;return n}),lengths:[]}));
window.lifeValidate=p=>p&&LIFE_MODES.some(m=>m.id===p.mode)&&typeof p.name==='string'&&Array.isArray(p.notes)&&p.notes.length>0&&p.notes.length<=128&&p.notes.every(n=>(Number.isInteger(n.midi)&&n.midi>=60&&n.midi<=72||n.midi===null)&&Number.isFinite(n.beats)&&n.beats>=.5&&n.beats<=2);
})();
