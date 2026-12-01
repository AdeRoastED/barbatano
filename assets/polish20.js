'use strict';
(()=>{
 const en=document.documentElement.lang==='en';
 // Only explicit language choices are remembered. Direct page links retain their language.
 const key='barbatano-language';
 try{if(!en && document.body.dataset.route==='home' && location.pathname.endsWith('/') && localStorage.getItem(key)==='en'){location.replace(new URL('en/index.html',location.href));return;}}catch{}
 document.querySelectorAll('.footer-language a').forEach(a=>a.addEventListener('click',()=>{try{localStorage.setItem(key,a.hreflang==='en'?'en':'it')}catch{}}));
 const map=document.querySelector('.agency-map');
 if(map){const load=map.querySelector('.map-load'),unload=map.querySelector('.map-unload'),frame=map.querySelector('.map-frame');load.addEventListener('click',()=>{const iframe=document.createElement('iframe');iframe.title=en?'Agency location on Google Maps':'Posizione dell’agenzia su Google Maps';iframe.referrerPolicy='no-referrer';iframe.src=load.dataset.map;frame.replaceChildren(iframe);frame.hidden=false;unload.hidden=false;load.disabled=true;unload.focus();});unload.addEventListener('click',()=>{frame.replaceChildren();frame.hidden=true;unload.hidden=true;load.disabled=false;load.focus();});}
 document.querySelector('.summary-print')?.addEventListener('click',()=>window.print());
 const dialog=document.querySelector('#photo-modal20');if(!dialog)return;
 const gallery=document.querySelector('.portfolio'),story=document.querySelector('.story-photos'),image=dialog.querySelector('.photo-modal-img'),counter=dialog.querySelector('.photo-modal-count');let index=0,album=[],opener=null,wasPlaying=false,startX=null;
 function show(i){index=(i+album.length)%album.length;image.src=album[index].src;image.alt=album[index].alt;counter.textContent=(en?'Photo ':'Foto ')+(index+1)+' / '+album.length;}
 function open(i,items,trigger){album=items;opener=trigger;const pause=gallery?.querySelector('.slide-pause');wasPlaying=pause?.getAttribute('aria-pressed')==='false';if(wasPlaying)pause.click();show(i);dialog.showModal();dialog.querySelector('.close').focus();}
 gallery?.querySelector('.photo-expand')?.addEventListener('click',e=>{const slides=[...gallery.querySelectorAll('.portfolio-slide')];open(Math.max(0,slides.findIndex(x=>x.classList.contains('active'))),slides,e.currentTarget);});
 const buttons=[...document.querySelectorAll('.story-expand')];buttons.forEach((b,i)=>b.addEventListener('click',()=>open(i,buttons.map(x=>x.querySelector('img')),b)));
 dialog.querySelector('.photo-modal-prev').onclick=()=>show(index-1);dialog.querySelector('.photo-modal-next').onclick=()=>show(index+1);
 dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1));}});
 image.addEventListener('touchstart',e=>{startX=e.touches.length===1?e.touches[0].clientX:null;},{passive:true});image.addEventListener('touchend',e=>{if(startX!==null){const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>55)show(index+(dx<0?1:-1));}startX=null;},{passive:true});
 dialog.addEventListener('close',()=>{if(wasPlaying)gallery.querySelector('.slide-pause').click();opener?.focus({preventScroll:true});});
})();
