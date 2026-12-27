// Characters: external .glb models on a pivot rig, jointed silhouette if a file is missing
const PROFILES={lean:[.93,1.02,.93],muscular:[1.08,1,1.04],heavy:[1.14,.98,1.12]};
function cut(pts,c,parent,y=0){const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p))),g=new THREE.ExtrudeGeometry(s,{depth:.08,bevelThickness:.03,bevelSize:.02,bevelSegments:3});g.translate(0,0,-.04);const m=mesh(g,c,0,y,0,parent);m.userData.skin=true;return m}
function createCharacter(x,z,robe,opt={}){const g=new THREE.Group(),b=new THREE.Group(),legs=[],knees=[],arms=[],elbows=[];g.add(b);
 const node=(p,x,y,z=0)=>{const n=new THREE.Group();n.position.set(x,y,z);p.add(n);return n},ink=new THREE.Color(robe).multiplyScalar(.4).getHex();
 for(const s of[-.12,.12]){const l=node(b,s,1),k=node(l,0,-.5);legs.push(l);knees.push(k);cut([[-.11,.03],[.11,.03],[.13,-.52],[-.13,-.52]],ink,l);cut([[-.12,0],[.12,0],[.09,-.44],[.11,-.5],[-.11,-.5],[-.07,-.44]],ink,k)}
 cut([[-.17,0],[.17,0],[.27,.46],[.08,.56],[.05,.66],[-.05,.66],[-.08,.56],[-.27,.46]],ink,b,1);
 const head=node(b,0,1.77);cut([...Array(20)].map((_,i)=>[Math.cos(i*.314)*.11,Math.sin(i*.314)*.14]),ink,head);
 for(const s of[-1,1]){const a=node(b,s*.27,1.48),e=node(a,0,-.3);arms.push(a);elbows.push(e);cut([[-.07,.05],[.07,.05],[.06,-.31],[-.06,-.31]],ink,a);cut([[-.06,0],[.06,0],[.035,-.3],[.045,-.36],[-.045,-.36],[-.035,-.3]],ink,e)}
 const sockets={head:node(head,0,0),back:node(b,0,1.3,-.18),hand:node(elbows[1],0,-.31),hip:node(b,0,0)};let sw,steel;
 if(opt.sword){sw=new THREE.Group();sockets.hand.add(sw);sw.visible=false;cyl(.025,.025,.3,0x2a2430,0,0,0,sw).rotation.x=Math.PI/2;cyl(.07,.07,.018,0x8a6a2a,0,0,.16,sw).rotation.x=Math.PI/2;steel=mesh(blade(opt.long?1.4:.95),0xc8ced6,0,0,.17,sw);
  for(const[l,dy]of[[opt.long?1.4:.95,.07],[.6,-.02]])tube([[-.2,1.08+dy,.18],[-.27,1.02+dy,-.15],[-.3,.99+dy-l*.2,-.1-l*.8]],.032,0x17130f,0,0,0,sockets.hip)}
 g.position.set(x,floor(x,z),z);scene.add(g);return{g,body:b,legs,knees,arms,elbows,arm:arms[1],sockets,blade:sw,steel,profile:'lean',x,z,walk:R()*6,speed:0}}
const person=createCharacter;
