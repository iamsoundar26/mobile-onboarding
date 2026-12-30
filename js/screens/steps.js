/* 24 Dec 2026, from Soundar's brief, after the step cards were taken out again the same day:
   - no chat box for now, and no sign-up: the prototype opens as if the user just signed up with Google (?signup brings it back)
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

/* ---------- 2. no forced scroll while the user reads above ---------- */
let svHold=false;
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
function svJump(){}   // 24 Dec: no "Latest" button; the page still never pulls the reader down
const toEnd1=toEnd;toEnd=j=>{if(svHold){svJump();return;}toEnd1(j);};
const toEndSoft1=toEndSoft;toEndSoft=()=>{if(svHold){svJump();return;}toEndSoft1();};
const secInView1=secInView;secInView=()=>{svHold=true;secInView1();};   // the user opened it to read: stay there

if(PHONE)document.documentElement.classList.add('inphone');
/* On a computer the prototype keeps the phone's width: the same page in a plain column, no drawn phone. */
(()=>{if(PHONE||FAST)return;
  const p=document.createElement('div');p.id='pcol';p.innerHTML=`<iframe title="AI Accountant" src="index.html?phone${Q.has('live')?'&live':''}${SIGNUP?'&signup':''}"></iframe>`;for(const e of document.body.children)e.inert=true;document.body.append(p);   // the page behind is never reached by Tab or a screen reader
  const f=p.firstChild;p.addEventListener('wheel',e=>{const t=f.contentDocument&&f.contentDocument.getElementById('thread');if(t){t.dispatchEvent(new f.contentWindow.WheelEvent('wheel',{deltaY:e.deltaY,bubbles:true}));t.scrollBy(0,e.deltaY);}},{passive:true});   // the wheel works beside the column too
  f.addEventListener('load',()=>f.focus());})();
