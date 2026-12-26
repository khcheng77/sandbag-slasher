/* 斬草人：規則、流程、鍵盤與觸控。畫面在 scene.js，鏡頭在 motion-play.js，揮刀判定在 stick.js。
   玩法重點：揮了就砍，往哪揮就往哪砍，沒有砍錯方向這回事。 */
import {world,scarecrow,split,gash,fruit,FN,bits,cues,slashes,EZ,T} from './scene.js?v=3';
import {motion} from './motion-play.js?v=3';

export const TUNE={
 rounds:3,
 spawnSec:52,          // 每回合出一般稻草人的時間（秒），之後出大稻草人
 restSec:12,           // 回合之間休息（秒）
 hearts:5,
 hp:[[1,2],[2,3],[2,4]],  // 各回合：一般稻草人要砍幾刀
 boss:[12,16,20],         // 各回合：大稻草人要砍幾刀
 fly:[1.7,1.45,1.25],     // 各回合：水果飛過來的時間（秒）
 toss:[1.05,.85,.7],      // 各回合：兩顆水果的間隔（秒）
 warn:[1.9,1.65,1.5],     // 各回合：地面、橫掃、閃躲攻擊的預告（秒），不低於 0.8
 lag:.1,               // 電視和辨識的延遲補償（秒）
 after:.35,            // 攻擊到了之後還接受動作多久（秒）
 before:{J:.95,C:.35,d:1.2}, // 攻擊到之前多早做動作有效（秒）
 rage:18,              // 砍中幾次集滿怒氣
 fireSec:7,            // 火焰刀持續多久（秒）
 fireHit:4,            // 火焰刀一刀抵幾刀
 stop:.05              // 砍中時停格（秒）
};
const $=i=>document.getElementById(i),V=world($('c')),{R,S,cam}=V,B=bits(S),Q=cues(S),W=slashes(cam);
const LAB={J:'跳！',C:'蹲下！',dL:'往左閃',dR:'往右閃'},COL=k=>k==='J'?'var(--jump)':k==='C'?'var(--duck)':'var(--dodge)',ATK=['J','C','dL','dR'];
const pick=a=>a[Math.random()*a.length|0],rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v;
let mode='home',back='play',gt=0,stop=0,E=null,C=null,fr=[],gapT=0,G=null,fx=[],shake=0,jumpT=9,dodgeT=9,dodgeD=0,cx=0,crouchK=0,useMotion=false,practice=false,sayT=0,MO=null;
const inp={steer:0,crouch:false,hand:null};

/* ---------- 聲音 ---------- */
let ac=null,nb=null,mg=null;
function audio(){try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();mg=ac.createDynamicsCompressor();mg.connect(ac.destination);nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}ac.resume()}catch(e){}}
function tone(f,d=.1,g=.15,ty='sine',f2=f,at=0){if(!ac)return;const o=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime+at;o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(a);a.connect(mg);o.start(t);o.stop(t+d)}
function noise(d,g,f1,f2,q=1){if(!ac)return;const s=ac.createBufferSource(),b=ac.createBiquadFilter(),a=ac.createGain(),t=ac.currentTime;s.buffer=nb;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f1,t);b.frequency.exponentialRampToValueAtTime(f2,t+d);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(b);b.connect(a);a.connect(mg);s.start(t,Math.random()*.4);s.stop(t+d)}
const SFX={splat(){noise(.22,.9,900,180,.8);tone(240,.16,.35,'sine',70)},fire(){noise(.7,.6,300,2400,.7);tone(110,.6,.35,'sawtooth',440)},swing(){noise(.15,.32,900,3600,1.4)},hit(p){noise(.13,.9,2600,500,.7);tone(170,.14,.4,'triangle',60);if(p){tone(1320,.22,.12);tone(1980,.3,.09,'sine',1980,.05)}},kill(){noise(.4,.8,1800,220,.6);tone(110,.35,.5,'triangle',40);tone(660,.12,.12,'triangle',660,.05);tone(990,.25,.12,'triangle',990,.14)},clang(){tone(520,.18,.16,'square',430);tone(1370,.12,.07,'square',1200)},hurt(){tone(130,.4,.5,'sawtooth',50);noise(.25,.5,400,120)},warn(k){k==='J'?tone(220,.3,.2,'square',150):k==='C'?tone(330,.25,.16,'square',440):tone(440,.22,.16,'square',520)},ok(){tone(700,.1,.14,'triangle',1050);tone(1050,.16,.12,'triangle',1050,.08)},cue(){tone(880,.07,.09)},spawn(){tone(90,.25,.3,'triangle',190);noise(.25,.25,300,900)},tick(){tone(440,.09,.14)},go(){tone(880,.35,.16)}};

/* ---------- 介面 ---------- */
function pop(e){e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')}
function say(s,d=.8,c=''){const e=$('say');e.textContent=s;e.style.color=c;sayT=d;pop(e)}
function hud(){
 $('hp').innerHTML=Array.from({length:TUNE.hearts},(_,i)=>`<i class="${i<G.hp?'':'x'}">♥</i>`).join('');
 $('pt').innerHTML=`${G.score}<small>第 ${G.round+1}／${TUNE.rounds} 回合${practice?'　練習':''}</small>`;$('cb').innerHTML=G.combo>1?`${G.combo}<small>連斬</small>`:'';
}
function rageBar(){const u=G.fire>0?G.fire/TUNE.fireSec:G.rage/TUNE.rage;$('rage').firstElementChild.style.width=u*100+'%';$('rage').classList.toggle('on',G.fire>0)}
function label(k,sub=''){const e=$('cue');if(!k){e.textContent='';return}e.style.setProperty('--k',COL(k));e.textContent=LAB[k];if(sub){const s=document.createElement('small');s.textContent=sub;e.append(s)}}
function panes(id){for(const i of['home','setup','pause','over'])$(i).hidden=i!==id;$('hud').hidden=mode==='home';$('pad').hidden=useMotion||!['play','count','rest'].includes(mode)||!matchMedia('(pointer:coarse)').matches}
const KIND=()=>(practice?'practice.':'')+(useMotion?'motion':'keys'),KEY=()=>'cao.best.v2.'+KIND(); // 體感和鍵盤、一般和練習的紀錄都分開
const best=k=>{try{return+localStorage.getItem('cao.best.v2.'+k)||0}catch(e){return 0}};
function showBest(){const k=practice?'practice.':'',a=best(k+'motion'),b=best(k+'keys');$('best').textContent=[(a||b)&&practice?'練習紀錄':'',a?'體感最佳 '+a:'',b?'鍵盤觸控最佳 '+b:''].filter(Boolean).join('　')}

// 練習模式：稻草人不出招、不丟東西。血量、傷害、計分、怒氣都和一般模式共用
function setPractice(b){practice=b;$('m0').setAttribute('aria-pressed',!b);$('m1').setAttribute('aria-pressed',b);$('mt').textContent=b?'稻草人不會攻擊，放心砍':'稻草人會出招、丟水果';try{localStorage.setItem('cao.practice',b?1:0)}catch(e){}showBest()}

/* ---------- 流程 ---------- */
let cn=0;
function count(f){clearTimeout(cn);mode='count';panes('');let n=3;const t=()=>{if(mode!=='count')return;if(!n){SFX.go();say('開砍！',.7);f();return}say(n,.8);SFX.tick();n--;cn=setTimeout(t,750)};if(useMotion)MO.live();t()}
function start(){
 clear();back='play';G={score:0,combo:0,max:0,hp:TUNE.hearts,round:0,t:0,n:0,kills:0,swings:0,hit:0,fruit:0,hurt:0,evOk:0,evN:0,rage:0,fire:0,fires:0,log:[],bossed:false};W.fire(false);hud();rageBar();
 count(()=>{mode='play';gapT=.2;panes('')});
}
function clear(){for(const f of fx)f.end();fx=[];for(const f of fr)S.remove(f.g);fr=[];if(E){S.remove(E.g);E=null}Q.hide();C=null;label();stop=0;W.clear()}
function pause(why){if(mode==='home'||mode==='pause'||mode==='over')return;clearTimeout(cn);back=mode==='count'?(back==='rest'?'rest':'play'):mode;mode='pause';inp.crouch=false;$('pzt').textContent=why||'暫停';$('pzs').textContent=useMotion?'站回鏡頭前，舉刀繼續':'按 P 或繼續鍵';panes('pause')}
function resume(){if(mode!=='pause')return;const b=back;if(C){C.t=0;C.ok=null;C.done=0}for(const f of fr)f.t=Math.min(f.t,0);count(()=>{mode=b;panes('')})} // 進行中的攻擊重新來
function goHome(){clearTimeout(cn);clear();mode='home';useMotion=false;panes('home');showBest();$('say').textContent=''}
function over(win){
 mode='over';label();W.fire(false);$('say').textContent='';let rec=false;try{if(G.score>best(KIND())){localStorage.setItem(KEY(),G.score);rec=true}}catch(e){}
 $('ot').textContent=win?(practice?'練習完成':'稻田恢復平靜'):'被稻草人打倒了';
 $('od').replaceChildren(...[['分數',G.score+(rec?'　新紀錄':'')],['最高連斬',G.max],['砍倒',G.kills+' 個稻草人'],...(practice?[]:[['切開',G.fruit+' 顆']]),['火焰刀',G.fires+' 次']].flatMap(([a,b])=>['dt','dd'].map((t,i)=>{const e=document.createElement(t);e.textContent=i?b:a;return e})));
 $('os').textContent=useMotion?'舉刀停住，再玩一次':'按空白鍵再玩一次';panes('over');win?SFX.kill():SFX.hurt();
}

/* ---------- 稻草人：一次一個，站在原地 ---------- */
// toss：先丟幾顆水果；atk：先出一招。做完之後才砍得到它
function spawn(){
 const r=G.round,n=G.n++,boss=!G.bossed&&G.t>=TUNE.spawnSec,[a,b]=TUNE.hp[r];let hp=a+(Math.random()*(b-a+1)|0),toss=0,atk='';
 if(boss){G.bossed=true;hp=TUNE.boss[r]}
 else if(!r&&n<9)[hp,toss,atk]=[[1,0,''],[1,0,''],[2,0,''],[1,2,''],[2,0,''],[1,0,'J'],[2,3,''],[1,0,'C'],[1,0,pick(['dL','dR'])]][n];
 else{const x=Math.random();if(x<.38)toss=2+r+(Math.random()*2|0);else if(x<.38+.17+r*.05)atk=pick(ATK)}
 if(practice){toss=0;atk=''}
 const g=scarecrow(boss?3+r:n,boss);g.position.set(0,-2.6,EZ);S.add(g);
 E={g,hp,max:hp,boss,toss,atk,t:0,tt:.1,hurt:0,ha:0,open:0,phase:0,top:boss?1.65:1.3};SFX.spawn();if(boss)say('大稻草人！',1.2,'#ffc27a');
}
const busy=()=>!!C||E.toss>0||fr.length>0||!!E.atk;
function toss(){
 const k=Math.random()*4|0,g=fruit(k),tx=pick([-.75,0,.75])+rnd(-.15,.15),ty=rnd(0,.8);g.scale.setScalar(1.15);g.position.set(0,-9,0);S.add(g);
 fr.push({g,k,t:0,T:TUNE.fly[G.round],tx,ty,sx:Math.sign(tx||rnd(-1,1))*.9*(E&&E.boss?1.28:1),sp:rnd(3,7)});tone(300,.18,.14,'sine',620);
}
function add(p){G.combo++;G.max=Math.max(G.max,G.combo);G.score+=Math.round(p*(1+Math.min(G.combo,50)*.02));if(G.fire<=0){G.rage++;if(G.rage>=TUNE.rage){G.rage=0;G.fire=TUNE.fireSec;G.fires++;W.fire(true);SFX.fire();say('火焰刀！',1.1,'#ffb347');shake=.4}}hud();rageBar();if(G.combo>1)pop($('cb'))}
function hurt(why){G.combo=0;G.hp--;G.hurt++;hud();SFX.hurt();shake=.5;$('hurt').style.opacity=1;say(why,.8,'#ff8f7d');if(G.hp<=0)over(false)}
const V2=a=>[Math.cos(a),Math.sin(a)];
function cutFruit(f,ang){
 fr.splice(fr.indexOf(f),1);const u=f.g.userData,p=f.g.position;split(S,f.g,ang,0,fx,{r:u.r*.98,color:u.c,pw:.8});S.remove(f.g);B.burst(p,22,V2(ang),.8,u.j);W.cut(ang,W.at(p.x,p.y,p.z),.72,G.fire>0);
 G.fruit++;SFX.splat();stop=Math.max(stop,TUNE.stop);shake=Math.max(shake,.12);add(80);
}
function cutEnemy(ang){
 const y=E.top,d=V2(ang),big=G.fire>0;E.hp-=big?TUNE.fireHit:1;W.cut(ang,W.at(rnd(-.12,.12),y+rnd(-.15,.15),EZ+.3),1,big);B.burst({x:0,y,z:EZ+.3},big?46:30,d,1,big&&Math.random()<.5?'#ff8a2b':null);stop=TUNE.stop*(big?1.4:1);shake=Math.max(shake,big?.32:.18);add(50);
 if(E.hp<=0){
  G.kills++;G.score+=E.boss?1500:200;hud();if(E.boss)stop=.22;split(S,E.g,ang,1.25,fx,{r:.33,pw:big?1.6:1.1});B.burst({x:0,y,z:EZ+.3},60,d,1.3);S.remove(E.g);const b=E.boss;E=null;gapT=b?1.1:.28;SFX.kill();if(b)say('砍倒了！',1,'#fff27a');return;
 }
 SFX.hit(big);E.hurt=.3;E.ha=-d[0];gash(E.g,ang,1.2+rnd(-.22,.22),rnd(-.08,.08));
 if(E.boss&&!practice){const ph=Math.floor((1-E.hp/E.max)*4);if(ph>E.phase){E.phase=ph;if(ph%2)E.toss=3+G.round;else E.atk=pick(ATK);E.tt=.5}}
}

/* ---------- 玩家動作：鏡頭、鍵盤、觸控都走這裡 ---------- */
const seg=(px,py,e)=>{const dx=e.x1-e.x0,dy=e.y1-e.y0,l=dx*dx+dy*dy||1,u=clamp(((px-e.x0)*dx+(py-e.y0)*dy)/l,-1,2);return Math.hypot(e.x0+dx*u-px,e.y0+dy*u-py)};
// 沒砍到東西也留下斬痕，畫在手（或手指）揮過的地方
const miss=(ang,at)=>W.cut(ang,at||(useMotion&&W.cur.on?{x:W.cur.x,y:W.cur.y}:{x:rnd(-.1,.1),y:rnd(-.08,.12)}),.8,G&&G.fire>0);
const act={
 // ang：揮的方向（弧度）；e：游標從哪裡揮到哪裡，鍵盤沒有就不給
 slash(ang,e,at){
  SFX.swing();if(mode!=='play'){miss(ang,at);return}G.swings++;
  // 水果快到面前時，揮了就算切到；還遠的要揮過它
  const a=fr.filter(f=>{const u=f.t/f.T;return u>.3&&(!e||u>.55||seg(f.tx,f.ty,e)<.8)}).sort((x,y)=>y.t/y.T-x.t/x.T);
  if(G.fire>0)for(const f of a)cutFruit(f,ang);else if(a.length){cutFruit(a[0],ang);return}
  if(E&&E.t>.3&&!busy()){G.hit++;cutEnemy(ang)}else if(!(G.fire>0&&a.length))miss(ang,at);
 },
 jump(){if(jumpT<.5)return;if(useMotion&&!(C&&C.k==='J'))return;jumpT=0;if(mode==='play'&&C&&C.k==='J'){const l=C.t-C.imp;if(l>=-TUNE.before.J&&l<=TUNE.after+TUNE.lag)C.ok=C.ok??C.t;else if(l<0)say('太早',.5)}},
 dodge(d){dodgeT=0;dodgeD=d==='L'?-1:1;if(mode==='play'&&C&&C.k==='d'+d&&C.t-C.imp>=-TUNE.before.d)C.ok=C.ok??C.t},
 crouch(b){inp.crouch=b}
};
const GM=window.__GAME={act,inp,start,pause,resume,goHome,audio,tick:()=>SFX.tick(),go:()=>SFX.go(),mode:()=>mode,setMotion(b){useMotion=b;V.size(b?1.25:2)},get C(){return C},get E(){return E},get fr(){return fr},get G(){return G},busy:()=>!E||busy(),setPractice,get practice(){return practice},TUNE};

/* ---------- 每一格 ---------- */
function rule(dt){
 const r=G.round;G.t+=dt;$('bar').firstElementChild.style.width=(E&&E.boss?E.hp/E.max:Math.min(1,G.t/TUNE.spawnSec))*100+'%';$('bar').style.background=E&&E.boss?'#8d2a1f':'';
 if(G.fire>0){G.fire-=dt;rageBar();if(G.fire<=0){G.fire=0;W.fire(false)}}
 for(let i=fr.length-1;i>=0;i--){const f=fr[i];f.t+=dt;const u=f.t/f.T,z=EZ+.35+(u)*(-EZ-1.0),q=Math.max(0,Math.min(1.2,u));f.g.position.set(f.sx+(f.tx*.62-f.sx)*q,1.5+(1.02+f.ty*.35-1.5)*q+Math.sin(Math.min(1,q)*Math.PI)*.3,z);f.g.rotation.x+=f.sp*dt;f.g.rotation.z+=f.sp*.6*dt;
  if(u>1.12){fr.splice(i,1);S.remove(f.g);B.burst({x:0,y:1.5,z:-.9},20,[0,0],.8,f.g.userData.j);hurt('被'+FN[f.k]+'砸到');if(mode!=='play')return}}
 if(!E){if(fr.length)return;if((gapT-=dt)>0)return;if(G.bossed)return roundEnd();spawn();return}
 E.t+=dt;const u=Math.min(1,E.t/.38);E.g.position.y=-2.6*(1-u)*(1-u)*(1-u);if(u<.6)B.burst({x:0,y:.1,z:EZ+.2},1);
 E.hurt=Math.max(0,E.hurt-dt);E.g.rotation.z=E.ha*E.hurt*.9*Math.cos(E.hurt*18);if(u<1)return;
 if(C)return attack(dt);
 if((E.tt-=dt)>0)return;
 if(E.toss>0){E.toss--;E.tt=TUNE.toss[r];toss();return}
 if(E.atk&&!fr.length){const k=E.atk;C={k,t:0,imp:TUNE.warn[r],ok:null,done:0};label(k,r?'':{J:'地面變紅就跳',C:'黃線掃過來就蹲'}[k]||'往箭頭那邊踏一步');SFX.warn(k);return}
 if(practice)return;
 if(!busy()&&!E.boss&&(E.open+=dt)>4){E.open=0;E.toss=1} // 太久沒砍，它會丟東西提醒你
 else if(!busy()&&E.boss&&(E.open+=dt)>5){E.open=0;E.toss=2}
}
function attack(dt){
 C.t+=dt;const t=C.t;
 if(C.k==='J')Q.jump(t,C.imp);else if(C.k==='C'){Q.crouch(t,C.imp);if(inp.crouch&&t>=C.imp-TUNE.before.C)C.ok=C.ok??t}
 else{Q.dodge(C.k[1],t,C.imp);const s=inp.steer*(C.k[1]==='L'?-1:1);if(useMotion&&s>.6&&t>=C.imp-.6)C.ok=C.ok??t}
 if(!C.done&&t>=C.imp&&C.ok!==null){C.done=1;C.end=Math.max(t,C.imp)+.15;G.evN++;G.evOk++;add(100);SFX.ok();say('躲過了，砍它！',.7,'#b6f26a');G.log.push(C.k+'過'+C.ok.toFixed(1))}
 else if(!C.done&&t>C.imp+TUNE.after+(useMotion?TUNE.lag:0)){C.done=1;C.end=t+.1;G.evN++;G.log.push(C.k+'中招');hurt({J:'要跳起來',C:'要蹲下',d:'要閃開'}[C.k[0]]);if(mode!=='play'){Q.hide();return}}
 if(C.done&&t>=C.end){C=null;E.atk='';E.tt=0;E.open=0;Q.hide();label()}
}
function roundEnd(){
 if(G.round>=TUNE.rounds-1)return over(true);
 G.round++;G.t=0;G.bossed=false;G.rest=TUNE.restSec;G.hp=Math.min(TUNE.hearts,G.hp+1);G.fire=0;W.fire(false);hud();rageBar();mode='rest';label();SFX.ok();
}
function resting(dt){const a=Math.ceil(G.rest);G.rest-=dt;const b=Math.ceil(G.rest);if(a!==b||sayT<=0){say(b>3?'休息一下':b>0?String(b):'',1.1);if(b>3){const e=$('cue');e.style.setProperty('--k','var(--ink)');e.textContent='體力 +1';const s=document.createElement('small');s.textContent=`放鬆手臂，${b} 秒後第 ${G.round+1} 回合`;e.append(s)}else{label();if(b>0)SFX.tick()}}if(G.rest<=0){mode='play';gapT=.2;label();SFX.go();say('開砍！',.7)}}
function look(dt){
 shake=Math.max(0,shake-dt*1.6);jumpT+=dt;dodgeT+=dt;crouchK+=((inp.crouch?1:0)-crouchK)*(1-Math.exp(-dt*14));
 const tx=useMotion?clamp(inp.steer,-1,1)*(C&&C.k[0]==='d'?.95:.35):dodgeT<.55?dodgeD*.95:0;cx+=(tx-cx)*(1-Math.exp(-dt*13));
 const j=jumpT<.55?Math.sin(jumpT/.55*Math.PI)*.55:0,bz=innerWidth<innerHeight?.6:0;
 cam.position.set(cx+(Math.random()-.5)*shake*.12,1.62+j-crouchK*.72+(Math.random()-.5)*shake*.12,bz);cam.rotation.set(-.045+crouchK*.12,0,-cx*.05);
 // 手的位置換到畫面上：肩膀高度在畫面中間偏下，手伸直大約到畫面邊緣
 const hw=Math.tan(cam.fov*Math.PI/360),h=useMotion&&inp.hand&&mode!=='pause'?inp.hand:null;
 W.up(dt,h?{x:clamp(h.x,-1.8,1.8)/1.8*hw*cam.aspect*.92,y:clamp(-.12+h.y*.42,-1,1)*hw}:null);
}
function step(dt){
 gt+=dt;let d=dt;if(stop>0){stop-=dt;d=0}
 if(mode==='play'&&d)rule(d);else if(mode==='rest')resting(dt);
 for(let i=fx.length-1;i>=0;i--){const f=fx[i];f.life-=d;if(d)f.up(d);if(f.life<=0){f.end();fx.splice(i,1)}}
 B.up(d);look(dt);if(sayT>0&&(sayT-=dt)<=0)$('say').textContent='';const h=$('hurt');if(+h.style.opacity>0)h.style.opacity=Math.max(0,h.style.opacity-dt*2);
}
GM.step=step;GM.draw=()=>R.render(S,cam);
// 解析度自動調整：畫面掉到 40 以下就降，不和辨識搶
let lt=0,ft=0,fc=0,pr=2;
function loop(t){
 requestAnimationFrame(loop);const dt=Math.min(.05,(t-lt)/1000||0);lt=t;if(GM.hold)return;step(dt);
 ft+=dt;if(++fc===90){GM.fps=fc/ft;if(GM.fps<40&&pr>.7){pr=Math.max(.7,Math.min(pr,devicePixelRatio)*.82)}fc=ft=0}
 V.size(Math.min(pr,useMotion?1.25:2));if(mode!=='pause'||fc%6===0)R.render(S,cam);
}

/* ---------- 鍵盤、觸控、按鈕 ---------- */
const KM={ArrowLeft:Math.PI,ArrowRight:.001,ArrowUp:Math.PI/2,ArrowDown:-Math.PI/2};let ct=0;
function crouchKey(b){clearTimeout(ct);if(b){act.crouch(true);crouchKey.t=performance.now()}else ct=setTimeout(()=>act.crouch(false),Math.max(0,500-(performance.now()-crouchKey.t)))}
addEventListener('keydown',e=>{
 if(e.repeat&&e.code!=='Tab'){if(KM[e.code]||e.code==='Space')e.preventDefault();return}
 if(e.code==='KeyP'||e.code==='Escape'){mode==='pause'?resume():pause();return}
 if(mode==='over'&&e.code==='Space'&&!useMotion){e.preventDefault();start();return}
 if(!['play','rest','count'].includes(mode)||useMotion)return;
 if(KM[e.code]){e.preventDefault();act.slash(KM[e.code]+rnd(-.35,.35))}else if(e.code==='Space'){e.preventDefault();act.jump()}else if(e.code==='KeyS'||e.code==='ShiftLeft')crouchKey(true);else if(e.code==='KeyA')act.dodge('L');else if(e.code==='KeyD')act.dodge('R');
});
addEventListener('keyup',e=>{if(e.code==='KeyS'||e.code==='ShiftLeft')crouchKey(false)});
// 滑動就是揮刀：手指不用離開，來回滑一刀一刀算
const sw={};$('c').addEventListener('pointerdown',e=>{if(!useMotion)sw[e.pointerId]={x:e.clientX,y:e.clientY,t:performance.now(),a:null}});
addEventListener('pointermove',e=>{const s=sw[e.pointerId];if(!s)return;const x=e.clientX-s.x,y=s.y-e.clientY,n=performance.now(),l=Math.hypot(x,y);
 if(n-s.t>400&&l<Math.min(innerWidth,innerHeight)*.12){s.x=e.clientX;s.y=e.clientY;s.t=n;s.a=null;return}
 if(l>Math.min(innerWidth,innerHeight)*.14){const a=Math.atan2(y,x);if(s.a===null||Math.cos(a-s.a)<0){const q=Math.tan(cam.fov*Math.PI/360);act.slash(a,null,{x:((s.x+e.clientX)/innerWidth-1)*q*cam.aspect,y:(1-(s.y+e.clientY)/innerHeight)*q});s.a=a}s.x=e.clientX;s.y=e.clientY;s.t=n}});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{delete sw[e.pointerId]});
for(const b of document.querySelectorAll('#pad button')){const k=b.dataset.k;b.onpointerdown=e=>{e.preventDefault();k==='C'?crouchKey(true):k==='J'?act.jump():act.dodge(k[1])};if(k==='C')b.onpointerup=b.onpointercancel=b.onpointerleave=()=>crouchKey(false)}
$('m0').onclick=()=>setPractice(false);$('m1').onclick=()=>setPractice(true);
$('bk').onclick=()=>{audio();GM.setMotion(false);start()};
$('bm').onclick=()=>{$('err').hidden=true;panes('setup')};$('bb').onclick=()=>panes('home');
$('bc').onclick=()=>{audio();MO.open()};
$('br').onclick=()=>useMotion?MO.resume():resume();$('ba').onclick=()=>useMotion?MO.again():start();
for(const i of['bh','bh2','mq'])$(i).onclick=()=>{MO.close();goHome()};$('pz').onclick=()=>pause();
$('bl').onclick=async()=>{const t=['斬草人紀錄（'+(useMotion?'體感':'鍵盤觸控')+(practice?'、練習':'')+'）',`分數 ${G.score}，到第 ${G.round+1} 回合，剩 ${G.hp} 格體力`,`揮 ${G.swings} 刀，砍中稻草人 ${G.hit}、水果 ${G.fruit}，最高連斬 ${G.max}，火焰刀 ${G.fires} 次`,`被打 ${G.hurt} 次，躲過 ${G.evOk}/${G.evN}：${G.log.join(' ')}`,`畫面 ${Math.round(GM.fps||0)} FPS，解析度 ${R.getPixelRatio().toFixed(2)}`,useMotion?MO.info():'',navigator.userAgent].filter(Boolean).join('\n');try{await navigator.clipboard.writeText(t);$('bl').textContent='已複製'}catch(e){$('bl').textContent='無法複製'}setTimeout(()=>$('bl').textContent='複製紀錄',2000)};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
MO=motion(GM,panes);
// 首頁擺一個稻草人
let hs=scarecrow(0);hs.position.set(1.15,0,EZ+.2);hs.rotation.y=-.25;S.add(hs);const hv=()=>{hs.visible=mode==='home';requestAnimationFrame(hv)};hv();
V.size(2);let pm=false;try{pm=localStorage.getItem('cao.practice')==='1'}catch(e){}setPractice(pm);requestAnimationFrame(loop);
