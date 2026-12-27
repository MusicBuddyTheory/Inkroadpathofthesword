const P=Object.assign(person(0,14,0x1e2238,{sword:1,hak:0x1a1d30}),{hp:100,sp:0,vy:0,y:0,dodge:0,parry:0,atk:0,dmg:1,face:Math.PI});
const npcs=[
 ['Takuan',0,-52,{bald:1},0x7a5a35,['You swing hard, Takezō. A tree that only resists the wind will break.','Look at the whole forest, not one leaf. (Your wounds heal and your strikes grow stronger.)'],()=>{P.hp=100;P.dmg=1.35}],
 ['Sayo',4,29,{},0x7d3b45,['The river does not ask who won.','Is there a road for you that does not end at a sword? (Spirit restored.)'],()=>P.sp=100],
 ['Kota',-3,3,{},0x46586b,['Teach me! I’ll follow you.','Dojo students train by the fence to the north-east. Ronin wait west and south.'],n=>n.follow=true],
 ['Genpachi',10,16,{},0x6b6b45,['Have some tea. You hear about the man in the western bamboo?','He never speaks. His blade is as long as a laundry pole. Beat the other four first, if you like living.']]
].map(([name,x,z,opt,c,lines,act])=>Object.assign(person(x,z,c,opt),{name,lines,act}));
const foes=[['Dojo student',16,-28,60,0x8b8578],['Dojo senior',22,-26,80,0x54504a],['Ronin',-24,0,90,0x4b3b2c],['Roadside ronin',0,44,100,0x3d4136],['Kojirō',-42,-30,190,0x6b2434]]
 .map(([name,x,z,hp,c])=>Object.assign(person(x,z,c,{sword:1,long:name=='Kojirō'}),{name,hp,max:hp,home:[x,z],state:'idle',t:0,guard:2}));
const folk=[...Array(5)].map((_,i)=>Object.assign(person(i%2?1.5:-1.5,-25+i*11,[0x777064,0x8d7b60,0x5d6660][i%3],{}),{dir:i%2?1:-1}));
// Audio
let ac;function snd(f,d,type='sine',v=.2,end=f/3){if(!ac)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start();o.stop(t+d)}
const clang=()=>{snd(2400,.3,'square',.08,1700);snd(3700,.4,'triangle',.1,3000)},whoosh=()=>snd(500,.18,'sawtooth',.05,90),taiko=()=>snd(120,.7,'sine',.7,38);
// Effects
const fx=[];function spark(p,c,n=12,h=1.4){for(let i=0;i<n;i++){const m=mesh(new THREE.BoxGeometry(.07,.07,.07),new THREE.MeshBasicMaterial({color:c}),p.x,p.y+h,p.z,scene,0);fx.push({m,t:.4,v:new V(R()-.5,R()*.6,R()-.5).multiplyScalar(9)})}}
function trail(a,heavy){const m=new THREE.Mesh(new THREE.RingGeometry(1,heavy?2.4:1.9,24,1,0,2.6),new THREE.MeshBasicMaterial({color:0x0c0a08,transparent:true,side:2,depthWrite:false}));m.position.copy(P.g.position);m.position.y+=1.25;m.rotation.set(-Math.PI/2+(heavy?1.2:(R()-.5)*.7),0,a-2.9,'YXZ');scene.add(m);fx.push({m,t:.22,fade:1})}
let msgT=0,stop=0,slow=0,mono=0,sense=false,talk=null,li=0,yaw=0,pitch=.3,playing=false;
const say=(s,t=2)=>{$('msg').textContent=s;msgT=t};
// Actions
const dist=a=>Math.hypot(a.g.position.x-P.g.position.x,a.g.position.z-P.g.position.z);
const near=(list,r)=>list.filter(a=>a.state!='dead'&&dist(a)<r).sort((a,b)=>dist(a)-dist(b))[0];
const fighting=()=>foes.filter(f=>f.state!='idle'&&f.state!='dead');
function challenge(f){f.state='approach';f.t=.8;f.blade.visible=P.blade.visible=true;taiko();say(f.name=='Kojirō'?'…':f.name+' accepts your challenge')}
function interact(){if(talk){if(++li<talk.lines.length)showLine();else{talk.act&&talk.act(talk);talk=null;$('dlg').style.display='none'}return}
 const n=near(npcs,3);if(n&&!fighting().length){talk=n;li=0;showLine();document.exitPointerLock&&document.exitPointerLock()}}
function showLine(){$('dlg').style.display='block';$('dlg').textContent=talk.name+': '+talk.lines[li]+(li<talk.lines.length-1?'  [Next]':'  [Close]')}
$('dlg').onclick=interact;
function draw(){const f=near(foes,6);if(f&&f.state=='idle')challenge(f);else if(!fighting().length){P.blade.visible=!P.blade.visible;whoosh()}}
function hit(f,d,heavy){if(f.state=='idle')challenge(f);
 if(heavy&&f.guard>0){f.guard=0;f.state='stagger';f.t=1.4;say('Guard broken',1)}else if(f.guard>0&&f.state!='stagger'){d*=.45;f.guard-=.34;clang()}
 f.hp-=d*P.dmg;spark(f.g.position,0x111111,18);spark(f.g.position,0xa3171c,6);stop=heavy?.07:.035;snd(180,.12,'square',.2);
 if(f.hp<=0){f.state='dead';f.g.rotation.x=-1.5;f.g.position.y+=.3;f.blade.visible=false;taiko();const n=foes.filter(e=>!e.extra&&e.state=='dead').length;say(n==6&&!f.extra?'Invincible under the sun':f.name+' falls',4)}}
function attack(heavy){if(talk||P.atk>0)return;P.atk=heavy?.75:.3;P.heavy=heavy;P.landed=false;P.blade.visible=true;whoosh();
 const f=near(foes,7);P.target=f;if(f)P.face=Math.atan2(f.g.position.x-P.g.position.x,f.g.position.z-P.g.position.z)}
function dodge(){if(!fighting().length){if(P.grounded)P.vy=8;return}if(P.dodge>0)return;P.dodge=.38;whoosh();
 if(fighting().some(f=>f.state=='windup'&&f.t<.35&&dist(f)<4)){slow=1.2;P.sp=Math.min(100,P.sp+25);P.atk=0;say('You read the flow. Strike now',1)}}
function finisher(){if(P.sp<100||!fighting().length)return;P.sp=0;mono=1.3;slow=1.3;taiko();clang();
 fighting().filter(f=>dist(f)<12).forEach(f=>{trail(R()*6,true);f.guard=0;f.g.position.x+=(f.g.position.x-P.g.position.x)*.8;f.g.position.z+=(f.g.position.z-P.g.position.z)*.8;hit(f,70,true)})}
const parry=()=>P.parry=.28,toggleSense=()=>{sense=!sense;snd(300,.6,'sine',.15,900)};
// Input
const K={},cv=renderer.domElement;let drag=false;
addEventListener('keydown',e=>{if(!playing||e.repeat)return;K[e.code]=1;const c=e.code;
 if(c=='Space'){e.preventDefault();dodge()}if(c.startsWith('Shift'))parry();if(c=='KeyE')fighting().length?finisher():interact();if(c=='KeyF')draw();});
addEventListener('keyup',e=>K[e.code]=0);addEventListener('blur',()=>{for(const k in K)K[k]=0});
let noLock=!cv.requestPointerLock;document.addEventListener('pointerlockerror',()=>noLock=true);
cv.onmousedown=e=>{if(e.button!==0)return;drag=true;if(!noLock&&document.pointerLockElement!==cv){try{const l=cv.requestPointerLock();l&&l.catch&&l.catch(()=>noLock=true)}catch(x){noLock=true}return}if(performance.now()-picked>80)press=performance.now()};
addEventListener('mouseup',()=>drag=false);addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousemove',e=>{if(!wheel&&(drag||document.pointerLockElement==cv)){yaw-=e.movementX*.003;pitch=Math.max(-.35,Math.min(1.35,pitch+e.movementY*.002))}});
$('go').onclick=()=>{$('title').remove();playing=true;try{ac=new AudioContext()}catch(e){}taiko()};
let prev=[];function pad(dt){const g=[...(gamepads())].find(x=>x);if(!g)return{x:0,y:0};
 const b=g.buttons.map(b=>b.pressed),on=i=>b[i]&&!prev[i],dz=v=>Math.abs(v)>.18?v:0;
 if(!playing){if(on(0))$('go').click()}else{if((b[3]&&on(1))||(b[1]&&on(3)))finisher();else{if(on(1))dodge();if(on(3))attack(true)}
 if(on(0)){if(talk)interact();else if(P.grounded)P.vy=8}if(on(2))attack(false);if(on(4))parry();if(on(5))near(npcs,3)||talk?interact():held||loose()?grab():draw();if(on(14))interact();if(on(11))focus=!focus;if(on(8))toggleSense()}
 prev=b;yaw-=dz(g.axes[2]||0)*dt*2.5;pitch=Math.max(-.35,Math.min(1.35,pitch+dz(g.axes[3]||0)*dt*1.5));return{x:dz(g.axes[0]),y:dz(g.axes[1]),run:b[7]}}
// Movement
const blocked=(x,z,y)=>Math.abs(x)>60||z<-68||z>60||solids.some(s=>Math.abs(x-s.x)<s.w/2+.35&&Math.abs(z-s.z)<s.d/2+.35&&y<s.h-.15);
const ground=(x,z,y)=>solids.reduce((h,s)=>Math.abs(x-s.x)<s.w/2+.35&&Math.abs(z-s.z)<s.d/2+.35&&y>=s.h-.15&&s.h<9?Math.max(h,s.h):h,floor(x,z));
function move(a,dx,dz,y){const p=a.g.position;if(!blocked(p.x+dx,p.z,y))p.x+=dx;if(!blocked(p.x,p.z+dz,y))p.z+=dz}
function step(a,speed,dt){a.speed=speed;a.walk+=speed*dt*1.8;const w=speed?Math.sin(a.walk):0,k=Math.min(.8,speed*.12);a.legs[0].rotation.x=w*k;a.legs[1].rotation.x=-w*k;a.knees.forEach((n,i)=>n.rotation.x=speed?Math.max(0,(i?1:-1)*Math.cos(a.walk))*k*1.6:0);a.arms[0].rotation.x=-w*k*.8;a.body.rotation.x=speed>6?.22:speed*.012}
function goTo(a,x,z,speed,dt){const dx=x-a.g.position.x,dz=z-a.g.position.z,d=Math.hypot(dx,dz)||1;a.g.rotation.y=Math.atan2(dx,dz);move(a,dx/d*speed*dt,dz/d*speed*dt,floor(a.g.position.x,a.g.position.z));a.g.position.y=floor(a.g.position.x,a.g.position.z);step(a,speed,dt)}
// Update
let stepT=0;
function update(dt,raw,stick){
 const p=P.g.position;let f=(K.KeyW?1:0)-(K.KeyS?1:0)-stick.y,r=(K.KeyD?1:0)-(K.KeyA?1:0)+stick.x,len=Math.hypot(f,r);
 if(talk)len=0;const inFight=fighting().length,sp=len>.1?((K.ShiftLeft||K.ShiftRight||stick.run)&&!inFight&&!stam.tired?9:4.8)*(wp===W[0]?1.15:1):0;
 if(sp&&P.atk<=0){const dx=(-Math.sin(yaw)*f+Math.cos(yaw)*r)/len,dz=(-Math.cos(yaw)*f-Math.sin(yaw)*r)/len;P.face=Math.atan2(dx,dz);move(P,dx*sp*raw,dz*sp*raw,P.y);
  if((stepT-=raw*sp)<0&&P.grounded){stepT=2.4;snd(90,.07,'triangle',.12);if(sp>6)spark(p,0xb5a27c,5,.05)}}
 if(P.dodge>0){P.dodge-=raw;move(P,-Math.sin(P.face)*9*raw,-Math.cos(P.face)*9*raw,P.y)}
 P.vy-=20*raw;P.y+=P.vy*raw;const gh=ground(p.x,p.z,P.y);if(P.y<=gh||(P.grounded&&P.vy<=0&&P.y-gh<.3)){P.y=gh;P.vy=0;P.grounded=true}else P.grounded=false;
 p.y=P.y;P.g.rotation.y=P.face;step(P,sp,raw);P.parry-=raw;
 if(P.atk>0){P.atk-=raw;const t=P.target,strike=P.heavy?.25:.18;
  if(t&&t.state!='dead'&&dist(t)>wp.reach*.65)move(P,Math.sin(P.face)*14*raw,Math.cos(P.face)*14*raw,P.y);
  P.arm.rotation.x=P.atk>strike?-2.8:-.6;
  if(!P.landed&&P.atk<=strike){P.landed=true;trail(P.face,P.heavy);if(t&&t.state!='dead'&&dist(t)<wp.reach)hit(t,P.heavy?28:14,P.heavy)}}else P.arm.rotation.x=sp?Math.sin(P.walk)*.4:0;
 P.body.rotation.y=P.atk>0?(P.atk>(P.heavy?.25:.18)?-.7:.8):0;
 foes.forEach(e=>{if(e.state=='idle'||e.state=='dead')return;const d=dist(e);e.t-=dt;e.g.rotation.y=Math.atan2(p.x-e.g.position.x,p.z-e.g.position.z);step(e,0,dt);
  if(d>25){e.state='idle';e.hp=e.max;e.blade.visible=false;return}
  if(e.state=='approach'){if(d>2.1)goTo(e,p.x,p.z,3.5,dt);else if(e.t<=0){e.state='windup';e.t=e.name=='Kojirō'?.6:.85;e.flashed=false}e.arm.rotation.x=-.6}
  else if(e.state=='windup'){e.arm.rotation.x=-2.9;if(e.t<.35&&!e.flashed){e.flashed=true;spark(e.g.position,0xffffff,8);spark(e.g.position,0xff2020,8);snd(1400,.15,'sine',.15,1400)}
   if(e.t<=0){e.arm.rotation.x=-.3;e.state='recover';e.t=.6+R()*.8;e.guard=2;
    if(d<2.8&&P.dodge<=0){if(P.parry>0){clang();spark(p,0xffcf40,24);stop=.05;P.sp=Math.min(100,P.sp+20);e.state='stagger';e.t=1.1;e.guard=0}
     else{P.hp-=(e.name=='Kojirō'?24:13)*(demon?1.3:1);spark(p,0xa3171c);snd(110,.25,'sawtooth',.25);stop=.05}}}}
  else if(e.t<=0){e.state='approach';e.t=.3+R()}});
 if(P.hp<=0){P.hp=100;P.sp=0;P.y=4;p.set(0,4,-48);foes.forEach(e=>{if(e.state!='dead'){e.state='idle';e.hp=e.max;e.blade.visible=false;e.g.position.set(e.home[0],floor(...e.home),e.home[1])}});say('You fell. Takuan carried you to the shrine',4)}
 npcs.forEach(n=>{if(n.follow){if(dist(n)>3.5)goTo(n,p.x,p.z,sp>5?8:4.5,dt);else step(n,0,dt)}});
 folk.forEach(v=>{const q=v.g.position,scared=P.blade.visible&&dist(v)<7;if(Math.abs(q.z)>22)v.dir=-Math.sign(q.z);goTo(v,q.x+(scared?Math.sign(q.x-p.x):0),q.z+(scared?0:v.dir),scared?3:1.2,dt)});
}
// Cast
const cast=(name,x,z,c,lines,act,opt={})=>Object.assign(person(x,z,c,opt),{name,lines,act});
npcs.push(cast('Widow Toku',3,-6,0x4a4652,['Takezō. My son marched to war beside you. Where is he?','You came home and he did not. I will not forgive that.']),
 cast('Hana',-27,19,0x8c4a3a,['Sit and rest. Mother says wanderers pay double.','Men with swords have been watching this hut.'],()=>P.hp=100),
 cast('Rin',-24.5,20,0x3c2f45,['Stay the night, swordsman. Or do you hear that? Bandits!'],()=>foes.filter(f=>f.extra&&!f.done).forEach(f=>{f.done=1;f.g.visible=true;f.state='idle';challenge(f)})));
const rival=(name,x,z,hp,c,extra)=>{const f=Object.assign(person(x,z,c,{sword:1}),{name,hp,max:hp,home:[x,z],state:extra?'dead':'idle',t:0,guard:2,extra});f.g.visible=!extra;foes.push(f)};
rival('Raizō',31,16,130,0x2f3a33);rival('Bandit',-22,16,45,0x5a4632,1);rival('Bandit',-29,15,45,0x4d4436,1);
// Binding cedar
const TX=36,TZ=12,TY=hill(TX,TZ);
lathe([[2,0],[1.2,.6],[.9,2],[.75,5],[.5,8],[.15,10]],wood,TX,TY,TZ);solid(TX,TZ,2.4,2.4,99);
for(let i=0;i<9;i++){const a=i*.7,c=Math.cos(a),n=Math.sin(a),y=4+i*.55,r=3+R()*2;
 tube([[TX+c*.9,TY+.8,TZ+n*.9],[TX+c*1.9,TY+.25,TZ+n*1.9],[TX+c*3.3,TY-.1,TZ+n*3.1]],.22,0x4a3626);
 tube([[TX,TY+y,TZ],[TX+c*r*.6,TY+y+.9,TZ+n*r*.6],[TX+c*r,TY+y+.7,TZ+n*r]],.17,0x3d2c1e);
 const l=mesh(new THREE.IcosahedronGeometry(1.3,1),0x34472f,TX+c*r,TY+y+1.3,TZ+n*r);l.scale.y=.45}
for(const s of[-.6,.6])tube([[TX-2.6,TY+5,TZ+s],[TX-2.7,TY+3.4,TZ+s],[TX-2.5,TY+1.8,TZ+s*.7]],.05,0xb59c6a);
tube([0,1,2,3,4,5,6].map(i=>[TX+Math.cos(i*1.05)*.95,TY+2,TZ+Math.sin(i*1.05)*.95]),.07,0xb59c6a);
const crows=[...Array(9)].map((_,i)=>{const g=new THREE.Group();scene.add(g);ball(.13,0x111111,0,0,0,g).scale.z=1.8;const w=[-1,1].map(s=>{const p=new THREE.Group();g.add(p);mesh(new THREE.ConeGeometry(.12,.6,3),0x111111,s*.3,0,0,p,0).rotation.z=-s*1.57;return p});return{g,w,r:2+i*.7}});
const tree={g:new THREE.Group(),body:new THREE.Group(),elbows:[],x:0,name:'Binding Cedar',lines:['Rope bit into your wrists. Rain, then sun. The crows waited.','Takuan laughed below. “Is this the strongest man in the village?”','Toku spat at the roots. You swore you would fear no one.','Invincible under the sun. Is it to cut down every man, or to need to cut none?']};
tree.g.position.set(TX-2.5,TY,TZ);npcs.push(tree);
// Village dressing
for(const x of[-30,-24])cyl(.06,.06,2.2,0x3a281a,x,1.1,8);tube([[-30,2.1,8],[-27,1.9,8],[-24,2.1,8]],.02,0x222222);
[0x33415c,0xd8ccae,0x7d3b45].forEach((c,i)=>mesh(new THREE.PlaneGeometry(1.1,1.2,6,6),new THREE.MeshToonMaterial({color:c,side:2,gradientMap:grad}),-28.5+i*1.5,1.35,8,scene,0));
for(const[x,z]of[[10,15.6],[34,8]])slab(1.6,.08,1.6,0xa89a5e,x,floor(x,z)+.06,z);
// Items
const items=[];let held=null,sit=false,demon=true,sake=0,tod=0;
const HEAVY={boulder:35,crate:28,jar:20,lantern:14,rice:4},ARMS={branch:1.2,bokken:1.4,sword:1.7};
function item(kind,x,z){const g=new THREE.Group();g.position.set(x,floor(x,z),z);scene.add(g);
 if(kind=='boulder')mesh(new THREE.DodecahedronGeometry(.38,1),stone,0,.3,0,g);
 else if(kind=='crate')slab(.6,.6,.6,wood,0,.3,0,g);
 else if(kind=='jar')lathe([[0,0],[.16,0],[.24,.2],[.09,.38],[.11,.46]],0xc9bfa6,0,0,0,g);
 else if(kind=='rice')ball(.13,0xf1ead6,0,.12,0,g);
 else if(kind=='lantern')ball(.22,new THREE.MeshBasicMaterial({color:0xffb04a}),0,.3,0,g).scale.y=1.35;
 else tube([[0,.05,-.15],[0,.08,.5],[kind=='branch'?.12:0,.06,1.2]],kind=='branch'?.06:.035,kind=='sword'?0xc8ced6:0x6b4a30,0,0,0,g);
 items.push({g,kind,v:null})}
[['boulder',3,10],['boulder',-4,-14],['boulder',30,6],['branch',-3,17],['branch',31,11],['bokken',14,-26],['jar',9,15],['jar',-9,13.5],['rice',10.8,15],['rice',-25,18],['crate',4,-12],['lantern',-3,8]].forEach(a=>item(...a));
function release(vel){const i=held,p=P.g.position;held=null;scene.add(i.g);i.g.rotation.set(0,P.face,0);i.g.position.set(p.x+Math.sin(P.face)*.6,p.y+(vel?1.4:0),p.z+Math.cos(P.face)*.6);i.v=vel||new V(0,0,0)}
const throwIt=()=>{whoosh();const t=near(foes,14);if(t)P.face=Math.atan2(t.g.position.x-P.g.position.x,t.g.position.z-P.g.position.z);release(new V(Math.sin(P.face)*15,3,Math.cos(P.face)*15))};
const loose=()=>items.filter(i=>i!=held&&!i.v&&dist(i)<1.8).sort((a,b)=>dist(a)-dist(b))[0];
function grab(){if(held)return release();const i=loose();if(!i)return;held=i;sit=false;
 if(ARMS[i.kind]){P.sockets.hand.add(i.g);i.g.position.set(0,0,0);i.g.rotation.set(0,0,0)}else{P.body.add(i.g);i.g.position.set(0,.85,.5);i.g.rotation.set(0,0,0)}}
const drop=i=>{scene.remove(i.g);items.splice(items.indexOf(i),1)};
const _attack=attack,_draw=draw,_interact=interact,_hit=hit,_update=update;
attack=h=>{if(held&&!ARMS[held.kind])return throwIt();sit=false;_attack(h)};
draw=()=>held?throwIt():_draw();
interact=()=>{if(!talk&&held&&(held.kind=='jar'||held.kind=='rice')){const j=held.kind=='jar';drop(held);held=null;P.hp=Math.min(100,P.hp+30);if(j){P.sp=Math.min(100,P.sp+25);sake++}say(j&&sake>2?'The world tilts':j?'You drink':'You eat');return}_interact()};
$('dlg').onclick=()=>interact();
hit=(f,d,h)=>{const was=f.state=='dead';_hit(f,d*(demon?1.25:1)*(held&&ARMS[held.kind]?ARMS[held.kind]/1.7:1),h);if(!was&&f.state=='dead')item('sword',f.g.position.x+1,f.g.position.z)};
const TIMES=[['Golden hour',0xe6dbc6,0xffc36b,.9],['Night',0x343b4d,0x8fa6d8,.35],['Dawn',0xe4cfc6,0xffb6a0,.65]];
function meditate(){if(sit){sit=false;return}const spot=[[0,-52],[TX,TZ],[10,15.6]].some(([x,z])=>Math.hypot(P.g.position.x-x,P.g.position.z-z)<7);
 if(!spot||fighting().length||held)return say('Meditate at the shrine, the cedar or a mat');sit=true;const[n,bg,c,i]=TIMES[tod=(tod+1)%3];scene.background.set(bg);scene.fog.color.set(bg);sun.color.set(c);sun.intensity=i;say(n+'. “What is strength for?”',4)}
function stance(){demon=!demon;say(demon?'Demon Takezō: harder blows, weaker guard':'Musashi: a calm stance')}
addEventListener('keydown',e=>{if(!playing||e.repeat)return;if(e.code=='KeyX')grab();if(e.code=='KeyC')meditate();if(e.code=='KeyT')stance()});
let was=[],warned=0;
update=(dt,raw,stick)=>{if(K.KeyW||K.KeyA||K.KeyS||K.KeyD||Math.abs(stick.x)+Math.abs(stick.y)>0||fighting().length)sit=false;
 const gp=[...(gamepads())].find(x=>x),b=gp?gp.buttons.map(v=>v.pressed):[],on=i=>b[i]&&!was[i];
 if(on(6)&&held)throwIt();if(on(13))meditate();if(on(12))stance();was=b;
 _update(dt,raw,stick);
 if(held&&ARMS[held.kind])P.blade.visible=false;else if(held)P.arms.forEach(a=>a.rotation.x=-1.1);
 if(sit){P.hp=Math.min(100,P.hp+8*raw);P.legs.forEach(l=>l.rotation.x=-1.5);P.knees.forEach(k=>k.rotation.x=2.6)}
 if(demon&&!sit)P.body.rotation.x+=.14;
 const toku=npcs.find(n=>n.name=='Widow Toku');if(P.blade.visible&&dist(toku)<7&&!warned){warned=1;say('Toku: “Beast! Put that away!”',3)}
 for(const i of[...items]){if(!i.v)continue;const p=i.g.position;i.v.y-=18*raw;const x=p.x+i.v.x*raw,z=p.z+i.v.z*raw;if(blocked(x,z,p.y)){const hard=Math.hypot(i.v.x,i.v.z)>5;i.v.x=i.v.z=0;if(hard){smash(i);if(!items.includes(i))continue}}else{p.x=x;p.z=z}p.y+=i.v.y*raw;
  const fast=Math.hypot(i.v.x,i.v.z)>5,t=fast&&foes.find(f=>f.state!='dead'&&Math.hypot(f.g.position.x-p.x,f.g.position.z-p.z)<.9);
  if(t){_hit(t,HEAVY[i.kind]||18,true);i.v.x=i.v.z=0}
  const gy=floor(p.x,p.z);if(p.y<=gy){p.y=gy;i.v=null;if(i.kind=='lantern')i.g.rotation.z=1.5;snd(90,.15,'triangle',.2);if(fast)smash(i)}}};
// Severance and aftermath
let gore=false,bloody=false,shake=0,side=1;
const red=new THREE.MeshBasicMaterial({color:0x6e0b0e}),bone=new THREE.MeshBasicMaterial({color:0xd8cdb4}),print=new THREE.MeshBasicMaterial({color:0x3a2c1c,transparent:true,opacity:.35,depthWrite:false});
const disc=new THREE.CircleGeometry(1,10),dropG=new THREE.SphereGeometry(.035,5,4),gibs=[],drops=[],stains=[];
function stain(x,z,r,m=red,sx=1){const d=new THREE.Mesh(disc,m);d.rotation.set(-Math.PI/2,0,R()*7);d.position.set(x,floor(x,z)+.07+R()*.008,z);d.scale.set(r*sx,r,1);scene.add(d);stains.push(d);if(stains.length>350)scene.remove(stains.shift())}
function spray(p,dir,n){for(let i=0;i<n;i++){const m=new THREE.Mesh(dropG,red);m.position.copy(p);scene.add(m);drops.push({m,v:dir.clone().multiplyScalar(1+R()*4).add(new V(R()*2-1,R()*3,R()*2-1))})}}
function cap(parent,x,y,z,r,rz=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.z=rz;parent.add(g);for(const[s,m,h]of[[r,red,.012],[r*.6,new THREE.MeshBasicMaterial({color:0x9c2a22}),.016],[r*.22,bone,.022]]){const c=new THREE.Mesh(new THREE.CylinderGeometry(s,s,h,12),m);g.add(c)}}
function sever(f,cut){return;if(f.glb)return;const b=f.body,rx=f.g.rotation.x;f.g.rotation.x=0;f.g.updateMatrixWorld(true);let part,at=new V,r;
 if(cut=='head'){part=b.children.find(c=>c.isGroup&&c.position.y==1.77);if(!part){f.g.rotation.x=rx;return}r=.07;cap(part,0,-.14,0,r);cap(b,0,1.63,0,r)}
 else if(cut=='arm'){const i=side>0?0:1,s=i?1:-1;part=f.arms[i];r=.08;cap(part,-s*.07,0,0,r,1.57);cap(b,s*.2,1.48,0,r,1.57)}
 else{part=new THREE.Group();part.position.y=1.08;b.add(part);b.updateMatrixWorld(true);for(const c of[...b.children])if(c!=part&&c.position.y>1.1&&!f.legs.includes(c))part.attach(c);
  for(const c of[...b.children])if(c!=part&&c.isMesh&&(c.material==mat(0xcfc4a8)||(c.position.y>.95&&c.position.y<1.02)))part.attach(c);r=.17;cap(part,0,0,0,r);cap(b,0,1.04,0,r)}
 part.getWorldPosition(at);scene.attach(part);f.g.rotation.x=rx;const fwd=new V(Math.sin(P.face),0,Math.cos(P.face)),across=new V(fwd.z,0,-fwd.x).multiplyScalar(side);
 gibs.push({g:part,v:fwd.multiplyScalar(2).addScaledVector(across,2.5).setY(3.5),spin:new V(R()*8-4,R()*6-3,side*6),t:0});
 spray(at,across.setY(1),70);shake=.35;stop=.11}
const hit2=hit;
hit=(f,d,h)=>{const was=f.state=='dead';side=-side;hit2(f,d,h);if(!gore)return;const p=f.g.position.clone().setY(f.g.position.y+1.35),dir=new V(Math.cos(P.face)*side,.3,-Math.sin(P.face)*side);
 spray(p,dir,h?24:10);bloody=true;shake=Math.max(shake,h?.18:.07);if(!was&&f.state=='dead'){sever(f,mono>0?'waist':h?(R()<.5?'head':'waist'):'arm');for(let i=0;i<7;i++)stain(f.g.position.x+R()-.5,f.g.position.z+R()-.5,.2+R()*.35)}};
function aftermath(raw){shake*=Math.pow(.02,raw);
 for(let i=drops.length;i--;){const d=drops[i];d.v.y-=14*raw;d.m.position.addScaledVector(d.v,raw);const q=d.m.position;if(q.y<=floor(q.x,q.z)+.06){if(i%2)stain(q.x,q.z,.04+R()*.08,red,1.8);scene.remove(d.m);drops.splice(i,1)}}
 for(const g of gibs){if(g.t>4)continue;g.t+=raw;const q=g.g.position,low=floor(q.x,q.z)+.18;g.v.y-=16*raw;const x=q.x+g.v.x*raw,z=q.z+g.v.z*raw;if(blocked(x,z,q.y))g.v.x=g.v.z=0;else{q.x=x;q.z=z}q.y+=g.v.y*raw;
  if(q.y<=low){q.y=low;g.v.set(g.v.x*.6,Math.abs(g.v.y)>2?-g.v.y*.3:0,g.v.z*.6);g.spin.multiplyScalar(.6);if(g.v.length()>.3)stain(q.x,q.z,.12)}g.g.rotation.x+=g.spin.x*raw;g.g.rotation.z+=g.spin.z*raw}}
// Breakage and fire
const flames=[];
function smash(i){const p=i.g.position;if(i.kind=='crate'||i.kind=='jar'){spark(p,i.kind=='jar'?0xc9bfa6:0x6b4a30,20,.3);snd(160,.25,'sawtooth',.2);drop(i);if(i.kind=='crate'){item('branch',p.x+.3,p.z);item('branch',p.x-.3,p.z)}return}
 if(i.kind=='lantern'){for(let k=0;k<7;k++){const m=mesh(new THREE.ConeGeometry(.12,.5,5),new THREE.MeshBasicMaterial({color:k%2?0xff7a18:0xffc338}),p.x+R()-.5,floor(p.x,p.z)+.25,p.z+R()-.5,scene,0);flames.push({m,t:6+R()*3})}drop(i);return}
 spark(p,0x8a7a60,14,.2);shake=.15;snd(70,.3,'triangle',.3)}
// Sky and riverbanks
const sky=new THREE.Mesh(new THREE.SphereGeometry(240,32,20),new THREE.ShaderMaterial({side:1,depthWrite:false,fog:false,uniforms:{t:{value:0},base:{value:scene.background},sc:{value:sun.color}},
vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`uniform float t;uniform vec3 base,sc;varying vec3 d;
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){vec3 v=normalize(d);float y=clamp(v.y,0.,1.);float horizon=pow(1.-y,2.8);
vec3 zenith=mix(base*vec3(.68,.82,1.08),base*vec3(.46,.65,.96),smoothstep(.18,1.,y));
vec3 c=mix(zenith,base*vec3(1.14,.91,.76),horizon*.78);
vec2 u=v.xz/(y+.22)*1.15+vec2(t*.006,t*.002);float f=0.,a=.56;for(int i=0;i<5;i++){f+=a*n(u);u*=2.05;a*=.5;}
float cloud=smoothstep(.52,.78,f)*smoothstep(.015,.16,y);vec3 cloudTint=mix(base*vec3(1.18,1.08,.96),base*vec3(.78,.86,1.02),smoothstep(.25,.9,y));
c=mix(c,cloudTint,cloud*.48);
float highCloud=smoothstep(.58,.77,n(u*.34+vec2(7.2,2.1)))*smoothstep(.18,.65,y);c=mix(c,base*vec3(1.12,1.07,1.02),highCloud*.16);
float s=max(dot(v,normalize(vec3(-45.,18.,20.))),0.);float halo=pow(s,18.)*.15+pow(s,3.)*.035;c+=sc*(pow(s,260.)+halo)*(1.-cloud*.45);
gl_FragColor=vec4(c,1.);}`}));
scene.add(sky);
const sand=earth('#c4ae82');sand.map.repeat.set(60,1);for(const z of[21.6,28.4]){const m=mesh(new THREE.PlaneGeometry(180,2.2),sand,0,.04,z,scene,0);m.rotation.x=-Math.PI/2}
let foot=0,flip=1;
function world(raw,now){sky.position.copy(cam.position);sky.material.uniforms.t.value=now*.001;
 if(!playing)return;aftermath(raw);
 for(let i=flames.length;i--;){const f=flames[i];f.t-=raw;f.m.scale.y=.7+R()*.6;if(f.t<=0){scene.remove(f.m);flames.splice(i,1)}}
 const p=P.g.position;if(P.grounded&&(foot-=raw*P.speed)<0&&P.speed){foot=.8;flip=-flip;stain(p.x+Math.cos(P.face)*.13*flip,p.z-Math.sin(P.face)*.13*flip,.13,print,.55)}}
addEventListener('keydown',e=>{if(playing&&e.code=='KeyV'&&!e.repeat){gore=!gore;say(gore?'Blood and severing on':'Blood and severing off')}});
// HUD
// Cloth bundle on the swordsman's back
tube([[.02,-.05,-.06],[.14,.2,.05],[.14,.16,.3]],.022,0xcfc6b0,0,0,0,P.sockets.back);ball(.14,0xcfc6b0,.06,-.05,-.1,P.sockets.back).scale.set(1,1.15,.65);
// Villagers and their carried gear
const civs=[];
const hat=(h,c=0xb99a5b)=>mesh(new THREE.ConeGeometry(.34,.17,32),c,0,.19,0,h);
const pole=(p,len,c,x,y,z,r=.022)=>cyl(r,r,len,c,x,y,z,p);
function civ(name,x,z,robe,dress,walk){const a=Object.assign(person(x,z,robe),{name,civ:1,state:'calm',walkDir:walk||0,z0:z});dress(a,a.sockets.head,a.sockets.back,a.sockets.hand);civs.push(a);return a}
civ('Rice Farmer',-6,13,0x2b3045,(a,h,b,e)=>{hat(h);pole(e,1.4,0x5b4028,0,-.3,.08);slab(.22,.08,.1,0x333336,0,-1,.12,e)});
civ('Traveling Merchant',3,-12,0x343a4c,(a,h,b)=>{for(const x of[-.22,.22])pole(b,1,0x6b4a30,x,.15,-.12);for(let i=0;i<4;i++)slab(.5,.18,.26,i%2?0x3a4056:0x8a6a42,0,-.2+i*.22,-.15,b);ball(.11,0xe8dcc0,.34,.15,-.12,b).scale.y=1.4},1);
civ('Wandering Monk',-2,-36,0xa9762a,(a,h,b,e)=>{pole(e,1.9,0x3a281a,0,0,.1);mesh(new THREE.TorusGeometry(.09,.015,8,24),0x8a6a2a,0,1.02,.1,e)},1);
civ('Blacksmith',-19,-13.5,0x3a342e,(a,h,b,e)=>{pole(e,.45,0x5b4028,0,0,.18).rotation.x=1.57;slab(.12,.12,.22,0x333336,0,0,.42,e);slab(.45,.55,.35,0x44444a,0,.28,.7,a.g);slab(.75,.18,.3,0x2e2e33,0,.65,.7,a.g);a.smith=1});
civ('Tea House Server',8,16.5,0x394468,(a,h,b)=>{slab(.55,.04,.3,0x5b2a1a,0,-.12,.56,b);for(const x of[-.14,.14])cyl(.06,.045,.08,0x8a7a60,x,-.06,.56,b);a.hold=1});
civ('Roadside Fisherman',-7,21.6,0x2b3045,(a,h,b,e)=>{hat(h);tube([[0,0,0],[0,.15,1],[0,.55,2.2]],.014,0x6b4a30,0,0,0,e);lathe([[0,0],[.16,0],[.2,.3]],0xa8834a,.55,.55,.2,a.g);a.squat=1});
civ('Town Watchman',2.8,-22,0x252a3a,(a,h,b,e)=>{hat(h,0x17171a);pole(e,2.5,0x3a281a,0,.2,.08);mesh(new THREE.ConeGeometry(.04,.3,8),0xc8ced6,0,1.6,.08,e)});
civ('Woodcutter',-15,4,0x2e3448,(a,h,b,e)=>{hat(h);for(let i=0;i<18;i++)pole(b,.8,i%2?0x6b4a30:0x80603f,(i%3-1)*.05,-.25+i*.05,-.12-(i%2)*.09,.04).rotation.z=1.57;slab(.05,.2,.12,0x55555c,0,-.09,.3,e)},1);
civ('Shrine Caretaker',4,-46,0xd8d0bc,(a,h,b,e)=>{pole(e,1.3,0x6b4a30,0,-.2,.25).rotation.x=-.4;mesh(new THREE.ConeGeometry(.2,.4,12),0xa88d55,0,-.85,.5,e);a.body.rotation.x=.3;a.sweep=1});
civ('Errand Child',-2.5,7,0x33405a,(a,h,b,e)=>{a.g.scale.setScalar(.65);a.safe=1;pole(e,.5,0x6b4a30,0,.16,.1);for(let i=0;i<4;i++)mesh(new THREE.ConeGeometry(.07,.2,3),0xb8462e,Math.sin(i*1.57)*.09,.43+Math.cos(i*1.57)*.09,.12,e).rotation.z=-i*1.57},1);
const hit3=hit,attack3=attack;let panic=0;
hit=(f,d,h)=>{if(!f.civ)return hit3(f,d,h);if(f.safe||f.state=='dead')return;f.state='dead';panic=8;snd(180,.12,'square',.2);stop=.06;
 f.g.rotation.x=-1.5;f.g.position.y=floor(f.g.position.x,f.g.position.z)+.3;say(f.name+' falls',3);
 if(gore){bloody=true;sever(f,h?'head':'arm');for(let i=0;i<6;i++)stain(f.g.position.x+R()-.5,f.g.position.z+R()-.5,.2+R()*.3)}};
attack=h=>{attack3(h);if(P.target||held&&!ARMS[held.kind])return;const c=near(civs.filter(c=>!c.safe),3.5);if(c){P.target=c;P.face=Math.atan2(c.g.position.x-P.g.position.x,c.g.position.z-P.g.position.z)}};
function village(dt,now){panic-=dt;for(const a of civs){if(a.state=='dead')continue;const q=a.g.position,p=P.g.position,scared=dist(a)<(panic>0?14:P.blade.visible?6:0);
 if(scared){if(a.squat){a.squat=0;q.y=floor(q.x,q.z)}const d=dist(a)||1;goTo(a,q.x+(q.x-p.x)/d,q.z+(q.z-p.z)/d,2.6,dt)}
 else if(a.walkDir){if(Math.abs(q.z-a.z0)>6)a.walkDir=Math.sign(a.z0-q.z);goTo(a,q.x,q.z+a.walkDir,1.1,dt)}
 else{if(a.squat){a.legs.forEach(l=>l.rotation.x=-1.5);a.knees.forEach(k=>k.rotation.x=2.3);q.y=floor(q.x,q.z)-.55}
  if(a.smith)a.arm.rotation.x=-.9-Math.max(0,Math.sin(now*.006))*1.3;if(a.hold)a.arms.forEach(m=>m.rotation.x=-.55)}}}
const tags=[...npcs,...foes,...folk,...civs].map(a=>{const d=document.createElement('div');d.className='p tag';$('tags').append(d);return[a,d]});
const marks=['N','E','S','W'].map((n,i)=>({n,a:i*-Math.PI/2}));
function hud(){const p=P.g.position,fight=fighting().length;$('hp').style.width=Math.max(0,P.hp)+'%';$('sp').style.width=P.sp+'%';$('sp').className=P.sp>=100?'full':'';
 $('score').textContent=foes.filter(f=>!f.extra&&f.state=='dead').length+' / 6 rivals defeated';
 const n=near(npcs,3),e=near(foes,6);$('keys').textContent=fight?'[Click] Slash  [Hold] Overhead\n[Space] Dodge  [Shift] Parry'+(P.sp>=100?'\n[E] Finisher':''):(n?'[E] Talk to '+n.name+'\n':'')+(e?'[F] Challenge '+e.name+'\n':'')+(held?'[X] Drop  [F] Throw  [E] Eat or drink\n':loose()?'[X] Pick up '+loose().kind+'\n':'')+'[Space] Jump  [Shift] Sprint  [Z] Sense  [G] Weapons  [Q] Focus\n[C] Meditate  [T] Stance  [V] Blood  [Wheel] Zoom  [B] Armory';
 for(const[a,d]of tags){const v=a.g.position.clone();v.y+=2.5;const far=dist(a);v.project(cam);const rival=a.hp!==undefined;
  let text=a.civ&&a.state=='dead'?'':rival?(a.state=='dead'?'':a.state=='idle'?'⚔ '+a.name:a.name+' '+Math.ceil(a.hp)):a.name?'◆ '+a.name:far<2.6?(P.blade.visible?'Put that away!':'Fine evening.'):'';
  d.style.display=v.z<1&&text&&(far<22||sense)?'':'none';d.textContent=text;d.style.color=rival?'#a3171c':a.name?'#8a6200':'#17130f';d.style.left=(v.x+1)*50+'%';d.style.top=(1-v.y)*50+'%'}
 const items=[...marks,...[...npcs,...foes].filter(a=>a.state!='dead').map(a=>({n:(a.hp?'⚔':'◆')+(sense?a.name:''),a:Math.atan2(p.x-a.g.position.x,p.z-a.g.position.z),c:a.hp?'#a3171c':'#8a6200'}))];
 $('comp').innerHTML=items.map(m=>{const d=Math.atan2(Math.sin(m.a-yaw),Math.cos(m.a-yaw));return Math.abs(d)<1.5?`<span style="left:${50-d*33}%;color:${m.c||''}">${m.n}</span>`:''}).join('')}
// Loop
// Cinematic pass: foliage, terrain, glow, trail
const stam={v:100,tired:false};
{const g=gg.attributes.position,col=[],nz=(x,z)=>Math.sin(x*.31)*Math.cos(z*.27)+.5*Math.sin(x*.9+z*.7);
 for(let i=0;i<g.count;i++){const x=g.getX(i),z=g.getZ(i),off=Math.abs(x)>4&&Math.abs(z)>3.5,far=Math.abs(x)>36||z<-70||z>64,k=off?Math.min(1,Math.max(0,.5+nz(x*.6,z*.6))):0;
  col.push(1-.42*k,1-.26*k,1-.55*k);g.setY(i,g.getY(i)+(far?Math.abs(nz(x*.5,z*.5))*.9:off?-Math.abs(nz(x,z))*.04:0))}
 gg.setAttribute('color',new THREE.Float32BufferAttribute(col,3));gg.computeVertexNormals();const m=scene.children.find(c=>c.geometry==gg).material;m.vertexColors=true;m.needsUpdate=true}
const steps=inst(new THREE.CylinderGeometry(.38,.44,.07,9),mat(0x8d877a),260);
for(let z=-30;z<40;z+=1.05)if(Math.abs(z-25)>4.5)put(steps,(R()-.5)*.7,floor(0,z)+.05,z,0,R()*7,0,.8+R()*.3);
for(let z=-30;z<40;z+=.8)if(Math.abs(z-25)>4&&Math.abs(z)>3)for(const x of[-2.7,2.7])put(steps,x+R()*.2,floor(x,z)+.03,z,0,R()*7,0,.25+R()*.2);
grass.visible=false;
const bg=new THREE.PlaneGeometry(.07,1.2,1,5);bg.translate(0,.6,0);for(let i=0,p=bg.attributes.position;i<p.count;i++){const h=p.getY(i)/1.2;p.setX(i,p.getX(i)*(1-h*.95));p.setZ(i,.4*h*h)}bg.computeVertexNormals();
const gm=new THREE.MeshToonMaterial({color:0xd6b66a,gradientMap:grad,side:2});
gm.onBeforeCompile=s=>{s.uniforms.wind=wind;s.vertexShader='uniform float wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
float h=position.y/1.2;vec4 r=instanceMatrix*vec4(0.,0.,0.,1.);float w=sin(wind*1.6+r.x*.35+r.z*.22)+.4*sin(wind*3.7+r.x);transformed.x+=w*.24*h*h;transformed.z+=w*.12*h*h;`)};
const blades=inst(bg,gm,5000);
for(let i=0;i<330;i++){const x=(R()<.5?-1:1)*(3.6+R()*28),z=R()*105-55;if(Math.abs(z-25)<3.2||Math.abs(z)<3.2||solids.some(s=>Math.abs(x-s.x)<s.w/2+.8&&Math.abs(z-s.z)<s.d/2+.8))continue;for(let j=0;j<15;j++)put(blades,x+R()*.9-.45,floor(x,z)-.05,z+R()*.9-.45,R()*.3-.15,R()*7,R()*.3-.15,.6+R()*.6)}
const trunks=inst(new THREE.CylinderGeometry(.14,.3,3.4,7),mat(0x4a3322),48),crown=inst(new THREE.CircleGeometry(.3,5),sway(0xffffff,.09),7200);
for(let i=0;i<48;i++){const x=i<40?(i%2?1:-1)*(27+R()*4):R()*44-22,z=i<40?-42+(i>>1)*4.3:45+R()*7,y=floor(x,z),c=new THREE.Color([0xa8231a,0xc8461f,0xd9a21b][i%3]);put(trunks,x,y+1.7,z);solid(x,z,.7,.7,99);
 for(let j=0;j<150;j++){const a=R()*7,b=Math.acos(R()*2-1),r=1.9*Math.cbrt(R());crown.setColorAt(crown.count,c);put(crown,x+Math.sin(b)*Math.cos(a)*r,y+4+Math.cos(b)*r*.7,z+Math.sin(b)*Math.sin(a)*r,R()*3,R()*3,R()*3)}}
petals.forEach((m,i)=>{m.material.color.set(i%4?0xb3251b:0xd9a21b);m.scale.setScalar(1.3)});
const moteG=new THREE.BufferGeometry();moteG.setAttribute('position',new THREE.Float32BufferAttribute([...Array(1200)].map((_,i)=>i%3==1?R()*5:R()*30-15),3));
const goldDust=new THREE.Points(moteG,new THREE.PointsMaterial({color:new THREE.Color(2.2,1.6,.7),size:.045,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false}));scene.add(goldDust);
shoji.emissive.set(0xff9a3c);shoji.emissiveMap=shoji.map;shoji.emissiveIntensity=.6;
lanterns.forEach(l=>l.traverse(m=>{if(m.isMesh&&m.material!==inkM&&m.material.isMeshBasicMaterial)m.material.color.set(0xff9a38).multiplyScalar(2.6)}));
const trail0=trail;
trail=(a,h)=>{trail0(a,h);const m=fx[fx.length-1].m,glow=new THREE.Mesh(new THREE.RingGeometry(h?2.15:1.7,h?2.4:1.9,32,1,0,2.6),new THREE.MeshBasicMaterial({color:new THREE.Color(3,2.3,1.2),transparent:true,side:2,depthWrite:false,blending:THREE.AdditiveBlending}));glow.position.copy(m.position);glow.rotation.copy(m.rotation);scene.add(glow);fx.push({m:glow,t:.22,fade:1})};
// Body physics, stamina, head look
const headOf=a=>a.head||(a.head=a.body.children.find(c=>c.isGroup&&c.position.y==1.77));
const turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
function physics(raw){const p=P.g.position;
 if(P.speed>6){stam.v=Math.max(0,stam.v-22*raw);if(!stam.v)stam.tired=true}else{stam.v=Math.min(100,stam.v+18*raw);if(stam.v>25)stam.tired=false}
 $('st').style.width=stam.v+'%';
 const look=turn(yaw+Math.PI-P.face);headOf(P).rotation.y+=((Math.abs(look)<2?Math.max(-.8,Math.min(.8,look)):0)-headOf(P).rotation.y)*Math.min(1,raw*8);
 const all=[...npcs,...foes,...folk,...civs].filter(a=>a!==tree&&a.state!='dead'&&a.g.visible);
 for(const a of all){const q=a.g.position;a.vx=a.vx||0;a.vz=a.vz||0;a.g.rotation.order='YXZ';
  let dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz)||.01;
  if(d<.75&&Math.abs(q.y-p.y)<1.4){dx/=d;dz/=d;
   if(P.speed>6&&!a.down){a.down=2.2;a.pin=[q.x,q.y,q.z];a.vx=dx*7;a.vz=dz*7;shake=Math.max(shake,.15);snd(80,.25,'triangle',.4);if(foes.includes(a)&&a.state!='idle'){a.state='stagger';a.t=2.2}}
   else if(!a.down){a.vx+=dx*14*raw;a.vz+=dz*14*raw;move(P,-dx*(.75-d)*.4,-dz*(.75-d)*.4,P.y);if(!(a.stumble>0))a.stumble=.45}}
  const nx=a.vx*raw,nz=a.vz*raw,k=Math.pow(.03,raw);a.vx*=k;a.vz*=k;
  if(a.down){const e=2.2-(a.down-=raw),t=a.down<=0?0:Math.min(1,e/.3,a.down/.7);q.set(a.pin[0],a.pin[1],a.pin[2]);move(a,nx,nz,q.y);a.pin=[q.x,a.pin[1],q.z];q.y+=.22*t;a.g.rotation.x=-1.45*t;if(a.down<=0)a.down=0;continue}
  move(a,nx,nz,q.y);if(a.stumble>0){a.stumble-=raw;a.g.rotation.x=-.22*Math.sin(Math.max(0,a.stumble)/.45*Math.PI)}
  const h=headOf(a),want=d<5?turn(Math.atan2(p.x-q.x,p.z-q.z)-a.g.rotation.y):0;h.rotation.y+=((Math.abs(want)<1.4?want:0)-h.rotation.y)*Math.min(1,raw*5)}
 for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],b=all[j],dx=b.g.position.x-a.g.position.x,dz=b.g.position.z-a.g.position.z,d=Math.hypot(dx,dz);if(d<.7&&d>.01&&!a.down&&!b.down){const s=(.7-d)*.5/d;move(a,-dx*s,-dz*s,a.g.position.y);move(b,dx*s,dz*s,b.g.position.y)}}}
function ambience(raw,now){const p=P.g.position,m=moteG.attributes.position;goldDust.position.set(p.x,p.y,p.z);for(let i=0;i<m.count;i++){let y=m.getY(i)+Math.sin(now*.001+i)*raw*.15;m.setY(i,y);m.setX(i,((m.getX(i)+raw*.3+15)%30)-15)}m.needsUpdate=true}
// Post-processing
const composer=new EffectComposer(renderer,new THREE.WebGLRenderTarget(innerWidth,innerHeight,{samples:4,type:THREE.HalfFloatType}));composer.setPixelRatio(Math.min(devicePixelRatio,2));composer.setSize(innerWidth,innerHeight);composer.addPass(new RenderPass(scene,cam));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth/2,innerHeight/2),.5,.45,1.2));composer.addPass(new OutputPass());
addEventListener('resize',()=>{const d=Math.min(devicePixelRatio,2);renderer.setPixelRatio(d);composer.setPixelRatio(d);composer.setSize(innerWidth,innerHeight)});
// Focus, weapon wheel, motion blur, surface detail
let ts=1,simT=0,focus=false,cy=yaw,cp=pitch,wheel=false,wx=0,wy=0,sel=3,openedAt=0,padHeld=false;
const rig=P.sockets.hand,grp=()=>{const g=new THREE.Group();rig.add(g);g.visible=false;return g};
function wooden(len,wide,c){const g=grp();cyl(.027,.03,.34,0x4a2f1c,0,0,0,g).rotation.x=Math.PI/2;const m=mesh(blade(len),c,0,0,.17,g);m.scale.set(3,wide,1);return g}
function longBlade(){const g=grp();cyl(.028,.028,.46,0x17130f,0,0,-.06,g).rotation.x=Math.PI/2;cyl(.075,.075,.02,0x6a5a3a,0,0,.18,g).rotation.x=Math.PI/2;g.steel=mesh(blade(1.75),0xc8ced6,0,0,.19,g);return g}
const katana=P.blade;katana.steel=P.steel;
const W=[['Empty Hands','Shove and grapple. Move faster.',1.5,.5,.75,false,grp(),'M14 30V16a3 3 0 016 0v-5a3 3 0 016 0v5a3 3 0 016 0v12c0 14-18 14-18 2z'],
['Bokken','Oak training sword. Knocks out.',2.4,.8,.85,false,wooden(.95,1.3,0x8a5a32),'M6 42L40 8M10 32l8 8'],
['Oar Suburitō','Long reach, heavy stagger.',3.1,1.25,1.35,false,wooden(1.35,2.4,0x6b4a30),'M5 43L28 20M26 22c2-10 12-18 17-17 1 6-7 15-17 17z'],
['Kaneshige Katana','Balanced, sharp, lethal.',2.6,1,1,true,katana,'M6 42c14-10 26-22 36-37M11 32l8 7'],
['Monohoshizao','Huge sweep, slow wind-up.',3.6,1.4,1.5,true,longBlade(),'M2 46C18 34 34 18 46 2M7 35l7 7']].map(([name,desc,reach,dmg,slowK,lethal,g,icon])=>({name,desc,reach,dmg,slowK,lethal,g,icon}));
let wp=W[3];
const ui=document.createElement('div');ui.id='wheel';document.body.append(ui);
function paintWheel(){const pt=(a,r)=>`${Math.cos(a)*r},${Math.sin(a)*r}`;let h='';W.forEach((w,i)=>{const a=-Math.PI/2+i*1.2566,a0=a-.6,a1=a+.6;
 h+=`<path d="M${pt(a0,82)}L${pt(a0,190)}A190 190 0 0 1 ${pt(a1,190)}L${pt(a1,82)}A82 82 0 0 0 ${pt(a0,82)}Z" fill="${i==sel?'rgba(201,154,46,.85)':'rgba(233,223,198,.72)'}" stroke="#17130f" stroke-width="2"/><path transform="translate(${Math.cos(a)*138-24},${Math.sin(a)*138-24})" d="${w.icon}" fill="none" stroke="#17130f" stroke-width="3"/>`});
 const w=W[sel],tx=(y,s,v)=>`<text y="${y}" text-anchor="middle" font-size="${s}" fill="#f4ead2">${v}</text>`;
 ui.innerHTML=`<svg viewBox="-200 -200 400 440" style="width:min(92vw,78vh);font-family:'Shippori Mincho',serif">${h}${tx(-8,15,w.name)}${tx(16,11,'Reach '+w.reach+'  Power '+w.dmg)}${tx(218,18,ERAS.some((e,i)=>e.w==sel&&locked(i))?'Locked':w.desc)}</svg>`}
function openWheel(){if(!playing||wheel||talk||held)return;wheel=true;wx=wy=0;openedAt=performance.now();ui.style.display='flex';paintWheel()}
function pickWheel(){if(!wheel)return;picked=performance.now();const ti=ERAS.findIndex(e=>e.w==sel);if(ti>=0&&locked(ti)){wheel=false;ui.style.display='none';say(W[sel].name+': after '+ERAS[ti].at+' rivals',2);return}if(ti>=0&&ti!=eraI&&!fighting().length)setTimeout(()=>pickEra(ti));wheel=false;ui.style.display='none';P.blade.visible=false;wp=W[sel];P.blade=wp.g;P.steel=wp.g.steel;P.blade.visible=sel>0;whoosh()}
function aim(x,y){if(Math.hypot(x,y)<30)return;const i=Math.round((Math.atan2(y,x)+Math.PI/2)/1.2566+5)%5;if(i!=sel){sel=i;paintWheel()}}
addEventListener('mousemove',e=>{if(!wheel)return;if(document.pointerLockElement){wx=Math.max(-90,Math.min(90,wx+e.movementX));wy=Math.max(-90,Math.min(90,wy+e.movementY));aim(wx,wy)}else aim(e.clientX-innerWidth/2,e.clientY-innerHeight/2)});
addEventListener('mousedown',()=>{if(wheel)pickWheel()},true);
addEventListener('keydown',e=>{if(!playing||e.repeat)return;if(e.code=='KeyG')wheel?pickWheel():openWheel();if(e.code=='KeyQ'){focus=!focus;snd(focus?220:110,.7,'sine',.2,focus?55:330)}if(e.code=='KeyZ')toggleSense()});
addEventListener('keyup',e=>{if(e.code=='KeyG'&&performance.now()-openedAt>250)pickWheel()});
const trail4=trail;trail=(a,h)=>{if(wp===W[0])return;const n=fx.length;trail4(a,h);for(let i=n;i<fx.length;i++)fx[i].m.scale.setScalar(wp.reach/2.6)};
const hit4=hit;hit=(f,d,h)=>{if(wp===W[0]&&f.civ){if(!f.safe&&!f.down){const q=f.g.position;f.down=2.2;f.pin=[q.x,q.y,q.z];f.vx=Math.sin(P.face)*6;f.vz=Math.cos(P.face)*6}return}
 const g=gore,was=f.state=='dead';if(!wp.lethal)gore=false;hit4(f,d*wp.dmg,h);gore=g;if(!was&&wp.slowK>1.2&&!wp.lethal)move(f,Math.sin(P.face)*1.2,Math.cos(P.face)*1.2,f.g.position.y);if(!was&&f.state=='dead'&&!wp.lethal)say(f.name+' is knocked out',3)};
const attack4=attack;attack=h=>{if(wheel)return;const before=P.atk;attack4(h);if(before<=0&&P.atk>0){P.atk*=wp.slowK;if(wp===W[0])P.blade.visible=false}};
// Blur and focus vignette
const blur=new ShaderPass({uniforms:{tDiffuse:{value:null},amt:{value:0},pan:{value:new THREE.Vector2()},foc:{value:0}},
vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`uniform sampler2D tDiffuse;uniform float amt,foc;uniform vec2 pan;varying vec2 v;void main(){vec2 c=v-.5;float edge=smoothstep(.12,.6,length(c));vec2 d=(c*.045*amt+pan)*edge;vec4 s=vec4(0.);for(int i=0;i<10;i++)s+=texture2D(tDiffuse,v-d*(float(i)/9.));s/=10.;
float g=smoothstep(.25,.72,length(c))*foc;s.rgb=mix(s.rgb,s.rgb*vec3(.85,.55,.2),g);gl_FragColor=s;}`});
composer.insertPass(blur,2);
function cine(raw,gp){const k=1-Math.exp(-16*raw),dy=yaw-cy;cy+=dy*k;cp+=(pitch-cp)*k;const u=blur.uniforms;
 const want=Math.min(1,(P.speed>6?.6:P.speed>0?.08:0)+Math.abs(dy)*1.4+(P.atk>0?.5:0));u.amt.value+=(want-u.amt.value)*Math.min(1,raw*9);u.pan.value.set(Math.max(-.03,Math.min(.03,dy*.05)),0);u.foc.value+=((focus?1:0)-u.foc.value)*Math.min(1,raw*6);
 if(gp){const b=gp.buttons[15]&&gp.buttons[15].pressed;if(b&&!padHeld)openWheel();if(wheel&&gp.axes.length>3)aim(gp.axes[2]*90,gp.axes[3]*90);if(!b&&padHeld)pickWheel();padHeld=b}}
// Normal maps from the painted textures
function normals(src,k){const n=src.width,a=src.getContext('2d').getImageData(0,0,n,n).data,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),o=g.createImageData(n,n),h=(x,y)=>a[(((y+n)%n)*n+(x+n)%n)*4]/255;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const dx=(h(x-1,y)-h(x+1,y))*k,dy=(h(x,y+1)-h(x,y-1))*k,l=Math.hypot(dx,dy,1),i=(y*n+x)*4;o.data[i]=(dx/l+1)*127.5;o.data[i+1]=(dy/l+1)*127.5;o.data[i+2]=(1/l+1)*127.5;o.data[i+3]=255}g.putImageData(o,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
for(const m of[wood,stone,roofT]){m.normalMap=normals(m.map.image,2.5);m.normalMap.repeat.copy(m.map.repeat);m.needsUpdate=true}
const weave=normals(canvas('#888',g=>{for(let i=0;i<256;i+=4){g.fillStyle='rgba(255,255,255,.35)';g.fillRect(i,0,2,256);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(0,i,256,2)}},1,256).image,1.2);weave.repeat.set(3,2);
const cloth=new Map();for(const a of[P,...npcs,...foes,...folk,...civs])a.body.traverse(m=>{if(m.isMesh&&m.geometry.type=='LatheGeometry'&&m.material.isMeshToonMaterial){if(!cloth.has(m.material)){const c=m.material.clone();c.normalMap=weave;cloth.set(m.material,c)}m.material=cloth.get(m.material)}});
// Model loading
const gltf=new GLTFLoader(),files={},rigged=[];
const HEAVY_SET=['genpachi','traveling_merchant','villager'],MUSCLE=['musashi','blacksmith','woodcutter','dojo_senior','raizo','bandit','town_watchman'];
for(const a of[P,...npcs,...foes,...folk,...civs]){if(a===tree)continue;
 const id=a===P?'musashi':a.name?a.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ /g,'_'):'villager';
 a.profile=MUSCLE.includes(id)?'muscular':HEAVY_SET.includes(id)?'heavy':'lean';a.body.scale.set(...PROFILES[a.profile]);
 (files[id]||(files[id]=gltf.loadAsync(id=='musashi'?'./assets/player.glb':'./assets/npc_'+id+'.glb').catch(()=>null))).then(file=>{if(file)attachModel(a,file)})}
function attachModel(a,file){const m=cloneSkinned(file.scene),box=new THREE.Box3().setFromObject(m),h=box.max.y-box.min.y||1;m.scale.multiplyScalar(1.88/h);m.position.y=-box.min.y*1.88/h;
 const bones={};m.traverse(o=>{const n=o.name.toLowerCase();if(/head/.test(n)&&!/top|end/.test(n))bones.head=bones.head||o;if(/right.?hand$|hand[._]?r$/.test(n))bones.hand=o;if(/spine2|chest|spine_?0?2/.test(n))bones.back=o;if(/hips|pelvis/.test(n))bones.hip=bones.hip||o;
  if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;const k=o.morphTargetDictionary&&o.morphTargetDictionary[a.profile];if(k!==undefined)o.morphTargetInfluences[k]=1}});
 a.body.traverse(o=>{if(o.userData.skin)o.visible=false});a.body.add(m);a.g.updateMatrixWorld(true);
 for(const k in bones)bones[k].attach(a.sockets[k]);
 a.glb=true;a.mixer=new THREE.AnimationMixer(m);a.clips={};for(const[k,re]of Object.entries({idle:/idle/i,walk:/walk/i,run:/run|sprint/i,attack:/attack|slash/i,death:/death|die/i})){const c=file.animations.find(c=>re.test(c.name));if(c)a.clips[k]=a.mixer.clipAction(c)}
 rigged.push(a)}
function models(dt){for(const a of rigged){const c=a.clips,dead=a.state=='dead';if(dead&&c.death)a.g.rotation.x=0;
 const next=(dead&&c.death)||((a===P?P.atk>0:a.state=='windup')&&c.attack)||(a.speed>6&&c.run)||(a.speed>0&&c.walk)||c.idle;
 if(next&&next!==a.now){if(a.now)a.now.fadeOut(.15);next.reset().fadeIn(.15).play();if(next===c.death||next===c.attack){next.setLoop(THREE.LoopOnce);next.clampWhenFinished=true}a.now=next}a.mixer.update(dt)}}
