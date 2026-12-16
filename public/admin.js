import {api,categories,statuses,payments,deliveries,amount,moods,esc} from './shared.js';
import {logo,icon,$,field,area,submit,errorText,notice,options} from './ui.js';

let state,tab='orders',filter='',current=null;
const tabs={orders:'Porudžbine',requests:'Upiti',products:'Proizvodi',settings:'Podaci cvećare',password:'Lozinka'};
const main=$('main'),nav=$('#sections');
const checked=(key,title,value)=>`<label><input type="checkbox" name="${key}" ${value?'checked':''}>${title}</label>`;
const pwd=(title,key='password',auto='new-password')=>field(title,key,'type="password" minlength="12" maxlength="128" required autocomplete="'+auto+'"');
function auth(){
 return `<form class="panel login" data-form="${state.setup?'setup':'login'}"><h2>${state.setup?'Prvi pristup':'Prijava'}</h2>
 ${state.setup?'<p>Postavi lozinku za upravljanje cvećarom. Izaberi najmanje 12 znakova i sačuvaj lozinku na sigurnom mestu.</p>'+pwd('Nova lozinka')+pwd('Ponovi lozinku','repeat'):pwd('Lozinka','password','current-password')}
 ${submit(state.setup?'Postavi lozinku':'Prijavi se')}</form>`;
}
const price=r=>r.items.length?amount(r.total)+(r.fee===null?' + dostava':''):'';
function requests(){
 const list=state.requests.filter(r=>(r.type==='upit')===(tab==='requests')&&(filter===''||r.status===+filter));
 return `<div class="toolbar"><h2>${tabs[tab]} (${list.length})</h2><select aria-label="Filter po statusu" id="filter"><option value="">Svi statusi</option>${options(statuses,filter)}</select><button class="secondary" data-act="refresh">Osveži</button></div>
 ${list.length?list.map(request).join(''):'<p class="empty">Nema zahteva u ovom prikazu.</p>'}`;
}
function request(r){
 const text=(k,v)=>v?`<p><b>${k}</b><br>${esc(v)}</p>`:'';
 return `<details class="details-card">
 <summary class="order-top"><div><small>${r.demo?'PROBA · ':''}${r.id} · ${new Date(r.date).toLocaleString('sr-Latn-RS')}</small>
 <strong>${esc(r.name)}</strong> ${esc(r.topic||r.when||'')}</div>
 <span>${r.paid?'Plaćeno · ':''}${price(r)}</span><span class="status-label">${statuses[r.status]}</span>${icon('down')}</summary>
 <div class="request-body"><div><a class="under" href="tel:${esc(r.phone)}">${esc(r.phone)}</a>
 ${text('Način preuzimanja',deliveries[r.delivery])}${text('Adresa',r.address)}${text('Primalac',r.recipient)}${text('Željeni datum',r.when)}
 ${text('Plaćanje',r.payment==='cash'&&r.delivery==='pickup'?'Pri preuzimanju':payments[r.payment])}
 ${text('Poruka',r.note)}${text('Posveta',r.card)}</div>
 <div>${r.items.map(i=>text(i.qty+' × '+esc(i.name)+(i.big?' · veliki':'')+(i.pair?' · u paru':''),amount(i.qty*i.price)+(i.custom?' — '+i.custom:''))).join('')}
 ${r.type==='porudžbina'?text('Dostava',r.fee===null?'Po dogovoru':amount(r.fee))+text('Iznos',price(r)):''}</div></div>
 <form class="status" data-form="status"><input name="id" type="hidden" value="${r.id}"><select name="status" aria-label="Status">${options(statuses,r.status)}</select>${r.items.length?checked('paid','Plaćeno',r.paid):''}${submit('Sačuvaj')}</form></details>`;
}
function products(){
 return `<div class="toolbar"><h2>Proizvodi (${state.products.length})</h2><button class="btn" data-act="new">${icon('plus')} Dodaj proizvod</button></div>
 <div class="list">${state.products.map(p=>`<button class="row" data-id="${p.id}"><img src="${p.image}" alt=""><div><b>${esc(p.name)}</b><small>${categories[p.cat]}${p.oldPrice?' · Akcija':''}</small></div>
 <strong>${amount(p.price)}</strong><small class="status-label">${p.hidden?'Skriveno':p.available?'Dostupno':'Nedostupno'}</small>${icon('arrow')}</button>`).join('')}</div>`;
}
function upload(label,path,required=false){
 return `<label>${label}<input type="file" accept="image/png,image/jpeg,image/webp" name="photo" ${required?'required':''}></label><img class="preview" ${path?'src="'+path+'"':'hidden'} alt="Pregled slike"><small>JPG, PNG ili WebP do 6 MB</small>`;
}
function product(){
 const p=current;
 return `<form class="panel" data-form="product"><div class="toolbar"><h2>${p.id?'Uredi proizvod':'Novi proizvod'}</h2><button type="button" class="secondary" data-act="back">Odustani</button></div>
 ${field('Naziv *','name','required maxlength="90"',p.name)}
 <label>Kategorija<select name="cat">${options(categories,p.cat)}</select></label>
 ${area('Opis *','description',1200,p.description,'required')}
 ${upload('Fotografija proizvoda',p.image,!p.id)}
 <div class="formrow">${field('Prodajna cena (RSD) *','price','type="number" min="1" max="1000000" required',p.price)}
 ${field('Prethodna cena za akciju','oldPrice','type="number" min="1" max="1000000"',p.oldPrice||'')}</div>
 ${field('Cena velike verzije (opciono)','large','type="number" min="1" max="1000000"',p.large||'')}
 <fieldset><legend>Izbor prema poruci</legend><div class="checkset">${moods.map((m,i)=>checked('m'+i,m,p.moods?.includes(i))).join('')}</div></fieldset>
 ${checked('available','Dostupno za poručivanje',p.available)}
 ${checked('hidden','Sakrij iz ponude i sačuvaj samo u panelu',p.hidden)}
 ${checked('custom','Kupac može da prilagodi aranžman',p.custom)}
 ${submit('Sačuvaj proizvod')}</form>`;
}
function settings(){
 const s=state.settings;
 const input=(l,k,opts='')=>field(l,k,opts+' maxlength="500"',s[k]);
 return `<form class="panel" data-form="settings"><h2>Podaci cvećare</h2>
 ${checked('demo','Probna prodavnica',s.demo)}
 <small>Isključi probni režim tek kad proveriš cene, ponudu, način naplate i kontakt podatke. Zahtevi poslati tokom probe uvek ostaju označeni.</small>
 <h3>Kontakt</h3>${input('Adresa *','address','required')}${input('Radno vreme','hours')}
 <div class="formrow">${input('Telefon','phone','type="tel"')}${input('E-mail','email','type="email"')}</div>
 <div class="formrow">${input('WhatsApp','whatsapp','type="tel" placeholder="+381…"')}${input('Viber','viber','type="tel" placeholder="+381…"')}</div>
 <small>Sačuvaj broj sa pozivnim brojem da prikažeš odgovarajuće dugme na sajtu.</small>
 ${input('Instagram profil','instagram','type="url" placeholder="https://www.instagram.com/…"')}
 <h3>Dostava i plaćanje</h3>${input('Dostava za Novi Sad (RSD)','fee','type="number" min="0" max="1000000" placeholder="Po dogovoru"')}
 <small>Prazno polje znači dogovor, a 0 besplatnu dostavu.</small>
 ${area('Javni podaci za uplatu na račun','bank',500,s.bank)}
 <h3>O nama</h3>${area('Priča cvećare','story',4000,s.story)}${upload('Logo',s.logo||'/media/logo.png')}
 ${s.logo?checked('original','Vrati originalni logo',false):''}${submit('Sačuvaj izmene')}</form>`;
}
function render(){
 $('#logout').hidden=!state.logged;
 $('#mark').innerHTML=logo(state.settings||{});
 nav.innerHTML=state.logged?Object.entries(tabs).map(([id,label])=>{
   const count=['requests','orders'].includes(id)&&state.requests.filter(r=>(r.type==='upit')===(id==='requests')&&!r.status).length;
   return `<button data-tab="${id}" class="${id===tab?'active':''}">${label}${count?' ('+count+')':''}</button>`;
 }).join(''):'';
 if(!state.logged){main.innerHTML=auth();return}
 main.innerHTML=tab==='settings'?settings():tab==='products'?current?product():products():tab==='password'?
 `<form class="panel login" data-form="password"><h2>Promena lozinke</h2>${pwd('Trenutna lozinka','old','current-password')}${pwd('Nova lozinka')+pwd('Ponovi novu lozinku','repeat')}${submit('Sačuvaj i odjavi me')}</form>`:requests();
 if($('#filter'))$('#filter').onchange=e=>{filter=e.target.value;render()};
 const input=$('[name="photo"]');
 if(input)input.onchange=()=>{
   const file=input.files[0];
   if(!file)return;
   const preview=$('.preview');
   if(preview.src.startsWith('blob:'))URL.revokeObjectURL(preview.src);
   preview.src=URL.createObjectURL(file);preview.hidden=false;
 };
}
async function refresh(){
 try{state=await api('admin');render()}catch{main.textContent='Nije moguće učitati panel. Osveži stranicu.'}
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 const {act,id,tab:section}=b.dataset;
 if(b.id==='logout'){await api('logout',{});current=null;await refresh();return}
 if(section||act==='refresh'||act==='back'){
   if(section){tab=section;filter=''}
   current=null;await refresh();
 }else if(id||act==='new'){
  current=id?state.products.find(p=>p.id===id):{available:true,custom:true};
  render();window.scrollTo(0,0);
 }
});
async function photo(file){
 if(file.size>6291456)throw new Error('Slika mora biti manja od 6 MB.');
 const res=await fetch('/api/admin/upload',{method:'POST',body:file});
 const o=await res.json();if(!res.ok)throw new Error(o.error);
 return o.image;
}
document.addEventListener('submit',async e=>{
 e.preventDefault();const f=e.target,kind=f.dataset.form;
 const btn=$('[type=submit]',f);
 if(btn.disabled)return;
 btn.disabled=true;
 try{
  const v=Object.fromEntries(new FormData(f));
  if((kind==='setup'||kind==='password')&&v.password!==v.repeat)throw new Error('Lozinke se ne poklapaju.');
  delete v.repeat;
  if(kind==='product'){
    const img=v.photo.size?await photo(v.photo):current.image;
    const tags=moods.map((m,i)=>i).filter(i=>v['m'+i]);
    await api('admin/product',{id:current.id,name:v.name,cat:v.cat,description:v.description,image:img,
    price:+v.price,oldPrice:+v.oldPrice,large:+v.large,custom:!!v.custom,available:!!v.available,hidden:!!v.hidden,moods:tags});
    current=null;
  }else if(kind==='settings'){
    const img=v.original?'':v.photo.size?await photo(v.photo):state.settings.logo;
    delete v.photo;await api('admin/settings',{...v,logo:img,demo:!!v.demo});
  }else if(kind==='status')await api('admin/status',{...v,status:+v.status,paid:!!v.paid});
  else await api(kind==='password'?'admin/password':kind,v);
  await refresh();notice(kind==='login'?'Prijavljeni ste.':'Sačuvano.');
  window.scrollTo(0,0);
 }catch(err){
  if(err.status===401&&kind!=='login'&&kind!=='password'){await refresh();notice('Prijavite se ponovo.')}
  else errorText(f,err.message);
  btn.disabled=false;
 }
});
await refresh();
