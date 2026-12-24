/* 24 Dec 2026, mobile brief, Priority 1. Phone only (isPhone()): the computer keeps its own behaviour.
   1. Where is your Tally? (a phone is never "this computer")
   2. The result card opens a bottom sheet with the full result
   3. The setup link: WhatsApp, Email or Copy link, then "Waiting for you to open it on your computer"
   4. Cloud: how and when our team gets in touch, a time to pick, a contact option
   Placeholders in [BRACKETS] are facts still to be given. */

if(!ICONS['clock'])ICONS['clock']='<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>';
const PQ='Where is your Tally?';
const PWHERE=[['other','Office or home computer','monitor'],['cloud','On the cloud','cloud'],['ca','My accountant has it','user-plus']];
const PLINK='aiaccountant.com/connect/7KQ-2MD';           // prototype link, like the code shown on a computer
const PRES={bills:'See the full entry',bank:'See every match',sales:'See the invoice'};
const PSLOT=[['morning','Morning'],['afternoon','Afternoon'],['evening','Evening']];

/* ---------- 1 + 2: the Tally question and the result card, inside the chat turns ---------- */
const demoTurnsP1=demoTurns;
demoTurns=()=>{const L=demoTurnsP1();if(!isPhone()||!dm()||!dm().goal)return L;
  const m=dm(),r=resCard();
  return L.map(([k,h,c])=>{
    if(h.includes(r))h=h.replace(r,pResCard());
    if(k==='dm-q')h=m.phase==='tally'
      ?`${FACE()}<p class="obt oblead">${TRANSITION}</p><h2 class="obh">${PQ}</h2><div class="obo">${PWHERE.map(g=>`<button data-a="dmWhere" data-v="${g[0]}">${ic(g[2],18)}<b>${g[1]}</b></button>`).join('')}</div>`
      :`<p class="obt">${TRANSITION} ${PQ}</p><div class="obsaid"><button class="link" data-a="dmWhere" data-v="" aria-label="Change answer">Change</button><div class="say me">${label(PWHERE,m.where)}</div></div>`;
    return [k,h,c];});};

/* the whole card is one button: big enough to tap, and it says what it opens */
function pResCard(){const d=DMX(),g=dm().goal;
  return `<button type="button" class="dmres pres" data-a="pResOpen" aria-haspopup="dialog">${ck('done',18)}<div><b>${d.res[0]}</b><small>${esc(d.res[1].split(' · ').slice(0,2).join(' · '))}</small><span class="presgo">${PRES[g]||'See the result'}${ic('chevron-right',16)}</span></div></button>`;}

/* the sheet: the same work the computer shows beside the chat, all of it, with "Example only" */
function pResBody(){const m=dm(),d=DMX(),B=blocks(m.goal,d.steps.length,-1);
  return `<p class="hlp"><span class="dmsample">Example only</span> Nothing went into Tally.</p><div class="dmprev pressheet">${B.map(([s,h])=>`<section data-s="${s}">${h}</section>`).join('')}</div>`;}

/* ---------- 3 + 4: what comes after the answer ---------- */
const phoneEndP1=phoneEnd;
phoneEnd=()=>{const m=dm(),w=m.where;
  if(w==='other'||w==='here')return pLinkHTML();
  if(w==='cloud')return pCloudHTML();
  return phoneEndP1();};

function pLinkHTML(){const m=dm(),l=m.ln||(m.ln={via:'',sent:false,err:''}),mail=S.ob.phMail??S.ob.email??'';
  const note=`<p class="mut sm">Prototype: nothing is really sent.</p>`;
  if(!l.sent){
    const pick=`<div class="obo">${[['wa','Send on WhatsApp','message-circle'],['mail','Send by email','mail'],['copy','Copy link','copy']].map(([v,t,i])=>`<button data-a="pLink" data-v="${v}" ${l.via===v?'aria-pressed="true"':''}>${ic(i,18)}<b>${t}</b></button>`).join('')}</div>`;
    const form=l.via==='mail'?`<form class="obf plf" data-f="pMail" novalidate><label class="sm" for="pMail">Send it to</label><input id="pMail" type="email" data-o="phMail" value="${esc(mail)}" placeholder="name@company.com" autocomplete="email" aria-invalid="${!!l.err}" aria-describedby="pMailE"><p class="obe" id="pMailE" role="alert">${l.err||''}</p><div class="obq"><button class="btn">Send the link</button></div></form>`:'';
    return `${FACE()}<h2 class="obh">Send the setup link to your computer</h2><p class="obt">Open it on the computer that has Tally. It needs Windows 10 or newer.</p>${pick}${form}${note}`;}
  const said={wa:['Link ready on WhatsApp','Send it to yourself, then open it on the computer that has Tally.'],
    mail:['Link sent to '+esc(l.to||mail),'Open the email on the computer that has Tally.'],
    copy:['Link copied','Paste it into a message to yourself, then open it on the computer that has Tally.']}[l.via];
  return `${FACE()}<h2 class="obh">${said[0]}</h2><p class="obt">${said[1]}</p>
    <div class="pwait" role="status">${ck('doing',18,true)}<div><b>Waiting for you to open it on your computer</b><small>${esc(PLINK)}</small></div></div>
    ${btns(`<button class="btn o" data-a="pResend">${l.via==='copy'?'Copy again':'Resend'}</button>`,'<button class="btn o" data-a="pLinkAgain">Send another way</button>')}${note}`;}

function pCloudHTML(){const m=dm(),c=m.cl||(m.cl={slot:''});
  const contact=`<button class="btn o" data-a="pContact">${ic('message-circle',18)}Message us [PHONE / WHATSAPP]</button>`;
  if(!c.slot)return `${FACE()}<h2 class="obh">Our team will help you set up cloud Tally</h2>
    <p class="obt">Someone from our team will call or message you on WhatsApp within [RESPONSE TIME]. They already know what you’ve told me.</p>
    <p class="obt pq"><b>When is a good time for you?</b></p><div class="obo">${PSLOT.map(([v,t])=>`<button data-a="pSlot" data-v="${v}">${ic('clock',18)}<b>${t}</b></button>`).join('')}</div>
    ${btns(contact)}<p class="mut sm">Prototype: nothing is really sent.</p>`;
  return `${FACE()}<h2 class="obh">Got it. We’ll contact you in the ${label(PSLOT,c.slot).toLowerCase()}</h2><p class="obt">Within [RESPONSE TIME]. You don’t need to do anything until then.</p>
    <div class="pwait" role="status">${ck('doing',18,true)}<div><b>Waiting for our team</b><small>${label(PSLOT,c.slot)}, by call or WhatsApp</small></div></div>
    ${btns('<button class="btn o" data-a="pSlot" data-v="">Change the time</button>',contact)}<p class="mut sm">Prototype: nothing is really sent.</p>`;}

/* ---------- the result sheet: closes with ✕, a swipe down, a tap outside or the Back button ---------- */
HELP.res={icon:'circle-check',q:'Result',t:'Result',body:pResBody};
let pY=0,pBack=false;
function pResOpen(){const d=DMX();HELP.res.t=d.res[0];const t=$('#thread'),y=t?t.scrollTop:0;pY=y;
  A.helpOpen('res');track('Opened the sample result');
  if(!pBack){history.pushState({pres:1},'');pBack=true;}}
function pResClosed(){const t=$('#thread');if(t)t.scrollTop=pY;}
addEventListener('popstate',()=>{if(!pBack)return;pBack=false;const d=$('#helpd');if(d&&!d.hidden)A.helpClose();pResClosed();});
const helpCloseP1=A.helpClose;
A.helpClose=()=>{const wasRes=helpCur==='res';helpCloseP1();if(wasRes){pResClosed();if(pBack){pBack=false;history.back();}}};
/* swipe the sheet down to close it (only from the top, or when its content is scrolled to the top) */
(()=>{let y0=null,sec=null;
  addEventListener('touchstart',e=>{const d=$('#helpd');if(!d||d.hidden||!d.classList.contains('sheet'))return;sec=e.target.closest&&e.target.closest('#helpd section');
    const sc=sec&&sec.querySelector('.fqb');if(!sec||(sc&&sc.scrollTop>0&&!e.target.closest('header')))return(y0=null);y0=e.touches[0].clientY;},{passive:true});
  addEventListener('touchmove',e=>{if(y0==null||!sec)return;const dy=e.touches[0].clientY-y0;if(dy>0){sec.style.transform=`translateY(${dy}px)`;sec.style.transition='none';}},{passive:true});
  addEventListener('touchend',e=>{if(y0==null||!sec)return;const dy=(e.changedTouches[0].clientY-y0);sec.style.transition='';sec.style.transform='';y0=null;if(dy>90)A.helpClose();},{passive:true});})();

const dmWhereP1=A.dmWhere;A.dmWhere=v=>{const m=dm();if(isPhone()&&m){delete m.ln;delete m.cl;}return dmWhereP1(v);};   // a new answer starts its own step fresh
Object.assign(A,{
  pResOpen:()=>pResOpen(),
  pLink:v=>{const l=dm().ln;l.via=v;l.err='';track('Setup link: chose '+v);
    if(v==='wa'){l.sent=true;track('Shared the setup link on WhatsApp');}
    if(v==='copy'){try{navigator.clipboard&&navigator.clipboard.writeText('https://'+PLINK);}catch(e){}l.sent=true;track('Copied the setup link');}
    if(v==='mail')setTimeout(()=>$('#pMail')?.focus(),0);toEnd();},
  pMail:()=>{const l=dm().ln,v=(S.ob.phMail??S.ob.email??'').trim();
    if(!isMail(v)){l.err=v?'Enter a full email, like name@company.com.':'Enter your email.';setTimeout(()=>$('#pMail')?.focus(),0);return;}
    l.to=v;l.sent=true;l.err='';track('Sent the setup link by email');toEnd();},
  pResend:()=>{const l=dm().ln;if(l.via==='copy'){try{navigator.clipboard&&navigator.clipboard.writeText('https://'+PLINK);}catch(e){}}
    track('Resent the setup link');toast(l.via==='copy'?'Link copied again':l.via==='wa'?'In the real product, WhatsApp opens again':'Sent again to '+(l.to||''));},
  pLinkAgain:()=>{const l=dm().ln;Object.assign(l,{via:'',sent:false,err:''});toEnd();},
  pSlot:v=>{dm().cl.slot=v;if(v)track('Cloud: picked '+v);toEnd();},
  pContact:()=>{track('Cloud: tapped contact');toast('In the real product, this opens [PHONE / WHATSAPP]');},
});
