'use strict';
/* ===== Evolução ===== */
const MES=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const num=(v,d=1)=>v==null?'–':v.toLocaleString('pt-BR',{maximumFractionDigits:d});
const short=d=>d.slice(8,10)+'/'+d.slice(5,7);
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const EXS=Object.values(W).flat();
const exName=e=>e[1].replace(/^\d\w · /,'');
let evoEx='goblet';

// pts: [{l: rótulo, v: valor}] — série única; toque no ponto mostra o valor
function chart(title,unit,pts,bar){
 if(!pts.length)return `<h2>${title}</h2><small>Ainda sem dados.</small>`;
 const vs=pts.map(p=>p.v);
 let lo=bar?0:Math.min(...vs),hi=Math.max(...vs,bar?4:-Infinity);
 if(!bar){const pad=(hi-lo)*.15||1;lo=Math.max(0,lo-pad);hi+=pad}
 const n=pts.length,x=i=>bar?36+(i+.5)*276/n:n===1?174:40+i*268/(n-1),y=v=>130-(v-lo)/(hi-lo)*112;
 const grid=[lo,(lo+hi)/2,hi].map(v=>`<line class="grid" x1="34" x2="314" y1="${y(v)}" y2="${y(v)}"/><text x="30" y="${y(v)+3}" text-anchor="end">${num(v)}</text>`).join('');
 const marks=bar
  ?pts.map((p,i)=>{const w=Math.min(24,276/n-4),t=y(p.v),h=130-t,r=Math.min(4,h);return h?`<path class="bar" d="M${x(i)-w/2} 130V${t+r}q0-${r} ${r}-${r}h${w-2*r}q${r} 0 ${r} ${r}V130z"/>`:''}).join('')
  :`<polyline class="ln" points="${pts.map((p,i)=>x(i)+','+y(p.v)).join(' ')}"/>`+(n<=30?pts.map((p,i)=>`<circle class="dot" cx="${x(i)}" cy="${y(p.v)}" r="4"/>`).join(''):'');
 const hit=pts.map((p,i)=>`<rect class="hit" x="${x(i)-138/n}" y="10" width="${276/n}" height="124" data-tip="${p.l}: ${num(p.v)} ${unit}"><title>${p.l}: ${num(p.v)} ${unit}</title></rect>`).join('');
 const xl=(bar?pts.map((p,i)=>[p.l,x(i)]):n===1?[[pts[0].l,x(0)]]:[[pts[0].l,x(0)],[pts[n-1].l,x(n-1)]]).map(([l,px])=>`<text x="${px}" y="145" text-anchor="middle">${l}</text>`).join('');
 return `<h2>${title}</h2><small class="tip">Último: ${num(pts[n-1].v)} ${unit} · toque no gráfico</small>
<svg class="chart" viewBox="0 0 320 150" role="img" aria-label="${title}">${grid}${marks}${xl}${hit}</svg>
<details><summary>Ver tabela</summary>${pts.map(p=>`<div class="row"><span>${p.l}</span><b>${num(p.v)} ${unit}</b></div>`).join('')}</details>`;
}

function weekly(){
 const monday=s=>{const d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7);return d.toISOString().slice(0,10)};
 const cur=new Date(monday(today())+'T12:00:00Z');
 return Array.from({length:8},(_,i)=>{const d=new Date(cur-(7-i)*6048e5).toISOString().slice(0,10);
  return {l:short(d),v:S.sessions.filter(s=>monday(s.date)===d).length}});
}
const volume=s=>Object.entries(s.ex).reduce((t,[id,sets])=>{const e=EXS.find(x=>x[0]===id);if(!e||e[5]==='b'||e[5]==='t')return t;
 return t+sets.filter(x=>x.ok).reduce((a,x)=>a+x.reps*(x.load+(gymType(e[5])?0:+S.bar||0))*(e[5]==='p'||e[5]==='h'?2:1),0)},0);
function months(){
 const keys=[...new Set([today(),...S.sessions.map(s=>s.date),...S.body.map(b=>b.date)].map(d=>d.slice(0,7)))].sort().slice(-6);
 return keys.map(k=>{const s=S.sessions.filter(x=>x.date.startsWith(k)),b=S.body.filter(x=>x.date.startsWith(k));
  return {name:MES[+k.slice(5)-1]+'/'+k.slice(2,4),n:s.length,kg:mean(b.map(x=>x.kg)),cm:mean(b.filter(x=>x.cm).map(x=>x.cm)),vol:s.reduce((a,x)=>a+volume(x),0)}});
}
views.evo=()=>{
 const m=months(),a=m.at(-1),p=m.at(-2);
 const diff=(k,u)=>!p||a[k]==null||p[k]==null?'sem comparação':(a[k]-p[k]>0?'+':'')+num(a[k]-p[k])+u;
 const e=EXS.find(x=>x[0]===evoEx),body=e[5]==='b'||e[5]==='t';
 const hist=S.sessions.map(s=>({s,d:(s.ex[evoEx]||[]).filter(x=>x.ok)})).filter(x=>x.d.length).slice(-30);
 return `<div class="card hero"><h2>${a.name}${p?' comparado a '+p.name:''}</h2><small>Treinos: ${a.n} (${diff('n','')}) · Peso médio: ${num(a.kg)} kg (${diff('kg',' kg')}) · Cintura: ${num(a.cm)} cm (${diff('cm',' cm')})${p?'':'. A comparação aparece a partir do segundo mês.'}</small></div>
<div class="card"><h2>Mês a mês</h2><table><tr><th>Mês</th><th>Treinos</th><th>Peso</th><th>Cintura</th><th>Volume</th></tr>
${[...m].reverse().map(r=>`<tr><td>${r.name}</td><td>${r.n}</td><td>${num(r.kg)}</td><td>${num(r.cm)}</td><td>${num(r.vol,0)}</td></tr>`).join('')}</table>
<small>Volume = carga × repetições somadas no mês. Soma casa e academia. O mês atual ainda está em andamento.</small></div>
<div class="card">${chart('Treinos por semana','treino(s)',weekly(),true)}<small>Meta: 3 por semana. A data é a segunda-feira de cada semana.</small></div>
<div class="card"><label for="evoEx">Exercício</label><select id="evoEx">${[['Casa',HOME],['Academia',GYM]].map(([g,ds])=>`<optgroup label="${g}">${ds.flatMap(d=>W[d]).map(x=>`<option value="${x[0]}" ${x[0]===evoEx?'selected':''}>${exName(x)}</option>`).join('')}</optgroup>`).join('')}</select></div>
${body?'':`<div class="card">${chart(gymType(e[5])?'Carga':'Carga (anilhas)','kg',hist.map(x=>({l:short(x.s.date),v:Math.max(...x.d.map(y=>y.load))})))}</div>`}
<div class="card">${chart(e[5]==='t'?'Melhor tempo':'Melhor série (repetições)',e[5]==='t'?'s':'reps',hist.map(x=>({l:short(x.s.date),v:Math.max(...x.d.map(y=>y.reps))})))}</div>
<div class="card">${chart('Cintura','cm',S.body.filter(b=>b.cm).slice(-30).map(b=>({l:short(b.date),v:b.cm})))}</div>`;
};
$('#view').addEventListener('change',e=>{if(e.target.id==='evoEx'){evoEx=e.target.value;render()}});
$('#view').addEventListener('click',e=>{const h=e.target.closest('.hit');if(h)h.closest('.card').querySelector('.tip').textContent=h.dataset.tip});

/* ===== Backup automático na planilha Google ===== */
const CFG='meutreino.sync';
let C={url:'',token:'',dirty:false,when:'',msg:'',conflict:false},ver=0,busy=false,later=null;
try{C=Object.assign(C,JSON.parse(localStorage.getItem(CFG))||{})}catch(e){}
const saveC=()=>{try{localStorage.setItem(CFG,JSON.stringify(C))}catch(e){}};
function statusText(){
 if(!C.url)return 'Não configurado.';
 if(C.msg)return C.msg;
 if(C.dirty)return 'Há alterações esperando envio.';
 return C.when?'✓ Sincronizado em '+C.when:'Pronto para sincronizar.';
}
function showStatus(){const el=$('#syncStatus');if(el)el.textContent=statusText();const f=$('#force');if(f)f.hidden=!C.conflict}
function changed(){ver++;C.dirty=true;saveC();clearTimeout(later);later=setTimeout(sync,1500)}
async function call(body){
 // text/plain evita a pré-verificação CORS, que o Apps Script não responde
 const r=await fetch(C.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({token:C.token,...body}),signal:AbortSignal.timeout(30000)});
 return r.json();
}
function tables(){
 const t=[['Data','Treino','Semana','Exercício','Série','Carga (kg)','Repetições ou segundos']];
 for(const s of S.sessions)for(const e of W[s.day])(s.ex[e[0]]||[]).forEach((x,i)=>{if(x.ok)t.push([s.date,dname(s.day),s.week,exName(e),i+1,x.load,x.reps])});
 return {Treinos:t,Medidas:[['Data','Peso (kg)','Cintura (cm)'],...S.body.map(b=>[b.date,b.kg,b.cm||''])]};
}
async function sync(force){
 if(!C.url||busy||(!C.dirty&&force!==true))return;
 busy=true;const sent=ver;C.msg='Enviando…';showStatus();
 try{
  const r=await call({action:'save',force:force===true,state:{...S,draft:null},tables:tables()});
  C.conflict=!!r.conflict;
  if(r.ok){C.msg='';C.when=new Date().toLocaleString('pt-BR');if(sent===ver)C.dirty=false}
  else C.msg=r.conflict?'A planilha tem dados de outra instalação. Toque em "Restaurar da planilha" para trazê-los, ou em "Substituir planilha".':'Erro: '+r.error;
 }catch(e){C.msg='Sem conexão com a planilha. Tento de novo quando o app abrir ou a internet voltar.'}
 busy=false;saveC();showStatus();
 if(C.dirty&&sent!==ver)sync();
}
async function restore(){
 if(!C.url)return alert('Configure o endereço e a senha primeiro.');
 try{
  const r=await call({action:'load'});
  if(!r.ok)return alert('Erro: '+r.error);
  if(!r.state)return alert('A planilha ainda não tem backup.');
  if(!validState(r.state))return alert('O backup da planilha está inválido.');
  if(!confirm(`Substituir os dados deste celular pelo backup (${r.state.sessions.length} treinos)?`))return;
  S=Object.assign(fresh(),r.state,{draft:null});day=null;save();
  Object.assign(C,{dirty:false,msg:'',conflict:false,when:new Date().toLocaleString('pt-BR')});saveC();render();
 }catch(e){alert('Não foi possível conectar à planilha.')}
}
const syncCard=()=>`<div class="card"><h2>Backup automático (Google Planilhas)</h2>
<label for="gsUrl">Endereço do app da Web (termina em /exec)</label><input id="gsUrl" type="url" value="${esc(C.url)}" placeholder="https://script.google.com/macros/s/…/exec">
<label for="gsToken">Senha (a mesma do script)</label><input id="gsToken" type="password" value="${esc(C.token)}">
<button class="btn full" id="gsSave">Salvar e sincronizar</button>
<button class="btn tonal full" id="gsRestore">Restaurar da planilha</button>
<button class="btn danger" id="force" ${C.conflict?'':'hidden'}>Substituir planilha</button>
<p><small id="syncStatus">${esc(statusText())}</small></p></div>`;
$('#view').addEventListener('click',e=>{
 const id=e.target.id;
 if(id==='gsSave'){
  const url=$('#gsUrl').value.trim(),token=$('#gsToken').value.trim();
  if(url&&!/^https:\/\/script\.google\.com\/.+\/exec$/.test(url))return alert('Cole o endereço do app da Web, que começa com https://script.google.com e termina em /exec.');
  Object.assign(C,{url,token,msg:'',conflict:false,dirty:true});ver++;saveC();showStatus();sync();
 }
 if(id==='gsRestore')restore();
 if(id==='force'&&confirm('Apagar o backup atual da planilha e gravar os dados deste celular?'))sync(true);
});
addEventListener('online',()=>sync());
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
try{navigator.storage.persist()}catch(e){}
sync();
