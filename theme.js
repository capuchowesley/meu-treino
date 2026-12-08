'use strict';
// Segue o tema do celular até a pessoa escolher pelo botão
(()=>{
const KEY='meutreino.theme',sys=matchMedia('(prefers-color-scheme: dark)');
let choice=null;
try{choice=localStorage.getItem(KEY)}catch(e){}
const dark=()=>choice?choice==='dark':sys.matches;
function apply(){
 const d=dark();
 document.documentElement.dataset.theme=d?'dark':'light';
 document.querySelector('meta[name=theme-color]').content=d?'#1D1B20':'#6750A4';
 const b=document.getElementById('theme');
 if(b){b.textContent=d?'☀️':'🌙';b.setAttribute('aria-label',d?'Ativar modo claro':'Ativar modo noturno')}
}
apply();
sys.addEventListener('change',apply);
document.addEventListener('DOMContentLoaded',()=>{
 apply();
 document.getElementById('theme').onclick=()=>{choice=dark()?'light':'dark';try{localStorage.setItem(KEY,choice)}catch(e){}apply()};
});
})();
