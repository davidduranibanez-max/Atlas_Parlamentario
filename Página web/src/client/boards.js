import {escape as e,safeURL} from '../lib/model.js';
import {dateLabel} from '../lib/cronologia.js';

const source=(url,text)=>safeURL(url)
 ?`<a href="${e(safeURL(url))}" target="_blank" rel="noopener noreferrer">${e(text)} ↗</a>`
 :e(text);

function leadership(item){
 const members=(item.integrantes||[]).map(name=>`<li>${e(name)}</li>`).join('');
 return `<p><time datetime="${e(item.fecha)}">${e(dateLabel(item.fecha))}</time> · ${source(item.url,item.titulo)}</p>${members?'<ul>'+members+'</ul>':''}`;
}

function committeeList(items){
 const sessions=new Map();
 for(const row of items){
  const key=[row.gestion,row.captura_utc?'Captura del '+dateLabel(row.captura_utc.slice(0,10))+' UTC':''].filter(Boolean).join(' · ');
  if(!sessions.has(key))sessions.set(key,new Map());
  const groups=sessions.get(key);
  if(!groups.has(row.comision))groups.set(row.comision,[]);
  groups.get(row.comision).push(row);
 }
 const rank=member=>member.cargo?.startsWith('Presiden')?0:1;
 const person=member=>{
  const detail=[member.cargo,member.condicion,member.comite].filter(Boolean).join(' · ');
  return `<li>${source(member.url,member.nombre)}${detail?'<small>'+e(detail)+'</small>':''}</li>`;
 };
 return [...sessions].map(([session,groups])=>{
  const sections=[...groups].sort(([a],[b])=>a.localeCompare(b,'es')).map(([name,members])=>{
   members.sort((a,b)=>rank(a)-rank(b)||a.nombre.localeCompare(b.nombre,'es'));
   return `<details><summary>${e(name)}</summary><ul>${members.map(person).join('')}</ul></details>`;
  });
  return `<p>Comisiones · ${e(session)}</p>${sections.join('')}`;
 }).join('');
}

let boards,committees;
export async function loadBoards(json){
 const data=await Promise.allSettled(['directivas','comisiones'].map(file=>json(`data/${file}.json`)));
 [boards,committees]=data.map(result=>result.status==='fulfilled'?result.value:[]);
}

export function showBoard(section,period,year){
 if(!boards||section.querySelector('.board-toggle'))return;
 const chamber=section.dataset.chamber;
 const matches=row=>row.camara===chamber&&row.periodo===period;
 const directors=boards.filter(row=>matches(row)&&Number(row.fecha.slice(0,4))===year);
 const groups=committees.filter(row=>matches(row)&&row.anio===year);
 const label=directors.length?(groups.length?'Directiva y comisiones':'Directiva'):(groups.length?'Comisiones':'');
 if(!label)return;
 const panel=document.createElement('div');
 panel.id='board-'+chamber;
 panel.className='chamber-board';
 panel.hidden=true;
 const button=document.createElement('button');
 button.type='button';
 button.className='board-toggle';
 button.textContent=label;
 button.setAttribute('aria-expanded','false');
 button.setAttribute('aria-controls',panel.id);
 button.addEventListener('click',()=>{
  if(!panel.hasChildNodes())panel.innerHTML=directors.map(leadership).join('')+committeeList(groups);
  panel.hidden=!panel.hidden;
  button.setAttribute('aria-expanded',String(!panel.hidden));
 });
 section.querySelector('.chamber-switch').after(button);
 section.querySelector('.chamber-caption').after(panel);
}
