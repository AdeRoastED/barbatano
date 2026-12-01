'use strict';
(()=>{
 const en=document.documentElement.lang==='en', t=(it,eng)=>en?eng:it;
 const eur=new Intl.NumberFormat(en?'en-IE':'it-IT',{style:'currency',currency:'EUR'});
 document.querySelectorAll('.calc').forEach(form=>{
  function calculate(e){e?.preventDefault();const out=form.querySelector('.calc-result');if(!form.reportValidity())return;
   const d=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,Number(v)]));
   if(Object.values(d).some(v=>!Number.isFinite(v)||v<0))return;
   if(form.dataset.calc==='mortgage'){
    const principal=d.price-d.deposit;if(principal<0){out.textContent=t('L’anticipo non può superare il prezzo.','Down payment cannot exceed the price.');return;}
    const r=d.rate/1200,n=d.years*12,payment=r===0?principal/n:principal*r/-Math.expm1(-n*Math.log1p(r));
    out.textContent=t('Rata mensile: ','Monthly payment: ')+eur.format(payment)+'\n'+t('Capitale finanziato: ','Loan amount: ')+eur.format(principal)+'\n'+t('Interessi totali indicativi: ','Estimated total interest: ')+eur.format(Math.max(0,payment*n-principal));
   }else{const extra=d.tax+d.notary+d.agency+d.other;out.textContent=t('Budget complessivo: ','Total budget: ')+eur.format(d.price+extra)+'\n'+t('Spese inserite: ','Entered costs: ')+eur.format(extra);}
  }
  form.addEventListener('submit',calculate);calculate();
 });
 document.querySelector('.summary-download')?.addEventListener('click',()=>{
  const summary=document.querySelector('.wizard-summary')?.textContent;if(!summary?.trim())return;
  const data='BARBATANO — '+t('Riepilogo immobile','Property summary')+'\n\n'+summary+'\n\n'+t('Non costituisce una valutazione immobiliare. Contatti: 011 18733164.','Not a property valuation. Contact: +39 011 18733164.')+'\n';
  const url=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='Barbatano-'+t('riepilogo','summary')+'.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
 });
 document.querySelector('.share-page')?.addEventListener('click',async()=>{
  const status=document.querySelector('.share-status'),url=location.href.split('#')[0];
  if(navigator.share){try{await navigator.share({title:document.title,url});return;}catch(e){if(e.name==='AbortError')return;}}
  try{await navigator.clipboard.writeText(url);status.textContent=t('Link copiato.','Link copied.');}catch{status.textContent=url;}
 });
 // Progressive enhancement: content stays readable without animation or JavaScript.
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&'IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){entry.target.classList.add('premium-visible');observer.unobserve(entry.target);}}, {threshold:.1});
  document.querySelectorAll('.portal-card,.journey li,.tool-card,.story-photos figure,.premium-inner').forEach(el=>observer.observe(el));
 }
})();
