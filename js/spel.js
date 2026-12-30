
const $=id=>document.getElementById(id);
const R=new THREE.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;document.body.prepend(R.domElement);
const S=new THREE.Scene();S.background=new THREE.Color(0x6fb7e8);S.fog=new THREE.Fog(0x6fb7e8,35,100);
const C=new THREE.PerspectiveCamera(60,1,.1,400);
(onresize=()=>{R.setSize(innerWidth,innerHeight);C.aspect=innerWidth/innerHeight;C.fov=C.aspect<1?74:58;C.updateProjectionMatrix()})();
S.add(new THREE.HemisphereLight(0xffffff,0x44603a,.8));
const sun=new THREE.DirectionalLight(0xfff0d0,.8);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-30,far:90});sun.shadow.mapSize.set(1024,1024);S.add(sun,sun.target);
// procedurella texturer
function duk(n,rita,rx=1,ry=1){const c=document.createElement('canvas');c.width=c.height=n;rita(c.getContext('2d'),n);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t}
const prickar=(min,stl,antal)=>(g,n)=>{g.fillStyle='#e8e8e8';g.fillRect(0,0,n,n);for(let i=0;i<antal;i++){const v=min+Math.random()*(255-min)|0;g.fillStyle='rgb('+v+','+v+','+v+')';g.fillRect(Math.random()*n,Math.random()*n,stl,stl*(1+Math.random()*2))}};
const gras=duk(256,prickar(150,2,3500),14,16),sand=duk(256,prickar(200,2,3000),12,14),berghall=duk(256,prickar(90,7,700),5,5);
const tegel=duk(128,(g,n)=>{g.fillStyle='#fff';g.fillRect(0,0,n,n);g.strokeStyle='#777';g.lineWidth=4;for(let y=0;y<4;y++){g.strokeRect(-4,y*32,n+8,32);for(let x=0;x<3;x++){g.beginPath();g.moveTo(x*64+(y%2)*32,y*32);g.lineTo(x*64+(y%2)*32,y*32+32);g.stroke()}}},4,2);
const metall=duk(128,(g,n)=>{g.fillStyle='#eee';g.fillRect(0,0,n,n);for(let y=0;y<n;y++){const v=205+Math.random()*50|0;g.fillStyle='rgb('+v+','+v+','+v+')';g.fillRect(0,y,n,1)}g.fillStyle='#888';[8,n-8].forEach(x=>[8,n-8].forEach(y=>g.fillRect(x-2,y-2,4,4)))});
const TEX={0x5cae46:gras,0x2e6b3a:gras,0xd9b26a:sand,0x4a2a2a:berghall,0x2b1d1d:berghall,0x3a2a28:berghall,0x1f1414:berghall,0x241614:berghall,0x3a2422:berghall,0x2a2438:tegel,0x2b3a67:tegel,0x3d5296:tegel,0xffcc18:metall,0x99a4ad:metall,0x556677:metall,0x1565c0:metall};
function M(c){const t=TEX[c],m=t===metall;return new THREE.MeshStandardMaterial({color:c,map:t||null,roughness:m?.35:.75,metalness:m?.3:.03})}
function glow(o){return new THREE.MeshStandardMaterial({color:0,emissive:o.map?0xffffff:o.color,emissiveMap:o.map||null,roughness:1,side:o.side||THREE.FrontSide,transparent:!!o.transparent,opacity:o.opacity===undefined?1:o.opacity,depthWrite:o.depthWrite!==false,fog:o.fog!==false})}
// ljus och skuggor
R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.25;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.04;sun.shadow.radius=4;S.fog.near=30;S.fog.far=115;
// himmel
const himmel=new THREE.Mesh(new THREE.SphereGeometry(300,32,16),glow({map:duk(512,(g,n)=>{const l=g.createLinearGradient(0,0,0,n);l.addColorStop(0,'#3d5fb0');l.addColorStop(.3,'#86abe8');l.addColorStop(.5,'#fff');l.addColorStop(1,'#fff');g.fillStyle=l;g.fillRect(0,0,n,n);g.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<14;i++){const x=Math.random()*n,y=n*(.2+Math.random()*.22);for(let k=0;k<6;k++){g.beginPath();g.ellipse(x+k*9,y+Math.random()*6,14,7,0,0,7);g.fill()}}}),side:THREE.BackSide,fog:false}));
himmel.material.depthWrite=false;himmel.renderOrder=-1;S.add(himmel);
// partiklar
const PN=700,pp=new Float32Array(PN*3).fill(-999),pc=new Float32Array(PN*3),pd=[];let pi=0;
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pp,3));pg.setAttribute('color',new THREE.BufferAttribute(pc,3));
const moln=new THREE.Points(pg,new THREE.PointsMaterial({size:.45,vertexColors:true,transparent:true,depthWrite:false}));moln.frustumCulled=false;S.add(moln);
function gnist(x,y,z,farg,antal,fart,g=14){const c=new THREE.Color(farg);for(let k=0;k<antal;k++){const i=pi++%PN;pp.set([x,y,z],i*3);pc.set([c.r,c.g,c.b],i*3);pd[i]={x:(Math.random()-.5)*fart,y:Math.random()*fart*.8,z:(Math.random()-.5)*fart,l:.5+Math.random()*.7,g}}}
let skakning=0,forraHp=null,forraTid=performance.now();const forra=new THREE.Vector3();
function boom(q,farg){gnist(q.x,q.y+1.5,q.z,0xffdd44,45,16);gnist(q.x,q.y+1.5,q.z,farg,35,10);gnist(q.x,q.y+1,q.z,0x555555,30,6,-2);skakning=Math.max(skakning,.6)}
// effekter och mjuk kameraskakning läggs ovanpå varje bildruta
const rita=R.render.bind(R);R.render=(scen,k)=>{const nu=performance.now(),d=Math.min(.05,(nu-forraTid)/1000);forraTid=nu;
 const q=van.position,steg=q.distanceTo(forra);if(steg>.06&&steg<3&&Math.random()<.7)gnist(q.x,q.y+.3,q.z,q.z>-280?0xc8b08a:0x776666,2,3,-1);forra.copy(q);
 if(forraHp!==null&&hp<forraHp){skakning=.7;gnist(q.x,q.y+2,q.z,0xff3333,30,9)}forraHp=hp;
 for(let i=0;i<PN;i++){const o=pd[i];if(!o)continue;o.l-=d;if(o.l<=0){pp[i*3+1]=-999;pd[i]=null;continue}o.y-=o.g*d;pp[i*3]+=o.x*d;pp[i*3+1]+=o.y*d;pp[i*3+2]+=o.z*d}
 pg.attributes.position.needsUpdate=pg.attributes.color.needsUpdate=true;
 himmel.position.copy(k.position);himmel.material.emissive.copy(scen.background);
 const bas=k.position.clone(),t=nu*.04;skakning=Math.max(0,skakning-d*1.6);k.position.x+=Math.sin(t*1.7)*skakning*.5;k.position.y+=Math.sin(t*2.3)*skakning*.4;
 const fov=(k.aspect<1?74:58)-skakning*5;k.fov+=(fov-k.fov)*Math.min(1,d*8);k.updateProjectionMatrix();leva(scen,k,d,nu/1000);k.position.copy(bas)};
function P(g,c,x,y,z,par=S){const o=new THREE.Mesh(g,c.isMaterial?c:M(c));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;par.add(o);return o}
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),ball=r=>new THREE.SphereGeometry(r,16,12),cone=(r,h)=>new THREE.ConeGeometry(r,h,9),cyl=(r,h)=>new THREE.CylinderGeometry(r,r,h,16);
const rnd=(a,b)=>a+Math.random()*(b-a);

// zoner
const Z=[{n:'Ängen',g:0x5cae46,m:0x9b59b6,hp:2,dmg:6,pay:10},{n:'Skogen',g:0x2e6b3a,m:0x2e86de,hp:8,dmg:12,pay:30},{n:'Öknen',g:0xd9b26a,m:0xe67e22,hp:24,dmg:20,pay:80},{n:'Lavalandet',g:0x4a2a2a,m:0xe74c3c,hp:70,dmg:30,pay:200}];
const zAt=z=>Math.max(0,Math.min(3,Math.floor(-(z-20)/100)));
Z.forEach((q,i)=>{const z=20-i*100-50;P(box(150,1,100),q.g,0,-.5,z);
});
function sign(txt,w,h,x,y,z,ry,par=S){const c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*h/w);const g=c.getContext('2d');g.fillStyle='#1b1b2f';g.fillRect(0,0,c.width,c.height);g.strokeStyle='#ffcc18';g.lineWidth=14;g.strokeRect(7,7,c.width-14,c.height-14);g.fillStyle='#ffcc18';g.textAlign='center';g.textBaseline='middle';g.font='bold '+Math.min(c.height*.6,1500/txt.length)+'px sans-serif';g.fillText(txt,512,c.height/2,980);const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),glow({map:new THREE.CanvasTexture(c)}));o.position.set(x,y,z);o.rotation.y=ry;par.add(o)}
// garaget
for(let x=0;x<8;x++)for(let z=0;z<10;z++)P(box(1.2,.1,1.2),(x+z)%2?0xeeeeee:0x222228,-16.5+x*1.2,.05,-3.4+z*1.2);
P(box(.5,6,13),0x2b3a67,-17.4,3,2);[-4.2,8.2].forEach(z=>{P(box(4,5,.4),0x3d5296,-15.4,2.5,z);P(box(.5,6.5,.5),0xff5a36,-8,3.2,z);P(ball(.4),glow({color:0x66ffee}),-8,6.8,z)});
P(box(.6,1,13),0xff5a36,-8,6,2);sign('KOFFES VERKSTAD',10,1.6,-7.65,6,2,Math.PI/2);
[1,2,3].forEach(k=>P(new THREE.TorusGeometry(.7,.3,8,18),0x17171c,-15.5,k*.55-.2,-2.5).rotation.x=1.57);
P(box(1,1.2,4),0xc0392b,-16.6,.6,4);for(let k=0;k<6;k++)P(box(.2,1.2,.25),0xd0d5da,-17,3.5,-1+k*1.1).rotation.x=k%2?.5:-.5;
function person(shirt,par,x,y,z){const g=new THREE.Group();g.position.set(x,y,z);par.add(g);g.userData.roll=shirt;(window.FIGURER=window.FIGURER||[]).push(g);P(cyl(.35,1),shirt,0,.5,0,g);P(ball(.4),0xf2c29b,0,1.35,0,g);P(ball(.41),0x8a5a2b,0,1.5,.08,g).scale.y=.7;[-.14,.14].forEach(q=>P(ball(.06),0x111111,q,1.38,-.37,g));return g}
// Martin steker pannkakor
const kok=[[12,-45],[-12,-150],[12,-295]].map(([x,z])=>{const g=new THREE.Group();g.position.set(x,0,z);S.add(g);person(0x16a085,g,0,0,0);P(box(1.6,1,1),0x555560,0,.5,-1.2,g);P(cyl(.5,.12),0x111116,0,1.1,-1.2,g);const k=P(cyl(.4,.08),0xe8b04b,0,1.3,-1.2,g);sign('MARTINS PANNKAKOR',3.6,.7,0,2.8,0,0,g);return{g,k,cool:0}});
// Elsa i bur
const bur=new THREE.Group();bur.position.set(0,14,-425);S.add(bur);const elsa=person(0xff6fae,bur,0,0,0);elsa.rotation.y=Math.PI;
const galler=new THREE.Group();bur.add(galler);for(let k=0;k<14;k++){const v=k/14*6.283;P(cyl(.08,3.2),0x777788,Math.cos(v)*1.4,1.6,Math.sin(v)*1.4,galler)}P(cone(1.7,1),0x555566,0,3.6,0,galler);
// vattnet mellan skogen och öknen
const vatten=P(box(90,.2,30),new THREE.MeshStandardMaterial({color:0x1e88e5,roughness:.15,metalness:.3}),0,.02,-180);
const vagor=[];for(let k=0;k<50;k++)vagor.push(P(box(rnd(1,3),.06,.15),0xbfe8ff,rnd(-24,24),.15,rnd(-193,-167)));
let prop=null;
// lavaberget och slottet
function H(z){return z>-330?0:z<-340?14:(-330-z)*1.4}
P(box(84,14,100),0x2b1d1d,0,6.95,-390);P(box(12,1,17.2),0x3a2a28,0,6.5,-335).rotation.x=.95;P(box(36,1,17.2),0x1f1414,-24,6.4,-335).rotation.x=.95;P(box(36,1,17.2),0x1f1414,24,6.4,-335).rotation.x=.95;
const lavaM=glow({color:0xff5a00});[-8,7].forEach(x=>P(box(1.2,.3,17),lavaM,x,7.1,-335).rotation.x=.95);
const sten=0x2a2438,tak=0x6a1020,ljus=glow({color:0xff2a2a});
[[-16,-343,9],[16,-343,9],[-36,-436,15],[36,-436,15],[-10,-444,20],[10,-444,20]].forEach(([x,z,h])=>{P(cyl(2.2,h),sten,x,14+h/2,z);P(cone(3,6),tak,x,17+h,z);P(box(.8,1.4,.3),ljus,x,11+h,z+2.2)});
P(box(80,9,2),sten,0,18.5,-442);for(let x=-36;x<=36;x+=6)P(box(2.5,1.6,2),sten,x,23.8,-442);[-41,41].forEach(x=>P(box(2,6,96),sten,x,17,-392));
const slottljus=new THREE.PointLight(0xff2200,2,45);slottljus.position.set(0,26,-400);S.add(slottljus);
const lina=P(cyl(.12,1),0xdddddd,0,0,0);lina.visible=false;
let vidBerg=false,dtakt=0,dslag=0;
let kast=null,kastat=false;
function kasta(){kastat=true;const g=person(0x16a085,S,van.position.x>0?van.position.x-12:van.position.x+12,14,van.position.z);g.scale.setScalar(1.6);const k=P(cyl(.8,.15),0xe8b04b,g.position.x,17,g.position.z);kast={g,k,t:0,klar:false};ropT=9;martin();tell('Martin kastar en pannkaka till er!',4)}
function kastUpp(d,p){if(!kast)return;kast.t+=d;const f=Math.min(1,kast.t/1.5);if(!kast.klar){kast.k.position.lerpVectors(kast.g.position,p,f);kast.k.position.y=16+Math.sin(f*3.14)*6;kast.k.rotation.x+=d*9;if(f===1){kast.klar=true;S.remove(kast.k);hp=Math.min(maxHp()+30,hp+30);tell('Pannkaka! Plus 30 liv!',3)}}if(kast.t>5){S.remove(kast.g,kast.k);kast=null}}
function berg(d,p){kastUpp(d,p);if(!st.berg&&p.z<-329){p.z=-329;v=0;if(!vidBerg){vidBerg=true;ropT=Math.max(ropT,12);tell('Pappa Victor: Åh nej, hur ska vi komma upp för berget? Vide: Vi måste ha sugproppsdäck! (700 mynt)',7);try{speechSynthesis.cancel();bergRost.currentTime=0;bergRost.play().catch(()=>{})}catch(e){}}}if(p.z>-320)vidBerg=false;
 lina.visible=!!st.berg&&p.z<-322&&p.z>-340;if(lina.visible){const fr=new THREE.Vector3(p.x,H(p.z)+3,p.z),till=new THREE.Vector3(p.x,15,-343),r=till.clone().sub(fr);lina.position.copy(fr).addScaledVector(r,.5);lina.scale.y=r.length();lina.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),r.normalize())}
 dtakt-=d;if(p.z<-285&&!klar&&fest<=0&&bossMus.paused){S.background.lerp(new THREE.Color(0x1a0a18),d*2);if(dtakt<0){dtakt=.36;const f=[55,55,65,55,52,55,73,69][dslag%8];ton(f,.5,'sawtooth',.14);ton(f*2,.3,'triangle',.08);if(dslag%8===0){ton(220,2.6,'sine',.06);ton(261,2.6,'sine',.05)}if(dslag%4===0)smäll(.4,.6,160);dslag++}}else S.background.lerp(new THREE.Color(0x6fb7e8),d*2);S.fog.color.copy(S.background)}
// uppgraderingar
const U={motor:['🔧 Motor (fart)',5,60],hjul:['🛞 Hjul (sväng och grepp)',5,50],pansar:['🛡️ Pansar (tål mer)',5,70],vapen:['💥 Vapen (mer skada)',5,80],eld:['⚡ Snabbare skott',5,90]};
const guns=['Skumpistol','Dubbelkanon','Bollslunga','Raketkastare','Laserkanon'];
let st={mynt:0,motor:1,hjul:1,pansar:1,vapen:1,eld:1,tid:0};
try{Object.assign(st,JSON.parse(localStorage.getItem('van2')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('van2',JSON.stringify(st))}catch(e){}};
let topp=[];try{topp=JSON.parse(localStorage.getItem('topp')||'[]')}catch(e){}
const tidTxt=x=>Math.floor(x/60)+':'+String(Math.floor(x%60)).padStart(2,'0');
const lista=()=>topp.length?topp.map((q,i)=>(i+1)+'. '+q.n+' '+tidTxt(q.t)).join('\n'):'Inga tider än';
let started=false,klar=false;
const maxHp=()=>50+st.pansar*50;

const van=new THREE.Group();S.add(van);let wheels=[];let importedVan=null;
function build(){van.clear();wheels=[];const y=0xffcc18;prop=null;
 if(importedVan){
  const car=importedVan.clone(true);
  // Modellen har rätt höjd/bredd, men nosen pekar åt motsatt håll mot spelets färdriktning.
  // Vrid bara den importerade bilen 180 grader – Vide och kanonen behåller sin riktning.
  car.rotation.set(0,Math.PI,0);
  car.updateMatrixWorld(true);
  const bounds=new THREE.Box3().setFromObject(car),size=bounds.getSize(new THREE.Vector3());
  if(size.x>0&&size.y>0&&size.z>0)car.scale.set(3.5/size.x,3.2/size.y,5.6/size.z);
  car.updateMatrixWorld(true);
  const fitted=new THREE.Box3().setFromObject(car);
  car.position.y-=fitted.min.y;
  car.position.x-=(fitted.min.x+fitted.max.x)/2;
  car.position.z-=(fitted.min.z+fitted.max.z)/2;
  car.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  van.add(car);
  // Vide ska alltid sitta uppe på taket och kunna sikta/skjuta som tidigare.
  const vide=person(0xe53935,van,0,3.15,.9);
  arm=new THREE.Group();arm.position.set(.35,.85,0);vide.add(arm);
  P(cyl(.1,.7),0xe53935,0,.35,0,arm);P(ball(.14),0xf2c29b,0,.75,0,arm);
  // Takmonterad kanon – samma vapenuppgradering som originalbilen.
  (st.vapen===2||st.vapen>3?[-.35,.35]:[0]).forEach(x=>P(cyl(.12+st.vapen*.04,2),st.vapen>4?0xff3366:0x222233,x,3.7,-.7,van).rotation.x=Math.PI/2);
  return;
 }
 if(st.pontoner){[-2.1,2.1].forEach(x=>{P(cyl(.55,4.6),0xff5a36,x,.75,0,van).rotation.x=Math.PI/2;P(cone(.55,1),0xff5a36,x,.75,-2.8,van).rotation.x=-Math.PI/2});prop=new THREE.Group();prop.position.set(0,1.3,3);van.add(prop);P(box(2,.25,.1),0xdddddd,0,0,0,prop);P(box(.25,2,.1),0xdddddd,0,0,0,prop);P(ball(.25),0x333333,0,0,.1,prop)}
 P(box(2.6,1.8,3.4),y,0,1.7,.5,van);P(box(2.6,1.2,1.3),y,0,1.4,-1.85,van);P(box(2.3,.7,.1),0x8fd8ff,0,2.2,-1.25,van);
 const r=.5+st.hjul*.07;[[-1.45,-1.6],[1.45,-1.6],[-1.45,1.4],[1.45,1.4]].forEach(([x,z])=>{const w=new THREE.Group();w.position.set(x,r,z);van.add(w);P(cyl(r,.5),0x1b1b22,0,0,0,w).rotation.z=Math.PI/2;if(st.berg)for(let k=0;k<6;k++){const u=k*1.047,c=P(cone(.2,.3),0xff2d55,0,Math.cos(u)*(r+.1),Math.sin(u)*(r+.1),w);c.rotation.x=u+Math.PI}P(box(.55,r,.2),st.hjul>3?0xffd700:0xcccccc,0,0,0,w);wheels.push(w)});
 const metal=st.pansar>3?0x556677:0x99a4ad;
 if(st.pansar>1)P(box(3,.5,.3),metal,0,1,-2.7,van);
 if(st.pansar>2)[-1.38,1.38].forEach(x=>P(box(.15,.8,3.2),metal,x,1.3,.5,van));
 if(st.pansar>3)for(let k=-2;k<3;k++)P(cone(.18,.7),0xdddddd,k*.6,1,-3.1,van).rotation.x=-Math.PI/2;
 if(st.motor>2)[-.8,.8].forEach(x=>P(cyl(.22,.9),0x888899,x,1.1,2.5,van).rotation.x=Math.PI/2);
 P(cyl(.6,.5),0x444455,0,2.85,.3,van);
 [-1,1].forEach(q=>sign('KOFFES GULA MONSTERSKÅPBIL',3.3,.6,q*1.32,1.75,.5,q*Math.PI/2,van));sign('KOFFES GULA MONSTERSKÅPBIL',2.5,.45,0,1.75,2.22,0,van);
 const vide=person(0xe53935,van,0,2.6,.9);arm=new THREE.Group();arm.position.set(.35,.85,0);vide.add(arm);P(cyl(.1,.7),0xe53935,0,.35,0,arm);P(ball(.14),0xf2c29b,0,.75,0,arm);
 (st.vapen===2||st.vapen>3?[-.35,.35]:[0]).forEach(x=>P(cyl(.12+st.vapen*.04,2),st.vapen>4?0xff3366:0x222233,x,3.1,-.7,van).rotation.x=Math.PI/2);
}

const mon=[],shots=[],coins=[];
function spawn(i,boss){const q=Z[i],g=new THREE.Group(),s=boss?3:rnd(.8,1.2);g.scale.setScalar(s);S.add(g);
 g.position.set(boss?0:rnd(-50,50),0,boss?-395:rnd(20-i*100-95,i?20-i*100-5:-8));
 if(!boss&&g.position.z<-160&&g.position.z>-200)g.position.z=i<2?-155:-205;if(!boss&&g.position.z<-325)g.position.z=-315;const c=boss?0x222233:q.m;P(ball(1.1),c,0,1.4,0,g);
 [-.4,.4].forEach(x=>{P(ball(.28),0xffffff,x,1.8,.9,g);P(ball(.13),0x111111,x,1.8,1.15,g);P(cone(.2,.8),0xfff0d0,x*1.5,2.7,0,g);P(ball(.4),c,x*1.6,.3,0,g)});
 if(i>1)P(cone(.3,1),0xffdd55,0,3,0,g);
 const hp=boss?800:q.hp;mon.push({g,i,hp,max:hp,boss,cool:0})}
Z.forEach((q,i)=>{for(let k=0;k<13;k++)spawn(i)});spawn(3,true);

let hp=maxHp(),a=0,v=0,cd=0,t=0,msgT=0,inShop=false;
function tell(s,d=4){$('msg').textContent=s;msgT=d}
function shop(){const el=$('shop');el.innerHTML='<b>🏠 Garaget. Vapen: '+guns[st.vapen-1]+'</b>';
 for(const k in U){const[n,max,base]=U[k],l=st[k],pris=Math.round(base*Math.pow(2.2,l-1));
  const row=document.createElement('div');row.innerHTML='<span>'+n+' '+'★'.repeat(l)+'☆'.repeat(max-l)+'</span>';
  const b=document.createElement('button');b.textContent=l<max?pris+' 🪙':'MAX';b.disabled=l>=max||st.mynt<pris;
  b.onclick=()=>{st.mynt-=pris;st[k]++;hp=maxHp();save();build();shop();b.blur()};row.append(b);el.append(row)}
 const h=document.createElement('p');h.style.whiteSpace='pre-line';h.textContent='🏆 Snabbaste tiderna\n'+lista();el.append(h);
 const rad=document.createElement('div');rad.innerHTML='<span>🚤 Pontoner och propeller (krävs för vattnet)</span>';const pb=document.createElement('button');pb.textContent=st.pontoner?'KLART':'700 🪙';pb.disabled=!!st.pontoner||st.mynt<700;pb.onclick=()=>{st.mynt-=700;st.pontoner=1;save();build();shop()};rad.append(pb);el.append(rad);
 const rad2=document.createElement('div');rad2.innerHTML='<span>🪝 Sugproppsdäck och änterhake (krävs för berget)</span>';const bb=document.createElement('button');bb.textContent=st.berg?'KLART':'700 🪙';bb.disabled=!!st.berg||st.mynt<700;bb.onclick=()=>{st.mynt-=700;st.berg=1;save();build();shop()};rad2.append(bb);el.append(rad2);
 const n=document.createElement('button');n.textContent='Börja om från början';let sure=0;
 n.onclick=()=>{if(!sure++){n.textContent='Säker? Tryck igen';return}try{localStorage.removeItem('van2')}catch(e){}location.reload()};el.append(n)}
const down={};
onkeydown=e=>{if(e.target.tagName!=='INPUT'&&(e.key===' '||e.key.startsWith('Arrow'))){e.preventDefault();down[e.key]=1}};
onkeyup=e=>down[e.key]=0;onblur=()=>{for(const k in down)down[k]=0};
document.querySelectorAll('#pad button').forEach(b=>{const k=b.dataset.k;b.onpointerdown=()=>down[k]=1;b.onpointerup=b.onpointercancel=b.onpointerleave=()=>down[k]=0});
function fire(){const d=new THREE.Vector3(-Math.sin(a),0,-Math.cos(a));
 // lite sikthjälp
 let best=null,bd=30;for(const m of mon){const to=m.g.position.clone().sub(van.position).setY(0),l=to.length();if(l<bd&&to.normalize().dot(d)>.9){bd=l;best=to}}
 if(best)d.copy(best);
 const p=P(ball(.2+st.vapen*.08),glow({color:[0xffffff,0xffee55,0xff9933,0xff5522,0xff33aa][st.vapen-1]}),van.position.x+d.x*2,van.position.y+2,van.position.z+d.z*2);
 shots.push({p,d,l:1});smäll(.18,.35,2500);cd=.6-st.eld*.09}

const rop=['Här får ni, dumma monster!','Nu räddar vi Elsa!','Full gas, Koffe!','Pang på dig!','Vi är inte rädda!','Håll ut Elsa, vi kommer!'];let ropT=8;
function prata(x,pitch,rate=1){try{const u=new SpeechSynthesisUtterance(x);u.lang='sv-SE';u.pitch=pitch;u.rate=rate;speechSynthesis.speak(u)}catch(e){}}
const aggRost=new Audio(ASSET.A000);
function säg(vem,x,pitch,rate){if(vem==='Morbror Martin'&&x.startsWith('Jag behöver')){tell(vem+': '+x,5);try{speechSynthesis.cancel();aggRost.currentTime=0;aggRost.play().catch(()=>{})}catch(e){}return}tell(vem+': '+x,4);try{speechSynthesis.cancel()}catch(e){}prata(x,pitch,rate)}
function ropa(x){const k=KLIPP[x];if(k){tell('Vide: '+x,4);try{speechSynthesis.cancel();k.currentTime=0;k.play().catch(()=>{})}catch(e){}return}if(x==='Nu räddar vi Elsa!'){tell('Vide: '+x,4);spelaElsa();return}if(x===VIDE){tell('Vide: '+x,4);try{speechSynthesis.cancel();videRost.currentTime=0;videRost.play().catch(()=>{})}catch(e){}return}säg('Vide',x,1.7)}
const martinRost=new Audio(ASSET.A001);
function martin(){try{speechSynthesis.cancel();martinRost.currentTime=0;martinRost.play().catch(()=>{})}catch(e){}}
const videRost=new Audio(ASSET.A002);
const VIDE='Här får ni, dumma monster!';
const videElsa=new Audio(ASSET.A003);
function spelaElsa(){try{speechSynthesis.cancel();videElsa.currentTime=0;videElsa.play().catch(()=>{})}catch(e){}}
const KLIPP={'Full gas, Koffe!':new Audio(ASSET.A004),'Vi är inte rädda!':new Audio(ASSET.A005),'Håll ut Elsa, vi kommer!':new Audio(ASSET.A006),'Rädda Elsa!':new Audio(ASSET.A007)};
const farfarRost=new Audio(ASSET.A008);
const lagaRost=new Audio(ASSET.A009);
let varnad=false;
const ajRost=new Audio(ASSET.A010);
const tackRost=new Audio(ASSET.A011);
function tacka(){const spela=()=>{tell('Vide: Tack för pannkakorna, Martin!',4);tackRost.currentTime=0;tackRost.play().catch(()=>{})};if(!martinRost.paused&&!martinRost.ended)martinRost.addEventListener('ended',spela,{once:true});else spela()}
const pontonRost=new Audio(ASSET.A012);
let vidVatten=false;
const bergRost=new Audio(ASSET.A013);
const REPLIKER=[['Victor! Elsa är försvunnen!',1.3],['Hjälp mig, Vide!',1.9],['Tja! Hoppa in, jag har byggt om bilen!',.8],['Man vet aldrig när man behöver några shyssta pannkakor!',0],['Nu räddar vi Elsa!',-1]];
function vinn(){klar=true;eftertexter();galler.visible=false;ropa('Vi räddade Elsa!');prata('Tack Vide! Jag var så rädd!',1.9);
 const el=document.createElement('div');el.className='p';el.style.cssText='position:fixed;inset:0;margin:auto;width:300px;height:max-content;text-align:center;white-space:pre-line';
 el.textContent='🎉 Elsa är räddad!\nSLUT\nTid: '+tidTxt(st.tid)+'\n\nSkriv ditt namn:\n';
 const inp=document.createElement('input');inp.maxLength=12;inp.value='Vide';inp.style.font='inherit';const b=document.createElement('button');b.textContent='Spara tiden';
 b.onclick=()=>{topp.push({n:inp.value||'Vide',t:st.tid});topp.sort((x,y)=>x.t-y.t);topp=topp.slice(0,5);try{localStorage.setItem('topp',JSON.stringify(topp));localStorage.removeItem('van2')}catch(e){}
  el.textContent='🏆 Snabbaste tiderna\n'+lista()+'\n\n';const n=document.createElement('button');n.textContent='Spela igen';n.onclick=()=>location.reload();el.append(n)};
 el.append(inp,document.createElement('br'),b);document.body.append(el)}
// ljud
let ac;function smäll(längd,vol,ton){try{ac=ac||new AudioContext();ac.resume();const n=Math.floor(ac.sampleRate*längd),buf=ac.createBuffer(1,n,ac.sampleRate),x=buf.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);const src=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();src.buffer=buf;f.type='lowpass';f.frequency.value=ton;g.gain.value=vol;src.connect(f);f.connect(g);g.connect(ac.destination);src.start()}catch(e){}}
// farfars traktor
const trak=new THREE.Group();S.add(trak);trak.visible=false;
P(box(2.2,1,4),0x1565c0,0,1.6,0,trak);P(box(2,.15,1.8),0x0d47a1,0,3.9,.9,trak);[-.9,.9].forEach(x=>P(box(.12,1.8,.12),0x222222,x,3,1.6,trak));P(cyl(.15,1.6),0x333333,.7,2.8,-1.4,trak);
[[-1.4,1.3,1.3],[1.4,1.3,1.3],[-1.2,-1.4,.7],[1.2,-1.4,.7]].forEach(([x,z,q])=>{P(cyl(q,.6),0x17171c,x,q,z,trak).rotation.z=Math.PI/2;P(cyl(q*.45,.65),0xffcc18,x,q,z,trak).rotation.z=Math.PI/2});
person(0x2e7d32,trak,0,2,.7);

let trakTid=12;
function traktor(d,p){trakTid-=d;if(!trak.visible){if(trakTid<0&&!klar&&p.z>-270){trak.visible=true;trak.position.set(p.x>0?p.x-8:p.x+8,0,p.z-45);trak.rotation.y=Math.PI;trak.userData.sagt=0;trak.userData.fest=0}return}
 trak.position.z+=9*d;if(fest<=0&&!trak.userData.fest&&p.distanceTo(trak.position)<4.5){trak.userData.fest=1;startaFest(p)}const q=trak.position.z-p.z;if(q>-18&&!trak.userData.sagt){trak.userData.sagt=1;ropT=Math.max(ropT,6);tell('Farfar: Rock and roll!');try{speechSynthesis.cancel();farfarRost.currentTime=0;farfarRost.play().catch(()=>{})}catch(e){}}if(q>30){trak.visible=false;trakTid=35}}
// del 2: grottan
let fas2=0,t2=0,kung2,fluffe,halet,tona,grott,skott2=[],ljusen=0,kristaller=[],bitT=0,mt=0,ms=0;
const CX=300;
function startaDel2(){if(fas2)return;fas2=1;t2=0;fest=0;kula.visible=false;discoljus.intensity=0;trak.visible=false;lina.visible=false;
 halet=P(cyl(1,.3),glow({color:0x050000}),van.position.x,14.1,van.position.z);
 tona=document.createElement('div');tona.style.cssText='position:fixed;inset:0;background:#000;opacity:0;pointer-events:none';document.body.append(tona);
 säg('Monsterkungen','Nu blir jag riktigt arg!',.1,.8)}
function byggGrotta(){grott=new THREE.Group();grott.position.x=CX;S.add(grott);
 P(cyl(42,1),0x241614,0,-.55,0,grott);
 P(new THREE.CylinderGeometry(40,42,30,28,1,true),new THREE.MeshStandardMaterial({color:0x3a2422,side:THREE.BackSide,flatShading:true}),0,14,0,grott);
 const lava=glow({color:0xff5500,side:THREE.DoubleSide});const ring=P(new THREE.RingGeometry(29,39,40),lava,0,.02,0,grott);ring.rotation.x=-Math.PI/2;
 for(let k=0;k<26;k++){const u=rnd(0,6.28),q=rnd(30,38);P(cone(rnd(1,2.5),rnd(3,9)),0x1c1010,Math.cos(u)*q,2,Math.sin(u)*q,grott);P(cone(rnd(.8,2),rnd(4,10)),0x1c1010,Math.cos(u)*q,22,Math.sin(u)*q,grott).rotation.x=Math.PI}
 kristaller=[.8,2.4,3.9,5.5].map(u=>{const x=Math.cos(u)*37,z=Math.sin(u)*37;const o=P(new THREE.OctahedronGeometry(2.2),new THREE.MeshStandardMaterial({color:0x55e0ff,emissive:0x2299cc,emissiveIntensity:.9}),x,4,z,grott);return{o,pos:new THREE.Vector3(CX+x,4,z),av:false,strale:null}});
 kung2=new THREE.Group();kung2.position.set(CX,0,-8);kung2.scale.setScalar(2.6);S.add(kung2);const sv=0x140a12,rod=glow({color:0xff1100});
 P(ball(1.3),sv,0,1.8,0,kung2);P(ball(.9),sv,0,3.3,.2,kung2);[-1,1].forEach(q=>{P(ball(.2),rod,q*.35,3.5,1,kung2);P(cone(.3,1.6),0xd8c8a0,q*.8,4.4,0,kung2).rotation.z=-q*.6;P(ball(.55),sv,q*1.6,1.6,.4,kung2);for(let k=0;k<3;k++)P(cone(.12,.6),0xeeeeee,q*1.6+(k-1)*.3,1.2,.9,kung2).rotation.x=2.4;P(cone(.2,.5),0xffffff,q*.3,2.85,1,kung2).rotation.x=Math.PI});
 for(let k=0;k<5;k++)P(cone(.3,1.1),rod,0,3.4-k*.6,-.9-k*.15,kung2).rotation.x=-1.2;
 fluffe=new THREE.Group();fluffe.visible=false;S.add(fluffe);const p=0xb98555;
 P(ball(1.8),p,0,1.9,0,fluffe);P(ball(1.3),p,0,4.4,0,fluffe);[-1,1].forEach(q=>{P(ball(.5),p,q,5.5,0,fluffe);P(ball(.65),p,q*1.7,2.2,.6,fluffe);P(ball(.18),0x111111,q*.45,4.8,1.15,fluffe)});P(ball(.55),0xf1d6ad,0,4.1,1.05,fluffe);P(ball(.18),0x111111,0,4.3,1.55,fluffe);
 bur.position.set(CX,0,-22)}
function ljusNer(){S.traverse(o=>{if(o.isHemisphereLight)o.intensity=.4+ljusen*.15});sun.intensity=.2+ljusen*.15}
function iGrottan(){for(const x of shots)S.remove(x.p);shots.length=0;byggGrotta();ljusNer();S.background.set(0x120405);S.fog.color.set(0x120405);S.remove(halet);
 van.position.set(CX,0,20);van.rotation.set(0,0,0);a=0;v=0;hp=maxHp();C.position.set(CX,8,31);
 säg('Vide','Han gillar inte ljus! Skjut på de fyra blå kristallerna i väggen!',1.7)}
function del2(d){const p=van.position;if(!klar)st.tid+=d;msgT-=d;$('msg').style.display=msgT>0?'block':'none';
 if(fas2===1){t2+=d;const k=mon.find(m=>m.boss);if(t2<2.8){k.g.position.y=14+Math.abs(Math.sin(t2*6.7))*6;if(Math.sin(t2*6.7)*Math.sin((t2-d)*6.7)<0)(smäll(.5,.9,200),boom(k.g.position,0xff5500))}else{p.y-=d*14;k.g.position.y-=d*16;p.x+=Math.sin(t*40)*.05}
  halet.scale.set(1+t2*4,1,1+t2*4);const sk=Math.min(1,t2/2)*.7;C.position.set(p.x+8+rnd(-sk,sk),27+rnd(-sk,sk),p.z+18);C.lookAt((p.x+k.g.position.x)/2,14,(p.z+k.g.position.z)/2);
  tona.style.opacity=Math.max(0,(t2-3.2));if(t2>4.6){S.remove(k.g);mon.splice(mon.indexOf(k),1);fas2=2;t2=0;iGrottan()}R.render(S,C);return}
 t2+=d;tona.style.opacity=Math.max(0,1-t2);
 const go=(down.ArrowUp||0)-(down.ArrowDown||0),turn=(down.ArrowLeft||0)-(down.ArrowRight||0);
 v+=((klar?0:go)*(9+st.motor*3)-v)*Math.min(1,d*3);a+=turn*d*2.2;p.x-=Math.sin(a)*v*d;p.z-=Math.cos(a)*v*d;p.y=0;
 let dx=p.x-CX,dz=p.z,l=Math.hypot(dx,dz);if(l>27){p.x=CX+dx/l*27;p.z=dz/l*27}
 van.rotation.y=a;wheels.forEach(w=>w.rotation.x-=v*d);
 if(down[' ']&&cd<=0&&ljusen<4){const rk=new THREE.Vector3(-Math.sin(a),0,-Math.cos(a));for(const q of kristaller){if(q.av)continue;const till=q.pos.clone().sub(p).setY(0).normalize();if(till.dot(rk)>.9){rk.copy(till);break}}
  const o=P(ball(.6),glow({color:0xffee55}),p.x+rk.x*2,3,p.z+rk.z*2);skott2.push({o,r:rk,l:1.5});cd=.35;smäll(.18,.35,2500)}
 for(let k=skott2.length-1;k>=0;k--){const s=skott2[k];s.l-=d;s.o.position.addScaledVector(s.r,50*d);
  const q=kristaller.find(c=>!c.av&&Math.hypot(c.pos.x-s.o.position.x,c.pos.z-s.o.position.z)<4);
  if(q){q.av=true;s.l=0;ljusen++;q.o.material=glow({color:0xfffbe0});q.o.scale.setScalar(1.8);smäll(.6,.8,900);boom(q.pos,0x55e0ff);ljusNer();
   q.strale=P(cyl(.9,1),glow({color:0xfff2a0,transparent:true,opacity:.45,depthWrite:false}),0,0,0);q.strale.castShadow=false;
   if(ljusen<4)säg('Vide','Ljuset! '+(4-ljusen)+' kvar!',1.7);else{kung2.visible=false;fluffe.visible=true;fluffe.position.copy(kung2.position);fluffe.position.y=0;for(const c of kristaller)S.remove(c.strale);smäll(1,1,3000);säg('Fluffe','Förlåt! Jag vill vara snäll nu. Hämta Elsa!',.8)}}
  if(s.l<=0){S.remove(s.o);skott2.splice(k,1)}}
 if(ljusen<4){const kx=p.x-kung2.position.x,kz=p.z-kung2.position.z,kl=Math.hypot(kx,kz);const fart=(4.5-ljusen*.7)*d;if(kl>4){kung2.position.x+=kx/kl*fart;kung2.position.z+=kz/kl*fart}kung2.rotation.y=Math.atan2(kx,kz);kung2.position.y=Math.abs(Math.sin(t*3))*.8;
  bitT-=d;if(kl<5.5&&bitT<=0){bitT=1.8;hp-=20;v=-12;tell('Aj! Monsterkungen!',1.5)}
  const bm=new THREE.Vector3(kung2.position.x,7,kung2.position.z),upp=new THREE.Vector3(0,1,0);for(const q of kristaller)if(q.strale){const r=bm.clone().sub(q.pos);q.strale.position.copy(q.pos).addScaledVector(r,.5);q.strale.scale.y=r.length();q.strale.quaternion.setFromUnitVectors(upp,r.normalize())}
  mt-=d;if(mt<0&&bossMus.paused){mt=.28;const n=[55,55,82,55,58,55,87,82][ms%8];ton(n,.3,'sawtooth',.16);ton(n*2,.15,'square',.04);if(ms%2===0)smäll(.2,.6,180);ms++}
  if(hp<=0){hp=maxHp();st.mynt=0;save();p.set(CX,0,20);a=0;v=0;kung2.position.set(CX,0,-8);tell('Bilen gick sönder! Försök igen. Skjut på kristallerna!',5)}}
 else{elsa.position.y=klar?Math.abs(Math.sin(t*6))*.5:0;if(!klar&&Math.hypot(p.x-CX,p.z+22)<5)vinn()}
 kristaller.forEach(q=>q.o.rotation.y+=d*2);
 C.position.lerp(new THREE.Vector3(p.x+Math.sin(a)*11,8,p.z+Math.cos(a)*11),Math.min(1,d*4));C.lookAt(p.x-Math.sin(a)*6,3,p.z-Math.cos(a)*6);
 sun.position.set(p.x+10,30,p.z+10);sun.target.position.copy(p);
 $('hud').textContent='❤️ '+Math.max(0,Math.ceil(hp))+' / '+maxHp()+'\n💡 '+ljusen+' / 4\n⏱️ '+tidTxt(st.tid);R.render(S,C)}
// levande värld
let arm=null,gungR=null,komp=null,glod=null,vinkel=0,kantTid=0;
const vind={value:0};
function sprid(geo,farg,antal,zoner,minX,y,svaj,stl){const m=new THREE.MeshStandardMaterial({color:farg,roughness:.9});
 if(svaj)m.onBeforeCompile=sh=>{sh.uniforms.vind=vind;sh.vertexShader='uniform float vind;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=sin(vind*2.0+instanceMatrix[3].x+instanceMatrix[3].z)*max(position.y,0.0)*0.35;')};
 const im=new THREE.InstancedMesh(geo,m,antal),o=new THREE.Object3D();
 for(let i=0;i<antal;i++){const zi=zoner[i%zoner.length];let x,z;do{x=(Math.random()<.5?-1:1)*rnd(minX,58);z=20-zi*100-rnd(0,100)}while((z<-162&&z>-198)||z<-325||(x<-6&&z>-6&&z<10));o.position.set(x,y,z);o.rotation.y=rnd(0,6);o.scale.setScalar(rnd(.6,1.4)*stl);o.updateMatrix();im.setMatrixAt(i,o.matrix)}
 im.receiveShadow=true;S.add(im)}
const stra=new THREE.ConeGeometry(.12,.9,4);stra.translate(0,.45,0);
sprid(stra,0x7ed957,1400,[0],5.5,0,true,1);sprid(stra,0x3f8f4a,900,[1],5.5,0,true,1.2);sprid(stra,0xb59a55,250,[2],5.5,0,true,.9);
const blom=new THREE.SphereGeometry(.14,8,6);blom.translate(0,.55,0);[0xff5d8f,0xffe14d,0xffffff].forEach(c=>sprid(blom,c,90,[0],6,0,true,1));

// vågor
vatten.visible=false;const vg=new THREE.PlaneGeometry(90,30,60,24);vg.rotateX(-Math.PI/2);
const hav=new THREE.Mesh(vg,new THREE.MeshStandardMaterial({color:0x1e88e5,roughness:.2,metalness:.35,flatShading:true}));hav.position.set(0,.12,-180);hav.receiveShadow=true;S.add(hav);
// rinnande lava
const flod=duk(128,(g,n)=>{g.fillStyle='#ff4a00';g.fillRect(0,0,n,n);for(let i=0;i<40;i++){g.fillStyle=i%3?'#ffb000':'#8a1500';g.beginPath();g.ellipse(Math.random()*n,Math.random()*n,rnd(4,14),rnd(3,8),0,0,7);g.fill()}},1,4);
const lavaRinn=new THREE.MeshStandardMaterial({color:0,emissive:0xffffff,emissiveMap:flod,side:THREE.DoubleSide});
[-18,-13,13,18].forEach(x=>{P(box(2.2,.2,45),lavaRinn,x,.06,-305);P(box(2,.2,70),lavaRinn,x*1.5,14.05,-385)});
// konturer
const svart=new THREE.MeshStandardMaterial({color:0,side:THREE.BackSide});
function konturer(rot){const lista=[];rot.traverse(o=>{if(o.isMesh&&!o.userData.kant&&/Box|Sphere|Cylinder|Cone/.test(o.geometry.type))lista.push(o)});for(const o of lista){o.userData.kant=1;const k=new THREE.Mesh(o.geometry,svart);k.scale.setScalar(1.07);k.userData.kant=1;o.add(k)}}
try{if(false){const stor=new THREE.Vector2(innerWidth,innerHeight);
 const mal=R.capabilities.isWebGL2?new THREE.WebGLMultisampleRenderTarget(innerWidth,innerHeight):undefined;
 komp=new THREE.EffectComposer(R,mal);glod=new THREE.RenderPass(S,null);komp.addPass(glod);komp.addPass(new THREE.UnrealBloomPass(stor,.7,.5,.86))}}catch(e){komp=null}
function leva(scen,k,d,tid){vind.value=tid;robinUpd(d,tid);musik();figurer(d,k);varld(d);solsken(k);byn(d,k,tid);for(const n of natLista)n.visible=Math.abs(n.userData.z-k.position.z)<190&&k.position.x<150;monsterModell(d,van.position);flod.offset.y=tid*.15;
 if(k.position.z<-100&&k.position.z>-260){const p=vg.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,Math.sin(p.getX(i)*.5+tid*2)*.18+Math.cos(p.getZ(i)*.7+tid*2.6)*.14);p.needsUpdate=true}
 kantTid-=d;if(kantTid<0){kantTid=.5;konturer(van);konturer(trak);for(const m of mon)konturer(m.g);if(kung2){konturer(kung2);konturer(fluffe)}}
 mon.forEach((m,i)=>{const blink=(tid+i*.7)%3.4<.13?.1:1;let fot=0;for(const c of m.g.children){const q=c.geometry&&c.geometry.parameters.radius;if(q===.28||q===.13)c.scale.y=blink;else if(q===.4)c.position.y=.3+Math.max(0,Math.sin(tid*8+i+(fot++)*3.14))*.45}});
 if(arm)arm.rotation.z=-.5+Math.sin(tid*7)*.6;
 const sv=(down.ArrowLeft?1:0)-(down.ArrowRight?1:0);vinkel+=(-sv*.09-vinkel)*Math.min(1,d*6);van.rotation.z=vinkel;
 wheels.forEach((w,i)=>w.position.y=.5+st.hjul*.07+(down.ArrowUp||down.ArrowDown?Math.sin(tid*22+i*2)*.06:0));
 if(komp){const w=R.domElement.width,h=R.domElement.height;if(komp.bredd!==w+'x'+h){komp.bredd=w+'x'+h;komp.setSize(innerWidth,innerHeight)}glod.camera=k;komp.render()}else rita(scen,k)}
// monstermodeller: Ultimate Monsters (Quaternius). Zon 1-4 och monsterkungen.
const MD={blobb:ASSET.A014,svamp:ASSET.A015,kaktus:ASSET.A016,demon:ASSET.A017,drake:ASSET.A018};
const ZONMONSTER=['blobb','svamp','kaktus','demon'],MOD={};
for(const namn in MD){try{const bin=Uint8Array.from(atob(MD[namn]),c=>c.charCodeAt(0));
 new THREE.GLTFLoader().parse(bin.buffer,'',g=>{g.scene.updateMatrixWorld(true);const lada=new THREE.Box3(),v=new THREE.Vector3();
  g.scene.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.frustumCulled=false;for(const m of [].concat(o.material)){if(!m.userData.ljus){m.userData.ljus=1;m.color.convertLinearToSRGB();m.metalness=0}}
   const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){if(o.isSkinnedMesh){o.skeleton.update();o.boneTransform(i,v)}else v.fromBufferAttribute(p,i);lada.expandByPoint(v.applyMatrix4(o.matrixWorld))}});
  MOD[namn]={scen:g.scene,anim:g.animations,skala:3/Math.max(.001,lada.max.y-lada.min.y),botten:lada.min.y}},e=>console.warn(e))}catch(e){console.warn(e)}}
const RORELSE={vila:['Idle','Flying_Idle'],ga:['Walk','Fast_Flying'],bit:['Bite_Front','Headbutt'],dans:['Dance','Yes']};
function klaMonster(grupp,mod,sk){const kopia=THREE.SkeletonUtils.clone(mod.scen);for(const c of grupp.children)c.visible=false;kopia.scale.multiplyScalar(mod.skala*sk);kopia.position.y=-mod.botten*mod.skala*sk;grupp.add(kopia);
 const mx=new THREE.AnimationMixer(kopia),akt={};for(const n in RORELSE){const k=mod.anim.find(x=>RORELSE[n].includes(x.name.split('|').pop()));if(k)akt[n]=mx.clipAction(k)}return{kopia,mx,akt,nu:null}}
function rorelse(a,vill,d){if(a.nu!==vill&&a.akt[vill]){if(a.akt[a.nu])a.akt[a.nu].fadeOut(.2);a.akt[vill].reset().fadeIn(.2).play();a.nu=vill}a.mx.update(d)}
let grottDrake=null;
function monsterModell(d,p){for(const m of mon){const mod=MOD[m.boss?'drake':ZONMONSTER[m.i]];if(!mod)continue;
  if(!m.mo)m.mo=klaMonster(m.g,mod,1);
  const l=Math.hypot(p.x-m.g.position.x,p.z-m.g.position.z);if(l<60)rorelse(m.mo,fest>0?'dans':l<(m.boss?7:4)?'bit':l<22?'ga':'vila',d)}
 // den argare draken i grottan
 if(kung2&&MOD.drake){if(!grottDrake){grottDrake=klaMonster(kung2,MOD.drake,1.2);grottDrake.kopia.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.color.multiplyScalar(.55);o.material.emissive.set(0x550000)}})}
  if(kung2.visible)rorelse(grottDrake,Math.hypot(p.x-kung2.position.x,p.z-kung2.position.z)<8?'bit':'ga',d)}}
// natur: Stylized Nature MegaKit av Quaternius (CC0)
const NATUR={"tex":[ASSET.A019,ASSET.A020,ASSET.A021,ASSET.A022,ASSET.A023,ASSET.A024,ASSET.A025,ASSET.A026,ASSET.A027,ASSET.A028],"m":{"lov1":[{"p":ASSET.A029,"n":ASSET.A030,"u":ASSET.A031,"i":ASSET.A032,"t":0,"c":[1.0,1.0,1.0],"a":0},{"p":ASSET.A033,"n":ASSET.A034,"u":ASSET.A035,"i":ASSET.A036,"t":1,"c":[1.0,1.0,1.0],"a":1}],"lov2":[{"p":ASSET.A037,"n":ASSET.A038,"u":ASSET.A039,"i":ASSET.A040,"t":0,"c":[1.0,1.0,1.0],"a":0},{"p":ASSET.A041,"n":ASSET.A042,"u":ASSET.A043,"i":ASSET.A044,"t":1,"c":[1.0,1.0,1.0],"a":1}],"tall":[{"p":ASSET.A045,"n":ASSET.A046,"u":ASSET.A047,"i":ASSET.A048,"t":0,"c":[1.0,1.0,1.0],"a":0},{"p":ASSET.A049,"n":ASSET.A050,"u":ASSET.A051,"i":ASSET.A052,"t":2,"c":[1.0,1.0,1.0],"a":1}],"krok":[{"p":ASSET.A053,"n":ASSET.A054,"u":ASSET.A055,"i":ASSET.A056,"t":3,"c":[1.0,1.0,1.0],"a":0},{"p":ASSET.A057,"n":ASSET.A058,"u":ASSET.A059,"i":ASSET.A060,"t":4,"c":[1.0,1.0,1.0],"a":1}],"dod1":[{"p":ASSET.A061,"n":ASSET.A062,"u":ASSET.A063,"i":ASSET.A064,"t":5,"c":[1.0,1.0,1.0],"a":0}],"dod2":[{"p":ASSET.A065,"n":ASSET.A066,"u":ASSET.A067,"i":ASSET.A068,"t":5,"c":[1.0,1.0,1.0],"a":0}],"buske":[{"p":ASSET.A069,"n":ASSET.A070,"u":ASSET.A071,"i":ASSET.A072,"t":4,"c":[1.0,1.0,1.0],"a":1}],"buskb":[{"p":ASSET.A073,"n":ASSET.A074,"u":ASSET.A075,"i":ASSET.A076,"t":1,"c":[1.0,1.0,1.0],"a":1},{"p":ASSET.A077,"n":ASSET.A078,"u":ASSET.A079,"i":ASSET.A080,"t":6,"c":[1.0,1.0,1.0],"a":1}],"sten":[{"p":ASSET.A081,"n":ASSET.A082,"u":ASSET.A083,"i":ASSET.A084,"t":7,"c":[1.0,1.0,1.0],"a":0}],"blomma":[{"p":ASSET.A085,"n":ASSET.A086,"u":ASSET.A087,"i":ASSET.A088,"t":6,"c":[1.0,1.0,1.0],"a":1},{"p":ASSET.A089,"n":ASSET.A090,"u":ASSET.A091,"i":ASSET.A092,"t":8,"c":[1.0,1.0,1.0],"a":1}],"orm":[{"p":ASSET.A093,"n":ASSET.A094,"u":ASSET.A095,"i":ASSET.A096,"t":8,"c":[1.0,1.0,1.0],"a":1}],"svamp":[{"p":ASSET.A097,"n":ASSET.A098,"u":ASSET.A099,"i":ASSET.A100,"t":9,"c":[1.0,1.0,1.0],"a":0}]}};
(()=>{const bin=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0)).buffer;
 const tx=NATUR.tex.map(u=>{const t=new THREE.TextureLoader().load(u);t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t});
 const delar={};for(const k in NATUR.m)delar[k]=NATUR.m[k].map(d=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(bin(d.p)),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(bin(d.n)),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(bin(d.u)),2));g.setIndex(new THREE.BufferAttribute(new Uint32Array(bin(d.i)),1));
  return{g,a:d.a,m:new THREE.MeshStandardMaterial({map:d.t<0?null:tx[d.t],color:new THREE.Color(...d.c).convertLinearToSRGB(),roughness:.9,alphaTest:d.a?.4:0,side:d.a?THREE.DoubleSide:THREE.FrontSide})}});
 // [modell, antal, minst x, störst x, höjd] för varje zon
 const PLAN=[[['lov1',11,25,40,8],['lov2',11,25,40,8],['buske',14,10,23,1.5],['buskb',14,9,23,1.5],['blomma',30,7,22,.9],['sten',7,10,23,.9]],
  [['tall',22,25,40,11],['krok',6,28,40,9],['lov1',7,25,40,7],['buske',14,9,23,1.6],['orm',30,7,22,1],['svamp',18,7,20,.8],['sten',12,9,23,1.2]],
  [['dod1',9,25,40,7],['dod2',8,13,38,5],['sten',20,9,40,1.6]],
  [['dod1',10,25,40,6],['dod2',9,25,40,7],['sten',22,24,40,3]]];
 const o=new THREE.Object3D();PLAN.forEach((lista,zi)=>{const mitt=20-zi*100-50;for(const [k,antal,x0,x1,h] of lista){const pl=[];for(let i=0;i<antal;i++){let x,z,n=0;do{x=(i%2?1:-1)*rnd(x0,x1);z=mitt+rnd(-50,50)}while(n++<30&&((z<-160&&z>-200)||(z<-322&&Math.abs(x)<44)&&zi===3||(x<-6&&z>-8&&z<12)));o.position.set(x,0,z);o.rotation.y=rnd(0,6.28);o.scale.setScalar(h*rnd(.75,1.25));o.updateMatrix();pl.push(o.matrix.clone())}
   for(const del of delar[k]){const g=del.g.clone();g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,5,mitt),72);const im=new THREE.InstancedMesh(g,del.m,antal);pl.forEach((m,i)=>im.setMatrixAt(i,m));im.castShadow=!del.a&&h>3;im.receiveShadow=true;S.add(im)}}})})();
// natur: Stylized Nature MegaKit av Quaternius (CC0)
const NT={"Bark_NormalTree": ASSET.A101, "Leaves_NormalTree": ASSET.A102, "Leaves_Pine": ASSET.A103, "Bark_DeadTree": ASSET.A104, "Leaves_TwistedTree": ASSET.A105, "Rocks": ASSET.A106, "Flowers": ASSET.A107, "Leaves": ASSET.A108, "Mushrooms": ASSET.A109},NM={"trad1": [{"t": "Bark_NormalTree", "p": ASSET.A110, "u": ASSET.A111, "i": ASSET.A112}, {"t": "Leaves_NormalTree", "p": ASSET.A113, "u": ASSET.A114, "i": ASSET.A115}], "trad2": [{"t": "Bark_NormalTree", "p": ASSET.A116, "u": ASSET.A117, "i": ASSET.A118}, {"t": "Leaves_NormalTree", "p": ASSET.A119, "u": ASSET.A120, "i": ASSET.A121}], "gran": [{"t": "Bark_NormalTree", "p": ASSET.A122, "u": ASSET.A123, "i": ASSET.A124}, {"t": "Leaves_Pine", "p": ASSET.A125, "u": ASSET.A126, "i": ASSET.A127}], "dod1": [{"t": "Bark_DeadTree", "p": ASSET.A128, "u": ASSET.A129, "i": ASSET.A130}], "dod2": [{"t": "Bark_DeadTree", "p": ASSET.A131, "u": ASSET.A132, "i": ASSET.A133}], "buske": [{"t": "Leaves_TwistedTree", "p": ASSET.A134, "u": ASSET.A135, "i": ASSET.A136}], "sten": [{"t": "Rocks", "p": ASSET.A137, "u": ASSET.A138, "i": ASSET.A139}], "blomma": [{"t": "Flowers", "p": ASSET.A140, "u": ASSET.A141, "i": ASSET.A142}, {"t": "Leaves", "p": ASSET.A143, "u": ASSET.A144, "i": ASSET.A145}], "svamp": [{"t": "Mushrooms", "p": ASSET.A146, "u": ASSET.A147, "i": ASSET.A148}], "ormbunke": [{"t": "Leaves", "p": ASSET.A149, "u": ASSET.A150, "i": ASSET.A151}]};
const avkoda=(s,T)=>new T(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
const natMat={},natGeo={};
// mer natur ur samma paket
Object.assign(NT,{"Bark_TwistedTree": ASSET.A152, "Grass": ASSET.A153, "PathRocks": ASSET.A154});Object.assign(NM,{"trad3": [{"t": "Bark_NormalTree", "p": ASSET.A155, "u": ASSET.A156, "i": ASSET.A157}, {"t": "Leaves_NormalTree", "p": ASSET.A158, "u": ASSET.A159, "i": ASSET.A160}], "gran2": [{"t": "Bark_NormalTree", "p": ASSET.A161, "u": ASSET.A162, "i": ASSET.A163}, {"t": "Leaves_Pine", "p": ASSET.A164, "u": ASSET.A165, "i": ASSET.A166}], "dod3": [{"t": "Bark_DeadTree", "p": ASSET.A167, "u": ASSET.A168, "i": ASSET.A169}], "vrid": [{"t": "Bark_TwistedTree", "p": ASSET.A170, "u": ASSET.A171, "i": ASSET.A172}, {"t": "Leaves_TwistedTree", "p": ASSET.A173, "u": ASSET.A174, "i": ASSET.A175}], "hogt": [{"t": "Grass", "p": ASSET.A176, "u": ASSET.A177, "i": ASSET.A178}], "klover": [{"t": "Leaves", "p": ASSET.A179, "u": ASSET.A180, "i": ASSET.A181}], "vaxt": [{"t": "Leaves", "p": ASSET.A182, "u": ASSET.A183, "i": ASSET.A184}], "buske2": [{"t": "Leaves_NormalTree", "p": ASSET.A185, "u": ASSET.A186, "i": ASSET.A187}, {"t": "Flowers", "p": ASSET.A188, "u": ASSET.A189, "i": ASSET.A190}], "sten2": [{"t": "Rocks", "p": ASSET.A191, "u": ASSET.A192, "i": ASSET.A193}], "platta": [{"t": "PathRocks", "p": ASSET.A194, "u": ASSET.A195, "i": ASSET.A196}]});
for(const n in NT){const t=new THREE.TextureLoader().load(NT[n]);t.flipY=false;t.wrapS=t.wrapT=THREE.RepeatWrapping;natMat[n]=new THREE.MeshStandardMaterial({map:t,alphaTest:.4,side:THREE.DoubleSide,roughness:.9})}
for(const k in NM){const lada=new THREE.Box3();natGeo[k]=NM[k].map(d=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(avkoda(d.p,Float32Array),3));g.setAttribute('uv',new THREE.BufferAttribute(avkoda(d.u,Float32Array),2));g.setIndex(new THREE.BufferAttribute(avkoda(d.i,Uint16Array),1));g.computeVertexNormals();g.computeBoundingBox();lada.union(g.boundingBox);return{g,m:natMat[d.t]}});natGeo[k].hojd=lada.max.y-lada.min.y;natGeo[k].botten=lada.min.y}
function natur(k,zon,antal,minX,maxX,hojd,z1,z2,y=0,farg){const del=natGeo[k],o=new THREE.Object3D(),lista=[];
 for(let i=0;i<antal;i++){let x,z,n=0;do{x=(i%2?1:-1)*(rnd(minX,maxX)+(minX>=20&&!y?38:0));z=rnd(z1,z2)}while(n++<20&&((z<-162&&z>-198)||(x<-7&&x>-20&&z>-8&&z<12)));const s=hojd/del.hojd*rnd(.75,1.25);o.position.set(x,y-del.botten*s,z);o.rotation.y=rnd(0,6.3);o.scale.setScalar(s);o.updateMatrix();lista.push(o.matrix.clone())}
 for(const q of del){const g=q.g.clone(),s=hojd/del.hojd;let m=q.m;if(farg){m=m.clone();m.color.set(farg)}
  g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,y/s,(z1+z2)/2),0);const im=new THREE.InstancedMesh(g,m,antal);lista.forEach((mm,i)=>im.setMatrixAt(i,mm));
  g.boundingSphere.center.set(0,0,0);g.boundingSphere.radius=1e6;im.frustumCulled=false;im.userData.z=(z1+z2)/2;natLista.push(im);S.add(im)}}
const natLista=[];
// ängen
natur('trad1',0,22,23,40,9,-78,18);natur('trad2',0,18,24,40,10,-78,18);natur('buske',0,40,12,30,1.8,-80,16);natur('blomma',0,50,6,22,.9,-80,16);
// skogen
natur('gran',1,55,22,40,11,-180,-80,0,0x9fbfa8);natur('trad1',1,16,23,38,9,-180,-80,0,0x7f9f80);natur('ormbunke',1,50,8,24,1.4,-180,-80);natur('svamp',1,24,9,23,1,-180,-80);natur('sten',1,14,20,30,1.8,-180,-80);
// öknen
natur('dod1',2,16,22,40,8,-280,-198,0,0xd8c0a0);natur('dod2',2,14,23,40,7,-280,-198,0,0xd8c0a0);natur('sten',2,30,14,36,2.2,-280,-198,0,0xe0b080);
// lavaberget
natur('dod1',3,16,24,40,9,-324,-282,0,0x605050);natur('sten',3,26,22,40,3.5,-324,-282,0,0x705050);natur('dod2',3,14,32,40,8,-432,-345,14,0x504048);
natur('trad3',0,14,26,42,10,-78,18);natur('buske2',0,24,10,34,1.8,-78,14);natur('klover',0,60,6,30,.5,-78,14);natur('hogt',0,90,7,46,1.2,-78,14);
natur('gran2',1,24,24,40,12,-160,-82,0,0x90b098);natur('vaxt',1,30,8,40,1.6,-162,-82);natur('hogt',1,50,8,40,1.1,-162,-82,0,0x8fb080);natur('sten2',1,10,14,44,1.8,-160,-85);
natur('vrid',2,8,30,40,8,-278,-200,0,0xd0b890);natur('sten2',2,12,10,50,2,-278,-200,0,0xd8a878);
natur('dod3',3,10,24,40,10,-320,-284,0,0x584848);natur('vrid',3,6,30,40,10,-430,-348,14,0x6a5060);
natur('platta',0,26,0,6,.15,-76,8);
// öppen värld: vägar, hinder, skatter och karta
hav.scale.x=1.7;
function vag(pkt,farg){const k=new THREE.CatmullRomCurve3(pkt.map(([x,z])=>new THREE.Vector3(x,0,z))),m=M(farg),n=Math.ceil(k.getLength()/3);
 for(let i=0;i<=n;i++){const q=k.getPointAt(i/n);if(q.z<-163&&q.z>-197)continue;const o=P(new THREE.CircleGeometry(3,10),m,q.x,.03+(i%5)*.002,q.z);o.rotation.x=-Math.PI/2;o.castShadow=false}}
vag([[0,12],[0,-30],[10,-70],[-4,-110],[0,-163]],0xb89566);
vag([[0,-5],[-32,-35],[-45,-90],[-25,-135],[0,-155]],0xb89566);
vag([[0,-15],[35,-45],[46,-100],[20,-150],[0,-160]],0xb89566);
vag([[-45,-90],[-4,-110],[46,-100]],0xa08560);
vag([[0,-197],[-40,-225],[-30,-275],[0,-300],[0,-326]],0xc99f62);
vag([[0,-197],[38,-215],[45,-265],[0,-300]],0xc99f62);
const hinder=[];
function klippa(x,z,r,typ){hinder.push([x,z,r]);for(let i=0;i<5;i++){const u=i*1.26,q=i?r*.55:0,del=natGeo[typ],h=typ==='sten'?r*rnd(.7,1.1):r*rnd(1.4,2),sk=h/del.hojd;
 for(const d of del){const o=new THREE.Mesh(d.g,d.m);o.scale.setScalar(sk);o.position.set(x+Math.cos(u)*q,-del.botten*sk,z+Math.sin(u)*q);S.add(o)}}}
[[-17,-42,7,'trad1'],[21,-28,7,'trad2'],[-24,-95,9,'sten'],[27,-88,9,'trad1'],[-10,-135,6,'sten'],[14,-125,7,'gran'],[-48,-55,6,'gran'],[-20,-225,9,'sten'],[20,-245,10,'sten'],[-48,-262,6,'dod1'],[8,-268,5,'sten'],[-35,-308,8,'sten'],[35,-308,8,'sten']].forEach(q=>klippa(...q));
// landmärken
const kvarn=new THREE.Group();kvarn.position.set(48,0,-35);S.add(kvarn);P(cyl(2.5,10),0xe8d8c0,0,5,0,kvarn);P(cone(3.4,3),0xb03a2e,0,11.5,0,kvarn);const vingar=new THREE.Group();vingar.position.set(0,9,2.8);kvarn.add(vingar);P(box(11,1,.2),0xf5f5f5,0,0,0,vingar);P(box(1,11,.2),0xf5f5f5,0,0,0,vingar);hinder.push([48,-35,3.5]);
P(new THREE.ConeGeometry(12,12,4),0xd9a441,46,6,-240).rotation.y=.785;hinder.push([46,-240,9]);
// skattkistor
const kistor=[[-52,-20],[52,-75],[-52,-105],[40,-148],[-50,-210],[52,-200],[-45,-295],[50,-295]].map(([x,z])=>{const g=new THREE.Group();g.position.set(x,0,z);S.add(g);P(box(2,1.2,1.4),0x8b5a2b,0,.6,0,g);P(box(2.1,.5,1.5),0xffd700,0,1.4,0,g);const l=P(cyl(.15,12),glow({color:0xffe066,transparent:true,opacity:.35,depthWrite:false}),0,7,0,g);l.castShadow=false;return{g,x,z,varde:z<-190?200:80,tagen:false}});
// karta
const karta=document.createElement('canvas');karta.width=116;karta.height=230;karta.style.cssText='position:fixed;right:8px;top:35%;width:78px;background:rgba(14,20,40,.75);border-radius:10px;pointer-events:none';document.body.append(karta);const kg=karta.getContext('2d');
function varld(d){vingar.rotation.z+=d;const p=van.position,spel=!fas2&&!ruta.isConnected;karta.style.display=spel?'':'none';if(!spel)return;
 for(const [x,z,r] of hinder){const dx=p.x-x,dz=p.z-z,l=Math.hypot(dx,dz),m=r+1.2;if(l<m&&l>0){p.x=x+dx/l*m;p.z=z+dz/l*m;v*=.85}}
 for(const k of kistor)if(!k.tagen&&Math.hypot(p.x-k.x,p.z-k.z)<3.5){k.tagen=true;k.g.visible=false;st.mynt+=k.varde;save();boom(k.g.position,0xffd700);tell('Skattkista! '+k.varde+' mynt!',3)}
 const X=x=>58+x*.9,Y=z=>(13-z)*.5+3;kg.clearRect(0,0,116,230);const prick=(x,z,c,r=3)=>{kg.fillStyle=c;kg.beginPath();kg.arc(X(x),Y(z),r,0,7);kg.fill()};
 kg.fillStyle='#1e88e5';kg.fillRect(3,Y(-165),110,15);kg.fillStyle='#5a2a2a';kg.fillRect(X(-42),Y(-340),76,48);
 for(const [x,z,r] of hinder)prick(x,z,'#777',r*.6);for(const k of kistor)if(!k.tagen)prick(k.x,k.z,'#ffd700',4);
 prick(-12,2,'#ff5a36',5);prick(0,-425,'#ff6fae',5);prick(p.x,p.z,'#fff',5)}
// ===== BYBOR OCH UPPDRAG (ändra platser här) =====
const UPPDRAG=[
{id:'farmor',namn:'Farmor',plats:[-32,-12],farg:0x8e44ad,sak:'sork',saker:[[-42,-8],[-45,-16],[-38,-22],[-48,-24],[-40,-30],[-33,-26]],be:'Vide! Sorkarna äter upp mina morötter. Kan du jaga bort dem?',tack:'Tack min skatt! Här är en bättre motor.',lon:{motor:1}},
{id:'farfar',namn:'Farfar',plats:[30,-15],farg:0x2e7d32,sak:'hjul',saker:[[-40,-130]],be:'Traktorn har tappat ett hjul i skogen. Kan du hitta det?',tack:'Rock and roll! Här får du bättre hjul.',lon:{hjul:1}},
{id:'hanna',namn:'Mamma Hanna',plats:[-14,10],farg:0xd81b60,sak:'bär',saker:[[-30,-90],[-14,-108],[18,-95],[34,-130],[8,-145]],be:'Vi behöver matsäck. Plocka fem stora bär i skogen.',tack:'Vad duktig du är! Här är starkare pansar.',lon:{pansar:1}},
{id:'freya',namn:'Freya',plats:[14,10],farg:0xffca28,sak:'mössa',saker:[[48,-155]],be:'Baaa! Freya har tappat sin mössa.',tack:'Baaa! Hon blev jätteglad. Här är hundra mynt.',lon:{mynt:100}},
{id:'martin',namn:'Morbror Martin',plats:[22,-60],farg:0x16a085,sak:'ägg',saker:[[36,-40],[44,-68],[14,-78],[-18,-62]],be:'Jag behöver fyra ägg till pannkakorna!',tack:'Shysst! Här är ett bättre vapen.',lon:{vapen:1}},
{id:'koffe',namn:'Koffe',plats:[-14,-6],farg:0x1565c0,krav:['farmor','farfar','martin'],nej:'Tja! Hjälp farmor, farfar och Martin först, så fixar jag pontoner.',be:'Snyggt jobbat! Hämta min skiftnyckel, så bygger jag pontonerna.',sak:'nyckel',saker:[[50,-20]],tack:'Klart! Nu flyter skåpbilen.',lon:{pontoner:1}},
{id:'barn',namn:'Jacob och Charlie',plats:[-30,-118],farg:0xff7043,sak:'kompis',saker:[[-52,-145],[30,-150]],be:'Kurragömma! Våra två kompisar gömmer sig. Hitta dem!',tack:'Du hittade dem! Nu skjuter du snabbare.',lon:{eld:1}},
{id:'sara',namn:'Sara och Paul',plats:[20,-212],farg:0x00acc1,sak:'karta',saker:[[-48,-275]],be:'Kartan till slottet blåste bort. Kan du hämta den?',tack:'Nu vet vi vägen! Här är tvåhundra mynt.',lon:{mynt:200}}];
if(!st.q)st.q={};
let gar=false,aktiv=null,ga=0;
const vandrare=person(0xe53935,S,0,0,0);vandrare.scale.setScalar(1.2);vandrare.visible=false;
for(let i=0;i<60;i++){const x=-48+rnd(0,15),z=-6-rnd(0,24);P(cone(.25,.9),0xff7a00,x,.2,z).rotation.x=Math.PI;P(cone(.3,.6),0x3fae3f,x,.9,z)}
function sakModell(typ,x,z){const g=new THREE.Group();g.position.set(x,0,z);S.add(g);
 if(typ==='sork'){P(ball(.6),0x6d4c41,0,.5,0,g).scale.z=1.4;[-.2,.2].forEach(q=>P(ball(.1),0x111111,q,.8,.7,g))}
 else if(typ==='hjul')P(new THREE.TorusGeometry(.9,.4,8,18),0x17171c,0,1.2,0,g);
 else if(typ==='bär')P(ball(.7),0xd32f2f,0,.8,0,g);
 else if(typ==='ägg')P(ball(.55),0xffffff,0,.7,0,g).scale.y=1.3;
 else if(typ==='kompis')person(0x7e57c2,g,0,0,0);
 else if(typ==='mössa')P(cone(.7,1),0xff4081,0,.8,0,g);
 else if(typ==='nyckel')P(box(.3,1.8,.3),0xbbbbbb,0,1,0,g);
 else P(box(1.4,1,.15),0xf5deb3,0,1,0,g);
 const l=P(cyl(.12,9),glow({color:0x66ff99,transparent:true,opacity:.35,depthWrite:false}),0,5,0,g);l.castShadow=false;return g}
for(const q of UPPDRAG){const [x,z]=q.plats;q.fig=person(q.farg,S,x,0,z);q.fig.scale.setScalar(1.5);sign(q.id==='barn'?'Jacob':q.namn,3.4,.7,0,2.6,0,0,q.fig);
 q.utrop=new THREE.Group();q.utrop.position.set(x,5.6,z);S.add(q.utrop);const m=glow({color:0xffdd00});P(box(.4,1.2,.4),m,0,.5,0,q.utrop);P(ball(.28),m,0,-.6,0,q.utrop);
 q.d=st.q[q.id]||(st.q[q.id]={s:0,t:[]});q.ting=[];if(q.d.s===1)skapaSaker(q)}
// Charlie och fotbollen
const jacob=UPPDRAG.find(q=>q.id==='barn').fig,charlie=person(0x2962ff,S,-25,0,-118);charlie.scale.setScalar(1.5);sign('Charlie',3.4,.7,0,2.6,0,0,charlie);jacob.rotation.y=-1.2;charlie.rotation.y=1.2;
const fotboll=P(ball(.6),0xffffff,-27.5,.6,-118);for(let i=0;i<6;i++){const v=new THREE.Vector3(i<2?1:0,i>1&&i<4?1:0,i>3?1:0).multiplyScalar(i%2?-.52:.52);P(ball(.18),0x111111,v.x,v.y,v.z,fotboll)}
function skapaSaker(q){q.ting=q.saker.map(([x,z],i)=>{const g=sakModell(q.sak,x,z);g.visible=!q.d.t.includes(i);return g})}
const qruta=document.createElement('div');qruta.className='p';qruta.style.cssText='position:fixed;left:10px;top:150px;max-width:44%;font-size:14px';
const kliv=document.createElement('button');kliv.style.cssText='position:fixed;right:10px;bottom:90px';document.body.append(qruta,kliv);
function klivUr(){const p=van.position;if(fas2||klar||ruta.isConnected)return;if(!gar){if(p.z<-325||(p.z<-163&&p.z>-197)){tell('Här kan du inte kliva ur!',2);return}gar=true;ga=a;vandrare.position.set(p.x+3,0,p.z);vandrare.visible=true;if(arm)arm.parent.visible=false}
 else{if(vandrare.position.distanceTo(p)>=5){tell('Gå tillbaka till skåpbilen först.',2);return}gar=false;vandrare.visible=false;if(arm)arm.parent.visible=true}}
kliv.onclick=()=>{klivUr();kliv.blur()};addEventListener('keydown',e=>{if(e.key==='v'&&e.target.tagName!=='INPUT')klivUr()});
const pil=new THREE.Mesh(new THREE.ConeGeometry(.6,1.8,8),glow({color:0x66ff99}));pil.geometry.rotateX(Math.PI/2);S.add(pil);
function ge(q){for(const n in q.lon){if(n==='mynt')st.mynt+=q.lon[n];else if(n==='pontoner')st.pontoner=1;else st[n]=Math.min(5,st[n]+q.lon[n])}build();save()}
function byn(d,k,tid){const spel=!fas2&&!ruta.isConnected&&!klar;kliv.style.display=qruta.style.display=spel?'':'none';pil.visible=false;if(!spel)return;
 const sida=Math.sin(tid*2.2);fotboll.position.set(-27.5+sida*1.7,.6+Math.abs(Math.cos(tid*2.2))*1.4,-118);fotboll.rotation.z=-tid*4;
 const nara_bil=vandrare.position.distanceTo(van.position)<5;$('shop').style.display=inShop&&!gar?'block':'none';kliv.style.display=(gar?nara_bil:!inShop)?'':'none';
 kliv.textContent=gar?'🚐 Kliv in (V)':'🚶 Kliv ur (V)';const vem=gar?vandrare.position:van.position;
 if(gar){ga+=((down.ArrowLeft?1:0)-(down.ArrowRight?1:0))*d*2.6;const fart=((down.ArrowUp?1:0)-(down.ArrowDown?1:0))*9*d;
  vem.x=Math.max(-58,Math.min(58,vem.x-Math.sin(ga)*fart));vem.z=Math.max(-322,Math.min(13,vem.z-Math.cos(ga)*fart));if(vem.z<-163&&vem.z>-197)vem.z=vem.z>-180?-163:-197;
  for(const [x,z,r] of hinder){const dx=vem.x-x,dz=vem.z-z,l=Math.hypot(dx,dz);if(l<r&&l>0){vem.x=x+dx/l*r;vem.z=z+dz/l*r}}
  vem.y=fart?Math.abs(Math.sin(tid*11))*.25:0;vandrare.rotation.y=ga;
  k.position.set(vem.x+Math.sin(ga)*8,5.5,vem.z+Math.cos(ga)*8);k.lookAt(vem.x-Math.sin(ga)*3,1.5,vem.z-Math.cos(ga)*3)}
 for(const q of UPPDRAG){q.utrop.visible=q.d.s<2;q.utrop.position.y=5.6+Math.sin(tid*4)*.3;q.utrop.rotation.y=tid*2;
  const nara=gar&&Math.hypot(vem.x-q.plats[0],vem.z-q.plats[1])<4;
  if(nara&&!q.var){if(q.d.s===0){if(q.krav&&q.krav.some(i=>st.q[i].s<2))säg(q.namn,q.nej,1);else{q.d.s=1;aktiv=q;skapaSaker(q);säg(q.namn,q.be,1);save()}}
   else if(q.d.s===1){if(q.d.t.length===q.saker.length){q.d.s=2;ge(q);boom(q.fig.position,0xffd700);säg(q.namn,q.tack,1);if(aktiv===q)aktiv=null}else{aktiv=q;säg(q.namn,q.be,1)}}}
  q.var=nara;
  if(q.d.s===1)q.ting.forEach((g,i)=>{if(!g.visible)return;if(q.sak==='sork'){g.position.x=q.saker[i][0]+Math.sin(tid*2+i)*2.5;g.rotation.y=Math.cos(tid*2+i)>0?1.57:-1.57}
   if(vem.distanceTo(g.position)<(gar?2.2:3.5)){g.visible=false;q.d.t.push(i);save();boom(g.position,0x66ff99);aktiv=q;tell(q.d.t.length===q.saker.length?'Klart! Gå tillbaka till '+q.namn+'.':q.d.t.length+' av '+q.saker.length,4)}})}
 if(!aktiv||aktiv.d.s!==1)aktiv=UPPDRAG.find(q=>q.d.s===1)||null;
 let mal=null;if(aktiv){const i=aktiv.saker.findIndex((_,i)=>!aktiv.d.t.includes(i));mal=i<0?aktiv.plats:aktiv.saker[i]}
 else{const q=UPPDRAG.find(q=>q.d.s===0&&!(q.krav&&q.krav.some(i=>st.q[i].s<2)));if(q)mal=q.plats}
 if(mal){kg.fillStyle='#66ff99';kg.beginPath();kg.arc(58+mal[0]*.9,(13-mal[1])*.5+3,5,0,7);kg.fill()}
 qruta.textContent='📜 '+(aktiv?aktiv.namn+': '+aktiv.d.t.length+'/'+aktiv.saker.length:'Leta efter ett gult !')+'\n✅ '+UPPDRAG.filter(q=>q.d.s===2).length+'/'+UPPDRAG.length;qruta.style.whiteSpace='pre-line'}
// byggnader och berg: Ultimate Fantasy RTS (Quaternius)
const BD={"h1": [ASSET.A197, ASSET.A198, ASSET.A199], "h2": [ASSET.A200, ASSET.A201, ASSET.A202], "h3": [ASSET.A203, ASSET.A204, ASSET.A205], "h4": [ASSET.A206, ASSET.A207, ASSET.A208], "kvarn": [ASSET.A209, ASSET.A210, ASSET.A211], "gard": [ASSET.A212, ASSET.A213, ASSET.A214], "marknad": [ASSET.A215, ASSET.A216, ASSET.A217], "berg": [ASSET.A218, ASSET.A219, ASSET.A220], "berg2": [ASSET.A221, ASSET.A222, ASSET.A223], "borg": [ASSET.A224, ASSET.A225, ASSET.A226], "torn": [ASSET.A227, ASSET.A228, ASSET.A229], "brygga": [ASSET.A230, ASSET.A231, ASSET.A232]},byggGeo={};
for(const k in BD){const [p,c,i]=BD[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(avkoda(p,Float32Array),3));g.setAttribute('color',new THREE.BufferAttribute(avkoda(c,Uint8Array),3,true));g.setIndex(new THREE.BufferAttribute(avkoda(i,Uint32Array),1));const f=g.toNonIndexed();f.computeVertexNormals();f.computeBoundingBox();byggGeo[k]=f}
const byggMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,side:THREE.DoubleSide});
// hus('namn',x,z,bredd,vridning,höjd) — flytta saker här
function hus(k,x,z,bredd,rot=0,y=0,krock=true){const g=byggGeo[k],b=g.boundingBox,s=bredd/Math.max(b.max.x-b.min.x,b.max.z-b.min.z),o=new THREE.Mesh(g,byggMat),h=new THREE.Group();o.position.set(-(b.min.x+b.max.x)/2,-b.min.y,-(b.min.z+b.max.z)/2);o.castShadow=bredd<20;o.receiveShadow=true;h.add(o);h.scale.setScalar(s);h.rotation.y=rot;h.position.set(x,y,z);S.add(h);if(krock)hinder.push([x,z,bredd*.4])}
UPPDRAG.forEach((q,i)=>{const [x,z]=q.plats;hus(['h1','h2','h3','h4'][i%4],x+(x<0?-6:6),z-4,6)});
kvarn.visible=false;hus('kvarn',48,-35,9,0,0,false);
hus('h2',-46,-140,9);hus('gard',-52,-35,10);hus('marknad',14,-6,7);
hus('torn',-28,-60,4);hus('torn',30,-108,4);hus('torn',-26,-255,4);hus('torn',28,-312,5);
for(const x of [-18,0,18])hus('brygga',x,-161,6,0,0,false);
for(let z=0,i=0;z>-460;z-=42,i++)for(const q of [-1,1])hus(i%2?'berg':'berg2',q*(88+rnd(0,8)),z+rnd(-10,10),rnd(30,42),rnd(0,6),-1,false);
hus('borg',0,-462,44,0,8,false);
// solen: samma håll för solskivan, ljuset och skuggorna
const SOLX=.52,SOLZ=-.66;
sun.color.set(0xffe2b0);sun.intensity=1.3;S.traverse(o=>{if(o.isHemisphereLight)o.intensity=.62});
const solen=new THREE.Mesh(new THREE.SphereGeometry(7,24,16),glow({color:0xfff0b0,fog:false}));solen.material.emissiveIntensity=2;S.add(solen);
// mjuka markskuggor under träden, riktade bort från solen
const skuggMat=new THREE.MeshStandardMaterial({color:0,transparent:true,opacity:.3,depthWrite:false}),skuggGeo=new THREE.CircleGeometry(1,16);skuggGeo.rotateX(-Math.PI/2);
{const sett=new Set(),m=new THREE.Matrix4(),pos=new THREE.Vector3(),q=new THREE.Quaternion(),sk=new THREE.Vector3(),o=new THREE.Object3D(),lista=[];
 for(const im of natLista){im.getMatrixAt(0,m);const nyckel=m.elements.join();if(sett.has(nyckel))continue;sett.add(nyckel);
  for(let i=0;i<im.count;i++){im.getMatrixAt(i,m);m.decompose(pos,q,sk);im.geometry.computeBoundingBox();const bb=im.geometry.boundingBox,h=(bb.max.y-bb.min.y)*sk.y;if(h<3||pos.y>5)continue;
   o.position.set(pos.x-SOLX*h*.4,.06,pos.z-SOLZ*h*.4);o.rotation.y=Math.atan2(SOLX,SOLZ);o.scale.set(h*.22,1,h*.42);o.updateMatrix();lista.push(o.matrix.clone())}}
 const im=new THREE.InstancedMesh(skuggGeo,skuggMat,lista.length);lista.forEach((mm,i)=>im.setMatrixAt(i,mm));im.frustumCulled=false;S.add(im)}
function solsken(k){
 // namnskyltarna vrids alltid mot kameran
 for(const f of [...UPPDRAG.map(q=>q.fig),charlie,celine,...kok.map(q=>q.g)])for(const c of f.children)if(c.geometry&&c.geometry.type==='PlaneGeometry')c.rotation.y=Math.atan2(k.position.x-f.position.x,k.position.z-f.position.z)-f.rotation.y;
 const ute=k.position.x<150,b=S.background,ljust=b.r+b.g+b.b>.8;solen.visible=ute&&ljust;
 solen.position.set(k.position.x+SOLX*260,k.position.y+48,k.position.z+SOLZ*260);
 if(ute){const t=sun.target.position;sun.position.set(t.x+SOLX*34,t.y+32,t.z+SOLZ*34)}}
// familjen: Ultimate Animated Character Pack (Quaternius), komprimerade
const FD={"farmor": ASSET.A233, "farfar": ASSET.A234, "hanna": ASSET.A235, "martin": ASSET.A236, "koffe": ASSET.A237, "vide": ASSET.A238, "jacob": ASSET.A239, "charlie": ASSET.A240, "sara": ASSET.A241, "elsa": ASSET.A242},FIG={};
// tröjfärg i person() -> [figur, storlek]
const ROLLER={[0x8e44ad]:['farmor',1],[0x2e7d32]:['farfar',1],[0xd81b60]:['hanna',1],[0xffca28]:['jacob',.6],[0x16a085]:['martin',1.05],[0x1565c0]:['koffe',1],[0xff7043]:['jacob',.85],[0x2962ff]:['charlie',.85],[0x00acc1]:['sara',1],[0xe53935]:['vide',.75],[0xff6fae]:['elsa',.75],[0x7e57c2]:['charlie',.7],[0xf5f5f5]:['sara',1]};
for(const namn in FD)(async()=>{const bin=Uint8Array.from(atob(FD[namn]),c=>c.charCodeAt(0));
 const buf=await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 new THREE.GLTFLoader().parse(buf,'',g=>{g.scene.updateMatrixWorld(true);const lada=new THREE.Box3(),v=new THREE.Vector3();
  g.scene.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.frustumCulled=false;for(const m of [].concat(o.material)){if(!m.userData.ljus){m.userData.ljus=1;if(m.name==='Skin')m.color.setRGB(.75,.44,.28);m.color.convertLinearToSRGB();m.metalness=0}}
   const sw=o.geometry.attributes.skinWeight;if(sw&&sw.normalized){const f=new Float32Array(sw.count*4);for(let i=0;i<sw.count;i++)f.set([sw.getX(i)/255,sw.getY(i)/255,sw.getZ(i)/255,sw.getW(i)/255],i*4);o.geometry.setAttribute('skinWeight',new THREE.BufferAttribute(f,4))}
   const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){if(o.isSkinnedMesh){o.skeleton.update();o.boneTransform(i,v)}else v.fromBufferAttribute(p,i);lada.expandByPoint(v.applyMatrix4(o.matrixWorld))}});
  FIG[namn]={scen:g.scene,anim:g.animations,h:Math.max(.001,lada.max.y-lada.min.y),botten:lada.min.y}},e=>console.warn(e))})().catch(e=>console.warn(e));
function figurer(d,kam){const lista=window.FIGURER||[],v=new THREE.Vector3();
 for(let i=lista.length-1;i>=0;i--){const g=lista[i];if(!g.parent){lista.splice(i,1);continue}
  const [namn,stl]=ROLLER[g.userData.roll]||['vide',1],mod=FIG[namn];if(!mod)continue;
  let u=g.userData.mo;
  if(!u){const kopia=THREE.SkeletonUtils.clone(mod.scen),sk=2.3*stl/mod.h;for(const c of g.children)if(!c.geometry||c.geometry.type!=='PlaneGeometry')c.visible=false;kopia.scale.multiplyScalar(sk);kopia.position.y=-mod.botten*sk;kopia.rotation.y=Math.PI;g.add(kopia);
   const mx=new THREE.AnimationMixer(kopia),akt={};for(const a of mod.anim)akt[a.name]=mx.clipAction(a);u=g.userData.mo={mx,akt,nu:null,sist:g.position.clone()}}
  const gick=u.sist.distanceTo(g.position)>.02;u.sist.copy(g.position);
  const sitter=g.parent===trak,vill=sitter?'SitDown':g===vandrare&&gick?'Walk':fest>0||klar?'Victory':'Idle';
  if(u.nu!==vill&&u.akt[vill]){if(u.akt[u.nu])u.akt[u.nu].fadeOut(.2);const a=u.akt[vill].reset();if(sitter){a.setLoop(THREE.LoopOnce,1);a.clampWhenFinished=true}a.fadeIn(.2).play();u.nu=vill}
  if(g.getWorldPosition(v).distanceTo(kam.position)<70||sitter)u.mx.update(d)}}
// musik: Bergets Brand. Bossmusik = första 27 sekunderna.
const bossMus=new Audio(ASSET.A243),slutMus=new Audio(ASSET.A244),LANGD_SLUT=197;
bossMus.loop=true;bossMus.volume=.7;
// lås upp ljudet vid första trycket (behövs på vissa telefoner)
let upplast=false;const lasUpp=()=>{if(upplast)return;upplast=true;for(const a of [bossMus,slutMus]){a.muted=true;a.play().then(()=>{a.pause();a.currentTime=0;a.muted=false}).catch(()=>{a.muted=false;upplast=false})}};addEventListener('pointerdown',lasUpp);addEventListener('keydown',lasUpp);
function musik(){const p=van.position,kung=mon.find(m=>m.boss),vill=!klar&&!ruta.isConnected&&(fas2?ljusen<4:!!kung&&p.z<-325&&p.distanceTo(kung.g.position)<60);
 if(vill){if(bossMus.paused&&upplast&&!bossMus.muted)bossMus.play().catch(()=>{})}else if(!bossMus.paused&&!bossMus.muted){bossMus.pause();bossMus.currentTime=0}}
// eftertexter: lägg till fler namn här
const EFTERTEXT=[['SKÅPBILSVERKSTADEN'],['Ett spel av','Vide och pappa Victor'],['Vide','Vide'],['Berättare','Pappa Victor'],['Martin','Morbror Martin'],['Farfar','Farfar'],['Musik','Bergets Brand, skapad i Suno'],['3D-modeller','Quaternius'],['Programmering','Claude'],['Tack för att du spelade!','Elsa är räddad ❤️']];
function eftertexter(){bossMus.pause();setTimeout(()=>{slutMus.currentTime=25;slutMus.muted=false;slutMus.play().catch(()=>{})},1500);
 const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;background:rgba(5,8,20,.92);z-index:50;overflow:hidden;text-align:center';
 const l=document.createElement('div');l.style.cssText='position:absolute;left:0;right:0;top:0;white-space:pre-line';
 for(const [a,b] of EFTERTEXT){const e=document.createElement('p');e.style.margin='0 16px 44px';e.textContent=b?a+'\n'+b:a;e.style.fontSize=b?'20px':'30px';l.append(e)}
 const k=document.createElement('button');k.textContent='Hoppa över';k.style.cssText='position:absolute;right:12px;bottom:16px';k.onclick=()=>o.remove();o.append(l,k);document.body.append(o);
 const start=performance.now();(function rulla(){if(!o.isConnected)return;const f=(performance.now()-start)/1000/Math.max(30,LANGD_SLUT-25);l.style.transform='translateY('+(innerHeight*.9-f*(innerHeight*.9+l.offsetHeight))+'px)';if(f<1)requestAnimationFrame(rulla);else o.remove()})()}
// ===== FARBROR ROBINS GROTTA =====
const GX=-50,GZ=-80,sten2f=0x55534d;
 // En naturlig bergsgrotta: ojämna klippblock formar en hög bergsrygg och en mörk öppning.
 const grottSten=new THREE.MeshStandardMaterial({color:0x55534d,roughness:1,flatShading:true});
 const grottMork=new THREE.MeshStandardMaterial({color:0x171a1d,roughness:1,flatShading:true});
 P(cyl(8.8,.35),0x514d45,GX,0,GZ);
 // Bergssidor och grova klippväggar – inga raka tegelväggar eller plant tak.
 [[-8,3,0,3.8,5.5,8],[-7,6,-5,4.8,5.5,4],[-7,6,5,4.8,5.5,4],
  [0,5,-9.5,8,5,3.2],[0,5,9.5,8,5,3.2],
  [-2,10,-3,6,3.5,5],[1,11,3,6,3.5,5],[-5,10,4,4,3,4]].forEach(([x,y,z,sx,sy,sz])=>{
   const rock=P(new THREE.DodecahedronGeometry(1,1),grottSten,GX+x,y,GZ+z);
   rock.scale.set(sx,sy,sz);rock.rotation.set(rnd(-.2,.2),rnd(0,6.28),rnd(-.2,.2));
  });
 // Mörkt djup längst in, synligt genom grottöppningen.
 // Mörk bakvägg längst in i grottan. Ingen omslutande sfär som döljer Robin.
 P(box(.35,9,13),grottMork,GX-11,4.5,GZ);
 // Robin står strax innanför öppningen så han syns tydligt utifrån.

 // Öppningen hålls helt fri i mitten; stenarna står långt ut på sidorna.
 [[6,2,-10],[6,2,10],[3,7,-11],[3,7,11]].forEach(([x,y,z])=>{
   const rock=P(new THREE.DodecahedronGeometry(1,1),0x625e55,GX+x,y,GZ+z);
   rock.scale.set(2.4,3.2,2.2);rock.rotation.set(rnd(-.3,.3),rnd(0,6.28),rnd(-.3,.3));
  });
 // Ingen kollisionsvägg tvärs över grottöppningen.
 hinder.push([GX-8,GZ,4]);
 sign('ROBINS GROTTA',7,1.2,GX+8.5,5,GZ,Math.PI/2);
const gljus=new THREE.PointLight(0xffaa55,1.2,18);gljus.position.set(GX,6,GZ);S.add(gljus);
// Robin på alla fyra, i kalsonger
const robin=new THREE.Group();robin.position.set(GX+1.5,0,GZ);robin.scale.setScalar(1.4);S.add(robin);const hud=0xe8b08a;
P(cyl(.55,1.5),hud,0,1.25,0,robin).rotation.z=Math.PI/2;P(box(.75,1.15,1.2),0x1e5bd8,-.55,1.25,0,robin);for(let i=0;i<5;i++)P(ball(.09),0xffffff,-.75+i*.11,1.55+(i%2)*.2,.62,robin);
[[.6,.4],[.6,-.4],[-.6,.4],[-.6,-.4]].forEach(([x,z])=>P(cyl(.17,1.1),hud,x,.55,z,robin));
P(ball(.45),hud,1.25,1.65,0,robin);P(ball(.46),0x5a3a1a,1.18,1.82,0,robin).scale.y=.65;[-.17,.17].forEach(q=>P(ball(.08),0x111111,1.66,1.7,q,robin));
const hogtalare=P(box(1.2,1.8,1.2),0x222228,GX+1,.9,GZ-3.5);P(cyl(.4,.1),0x66ffee,GX+1.65,1.1,GZ-3.5).rotation.z=Math.PI/2;
// skeppet som sjunker
const skepp=new THREE.Group();skepp.position.set(20,0,-181);skepp.rotation.z=.22;skepp.rotation.y=.4;S.add(skepp);
P(box(9,2,3.5),0x1b1b22,0,.6,0,skepp);P(box(9.1,.4,3.6),0xc62828,0,.2,0,skepp);P(box(5,1.4,2.6),0xf5f5f5,-.5,2.3,0,skepp);[-2,0,2].forEach(x=>{P(cyl(.45,2),0xff8f00,x,4,0,skepp);P(cyl(.48,.4),0x111111,x,5,0,skepp)});
const celine=person(0xf5f5f5,S,22,2.2,-181);celine.scale.setScalar(1.4);sign('Celine',2.6,.6,0,2.7,0,0,celine);
// dammen och grävmaskinen
const damm=P(cyl(1,.15),0x1e88e5,-34,.06,-80);damm.visible=false;
const grav=new THREE.Group();grav.position.set(-25,0,-80);grav.visible=false;S.add(grav);
P(box(4.5,1,3),0x222222,0,.6,0,grav);P(box(3,1.8,2.6),0xffb300,.4,2,0,grav);P(box(1.4,1.2,1.5),0x8fd8ff,0,3.4,.4,grav);
const gravarm=new THREE.Group();gravarm.position.set(-1.2,2.2,-.7);grav.add(gravarm);P(box(5,.45,.45),0xffb300,-2.5,0,0,gravarm);P(box(1.2,1.3,1.5),0x444444,-5,-.6,0,gravarm);
let rsteg=st.robin||0,rtid=0,rrop=0,ton_i=0,ton_t=0,sagtDamm=false;
// egen påhittad ballad (inte den riktiga låten)
const BALLAD=[392,440,523,523,494,440,523,587,659,587,523,440,494,523,392,392];
function robinUpd(d,tid){if(fas2||klar||ruta.isConnected)return;const vem=gar?vandrare.position:van.position,till=Math.hypot(vem.x-GX-4,vem.z-GZ);
 kg.fillStyle='#c77dff';kg.beginPath();const mx=rsteg===1?20:GX,mz=rsteg===1?-181:GZ;kg.arc(58+mx*.9,(13-mz)*.5+3,4,0,7);kg.fill();
 rrop-=d;
 if(rsteg<2){celine.position.set(22,2.2+Math.sin(tid*2)*.15,-181);skepp.position.y=Math.sin(tid*1.3)*.25-.3}
 if(rsteg<3&&till<14&&rrop<0){rrop=14;ropT=Math.max(ropT,7);säg('Farbror Robin','Hey Google, play Titanic by Titanic!',.8);if(rsteg===0){rsteg=1;setTimeout(()=>tell('Uppdrag: Hämta Celine på det sjunkande skeppet och kör henne till Robin!',7),3500)}}
 if(rsteg===1&&Math.hypot(vem.x-20,vem.z+181)<9){rsteg=2;ropT=9;säg('Celine','Tack för att ni räddade mig! Kör mig till Robin.',1.5);boom(celine.position,0x66ccff)}
 if(rsteg===2){celine.position.set(vem.x+2.2,vem.y,vem.z+2.2);if(till<9){rsteg=3;st.robin=3;st.mynt+=300;save();rtid=0;ropT=30;tell('Celine börjar sjunga!',4)}}
 if(rsteg===3){rtid+=d;celine.position.set(GX+1.5,0,GZ+3);celine.rotation.y=-1.57;
  if(rtid<9){ton_t-=d;if(ton_t<0){ton_t=.55;const f=BALLAD[ton_i++%BALLAD.length];ton(f,.8,'sine',.16);ton(f*2.005,.7,'sine',.04);ton(f/2,.8,'triangle',.07)}}
  if(rtid>1.5&&rtid<16){robin.position.y=Math.abs(Math.sin(tid*7))*1.6;robin.rotation.y=rtid>9?0:Math.sin(tid*3)}else robin.position.y=0;
  if(rtid>9&&!sagtDamm){sagtDamm=true;säg('Farbror Robin','Det här var en så bra låt, så jag ska gräva mig en damm med grävmaskin!',.8)}
  if(rtid>14){grav.visible=damm.visible=true;gravarm.rotation.z=Math.sin(tid*2.5)*.35;const q=Math.min(9,(rtid-14)*.8);damm.scale.set(q+.1,1,q+.1);if(q<9&&Math.random()<.3)gnist(-31,1,-80,0x8b5a2b,6,7)}}}
if(rsteg===3){rtid=99;sagtDamm=true}else if(rsteg>0)rsteg=1;
let ko=[],sist='';function nästaRop(){if(!ko.length){const vanliga=['Full gas, Koffe!','Pang på dig!','Håll ut Elsa, vi kommer!','Rädda Elsa!','Full gas, Koffe!','Pang på dig!','Håll ut Elsa, vi kommer!','Rädda Elsa!'];const merSallsynta=[VIDE,'Nu räddar vi Elsa!','Vi är inte rädda!'];ko=[...vanliga,...merSallsynta].sort(()=>Math.random()-.5);if(ko[ko.length-1]===sist)ko.reverse()}return sist=ko.pop()}
// disco
let fest=0,takt=0,slag=0;
const kula=new THREE.Mesh(new THREE.IcosahedronGeometry(1.6,1),new THREE.MeshStandardMaterial({color:0xffffff,metalness:.8,roughness:.2,flatShading:true,emissive:0x555577}));const discoljus=new THREE.PointLight(0xff00ff,0,40);kula.visible=false;S.add(kula,discoljus);
function ton(f,l,typ,vol){try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.type=typ;o.frequency.value=f;g.gain.setValueAtTime(vol,ac.currentTime);g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+l);o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+l)}catch(e){}}
function startaFest(p){fest=5;takt=0;slag=0;kula.visible=true;kula.position.set(p.x,16,p.z-8);for(const m of mon){m.hatt=P(cone(.6,1.5),[0xff2d95,0x2de2ff,0xffe600][Math.floor(rnd(0,3))],0,3.3,0,m.g)}tell('🪩 PARTY! Alla monster dansar!',5)}
function festa(d,p){if(fest<=0)return;fest-=d;takt-=d;if(takt<0){takt=.21;const r=[82,82,98,82,110,82,123,110][slag%8];ton(r,.2,'sawtooth',.18);ton(r*1.5,.2,'square',.06);if(slag%2===0)smäll(.12,.5,250);if(slag%4===2)smäll(.15,.3,4000);slag++}
 kula.position.set(p.x,Math.max(p.y+7,kula.position.y-20*d),p.z-8);kula.rotation.y+=d*3;discoljus.position.copy(kula.position);discoljus.intensity=3;discoljus.color.setHSL(t*1.5%1,1,.55);
 if(fest<=0){kula.visible=false;discoljus.intensity=0;for(const m of mon){if(m.hatt){m.g.remove(m.hatt);m.hatt=null}}}}
build();van.position.set(0,0,9);
new THREE.GLTFLoader().load('assets/koffes_monsterskapbil.glb?v=8',g=>{
 importedVan=g.scene;
 build();
 van.position.set(0,0,9);
},undefined,e=>console.error('Kunde inte ladda 3D-bilen:',e));
// introfilm
const FILM=[
['En mörk kväll ringde telefonen. Elsa var försvunnen!',[14,14,30],[6,9,22],[-6,2,4]],
['Monsterkungen hade fångat henne i en bur, längst bort i Lavalandet.',[14,22,-407],[7,18,-420],[0,16,-423]],
['Då kom Koffes gula monsterskåpbil!',[9,4,3],[9,3,13],[0,1.8,9]],
['Martin tog fram stekpannan och började steka pannkakor.',[3,5,-35],[7,3,-42],[12,1.5,-46]],
['Vide klättrade upp på taket och ropade:',[5,6,0],[2,4.5,4],[0,3.3,9]]];
let film=-1,ft=0;
const INTRO=[new Audio(ASSET.A245),new Audio(ASSET.A246),new Audio(ASSET.A247),new Audio(ASSET.A248),new Audio(ASSET.A249)];
const LANGD=[10.1, 10.3, 8.4, 9.2, 8.7];
const ruta=document.createElement('div');ruta.style.cssText='position:fixed;left:10px;right:10px;bottom:20px;max-width:600px;margin:auto;text-align:center';ruta.className='p';document.body.append(ruta);
const txt=document.createElement('p'),kn=document.createElement('button'),skip=document.createElement('button');txt.textContent='🎬 Vide och monsterskåpbilen';kn.textContent='▶ Se filmen';skip.textContent='Hoppa till spelet';skip.style.marginLeft='8px';ruta.append(txt,kn,skip);
const dolj=x=>['hud','msg','pad'].forEach(id=>$(id).style.visibility=x?'hidden':'');dolj(true);
function berätta(x){const nr=film,q=REPLIKER[nr],a=INTRO[nr];txt.textContent=x;try{speechSynthesis.cancel()}catch(e){}
 a.onended=()=>{if(film!==nr||!q)return;txt.textContent=x+' – ”'+q[0]+'”';if(q[1]>0)prata(q[0],q[1]);else q[1]<0?spelaElsa():martin()};
 a.currentTime=0;a.play().catch(()=>a.onended())}
function slutFilm(){film=-1;[...INTRO,martinRost,videElsa].forEach(a=>a.pause());ruta.remove();dolj(false);try{speechSynthesis.cancel()}catch(e){}tell('Kör med pilarna, skjut med mellanslag. Rädda Elsa så snabbt du kan!',8)}
kn.onclick=()=>{kn.remove();film=0;ft=0;berätta(FILM[0][0])};skip.onclick=slutFilm;
let väntar=true;
tell('Kör ut med pilarna och skjut monster med mellanslag. Koffes verkstad ligger till vänster. Rädda Elsa så snabbt du kan!',9);
const clock=new THREE.Clock(),look=new THREE.Vector3(),cam=new THREE.Vector3();
(function loop(){requestAnimationFrame(loop);const d=Math.min(clock.getDelta(),.05);t+=d;cd-=d;if(fas2){del2(d);return}
 if(ruta.isConnected){if(film>=0){ft+=d;if(ft>LANGD[film]){ft=0;film++;if(film>=FILM.length)slutFilm();else berätta(FILM[film][0])}}
  const f=FILM[Math.max(0,film)];if(f){C.position.fromArray(f[1]).lerp(new THREE.Vector3().fromArray(f[2]),ft/LANGD[Math.max(0,film)]);C.lookAt(...f[3])}
  sun.position.set(C.position.x+10,30,C.position.z);sun.target.position.fromArray(f?f[3]:[0,0,0]);R.render(S,C);return}
 const p=van.position,go=gar?0:(down.ArrowUp||0)-(down.ArrowDown||0),turn=gar?0:(down.ArrowLeft||0)-(down.ArrowRight||0);if(gar)v=0;
 v+=(go*(9+st.motor*3)-v)*Math.min(1,d*(1+st.hjul*.8));a+=turn*d*(1.5+st.hjul*.25);
 const kant=p.z<-340?38:p.z<-324?23:58;if(p.z<-324&&p.z>-340&&Math.abs(p.x)>23&&Math.abs(p.x-Math.sin(a)*v*d)>23)p.z=-324;p.x=Math.max(-kant,Math.min(kant,p.x-Math.sin(a)*v*d));p.z=Math.max(-436,Math.min(13,p.z-Math.cos(a)*v*d));
 van.rotation.y=a;wheels.forEach(w=>w.rotation.x-=v*d);
 if(!st.pontoner&&p.z<-164){p.z=-164;v=0;if(!vidVatten){vidVatten=true;ropT=Math.max(ropT,9);tell('Vide: Vi måste köpa pontoner! (700 mynt i verkstaden)',5);try{speechSynthesis.cancel();pontonRost.currentTime=0;pontonRost.play().catch(()=>{})}catch(e){}}}
 if(p.z>-155)vidVatten=false;
 const iVatten=p.z<-165&&p.z>-195;p.y=iVatten?-.2+Math.sin(t*3)*.15:H(p.z);berg(d,p);van.rotation.order='YXZ';van.rotation.x=p.z<-330&&p.z>-340?.95*Math.cos(a):0;if(prop)prop.rotation.z+=d*(iVatten?25:3);vagor.forEach((w,k)=>w.position.x+=Math.sin(t*1.5+k)*d);
 if(down[' ']&&cd<=0&&!gar)fire();
 if(go||turn||down[' '])started=true;
 if(klar){v=0;elsa.position.y=Math.abs(Math.sin(t*6))*.5}else if(started)st.tid+=d;
 ropT-=d;if(started&&!klar&&ropT<0){ropa(nästaRop());ropT=rnd(45,60)}
 for(const k of kok){k.k.position.y=1.2+Math.abs(Math.sin(t*4))*.9;k.k.rotation.x=t*8;k.cool-=d;const nara=p.distanceTo(k.g.position)<14;if(nara&&!k.hort){martin();ropT=Math.max(ropT,8);tell('Martin: Man vet aldrig när man behöver några shyssta pannkakor!')}k.hort=nara;if(k.cool<0&&p.distanceTo(k.g.position)<5){k.cool=20;const fore=hp;hp=Math.min(maxHp()+20,hp+20);tell('Martin: Varsågod, en pannkaka! Plus 20 liv!');if(hp>fore){ropT=Math.max(ropT,10);tacka()}}}
 if(!klar&&!mon.some(m=>m.boss)&&p.distanceTo(bur.position)<5)vinn();
 const home=Math.hypot(p.x+12,p.z-2)<5.5;
 traktor(d,p);festa(d,p);if(hp>30)varnad=false;else if(!varnad&&hp>0&&!klar){varnad=true;ropT=Math.max(ropT,9);tell('Vide: Vi måste åka tillbaka och laga skåpbilen!',6);try{speechSynthesis.cancel();lagaRost.currentTime=0;lagaRost.play().catch(()=>{})}catch(e){}}const kung=mon.find(m=>m.boss);if(kung&&!kung.sagt&&p.distanceTo(kung.g.position)<28){kung.sagt=1;ropT=9;säg('Monsterkungen','Vem vågar komma in i mitt land?',.1,.8);prata('Hjälp mig, Vide!',1.9);setTimeout(()=>ropa('Vi är inte rädda!'),5000)}
 if(home!==inShop){inShop=home;$('shop').style.display=home?'block':'none';if(home){hp=maxHp();shop();save()}}
 for(const m of mon){const q=m.g.position,dx=p.x-q.x,dz=p.z-q.z,l=Math.hypot(dx,dz);m.cool-=d;if(gar)continue;if(fest>0){q.y=H(q.z)+Math.abs(Math.sin(t*9+q.x))*1.2;m.g.rotation.y+=d*6;m.g.rotation.z=Math.sin(t*9)*.25;continue}m.g.rotation.z=0;
  if(m.boss){q.z=Math.max(-420,Math.min(-342,q.z));q.x=Math.max(-32,Math.min(32,q.x))}q.y=H(q.z)+Math.abs(Math.sin(t*4+q.x))*.5;
  if(l<22&&!home&&p.z<0){const sp=(3+m.i*1.2)*d;if(l>2){q.x+=dx/l*sp;q.z+=dz/l*sp}m.g.rotation.y=Math.atan2(dx,dz)}
  if(!klar&&l<(m.boss?5:2.6)&&m.cool<=0){m.cool=1;hp-=m.boss?45:Z[m.i].dmg;v=-v*.5;(()=>{tell('Vide: Aj, monstren biter!',2);if(ajRost.paused&&lagaRost.paused){ropT=Math.max(ropT,4);try{speechSynthesis.cancel();ajRost.currentTime=0;ajRost.play().catch(()=>{})}catch(e){}}})()}}
 for(let k=shots.length-1;k>=0;k--){const s=shots[k];s.l-=d;s.p.position.addScaledVector(s.d,40*d);
  const j=mon.findIndex(m=>Math.hypot(s.p.position.x-m.g.position.x,s.p.position.z-m.g.position.z)<1.4*m.g.scale.x);
  if(j>=0){const m=mon[j];gnist(s.p.position.x,s.p.position.y,s.p.position.z,0xffee88,18,11);m.hp-=Math.pow(2.3,st.vapen-1);s.l=0;m.g.children[0].scale.setScalar(1.25);setTimeout(()=>m.g.children[0].scale.setScalar(1),80);
   if(m.boss&&!kastat&&m.hp>0&&m.hp<=m.max/2)kasta();if(m.boss)tell('Monsterkungen: '+Math.max(0,Math.ceil(m.hp/m.max*100))+' %',2);
   if(m.boss&&m.hp<=0){startaDel2()}else if(m.hp<=0){S.remove(m.g);mon.splice(j,1);smäll(.6,.8,700);boom(m.g.position,Z[m.i].m);const pay=m.boss?3000:Z[m.i].pay;
    for(let c=0;c<6;c++){const o=P(cyl(.35,.1),0xffd700,m.g.position.x+rnd(-1,1),m.g.position.y+1,m.g.position.z+rnd(-1,1));o.rotation.x=1.57;coins.push({o,val:pay/6})}
    if(m.boss){ropa('Rädda Elsa!');ropT=10;tell('Monsterkungen är besegrad! Kör fram till buren och rädda Elsa!',20)}else{setTimeout(()=>spawn(m.i),9000);if(ropT<8){ropa(nästaRop());ropT=12}}}}
  if(s.l<=0){S.remove(s.p);shots.splice(k,1)}}
 for(let k=coins.length-1;k>=0;k--){const c=coins[k],q=c.o.position,to=p.clone().setY(p.y+1).sub(q),l=to.length();c.o.rotation.z+=d*5;
  if(l<7)q.addScaledVector(to.normalize(),25*d);if(l<2){st.mynt+=c.val;S.remove(c.o);coins.splice(k,1);save()}}
 if(hp<=0){hp=maxHp();p.set(0,0,9);a=v=0;st.mynt=0;save();tell('Skåpbilen gick sönder och bärgades hem. Alla mynt är borta!',7)}
 cam.set(p.x+Math.sin(a)*11,8+p.y,p.z+Math.cos(a)*11);C.position.lerp(cam,Math.min(1,d*4));look.set(p.x-Math.sin(a)*6,1+p.y,p.z-Math.cos(a)*6);C.lookAt(look);
 sun.position.set(p.x+15,30,p.z+10);sun.target.position.copy(p);
 $('hud').innerHTML='<span class="coin-icon" aria-hidden="true"></span> '+Math.round(st.mynt)+'\n❤️ '+Math.max(0,Math.ceil(hp))+' / '+maxHp()+'\n📍 '+Z[zAt(p.z)].n+'\n⏱️ '+tidTxt(st.tid);
 msgT-=d;$('msg').style.display=msgT>0?'block':'none';
 R.render(S,C)})();
