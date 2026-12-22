// Cảnh 3D tòa nhà (WebGL, three.js). Nguồn của dist/scene3d.js, đóng gói bằng: npm run build:scene
// - Thẻ tòa nhà (bước 2): mô hình dựng dần lên, xoay khi rê chuột, có nút xem ảnh thật.
// - Khám phá tòa nhà (bước 3): sáng / hoàng hôn / đêm, xe, thuyền, bấm tầng để kéo mặt bằng ra.
// Trình duyệt không có WebGL thì dùng lại cảnh canvas 2D cũ (scene.js).
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>1-Math.pow(1-t,3);
const rng=seed=>()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};

const MODES={
  day:{label:'Ban ngày',top:'#6fa9d6',hor:'#e6eff4',sun:'#fff1da',sunI:3.1,hemi:1.35,ground:'#8d9a93',lit:0,env:.85,pos:[-260,420,330],exp:1},
  dusk:{label:'Hoàng hôn',top:'#41588c',hor:'#f5bd92',sun:'#ff9f5c',sunI:2.9,hemi:.55,ground:'#7a6a70',lit:.85,env:.7,pos:[-430,150,260],exp:1.02},
  night:{label:'Ban đêm',top:'#081427',hor:'#2b4068',sun:'#9dbaf0',sunI:.75,hemi:.42,ground:'#26344d',lit:1.5,env:.3,pos:[240,380,260],exp:1.1}
};

// ---------- Kiểu dáng riêng của từng tòa (minh họa) ----------
const STYLE={
  hallmark:{glass:['#2f5876','#3f6d8c','#527f9b'],slab:'#c9d2d6',fins:'corner',crown:'frame',ctx:'river-left',seed:11},
  mett:{glass:['#4a7f8e','#5d95a0','#78abb1'],slab:'#f2f1ea',slabOut:2.6,round:26,crown:'garden',ctx:'river-left',seed:29},
  deutsches:{glass:['#50627a','#60758d','#788da2'],slab:'#d8d4c8',fins:'dense',crown:'slope',ctx:'boulevard',seed:47},
  bitexco:{glass:['#3f6f92','#5385a6','#6d9cb9'],slab:'#dbe4e8',taper:true,round:44,crown:'none',helipad:52,ctx:'river-front',seed:131},
  nexus:{glass:['#3a6480','#4b7a92','#6793a6'],slab:'#dfe5e6',stack:true,round:8,crown:'garden',ctx:'river-front',seed:83}
};

// Tòa nhà chưa có kiểu riêng: chọn dáng theo id, ổn định giữa các lần mở
const GLASS=[['#2f5876','#3f6d8c','#527f9b'],['#4a7f8e','#5d95a0','#78abb1'],['#50627a','#60758d','#788da2'],['#3d6f6a','#4f847d','#6a9c93'],['#5a6a78','#6d7e8b','#8595a0'],['#2c4f7c','#3b6496','#5480ac']];
const FORMS=[{fins:'corner',crown:'frame'},{slabOut:2.4,round:22,crown:'garden'},{fins:'dense',crown:'slope'},{stack:true,round:8,crown:'garden'},{round:34,crown:'frame'},{fins:'dense',crown:'frame'},{slabOut:1.8,crown:'garden'},{round:12,crown:'slope'}];
function styleOf(b){if(STYLE[b.id])return STYLE[b.id];const n=BUILDINGS.indexOf(b);return {glass:GLASS[(n*5+1)%GLASS.length],slab:['#c9d2d6','#f2f1ea','#d8d4c8','#dfe5e6'][n%4],...FORMS[n%FORMS.length],ctx:b.ctx||'city',seed:101+n*17}}

function rect(w,d,c=0,ox=0,oz=0,seg=1){ // mặt bằng chữ nhật, góc vát (seg=1) hoặc bo tròn (seg>1)
  const pts=[],a=w/2,b=d/2;
  if(!c)return [[-a+ox,-b+oz],[a+ox,-b+oz],[a+ox,b+oz],[-a+ox,b+oz]];
  [[a-c,-b+c,-90],[a-c,b-c,0],[-a+c,b-c,90],[-a+c,-b+c,180]].forEach(([x,z,s])=>{for(let i=0;i<=seg;i++){const t=(s+90*i/seg)*Math.PI/180;pts.push([x+Math.cos(t)*c+ox,z+Math.sin(t)*c+oz])}});
  return pts;
}
function prism(fp,y,h,{u0=0,bay=7,v0=0,v1=1,cols=32,cap=true}={}){
  const pos=[],nor=[],uv=[],idx=[];let run=0;
  fp.forEach((a,i)=>{const b=fp[(i+1)%fp.length],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<1e-4)return;
    const n=[dz/len,0,-dx/len],k=pos.length/3,ua=u0+run/bay/cols;run+=len;const ub=u0+run/bay/cols;
    pos.push(a[0],y,a[1],b[0],y,b[1],b[0],y+h,b[1],a[0],y+h,a[1]);for(let j=0;j<4;j++)nor.push(...n);
    uv.push(ua,v0,ub,v0,ub,v1,ua,v1);idx.push(k,k+2,k+1,k,k+3,k+2)});
  if(cap){const k=pos.length/3;THREE.ShapeUtils.triangulateShape(fp.map(p=>new THREE.Vector2(p[0],p[1])),[]).forEach(([p,q,r])=>{
      const A=fp[p],B=fp[q],C=fp[r],up=((B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]))<0;idx.push(k+p,k+(up?q:r),k+(up?r:q))});
    fp.forEach(p=>{pos.push(p[0],y+h,p[1]);nor.push(0,1,0);uv.push(.002,v0+.002)})}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);return g;
}
function boxGeo(x,y,z,w,h,d){return prism([[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]],y,h)}

function facade(colors,seed,city){ // 32 ô × 8 tầng: màu kính và cửa sổ sáng đèn
  const C=32,Rw=8,S=32,mk=()=>{const c=document.createElement('canvas');c.width=C*S;c.height=Rw*S;return c};
  const a=mk(),b=mk(),x=a.getContext('2d'),e=b.getContext('2d'),r=rng(seed);e.fillStyle='#000';e.fillRect(0,0,b.width,b.height);
  for(let j=0;j<Rw;j++){let on=false;for(let i=0;i<C;i++){
    const X=i*S,Y=j*S;x.fillStyle=colors[Math.floor(r()*colors.length)];x.fillRect(X,Y,S,S);
    if(city){x.fillStyle='#dfe5e8';x.fillRect(X,Y,S,11);x.fillRect(X,Y,7,S)}
    else{const g=x.createLinearGradient(X,Y,X,Y+S);g.addColorStop(0,'#ffffff26');g.addColorStop(1,'#00000022');x.fillStyle=g;x.fillRect(X,Y,S,S);x.fillStyle='#0d1f2e55';x.fillRect(X,Y+S-6,S,6);x.fillStyle='#dfe8ec99';x.fillRect(X,Y,2,S)}
    if(r()<.45)on=r()<(city?.34:.56);
    if(on){e.fillStyle=['#ffd9a0','#ffe6bf','#ffcf8a','#e9f0ff'][Math.floor(r()*4)];e.globalAlpha=.55+r()*.45;e.fillRect(X+(city?8:3),Y+(city?12:4),S-(city?9:5),S-(city?13:11));e.globalAlpha=1}
  }}
  return [a,b].map(c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t});
}
function skyMat(){return new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new THREE.Color()},hor:{value:new THREE.Color()}},
  vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 top;uniform vec3 hor;varying vec3 p;void main(){float h=normalize(p).y;gl_FragColor=vec4(mix(hor,top,smoothstep(0.,.55,h)),1.);\n#include <colorspace_fragment>\n}'})}

const envCache=new WeakMap();
function envFor(renderer,mode){
  let m=envCache.get(renderer);if(!m)envCache.set(renderer,m={});if(m[mode])return m[mode];
  const s=new THREE.Scene(),k=skyMat();k.uniforms.top.value.set(MODES[mode].top);k.uniforms.hor.value.set(MODES[mode].hor);s.add(new THREE.Mesh(new THREE.SphereGeometry(50,24,16),k));
  const low=new THREE.Mesh(new THREE.CircleGeometry(49,24),new THREE.MeshBasicMaterial({color:MODES[mode].ground}));low.rotation.x=-Math.PI/2;low.position.y=-3;s.add(low);
  const p=new THREE.PMREMGenerator(renderer);m[mode]=p.fromScene(s,.02).texture;p.dispose();return m[mode];
}

class World{
  constructor(renderer,b){
    this.r=renderer;this.b=b;const st=this.st=styleOf(b),cfg=b.model;
    this.scene=new THREE.Scene();this.scene.fog=new THREE.Fog('#fff',900,2100);this.mode='day';this.v=null;this.rand=rng(st.seed);
    this.sky=new THREE.Mesh(new THREE.SphereGeometry(2600,32,20),skyMat());this.scene.add(this.sky);
    this.sun=new THREE.DirectionalLight('#fff',3);this.sun.castShadow=true;this.sun.shadow.mapSize.set(2048,2048);Object.assign(this.sun.shadow.camera,{left:-330,right:330,top:360,bottom:-230,near:50,far:1100});this.sun.shadow.bias=-.0006;this.sun.shadow.normalBias=1.2;
    this.hemi=new THREE.HemisphereLight('#fff','#889',1);this.scene.add(this.sun,this.sun.target,this.hemi);
    this.lit=[];this.moving=[];this.floors=new Map();
    this.base=cfg.podium+3;this.fh=cfg.height/(b.levels-4);this.top=this.base+cfg.height;
    this.tower();this.city();this.traffic();this.drawer=new THREE.Group();this.drawer.visible=false;this.scene.add(this.drawer);
    this.setMode('day',true);
  }
  mat(o){return new THREE.MeshStandardMaterial({roughness:.8,metalness:0,envMapIntensity:o.metalness?1:.35,...o})}
  add(geo,mat,{cast=true,recv=true}={}){const m=new THREE.Mesh(geo,mat);m.castShadow=cast;m.receiveShadow=recv;this.scene.add(m);return m}
  plan(f){ // mặt bằng theo tầng
    const {width:w,depth:d,chamfer}=this.b.model,st=this.st;
    if(st.stack){const n=this.b.levels-4,k=Math.floor((f-5)/n*3),gap=this.isGap(f);const o=[[0,0],[9,-5],[-7,4]][k];return rect(w-(gap?22:0)-k*4,d-(gap?18:0)-k*2,st.round,o[0],o[1],5)}
    if(st.taper){const t=(f-5)/(this.b.levels-5),k=(t<.35?.86+.14*Math.sin(t/.35*Math.PI/2):1-Math.pow((t-.35)/.65,2.1)*.62);return rect(w*k,d*k*1.15,Math.min(w*k,d*k*1.15)*.46,0,0,9)}
    return rect(w,d,st.round||chamfer,0,0,st.round?7:1);
  }
  isGap(f){if(!this.st.stack)return false;const n=this.b.levels-4,k=x=>Math.floor((x-5)/n*3);return f>5&&k(f)!==k(f-1)}
  tower(){
    const {b,st,fh}=this,cfg=b.model,[map,em]=facade(st.glass,st.seed);
    this.glass=this.mat({map,emissiveMap:em,emissive:'#fff',emissiveIntensity:0,roughness:.16,metalness:.55});this.lit.push([this.glass,1]);
    this.hot=this.glass.clone();this.hot.color.set('#cfe3ff');this.hot.emissiveMap=null;this.hot.emissive.set('#2f74e0');this.hot.emissiveIntensity=.28;
    this.on=this.glass.clone();this.on.emissiveMap=null;this.on.emissive.set('#2368d8');this.on.emissiveIntensity=.85;
    const white=this.mat({color:st.slab,roughness:.6}),slabs=[],green=[];
    for(let f=5;f<=b.levels;f++){
      const y=this.base+(f-5)*fh,row=(f*5)%8,fp=this.plan(f),m=this.add(prism(fp,y,fh,{u0:(f*7%32)/32,v0:row/8+.002,v1:(row+1)/8-.002,cap:f===b.levels||st.stack||st.taper}),this.glass);
      m.userData.floor=f;this.floors.set(f,m);
      const out=st.slabOut||.7,cx=fp.reduce((s,p)=>s+p[0],0)/fp.length,cz=fp.reduce((s,p)=>s+p[1],0)/fp.length,e=p=>[p[0]+Math.sign(p[0]-cx)*out,p[1]+Math.sign(p[1]-cz)*out];
      slabs.push(prism(fp.map(e),y-.5,st.slabOut?1.5:.9));
      if(this.isGap(f)){const w=cfg.width-6,d=cfg.depth-6;for(let i=0;i<26;i++){const t=i/26*4,s=t%1-.5,k=Math.floor(t),x=k%2?(k===1?1:-1)*(w/2-3):s*(w-8),z=k%2?s*(d-8):(k===0?-1:1)*(d/2-3);green.push([x,y+1,z,2.6+this.rand()*1.4])}}
    }
    // Khối đế
    const pod=rect(cfg.width+38,cfg.depth+28,st.round?14:8,0,0,st.round?5:1);
    for(let i=0;i<4;i++){this.add(prism(pod,2+i*(cfg.podium/4),cfg.podium/4,{u0:i*.13,bay:9,v0:i/8+.002,v1:(i+1)/8-.002}),this.glass);slabs.push(prism(pod.map(p=>[p[0]*1.008,p[1]*1.01]),2+i*(cfg.podium/4)-.4,1))}
    slabs.push(prism(pod.map(p=>[p[0]*1.012,p[1]*1.015]),cfg.podium+1.6,1.6));
    slabs.push(boxGeo(0,11,cfg.depth/2+21,54,1.2,18));for(const x of [-23,23])slabs.push(boxGeo(x,0,cfg.depth/2+28,1.3,11,1.3));
    for(let i=0;i<18;i++)green.push([(i/17-.5)*(cfg.width+24),cfg.podium+4,cfg.depth/2+9,2.8+this.rand()*1.3]);
    // Lam đứng
    const fp=this.plan(b.levels);
    if(st.fins==='corner')fp.forEach(([x,z])=>slabs.push(boxGeo(x,this.base,z,1.5,cfg.height+7,1.5)));
    if(st.fins==='dense'){const w=cfg.width/2,d=cfg.depth/2;for(let x=-w;x<=w+.1;x+=cfg.width/14)for(const z of [-d-1,d+1])slabs.push(boxGeo(x,this.base,z,.9,cfg.height,2.2));for(let z=-d;z<=d+.1;z+=cfg.depth/11)for(const x of [-w-1,w+1])slabs.push(boxGeo(x,this.base,z,2.2,cfg.height,.9))}
    if(st.helipad){const y=this.base+(st.helipad-5)*fh,c=[];for(let i=0;i<32;i++){const a=i/32*Math.PI*2;c.push([cfg.width*.5+16+Math.cos(a)*27,-Math.sin(a)*-27])}slabs.push(prism(c,y,2.4),boxGeo(cfg.width*.32,y-3,0,cfg.width*.5,3,16))}
    // Mái
    const T=this.top;slabs.push(prism(fp,T,1.4));
    if(st.crown==='frame'){for(const y of [T+6,T+1.4])slabs.push(prism(fp.map(p=>[p[0]*1.01,p[1]*1.01]),y,y>T+3?1.2:.3,{cap:false}));this.add(prism(fp.map(p=>[p[0]*.72,p[1]*.7]),T+1,8,{v0:0,v1:.125}),this.glass)}
    if(st.crown==='slope'){const w=cfg.width/2-4,d=cfg.depth/2-4,g=prism([[-w,-d],[w,-d],[w,d],[-w,d]],T+1,16,{v0:0,v1:.25}),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>T+5)p.setY(i,T+4+(p.getX(i)+w)/(2*w)*15);g.computeVertexNormals();this.add(g,this.glass)}
    if(st.crown==='garden'){this.add(prism(fp.map(p=>[p[0]*.42,p[1]*.45]),T+1,9,{v0:0,v1:.125}),this.glass);for(let i=0;i<34;i++){const a=i/34*Math.PI*2;green.push([Math.cos(a)*cfg.width*.4,T+3,Math.sin(a)*cfg.depth*.4,2.8+this.rand()*2])}}
    this.add(mergeGeometries(slabs),white);
    const gm=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),this.mat({color:'#5f8f5f',flatShading:true}),green.length),M=new THREE.Matrix4();green.forEach(([x,y,z,s],i)=>gm.setMatrixAt(i,M.makeScale(s,s,s).setPosition(x,y,z)));gm.castShadow=true;this.scene.add(gm);
  }
  city(){
    const st=this.st,r=this.rand,ctx=st.ctx;
    const ground=this.add(new THREE.CircleGeometry(2400,48),this.mat({color:'#bcc8c0',roughness:1}),{cast:false});ground.rotation.x=-Math.PI/2;ground.position.y=-1.4;
    const flat=(x,z,w,d,c,y)=>{const m=this.add(new THREE.PlaneGeometry(w,d),this.mat({color:c,roughness:.95}),{cast:false});m.rotation.x=-Math.PI/2;m.position.set(x,y,z);return m};
    this.add(boxGeo(0,-1,0,214,3,176),this.mat({color:'#dfe2dc'}));
    flat(0,132,4000,38,'#5f6c75',-.9);flat(146,0,38,4000,'#5f6c75',-.85);flat(0,109.5,4000,5,'#cfd5d2',-.8);flat(122,0,5,4000,'#cfd5d2',-.8);
    const dash=[];for(let x=-900;x<900;x+=24)dash.push(boxGeo(x,-.8,132,10,.12,.9));for(let z=-900;z<900;z+=24)dash.push(boxGeo(146,-.75,z,.9,.12,10));this.add(mergeGeometries(dash),this.mat({color:'#f2f3ee'}),{cast:false});
    // Sông
    this.wet=null;
    if(ctx.startsWith('river')){
      const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#8080ff';g.fillRect(0,0,256,256);
      for(let i=0;i<520;i++){const x=r()*256,y=r()*256,w=8+r()*26;g.fillStyle=r()<.5?'rgba(128,165,235,.35)':'rgba(128,92,235,.35)';for(const ox of [0,-256]){g.beginPath();g.ellipse(x+ox,y,w,1.6,0,0,7);g.fill()}}
      const n=new THREE.CanvasTexture(c);n.wrapS=n.wrapT=THREE.RepeatWrapping;n.repeat.set(ctx==='river-left'?10:26,ctx==='river-left'?40:9);this.wet=n;
      const wm=this.mat({color:'#3f7f9c',roughness:.18,metalness:.25,normalMap:n,normalScale:new THREE.Vector2(.55,.55)});
      const w=this.add(ctx==='river-left'?new THREE.PlaneGeometry(430,4200):new THREE.PlaneGeometry(4200,400),wm,{cast:false});w.rotation.x=-Math.PI/2;w.position.set(ctx==='river-left'?-465:0,-.6,ctx==='river-left'?0:392);
      this.add(ctx==='river-left'?boxGeo(-248,-1.2,0,5,2.6,4200):boxGeo(0,-1.2,190,4200,2.6,5),this.mat({color:'#e3e3db'}));
      for(let i=0;i<3;i++)this.boat(i);
    }else if(ctx==='boulevard')flat(0,215,1600,120,'#7fa277',-1);
    // Khối nhà xung quanh
    const [map,em]=facade(['#a9bac4','#b7c5cd','#9db0bc'],st.seed+5,true),cm=this.mat({map,emissiveMap:em,emissive:'#fff',emissiveIntensity:0,roughness:.75});this.lit.push([cm,.75]);const g=[];
    const blocked=(x,z,s)=>{if(Math.abs(z-132)<30+s||Math.abs(x-146)<30+s)return true;if(Math.abs(x)<125+s&&Math.abs(z)<105+s)return true;if(ctx==='river-left'&&x<-225+s&&x>-700-s)return true;if(ctx==='river-front'&&z>150)return z<610+s;if(ctx==='boulevard'&&z>150&&z<285+s)return true;return z>150&&z<420&&x>-240&&x<250};
    for(let gx=-1050;gx<=1050;gx+=62)for(let gz=-1050;gz<=900;gz+=62){const w=34+r()*18,d=34+r()*18,x=gx+r()*8,z=gz+r()*8,dist=Math.hypot(x,z);if(blocked(x,z,28)||r()<.14)continue;const h=dist<330?18+r()*52:24+Math.pow(r(),2.6)*(dist>520?190:120),v=Math.max(1,Math.round(h/8));g.push(prism([[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]],-1,h,{bay:8,u0:r(),v0:0,v1:v/8}))}
    this.add(mergeGeometries(g),cm);
    // Cây
    const T=[];for(let x=-600;x<600;x+=26){T.push([x,106,6.4]);if(ctx!=='river-front')T.push([x+12,162,6.8]);else T.push([x+12,172,6.2])}for(let z=-600;z<95;z+=28)T.push([118,z,6]);for(let z=-70;z<80;z+=24)T.push([-104,z,5.6]);if(ctx==='river-left')for(let z=-600;z<600;z+=24)T.push([-238,z,6.4]);if(ctx==='boulevard')for(let i=0;i<120;i++)T.push([-500+r()*1000,172+r()*88,6+r()*4]);
    const N=T.length,M=new THREE.Matrix4(),leaf=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),this.mat({color:'#fff',flatShading:true}),N),trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.6,.9,8,5),this.mat({color:'#7d6b58'}),N),col=new THREE.Color();
    T.forEach(([x,z,s],i)=>{const k=s*(.82+r()*.36);leaf.setMatrixAt(i,M.makeScale(k,k*1.15,k).setPosition(x,8+k*.7,z));leaf.setColorAt(i,col.set(['#6b9a63','#5c8c5b','#7ea86b','#4f7d56'][Math.floor(r()*4)]));trunk.setMatrixAt(i,M.makeScale(1,1,1).setPosition(x,3,z))});leaf.castShadow=true;this.scene.add(leaf,trunk);
  }
  boat(i){
    const g=new THREE.Group(),hull=new THREE.Mesh(prism([[-13,-4],[9,-4],[16,0],[9,4],[-13,4]],0,3.4),this.mat({color:'#f4f2ea'})),cab=new THREE.Mesh(boxGeo(-3,3.4,0,15,3.6,5.4),this.mat({color:'#2f5f7d',emissive:'#ffd79a',emissiveIntensity:0}));this.lit.push([cab.material,.8]);g.add(hull,cab);this.scene.add(g);
    const left=this.st.ctx==='river-left',off=[-330,-430,-560][i],dir=i%2?-1:1,sp=(9+i*3)*dir;g.rotation.y=left?-Math.PI/2*dir:(dir>0?0:Math.PI);
    this.moving.push(t=>{const s=((i*420+t*sp)%1400+1400)%1400-700;left?g.position.set(off,-.4+Math.sin(t*1.3+i)*.3,s):g.position.set(s,-.4+Math.sin(t*1.3+i)*.3,[260,350,460][i])});
  }
  traffic(){
    const n=26,r=this.rand,body=new THREE.InstancedMesh(mergeGeometries([boxGeo(0,.7,0,11,2.6,5),boxGeo(-.6,3.3,0,6.4,2,4.3)]),this.mat({color:'#fff',roughness:.35,metalness:.2}),n);
    const lm=new THREE.MeshBasicMaterial({color:'#ffe9b8',transparent:true,opacity:0}),rm=new THREE.MeshBasicMaterial({color:'#ff4a3a',transparent:true,opacity:0});this.lamps=[lm,rm];
    const head=new THREE.InstancedMesh(boxGeo(5.7,1.3,0,.7,1.1,4.2),lm,n),tail=new THREE.InstancedMesh(boxGeo(-5.7,1.3,0,.7,1.1,4.2),rm,n),M=new THREE.Matrix4(),R=new THREE.Matrix4(),c=new THREE.Color(),cars=[];
    for(let i=0;i<n;i++){const along=i%2,dir=i%4<2?1:-1;cars.push({along,dir,o:(i>>2)*230+r()*120,s:(26+(along?4:0)+(dir>0?5:0))});body.setColorAt(i,c.set(['#f3f5f6','#2f3d4c','#b43c34','#c9ced3','#2a66b4','#f3f5f6','#e2b23c'][Math.floor(r()*7)]))}
    [body,head,tail].forEach(m=>{m.frustumCulled=false;this.scene.add(m)});
    this.moving.push(t=>{cars.forEach((k,i)=>{const s=(((k.o+t*k.s)%1500)+1500)%1500-750,p=s*k.dir;if(k.along)R.makeRotationY(k.dir>0?-Math.PI/2:Math.PI/2);else R.makeRotationY(k.dir>0?0:Math.PI);M.copy(R).setPosition(k.along?146-9*k.dir:p,-.8,k.along?p:132+9*k.dir);body.setMatrixAt(i,M);head.setMatrixAt(i,M);tail.setMatrixAt(i,M)});[body,head,tail].forEach(m=>m.instanceMatrix.needsUpdate=true)});
  }
  // Mặt bằng minh họa kéo ra khỏi tầng đang chọn, về phía người xem
  openFloor(f,az){
    if(this.sel!=null)this.floors.get(this.sel).material=this.glass;
    this.sel=f;const m=this.floors.get(f);if(!m)return;m.material=this.on;
    this.drawer.traverse(o=>o.geometry?.dispose());this.drawer.clear();
    const {width,depth}=this.b.model,front=Math.abs(Math.cos(az))*width>=Math.abs(Math.sin(az))*depth,dir=Math.sign(front?Math.cos(az):Math.sin(az))||1,W=(front?width:depth)*.86,D=(front?depth:width)*.62;
    const o=new THREE.Group(),put=(geos,color,x={})=>{const k=new THREE.Mesh(mergeGeometries(geos),this.mat({color,...x}));k.castShadow=true;k.receiveShadow=true;o.add(k)};
    put([boxGeo(0,0,0,W,1.1,D)],'#f5f1e8',{emissive:'#fff3dc',emissiveIntensity:.16});
    put([boxGeo(0,-.5,D/2,W+1,2.6,1),boxGeo(-W/2,-.5,0,1,2.6,D),boxGeo(W/2,-.5,0,1,2.6,D)],'#205cb7',{emissive:'#205cb7',emissiveIntensity:.55});
    const desk=[],chair=[],room=[];const cols=Math.floor((W*.62)/13);
    for(let i=0;i<cols;i++)for(const z of [-.24,.04,.32]){const x=-W/2+9+i*13;desk.push(boxGeo(x,2.1,z*D,10,.7,4.6));for(const s of [-1,1])for(const k of [-2.6,2.6])chair.push(boxGeo(x+k,1.1,z*D+s*4.1,2.1,2.2,1.9))}
    const rx=W/2-W*.15;for(const z of [-.25,.25]){room.push(boxGeo(rx-W*.13,1.1,z*D,.7,5,D*.42),boxGeo(rx,1.1,z*D-D*.21,W*.26,5,.7));desk.push(boxGeo(rx,2.1,z*D,W*.13,.8,D*.13));for(let i=-1;i<2;i++)for(const s of [-1,1])chair.push(boxGeo(rx+i*5,1.1,z*D+s*(D*.065+2),2.1,2.2,1.9))}
    put(desk,'#c99f6b');put(chair,'#2c4a6b');put(room,'#a9cbe0',{transparent:true,opacity:.55});
    this.drawer.add(o);this.drawer.rotation.y=front?(dir>0?0:Math.PI):(dir>0?Math.PI/2:-Math.PI/2);this.drawer.position.y=this.base+(f-5)*this.fh+.6;
    this.tray={o,from:(front?depth:width)/2-D/2-2,to:(front?depth:width)/2+D/2+3,t:calm?1:0};o.position.z=calm?this.tray.to:this.tray.from;this.drawer.visible=true;this.shadow=true;
  }
  hover(f){if(f===this.hov)return;const s=(k,m)=>{if(k!=null&&k!==this.sel)this.floors.get(k).material=m};s(this.hov,this.glass);this.hov=f;s(f,this.hot)}
  setMode(k,now){this.mode=k;const m=MODES[k];this.goal={top:new THREE.Color(m.top),hor:new THREE.Color(m.hor),sun:new THREE.Color(m.sun),ground:new THREE.Color(m.ground),pos:new THREE.Vector3(...m.pos),sunI:m.sunI,hemi:m.hemi,lit:m.lit,env:m.env,exp:m.exp};
    this.scene.environment=envFor(this.r,k);if(now||!this.v)this.v={...this.goal,top:this.goal.top.clone(),hor:this.goal.hor.clone(),sun:this.goal.sun.clone(),ground:this.goal.ground.clone(),pos:this.goal.pos.clone()};this.fade=1;this.shadow=true}
  tick(t,dt){
    this.moving.forEach(f=>f(t));if(this.wet){this.wet.offset.y=t*.012;this.wet.offset.x=t*.004}
    const v=this.v,g=this.goal;
    if(this.fade>0){const k=calm?1:1-Math.exp(-dt*3.2);for(const c of ['top','hor','sun','ground'])v[c].lerp(g[c],k);v.pos.lerp(g.pos,k);for(const n of ['sunI','hemi','lit','env','exp'])v[n]=lerp(v[n],g[n],k);this.fade-=dt/2.2;this.shadow=true;
      this.sky.material.uniforms.top.value.copy(v.top);this.sky.material.uniforms.hor.value.copy(v.hor);this.scene.fog.color.copy(v.hor);this.sun.color.copy(v.sun);this.sun.intensity=v.sunI;this.sun.position.copy(v.pos);this.hemi.color.copy(v.top).lerp(new THREE.Color('#fff'),.78);this.hemi.groundColor.copy(v.ground);this.hemi.intensity=v.hemi;this.scene.environmentIntensity=v.env;
      this.lit.forEach(([m,k])=>m.emissiveIntensity=v.lit*k);this.lamps.forEach(m=>m.opacity=clamp(v.lit,0,1))}
    if(this.tray&&this.tray.t<1){this.tray.t=Math.min(1,this.tray.t+dt/.75);this.tray.o.position.z=lerp(this.tray.from,this.tray.to,ease(this.tray.t));this.shadow=true}
    this.r.toneMappingExposure=v.exp;
  }
  render(cam){this.r.shadowMap.needsUpdate=!!this.shadow;this.shadow=false;this.r.render(this.scene,cam)}
  dispose(){this.scene.traverse(o=>{o.geometry?.dispose();if(o.isInstancedMesh)o.dispose();if(o.material){o.material.map?.dispose();o.material.emissiveMap?.dispose();o.material.normalMap?.dispose();o.material.dispose()}});this.sun.shadow.map?.dispose()}
}

function makeRenderer(canvas){const r=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;r.toneMapping=THREE.ACESFilmicToneMapping;return r}
function aim(cam,az,el,dist,ty){cam.position.set(Math.sin(az)*Math.cos(el)*dist,ty+Math.sin(el)*dist,Math.cos(az)*Math.cos(el)*dist);cam.lookAt(0,ty,0)}
const rise=new THREE.Plane(new THREE.Vector3(0,-1,0),1e4);

// ================= Bước 3: khám phá tòa nhà =================
function explorer(){
  const canvas=document.getElementById('view'),box=canvas.parentElement,renderer=makeRenderer(canvas),cam=new THREE.PerspectiveCamera(30,1,20,5000);
  const HOME={az:.62,el:.2,zoom:1};let world=null,W=0,H=0,az=HOME.az,el=HOME.el,zoom=1,auto=false,grow=1,last=0,clock=0,visible=false,lastSel=null,mode='day',swing=0,dirty=true;
  box.classList.add('scene-gl');renderer.clippingPlanes=[rise];

  // Điều khiển
  const bar=document.createElement('div');bar.className='time-switch';bar.setAttribute('role','group');bar.setAttribute('aria-label','Thời điểm trong ngày');
  Object.entries(MODES).forEach(([k,m])=>{const b=document.createElement('button');b.type='button';b.textContent=m.label;b.dataset.time=k;b.setAttribute('aria-pressed',String(k===mode));b.onclick=()=>{mode=k;world?.setMode(k);bar.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))};bar.append(b)});
  const pins=document.createElement('div');pins.className='scene-pins';const tip=document.createElement('div');tip.className='scene-tip';tip.hidden=true;box.append(bar,pins,tip);
  box.querySelector('.scene-footer span').innerHTML='Kéo để xoay · Bấm vào tầng để xem<span class="wide"> · Mô hình minh họa, tỷ lệ xấp xỉ</span>';
  const rotate=document.getElementById('rotate'),setAuto=v=>{auto=v;rotate.textContent=v?'Dừng xoay':'Tự động xoay';rotate.setAttribute('aria-pressed',String(v))};setAuto(false);rotate.onclick=()=>setAuto(!auto);
  const reset=document.getElementById('reset');reset.onclick=()=>{az=HOME.az;el=HOME.el;zoom=1;dirty=true};
  [['−','Thu nhỏ',.87],['+','Phóng to',1.15]].forEach(([s,l,k])=>{const b=document.createElement('button');b.type='button';b.textContent=s;b.className='zoom-btn';b.setAttribute('aria-label',l);b.onclick=()=>{zoom=clamp(zoom*k,.7,1.9)};reset.before(b)});

  function build(){world?.dispose();world=new World(renderer,window.currentBuilding);world.setMode(mode,true);az=HOME.az;el=HOME.el;zoom=1;grow=calm?1:0;swing=calm?0:1;lastSel=null;makePins()}
  let pinKey='';
  function makePins(){pins.replaceChildren(...units.map(u=>{const b=document.createElement('button');b.type='button';b.dataset.pin=u.floor;const s=u.status==='leased'?' · Đã thuê':u.status==='reserved'?' · Giữ chỗ':'';b.innerHTML=`<b>Tầng ${u.floor}</b><span>${u.area.toLocaleString('vi-VN')} m² mẫu${s}</span>`;b.onclick=()=>selectFloor(u.floor);return b}));pinKey=JSON.stringify(units.map(u=>[u.floor,u.area,u.status]))}
  const P=new THREE.Vector3();
  function placePins(){
    if(JSON.stringify(units.map(u=>[u.floor,u.area,u.status]))!==pinKey)makePins();
    pins.style.opacity=grow<1?0:1;[...pins.children].forEach(b=>{const f=+b.dataset.pin;let x=-1e9,y=0;for(const p of world.plan(f)){P.set(p[0],world.base+(f-4.5)*world.fh,p[1]).project(cam);const sx=(P.x+1)/2*W;if(sx>x){x=sx;y=(1-P.y)/2*H}}
      const w=b.offsetWidth||120;b.style.transform=`translate(${Math.min(x+16,W-w-8).toFixed(1)}px,${(y-b.offsetHeight/2).toFixed(1)}px)`;b.classList.toggle('is-on',f===selected)});
  }
  function size(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height){visible=false;return}W=r.width;H=r.height;renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();dirty=true}
  new ResizeObserver(size).observe(canvas);new IntersectionObserver(e=>{visible=e[0].isIntersecting;last=0;if(visible&&!world)build()}).observe(canvas);

  function frame(now){
    requestAnimationFrame(frame);if(!visible||document.hidden||!W||!world||box.classList.contains('map-active'))return;
    const dt=last?Math.min(.06,(now-last)/1000):.016;last=now;if(!calm)clock+=dt;
    if(grow<1)grow=Math.min(1,grow+dt/1.5);rise.constant=grow<1?ease(grow)*(world.top+30):1e4;if(grow<1)world.shadow=true;
    if(swing>0&&!drag){swing=Math.max(0,swing-dt/2.6)}if(auto&&!drag)az+=dt*.16;
    if(grow>=1&&lastSel!==selected){lastSel=selected;world.openFloor(selected,az)}
    const a=az-Math.pow(swing,2)*.9,tall=world.top+26,fit=Math.max(tall*.66/Math.tan(cam.fov*Math.PI/360),(world.b.model.width*.95+40)/(Math.tan(cam.fov*Math.PI/360)*cam.aspect))*(W<600?1.16:1)/zoom;
    aim(cam,a,el,fit,tall*(W<600?.5:.44));world.tick(clock,dt);cam.updateMatrixWorld();world.render(cam);placePins();
  }
  requestAnimationFrame(frame);

  // Chuột / cảm ứng: kéo ngang để xoay, bấm để chọn tầng (vuốt dọc vẫn cuộn trang)
  let drag=false,moved=0,px=0,py=0;const ray=new THREE.Raycaster(),pt=new THREE.Vector2();
  const pick=e=>{if(!world)return null;const r=canvas.getBoundingClientRect();pt.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(pt,cam);const h=ray.intersectObjects([...world.floors.values(),...(world.drawer.visible?[world.drawer]:[])],true)[0];return h?(h.object.userData.floor??world.sel):null};
  canvas.addEventListener('pointerdown',e=>{drag=true;moved=0;px=e.clientX;py=e.clientY;swing=0;canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{
    if(drag){const dx=e.clientX-px,dy=e.clientY-py;px=e.clientX;py=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);az-=dx*.007;if(e.pointerType==='mouse')el=clamp(el+dy*.004,.05,.75);tip.hidden=true;return}
    if(e.pointerType!=='mouse')return;const f=pick(e);world?.hover(f);canvas.style.cursor=f?'pointer':'grab';tip.hidden=!f;if(f){const r=canvas.getBoundingClientRect();tip.textContent=`Tầng ${f} · ${areaFor(f).toLocaleString('vi-VN')} m² mẫu`;tip.style.transform=`translate(${Math.min(e.clientX-r.left+14,W-170)}px,${e.clientY-r.top-34}px)`}});
  const up=e=>{if(!drag)return;drag=false;if(moved<6&&e.type==='pointerup'){const f=pick(e),b=f&&document.querySelector(`[data-floor="${f}"]`);if(b&&!b.disabled)selectFloor(f)}};
  canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('pointerleave',()=>{tip.hidden=true;world?.hover(null)});
  canvas.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();zoom=clamp(zoom-e.deltaY*.003,.7,1.9)},{passive:false});
  document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{const map=b.dataset.view==='map';box.classList.toggle('map-active',map);document.getElementById('map-view').hidden=!map;document.querySelectorAll('[data-view]').forEach(v=>{v.classList.toggle('chosen',v===b);v.setAttribute('aria-pressed',String(v===b))});if(map){const i=document.querySelector('#map-view iframe');if(!i.src)i.src=i.dataset.src}});
  window.addEventListener('building-change',()=>{if(world||visible)build()});
}

// ================= Bước 2: thẻ tòa nhà =================
function cards(){
  const list=document.getElementById('building-cards');let renderer=null,busy=false;const worlds=new Map(),cam=new THREE.PerspectiveCamera(26,1.5,20,5000),live=new Set();
  const TW=720,TH=560;
  const init=()=>{if(renderer)return;renderer=makeRenderer(document.createElement('canvas'));renderer.setPixelRatio(1);renderer.setSize(TW,TH,false);cam.aspect=TW/TH;cam.updateProjectionMatrix();renderer.clippingPlanes=[rise]};
  function draw(c,dt){
    init();let w=worlds.get(c.b.id);if(w)worlds.delete(c.b.id);else w=new World(renderer,c.b);worlds.set(c.b.id,w);
    const keep=rise.constant;rise.constant=c.grow<1?ease(c.grow)*(w.top+30):1e4;
    {const k=Math.max(1,w.top/262);aim(cam,.62+c.turn,.17,800*k,124*k)};w.tick(c.t,dt);w.shadow=c.grow<1||!c.done;w.render(cam);c.ctx.drawImage(renderer.domElement,0,0);rise.constant=keep;if(c.grow>=1)c.done=true;
  }
  let last=0;function loop(now){
    const dt=last?Math.min(.06,(now-last)/1000):.016;last=now;
    let n=0;for(const c of live){if(!c.canvas.isConnected){live.delete(c);continue}if(!c.over&&++n>2)continue;if(c.grow<1)c.grow=Math.min(1,c.grow+dt/1.4);if(c.over){c.t+=dt;c.speed=Math.min(1,c.speed+dt*2)}else c.speed=Math.max(0,c.speed-dt*2);c.turn+=dt*.45*c.speed;draw(c,dt);if(c.grow>=1&&!c.over&&c.speed<=0)live.delete(c)}
    for(const [id,w] of worlds)if(worlds.size>4&&![...live].slice(0,3).some(c=>c.b.id===id)){w.dispose();worlds.delete(id)}
    if(live.size)requestAnimationFrame(loop);else busy=false}
  const wake=c=>{live.add(c);if(!busy){busy=true;last=0;requestAnimationFrame(loop)}};
  const seen=new Set();
  function decorate(){
    list.querySelectorAll('.building-card').forEach(card=>{
      if(card.dataset.gl)return;card.dataset.gl='1';const b=BUILDINGS.find(x=>x.id===card.dataset.building),ph=card.querySelector('.building-photo');if(!b)return;
      const canvas=document.createElement('canvas');canvas.width=TW;canvas.height=TH;canvas.className='building-model';canvas.setAttribute('role','img');canvas.setAttribute('aria-label',`Mô hình 3D minh họa ${b.name}`);ph.prepend(canvas);ph.classList.add('has-model');
      const c={b,canvas,ctx:canvas.getContext('2d'),grow:calm||seen.has(b.id)?1:0,turn:0,t:0,speed:0,over:false,done:false};
      if(!calm){card.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){c.over=true;wake(c)}});card.addEventListener('pointerleave',()=>c.over=false)}
      const io=new IntersectionObserver(e=>{if(e[0].isIntersecting){io.disconnect();seen.add(b.id);wake(c)}},{threshold:.15});io.observe(canvas);
    });
  }
  window.addEventListener('easylease-shortlist',decorate);decorate();
}

const probe=document.createElement('canvas').getContext('webgl2');
if(probe){probe.getExtension('WEBGL_lose_context')?.loseContext();explorer();cards()}
else{const s=document.createElement('script');s.src='scene.js';document.body.append(s)}
