// Story eras: one skull and body, aged by morphs, facial layers, hair and clothing
const ERAS=[
 {name:'I · Raw Youth',at:0,jaw:-1,hollow:0,brow:0,stubble:0,beard:0,lines:0,scar:0,hatch:40,hair:'wild',kit:[0x4a4238,0x2e2a26],lean:.08,head:-.04},
 {name:'II · Rising Blade',at:2,jaw:0,hollow:.35,brow:.3,stubble:.45,beard:0,lines:.1,scar:.5,hatch:110,hair:'tied',kit:[0x2a3150,0x1c2136],lean:.02,head:0},
 {name:'III · Seasoned Duelist',at:4,jaw:.5,hollow:.65,brow:.6,stubble:.8,beard:.55,lines:.45,scar:.8,hatch:220,hair:'tied',kit:[0x222840,0x1a1e32],lean:0,head:.04},
 {name:'IV · Solitary Wanderer',at:6,jaw:1,hollow:1,brow:1,stubble:1,beard:1,lines:1,scar:1,hatch:420,hair:'long',kit:[0x34322f,0x222120],lean:.04,head:.12}];
let ERA=ERAS[2],eraI=2,storyLock=false,sw8=null;
const KEYS8=['jaw','hollow','brow','stubble','beard','lines','scar'],now8={};KEYS8.forEach(k=>now8[k]=ERA[k]);
function hatchTex(n){return canvas('#e8e8e8',g=>{for(let i=0;i<n;i++){const x=R()*256,y=R()*256,l=8+R()*22;line(g,1,.28,x,y,x+l/3,y-l/3,x+l*.6,y-l*.6,x+l,y-l)}},2,256)}
const hatchT=ERAS.map(e=>hatchTex(e.hatch));
// face layers in head UV space: chin is low, centre column is x=64
const layer=draw=>{const t=canvas(null,draw,1,256);t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping;return t};
const dots=(g,n,y0,y1,w,r)=>{for(let i=0;i<n;i++){const x=64+(R()*2-1)*w,y=y0+R()*(y1-y0);if(Math.abs(y-164)>4||Math.abs(x-64)>16)oval(g,'rgba(20,14,10,.8)',x,y,r,r*1.8)}};
const FACE={stubble:layer(g=>{dots(g,900,168,232,46,.7);dots(g,120,152,160,18,.7)}),beard:layer(g=>{dots(g,1100,186,232,34,1.2);dots(g,260,151,160,17,1.1);dots(g,260,166,200,44,1)}),
 lines:layer(g=>{for(const y of[82,92])line(g,1.6,.7,40,y,55,y-4,73,y-4,88,y);for(const s of[-1,1]){line(g,1.6,.75,64+s*9,140,64+s*16,150,64+s*19,160,64+s*18,170);line(g,1.4,.6,64+s*9,128,64+s*14,134,64+s*20,133,64+s*25,128)}}),
 scar:layer(g=>{line(g,3,.85,82,128,86,140,88,150,94,166);line(g,1.2,.6,82,140,86,139,89,137,93,136)})};
function eraHair(h,type){const g=new THREE.Group(),c=type=='long'?0x2a2624:0x14100d;h.add(g);const st=(p,r=.0065)=>tube(p,r,c,0,0,0,g,0);
 const wild=type=='wild',long=type=='long';
 for(let i=0;i<(wild?26:long?18:10);i++){const s=i%2?1:-1,k=R()*.03,len=long?.26:wild?.16:.1;st([[s*k,.15,.06],[s*(.1+k/3),.08,.1],[s*(.115+R()*(wild?.07:.02)),.08-len-R()*.05,.04+R()*.07]])}
 if(long)for(let i=0;i<26;i++){const a=3.5+i/25*2.4;st([[Math.cos(a)*.08,.12,Math.sin(a)*.09],[Math.cos(a)*.14,-.02,Math.sin(a)*.14],[Math.cos(a)*.16,-.2-R()*.08,Math.sin(a)*.16]],.01)}
 ball(.045,c,0,.17,-.07,g);for(let i=0;i<(wild?30:20);i++){const a=i*.31,r=(wild?.1:.05)+R()*.07;st([[0,.18,-.08],[Math.cos(a)*r*.6,.26,-.11+Math.sin(a)*r*.5],[Math.cos(a)*r,(long?.12:.18)+R()*.08,-.13+Math.sin(a)*r]])}
 return g}
const drop8=o=>{o.parent&&o.parent.remove(o);o.traverse(m=>m.geometry&&m.geometry.dispose())};
function dress(i){const e=ERAS[i];ERA=e;eraI=i;P.kit=e.kit;if(P.eraG)P.eraG.forEach(drop8);
 outfit(P,'samurai');const h=P.sockets.head.parent,head=P.headMesh,mats={};
 P.body.traverse(m=>{if(m.isMesh&&m.userData.skin&&m.material.map===fab){const c=mats[m.material.uuid]||(mats[m.material.uuid]=m.material.clone());c.map=hatchT[i];m.material=c}});
 const g=[eraHair(h,e.hair)];P.layers={};let n=1;
 for(const k in FACE){const s=mesh(head.geometry,new THREE.MeshBasicMaterial({map:FACE[k],transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-n}),0,0,0,h,0);s.scale.setScalar(1+.006*n++);s.updateMorphTargets();s.morphTargetInfluences=head.morphTargetInfluences;P.layers[k]=s.material;g.push(s)}
 if(i==3){const hat=mesh(new THREE.ConeGeometry(.21,.08,24),0x8a744a,.1,1.2,-.27,P.body);hat.rotation.x=-1.35;g.push(hat);for(const s of[-1,1])g.push(tube([[s*.2,1.5,-.1],[s*.24,1.25,-.2],[s*.2,.95,-.19]],.03,0x4a463e,0,0,0,P.body))}
 if(i==0)g.push(tube([[-.11,.075,.07],[0,.09,.125],[.11,.075,.07]],.012,0xd8cdb4,0,0,0,h,0));
 P.eraG=g;face()}
function face(){const h=P.headMesh,I=h.morphTargetInfluences;I[0]=now8.jaw;I[1]=now8.hollow;I[2]=now8.brow;const L=P.layers;L.stubble.opacity=now8.stubble*.8;L.beard.opacity=now8.beard;L.lines.opacity=now8.lines;L.scar.opacity=now8.scar}
// Armory: each blade is paired with one life stage
ERAS.forEach((e,i)=>{e.w=[1,3,4,2][i];e.at=[0,2,4,5][i]});
const veil=document.createElement('div'),menu=document.createElement('div');
veil.id='veil';
menu.id='armory';
document.body.append(veil,menu);
let preview=false,view8=null,known=0;
const beaten=()=>foes.filter(f=>!f.extra&&f.state=='dead').length,locked=i=>!preview&&beaten()<ERAS[i].at;
function paintMenu(){menu.textContent='';const add=(tag,text,css)=>{const d=document.createElement(tag);d.textContent=text;d.style.cssText=css||'';menu.append(d);return d};
 add('div','Armory','font-size:20px;font-weight:800');
 ERAS.forEach((e,i)=>{const b=add('button',(i+1)+'  '+W[e.w].name+' — '+e.name.slice(e.name.indexOf('·')+2)+(locked(i)?'  (after '+e.at+' rivals)':''));b.className=(i==eraI?'on':'')+(locked(i)?' locked':'');b.onclick=()=>pickEra(i)});
 add('div','[1-4] Choose  [B] Close  [L] Preview all: '+(preview?'on':'off'),'margin-top:8px;font-size:12px')}
function armory(open){if(open===!!view8)return;
 if(open){if(fighting().length)return say('Not during a duel',1.5);view8={yaw,pitch,zoom:zoomT};yaw=P.g.rotation.y+.6;pitch=.04;zoomT=3.3;menu.style.display='block';paintMenu();document.exitPointerLock&&document.exitPointerLock()}
 else{yaw=view8.yaw;pitch=view8.pitch;zoomT=view8.zoom;view8=null;menu.style.display='none'}}
function arm8(i){P.blade.visible=false;sel=ERAS[i].w;wp=W[sel];P.blade=wp.g;P.steel=wp.g.steel;P.blade.visible=!!view8}
function pickEra(i){if(sw8)return;if(locked(i))return say('That chapter is not yet lived',1.5);if(fighting().length)return say('Not during a duel',1.5);
 arm8(i);if(i!=eraI)sw8={t:0,to:i,from:{...now8},done:false};if(view8)paintMenu()}
addEventListener('keydown',e=>{if(!playing||e.repeat||wheel||talk)return;if(e.code=='KeyB')return armory(!view8);if(!view8)return;
 if(/^Key[WASD]$/.test(e.code))return armory(false);if(e.code=='KeyL'){preview=!preview;paintMenu()}const n=['Digit1','Digit2','Digit3','Digit4'].indexOf(e.code);if(n>=0)pickEra(n)});
function eras(raw,t){P.eraG[0].rotation.x=Math.sin(t*.0022)*.03-(P.speed>6?.09:0);
 const won=beaten();if(won>known){const e=ERAS.find(e=>e.at>known&&e.at<=won);known=won;if(e)say(W[e.w].name+' and '+e.name+' unlocked  [B]',4)}
 if(!sw8)return;const s=sw8;s.t+=raw;veil.style.opacity=Math.max(0,1-Math.abs(s.t-.22)/.22)*.75;
 if(!s.done&&s.t>.22){s.done=true;dress(s.to);if(view8)paintMenu()}
 const k=Math.min(1,Math.max(0,(s.t-.22)/.9)),ease=k*k*(3-2*k);KEYS8.forEach(n=>now8[n]=s.from[n]+(ERAS[s.to][n]-s.from[n])*ease);face();
 if(s.t>1.15){veil.style.opacity=0;sw8=null}}
// Labels: nearest first, never overlapping, three at most
function cullTags(){const shown=[];const list=tags.filter(([a,d])=>d.style.display!='none'&&a!==P).sort((a,b)=>dist(a[0])-dist(b[0]));
 for(const[a,d]of list){const x=parseFloat(d.style.left)/100*innerWidth,y=parseFloat(d.style.top)/100*innerHeight,fighting8=a.hp!==undefined&&a.state!='idle';
  if(view8||y<80||(!fighting8&&!sense&&(dist(a)>9||shown.length>=3))||shown.some(([u,v,w])=>Math.abs(u-x)<(w+d.offsetWidth)/2+12&&Math.abs(v-y)<28))d.style.display='none';else shown.push([x,y,d.offsetWidth])}}
dress(0);arm8(0);
