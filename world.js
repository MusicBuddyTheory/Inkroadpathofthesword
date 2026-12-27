const $=id=>document.getElementById(id),V=THREE.Vector3,R=Math.random;
// Scene
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.useLegacyLights=true;renderer.outputColorSpace=THREE.LinearSRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
document.body.prepend(renderer.domElement);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,300);
scene.background=new THREE.Color(0xe9dfc6);scene.fog=new THREE.FogExp2(0xd8d1c2,.0115);renderer.shadowMap.type=THREE.PCFSoftShadowMap;
scene.add(new THREE.HemisphereLight(0x9db0d0,0x5a402a,.6));scene.add(new THREE.AmbientLight(0x9da99e,.08));
const sun=new THREE.DirectionalLight(0xffb560,1.45);sun.position.set(-45,34,20);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00025;sun.shadow.normalBias=.035;sun.shadow.radius=4;
Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,far:150});scene.add(sun);
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
const grad=new THREE.DataTexture(new Uint8Array([70,70,70,255,150,150,150,255,255,255,255,255]),3,1,THREE.RGBAFormat);grad.minFilter=grad.magFilter=THREE.NearestFilter;grad.needsUpdate=true;
const mats={},mat=c=>mats[c]||(mats[c]=new THREE.MeshToonMaterial({color:c,gradientMap:grad}));
const inkM=new THREE.MeshBasicMaterial({color:0x111111,side:THREE.BackSide});
function addInkOutline(m,t=.018){const g=m.geometry.clone();
 if(/Box|Extrude/.test(g.type)){g.computeBoundingBox();const b=g.boundingBox,c=b.getCenter(new V),z=b.getSize(new V);g.translate(-c.x,-c.y,-c.z);g.scale(1+2*t/z.x,1+2*t/z.y,1+2*t/z.z);g.translate(c.x,c.y,c.z)}
 else{const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i)+n.getX(i)*t,p.getY(i)+n.getY(i)*t,p.getZ(i)+n.getZ(i)*t)}
 m.add(new THREE.Mesh(g,inkM))}
function mesh(g,c,x,y,z,parent=scene,line=1){const m=new THREE.Mesh(g,typeof c=='number'?mat(c):c);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);if(line)addInkOutline(m,line<1?line:.018);return m}
const ball=(r,...a)=>mesh(new THREE.SphereGeometry(r,28,20),...a),cyl=(a,b,h,...r)=>mesh(new THREE.CylinderGeometry(a,b,h,22,3),...r);
const vec=p=>p.map(a=>new V(...a)),tube=(pts,r,...a)=>mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(vec(pts)),40,r,10),...a);
const lathe=(pts,...a)=>mesh(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),36),...a);
function slab(w,h,d,c,x,y,z,parent){const s=new THREE.Shape(),a=Math.max(w/2-.04,.01),b=Math.max(h/2-.04,.01);s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);
 const g=new THREE.ExtrudeGeometry(s,{depth:d-.08,bevelThickness:.04,bevelSize:.04,bevelSegments:1});g.translate(0,0,-(d-.08)/2);return mesh(g,c,x,y,z,parent)}
function canvas(base,draw,rep=1,size=512){const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');if(base){g.fillStyle=base;g.fillRect(0,0,size,size)}draw(g);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);return t}
const toon=(t,o={})=>new THREE.MeshToonMaterial({map:t,gradientMap:grad,...o});
const line=(g,w,a,...p)=>{g.strokeStyle=`rgba(30,20,12,${a})`;g.lineWidth=w;g.beginPath();g.moveTo(p[0],p[1]);g.bezierCurveTo(...p.slice(2));g.stroke()};
const oval=(g,c,x,y,a,b)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,R(),0,7);g.fill()};
// World
const solids=[],solid=(x,z,w,d,h)=>solids.push({x,z,w,d,h});
const hill=(x,z)=>Math.max(Math.min(1,(18-Math.hypot(x,z+52))/10)*4,Math.min(1,(13-Math.hypot(x-36,z-12))/8)*3,0);
const floor=(x,z)=>Math.abs(x)<2.5&&Math.abs(z-25)<4?Math.cos((z-25)/4*Math.PI/2)*.7:hill(x,z);
const wood=toon(canvas('#80603f',g=>{for(let x=0;x<512;x+=64){for(let i=0;i<14;i++){const a=x+R()*60;line(g,1,.35,a,0,a+9,170,a-9,340,a,512)}line(g,5,.9,x,0,x,170,x,340,x,512);const y=R()*500;for(let r=3;r<14;r+=4){g.strokeStyle='#3b2818';g.beginPath();g.ellipse(x+32,y,r,r*2,0,0,7);g.stroke()}}},.4));
const stone=toon(canvas('#8a8578',g=>{for(let i=0;i<260;i++)oval(g,`rgba(40,36,30,${R()*.3})`,R()*512,R()*512,8+R()*30,6+R()*18)},.5));
const roofT=toon(canvas('#3a3c42',g=>{for(let x=0;x<512;x+=32){const q=g.createLinearGradient(x,0,x+32,0);q.addColorStop(0,'#111');q.addColorStop(.5,'#73767d');q.addColorStop(1,'#111');g.fillStyle=q;g.fillRect(x,0,32,512);for(let y=0;y<512;y+=64)line(g,4,.9,x,y,x+10,y+12,x+22,y+12,x+32,y)}},2),{side:2});
const shoji=toon(canvas('#e8dcc0',g=>{for(let i=0;i<=512;i+=64){line(g,i%256?6:18,.95,i,0,i,0,i,512,i,512);line(g,i%512?6:18,.95,0,i,0,i,512,i,512,i)}}));
const noren=ch=>toon(canvas('#27324a',g=>{g.fillStyle='#e8dcc0';g.font='bold 260px serif';g.textAlign='center';g.fillText(ch,256,350);g.clearRect(252,200,8,312)}),{side:2,transparent:true});
const earth=(base,road)=>toon(canvas(base,g=>{
 const wash=g.createLinearGradient(0,0,512,512);wash.addColorStop(0,'rgba(255,239,204,.12)');wash.addColorStop(.5,'rgba(73,58,39,.08)');wash.addColorStop(1,'rgba(29,31,27,.22)');g.fillStyle=wash;g.fillRect(0,0,512,512);
 for(let i=0;i<1800;i++){const x=R()*512,y=R()*512,r=1+R()*(road?4:7);g.fillStyle=`rgba(${R()<.5?'42,34,24':'222,205,166'},${.025+R()*.12})`;g.beginPath();g.ellipse(x,y,r,r*(.35+R()*.7),R()*3,0,6.28);g.fill()}
 for(let i=0;i<320;i++){const x=R()*512,y=R()*512;oval(g,`rgba(45,42,34,${.1+R()*.22})`,x,y,1+R()*4,1+R()*3);if(i%3===0){g.strokeStyle='rgba(222,205,167,.22)';g.lineWidth=1;g.beginPath();g.moveTo(x-3,y+2);g.lineTo(x+4,y-2);g.stroke()}}
 for(let i=0;i<380;i++){const x=R()*512,y=R()*512;g.save();g.translate(x,y);g.rotate(R()*6.28);g.fillStyle=`rgba(${R()<.6?'74,83,48':'126,54,39'},${.12+R()*.2})`;g.beginPath();g.ellipse(0,0,2+R()*5,1+R()*2,0,0,6.28);g.fill();g.restore()}
 for(let i=0;i<260;i++){const x=R()*512,y=R()*512;line(g,1,.24,x,y,x+2,y-4,x+5,y-7,x+8,y-10)}
 if(road){for(const x of[145,365]){line(g,18,.25,x,0,x+10,170,x-10,340,x,512);line(g,4,.22,x+10,0,x+18,170,x-2,340,x+10,512)}for(let i=0;i<80;i++){const x=R()*512,y=R()*512;oval(g,'rgba(45,35,24,.16)',x,y,4+R()*7,2+R()*3)}}
},road?3:16));
const gg=new THREE.PlaneGeometry(180,180,120,120);gg.rotateX(-Math.PI/2);
for(let i=0,p=gg.attributes.position;i<p.count;i++)p.setY(i,hill(p.getX(i),p.getZ(i)));gg.computeVertexNormals();
mesh(gg,earth('#a2956f'),0,0,0,scene,0);
const road=earth('#a08a66',1);road.map.repeat.set(1,12);
for(const[w,d,x,z]of[[5,70,0,3],[50,5,0,0]]){const m=mesh(new THREE.PlaneGeometry(w>d?d:w,w>d?w:d),road,x,w>d?.035:.025,z,scene,0);m.rotation.set(-Math.PI/2,0,w>d?Math.PI/2:0)}
const water=mesh(new THREE.PlaneGeometry(180,5),new THREE.MeshStandardMaterial({color:0x566d70,metalness:.6,roughness:.2}),0,.05,25,scene,0);water.rotation.x=-Math.PI/2;
for(let i=0;i<180;i++){const m=ball(.15+R()*.3,stone,R()*80-40,.05,25+(i%2?1:-1)*(2.6+R()*.5));m.scale.y=.55}
for(let z=-3.8;z<=3.8;z+=.45){const m=slab(5,.14,.42,wood,0,floor(0,25+z)-.05,25+z);m.rotation.x=Math.atan(.27*Math.sin(z/4*Math.PI/2))}
for(const x of[-2.4,2.4]){tube([[x,.9,21],[x,1.7,25],[x,.9,29]],.09,0x8c2b22);for(let z=-4;z<=4;z+=2)cyl(.08,.08,1,0x8c2b22,x,floor(0,25+z)+.45,25+z)}
const lanterns=[];
function house(x,z,w,d,h,sign){const y=hill(x,z),g=new THREE.Group();g.position.set(x,y,z);scene.add(g);solid(x,z,w,d,y?99:h+.25);
 slab(w+.3,.4,d+.3,stone,0,.2,0,g);if(h>2)slab(w,.14,1,wood,0,.36,d/2+.45,g);slab(w-.2,h-.4,d-.2,wood,0,h/2+.2,0,g);
 for(const a of[-w/2,-w/6,w/6,w/2])for(const b of[-d/2,d/2])cyl(.09,.1,h,0x3a281a,a,h/2,b,g);
 mesh(new THREE.PlaneGeometry(w/3-.2,Math.min(h-.4,2)),shoji,0,Math.min(h-.4,2)/2+.4,d/2,g,0);
 if(h>2){for(const s of[-1,1])for(let i=-5;i<=5;i++)cyl(.025,.025,1.1,0x2c1e12,s*w/3+i*w/40,1.5,d/2+.01,g,0);
  const n=mesh(new THREE.PlaneGeometry(1.5,.7),noren(sign||'宿'),0,2.25,d/2+.15,g,0);
  for(const s of[-1,1]){const l=new THREE.Group();l.position.set(s*w/3,h-.1,d/2+.55);g.add(l);ball(.22,new THREE.MeshBasicMaterial({color:0xffb04a}),0,-.4,0,l).scale.y=1.35;cyl(.12,.12,.06,0x17130f,0,-.1,0,l);cyl(.12,.12,.06,0x17130f,0,-.7,0,l);lanterns.push(l)}}
 const rise=h>2?1.6:.25,W=w/2+.8,D=d/2+.9;
 const yy=(u,v)=>h+rise*Math.pow(1-v,1.6)+.4*v*v*Math.pow(Math.abs(u),4);
 for(const s of[-1,1]){const r=new THREE.PlaneGeometry(1,1,20,8),p=r.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)*2,v=.5-p.getY(i);p.setXYZ(i,u*W,yy(u,v),s*v*D)}r.computeVertexNormals();mesh(r,roofT,0,0,0,g,0);
  tube([-1,-.6,0,.6,1].map(u=>[u*W,yy(u,1),s*D]),.09,0x222226,0,0,0,g);
  for(const u of[-1,1])tube([0,.5,1].map(v=>[u*W,yy(u,v)+.05,s*v*D]),.1,0x222226,0,0,0,g);
  for(let i=-5;i<=5;i++)tube([[i*w/11,h-.05,s*d/2],[i*w/11,h,s*(D-.1)]],.045,0x2c1e12,0,0,0,g,0);
  // Layered tile courses catch the light like hand-drawn roof hatching.
  for(let v=.18;v<.96;v+=.19){const pts=[-1,-.5,0,.5,1].map(u=>[u*W,yy(u,v)+.035,s*v*D]);tube(pts,.026,0x25252a,0,0,0,g,0)}
  for(let u=-.78;u<=.8;u+=.26){const pts=[0,.25,.5,.75,1].map(v=>[u*W,yy(u,v)+.045,s*v*D]);tube(pts,.018,0x68666a,0,0,0,g,0)}
 }
 tube([-1,-.5,0,.5,1].map(u=>[u*W,h+rise+.1+.35*u**4,0]),.16,0x222226,0,0,0,g);
 const t=new THREE.Shape();t.moveTo(-d/2,0);t.lineTo(d/2,0);t.lineTo(0,rise*.6);for(const a of[-w/2,w/2]){const e=mesh(new THREE.ExtrudeGeometry(t,{depth:.1,bevelEnabled:false}),0xd8ccae,a-.05,h,0,g,0);e.rotation.y=Math.PI/2}
 // Raised engawa veranda, stone steps and carefully framed sliding doors.
 if(h>2){
  slab(w+.35,.13,.72,wood,0,.48,d/2+.27,g);
  slab(Math.min(2.2,w*.48),.16,.5,stone,0,.16,d/2+.82,g);
  for(const px of[-w/2+.13,w/2-.13]){cyl(.075,.09,h+.12,0x2c2119,px,h/2+.2,d/2+.08,g);cyl(.045,.045,.14,0xb18b50,px,h-.05,d/2+.08,g)}
  tube([[-w/2+.1,h-.03,d/2+.1],[0,h-.03,d/2+.1],[w/2-.1,h-.03,d/2+.1]],.065,0x2b2119,0,0,0,g,0);
  for(const px of[-w/2+.12,-w/6,w/6,w/2-.12]){tube([[px,.48,d/2+.12],[px,.48,d/2+.58]],.025,0x3b291b,0,0,0,g,0)}
  // Side shoji windows with dark timber borders.
  for(const side of[-1,1]){const wx=side*(w/2+.012),wy=Math.min(h-.65,1.75);const win=mesh(new THREE.PlaneGeometry(Math.min(1.35,d*.42),.78),shoji,wx,wy,0,g,0);win.rotation.y=Math.PI/2;
   for(const yy0 of[wy-.42,wy+.42])tube([[wx,yy0,-Math.min(1.35,d*.42)/2],[wx,yy0,Math.min(1.35,d*.42)/2]],.035,0x302319,0,0,0,g,0);
   for(const zz of[-.34,0,.34])tube([[wx,wy-.38,zz],[wx,wy+.38,zz]],.022,0x382a1d,0,0,0,g,0)}
 }
 // Foundation stones and a continuous dark sill ground the building into the street.
 tube([[-w/2,.34,d/2+.03],[0,.34,d/2+.03],[w/2,.34,d/2+.03]],.055,0x51483c,0,0,0,g,0);
 for(let px=-w/2+.35;px<w/2;px+=.7){const b=mesh(new THREE.BoxGeometry(.55,.2,.18),stone,px,.13,d/2+.06,g,0);b.rotation.y=R()*.05}
}
[[-10,-9,7,5,3,'茶'],[-19,-9,6,5,3.4],[10,-9,7,5,3,'米'],[19,-9,6,6,3.2],[-10,10,7,5,3,'酒'],[-19,10,5,5,3],[-6,-4.8,3,2.5,1.2],[7,5,3,3,1.2],[12,12,8,5,3,'茶'],[18,-39,9,4,3.2,'道'],[0,-59,5,3,2.6,'寺'],[-10,-18,6,5,3],[-19,-18,7,5,3.2,'鍛'],[10,-18,6,5,3.3,'酒'],[19,-18,6,5,2.8],[-12,19,5,4,2.8],[21,3,5,4,3,'蔵'],[-26,23,5,4,2.6,'宿']].forEach(a=>house(...a));
for(let x=10;x<=26;x+=2)for(const z of[-22,-34]){for(const y of[.5,.85])tube([[x-1,y,z],[x,y+.03,z],[x+1,y,z]],.055,0x5b4028);cyl(.09,.11,1.1,0x5b4028,x-.9,.55,z);solid(x,z,2,.25,1)}
function torii(x,z){const y=hill(x,z);for(const s of[-2,2]){cyl(.2,.27,4.2,0xa3171c,x+s,y+2.1,z);solid(x+s,z,.5,.5,99)}tube([[x-3,y+4.45,z],[x,y+4.1,z],[x+3,y+4.45,z]],.2,0x17130f);slab(4.8,.25,.25,0xa3171c,x,y+3.4,z)}
torii(0,-34);torii(0,-41);torii(0,35);
for(const[x,z]of[[-3,-27],[3,-27],[-3,-45],[3,-45],[-3,20],[3,30]]){const y=hill(x,z);lathe([[.35,0],[.18,.2],[.13,.9],[.35,1],[.22,1.05],[.22,1.35],[.45,1.4],[.05,1.75]],stone,x,y,z);solid(x,z,.6,.6,99)}
for(const[x,z]of[[-14.5,-6],[-13.6,-6.2],[14.6,-6],[-5,11],[16.5,13]]){lathe([[0,0],[.34,0],[.44,.5],[.34,1],[0,1]],wood,x,0,z);for(const y of[.2,.8])cyl(.43,.43,.07,0x2a2018,x,y,z);solid(x,z,.8,.8,1)}
for(const[x,z]of[[15,-5.6],[-15,6.5]]){slab(.9,.9,.9,wood,x,.45,z);solid(x,z,.9,.9,.9)}
for(let i=0;i<70;i++){const x=(R()<.5?-1:1)*(4+R()*36),z=R()*100-60;const m=mesh(new THREE.DodecahedronGeometry(.2+R()*.4,1),i%3?stone:0x56603a,x,hill(x,z)+.05,z);m.scale.y=.6}
const wind={value:0};
function sway(c,amp){const m=new THREE.MeshToonMaterial({color:c,gradientMap:grad,side:2});m.onBeforeCompile=s=>{s.uniforms.wind=wind;s.vertexShader='uniform float wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
transformed.x+=sin(wind+instanceMatrix[3].x+instanceMatrix[3].z)*${amp}*(position.y+.5);`)};return m}
const inst=(g,m,n)=>{const i=new THREE.InstancedMesh(g,m,n);i.count=0;i.frustumCulled=false;scene.add(i);return i},o=new THREE.Object3D();
const put=(i,x,y,z,rx=0,ry=0,rz=0,s=1)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.setScalar(s);o.updateMatrix();i.setMatrixAt(i.count++,o.matrix)};
const stalk=inst(new THREE.CylinderGeometry(.09,.12,9,7),mat(0x6d7a45),1250),edge=inst(new THREE.CylinderGeometry(.11,.14,9,7),inkM,1250),nodes=inst(new THREE.CylinderGeometry(.135,.135,.06,7),mat(0x2c351f),7500);
const leafG=new THREE.ConeGeometry(.14,1.1,3);leafG.scale(1,1,.15);const leaves=inst(leafG,sway(0x3f5a37,.22),10000);
const clear=(x,z)=>!(Math.hypot(x-36,z-12)<16||(Math.abs(x)<29&&z>-44&&z<40)||Math.hypot(x,z+52)<15||Math.hypot(x+42,z+30)<11||(Math.abs(z+30)<3&&x<0&&x>-40)||Math.abs(z-25)<3||(Math.abs(x)<4&&z>-52));
function bambooAt(x,z){if(stalk.count>=1250||!clear(x,z))return;const y=hill(x,z),h=8.2+R()*3.6,k=h/9;put(stalk,x,y+h/2,z,0,R()*.08,0,k);put(edge,x,y+h/2,z,0,R()*.08,0,k);for(let n=1;n<7;n++)put(nodes,x,y+n*h/7,z,0,0,0,k);for(let n=0;n<8;n++){const a=R()*7;put(leaves,x+Math.cos(a)*.42,y+h*.67+R()*h*.27,z+Math.sin(a)*.42,0,-a,-2.2,.75+R()*.5)}if(R()<.16)solid(x,z,.48,.48,99)}
for(let k=0;stalk.count<930&&k<5200;k++){const cx=R()*120-60,cz=R()*130-70;for(let j=0;j<4;j++)bambooAt(cx+R()*2-1,cz+R()*2-1)}
// Deliberate dense groves frame the western duelling ground and the eastern ridge.
for(const[cx,cz,inner,outer,n]of[[-43,-30,10.5,23,190],[46,-42,9,22,155],[-48,43,8,19,125]]){let placed=0,tries=0;while(placed<n&&tries<n*8&&stalk.count<1250){tries++;const a=R()*Math.PI*2,r=inner+R()*(outer-inner),x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,before=stalk.count;bambooAt(x,z);if(stalk.count>before)placed++}}
const grass=inst(new THREE.ConeGeometry(.035,1,3),sway(0xc4b47e,.25),2400);
for(let i=0;i<200;i++){const x=(R()<.5?-1:1)*(3.5+R()*30),z=R()*100-55;for(let j=0;j<12;j++)put(grass,x+R()*.5,hill(x,z)+.4,z+R()*.5,R()*.6-.3,0,R()*.6-.3,.7+R()*.6)}
const fallen=inst(new THREE.CircleGeometry(.1,5),new THREE.MeshBasicMaterial({color:0x8e2a1c}),500);
for(let i=0;i<500;i++){const x=R()*16-8,z=R()*70-32;put(fallen,x,floor(x,z)+.06,z,-Math.PI/2,0,R()*7)}
for(let ring=0;ring<2;ring++)for(let i=0;i<18;i++){const a=i/18*6.28+ring*.17,r=105+ring*35,h=18+R()*22+ring*10;const m=mesh(new THREE.ConeGeometry(30,h,9,4),new THREE.MeshBasicMaterial({color:ring?0xc9c0ae:0xa39d90,fog:false}),Math.cos(a)*r,h/2-3,Math.sin(a)*r,scene,0);m.rotation.y=R()*7}
const petals=[...Array(120)].map(()=>{const m=mesh(new THREE.PlaneGeometry(.14,.07),new THREE.MeshBasicMaterial({color:R()<.25?0xa3171c:R()<.6?0xe6c9bb:0x2a241c,side:2,transparent:true,opacity:.86}),R()*60-30,R()*8,R()*60-30,scene,0);return m});
// A second forest layer: cedar trunks, irregular ink-edged crowns and a soft understory.
const forestTrunks=inst(new THREE.CylinderGeometry(.15,.29,8,7),toon(canvas('#57412e',g=>{for(let i=0;i<180;i++){const x=R()*512;line(g,1+R()*3,.42,x,0,x+R()*12,170,x-R()*8,340,x+R()*8,512)}},.45)),240);
const canopyGeo=new THREE.IcosahedronGeometry(1,1),canopyInk=inst(canopyGeo,inkM,960),canopyLeaves=inst(canopyGeo,sway(0x526447,.14),960);
const cedarTips=inst(new THREE.ConeGeometry(1,2.8,7,3),sway(0x354936,.1),240);
const sized=(im,x,y,z,sx,sy,sz,ry=0,rx=0,rz=0)=>{o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(sx,sy,sz);o.updateMatrix();const idx=im.count++;im.setMatrixAt(idx,o.matrix);return idx};
let forestCount=0;
const forestZones=[[-53,-47,19,24,42],[53,-45,18,25,42],[-53,18,16,38,38],[53,27,16,35,38],[0,-67,86,15,40],[0,59,78,12,40]];
for(const[cx,cz,rx,rz,count]of forestZones){let made=0,tries=0;while(made<count&&tries<count*12){tries++;const x=cx+(R()-.5)*rx,z=cz+(R()-.5)*rz;
 if(Math.abs(x)<37&&z>-48&&z<42)continue;if(Math.hypot(x-36,z-12)<20||Math.hypot(x+43,z+30)<24)continue;
 const y=hill(x,z),height=8+R()*5,wide=1.8+R()*1.8,turn=R()*6.28;sized(forestTrunks,x,y+height*.48,z,.72+R()*.3,height/8,.72+R()*.3,turn);
 const crowns=R()<.3?4:3;for(let q=0;q<crowns;q++){const a=q/crowns*6.28+turn,rad=q===0?0:wide*.48,px=x+Math.cos(a)*rad,pz=z+Math.sin(a)*rad,py=y+height*.7+(q===0?1.2:R()*.8),scale=wide*(q===0?.78:.62);
  const id=sized(canopyInk,px,py,pz,scale*1.12,scale*.8,scale*1.08,turn+q*.6);const li=sized(canopyLeaves,px,py+.08,pz,scale,scale*.73,scale*.96,turn+q*.6);canopyLeaves.setColorAt(li,new THREE.Color([0x3f563b,0x526447,0x65704d,0x455944][Math.floor(R()*4)]))}
 if(R()<.48)sized(cedarTips,x,y+height+2,z,wide*.72,1.8+R(),wide*.72,turn);
 if(x>-60&&x<60&&z>-68&&z<60)solid(x,z,.5,.5,99);made++;forestCount++}}
stalk.instanceMatrix.needsUpdate=true;edge.instanceMatrix.needsUpdate=true;nodes.instanceMatrix.needsUpdate=true;leaves.instanceMatrix.needsUpdate=true;grass.instanceMatrix.needsUpdate=true;fallen.instanceMatrix.needsUpdate=true;forestTrunks.instanceMatrix.needsUpdate=true;canopyInk.instanceMatrix.needsUpdate=true;canopyLeaves.instanceMatrix.needsUpdate=true;cedarTips.instanceMatrix.needsUpdate=true;if(canopyLeaves.instanceColor)canopyLeaves.instanceColor.needsUpdate=true;
// Fern-like understory tufts soften the hard edge between dirt and the tree line.
const fernMat=sway(0x68734b,.24),ferns=inst(new THREE.ConeGeometry(.075,1.2,4),fernMat,2400);
for(let i=0;i<360;i++){const x=(R()<.5?-1:1)*(34+R()*24),z=R()*112-56;if(Math.abs(x)>59)continue;for(let j=0;j<6;j++){const a=R()*6.28;put(ferns,x+Math.cos(a)*.32,hill(x,z)+.48+R()*.12,z+Math.sin(a)*.32,R()*.8,0,R()*.8,.6+R()*.55)}}ferns.instanceMatrix.needsUpdate=true;
// Low morning mist pools in the bamboo hollows and along the river edge.
const mistCanvas=document.createElement('canvas');mistCanvas.width=mistCanvas.height=256;const mg=mistCanvas.getContext('2d'),mistGrad=mg.createRadialGradient(128,128,8,128,128,126);mistGrad.addColorStop(0,'rgba(245,239,224,.42)');mistGrad.addColorStop(.42,'rgba(231,229,215,.19)');mistGrad.addColorStop(1,'rgba(231,229,215,0)');mg.fillStyle=mistGrad;mg.fillRect(0,0,256,256);
const mistTex=new THREE.CanvasTexture(mistCanvas),mistMat=new THREE.MeshBasicMaterial({map:mistTex,transparent:true,depthWrite:false,opacity:.48,side:2});
const mistPatches=[];for(const[x,z,scale]of[[-43,-30,22],[46,-42,20],[-48,43,18],[0,25,16]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(scale,scale*.48),mistMat);m.rotation.x=-Math.PI/2;m.position.set(x,.42,z);scene.add(m);mistPatches.push(m)}
const motes=[...Array(54)].map(()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.035,6,5),new THREE.MeshBasicMaterial({color:0xf5dca0,transparent:true,opacity:.0}));scene.add(m);m.position.set(R()*112-56,.6+R()*4,R()*112-56);return{m,phase:R()*6.28}});
// Characters
const faceT=canvas(null,g=>{for(const s of[-1,1]){const x=256+s*85;line(g,18,1,x-s*55,196,x-s*20,176,x+s*20,170,x+s*55,190);oval(g,'#17130f',x,235,24,9);line(g,7,1,x-35,232,x-10,215,x+15,215,x+35,228)}line(g,5,.7,262,240,268,290,282,330,250,335);line(g,8,.9,205,400,235,388,275,388,310,402);for(let i=0;i<700;i++){const x=140+R()*232,y=360+R()*140;if(Math.abs(y-400)>18)oval(g,'rgba(30,22,16,.55)',x,y,2,3)}});
const faceM=new THREE.MeshBasicMaterial({map:faceT,transparent:true});
const jaw=g=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);if(y<0){const k=1+y*2.6;p.setX(i,p.getX(i)*k)}}g.computeVertexNormals();return g};
const blade=len=>{const s=new THREE.Shape();s.moveTo(0,-.025);s.quadraticCurveTo(len*.6,-.04,len,.07);s.quadraticCurveTo(len*.6,.025,0,.025);const g=new THREE.ExtrudeGeometry(s,{depth:.01,bevelEnabled:false});g.rotateY(-Math.PI/2);return g};
// Camera collision
scene.updateMatrixWorld(true);const walls=[],ray=new THREE.Raycaster();let camDist=6;
scene.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||m.material===inkM)return;const b=new THREE.Box3().setFromObject(m),z=b.getSize(new V),c=b.getCenter(new V);if(Math.max(z.x,z.y,z.z)>1&&z.x<40&&Math.hypot(c.x,c.z)<90)walls.push(m)});
function collide(t,raw){const dir=cam.position.clone().sub(t),len=dir.length();dir.normalize();const right=new V().crossVectors(dir,cam.up).normalize();let best=len;
 for(const[a,b]of[[0,0],[.3,0],[-.3,0],[0,.25],[0,-.25]]){ray.set(t.clone().addScaledVector(right,a).add(new V(0,b,0)),dir);ray.far=len+.35;const h=ray.intersectObjects(walls,false)[0];if(h)best=Math.min(best,Math.max(.5,h.distance-.35))}
 camDist=best<camDist?best:camDist+(best-camDist)*Math.min(1,raw*4);cam.position.copy(t).addScaledVector(dir,Math.min(camDist,len))}
function gamepads(){try{return navigator.getGamepads?navigator.getGamepads():[]}catch(e){return[]}}
