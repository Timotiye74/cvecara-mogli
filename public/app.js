import {categories,moods,deliveries,payments,esc,amount,api,today,phoneIntl,phoneOK,plain} from './shared.js';
import {icon,logo,$,$$,notice,field,area,errorText,submit,options} from './ui.js';
const page=location.pathname.slice(1), main=$('main'), overlay=$('#overlay');
const load=k=>{try{return JSON.parse(localStorage.getItem('mogli:'+k))||[]}catch{return []}};
const save=(k,v)=>localStorage.setItem('mogli:'+k,JSON.stringify(v));
let products=[],s={},cart=load('cart'),liked=load('liked'),mood=-1;
const product=id=>products.find(p=>p.id===id);
const byCategory=c=>products.filter(p=>p.cat===c||(c==='cvece'&&p.cat==='korpe'));
const inPair=()=>[byCategory('cvece'),byCategory('svece')].map(g=>g.filter(p=>p.available));
const tagline=t=>`<p class="overline">${t}</p>`;
const link=(href,title,cls='btn')=>`<a class="${cls}" href="${href}">${title} ${icon('arrow')}</a>`;
const action=(id,title,cls='btn')=>`<button type="button" class="${cls}" data-act="${id}">${title} ${icon('arrow')}</button>`;
function dialog(title,html,cls=''){
 overlay.className=cls;
 overlay.setAttribute('aria-label',title);
 overlay.innerHTML=`<button type="button" data-act="close" class="close" aria-label="Zatvori">${icon('x')}</button>${html}`;
 if(!overlay.open)overlay.showModal();
 overlay.scrollTop=0;
}
function channelLinks(msg=''){
 const tel=s.phone&&`<a href="tel:+${phoneIntl(s.phone)}">${icon('phone')} ${esc(s.phone)}</a>`;
 const wa=s.whatsapp&&`<a href="https://wa.me/${phoneIntl(s.whatsapp)}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">WhatsApp ↗</a>`;
 const vi=s.viber&&`<a data-viber href="viber://chat?number=%2B${phoneIntl(s.viber)}">Viber ↗</a>`;
 return `<div class="channels">${msg?'':tel}${wa}${vi}</div>`;
}
const navLink=(id,title)=>`<a class="navlink ${id===page?'active':''}" href="/${id}">${title}</a>`;
function header(){
 const primary=navLink('','Početna')+navLink('cvece',categories.cvece)+navLink('svece',categories.svece);
 const more=navLink('ponuda','Cela ponuda')+Object.entries(categories).slice(2).map(([id,n])=>navLink(id,n)).join('')+'<button class="navlink" data-act="pair">Sastavi par</button>';
 const extra=navLink('o-nama','O nama')+navLink('kontakt','Kontakt');
 $('#head').innerHTML=`<div class="shipping">${icon('truck')} Dostava širom Novog Sada <i></i> ${icon('pin')} Preuzimanje na Novom naselju</div>
 <div class="header-inner">
 <button class="iconbtn mobile" data-act="nav" aria-label="Otvori meni">${icon('menu')}</button>
 <nav class="nav-desktop">${primary}</nav>
 ${logo(s)}
 <div class="right-nav"><nav class="nav-desktop"><details class="more"><summary class="navlink">Ponuda ${icon('down')}</summary><div>${more}</div></details>${extra}</nav>
 <div class="tools">
 <button class="iconbtn search" data-act="search" aria-label="Pretraga">${icon('search')}</button>
 <a class="iconbtn favorites" href="/omiljeno" aria-label="Omiljeni proizvodi">${icon('heart')}<span id="like-dot"></span></a>
 <button class="iconbtn" data-act="cart" aria-label="Korpa">${icon('bag')}<span id="count"></span></button></div></div></div>`;
 $('#head').mobile=primary+more+extra+navLink('omiljeno','Omiljeno');
 $('footer').innerHTML=`<div class="wrap foot">
 <div>${logo(s)}<p>Sa cvećem je sve lepše.</p></div>
 <div><h3>Naša ponuda</h3>${Object.entries(categories).map(([id,n])=>navLink(id,n)).join('')}</div>
 <div><h3>Cvećara Mogli</h3>${extra}${navLink('privatnost','Podaci i poručivanje')}<button data-act="pair">Sastavi par</button></div>
 <div><h3>Poseti nas</h3><p>${esc(s.address)}</p><p>${esc(s.hours)}</p>${channelLinks()}${s.instagram?`<a href="${esc(s.instagram)}">Instagram ↗</a>`:''}</div>
 </div><div class="wrap foot-bottom">© ${new Date().getFullYear()} Cvećara Mogli, Novi Sad ${s.demo?'<span>Probna prodavnica · cene su okvirne</span>':''}</div>`;
 counters();
}
function counters(){
 $('#count').textContent=cart.reduce((a,b)=>a+b.qty,0);
 $('#like-dot').hidden=!liked.length;
}
const bow=`<svg class="bow" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.4" aria-hidden="true"><path pathLength="1" d="M15 84C31 86 31 59 49 42C37 38 11 48 6 32S13 8 29 20Q53 37 50 44C49 32 83 2 90 20S86 44 53 41C66 56 63 82 87 77M48 42C23 48 11 29 8 35M51 41C80 48 82 32 92 34M45 44C37 55 36 79 23 89L24 81M53 42C57 59 61 83 81 86L78 79M48 38C43 35 41 46 49 46S58 35 48 38Z"/></svg>`;
const stamp=`<button class="seal" data-act="pair" aria-label="Sastavi par od cveća i sveća">
 <svg class="ring" viewBox="0 0 110 110" aria-hidden="true"><defs><path id="circ" d="M55 55m-40 0a40 40 0 1 1 80 0a40 40 0 1 1-80 0"/></defs><text><textPath href="#circ" textLength="250">SASTAVI PAR • CVEĆE I SVEĆE • </textPath></text></svg>${bow}</button>`;
function home(){
 const shots=[['bozuri','cvece','Sveže','cveće','Pogledaj bukete','Buket božura i ruža'],['masna','svece','Cvetne','sveće','Pogledaj sveće','Aranžman od cvetnih sveća']];
 return `<h1 class="sr">Cvećara Mogli — cveće i sveće u Novom Sadu</h1>
 <section class="hero" aria-label="Latice i fitilji">${shots.map(([file,c,t,u,l,alt],i)=>`
 <article class="shot ${c}"><img class="hero-photo" fetchpriority="high" src="/media/${file}.jpg" alt="${alt}">
 <div class="hero-copy"><h2>${t} <em>${u}</em></h2>${link('/'+c,l,'glass')}</div>
 <button class="detail" data-act="focus" aria-pressed="false" aria-label="${i?'Otkrij fitilj u cvetu':'Približi latice'}">${icon('plus')}</button>
 </article>`).join('')}${stamp}</section>
 <section class="feel wrap" id="poruke">
 ${tagline('Poklon prema poruci')}<h2>Šta želiš da <em>kažeš?</em></h2>
 <div class="pills">${moods.map((text,i)=>`<button data-mood="${i}" aria-pressed="false">${icon(['heart','flower','cake','mail','star'][i])} ${text}</button>`).join('')}</div>
 <div id="suggestion" aria-live="polite"></div>
 ${link('/ponuda','Pogledaj celu ponudu','textlink')}</section>
 <section class="duo wrap"><img loading="lazy" src="/media/lale.jpg" alt="Buket lala u cvećari">
 <div>${bow}${tagline('Mogli u paru')}<h2>Jedan buket,<br><em>dve priče.</em></h2><p>Uz svež buket odaberi i cvetove od voska. Spoji omiljene boje i dodaj nekoliko svojih reči.</p>${action('pair','Sastavi par')}</div>
 <img loading="lazy" src="/media/kajsija.jpg" alt="Cvetne sveće boje kajsije"></section>
 <div class="personal wrap">${tagline('Iz cvećare na Novom naselju')}<h2>Poklon po <em>tvojoj želji</em></h2><p>Ispričaj nam kome spremaš iznenađenje i koliko želiš da izdvojiš. Predložićemo cveće, boje i detalje za tu priliku.</p>${link('/kontakt?tema=Poklon%20po%20želji','Pošalji želje','textlink')}</div>`;
}
function cards(list){
 if(!list.length)return '<p class="empty">Trenutno nema proizvoda za ovaj izbor.</p>';
 return `<div class="grid">${list.map(p=>`<article class="card">
 <div class="picture"><button class="photo" data-item="${p.id}" aria-label="Pogledaj ${esc(p.name)}"><img loading="lazy" src="${p.image}" alt="${esc(p.name)}"></button>
 <button class="heart" data-fav="${p.id}" aria-label="Omiljeno – ${esc(p.name)}" aria-pressed="${liked.includes(p.id)}">${icon('heart')}</button>
 ${!p.available?'<span>Nije dostupno</span>':p.oldPrice?'<span>Akcija</span>':''}</div>
 <div class="product-line"><button data-item="${p.id}"><small>${categories[p.cat]}</small><h3>${esc(p.name)}</h3></button>
 <button class="add" data-item="${p.id}" aria-label="Izaberi ${esc(p.name)}">${icon('plus')}</button></div>
 <p class="price">${amount(p.price)} ${p.oldPrice?`<del>${amount(p.oldPrice)}</del>`:''}</p></article>`).join('')}</div>`;
}
function suggest(){
 $$('.pills [data-mood]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.mood===mood)));
 const list=products.filter(p=>p.available&&(mood<0||p.moods.includes(mood)));
 const phrases=['S tobom mi je i običan utorak praznik.','Za sve one sitnice koje pamtiš.','Neka ti se ostvari ona želja koju čuvaš za sebe.','Ne treba mi poseban dan da te obradujem.','Znam koliko truda stoji iza ovog trenutka.'];
 $('#suggestion').innerHTML=(mood<0?'':`<div class="phrase">„${phrases[mood]}“ <button class="under" data-act="note">Dodaj posvetu</button></div>`)+cards(list.slice(0,4));
 if(mood>=0)$('#suggestion .under').onclick=e=>{sessionStorage.setItem('card',phrases[mood]);e.currentTarget.textContent='Posveta sačuvana ✓'};
}
function catalog(){
 const all=page==='ponuda',fav=page==='omiljeno',title=fav?'Omiljeni proizvodi':all?'Cela ponuda':categories[page];
 const list=fav?products.filter(p=>liked.includes(p.id)):all?products:byCategory(page);
 const theme=page==='vencanja'?'Recite nam datum, mesto, omiljene boje i broj stolova. Zajedno ćemo osmisliti dekoraciju i bidermajer.':page==='bebe'?'Za doček bebe biramo nežne tonove, cveće i poklon po dogovoru. Napišite nam svoje želje.':'Opiši željeni aranžman, omiljene boje i budžet.';
 document.title=title+' | Cvećara Mogli';
 return `<section class="wrap inner"><div class="pagehead">${tagline('Cvećara Mogli')}<h1>${title}</h1></div>
 ${fav?'':`<div class="pills filters">${[['ponuda','Sve'],...Object.entries(categories)].map(([k,v])=>`<a class="${k===page?'selected':''}" href="/${k}">${v}</a>`).join('')}</div>`}
 ${list.length?`<div class="sort"><span>Prikazano · ${list.length} ${s.demo?' · Probne cene':''}</span><select id="sort" aria-label="Sortiraj proizvode"><option value="0">Preporučeno</option><option value="1">Najniža cena</option><option value="-1">Najviša cena</option></select></div><div id="results">${cards(list)}</div>`:fav?' <div class="empty">Sačuvaj aranžmane klikom na srce.<br>'+link('/ponuda','Pronađi poklon','textlink')+'</div>':''}
 ${fav?'':`<div class="commission"><h2>${page==='vencanja'||page==='bebe'?'Dogovorimo detalje':'Po tvojoj želji'}</h2><p>${theme}</p>${link('/kontakt?tema='+encodeURIComponent(title),'Pošalji upit')}</div>`}</section>`;
}
function about(){
 return `<section class="story wrap"><img src="/media/lale.jpg" alt="Lale u cvećari Mogli"><div>${tagline('O nama')}<h1>Sa cvećem je<br><em>sve lepše.</em></h1>
 <p class="lines">${esc(s.story||'Mogli je cvećara na Novom naselju u Novom Sadu. U našem izlogu naći ćeš dve vrste latica – one koje rastu u prirodi i one oblikovane od voska.')}</p>
 <p>Bukete, poklon-korpe i dekoracije možeš da izabereš iz ponude ili da osmisliš sa nama. Poklon preuzmi u cvećari ili nam prepusti dostavu u Novom Sadu.</p>${link('/kontakt','Upoznaj nas')}</div></section>`;
}
const contactFields=()=>field('Ime i prezime *','name','required maxlength="100" autocomplete="name"')+field('Telefon *','phone','type="tel" required autocomplete="tel" maxlength="32" placeholder="+381…"');
function contact(){
 const topic=new URLSearchParams(location.search).get('tema')||'Upit za cvećaru';
 return `<section class="wrap split"><div>${tagline('Kontakt')}<h1>Piši nam <em>ili svrati.</em></h1>
 <div class="info"><p>${icon('pin')} ${esc(s.address)}</p>${s.hours?`<p>${icon('clock')} ${esc(s.hours)}</p>`:''}<p>${icon('truck')} Dostava na teritoriji Novog Sada</p>
 ${s.email?`<a href="mailto:${esc(s.email)}">${icon('mail')} ${esc(s.email)}</a>`:''}${channelLinks()}${s.instagram?link(esc(s.instagram),'Instagram','textlink'):''}</div>
 <img class="contact-img" src="/media/ljiljani.jpg" alt="Cvetna korpa"></div>
 <form id="inquiry" class="panel"><h2>Pošalji upit</h2>${contactFields()}${field('Tema *','topic','required maxlength="90"',topic)}${area('Poruka *','note',1200,'','required')}
 <small>${s.demo?'Probni režim. Koristi izmišljene podatke. ':''}<a class="under" href="/privatnost">Korišćenje podataka</a></small>${submit('Pošalji upit')}</form></section>`;
}
function privacy(){
 return `<div class="reading wrap"><h1>Podaci i poručivanje</h1><h2>Potvrda porudžbine</h2><p>Posle slanja, cvećara proverava dostupnost, detalje izrade i termin. Konačan iznos sa dostavom dogovaramo pre potvrde. Za uplatu na račun sačekaj potvrdu cvećare.</p>
 <h2>Tvoji podaci</h2><p>Ime, kontakt, unete poruke i detalje porudžbine čuvamo u bazi cvećare da bismo odgovorili na upit ili pripremili i dostavili poklon. Za pregled, izmenu ili brisanje svojih podataka obrati se cvećari preko <a href="/kontakt" class="under">kontakt stranice</a>.</p><p>Korpa i omiljeni proizvodi čuvaju se u ovom pregledaču. Ako izabereš WhatsApp ili Viber, komunikacija se nastavlja u toj aplikaciji.</p></div>`;
}

function find(){
 dialog('Pretraga',`<h2>Pretraži ponudu</h2><input type="search" id="query" aria-label="Pretraga ponude" placeholder="Lale, sveće, korpe…" autofocus><div class="matches"></div>`,'drawer');
 const q=$('#query');
 const render=()=>{
 const text=plain(q.value.trim());
 $('.matches').innerHTML=products.filter(p=>plain([p.name,categories[p.cat],p.description].join(' ')).includes(text)).map(p=>`<button data-item="${p.id}" class="match"><img src="${p.image}" alt=""><span>${esc(p.name)}<small>${amount(p.price)}</small></span>${icon('arrow')}</button>`).join('')||'<p>Nema rezultata. Pokušaj drugi naziv.</p>';
 };
 q.oninput=render;render();q.focus();
}
function add(id,big=false,custom='',pair=false){
 const old=cart.find(x=>x.id===id&&x.big===big&&x.custom===custom&&x.pair===pair);
 if(old)old.qty=Math.min(99,old.qty+1);else cart.push({id,big,custom,pair,qty:1});
 persist();
}
function persist(){
 save('cart',cart);counters();
 if(page!=='porucivanje')return;
 if(!cart.length||!$('#checkout')){render();return}
 $$('.checkout-side .cart-row').forEach(el=>el.remove());
 $('.checkout-side h2').insertAdjacentHTML('afterend',lines(false));
 updateTotal();
}
function item(id){
 const p=product(id),wax=p.cat==='svece';
 dialog(p.name,`<div class="item-main">
 <img src="${p.image}" alt="${esc(p.name)}"><form id="product">
 ${tagline(categories[p.cat])}<h2>${esc(p.name)}</h2><strong id="item-price">${amount(p.price)}</strong>
 <p>${esc(p.description)}</p>
 ${p.available?`${p.large?`<label>Veličina<select name="size"><option value="0">Standardna — ${amount(p.price)}</option><option value="1">Velika — ${amount(p.large)}</option></select></label>`:''}
 ${p.custom?`<details class="customize"><summary>${icon('flower')} Prilagodi aranžman ${icon('down')}</summary>
 ${field('Željene boje','colors','maxlength="70" placeholder="Npr. nežno roze i bela"')}
 ${field(wax?'Miris sveća':'Vrste cveća','kind','maxlength="80"')}
 ${field('Pakovanje i drugi detalji','pack','maxlength="170"')}<small>Želje usklađujemo sa ponudom i cenom. Sve izmene potvrđujemo telefonom.</small></details>`:''}
 ${s.demo?'<small>Probna cena</small>':''}${submit('Dodaj u korpu')}`:'<p>Trenutno nije dostupno.</p>'+link('/kontakt','Pošalji upit')}
 </form></div>`,'item-view');
 const f=$('#product');
 if(f.elements.size)f.elements.size.onchange=e=>$('#item-price').textContent=amount(e.target.value==='1'?p.large:p.price);
 f.onsubmit=e=>{
   e.preventDefault();
   const v=Object.fromEntries(new FormData(f));
   const custom=[['Boje',v.colors],[wax?'Miris':'Cveće',v.kind],['Detalji',v.pack]].filter(x=>x[1]?.trim()).map(x=>x.join(': ')).join(' · ');
   add(id,v.size==='1',custom);basket();
 };
}
function makePair(){
 const groups=inPair();
 if(groups.some(g=>!g.length))return dialog('Sastavi par','<h2>Poklon u paru</h2><p>Za kombinaciju cveća i sveća javi nam se da dogovorimo dostupnost.</p>'+link('/kontakt','Kontakt'));
 dialog('Poklon u paru',`<div class="pair-wrap">${tagline('Poklon u paru')}<h2>Sastavi svoj <em>par</em></h2>
 <div class="pair-pics">${groups.map((g,i)=>`<label><img alt=""><span>${i?'Cvetne sveće':'Sveže cveće'}</span><select>${options(Object.fromEntries(g.map(p=>[p.id,p.name])))}</select></label>`).join('')}<span class="tie">${bow}</span></div>
 <p id="pair-price"></p>${action('addpair','Dodaj oba u korpu')}</div>`,'pair-view');
 const picks=$$('.pair-pics select');
 function show(){
   const ps=picks.map(x=>product(x.value));
   $$('.pair-pics img').forEach((el,i)=>{el.src=ps[i].image;el.alt=ps[i].name});
   $('#pair-price').textContent=amount(ps[0].price+ps[1].price)+(s.demo?' · Probni iznos':'');
 }
 picks.forEach(x=>x.onchange=show);
 $('[data-act="addpair"]').onclick=()=>{picks.forEach(x=>add(x.value,false,'',true));basket()};
 show();
}
function cartData(){
 return cart.map(i=>{
 const p=product(i.id);
 return {...i,price:i.big?p.large:p.price};
 });
}
function subtotal(){return cartData().reduce((v,i)=>v+i.price*i.qty,0)}
function lines(edit){
 return cartData().map((i,n)=>{
 const p=product(i.id);
 return `<div class="cart-row"><img src="${p.image}" alt="">
 <div><h3>${esc(p.name)}${i.big?' · veliki':''}</h3>${i.pair?'<small>Poklon u paru</small>':''}<small>${esc(i.custom)}</small>
 ${edit?`<div class="quantity"><button data-adjust="-1" data-index="${n}" aria-label="Smanji količinu">−</button>${i.qty}<button data-adjust="1" data-index="${n}" aria-label="Povećaj količinu">+</button></div>
 <button data-adjust="0" data-index="${n}" class="under">Ukloni</button>`:'× '+i.qty}</div><strong>${amount(i.price*i.qty)}</strong></div>`;
 }).join('');
}
function basket(){
 dialog('Korpa',`<h2>Tvoja korpa</h2>${!cart.length?'<p>Korpa je prazna.</p>'+link('/ponuda','Istraži ponudu'):`${lines(true)}<div class="total">Proizvodi <strong>${amount(subtotal())}</strong></div>
 <p>${s.demo?'Probne cene · ':''}Dostava i preuzimanje u sledećem koraku.</p>
 ${link('/porucivanje','Nastavi na poručivanje')}<button class="under more-shopping" data-act="close">Nastavi kupovinu</button>`}`,'drawer');
}
function checkout(){
 if(!cart.length)return '<section class="wrap inner empty"><h1>Korpa je prazna</h1>'+link('/ponuda','Pronađi poklon')+'</section>';
 return `<form id="checkout" class="wrap split checkout">
 <div><h1>Poručivanje</h1>${s.demo?'<p class="demo">Probna prodavnica. Cene su okvirne. Za probu koristi izmišljene podatke.</p>':''}
 <div class="formrow">${contactFields()}</div>
 <label>Način preuzimanja<select name="delivery">${options(deliveries)}</select></label>
 <div id="address">${field('Ulica, broj i deo Novog Sada *','address','required maxlength="250" autocomplete="street-address"')}${field('Primalac i kontakt ako je poklon za drugu osobu','recipient','maxlength="120"')}</div>
 ${field('Željeni datum *','when','type="date" required min="'+today()+'"')}
 <label>Način plaćanja<select name="payment">${options(payments)}</select></label>
 <small id="bank"></small>
 ${area('Posveta uz poklon','card',400,sessionStorage.getItem('card')||'')}${area('Napomena, željeni termin ili dodatne želje','note')}</div>
 <div class="panel checkout-side"><h2>Tvoj izbor</h2>${lines(false)}
 <button type="button" data-act="cart" class="under">Izmeni korpu</button>
 <div id="total"></div><p>Porudžbinu i termin potvrđujemo telefonom. ${s.fee===''?'Troškove dostave dogovaramo pre potvrde.':''}</p>
 <small><a href="/privatnost" target="_blank" class="under">Kako koristimo podatke</a></small>
 ${submit(s.demo?'Pošalji probnu porudžbinu':'Pošalji porudžbinu')}
 ${s.whatsapp||s.viber?'<hr><h3>Ili naruči porukom</h3><div id="chat"></div>':''}</div></form>`;
}
const fee=mode=>mode==='pickup'?0:s.fee===''?null:Number(s.fee);
function updateTotal(){
 const f=$('#checkout');if(!f)return;
 const v=Object.fromEntries(new FormData(f)), pick=v.delivery==='pickup',extra=fee(v.delivery);
 $('#address').hidden=pick; f.elements.address.required=!pick;
 f.elements.payment.options[0].text=pick?'Pri preuzimanju':'Pouzećem';
 $('#bank').textContent=v.payment==='bank'?'Sačekaj potvrdu pre uplate. '+(s.bank||'Podatke za uplatu šaljemo uz potvrdu.'):'';
 $('#total').innerHTML=`<p>${pick?'Preuzimanje · '+esc(s.address):'Dostava · '+(extra===null?'po dogovoru':amount(extra))}</p><div class="total">${extra===null?'Bez dostave':'Ukupno'}<strong>${amount(subtotal()+(extra||0))}</strong></div>`;
 if($('#chat')){
   const msg='Zdravo, želim da naručim: '+cartData().map(i=>i.qty+' × '+product(i.id).name+(i.big?' (veliki)':'')+(i.pair?' (u paru)':'')+' '+i.custom).join(', ')+'. '+deliveries[v.delivery]+' '+v.when+'. '+f.elements.payment.selectedOptions[0].text+'. Iznos '+amount(subtotal()+(extra||0))+(extra===null?' + dostava.':'.');
   $('#chat').innerHTML=channelLinks(msg)+'<small>U aplikaciji dopiši kontakt, posvetu i adresu. '+(s.viber?'Za Viber prvo kopiraj izbor.':'')+'</small>'+(s.viber?'<button type="button" class="under" id="copy">Kopiraj izbor</button>':'');
   if($('#copy'))$('#copy').onclick=async e=>{try{await navigator.clipboard.writeText(msg);e.target.textContent='Kopirano ✓'}catch{e.target.outerHTML='<textarea readonly>'+esc(msg)+'</textarea>'}};
 }
}
async function send(e){
 e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f)),order=f.id==='checkout';
 if(!phoneOK(v.phone))return errorText(f,'Proveri broj telefona.');
 const b=$('[type="submit"]',f);b.disabled=true;
 try{
  if(order){v.items=cartData();v.fee=fee(v.delivery);v.total=subtotal()+(v.fee||0)}
  const r=await api(order?'order':'inquiry',v);
  if(order){cart=[];save('cart',cart);counters();sessionStorage.removeItem('card')}
  main.innerHTML=`<section class="wrap success">${icon('check')}${tagline(r.demo?'Probni režim':'Cvećara Mogli')}<h1>${order?'Porudžbina je zabeležena.':'Upit je zabeležen.'}</h1><p>Broj zahteva <b>${r.id}</b></p>
  <p>${r.demo?'Zahtev je sačuvan u panelu kao proba. Nema stvarne naplate niti isporuke.':'Javićemo se na navedeni broj radi dogovora.'}</p>${order&&v.payment==='bank'&&!r.demo?'<p>Sačekaj našu potvrdu pre uplate.</p>':''}${link('/','Nazad na početnu')}</section>`;
  window.scrollTo(0,0);
 }catch(err){b.disabled=false;errorText(f,err.message)}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a'), menu=$('.more');
 if(menu&&!menu.contains(e.target))menu.open=false;
 if(!b)return;
 const d=b.dataset;
 if(d.act==='nav')dialog('Meni','<nav class="mobile-menu">'+$('#head').mobile+'</nav>','drawer left');
 if(d.act==='close')overlay.close();
 if(d.act==='focus'){
  const on=b.getAttribute('aria-pressed')==='true';
  b.setAttribute('aria-pressed',String(!on));b.closest('.shot').classList.toggle('zoomed',!on);
 }
 if(d.act==='search')find();
 if(d.act==='cart')basket();
 if(d.act==='pair')makePair();
 if(d.mood!=null){mood=mood===+d.mood?-1:+d.mood;suggest()}
 if(d.item)item(d.item);
 if(d.fav){
  const has=liked.includes(d.fav);
  liked=has?liked.filter(x=>x!==d.fav):[...liked,d.fav];save('liked',liked);
  b.setAttribute('aria-pressed',String(!has));counters();notice(has?'Uklonjeno iz omiljenih':'Sačuvano u omiljenim');
  if(page==='omiljeno')render();
 }
 if(d.adjust!=null){
  const row=cart[+d.index];
  if(!+d.adjust||row.qty+(+d.adjust)<=0)cart.splice(+d.index,1);else row.qty=Math.min(99,row.qty+(+d.adjust));
  persist();basket();
 }
});
overlay.onclick=e=>{if(e.target===overlay){const r=overlay.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)overlay.close()}};
function render(){
 const route={'':home,'o-nama':about,kontakt:contact,privatnost:privacy,porucivanje:checkout}[page]||catalog;
 main.innerHTML=route();
 if(page&&$('h1'))document.title=$('h1').textContent+' | Cvećara Mogli';
 if($('#suggestion'))suggest();
 if($('#sort'))$('#sort').onchange=e=>{
  const list=page==='ponuda'?[...products]:page==='omiljeno'?products.filter(p=>liked.includes(p.id)):byCategory(page);
  $('#results').innerHTML=cards(list.sort((a,b)=>(a.price-b.price)*Number(e.target.value)));
 };
 if($('#checkout')){$('#checkout').onchange=updateTotal;updateTotal()}
 if($('#inquiry, #checkout'))$('#inquiry, #checkout').onsubmit=send;
}
try{
 const data=await api('catalog');s=data.settings;products=data.products;
 const before=cart.length;
 cart=cart.filter(i=>product(i.id)?.available&&(!i.big||product(i.id).large));
 liked=liked.filter(id=>product(id));
 if(before!==cart.length){save('cart',cart);notice('Nedostupni artikli su uklonjeni iz korpe.')}
 header();render();
}catch(err){
 console.error(err);main.innerHTML='<div class="empty">Ponuda trenutno nije dostupna. <a class="under" href="/">Pokušaj ponovo</a></div>';
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
