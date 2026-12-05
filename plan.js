'use strict';

const $ = id => document.getElementById(id);
const money = value => new Intl.NumberFormat('cs-CZ', {style:'currency',currency:'CZK',maximumFractionDigits:0}).format(value);
const shortDate = date => date.toLocaleDateString('cs-CZ',{day:'numeric', month:'numeric',timeZone:'UTC'});
const nightCount = n => n + (n === 1 ? ' noc' : n < 5 ? ' noci' : ' nocí');
const storageKey = 'miami-duben-2027-v1';
const defaults = {start:'2027-04-02', nights:13, people:2, airport:'MIA', notes:{}, quotes:{}, costs:{room:3200, food:1000, transit:7500, activities:3500, other:2500}};
let plan = structuredClone(defaults);
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (saved && /^2027-(03-31|04-(0[1-9]|[12][0-9]|30))$/.test(saved.start) &&
    Number.isInteger(saved.nights) && saved.nights >= 13 && saved.nights <= 21 &&
    Number.isInteger(saved.people) && saved.people >= 1 && saved.people <= 20 &&
    ['MIA','FLL'].includes(saved.airport)) {
    Object.assign(plan, saved);
    plan.costs = {...defaults.costs,...saved.costs};
    plan.notes = saved.notes || {};
    plan.quotes = saved.quotes || {};
  }
} catch { /* The planner also works without browser storage. */ }
function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(plan)); }
  catch { $('saveStatus').textContent = 'Prohlížeč nepovolil uložení. Plán můžete vytisknout.'; }
}
function at(offset) {
  const value = new Date(plan.start+'T12:00:00Z');
  value.setUTCDate(value.getUTCDate()+offset);
  return value;
}
const iso = date => date.toISOString().slice(0,10);
function familyNotebookUrl(day='trip') {
  const url=new URL('https://miami-2027-rodinny-zapisnik.hopi-1627.chatgpt.site/');
  url.search=new URLSearchParams({day,start:plan.start,nights:String(plan.nights)}).toString();
  if(plan.main)url.searchParams.set('variant',plan.main.id);
  return url.href;
}
const fareKey = () => [plan.start,plan.nights,plan.airport].join('/');
function observedFare() {
  return plan.airport==='MIA' && ((plan.start==='2027-04-02' && plan.nights===13) || (plan.start==='2027-04-21' && plan.nights===15));
}
function flightCost() {
  return plan.quotes[fareKey()] ?? (observedFare() ? 11934 : 20500);
}
const stages = ['Miami a pláže','Everglades','Florida Keys','Zpět v Miami','Návrat'];
// Each optional day is inserted in its geographic stage as the stay grows.
const stops = [
  ['arrival',0,0,'Přílet na Floridu','Po příletu na {airport} přejeďte na ubytování v Miami Beach. Večer nechte volný podle času příletu.','Miami Beach'],
  ['deco',0,0,'South Beach a Ocean Drive','Ráno začněte u South Pointe Pier. Podél pláže dojděte k Lummus Parku a odpoledne si projděte pastelové hotely na Ocean Drive.','Lummus Park Miami Beach'],
  ['havana',0,0,'Malá Havana','Na Calle Ocho si dejte kubánskou kávu, zastavte se u parku Máxima Gómeze a na oběd si vyberte některou z rodinných restaurací.','Máximo Gómez Park Miami'],
  ['wynwood',0,0,'Barvy Wynwoodu','Projděte si nástěnné malby v ulicích Wynwoodu. Placenou galerii Wynwood Walls přidejte podle rozpočtu, pak pokračujte na sever do Design District.','Wynwood Walls Miami'],
  ['grove',0,14,'Coconut Grove','Dopoledne projděte nábřeží a Peacock Park. Odpoledne si nechte na zahrady Vizcaya podle otevírací doby.','Peacock Park Miami'],
  ['north',0,17,'North Beach bez auta','Vyrazte městským trolley k North Beach a projděte si Beachwalk. Návrat naplánujte tak, abyste stihli večeři v okolí ubytování.','North Beach Oceanside Park'],
  ['lauderdale',0,20,'Den ve Fort Lauderdale','Vyhraďte celý den na Las Olas Boulevard, Riverwalk a pláž. Předem porovnejte dopravu z ubytování pro celou skupinu.','Riverwalk Fort Lauderdale'],
  ['shark',1,0,'Shark Valley','Ráno vyzvedněte auto a zamiřte k západnímu vstupu Shark Valley. Od návštěvnického centra pokračujte pěšky, na kole nebo vyhlídkovým vozem. Přespěte v Homesteadu.','Shark Valley Visitor Center'],
  ['anhinga',1,0,'Royal Palm a Anhinga Trail','Z Homesteadu vyjeďte k jižnímu vstupu do Everglades. Krátkou Anhinga Trail spojte s Gumbo Limbo Trail. Druhou noc zůstaňte v Homesteadu.','Royal Palm Visitor Center Florida'],
  ['flamingo',1,19,'Flamingo u Floridského zálivu','Vraťte se jižním vstupem a tentokrát dojeďte až k Flamingu. Počítejte s návratem stejnou cestou a ještě jednou nocí v Homesteadu.','Guy Bradley Visitor Center Flamingo'],
  ['largo',2,0,'Přesun na Key Largo','Po Overseas Highway dojeďte na Key Largo. Odpoledne prozkoumejte John Pennekamp Coral Reef State Park a přenocujte na ostrově.','John Pennekamp Coral Reef State Park'],
  ['reef',2,15,'Den u korálového útesu','Zůstaňte na Key Largo druhou noc. Za příznivého počasí si rezervujte výlet lodí k útesu, jinak si projděte pobřeží parku.','John Pennekamp Coral Reef State Park'],
  ['islamorada',2,0,'Islamorada a Marathon','Cestou na jih se zastavte na Islamoradě. Večer i noc stravte v Marathonu, abyste další ráno začali blízko Seven Mile Bridge.','Marathon Florida Keys'],
  ['bahia',2,18,'Pláže Bahia Honda','Z Marathonu vyjeďte přes Seven Mile Bridge do Bahia Honda State Park. Vraťte se na noc do Marathonu.','Bahia Honda State Park'],
  ['west',2,0,'Key West a západ slunce','Pokračujte na Key West. Auto nechte u ubytování, centrum projděte pěšky a na závěr dne se zastavte na Mallory Square.','Mallory Square Key West'],
  ['fort',2,16,'Fort Zachary Taylor','Přidejte druhou noc na Key West. Dopoledne navštivte pevnost, odpoledne si nechte na koupání v přilehlém parku.','Fort Zachary Taylor Historic State Park'],
  ['westmore',2,21,'Volný den na Key West','Dopoledne si projděte přístav Historic Seaport. Odpoledne vyberte muzeum nebo se vraťte na oblíbenou pláž a přenocujte na ostrově.','Key West Historic Seaport'],
  ['driveback',3,0,'Návrat po Overseas Highway','Vyjeďte z Key West dopoledne a počítejte s většinou dne na přesun. Po příjezdu do Miami vraťte auto podle sjednaného termínu a ubytujte se.','Miami Beach'],
  ['downtown',3,0,'Downtown a Biscayne Bay','Projděte se od Bayfront Parku k Maurice A. Ferré Park. Podle počasí přidejte Pérez Art Museum nebo posezení u zálivu.','Maurice A Ferré Park Miami'],
  ['biscayne',3,0,'Key Biscayne','Vydejte se přes Rickenbacker Causeway na ostrov Key Biscayne. Den rozdělte mezi pláž v Crandon Parku a odpočinek ve stínu.','Crandon Park Key Biscayne'],
  ['beach',3,0,'Poslední celý den u oceánu','Nechte si den bez dlouhých přejezdů. Vraťte se na oblíbenou pláž a večer připravte zavazadla.','South Pointe Park Miami Beach'],
  ['flight',4,0,'Odlet do Prahy','Po odhlášení z ubytování přejeďte na {airport}. Čas přesunu nastavte podle odletu a doporučení dopravce.',''],
  ['home',4,0,'Přílet do Prahy','Plán počítá s nočním zpátečním letem a příletem následující den. Přesné datum a čas přepište do poznámky podle letenky.','Letiště Václava Havla Praha']
];
let activeStage = -1;
function selectedStops(){
  const v=activeVariant();
  return v?variantDays(v,plan.start,plan.nights):stops.filter(stop=>stop[2]<=plan.nights);
}
function element(tag, text, className) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (className) el.className = className;
  return el;
}
function link(text, href, className) {
  const a = element('a',text,className);
  a.href = href;
  return a;
}
function renderDays() {
  const entries = selectedStops();
  const v=activeVariant();
  const stageNames=v?[...v.blocks.map(block=>block[1]),'Návrat']:stages;
  const filters = $('stages');
  filters.replaceChildren();
  ['Celý itinerář',...stageNames].forEach((label,i)=>{
    const stage = i-1;
    const dates = entries.map((s,day)=>s[1]===stage ? day+1 : 0).filter(Boolean);
    const button = element('button',label);
    button.append(element('small',stage < 0 ? String(entries.length)+' dní' : dates[0]+'–'+dates.at(-1)));
    button.setAttribute('aria-pressed',String(stage===activeStage));
    button.onclick = ()=>{activeStage=stage;renderDays();filters.children[i].focus();};
    filters.append(button);
  });
  const list = $('days');
  list.replaceChildren();
  entries.forEach(([id,stage,,title,description,place],i)=>{
    if (activeStage !== -1 && activeStage !== stage) return;
    const date = at(i);
    const row = element('details',undefined,'day');
    row.dataset.day = id;
    row.open = list.childElementCount===0;
    const summary = element('summary');
    const chip = element('span',undefined,'datechip');
    chip.append(element('b',String(date.getUTCDate())),date.toLocaleDateString('cs-CZ',{month:'short',timeZone:'UTC'}));
    const head = element('span',undefined,'daytitle');
    head.append(element('small','Den '+(i+1)+' · '+stageNames[stage]),title);
    summary.append(chip,head);
    const body = element('div',undefined,'daybody');
    body.append(element('p',description.replace('{airport}',plan.airport)));
    const location = place || (plan.airport==='MIA'?'Miami International Airport':'Fort Lauderdale Hollywood International Airport');
    body.append(link('Otevřít v mapě','https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(location)));
    if ((!v && stage===1) || place==='Shark Valley Visitor Center') body.append(' · ',link('Informace národního parku','https://www.nps.gov/ever/planyourvisit/placestogo.htm'));
    if (id==='north'||id==='deco') body.append(' · ',link('Bezplatný trolley','https://www.miamibeachfl.gov/city-hall/transportation/trolley/'));
    const label = element('label','Moje poznámka v tomto zařízení');
    const note = element('textarea');
    note.placeholder = 'Vlastní program, čas nebo rezervace…';
    note.value = plan.notes[id] || '';
    note.oninput = ()=>{plan.notes[id]=note.value;save();};
    label.append(note);body.append(label);
    const familyLink=link('Přidat rodinný zápis k tomuto dni',familyNotebookUrl(id),'linkbtn day-write');
    body.append(familyLink,' ');
    const write = element('button','Použít osobní poznámku v konceptu','secondary day-write');
    write.type='button';
    write.onclick=()=>openNotebookEntry(id,note.value);
    body.append(write);row.append(summary,body);list.append(row);
  });
  document.dispatchEvent(new Event('itinerary-rendered'));
}
const costFields = [
  ['flight','Zpáteční letenka','na osobu'],
  ['room','Ubytování','za noc za celou skupinu, včetně poplatků'],
  ['food','Jídlo a pití','na osobu a den na Floridě'],
  ['transit','Doprava na místě','celá skupina · transfery, auto, palivo, mýto a parkování'],
  ['activities','Výlety a vstupné','na osobu za pobyt'],
  ['other','Ostatní výdaje','celá skupina za pobyt']
];
function renderTotal() {
  const c = plan.costs;
  const total = activeVariant()?mainAmounts().reduce((a,b)=>a+b,0):plan.people*(flightCost()+c.food*(plan.nights+1)+c.activities)+c.room*plan.nights+c.transit+c.other;
  $('totalTop').textContent = $('budgetTotal').textContent = money(total);
  $('perPerson').textContent = money(total/plan.people)+' na osobu';
  $('budgetBasis').textContent = 'Počet osob: '+plan.people+' · '+nightCount(plan.nights)+' · '+(plan.nights+1)+' dní stravování.';
}
function renderCosts() {
  const costs = $('costs');
  costs.replaceChildren();
  if(activeVariant()){
    $('budgetHelp').textContent='Částky za všechny tři cestující vycházejí z modelu „'+budgets[plan.main.model][0]+'“. Auto, provoz a noclehy se přepočítávají podle počtu nocí, jídlo podle dnů na Floridě. Každou částku můžete upravit.';
    const amounts=mainAmounts();
    budgetLabels.forEach((title,i)=>{
      const row=element('label',undefined,'costrow');
      const input=element('input');input.type='number';input.min='0';input.max='10000000';input.step='1';input.required=true;
      input.value=amounts[i];
      input.oninput=()=>{
        if(!input.validity.valid)return;
        plan.variantPrices??={};
        const overrides=plan.variantPrices[mainPriceKey()]??={};
        overrides[i]=input.valueAsNumber;save();renderTotal();renderSaved();
      };
      input.onblur=()=>{if(!input.validity.valid)input.value=mainAmounts()[i];};
      row.append(element('span',title+' za skupinu (Kč)'),input);costs.append(row);
    });
    renderTotal();return;
  }
  $('budgetHelp').textContent='Částky si můžete přepsat podle nabídek včetně daní a poplatků. Ubytování a doprava se dělí mezi cestující.';
  costFields.forEach(([key,title,unit])=>{
    const row = element('label',undefined,'costrow');
    const label = element('span',title+' (Kč)');
    const hint = key==='flight' ? (observedFare()?' · nalezený tarif 11 934 Kč':' · pracovní odhad pro tento termín') : '';
    label.append(element('small',unit+hint));
    const input = element('input');
    input.type='number'; input.min='0'; input.max='10000000';input.step='1';input.required=true;
    input.value=key==='flight' ? flightCost() : plan.costs[key];
    input.oninput=()=>{
      if (!input.validity.valid) return;
      if (key==='flight') plan.quotes[fareKey()]=input.valueAsNumber;
      else plan.costs[key]=input.valueAsNumber;
      save();renderTotal();
    };
    input.onblur=()=>{if(!input.validity.valid) input.value=key==='flight'?flightCost():plan.costs[key];};
    row.append(label,input);costs.append(row);
  });
  renderTotal();
}
function render() {
  const v=activeVariant();
  const summary=$('mainPlanSummary');
  summary.replaceChildren();
  if(v){
    const restore=element('button','Vrátit původní plán','secondary');restore.onclick=restoreTrip;
    summary.append(element('h3',v.name),element('p','Hlavní plán · 3 osoby · '+nightCount(plan.nights)+' · '+mainRouteLabel(v)),link('Rozpočet pro tři','#rozpocet'),document.createTextNode(' '),restore);
  }
  $('openFamilyBook').href=familyNotebookUrl();
  const range = shortDate(at(0))+' – '+shortDate(at(plan.nights))+' 2027';
  $('dates').textContent=range;
  $('length').textContent=nightCount(plan.nights);
  $('route').textContent=v?mainRouteLabel(v):'PRG → '+plan.airport;
  $('flightDates').textContent='Odlet z Prahy '+shortDate(at(0))+' · Odlet z Floridy '+shortDate(at(plan.nights))+' · Předpokládaný přílet do Prahy '+shortDate(at(plan.nights+1));
  const airports=$('airports');
  airports.replaceChildren();
  if(v){
    const card=element('article',undefined,'airport');
    card.append(element('h3',mainRouteLabel(v)),element('p','Letenky pro tři osoby na termín hlavního plánu. U obou směrů ověřte jeden přestup a cenu zavazadel.'),
      link('Vyhledat lety pro hlavní plán',flightLink(v.arrival,v.departure,plan.start,plan.nights,plan.people),'linkbtn'));
    airports.append(card);
  }
  for(const [code,name,desc] of [
    ['MIA','Miami International','První volba pro pobyt v Miami Beach. K ceně zpáteční letenky přičtěte zavazadla a cestu mezi letištěm a ubytováním.'],
    ['FLL','Fort Lauderdale','Porovnejte úsporu na letence s cenou a časem transferu do Miami Beach v obou směrech. Pro zvolený termín ověřte spojení s jediným přestupem.']
  ]) {
    const card=element('article',undefined,'airport');
    const info=element('p',desc);
    if(code==='FLL') info.append(' ',link('Doprava z FLL','https://www.broward.org/airport/passengers/transportation'));
    const search='https://www.kayak.cz/flights/PRG-'+code+'/'+plan.start+'/'+iso(at(plan.nights))+'/'+plan.people+'adults?sort=bestflight_a&fs=stops=1';
    card.append(element('span','PRG / '+code,'meta'),element('h3',name),info,link('Vyhledat lety do '+code,search,'linkbtn'));
    airports.append(card);
  }
  renderDays();renderCosts();
}
const form=$('tripForm');
$('edit').onclick=()=>{
  const v=activeVariant();
  form.elements.nights.min=v?.min??13;form.elements.nights.max=v?.max??21;
  form.elements.people.disabled=!!v;form.elements.airport.disabled=!!v;
  $('airportLabel').textContent=v?'Přílet na Floridu · odlet z '+v.departure:'Přílet a odlet na Floridě';
  for(const key of ['start','nights','people','airport']) form.elements[key].value=plan[key];
  $('settings').showModal();
};
$('cancel').onclick=()=>$('settings').close();
form.onsubmit=event=>{
  event.preventDefault();
  plan.start=form.elements.start.value;
  plan.nights=form.elements.nights.valueAsNumber;
  plan.people=form.elements.people.valueAsNumber;
  plan.airport=form.elements.airport.value;
  save();activeStage=-1;render();renderSaved();$('settings').close();
};
let previousPrintStage;
let previousOpen;
window.addEventListener('beforeprint',()=>{
  if(previousPrintStage!==undefined) return;
  previousPrintStage=activeStage;
  previousOpen=Array.from(document.querySelectorAll('.day'),row=>row.open);
  activeStage=-1;renderDays();document.querySelectorAll('.day').forEach(row=>row.open=true);
});
window.addEventListener('afterprint',()=>{
  if(previousPrintStage===undefined) return;
  activeStage=previousPrintStage;previousPrintStage=undefined;renderDays();
  document.querySelectorAll('.day').forEach((row,i)=>row.open=previousOpen[i]);
});
$('print').onclick=()=>window.print();

