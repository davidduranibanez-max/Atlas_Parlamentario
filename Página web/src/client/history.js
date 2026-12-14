import {lineas} from '../../public/data/lineas_tiempo.json';
import {escape as e,safeURL,periodForYear} from '../lib/model.js';
import {eventDateLabel,eventYears,compareEvents,timelineLabel,periodForRecord,yearsForPeriod} from '../lib/cronologia.js';

const $=id=>document.getElementById(id);
const inputs=[...$('factor-options').querySelectorAll('input')];
const tracks=[...$('history').querySelectorAll('[data-track]')];
const byYear=new Map();
let manifest,term,termId,highlight,year,active='sucesos',expanded=false,failed=false;
const yearRows=y=>byYear.get(termId)?.get(y);

function visible(y,id){
 const rows=yearRows(y)?.[id]||[];
 return id==='leyes'?rows:rows.filter(r=>inputs.some(i=>i.checked&&i.value===r.tipo));
}
function empty(y,id){
 if(id==='sucesos'&&yearRows(y)?.sucesos.length)return 'Sin coincidencias con el filtro';
 return 'Sin registros cargados';
}
function details(){
 const rows=visible(year,active);
 const detail=$('history-detail');
 const button=$('expand-years');
 detail.hidden=!expanded;
 button.setAttribute('aria-expanded',String(expanded));
 const action=expanded?'Ocultar registros del año':'Ver registros del año';
 button.setAttribute('aria-label',action);
 button.title=action;
 if(!expanded){detail.replaceChildren();return;}
 detail.innerHTML=`<div class="annual-summary"><strong>${year}</strong>${rows.length?'':'<span>'+e(empty(year,active))+'</span>'}</div>`+
 (expanded&&rows.length?`<ul>${rows.map((r,index)=>{
  const date=eventDateLabel(r);
  return `<li class="${index===highlight?'highlight':''}"><time datetime="${e(r.fecha)}">${e(date)}</time><span><i class="${e(r.tipo||'leyes')}"></i>${e(timelineLabel(r))}</span><a href="${e(safeURL(r.fuente_fecha||r.url))}" target="_blank" rel="noopener noreferrer">${e(r.titulo)} ↗</a></li>`;
 }).join('')}</ul>`:'');
}
function paint(){
 if(!year)return;
 term=manifest.gestiones.find(g=>g.id===termId);
 $('term').textContent=term.periodo.etiqueta;
 const years=yearsForPeriod(manifest,termId).filter(y=>yearRows(y));
 const grid=scroller.querySelector('.tracks');
 const weights=years.map(y=>Math.max(3,...tracks.map(t=>yearRows(y)[t.dataset.track].length)));
 grid.style.setProperty('--columns',weights.map(weight=>`${weight}fr`).join(' '));
 grid.style.setProperty('--track-width',(weights.reduce((sum,n)=>sum+n,0)*17+years.length*5)+'px');
 hideTip();
 scroller.querySelector('.ticks').innerHTML=years.map(y=>`<span>${y}</span>`).join('');
 for(const track of tracks){
  const id=track.dataset.track;
  track.replaceChildren();
  for(const y of years){
   const group=document.createElement('div');
   group.className='sequence';
   const rows=visible(y,id);
   for(const [index,r] of rows.entries()){
    const b=document.createElement('button');
    b.type='button';
    b.dataset.year=y;
    b.dataset.index=index;
    b.setAttribute('aria-controls','history-detail');
    b.dataset.date=eventDateLabel(r);
    b.dataset.summary=timelineLabel(r)+' · '+r.titulo;
    b.setAttribute('aria-label',b.dataset.date+' · '+b.dataset.summary);
    const mark=document.createElement('i');
    mark.className=r.tipo||'leyes';
    b.append(mark);
    group.append(b);
   }
   track.append(group);
  }
 }
 selectMark();
}
function reveal(b){
 const box=$('years-scroll');
 const rect=b.getBoundingClientRect(),view=box.getBoundingClientRect();
 if(rect.left<view.left||rect.right>view.right)box.scrollLeft+=rect.left-view.left+(rect.width-view.width)/2;
}
const scroller=$('years-scroll');
const tip=$('history-tooltip');
function hideTip(){tip.hidden=true;}
function showTip(button){
 if(!button)return;
 tip.querySelector('small').textContent=button.dataset.date;
 tip.querySelector('strong').textContent=button.dataset.summary;
 tip.hidden=false;
 const mark=button.getBoundingClientRect(),box=tip.getBoundingClientRect();
 const center=mark.left+mark.width/2;
 const left=Math.max(8,Math.min(center-box.width/2,innerWidth-box.width-8));
 const top=mark.top-box.height-10;
 tip.style.left=left+'px';
 tip.style.top=(top>=8?top:mark.bottom+10)+'px';
 tip.classList.toggle('below',top<8);
 tip.style.setProperty('--tip-arrow',(center-left)+'px');
}
scroller.addEventListener('pointerover',event=>{
 if(event.pointerType==='mouse')showTip(event.target.closest('.sequence button'));
});
scroller.addEventListener('pointerleave',hideTip);
scroller.addEventListener('focusin',event=>showTip(event.target.closest('.sequence button')));
scroller.addEventListener('focusout',hideTip);
document.addEventListener('scroll',hideTip,{capture:true,passive:true});
new ResizeObserver(()=>{
 const current=scroller.querySelector('[aria-pressed="true"]');
 if(current)reveal(current);
}).observe(scroller);
export function showYear(value,period){
 if(year!==Number(value)||termId!==period){highlight=undefined;expanded=false;}
 year=Number(value);
 termId=period;
 if($('history').hidden||failed)return;
 if(termId!==term?.id)paint();
 else selectMark();
}
function selectMark(){
 $('expand-years').disabled=!yearRows(year);
 for(const track of tracks){
  const current=track.dataset.track===active;
  const buttons=[...track.querySelectorAll('button')];
  const focus=buttons.find(b=>Number(b.dataset.year)===year&&Number(b.dataset.index)===(current?highlight??0:0));
  for(const b of buttons){
   const focused=b===focus;
   b.tabIndex=b===(focus||buttons[0])?0:-1;
   b.setAttribute('aria-pressed',String(focused&&current));
   if(focused&&current)reveal(b);
  }
 }
 details();
}
for(const track of tracks){
 track.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  hideTip();
  active=track.dataset.track;
  year=Number(button.dataset.year);
  highlight=Number(button.dataset.index);
  expanded=false;
  document.dispatchEvent(new CustomEvent('atlas-history-year',{detail:{year,period:termId}}));
 });
 track.addEventListener('keydown',event=>{
  const b=event.target;
  const marks=[...track.querySelectorAll('button')],index=marks.indexOf(b);
  const next={ArrowRight:marks[index+1],ArrowLeft:marks[index-1],Home:marks[0],End:marks.at(-1)}[event.key];
  if(!next)return;
  event.preventDefault();reveal(next);next.focus({preventScroll:true});
 });
}
$('expand-years').addEventListener('click',()=>{expanded=!expanded;details();});
const toggle=$('factor-toggle'),menu=$('factor-options');
function openMenu(open){menu.hidden=!open;toggle.setAttribute('aria-expanded',String(open));}
toggle.addEventListener('click',()=>openMenu(menu.hidden));
document.addEventListener('click',event=>{if(!event.target.closest('.factor-picker'))openMenu(false);});
document.addEventListener('keydown',event=>{if(event.key==='Escape'){hideTip();if(!menu.hidden){openMenu(false);toggle.focus();}}});
function filter(){highlight=undefined;active='sucesos';paint();}
menu.addEventListener('change',filter);
$('all-factors').addEventListener('click',()=>{for(const input of inputs)input.checked=true;filter();});
export async function setupHistory(json,data){
 manifest=data;
 try{
  const lists=await Promise.all(lineas.map(async ({id,archivo})=>[id,await json(archivo)]));
  for(const [id,list] of lists){
   for(const item of list.sort(compareEvents)){
    const period=periodForRecord(item);
    if(!period)continue;
    if(!byYear.has(period))byYear.set(period,new Map());
    const records=byYear.get(period);
    const years=yearsForPeriod(manifest,period);
    for(const y of eventYears(item).filter(y=>years.includes(y))){
     if(!records.has(y))records.set(y,{sucesos:[],leyes:[]});
     records.get(y)[item.tipo==='censura'?'leyes':id].push(item);
    }
   }
  }
  for(const records of byYear.values())for(const rows of records.values())rows.leyes.sort(compareEvents);
  $('history').hidden=false;
  termId??=periodForYear(manifest,year)?.id;
  paint();
 }catch{
  failed=true;
  $('history').hidden=false;
  $('history').textContent='No se pudo cargar la cronología. Recarga la página para reintentar.';
 }
}
