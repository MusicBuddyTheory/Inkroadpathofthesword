const flash=new THREE.MeshBasicMaterial({color:0xffffff});let last=performance.now();
renderer.setAnimationLoop(now=>{const raw=Math.min(.05,(now-last)/1000);last=now;ts+=((wheel?.15:focus?.3:1)-ts)*Math.min(1,raw*10);const sim=raw*ts,gp=[...gamepads()].find(x=>x);simT+=sim;now=simT*1000;const stick=pad(raw);cine(raw,gp);
 if(playing){if(stop>0)stop-=raw;else{const dt=slow>0?sim*.35:sim,pr=raw*(wheel?ts:focus?Math.max(ts,.65):1),n=Math.max(1,Math.ceil(pr*60-.05));for(let i=0;i<n;i++)update(dt/n,pr/n,stick)}slow-=raw;mono-=raw;
  if((msgT-=raw)<0)$('msg').textContent='';
  fx.forEach(e=>{e.t-=sim;if(e.v){e.m.position.addScaledVector(e.v,sim);e.v.y-=20*sim}if(e.fade)e.m.material.opacity=e.t/.22;if(e.t<=0){scene.remove(e.m);e.m.geometry.dispose();e.m.material.dispose()}});
  for(let i=fx.length;i--;)if(fx[i].t<=0)fx.splice(i,1);hud()}
 wind.value=now*.0018;lanterns.forEach((l,i)=>l.rotation.z=Math.sin(now*.0015+i)*.12);mistPatches.forEach((m,i)=>{m.position.x+=Math.sin(now*.00013+i*2)*.0015;m.material.opacity=.32+Math.sin(now*.00032+i)*.08});motes.forEach((v,i)=>{const glow=.12+Math.max(0,Math.sin(now*.0018+v.phase))*.5;v.m.material.opacity=glow;v.m.position.y=.7+Math.sin(now*.0007+v.phase)*.55;v.m.position.x+=Math.sin(now*.0004+i)*.0008});
 village(playing&&stop<=0?sim:0,now);if(playing&&!talk)physics(sim);ambience(sim,now);
 for(const a of[P,...npcs,...foes,...folk,...civs]){if(a.civ&&a.state=='dead')continue;const br=Math.sin(now*.002+a.x);a.body.position.y=br*.008;a.elbows.forEach(e=>e.rotation.x=-.2-br*.03);if(a.steel)a.steel.material=(a===P?P.atk>0:a.state=='windup'&&a.t<.35)?flash:mat(a===P&&bloody?0x9a5450:0xc8ced6)}
 const fov=talk?45:(P.speed>6?74:fighting().length?68:60)-(focus?8:0)-charge*7+(zoom<.6?12:0);cam.fov+=(fov-cam.fov)*Math.min(1,raw*4);cam.updateProjectionMatrix();
world(sim,now);
 crows.forEach((c,i)=>{const a=now*.0004+i*2;const fear=P.blade.visible&&Math.hypot(P.g.position.x-TX,P.g.position.z-TZ)<18?2.5:1;c.r2=(c.r2||c.r)+(c.r*fear-(c.r2||c.r))*raw*2;c.g.position.set(TX+Math.cos(a)*c.r2,TY+10+(c.r2-c.r)*.5+Math.sin(a*3)*.6,TZ+Math.sin(a)*c.r2);c.g.rotation.y=-a;c.w.forEach((w,j)=>w.rotation.z=(j?1:-1)*Math.sin(now*.012+i)*.6)});
 if(sit)P.body.position.y=-.55;
 petals.forEach((m,i)=>{m.position.x+=sim*(1+i%3*.4);m.position.y-=sim*.5;m.rotation.x+=sim*2;m.rotation.z+=sim;if(m.position.y<0){m.position.set(P.g.position.x+R()*40-25,7+R()*3,P.g.position.z+R()*40-20)}});
 cv.style.filter=sake>2?'blur(1px) sepia(.4)':talk&&talk.name=='Binding Cedar'?'grayscale(1) contrast(1.5)':mono>0?'grayscale(1) contrast(2)':sense?'grayscale(1) contrast(1.25)':'none';
 const t=P.g.position.clone();t.y+=1.6+(P.speed>6?Math.sin(P.walk*2)*.04:0);t.x+=Math.cos(cy)*.7;t.z-=Math.sin(cy)*.7;
 view(t,raw);cam.position.x+=(R()-.5)*shake;cam.position.y+=(R()-.5)*shake;
 if(playing)combat(sim);eras(raw,now);if(playing)cullTags();models(sim);animate(sim,now);composer.render()});
