// Chiseled anatomy: lofted, angular cross-sections
const WHO={'Rice Farmer':'farmer','Traveling Merchant':'merchant','Wandering Monk':'monk','Blacksmith':'smith','Tea House Server':'server','Roadside Fisherman':'fisher','Town Watchman':'watch','Woodcutter':'wood','Shrine Caretaker':'elder','Errand Child':'child','Takuan':'monk','Sayo':'server','Hana':'server','Rin':'server','Kota':'child','Genpachi':'merchant','Widow Toku':'elder'};
const TINT={'Dojo student':0x8b8578,'Dojo senior':0x54585f,'Ronin':0x55422f,'Roadside ronin':0x464a3a,'Kojirō':0x6b2434,'Raizō':0x2f3a33,'Bandit':0x5a4632};
const KIT={samurai:[0x222840,0x1a1e32],farmer:[0x333a4e,0x2a282c],merchant:[0x3b4050,0x2c2a2e],monk:[0xa06c24,0x4c3a28],smith:[0x3c342c,0x2e2a28],server:[0x3a4670,0x333e64],fisher:[0x2e3342,0x26262c],watch:[0x2a3042,0x22242e],wood:[0x343a4e,0x2c2a2e],elder:[0xd8d0bc,0x8c3328],child:[0x394260,0x2c3048]};
const fab=canvas('#e8e8e8',g=>{for(let i=0;i<256;i+=3){g.fillStyle='rgba(0,0,0,.09)';g.fillRect(i,0,1,256);g.fillRect(0,i,256,1)}},3,256),cm={};
let weaveN,skinM;
const fabric=c=>cm[c]||(cm[c]=new THREE.MeshStandardMaterial({map:fab,color:c,roughness:.9,metalness:0,side:2,normalMap:weaveN||(weaveN=normals(fab.image,3)),normalScale:new THREE.Vector2(.5,.5)}));
function skinMat(){if(skinM)return skinM;const pores=canvas('#808080',g=>{for(let i=0;i<2600;i++)oval(g,R()<.5?'rgba(0,0,0,.25)':'rgba(255,255,255,.2)',R()*256,R()*256,1.3,1.3)},1,256);
 const tone=canvas('#c99a74',g=>{for(let i=0;i<500;i++)oval(g,R()<.6?'rgba(150,70,50,.07)':'rgba(255,225,190,.08)',R()*256,R()*256,3+R()*9,3+R()*9)},1,256);
 return skinM=new THREE.MeshStandardMaterial({map:tone,roughness:.62,metalness:0,normalMap:normals(pores.image,1.2),normalScale:new THREE.Vector2(.25,.25)})}
// rings: [y, half width, half depth, z shift]
function smoothRings(r){if(r.length<3)return r;const c=new THREE.CatmullRomCurve3(r.map(([y,w,d])=>new V(w,y,d)),false,'centripetal'),N=(r.length-1)*6;
 return[...Array(N+1)].map((_,i)=>{const t=i/N,q=c.getPoint(t),f=t*(r.length-1),j=Math.min(r.length-2,Math.floor(f)),z0=r[j][3]||0,z1=r[j+1][3]||0;return[q.y,q.x,q.z,z0+(z1-z0)*(f-j)]})}
function loft(rings,m,y,p,n=16,pleat=0,sq=.96){rings=smoothRings(rings);n=Math.max(32,n*2);const pos=[],uv=[],ix=[];rings.forEach(([ry,w,d,z=0],j)=>{for(let i=0;i<=n;i++){const a=i/n*6.2832,c=Math.cos(a),s=Math.sin(a),k=1+pleat*(i%2?-1:1)*(j?1:.3);
 pos.push(Math.sign(c)*Math.abs(c)**sq*w*k,ry,Math.sign(s)*Math.abs(s)**sq*d*k+z);uv.push(i/n,j/(rings.length-1))}});
 const up=rings[rings.length-1][0]>rings[0][0];for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;up?ix.push(a,b,a+1,a+1,b,b+1):ix.push(a,a+1,b,a+1,b+1,b)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const N=g.attributes.normal;for(let j=0;j<rings.length;j++){const a=j*(n+1),b=a+n,v=new V().fromBufferAttribute(N,a).add(new V().fromBufferAttribute(N,b)).normalize();N.setXYZ(a,v.x,v.y,v.z);N.setXYZ(b,v.x,v.y,v.z)}return mesh(g,m,0,y,0,p,.007)}
function headShape(fem,m={}){const J=m.jaw||0,H=m.hollow||0,B=m.brow||0;const g=new THREE.SphereGeometry(1,48,40),p=g.attributes.position,hit=(x,y,cx,cy,sx,sy)=>Math.exp(-(((x-cx)/sx)**2+((y-cy)/sy)**2));
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const low=Math.max(0,-y-.15),front=Math.max(0,z);
  let w=1-low*(fem?.62:.42-J*.07);if(y<-.45&&y>-.8&&!fem)w*=1.08;x*=w;
  if(front>0){z-=front*H*.11*(hit(x,y,.5,-.36,.19,.19)+hit(x,y,-.5,-.36,.19,.19));z+=front*((.13+B*.1)*hit(x,y,0,.24,.6,.1)+.34*hit(x,y,0,-.08,.11,.2)-.17*(hit(x,y,.36,.07,.17,.11)+hit(x,y,-.36,.07,.17,.11))+.2*hit(x,y,0,-.82,.22,.15));x*=1+.07*(hit(x,y,.6,-.12,.2,.15)+hit(x,y,-.6,-.12,.2,.15))}
  p.setXYZ(i,x*.108,y*.142,z*.115)}g.computeVertexNormals();return g}
function headGeo(fem,morph){const g=headShape(fem);if(!morph)return g;const b=g.attributes.position.array;g.morphAttributes.position=['jaw','hollow','brow'].map(k=>{const a=headShape(fem,{[k]:1}).attributes.position.array;return new THREE.Float32BufferAttribute(a.map((v,i)=>v-b[i]),3)});g.morphTargetsRelative=true;return g}
function outfit(a,id,tint){const before=new Set;a.body.traverse(o=>before.add(o));const old=[];a.body.traverse(o=>{if(o.userData.skin)old.push(o)});old.forEach(o=>o.parent.remove(o));
 const[c1,c2]=a.kit||KIT[id],top=fabric(tint||c1),low=fabric(c2),skin=skinMat(),hair=id=='elder'?0xb8b4ac:0x14100d,fem=id=='server',sam=id=='samurai',robe=fem||id=='monk'||id=='elder',bare=id=='smith';
 loft([[0,.135,.095],[.07,.126,.09],[.16,.14,.096],[.28,.188,.124],[.38,.228,.136],[.46,.262,.115],[.52,.205,.098],[.57,.1,.076],[.62,.054,.054]],top,1,a.body);
 loft([[-.05,.155,.112],[.09,.142,.102]],fabric(sam?0x14182a:0x6a5238),1.05,a.body);
 for(const s of[-1,1]){tube([[s*.075,1.58,.06],[s*.04,1.42,.135],[-s*.06,1.1,.115]],.018,sam?0x10142a:0xd8cdb4,0,0,0,a.body,0);tube([[s*.02,1.53,.082],[s*.09,1.545,.09],[s*.17,1.52,.05]],.01,skin,0,0,0,a.body,0)}
 a.legs.forEach(l=>sam?loft([[.04,.1,.1],[-.25,.13,.135],[-.53,.165,.17]],low,0,l,20,.11):loft([[.03,.105,.108],[-.25,.128,.128],[-.52,.104,.108]],low,0,l));
 a.knees.forEach(k=>{if(sam)loft([[.03,.16,.165],[-.2,.175,.18],[-.45,.2,.2]],low,0,k,20,.13);else{loft([[.03,.102,.106],[-.08,.112,.118],[-.18,.092,.098],[-.28,.048,.05]],low,0,k);loft([[-.2,.05,.052],[-.32,.052,.058,-.01],[-.46,.03,.034]],skin,0,k)}
  loft([[-.45,.04,.05,0],[-.5,.055,.12,.05]],skin,0,k,10);loft([[-.495,.065,.14,.05],[-.525,.062,.14,.05]],0xa88d55,0,k,10);tube([[-.05,-.49,.11],[0,-.445,.08],[.05,-.49,.11]],.01,0x8a7044,0,0,0,k,0)});
 if(robe)loft(id=='monk'?[[1.34,.2,.13],[1,.24,.17],[.5,.29,.21]]:[[1.06,.15,.11],[.6,.18,.13],[.14,.2,.15]],id=='elder'?low:top,0,a.body,20,.06);
 if(bare)loft([[1.08,.15,.12,.015],[.55,.2,.15,.02]],fabric(0x241c16),0,a.body,14);
 a.arms.forEach(u=>loft([[.05,.015,.02],[.025,.055,.058],[-.03,.07,.07],[-.1,.061,.061],[-.16,.066,.069],[-.24,.054,.055],[-.32,.042,.043]],bare?skin:top,0,u,12));
 a.elbows.forEach(e=>{if(sam||robe)loft([[.04,.06,.055],[-.19,.15,.07]],top,0,e,16,.06);loft([[.03,.043,.044],[-.05,.056,.057],[-.13,.047,.048],[-.23,.029,.031],[-.29,.024,.029]],bare||sam||robe?skin:top,0,e,10);
  loft([[-.29,.024,.03],[-.34,.022,.044],[-.39,.015,.03]],skin,0,e,10)});
 const h=a.sockets.head.parent;loft([[1.55,.058,.058],[1.7,.05,.052]],skin,0,a.body,10);
 a.headMesh=mesh(headGeo(fem,a===P),skin,0,0,0,h);if(a===P){const o=a.headMesh.children[0];a.headMesh.updateMorphTargets();o.updateMorphTargets();o.morphTargetInfluences=a.headMesh.morphTargetInfluences}
 tube([[-.022,-.075,.104],[0,-.078,.112],[.022,-.075,.104]],.006,0x9a5c4c,0,0,0,h,0);
 for(const s of[-1,1]){const ear=ball(.03,skin,s*.106,-.005,-.005,h);ear.scale.set(.35,1,.65);ball(.014,0xe8ddd0,s*.038,.01,.092,h).scale.set(1.25,.62,.5);tube([[s*.02,.015,.1],[s*.038,.023,.104],[s*.058,.014,.097]],.004,skin,0,0,0,h,0);ball(.0075,0x1a100a,s*.037,.01,.0995,h);tube([[s*.014,.034,.122],[s*.042,.046,.12],[s*.072,.036,.1]],fem?.004:.008,hair,0,0,0,h,0)}
 tube([[-.03,-.064,.108],[0,-.061,.117],[.03,-.064,.108]],.0055,0x6e3a30,0,0,0,h,0);
 if((sam&&a!==P)||id=='ronin')loft([[-.075,.066,.02,.085],[-.135,.038,.03,.085],[-.162,.012,.012,.095]],hair,0,h,10);
 if(id!='monk'){const cap=mesh(new THREE.SphereGeometry(1,20,12,0,6.2832,0,1.35),hair,0,.035,-.012,h);cap.scale.set(.118,.128,.125);cap.rotation.x=-.5}
 if((sam&&a!==P)||id=='child'){for(let i=0;i<12;i++){const s=i%2?1:-1,k=R()*.03;tube([[s*k,.15,.07],[s*(.1+k/3),.08,.1],[s*(.11+k/4),-.08-R()*.07,.05+R()*.05]],.0065,hair,0,0,0,h,0)}
  ball(.045,hair,0,.17,-.07,h);for(let i=0;i<22;i++){const g=i*.29,r=.07+R()*.07;tube([[0,.18,-.08],[Math.cos(g)*r*.6,.26,-.11+Math.sin(g)*r*.5],[Math.cos(g)*r,.18+R()*.07,-.13+Math.sin(g)*r]],.0065,hair,0,0,0,h,0)}}
 if(fem||id=='elder')ball(.062,hair,0,id=='elder'?.16:.02,-.13,h);
 if(id=='fisher')for(let i=0;i<130;i++){const g=Math.PI*(1+R()),r=.16+R()*.04,x=Math.cos(g)*r,z=Math.sin(g)*r*.8;tube([[x*.6,1.56,z*.6],[x*1.3,1.3,z*1.3],[x*1.7,.9+R()*.2,z*1.6]],.007,i%2?0xa88d55:0xc4a86a,0,0,0,a.body,0)}
 if(id=='watch')for(let i=0;i<5;i++)loft([[0,.17+i*.014,.118+i*.004],[.07,.175+i*.014,.122+i*.004]],0x2a2622,1.08+i*.08,a.body);
 a.elbows.forEach(e=>ball(.047,bare?skin:top,0,0,0,e,.007));
 a.body.traverse(o=>{if(o.isMesh&&!before.has(o))o.userData.skin=true})}
const cast3=[P,...npcs,...foes,...folk,...civs].filter(a=>a!==tree);
cast3.forEach((a,i)=>{const id=a===P||foes.includes(a)?'samurai':WHO[a.name]||['farmer','merchant','wood'][i%3];outfit(a,id,TINT[a.name]);a.role=id;a.pose={};a.phase=R()*7;a.body.scale.set(...PROFILES[a.profile]);
 const tall={samurai:1,farmer:.97,merchant:.98,monk:1.02,smith:1.01,server:.93,fisher:.97,watch:1.03,wood:1.04,elder:.91,child:1}[id];if(id!='child')a.g.scale.setScalar(tall*(a===P?1:.97+R()*.05));
 a.sockets.head.parent.scale.setScalar(id=='child'?1.08:.9)});
// Animation: every joint is driven here
function animate(dt,now){const t=now*.001;for(const a of cast3){if(a.glb)continue;const s=t*2+a.phase,br=Math.sin(s),sp=a.state=='dead'?0:a.speed,w=Math.sin(a.walk),run=sp>6;
 // hipL hipR kneeL kneeR armL armR elbL elbR lean twist bob headX splay
 let q=[0,0,.04,.04,br*.03,br*.03,-.18,-.18,br*.012,0,br*.006,0,.09];
 if(sp){const k=run?.95:.5;q=[w*k,-w*k,Math.max(0,Math.cos(a.walk))*k*1.7,Math.max(0,-Math.cos(a.walk))*k*1.7,-w*k,w*k,run?-1.4:-.35,run?-1.4:-.35,run?.28:.06,w*.08,Math.abs(Math.cos(a.walk))*(run?.09:.04),0,.08]}
 const set=(i,v)=>q[i]=v,sword=a.blade&&a.blade.visible;
 if(!sp){if(a.smith){const h=(t*1.6)%1;set(5,h<.7?-.5-h*2.4:-.7);set(7,h<.7?-1.1:-.3);set(8,h<.7?.05:.28)}
  if(a.sweep){const c=Math.sin(t*2.2);set(4,-.55+c*.2);set(5,-.45-c*.3);set(6,-.7);set(7,-.5);set(8,.34);set(9,c*.3)}
  if(a.hold){set(4,-.35);set(5,-.35);set(6,-1.25);set(7,-1.25);set(8,.03+Math.max(0,Math.sin(t*.7+a.phase))**8*.2)}
  if(a.squat){q=[-1.5,-1.35,2.25,2.1,-.7,-.9+br*.05,-.8,-.6,.2,0,-.52,Math.sin(t*.4)*.1,.15]}
  if(a.role=='farmer'&&a.civ){const c=Math.max(0,Math.sin(t*1.3));set(8,c*.55);set(5,-.3-c*.9);set(4,-.2-c*.5);set(2,c*.3);set(3,c*.3)}
  if(a===talk){set(5,-.6+Math.sin(t*3)*.25);set(7,-1.2);set(11,Math.sin(t*4)*.07)}}
 if(sword&&!sp){set(0,-.3);set(1,.25);set(2,.3);set(3,.2);set(4,-.75);set(5,-.85);set(6,-.9);set(7,-.6);set(10,-.05);set(12,-.05)}
 if(a===P&&zoom<.6&&sword&&!sp){set(4,-.3);set(5,-.45);set(6,-.6);set(7,-.75);set(12,.5);set(9,0)}
 if(a===P){if(!P.grounded){set(0,-.9);set(1,-.2);set(2,1.5);set(3,.8);set(4,-.6);set(5,-.6)}
  if(P.dodge>0){set(0,-.8);set(1,.6);set(2,1.4);set(3,.9);set(8,-.3);set(10,-.2)}
  if(P.parry>0){set(4,-1.5);set(5,-1.6);set(6,-1.2);set(7,-1.1)}
  if(charge>0){set(4,-2.7);set(5,-2.95-charge*.15);set(6,-.8);set(7,-.6-charge*.5);set(8,-.1-charge*.18);set(0,-.5);set(1,.45);set(2,.55);set(3,.35)}
  if(P.atk>0){const len=(P.heavy?.75:.3)*(wp.slowK||1),p=1-Math.min(1,P.atk/len),wind=p<.45,e=wind?p/.45:Math.min(1,(p-.45)/.3);
   set(5,wind?-.8-2.1*e:-2.9+2.5*e);set(4,wp===W[0]?-.2:q[5]*.8);set(7,wind?-.9:-.15);set(6,-.7);set(9,(wind?-.7*e:-.7+1.5*e)*(P.heavy?.2:(P.combo%2?-1:1)));set(8,wind?-.06:.3*e);set(0,-.55);set(1,.4);set(2,.45)}
  if(held&&!ARMS[held.kind]){set(4,-1.1);set(5,-1.1);set(6,-.6);set(7,-.6)}
  if(sit){q=[-1.5,-1.5,2.6,2.6,-.5,-.5,-.9,-.9,br*.01,0,-.6,.12,.2]}
  if(demon&&!sit)q[8]+=.12}
 else{if(a.state=='windup'){const e=Math.min(1,Math.max(0,1-a.t/.85));set(5,-.8-2.2*e);set(4,-.8-1.6*e);set(7,-.8);set(9,-.6*e);set(8,-.08)}
  if(a.state=='recover'&&a.t>.5){set(5,-.5);set(7,-.1);set(9,.8);set(8,.32)}
  if(a.state=='stagger'){set(8,-.25);set(4,.5);set(5,.7);set(11,-.3)}
  if(a.civ&&panic>0&&sp){set(4,-2.5+w*.4);set(5,-2.5-w*.4);set(6,-.7);set(7,-.7)}}
 if(a.hp!==undefined){if(a.hp<a.lastHp)a.flinch=.25;a.lastHp=a.hp}
 if(a.flinch>0){a.flinch-=dt;set(8,-.3);set(9,.35);set(11,-.35)}
 if(a.down){set(2,.9);set(3,.5);set(4,-1.6);set(5,-1.2)}
 if(a.state=='dead'){a.deadT=(a.deadT||0)+dt;const e=Math.min(1,a.deadT/.8);a.g.rotation.x=-1.5*e*e;q=[-.35,.1,.9*(1-e*.4),.4,-1.2*e,-.4*e,-.5,-.3,0,.3*e,0,-.3,.5*e]}
 if(a===P&&a.state!='dead'){q[8]+=ERA.lean;q[11]+=ERA.head}
 const k=Math.min(1,dt*(a===P&&P.atk>0||a.state=='windup'?30:12)),p=a.pose.v||(a.pose.v=q.slice());q.forEach((v,i)=>p[i]+=(v-p[i])*k);
 const[L,Rr]=a.legs,[Kl,Kr]=a.knees,[Al,Ar]=a.arms,[El,Er]=a.elbows;L.rotation.x=p[0];Rr.rotation.x=p[1];Kl.rotation.x=p[2];Kr.rotation.x=p[3];
 Al.rotation.set(p[4],0,-p[12]);Ar.rotation.set(p[5],0,p[12]);El.rotation.x=p[6];Er.rotation.x=p[7];a.body.rotation.x=p[8];a.body.rotation.y=p[9];a.body.position.y=p[10];a.sockets.head.parent.rotation.x=p[11]}}
// Scroll zoom and first person
let zoomT=5.5,zoom=5.5;
addEventListener('wheel',e=>{if(playing&&!wheel){zoomT=Math.max(0,Math.min(12,zoomT+e.deltaY*.008));if(zoomT<.7&&e.deltaY<0)zoomT=0;else if(zoomT<.7&&e.deltaY>0)zoomT=1.2;e.preventDefault()}},{passive:false});
function view(t,raw){if(view8)t.y-=.55;zoom+=(zoomT-zoom)*(1-Math.exp(-12*raw));const fp=zoom<.6,k=Math.min(1,zoom/3),dir=new V(Math.sin(cy)*Math.cos(cp),Math.sin(cp),Math.cos(cy)*Math.cos(cp));
 P.sockets.head.parent.visible=P.sockets.back.visible=!fp;
 if(fp){P.g.position.y=P.y;t.set(P.g.position.x-Math.sin(cy)*.16,P.g.position.y+(sit?1.2:1.76),P.g.position.z-Math.cos(cy)*.16);if(P.atk<=0&&!P.speed)P.face=P.g.rotation.y=cy+Math.PI;camDist=1;cam.position.copy(t)}
 else{t.x-=Math.cos(cy)*.7*(1-k);t.z+=Math.sin(cy)*.7*(1-k);cam.position.copy(t).addScaledVector(dir,zoom);cam.position.y=Math.max(cam.position.y,floor(cam.position.x,cam.position.z)+.5);collide(t,raw)}
 cam.lookAt(cam.position.clone().sub(dir))}
// Left click only: tap to slash, hold to charge an overhead slice
let press=0,charge=0,picked=0;
const glow=new THREE.Mesh(new THREE.SphereGeometry(.07,12,8),new THREE.MeshBasicMaterial({color:new THREE.Color(3,2,.8),transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false}));glow.position.z=.6;P.sockets.hand.add(glow);glow.visible=false;
function letGo(){if(!press)return;const c=charge;press=charge=0;glow.visible=false;if(wheel||talk)return;
 if(c<.35){P.combo=(P.combo||0)+1;attack(false);return}
 if(stam.v<20){say('Too winded',1);attack(false);return}
 const before=P.atk;attack(true);if(before<=0&&P.atk>0){stam.v-=25;P.atk=.42;P.smash=Math.min(1,c)}}
addEventListener('mouseup',e=>{if(e.button===0)letGo()});addEventListener('blur',()=>{press=charge=0;glow.visible=false});
function combat(raw){if(press&&!held&&!wheel&&P.atk<=0){const h=(performance.now()-press)/1000;charge=Math.max(0,Math.min(1,(h-.2)/.7));if(charge){P.blade.visible=wp!==W[0];glow.visible=true;glow.scale.setScalar(.5+charge*1.6+Math.sin(h*25)*.15)}}
 if(P.smash&&P.landed){const p=P.g.position,fx0=Math.sin(P.face),fz=Math.cos(P.face),at=new V(p.x+fx0*1.4,p.y,p.z+fz*1.4);spark(at,0xb5a27c,26,.1);shake=.25+P.smash*.3;stop=.1;snd(60,.4,'sine',.5,30);
  for(const f of[...foes,...civs])if(f.state!='dead'&&!f.safe&&Math.hypot(f.g.position.x-at.x,f.g.position.z-at.z)<1.8){move(f,fx0*.9,fz*.9,f.g.position.y);if(f.hp!==undefined&&f.state!='idle'){f.state='stagger';f.t=1.3;f.guard=0}}P.smash=0}}
