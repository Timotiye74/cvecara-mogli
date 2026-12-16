export const categories={
  cvece:'Cvetni aranžmani', svece:'Aranžmani od sveća', biljke:'Sobne biljke',
  korpe:'Poklon-korpe', bebe:'Pokloni za bebe', vencanja:'Dekoracije za venčanja'
};
export const moods=['Volim te','Hvala ti','Srećan rođendan','Mislim na tebe','Čestitam'];
export const statuses=['Novo','Potvrđeno','U pripremi','Spremno','Na dostavi','Završeno','Otkazano'];
export const payments={cash:'Pouzećem',bank:'Uplata na račun'};
export const deliveries={delivery:'Dostava u Novom Sadu',pickup:'Lično preuzimanje'};
export const amount=n=>Number(n).toLocaleString('sr-Latn-RS')+' RSD';
export const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Belgrade'}).format(new Date());
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export const plain=t=>t.toLowerCase().replaceAll('đ','dj').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
export const phoneOK=s=>/^\+?[\d ()/-]+$/.test(s) && /^(?:\d{7,15})$/.test(s.replace(/\D/g,''));
export const phoneIntl=s=>s.replace(/\D/g,'').replace(/^00/,'').replace(/^0/,'381');
export async function api(path,body){
  const res=await fetch('/api/'+path,body===undefined?{cache:'no-store'}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const obj=await res.json();
  if(!res.ok) throw Object.assign(new Error(obj.error||'Zahtev nije uspeo.'),{status:res.status});
  return obj;
}
