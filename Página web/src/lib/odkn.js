import {existsSync,readdirSync,readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {safeURL} from './model.js';

function findDefaultBundleRoot(){
 const candidates=[
  path.resolve(process.cwd(),'../knowledge'),
  path.resolve(process.cwd(),'knowledge'),
  path.resolve(fileURLToPath(new URL('../../../knowledge/',import.meta.url))),
  path.resolve(fileURLToPath(new URL('../../../../knowledge/',import.meta.url)))
 ];
 for(const candidate of candidates){
  if(existsSync(path.join(candidate,'index.md')))return candidate;
 }
 return candidates[0];
}

const SECTION_TAB_MAP={
 datasets:'datasets',
 classifications:'clasificadores',
 crosswalks:'equivalencias',
 variables:'variables',
 rules:'reglas',
 computations:'computos'
};

export function escapeHtml(value){
 return String(value??'')
  .replace(/&/g,'&amp;')
  .replace(/</g,'&lt;')
  .replace(/>/g,'&gt;')
  .replace(/"/g,'&quot;')
  .replace(/'/g,'&#39;');
}

function stripYamlComment(line){
 let inSingle=false;
 let inDouble=false;
 for(let i=0;i<line.length;i++){
  const ch=line[i];
  if(ch==="'"&&!inDouble)inSingle=!inSingle;
  else if(ch==='"'&&!inSingle&&(i===0||line[i-1]!=='\\'))inDouble=!inDouble;
  else if(ch==='#'&&!inSingle&&!inDouble&&(i===0||/\s/.test(line[i-1]))){
   return line.slice(0,i).trimEnd();
  }
 }
 return line.trimEnd();
}

function parseYamlScalar(raw){
 const s=raw.trim();
 if(!s)return '';
 if(s.startsWith('"')&&s.endsWith('"')){
  try{return JSON.parse(s);}catch{return s.slice(1,-1);}
 }
 if(s.startsWith("'")&&s.endsWith("'")){
  return s.slice(1,-1).replace(/''/g,"'");
 }
 if(s==='true')return true;
 if(s==='false')return false;
 if(s==='null'||s==='~')return null;
 if(/^-?\d+$/.test(s))return Number.parseInt(s,10);
 if(/^-?\d+\.\d+$/.test(s))return Number.parseFloat(s);
 return s;
}

function splitKeyValue(line){
 const idx=line.indexOf(':');
 if(idx===-1)return null;
 return [line.slice(0,idx).trim(),line.slice(idx+1).trim()];
}

export function parseSimpleYaml(text){
 const lines=[];
 for(const raw of String(text||'').replace(/\r\n/g,'\n').split('\n')){
  const cleaned=stripYamlComment(raw);
  if(cleaned.trim()){
   const indent=cleaned.length-cleaned.trimStart().length;
   lines.push({indent,content:cleaned.trimStart()});
  }
 }
 if(!lines.length)return {};

 function parseBlock(startIdx){
  if(startIdx>=lines.length)return [{},startIdx];
  const {indent,content}=lines[startIdx];
  if(content.startsWith('- '))return parseList(startIdx,indent);
  return parseDict(startIdx,indent);
 }

 function parseList(startIdx,listIndent){
  const items=[];
  let idx=startIdx;
  while(idx<lines.length){
   const {indent,content}=lines[idx];
   if(indent<listIndent||!content.startsWith('- '))break;
   if(indent>listIndent)throw new Error(`Indentación inesperada en lista YAML: ${content}`);
   const rest=content.slice(2).trim();
   idx++;
   if(!rest){
    const [val,nextIdx]=parseBlock(idx);
    items.push(val);
    idx=nextIdx;
   }else if(rest.includes(':')&&!rest.startsWith('"')&&!rest.startsWith("'")){
    const pair=splitKeyValue(rest);
    const item={};
    if(pair){
     const [key,valStr]=pair;
     if(valStr)item[key]=parseYamlScalar(valStr);
     else if(idx<lines.length&&lines[idx].indent>listIndent){
      const [val,nextIdx]=parseBlock(idx);
      item[key]=val;
      idx=nextIdx;
     }else item[key]=null;
    }
    while(idx<lines.length&&lines[idx].indent>listIndent){
     const sub=lines[idx];
     if(sub.content.startsWith('- '))break;
     const subPair=splitKeyValue(sub.content);
     if(!subPair)throw new Error(`Línea YAML inválida en item de lista: ${sub.content}`);
     idx++;
     const [sk,sv]=subPair;
     if(sv)item[sk]=parseYamlScalar(sv);
     else if(idx<lines.length&&lines[idx].indent>sub.indent){
      const [val,nextIdx]=parseBlock(idx);
      item[sk]=val;
      idx=nextIdx;
     }else item[sk]=null;
    }
    items.push(item);
   }else{
    items.push(parseYamlScalar(rest));
   }
  }
  return [items,idx];
 }

 function parseDict(startIdx,dictIndent){
  const mapping={};
  let idx=startIdx;
  while(idx<lines.length){
   const {indent,content}=lines[idx];
   if(indent<dictIndent)break;
   if(indent>dictIndent)throw new Error(`Indentación inesperada en objeto YAML: ${content}`);
   if(content.startsWith('- '))break;
   const pair=splitKeyValue(content);
   if(!pair)throw new Error(`Línea YAML inválida (sin ':'): ${content}`);
   const [key,valStr]=pair;
   idx++;
   if(valStr)mapping[key]=parseYamlScalar(valStr);
   else if(idx<lines.length&&lines[idx].indent>dictIndent){
    const [val,nextIdx]=parseBlock(idx);
    mapping[key]=val;
    idx=nextIdx;
   }else mapping[key]=null;
  }
  return [mapping,idx];
 }

 const [result]=parseDict(0,lines[0].indent);
 return result;
}

export function splitFrontmatter(text){
 const normalized=String(text||'').replace(/\r\n/g,'\n');
 if(!normalized.startsWith('---\n'))return {frontmatter:null,body:normalized};
 const endIdx=normalized.indexOf('\n---\n',4);
 if(endIdx!==-1){
  return {
   frontmatter:parseSimpleYaml(normalized.slice(4,endIdx)),
   body:normalized.slice(endIdx+5)
  };
 }
 if(normalized.endsWith('\n---')){
  return {
   frontmatter:parseSimpleYaml(normalized.slice(4,normalized.length-4)),
   body:''
  };
 }
 throw new Error("Frontmatter YAML sin cierre '---'");
}

export function parseCsv(text){
 const input=String(text||'').replace(/\r\n/g,'\n');
 const records=[];
 let row=[];
 let field='';
 let inQuotes=false;
 for(let i=0;i<input.length;i++){
  const ch=input[i];
  if(inQuotes){
   if(ch==='"'){
    if(input[i+1]==='"'){field+='"';i++;}
    else inQuotes=false;
   }else{
    field+=ch;
   }
  }else if(ch==='"'){
   inQuotes=true;
  }else if(ch===','){
   row.push(field);
   field='';
  }else if(ch==='\n'){
   row.push(field);
   records.push(row);
   row=[];
   field='';
  }else{
   field+=ch;
  }
 }
 if(field.length>0||row.length>0){
  row.push(field);
  records.push(row);
 }
 const nonEmpty=records.filter(r=>r.some(cell=>cell!==''));
 if(!nonEmpty.length)return {headers:[],rows:[],rowCount:0};
 const headers=nonEmpty[0].map(h=>h.trim());
 const rows=nonEmpty.slice(1).map(cells=>{
  const obj={};
  headers.forEach((header,idx)=>{obj[header]=(cells[idx]??'').trim();});
  return obj;
 });
 return {headers,rows,rowCount:rows.length};
}

function conceptAnchorId(conceptId){
 return `concept-${String(conceptId||'').replace(/[^a-z0-9_-]+/gi,'-')}`;
}

function resolveConceptLink(href,currentRelDir){
 if(!href)return null;
 const raw=href.trim();
 if(/^https?:\/\//i.test(raw)){
  const safe=safeURL(raw);
  if(!safe||/\.json(?:\?|#|$)/i.test(safe))return null;
  return {kind:'external',href:safe};
 }
 if(raw.startsWith('#'))return {kind:'hash',href:raw};
 const clean=raw.split('#')[0];
 if(!clean.endsWith('.md'))return null;
 const resolved=path.posix.normalize(clean.startsWith('/')?clean.slice(1):path.posix.join(currentRelDir||'',clean));
 if(resolved.startsWith('..'))return null;
 if(resolved==='log.md'){
  return {kind:'internal',tab:'bitacora',target:'panel-bitacora',href:'?seccion=bitacora'};
 }
 const match=resolved.match(/^(datasets|classifications|crosswalks|variables|rules|computations)\/([a-z0-9._-]+)\.md$/);
 if(!match)return null;
 const [,section,slug]=match;
 if(slug==='index')return {kind:'internal',tab:SECTION_TAB_MAP[section],target:`panel-${SECTION_TAB_MAP[section]}`,href:`?seccion=${SECTION_TAB_MAP[section]}`};
 const conceptId=`${section}/${slug}`;
 const tab=SECTION_TAB_MAP[section];
 const anchor=conceptAnchorId(conceptId);
 return {kind:'internal',tab,target:anchor,href:`?seccion=${tab}#${anchor}`};
}

function formatInlineMarkdown(rawText,{currentRelDir='',footnotes=new Map(),sourcesById=new Map()}={}){
 const codeTokens=[];
 const withPlaceholders=String(rawText||'').replace(/`([^`]+)`/g,(_,code)=>{
  const idx=codeTokens.push(`<code>${escapeHtml(code)}</code>`)-1;
  return `\u0000CODE${idx}\u0000`;
 });
 let html=escapeHtml(withPlaceholders);

 // Links [label](target)
 html=html.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;[^&]*&quot;)?\)/g,(_,label,target)=>{
  const unescapedTarget=target.replace(/&amp;/g,'&');
  const resolved=resolveConceptLink(unescapedTarget,currentRelDir);
  if(!resolved)return label;
  if(resolved.kind==='external'){
   return `<a href="${escapeHtml(resolved.href)}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
  }
  if(resolved.kind==='internal'){
   return `<a href="${escapeHtml(resolved.href)}" data-odkn-jump="${escapeHtml(resolved.tab)}" data-odkn-target="${escapeHtml(resolved.target)}">${label}</a>`;
  }
  return `<a href="${escapeHtml(resolved.href)}">${label}</a>`;
 });

 // Footnote citations [^id]
 html=html.replace(/\[\^([A-Za-z0-9_-]+)\]/g,(_,id)=>{
  const src=sourcesById.get(id);
  const note=footnotes.get(id);
  const titleText=note?.text||src?.title||id;
  return `<sup class="odkn-cite" title="${escapeHtml(titleText)}">[${escapeHtml(id)}]</sup>`;
 });

 // Bold and italic
 html=html.replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
 html=html.replace(/(^|[\s(>¿¡«(])\*([^*\n]+)\*(?=$|[\s.,;:!?»)\]<])/g,'$1<em>$2</em>');

 // Restore inline code spans
 html=html.replace(/\u0000CODE(\d+)\u0000/g,(_,idx)=>codeTokens[Number(idx)]||'');
 return html;
}

function parseTableRow(line){
 const trimmed=line.trim().replace(/^\|/,'').replace(/\|$/,'');
 return trimmed.split('|').map(cell=>cell.trim());
}

function isTableSeparator(line){
 return /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(line.trim());
}

export function renderSafeMarkdown(markdown,{currentRelDir='',sources=[],stripFirstH1=true}={}){
 const lines=String(markdown||'').replace(/\r\n/g,'\n').split('\n');
 const sourcesById=new Map((sources||[]).filter(s=>s?.id).map(s=>[String(s.id),s]));
 const footnoteRaw=new Map();
 const contentLines=[];

 for(const line of lines){
  const fnMatch=line.match(/^\[\^([A-Za-z0-9_-]+)\]:\s*(.+)$/);
  if(fnMatch){
   footnoteRaw.set(fnMatch[1],{id:fnMatch[1],text:fnMatch[2].trim()});
  }else{
   contentLines.push(line);
  }
 }

 const footnotes=[];
 for(const [id,entry] of footnoteRaw){
  const src=sourcesById.get(id)||null;
  const externalUrl=src&&typeof src.resource==='string'&&/^https?:\/\//i.test(src.resource)?safeURL(src.resource):'';
  footnotes.push({
   id,
   text:entry.text,
   html:formatInlineMarkdown(entry.text,{currentRelDir,footnotes:footnoteRaw,sourcesById}),
   sourceTitle:src?.title||'',
   sourceUrl:externalUrl&&!/\.json(?:\?|#|$)/i.test(externalUrl)?externalUrl:''
  });
 }

 const htmlParts=[];
 let i=0;
 let skippedFirstH1=false;

 while(i<contentLines.length){
  const line=contentLines[i];
  const trimmed=line.trim();

  if(!trimmed){i++;continue;}

  // Fenced code block
  const fenceMatch=trimmed.match(/^```([a-zA-Z0-9_-]*)$/);
  if(fenceMatch){
   const lang=fenceMatch[1]||'text';
   const codeLines=[];
   i++;
   while(i<contentLines.length&&!contentLines[i].trim().startsWith('```')){
    codeLines.push(contentLines[i]);
    i++;
   }
   if(i<contentLines.length)i++;
   htmlParts.push(`<pre class="odkn-code-block" data-lang="${escapeHtml(lang)}"><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
   continue;
  }

  // Headings (shift levels so page keeps a single <h1>)
  const headingMatch=trimmed.match(/^(#{1,4})\s+(.+)$/);
  if(headingMatch){
   const level=headingMatch[1].length;
   const text=headingMatch[2].trim();
   i++;
   if(level===1&&stripFirstH1&&!skippedFirstH1){
    skippedFirstH1=true;
    continue;
   }
   const tag=level<=2?'h4':'h5';
   htmlParts.push(`<${tag}>${formatInlineMarkdown(text,{currentRelDir,footnotes:footnoteRaw,sourcesById})}</${tag}>`);
   continue;
  }

  // Markdown pipe table
  if(trimmed.includes('|')&&i+1<contentLines.length&&isTableSeparator(contentLines[i+1])){
   const headers=parseTableRow(trimmed);
   const alignments=parseTableRow(contentLines[i+1]).map(sep=>sep.endsWith(':')&&!sep.startsWith(':')?'num-cell':'');
   i+=2;
   const bodyRows=[];
   while(i<contentLines.length&&contentLines[i].trim().includes('|')&&contentLines[i].trim().startsWith('|')){
    bodyRows.push(parseTableRow(contentLines[i]));
    i++;
   }
   const thead=`<thead><tr>${headers.map((h,colIdx)=>`<th scope="col"${alignments[colIdx]?` class="${alignments[colIdx]}"`:''}>${formatInlineMarkdown(h,{currentRelDir,footnotes:footnoteRaw,sourcesById})}</th>`).join('')}</tr></thead>`;
   const tbody=`<tbody>${bodyRows.map(cells=>`<tr>${cells.map((cell,colIdx)=>{
    const content=formatInlineMarkdown(cell,{currentRelDir,footnotes:footnoteRaw,sourcesById});
    const cls=alignments[colIdx]?` class="${alignments[colIdx]}"`:'';
    return colIdx===0?`<th scope="row"${cls}>${content}</th>`:`<td${cls}>${content}</td>`;
   }).join('')}</tr>`).join('')}</tbody>`;
   htmlParts.push(`<div class="context-table-wrap odkn-md-table-wrap" tabindex="0" role="region" aria-label="Tabla documental"><table class="atlas-table modal-table">${thead}${tbody}</table></div>`);
   continue;
  }

  // Unordered list
  if(/^[-*]\s+/.test(trimmed)){
   const items=[];
   while(i<contentLines.length&&/^[-*]\s+/.test(contentLines[i].trim())){
    items.push(contentLines[i].trim().replace(/^[-*]\s+/,''));
    i++;
   }
   htmlParts.push(`<ul>${items.map(it=>`<li>${formatInlineMarkdown(it,{currentRelDir,footnotes:footnoteRaw,sourcesById})}</li>`).join('')}</ul>`);
   continue;
  }

  // Ordered list
  if(/^\d+\.\s+/.test(trimmed)){
   const items=[];
   while(i<contentLines.length&&/^\d+\.\s+/.test(contentLines[i].trim())){
    items.push(contentLines[i].trim().replace(/^\d+\.\s+/,''));
    i++;
   }
   htmlParts.push(`<ol>${items.map(it=>`<li>${formatInlineMarkdown(it,{currentRelDir,footnotes:footnoteRaw,sourcesById})}</li>`).join('')}</ol>`);
   continue;
  }

  // Paragraph
  const paraLines=[];
  while(
   i<contentLines.length&&
   contentLines[i].trim()&&
   !/^```/.test(contentLines[i].trim())&&
   !/^#{1,4}\s+/.test(contentLines[i].trim())&&
   !/^[-*]\s+/.test(contentLines[i].trim())&&
   !/^\d+\.\s+/.test(contentLines[i].trim())&&
   !(contentLines[i].trim().includes('|')&&i+1<contentLines.length&&isTableSeparator(contentLines[i+1]))
  ){
   paraLines.push(contentLines[i].trim());
   i++;
  }
  if(paraLines.length){
   htmlParts.push(`<p>${formatInlineMarkdown(paraLines.join(' '),{currentRelDir,footnotes:footnoteRaw,sourcesById})}</p>`);
  }
 }

 return {html:htmlParts.join('\n'),footnotes};
}

export function parseLogMarkdown(text){
 const lines=String(text||'').replace(/\r\n/g,'\n').split('\n');
 const entries=[];
 let current=null;
 for(const raw of lines){
  const trimmed=raw.trim();
  const dateMatch=trimmed.match(/^##\s+(\d{4}-\d{2}-\d{2})$/);
  if(dateMatch){
   current={date:dateMatch[1],items:[]};
   entries.push(current);
   continue;
  }
  if(current&&/^[-*]\s+/.test(trimmed)){
   const itemText=trimmed.replace(/^[-*]\s+/,'');
   current.items.push({
    raw:itemText,
    html:formatInlineMarkdown(itemText,{currentRelDir:''})
   });
  }
 }
 return entries;
}

function readJsonSafe(filePath){
 if(!existsSync(filePath))return null;
 return JSON.parse(readFileSync(filePath,'utf8'));
}

function resolveInsideBundle(bundleRoot,relPath){
 if(!relPath||typeof relPath!=='string')return null;
 const clean=relPath.replace(/^\/+/,'');
 const resolved=path.resolve(bundleRoot,clean);
 const rootResolved=path.resolve(bundleRoot);
 if(!resolved.startsWith(rootResolved+path.sep)&&resolved!==rootResolved)return null;
 return resolved;
}

function loadJsonSidecarDir(dirPath,suffix){
 const map={};
 if(!existsSync(dirPath))return map;
 function walk(current){
  for(const entry of readdirSync(current,{withFileTypes:true})){
   const full=path.join(current,entry.name);
   if(entry.isDirectory())walk(full);
   else if(entry.name.endsWith(suffix)&&entry.name!=='_run.json'){
    const parsed=readJsonSafe(full);
    if(parsed?.concept_id)map[parsed.concept_id]=parsed;
   }
  }
 }
 walk(dirPath);
 return map;
}

export function computeMaturity(concept){
 const xOdkn=concept.xOdkn||{};
 const hasResource=typeof concept.resource==='string'&&concept.resource.trim().length>0;
 const hasMetadata=Array.isArray(xOdkn.metadata)&&xOdkn.metadata.length>0;
 const hasDistributions=Array.isArray(xOdkn.distributions)&&xOdkn.distributions.length>0;
 const hasContracts=Array.isArray(concept.contracts)&&concept.contracts.length>0;
 const isAttestedComputation=concept.type==='Attested Computation'&&Boolean(concept.runtime)&&Boolean(concept.attester)&&Boolean(concept.codeBlock?.code);
 const hasLineage=(Array.isArray(xOdkn.lineage)&&xOdkn.lineage.length>0)||
  (Array.isArray(concept.sources)&&concept.sources.some(s=>typeof s?.resource==='string'&&s.resource.trim().length>0));
 const hasSemantics=(Array.isArray(xOdkn.relations)&&xOdkn.relations.length>0)||
  (xOdkn.labels&&typeof xOdkn.labels==='object'&&Object.keys(xOdkn.labels).length>0);

 return {
  discovery:Boolean(hasResource||hasMetadata||hasDistributions),
  contract:Boolean(hasContracts||isAttestedComputation),
  lineage:Boolean(hasLineage),
  semantics:Boolean(hasSemantics)
 };
}

function normalizeSources(rawSources,currentRelDir){
 if(!Array.isArray(rawSources))return [];
 return rawSources.map(src=>{
  const resource=String(src?.resource||'');
  const isExternal=/^https?:\/\//i.test(resource);
  const safeHref=isExternal?safeURL(resource):'';
  const internalLink=!isExternal&&resource.endsWith('.md')?resolveConceptLink(resource,currentRelDir):null;
  return {
   id:String(src?.id||''),
   title:String(src?.title||src?.id||''),
   resource,
   isExternal:Boolean(safeHref&&!/\.json(?:\?|#|$)/i.test(safeHref)),
   href:safeHref&&!/\.json(?:\?|#|$)/i.test(safeHref)?safeHref:'',
   internalJump:internalLink?.kind==='internal'?internalLink:null
  };
 });
}

function parseVariableBinding(resource){
 if(typeof resource!=='string')return null;
 const [packagePath,fragment]=resource.split('#');
 if(!fragment)return {packagePath,resourceName:'',fieldName:''};
 const [resourceName='',fieldName='']=fragment.split('/');
 return {packagePath,resourceName,fieldName};
}

function loadSectionConcepts(bundleRoot,section,sidecars){
 const dirPath=path.join(bundleRoot,section);
 if(!existsSync(dirPath))return [];
 const files=readdirSync(dirPath)
  .filter(name=>name.endsWith('.md')&&name!=='index.md')
  .sort((a,b)=>a.localeCompare(b,'en'));

 return files.map(filename=>{
  const slug=filename.slice(0,-3);
  const id=`${section}/${slug}`;
  const fullPath=path.join(dirPath,filename);
  const raw=readFileSync(fullPath,'utf8');
  const {frontmatter,body}=splitFrontmatter(raw);
  const fm=frontmatter||{};
  const xOdkn=fm['x-odkn']||{};
  const sources=normalizeSources(fm.sources,section);

  // Load Plane 0 Frictionless Table Schemas
  const contracts=[];
  for(const contractRef of Array.isArray(xOdkn.contracts)?xOdkn.contracts:[]){
   const schemaPath=resolveInsideBundle(bundleRoot,contractRef.path);
   const schema=schemaPath?readJsonSafe(schemaPath):null;
   contracts.push({
    path:String(contractRef.path||''),
    filename:path.posix.basename(String(contractRef.path||'')),
    sha256:String(contractRef.sha256||''),
    standard:String(contractRef.standard||'tableschema/2.0'),
    fields:Array.isArray(schema?.fields)?schema.fields.map(f=>({
     name:String(f.name||''),
     type:String(f.type||'string'),
     description:String(f.description||''),
     format:String(f.format||''),
     constraints:f.constraints||{}
    })):[]
   });
  }

  // Plane 2 sidecars
  const policy=sidecars.policies[id]||null;
  const access=sidecars.access[id]||null;
  const drift=sidecars.drifts[id]||null;
  const driftDistMap=new Map((drift?.distributions||[]).map(d=>[`/${String(d.target_ref||'').replace(/^\/+/,'')}`,d]));

  const distributions=(Array.isArray(xOdkn.distributions)?xOdkn.distributions:[]).map(dist=>{
   const distPath=String(dist.path||'');
   const profiled=driftDistMap.get(distPath)||null;
   return {
    path:distPath,
    filename:path.posix.basename(distPath),
    sha256:String(dist.sha256||''),
    mediaType:String(dist.media_type||'text/csv'),
    rowCount:profiled?.observed_profile?.row_count??null,
    byteSize:profiled?.observed_profile?.byte_size??null,
    profiledAt:profiled?.observed_profile?.profiled_at??null
   };
  });

  const totalRows=distributions.reduce((acc,d)=>acc+(typeof d.rowCount==='number'?d.rowCount:0),0);
  const totalBytes=distributions.reduce((acc,d)=>acc+(typeof d.byteSize==='number'?d.byteSize:0),0);

  // Load CSV table for classifications & crosswalks
  let table=null;
  if((section==='classifications'||section==='crosswalks')&&distributions.length>0){
   const csvPath=resolveInsideBundle(bundleRoot,distributions[0].path);
   if(csvPath&&existsSync(csvPath)){
    table=parseCsv(readFileSync(csvPath,'utf8'));
   }
  }

  // Extract computation code block separately for Attested Computation cards
  let codeBlock=null;
  let proseBody=body;
  if(fm.type==='Attested Computation'&&body.includes('# Computation')){
   const [beforeComp,afterComp]=body.split('# Computation');
   const fenceMatch=afterComp.match(/```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/);
   if(fenceMatch){
    codeBlock={language:fenceMatch[1]||fm.runtime||'python',code:fenceMatch[2].trimEnd()};
   }
   // Keep footnote definitions from afterComp attached to proseBody so footnotes still render
   const trailingFootnotes=(afterComp.match(/^\[\^[A-Za-z0-9_-]+\]:.+$/gm)||[]).join('\n');
   proseBody=`${beforeComp.trim()}\n\n${trailingFootnotes}`.trim();
  }

  const rendered=renderSafeMarkdown(proseBody,{
   currentRelDir:section,
   sources:fm.sources||[],
   stripFirstH1:true
  });

  const relations=(Array.isArray(xOdkn.relations)?xOdkn.relations:[]).map(rel=>{
   const ref=rel.ref?safeURL(String(rel.ref)):'';
   const relPath=rel.path?String(rel.path):'';
   const jump=relPath?resolveConceptLink(relPath,section):null;
   return {
    predicate:String(rel.predicate||''),
    ref,
    path:relPath,
    jump:jump?.kind==='internal'?jump:null,
    label:ref.includes('Q750')?'Estado Plurinacional de Bolivia (Wikidata Q750)':(relPath||ref)
   };
  });

  const lineage=(Array.isArray(xOdkn.lineage)?xOdkn.lineage:[]).map(lin=>{
   const linPath=String(lin.path||'');
   const jump=linPath?resolveConceptLink(linPath,section):null;
   return {
    relation:String(lin.relation||'prov:used'),
    path:linPath,
    title:String(lin.title||linPath),
    jump:jump?.kind==='internal'?jump:null
   };
  });

  const concept={
   id,
   slug,
   section,
   anchorId:conceptAnchorId(id),
   type:String(fm.type||''),
   title:String(fm.title||slug),
   description:String(fm.description||''),
   resource:typeof fm.resource==='string'?fm.resource:'',
   tags:Array.isArray(fm.tags)?fm.tags.map(String):[],
   sources,
   generated:fm.generated||null,
   runtime:fm.runtime?String(fm.runtime):'',
   attester:fm.attester||null,
   parameters:Array.isArray(fm.parameters)?fm.parameters:[],
   xOdkn,
   coverage:xOdkn.coverage?.temporal||null,
   spatial:relations.find(r=>r.predicate==='dct:spatial')||null,
   conformsTo:relations.find(r=>r.predicate==='dct:conformsTo')||null,
   relations,
   lineage,
   binding:section==='variables'?parseVariableBinding(fm.resource):null,
   contracts,
   distributions,
   table,
   policy,
   access,
   drift,
   totalRows,
   totalBytes,
   codeBlock,
   bodyMarkdown:body,
   bodyHtml:rendered.html,
   footnotes:rendered.footnotes
  };

  concept.maturity=computeMaturity(concept);
  return concept;
 });
}

export function loadOdknBundle(bundleRoot=findDefaultBundleRoot()){
 const rootDir=path.resolve(bundleRoot);
 const rootIndexPath=path.join(rootDir,'index.md');
 const rootRaw=readFileSync(rootIndexPath,'utf8');
 const {frontmatter:rootFm,body:rootBody}=splitFrontmatter(rootRaw);
 const rootRendered=renderSafeMarkdown(rootBody,{currentRelDir:'',stripFirstH1:true});

 const logPath=path.join(rootDir,'log.md');
 const log=existsSync(logPath)?parseLogMarkdown(readFileSync(logPath,'utf8')):[];

 const odknDir=path.join(rootDir,'.odkn');
 const driftRun=readJsonSafe(path.join(odknDir,'drift','_run.json'));
 const policies=loadJsonSidecarDir(path.join(odknDir,'policy'),'.policy.json');
 const access=loadJsonSidecarDir(path.join(odknDir,'access'),'.access.json');
 const drifts=loadJsonSidecarDir(path.join(odknDir,'drift'),'.json');
 const sidecars={driftRun,policies,access,drifts};

 const datasets=loadSectionConcepts(rootDir,'datasets',sidecars);
 const classifications=loadSectionConcepts(rootDir,'classifications',sidecars);
 const crosswalks=loadSectionConcepts(rootDir,'crosswalks',sidecars);
 const variables=loadSectionConcepts(rootDir,'variables',sidecars);
 const rules=loadSectionConcepts(rootDir,'rules',sidecars);
 const computations=loadSectionConcepts(rootDir,'computations',sidecars);

 const policyList=Object.values(policies);
 const allNoPersonalData=policyList.length>0&&policyList.every(p=>p.client_guardrails?.has_personal_data===false);
 const accessTiers=[...new Set(policyList.map(p=>p.access_tier_hint).filter(Boolean))];

 const rootXOdkn=rootFm?.['x-odkn']||{};
 const stats={
  datasetsCount:datasets.length,
  classificationsCount:classifications.length,
  crosswalksCount:crosswalks.length,
  variablesCount:variables.length,
  rulesCount:rules.length,
  computationsCount:computations.length,
  totalConcepts:datasets.length+classifications.length+crosswalks.length+variables.length+rules.length+computations.length,
  profiledConcepts:driftRun?.concepts_checked??Object.keys(drifts).length,
  driftedCount:driftRun?.drifted_count??0,
  errorCount:driftRun?.error_count??0,
  totalRows:[...datasets,...classifications,...crosswalks].reduce((sum,c)=>sum+c.totalRows,0),
  policyCount:policyList.length,
  accessCount:Object.keys(access).length,
  driftCount:Object.keys(drifts).length,
  logEntriesCount:log.length,
  allNoPersonalData,
  accessTier:accessTiers[0]||'L0',
  tlpCeiling:String(rootXOdkn.tlp_ceiling||'TLP:CLEAR')
 };

 return {
  root:{
   okfVersion:String(rootFm?.okf_version||'0.3'),
   odknVersion:'0.4',
   title:String(rootFm?.title||''),
   description:String(rootFm?.description||''),
   license:String(rootFm?.license||'CC-BY-4.0'),
   xOdkn:{
    baseUri:String(rootXOdkn.base_uri||''),
    tlpCeiling:String(rootXOdkn.tlp_ceiling||'TLP:CLEAR'),
    prefixes:rootXOdkn.prefixes||{},
    typeMap:rootXOdkn.type_map||{}
   },
   bodyHtml:rootRendered.html
  },
  datasets,
  classifications,
  crosswalks,
  variables,
  rules,
  computations,
  log,
  sidecars,
  stats
 };
}
