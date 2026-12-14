import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {filterPeople,periodForYear,seatPositions,safeURL} from '../src/lib/model.js';
import {eventDateLabel,eventYears,compareEvents,validDate,periodForRecord,yearsForPeriod} from '../src/lib/cronologia.js';
import {venueForYear,planForVenue} from '../src/lib/recintos.js';
import {partyInfo,partyKey} from '../src/lib/partidos.js';
import {loadOdknBundle,parseCsv,renderSafeMarkdown} from '../src/lib/odkn.js';
const load=async path=>JSON.parse(await readFile(new URL(`../public/${path}`,import.meta.url),'utf8'));
const manifest=await load('data/manifest.json');
const periods=await Promise.all(manifest.gestiones.map(p=>load(p.archivo)));
test('45 años resuelven a su Parlamento en ejercicio, incluidos años de transición',()=>{
 assert.equal(manifest.anios.length,45);
 for(let year=1982;year<=2026;year++)assert.ok(periodForYear(manifest,year));
 for(const [year,election] of [[1982,1980],[2005,2002],[2006,2005],[2009,2005],[2010,2009],[2014,2009],[2015,2014],[2019,2014],[2020,2020],[2026,2025]])assert.equal(periodForYear(manifest,year).eleccion,election);
});
test('nóminas preservan titulares, suplentes, incidencias e identificadores',()=>{
 assert.equal(periods.reduce((n,p)=>n+p.personas.length,0),2261);
 for(const {gestion:g,personas:people} of periods){
  assert.equal(people.filter(p=>p.camara==='Diputados'&&p.condicion==='Titular').length,130);
  assert.equal(people.filter(p=>p.camara==='Senadores'&&p.condicion==='Titular').length,g.camara_senadores.total);
  assert.equal(new Set(people.map(p=>p.id)).size,people.length);
  for(const p of people){assert.ok(p.fuente_id);assert.ok(p.registro_id);if(p.pareja_id){const pair=people.find(q=>q.id===p.pareja_id);assert.ok(pair);assert.equal(pair.pareja_id,p.id);assert.notEqual(pair.condicion,p.condicion);}}
 }
 assert.ok(periods.some(p=>p.personas.some(r=>!r.es_persona)));
});
test('búsqueda sin tildes combinada con cámara, condición y departamento',()=>{
 const people=[{nombre_completo:'María Pérez',es_persona:true,camara:'Diputados',condicion:'Titular',departamento:'La Paz',partido_sigla:'MAS IPSP'},{nombre_completo:'María Pérez',es_persona:true,camara:'Senadores',condicion:'Suplente',departamento:'La Paz',partido_sigla:'MAS-IPSP'}];
 assert.equal(filterPeople(people,{query:'maria perez',chamber:'Diputados',condition:'Titular',department:'La Paz',party:'MAS-IPSP'}).length,1);
 assert.equal(filterPeople([{...people[0],partido_sigla:''}],{query:'',chamber:'',condition:'',department:'',party:'__sin_bancada__'}).length,1);
 assert.equal(filterPeople(people,{query:'nadie',chamber:'',condition:'',department:'',party:''}).length,0);
});
test('geometría de las cámaras históricas y actuales conserva todos los asientos sin duplicarlos',()=>{
 for(const [chamber,total] of [['Diputados',130],['Senadores',27],['Senadores',36]]){
  const slots=seatPositions(chamber,total);assert.equal(slots.length,total);assert.equal(new Set(slots.map(s=>`${s.x}:${s.y}`)).size,total);
  for(const p of slots){assert.ok(p.x>0&&p.x<1000);assert.ok(p.y>0&&p.y<660);}
 }
});
test('colores conservan identidades y siglas de alianzas de distintos períodos',()=>{
 assert.equal(partyKey('MAS IPSP'),'MAS-IPSP');assert.equal(partyKey('APB SÚMATE'),'APB-SÚMATE');
 assert.equal(partyInfo('MNR',1980).color,'#df729a');assert.equal(partyInfo('MAS-IPSP',2025).color,'#2556b8');
 assert.notEqual(partyInfo('AP',1993).color,partyInfo('AP',2025).color);
 assert.equal(partyInfo('AP',1993).reference,true);
});
test('fichas extensas cargan aparte y conservan su contexto temporal y evidencia',async()=>{
 const latest=periods.at(-1).personas;const enriched=latest.filter(p=>p.portal_archivo);assert.equal(enriched.length,310);assert.ok(latest.every(p=>!p.portal));
 const details=await Promise.all(enriched.map(p=>load(p.portal_archivo)));
 for(const portal of details){assert.ok(portal.snapshot_utc);for(const a of portal.asistencias)assert.ok(a.fuente_url);for(const v of portal.votos_individuales){assert.ok(v.fuente_url);assert.ok(v.nombre_fuente);}}
});
test('links de datos nunca ejecutan esquemas ajenos a HTTP',()=>{
 assert.equal(safeURL('javascript:alert(1)'),'');assert.equal(safeURL('file:///etc/passwd'),'');assert.equal(safeURL('https://web.oep.org.bo/'),'https://web.oep.org.bo/');
});

test('cronologías con fuentes, fechas, categorías y leyes identificables',async()=>{
 const {lineas}=await load('data/lineas_tiempo.json');
 assert.deepEqual(lineas.map(l=>l.id),['sucesos','leyes']);
 for(const {id,archivo,archivo_proyectos} of lineas){
  const rows=await load(archivo),seen=new Set(),types=new Set(),annual=new Map();
  assert.ok(rows.length);
  for(const r of rows){
   assert.match(r.fecha,/^\d{4}(-\d{2}(-\d{2})?)?$/);
   assert.ok(validDate(r.fecha),r.fecha);
   if(r.fecha_fin){assert.ok(validDate(r.fecha_fin));assert.ok(r.fecha_fin>=r.fecha);}
   assert.ok(+r.fecha.slice(0,4)>=1982&&+r.fecha.slice(0,4)<=2026&&r.titulo.trim());
   const key=r.fecha.slice(0,4)+'/'+(r.numero||r.titulo);
   assert.ok(!seen.has(key),key);seen.add(key);
   const url=new URL(r.url);assert.equal(url.protocol,'https:');
   if(id==='leyes'){
    assert.equal(r.fecha.length,10);assert.match(r.numero,/^\d+$/);
    if(url.hostname==='normas-bolivia.rmgs.com.bo')assert.ok(url.pathname.startsWith('/'+r.fecha.slice(0,4)+'/')&&!url.pathname.includes('decreto'));
    else if(r.numero==='3942')assert.equal(url.href,'https://www.lexivox.org/norms/BO-L-3942.html');
    else{
     assert.equal(url.hostname,'www.gacetaoficialdebolivia.gob.bo');
     assert.match(url.pathname,/^\/normas\/verGratis_gob\/\d+$/);
    }
   }else{
    assert.ok(['hito','proceso','balance_anual'].includes(r.naturaleza));
    assert.ok(r.id&&r.fuente_fecha);
    if(r.naturaleza==='hito')assert.equal(r.fecha.length,{mes:7,dia:10}[r.precision],r.id);
    if(r.naturaleza==='balance_anual'){assert.equal(r.fecha.length,4);assert.equal(r.precision,'anio');}
    if(r.naturaleza==='proceso'){assert.ok(r.fecha_fin);assert.equal(r.precision,'intervalo');}
    for(const year of eventYears(r))annual.set(year,(annual.get(year)||0)+1);
    types.add(r.tipo);
   }
  }
  if(id==='sucesos'){
   assert.deepEqual([...types].sort(),['censura','economico','internacional','politico','social']);
   for(let year=1982;year<=2026;year++)assert.ok(annual.get(year)>=5,`Cobertura insuficiente en ${year}`);
  }
  if(archivo_proyectos){
   const projects=await load(archivo_proyectos);
   assert.equal(new Set(projects.map(record=>record.numero)).size,projects.length);
   for(const record of projects){
    assert.equal(record.clase,'proyecto');
    assert.match(record.numero,/^(CD|CS) \d+\/\d{4}–\d{4}$/);
    assert.match(record.periodo,/^\d{4}–\d{4}$/);
    assert.ok(record.numero.endsWith(record.periodo));
    assert.ok(validDate(record.fecha));
    assert.match(record.url,/^https:\/\/diputados\.gob\.bo\/leyes\/[^/]+\/$/);
   }
  }
 }
});

test('recintos históricos preservan 130 diputados y Senado de 27 o 36, con cambio de sede en 2021',()=>{
 assert.equal(venueForYear(1982).id,'antiguo');assert.equal(venueForYear(2020).id,'antiguo');assert.equal(venueForYear(2021).transition,true);assert.equal(venueForYear(2021).id,'actual');assert.equal(venueForYear(2026).id,'actual');
 for(const [chamber,total] of [['Diputados',130],['Senadores',27],['Senadores',36]]){
  const slots=seatPositions(chamber,total,'antiguo');assert.equal(slots.length,total);assert.equal(new Set(slots.map(s=>`${s.x}:${s.y}`)).size,total);
  for(const p of slots){assert.ok(p.x>0&&p.x<1000);assert.ok(p.y>0&&p.y<660);}
  assert.notDeepEqual(slots,seatPositions(chamber,total));
 }
 assert.equal(planForVenue('Senadores',27,'antiguo'),'/assets/template/plano-senadores-antiguo-27.svg');
 assert.equal(planForVenue('Senadores',36,'antiguo','/atlas-parlamentario/'),'/atlas-parlamentario/assets/template/plano-senadores-antiguo-36.svg');
 assert.equal(planForVenue('Diputados',130,'actual','/atlas-parlamentario'),'/atlas-parlamentario/assets/template/plano-diputados.svg');
});

test('las posiciones antiguas conservan los centros y las proporciones medidas de las referencias',async()=>{
 const reference=JSON.parse(await readFile(new URL('../verificacion/medicion_referencia_historica.json',import.meta.url),'utf8'));
 const senate27=JSON.parse(await readFile(new URL('../verificacion/medicion_senado_27.json',import.meta.url),'utf8'));
 for(const [chamber,total,measurement] of [['Diputados',130,reference.Diputados],['Senadores',36,reference.Senadores],['Senadores',27,senate27]]){
  const actual=seatPositions(chamber,total,'antiguo');assert.equal(actual.length,measurement.centros.length);
  const source=measurement.centros;const cx=(Math.max(...source.map(p=>p.origen_x))+Math.min(...source.map(p=>p.origen_x)))/2;const y0=Math.min(...source.map(p=>p.origen_y));const offset=chamber==='Diputados'?65:90;
  for(let i=0;i<actual.length;i++){
   assert.ok(Math.abs((actual[i].x-500)/measurement.escala_uniforme-(source[i].origen_x-cx))<.01);
   assert.ok(Math.abs((actual[i].y-offset)/measurement.escala_uniforme-(source[i].origen_y-y0))<.01);
  }
 }
 const deputies=seatPositions('Diputados',130,'antiguo');assert.equal(new Set(deputies.map(p=>p.row)).size,8);
 const senate=seatPositions('Senadores',36,'antiguo');for(const wing of [0,1])for(const row of [0,1])assert.equal(senate.filter(p=>p.wing===wing&&p.row===row).length,9);
});
test('la cronología conserva duración, precisión y fechas sin cambios de zona horaria',()=>{
 assert.equal(validDate('1988-02-30'),false);assert.equal(validDate('1988-13'),false);assert.equal(validDate('1988-02-29'),true);
 assert.equal(eventDateLabel({fecha:'1983',naturaleza:'balance_anual'}),'Balance de 1983');
 assert.equal(eventDateLabel({fecha:'1982',fecha_fin:'1983',naturaleza:'proceso'}),'1982 – 1983');
 assert.deepEqual(eventYears({fecha:'1982',fecha_fin:'1985'}),[1982,1983,1984,1985]);
 assert.match(eventDateLabel({fecha:'1986-02-25'}),/^25.*1986$/);
 assert.ok(compareEvents({fecha:'1983',naturaleza:'balance_anual'},{fecha:'1983-12-25'})>0);
});
test('la cronología separa los eventos y proyectos de los períodos que comparten un año',()=>{
 assert.equal(periodForRecord({fecha:'2025-10-19'}),'bo-eleccion-2020');
 assert.equal(periodForRecord({fecha:'2025-11-04'}),'bo-eleccion-2025');
 assert.equal(periodForRecord({fecha:'2025-11'}),undefined);
 assert.equal(periodForRecord({fecha:'1982-09-23'}),undefined);
 assert.equal(periodForRecord({clase:'proyecto',periodo:'2024–2025',fecha:'2024'}),'bo-eleccion-2020');
 assert.ok(yearsForPeriod(manifest,'bo-eleccion-2020').includes(2025));
 assert.ok(yearsForPeriod(manifest,'bo-eleccion-2025').includes(2025));
});
test('los hitos corregidos conservan fecha y fuente del acto preciso',async()=>{
 const rows=await load('data/sucesos.json');
 const get=id=>rows.find(r=>r.id===id);
 assert.equal(get('suceso-043').fecha,'1989-08-15');
 assert.match(get('suceso-043').fuente_fecha,/ESTATUTO-UCS/);
 assert.equal(get('suceso-140').fecha,'2004-07-07');
 assert.equal(get('suceso-263').fecha,'2023-10-04');
 assert.equal(get('suceso-271').fecha,'2025-05-20');
 assert.equal(get('suceso-291').fecha,'2026-11-25');
 assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
});
test('las censuras a ministros están completas y habilitadas en /eventos/',async()=>{
 const rows=await load('data/sucesos.json');
 const censuras=rows.filter(r=>r.tipo==='censura');
 assert.equal(censuras.length,9);
 for(const r of censuras){
  assert.ok(periodForRecord(r),`Censura sin legislatura asignada: ${r.id}`);
  assert.ok(eventYears(r).length>=1,`Censura sin año: ${r.id}`);
 }
 const pageSource=await readFile(new URL('../src/pages/eventos.astro',import.meta.url),'utf8');
 assert.doesNotMatch(pageSource,/!==\s*['"]censura['"]/);
});
test('ninguna nómina pública contiene dígitos de CI y control_calidad omite rutas locales',async()=>{
 for(const {gestion:g,personas:people} of periods){
  for(const p of people){
   assert.doesNotMatch(String(p.ci||''),/\d/,`Posible CI sin sanear en ${g.id} (${p.id})`);
  }
 }
 const quality=await load('data/control_calidad.json');
 assert.doesNotMatch(String(quality.origen||''),/([A-Za-z]:\\|\/mnt\/|Exsecutor)/i);
});

async function walkFiles(dir){
 const {readdir}=await import('node:fs/promises');
 const entries=await readdir(dir,{withFileTypes:true});
 const files=[];
 for(const entry of entries){
  const full=new URL(entry.isDirectory()?`${entry.name}/`:entry.name,dir);
  if(entry.isDirectory())files.push(...await walkFiles(full));
  else files.push(full);
 }
 return files;
}

test('cero descargas JSON ni enlaces directos .json en src/ y dist/',async()=>{
 const {stat}=await import('node:fs/promises');
 const srcDir=new URL('../src/',import.meta.url);
 const srcFiles=await walkFiles(srcDir);
 const htmlSrc=srcFiles.filter(f=>/\.(astro|html|js|mjs|ts)$/.test(f.pathname));
 let foundModal=false,foundTrigger=false;
 for(const file of htmlSrc){
  const content=await readFile(file,'utf8');
  assert.doesNotMatch(content,/<a\b[^>]*\bdownload\b[^>]*\.json|<a\b[^>]*\.json[^>]*\bdownload\b/i,`Enlace de descarga JSON encontrado en ${file.pathname}`);
  assert.doesNotMatch(content,/download\s*=\s*["'][^"']*\.json["']/i,`Atributo download .json en ${file.pathname}`);
  assert.doesNotMatch(content,/href\s*=\s*(?:["'][^"']*\.json["']|\{[^}]*\.json[^}]*\})/i,`Enlace directo .json en ${file.pathname}`);
  assert.doesNotMatch(content,/new\s+Blob\s*\([\s\S]{0,160}application\/json/i,`Descarga Blob JSON en ${file.pathname}`);
  assert.doesNotMatch(content,/id=["']download-person["']/i,`Botón obsoleto #download-person en ${file.pathname}`);
  if(content.includes('id="person-modal"'))foundModal=true;
  if(content.includes('id="view-person-detail"'))foundTrigger=true;
 }
 assert.ok(foundModal,'Falta el diálogo modal #person-modal');
 assert.ok(foundTrigger,'Falta el botón #view-person-detail');

 const distDir=new URL('../dist/',import.meta.url);
 const distExists=await stat(distDir).then(()=>true).catch(()=>false);
 if(distExists){
  const routes=['index.html','eventos/index.html','sistema-electoral/index.html','legislacion/index.html','calidad/index.html','conocimiento/index.html','fuentes/index.html','sugerencias/index.html'];
  const titles=new Set();
  const descriptions=new Set();
  for(const route of routes){
   const html=await readFile(new URL(route,distDir),'utf8');
   assert.doesNotMatch(html,/<a\b[^>]*\bdownload\b/i,`Enlace download encontrado en dist/${route}`);
   assert.doesNotMatch(html,/href=["'][^"']*\.json(?:\?[^"']*)?["']/i,`Enlace directo .json encontrado en dist/${route}`);
   const h1Matches=html.match(/<h1\b/gi)||[];
   assert.equal(h1Matches.length,1,`Se esperaba exactamente un <h1> en dist/${route}`);
   assert.match(html,/class="skip-link"/,`Falta .skip-link en dist/${route}`);
   const titleMatch=html.match(/<title>([^<]+)<\/title>/i);
   assert.ok(titleMatch&&titleMatch[1].trim(),`Falta <title> en dist/${route}`);
   titles.add(titleMatch[1].trim());
   const descMatch=html.match(/<meta\s+name="description"\s+content="([^"]+)"/i);
   assert.ok(descMatch&&descMatch[1].trim(),`Falta meta description en dist/${route}`);
   descriptions.add(descMatch[1].trim());
  }
  assert.equal(titles.size,routes.length,'Cada ruta debe tener un <title> único');
  assert.equal(descriptions.size,routes.length,'Cada ruta debe tener una meta description única');
 }

 const headerSrc=await readFile(new URL('../src/components/Header.astro',import.meta.url),'utf8');
 assert.match(headerSrc,/const links=\[\['','Asamblea'\],\['eventos\/','Eventos'\],\['sistema-electoral\/','Sistema electoral'\],\['fuentes\/','Fuentes y datos'\],\['sugerencias\/','Sugerencias'\]\];/,'Header.astro debe conservar exactamente los 5 enlaces originales');
 const sourcesSrc=await readFile(new URL('../src/components/Sources.astro',import.meta.url),'utf8');
 assert.match(sourcesSrc,/id="source-links"/);
 assert.doesNotMatch(sourcesSrc,/sources-explore-grid|sources-inventory/);
 assert.match(sourcesSrc,/class="odkn-compat"/);
 assert.match(sourcesSrc,/conocimiento\//);
 assert.match(sourcesSrc,/legislacion\//);
 assert.match(sourcesSrc,/calidad\//);
 const footerSrc=await readFile(new URL('../src/components/Footer.astro',import.meta.url),'utf8');
 assert.match(footerSrc,/Compatible con <a href=\{import\.meta\.env\.BASE_URL\+'conocimiento\/'\}/);
});

test('ruta /conocimiento/ renderiza las 7 secciones ODKN, los 24 conceptos y sus contratos sin enlaces .json',async()=>{
 const {stat}=await import('node:fs/promises');
 const sourcesSrc=await readFile(new URL('../src/components/Sources.astro',import.meta.url),'utf8');
 const footerSrc=await readFile(new URL('../src/components/Footer.astro',import.meta.url),'utf8');
 const indexSrc=await readFile(new URL('../src/pages/index.astro',import.meta.url),'utf8');
 assert.match(sourcesSrc,/conocimiento\//);
 assert.match(footerSrc,/conocimiento\//);
 assert.match(indexSrc,/conocimiento\//);

 const conocimientoHtmlPath=new URL('../dist/conocimiento/index.html',import.meta.url);
 const exists=await stat(conocimientoHtmlPath).then(()=>true).catch(()=>false);
 if(!exists)return;
 const html=await readFile(conocimientoHtmlPath,'utf8');
 const bundle=loadOdknBundle();

 for(const badge of ['OKF v0.3','ODKN v0.4','TLP:CLEAR','CC-BY-4.0','L0 · Sin datos personales','0 desvíos · 11 conceptos perfilados']){
  assert.ok(html.includes(badge),`Falta insignia ODKN "${badge}" en dist/conocimiento/index.html`);
 }
 for(const tab of ['datasets','clasificadores','equivalencias','variables','reglas','computos','bitacora']){
  assert.ok(html.includes(`id="tab-${tab}"`),`Falta pestaña #tab-${tab}`);
  assert.ok(html.includes(`id="panel-${tab}"`),`Falta panel #panel-${tab}`);
 }
 for(const group of [bundle.datasets,bundle.classifications,bundle.crosswalks,bundle.variables,bundle.rules,bundle.computations]){
  for(const concept of group){
   assert.ok(html.includes(`id="${concept.anchorId}"`),`Falta concepto ${concept.id} en dist/conocimiento/index.html`);
  }
 }
 for(const ds of bundle.datasets){
  for(const contract of ds.contracts){
   assert.ok(html.includes(contract.filename),`Falta contrato Plane 0 ${contract.filename}`);
  }
 }
 assert.ok(html.includes('AP-1993')&&html.includes('AP-2025'),'Falta separación AP-1993 vs AP-2025');
 assert.ok(html.includes('verificar_escanos')&&html.includes('auditar_calidad'),'Faltan cómputos Python en dist/conocimiento/index.html');
 assert.ok(html.includes('2026-12-13'),'Falta entrada más reciente de log.md');
 assert.doesNotMatch(html,/<a\b[^>]*\bdownload\b/i);
 assert.doesNotMatch(html,/href=["'][^"']*\.json(?:\?[^"']*)?["']/i);
});

test('conjuntos de calidad, recintos y catálogo legislativo tienen esquemas válidos',async()=>{
 const quality=await load('data/control_calidad.json');
 assert.equal(quality.gestiones.length,11);
 assert.equal(quality.enriquecimientos_portal,310);
 assert.equal(Object.keys(quality.hashes_sha256).length,15);
 for(const hash of Object.values(quality.hashes_sha256))assert.match(hash,/^[a-f0-9]{64}$/);
 assert.ok(quality.snapshot_portal?.snapshot_utc);

 const originCoverage=await load('data/control_calidad_origen.json');
 assert.equal(originCoverage.length,22);
 for(const row of originCoverage){
  assert.ok(row.legislatura&&row.camara);
  assert.equal(row.titulares_registros,row.titulares_esperados);
  assert.equal(row.control_titulares,'OK');
 }

 const originIssues=await load('data/incidencias_origen.json');
 assert.equal(originIssues.length,13);
 for(const issue of originIssues){
  assert.ok(issue.registro_id&&issue.legislatura&&issue.estado_registro);
  assert.ok(safeURL(issue.fuente_url),`URL inválida en incidencia ${issue.registro_id}`);
 }

 const venues=await load('data/recintos.json');
 assert.ok(venues.criterio&&venues.metodo&&venues.alcance);
 assert.equal(venues.variantes.length,3);
 assert.ok(safeURL(venues.referencia_visual)&&safeURL(venues.referencia_senado27));
 assert.ok(venues.fuentes_traslado.length>=2&&venues.fuentes_traslado.every(u=>safeURL(u)));

 const leyes=await load('data/leyes.json');
 assert.equal(leyes.length,1100);
 for(const law of leyes){
  assert.ok(validDate(law.fecha)&&/^\d+$/.test(law.numero)&&law.titulo.trim()&&safeURL(law.url));
 }

 const proyectos=await load('data/proyectos_ley.json');
 assert.equal(proyectos.length,200);
 assert.equal(new Set(proyectos.map(r=>r.numero)).size,proyectos.length);
 for(const bill of proyectos){
  assert.equal(bill.clase,'proyecto');
  assert.match(bill.numero,/^(CD|CS) \d+\/\d{4}–\d{4}$/);
  assert.match(bill.periodo,/^\d{4}–\d{4}$/);
  assert.ok(validDate(bill.fecha)&&bill.titulo.trim()&&safeURL(bill.url));
  assert.doesNotMatch(bill.titulo,/\bC\.?I\.?\s*[:#]?\s*\d{5,}/i);
 }

 const directivas=await load('data/directivas.json');
 assert.equal(directivas.length,114);
 for(const board of directivas){
  assert.ok(['Diputados','Senadores'].includes(board.camara));
  assert.ok(board.periodo&&board.titulo.trim()&&validDate(board.fecha)&&safeURL(board.url));
  if(board.integrantes)assert.ok(Array.isArray(board.integrantes)&&board.integrantes.length>0);
 }

 const comisiones=await load('data/comisiones.json');
 assert.equal(comisiones.length,335);
 for(const row of comisiones){
  assert.ok(['Diputados','Senadores'].includes(row.camara));
  assert.ok(Number.isInteger(row.anio)&&row.comision.trim()&&row.nombre.trim()&&safeURL(row.url));
 }
});

test('loadOdknBundle carga el paquete ODKN v0.4 completo con contratos Plane 0 y sidecars Plane 2',()=>{
 const bundle=loadOdknBundle();
 assert.equal(bundle.root.okfVersion,'0.3');
 assert.equal(bundle.root.license,'CC-BY-4.0');
 assert.equal(bundle.root.xOdkn.tlpCeiling,'TLP:CLEAR');
 assert.equal(bundle.root.xOdkn.typeMap.Classification,'data');
 assert.equal(bundle.root.xOdkn.typeMap.Crosswalk,'data');

 assert.equal(bundle.datasets.length,6);
 assert.equal(bundle.classifications.length,3);
 assert.equal(bundle.crosswalks.length,2);
 assert.equal(bundle.variables.length,6);
 assert.equal(bundle.rules.length,5);
 assert.equal(bundle.computations.length,2);
 assert.equal(bundle.stats.totalConcepts,24);

 assert.equal(bundle.stats.policyCount,6);
 assert.equal(bundle.stats.accessCount,6);
 assert.equal(bundle.stats.driftCount,11);
 assert.equal(bundle.sidecars.driftRun.concepts_checked,11);
 assert.equal(bundle.sidecars.driftRun.drifted_count,0);
 assert.equal(bundle.sidecars.driftRun.error_count,0);
 assert.equal(bundle.stats.allNoPersonalData,true);
 assert.equal(bundle.stats.accessTier,'L0');
 assert.ok(bundle.log.length>=4);
 assert.equal(bundle.log[0].date,'2026-12-13');

 for(const ds of bundle.datasets){
  assert.ok(ds.contracts.length>=1,`Dataset sin contratos Plane 0: ${ds.id}`);
  assert.ok(ds.contracts.every(c=>c.fields.length>0),`Contrato sin campos en ${ds.id}`);
  assert.ok(ds.spatial&&ds.spatial.ref.includes('Q750'),`Dataset sin vínculo Q750: ${ds.id}`);
  assert.equal(ds.policy?.access_tier_hint,'L0');
  assert.equal(ds.policy?.client_guardrails?.has_personal_data,false);
  assert.equal(ds.drift?.status,'ok');
  assert.ok(ds.totalRows>0,`Dataset sin filas perfiladas: ${ds.id}`);
  assert.deepEqual(ds.maturity,{discovery:true,contract:true,lineage:true,semantics:true});
 }

 const fuerzas=bundle.classifications.find(c=>c.slug==='fuerzas_politicas');
 assert.ok(fuerzas?.table);
 assert.equal(fuerzas.table.rowCount,49);
 const ap1993=fuerzas.table.rows.find(r=>r.code==='AP-1993');
 const ap2025=fuerzas.table.rows.find(r=>r.code==='AP-2025');
 assert.ok(ap1993&&ap2025);
 assert.equal(ap1993.valid_from,'1993-06-06');
 assert.equal(ap1993.valid_to,'1997-08-06');
 assert.equal(ap2025.valid_from,'2025-08-17');

 const homologacion=bundle.crosswalks.find(c=>c.slug==='homologacion_siglas_historicas');
 assert.ok(homologacion?.table&&homologacion.table.rowCount===11);
 assert.equal(homologacion.maturity.lineage,true);
 const reforma=bundle.crosswalks.find(c=>c.slug==='reforma_senado_2009');
 assert.ok(reforma?.table&&reforma.table.rowCount===3);

 for(const v of bundle.variables){
  assert.ok(v.binding?.resourceName&&v.binding?.fieldName,`Variable sin enlace a datapackage: ${v.id}`);
  assert.ok(v.conformsTo?.path,`Variable sin dct:conformsTo: ${v.id}`);
 }
 for(const comp of bundle.computations){
  assert.equal(comp.runtime,'python');
  assert.ok(comp.codeBlock?.code.includes('def '),`Cómputo sin bloque Python: ${comp.id}`);
 }
});

test('renderSafeMarkdown escapa HTML crudo y parseCsv respeta comillas con comas',()=>{
 const {html}=renderSafeMarkdown('# Título\n\nTexto con <script>alert(1)</script> y [malicioso](javascript:alert(2)).');
 assert.doesNotMatch(html,/<script>/i);
 assert.match(html,/&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
 assert.doesNotMatch(html,/javascript:/i);
 const parsed=parseCsv('a,b\n1,"dos, con ""comillas"""\n');
 assert.equal(parsed.rowCount,1);
 assert.equal(parsed.rows[0].b,'dos, con "comillas"');
});



