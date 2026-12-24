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

/* ---------- 3. Desktop / Mobile switch, with a phone frame ---------- */
(()=>{if(PHONE||FAST)return;const K='zane.view.11s';
  const tg=document.createElement('div');tg.id='vtog';tg.setAttribute('role','group');tg.setAttribute('aria-label','Show the design for');
  tg.innerHTML=`<button type="button" data-view="desk" aria-pressed="true">${ic('monitor',14)}Desktop</button><button type="button" data-view="phone" aria-pressed="false">${ic('smartphone',14)}Mobile</button>`;document.body.append(tg);
  const src=()=>'index.html?phone'+(SIGNUP&&!FAST?'&signup':'');
  const set=v=>{tg.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.view===v));let p=$('#pview');
    if(v==='phone'){if(!p){p=document.createElement('div');p.id='pview';
      p.innerHTML=`<div class="devw"><div class="dev"><i class="db b1"></i><i class="db b2"></i><i class="db b3"></i><i class="db b4"></i><div class="dscr"><div class="dsb"><span class="dt">9:41</span><span class="isl"></span><span class="dic"><svg viewBox="0 0 18 12" width="18" height="12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><span class="bat"><i></i></span></span></div><iframe title="AI Accountant on a phone" src="${src()}"></iframe><span class="dhome"></span></div></div></div>
      <div class="pside"><h2>On a phone</h2><p>The same three choices and the same example, as cards in the chat. The result stays until you tap Next.</p><p>Then Zane asks where Tally is, and sends the setup link to the computer that has it.</p><button type="button" class="btn o">Start the phone again</button></div>`;
      document.body.append(p);const fit=()=>{const k=Math.min(1,(innerHeight-48)/872,(innerWidth-48)/430);p.style.setProperty('--k',k.toFixed(3));};fit();addEventListener('resize',fit);
      p.querySelector('.pside .btn').onclick=()=>{p.querySelector('iframe').src=src();};}else p.querySelector('iframe').src=src();p.hidden=false;}
    else if(p)p.hidden=true;
    try{sessionStorage.setItem(K,v);}catch(e){}};
  tg.addEventListener('click',e=>{const b=e.target.closest('[data-view]');if(b)set(b.dataset.view);});
  let v=Q.get('view');if(!v)try{v=sessionStorage.getItem(K);}catch(e){}if(v==='phone')set('phone');})();
if(PHONE)document.documentElement.classList.add('inphone');
