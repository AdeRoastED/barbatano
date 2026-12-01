'use strict';
const english = document.documentElement.lang === 'en';
// Local preview: the live catalog will be connected to the future administration panel.
const search = document.querySelector('#search');
search?.addEventListener('submit', event => {
  event.preventDefault();
  document.querySelector('#result').textContent = (english ? 'The catalogue is not live yet. No listings have been published in this preview.' : 'Il catalogo non è ancora attivo. Nessun annuncio è stato pubblicato in questa anteprima.');
});
const detail = document.querySelector('#detail');
let dialogTrigger = null;
function openDialog(dialog, trigger) {
  if (!dialog || dialog.open) return;
  dialogTrigger = trigger;
  dialog.showModal();
  dialog.querySelector('.close')?.focus({preventScroll:true});
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => { dialogTrigger?.focus({preventScroll:true}); dialogTrigger = null; });
}
for (const trigger of document.querySelectorAll('.listing .link, .listing-media')) {
  trigger.addEventListener('click', () => {
    const card = trigger.closest('.listing'), img = card.querySelector('img');
    const detailImg = document.querySelector('#detailImage');
    detailImg.src = img.src; detailImg.alt = img.alt;
    document.querySelector('#detailTitle').textContent = card.querySelector('h3').textContent;
    openDialog(detail, trigger);
  });
}
const viewer = document.querySelector('#photoViewer');
const tiles = [...document.querySelectorAll('.photo-tile')];
let album = [], current = 0;
const viewerImage = document.querySelector('#viewerImage');
const prev = document.querySelector('#prevPhoto'), next = document.querySelector('#nextPhoto');
function showPhoto() {
  const tile = album[current], img = tile.querySelector('img');
  viewerImage.src = img.src; viewerImage.alt = img.alt;
  document.querySelector('#photoTitle').textContent = tile.querySelector('strong').textContent;
  document.querySelector('#photoNote').textContent = tile.querySelector('small').textContent;
  document.querySelector('#photoCount').textContent = english ? `Photo ${current+1} of ${album.length}` : `Foto ${current+1} di ${album.length}`;
  const focused = document.activeElement;
  prev.disabled = current === 0; next.disabled = current === album.length-1;
  if (focused === prev && prev.disabled) (next.disabled ? viewer.querySelector('.close') : next).focus();
  if (focused === next && next.disabled) (prev.disabled ? viewer.querySelector('.close') : prev).focus();
  viewerImage.classList.remove('viewer-fade');
  void viewerImage.offsetWidth;
  viewerImage.classList.add('viewer-fade');
}
function movePhoto(delta) { if (current+delta >= 0 && current+delta < album.length) { current+=delta; showPhoto(); } }
for (const tile of tiles) tile.addEventListener('click', () => {
  album = tiles.filter(x => x.dataset.group === tile.dataset.group);
  current = album.indexOf(tile); showPhoto(); openDialog(viewer, tile);
});
prev?.addEventListener('click', () => movePhoto(-1));
next?.addEventListener('click', () => movePhoto(1));
document.addEventListener('keydown', event => {
  if (!viewer?.open) return;
  if (event.key === 'ArrowLeft') {event.preventDefault(); movePhoto(-1);}
  if (event.key === 'ArrowRight') {event.preventDefault(); movePhoto(1);}
});
// Swipe left/right in the gallery; vertical gestures remain available for scrolling.
let start = null;
viewerImage?.addEventListener('touchstart', event => { if(event.touches.length===1) start = [event.touches[0].clientX,event.touches[0].clientY]; else start=null; }, {passive:true});
viewerImage?.addEventListener('touchend', event => {
  if (!start || !event.changedTouches.length) return;
  const t=event.changedTouches[0], dx=t.clientX-start[0], dy=t.clientY-start[1]; start=null;
  if (Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.5) movePhoto(dx<0?1:-1);
}, {passive:true});
viewerImage?.addEventListener('touchcancel', () => { start=null; }, {passive:true});

// Floating note remains in the viewport; optional collapse is local to this page.
const valuationNote = document.querySelector('.valuation-note');
const valuationToggle = valuationNote?.querySelector('.valuation-note-toggle');
if (valuationToggle) {
  valuationToggle.hidden = false;
  valuationToggle.addEventListener('click', () => {
    const compact = valuationNote.classList.toggle('is-compact');
    valuationToggle.textContent = compact ? '+' : '−';
    valuationToggle.setAttribute('aria-expanded', String(!compact));
    valuationToggle.setAttribute('aria-label', english ? (compact ? 'Expand note' : 'Minimise note') : (compact ? 'Espandi il promemoria' : 'Riduci il promemoria'));
  });
}

// V17 — edge scrolling and horizontal gestures. The menu uses native page links.
(() => {
  const nav = [...document.querySelectorAll('.nav a')];
  const routes = nav.map(a => new URL(a.href, location.href));
  const current = nav.findIndex(a => a.getAttribute('aria-current') === 'page');
  if (current < 0) return;
  document.documentElement.classList.add('page-gestures');
  const storageKey = 'barbatano-page-motion';
  let arrival = null;
  try {
    const pending = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
    sessionStorage.removeItem(storageKey);
    if (pending && pending.path === location.pathname && Date.now() - pending.time < 15000) arrival = pending;
  } catch (_) {}
  if (arrival) {
    document.documentElement.dataset.pageDirection = arrival.motion;
    if (arrival.motion === 'prev-y') {
      const end = () => window.scrollTo({top:document.scrollingElement.scrollHeight,behavior:'instant'});
      end();
      if (document.readyState !== 'complete') window.addEventListener('load',end,{once:true});
    }
  }
  let leaving=false, readyAt=performance.now()+350;
  const canMove=d=>!!routes[current+d];
  const atTop=()=>document.scrollingElement.scrollTop<=4;
  const remaining=()=>Math.max(0,document.scrollingElement.scrollHeight-document.scrollingElement.clientHeight-document.scrollingElement.scrollTop);
  const atBottom=()=>remaining()<=4;
  function blocked(target, touch=false) {
    return leaving || performance.now()<readyAt || !!document.querySelector('dialog[open]') ||
      !!target?.closest?.('input,select,textarea,[contenteditable],dialog,.nav,.valuation-note,.top,.footer-language,.portfolio-controls,.valuation-wizard,.tools-grid,.faq-list,.premium-share,[role="slider"]') ||
      (touch && !!target?.closest?.('a,button,summary')) || !!window.getSelection()?.toString();
  }
  function remember(target,motion){
    document.documentElement.dataset.pageDirection=motion;
    try{sessionStorage.setItem(storageKey,JSON.stringify({path:target.pathname,motion,time:Date.now()}));}catch(_){}
  }
  function move(d,axis){
    const target=routes[current+d];if(!target||leaving)return false;
    leaving=true;remember(target,(d>0?'next-':'prev-')+axis);location.assign(target.href);return true;
  }
  let total=0,lastWheel=0,lastDirection='';
  window.addEventListener('pageshow',e=>{leaving=false;total=0;lastDirection='';if(e.persisted){readyAt=performance.now()+350;delete document.documentElement.dataset.pageDirection;}});
  document.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey||blocked(e.target)){total=0;return;}
    // Shift-wheel is also a sideways gesture on conventional mice.
    const horizontal=e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)*1.2;
    const value=horizontal?(Math.abs(e.deltaX)>0?e.deltaX:e.deltaY):e.deltaY;
    if(!value)return;
    const dir=value>0?1:-1;
    if(!canMove(dir)){total=0;return;}
    const scale=e.deltaMode===1?16:e.deltaMode===2?window.innerHeight:1;
    const amount=Math.abs(value)*scale;
    const room=dir>0?remaining():Math.max(0,document.scrollingElement.scrollTop);
    const overflow=horizontal?amount:Math.max(0,amount-room);
    if(!horizontal&&room>4&&overflow<20){total=0;lastDirection='';return;}
    if(horizontal&&e.cancelable)e.preventDefault();
    const key=`${horizontal?'x':'y'}:${dir}`,now=performance.now();
    if(key!==lastDirection||now-lastWheel>500)total=0;
    lastWheel=now;lastDirection=key;
    total+=overflow;
    if(total>=(horizontal?65:55)){
      // Consume the gesture at the page boundary, not midway through reading.
      if(e.cancelable)e.preventDefault();total=0;move(dir,horizontal?'x':'y');
    }
  },{passive:false});
  let gesture=null;
  document.addEventListener('touchstart',e=>{
    if(e.touches.length!==1||blocked(e.target,true)){gesture=null;return;}
    const t=e.touches[0];gesture={x:t.clientX,y:t.clientY,edgeY:null,edgeDir:0,lastY:t.clientY};
  },{passive:true});
  document.addEventListener('touchmove',e=>{
    const g=gesture;if(!g||e.touches.length!==1||blocked(e.target,true)){gesture=null;return;}
    const t=e.touches[0],dx=t.clientX-g.x,dy=t.clientY-g.y;
    if(Math.abs(dx)>18&&Math.abs(dx)>1.25*Math.abs(dy)){
      if(canMove(dx<0?1:-1)&&e.cancelable)e.preventDefault();
      g.edgeY=null;g.lastY=t.clientY;return;
    }
    const step=t.clientY-g.lastY;g.lastY=t.clientY;
    const dir=step<0?1:step>0?-1:0;
    if(dir&&Math.abs(dy)>12&&Math.abs(dy)>1.25*Math.abs(dx)&&canMove(dir)&&(dir>0?atBottom():atTop())){
      if(g.edgeDir!==dir||g.edgeY===null){g.edgeDir=dir;g.edgeY=t.clientY;}
      if(e.cancelable)e.preventDefault();
      if(Math.abs(t.clientY-g.edgeY)>=45){gesture=null;move(dir,'y');}
    }else{g.edgeY=null;g.edgeDir=0;}
  },{passive:false});
  document.addEventListener('touchend',e=>{
    const g=gesture;gesture=null;if(!g||!e.changedTouches.length||blocked(e.target,true))return;
    const t=e.changedTouches[0],dx=t.clientX-g.x,dy=t.clientY-g.y;
    if(Math.abs(dx)>=50&&Math.abs(dx)>1.3*Math.abs(dy))move(dx<0?1:-1,'x');
    else if(g.edgeY!==null&&Math.abs(t.clientY-g.edgeY)>=35&&Math.abs(dy)>1.3*Math.abs(dx))move(g.edgeDir,'y');
  },{passive:true});
  document.addEventListener('touchcancel',()=>{gesture=null;},{passive:true});
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||blocked(e.target)||e.target.closest?.('a,button,summary'))return;
    let d=0,axis='y';
    if(e.key==='ArrowRight'){d=1;axis='x';}else if(e.key==='ArrowLeft'){d=-1;axis='x';}
    else if(['ArrowDown','PageDown'].includes(e.key)&&atBottom())d=1;
    else if(['ArrowUp','PageUp'].includes(e.key)&&atTop())d=-1;
    if(d&&canMove(d)){e.preventDefault();move(d,axis);}
  });
  document.querySelectorAll('.nav a,.page-step').forEach(link=>link.addEventListener('click',e=>{
    if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
    const target=new URL(link.href,location.href),i=routes.findIndex(r=>r.pathname===target.pathname);
    if(i!==current&&i>=0)remember(target,i>current?'next-x':'prev-x');
  }));
})();
