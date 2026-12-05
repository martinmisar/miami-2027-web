'use strict';

const variants = [
  {id:'jih',name:'Úsporný jih',start:'2027-04-01',min:14,max:14,arrival:'MIA',departure:'MIA',range:[100500,115000],drive:3,model:0,
    intro:'Jedna základna u Keys, druhá u Mexického zálivu a poslední v dosahu Miami. Cílem je vyhnout se drahému noclehu na ostrovech a parkování na South Beach.',
    blocks:[[4,'Homestead / Florida City','Výlet na Key Largo, koupání a nákupy na snídaně.'],[5,'Naples / Fort Myers','Pláže západního pobřeží. Hledejte motel ve vnitrozemí s parkováním v ceně.'],[5,'Little Havana / Hollywood','Sawgrass, Miami Beach a večer na NBA.','MIA']],
    tip:'Pokud chcete Heat–Wizards 9. dubna při příletu 1. dubna, přesuňte jednu noc od zálivu do Miami. Při původním rozdělení přijedete 10. dubna.'},
  {id:'klasik',name:'Miami, Orlando a západní pobřeží',start:'2027-04-02',min:14,max:14,arrival:'MIA',departure:'MIA',range:[145000,165000],drive:0,model:1,
    intro:'Pět nocí u Orlanda dá prostor na basketbal i celodenní návštěvu Kennedy Space Center. Po západním pobřeží se vrátíte přes jih Floridy.',
    blocks:[[5,'Kissimmee / Orlando','Apartmán s kuchyní, Kia Center, Kennedy Space Center a přírodní prameny. Po příletu do Miami počítejte s delším přejezdem.','MCO'],[4,'Naples / Sarasota','Koupání u Mexického zálivu a odpočinek mezi přejezdy.'],[5,'Miami a okolí','Výlet do Everglades, pláž a podle termínu domácí zápas Heat.','MIA']],
    tip:'Při pozdním příletu zvažte první noc u MIA a o noc kratší pobyt v Kissimmee.'},
  {id:'jednosmerna',name:'Z Miami do Orlanda bez návratu',start:'2027-03-31',min:15,max:17,standard:16,arrival:'MIA',departure:'MCO',range:[155000,185000],drive:2,model:1,
    intro:'Přílet do Miami, návrat z Orlanda. První dny využijete městskou dopravu a vůz převezmete až před cestou na západ.',
    blocks:[[3,'Miami','South Beach, Brickell a bezplatný trolley.','MIA'],[2,'Homestead / Everglades','Anhinga Trail a Shark Valley s pronajatým autem.'],[4,'Naples / západní pobřeží','Pláže před přejezdem na sever.'],[6,'Kissimmee / Orlando','Orlando Magic, Space Coast a odlet z MCO.','MCO']],
    extra:[3,2],tip:'Porovnejte jednu víceměstskou letenku s návratem z MIA. Do rozdílu přičtěte cenu vrácení auta na jiném letišti.'},
  {id:'okruh',name:'Velký třítýdenní okruh',start:'2027-04-01',min:21,max:21,arrival:'MIA',departure:'MIA',range:[195000,220000],drive:1,model:2,
    intro:'Delší pobyt spojuje ostrovy, mokřady, obě pobřeží a vesmírné centrum. Delší bloky na jednom místě omezí stěhování.',
    blocks:[[3,'Florida Keys','Key Largo, Marathon a podle ceny nocleh u Key West.'],[2,'Homestead / Everglades','Shark Valley a Anhinga Trail.'],[5,'Západní pobřeží','Naples, Sarasota a pláže u zálivu.'],[6,'Kissimmee / Orlando','Výlet ke Kennedy Space Center a volné dny na prameny nebo Orlando.','MCO'],[5,'Miami Beach','Atlantické pobřeží, městské čtvrti a návrat z MIA.','MIA']],
    tip:'Při příletu 1. dubna přijedete do Orlanda až 11. dubna. Pro derby v Miami 11. dubna přesuňte miamský blok před Orlando.'},
  {id:'akce',name:'Basketbal, vesmír a příroda',start:'2027-04-02',min:18,max:21,standard:20,arrival:'MIA',departure:'MIA',range:[185000,240000],drive:4,model:2,
    intro:'Aktivní cesta se dvěma basketbalovými večery, prohlídkou Kennedy Space Center, večerním airboatem a šnorchlováním na Keys.',
    blocks:[[5,'Kissimmee / Orlando','Derby Magic–Heat a celodenní výlet do Kennedy Space Center. Alternativní přílet na MCO může zkrátit první přejezd.','MCO'],[5,'Miami / Broward','Derby Heat–Magic, muzeum Frost Science, Wynwood a noční Gator Nights.','MIA'],[2,'Homestead','Kolo v Shark Valley a procházka po Anhinga Trail.'],[3,'Florida Keys','Šnorchlování u Key Largo a den jako rezerva na počasí.'],[3,'Miami Beach','Pláž, volný den a vrácení auta před odletem.','MIA']],
    extra:[3,4,0],tip:'Při modelovém příletu 2. dubna vycházejí obě derby do správného města. Let na MCO a návrat z MIA porovnejte i v atlantické trase autem.'}
];
const drives=[
  ['Klasický jižní a střední okruh','14–16 dní','MIA','MIA','Miami · Everglades · Naples · Sarasota · Orlando · Space Coast · Fort Lauderdale','Tři delší základny v Homesteadu, u zálivu a v Kissimmee. Porovnejte kompakt s malým SUV.'],
  ['Velký okruh přes Key West a sever','21 dní','MIA','MIA','Miami · Key West · Everglades · Tampa · Crystal River · St. Augustine · Orlando · Palm Beach','Na Key West počítejte s jednou až dvěma nocemi. V Kissimmee využijte pět až šest nocí v apartmánu s kuchyní.'],
  ['Jednosměrně z jihu na sever','14–18 dní','MIA','MCO','Miami · Keys · Everglades · západní pobřeží · Orlando','V Miami začněte bez auta. U půjčovny porovnejte celkovou cenu za převzetí u MIA a vrácení na MCO.'],
  ['Jižní úsporný trojúhelník','14 dní','MIA','MIA','Homestead · Key Largo · Naples / Fort Myers · Broward · Miami','Volte krátké výlety z vnitrozemských motelů. Key Largo lze navštívit bez placení noclehu na Keys.'],
  ['Atlantické pobřeží, vesmír a NBA','14–21 dní','MCO','MIA','Orlando · Cocoa Beach / Kennedy Space Center · Palm Beach · Fort Lauderdale · Everglades · Miami','Začněte u Orlanda a vůz vraťte před posledními plážovými dny v Miami. Porovnejte lety s příletem do MCO.']
];
const games=[
  [3,'19:00','MCO','Washington Wizards'],[5,'19:00','MCO','Miami Heat'],[7,'19:00','MCO','Boston Celtics'],
  [8,'19:00','MIA','Philadelphia 76ers'],[9,'19:00','MCO','Toronto Raptors'],[9,'20:00','MIA','Washington Wizards'],[11,'18:00','MIA','Orlando Magic']
];
const budgetLabels=['Letenky','ESTA, pojištění a eSIM','Pronájem auta','Palivo, mýtné a parkování','Ubytování','Strava','Aktivity a vstupné'];
const budgets=[
  ['Úsporná · 14 nocí',[34500,6446,10140,3560,29968,18590,2997]],
  ['Vyvážená · 14 nocí',[45000,7146,13069,5633,44164,30419,14083]],
  ['Vyvážená · 21 nocí',[46500,8446,18477,8562,68611,47093,20076]],
  ['Komfortní · 21 nocí',[54000,9000,23659,14646,101734,66922,41685]]
];
const preparation=[
  ['flights','Porovnat lety z Prahy s jedním přestupem v každém směru, čas příletu a cenu všech zavazadel.'],
  ['tickets','Po výběru letu ověřit den zápasu, tři místa vedle sebe a konečnou cenu vstupenek.'],
  ['rooms','U každého noclehu sečíst daně, resortní poplatek, úklid a parkování. Pro delší blok porovnat apartmán s kuchyní.'],
  ['car','Prověřit pojištění auta, spoluúčast, požadavky na kartu řidiče, mýto a cenu jednosměrného vrácení.'],
  ['esta','Zkontrolovat platnost pasů a cestovních povolení. CBP nyní uvádí 40,62 USD za novou žádost ESTA.'],
  ['wildlife','Vybrat návštěvu národního parku nebo plavbu, ověřit termín a poplatky provozovatele.']
];
const comparisonKey='miami-varianty-2027-v1';
let choice={};
try {choice=JSON.parse(localStorage.getItem(comparisonKey)) || {};}catch{}
const currentVariant=()=>variants.find(v=>v.id===$('variant').value);
function remember(){
  try{localStorage.setItem(comparisonKey,JSON.stringify(choice));}
  catch{$('variantStatus').textContent='Prohlížeč nemohl uložit výběr do tohoto zařízení.';}
}
function routeDate(offset){
  const d=new Date($('variantStart').value+'T12:00:00Z');
  d.setUTCDate(d.getUTCDate()+offset);
  return d;
}
function schedule(){
  const v=currentVariant();
  const lengths=v.blocks.map(block=>block[0]);
  const extra=Number($('variantNights').value)-v.min;
  for(let i=0;i<extra;i++)lengths[v.extra[i]]++;
  let offset=0;
  return v.blocks.map(([,base,idea,area],i)=>{
    const from=routeDate(offset);
    offset+=lengths[i];
    return {from,to:routeDate(offset),base,idea,area,nights:lengths[i]};
  });
}
function flightLink(arrival,departure){
  const out=iso(routeDate(0)),back=iso(routeDate(Number($('variantNights').value)));
  const legs=arrival===departure?'PRG-'+arrival+'/'+out+'/'+back:'PRG-'+arrival+'/'+out+'/'+departure+'-PRG/'+back;
  return 'https://www.kayak.cz/flights/'+legs+'/3adults?sort=bestflight_a&fs=stops=1';
}
function variantSummary(){
  const v=currentVariant();
  return [v.name+' · '+$('variantStart').value+' · '+nightCount(Number($('variantNights').value))+' · tři osoby',
    'PRG → '+v.arrival+' / '+v.departure+' → PRG · odhad '+money(v.range[0])+' až '+money(v.range[1]),
    ...schedule().map(b=>shortDate(b.from)+' – '+shortDate(b.to)+' · '+b.base+' · '+nightCount(b.nights)),
    ...gameRows().filter(g=>g.match).map(g=>'NBA '+g.label+' · '+g.city)].join('\n');
}
function gameRows(){
  const blocks=schedule();
  return games.map(([day,time,code,opponent])=>{
    const d=new Date(Date.UTC(2027,3,day,12));
    const b=blocks.find(b=>b.from<=d && d<b.to);
    const city=code==='MIA'?'Miami · Kaseya Center':'Orlando · Kia Center';
    const team=code==='MIA'?'Heat':'Magic';
    return {label:shortDate(d)+' '+time+' · '+team+' – '+opponent,city,match:!!b && b.area===code,
      location:b ? (b.area===code?'V oblasti noclehu':'Nocleh jinde · '+b.base) : (+d===+blocks.at(-1).to?'Den odletu':'Mimo pobyt')};
  });
}
function renderDrive(){
  const [name,length,a,b,routeText,tip]=drives[Number($('driveChoice').value)];
  const search=link('Porovnat lety pro tuto trasu',flightLink(a,b));
  $('drivePreview').replaceChildren(element('p',a+' → '+b+' · '+length),element('h3',name),element('p',routeText),element('p',tip),search);
}
function renderModel(){
  const [,amounts]=budgets[Number($('modelChoice').value)];
  const table=element('dl',undefined,'model-lines');
  [...budgetLabels,'Celkem za tři osoby'].forEach((label,i)=>{
    const line=element('div');
    line.append(element('dt',label),element('dd',money(amounts[i]??amounts.reduce((a,b)=>a+b,0))));
    table.append(line);
  });
  $('modelBudget').replaceChildren(table);
}
function savedVariantBrief(){
  return (choice.saved||[]).map(item=>item.summary).join('\n\n');
}
function renderSaved(){
  const list=$('savedVariants');
  list.replaceChildren();
  for(const item of choice.saved||[]){
    const box=element('details',undefined,'guide saved-option');
    const header=element('summary','Zvažovaná možnost · '+item.name+' · '+item.start+' · '+nightCount(item.nights));
    const remove=element('button','Odebrat z výběru','secondary');
    remove.onclick=()=>{choice.saved=choice.saved.filter(record=>record.key!==item.key);remember();renderSaved();};
    box.append(header,element('p',item.summary),remove);list.append(box);
  }
  const already=(choice.saved||[]).some(item=>item.key===proposalKey());
  $('pinVariant').textContent=already?'Přidáno do itineráře':'Přidat do mého itineráře jako možnost';
  $('pinVariant').disabled=already;
}
function proposalKey(){
  return [currentVariant().id,$('variantStart').value,$('variantNights').value].join('/');
}
function preview(){
  const v=currentVariant(), nights=Number($('variantNights').value);
  const title=element('h3',v.name);
  const dates=element('p',shortDate(routeDate(0))+' – '+shortDate(routeDate(nights))+' 2027 · '+nightCount(nights)+' · '+v.arrival+' / '+v.departure,'flightdate');
  const range=element('strong',money(v.range[0])+' až '+money(v.range[1])+' za tři osoby');
  const blocks=element('ol',undefined,'variant-stops');
  for(const block of schedule()){
    const item=element('li');
    item.append(element('small',shortDate(block.from)+' – '+shortDate(block.to)+' · '+nightCount(block.nights)),element('strong',block.base),element('span',block.idea));
    blocks.append(item);
  }
  $('routePreview').replaceChildren(dates,title,element('p',v.intro),range,element('p','Modelový rozpočet včetně letenek. Skutečná cena závisí na nabídkách pro vybraný termín.','fine'),blocks,element('p',v.tip,'fine'));
  $('variantFlight').href=flightLink(v.arrival,v.departure);
  const notebook=new URL(familyNotebookUrl());
  notebook.search=new URLSearchParams({day:'trip',start:$('variantStart').value,nights:String(nights)});
  notebook.hash=new URLSearchParams({navrh:variantSummary()});
  $('variantBook').href=notebook.href;
  $('variantBook').textContent='Připravit zápis pro rodinu';
  $('gameList').replaceChildren(...gameRows().map(g=>{
    const row=element('div',undefined,g.match?'game fits':'game');
    row.append(element('strong',g.label),element('span',g.city),element('small',g.location));
    return row;
  }));
  $('variantCopyText').hidden=true;
  renderDrive();renderSaved();
}
function selectVariant(restore=false){
  const v=currentVariant();
  const stored=restore && choice.id===v.id;
  $('variantStart').value=stored && /^2027-(03-31|04-(0[1-9]|[12][0-9]|30))$/.test(choice.start)?choice.start:v.start;
  const n=$('variantNights');n.replaceChildren();
  for(let i=v.min;i<=v.max;i++)n.add(new Option(nightCount(i),i));
  n.value=stored && Number.isInteger(choice.nights) && choice.nights>=v.min && choice.nights<=v.max?choice.nights:v.standard??v.min;
  $('driveChoice').value=stored && drives[choice.drive]?choice.drive:v.drive;
  $('modelChoice').value=stored && budgets[choice.model]?choice.model:v.model;
  renderModel();preview();
}
function saveChoice(){
  Object.assign(choice,{id:currentVariant().id,start:$('variantStart').value,nights:Number($('variantNights').value),drive:Number($('driveChoice').value),model:Number($('modelChoice').value)});
  remember();
}
variants.forEach(v=>$('variant').add(new Option(v.name,v.id)));
drives.forEach(([name],i)=>$('driveChoice').add(new Option(name,i)));
budgets.forEach(([name],i)=>$('modelChoice').add(new Option(name,i)));
$('variant').value=variants.find(v=>v.id===choice.id)?.id || variants[0].id;
selectVariant(true);
$('pinVariant').onclick=()=>{
  const item={key:proposalKey(),name:currentVariant().name,start:$('variantStart').value,nights:Number($('variantNights').value),summary:variantSummary()};
  choice.saved=[...(choice.saved||[]),item];saveChoice();renderSaved();
  $('variantStatus').textContent='Přidáno pod nadpis Itinerář po dnech. Výběr se na tomto zařízení uloží i do exportu pro AI.';
};
$('variant').onchange=()=>{selectVariant();saveChoice();};
$('variantStart').onchange=()=>{
  if(!$('variantStart').value || !$('variantStart').validity.valid)$('variantStart').value=currentVariant().start;
  preview();saveChoice();
};
$('variantNights').onchange=()=>{preview();saveChoice();};
$('driveChoice').onchange=()=>{renderDrive();saveChoice();};
$('modelChoice').onchange=()=>{renderModel();saveChoice();};
$('copyVariant').onclick=async()=>{
  const text=variantSummary();
  try{await navigator.clipboard.writeText(text);$('variantStatus').textContent='Návrh je zkopírovaný. Můžete jej vložit do rodinného zápisníku.';}
  catch{const box=$('variantCopyText');box.hidden=false;box.value=text;box.select();$('variantStatus').textContent='Zkopírujte označený text do zápisníku.';}
};
for(const [id,title] of preparation){
  const label=element('label'),check=element('input');check.type='checkbox';check.checked=choice.checks?.[id]===true;
  check.onchange=()=>{choice.checks={...choice.checks,[id]:check.checked};remember();};
  label.append(check,element('span',title));$('travelChecks').append(label);
}
$('travelChecks').append(link('Oficiální žádost ESTA','https://esta.cbp.dhs.gov/'),' · ',link('Poplatek podle CBP','https://www.help.cbp.gov/s/article/Article-1281?language=en_US'));

