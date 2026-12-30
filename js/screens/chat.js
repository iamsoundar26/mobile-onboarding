/* One conversation, from hello to the first bill.
   It fills the browser during setup. When the books are in, the same chat slides to the side of the product and stays there as the copilot.
   For the steps inside Tally the browser sits next to Tally (beside.js). It is still this chat.
   The thread is: what was asked and answered, what was said, what got done (green ticks), and one live step at the end. */
const AI=$('#ai');
const inChat=()=>S.page==='welcome';                     // full size, inside the browser
const asksNow=()=>S.chatSetup&&!S.ob.done;               // still on the two questions

/* ---------- what got done: real events leave a tick in the chat ---------- */
const NOTES=[[/^Tally connected on port/,()=>[STEPS[2][0],'Port '+S.con.field]],[/^Sync started/,()=>[STEPS[3][0],`Inter Test, ${(+S.vouchers).toLocaleString('en-IN')} vouchers per request`]],[/^Sync complete/,()=>[STEPS[4][0],'Accounts, vendors, customers and vouchers']],
  [/^Bill read in ([\d.]+s), (\d+)/,m=>['I read your bill',`${m[2]} fields in ${m[1]}`]],[/^Vendor added/,()=>['Vendor added']],[/^Bill approved/,()=>['Bill approved']]];
function note(e){if(/^Sync complete/.test(e))forget();if(!S.mode&&!S.manual)return;for(const[re,f]of NOTES){const m=e.match(re);if(m){const[ok,sub]=f(m);if(/^(Tally|Sync)/.test(e))S.chat=S.chat.filter(x=>x.ok!==ok);S.chat.push({ok,sub});return;}}}
const ticks=n=>{const sub=['',signedAs(),'Port '+S.tally.port,'Inter Test','Accounts, vendors, customers and vouchers'];STEPS.slice(0,n).forEach((x,i)=>S.chat.push({ok:x[0],sub:sub[i]}));};   // steps already finished

const btns=(...b)=>`<div class="obq">${b.join('')}</div>`;   // a row of answer buttons

/* ---------- the thread ---------- */
/* a finished step stays one short line, and opens to say what happened (22 Dec: nothing in the chat should feel hidden) */
const DONE={'Install the Tally helper app':'You downloaded the Tally helper app and installed it on this computer.',
  'Log in to the Tally helper app':'The Tally helper app is signed in to your account, so it knows whose books these are.',
  'Connect TallyPrime':'The Tally helper app found Tally on this computer and linked to it. It only reads your Tally.',
  'Choose your company':'This is the Tally company whose books I’ll work with.',
  'Sync your data':'I copied your accounts, suppliers, customers and entries so I can work with them. Nothing in Tally changed.',
  'I read your bill':'I read the bill and filled in each field for you to check.',
  'Bill approved':'You checked the entry and said OK, so it was sent to Tally.'};
const didHTML=m=>{const d=DONE[m.ok];
  return d?`<details class="didd"><summary>${ck('done',18)}<div><b>${esc(m.ok)}</b>${m.sub?`<small>${esc(m.sub)}</small>`:''}</div>${ic('chevron-down',14)}</summary><p>${d}</p></details>`
   :`${ck('done',18)}<div><b>${esc(m.ok)}</b>${m.sub?`<small>${esc(m.sub)}</small>`:''}</div>`;};
const FACE=()=>`<span class="obface">${palSVG()}</span>`;
function thread(st){
  const o=S.ob,L=[],add=(k,html,cls='')=>L.push([k,html,cls]);
  if(S.chatSetup)for(let i=1;i<=Math.min(o.step,2);i++){
    if(i===1&&(o.vf||o.dm))continue;const now=asksNow()&&i===o.step,s=OB[i],[a,q]=s.ask(o);if(!now&&!s.said(o))continue;      // set up manually, never asked
    if(now&&o.busy){add('think',FACE()+'<div class="say think">Thinking…</div>','turn');break;}
    const qa=o.qa.filter(x=>x.at===i).map(x=>`<div class="say me">${esc(x.q)}</div><p class="obt">${esc(x.a)}</p>`).join('');
    add('q'+i+(now?'now':''),now?FACE()+(a?`<p class="obt oblead">${a}</p>`:'')+`<h2 class="obh">${q}</h2>`+qa+s.ui(o)
      :`<p class="obt">${a} ${q}</p>${qa}<div class="obsaid">${S.downloaded?'':`<button class="link" data-a="obBack" data-v="${i}" aria-label="Change answer: ${esc(s.said(o))}">Change</button>`}<div class="say me">${esc(s.said(o))}</div></div>`,now?'turn now':'turn');
  }
  if(!asksNow())S.chat.forEach((m,i)=>add('c'+i,m.ok?didHTML(m):`<div class="say ${m.me?'me':''}">${esc(m.t)}</div>`,m.ok?'did':'turn'));
  return L;
}
/* change only what changed, so nothing replays, jumps or loses the cursor */
function paint(L){
  const box=$('#tin');let fresh=false;
  const old=new Map([...box.children].map(n=>[n.dataset.k,n])),want=new Set(L.map(x=>x[0]));
  old.forEach((n,k)=>{if(!want.has(k))n.remove();});
  let at=box.firstElementChild;
  for(const[k,html,cls]of L){
    let n=old.get(k);
    if(!n){n=document.createElement('section');n.dataset.k=k;n.className='obturn '+cls+' new';n.innerHTML=n._h=html;box.insertBefore(n,at);fresh=true;continue;}
    if(n!==at)box.insertBefore(n,at);else at=at.nextElementSibling;
    if(n._h!==html){const f=document.activeElement,id=n.contains(f)&&f.id,pct=n.querySelector('.prog i')?.style.width;n.innerHTML=n._h=html;slide(n.querySelector('.prog i'),pct);if(id)document.getElementById(id)?.focus({preventScroll:true});}
    n.className='obturn '+cls;
  }
  return fresh;
}
const calm=()=>FAST||matchMedia('(prefers-reduced-motion: reduce)').matches;
function toEnd(jump){requestAnimationFrame(()=>{const t=$('#thread'),hd=AI.querySelector('header').offsetHeight,n=t&&t.querySelector('#tin>:last-child');if(!n)return;
  const top=Math.min(t.scrollHeight-t.clientHeight,n.offsetTop+$('#tin').offsetTop-hd-16);                 // a tall step starts at its heading
  t.scrollTo({top:n.offsetHeight>t.clientHeight-hd-56?top:t.scrollHeight,behavior:jump||calm()?'auto':'smooth'});});}

/* ---------- where the chat sits ---------- */
function mount(){                                         // the chat is a part of the browser window
  const web=$('#w-web'),host=web&&(inChat()||S.mode)?web:$('#dock'),moved=AI.parentNode!==host;if(moved)host.append(AI);
  const full=inChat(),slid=AI.classList.contains('full')!==full;AI.classList.toggle('full',full);AI.classList.toggle('zsetup',inChat());
  if(slid&&!moved&&!calm())setTimeout(()=>toEnd(true),480);
  return moved||slid;
}
function drawAI(){
  const moved=mount(),st=nextStep(),at=setupAt(),names=STEPS.map(x=>x[0]),n=5;
  AI.dataset.menu=S.menu||'';AI.classList.toggle('asks',!S.mode||!S.installed)   /* who does the clicking matters only from Tally on */;
  $('#progBtn').hidden=asksNow();
  setHTML($('#progBtn'),`${ck(at>=n?'done':'doing',18)}<b>${at>=n?'Setup done':names[Math.max(0,at)]}</b><span>${Math.min(n,Math.max(0,at)+1)} of ${n}</span>${ic('chevron-down',14)}`);
  setHTML($('#progList'),names.map((t,i)=>`<li class="${i===at?'c':''}"${i===at?' aria-current="step"':''}>${ck(i<at?'done':i===at?'doing':'later',20)}${t}</li>`).join(''));
  setHTML($('#seg'),[['auto','Do it for me','I click, and ask before changing anything'],['manual','Guide me','I point, you click']].map(([v,l,d])=>`<button aria-pressed="${S.mode===v}" data-a="mode" data-v="${v}"><span>${l}<small>${d}</small></span>${S.mode===v?ic('check',15):''}</button>`).join(''));
  setHTML($('#modeBtn'),(S.mode==='auto'?'Do it for me':'Guide me')+ic('chevron-down',14));
  AI.style.setProperty('--hh',AI.querySelector('header').offsetHeight+'px');
  const fresh=paint(thread(st));if(fresh||moved)toEnd(moved);
  setHTML($('#chips'),S.mode&&!S.settling?[...(S.con.tested===false&&st.plan===3?['Can’t connect']:CHIPS[st.plan]||[])].filter(q=>!S.chat.slice(-6).some(m=>m.me&&m.t===q)).slice(0,2).map(q=>`<button data-a="q" data-v="${q}">${q}</button>`).join(''):'');
  drawFace();if(inChat()||S.manual&&S.page==='setup'&&!billsOn())keep();                          // a refresh comes back to this step
}
/* typed, spoken or sent: the same box works before, during and after setup */
function sendText(v){
  if(!v)return;if(asksNow()){S.ob.text=v;A.obAsk();render();return;}
  answer(v);
}
/* the round button turns into send as soon as there is text, also before setup starts */
$('#askIn').addEventListener('input',e=>$('.askrow').classList.toggle('typing',!Voice.listening&&!!e.target.value.trim()));
