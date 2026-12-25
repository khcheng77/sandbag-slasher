/* 體感：鏡頭 → Web Worker 辨識 → stick.js 判定 → 遊戲動作。流程：構圖 → 校正 → 舉手 → 倒數 → 遊玩；離開鏡頭就暫停。 */
export function motion(GM,panes){
const $=i=>document.getElementById(i),LIB=new URL('lib',document.baseURI).href,SEND_W=384;
const v=document.createElement('video'),cv=$('mc'),cx=cv.getContext('2d');v.playsInline=true;v.muted=true;
let tune={};try{tune=JSON.parse(localStorage.getItem('slash.tune.v2'))||{}}catch(e){} // 測試頁存的跳、蹲、閃門檻
const mv=new window.Stick(new window.Motion(tune.motion));
let wk=null,busy=false,wait=null,making=false,on=false,stage='',fitT=0,again=false,wl=null,vt=-1,deleg='',lm=null,main=1,swings=0;
const lat=[],tm=[],ms=[],push=(a,x)=>{a.push(x);if(a.length>90)a.shift()},avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;

/* ---------- 辨識 ---------- */
function worker(){return new Promise((ok,no)=>{
 if(!window.Worker||!window.OffscreenCanvas||!window.createImageBitmap)return no(Error('瀏覽器不支援背景辨識，請更新 Chrome'));
 const w=new Worker('motion-worker.js?v=1',{type:'module'}),bad=m=>{clearTimeout(to);w.terminate();wk=null;no(Error(m))},to=setTimeout(()=>bad('等太久'),60000);
 w.onerror=e=>bad(e.message||'背景程式無法啟動');
 w.onmessage=e=>{const m=e.data;if(m.type==='ready'){clearTimeout(to);deleg=m.deleg;wk=w;ok()}else if(m.type==='fail')bad(m.msg);
  else if(m.type==='pose'){busy=false;if(wait){const f=wait;wait=null;on?send(f):f.bmp.close()}const n=performance.now();push(tm,n);push(ms,m.ms);if(m.cap)push(lat,n-m.cap);if(on)handle(m.lm,m.t,n)}};
 w.postMessage({type:'init',lib:LIB,model:LIB+'/pose_lite.bin'});
})}
function send(f){busy=true;wk.postMessage(f,[f.bmp])}
const asp=()=>(v.videoWidth||640)/(v.videoHeight||480);
function next(){if(!on)return;if(v.requestVideoFrameCallback)v.requestVideoFrameCallback(frame);else requestAnimationFrame(t=>frame(t,null))}
// 辨識比鏡頭慢時先備好最新一張，做完立刻送
function frame(now,meta){
 if(!on)return;
 if((meta||v.currentTime!==vt)&&!making&&v.videoWidth){vt=v.currentTime;making=true;const ts=performance.now(),cap=meta&&meta.captureTime||0;
  createImageBitmap(v,{resizeWidth:SEND_W,resizeHeight:Math.round(SEND_W/asp())}).then(bmp=>{making=false;const f={type:'frame',bmp,ts,t:(cap||ts)/1000,cap};if(!on)return bmp.close();if(!busy)return send(f);if(wait)wait.bmp.close();wait=f}).catch(()=>{making=false})}
 next();
}

/* ---------- 鏡頭 ---------- */
const camErr=e=>({NotAllowedError:'沒有鏡頭權限。剛按過允許的話，再按一次就好；否則請按網址列旁的圖示允許鏡頭。在 Claude app 裡不能用鏡頭，請改用瀏覽器開這一頁。',NotFoundError:'找不到鏡頭。請確認鏡頭沒有被關閉。',NotReadableError:'鏡頭正被其他程式使用，請先關掉它。'}[e.name]||'鏡頭開不起來（'+(e.message||e.name)+'）。');
function fail(m){close();GM.goHome();panes('setup');$('err').textContent=m;$('err').hidden=false;$('bc').textContent='再試一次'}
async function awake(){try{if(on&&!wl&&navigator.wakeLock&&!document.hidden){wl=await navigator.wakeLock.request('screen');wl.onrelease=()=>{wl=null}}}catch(e){}}
async function wide(){if(!matchMedia('(pointer:coarse)').matches)return;try{await document.documentElement.requestFullscreen()}catch(e){}try{await screen.orientation.lock('landscape')}catch(e){}}
async function open(){
 const b=$('bc');$('err').hidden=true;b.disabled=true;b.textContent='開啟鏡頭中…';wide();
 const f=m=>{b.disabled=false;fail(m)};
 if(!navigator.mediaDevices?.getUserMedia)return f('這個瀏覽器或網址不能開鏡頭。請用 Chrome 開啟 https 開頭的網址。');
 try{const s=await navigator.mediaDevices.getUserMedia({audio:false,video:{width:{ideal:640},height:{ideal:480},frameRate:{ideal:60},facingMode:'user'}});v.srcObject=s;await v.play();s.getVideoTracks()[0].onended=()=>fail('鏡頭中斷了。')}catch(e){return f(camErr(e))}
 b.textContent='載入辨識模型中…';try{if(!wk)await worker()}catch(e){console.warn(e);return f('辨識模型載入失敗（'+e.message+'）。請確認網路後再試一次。')}
 b.disabled=false;b.textContent='開啟鏡頭';if($('setup').hidden){close();return}
 on=true;again=false;GM.setMotion(true);panes('');stage='fit';fitT=0;mv.reset();big(true);awake();next();
}
function close(){on=false;if(v.srcObject)for(const t of v.srcObject.getTracks()){t.onended=null;t.stop()}v.srcObject=null;if(wl){wl.release().catch(()=>{});wl=null}$('mv').hidden=true;GM.inp.hand=null;GM.inp.steer=0;GM.inp.crouch=false;stage='';if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})}
const big=b=>{$('mv').hidden=false;$('mv').classList.toggle('mini',!b);if(b)panes('')};
let sk='';function say(a,b=''){const k=a+b;if(k===sk)return;sk=k;const s=document.createElement('small');s.textContent=b;$('ms').replaceChildren(document.createTextNode(a),s)}

/* ---------- 構圖：站好就行。手臂長度用肩寬推算，確認左右和上下都夠揮 ---------- */
function fit(l,a){
 const ok=i=>l&&(l[i].visibility??1)>=.5;if(!ok(0)||!ok(11)||!ok(12))return['看不到你','站到鏡頭前，拍到頭和肩膀'];
 const w=Math.hypot((l[11].x-l[12].x)*a,l[11].y-l[12].y),sy=(l[11].y+l[12].y)/2,mx=(l[11].x+l[12].x)/2*a;
 if(w>.32)return['退後一點','揮的時候手會超出畫面'];if(w<.085)return['靠近一點','太遠會看不清楚手'];
 if(mx<w*1.7)return['往左一點','站到畫面中間'];if(a-mx<w*1.7)return['往右一點','站到畫面中間'];
 if(l[0].y<.13)return sy+1.2*w>.95?['退後一點','頭上要留空間']:['鏡頭往上抬','頭上要留空間'];if(sy+.9*w>1)return['鏡頭往下壓','胸口以下要拍到一點'];return null;
}
const FR={back:['退後一點','頭上和下方都要留空間'],up:['鏡頭往上抬','頭上要留跳躍空間'],down:['鏡頭往下壓','下方要留蹲低空間']};
const calib=()=>{mv.reset();stage='calib'};
function handle(l,t,now){
 lm=l;const a=asp(),m=GM.mode();
 if(stage==='fit'){const f=fit(l,a);if(f){fitT=0;say(...f)}else{if(!fitT)fitT=now;say('很好','站著別動');if(now-fitT>500){GM.tick();calib()}}return draw()}
 const o=mv.update(l,a,t),has=k=>o.events.includes(k);
 if(has('lost')||(m==='pause'&&stage==='live')){ // 離開鏡頭，或按了暫停、切換分頁
  if(has('lost')&&!['home','over'].includes(m))GM.pause('你離開鏡頭了');if(GM.mode()!=='over'){calib();big(true)}
 }
 if(stage==='calib'){
  const r=o.r;if(!r.seen)say('看不到你',m==='pause'?'遊戲已暫停，站回鏡頭前':'站到鏡頭前');
  else if(!r.ready)say(...(r.p&&r.p.hands?['棍子放低','站直，準備校正']:r.frame?FR[r.frame]:['站直別動','校正 '+Math.round(r.calib*100)+'%']));
  else{GM.go();stage='menu';if(again){again=false;stage='count';GM.start()}}
  return draw(o);
 }
 if(stage==='menu'){say(m==='pause'?'舉刀繼續':'舉刀開始','把棍子舉過頭，停住 0.6 秒');if(has('hand')){stage='count';m==='pause'?GM.resume():GM.start()}return draw(o)}
 if(m==='over'){big(false);if(has('hand'))replay();return draw(o)} // 每次重玩都重新校正，換人玩也可以
 if(stage==='live'&&(m==='play'||m==='rest')){ // 戰鬥中不理會舉手
  const I=GM.inp,c=o.cur;I.steer=o.r.steer;I.crouch=o.r.crouch;I.hand=c.ok?{x:c.x,y:c.y}:null;
  if(has('jump'))GM.act.jump();for(const e of o.swings)GM.act.slash(e.ang,e);
 }
 draw(o);
}
function replay(){again=true;calib();big(true)}
const BONE=[[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24]];
function draw(o){
 const h=480,w=Math.round(h*asp());if(cv.width!==w)cv.width=w;cx.save();cx.translate(w,0);cx.scale(-1,1);cx.drawImage(v,0,0,w,h);cx.lineCap='round';
 if(lm){cx.lineWidth=6;cx.strokeStyle='#fff6e3cc';for(const[a,b]of BONE){const p=lm[a],q=lm[b];if((p.visibility??1)<.4||(q.visibility??1)<.4)continue;cx.beginPath();cx.moveTo(p.x*w,p.y*h);cx.lineTo(q.x*w,q.y*h);cx.stroke()}if(o&&o.cur.ok){const s=(lm[11].x+lm[12].x)/2,q=(lm[11].y+lm[12].y)/2,W=mv.ws.length?mv.ws[mv.ws.length-1].w:.2;cx.fillStyle=o.cur.two?'#ffc53d':'#8be9ff';cx.beginPath();cx.arc(s*w-o.cur.x*W*h,(q-o.cur.y*W)*h,17,0,7);cx.fill()}}
 cx.restore();
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&on){awake();v.play().catch(()=>{})}});
v.addEventListener('resize',()=>{if(on&&mv.mo.ref){if(!['home','over'].includes(GM.mode()))GM.pause('畫面方向改變了');stage='fit';fitT=0;big(true)}});
return{open,close,say,live(){if(on){stage='live';big(false)}},
 resume(){if(stage==='menu'){stage='count';GM.resume()}else big(true)},again:replay,
 info(){const r=tm.length>5?(tm.length-1)*1000/(tm[tm.length-1]-tm[0]):0;return`每秒辨識 ${r.toFixed(1)} 次，單次 ${avg(ms).toFixed(0)}ms，鏡頭到判定 ${lat.length?avg(lat).toFixed(0)+'ms':'量不到'}，${deleg}，鏡頭 ${v.videoWidth}×${v.videoHeight}`},
 get stage(){return stage},mv};
}
