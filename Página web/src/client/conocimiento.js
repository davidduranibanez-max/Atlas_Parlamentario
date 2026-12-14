import {normalize} from '../lib/model.js';

const SECTIONS=['datasets','clasificadores','equivalencias','variables','reglas','computos','bitacora'];

const tablist=document.querySelector('[data-odkn-tablist]');
const tabs=[...document.querySelectorAll('[data-odkn-tab]')];
const panels=new Map(SECTIONS.map(id=>[id,document.getElementById(`panel-${id}`)]));

function setSection(section,{syncUrl=true,focusTab=false,scrollTargetId=''}={}){
 const next=SECTIONS.includes(section)?section:'datasets';
 for(const tab of tabs){
  const active=tab.dataset.odknTab===next;
  tab.setAttribute('aria-selected',active?'true':'false');
  tab.setAttribute('tabindex',active?'0':'-1');
  if(active){
   try{tab.scrollIntoView({block:'nearest',inline:'nearest'});}catch{}
   if(focusTab)tab.focus({preventScroll:true});
  }
 }
 for(const [id,panel] of panels){
  if(!panel)continue;
  if(id===next){
   panel.removeAttribute('hidden');
  }else{
   panel.setAttribute('hidden','until-found');
  }
 }
 if(syncUrl){
  const url=new URL(location.href);
  if(next==='datasets')url.searchParams.delete('seccion');
  else url.searchParams.set('seccion',next);
  if(scrollTargetId)url.hash=scrollTargetId;
  else if(url.hash)url.hash='';
  history.replaceState(null,'',url.pathname+url.search+url.hash);
 }
 if(scrollTargetId){
  const target=document.getElementById(scrollTargetId);
  if(target){
   target.scrollIntoView({behavior:'smooth',block:'start'});
   target.classList.add('odkn-highlight');
   window.setTimeout(()=>target.classList.remove('odkn-highlight'),1800);
  }
 }
}

if(tablist&&tabs.length){
 for(const tab of tabs){
  tab.addEventListener('click',()=>{
   setSection(tab.dataset.odknTab||'datasets',{syncUrl:true});
  });
  tab.addEventListener('keydown',event=>{
   const currentIdx=tabs.indexOf(tab);
   let nextIdx=-1;
   if(event.key==='ArrowRight')nextIdx=(currentIdx+1)%tabs.length;
   else if(event.key==='ArrowLeft')nextIdx=(currentIdx-1+tabs.length)%tabs.length;
   else if(event.key==='Home')nextIdx=0;
   else if(event.key==='End')nextIdx=tabs.length-1;
   if(nextIdx!==-1){
    event.preventDefault();
    tabs[nextIdx].focus();
   }else if(event.key==='Enter'||event.key===' '){
    event.preventDefault();
    setSection(tab.dataset.odknTab||'datasets',{syncUrl:true});
   }
  });
 }

 // Support browser Find-in-Page revealing hidden="until-found" tabpanels
 for(const [id,panel] of panels){
  panel?.addEventListener('beforematch',()=>{
   setSection(id,{syncUrl:true});
  });
 }

 // Internal concept cross-references switch tabs smoothly without full reload
 document.addEventListener('click',event=>{
  const link=event.target instanceof Element?event.target.closest('a[data-odkn-jump]'):null;
  if(!link)return;
  event.preventDefault();
  const section=link.getAttribute('data-odkn-jump')||'datasets';
  const target=link.getAttribute('data-odkn-target')||'';
  setSection(section,{syncUrl:true,scrollTargetId:target});
 });

 // Initial URL sync (?seccion=... & #concept-...)
 const params=new URLSearchParams(location.search);
 const initialSection=params.get('seccion')||'datasets';
 const initialHash=location.hash?location.hash.slice(1):'';
 if(SECTIONS.includes(initialSection)||initialHash){
  setSection(SECTIONS.includes(initialSection)?initialSection:'datasets',{
   syncUrl:false,
   scrollTargetId:initialHash
  });
 }
}

// 1. Datasets search filter
const dsSearch=document.getElementById('odkn-datasets-search');
const dsCards=[...document.querySelectorAll('[data-odkn-dataset-card]')];
const dsCount=document.getElementById('odkn-datasets-count');
function filterDatasets(){
 const q=normalize((dsSearch?.value||'').trim());
 let shown=0;
 for(const card of dsCards){
  const hay=normalize(card.dataset.search||'');
  const match=!q||hay.includes(q);
  card.hidden=!match;
  if(match)shown++;
 }
 if(dsCount)dsCount.textContent=`Mostrando ${shown} de ${dsCards.length} datasets`;
}
dsSearch?.addEventListener('input',filterDatasets);

// 2. Classifiers search & selector filter
const clsSearch=document.getElementById('odkn-cls-search');
const clsSelect=document.getElementById('odkn-cls-select');
const clsCards=[...document.querySelectorAll('[data-odkn-cls-card]')];
const clsCount=document.getElementById('odkn-cls-count');
function filterClassifiers(){
 const q=normalize((clsSearch?.value||'').trim());
 const selectedSlug=clsSelect?.value||'';
 let shownRows=0;
 let totalRows=0;
 for(const card of clsCards){
  const slug=card.dataset.clsSlug||'';
  const cardAllowed=!selectedSlug||slug===selectedSlug;
  const rows=[...card.querySelectorAll('tbody tr[data-row-search]')];
  totalRows+=rows.length;
  let cardShown=0;
  for(const row of rows){
   const hay=normalize(row.dataset.rowSearch||'');
   const match=cardAllowed&&(!q||hay.includes(q));
   row.hidden=!match;
   if(match){cardShown++;shownRows++;}
  }
  const badge=card.querySelector('[data-cls-match-count]');
  if(badge)badge.textContent=`${cardShown} de ${rows.length} códigos`;
  card.hidden=!cardAllowed||(Boolean(q)&&cardShown===0);
 }
 if(clsCount)clsCount.textContent=`Mostrando ${shownRows} de ${totalRows} códigos canónicos`;
}
clsSearch?.addEventListener('input',filterClassifiers);
clsSelect?.addEventListener('change',filterClassifiers);

// 3. Crosswalks filter
const cwSearch=document.getElementById('odkn-cw-search');
const cwCardSelect=document.getElementById('odkn-cw-cardinality');
const cwCards=[...document.querySelectorAll('[data-odkn-cw-card]')];
const cwCount=document.getElementById('odkn-cw-count');
function filterCrosswalks(){
 const q=normalize((cwSearch?.value||'').trim());
 const cardinality=cwCardSelect?.value||'';
 let shownRows=0;
 let totalRows=0;
 for(const card of cwCards){
  const rows=[...card.querySelectorAll('tbody tr[data-row-search]')];
  totalRows+=rows.length;
  let cardShown=0;
  for(const row of rows){
   const hay=normalize(row.dataset.rowSearch||'');
   const rowCard=row.dataset.cardinality||'';
   const match=(!cardinality||rowCard===cardinality)&&(!q||hay.includes(q));
   row.hidden=!match;
   if(match){cardShown++;shownRows++;}
  }
  card.hidden=(Boolean(q)||Boolean(cardinality))&&cardShown===0;
 }
 if(cwCount)cwCount.textContent=`Mostrando ${shownRows} de ${totalRows} correspondencias XKOS`;
}
cwSearch?.addEventListener('input',filterCrosswalks);
cwCardSelect?.addEventListener('change',filterCrosswalks);

// 4. Variables search filter
const varSearch=document.getElementById('odkn-var-search');
const varRows=[...document.querySelectorAll('#odkn-variables-table tbody tr[data-row-search]')];
const varCards=[...document.querySelectorAll('[data-odkn-var-card]')];
const varCount=document.getElementById('odkn-var-count');
function filterVariables(){
 const q=normalize((varSearch?.value||'').trim());
 let shown=0;
 for(const row of varRows){
  const hay=normalize(row.dataset.rowSearch||'');
  const match=!q||hay.includes(q);
  row.hidden=!match;
  if(match)shown++;
 }
 for(const card of varCards){
  const hay=normalize(card.dataset.search||'');
  card.hidden=Boolean(q)&&!hay.includes(q);
 }
 if(varCount)varCount.textContent=`Mostrando ${shown} de ${varRows.length} variables`;
}
varSearch?.addEventListener('input',filterVariables);

// 5. Rules search filter
const ruleSearch=document.getElementById('odkn-rules-search');
const ruleCards=[...document.querySelectorAll('[data-odkn-rule-card]')];
const ruleCount=document.getElementById('odkn-rules-count');
function filterRules(){
 const q=normalize((ruleSearch?.value||'').trim());
 let shown=0;
 for(const card of ruleCards){
  const hay=normalize(card.dataset.search||'');
  const match=!q||hay.includes(q);
  card.hidden=!match;
  if(match)shown++;
 }
 if(ruleCount)ruleCount.textContent=`Mostrando ${shown} de ${ruleCards.length} reglas metodológicas`;
}
ruleSearch?.addEventListener('input',filterRules);
