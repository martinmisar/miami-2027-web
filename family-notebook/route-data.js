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
const games=[
  [3,'19:00','MCO','Washington Wizards'],[5,'19:00','MCO','Miami Heat'],[7,'19:00','MCO','Boston Celtics'],
  [8,'19:00','MIA','Philadelphia 76ers'],[9,'19:00','MCO','Toronto Raptors'],[9,'20:00','MIA','Washington Wizards'],[11,'18:00','MIA','Orlando Magic']
];
function variantDate(offset,start){
  const d=new Date(start+'T12:00:00Z');
  d.setUTCDate(d.getUTCDate()+offset);
  return d;
}
function variantSchedule(v,start,nights){
  const lengths=v.blocks.map(block=>block[0]);
  const extra=nights-v.min;
  for(let i=0;i<extra;i++)lengths[v.extra[i]]++;
  let offset=0;
  return v.blocks.map(([,base,idea,area],i)=>{
    const from=variantDate(offset,start);
    offset+=lengths[i];
    return {from,to:variantDate(offset,start),base,idea,area,nights:lengths[i]};
  });
}
// The first night of each block is the arrival or transfer day.
const activitiesByBase={
  south:[
    ['Key Largo','Vyrazte na Key Largo na koupání a vraťte se do Homesteadu.','Key Largo'],
    ['Mokřady u Sawgrass','Vyberte denní plavbu u Westonu a ověřte dostupný čas.','Sawgrass Recreation Park'],
    ['Florida City','Doplňte zásoby a nechte si odpoledne volné na další den u vody.','Florida City']
  ],
  gulf:[
    ['Naples','Projděte centrum a zůstaňte u vody do podvečera.','Naples Florida'],
    ['Pláže západního pobřeží','Vyberte pláž poblíž ubytování a nechte vůz část dne zaparkovaný.','Naples Beach Florida'],
    ['Fort Myers','Naplánujte výlet do Fort Myers a večer návrat na stejnou základnu.','Fort Myers Florida'],
    ['Den u Mexického zálivu','Vraťte se na oblíbenou pláž nebo využijte den jako rezervu na počasí.','Naples Florida']
  ],
  orlando:[
    ['Centrum Orlanda','Projděte si centrum kolem Lake Eola a vyzkoušejte spojení ke Kia Center.','Lake Eola Park Orlando'],
    ['Kennedy Space Center','Vyhraďte celý den na návštěvnické centrum na Space Coast.','Kennedy Space Center Visitor Complex'],
    ['Prameny u Orlanda','Vyberte výlet k přírodnímu prameni podle dostupnosti a počasí.','Wekiwa Springs State Park'],
    ['Kissimmee','Volnější den na nábřeží a doplnění zásob v okolí apartmánu.','Kissimmee Lakefront Park'],
    ['Cocoa Beach','Vyjeďte k Atlantiku a večer se vraťte do Kissimmee.','Cocoa Beach Florida'],
    ['Volný den v Orlandu','Den lze využít jako rezervu pro Space Coast nebo procházku městem.','Orlando Florida']
  ],
  miami:[
    ['South Beach','Projděte Lummus Park, Ocean Drive a pláž.','Lummus Park Miami Beach'],
    ['Little Havana','Na Calle Ocho spojte oběd a procházku kolem parku Máxima Gómeze.','Calle Ocho Miami'],
    ['Wynwood','Prozkoumejte nástěnné malby a odpoledne ponechte volné.','Wynwood Miami'],
    ['Den u oceánu','Vyberte si oblíbenou pláž a projděte se k South Pointe.','South Pointe Park']
  ],
  miamiEver:[
    ['Everglades','Vyjeďte brzy do Shark Valley nebo k Anhinga Trail.','Shark Valley Visitor Center'],
    ['South Beach','Vydejte se po Ocean Drive a pobřežní promenádě.','Ocean Drive Miami Beach'],
    ['Little Havana','Projděte Calle Ocho a zastavte se na kubánský oběd.','Calle Ocho Miami'],
    ['Biscayne Bay','Projděte nábřeží v centru Miami a odpočiňte si před odletem.','Bayfront Park Miami']
  ],
  wet:[['Shark Valley','Vyrazte na kolo, pěšky nebo vyhlídkovým vozem po trase v Shark Valley.','Shark Valley Visitor Center']],
  keys:[
    ['Šnorchlování u Key Largo','Podle větru vyberte výlet k útesu nebo pobřežní stezku.','John Pennekamp Coral Reef State Park'],
    ['Marathon a ostrovy','Vyjeďte směrem k Marathonu. Před delším přejezdem na Key West zvažte čas návratu.','Marathon Florida Keys'],
    ['Rezervní den na Keys','Volný termín pro plavbu nebo odpočinek u vody.','Key Largo Florida']
  ],
  action:[
    ['Frost Science','Naplánujte návštěvu muzea a odpolední procházku po nábřeží.','Phillip and Patricia Frost Museum of Science'],
    ['Wynwood','Vyhraďte den městskému umění a večer ponechte volný pro basketbal.','Wynwood Miami'],
    ['Sawgrass za soumraku','Prověřte dostupnost Gator Nights. Plavbu lze přesunout na jiný večer tohoto pobytu.','Sawgrass Recreation Park'],
    ['Miami Beach','Odpočinkový den u oceánu před cestou do mokřadů.','Miami Beach']
  ]
};
const blockPrograms={jih:['south','gulf','miami'],klasik:['orlando','gulf','miamiEver'],jednosmerna:['miami','wet','gulf','orlando'],okruh:['keys','wet','gulf','orlando','miami'],akce:['orlando','action','wet','keys','miami']};
function variantDays(v,start,nights){
  const blocks=variantSchedule(v,start,nights);
  const rows=[];
  blocks.forEach((block,stage)=>{
    const program=activitiesByBase[blockPrograms[v.id][stage]];
    for(let i=0;i<block.nights;i++){
      const date=variantDate(i,block.from.toISOString().slice(0,10));
      let title,detail,place;
      if(i===0){
        title=(stage?'Přesun do oblasti ':'Přílet a přesun do oblasti ')+block.base;
        detail=stage?'Po odhlášení z ubytování přejeďte na další základnu.':'Po příletu na '+v.arrival+' počítejte s přesunem a ubytováním.';
        if(blockPrograms[v.id][stage]==='wet')detail+=' Podle času přidejte zastávku na Anhinga Trail.';
        place=block.base.split(' / ')[0]+' Florida';
      }else{
        [title,detail,place]=program[i-1];
      }
      const game=games.find(([day,,code])=>date.getUTCMonth()===3 && day===date.getUTCDate() && code===block.area);
      if(game)detail+=' Večerní možnost: '+(block.area==='MCO'?'Magic':'Heat')+' – '+game[3]+' v '+game[1]+' místního času.';
      detail+=' Nocleh: '+block.base+'.';
      rows.push(['v-'+v.id+'-'+stage+'-'+i,stage,0,title,detail,place]);
    }
  });
  const last=blocks.length;
  rows.push(['v-'+v.id+'-flight',last,0,'Odlet z '+v.departure+' do Prahy','Po odhlášení přejeďte na letiště '+v.departure+' a vraťte vůz podle rezervace.',v.departure==='MCO'?'Orlando International Airport':'Miami International Airport'],
    ['v-'+v.id+'-home',last,0,'Přílet do Prahy','Při nočním zpátečním letu počítejte s příletem následující den. Čas ověřte podle letenky.','Letiště Václava Havla Praha']);
  return rows;
}

// The notebook build uses the same itinerary as the offline browser planner.
if(typeof module!=='undefined' && module.exports)module.exports={variants,variantDays};
