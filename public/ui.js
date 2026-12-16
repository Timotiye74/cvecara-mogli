import {esc} from './shared.js';
const shapes={
heart:'<path d="M20 4.7a5.6 5.6 0 0 0-8 0 5.7 5.7 0 0 0-8.1 8L12 21l8.1-8.3a5.65 5.65 0 0 0-.1-8Z"/>',
bag:'<path d="M4 7.5h16l1.2 14H2.8zM8.2 9V5.8a3.8 3.8 0 1 1 7.6 0V9"/>',
search:'<circle cx="10.5" cy="10.5" r="7.7"/><path d="m16 16 5.4 5.4"/>',
truck:'<path d="M2 17V5h12v12H8m6-9h4l4 5v4h-2m-6 0h2M2 17h2"/><circle cx="6" cy="17.5" r="2.2"/><circle cx="18" cy="17.5" r="2.2"/>',
pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
arrow:'<path d="M2 12h19m-7-7 7 7-7 7"/>',
down:'<path d="m6 9 6 6 6-6"/>',
menu:'<path d="M2 5h20M2 12h20M2 19h15"/>',
x:'<path d="m5 5 14 14M19 5 5 19"/>',
plus:'<path d="M4 12h16M12 4v16"/>',
minus:'<path d="M4 12h16"/>',
zoom:'<circle cx="10" cy="10" r="7.5"/><path d="M7 10h6m-3-3v6m6 3 5 5"/>',
mail:'<rect x="2" y="4.5" width="20" height="15" rx="2.2"/><path d="m3 6 9 7 9-7"/>',
cake:'<path d="M4 21v-9a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9M2 21h20M4 15q2 3 4 0 2 3 4 0 2 3 4 0 2 3 4 0M8 10V7m4 3V6m4 4V7M12 3V2M8 4V3m8 1V3"/>',
flower:'<path d="M12 14C4 13 5 7 5 4l4 2 3-4 3 4 4-2c0 4-1 10-7 10Zm0 0v8M4 15q6 0 8 7-7-1-8-7Zm16 0q-5 0-8 7 7-1 8-7ZM9 6l3 4 3-4"/>',
star:'<path d="M10 4q0 8 8 9-8 1-8 9-1-8-8-9 7-1 8-9Zm8-3q0 4 4 5-4 0-4 5-1-5-5-5 4-1 5-5Z"/>',
gift:'<path d="M4 11v10h16V11M2 7h20v4H2zM12 7v14M12 7C3 7 4 2 7 2c3 0 5 5 5 5s2-5 5-5c3 0 4 5-5 5Z"/>',
check:'<path d="m3 12 6 6L21 5"/>',
clock:'<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 3"/>',
phone:'<path d="M5 2h4l1 6-3 2c2 4 3 5 7 7l2-3 6 1v4q0 4-7 2Q5 18 3 9 1 2 5 2Z"/>',
closeup:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>'
};
export function icon(n){return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[n]}</svg>`}
export const logo=s=>`<a class="brand ${s.logo?'custom':''}" href="/" aria-label="Cvećara Mogli – početna"><img src="${esc(s.logo||'/media/logo.png')}" alt="Cvećara Mogli – sa cvećem je sve lepše"></a>`;
export const $=(sel,parent=document)=>parent.querySelector(sel);
export const $$=(sel,parent=document)=>[...parent.querySelectorAll(sel)];
let timer;
export function notice(message){
 const t=$('#toast');t.textContent=message;t.classList.add('active');clearTimeout(timer);
 timer=setTimeout(()=>t.classList.remove('active'),3000);
}
export const errorText=(f,m)=>{const p=$('.error',f);p.textContent=m;p.scrollIntoView({block:'nearest'})};
export function field(label,name,opts='',value=''){
 return `<label>${label}<input name="${name}" ${opts} value="${esc(value)}"></label>`;
}
export const area=(label,name,max=1200,value='',required='')=>`<label>${label}<textarea name="${name}" maxlength="${max}" rows="3" ${required}>${esc(value)}</textarea></label>`;
export const options=(entries,current)=>Object.entries(entries).map(([k,v])=>`<option value="${esc(k)}" ${String(current)===k?'selected':''}>${esc(v)}</option>`).join('');
export const submit=label=>`<p class="error" role="alert"></p><button type="submit" class="btn">${label} ${icon('arrow')}</button>`;
