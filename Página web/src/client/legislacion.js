import {normalize,escape as e,safeURL} from '../lib/model.js';
import {dateLabel,periodForRecord} from '../lib/cronologia.js';

const $=id=>document.getElementById(id);
const rawBase=document.documentElement.dataset.base||'/';
const BASE=rawBase.endsWith('/')?rawBase:`${rawBase}/`;
const dataUrl=path=>BASE+String(path||'').replace(/^\.\//,'').replace(/^\/+/,'');
const PAGE_SIZE=50;
const VIEWS=['leyes','proyectos','directivas','comisiones'];

const cache=new Map();
const termLabels=new Map();
let manifest=null;
let activeView='leyes';

const state={
 leyes:{query:'',term:'',year:'',source:'',page:1,rows:null},
 proyectos:{query:'',legislature:'',period:'',page:1,rows:null},
 directivas:{query:'',chamber:'',term:'',onlyRoster:false,rows:null},
 comisiones:{query:'',chamber:'',yearGestion:'',commission:'',page:1,rows:null}
};

function setError(message){
 const box=$('leg-error');
 if(!box)return;
 box.hidden=!message;
 box.querySelector('p').textContent=message;
}

async function fetchJSON(path){
 if(!cache.has(path)){
  cache.set(path,fetch(dataUrl(path)).then(r=>{
   if(!r.ok)throw new Error(`No se pudo cargar ${path} (HTTP ${r.status}).`);
   return r.json();
  }).catch(err=>{
   cache.delete(path);
   throw err;
  }));
 }
 return cache.get(path);
}

function sourceName(url=''){
 try{
  const host=new URL(url).hostname;
  if(host.includes('normas-bolivia'))return 'Normas Bolivia';
  if(host.includes('gacetaoficialdebolivia'))return 'Gaceta Oficial';
  if(host.includes('lexivox'))return 'Lexivox';
  return host;
 }catch{return 'Enlace oficial';}
}

function extLink(url,label){
 const clean=safeURL(url);
 return clean?`<a href="${e(clean)}" target="_blank" rel="noopener noreferrer">${e(label)} ↗</a>`:e(label);
}

function populateSelect(id,items,allLabel,currentValue=''){
 const el=$(id);
 if(!el)return;
 el.innerHTML=`<option value="">${e(allLabel)}</option>${items.map(it=>`<option value="${e(it.value??it)}">${e(it.label??it)}</option>`).join('')}`;
 el.value=currentValue;
 if(el.value!==currentValue)el.value='';
}

function renderPagination(containers,total,page,onChange){
 const totalPages=Math.max(1,Math.ceil(total/PAGE_SIZE));
 const current=Math.min(Math.max(1,page),totalPages);
 const html=totalPages<=1?'':`
  <button type="button" class="page-btn" data-page="${current-1}" ${current<=1?'disabled':''}>← Anterior</button>
  <span class="page-indicator">Página ${current} de ${totalPages}</span>
  <button type="button" class="page-btn" data-page="${current+1}" ${current>=totalPages?'disabled':''}>Siguiente →</button>`;
 for(const nav of containers){
  if(!nav)continue;
  nav.innerHTML=html;
  nav.querySelectorAll('button[data-page]').forEach(btn=>{
   btn.addEventListener('click',()=>{
    const next=Number(btn.dataset.page);
    if(Number.isFinite(next)&&next>=1&&next<=totalPages){
     onChange(next);
     nav.closest('[role="tabpanel"]')?.scrollIntoView({behavior:'smooth',block:'start'});
    }
   });
  });
 }
 return current;
}

function renderLeyes(){
 const rows=state.leyes.rows;
 if(!rows)return;
 const q=normalize(state.leyes.query.trim());
 const filtered=rows.filter(r=>(
  (!state.leyes.term||r._term===state.leyes.term)&&
  (!state.leyes.year||r._year===state.leyes.year)&&
  (!state.leyes.source||r._source===state.leyes.source)&&
  (!q||r._search.includes(q))
 ));
 const total=filtered.length;
 const page=renderPagination(
  [$('leyes-pagination'),$('leyes-pagination-bottom')],
  total,
  state.leyes.page,
  next=>{state.leyes.page=next;renderLeyes();}
 );
 state.leyes.page=page;
 const start=(page-1)*PAGE_SIZE;
 const slice=filtered.slice(start,start+PAGE_SIZE);
 const end=start+slice.length;
 $('leyes-count').textContent=total
  ?`Mostrando ${start+1}–${end} de ${total} ${total===1?'ley promulgada':'leyes promulgadas'}`
  :'No se encontraron leyes con estos filtros.';
 const tbody=$('leyes-tbody');
 if(!slice.length){
  tbody.innerHTML='<tr><td colspan="5" class="modal-empty-cell">No hay leyes promulgadas que coincidan con los filtros aplicados.</td></tr>';
  return;
 }
 tbody.innerHTML=slice.map(r=>`<tr><th scope="row" class="num-cell">Ley ${e(r.numero)}</th><td>${e(dateLabel(r.fecha))}</td><td>${e(termLabels.get(r._term)||'Sin asignar')}</td><td>${e(r.titulo)}</td><td>${extLink(r.url,r._source)}</td></tr>`).join('');
}

function renderProyectos(){
 const rows=state.proyectos.rows;
 if(!rows)return;
 const q=normalize(state.proyectos.query.trim());
 const filtered=rows.filter(r=>(
  (!state.proyectos.legislature||r._term===state.proyectos.legislature)&&
  (!state.proyectos.period||r.periodo===state.proyectos.period)&&
  (!q||r._search.includes(q))
 ));
 const total=filtered.length;
 const page=renderPagination(
  [$('proyectos-pagination'),$('proyectos-pagination-bottom')],
  total,
  state.proyectos.page,
  next=>{state.proyectos.page=next;renderProyectos();}
 );
 state.proyectos.page=page;
 const start=(page-1)*PAGE_SIZE;
 const slice=filtered.slice(start,start+PAGE_SIZE);
 const end=start+slice.length;
 $('proyectos-count').textContent=total
  ?`Mostrando ${start+1}–${end} de ${total} ${total===1?'proyecto de ley':'proyectos de ley'}`
  :'No se encontraron proyectos de ley con estos filtros.';
 const tbody=$('proyectos-tbody');
 if(!slice.length){
  tbody.innerHTML='<tr><td colspan="6" class="modal-empty-cell">No hay proyectos de ley que coincidan con los filtros aplicados.</td></tr>';
  return;
 }
 tbody.innerHTML=slice.map(r=>`<tr><th scope="row"><code>${e(r.numero)}</code></th><td>${e(termLabels.get(r._term)||'—')}</td><td>${e(r.periodo)}</td><td>${e(dateLabel(r.fecha))}</td><td>${e(r.titulo)}</td><td>${extLink(r.url,'Diputados')}</td></tr>`).join('');
}

function renderDirectivas(){
 const rows=state.directivas.rows;
 if(!rows)return;
 const q=normalize(state.directivas.query.trim());
 const filtered=rows.filter(r=>(
  (!state.directivas.chamber||r.camara===state.directivas.chamber)&&
  (!state.directivas.term||r.periodo===state.directivas.term)&&
  (!state.directivas.onlyRoster||Boolean(r.integrantes?.length))&&
  (!q||r._search.includes(q))
 ));
 $('directivas-count').textContent=`Mostrando ${filtered.length} de ${rows.length} ${rows.length===1?'directiva camaral':'directivas camarales'}`;
 const container=$('directivas-list');
 if(!filtered.length){
  container.innerHTML='<div class="no-results">No hay directivas camarales que coincidan con los filtros aplicados.</div>';
  return;
 }
 container.innerHTML=filtered.map(r=>{
  const members=r.integrantes||[];
  return `<article class="editorial-card directive-card">
   <div class="directive-meta">
    <span class="status-badge">${e(r.camara)}</span>
    <span class="modal-meta-chip">${e(termLabels.get(r.periodo)||r.periodo)}</span>
    <time>${e(dateLabel(r.fecha))}</time>
   </div>
   <h3>${e(r.titulo)}</h3>
   <div class="directive-links">${extLink(r.url,'Consultar fuente documental')}</div>
   ${members.length?`<details class="directive-roster"><summary>Integrantes registrados (${members.length})</summary><ul>${members.map(m=>`<li>${e(m)}</li>`).join('')}</ul></details>`:'<p class="cell-subtle">Registro de presidencia sin desglose completo de secretarías en la fuente.</p>'}
  </article>`;
 }).join('');
}

function renderComisiones(){
 const rows=state.comisiones.rows;
 if(!rows)return;
 const q=normalize(state.comisiones.query.trim());
 const filtered=rows.filter(r=>(
  (!state.comisiones.chamber||r.camara===state.comisiones.chamber)&&
  (!state.comisiones.yearGestion||r._yearGestion===state.comisiones.yearGestion)&&
  (!state.comisiones.commission||r.comision===state.comisiones.commission)&&
  (!q||r._search.includes(q))
 ));
 const total=filtered.length;
 const page=renderPagination(
  [$('comisiones-pagination'),$('comisiones-pagination-bottom')],
  total,
  state.comisiones.page,
  next=>{state.comisiones.page=next;renderComisiones();}
 );
 state.comisiones.page=page;
 const start=(page-1)*PAGE_SIZE;
 const slice=filtered.slice(start,start+PAGE_SIZE);
 const end=start+slice.length;
 $('comisiones-count').textContent=total
  ?`Mostrando ${start+1}–${end} de ${total} ${total===1?'integración':'integraciones'} de comisiones`
  :'No se encontraron comisiones con estos filtros.';
 const tbody=$('comisiones-tbody');
 if(!slice.length){
  tbody.innerHTML='<tr><td colspan="7" class="modal-empty-cell">No hay registros de comisiones que coincidan con los filtros aplicados.</td></tr>';
  return;
 }
 tbody.innerHTML=slice.map(r=>`<tr><th scope="row">${e(r.nombre)}</th><td>${e(r.cargo||'Integrante')}</td><td>${e(r.comision)}</td><td>${e(r.comite||'—')}</td><td>${e(r.condicion||'—')}</td><td>${e(r.camara)}<br><small class="cell-subtle">${e(r.gestion)} (${e(r.anio)})</small></td><td>${extLink(r.url,'Perfil / fuente')}</td></tr>`).join('');
}

async function ensureManifest(){
 if(manifest)return manifest;
 manifest=await fetchJSON('data/manifest.json');
 for(const g of manifest.gestiones)termLabels.set(g.id,g.periodo.etiqueta);
 return manifest;
}

async function loadView(view){
 setError('');
 await ensureManifest();
 if(view==='leyes'){
  if(!state.leyes.rows){
   const raw=await fetchJSON('data/leyes.json');
   state.leyes.rows=raw.map(r=>{
    const term=periodForRecord(r)||'';
    const year=String(r.fecha||'').slice(0,4);
    const source=sourceName(r.url);
    return {
     ...r,
     _term:term,
     _year:year,
     _source:source,
     _search:normalize([r.numero,`ley ${r.numero}`,r.fecha,r.titulo,source,termLabels.get(term)||''].join(' '))
    };
   }).sort((a,b)=>b.fecha.localeCompare(a.fecha)||Number(b.numero)-Number(a.numero));
   const terms=manifest.gestiones.slice().reverse().map(g=>({value:g.id,label:g.periodo.etiqueta}));
   const years=[...new Set(state.leyes.rows.map(r=>r._year))].sort((a,b)=>b.localeCompare(a));
   const sources=[...new Set(state.leyes.rows.map(r=>r._source))].sort((a,b)=>a.localeCompare(b,'es'));
   populateSelect('leyes-term',terms,'Todas',state.leyes.term);
   populateSelect('leyes-year',years,'Todos',state.leyes.year);
   populateSelect('leyes-source',sources,'Todas',state.leyes.source);
  }
  renderLeyes();
 }else if(view==='proyectos'){
  if(!state.proyectos.rows){
   const raw=await fetchJSON('data/proyectos_ley.json');
   state.proyectos.rows=raw.map(r=>{
    const term=periodForRecord(r)||'';
    return {
     ...r,
     _term:term,
     _search:normalize([r.numero,r.periodo,r.fecha,r.titulo,termLabels.get(term)||''].join(' '))
    };
   }).sort((a,b)=>b.periodo.localeCompare(a.periodo)||b.fecha.localeCompare(a.fecha)||a.numero.localeCompare(b.numero,'es'));
   const periods=[...new Set(state.proyectos.rows.map(r=>r.periodo))].sort((a,b)=>b.localeCompare(a));
   populateSelect('proyectos-period',periods,'Todas',state.proyectos.period);
  }
  renderProyectos();
 }else if(view==='directivas'){
  if(!state.directivas.rows){
   const raw=await fetchJSON('data/directivas.json');
   state.directivas.rows=raw.map(r=>({
    ...r,
    _search:normalize([r.fecha,r.camara,r.titulo,termLabels.get(r.periodo)||'',...(r.integrantes||[])].join(' '))
   })).sort((a,b)=>b.fecha.localeCompare(a.fecha)||a.camara.localeCompare(b.camara,'es'));
   const terms=manifest.gestiones.slice().reverse().map(g=>({value:g.id,label:g.periodo.etiqueta}));
   populateSelect('directivas-term',terms,'Todas',state.directivas.term);
  }
  renderDirectivas();
 }else if(view==='comisiones'){
  if(!state.comisiones.rows){
   const raw=await fetchJSON('data/comisiones.json');
   state.comisiones.rows=raw.map(r=>{
    const yg=`${r.anio}|${r.gestion}`;
    return {
     ...r,
     _yearGestion:yg,
     _search:normalize([r.nombre,r.cargo,r.comision,r.comite,r.condicion,r.camara,r.gestion,r.anio].join(' '))
    };
   }).sort((a,b)=>b.anio-a.anio||a.camara.localeCompare(b.camara,'es')||a.comision.localeCompare(b.comision,'es')||a.nombre.localeCompare(b.nombre,'es'));
   const ygItems=[...new Map(state.comisiones.rows.map(r=>[r._yearGestion,{value:r._yearGestion,label:`${r.anio} · Gestión ${r.gestion}`}])).values()];
   const commissions=[...new Set(state.comisiones.rows.map(r=>r.comision))].sort((a,b)=>a.localeCompare(b,'es'));
   populateSelect('comisiones-year',ygItems,'Todos',state.comisiones.yearGestion);
   populateSelect('comisiones-name',commissions,'Todas',state.comisiones.commission);
  }
  renderComisiones();
 }
}

const tabButtons=[...document.querySelectorAll('.catalog-tablist [role="tab"]')];

function setView(view,{syncUrl=true,focusTab=false}={}){
 const next=VIEWS.includes(view)?view:'leyes';
 activeView=next;
 for(const btn of tabButtons){
  const selected=btn.dataset.view===next;
  btn.setAttribute('aria-selected',String(selected));
  btn.tabIndex=selected?0:-1;
  const panel=$(`panel-${btn.dataset.view}`);
  if(panel)panel.hidden=!selected;
  if(selected){
   btn.scrollIntoView({block:'nearest',inline:'nearest'});
   if(focusTab)btn.focus();
  }
 }
 if(syncUrl){
  const url=new URL(location.href);
  url.searchParams.set('vista',next);
  history.replaceState(null,'',url);
 }
 loadView(next).catch(err=>setError(err.message||'No se pudo cargar esta sección del catálogo.'));
}

tabButtons.forEach((btn,index)=>{
 btn.addEventListener('click',()=>setView(btn.dataset.view));
 btn.addEventListener('keydown',event=>{
  let nextIndex=-1;
  if(event.key==='ArrowRight')nextIndex=(index+1)%tabButtons.length;
  else if(event.key==='ArrowLeft')nextIndex=(index-1+tabButtons.length)%tabButtons.length;
  else if(event.key==='Home')nextIndex=0;
  else if(event.key==='End')nextIndex=tabButtons.length-1;
  if(nextIndex>=0){
   event.preventDefault();
   setView(tabButtons[nextIndex].dataset.view,{focusTab:true});
  }
 });
});

$('leyes-search')?.addEventListener('input',ev=>{state.leyes.query=ev.target.value;state.leyes.page=1;renderLeyes();});
$('leyes-term')?.addEventListener('change',ev=>{state.leyes.term=ev.target.value;state.leyes.page=1;renderLeyes();});
$('leyes-year')?.addEventListener('change',ev=>{state.leyes.year=ev.target.value;state.leyes.page=1;renderLeyes();});
$('leyes-source')?.addEventListener('change',ev=>{state.leyes.source=ev.target.value;state.leyes.page=1;renderLeyes();});
$('leyes-clear')?.addEventListener('click',()=>{
 state.leyes.query='';state.leyes.term='';state.leyes.year='';state.leyes.source='';state.leyes.page=1;
 for(const id of ['leyes-search','leyes-term','leyes-year','leyes-source'])$(id).value='';
 renderLeyes();
});

$('proyectos-search')?.addEventListener('input',ev=>{state.proyectos.query=ev.target.value;state.proyectos.page=1;renderProyectos();});
$('proyectos-legislature')?.addEventListener('change',ev=>{state.proyectos.legislature=ev.target.value;state.proyectos.page=1;renderProyectos();});
$('proyectos-period')?.addEventListener('change',ev=>{state.proyectos.period=ev.target.value;state.proyectos.page=1;renderProyectos();});
$('proyectos-clear')?.addEventListener('click',()=>{
 state.proyectos.query='';state.proyectos.legislature='';state.proyectos.period='';state.proyectos.page=1;
 for(const id of ['proyectos-search','proyectos-legislature','proyectos-period'])$(id).value='';
 renderProyectos();
});

$('directivas-search')?.addEventListener('input',ev=>{state.directivas.query=ev.target.value;renderDirectivas();});
$('directivas-chamber')?.addEventListener('change',ev=>{state.directivas.chamber=ev.target.value;renderDirectivas();});
$('directivas-term')?.addEventListener('change',ev=>{state.directivas.term=ev.target.value;renderDirectivas();});
$('directivas-with-roster')?.addEventListener('change',ev=>{state.directivas.onlyRoster=ev.target.checked;renderDirectivas();});
$('directivas-clear')?.addEventListener('click',()=>{
 state.directivas.query='';state.directivas.chamber='';state.directivas.term='';state.directivas.onlyRoster=false;
 for(const id of ['directivas-search','directivas-chamber','directivas-term'])$(id).value='';
 $('directivas-with-roster').checked=false;
 renderDirectivas();
});

$('comisiones-search')?.addEventListener('input',ev=>{state.comisiones.query=ev.target.value;state.comisiones.page=1;renderComisiones();});
$('comisiones-chamber')?.addEventListener('change',ev=>{state.comisiones.chamber=ev.target.value;state.comisiones.page=1;renderComisiones();});
$('comisiones-year')?.addEventListener('change',ev=>{state.comisiones.yearGestion=ev.target.value;state.comisiones.page=1;renderComisiones();});
$('comisiones-name')?.addEventListener('change',ev=>{state.comisiones.commission=ev.target.value;state.comisiones.page=1;renderComisiones();});
$('comisiones-clear')?.addEventListener('click',()=>{
 state.comisiones.query='';state.comisiones.chamber='';state.comisiones.yearGestion='';state.comisiones.commission='';state.comisiones.page=1;
 for(const id of ['comisiones-search','comisiones-chamber','comisiones-year','comisiones-name'])$(id).value='';
 renderComisiones();
});

$('leg-retry')?.addEventListener('click',()=>loadView(activeView).catch(err=>setError(err.message)));
window.addEventListener('popstate',()=>{
 const vista=new URLSearchParams(location.search).get('vista')||'leyes';
 setView(vista,{syncUrl:false});
});

const initialVista=new URLSearchParams(location.search).get('vista')||'leyes';
setView(initialVista,{syncUrl:VIEWS.includes(initialVista)});
