/* 場景、稻草人、劍、特效。只管畫面，不管規則。 */
import * as T from './lib/three.module.js';
export {T};
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
let sd=5;const sr=()=>{sd=sd*16807%2147483647;return sd/2147483647}; // 固定亂數：每次場景一樣
export const SKY={top:'#4b3a78',mid:'#e5746a',low:'#ffc27a'},EZ=-3.5; // 稻草人的位置
const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};

export function world(canvas){
 const R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});R.localClippingEnabled=true;
 const S=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.05,400);S.fog=new T.Fog('#f0a074',14,120);S.add(cam);
 S.add(new T.HemisphereLight('#ffd9b0','#5a4a3a',2.1));
 const sun=new T.DirectionalLight('#ffb066',2.6);sun.position.set(-6,5,-9);S.add(sun);const fill=new T.DirectionalLight('#ffe9cf',1.5);fill.position.set(3,4,6);S.add(fill);
 // 天空與太陽
 const sky=new T.Mesh(new T.SphereGeometry(300,24,16),new T.MeshBasicMaterial({side:T.BackSide,fog:false,map:tex(1024,512,(x,w,h)=>{
  const g=x.createLinearGradient(0,0,0,h*.53);g.addColorStop(0,'#3b2f6b');g.addColorStop(.55,'#a4507c');g.addColorStop(.8,'#ee7d63');g.addColorStop(1,'#ffd08a');x.fillStyle=g;x.fillRect(0,0,w,h);
  for(let i=0;i<70;i++){const y=h*(.24+.24*sr()),X=sr()*w,L=60+sr()*200;x.fillStyle=`rgba(255,${150+sr()*70|0},${120+sr()*50|0},${.06+sr()*.16})`;x.beginPath();x.ellipse(X,y,L,2+sr()*7,0,0,7);x.fill()}
 })}));S.add(sky);
 const disc=new T.Mesh(new T.CircleGeometry(17,48),new T.MeshBasicMaterial({color:'#fff0c0',fog:false}));disc.position.set(-52,25,-200);S.add(disc);
 const glow=new T.Mesh(new T.PlaneGeometry(170,170),new T.MeshBasicMaterial({transparent:true,depthWrite:false,fog:false,map:tex(256,256,(x,w)=>{const g=x.createRadialGradient(w/2,w/2,10,w/2,w/2,w/2);g.addColorStop(0,'rgba(255,220,140,.85)');g.addColorStop(1,'rgba(255,190,110,0)');x.fillStyle=g;x.fillRect(0,0,w,w)})}));glow.position.set(-52,25,-201);S.add(glow);
 // 山
 for(const[z,h,c,o]of[[-170,30,'#a35a72',0],[-125,20,'#7b4766',7],[-85,11,'#59395a',3]]){
  const s=new T.Shape();s.moveTo(-220,-6);for(let i=0;i<=60;i++){const u=i/60;s.lineTo(-220+u*440,h*(.45+.3*Math.sin(u*9+o)+.18*Math.sin(u*23+o*2)+.09*Math.sin(u*51)))}s.lineTo(220,-6);
  const m=new T.Mesh(new T.ShapeGeometry(s),new T.MeshBasicMaterial({color:c,fog:false}));m.position.z=z;S.add(m)}
 // 水田、田埂
 const water=new T.Mesh(new T.PlaneGeometry(260,200),new T.MeshBasicMaterial({map:tex(512,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#ffc58a');g.addColorStop(.35,'#d97f6c');g.addColorStop(1,'#5b4468');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<260;i++){x.fillStyle=`rgba(255,225,180,${sr()*.18})`;x.fillRect(sr()*w,sr()*h,20+sr()*90,1)}})}));water.rotation.x=-Math.PI/2;water.position.set(0,-.12,-96);S.add(water);
 const mud=tex(256,256,(x,w,h)=>{x.fillStyle='#8a5f3e';x.fillRect(0,0,w,h);for(let i=0;i<1500;i++){x.fillStyle=['#7a5134','#9b6e49','#6b4530','#a97b52'][sr()*4|0];x.fillRect(sr()*w,sr()*h,2+sr()*6,1+sr()*3)}});mud.wrapS=mud.wrapT=T.RepeatWrapping;
 const lane=(x,z,w,l)=>{const t=mud.clone();t.repeat.set(w/2,l/2);const m=new T.Mesh(new T.BoxGeometry(w,.24,l),new T.MeshLambertMaterial({map:t}));m.position.set(x,-.12,z);S.add(m)};
 lane(0,-18,3.4,46);lane(0,-14,70,1.4);lane(0,-34,120,1.6);lane(-17,-40,1.3,70);lane(19,-40,1.3,70);
 // 稻子
 const blade=new T.BufferGeometry(),P=[],C=[];for(let i=0;i<7;i++){const a=i*.9,x=Math.cos(a)*.06,z=Math.sin(a)*.06,X=Math.cos(a)*.2,Z=Math.sin(a)*.2,w=.022;P.push(x-w,0,z,x+w,0,z,X,.5+.09*(i%3),Z);C.push(.24,.3,.12,.24,.3,.12,.86,.72,.28)}
 blade.setAttribute('position',new T.Float32BufferAttribute(P,3));blade.setAttribute('color',new T.Float32BufferAttribute(C,3));
 const N=5200,rice=new T.InstancedMesh(blade,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),N),M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler();
 for(let i=0,k=0;k<N&&i<60000;i++){const z=1-Math.pow(sr(),1.6)*62,x=(sr()-.5)*(26-z*1.1);if(Math.abs(x)<1.95||Math.abs(z+14)<1||Math.abs(z+34)<1.1||Math.abs(x+17)<.9||Math.abs(x-19)<.9)continue;const s=1+sr()*.7+(z<-20?.5:0);e.set(0,sr()*6,(sr()-.5)*.2);M.compose(new T.Vector3(Math.round(x/.34)*.34+(sr()-.5)*.07,-.13,Math.round(z/.42)*.42),q.setFromEuler(e),new T.Vector3(s,s,s));rice.setMatrixAt(k++,M)}S.add(rice);
 // 檳榔樹、電線桿、農舍
 const dark=new T.MeshLambertMaterial({color:'#4d3347'}),leaf=new T.MeshLambertMaterial({color:'#3f4a37',side:T.DoubleSide});
 const palm=(x,z,h)=>{const g=new T.Group(),t=new T.Mesh(new T.CylinderGeometry(.09,.16,h,7),dark);t.position.y=h/2;g.add(t);for(let i=0;i<9;i++){const l=new T.Mesh(new T.ConeGeometry(.34,2.7,4),leaf);l.scale.z=.12;const p=new T.Group();l.position.y=1.25;p.add(l);p.position.y=h;p.rotation.set(0,i*.7,0);const d=new T.Group();d.add(p);l.rotation.x=0;p.rotation.order='YXZ';p.rotation.x=.75+.35*(i%3);g.add(p)}g.position.set(x,-.1,z);S.add(g)};
 for(const[x,z,h]of[[-9,-17,7],[-11,-20,8.6],[-7.8,-22,7.6],[13,-25,8.4],[15,-23,7.2],[22,-36,9],[-24,-38,9],[9,-40,8]])palm(x,z,h);
 for(let i=0;i<4;i++){const p=new T.Group(),a=new T.Mesh(new T.CylinderGeometry(.1,.13,8,6),dark),b=new T.Mesh(new T.BoxGeometry(1.7,.1,.1),dark);a.position.y=4;b.position.y=7.3;p.add(a,b);p.position.set(6+i*7,0,-13-i*13);S.add(p)}
 {const g=new T.Group(),w=new T.Mesh(new T.BoxGeometry(7,2.6,4),new T.MeshLambertMaterial({color:'#b97b62'})),r=new T.Mesh(new T.ConeGeometry(5.6,1.9,4),new T.MeshLambertMaterial({color:'#7d3a38'}));w.position.y=1.3;r.position.y=3.4;r.rotation.y=Math.PI/4;r.scale.z=.7;const l=new T.Mesh(new T.PlaneGeometry(1,.9),new T.MeshBasicMaterial({color:'#ffe9a6'}));l.position.set(1.6,1.4,2.02);g.add(w,r,l);g.position.set(26,0,-44);S.add(g)}
 let W=0,H=0,pr=0;
 function size(max){const w=innerWidth,h=innerHeight,p=Math.min(devicePixelRatio||1,max);if(w===W&&h===H&&p===pr)return;W=w;H=h;pr=p;R.setPixelRatio(p);R.setSize(w,h,false);cam.aspect=w/h;cam.fov=w<h?82:60;cam.updateProjectionMatrix()}
 return{R,S,cam,size,rice};
}

/* ---------- 稻草人 ---------- */
const straw=tex(256,256,(x,w,h)=>{x.fillStyle='#c99a3f';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.strokeStyle=['#e8c465','#a87a2c','#f3d98a','#8c6322','#d8ac4c'][sr()*5|0];x.lineWidth=1+sr()*2;const X=sr()*w,Y=sr()*h;x.beginPath();x.moveTo(X,Y);x.lineTo(X+(sr()-.5)*16,Y+30+sr()*50);x.stroke()}});
const cloth=(a,b,c)=>tex(128,128,(x,w)=>{x.fillStyle=a;x.fillRect(0,0,w,w);x.globalAlpha=.55;x.fillStyle=b;for(let i=0;i<4;i++){x.fillRect(i*32,0,13,w);x.fillRect(0,i*32,w,13)}x.globalAlpha=.8;x.fillStyle=c;for(let i=0;i<4;i++){x.fillRect(i*32+20,0,3,w);x.fillRect(0,i*32+20,w,3)}});
const CL=[cloth('#a63d3a','#5e2230','#f0c987'),cloth('#33648a','#1f3655','#e9dcc0'),cloth('#4f7a4a','#2b4a3a','#f1d37c'),cloth('#7c4b86','#46295a','#f2b98a')];
const face=k=>tex(256,256,(x,w,h)=>{
 x.fillStyle='#d9b98a';x.fillRect(0,0,w,h);for(let i=0;i<w;i+=5){x.fillStyle=i%10?'#cfae7e':'#e2c598';x.fillRect(i,0,2,h);x.fillRect(0,i,w,1)}
 x.translate(w/2,h/2);x.strokeStyle='#3a2230';x.fillStyle='#3a2230';x.lineCap='round';x.lineWidth=7;
 for(const s of[-1,1]){x.save();x.translate(s*27,-10);if(k===0){for(const a of[-1,1]){x.beginPath();x.moveTo(-10,-10*a);x.lineTo(10,10*a);x.stroke()}}else if(k===1){x.beginPath();x.arc(0,0,11,0,7);x.fill();x.fillStyle='#fff3d6';x.beginPath();x.arc(3,-4,3.5,0,7);x.fill();x.fillStyle='#3a2230'}else{x.beginPath();x.moveTo(-13,-8*s);x.lineTo(13,8*s);x.stroke();x.beginPath();x.arc(0,8,6,0,7);x.fill()}x.restore()}
 x.lineWidth=5;x.beginPath();x.moveTo(-32,30);x.quadraticCurveTo(0,k===1?46:18+k*8,32,30);x.stroke();for(let i=-2;i<3;i++){x.beginPath();x.moveTo(i*13,26);x.lineTo(i*13,42);x.stroke()}
});
const FC=[face(0),face(1),face(2)];
const L=(o)=>new T.MeshLambertMaterial(Object.assign({side:T.DoubleSide},o));
export function scarecrow(kind,boss){
 const g=new T.Group(),st=L({map:straw}),wood=L({color:'#6e4a33'}),sh=L({map:CL[kind%4]}),fc=L({map:FC[kind%3]}),add=(geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);g.add(o);return o};
 add(new T.CylinderGeometry(.05,.07,1.3,8),wood,0,.4);add(new T.CylinderGeometry(.045,.045,2,8),wood,0,1.42,0,0,0,Math.PI/2);
 add(new T.CylinderGeometry(.27,.36,.72,14,3),sh,0,1.2);add(new T.CylinderGeometry(.34,.5,.42,16,1,true),st,0,.72);
 for(const s of[-1,1]){add(new T.CylinderGeometry(.15,.12,.62,10),sh,s*.5,1.42,0,0,0,Math.PI/2);add(new T.ConeGeometry(.17,.42,9,1,true),st,s*.92,1.42,0,0,0,s*Math.PI/2+Math.PI)}
 for(let i=0;i<14;i++){const a=i*.449;add(new T.ConeGeometry(.045,.34,4),st,Math.sin(a)*.45,.42,Math.cos(a)*.45,Math.cos(a)*.25+Math.PI,0,-Math.sin(a)*.25)}
 add(new T.CylinderGeometry(.2,.24,.1,12),st,0,1.6);const hd=add(new T.SphereGeometry(.29,22,16),fc,0,1.86);hd.scale.set(1,1.06,.95);hd.rotation.y=-Math.PI/2;
 add(new T.TorusGeometry(.2,.035,6,18),L({color:'#8d3b33'}),0,1.61,0,Math.PI/2);
 const k=kind%3;
 if(k===0||boss){const hat=L({map:straw,color:'#ffe2a0'});add(new T.ConeGeometry(.62,.36,22,1,true),hat,0,2.2)}
 else if(k===1){const tin=L({color:'#9fb0b8'});add(new T.CylinderGeometry(.24,.31,.36,18),tin,0,2.22);add(new T.TorusGeometry(.31,.022,6,20),tin,0,2.05,0,Math.PI/2)}
 else{const b=L({color:'#4a3a63'});add(new T.CylinderGeometry(.27,.29,.26,18),b,0,2.2);add(new T.CylinderGeometry(.5,.5,.03,22),b,0,2.08)}
 if(boss){add(new T.ConeGeometry(.42,.3,20,1,true),L({map:straw,color:'#ff9c7a'}),0,2.42);for(const s of[-1,1])add(new T.BoxGeometry(.42,1,.04),L({color:s<0?'#b23b34':'#d9a441'}),s*.3,1.15,-.3,.15,0,s*.12);g.scale.setScalar(1.28)}
 return g;
}
/* 照實際揮的角度切成兩半：複製兩份，各裁掉一邊，再補上切面 */
export function split(S,src,ang,y,out,{r=.3,color='#f0d27c',pw=1,mark=null}={}){
 const n=new T.Vector3(-Math.sin(ang),Math.cos(ang),0);if(n.y<0||(Math.abs(n.y)<.01&&n.x<0))n.negate(); // 上半和下半
 const cap=new T.MeshLambertMaterial({color,side:T.DoubleSide}),cg=new T.CircleGeometry(r,26);
 for(const s of[1,-1]){
  const h=src.clone(true),c=new T.Vector3(0,y,0),lp=new T.Plane().setFromNormalAndCoplanarPoint(n.clone().multiplyScalar(s),c),wp=new T.Plane(),mm=new Map();
  h.traverse(o=>{if(o.isMesh){if(!mm.has(o.material)){const m=o.material.clone();m.clippingPlanes=[wp];mm.set(o.material,m)}o.material=mm.get(o.material)}});
  const d=new T.Mesh(cg,cap);d.position.copy(c);d.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),n);d.scale.z=1;h.add(d);S.add(h);
  const v=[n.x*s*2.6*pw+Math.cos(ang)*1.6*(s>0?1:.4),(n.y*s>0?n.y*3.2:n.y*s*.6+.4)*pw,-.8],w=[-.5*s,(n.x*s)*-3-Math.cos(ang)*1.8*s];
  out.push({o:h,life:1.3,up(dt){h.position.x+=v[0]*dt;h.position.y+=v[1]*dt;h.position.z+=v[2]*dt;v[1]-=8*dt;h.rotation.x+=w[0]*dt;h.rotation.z+=w[1]*dt;h.updateMatrixWorld();wp.copy(lp).applyMatrix4(h.matrixWorld)},end(){S.remove(h);for(const m of mm.values())m.dispose()}});out[out.length-1].up(0);
 }
}
/* 砍在身上的痕跡 */
export function gash(g,ang,y,x=0){const m=new T.Group(),a=new T.Mesh(new T.PlaneGeometry(.92,.075),new T.MeshBasicMaterial({color:'#3a2030'})),b=new T.Mesh(new T.PlaneGeometry(.84,.034),new T.MeshBasicMaterial({color:'#ffe08a'}));b.position.z=.004;m.add(a,b);m.position.set(x,y,.375);m.rotation.z=ang;g.add(m)}
/* 丟過來的東西 */
const melon=tex(256,128,(x,w,h)=>{x.fillStyle='#4f8f3d';x.fillRect(0,0,w,h);x.strokeStyle='#1f4a2c';x.lineWidth=9;for(let i=0;i<9;i++){x.beginPath();for(let y=0;y<=h;y+=8)x.lineTo(i*32+Math.sin(y*.16+i)*5,y);x.stroke()}});
const FT=[{r:.3,map:melon,c:'#ff4d4d',j:'#ff6b5c',s:[1.15,1,1]},{r:.29,color:'#f08a24',c:'#ffc04d',j:'#ffb13d',s:[1.1,.85,1.1],stem:1},{r:.2,color:'#d8402f',c:'#ffd9b8',j:'#ff7a5c',s:[1,.95,1],stem:1},{r:.27,color:'#7a4fa0',c:'#e9d2ff',j:'#c79bff',s:[1,1.1,1],stem:1}];
export const FN=['西瓜','南瓜','番茄','芋頭'];
export function fruit(k){const f=FT[k],g=new T.Group(),m=new T.Mesh(new T.SphereGeometry(f.r,22,16),L(f.map?{map:f.map}:{color:f.color}));m.scale.set(...f.s);g.add(m);if(f.stem){const s=new T.Mesh(new T.CylinderGeometry(.02,.035,.12,6),L({color:'#3f6b35'}));s.position.y=f.r*f.s[1]+.03;g.add(s)}g.userData=f;return g}

/* ---------- 稻草碎屑 ---------- */
export function bits(S){
 const N=260,g=new T.BoxGeometry(.018,.2,.018),m=new T.InstancedMesh(g,new T.MeshBasicMaterial({color:'#fff'}),N),D=[],M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),one=new T.Vector3(),c=new T.Color();
 for(let i=0;i<N;i++){D.push({l:0});M.makeScale(0,0,0);m.setMatrixAt(i,M);m.setColorAt(i,c.set(['#f3d98a','#d8ac4c','#b98634','#ffe9ad'][i%4]))}m.frustumCulled=false;S.add(m);let k=0;
 return{burst(p,n,dir=[0,0],pw=1,col=null){for(let i=0;i<n;i++){const d=D[k++%N];d.l=d.L=rnd(.5,1.1);m.setColorAt((k-1)%N,c.set(col||['#f3d98a','#d8ac4c','#b98634','#ffe9ad'][i%4]));m.instanceColor.needsUpdate=true;d.p=[p.x+rnd(-.35,.35),p.y+rnd(-.35,.35),p.z+rnd(0,.35)];d.v=[(dir[0]*4+rnd(-2,2))*pw,(dir[1]*3+rnd(.2,3))*pw,rnd(0,2.4)];d.r=[rnd(6),rnd(6),rnd(-14,14)]}},
 up(dt){for(let i=0;i<N;i++){const d=D[i];if(d.l<=0)continue;d.l-=dt;d.v[1]-=6*dt;for(let j=0;j<3;j++)d.p[j]+=d.v[j]*dt;d.r[0]+=d.r[2]*dt;e.set(d.r[0],d.r[1],d.r[0]*.7);const s=Math.max(0,Math.min(1,d.l/d.L*2));M.compose(v.set(...d.p),q.setFromEuler(e),one.set(s,s,s));m.setMatrixAt(i,M)}m.instanceMatrix.needsUpdate=true}};
}

/* ---------- 提示：箭頭、光圈、紅地、橫線、閃躲 ---------- */
export function cues(S){
 const mat=(t,o={})=>new T.MeshBasicMaterial(Object.assign({map:t,transparent:true,depthTest:false,depthWrite:false,fog:false,side:T.DoubleSide},o));
 const chev=tex(512,256,(x,w,h)=>{for(const[c,l]of[['#26401b',54],['#b6f26a',30]]){x.strokeStyle=c;x.lineWidth=l;x.lineCap=x.lineJoin='round';for(const d of[70,210,350]){x.beginPath();x.moveTo(d,50);x.lineTo(d+80,h/2);x.lineTo(d,h-50);x.stroke()}}});
 const red=tex(128,512,(x,w,h)=>{x.fillStyle='rgba(255,38,24,.86)';x.fillRect(0,0,w,h);x.strokeStyle='#ffe2c4';x.lineWidth=12;for(let y=30;y<h;y+=96){x.beginPath();x.moveTo(16,y);x.lineTo(w/2,y+38);x.lineTo(w-16,y);x.stroke()}x.fillStyle='#ff3b28';x.fillRect(0,0,8,h);x.fillRect(w-8,0,8,h)});red.wrapT=T.RepeatWrapping;red.repeat.y=3;
 const mk=(g,m,o=10)=>{const e=new T.Mesh(g,m);e.visible=false;e.renderOrder=o;S.add(e);return e};
 const ch=mk(new T.PlaneGeometry(2,1),mat(chev),12);
 const gr=mk(new T.PlaneGeometry(3.4,17),mat(red,{depthTest:true}),2);gr.rotation.x=-Math.PI/2;gr.position.set(0,.03,-7);
 const wave=mk(new T.CylinderGeometry(.34,.34,3.4,14,1,true),new T.MeshBasicMaterial({color:'#ff4a30',fog:false}),3);wave.rotation.z=Math.PI/2;const w2=new T.Mesh(new T.CylinderGeometry(.46,.46,3.4,14,1,true),new T.MeshBasicMaterial({color:'#ffb14a',transparent:true,opacity:.5,fog:false,depthWrite:false}));wave.add(w2);
 const line=mk(new T.PlaneGeometry(7,.11),mat(null,{color:'#ffc53d'}),12);line.position.set(0,1.62,-1.7);const l2=new T.Mesh(new T.PlaneGeometry(7,.42),mat(null,{color:'#ffc53d',opacity:.28}));line.add(l2);
 const pole=mk(new T.CylinderGeometry(.06,.075,4.8,10),new T.MeshLambertMaterial({color:'#e8b84a'}),3);pole.geometry.translate(0,2.4,0);
 const bale=mk(new T.CylinderGeometry(.55,.55,1.1,18),new T.MeshLambertMaterial({map:straw}),3);
 const all=[ch,gr,wave,line,pole,bale];
 return{hide(){for(const o of all)o.visible=false},
 jump(t,imp){gr.visible=true;gr.material.opacity=.8+.2*Math.sin(t*14);red.offset.y=-t*.9;const u=(t-(imp-1.1))/1.1;wave.visible=u>0&&u<1.05;wave.position.set(0,.24,-14+u*13.6)},
 crouch(t,imp){line.visible=t<imp;line.material.opacity=.7+.3*Math.sin(t*14);const u=(t-(imp-.28))/.56;pole.visible=t>.25&&u<1.2;const a=u<0?2.1:2.1-4.2*Math.min(1.2,u);pole.position.set(0,1.62,EZ);pole.rotation.set(Math.PI/2,0,0);pole.rotation.order='YXZ';pole.rotation.y=a},
 dodge(dir,t,imp){ch.visible=true;ch.position.set(dir==='L'?-1.15:1.15,1.35,EZ+.9);ch.rotation.z=dir==='L'?Math.PI:0;ch.scale.setScalar(1+.08*Math.sin(t*14));const u=Math.max(0,(t-(imp-.75))/.75);bale.visible=u<1.04;bale.position.set(dir==='L'?.12:-.12,u?1.35+.9*Math.sin(Math.min(1,u)*Math.PI)*.5:2.75+.05*Math.sin(t*20),u?EZ+u*-EZ:EZ);bale.rotation.set(t*7,0,Math.PI/2)}};
}
/* 斬痕：畫面上沒有刀，只有揮過的痕跡。全部放在鏡頭座標、鏡頭前 1 公尺的平面上。
   trail：跟著手的細光帶，手停下來就消失。cut：每一刀留下的長斬痕，快速劃過，再慢慢變細消失。 */
export function slashes(cam){
 const Z=-1,mat=()=>new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,depthTest:false,fog:false,toneMapped:false}),C=(h,a)=>{const c=new T.Color(h);return[c.r,c.g,c.b,a]};
 const strip=(n,order)=>{const g=new T.BufferGeometry(),p=new Float32Array(n*6),c=new Float32Array(n*8),ix=[];for(let i=0;i<n-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);g.setIndex(ix);g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,4));const m=new T.Mesh(g,mat());m.frustumCulled=false;m.renderOrder=order;m.visible=false;cam.add(m);return{m,p,c,done(){g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true}}};
 // 三層：深色外框（在明亮的天空前也看得清楚）、彩色光、白色中心
 const COL={ice:[C('#241a3a',.5),C('#5fdcff',.92),C('#ffffff',1)],fire:[C('#3a0d0a',.55),C('#ff7a1a',.95),C('#fff3b0',1)]},LW=[1.5,1,.42];
 const N=30,pool=[];for(let i=0;i<9;i++)pool.push({L:[0,1,2].map(k=>strip(N,30+k)),t:9,life:.5});let pk=0;
 const TN=22,TL=[0,1,2].map(k=>strip(TN,26+k)),H=[],cur={x:0,y:0,on:false};let fire=false,gt=0;
 const v=new T.Vector3();
 return{
  fire(b){fire=!!b},
  // 世界座標換成斬痕平面上的位置
  at(x,y,z){cam.updateMatrixWorld();v.set(x,y,z);cam.worldToLocal(v);const k=Z/Math.min(v.z,-.3);return{x:v.x*k,y:v.y*k}},
  get cur(){return cur},
  cut(ang,p,size=1,big=false){
   const m=pool[pk++%pool.length];m.t=0;m.life=big?.62:.5;m.x=p.x;m.y=p.y;m.a=ang;m.len=.62*size*(big?1.2:1);m.w=.036*Math.sqrt(size)*(big?1.75:1);m.bend=(Math.cos(ang)>=0?1:-1)*(.07+Math.random()*.05)*size;m.c=COL[fire?'fire':'ice'];
  },
  clear(){for(const m of pool){m.t=9;for(const l of m.L)l.m.visible=false}H.length=0;for(const l of TL)l.m.visible=false},
  // x、y：手在斬痕平面上的位置，null 代表沒有手
  up(dt,p,k=36){
   gt+=dt;
   for(const m of pool){
    const u=m.t/m.life;if(u>1){if(m.L[0].m.visible)for(const l of m.L)l.m.visible=false;continue}m.t+=dt;
    const head=Math.min(1,m.t/.07),tail=Math.max(0,(u-.45)/.55)**2*.75,th=u<.2?1:1-((u-.2)/.8)**1.4,c=Math.cos(m.a),s=Math.sin(m.a);
    for(let k=0;k<3;k++){const l=m.L[k],col=m.c[k];l.m.visible=true;for(let i=0;i<N;i++){
     const q=tail+(head-tail)*i/(N-1),X=(q*2-1)*m.len,Y=m.bend*(1-(q*2-1)**2),dy=-m.bend*4*(q*2-1)/(2*m.len),nl=Math.hypot(1,dy),w=m.w*LW[k]*th*Math.max(0,Math.sin(Math.PI*Math.min(1,q*.94+.03)))**.75*(i===N-1&&head<1?.2:1)+(k===0?.003:0)*th;
     const nx=-dy/nl*w,ny=1/nl*w,put=(j,ax,ay)=>{l.p[j]=m.x+ax*c-ay*s;l.p[j+1]=m.y+ax*s+ay*c;l.p[j+2]=Z};put(i*6,X+nx,Y+ny);put(i*6+3,X-nx,Y-ny);
     const a=col[3]*Math.min(1,(1-u)*2.4);l.c.set([col[0],col[1],col[2],a,col[0],col[1],col[2],a],i*8)}l.done()}
   }
   // 跟手的光帶：只留最近 0.18 秒，手慢下來就自然縮掉
   if(p){if(!cur.on){cur.x=p.x;cur.y=p.y;H.length=0;cur.on=true}const f=1-Math.exp(-dt*k);cur.x+=(p.x-cur.x)*f;cur.y+=(p.y-cur.y)*f;H.unshift({x:cur.x,y:cur.y,t:gt})}else cur.on=false;
   while(H.length&&(gt-H[H.length-1].t>.18||H.length>TN))H.pop();
   let len=0;for(let i=1;i<H.length;i++)len+=Math.hypot(H[i].x-H[i-1].x,H[i].y-H[i-1].y);const on=H.length>2&&len>.1,g=Math.min(1,(len-.1)/.25),set=COL[fire?'fire':'ice'];
   for(let k=0;k<3;k++){const l=TL[k];l.m.visible=on;if(!on)continue;for(let i=0;i<TN;i++){const j=Math.min(i,H.length-1),a=H[j],b=H[Math.min(j+1,H.length-1)],o=H[Math.max(0,j-1)],dx=o.x-b.x,dy=o.y-b.y,d=Math.hypot(dx,dy)||1,e=i>=H.length?0:1-j/(H.length-1),w=.017*LW[k]*g*Math.sin(Math.PI*Math.min(1,e*.86))**.8,col=set[k];
    l.p.set([a.x-dy/d*w,a.y+dx/d*w,Z,a.x+dy/d*w,a.y-dx/d*w,Z],i*6);l.c.set([col[0],col[1],col[2],col[3]*e,col[0],col[1],col[2],col[3]*e],i*8)}l.done()}
  }};
}
