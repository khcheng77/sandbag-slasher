'use strict';
/* 小棍子當刀。游標＝兩隻前臂往前延伸的交會處（雙手握棍時就是握棍的位置），往哪揮就往哪砍。只做計算，不碰畫面。
   單手揮也可以：兩手分開時，取動得快的那隻。
   座標：相對兩肩中間，除以肩寬。x 向右為正（玩家自己的右邊），y 向上為正。 */
(function(root){
const TUNE={
 window:.11,  // 看最近多久的移動（秒）
 speed:4,     // 揮多快才算一刀（肩寬／秒）
 dist:.45,    // 移動多遠才算一刀（肩寬）
 gap:.16,     // 兩刀最短間隔（秒）
 tip:.3,      // 前臂往前延伸多少當握棍點（前臂長的比例）
 near:.9,     // 兩手腕多近算雙手握棍（肩寬）
 vis:.3       // 可見度低於這個值就當沒拍到
};
class Stick{
 constructor(motion,opt){this.mo=motion;this.tune=Object.assign({},TUNE,opt||{});this.reset()}
 reset(){this.mo.reset();this.B=[];this.ws=[];this.main=1;this.prev=[null,null];this.sp=[0,0];this.armed=true;this.last=null;this.cur={x:0,y:-1,ok:false,two:false,speed:0}}
 update(lm,a,t){
  const r=this.mo.update(lm,a,t),swings=[];this.point(lm,a,t);if(r.ready&&this.cur.ok)this.swing(swings,t);
  return{r,events:r.events,swings,cur:this.cur};
 }
 point(lm,a,t){
  const T=this.tune,c=this.cur,v=i=>lm[i].visibility??1;
  if(!lm||Math.min(v(11),v(12))<.3)return this.lost(t);
  this.ws.push({t,w:Math.hypot((lm[11].x-lm[12].x)*a,lm[11].y-lm[12].y)});while(t-this.ws[0].t>1.5)this.ws.shift();
  const q=this.ws.map(o=>o.w).sort((x,y)=>x-y),W=Math.max(.02,q[Math.floor((q.length-1)*.8)]),mx=(lm[11].x+lm[12].x)/2,my=(lm[11].y+lm[12].y)/2,P=i=>({x:(mx-lm[i].x)*a/W,y:(my-lm[i].y)/W});
  const H=[[13,15],[14,16]].map(([e,w],i)=>{
   if(v(w)<T.vis){this.prev[i]=null;this.sp[i]=0;return null}
   const p=P(w),o=this.prev[i];this.sp[i]=o&&t>o.t?this.sp[i]*.5+Math.hypot(p.x-o.x,p.y-o.y)/(t-o.t)*.5:0;this.prev[i]={x:p.x,y:p.y,t};
   if(v(e)>=.3){const k=P(e);return{w:p,x:p.x+(p.x-k.x)*T.tip,y:p.y+(p.y-k.y)*T.tip}}return{w:p,x:p.x,y:p.y};
  });
  let two=!!(H[0]&&H[1])&&Math.hypot(H[0].w.x-H[1].w.x,H[0].w.y-H[1].w.y)<T.near,n;
  if(two)n={x:(H[0].x+H[1].x)/2,y:(H[0].y+H[1].y)/2};
  else{const o=1-this.main;if(H[o]&&(!H[this.main]||this.sp[o]>this.sp[this.main]+2)){this.main=o;this.B=[]}n=H[this.main]}
  if(!n)return this.lost(t);
  if(two!==c.two)this.B=[]; // 換握法時位置會跳，不算揮
  c.two=two;c.x=n.x;c.y=n.y;c.ok=true;this.seen=t;
  // 影像糊掉時手會瞬間跳到下面又回來：跳回來就刪掉那一張
  {const B=this.B,k=B.length,f=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);if(k>1&&f(B[k-2],B[k-1])>1&&f(B[k-2],B[k-1])+f(B[k-1],n)>f(B[k-2],n)*1.8+.6)B.pop()}
  this.B.push({t,x:n.x,y:n.y});while(t-this.B[0].t>.3)this.B.shift();
 }
 lost(t){if(t-(this.seen??-9)>.2){this.cur.ok=false;this.cur.speed=0;this.B=[]}}
 swing(out,t){
  const T=this.tune,B=this.B,p=B[B.length-1],L=this.last;if(!p||p.t!==t||B.length<2)return;
  let b=null;for(const o of B)if(t-o.t<=T.window&&t>o.t){b=o;break}
  if(!b){b=B[B.length-2];if(t-b.t>.21)return}
  const dx=p.x-b.x,dy=p.y-b.y,d=Math.hypot(dx,dy),s=d/(t-b.t);this.cur.speed=s;
  {const q=B[B.length-2],k=q.y-p.y;if(k>1.1&&Math.abs(p.x-q.x)<.5*k&&p.y<-.4)return} // 一張內垂直掉很多，等下一張確認
  // 停下來，或往回揮，就能再出一刀：左右連揮會一刀一刀算
  if(!this.armed&&(s<T.speed*.6||(L&&d>.3&&(dx*L.dx+dy*L.dy)<0)))this.armed=true;
  if(this.armed&&d>=T.dist&&s>=T.speed&&(!L||t-L.t>=T.gap)){this.armed=false;this.last={t,dx:dx/d,dy:dy/d};out.push({ang:Math.atan2(dy,dx),speed:s,x0:b.x,y0:b.y,x1:p.x,y1:p.y})}
 }
}
root.Stick=Stick;root.STICK_TUNE=TUNE;
})(typeof window==='undefined'?globalThis:window);
