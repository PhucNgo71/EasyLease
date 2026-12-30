// Cảnh 3D tòa nhà (WebGL, three.js). Nguồn của dist/scene3d.js, đóng gói bằng: npm run build:scene
// - Thẻ tòa nhà (bước 2): mô hình dựng dần lên, xoay khi rê chuột, có nút xem ảnh thật.
// - Khám phá tòa nhà (bước 3): sáng / hoàng hôn / đêm, xe, thuyền, bấm tầng để kéo mặt bằng ra.
// Trình duyệt không có WebGL thì dùng lại cảnh canvas 2D cũ (scene.js).
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {MAPS,PLACES} from './streets.js';

const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>1-Math.pow(1-t,3);
const rng=seed=>()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};

const MODES={
  day:{label:'Day',top:'#6fa9d6',hor:'#e6eff4',sun:'#fff1da',sunI:3.1,hemi:1.35,ground:'#8d9a93',lit:0,env:.85,pos:[-260,420,330],exp:1},
  dusk:{label:'Sunset',top:'#41588c',hor:'#f5bd92',sun:'#ff9f5c',sunI:2.9,hemi:.55,ground:'#7a6a70',lit:.85,env:.7,pos:[-430,150,260],exp:1.02},
  night:{label:'Night',top:'#081427',hor:'#2b4068',sun:'#9dbaf0',sunI:.75,hemi:.42,ground:'#26344d',lit:1.5,env:.3,pos:[240,380,260],exp:1.1}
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
  constructor(renderer,b,labels=true){
    this.r=renderer;this.b=b;this.labels=labels;const st=this.st=styleOf(b),cfg=b.model;
    this.scene=new THREE.Scene();this.scene.fog=new THREE.Fog('#fff',900,2100);this.mode='day';this.v=null;this.rand=rng(st.seed);
    this.sky=new THREE.Mesh(new THREE.SphereGeometry(2600,32,20),skyMat());this.scene.add(this.sky);
    this.sun=new THREE.DirectionalLight('#fff',3);this.sun.castShadow=true;this.sun.shadow.mapSize.set(2048,2048);Object.assign(this.sun.shadow.camera,{left:-330,right:330,top:360,bottom:-230,near:50,far:1100});this.sun.shadow.bias=-.0006;this.sun.shadow.normalBias=1.2;
    this.hemi=new THREE.HemisphereLight('#fff','#889',1);this.scene.add(this.sun,this.sun.target,this.hemi);
    this.lit=[];this.moving=[];this.floors=new Map();
    this.base=cfg.podium+3;this.fh=cfg.height/(b.levels-4);this.top=this.base+cfg.height;
    this.tower();this.city();this.traffic();if(labels)this.life();this.drawer=new THREE.Group();this.drawer.visible=false;this.scene.add(this.drawer);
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
  // Đặt bản đồ đường thật vào cảnh: mặt tiền quay về +z, chừa đủ chỗ cho khối đế
  survey(){
    const pl=PLACES[this.b.id],map=MAPS[pl.map],HALF={a:27,b:21,c:13},cfg=this.b.model,hx=cfg.width/2+31,hz=cfg.depth/2+26;
    const near=(pts,p)=>{let best=[1e9];for(let i=1;i<pts.length;i++){const [a,b]=[pts[i-1],pts[i]],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1),0,1),q=[a[0]+dx*t,a[1]+dz*t],d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<best[0])best=[d,q,Math.atan2(dx,dz)]}return best};
    const front=map.roads.filter(r=>r.name===pl.front).map(r=>near(r.pts,pl.p)).sort((a,b)=>a[0]-b[0])[0],phi=Math.atan2(front[1][0]-pl.p[0],front[1][1]-pl.p[1]),c=Math.cos(phi),n=Math.sin(phi);
    let k=map.k,off=[0,0],T,roads;
    for(let tries=0;tries<14;tries++){
      off=[0,0];T=p=>{const x=(p[0]-pl.p[0])*k,y=(p[1]-pl.p[1])*k;return [x*c-y*n+off[0],x*n+y*c+off[1]]};let bad=0;
      for(let it=0;it<60;it++){bad=0;let sx=0,sz=0;for(const r of map.roads){const w=HALF[r.cls]+6,pts=r.pts.map(T);for(let i=1;i<pts.length;i++){const [a,b]=[pts[i-1],pts[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.ceil(L/9);for(let j=0;j<=m;j++){const x=a[0]+(b[0]-a[0])*j/m,z=a[1]+(b[1]-a[1])*j/m,ex=hx+w-Math.abs(x),ez=hz+w-Math.abs(z);if(ex>0&&ez>0){bad++;if(ex<ez){const v=Math.sign(x||1)*ex;if(Math.abs(v)>Math.abs(sx))sx=v}else{const v=Math.sign(z||1)*ez;if(Math.abs(v)>Math.abs(sz))sz=v}}}}}if(!bad)break;off[0]+=sx*.6;off[1]+=sz*.6}
      if(!bad)break;k*=1.09;
    }
    roads=map.roads.map((r,i)=>{ // kéo dài đường ra ngoài mép bản đồ, bo mềm khúc cua
      let q=r.pts.map(T);const edge=p=>p[0]<60||p[0]>980||p[1]<140||p[1]>930,ext=(a,b)=>{const L=Math.hypot(a[0]-b[0],a[1]-b[1])||1;return [a[0]+(a[0]-b[0])/L*900,a[1]+(a[1]-b[1])/L*900]};
      if(q.length>2)q=new THREE.CatmullRomCurve3(q.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal').getPoints((q.length-1)*6).map(v=>[v.x,v.z]);
      if(edge(r.pts[0]))q.unshift(ext(q[0],q[1]));if(edge(r.pts.at(-1)))q.push(ext(q.at(-1),q.at(-2)));
      const cum=[0];for(let j=1;j<q.length;j++)cum.push(cum[j-1]+Math.hypot(q[j][0]-q[j-1][0],q[j][1]-q[j-1][1]));
      const at=d=>{d=clamp(d,0,cum.at(-1));let j=1;while(j<cum.length-1&&cum[j]<d)j++;const t=(d-cum[j-1])/((cum[j]-cum[j-1])||1),a=q[j-1],b=q[j];return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,Math.atan2(b[0]-a[0],b[1]-a[1])]};
      return {...r,q,at,len:cum.at(-1),w:HALF[r.cls],i,front:r.name===pl.front,d:near(q,[0,0])[0]}});
    const inside=(p,poly)=>{let o=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])o=!o}return o};
    this.north=[n,-c];
    return {map,T,k,roads,near,inside,hx,hz,water:map.water.map(w=>w.map(T)),parks:map.parks.map(w=>w.map(T))};
  }
  ribbon(q,w,y){const pos=[],idx=[],nor=[];q.forEach((p,i)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(q.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=(b[1]-a[1])/L*w,nz=-(b[0]-a[0])/L*w;pos.push(p[0]+nx,y,p[1]+nz,p[0]-nx,y,p[1]-nz);nor.push(0,1,0,0,1,0);if(i){const k=i*2;idx.push(k-2,k-1,k,k-1,k+1,k)}});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setIndex(idx);return g}
  area(poly,y){const g=new THREE.BufferGeometry(),pos=[],nor=[],uv=[];poly.forEach(p=>{pos.push(p[0],y,p[1]);nor.push(0,1,0);uv.push(p[0]/70,p[1]/70)});g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    g.setIndex(THREE.ShapeUtils.triangulateShape(poly.map(p=>new THREE.Vector2(p[0],p[1])),[]).flatMap(([a,b,c])=>{const A=poly[a],B=poly[b],C=poly[c];return ((B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]))<0?[a,b,c]:[a,c,b]}));return g}
  // Biển tên: xanh = tên đường, trắng = địa danh, đậm = tòa nhà trong danh sách
  sign(text,x,z,{y=31,h=15,kind='street',post=true}={}){
    const c=document.createElement('canvas'),g=c.getContext('2d'),F='600 46px Inter, Arial, sans-serif';g.font=F;const w=Math.ceil(g.measureText(text).width)+56,H=82;c.width=w;c.height=H;g.font=F;
    const [bg,fg,line]={street:['#1450a8','#ffffff','#ffffff'],front:['#0b2f6b','#ffffff','#ffd36b'],place:['#ffffff','#23415f','#c5d2e1'],tower:['#13263f','#ffffff','#13263f'],water:['#ffffff00','#ffffff','#ffffff00']}[kind];
    g.fillStyle=bg;g.beginPath();g.roundRect(1,1,w-2,H-2,12);g.fill();g.lineWidth=3;g.strokeStyle=line;g.beginPath();g.roundRect(6,6,w-12,H-12,8);g.stroke();if(kind==='water'){g.shadowColor='#0c3a55';g.shadowBlur=10}g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,H/2+3);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const m=new THREE.Sprite(new THREE.SpriteMaterial({map:t,toneMapped:false,fog:false,alphaTest:.05}));m.scale.set(h*w/H,h,1);m.position.set(x,y,z);m.userData.sign=text;m.userData.size=[h*w/H,h];(this.signs??=[]).push(m);this.scene.add(m);
    if(post)this.posts.push(boxGeo(x,-1,z,.8,y-h/2+1,.8));return m;
  }
  city(){
    const st=this.st,r=this.rand,S=this.survey(),{roads,near,inside,hx,hz}=S,TAU=Math.PI*2;this.posts=[];
    const ground=this.add(new THREE.CircleGeometry(2400,48),this.mat({color:'#bcc8c0',roughness:1}),{cast:false});ground.rotation.x=-Math.PI/2;ground.position.y=-1.4;
    this.add(boxGeo(0,-1,0,hx*2,3,hz*2),this.mat({color:'#dfe2dc'}));
    // Nước, công viên
    this.wet=null;
    if(S.water.length){
      const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#8080ff';g.fillRect(0,0,256,256);
      for(let i=0;i<520;i++){const x=r()*256,y=r()*256,w=8+r()*26;g.fillStyle=r()<.5?'rgba(128,165,235,.35)':'rgba(128,92,235,.35)';for(const ox of [0,-256]){g.beginPath();g.ellipse(x+ox,y,w,1.6,0,0,7);g.fill()}}
      const n=new THREE.CanvasTexture(c);n.wrapS=n.wrapT=THREE.RepeatWrapping;this.wet=n;
      const wm=this.mat({color:'#3f7f9c',roughness:.18,metalness:.25,normalMap:n,normalScale:new THREE.Vector2(.55,.55)});
      S.water.forEach(w=>{this.add(this.area(w,-1.18),wm,{cast:false});this.add(this.ribbon([...w,w[0]],2.6,-1.12),this.mat({color:'#e6e6de'}),{cast:false})});
    }
    if(S.parks.length)this.add(mergeGeometries(S.parks.map(w=>this.area(w,-1.2))),this.mat({color:'#8fb383',roughness:1}),{cast:false});
    // Đường: vỉa hè, mặt đường, vạch
    const strip=(f,w,y,c)=>{const g=roads.filter(f).map(x=>this.ribbon(x.q,x.w+w,y+x.i*.012));if(g.length)this.add(mergeGeometries(g),this.mat({color:c,roughness:.95}),{cast:false})};
    strip(()=>true,5,-1.1,'#d3d8d4');strip(x=>x.cls==='c',0,-.86,'#78848b');strip(x=>x.cls!=='c'&&!x.front,0,-.6,'#66727a');strip(x=>x.front,0,-.34,'#4d5a66');
    const dash=[];for(const x of roads){if(x.d>700)continue;for(let d=8;d<x.len;d+=x.cls==='c'?30:22){const [px,pz,an]=x.at(d);if(Math.hypot(px,pz)>760)continue;const l=5,w=x.front?.75:.5,s=Math.sin(an),c=Math.cos(an);dash.push(prism([[px-s*l-c*w,pz-c*l+s*w],[px-s*l+c*w,pz-c*l-s*w],[px+s*l+c*w,pz+c*l-s*w],[px+s*l-c*w,pz+c*l+s*w]].reverse(),x.front?-.06:x.cls==='c'?-.55:-.3,.1))}}
    if(dash.length)this.add(mergeGeometries(dash),this.mat({color:'#f2f3ee',side:THREE.DoubleSide}),{cast:false});
    const gap=(p,skip)=>{let m=1e9,an=0;for(const x of roads){if(x===skip)continue;const v=near(x.q,p);if(v[0]-x.w<m){m=v[0]-x.w;an=v[2]}}return [m,an]};
    const wetAt=p=>S.water.some(w=>inside(p,w)),parkAt=p=>S.parks.some(w=>inside(p,w)),ownLot=(p,m)=>Math.abs(p[0])<hx+m&&Math.abs(p[1])<hz+m;
    const bank=p=>S.water.length&&[0,1,2,3,4,5,6,7].some(i=>wetAt([p[0]+Math.cos(i*Math.PI/4)*80,p[1]+Math.sin(i*Math.PI/4)*80])); // bờ sông để trống
    const turned=(x,z,w,d,an)=>{const s=Math.sin(an),c=Math.cos(an);return [[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>[x+(a*c+b*s)/2,z+(-a*s+b*c)/2])};
    // Các tòa khác trong danh sách, đặt đúng vị trí tương đối
    const others=[];for(const [id,o] of Object.entries(PLACES)){const b=BUILDINGS.find(x=>x.id===id);if(id===this.b.id||MAPS[o.map]!==S.map||!b||b.placeApprox)continue;const p=S.T(o.p),d=Math.hypot(...p);if(d>820||ownLot(p,26))continue;const [m,an]=gap(p),w=clamp(m*1.5,34,b.model.width*.8);others.push({b,p,d,w,an,h:Math.min(b.model.height*.92,d<480?this.top*.5:1e3)})}
    // Góc nhìn mặc định: chọn phía ít bị các tòa lân cận che nhất
    this.home=[.62,-.62,.4,-.4,.85,-.85].map((a,i)=>[others.reduce((s,o)=>{const f=o.p[0]*Math.sin(a)+o.p[1]*Math.cos(a),q=Math.abs(o.p[0]*Math.cos(a)-o.p[1]*Math.sin(a));return s+(f>0&&f<620?Math.max(0,1-q/210):0)},i*.04),a]).sort((x,y)=>x[0]-y[0])[0][1];
    if(others.length){const [gm,ge]=facade(['#5f8099','#7292a8','#88a5b7'],st.seed+9),om=this.mat({map:gm,emissiveMap:ge,emissive:'#fff',emissiveIntensity:0,roughness:.3,metalness:.3});this.lit.push([om,.8]);this.add(mergeGeometries(others.map((o,i)=>prism(turned(...o.p,o.w,o.w*.8,o.an),-1,o.h,{bay:8,u0:i*.17,v0:0,v1:Math.round(o.h/8)/8}))),om);if(this.labels)others.forEach(o=>this.sign(o.b.name,...o.p,{y:o.h+13,h:13,kind:'tower',post:false}))}
    // Khối nhà xung quanh, quay theo đường gần nhất
    const [map,em]=facade(['#a9bac4','#b7c5cd','#9db0bc'],st.seed+5,true),cm=this.mat({map,emissiveMap:em,emissive:'#fff',emissiveIntensity:0,roughness:.75});this.lit.push([cm,.75]);const g=[];
    for(let gx=-1120;gx<=1120;gx+=54)for(let gz=-1120;gz<=1120;gz+=54){const x=gx+r()*10,z=gz+r()*10,p=[x,z],dist=Math.hypot(x,z);if(dist>1150||r()<.1||ownLot(p,34)||wetAt(p)||parkAt(p)||bank(p))continue;const [m,an]=gap(p);if(m<25)continue;const w=Math.min(44,m*1.25)*(.82+r()*.18),d=Math.min(44,m*1.25)*(.82+r()*.18);if(others.some(o=>Math.hypot(o.p[0]-x,o.p[1]-z)<o.w*.6+28))continue;
      const low=this.b.city==='da-nang'?.42:1,h=dist<460?12+r()*(8+dist*.085)*(low<1?.6:1):18+Math.pow(r(),2.4)*(dist>640?170:95)*low;g.push(prism(turned(x,z,w,d,an),-1,h,{bay:8,u0:r(),v0:0,v1:Math.max(1,Math.round(h/8))/8}))}
    if(g.length)this.add(mergeGeometries(g),cm);
    // Cây hai bên đường và trong công viên
    const T=[];for(const x of [...roads].sort((a,b)=>a.d-b.d)){if(x.d>520||T.length>380)continue;for(let d=10;d<x.len;d+=29)for(const sd of [-1,1]){const [px,pz,an]=x.at(d+sd*5),o=x.w+7,p=[px+Math.cos(an)*o*sd,pz-Math.sin(an)*o*sd];if(Math.hypot(...p)>560||ownLot(p,-3)||wetAt(p)||gap(p,x)[0]<5)continue;T.push([...p,x.cls==='c'?4.6:6.2])}}
    S.parks.forEach(w=>{const xs=w.map(p=>p[0]),zs=w.map(p=>p[1]),[x0,x1,z0,z1]=[Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)];for(let i=0;i<90;i++){const p=[x0+r()*(x1-x0),z0+r()*(z1-z0)];if(inside(p,w)&&Math.hypot(...p)<1000&&gap(p)[0]>4&&!ownLot(p,4))T.push([...p,6+r()*4])}});
    if(T.length){const N=T.length,M=new THREE.Matrix4(),leaf=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),this.mat({color:'#fff',flatShading:true}),N),trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.6,.9,8,5),this.mat({color:'#7d6b58'}),N),col=new THREE.Color();
      T.forEach(([x,z,s],i)=>{const k=s*(.82+r()*.36);leaf.setMatrixAt(i,M.makeScale(k,k*1.15,k).setPosition(x,8+k*.7,z));leaf.setColorAt(i,col.set(['#6b9a63','#5c8c5b','#7ea86b','#4f7d56'][Math.floor(r()*4)]));trunk.setMatrixAt(i,M.makeScale(1,1,1).setPosition(x,3,z))});leaf.castShadow=true;leaf.frustumCulled=trunk.frustumCulled=false;this.scene.add(leaf,trunk)}
    if(S.map.boats){const q=S.map.boats.map(S.T);for(let i=0;i<3;i++)this.boat(i,q)}
    this.cars=roads.filter(x=>x.len>260&&x.d<620).sort((a,b)=>(b.front-a.front)||({a:0,b:1,c:2}[a.cls]-{a:0,b:1,c:2}[b.cls])||a.d-b.d).slice(0,6);
    // Biển tên đường: mỗi đường một biển gần tòa nhà, không chồng nhau; mặt tiền có hai biển
    if(this.labels){const put=[],free=(p,m)=>put.every(q=>Math.hypot(q[0]-p[0],q[1]-p[1])>m),names=new Map();
      for(const x of [...roads].sort((a,b)=>(b.front-a.front)||a.d-b.d)){if(x.d>640||names.size>=11&&!names.has(x.name))continue;const want=x.front?2:1;for(let n=names.get(x.name)||0;n<want;n++){let best=null;for(let d=6;d<x.len;d+=12){const [px,pz,an]=x.at(d),p=[px+Math.cos(an)*(x.w+4),pz-Math.sin(an)*(x.w+4)],D=Math.hypot(...p);if(D>760||ownLot(p,8)||gap(p,x)[0]<3||!free(p,n?230:95))continue;const v=Math.abs(D-(x.front?190:215))+Math.max(0,p[0]*Math.sin(this.home)+p[1]*Math.cos(this.home)-150)*1.6;if(!best||v<best[0])best=[v,p]}if(!best)break;put.push(best[1]);names.set(x.name,n+1);this.sign(x.name,...best[1],x.front?{kind:'front',h:18,y:34}:{})}}
      S.map.marks.forEach(m=>{const p=S.T(m.p);if(Math.hypot(...p)<950&&!ownLot(p,30)&&free(p,60)){put.push(p);this.sign(m.name,...p,{kind:'place',y:40,h:14})}});
      if(S.map.river){const [t,x,y]=S.map.river,p=S.T([x,y]);if(Math.hypot(...p)<1300)this.sign(t,...p,{kind:'water',y:16,h:24,post:false})}
      if(this.posts.length)this.add(mergeGeometries(this.posts),this.mat({color:'#8a97a6',roughness:.5}));
    }
  }
  boat(i,q){
    const g=new THREE.Group(),hull=new THREE.Mesh(prism([[-13,-4],[9,-4],[16,0],[9,4],[-13,4]],0,3.4),this.mat({color:'#f4f2ea'})),cab=new THREE.Mesh(boxGeo(-3,3.4,0,15,3.6,5.4),this.mat({color:'#2f5f7d',emissive:'#ffd79a',emissiveIntensity:0}));this.lit.push([cab.material,.8]);g.add(hull,cab);this.scene.add(g);
    const cv=new THREE.CatmullRomCurve3(q.map(p=>new THREE.Vector3(p[0],0,p[1]))),L=cv.getLength(),dir=i%2?-1:1,sp=11+i*3,o=(i-1)*34;
    this.moving.push(t=>{const u=(((i*.37+.2+t*sp*dir/L)%1)+1)%1,p=cv.getPointAt(u),v=cv.getTangentAt(u);g.position.set(p.x-v.z*o,-.6+Math.sin(t*1.3+i)*.3,p.z+v.x*o);g.rotation.y=Math.atan2(-v.z*dir,v.x*dir)});
  }
  traffic(){
    const n=30,r=this.rand,body=new THREE.InstancedMesh(mergeGeometries([boxGeo(0,.7,0,11,2.6,5),boxGeo(-.6,3.3,0,6.4,2,4.3)]),this.mat({color:'#fff',roughness:.35,metalness:.2}),n);
    const lm=new THREE.MeshBasicMaterial({color:'#ffe9b8',transparent:true,opacity:0}),rm=new THREE.MeshBasicMaterial({color:'#ff4a3a',transparent:true,opacity:0});this.lamps=[lm,rm];
    const head=new THREE.InstancedMesh(boxGeo(5.7,1.3,0,.7,1.1,4.2),lm,n),tail=new THREE.InstancedMesh(boxGeo(-5.7,1.3,0,.7,1.1,4.2),rm,n),M=new THREE.Matrix4(),R=new THREE.Matrix4(),c=new THREE.Color(),cars=[];
    for(let i=0;i<n;i++){const x=this.cars[Math.min(this.cars.length-1,Math.floor(Math.pow(r(),1.5)*this.cars.length))],dir=i%2?1:-1;cars.push({x,dir,o:r()*x.len,s:24+r()*12});body.setColorAt(i,c.set(['#f3f5f6','#2f3d4c','#b43c34','#c9ced3','#2a66b4','#f3f5f6','#e2b23c'][Math.floor(r()*7)]))}
    [body,head,tail].forEach(m=>{m.frustumCulled=false;this.scene.add(m)});
    this.moving.push(t=>{cars.forEach((k,i)=>{const d=(((k.o+t*k.s*k.dir)%k.x.len)+k.x.len)%k.x.len,[px,pz,an]=k.x.at(d),o=k.x.w*.45*-k.dir;R.makeRotationY(an-Math.PI/2+(k.dir<0?Math.PI:0));M.copy(R).setPosition(px+Math.cos(an)*o,-.5,pz-Math.sin(an)*o);body.setMatrixAt(i,M);head.setMatrixAt(i,M);tail.setMatrixAt(i,M)});[body,head,tail].forEach(m=>m.instanceMatrix.needsUpdate=true)});
  }
  // Sự sống quanh tòa nhà: thang máy kính, người đi bộ, mây, chim, đèn báo trên mái
  life(){
    const r=this.rand,cfg=this.b.model;
    const cabin=new THREE.Mesh(boxGeo(0,0,0,7,Math.max(6,this.fh*1.1),4.4),this.mat({color:'#ffffff',emissive:'#ffd98a',emissiveIntensity:1.1,roughness:.3}));this.scene.add(cabin);
    const beam=new THREE.Mesh(new THREE.PlaneGeometry(3,1).translate(0,-.5,0),new THREE.MeshBasicMaterial({color:'#ffd98a',transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));this.scene.add(beam);
    this.lift={cabin,beam,y:5,to:5,v:0};
    const n=30,geo=mergeGeometries([new THREE.CylinderGeometry(.75,1.05,3.1,6).translate(0,1.55,0).toNonIndexed(),new THREE.IcosahedronGeometry(.8,1).translate(0,3.9,0)].map(g=>{for(const k of Object.keys(g.attributes))if(!['position','normal'].includes(k))g.deleteAttribute(k);return g})),folk=new THREE.InstancedMesh(geo,this.mat({color:'#fff'}),n),M=new THREE.Matrix4(),c=new THREE.Color();
    const A=cfg.width/2+25,B=cfg.depth/2+20,L=4*(A+B),at=d=>{d=((d%L)+L)%L;if(d<2*A)return [-A+d,B,0,1];d-=2*A;if(d<2*B)return [A,B-d,1,0];d-=2*B;if(d<2*A)return [A-d,-B,0,-1];d-=2*A;return [-A,-B+d,-1,0]};
    const ps=Array.from({length:n},(_,i)=>{folk.setColorAt(i,c.set(['#2c4a6b','#b5563e','#e8e2d4','#5d7f6a','#c79a45','#6b6f8c'][Math.floor(r()*6)]));return {o:r()*L,s:(r()<.5?-1:1)*(4+r()*3.5),j:(r()-.5)*7}});
    folk.frustumCulled=false;this.scene.add(folk);
    this.moving.push(t=>{ps.forEach((k,i)=>{const [x,z,nx,nz]=at(k.o+t*k.s);folk.setMatrixAt(i,M.makeTranslation(x+nx*k.j,2+Math.abs(Math.sin(t*5+i))*.35,z+nz*k.j))});folk.instanceMatrix.needsUpdate=true});
    // Mây
    const cv=document.createElement('canvas');cv.width=256;cv.height=128;const g=cv.getContext('2d');for(let i=0;i<26;i++){const x=48+r()*160,y=74-Math.sin((x-48)/160*Math.PI)*26*r()+r()*8,q=16+r()*24,k=g.createRadialGradient(x,y,0,x,y,q);k.addColorStop(0,'rgba(255,255,255,.5)');k.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=k;g.fillRect(0,0,256,128)}
    const ct=new THREE.CanvasTexture(cv);ct.colorSpace=THREE.SRGBColorSpace;this.cloud=new THREE.SpriteMaterial({map:ct,transparent:true,depthWrite:false,fog:false,opacity:.8});
    const sky=Array.from({length:11},(_,i)=>{const m=new THREE.Sprite(this.cloud),k=1+r()*.8;m.scale.set(620*k,230*k,1);this.scene.add(m);return {m,a:i/11*Math.PI*2+r()*.4,y:235+r()*230,d:1750+r()*350,s:.006+r()*.006}});
    this.moving.push(t=>sky.forEach(k=>k.m.position.set(Math.sin(k.a+t*k.s)*k.d,k.y,Math.cos(k.a+t*k.s)*k.d)));
    // Chim
    const wing=new THREE.BufferGeometry();wing.setAttribute('position',new THREE.Float32BufferAttribute([0,0,-1.3,0,0,1.3,6,0,-.6],3));const bm=new THREE.MeshBasicMaterial({color:'#33465c',side:THREE.DoubleSide}),flock=this.flock=new THREE.Group();
    const birds=Array.from({length:8},(_,i)=>{const b=new THREE.Group(),l=new THREE.Mesh(wing,bm),q=new THREE.Mesh(wing,bm);q.scale.x=-1;b.add(l,q);const s=Math.ceil(i/2);b.position.set((i%2?-1:1)*s*9,Math.sin(i)*3,-s*9);flock.add(b);return {l,q,o:i*.7}});this.scene.add(flock);
    const R=cfg.width/2+95,H=this.top*.78;this.moving.push(t=>{const a=t*.21;flock.position.set(Math.sin(a)*R,H+Math.sin(t*.4)*14,Math.cos(a)*R);flock.rotation.y=a+Math.PI/2;birds.forEach(b=>{const f=Math.sin(t*7+b.o)*.55;b.l.rotation.z=f;b.q.rotation.z=-f})});
    // Đèn báo không
    const glow=document.createElement('canvas');glow.width=glow.height=64;const e=glow.getContext('2d'),k=e.createRadialGradient(32,32,0,32,32,32);k.addColorStop(0,'#ffffff');k.addColorStop(.2,'#ff5a48');k.addColorStop(1,'rgba(255,60,40,0)');e.fillStyle=k;e.fillRect(0,0,64,64);
    const lm=new THREE.SpriteMaterial({map:new THREE.CanvasTexture(glow),transparent:true,depthWrite:false,fog:false}),lamp=new THREE.Sprite(lm);this.add(boxGeo(0,this.top+1,0,.9,19,.9),this.mat({color:'#8a97a6'}));lamp.position.set(0,this.top+21,0);this.scene.add(lamp);
    this.moving.push(t=>{const b=Math.pow(Math.max(0,Math.sin(t*2.4)),6);lm.opacity=.25+b*.75;lamp.scale.setScalar(7+b*15)});
  }
  // Thang máy bám mặt ngoài: tìm mép tường tại một cao độ
  liftAt(fl){
    const p=this.plan(clamp(Math.round(fl),5,this.b.levels)),mx=Math.max(...p.map(q=>q[0])),x=mx-7;let z=-1e9;
    p.forEach((a,i)=>{const b=p[(i+1)%p.length];if((a[0]-x)*(b[0]-x)<=0&&a[0]!==b[0])z=Math.max(z,a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]))});return [x,z+3];
  }
  liftTick(dt){
    const l=this.lift;if(!l)return;if(calm)l.y=l.to;const d=l.to-l.y,max=(this.b.levels-4)/1.5;l.v=lerp(l.v,clamp(d*3.2,-max,max),1-Math.exp(-dt*7));l.y+=l.v*dt;
    const [x,z]=this.liftAt(l.y),y=this.base+(l.y-5)*this.fh;l.px=l.px==null?x:lerp(l.px,x,1-Math.exp(-dt*10));l.pz=l.pz==null?z:lerp(l.pz,z,1-Math.exp(-dt*10));l.cabin.position.set(l.px,y,l.pz);
    const q=clamp(Math.abs(l.v)/max,0,1);l.beam.position.set(l.px,l.v>0?y:y+this.fh,l.pz+2.4);l.beam.scale.set(1,(l.v>0?1:-1)*Math.max(.01,q*70),1);l.beam.material.opacity=q*.45;
  }
  // Dải sáng quét dọc thân tháp (k: 0 → 1; ngoài khoảng đó thì trả về bình thường)
  scan(k){const c=5+(this.b.levels-1)*k;for(const [f,m] of this.floors)m.material=f===this.sel?this.on:(k<1&&Math.abs(f-c)<1.6)||f===this.hov?this.hot:this.glass}
  // Mặt tháp đang quay về phía người xem
  face(az,old){const {width:w,depth:d}=this.b.model,c=[['z1',Math.cos(az)*w],['z-1',-Math.cos(az)*w],['x1',Math.sin(az)*d],['x-1',-Math.sin(az)*d]].sort((a,b)=>b[1]-a[1]),o=c.find(q=>q[0]===old);return o&&o[1]>c[0][1]*.72?old:c[0][0]}
  // Mặt bằng minh họa kéo ra khỏi tầng đang chọn, về phía người xem
  openFloor(f,az){
    if(this.sel!=null)this.floors.get(this.sel).material=this.glass;
    this.sel=f;const m=this.floors.get(f);if(!m)return;m.material=this.on;if(this.lift)this.lift.to=f;
    this.drawer.traverse(o=>o.geometry?.dispose());this.drawer.clear();
    const {width,depth}=this.b.model,side=this.side=this.face(az),front=side[0]==='z',dir=+side.slice(1),W=(front?width:depth)*.86,D=(front?depth:width)*.62;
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
    this.moving.forEach(f=>f(t));this.liftTick(dt);if(this.wet){this.wet.offset.y=t*.012;this.wet.offset.x=t*.004}
    const v=this.v,g=this.goal;
    if(this.fade>0){const k=calm?1:1-Math.exp(-dt*3.2);for(const c of ['top','hor','sun','ground'])v[c].lerp(g[c],k);v.pos.lerp(g.pos,k);for(const n of ['sunI','hemi','lit','env','exp'])v[n]=lerp(v[n],g[n],k);this.fade-=dt/2.2;this.shadow=true;
      this.sky.material.uniforms.top.value.copy(v.top);this.sky.material.uniforms.hor.value.copy(v.hor);this.scene.fog.color.copy(v.hor);this.sun.color.copy(v.sun);this.sun.intensity=v.sunI;this.sun.position.copy(v.pos);this.hemi.color.copy(v.top).lerp(new THREE.Color('#fff'),.78);this.hemi.groundColor.copy(v.ground);this.hemi.intensity=v.hemi;this.scene.environmentIntensity=v.env;
      this.lit.forEach(([m,k])=>m.emissiveIntensity=v.lit*k);this.lamps.forEach(m=>m.opacity=clamp(v.lit,0,1));if(this.cloud){this.cloud.color.copy(v.hor).lerp(new THREE.Color('#fff'),.55);this.cloud.opacity=lerp(.18,.85,clamp((v.env-.3)/.5,0,1));this.flock.visible=v.lit<1.2}}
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
  const HOME={az:.62,el:.24,zoom:1};let world=null,W=0,H=0,az=HOME.az,el=HOME.el,zoom=1,auto=false,spin=0,rest=0,goEl=HOME.el,goZoom=1,goAz=null,goY=null,camY=null,sweep=1,cycle=-1,view='all',grow=1,last=0,clock=0,visible=false,lastSel=null,mode='day',swing=0,dirty=true;
  box.classList.add('scene-gl');renderer.clippingPlanes=[rise];

  // Điều khiển
  const bar=document.createElement('div');bar.className='time-switch';bar.setAttribute('role','group');bar.setAttribute('aria-label','Time of day');
  Object.entries(MODES).forEach(([k,m])=>{const b=document.createElement('button');b.type='button';b.textContent=m.label;b.dataset.time=k;b.setAttribute('aria-pressed',String(k===mode));b.onclick=()=>{setCycle(false);setTime(k)};bar.append(b)});
  const setTime=k=>{mode=k;world?.setMode(k);bar.querySelectorAll('[data-time]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.time===k)))};
  const day=document.createElement('button');day.type='button';day.title='Play from morning through sunset to night';day.className='day-play';day.innerHTML='<i></i><span>Full day</span>';const setCycle=v=>{cycle=v?0:-1;day.classList.toggle('is-playing',v);day.lastChild.textContent=v?'Pause':'Full day'};day.onclick=()=>{if(cycle>=0)setCycle(false);else{setTime('day');setCycle(true)}};if(!calm)bar.append(day);
  const VIEWS={all:'Overview',top:'From above',street:'Street level',floor:'By floor'},angles=document.createElement('div');angles.className='angle-switch';angles.setAttribute('role','group');angles.setAttribute('aria-label','View angle');
  const setView=(k,turn=true)=>{view=k;goEl={all:HOME.el,top:.86,street:.09,floor:.3}[k];goZoom={all:1,top:1.05,street:1.6,floor:1.75}[k];if(turn&&k!=='floor')goAz=world?.home??HOME.az;spin=0;swing=0;angles.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.angle===k)))},free=()=>{if(view==='free')return;view='free';angles.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false'))};
  Object.entries(VIEWS).forEach(([k,t])=>{const b=document.createElement('button');b.type='button';b.dataset.angle=k;b.textContent=t;b.setAttribute('aria-pressed',String(k==='all'));b.onclick=()=>setView(k);angles.append(b)});
  const pins=document.createElement('div');pins.className='scene-pins';const tip=document.createElement('div');tip.className='scene-tip';tip.hidden=true;const north=document.createElement('div');north.className='north';north.setAttribute('aria-label','North');north.innerHTML='<i></i><b>N</b>';box.append(bar,angles,pins,tip,north);
  box.querySelector('.scene-footer span').innerHTML='<span class="wide">Drag to rotate · Tap a floor to view it · Illustrative building · </span>Streets: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>';
  const rotate=document.getElementById('rotate'),setAuto=v=>{auto=v;rotate.textContent=v?'Stop rotation':'Auto-rotate';rotate.setAttribute('aria-pressed',String(v))};setAuto(!calm);rotate.onclick=()=>{setAuto(!auto);rest=0;spin=0};
  const reset=document.getElementById('reset');reset.onclick=()=>setView('all');
  [['−','Zoom out',.87],['+','Zoom in',1.15]].forEach(([s,l,k])=>{const b=document.createElement('button');b.type='button';b.textContent=s;b.className='zoom-btn';b.setAttribute('aria-label',l);b.onclick=()=>{goZoom=clamp(goZoom*k,.7,2.1)};reset.before(b)});

  function build(){world?.dispose();world=new World(renderer,window.currentBuilding);world.setMode(mode,true);az=world.home??HOME.az;el=.5;zoom=.82;camY=null;setView('all');goAz=null;grow=calm?1:0;swing=calm?0:1;sweep=calm?1:0;rest=0;lastSel=null;makePins()}
  let pinKey='';
  function makePins(){pins.replaceChildren(...units.map(u=>{const b=document.createElement('button');b.type='button';b.dataset.pin=u.floor;const s=u.status==='leased'?' · Leased':u.status==='reserved'?' · On hold':'';b.innerHTML=`<b>Floor ${u.floor}</b><span>${u.area.toLocaleString('en-US')} m² sample${s}</span>`;b.onclick=()=>selectFloor(u.floor);return b}));pinKey=JSON.stringify(units.map(u=>[u.floor,u.area,u.status]))}
  const P=new THREE.Vector3();
  function placePins(){
    if(JSON.stringify(units.map(u=>[u.floor,u.area,u.status]))!==pinKey)makePins();
    pins.style.opacity=grow<1?0:1;let floorY=-1e9;[...pins.children].sort((p,q)=>q.dataset.pin-p.dataset.pin).forEach(b=>{const f=+b.dataset.pin;let x=-1e9,y=0;for(const p of world.plan(f)){P.set(p[0],world.base+(f-4.5)*world.fh,p[1]).project(cam);const sx=(P.x+1)/2*W;if(sx>x){x=sx;y=(1-P.y)/2*H}}
      const w=b.offsetWidth||120,bh=b.offsetHeight||40;y=Math.max(y,floorY+bh+5);floorY=y;b.style.transform=`translate(${Math.min(x+16,W-w-8).toFixed(1)}px,${(y-b.offsetHeight/2).toFixed(1)}px)`;b.classList.toggle('is-on',f===selected)});
  }
  function size(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height){visible=false;return}W=r.width;H=r.height;renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();dirty=true}
  new ResizeObserver(size).observe(canvas);new IntersectionObserver(e=>{visible=e[0].isIntersecting;last=0;if(visible&&!world)build()}).observe(canvas);

  window.buildingShot=()=>{if(!world)return null;world.render(cam);const c=document.createElement('canvas');c.width=720;c.height=560;const s=canvas,k=Math.max(720/s.width,560/s.height),w=720/k,h=560/k;c.getContext('2d').drawImage(s,(s.width-w)/2,(s.height-h)/2,w,h,0,0,720,560);return c};
  function frame(now){
    requestAnimationFrame(frame);if(!visible||document.hidden||!W||!world||box.classList.contains('map-active'))return;
    const dt=last?Math.min(.06,(now-last)/1000):.016;last=now;if(!calm)clock+=dt;
    if(grow<1)grow=Math.min(1,grow+dt/1.5);rise.constant=grow<1?ease(grow)*(world.top+30):1e4;if(grow<1)world.shadow=true;
    if(swing>0&&!drag)swing=Math.max(0,swing-dt/2.6);
    // Quán tính sau khi thả tay, rồi tự xoay tiếp
    const near=k=>calm?1:1-Math.exp(-dt*k);
    if(!drag){if(Math.abs(spin)>.02){az+=spin*dt;spin*=Math.exp(-dt*2.4)}else spin=0;
      if(goAz!=null){const d=((goAz-az+Math.PI*3)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;az+=d*near(3.4);if(Math.abs(d)<.01)goAz=null}
      else if(auto&&!spin&&swing<=0){if(pins.matches(':hover'))rest=1;else if(rest>0)rest-=dt;else az+=dt*.14}}
    el+=(goEl-el)*near(drag?18:3.4);zoom+=(goZoom-zoom)*near(3.8);
    if(cycle>=0){cycle+=dt;if(cycle>6){cycle=0;const k=Object.keys(MODES);setTime(k[(k.indexOf(mode)+1)%k.length])}}
    if(grow>=1&&sweep<1){sweep=Math.min(1,sweep+dt/1.3);world.scan(sweep)}
    if(grow>=1&&!drag&&world.sel!=null&&world.tray?.t>=1&&world.face(az,world.side)!==world.side)world.openFloor(world.sel,az);
    if(grow>=1&&lastSel!==selected){lastSel=selected;world.openFloor(selected,az)}
    const a=az-Math.pow(swing,2)*.9,tall=world.top+26,wide=Math.max(tall,262),fit=Math.max(wide*.7/Math.tan(cam.fov*Math.PI/360),(world.b.model.width*.95+40)/(Math.tan(cam.fov*Math.PI/360)*cam.aspect))*(W<600?1.16:1)/zoom;
    {const y={street:58,floor:world.base+(selected-4.5)*world.fh}[view]??wide*(W<600?.47:.4)*(tall<wide?.86:1);if(view!=='free')goY=y;camY=camY==null?goY:camY+(goY-camY)*near(3.4)}aim(cam,a,el,fit,camY);world.tick(clock,dt);cam.updateMatrixWorld();for(const g of world.signs||[]){const q=clamp(g.position.distanceTo(cam.position)/760,.42,1.35);g.scale.set(g.userData.size[0]*q,g.userData.size[1]*q,1)}
    world.render(cam);placePins();const [nx,nz]=world.north;north.firstChild.style.transform=`rotate(${Math.atan2(nx*Math.cos(a)-nz*Math.sin(a),-nx*Math.sin(a)-nz*Math.cos(a))}rad)`;
  }
  requestAnimationFrame(frame);

  // Chuột / cảm ứng: kéo ngang để xoay, bấm để chọn tầng (vuốt dọc vẫn cuộn trang)
  let drag=false,moved=0,px=0,py=0;const ray=new THREE.Raycaster(),pt=new THREE.Vector2();
  const pick=e=>{if(!world)return null;const r=canvas.getBoundingClientRect();pt.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(pt,cam);const h=ray.intersectObjects([...world.floors.values(),...(world.drawer.visible?[world.drawer]:[])],true)[0];return h?(h.object.userData.floor??world.sel):null};
  const touches=new Map();let pinch=0,lastMove=0;
  canvas.tabIndex=0;canvas.setAttribute('aria-label','3D building model. Drag or use the arrow keys to rotate, + and − to zoom. Choose a floor from the panel beside it.');
  canvas.addEventListener('keydown',e=>{const k={ArrowLeft:()=>goAz=(goAz??az)-.35,ArrowRight:()=>goAz=(goAz??az)+.35,ArrowUp:()=>goEl=clamp(goEl+.12,.05,1),ArrowDown:()=>goEl=clamp(goEl-.12,.05,1),'+':()=>goZoom=clamp(goZoom*1.15,.7,2.1),'=':()=>goZoom=clamp(goZoom*1.15,.7,2.1),'-':()=>goZoom=clamp(goZoom*.87,.7,2.1)}[e.key];if(!k)return;e.preventDefault();free();k();spin=0;swing=0;rest=4});
  canvas.addEventListener('pointerdown',e=>{touches.set(e.pointerId,[e.clientX,e.clientY]);canvas.setPointerCapture(e.pointerId);if(touches.size===2){const [p,q]=[...touches.values()];pinch=Math.hypot(p[0]-q[0],p[1]-q[1])/goZoom;moved=99;return}drag=true;moved=0;px=e.clientX;py=e.clientY;spin=0;goAz=null;if(swing>0){az-=Math.pow(swing,2)*.9;swing=0}});
  canvas.addEventListener('pointermove',e=>{
    if(touches.has(e.pointerId))touches.set(e.pointerId,[e.clientX,e.clientY]);
    if(touches.size===2){const [p,q]=[...touches.values()];goZoom=clamp(Math.hypot(p[0]-q[0],p[1]-q[1])/pinch,.7,2.1);return}
    if(drag){const dx=e.clientX-px,dy=e.clientY-py;px=e.clientX;py=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);{const now=performance.now(),h=Math.max(8,now-lastMove);lastMove=now;az-=dx*.007;spin=lerp(spin,clamp(-dx*.007/h*1000,-4,4),.35)}if(e.pointerType==='mouse')goEl=clamp(goEl+dy*.004,.05,1);if(moved>6)free();tip.hidden=true;return}
    if(e.pointerType!=='mouse')return;const f=pick(e);world?.hover(f);if(f)rest=1.2;canvas.style.cursor=f?'pointer':'grab';tip.hidden=!f;if(f){const r=canvas.getBoundingClientRect();tip.textContent=`Floor ${f} · ${areaFor(f).toLocaleString('en-US')} m² sample`;tip.style.transform=`translate(${Math.min(e.clientX-r.left+14,W-170)}px,${e.clientY-r.top-34}px)`}});
  const up=e=>{touches.delete(e.pointerId);if(!drag||touches.size)return;drag=false;rest=2.5;if(calm||performance.now()-lastMove>90)spin=0;if(moved<6&&e.type==='pointerup'){const f=pick(e),b=f&&document.querySelector(`[data-floor="${f}"]`);if(b&&!b.disabled)selectFloor(f)}};
  canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);canvas.addEventListener('pointerleave',()=>{tip.hidden=true;world?.hover(null)});
  canvas.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();goZoom=clamp(goZoom-e.deltaY*.003,.7,2.1)},{passive:false});
  document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{const map=b.dataset.view==='map';box.classList.toggle('map-active',map);document.getElementById('map-view').hidden=!map;document.querySelectorAll('[data-view]').forEach(v=>{v.classList.toggle('chosen',v===b);v.setAttribute('aria-pressed',String(v===b))});if(map){const i=document.querySelector('#map-view iframe');if(!i.src)i.src=i.dataset.src}});
  window.addEventListener('building-change',()=>{if(world||visible)build()});
}

// ================= Trang đầu: hình lớn, đổi tòa theo visual.js =================
function hero(){
  const canvas=document.getElementById('hero-view');if(!canvas)return;const cam=new THREE.PerspectiveCamera(30,2,20,5000);
  let renderer=null,world=null,id=null,W=0,H=0,az=.6,spin=0,grow=1,last=0,clock=0,on=false,hold=null,moved=0,lift=0;
  const size=()=>{const r=canvas.getBoundingClientRect();if(!r.width||!renderer)return;W=r.width;H=r.height;renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.75));renderer.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()};
  const load=()=>{if(!on||id===window.heroBuilding)return;const b=BUILDINGS.find(v=>v.id===window.heroBuilding);if(!b)return;if(!renderer){renderer=makeRenderer(canvas);renderer.clippingPlanes=[rise];size()}id=b.id;world?.dispose();world=new World(renderer,b);az=(world.home??.6)-.35;grow=calm?1:0;lift=1.5};
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(e=>{on=e.at(-1).isIntersecting;last=0;load()},{threshold:.05}).observe(canvas);window.addEventListener('hero-building',load);
  canvas.addEventListener('pointerdown',e=>{hold=e.clientX;moved=0;spin=0;canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{if(hold==null)return;const d=e.clientX-hold;hold=e.clientX;moved+=Math.abs(d);az-=d*.006;spin=clamp(-d*.3,-3,3)});
  ['pointerup','pointercancel'].forEach(k=>canvas.addEventListener(k,e=>{if(hold==null)return;hold=null;if(calm)spin=0;if(k==='pointerup'&&moved<5)document.getElementById('hero-open').click()}));
  function frame(now){
    requestAnimationFrame(frame);if(!on||!W||!world||document.hidden)return;const dt=last?Math.min(.06,(now-last)/1000):.016;last=now;const go=!calm&&!window.heroPaused;
    if(go)clock+=dt;if(grow<1)grow=Math.min(1,grow+dt/1.6);if(hold==null){az+=spin*dt;spin*=Math.exp(-dt*2.4);if(go)az+=dt*.11}
    if(go&&(lift-=dt)<0){lift=5;world.lift.to=5+Math.floor(Math.random()*(world.b.levels-5))}
    const keep=rise.constant;rise.constant=grow<1?ease(grow)*(world.top+30):1e4;if(grow<1)world.shadow=true;
    const tall=world.top+30,wide=Math.max(tall,250),fit=Math.max(wide*.64/Math.tan(cam.fov*Math.PI/360),(world.b.model.width+70)*.5/(Math.tan(cam.fov*Math.PI/360)*cam.aspect));
    aim(cam,az,.17,fit,wide*.4);world.tick(clock,dt);cam.updateMatrixWorld();for(const g of world.signs||[]){const q=clamp(g.position.distanceTo(cam.position)/900,.4,1.2);g.scale.set(g.userData.size[0]*q,g.userData.size[1]*q,1)}
    world.render(cam);rise.constant=keep;
  }
  requestAnimationFrame(frame);
}

// ================= Bước 2: thẻ tòa nhà =================
function cards(){
  const list=document.getElementById('building-cards');let renderer=null,busy=false;const worlds=new Map(),cam=new THREE.PerspectiveCamera(26,1.5,20,5000),live=new Set();
  const TW=720,TH=560;
  const init=()=>{if(renderer)return;renderer=makeRenderer(document.createElement('canvas'));renderer.setPixelRatio(1);renderer.setSize(TW,TH,false);cam.aspect=TW/TH;cam.updateProjectionMatrix();renderer.clippingPlanes=[rise]};
  function draw(c,dt){
    init();let w=worlds.get(c.b.id);if(w)worlds.delete(c.b.id);else w=new World(renderer,c.b,false);worlds.set(c.b.id,w);
    const keep=rise.constant;rise.constant=c.grow<1?ease(c.grow)*(w.top+30):1e4;
    {const k=Math.max(1,w.top/262);aim(cam,.62+c.turn,.17,800*k,124*k)};w.tick(c.t,dt);w.shadow=c.grow<1||!c.done;w.render(cam);c.ctx.drawImage(renderer.domElement,0,0);rise.constant=keep;if(c.grow>=1)c.done=true;
  }
  let last=0;function loop(now){
    const dt=last?Math.min(.06,(now-last)/1000):.016;last=now;
    let n=0;for(const c of live){if(!c.canvas.isConnected){live.delete(c);continue}if(!c.over&&++n>2)continue;if(c.grow<1)c.grow=Math.min(1,c.grow+dt/1.4);if(c.over&&!c.held()){c.t+=dt;c.speed=Math.min(1,c.speed+dt*2)}else c.speed=Math.max(0,c.speed-dt*2);c.turn+=dt*.45*c.speed;draw(c,dt);if(c.grow>=1&&!c.over&&c.speed<=0)live.delete(c)}
    for(const [id,w] of worlds)if(worlds.size>4&&![...live].slice(0,3).some(c=>c.b.id===id)){w.dispose();worlds.delete(id)}
    if(live.size)requestAnimationFrame(loop);else busy=false}
  const wake=c=>{live.add(c);if(!busy){busy=true;last=0;requestAnimationFrame(loop)}};
  const seen=new Set();
  function decorate(){
    list.querySelectorAll('.building-card').forEach(card=>{
      if(card.dataset.gl)return;card.dataset.gl='1';const b=BUILDINGS.find(x=>x.id===card.dataset.building),ph=card.querySelector('.building-photo');if(!b)return;
      const canvas=document.createElement('canvas');canvas.width=TW;canvas.height=TH;canvas.className='building-model';canvas.setAttribute('role','img');canvas.setAttribute('aria-label',`Illustrative 3D model of ${b.name}`);ph.prepend(canvas);ph.classList.add('has-model');
      const c={b,canvas,ctx:canvas.getContext('2d'),grow:calm||seen.has(b.id)?1:0,turn:0,t:0,speed:0,over:false,done:false};
      if(!calm){card.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){c.over=true;wake(c)}});card.addEventListener('pointerleave',()=>c.over=false);if(matchMedia('(hover:none)').matches)new IntersectionObserver(e=>{c.over=e.at(-1).intersectionRatio>.9;if(c.over)wake(c)},{threshold:[.5,.92]}).observe(canvas)}
      let hold=null;canvas.style.cursor='grab';canvas.style.touchAction='pan-y';canvas.addEventListener('pointerdown',e=>{hold=e.clientX;canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing'});canvas.addEventListener('pointermove',e=>{if(hold==null)return;c.turn-=(e.clientX-hold)*.011;hold=e.clientX;c.speed=0;wake(c)});['pointerup','pointercancel'].forEach(k=>canvas.addEventListener(k,()=>{hold=null;canvas.style.cursor='grab'}));c.held=()=>hold!=null;
      const io=new IntersectionObserver(e=>{if(e[0].isIntersecting){io.disconnect();seen.add(b.id);wake(c)}},{threshold:.15});io.observe(canvas);
    });
  }
  window.addEventListener('easylease-shortlist',decorate);decorate();
}

const probe=document.createElement('canvas').getContext('webgl2');
if(probe){probe.getExtension('WEBGL_lose_context')?.loseContext();explorer();hero();cards()}
else{const s=document.createElement('script');s.src='scene.js';document.body.append(s)}
