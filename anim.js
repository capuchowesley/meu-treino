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
 const shin=L=>Math.atan2(L[2][1]-L[1][1],L[2][0]-L[1][0])/R;
 const foot=L=>x.footA?[L[2],at(L[2],s.fa,12)]:x.perp?[L[2],at(L[2],shin(L)-90,10)]:x.toe?[L[2],x.toe]:x===X.flex||x===X.flexs||x===X.flexp||x===X.prancha?[L[2],[L[2][0]-2,L[2][1]+8]]:[L[2],[L[2][0]+10,L[2][1]+1]];
 let o=(x.prop||'')+line(A2.map(far),'far')+line(L2,'far')+line(foot(L2),'far');
 if(x.db==='end2')o+=plate(far(A2[2]));
 o+=line([s.hip,sh],'torso')+head(at(sh,lying?180:s.torso,lying?16:17))+line(L1,'near')+line(foot(L1),'near')+line(A1,'halo')+line(A1,'near arm');
 const h=A1[2];
 if(x.db==='end1'||x.db==='end2')o+=plate(h);
 if(x.db==='hammer')o+=bell(h,Math.atan2(h[1]-A1[1][1],h[0]-A1[1][0])/R+90);
 if(x.db==='goblet')o+=bell([h[0]+3,h[1]],90);
 if(x.db==='one')o+=bell(h,Math.atan2(h[1]-A1[1][1],h[0]-A1[1][0])/R);
 if(x.db==='hip')o+=plate([s.hip[0],s.hip[1]-11]);
 if(x.extra)o+=x.extra({sh,hip:s.hip,hand:h,knee:L1[1],ankle:L1[2],toe:foot(L1)[1]});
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
return {html,paint,setup:()=>Anim.gym(X,{P,F,leg,stand,hang,at,down3,lift,pull})};
})();

// ===== Academia =====
// (as poses são registradas por Anim.setup no fim deste arquivo)
Anim.gym=(X,{P,F,leg,stand,hang,at,down3,lift,pull})=>{
 const dot=(p,r)=>`<circle class="db" cx="${p[0]}" cy="${p[1]}" r="${r}"/><circle class="pin" cx="${p[0]}" cy="${p[1]}" r="3"/>`;
 const path=d=>`<path class="prop" d="${d}"/>`;
 const cable=(x,y)=>j=>`<path class="rope" d="M${x} ${y}L${j.hand}"/>`+dot(j.hand,5);
 const seat=path('M72 120H122M96 120V154M78 120L72 62');
 const back=j=>dot([j.sh[0]-5,j.sh[1]+3],13);
 const ankle=dx=>j=>dot([j.ankle[0]+dx[0],j.ankle[1]+dx[1]],7);
 const sit=(l,a=F(95,60))=>P([95,112],-95,l,l,a,a);
 const rack=F(108,-58);
 X.g_agach={...down3,A:stand(rack),B:P([90,112],-55,leg(114,152),leg(108,152),rack,rack),extra:back};
 X.g_pantp={...X.pant,db:'',A:{...X.pant.A,a1:rack,a2:rack},B:{...X.pant.B,a1:rack,a2:rack},extra:back};
 X.g_rdl={...X.stiff,db:'',extra:j=>dot(j.hand,13)};
 X.g_desm=X.desenv;X.g_bulg=X.bulg;X.g_rem1=X.rem1;X.g_rosca=X.rosca;
 X.g_ext={...lift,perp:true,prop:seat,A:sit(F(0,92)),B:sit(F(0,6)),extra:ankle([0,0])};
 X.g_flexc={...pull,perp:true,prop:seat,A:sit(F(-3,4)),B:sit(F(0,112)),extra:ankle([-2,2])};
 X.g_pants={...lift,toe:[142,146],prop:seat+path('M138 148h26v6h-26z'),A:sit(leg(128,147)),B:sit(leg(131,134)),
  extra:j=>`<rect class="db" x="${j.knee[0]-12}" y="${j.knee[1]-13}" width="20" height="8" rx="3"/>`};
 const row=a=>P([80,118],-86,leg(142,128),leg(142,128),a,a);
 X.g_remb={...pull,perp:true,prop:path('M60 126H104M82 126V154M152 108L148 146'),A:row(F(18,2)),B:row(F(118,4)),extra:cable(186,92)};
 const pd=a=>P([110,114],-100,F(0,90),F(0,90),a,a);
 X.g_pux={...pull,prop:path('M92 122H130M111 122V154'),A:pd(F(-68,-76)),B:pd(F(82,-70)),extra:cable(124,-22)};
 const kn=(t,a)=>P([105,116],t,F(90,180),F(90,180),a,a);
 X.g_abd={...lift,l:['Enrole','Segure','Volte em 3 s',''],perp:true,A:kn(-80,F(25,-100)),B:kn(-18,F(87,-38)),extra:cable(180,-22)};
 const lp=(x,y,fa)=>({...P([80,128],-145,leg(x,y),leg(x,y),F(100,25),F(100,25)),fa});
 const plat=j=>{const a=at(j.toe,-135,18),b=at(j.toe,45,22);return `<path class="bell" d="M${a}L${b}"/>`};
 X.g_leg={...down3,perp:true,prop:path('M32 106L86 140M60 124V154'),A:lp(130,86,-130),B:lp(108,106,-130),extra:plat};
 X.g_pantl={...lift,l:['Empurre','Segure','Volte em 3 s',''],footA:true,prop:path('M32 106L86 140M60 124V154'),A:lp(128,88,-115),B:lp(128,88,-52),extra:plat};
 const bench=path('M62 132H142M74 132V154M130 132V154');
 const press=a=>P([128,124],182,leg(160,152),leg(156,152),a,a);
 X.g_supino={...down3,db:'end2',prop:bench,A:press(F(-92,-90)),B:press(F(62,-88))};
 const inc=a=>P([118,128],-148,leg(152,152),leg(148,152),a,a);
 X.g_supi={...down3,db:'end2',prop:path('M66 108L122 138H142M96 126V154'),A:inc(F(-92,-90)),B:inc(F(68,-84))};
 const th=(h,t)=>P(h,t,leg(150,152),leg(146,152),{to:[h[0]+3,h[1]-9],k:1},{to:[h[0]+3,h[1]-9],k:1});
 X.g_pelv={...lift,prop:path('M40 124H70M46 124V154M64 124V154'),A:th([107,145],214),B:th([116,119],181),extra:j=>dot([j.hip[0],j.hip[1]-9],13)};
 const prone=s=>P([110,122],0,F(180,s),F(180,s),F(95,55),F(95,55));
 X.g_flexm={...pull,l:['Puxe','Aperte','Volte em 3 s',''],perp:true,prop:path('M68 131H166M82 131V154M150 131V154'),A:prone(182),B:prone(290),extra:ankle([0,0])};
 X.g_tric={...lift,l:['Empurre','Segure','Volte em 3 s',''],A:stand(F(96,-35)),B:stand(F(94,86)),extra:cable(142,-22)};
};
Anim.setup();
