import {setupHistory,showYear} from './history.js';
import {yearsForPeriod} from '../lib/cronologia.js';
import {chamberMarkup} from '../lib/chambers.js';
import {loadBoards,showBoard} from './boards.js';
import {partyInfo,partyKey} from '../lib/partidos.js';
import {normalize,escape as e,displayName,safeURL,filterPeople,groupParties,seatPositions,periodForYear} from '../lib/model.js';
const $=id=>document.getElementById(id);
const rawBase=document.documentElement.dataset.base||'/';
const BASE=rawBase.endsWith('/')?rawBase:`${rawBase}/`;
const assetUrl=path=>BASE+String(path||'').replace(/^\.\//,'').replace(/^\/+/,'');
const params=new URLSearchParams(location.search);
const state={manifest:null,data:null,year:Number(params.get('anio'))||2020,selected:params.get('persona')||'',limit:80,request:0,filters:{query:params.get('buscar')||'',chamber:params.get('camara')||'',department:params.get('departamento')||'',party:params.get('bancada')||'',condition:params.get('condicion')??'Titular'}};
let termId=params.get('periodo');
function setYearPending(pending){
 for(const el of document.querySelectorAll('.chambers-area,#directory-layout,#profile-layout'))el.hidden=pending;
 for(const el of document.querySelectorAll('.atlas-filters select:not(#year),#search,#clear'))el.disabled=pending;
 hideTooltip();
}
const profileSections=new Map();const rosterSections=new Map();
const cache=new Map();const detailState=new Map();const detailsCache=new Map();let tooltip;let renderedChambersKey=document.querySelector('#chambers')?.dataset.gestion||'';
const fmtDate=v=>{if(!v)return 'No consignada';try{return new Intl.DateTimeFormat('es-BO',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(v));}catch{return v;}};
const explorerTabs=[...document.querySelectorAll('[data-explorer-view]')];
function fitExplorer(){
 const explorer=document.querySelector('.atlas-explorer');
 if(!explorer)return;
 const top=explorer.getBoundingClientRect().top+window.scrollY;
 explorer.style.setProperty('--explorer-height',`${Math.max(300,window.innerHeight-top-16)}px`);
}
window.addEventListener('resize',fitExplorer);
window.addEventListener('load',fitExplorer);
const historyElement=$('history');
if(historyElement)new ResizeObserver(fitExplorer).observe(historyElement);
function activateExplorerView(view,focus=false){
 for(const tab of explorerTabs){
  const selected=tab.dataset.explorerView===view;
  tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1;tab.classList.toggle('is-selected',selected);
  const panel=$(tab.getAttribute('aria-controls'));if(panel)panel.hidden=!selected;
  if(selected&&focus)tab.focus();
 }
}
explorerTabs.forEach((tab,index)=>{
 tab.addEventListener('click',()=>activateExplorerView(tab.dataset.explorerView));
 tab.addEventListener('keydown',event=>{
  let nextIndex=-1;
  if(event.key==='ArrowRight')nextIndex=(index+1)%explorerTabs.length;
  else if(event.key==='ArrowLeft')nextIndex=(index-1+explorerTabs.length)%explorerTabs.length;
  else if(event.key==='Home')nextIndex=0;
  else if(event.key==='End')nextIndex=explorerTabs.length-1;
  if(nextIndex>=0){event.preventDefault();activateExplorerView(explorerTabs[nextIndex].dataset.explorerView,true);}
 });
});
const link=(url,label)=>safeURL(url)?`<a href="${e(safeURL(url))}" target="_blank" rel="noopener noreferrer">${e(label)} ↗</a>`:e(label);
const facts=entries=>`<dl class="person-facts">${entries.map(([key,value])=>`<div><dt>${e(key)}</dt><dd>${e(value||'No consignado')}</dd></div>`).join('')}</dl>`;
function setError(message){$('load-error').hidden=!message;$('load-error').querySelector('p').textContent=message;$('results-count').textContent=message?'El archivo no pudo abrirse.':'Leyendo la legislatura…';}
async function json(url){const response=await fetch(assetUrl(url));if(!response.ok)throw new Error('No se pudo cargar la nómina. Comprueba tu conexión e inténtalo de nuevo.');return response.json();}
function options(id,items,current,all){const field=$(id);field.innerHTML=`<option value="">${e(all)}</option>${items.map(item=>`<option value="${e(item.value??item)}">${e(item.label??item)}</option>`).join('')}`;field.value=current;if(field.value!==current)field.value='';return field.value;}
function syncURL(){const q=new URLSearchParams();q.set('anio',state.year);if(termId!==periodForYear(state.manifest,state.year)?.id)q.set('periodo',termId);for(const [field,param] of [['chamber','camara'],['department','departamento'],['party','bancada'],['query','buscar'],['condition','condicion']]){const v=state.filters[field];if(v||field==='condition')q.set(param,v);}if(state.selected)q.set('persona',state.selected);history.replaceState(null,'',`${location.pathname}?${q}`);document.dispatchEvent(new Event('atlas-year'));}
async function loadYear(year,preferred=termId){
 state.year=Number(year);
 const period=yearsForPeriod(state.manifest,preferred).includes(state.year)
  ?state.manifest.gestiones.find(g=>g.id===preferred):periodForYear(state.manifest,state.year);
 if(!period){
  const latest=Math.max(...state.manifest.anios.map(a=>a.anio));
  if(!periodForYear(state.manifest,latest)){setError('No hay una legislatura disponible.');return;}
  return loadYear(latest);
 }
 termId=period.id;
 const request=++state.request;
 if(state.data || state.year!==Number($('chambers').dataset.year))setYearPending(true);
 setError('');
 $('atlas-period-label').textContent=period.periodo.etiqueta;
 $('year').value=termId===periodForYear(state.manifest,state.year)?.id?String(state.year):`${state.year}:${termId}`;
 showYear(state.year,termId);$('chambers').setAttribute('aria-busy','true');
 try{
  if(!cache.has(period.id))cache.set(period.id,json(period.archivo).catch(error=>{cache.delete(period.id);throw error;}));
  const data=await cache.get(period.id);if(request!==state.request)return;
  state.data=data;state.limit=80;
  const departments=[...new Set(data.personas.map(p=>p.departamento).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'es'));
  state.filters.department=options('department',departments,state.filters.department,'Todos');
  const parties=groupParties(data.personas,data.gestion.eleccion_origen.anio).map(p=>({value:p.key||'__sin_bancada__',label:p.label}));
  // Los registros sin bancada usan una clave separada de "Todas".
  state.filters.party=options('party',parties,state.filters.party,'Todas');
  if(!data.personas.some(p=>p.id===state.selected&&(!state.filters.chamber||p.camara===state.filters.chamber)))state.selected='';
  render();setYearPending(false);if(!performance.getEntriesByName('atlas-ready').length)performance.mark('atlas-ready');if(state.selected){activateExplorerView('parliamentarian');renderPerson();}else closePerson(false);
 }catch(error){if(request===state.request){setYearPending(true);setError(error.message);}}finally{if(request===state.request)$('chambers').removeAttribute('aria-busy');}
}
function currentPeople(){return filterPeople(state.data.personas,state.filters);}
function showChamber(people){
 const active=state.filters.chamber||selectedPerson()?.camara||
  (people.length&&people.every(p=>p.camara==='Senadores')?'Senadores':'Diputados');
 for(const section of $('chambers').querySelectorAll('[data-chamber]')){
  section.hidden=section.dataset.chamber!==active;
  section.querySelector('.chamber-switch').hidden=false;
  if(!section.hidden)showBoard(section,state.data.gestion.id,state.year);
 }
 const members=state.data.personas.filter(p=>p.camara===active&&p.condicion==='Titular');
 const groups=groupParties(members,state.data.gestion.eleccion_origen.anio);
 const total=members.length;
 $('chamber-summary').innerHTML=`<div class="summary-heading"><div><p>COMPOSICIÓN DE LA CÁMARA</p><h2>${e(active==='Senadores'?'Senado':'Diputados')}</h2></div><div class="summary-total"><strong>${total}</strong><span>escaños titulares</span></div></div><div class="summary-chart" role="img" aria-label="Distribución de ${total} escaños por bancada">${groups.map(g=>`<span style="--party-color:${e(g.color)};flex:${g.members.length}" title="${e(g.label)}: ${g.members.length}"></span>`).join('')}</div><div class="summary-legend" aria-label="Bancadas de ${e(active)}">${groups.map(g=>`<button type="button" data-party="${e(g.key||'__sin_bancada__')}" aria-pressed="${state.filters.party===(g.key||'__sin_bancada__')}" style="--party-color:${e(g.color)}"><i aria-hidden="true"></i><span>${e(g.label)}</span><strong>${g.members.length}</strong><small>${total?(100*g.members.length/total).toFixed(1).replace('.',','):0} %</small></button>`).join('')}</div><p class="summary-note">Distribución de titulares según la nómina de origen. Selecciona una bancada para filtrar.</p>`;
}
function render(){
 if(!state.data)return;const people=currentPeople();const ids=new Set(people.map(p=>p.id));const g=state.data.gestion;
 const count=[state.filters.chamber,state.filters.department,state.filters.party,state.filters.query,state.filters.condition!=='Titular'].filter(Boolean).length;
 $('results-count').textContent=`${count} ${count===1?'filtro aplicado':'filtros aplicados'}`;
 const chamberKey=`${g.id}|${state.year}|${state.filters.chamber}${state.filters.condition==='Suplente'?'|suplentes':''}`;
 if(chamberKey!==renderedChambersKey){$('chambers').innerHTML=chamberMarkup(state.data,state.filters,state.selected,state.year,BASE);renderedChambersKey=chamberKey;}
 else{
  for(const button of $('chambers').querySelectorAll('.atlas-seat')){const muted=!ids.has(button.dataset.person);if(button.disabled!==muted){
    button.classList.toggle('is-muted',muted);button.disabled=muted;button.tabIndex=muted?-1:0;
   }
   const pressed=String(button.dataset.person===state.selected);
   if(button.getAttribute('aria-pressed')!==pressed)button.setAttribute('aria-pressed',pressed);}
  for(const button of $('chambers').querySelectorAll('[data-party]'))button.setAttribute('aria-pressed',String(state.filters.party===button.dataset.party));
 }
 showChamber(people);
 $('chambers').dataset.year=String(state.year);renderRoster(people);syncURL();
}
function renderRoster(people){
 const g=state.data.gestion;const groups=groupParties(people,g.eleccion_origen.anio);
 $('roster-total').textContent=`${people.length} registros`;
 if(!people.length){$('roster-content').innerHTML='<div class="no-results">No hay registros con estos filtros. Prueba otra bancada, cambia la condición o limpia los filtros.</div>';$('more-people').hidden=true;return;}
 $('roster-content').innerHTML=groups.map(group=>{const members=[...group.members].sort((a,b)=>displayName(a).localeCompare(displayName(b),'es')).slice(0,state.limit);return `<details class="roster-group" data-group="${e(group.key)}" ${rosterSections.get(`${g.id}|${group.key}`)||state.filters.query||state.filters.party?'open':''} style="--party-color:${group.color}"><summary><i aria-hidden="true"></i><strong>${e(group.label)}</strong><span>${group.members.length} registros</span></summary>${members.map(p=>`<button type="button" class="roster-row" data-person="${e(p.id)}" aria-pressed="${state.selected===p.id}"><b>${e(displayName(p))}</b><small>${e(p.departamento)}</small><small>${e(p.camara)}<br>${e(p.condicion)}</small><span aria-hidden="true">↗</span></button>`).join('')}</details>`;}).join('');
 $('roster-content').querySelectorAll('details[data-group]').forEach(el=>el.addEventListener('toggle',()=>rosterSections.set(`${g.id}|${el.dataset.group}`,el.open)));
 $('more-people').hidden=groups.every(group=>group.members.length<=state.limit);
}
const originalLabels={registro_id:'Registro de la base',legislatura:'Legislatura',periodo_inicio:'Inicio del período',periodo_fin:'Final del período',anio_eleccion:'Elección',camara:'Cámara',tipo_escanio:'Tipo de escaño',departamento:'Departamento',circunscripcion:'Circunscripción',posicion:'Posición en la fuente',condicion:'Condición',partido_sigla:'Sigla original',partido_nombre:'Nombre de organización',nombre_completo:'Nombre normalizado',nombre_fuente:'Nombre en la fuente',genero:'Género publicado',ci:'CI publicada por la fuente',fuente_id:'Identificador de fuente',fuente_url:'URL de procedencia',fuente_pagina:'Página o tabla',circunscripcion_metodo:'Método de circunscripción',estado_registro:'Estado del registro',observaciones:'Observaciones'};
function portalHTML(portal){
 if(!portal){const p=selectedPerson();return p?.portal_archivo?`<p>${detailState.get(p.id)==='error'?'No se pudo cargar la ficha adicional. Selecciona de nuevo el registro para reintentar.':'Cargando información adicional…'}</p>`:'<p>Esta base no incluye una ficha del portal parlamentario para este registro.</p>';}
 const mandates=portal.mandatos||[];const attendance=portal.asistencias||[];const votes=portal.votos_individuales||[];
 const activity=(kind,rows)=>rows.length?`<details><summary>${kind} · ${rows.length} registros observados</summary><div class="activity-list">${rows.map(a=>`<article><strong>${e(fmtDate(a.fecha))} · ${e(kind==='Asistencias'?a.estado:a.voto)}</strong><p>${e(a.descripcion||a.titulo_fuente||'Sesión parlamentaria')}</p>${kind==='Votos nominales'&&a.requiere_revision?'<p>Transcripción automática: consulta el documento original para cotejar el voto.</p>':''}<p>Página ${e(a.pagina)} · ${link(a.fuente_url,'Consultar documento')}</p></article>`).join('')}</div></details>`:`<p>Sin ${kind.toLowerCase()} individuales documentadas en esta captura.</p>`;
 return `<details data-section="portal"><summary>Ficha del portal parlamentario</summary><p>Captura del ${e(fmtDate(portal.snapshot_utc))}. Estos datos adicionales corresponden a esa fecha.</p>${mandates.map(m=>facts([['Comisión',m.comision],['Comité',m.comite],['Cargo',m.cargo],['Tipo de elección',m.tipo_eleccion],['Circunscripción publicada',m.circunscripcion]])).join('')}<p>${link(portal.perfil_url,'Abrir perfil parlamentario')}</p>${portal.partido_sigla&&partyKey(portal.partido_sigla)!==partyKey(selectedPerson().partido_sigla)?`<p class="issue-note">El portal consigna ${e(portal.partido_sigla)}; la nómina electoral consigna ${e(selectedPerson().partido_sigla||'sin bancada')}. Se conservan ambas referencias.</p>`:''}</details><details data-section="actividad"><summary>Actividad disponible en la base</summary><p>La cobertura de sesiones y votos es parcial. Los registros observados no representan toda la actividad del mandato.</p>${activity('Asistencias',attendance)}${activity('Votos nominales',votes)}</details>${portal.incidencias?.length?`<details data-section="observaciones"><summary>Observaciones de la captura</summary>${portal.incidencias.map(i=>`<p>${e(i.descripcion)}</p>`).join('')}</details>`:''}`;
}
const modalState={personId:'',tab:'perfil',attQuery:'',attState:'',voteQuery:'',voteVal:''};
function selectedPerson(){return state.data?.personas.find(p=>p.id===state.selected);}
function personInitials(p){return p.es_persona?p.nombre_completo.split(' ').filter(Boolean).slice(0,2).map(n=>n[0]).join(''):'—';}
function renderPerson(){
 const p=selectedPerson();if(!p)return;const info=partyInfo(p.partido_sigla,state.data.gestion.eleccion_origen.anio);const partner=state.data.personas.find(x=>x.id===p.pareja_id);const portal=p.portal;const initials=personInitials(p);
 const image=safeURL(portal?.foto_url);const photo=image?`<img src="${e(image)}" alt="Fotografía de ${e(displayName(p))}" loading="lazy" referrerpolicy="no-referrer">`:e(initials);
 $('profile-layout').classList.add('has-person');$('person-panel').classList.add('is-selected');
 $('person-panel').innerHTML=`<div class="person-top" style="--party-color:${info.color}"><div class="person-kicker"><span>${e(p.condicion.toUpperCase())} · ${e(p.legislatura)}</span><button type="button" class="close-person" id="close-person" aria-label="Cerrar ficha">×</button></div><div class="person-heading"><div class="person-avatar" data-initials="${e(initials)}">${photo}</div><div><h3 tabindex="-1" id="selected-name">${e(displayName(p))}</h3><p>${e(p.camara)} · ${e(p.departamento)}</p><span class="party-pill" style="--party-color:${info.color}"><i aria-hidden="true"></i>${e(info.label)}</span></div></div></div><div class="person-body">${facts([['Representación',p.tipo_escanio],['Circunscripción',p.circunscripcion],['Elección de origen',p.anio_eleccion],['Estado de la fuente',p.estado_registro]])}${!p.es_persona||p.estado_registro!=='Válido'||p.observaciones?`<p class="issue-note">${e(p.observaciones||`La fuente registra: ${displayName(p)}. No se dispone de un nombre acreditado.`)}</p>`:''}<details data-section="pareja"><summary>${p.condicion==='Titular'?'Suplencia':'Titular correspondiente'}</summary>${partner?`<button type="button" class="partner-button" data-person="${e(partner.id)}">${e(displayName(partner))}<small>${e(partner.condicion)} · Abrir ficha ↗</small></button>`:'<p>La base no permite identificar una pareja titular–suplente de forma unívoca para este registro.</p>'}</details>${portalHTML(portal)}<details data-section="original"><summary>Todos los campos de la nómina original</summary>${facts(Object.entries(originalLabels).map(([key,label])=>[label,p[key]]))}</details><details data-section="color"><summary>Color de la bancada</summary><p>${e(info.description)}.${info.reference?' Color de referencia; no se ha comprobado como color oficial de esta organización.':' Tonalidad de pantalla aproximada a la referencia documentada.'}</p>${info.source?link(info.source,'Consultar referencia del color'):''}</details><details data-section="fuente"><summary>Procedencia del registro</summary><div class="source-card"><p>${e(p.fuente_id)} · Página o tabla ${e(p.fuente_pagina||'no consignada')}</p>${link(p.fuente_url,'Abrir fuente de la nómina')}<p>Archivo: ${e(state.data.archivo_origen)}</p></div></details><button type="button" id="view-person-detail" class="pill-button person-detail-trigger">Ver ficha completa</button></div>`;
 for(const section of $('person-panel').querySelectorAll('details[data-section]')){const key=`${p.id}|${section.dataset.section}`;section.open=profileSections.get(key)||false;section.addEventListener('toggle',()=>{if(section.isConnected)profileSections.set(key,section.open);});}
 if(p.portal_archivo&&!p.portal&&!detailState.has(p.id))loadPersonExtras(p);
 $('person-panel').querySelector('img')?.addEventListener('error',event=>{event.target.parentElement.textContent=initials;});
 $('close-person').addEventListener('click',()=>closePerson());
 $('view-person-detail').addEventListener('click',()=>openPersonModal(p));
}
function formatAttendanceState(value=''){
 const key=String(value||'').toUpperCase();
 if(key==='PRESENTE')return 'Presente';
 if(key==='LICENCIA')return 'Licencia';
 if(key==='FALTA'||key==='AUSENTE')return 'Ausente';
 return value||'No consignado';
}
function formatModality(value=''){
 if(!value)return 'No indicada';
 if(value==='PRESENCIAL_O_NO_INDICADA')return 'Presencial / no indicada';
 return value.replace(/_/g,' ').toLowerCase().replace(/^./,c=>c.toUpperCase());
}
function formatVoteValue(value=''){
 const key=String(value||'').toUpperCase();
 if(key==='SI')return 'Sí';
 if(key==='NO')return 'No';
 return value||'No consignado';
}
function renderModalAttendanceRows(rows){
 const tbody=$('modal-att-tbody');
 const countEl=$('modal-att-count');
 if(!tbody||!countEl)return;
 const q=normalize(modalState.attQuery.trim());
 const st=modalState.attState;
 const filtered=rows.filter(r=>(!st||r.estado===st)&&(!q||normalize([r.fecha,r.numero,r.estado,r.titulo_fuente,r.modalidad,r.nombre_fuente].join(' ')).includes(q)));
 countEl.textContent=`Mostrando ${filtered.length} de ${rows.length} ${rows.length===1?'registro':'registros'}`;
 if(!filtered.length){
  tbody.innerHTML='<tr><td colspan="6" class="modal-empty-cell">No hay registros de asistencia que coincidan con el filtro aplicado.</td></tr>';
  return;
 }
 tbody.innerHTML=filtered.map(a=>`<tr><td>${e(fmtDate(a.fecha))}</td><td>${e(a.titulo_fuente||(a.numero?`Sesión ${a.numero}`:'Sesión parlamentaria'))}</td><td><span class="status-badge status-${e(String(a.estado||'').toLowerCase())}">${e(formatAttendanceState(a.estado))}</span></td><td>${e(formatModality(a.modalidad))}</td><td class="num-cell">${e(a.pagina??'—')}</td><td>${link(a.fuente_url,'Redactor')}</td></tr>`).join('');
}
function renderModalVoteRows(rows){
 const tbody=$('modal-vote-tbody');
 const countEl=$('modal-vote-count');
 if(!tbody||!countEl)return;
 const q=normalize(modalState.voteQuery.trim());
 const val=modalState.voteVal;
 const filtered=rows.filter(r=>(!val||r.voto===val)&&(!q||normalize([r.fecha,r.voto,r.descripcion,r.extracto,r.resultado,r.nombre_fuente].join(' ')).includes(q)));
 countEl.textContent=`Mostrando ${filtered.length} de ${rows.length} ${rows.length===1?'voto':'votos'}`;
 if(!filtered.length){
  tbody.innerHTML='<tr><td colspan="6" class="modal-empty-cell">No hay votos individuales que coincidan con el filtro aplicado.</td></tr>';
  return;
 }
 tbody.innerHTML=filtered.map(v=>`<tr><td>${e(fmtDate(v.fecha))}</td><td><span class="status-badge status-vote-${e(String(v.voto||'').toLowerCase())}">${e(formatVoteValue(v.voto))}</span>${v.requiere_revision?'<span class="status-badge status-warn" title="Transcripción automática: cotejar con el documento original">Revisar</span>':''}</td><td><strong>${e(v.descripcion||'Votación nominal')}</strong>${v.extracto?`<p class="vote-excerpt">${e(v.extracto)}</p>`:''}</td><td>${e(v.nombre_fuente||'No consignado')}</td><td>${e(v.resultado||'No consignado')}</td><td>${link(v.fuente_url,`Pág. ${v.pagina??'—'}`)}</td></tr>`).join('');
}
function renderPersonModal(p){
 const modal=$('person-modal');
 if(!modal||!p)return;
 const info=partyInfo(p.partido_sigla,state.data.gestion.eleccion_origen.anio);
 const partner=state.data.personas.find(x=>x.id===p.pareja_id);
 const portal=p.portal;
 const initials=personInitials(p);
 const image=safeURL(portal?.foto_url);
 const photo=image?`<img src="${e(image)}" alt="Fotografía de ${e(displayName(p))}" referrerpolicy="no-referrer">`:`<span>${e(initials)}</span>`;
 const mandates=portal?.mandatos||[];
 const attendance=portal?.asistencias||[];
 const votes=portal?.votos_individuales||[];
 const portalIssues=portal?.incidencias||[];
 const loadingPortal=Boolean(p.portal_archivo&&!portal&&detailState.get(p.id)!=='error');
 const portalError=Boolean(p.portal_archivo&&!portal&&detailState.get(p.id)==='error');
 const totalAtt=attendance.length;
 const presentCount=attendance.filter(a=>a.estado==='PRESENTE').length;
 const licenseCount=attendance.filter(a=>a.estado==='LICENCIA').length;
 const otherAttCount=Math.max(0,totalAtt-presentCount-licenseCount);
 const presentPct=totalAtt?Math.round((presentCount/totalAtt)*100):0;
 const licensePct=totalAtt?Math.round((licenseCount/totalAtt)*100):0;
 const otherAttPct=totalAtt?Math.max(0,100-presentPct-licensePct):0;
 const attStates=[...new Set(attendance.map(a=>a.estado).filter(Boolean))].sort();
 const totalVotes=votes.length;
 const yesVotes=votes.filter(v=>v.voto==='SI').length;
 const noVotes=votes.filter(v=>v.voto==='NO').length;
 const reviewVotes=votes.filter(v=>v.requiere_revision).length;
 const voteVals=[...new Set(votes.map(v=>v.voto).filter(Boolean))].sort();
 const hasRecordIssue=!p.es_persona||p.estado_registro!=='Válido'||Boolean(p.observaciones);
 const issueTotal=portalIssues.length+(hasRecordIssue?1:0);
 const ciText=p.ci||'No consignada en la fuente';
 const ciIsOmitted=String(p.ci||'').toLowerCase().includes('omitida');
 const activeTab=modalState.tab||'perfil';
 const tabs=[
  {id:'perfil',label:'Perfil y mandatos'},
  {id:'asistencias',label:`Asistencias (${totalAtt})`},
  {id:'votos',label:`Votos individuales (${totalVotes})`},
  {id:'trazabilidad',label:`Incidencias y trazabilidad${issueTotal?` (${issueTotal})`:''}`}
 ];
 const confidence=typeof portal?.confianza_datos==='number'?`${Math.round(portal.confianza_datos*100)} %`:'No consignada';
 const portalProfileLink=safeURL(portal?.perfil_url)?link(portal.perfil_url,'Portal oficial'):'';
 const sourceRosterLink=safeURL(p.fuente_url)?link(p.fuente_url,'Fuente de nómina'):'';
 const perfilPanel=`
  <div class="modal-panel-inner">
   ${loadingPortal?'<p class="modal-status-banner" role="status">Cargando datos adicionales del portal parlamentario…</p>':''}
   ${portalError?'<p class="issue-note">No se pudo cargar la ficha adicional del portal parlamentario. Puedes consultar la nómina electoral a continuación.</p>':''}
   ${portal?`
    <div class="modal-kpi-grid">
     <div class="kpi-card"><span class="kpi-label">Captura del portal</span><strong>${e(fmtDate(portal.snapshot_utc))}</strong></div>
     <div class="kpi-card"><span class="kpi-label">Confianza de cruce</span><strong>${e(confidence)}</strong></div>
     <div class="kpi-card"><span class="kpi-label">Mandatos documentados</span><strong>${mandates.length}</strong></div>
     <div class="kpi-card"><span class="kpi-label">Identificador portal</span><strong>${e(portal.legislador_id||'—')}</strong></div>
    </div>
    ${portal.partido_sigla&&partyKey(portal.partido_sigla)!==partyKey(p.partido_sigla)?`<p class="issue-note">El portal parlamentario consigna <strong>${e(portal.partido_sigla)}</strong>; la nómina electoral de origen consigna <strong>${e(p.partido_sigla||'Sin bancada')}</strong>. Se conservan ambas referencias sin sobrescribir la asignación electoral.</p>`:''}
    <section class="modal-section">
     <h3>Mandatos y comisiones en el portal (${mandates.length})</h3>
     ${mandates.length?`<div class="context-table-wrap" tabindex="0" role="region" aria-label="Mandatos documentados en el portal"><table class="atlas-table modal-table"><thead><tr><th scope="col">Período</th><th scope="col">Cámara</th><th scope="col">Tipo de elección</th><th scope="col">Circunscripción</th><th scope="col">Comisión</th><th scope="col">Comité</th><th scope="col">Cargo</th></tr></thead><tbody>${mandates.map(m=>`<tr><td>${e(m.periodo||'—')}</td><td>${e(m.camara||'—')}</td><td>${e(m.tipo_eleccion||'—')}</td><td>${e(m.circunscripcion||'—')}</td><td>${e(m.comision||'No consignada')}</td><td>${e(m.comite||'—')}</td><td>${e(m.cargo||'Integrante')}</td></tr>`).join('')}</tbody></table></div>`:'<p class="modal-muted">El portal no registra detalle de comisiones para esta ficha en la captura actual.</p>'}
    </section>`:`
    <p class="modal-context-note">Legislatura histórica (${e(p.legislatura)}). Los datos provienen de la nómina electoral oficial publicada por el OEP/TSE; esta copia no cuenta con captura del portal parlamentario 2025–2030.</p>`}
   <section class="modal-section">
    <h3>Ficha completa de la nómina de origen</h3>
    ${facts(Object.entries(originalLabels).map(([key,label])=>[label,p[key]]))}
   </section>
  </div>`;
 const asistenciasPanel=`
  <div class="modal-panel-inner">
   ${loadingPortal?'<p class="modal-status-banner" role="status">Cargando asistencias del portal parlamentario…</p>':totalAtt?`
    <div class="modal-kpi-grid">
     <div class="kpi-card"><span class="kpi-label">Registros observados</span><strong>${totalAtt}</strong></div>
     <div class="kpi-card"><span class="kpi-label">Presente</span><strong>${presentCount} (${presentPct} %)</strong></div>
     <div class="kpi-card"><span class="kpi-label">Licencia</span><strong>${licenseCount} (${licensePct} %)</strong></div>
     ${otherAttCount?`<div class="kpi-card"><span class="kpi-label">Otros estados</span><strong>${otherAttCount} (${otherAttPct} %)</strong></div>`:''}
    </div>
    <div class="attendance-breakdown">
     <div class="attendance-bar" role="img" aria-label="Desglose de asistencias: ${presentPct} por ciento presente, ${licensePct} por ciento licencia${otherAttCount?`, ${otherAttPct} por ciento otros`:''}">
      ${presentPct?`<span class="bar-present" style="width:${presentPct}%"></span>`:''}
      ${licensePct?`<span class="bar-license" style="width:${licensePct}%"></span>`:''}
      ${otherAttPct?`<span class="bar-other" style="width:${otherAttPct}%"></span>`:''}
     </div>
     <div class="attendance-legend">
      <span><i class="dot-present" aria-hidden="true"></i>Presente: ${presentCount} (${presentPct} %)</span>
      <span><i class="dot-license" aria-hidden="true"></i>Licencia: ${licenseCount} (${licensePct} %)</span>
      ${otherAttCount?`<span><i class="dot-other" aria-hidden="true"></i>Otros: ${otherAttCount}</span>`:''}
     </div>
    </div>
    <p class="modal-muted">La cobertura de sesiones en El Redactor es parcial y corresponde a la captura del ${e(fmtDate(portal?.snapshot_utc))}.</p>
    <div class="modal-filter-bar">
     <label for="modal-att-search"><span>Buscar sesión o fecha</span><input id="modal-att-search" type="search" placeholder="Sesión, fecha, modalidad…" value="${e(modalState.attQuery)}"></label>
     <label for="modal-att-state"><span>Estado</span><select id="modal-att-state"><option value="">Todos</option>${attStates.map(s=>`<option value="${e(s)}"${modalState.attState===s?' selected':''}>${e(formatAttendanceState(s))}</option>`).join('')}</select></label>
     <p id="modal-att-count" class="modal-filter-count" role="status"></p>
    </div>
    <div class="context-table-wrap modal-table-wrap" tabindex="0" role="region" aria-label="Tabla de asistencias registradas">
     <table class="atlas-table modal-table">
      <thead><tr><th scope="col">Fecha</th><th scope="col">Sesión</th><th scope="col">Estado</th><th scope="col">Modalidad</th><th scope="col">Pág.</th><th scope="col">Documento</th></tr></thead>
      <tbody id="modal-att-tbody"></tbody>
     </table>
    </div>`:`<p class="modal-context-note">${p.portal_archivo?'Sin registros individuales de asistencia en la captura actual del portal parlamentario.':'Las asistencias nominales solo están disponibles para la captura del portal parlamentario 2025–2030.'}</p>`}
  </div>`;
 const votosPanel=`
  <div class="modal-panel-inner">
   ${loadingPortal?'<p class="modal-status-banner" role="status">Cargando votos individuales del portal parlamentario…</p>':totalVotes?`
    <div class="modal-kpi-grid">
     <div class="kpi-card"><span class="kpi-label">Votos nominales</span><strong>${totalVotes}</strong></div>
     <div class="kpi-card"><span class="kpi-label">Voto Sí</span><strong>${yesVotes}</strong></div>
     <div class="kpi-card"><span class="kpi-label">Voto No</span><strong>${noVotes}</strong></div>
     <div class="kpi-card"><span class="kpi-label">Con aviso de cotejo</span><strong>${reviewVotes}</strong></div>
    </div>
    <p class="modal-muted">Política de trazabilidad: no se infieren votos individuales desde resultados agregados. Cada voto enlaza al documento oficial.</p>
    <div class="modal-filter-bar">
     <label for="modal-vote-search"><span>Buscar asunto, extracto o fecha</span><input id="modal-vote-search" type="search" placeholder="Directiva, fecha, extracto…" value="${e(modalState.voteQuery)}"></label>
     <label for="modal-vote-val"><span>Sentido del voto</span><select id="modal-vote-val"><option value="">Todos</option>${voteVals.map(v=>`<option value="${e(v)}"${modalState.voteVal===v?' selected':''}>${e(formatVoteValue(v))}</option>`).join('')}</select></label>
     <p id="modal-vote-count" class="modal-filter-count" role="status"></p>
    </div>
    <div class="context-table-wrap modal-table-wrap" tabindex="0" role="region" aria-label="Tabla de votos individuales registrados">
     <table class="atlas-table modal-table">
      <thead><tr><th scope="col">Fecha</th><th scope="col">Voto</th><th scope="col">Votación y extracto</th><th scope="col">Nombre en fuente</th><th scope="col">Resultado</th><th scope="col">Documento</th></tr></thead>
      <tbody id="modal-vote-tbody"></tbody>
     </table>
    </div>`:`<p class="modal-context-note">${p.portal_archivo?'Sin votos individuales documentados en esta captura. El atlas nunca infiere votos nominales desde resultados agregados.':'Los votos nominales individuales solo están disponibles para las sesiones transcritas de 2025–2030.'}</p>`}
  </div>`;
 const trazabilidadPanel=`
  <div class="modal-panel-inner">
   <section class="modal-section">
    <h3>Privacidad y cédula de identidad (CI)</h3>
    <div class="privacy-notice">
     <strong>Cédula de identidad (CI): ${e(ciText)}</strong>
     <p>${ciIsOmitted?'La publicación oficial original incluía el número de documento, pero el Atlas parlamentario omite toda cédula de identidad en su copia pública para proteger datos personales.':'La fuente electoral de esta legislatura no consigna número de cédula de identidad y el atlas mantiene la omisión pública de documentos personales.'}</p>
    </div>
   </section>
   <section class="modal-section">
    <h3>Incidencias y observaciones (${issueTotal})</h3>
    ${hasRecordIssue?`<article class="issue-note"><strong>Registro de nómina · ${e(p.estado_registro||'Incidencia')}</strong><p>${e(p.observaciones||`La fuente registra: ${displayName(p)}. No se dispone de un nombre acreditado.`)}</p></article>`:''}
    ${portalIssues.length?`<div class="modal-issues-list">${portalIssues.map(i=>`<article class="modal-issue-card"><div class="modal-issue-head"><span class="status-badge status-warn">${e(i.severidad||'AVISO')}</span><code>${e(i.codigo||i.incidencia_id||'INCIDENCIA')}</code></div><p>${e(i.descripcion)}</p></article>`).join('')}</div>`:(!hasRecordIssue?'<p class="modal-muted">Este registro no presenta incidencias ni discrepancias documentadas.</p>':'')}
   </section>
   <section class="modal-section">
    <h3>Procedencia documental y trazabilidad</h3>
    <div class="source-card">
     ${facts([
      ['Identificador de registro',p.registro_id],
      ['Fuente de nómina',`${p.fuente_id} · Página o tabla ${p.fuente_pagina||'no consignada'}`],
      ['Archivo de origen',state.data.archivo_origen],
      ['Referencia de color',`${info.description}${info.reference?' (color de referencia)':''}`],
      ...(portal?.fuente?[['Fuente del portal',`${portal.fuente.titulo} (${portal.fuente.institucion})`],['Recuperado en',fmtDate(portal.fuente.recuperado_en)],['Huella SHA-256 portal',portal.fuente.sha256]]:[])
     ])}
     <div class="modal-source-links">
      ${sourceRosterLink}
      ${portalProfileLink}
      ${portal?.fuente?.url?link(portal.fuente.url,'Padrón del portal'):''}
      ${info.source?link(info.source,'Referencia de color OEP'):''}
     </div>
    </div>
   </section>
  </div>`;
 modal.innerHTML=`
  <div class="person-modal-shell" style="--party-color:${info.color}">
   <header class="person-modal-header">
    <div class="person-modal-identity">
     <div class="person-avatar modal-avatar" data-initials="${e(initials)}">${photo}</div>
     <div class="person-modal-title-group">
      <p class="person-modal-kicker">${e(p.condicion.toUpperCase())} · ${e(p.legislatura)} · ${e(p.camara)}</p>
      <h2 id="person-modal-title">${e(displayName(p))}</h2>
      <div class="person-modal-meta">
       <span class="party-pill" style="--party-color:${info.color}"><i aria-hidden="true"></i>${e(info.label)}</span>
       <span class="modal-meta-chip">${e(p.departamento)}</span>
       ${p.tipo_escanio?`<span class="modal-meta-chip">${e(p.tipo_escanio)}</span>`:''}
       ${p.circunscripcion&&p.circunscripcion!==p.departamento?`<span class="modal-meta-chip">${e(p.circunscripcion)}</span>`:''}
      </div>
     </div>
    </div>
    <div class="person-modal-actions">
     ${partner?`<button type="button" class="modal-action-btn" data-modal-partner="${e(partner.id)}">${p.condicion==='Titular'?'Ver suplente':'Ver titular'}: ${e(displayName(partner))} ↗</button>`:''}
     ${safeURL(portal?.perfil_url)?`<a class="modal-action-btn" href="${e(safeURL(portal.perfil_url))}" target="_blank" rel="noopener noreferrer">Portal oficial ↗</a>`:(safeURL(p.fuente_url)?`<a class="modal-action-btn" href="${e(safeURL(p.fuente_url))}" target="_blank" rel="noopener noreferrer">Fuente oficial ↗</a>`:'')}
     <button type="button" class="modal-action-btn" id="print-person-modal">Imprimir ficha</button>
     <form method="dialog" class="modal-close-form"><button type="submit" id="person-modal-close" class="modal-close" aria-label="Cerrar ficha completa" autofocus>×</button></form>
    </div>
   </header>
   <div class="atlas-tablist" role="tablist" aria-label="Secciones de la ficha legislativa">
    ${tabs.map(t=>`<button type="button" role="tab" id="modal-tab-${t.id}" data-modal-tab="${t.id}" aria-selected="${activeTab===t.id}" tabindex="${activeTab===t.id?'0':'-1'}">${e(t.label)}</button>`).join('')}
   </div>
   <div class="person-modal-body">
    <div id="modal-panel-perfil" role="tabpanel" aria-labelledby="modal-tab-perfil" ${activeTab==='perfil'?'':'hidden'}>${perfilPanel}</div>
    <div id="modal-panel-asistencias" role="tabpanel" aria-labelledby="modal-tab-asistencias" ${activeTab==='asistencias'?'':'hidden'}>${asistenciasPanel}</div>
    <div id="modal-panel-votos" role="tabpanel" aria-labelledby="modal-tab-votos" ${activeTab==='votos'?'':'hidden'}>${votosPanel}</div>
    <div id="modal-panel-trazabilidad" role="tabpanel" aria-labelledby="modal-tab-trazabilidad" ${activeTab==='trazabilidad'?'':'hidden'}>${trazabilidadPanel}</div>
   </div>
  </div>`;
 modal.querySelector('.modal-avatar img')?.addEventListener('error',event=>{event.target.replaceWith(Object.assign(document.createElement('span'),{textContent:initials}));});
 $('print-person-modal')?.addEventListener('click',()=>window.print());
 modal.querySelector('[data-modal-partner]')?.addEventListener('click',event=>{
  const nextId=event.currentTarget.dataset.modalPartner;
  if(!nextId)return;
  selectPerson(nextId);
  const nextPerson=selectedPerson();
  if(nextPerson)openPersonModal(nextPerson,false);
 });
 const tabButtons=[...modal.querySelectorAll('[role="tab"]')];
 const activateTab=(tabId,focusTab=false)=>{
  modalState.tab=tabId;
  for(const btn of tabButtons){
   const selected=btn.dataset.modalTab===tabId;
   btn.setAttribute('aria-selected',String(selected));
   btn.tabIndex=selected?0:-1;
   const panel=modal.querySelector(`#modal-panel-${btn.dataset.modalTab}`);
   if(panel)panel.hidden=!selected;
   if(selected){
    btn.scrollIntoView({block:'nearest',inline:'nearest'});
    if(focusTab)btn.focus();
   }
  }
 };
 tabButtons.forEach((btn,index)=>{
  btn.addEventListener('click',()=>activateTab(btn.dataset.modalTab));
  btn.addEventListener('keydown',event=>{
   let nextIndex=-1;
   if(event.key==='ArrowRight')nextIndex=(index+1)%tabButtons.length;
   else if(event.key==='ArrowLeft')nextIndex=(index-1+tabButtons.length)%tabButtons.length;
   else if(event.key==='Home')nextIndex=0;
   else if(event.key==='End')nextIndex=tabButtons.length-1;
   if(nextIndex>=0){event.preventDefault();activateTab(tabButtons[nextIndex].dataset.modalTab,true);}
  });
 });
 if(totalAtt){
  renderModalAttendanceRows(attendance);
  $('modal-att-search')?.addEventListener('input',event=>{modalState.attQuery=event.target.value;renderModalAttendanceRows(attendance);});
  $('modal-att-state')?.addEventListener('change',event=>{modalState.attState=event.target.value;renderModalAttendanceRows(attendance);});
 }
 if(totalVotes){
  renderModalVoteRows(votes);
  $('modal-vote-search')?.addEventListener('input',event=>{modalState.voteQuery=event.target.value;renderModalVoteRows(votes);});
  $('modal-vote-val')?.addEventListener('change',event=>{modalState.voteVal=event.target.value;renderModalVoteRows(votes);});
 }
}
function openPersonModal(p,show=true){
 const modal=$('person-modal');
 if(!modal||!p)return;
 if(modalState.personId!==p.id){
  modalState.personId=p.id;modalState.tab='perfil';modalState.attQuery='';modalState.attState='';modalState.voteQuery='';modalState.voteVal='';
 }
 if(p.portal_archivo&&!p.portal&&!detailState.has(p.id))loadPersonExtras(p);
 renderPersonModal(p);
 if(show&&!modal.open)modal.showModal();
}
(function setupModalBackdropFallback(){
 const modal=$('person-modal');
 if(!modal)return;
 modal.addEventListener('close',()=>{modal.returnValue='';});
 if(!('closedBy' in HTMLDialogElement.prototype)){
  const outside=(ev)=>{const r=modal.getBoundingClientRect();return ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom;};
  let pressedOutside=false;
  modal.addEventListener('pointerdown',ev=>{pressedOutside=outside(ev);});
  modal.addEventListener('pointerup',ev=>{if(pressedOutside&&outside(ev))modal.close();});
 }
})();
async function loadPersonExtras(person){
 detailState.set(person.id,'loading');
 try{if(!detailsCache.has(person.id))detailsCache.set(person.id,json(person.portal_archivo));person.portal=await detailsCache.get(person.id);detailState.set(person.id,'ready');if(state.selected===person.id){renderPerson();if($('person-modal')?.open&&modalState.personId===person.id)renderPersonModal(person);}}
 catch{detailsCache.delete(person.id);detailState.set(person.id,'error');if(state.selected===person.id){renderPerson();if($('person-modal')?.open&&modalState.personId===person.id)renderPersonModal(person);}}
}
function closePerson(update=true){if($('person-modal')?.open)$('person-modal').close();state.selected='';$('profile-layout').classList.remove('has-person');$('person-panel').classList.remove('is-selected');$('person-panel').innerHTML='<div class="panel-placeholder"><span class="placeholder-symbol" aria-hidden="true">◎</span><p class="section-label">ELIGE UN REPRESENTANTE</p><h3>Cada escaño tiene una historia.</h3><p>Selecciona un punto del hemiciclo o un nombre del directorio para abrir su ficha.</p><small>Los puntos se agrupan por bancada. Su ubicación es esquemática.</small></div>';if(update)render();}
function selectPerson(id){if(!state.data?.personas.some(p=>p.id===id))return;state.selected=id;showChamber(currentPeople());if(detailState.get(id)==='error')detailState.delete(id);renderPerson();document.querySelectorAll('[data-person]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.person===id)));activateExplorerView('parliamentarian');syncURL();if(matchMedia('(max-width:760px)').matches)$('profile-layout').scrollIntoView({behavior:'smooth',block:'start'});$('selected-name').focus({preventScroll:true});}
function updateFilters(){
 state.limit=80;
 for(const [id,key] of [['chamber','chamber'],['department','department'],['party','party'],['condition','condition'],['search','query']])state.filters[key]=$(id).value;
 if(state.filters.chamber&&state.selected&&selectedPerson()?.camara!==state.filters.chamber)closePerson(false);
 render();
}
function showTooltip(button){if(tooltip)tooltip.remove();const person=state.data?.personas.find(p=>p.id===button.dataset.person);if(!person)return;tooltip=document.createElement('div');tooltip.className='seat-tooltip';tooltip.textContent=`${displayName(person)} · ${person.partido_sigla||'Sin bancada'} · ${person.departamento}`;tooltip.id='seat-tooltip';tooltip.setAttribute('role','tooltip');button.setAttribute('aria-describedby','seat-tooltip');document.body.append(tooltip);const box=button.getBoundingClientRect();const width=tooltip.offsetWidth;tooltip.style.left=`${Math.max(8,Math.min(box.left-width/2+box.width/2,innerWidth-width-8))}px`;tooltip.style.top=`${Math.max(8,box.top-tooltip.offsetHeight-9)}px`;}
function hideTooltip(){tooltip?.remove();tooltip=null;document.querySelector('[aria-describedby="seat-tooltip"]')?.removeAttribute('aria-describedby');}
document.addEventListener('click',event=>{const target=event.target.closest('[data-person],[data-party]');if(!target||!state.data)return;hideTooltip();if(target.dataset.person)selectPerson(target.dataset.person);else if(target.hasAttribute('data-party')&&target.dataset.party){state.filters.party=state.filters.party===target.dataset.party?'':target.dataset.party;$('party').value=state.filters.party;state.limit=80;render();}});
document.addEventListener('pointerover',event=>{const b=event.target.closest('.atlas-seat:not(.is-muted)');if(b)showTooltip(b);});
document.addEventListener('pointerout',event=>{if(event.target.closest('.atlas-seat'))hideTooltip();});
document.addEventListener('focusin',event=>{if(event.target.matches('.atlas-seat'))showTooltip(event.target);});document.addEventListener('focusout',hideTooltip);window.addEventListener('scroll',hideTooltip,true);
$('chambers').addEventListener('click',event=>{
 const toggle=event.target.closest('[data-switch-chamber]');
 if(!toggle||!state.data)return;
 $('chamber').value=toggle.dataset.switchChamber;
 updateFilters();
 $('chambers').querySelector('.chamber-switch:not([hidden])')?.focus({preventScroll:true});
});
$('year').addEventListener('change',()=>{
 if(!state.manifest)return;
 const [year,period='']=$('year').value.split(':');
 state.selected='';loadYear(year,period);
});
for(const id of ['chamber','department','party','condition'])$(id).addEventListener('change',updateFilters);$('search').addEventListener('input',updateFilters);
document.addEventListener('atlas-history-year',({detail})=>{
 if(state.data&&state.year===detail.year&&termId===detail.period&&!$('chambers').hasAttribute('aria-busy')&&$('load-error').hidden){showYear(state.year,termId);return;}
 state.selected='';loadYear(detail.year,detail.period);
});
$('clear').addEventListener('click',()=>{state.filters={query:'',chamber:'',department:'',party:'',condition:'Titular'};for(const id of ['search','chamber','department','party'])$(id).value='';$('condition').value='Titular';state.limit=80;closePerson(false);render();});
$('more-people').addEventListener('click',()=>{state.limit+=80;renderRoster(currentPeople());});$('retry').addEventListener('click',()=>state.manifest?loadYear(state.year):init());
async function init(){
 $('year').disabled=true;
 document.querySelector('.chambers-area').inert=true;
 try{
  state.manifest=await json('data/manifest.json');
  loadBoards(json).then(()=>{
   if(state.data&&!$('chambers').hasAttribute('aria-busy'))showChamber(currentPeople());
  });
  if($('history').hidden)setupHistory(json,state.manifest);
  for(const id of ['chamber','condition']){
   const field=$(id);
   field.value=state.filters[id];
   if(field.selectedIndex<0)field.value=id==='condition'?'Titular':'';
   state.filters[id]=field.value;
  }
  $('search').value=state.filters.query;
  $('year').disabled=false;
  await loadYear(state.year);
 }catch(error){setYearPending(true);setError(error.message);}
 finally{document.querySelector('.chambers-area').inert=false;}
}
init();
