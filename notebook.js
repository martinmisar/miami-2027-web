'use strict';

// Each shared entry is a private GitHub issue. Its visible body is also the agent brief.
const notebookRepo = 'martinmisar/miami-duben-2027';
const github = 'https://github.com/'+notebookRepo;
const issuesApi = 'https://api.github.com/repos/'+notebookRepo+'/issues';
const types = {note:'Poznámka', task:'Úkol pro AI', change:'Změna programu'};
const draftKey = 'miami-notebook-drafts-v1';
const knownDays=new Map([...stops,...variants.flatMap(v=>variantDays(v,v.start,v.max))].map(stop=>[stop[0],stop]));
let drafts = [];
let shared = [];
let loaded = false;
let token = '';
let editing = null;
let busy = false;
const entryForm = $('entryForm');
const issueQuery = github+'/issues?q='+encodeURIComponent('is:issue in:title "[Miami]"');
$('sharedBook').href = issueQuery;
$('tokenLink').href = 'https://github.com/settings/personal-access-tokens/new?name=Miami+zapisnik&target_name=martinmisar&issues=write';
$('accessHelp').textContent = 'Zápisy můžete číst a přidávat také přímo na soukromém GitHubu pod pozvaným účtem. Pro načtení do této stránky použijte token s přístupem k miami-duben-2027 a oprávněním Issues pro čtení, případně zápis.';
try {
  const saved = JSON.parse(localStorage.getItem(draftKey));
  if (Array.isArray(saved)) drafts = saved.filter(validEntry);
} catch { /* Start with an empty notebook when storage is unavailable. */ }
function validEntry(entry) {
  return entry && typeof entry.id==='string' && /^[a-zA-Z0-9-]{1,80}$/.test(entry.id) &&
    Object.hasOwn(types,entry.kind) && typeof entry.text==='string' && entry.text.trim() &&
    (entry.day==='trip' || knownDays.has(entry.day)) &&
    (entry.kind!=='change' || entry.day!=='trip');
}
function persistDrafts() {
  try { localStorage.setItem(draftKey,JSON.stringify(drafts)); return true; }
  catch { statusBook('Úložiště prohlížeče je plné nebo nedostupné. Před zavřením stáhněte podklady pro AI.'); return false; }
}
function statusBook(message) { $('bookStatus').textContent=message; }
function formatTarget(id) {
  if(id==='trip') return 'Celá cesta';
  const position=selectedStops().findIndex(s=>s[0]===id);
  const title=knownDays.get(id)?.[3] || id;
  return position<0 ? title+' · mimo hlavní plán' : shortDate(at(position))+' · '+title;
}
function orderedEntries() {
  return [...drafts.slice().reverse(),...shared];
}
function programFor(day) {
  return orderedEntries().find(entry=>entry.day===day && entry.kind==='change' && entry.state!=='closed');
}
function applyNotebook() {
  const current=new Map(selectedStops().map(stop=>[stop[0],stop]));
  document.querySelectorAll('.day[data-day]').forEach(row=>{
    const stop=current.get(row.dataset.day);
    const change=programFor(stop[0]);
    const p=row.querySelector('.daybody > p');
    p.textContent=change ? change.text : stop[4].replace('{airport}',plan.airport);
    p.classList.toggle('changed-program',!!change);
  });
}
function openNotebookEntry(day='trip',initial='',existing=null) {
  editing=existing?.id || null;
  entryForm.elements.kind.value=existing?.kind || 'note';
  const select=entryForm.elements.day;
  select.replaceChildren(new Option('Celá cesta','trip'));
  const available=activeVariant()?selectedStops():stops;
  for(const stop of available) select.add(new Option(formatTarget(stop[0]),stop[0]));
  if(existing && existing.day!=='trip' && !available.some(s=>s[0]===existing.day))select.add(new Option(formatTarget(existing.day),existing.day));
  select.value=existing?.day || day;
  entryForm.elements.text.value=existing?.text ?? initial;
  updateHelp();
  $('entryDialog').showModal();
}
function updateHelp() {
  const isChange=entryForm.elements.kind.value==='change';
  entryForm.elements.day.options[0].disabled=isChange;
  if(isChange && entryForm.elements.day.value==='trip') entryForm.elements.day.value=selectedStops()[0][0];
  $('entryHelp').textContent=isChange ? 'Napište nový program celého dne. Jeho nejnovější otevřená změna se zobrazí v itineráři.' :
    'Po uložení konceptu jej můžete sdílet s pozvanými účastníky.';
}
entryForm.elements.kind.onchange=updateHelp;
$('newEntry').onclick=()=>openNotebookEntry();
$('closeEntry').onclick=()=>$('entryDialog').close();
entryForm.onsubmit=event=>{
  event.preventDefault();
  const text=entryForm.elements.text.value.trim();
  if(!text){entryForm.elements.text.focus();return;}
  const day=entryForm.elements.day.value;
  const context=formatTarget(day)+' | '+plan.start+' | '+plan.nights+' nocí | PRG–'+plan.airport;
  const entry={id:editing || crypto.randomUUID(),kind:entryForm.elements.kind.value,day,context,text,updated:new Date().toISOString()};
  drafts=drafts.filter(old=>old.id!==entry.id);
  drafts.push(entry);
  $('entryDialog').close();
  statusBook('Koncept je uložený v tomto zařízení. Pro ostatní ho zpřístupníte tlačítkem Sdílet.');
  persistDrafts();drawNotebook();
};
function issueData(entry) {
  const title='[Miami] '+types[entry.kind]+' · '+(entry.day==='trip'?'Celá cesta':knownDays.get(entry.day)[3]);
  const marker='<!-- miami-v1 '+entry.id+' '+entry.kind+' '+entry.day+' -->';
  const body=marker+'\n'+entry.context+'\n\n'+entry.text;
  return {title,body};
}
function fromIssue(issue) {
  const match=/^<!-- miami-v1 ([\w-]+) (note|task|change) ([\w-]+) -->\r?\n([^\n]*)\r?\n\r?\n([\s\S]+)$/.exec(issue.body || '');
  if(!match || issue.pull_request) return null;
  const entry={id:match[1],kind:match[2],day:match[3],context:match[4].trim(),text:match[5].trim(),
    number:issue.number,state:issue.state,updated:issue.updated_at,author:issue.user?.login || 'GitHub'};
  return validEntry(entry) ? entry : null;
}
async function requestIssues(suffix,options={}) {
  const response=await fetch(issuesApi+suffix,{...options,cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',
    headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+token,...options.headers}});
  if(!response.ok) {
    if(response.status===401) token='';
    throw Error(response.status===401||response.status===404 ? 'Ověřte přihlášení a přístup k soukromému repozitáři.' :
      response.status===403 ? 'GitHub nepovolil požadavek. Zkontrolujte oprávnění Issues a limit požadavků.' :
      'GitHub vrátil chybu '+response.status+'. Zkuste to znovu.');
  }
  return response.json();
}
async function readShared() {
  const found=[];
  for(let page=1;;page++) {
    const issues=await requestIssues('?state=all&sort=created&direction=asc&per_page=100&page='+page);
    for(const issue of issues) {
      const entry=fromIssue(issue);
      if(entry) found.push(entry);
    }
    if(issues.length<100) break;
  }
  // Oldest issue wins if the same draft was confirmed twice in separate tabs.
  shared=[...new Map(found.reverse().map(entry=>[entry.id,entry])).values()].sort((a,b)=>b.number-a.number);
  loaded=true;
  drafts=drafts.filter(draft=>!shared.some(entry=>entry.id===draft.id && entry.text===draft.text && entry.day===draft.day && entry.kind===draft.kind));
  persistDrafts();
}
async function withNetwork(work) {
  if(busy) return;
  busy=true;drawNotebook();
  try { await work(); }
  catch(error) { statusBook('Zápisník se nepodařilo aktualizovat. '+error.message+' Koncepty zůstávají v zařízení.'); }
  finally {busy=false;drawNotebook();}
}
function publish(entry) {
  if(!token) {
    const url=new URL(github+'/issues/new');
    const data=issueData(entry);
    url.searchParams.set('title',data.title);
    url.searchParams.set('body',data.body);
    if(url.href.length>7000) {
      url.searchParams.delete('body');
      $('copyBody').value=data.body;
      $('longIssueLink').href=url.href;
      $('longIssue').showModal();
      $('copyBody').select();
      return;
    }
    // GitHub validates access and asks the signed-in collaborator to confirm.
    window.open(url.href,'_blank','noopener,noreferrer');
    statusBook('Na GitHubu potvrďte „Create“ / „Submit new issue“. Koncept zde zůstane do načtení sdílených zápisů.');
    return;
  }
  withNetwork(async()=>{
    await readShared();
    const previous=shared.find(item=>item.id===entry.id);
    if(previous && (previous.text!==entry.text || previous.kind!==entry.kind || previous.day!==entry.day)) {
      statusBook('Na GitHubu už existuje jiná verze tohoto zápisu. Upravte ji odkazem v historii nebo uložte samostatný nový zápis.');return;
    }
    if(!previous) {
      const issue=await requestIssues('',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(issueData(entry))});
      const saved=fromIssue(issue);
      if(!saved) throw Error('Nelze ověřit uložený zápis. Načtěte zápisník znovu.');
      shared.unshift(saved);
    }
    drafts=drafts.filter(item=>item.id!==entry.id);
    statusBook('Zápis je uložený v soukromém zápisníku.');persistDrafts();
  });
}
function drawNotebook() {
  const list=$('entries');list.replaceChildren();
  $('refreshBook').disabled=busy;
  if(!drafts.length && !shared.length) {
    list.append(element('p',loaded?'Zatím žádné zápisy.':'Zde uvidíte místní koncepty a načtené sdílené zápisy.','empty-book'));
  }
  for(const entry of orderedEntries()) {
    const card=element('article',undefined,'entry-card');
    const meta=element('small',types[entry.kind]+' · '+(entry.number ? (entry.state==='closed'?'Uzavřeno':'Sdíleno')+' · '+entry.author : 'Místní koncept'));
    card.append(meta,element('h3',formatTarget(entry.day)),element('p',entry.text));
    if(entry.context) card.append(element('small','Při zápisu · '+entry.context));
    const actions=element('div',undefined,'notebook-tools');
    if(entry.number) actions.append(link('Historie a odpovědi na GitHubu',github+'/issues/'+entry.number));
    else {
      const edit=element('button','Upravit','secondary');
      edit.onclick=()=>openNotebookEntry(entry.day,'',entry);
      const send=element('button','Sdílet','primary');send.onclick=()=>publish(entry);
      const remove=element('button','Odstranit koncept','secondary');
      remove.onclick=()=>{if(confirm('Odstranit tento místní koncept?')){drafts=drafts.filter(item=>item.id!==entry.id);persistDrafts();drawNotebook();}};
      [send,edit,remove].forEach(b=>b.disabled=busy);
      actions.append(send,edit,remove);
    }
    card.append(actions);list.append(card);
  }
  $('disconnectBook').hidden=!token && !loaded;
  applyNotebook();
}
$('refreshBook').onclick=()=>{
  if(!token){$('accessDialog').showModal();return;}
  withNetwork(async()=>{await readShared();statusBook('Sdílené zápisy jsou aktuální.');});
};
$('closeAccess').onclick=()=>$('accessDialog').close();
$('accessDialog').addEventListener('close',()=>$('accessForm').reset());
$('accessForm').onsubmit=event=>{
  event.preventDefault();token=$('accessForm').elements.token.value.trim();
  $('accessDialog').close();
  withNetwork(async()=>{await readShared();statusBook('Načteno ze soukromého zápisníku.');});
};
$('disconnectBook').onclick=()=>{
  token='';shared=[];loaded=false;drawNotebook();statusBook('Sdílené zápisy byly z této karty odpojeny.');
};
function agentBrief() {
  const lines=['# Miami 2027 · podklady pro plánování','',
    (activeVariant()?'Hlavní plán: '+activeVariant().name+' · '+mainRouteLabel(activeVariant()):'PRG–'+plan.airport),
    'Odlet '+plan.start+', '+nightCount(plan.nights)+', osob '+plan.people+', jeden přestup v každém směru.',
    'Rozpočet skupiny '+$('budgetTotal').textContent+'.','',
    '## Zápisník','', 'Soukromý zdroj a odpovědi: '+issueQuery,
    loaded?'Součástí exportu je poslední načtená verze sdílených zápisů.':'Sdílené zápisy v této kartě nebyly načteny.',''];
  for(const e of orderedEntries()) {
    lines.push('### '+types[e.kind]+' · '+formatTarget(e.day),e.number?github+'/issues/'+e.number+' · '+e.state:'Místní koncept',e.context || '',e.text,'');
  }
  lines.push('## Itinerář a místní poznámky','');
  selectedStops().forEach(([id,,,title,description],i)=>{
    lines.push('### '+shortDate(at(i))+' '+title,programFor(id)?.text || description.replace('{airport}',plan.airport));
    if(plan.notes[id]) lines.push('Místní poznámka: '+plan.notes[id]);
    lines.push('');
  });
  for(const stop of stops.filter(s=>s[2]>plan.nights && plan.notes[s[0]])) lines.push('Mimo zvolenou délku · '+stop[3]+': '+plan.notes[stop[0]],'');
  if(typeof savedVariantBrief==='function' && savedVariantBrief()) lines.push('## Zvažované varianty','',savedVariantBrief(),'');
  return lines.join('\n');
}
$('brief').onclick=()=>{
  const url=URL.createObjectURL(new Blob([agentBrief()],{type:'text/markdown;charset=utf-8'}));
  const a=link('Stáhnout',url);a.download='miami-podklady-pro-ai.md';document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
};
document.addEventListener('itinerary-rendered',drawNotebook);
drawNotebook();
