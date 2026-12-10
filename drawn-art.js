/* Original raster drawings. This module only places/crops images; it draws no artwork. */
(()=>{'use strict';
const base=new URL('./drawn-assets/',document.currentScript.src),sheets={};
for(const name of ['game-sprites','prop-sprites','ui-sprites']){const img=new Image();img.src=new URL(name+'.webp',base);sheets[name]=img}
const groups={
 'game-sprites':['pearl','pearl-stripe','pearl-dark','crisp','crack-one','crack-two','crack-three','clay','plate','ripple','shell','trail','indent','touch','knot','notes'],
 'prop-sprites':['spoon','steps','leaf','ball','book','plane','water','sun','cloud','star','flower','grass','bottle','piano','person','headphones'],
 'ui-sprites':['white-key','black-key','focus','slider','play','pause','back','next','check','note','underline','thread','envelope','paper','pointer','bubble']
};
const sprites={};for(const [sheet,names] of Object.entries(groups))names.forEach((name,i)=>sprites[name]={sheet,col:i%4,row:Math.floor(i/4)});
const aliases={page:'book',jar:'bottle',sprig:'grass',droplet:'water',footprints:'steps'};
function info(name){return sprites[aliases[name]||name]||sprites.star}
function url(name){return new URL(name,base).href}
function html(name,extra=''){const s=info(name);return `<span class="drawn-sprite ${extra}" aria-hidden="true" data-drawing="${name}" style="background-image:url('${url(s.sheet+'.webp')}')!important;background-position:${s.col*100/3}% ${s.row*100/3}%!important"></span>`}
function paint(name,ctx,x,y,width,height=width,rotation=0,alpha=1){const s=info(name),img=sheets[s.sheet];if(!img.complete||!img.naturalWidth)return false;const sw=img.naturalWidth/4,sh=img.naturalHeight/4;ctx.save();ctx.globalAlpha*=alpha;ctx.translate(x,y);ctx.rotate(rotation);ctx.drawImage(img,s.col*sw,s.row*sh,sw,sh,-width/2,-height/2,width,height);ctx.restore();return true}
const tiles=new Map();
function tile(name,size=256){const key=name+size;if(tiles.has(key))return tiles.get(key);const s=info(name),img=sheets[s.sheet];if(!img.complete||!img.naturalWidth)return null;const out=document.createElement('canvas');out.width=out.height=size;out.getContext('2d').drawImage(img,s.col*img.naturalWidth/4,s.row*img.naturalHeight/4,img.naturalWidth/4,img.naturalHeight/4,0,0,size,size);tiles.set(key,out);return out}
window.DrawnArt={url,html,paint,tile,info,sheets,ready:Promise.all(Object.values(sheets).map(img=>img.decode().catch(()=>{})))};
})();
