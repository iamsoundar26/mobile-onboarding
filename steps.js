/* 24 Dec 2026, from Soundar's brief:
   - no chat box for now, and no sign-up: the prototype opens as if the user just signed up with Google (?signup brings it back)
   - the flow as numbered step cards that tick off one by one, like ../v12-show-a-bill/steps.html: done steps fold to one line, any can be opened again
   - each step says where it happens: on this phone, on this computer, or on the computer that has Tally
   - "Is my data safe?" is a picture: Tally -> AI Accountant (it reads) and back (only after your OK). Only the confirmed points from fix 7
   - the chat no longer pulls you down while something loads if you scrolled up to read
   - a Desktop / Mobile switch at the bottom left; Mobile shows the same page in a phone frame */
Object.entries({
  'smartphone':'<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>',
  'book-open':'<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  'arrow-down':'<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
  'eye':'<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>',
  'circle-check':'<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>','key-round':'<path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5" fill="currentColor"/>',
}).forEach(([k,v])=>{if(!ICONS[k])ICONS[k]=v;});

/* ---------- 1. start after sign-up ---------- */
const SIGNUP=Q.has('signup')||FAST;
const startAs0=startAs;
startAs=function(){if(SIGNUP)return startAs0();                // the sample account, as after "Continue with Google"
  const u={first:'Asha',last:'Rao',email:'asha@inter-test.in'};
  return {page:'welcome',ob:{...newOb(),...u,sso:'Google',name:'Asha Rao',biz:guessBiz(u.email),dm:{...newDm(),auth:true}}};};

/* ---------- 2. the steps ---------- */
const onPhone=()=>isPhone();
const HERE=()=>onPhone()?['smartphone','On this phone']:['monitor','On this computer'];
const TALLYPC=()=>!onPhone()&&dm()&&dm().where==='here'&&!dm().mac?['monitor','On this computer']:['monitor','On your Tally computer'];
const tag=([i,t])=>`<span class="svtag">${ic(i,13)}${t}</span>`;
/* phone: "this computer" makes no sense, so the question and its answers say where Tally is instead */
const PWHERE=[['other','On a computer','monitor'],['cloud','It’s on the cloud','cloud'],['ca','My accountant has it','user-plus']];
const wLabel=v=>onPhone()?label(PWHERE,v):label(WHERE,v);
function svState(){
  const m=dm(),o=S.ob,pre=dmPre(),ph=m.phase;
  const ex=!pre||['tally','acct','busy','end'].includes(ph)?'done':'now';
  const tq=!pre?'done':ph==='tally'?'now':['acct','busy','end'].includes(ph)?'done':'wait';
  const pc=!pre||ph==='end'?'now':'wait';
  return {ex,tq,pc};
}
function card(k,n,st,title,sub,where,body,open){
  const can=(st!=='wait'||k==='pc')&&!(k==='pc'&&st==='now'&&!body);   // the last step opens early, to see what comes; not while it runs below
  const icon=st==='done'?ck('done',22):st==='now'?`<span class="svn now">${n}</span>`:`<span class="svn">${n}</span>`;
  return `<section class="svc ${st}${open?' open':''}" data-sv="${k}">
    <button class="svh" ${can?`data-a="svOpen" data-v="${k}" aria-expanded="${!!open}"`:'disabled'}>${icon}<span class="svt"><b>${n}. ${title}</b>${sub?`<small>${sub}</small>`:''}</span>${tag(where)}${can?ic('chevron-down',16,'svch'):''}</button>
    ${open&&body?`<div class="svb">${body}</div>`:''}</section>`;
}
/* the two places, as a picture: what you do here, and what needs the computer with Tally */
function devicesHTML(){
  const here=onPhone()?['smartphone','This phone']:['monitor','This computer'];
  return `<div class="svdev" role="img" aria-label="${here[1]}: see an example and tell me where Tally is. The computer with Tally: install the Tally helper app and connect Tally.">
    <div class="svd"><span class="svdi">${ic(here[0],22)}</span><b>${here[1]}</b><ul><li>${ic('check',14)}See an example</li><li>${ic('check',14)}Tell me where Tally is</li></ul></div>
    <span class="svar" aria-hidden="true">${ic('arrow-right',18)}</span>
    <div class="svd tpc"><span class="svdi">${ic('monitor',22)}</span><b>The computer with Tally</b><ul><li>${ic('download',14)}Install the Tally helper app</li><li>${ic('plug',14)}Connect Tally</li></ul><small>Windows 10 or newer</small></div></div>`;
}
function pcSteps(){return `<ol class="svsteps">${STEPS.map(([t])=>`<li>${t}</li>`).join('')}</ol>`;}
function tallyAsk(){
  const m=dm();
  if(onPhone())return `<p class="obt">Tally runs on a Windows computer, so we’ll finish there. You can’t install the Tally helper app on a phone.</p>${devicesHTML()}
    <h3 class="svq">Where is your TallyPrime?</h3><div class="obo">${PWHERE.map(g=>`<button data-a="dmWhere" data-v="${g[0]}">${ic(g[2],18)}<b>${g[1]}</b></button>`).join('')}</div>`;
  return `<h3 class="svq">${TQ}</h3><div class="obo">${WHERE.map(g=>`<button data-a="dmWhere" data-v="${g[0]}">${ic(g[2],18)}<b>${g[1]}</b></button>`).join('')}</div>`;
}
function svCards(){
  const m=dm(),o=S.ob,d=m.goal&&DMX(),s=svState(),op=m.svo||(m.svo={}),open=k=>op[k]??(s[k]==='now');
  const L=[],add=(k,h)=>L.push([k,h,'turn sv']);
  const hi=o.name?' '+esc(o.name.split(' ')[0]):'';
  /* 1. the example */
  let b1='';
  if(m.phase==='pick')b1=`<p class="obt">Pick one. I’ll show you how I do it on a made-up example.</p><div class="obo">${DGOALS.map(g=>`<button data-a="dmGoal" data-v="${g}">${ic(DEMOS[g].icon,18)}<b>${DEMOS[g].label}</b></button>`).join('')}</div><p class="dmsafe">${ic('lock-keyhole',14)}<span>This is only an example. I won’t look at any of your business data until you connect Tally.</span></p>`;
  else if(d)b1=`<p class="obt">${d.ack}</p><div class="dmsteps">${stageCards()}</div>${['value','tally','acct','busy','end'].includes(m.phase)||!dmPre()?valHTML(d):''}`;
  const sub1=!d?'Pick what you want to see':s.ex==='done'?esc(d.value[0]):m.phase==='value'?'Done':esc(d.label)+'…';
  add('sv1',card('ex',1,s.ex,'See an example',sub1,HERE(),b1,open('ex')));
  /* 2. where Tally is */
  const w=m.where||o.where,sub2=s.tq==='done'&&w?esc(wLabel(o.mac?'here':w)):s.tq==='now'?'One question':'';
  const b2=s.tq==='now'?tallyAsk():s.tq==='done'?`<div class="obsaid"><button class="link" data-a="${dmPre()?'dmWhere':'obBack'}" data-v="${dmPre()?'':2}">Change</button><div class="say me">${esc(wLabel(o.mac?'here':w))}</div></div>`:'';
  add('sv2',card('tq',2,s.tq,'Tell me where Tally is',sub2,HERE(),b2,open('tq')));
  /* 3. the computer with Tally */
  const end=dmPre()&&m.phase==='end';
  const b3=end?phoneEnd():s.pc==='wait'?`${devicesHTML()}<p class="mut sm svlead">On that computer:</p>${pcSteps()}`:'';
  const sub3=end?'Waiting for you there':s.pc==='now'?(w==='here'&&!o.mac?'We’re doing this now, below':w==='ca'?'Your accountant does this part':w==='cloud'?'We’ll help you':'On the computer that has Tally'):'5 short steps';
  add('sv3',card('pc',3,s.pc,'Connect your Tally',sub3,TALLYPC(),b3,end||open('pc')&&s.pc==='wait'));
  add('svsec',`<div class="svsec">${secHTML()}</div>`);
  return [['sv0',`${FACE()}<h1 class="obh vh1">Hi${hi}, I’m ${NAME}. Let’s get your books into AI Accountant.</h1><p class="obt">Three steps. I’ll tick each one off as we go.</p>`,'turn now sv'],...L];
}
const demoTurns0=demoTurns;
demoTurns=function(){const m=dm();if(!m||!S.chatSetup)return[];return svCards();};
/* after the Tally answer the questions above are already in step 2, so the old question turns go */
const thread2=thread;thread=st=>{const L=thread2(st);if(!dm()||!S.chatSetup||!dm().goal)return L;return L.filter(x=>!/^q2(a)?$/.test(x[0]));};
A.svOpen=k=>{const m=dm(),s=svState(),op=m.svo||(m.svo={});op[k]=!(op[k]??(s[k]==='now'));};
/* a new choice closes what the user had opened, so the next step shows */
const dmWhere1=A.dmWhere;A.dmWhere=v=>{const m=dm();if(m)m.svo={};dmWhere1(v);};
const dmGoal1=A.dmGoal;A.dmGoal=g=>{const m=dm();if(m)m.svo={};dmGoal1(g);};
const dmNext1=A.dmNext;A.dmNext=()=>{const m=dm();if(m)m.svo={};dmNext1();};

/* ---------- 3. "Is my data safe?" as a picture ---------- */
secHTML=function(){
  const m=dm();
  return `<div class="dmsec ${m.sec?'open':''}"><button class="dmsech" data-a="dmSec" aria-expanded="${m.sec}"><span class="dmshield">${ic('lock-keyhole',18)}</span><span class="dmst1"><b>Is my data safe?</b><small>Setup only reads your Tally · You say OK to every entry</small></span><span class="dmmore">${m.sec?'Hide':'How it works'}${ic('chevron-down',14)}</span></button>
  ${m.sec?`<div class="svflow" role="img" aria-label="Your Tally to AI Accountant: setup only reads your books. AI Accountant to your Tally: an entry goes in only after your OK.">
     <div class="svbox"><span>${ic('book-open',20)}</span><b>Your Tally</b><small>On your computer</small></div>
     <div class="svlinks"><div class="svl rd"><small>Setup only reads your books</small><i></i></div><div class="svl ok"><i></i><small>An entry goes in only after your OK</small></div></div>
     <div class="svbox"><span class="svlogo"><img src="assets/favicon-light.svg" alt=""></span><b>AI Accountant</b><small>Reads and suggests</small></div></div>
   <div class="dmtiles">${SEC.map(([icon,k,v])=>`<div class="dmtile"><span class="dmti">${ic(icon,16)}</span><div><b>${k}</b><small>${v}</small></div></div>`).join('')}</div>`:''}</div>`;
};

/* ---------- 4. no forced scroll while the user reads above ---------- */
let svHold=false;
const svThread=()=>$('#thread');
const svNear=t=>t.scrollHeight-t.scrollTop-t.clientHeight<60;
let svDown=false;
function svUp(){svHold=true;svDown=false;svJump();}
function svDn(){svDown=true;}
addEventListener('wheel',e=>{if(!(e.target.closest&&e.target.closest('#thread')))return;if(e.deltaY<0)svUp();else if(e.deltaY>0)svDn();},{passive:true});
let svY=0;addEventListener('touchstart',e=>{svY=e.touches[0].clientY;},{passive:true});
addEventListener('touchmove',e=>{if(!(e.target.closest&&e.target.closest('#thread')))return;const y=e.touches[0].clientY;if(y>svY+6)svUp();else if(y<svY-6)svDn();},{passive:true});
addEventListener('keydown',e=>{if(['PageUp','ArrowUp','Home'].includes(e.key))svUp();else if(['PageDown','ArrowDown','End'].includes(e.key))svDn();});
addEventListener('scroll',e=>{const t=e.target;if(t&&t.id==='thread'&&svHold&&svDown&&svNear(t)){svHold=false;svJump();}},true);   // let go only when the reader scrolls back down to the end
addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-a]')&&!e.target.closest('[data-a=svOpen],[data-a=dmSec],[data-a=dmOpen]'))svHold=false;},true);   // a choice moves on, as before
function svJump(){let b=$('#svjump');const t=svThread();if(!t)return;
  if(!b){b=document.createElement('button');b.id='svjump';b.type='button';b.innerHTML=`${ic('arrow-down',14)}Latest`;b.onclick=()=>{svHold=false;t.scrollTo({top:t.scrollHeight,behavior:'smooth'});svJump();};$('#ask').prepend(b);}
  b.hidden=!svHold||svNear(t);}
const toEnd1=toEnd;toEnd=j=>{if(svHold){svJump();return;}toEnd1(j);};
const toEndSoft1=toEndSoft;toEndSoft=()=>{if(svHold){svJump();return;}toEndSoft1();};
const secInView1=secInView;secInView=()=>{svHold=true;secInView1();};   // the user opened it to read: stay there

/* ---------- 5. Desktop / Mobile switch, with a phone frame ---------- */
(()=>{if(PHONE||FAST)return;const K='zane.view.11s';
  const tg=document.createElement('div');tg.id='vtog';tg.setAttribute('role','group');tg.setAttribute('aria-label','Show the design for');
  tg.innerHTML=`<button type="button" data-view="desk" aria-pressed="true">${ic('monitor',14)}Desktop</button><button type="button" data-view="phone" aria-pressed="false">${ic('smartphone',14)}Mobile</button>`;document.body.append(tg);
  const src=()=>'index.html?phone'+(SIGNUP&&!FAST?'&signup':'');
  const set=v=>{tg.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===v));let p=$('#pview');
    if(v==='phone'){if(!p){p=document.createElement('div');p.id='pview';
      p.innerHTML=`<div class="devw"><div class="dev"><i class="db b1"></i><i class="db b2"></i><i class="db b3"></i><i class="db b4"></i><div class="dscr"><div class="dsb"><span class="dt">9:41</span><span class="isl"></span><span class="dic"><svg viewBox="0 0 18 12" width="18" height="12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><span class="bat"><i></i></span></span></div><iframe title="AI Accountant on a phone" src="${src()}"></iframe><span class="dhome"></span></div></div></div>
      <div class="pside"><h2>On a phone</h2><p>The same three steps. Step 2 says right away that Tally runs on a Windows computer, and shows what happens on the phone and what happens there.</p><p>Step 3 sends the setup link to that computer.</p><button type="button" class="btn o">Start the phone again</button></div>`;
      document.body.append(p);const fit=()=>{const k=Math.min(1,(innerHeight-48)/872,(innerWidth-48)/430);p.style.setProperty('--k',k.toFixed(3));};fit();addEventListener('resize',fit);
      p.querySelector('.pside .btn').onclick=()=>{p.querySelector('iframe').src=src();};}else p.querySelector('iframe').src=src();p.hidden=false;}
    else if(p)p.hidden=true;
    try{sessionStorage.setItem(K,v);}catch(e){}};
  tg.addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b)set(b.dataset.view);});
  let v=Q.get('view');if(!v)try{v=sessionStorage.getItem(K);}catch(e){}if(v==='phone')set('phone');})();
if(PHONE)document.documentElement.classList.add('inphone');
