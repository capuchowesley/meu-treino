'use strict';
// Animações em SVG. Ângulos em graus: 0 = direita, 90 = baixo, -90 = cima
const Anim=(()=>{
const R=Math.PI/180;
const at=(p,a,l)=>[p[0]+l*Math.cos(a*R),p[1]+l*Math.sin(a*R)];
const mix=(a,b,t)=>Array.isArray(a)?a.map((v,i)=>mix(v,b[i],t)):typeof a==='object'?Object.fromEntries(Object.keys(a).map(k=>[k,mix(a[k],b[k],t)])):a+(b-a)*t;
// membro: {f:[ang1,ang2]} ângulos, ou {to:[x,y],k:±1} alcança um ponto
function limb(root,s,l1,l2){
 if(s.f){const j=at(root,s.f[0],l1);return [root,j,at(j,s.f[1],l2)]}
 const dx=s.to[0]-root[0],dy=s.to[1]-root[1],d=Math.max(1,Math.min(Math.hypot(dx,dy),l1+l2-.01));
 const base=Math.atan2(dy,dx)/R,b=Math.acos(Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))))/R;
 const j=at(root,base+s.k*b,l1);return [root,j,at(root,base,d)];
}
const leg=(x,y)=>({to:[x,y],k:-1}), hang={f:[90,90]}, F=(a,b)=>({f:[a,b]});
// pose lateral: quadril, ângulo do tronco, pernas e braços [frente, fundo]
const P=(hip,torso,l1,l2,a1,a2)=>({hip,torso,l1,l2,a1,a2});
const stand=(arm)=>P([112,82],-88,leg(114,152),leg(108,152),arm,arm);
// corpo em prancha a partir do tornozelo e da altura do ombro
function plank(ax,ay,sy,arm){
 const a=-Math.asin((ay-sy)/120)/R, hip=at([ax,ay],a,72);
 return P(hip,a,F(a+180,a+180),F(a+180,a+180),arm,arm);
}
const floorArm=x=>({to:[x,154],k:1});
const chair=(x,y,w)=>`<path class="prop" d="M${x} ${y}h${w}M${x+5} ${y}V154M${x+w-5} ${y}V154"/>`;
// tempos: [ida, pausa em B, volta, pausa em A] e rótulos
const down3={t:[3,.4,1.2,.4],l:['Desça em 3 s','','Suba','']};
const lift={t:[1.2,.5,3,.3],l:['Suba','Segure','Desça em 3 s','']};
const pull={t:[1.2,.6,3,.3],l:['Puxe','Aperte','Volte em 3 s','']};

const X={
bulg:{...down3,db:'end2',prop:chair(40,116,34),
 A:P([108,88],-80,leg(138,152),leg(62,112),hang,hang),B:P([104,114],-72,leg(138,152),leg(62,112),hang,hang)},
flex:{...down3,prop:'',A:plank(50,146,106,floorArm(166)),B:plank(50,146,140,floorArm(166))},
flexp:{...down3,prop:chair(24,116,36),A:plank(44,112,106,floorArm(166)),B:plank(44,112,138,floorArm(166))},
flexs:{...down3,t:[3,2,1.2,.4],l:['Desça em 3 s','Pausa 2 s','Suba',''],prop:'',A:plank(50,146,106,floorArm(166)),B:plank(50,146,140,floorArm(166))},
prancha:{t:[2,0,2,0],l:['Segure','Segure','Segure','Segure'],A:plank(50,146,128,F(90,0)),B:plank(50,146,130,F(90,0))},
rem1:{...pull,db:'end1',prop:chair(150,117,40),
 A:P([95,90],-15,leg(80,152),leg(112,152),hang,{to:[166,115],k:1}),B:P([95,90],-15,leg(80,152),leg(112,152),F(172,98),{to:[166,115],k:1})},
remc:{...pull,db:'end2',A:P([95,90],-30,leg(114,152),leg(108,152),hang,hang),B:P([95,90],-30,leg(114,152),leg(108,152),F(160,95),F(160,95))},
stiff:{...down3,db:'end2',A:stand(hang),B:P([90,89],-12,leg(114,152),leg(108,152),hang,hang)},
stiff1:{...down3,db:'end1',prop:'<path class="prop" d="M164 20V154"/>',
 A:P([112,82],-88,leg(114,152),F(94,92),hang,{to:[162,62],k:1}),B:P([104,87],-8,leg(114,152),F(174,176),hang,{to:[162,74],k:1})},
goblet:{...down3,t:[3,1,1.2,.4],l:['Desça em 3 s','Pausa 1 s','Suba',''],db:'goblet',A:stand(F(75,-50)),B:P([88,116],-62,leg(114,152),leg(108,152),F(80,-45),F(80,-45))},
avanco:{...down3,t:[2,.4,1.2,.4],l:['Passo atrás','','Volte',''],db:'end2',
 A:P([122,82],-88,leg(122,152),leg(127,152),hang,hang),B:P([98,112],-86,leg(60,147),leg(127,152),hang,hang)},
quadril:{...lift,db:'hip',A:P([108,148],180,leg(142,152),F(-32,-32),F(4,0),F(4,0)),B:P([102,122],150,leg(142,152),F(-30,-30),F(4,0),F(4,0))},
pull:{...down3,t:[3,.4,1.4,.4],l:['Leve atrás','','Volte',''],db:'one',
 A:P([128,148],180,leg(164,152),leg(158,152),F(-88,-90),F(-88,-90)),B:P([128,148],180,leg(164,152),leg(158,152),F(-170,-182),F(-170,-182))},
pant:{...lift,db:'end2',prop:'<path class="prop" d="M116 141h48v13h-48z"/>',toe:[122,141],
 A:P([111,74],-88,leg(110,145),leg(110,145),hang,hang),B:P([115,58],-88,leg(114,129),leg(114,129),hang,hang)},
rosca:{...lift,db:'end2',A:stand(F(90,86)),B:stand(F(92,-62))},
martelo:{...lift,db:'hammer',A:stand(F(90,86)),B:stand(F(92,-62))},
tric:{...lift,l:['Estenda','Segure','Desça em 3 s',''],db:'one',A:stand(F(-68,128)),B:stand(F(-72,282))},
// vista de frente: ângulos do braço direito (o esquerdo é espelhado)
desenv:{...lift,front:true,A:{arm:[25,-90]},B:{arm:[-76,-96]}},
lat:{...lift,front:true,A:{arm:[84,82]},B:{arm:[4,2]}},
corda:{front:true,rope:true,t:[.6],l:['Saltos baixos']}
};

const line=(pts,cls)=>`<polyline class="${cls}" points="${pts.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ')}"/>`;
const head=p=>`<circle class="head" cx="${p[0]}" cy="${p[1]}" r="11"/>`;
const plate=p=>`<circle class="db" cx="${p[0]}" cy="${p[1]}" r="8"/><circle class="pin" cx="${p[0]}" cy="${p[1]}" r="2.5"/>`;
const bell=(p,a)=>`<g class="bell" transform="translate(${p[0]} ${p[1]}) rotate(${a})"><path d="M-11 0H11"/><rect x="-13" y="-8" width="6" height="16" rx="2"/><rect x="7" y="-8" width="6" height="16" rx="2"/></g>`;

function side(x,s){
 const sh=at(s.hip,s.torso,48),far=p=>[p[0]-3,p[1]-2];
 const L1=limb(s.hip,s.l1,36,36),L2=limb(s.hip,s.l2,36,36),A1=limb(sh,s.a1,25,25),A2=limb(sh,s.a2,25,25);
 const lying=Math.abs(s.torso)>140;
 const foot=L=>x.toe?[L[2],x.toe]:x===X.flex||x===X.flexs||x===X.flexp||x===X.prancha?[L[2],[L[2][0]-2,L[2][1]+8]]:[L[2],[L[2][0]+10,L[2][1]+1]];
 let o=(x.prop||'')+line(A2.map(far),'far')+line(L2,'far')+line(foot(L2),'far');
 if(x.db==='end2')o+=plate(far(A2[2]));
 o+=line([s.hip,sh],'torso')+head(at(sh,lying?180:s.torso,lying?16:17))+line(L1,'near')+line(foot(L1),'near')+line(A1,'halo')+line(A1,'near arm');
 const h=A1[2];
 if(x.db==='end1'||x.db==='end2')o+=plate(h);
 if(x.db==='hammer')o+=bell(h,Math.atan2(h[1]-A1[1][1],h[0]-A1[1][0])/R+90);
 if(x.db==='goblet')o+=bell([h[0]+3,h[1]],90);
 if(x.db==='one')o+=bell(h,Math.atan2(h[1]-A1[1][1],h[0]-A1[1][0])/R);
 if(x.db==='hip')o+=plate([s.hip[0],s.hip[1]-11]);
 return o;
}
function front(x,s,clock){
 let lift=0,arm=s&&s.arm,rope='';
 if(x.rope){const w=clock/x.t[0]*2*Math.PI;lift=Math.max(0,Math.cos(w))*9;arm=[70,20]}
 const y=v=>v-lift,hipY=y(84),shY=y(40);
 let o='',hands=[];
 for(const d of[1,-1]){
  const sh=[120+16*d,shY],m=a=>d>0?a:180-a,A=limb(sh,F(m(arm[0]),m(arm[1])),25,25);
  hands.push(A[2]);
  o+=line([[120+8*d,hipY],[120+10*d,y(118)],[120+11*d,y(152)],[120+19*d,y(153)]],'near')+line(A,'near arm');
 }
 o+=line([[120,hipY],[120,shY]],'torso')+line([[104,shY],[136,shY]],'near')+line([[112,hipY],[128,hipY]],'near')+head([120,y(23)]);
 if(x.rope){
  const w=clock/x.t[0]*2*Math.PI,cy=80+Math.cos(w)*118;
  rope=`<path class="rope" d="M${hands[1]}C${hands[1][0]-45} ${cy} ${hands[0][0]+45} ${cy} ${hands[0]}"/>`;
  return Math.sin(w)>0?rope+o:o+rope;
 }
 return o+hands.map(h=>bell(h,0)).join('');
}
function frame(id,clock){
 const x=X[id];
 if(x.rope)return {svg:front(x,null,clock),label:x.l[0]};
 const total=x.t.reduce((a,b)=>a+b,0);let c=clock%total,i=0;
 while(c>x.t[i]){c-=x.t[i];i++}
 const k=x.t[i]?c/x.t[i]:0,e=(1-Math.cos(Math.PI*k))/2,t=[e,1,1-e,0][i];
 const s=mix(x.A,x.B,t);
 return {svg:x.front?front(x,s):side(x,s),label:x.l[i]||x.l[(i+3)%4]};
}

const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const html=(id,name)=>`<button class="demo" data-anim="${id}" data-paused="${still?1:''}" aria-label="Animação: ${name}. Toque para pausar ou continuar">
<svg viewBox="0 -24 240 186" aria-hidden="true"><path class="floor" d="M16 156H224"/><g></g></svg><span></span><em></em></button>`;
function paint(el,clock){
 const f=frame(el.dataset.anim,clock);
 el.querySelector('g').innerHTML=f.svg;
 el.querySelector('span').textContent=f.label;
 el.querySelector('em').textContent=el.dataset.paused?'▶':'❚❚';
}
let last=0;
function loop(now){
 const dt=Math.min(.1,(now-last)/1000||0);last=now;
 for(const el of document.querySelectorAll('.demo')){
  const r=el.getBoundingClientRect();
  if(r.bottom<0||r.top>innerHeight)continue;
  if(!el.dataset.paused)el.clock=(el.clock||0)+dt;
  paint(el,el.clock||0);
 }
 requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
document.addEventListener('click',e=>{const el=e.target.closest('.demo');if(el)el.dataset.paused=el.dataset.paused?'':'1'});
return {html,paint};
})();
