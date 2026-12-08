'use strict';
// Cargas = soma das ANILHAS (sem a barra)
const PAIR=[0,4,6,10];                 // por halter, usando dois
const ONE=[0,4,6,8,10,12,14,16,20];    // um halter só
// [id, nome, séries, min, max, tipo(p=par,o=um,b=corpo,t=tempo), carga inicial, descanso, dica]
const W={
A:[['bulg','Agachamento búlgaro',3,8,12,'p',0,75,'Pé de trás em apoio firme. Desça em 3 s. Repetições por perna.'],
['flex','1a · Flexão',3,8,15,'b',0,15,'Corpo reto, peito quase no chão. Faça a remada em seguida.'],
['rem1','1b · Remada com um braço',3,10,15,'o',12,75,'Apoie a outra mão, coluna reta, puxe o cotovelo ao quadril.'],
['stiff','Stiff com halteres',3,12,15,'p',10,75,'Joelhos levemente dobrados, quadril para trás, coluna reta.'],
['desenv','Desenvolvimento de ombros',2,10,15,'p',6,75,'Abdômen firme, sem arquear a lombar.'],
['prancha','Prancha',3,30,45,'t',0,45,'Segure o tempo, sem deixar o quadril cair.']],
B:[['goblet','Agachamento com halter no peito',3,12,20,'o',14,75,'Desça em 3 s e pause 1 s embaixo.'],
['stiff1','Stiff em uma perna',3,8,12,'o',10,60,'Use a parede para equilibrar. Repetições por perna.'],
['flexp','1a · Flexão com pés elevados',3,8,12,'b',0,15,'Pés no sofá ou cadeira firme.'],
['remc','1b · Remada curvada',3,12,15,'p',10,75,'Tronco inclinado, coluna reta.'],
['lat','2a · Elevação lateral',2,12,15,'p',0,15,'Suba até a altura dos ombros, sem balançar.'],
['rosca','2b · Rosca direta',2,10,15,'p',6,60,'Cotovelos junto ao corpo.']],
C:[['avanco','Avanço para trás',3,10,15,'p',4,75,'Passo longo para trás. Repetições por perna.'],
['quadril','Elevação de quadril em uma perna',3,10,15,'o',8,60,'Halter no quadril, aperte o glúteo no alto.'],
['flexs','1a · Flexão com pausa',3,8,12,'b',0,15,'Pare 2 s embaixo.'],
['pull','1b · Pullover no chão',3,12,15,'o',10,75,'Braços quase retos, leve o halter atrás da cabeça.'],
['pant','Panturrilha no degrau',3,12,20,'p',10,60,'Amplitude completa, pause no alto.'],
['martelo','2a · Rosca martelo',2,10,15,'p',6,15,'Palmas voltadas uma para a outra.'],
['tric','2b · Tríceps acima da cabeça',2,10,15,'o',8,60,'Segure um halter com as duas mãos, cotovelos fechados.']]};

const KEY='meutreino.v1';
const fresh=()=>({start:null,bar:0,sessions:[],body:[],draft:null});
let S=fresh();
try{S=Object.assign(S,JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){alert('Não foi possível salvar neste navegador.')}};
const $=s=>document.querySelector(s);
const esc=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const br=d=>String(d).split('-').reverse().join('/');
const week=()=>S.start?Math.max(1,Math.floor((new Date(today())-new Date(S.start))/6048e5)+1):1;
const nextDay=()=>{const l=S.sessions.at(-1);return l?{A:'B',B:'C',C:'A'}[l.day]:'A'};
const steps=t=>t==='p'?PAIR:ONE;
const loadText=(t,k)=>{if(t==='b'||t==='t')return 'Peso do corpo';const tot=+(k+(+S.bar||0)).toFixed(1);
 const base=k?k+' kg de anilhas':'só a barra';return (t==='p'?'Cada halter: ':'Um halter: ')+base+(S.bar?` (total ${tot} kg)`:'')};

// Progressão: topo em todas as séries sobe; abaixo do mínimo desce
function suggest(ex){
 const [id,,sets,min,max,type,init]=ex;
 const last=[...S.sessions].reverse().find(s=>s.ex[id]&&s.ex[id].some(x=>x.ok));
 if(!last)return {load:init,why:'carga inicial'};
 const done=last.ex[id].filter(x=>x.ok);
 const load=done.at(-1).load, L=steps(type), i=L.indexOf(load);
 const bw=type==='b'||type==='t';
 if(done.length>=Math.min(sets,last.week===1?2:sets)&&done.every(x=>x.reps>=max)){
  if(bw)return {load:0,why:type==='t'?'aumente a dificuldade':'faça mais lento ou com pausa'};
  return i<L.length-1?{load:L[i+1],why:'⬆ suba a carga'}:{load,why:'carga máxima: desça mais lento'};
 }
 if(!bw&&done.some(x=>x.reps<min)&&i>0)return {load:L[i-1],why:'⬇ reduza um pouco'};
 return {load,why:'mantenha e busque mais repetições'};
}

function draft(day){
 if(S.draft&&S.draft.day===day)return S.draft;
 const ex={};
 for(const e of W[day]){const s=suggest(e);ex[e[0]]=Array.from({length:week()===1?Math.min(2,e[2]):e[2]},()=>({load:s.load,reps:'',ok:false}))}
 return S.draft={day,ex};
}

let tab='treino',day=null,tick=null,lock=null,audio=null;
function beep(){try{navigator.vibrate&&navigator.vibrate(300);const o=audio.createOscillator();o.connect(audio.destination);o.frequency.value=880;o.start();o.stop(audio.currentTime+.25)}catch(e){}}
async function awake(){try{lock=await navigator.wakeLock.request('screen')}catch(e){}}
function stop(){clearInterval(tick);$('#timer').hidden=true;try{lock&&lock.release()}catch(e){}}
// phases: [rótulo, segundos]; usa o relógio para não atrasar em segundo plano
function run(phases){
 stop();try{audio=audio||new AudioContext();audio.resume()}catch(e){}
 awake();let i=0,end=Date.now()+phases[0][1]*1000;$('#timer').hidden=false;
 const draw=()=>{
  while(Date.now()>=end){i++;beep();if(i>=phases.length)return stop();end+=phases[i][1]*1000}
  const s=Math.ceil((end-Date.now())/1000);
  $('#tLabel').textContent=phases[i][0];$('#tTime').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
 tick=setInterval(draw,250);draw();
}
const rope=()=>{const w=week();return w<=2?[20,40,6]:w<=4?[30,30,8]:[40,20,8]};

const views={
treino(){
 day=day||(S.draft?S.draft.day:nextDay());const d=draft(day),[on,off,n]=rope();
 return `<div class="card hero"><h2>Semana ${week()} · Treino ${day}</h2><small>Próximo da sequência: ${nextDay()}. Termine cada série sobrando 1 a 3 repetições.${week()===1?' Nesta semana, 2 séries.':''}</small></div>
<div class="chips">${['A','B','C'].map(x=>`<button class="chip ${x===day?'on':''}" data-day="${x}">Treino ${x}</button>`).join('')}</div>
<div class="card"><h2>Aquecimento · 5 min</h2><small>Marcha no lugar, círculos de braço e quadril, 10 agachamentos e 8 flexões inclinadas.</small></div>`+
 W[day].map(e=>{const[id,name,,min,max,type,,rest,tip]=e,s=suggest(e);
 return `<div class="card"><h2>${name}</h2>${Anim.html(id,name)}<small>${d.ex[id].length} x ${min}-${max}${type==='t'?' segundos':' repetições'}</small><br>
<span class="load">${loadText(type,s.load)}</span> <small>${s.why}</small>
${d.ex[id].map((x,i)=>`<div class="set" data-ex="${id}" data-i="${i}" data-rest="${rest}"><small>${i+1}</small>
${type==='b'||type==='t'?'<small>corpo</small>':`<select aria-label="Anilhas em kg">${steps(type).map(k=>`<option value="${k}" ${k===x.load?'selected':''}>${k} kg</option>`).join('')}</select>`}
<input type="number" inputmode="numeric" min="0" placeholder="${type==='t'?'seg':'reps'}" value="${esc(x.reps)}">
<button class="ok ${x.ok?'on':''}" aria-label="Concluir série">✓</button></div>`).join('')}
<details><summary>Como fazer</summary><small>${tip}</small></details></div>`}).join('')+
 `<div class="card"><h2>Corda</h2>${Anim.html('corda','Corda')}<small>${on} s pulando / ${off} s descansando · ${n} rodadas. Só pule se não houver dor no pé ou no joelho.</small>
<button class="btn tonal full" id="rope">Iniciar cronômetro</button></div>
<button class="btn full" id="finish">Concluir treino ${day}</button>`;
},
peso(){
 const b=S.body,last=b.at(-1),cur=last?last.kg:96,first=b.length?b[0].kg:96;
 let chart='<small>Registre pelo menos 2 pesagens para ver o gráfico.</small>';
 if(b.length>1){const v=b.map(x=>x.kg),lo=Math.min(...v,85)-1,hi=Math.max(...v,85)+1;
  const y=k=>140-(k-lo)/(hi-lo)*130,x=i=>10+i*300/(b.length-1);
  chart=`<svg viewBox="0 0 320 150" role="img" aria-label="Evolução do peso"><line x1="10" x2="310" y1="${y(85)}" y2="${y(85)}" stroke="var(--ter)" stroke-dasharray="5"/>
<text x="12" y="${y(85)-4}" font-size="10" fill="var(--ter)">meta 85 kg</text>
<polyline fill="none" stroke="var(--p)" stroke-width="3" points="${v.map((k,i)=>x(i)+','+y(k)).join(' ')}"/></svg>`}
 const avg=b.slice(-4).reduce((a,x)=>a+x.kg,0)/Math.min(b.length,4);
 return `<div class="card hero"><h2>${cur.toFixed(1)} kg</h2><small>${b.length?`Média das últimas pesagens: ${avg.toFixed(1)} kg · Variação: ${(cur-first).toFixed(1)} kg · `:''}Faltam ${Math.max(0,cur-85).toFixed(1)} kg para 85 e ${Math.max(0,cur-80).toFixed(1)} kg para 80.</small></div>
<div class="card">${chart}</div>
<div class="card"><h2>Nova medida</h2><label for="kg">Peso (kg)</label><input id="kg" type="number" step="0.1" inputmode="decimal">
<label for="cm">Cintura (cm, opcional)</label><input id="cm" type="number" step="0.5" inputmode="decimal"><button class="btn full" id="addBody">Salvar</button></div>
${b.length?`<div class="card">${b.map((x,i)=>`<div class="row"><span>${br(esc(x.date))}</span><b>${+x.kg} kg${x.cm?' · '+ +x.cm+' cm':''}</b><button class="btn danger" data-delbody="${i}">Excluir</button></div>`).reverse().join('')}</div>`:''}`;
},
hist(){
 if(!S.sessions.length)return '<div class="card"><h2>Nenhum treino ainda</h2><small>Conclua o primeiro treino e ele aparece aqui.</small></div>';
 return S.sessions.map((s,i)=>`<div class="card"><h2>Treino ${esc(s.day)} · ${br(esc(s.date))}</h2>
${(W[s.day]||[]).map(e=>{const d=(s.ex[e[0]]||[]).filter(x=>x.ok);return d.length?`<div class="row"><span>${e[1].replace(/^\d\w · /,'')}</span><small>${d.map(x=>e[5]==='b'||e[5]==='t'?+x.reps:`${+x.reps}×${+x.load}kg`).join(', ')}</small></div>`:''}).join('')}
<button class="btn danger" data-delses="${i}">Excluir</button></div>`).reverse().join('');
},
guia(){
 return `<div class="card"><h2>Semana de treino</h2><ul><li>Segunda A, quarta B, sexta C</li><li>Em 1a/1b, alterne os exercícios</li><li>Desça o peso em 3 s</li><li>Joelho doeu ou inchou: pare e procure um profissional</li></ul></div>
<div class="card"><h2>Alimentação simples</h2><ul><li>Almoço e jantar: ½ salada e legumes, ¼ arroz e feijão, ¼ proteína</li><li>Café e lanche com proteína: ovo, leite, iogurte, frango</li><li>Linguiça até 1-2x por semana</li><li>1 refeição livre por semana</li><li>Doce em porção pequena, 2-3x por semana</li><li>Água no lugar de bebida adoçada</li></ul></div>
<div class="card"><h2>Fora do treino</h2><ul><li>Levante a cada hora no trabalho</li><li>7 a 8 mil passos por dia</li><li>Pelo menos 7 horas de sono</li></ul></div>
<div class="card"><h2>Ajustes</h2><label for="bar">Peso de cada barra vazia, com presilhas (kg)</label><input id="bar" type="number" step="0.1" min="0" value="${+S.bar||''}">
<label for="start">Início do plano</label><input id="start" type="date" value="${esc(S.start||today())}">
<button class="btn tonal full" id="export">Baixar backup</button><label for="import">Restaurar backup</label><input id="import" type="file" accept=".json,application/json"></div>`;
}};

function render(){
 $('#view').innerHTML=views[tab]();
 $('#sub').textContent=`${S.sessions.length} ${S.sessions.length===1?'treino concluído':'treinos concluídos'}`;
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab));
}
document.querySelector('nav').onclick=e=>{const b=e.target.closest('button');if(b){tab=b.dataset.tab;render();scrollTo(0,0)}};
$('#tStop').onclick=stop;
const view=$('#view');
view.addEventListener('input',e=>{
 const row=e.target.closest('.set');if(!row)return;
 const x=S.draft.ex[row.dataset.ex][row.dataset.i];
 if(e.target.tagName==='SELECT')x.load=+e.target.value;else x.reps=e.target.value;
 save();
});
view.addEventListener('change',e=>{
 const t=e.target;
 if(t.id==='bar'){S.bar=Math.max(0,+t.value||0);save()}
 if(t.id==='start'&&t.value){S.start=t.value;S.draft=null;save()}
 if(t.id==='import'&&t.files[0])t.files[0].text().then(txt=>{
  const d=JSON.parse(txt);
  const num=v=>typeof v==='number'&&isFinite(v);
  if(!Array.isArray(d.sessions)||!Array.isArray(d.body)||!d.sessions.every(s=>W[s.day]&&s.ex)||!d.body.every(b=>num(b.kg)))throw 0;
  if(!confirm('Substituir os dados atuais pelo backup?'))return;
  S=Object.assign(fresh(),d,{draft:null});day=null;save();render();
 }).catch(()=>alert('Arquivo de backup inválido.'));
});
view.addEventListener('click',e=>{
 const t=e.target.closest('button');if(!t)return;
 if(t.dataset.day){day=t.dataset.day;draft(day);save();render()}
 else if(t.classList.contains('ok')){
  const row=t.closest('.set'),x=S.draft.ex[row.dataset.ex][row.dataset.i];
  if(!x.ok&&!(+x.reps>0)){row.querySelector('input').focus();return}
  x.ok=!x.ok;t.classList.toggle('on',x.ok);save();
  if(x.ok)run([['Descanso',+row.dataset.rest]]);
 }
 else if(t.id==='rope'){const[on,off,n]=rope(),p=[['Prepare-se',10]];for(let i=1;i<=n;i++){p.push([`PULE · rodada ${i}/${n}`,on]);if(i<n)p.push(['Descanse',off])}run(p)}
 else if(t.id==='finish'){
  if(!Object.values(S.draft.ex).flat().some(x=>x.ok))return alert('Marque pelo menos uma série com ✓.');
  const ex={};for(const[k,v]of Object.entries(S.draft.ex))ex[k]=v.map(x=>({load:x.load,reps:+x.reps||0,ok:x.ok}));
  const w=week();S.start=S.start||today();S.sessions.push({date:today(),day,week:w,ex});S.draft=null;day=null;stop();save();tab='hist';render();scrollTo(0,0);
 }
 else if(t.id==='addBody'){
  const kg=+$('#kg').value,cm=+$('#cm').value;
  if(!(kg>=40&&kg<=250))return alert('Informe um peso válido.');
  S.body=S.body.filter(b=>b.date!==today());S.body.push({date:today(),kg,cm:cm||null});save();render();
 }
 else if(t.dataset.delbody&&confirm('Excluir esta medida?')){S.body.splice(+t.dataset.delbody,1);save();render()}
 else if(t.dataset.delses&&confirm('Excluir este treino?')){S.sessions.splice(+t.dataset.delses,1);S.draft=null;day=null;save();render()}
 else if(t.id==='export'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.download=`meu-treino-${today()}.json`;a.click()}
});
render();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
