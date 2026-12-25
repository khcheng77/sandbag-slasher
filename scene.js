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
export function gash(g,ang,y,x=0){const m=new T.Group(),a=new T.Mesh(new T.PlaneGeometry(.74,.055),new T.MeshBasicMaterial({color:'#3a2030'})),b=new T.Mesh(new T.PlaneGeometry(.66,.022),new T.MeshBasicMaterial({color:'#ffe08a'}));b.position.z=.004;m.add(a,b);m.position.set(x,y,.375);m.rotation.z=ang;g.add(m)}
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
/* 刀光 */
export function flash(S){
 const t=tex(512,256,(x,w,h)=>{x.translate(w/2,h*1.25);for(const[r,c]of[[260,'rgba(139,233,255,.5)'],[250,'rgba(210,248,255,.85)'],[243,'#fff']]){x.fillStyle=c;x.beginPath();x.arc(0,0,r,-Math.PI*.92,-Math.PI*.08);x.arc(0,60,r-32,-Math.PI*.1,-Math.PI*.9,true);x.fill()}});
 const m=new T.Mesh(new T.PlaneGeometry(3.6,1.8),new T.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false,fog:false,side:T.DoubleSide}));m.renderOrder=20;m.visible=false;S.add(m);let a=9;
 return{go(ang,x,y,z,fire,big=1){a=0;m.visible=true;m.position.set(x,y,z);m.rotation.z=ang;m.userData={x:1,b:big};m.material.color.set(fire?'#ffb347':'#ffffff')},up(dt){if(!m.visible)return;a+=dt;const u=a/.24;if(u>1){m.visible=false;return}m.material.opacity=1-u*u;const s=(.75+u*.5)*m.userData.b;m.scale.set(s,s*(1-u*.5),1)}};
}
/* 劍：放在鏡頭座標裡，跟著手平滑移動，後面拖一條光 */
export function sword(cam){
 const g=new T.Group(),steel=new T.MeshStandardMaterial({color:'#eaf6ff',metalness:.35,roughness:.25,emissive:'#5aa9c8',emissiveIntensity:.35});
 const s=new T.Shape();s.moveTo(-.028,0);s.lineTo(-.024,.62);s.quadraticCurveTo(-.01,.72,.026,.78);s.lineTo(.028,0);const b=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.008,bevelEnabled:true,bevelSize:.006,bevelThickness:.005,bevelSegments:1}),steel);b.position.y=.05;
 const gd=new T.Mesh(new T.CylinderGeometry(.062,.062,.018,18),new T.MeshStandardMaterial({color:'#d9a441',metalness:.5,roughness:.4})),h=new T.Mesh(new T.CylinderGeometry(.02,.022,.2,10),new T.MeshLambertMaterial({color:'#8d2f33'}));gd.position.y=.05;h.position.y=-.06;g.add(b,gd,h);cam.add(g);
 const N=14,pos=new Float32Array(N*6),al=new Float32Array(N*8),geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('color',new T.BufferAttribute(al,4));const ix=[];for(let i=0;i<N-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);geo.setIndex(ix);
 const tr=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false,depthTest:false,fog:false}));tr.frustumCulled=false;tr.renderOrder=19;cam.add(tr);
 const H=[],cur={x:.5,y:-.9},v=new T.Vector3(),w=new T.Vector3();let glow=0,fire=0;
 const fl=new T.Mesh(new T.PlaneGeometry(.42,1.15),new T.MeshBasicMaterial({transparent:true,depthWrite:false,fog:false,side:T.DoubleSide,blending:T.AdditiveBlending,map:tex(128,256,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.translate(w/2,h*.55);x.scale(.5,1);const g=x.createRadialGradient(0,0,4,0,0,h*.44);g.addColorStop(0,'#c98a3a');g.addColorStop(.4,'#a8400f');g.addColorStop(1,'#000');x.fillStyle=g;x.fillRect(-w,-h,w*2,h*2)})}));fl.position.y=.5;fl.visible=false;g.add(fl);
 return{g,tr,flare(){glow=1},fire(b){fire=b?1:0},
 // x、y：手的位置（肩寬，右正、上正，相對兩肩中間）；k：跟隨速度
 up(dt,x,y,k=26){
  const f=1-Math.exp(-dt*k);cur.x+=(x-cur.x)*f;cur.y+=(y-cur.y)*f;glow=Math.max(0,glow-dt*4);
  g.position.set(cur.x*.36,cur.y*.3-.06,-.95);const a=Math.atan2(cur.x,cur.y+2.1);g.rotation.set(-.62,0,-a*1.25);g.updateMatrix();
  v.set(0,.8,0).applyMatrix4(g.matrix);w.set(0,.32,0).applyMatrix4(g.matrix);H.unshift([v.x,v.y,v.z,w.x,w.y,w.z]);if(H.length>N)H.pop();
  const sp=H.length>3?Math.hypot(H[0][0]-H[3][0],H[0][1]-H[3][1]):0,o=Math.min(1,Math.max(0,sp*1.6-.12)+glow*.7);
  for(let i=0;i<N;i++){const p=H[Math.min(i,H.length-1)],c=o*(1-i/(N-1));pos.set(p,i*6);al.set(fire?[1,.8,.35,c*.6,1,.35,.1,c*.1]:[.75+.25*glow,.95,1,c*.9,.55,.9,1,c*.15],i*8)}
  geo.attributes.position.needsUpdate=geo.attributes.color.needsUpdate=true;steel.emissive.set(fire?'#ff6a1a':'#5aa9c8');steel.emissiveIntensity=fire?1.5:.35+glow*1.4;fl.visible=!!fire;fl.scale.set(1+Math.random()*.35,1+Math.random()*.2,1);g.scale.setScalar(fire?1.3:1);
 }};
}
