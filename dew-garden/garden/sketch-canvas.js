'use strict';
// Draw against the same physics/collision geometry used by the original dish.
drawPlate=function(time){
 c.save();c.translate(plate.x,plate.y);const r=plate.rx,ry=plate.ry;
 c.fillStyle='#71826312';c.beginPath();c.ellipse(3,ry*.49,r*1.02,ry*.95,0,0,Math.PI*2);c.fill();
 c.fillStyle='#e3e8da';c.strokeStyle='#626e58';c.lineWidth=1.5;c.beginPath();c.ellipse(0,9,r,ry,0,0,Math.PI*2);c.fill();c.stroke();
 c.fillStyle='#fdfdf6';c.beginPath();c.ellipse(0,0,r,ry,0,0,Math.PI*2);c.fill();c.stroke();
 c.strokeStyle='#b6bfab';c.lineWidth=.8;c.beginPath();c.ellipse(1,-1,r*.956,ry*.94,.004,0,Math.PI*2);c.stroke();
 c.fillStyle='#edf2e5';c.beginPath();c.ellipse(0,0,r*.86,ry*.81,0,0,Math.PI*2);c.fill();c.strokeStyle='#96a488';c.stroke();
 c.save();c.beginPath();c.ellipse(0,0,r*.84,ry*.79,0,0,Math.PI*2);c.clip();c.strokeStyle='#62795518';
 for(let i=0;i<5;i++){c.beginPath();for(let x=-r;x<=r;x+=8){const y=(i-2)*ry*.29+Math.sin(x*.022+i+(reduced?0:time*.23))*2;x===-r?c.moveTo(x,y):c.lineTo(x,y)}c.stroke()}c.restore();
 c.fillStyle='#748267';c.font='12px serif';c.textAlign='center';c.fillText(window.DewLanguage.translate('慢 慢 听'),0,ry*.60);c.restore();
};
drawLeaf=function(x,y,r,rotation,time){
 c.save();c.translate(x,y);c.rotate(rotation+(reduced?0:Math.sin(time*.3)*.018));c.scale(1,.6);c.strokeStyle='#6f805e';c.lineWidth=1.3;c.fillStyle='#edf1e5';
 c.beginPath();c.moveTo(-r,0);c.bezierCurveTo(-r*.65,-r*.8,r*.45,-r*.9,r,0);c.bezierCurveTo(r*.35,r*.7,-r*.6,r*.7,-r,0);c.fill();c.stroke();
 c.beginPath();c.moveTo(-r*1.16,0);c.quadraticCurveTo(0,-r*.08,r*.9,0);c.stroke();c.strokeStyle='#7c8d6b80';c.lineWidth=.8;
 for(let i=-2;i<3;i++){const xx=i*r*.22;c.beginPath();c.moveTo(xx,0);c.lineTo(xx+r*.17,-r*(.40-Math.abs(i)*.07));c.moveTo(xx,0);c.lineTo(xx+r*.17,r*(.35-Math.abs(i)*.06));c.stroke()}c.restore();
};
const originalDrawPearl=drawPearl;
drawPearl=function(p,alpha=1){
 if(p.interactive){originalDrawPearl(p,alpha);return}
 c.save();c.translate(p.x,p.y);const size=p.impacted?clamp((1.8-p.age)/.35,.001,1):1;c.scale(size,size);
 c.fillStyle='#3c4a2e16';c.beginPath();c.ellipse(1,p.r*.92,p.r*.85,p.r*.23,0,0,Math.PI*2);c.fill();
 c.fillStyle=['#e2e9d7','#f1e7ce','#dce5e5','#eadfdc'][Math.abs(p.n)%4];c.strokeStyle='#6e795e';c.lineWidth=1.1;c.beginPath();c.arc(0,0,p.r,0,Math.PI*2);c.fill();c.stroke();
 c.strokeStyle='#fffef6';c.lineWidth=1.7;c.beginPath();c.arc(0,0,p.r*.62,Math.PI*1.08,Math.PI*1.52);c.stroke();c.restore();
};
