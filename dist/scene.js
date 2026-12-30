(()=>{
let ctx=document.getElementById('view').getContext('2d'),mark=()=>selected;const canvas=document.getElementById('view'),scene=canvas.parentElement;let W=800,H=620,dpr=1,angle=.58,zoom=1,auto=false,drag=false,lastX=0,moved=false,hit=[],world=[],lastSelected=-1,dirty=true,lastTime=0;
const p=(x,y,z)=>[x,y,z];
function face(points,color,floor=0){world.push({points,color,floor})}
function box(x,y,z,w,h,d,c){const a=Array.isArray(c)?c:[c,c,c];face([p(x,y,z),p(x+w,y,z),p(x+w,y+h,z),p(x,y+h,z)],a[0]);face([p(x+w,y,z),p(x+w,y,z+d),p(x+w,y+h,z+d),p(x+w,y+h,z)],a[1]);face([p(x,y,z+d),p(x,y,z),p(x,y+h,z),p(x,y+h,z+d)],a[1]);face([p(x,y,z+d),p(x+w,y,z+d),p(x+w,y+h,z+d),p(x,y+h,z+d)],a[0]);face([p(x,y+h,z),p(x+w,y+h,z),p(x+w,y+h,z+d),p(x,y+h,z+d)],a[2])}
function footprint(x,z,w,d,c=5){return [[x+c,z],[x+w-c,z],[x+w,z+c],[x+w,z+d-c],[x+w-c,z+d],[x+c,z+d],[x,z+d-c],[x,z+c]]}
function prism(fp,y,h,c,floor=0){fp.forEach((a,i)=>{let b=fp[(i+1)%fp.length];face([p(a[0],y,a[1]),p(b[0],y,b[1]),p(b[0],y+h,b[1]),p(a[0],y+h,a[1])],Array.isArray(c)?c[i%c.length]:c,floor)});face(fp.map(a=>p(a[0],y+h,a[1])),Array.isArray(c)?c[0]:c)}
function tree(x,z,s=1){box(x-1,0,z-1,2,12*s,2,['#7c7764','#696857','#a5a086']);world.push({tree:p(x,18*s,z),radius:9*s})}
function glass(fp,y,h,nFloors,startFloor){fp.forEach((a,side)=>{const b=fp[(side+1)%fp.length],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),n=Math.max(2,Math.round(len/3.7));for(let f=0;f<nFloors;f++)for(let k=0;k<n;k++){const t0=k/n,t1=(k+1)/n,fy=y+f*h/nFloors,fh=h/nFloors-.22,ref=Math.sin((k/n)*7+side*1.8+f*.13)*.5+.5;const top=f/nFloors,sideDark=side===0||side===4?0:10,r=Math.round(40+top*28+ref*25-sideDark),g=Math.round(69+top*33+ref*23-sideDark),bl=Math.round(91+top*42+ref*26-sideDark);const q=(t,v)=>p(a[0]+dx*t,v,a[1]+dz*t);let floor=startFloor+f;face([q(t0,fy),q(t1,fy),q(t1,fy+fh),q(t0,fy+fh)],`rgb(${r},${g},${bl})`,floor);const m=.005;face([q(t0,fy),q(t0+m,fy),q(t0+m,fy+fh),q(t0,fy+fh)],'#a8b5bc',floor)}})}
function neighbor(x,z,w,d,h){box(x,0,z,w,h,d,['#a7b4b9','#8b9ca5','#c4ccd0']);for(let y=10;y<h-5;y+=9){face([p(x,y,z+d+.1),p(x+w,y,z+d+.1),p(x+w,y+2,z+d+.1),p(x,y+2,z+d+.1)],'#82949f')}for(let k=4;k<w;k+=9)box(x+k,0,z+d,1,h,.5,['#d4dbdc','#bec9cd','#dde2e3'])}
function build(){world=[];const cfg=window.currentBuilding.model,base=cfg.podium+3.3,roof=base+cfg.height;
 // Context is schematic; Google Maps itself remains in the separate live map view.
 box(-245,-7,-135,490,6,290,['#bec8c5','#b3c0bc','#d8ded9']);if(window.currentBuilding.district==='thu-thiem')face([p(-440,-6,-260),p(-245,-6,-260),p(-245,-6,250),p(-440,-6,250)],'#8db8cb');face([p(-245,-5,-135),p(-232,-5,-135),p(-232,-5,155),p(-245,-5,155)],'#becbb8');
 box(-240,-6,112,480,1,42,['#697981','#6b7d83','#7e8b91']);box(108,-5,-135,34,1,250,['#7d8b91','#7d8b91','#8d999d']);for(let x=-225;x<230;x+=26)face([p(x,-4.5,132),p(x+12,-4.5,132),p(x+12,-4.5,133),p(x,-4.5,133)],'#e8e9e4');for(let z=-120;z<115;z+=25)face([p(125,-3.5,z),p(126,-3.5,z),p(126,-3.5,z+10),p(125,-3.5,z+10)],'#eef0e9');
 neighbor(151,-90,38,42,176);neighbor(196,-122,32,40,212);neighbor(-174,-110,30,37,78);
 box(-104,-1,-69,202,3,166,['#b0bcb4','#a4b4ab','#e0e4df']);
 const podium=footprint(-cfg.width/2-19,-cfg.depth/2-14,cfg.width+38,cfg.depth+28,8),tower=footprint(-cfg.width/2,-cfg.depth/2,cfg.width,cfg.depth,cfg.chamfer);
 prism(podium,2,cfg.podium,['#4b6674','#3a5362','#6d8390','#526a78']);glass(podium,3,cfg.podium-2,4,1);prism(podium,cfg.podium+2,1.3,'#b9bdb2');
 glass(tower,base,cfg.height,window.currentBuilding.levels-4,5);prism(tower,roof,4,['#6e8696','#506c7e','#8da2af','#6d8799']);
 // Slim roof trim and vertical corner fins, matching the observed exterior character.
 prism(tower,roof+4,.6,'#9ba8ae');for(const [x,z]of tower)box(x-.45,base,z-.45,.9,cfg.height+4,.9,['#a4afb6','#7f909d','#d8d8cb']);
 // Reflective recessed feature at the building corner.
 if(window.currentBuilding.id==='hallmark')face([p(62,35,36),p(57,35,41),p(57,257,41),p(62,257,36)],'#264452');
 box(-42,5,63,73,1.1,14,['#a9b3b4','#748c96','#c3cbcb']);for(let x=-36;x<=26;x+=31)box(x,0,72,1,5,1,['#9faba8','#889b96','#b9c6bf']);
 // Planters and a planted podium terrace.
 for(let x=-68;x<75;x+=19){box(x,cfg.podium+3.4,49,13,1.8,5,['#6e8370','#607761','#a0ad88'])}
 for(let z=-85;z<=92;z+=35){tree(-115,z,.8);tree(94,z,.62)}for(let x=-90;x<=80;x+=29)tree(x,96,.56);
 // Cars on the access road provide human scale.
 for(let [x,z,c]of[[-125,122,'#e9edee'],[26,144,'#344958'],[165,122,'#c7cdd0']]){box(x,0,z,13,3.5,6,[c,c,'#d7e0e3']);box(x+3,3.5,z+.6,7,2,4.8,['#6c8b9d','#577184','#9bb1bc'])}
}
function project(a){const x=a[0]*Math.cos(angle)-a[2]*Math.sin(angle),z=a[0]*Math.sin(angle)+a[2]*Math.cos(angle),s=Math.min(W/530,H/420)*zoom;return [W*.50+x*s,H*.86+z*.31*s-a[1]*s,z+a[1]*.32]}
function resize(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;W=r.width;H=r.height;dpr=Math.min(devicePixelRatio||1,2);canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);dirty=true}new ResizeObserver(resize).observe(canvas);
function path(ps){ctx.beginPath();ps.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath()}
function paint(){ctx.clearRect(0,0,W,H);let sky=ctx.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#c4ddeb');sky.addColorStop(.65,'#eaf0f1');sky.addColorStop(1,'#cdd8d3');ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);const projected=world.map(f=>{if(f.tree){const q=project(f.tree);return {...f,q,depth:q[2]}}let ps=f.points.map(project);return {...f,ps,depth:ps.reduce((s,q)=>s+q[2],0)/ps.length}}).sort((a,b)=>a.depth-b.depth);hit=[];
 for(const f of projected){if(f.tree){const r=f.radius*Math.min(W/530,H/420)*zoom;const g=ctx.createRadialGradient(f.q[0]-r*.35,f.q[1]-r*.4,1,f.q[0],f.q[1],r);g.addColorStop(0,'#7c9b72');g.addColorStop(.7,'#56795d');g.addColorStop(1,'#3c6251');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(f.q[0],f.q[1],r,r*1.15,0,0,Math.PI*2);ctx.fill();continue}path(f.ps);ctx.fillStyle=f.floor===mark()?'#bdab6e':f.color;ctx.fill();if(f.floor){ctx.strokeStyle=f.floor===mark()?'#ddd4aa':'#bccad117';ctx.lineWidth=f.floor===mark()?.5:.3;ctx.stroke();hit.push(f)}}
 const cfg=window.currentBuilding.model,q=project(p(-12,cfg.podium+cfg.height+10,cfg.depth/2));ctx.save();ctx.font='600 9px Arial';ctx.textAlign='center';ctx.fillStyle='#f4eee0';ctx.shadowColor='#25374b';ctx.shadowBlur=2;ctx.fillText(window.currentBuilding.name.toUpperCase(),q[0],q[1]-3);ctx.restore();
 if(ctx.canvas===canvas){ctx.font='11px Arial';ctx.fillStyle='#526d7b';ctx.fillText('Illustrative model · Approximate dimensions and surroundings',20,H-69)}
}
function frame(t){if(t-lastTime>32){if(auto&&!drag&&!document.hidden&&!scene.classList.contains('map-active')){angle+=.003;dirty=true}if(lastSelected!==selected){lastSelected=selected;dirty=true}if(dirty){paint();dirty=false}lastTime=t}requestAnimationFrame(frame)}build();resize();requestAnimationFrame(frame);
canvas.onpointerdown=e=>{drag=true;moved=false;lastX=e.clientX;canvas.setPointerCapture(e.pointerId)};canvas.onpointermove=e=>{if(!drag)return;const dx=e.clientX-lastX;if(Math.abs(dx)>1)moved=true;angle+=dx*.008;lastX=e.clientX;dirty=true};canvas.onpointerup=e=>{drag=false;if(moved)return;const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*dpr,y=(e.clientY-r.top)*dpr;for(let i=hit.length-1;i>=0;i--){path(hit[i].ps);if(ctx.isPointInPath(x,y)){const b=document.querySelector(`[data-floor="${hit[i].floor}"]`);if(b&&!b.disabled)selectFloor(hit[i].floor);break}}};canvas.onpointercancel=()=>drag=false;canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.65,Math.min(1.5,zoom-e.deltaY*.001));dirty=true},{passive:false});
document.getElementById('reset').onclick=()=>{angle=.58;zoom=1;dirty=true};const rotate=document.getElementById('rotate');rotate.textContent='Auto-rotate';rotate.setAttribute('aria-pressed','false');rotate.onclick=()=>{auto=!auto;rotate.textContent=auto?'Stop rotation':'Auto-rotate';rotate.setAttribute('aria-pressed',String(auto));dirty=true};
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{const map=b.dataset.view==='map';scene.classList.toggle('map-active',map);document.getElementById('map-view').hidden=!map;document.querySelectorAll('[data-view]').forEach(v=>{v.classList.toggle('chosen',v===b);v.setAttribute('aria-pressed',String(v===b))});if(map){const iframe=document.querySelector('#map-view iframe');if(!iframe.src)iframe.src=iframe.dataset.src}else dirty=true});
// Thẻ tòa nhà: vẽ một hình tĩnh cho mỗi thẻ bằng cùng bộ vẽ 2D, khi thẻ cuộn vào màn hình.
function snapshot(b,cv){const keep={ctx,mark,W,H,angle,zoom,world,hit,b:window.currentBuilding};try{window.currentBuilding=b;ctx=cv.getContext('2d');mark=()=>-1;W=cv.width/1.5;H=cv.height/1.5;angle=.58;zoom=.95;ctx.setTransform(1.5,0,0,1.5,0,0);build();paint()}finally{({ctx,mark,W,H,angle,zoom,world,hit}=keep);window.currentBuilding=keep.b}}
function decorate(){document.querySelectorAll('#building-cards .building-card').forEach(card=>{if(card.dataset.gl)return;const b=BUILDINGS.find(v=>v.id===card.dataset.building),ph=card.querySelector('.building-photo');if(!b)return;card.dataset.gl='1';const cv=document.createElement('canvas');cv.width=720;cv.height=560;cv.className='building-model';cv.setAttribute('role','img');cv.setAttribute('aria-label',`Illustrative model of ${b.name}`);ph.prepend(cv);ph.classList.add('has-model');const io=new IntersectionObserver(e=>{if(e.some(x=>x.isIntersecting)){io.disconnect();snapshot(b,cv)}},{threshold:.1});io.observe(cv)})}
window.addEventListener('easylease-shortlist',decorate);decorate();
const heroCv=document.getElementById('hero-view');function hero(){const b=BUILDINGS.find(v=>v.id===window.heroBuilding),r=heroCv?.getBoundingClientRect();if(!b||!r.width)return;heroCv.width=Math.round(r.width*1.5);heroCv.height=Math.round(r.height*1.5);snapshot(b,heroCv)}window.addEventListener('hero-building',hero);hero();
// Redraw the fallback when a responsive layout changes, or the office tab becomes visible.
if(heroCv)new ResizeObserver(hero).observe(heroCv);
window.buildingShot=()=>{const c=document.createElement('canvas');c.width=720;c.height=560;snapshot(window.currentBuilding,c);return c};
window.addEventListener('building-change',()=>{build();angle=.58;zoom=1;dirty=true;resize()});
})();
