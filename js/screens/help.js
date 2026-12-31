/* 24 Dec 2026: four things people ask in a demo, always at the bottom where the chat box was.
   "Other examples" switches the example at any time (for demos with the growth and marketing teams).
   Pricing, safety and the Tally helper app open a short card: a dialog on a computer, a sheet from the bottom on a phone.
   Only confirmed facts. Pricing is a test (Soundar, 30 Dec 2026): 7 days free, then the accounting bot and accounting dashboard for life. The prices (₹5,000 a month, ₹12,000 a quarter) are not shown. */
Object.entries({
  'layers':'<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="m2 12 8.58 3.91a2 2 0 0 0 1.66 0L21 12"/><path d="m2 17 8.58 3.91a2 2 0 0 0 1.66 0L21 17"/>',
  'indian-rupee':'<path d="M6 3h12"/><path d="M6 8h12"/><path d="m6 13 8.5 8"/><path d="M6 13h3"/><path d="M9 13c6.667 0 6.667-10 0-10"/>',
  'shield-check':'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  'circle-help':'<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  'chevron-up':'<path d="m18 15-6-6-6 6"/>',
  'search-check':'<path d="m8 11 2 2 4-4"/><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  'download':'<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  'calendar':'<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  'infinity':'<path d="M6 16c5 0 7-8 12-8a4 4 0 0 1 0 8c-5 0-7-8-12-8a4 4 0 1 0 0 8"/>',
  'plug':'<path d="M12 22v-5"/><path d="M15 8V2"/><path d="M17 8a1 1 0 0 1 1 1v4a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1z"/><path d="M9 8V2"/>',
}).forEach(([k,v])=>{if(!ICONS[k])ICONS[k]=v;});

const li=(i,k,v)=>`<li><span class="dmti">${ic(i,16)}</span><div><b>${k}</b><small>${v}</small></div></li>`;
const HELP={
  ex:{icon:'layers',q:'Other examples',t:'Try another example',body:()=>{const g=dm()&&dm().goal;
    return `<p class="hlp">Pick a task to see how it works on sample data.</p><div class="obo hlo">${DGOALS.map(k=>`<button type="button" data-a="helpEx" data-v="${k}" ${k===g?'aria-current="true"':''}>${ic(DEMOS[k].icon,18)}<span><b>${DEMOS[k].label}</b><small>${k===g?'You’re watching this one':esc(DEMOS[k].out)}</small></span></button>`).join('')}</div>`;}},
  price:{icon:'indian-rupee',q:'Pricing',t:'Pricing',body:()=>`<ul class="trc"><li><b>Free for 7 days</b><p>Try it with your own books. No card needed.</p></li>
    <li class="life"><b>Lifetime free</b><p>Use the accounting bot and dashboard for life.</p></li></ul>`},
  safe:{icon:'shield-check',q:'Is my data safe?',t:'Is my data safe?',body:()=>`<ul class="fql">${SEC.map(([i,k,v])=>li(i,k,v)).join('')}</ul>`},
  menu:{icon:'circle-help',q:'Questions',t:'Questions',body:()=>`<div class="obo hlo">${HK().map(k=>`<button type="button" data-a="helpOpen" data-v="${k}">${ic(HELP[k].icon,18)}<span><b>${HELP[k].t}</b></span></button>`).join('')}</div>`},
  app:{icon:'plug',q:'Tally helper app',t:'What is the Tally helper app?',body:()=>`<ul class="fql">${[
    li('monitor','A small app for your Tally computer','It goes on the Windows computer that has TallyPrime. It needs Windows 10 or newer.'),
    li('plug','It lets AI Accountant read your Tally','A website can’t reach Tally on its own. The Tally helper app passes your books across.'),
    li('eye','Setup only reads your Tally','Nothing goes into Tally without your OK.'),
    li('circle-check','I guide you through it',STEPS.map(s=>s[0]).join(', ')+'.')].join('')}</ul>`}};

const HK=()=>['price','safe'];   // the order people need them in, after the example
/* not on the first screen and not while the example plays: only once there's a result to ask about */
/* not on the first screen and not while the example plays: only once there's a result to ask about.
   24 Dec: a white bar docked at the bottom, so it doesn't melt into the background.
   Computer: "Try another example" on the left, the three questions as tinted buttons on the right.
   Phone: two even buttons, "Other example" and "Questions" (which opens the list). */
function helpRow(){
  const m=dmPre()&&dm(),early=m&&(m.phase==='pick'||(m.phase==='run'&&!isPhone()));   // a phone has no strip under the example, so the bar shows while it plays
  if(!S||!S.chatSetup||S.page==='signup'||S.page==='login'||early){const r=$('#helprow');if(r)r.hidden=true;return;}
  let r=$('#helprow');const ph=isPhone()||!!$('#ai.dmside');   // narrow: on a phone, or beside the side panel
  if(!r||r.dataset.ph!==String(ph)){if(r)r.remove();r=document.createElement('nav');r.id='helprow';r.dataset.ph=ph;r.setAttribute('aria-label','Questions and examples');$('#ask').append(r);
    const ex=`<button type="button" class="hx" data-a="helpOpen" data-v="ex">${ic('layers',18)}<span>${ph?'Other example':'Another example'}</span></button>`;
    r.innerHTML=ph?ex+`<button type="button" class="hq" data-a="helpOpen" data-v="menu">${ic('circle-help',18)}<span>Questions</span></button>`
      :ex+`<span class="hsep" aria-hidden="true"></span>`+HK().map(k=>`<button type="button" class="hq" data-a="helpOpen" data-v="${k}">${ic(HELP[k].icon,16)}<span>${HELP[k].q}</span></button>`).join('');}
  r.hidden=false;
}
/* move the row right only if it would sit under the Desktop / Mobile switch */
let helpFrom=null,helpBack=false,helpCur='';
/* the button that opened the card gets the focus back when it closes, also after a tap (which doesn't always focus it) */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#helprow [data-a=helpOpen]');if(b)helpFrom=b;},true);
function helpShow(k){const f=HELP[k];let d=$('#helpd');
  if(!d){d=document.createElement('div');d.id='helpd';document.body.append(d);d.addEventListener('click',e=>{if(e.target===d)A.helpClose();});}
  d.innerHTML=`<section role="dialog" aria-modal="true" aria-labelledby="helph"><header><span class="dmshield">${ic(f.icon,18)}</span><h2 id="helph">${f.t}</h2><button type="button" class="iconb" data-a="helpClose" aria-label="Close">${ic('x',18)}</button></header><div class="fqb">${f.body()}</div>
    ${k==='menu'||k==='ex'?'':`<footer>${helpBack?'<button type="button" class="btn o" data-a="helpOpen" data-v="menu">Back</button>':''}<button type="button" class="btn" data-a="${f.go?f.go[1]:'helpClose'}">${f.go?f.go[0]:'Got it'}</button></footer>`}</section>`;   // 24 Dec: no cross-links; a list has no footer, its choices are the action
  d.hidden=false;d.classList.toggle('sheet',isPhone());setTimeout(()=>d.querySelector('#helph')?.closest('section').querySelector('[data-a=helpClose]')?.focus(),0);}
/* a new example from the start: in place while the example is on screen, otherwise from the first screen */
function helpEx(g){
  A.helpClose();track('Switched example to: '+DEMOS[g].label);
  if(!dmPre()){boot();}
  const m=dm();m.tok++;Object.assign(m,{goal:'',phase:'pick',at:0,end:false,where:'',open:{},seen:{},view:false,sec:false});
  render();A.dmGoal(g);render();
}
Object.assign(A,{
  helpOpen:k=>{const d0=$('#helpd');helpBack=k!=='menu'&&!!d0&&!d0.hidden&&helpCur==='menu';helpCur=k;if((!$('#helpd')||$('#helpd').hidden)&&!(helpFrom&&helpFrom.dataset.v===k))helpFrom=document.activeElement;track('Opened: '+HELP[k].t);helpShow(k);},
  helpClose:()=>{const d=$('#helpd');if(d&&!d.hidden){d.hidden=true;if(helpFrom&&helpFrom.isConnected)helpFrom.focus();}},
  helpEx:g=>helpEx(g),
  /* "Start free trial": straight to getting the app, the setup link options */
  trialGo:()=>{A.helpClose();const m=dmPre()&&dm();track('Tapped Start free trial');if(!m||m.phase==='pick')return;
    if(isPhone())pev('connect_tapped',{example:m.goal,from:'pricing'});svHold=false;
    if(m.phase==='run')A.dmSkip();else if(m.phase==='value')A.dmNext();else if(m.phase==='end')A.dmWhere('');toEnd();},
});
document.addEventListener('keydown',e=>{const d=$('#helpd');if(!d||d.hidden)return;
  if(e.key==='Escape')return A.helpClose();
  if(e.key==='Tab'){const f=[...d.querySelectorAll('button')],a=f[0],z=f[f.length-1];      // keep the keyboard inside the card
    if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus();}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus();}}});
const drawAI3=drawAI;drawAI=()=>{drawAI3();helpRow();};
