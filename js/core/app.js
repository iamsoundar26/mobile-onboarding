/* The app core: state (S), the actions table (A), rendering of the browser page, and the Zane guide loop.
   Everything here is global, so the screens and the assistant files that load after it can use it. */
const $=s=>document.querySelector(s);
const Q=new URLSearchParams(location.search);
const wait=ms=>new Promise(r=>setTimeout(r,FAST?Math.min(ms,30):ms));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let S,run=0,z=10,t0;

/* 22 Dec: the prototype starts at sign-up. The self-tests (?test) and a signed-in session (kept until Restart or ?fresh) skip it */
const USER='zane.user.11';
function startAs(){let u=null;try{sessionStorage.removeItem(USER);}catch(e){}
  if(FAST)u={first:'Asha',last:'Rao',email:'asha@inter-test.in'};
  /* fix 1 (23 Dec): new visitors open on "Create your account". Someone who signed up or logged in on this browser before opens on Log in */
  let seen=false;try{seen=!!localStorage.getItem('zane.last.11');}catch(e){}
  if(!u)return {page:seen?'login':'signup',ob:{...newOb(),dm:{...newDm()}}};
  const name=[u.first,u.last].filter(Boolean).join(' ');return {page:'welcome',ob:{...newOb(),...u,name,biz:guessBiz(u.email||''),dm:{...newDm(),auth:true}}};}
function fresh(){
  return {run:++run,mode:null,focus:'web',wins:{web:{open:true,x:94,y:8}},...startAs(),chatSetup:true,manual:false,settling:false,downloaded:false,install:-1,installed:false,
    tally:{running:false,menu:null,cfg:false,acts:'None',port:'9000',seen:false,company:null},con:{tab:'status',field:'9000',tested:null,saved:false,signing:false},
    connected:false,sync:null,grants:{},chat:[],thinking:false,pats:0,log:[],typing:''};
}
function track(e){ if(!t0)t0=Date.now(); S.log.push([((Date.now()-t0)/1000).toFixed(0)+'s',S.mode||'—',e]); note(e); feel(e); }
function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(t._h);t._h=setTimeout(()=>t.style.display='none',3200);}

/* ---------- next step: one definition drives both "guide me" and "do it for me" ---------- */
function nextStep(){
  const t=S.tally,c=S.con;
  if(!S.downloaded) return {id:'download',plan:0,chat:true,user:true,target:'download',say:'Download the Tally helper app'};
  if(!S.installed) return S.install<0?{id:'openfile',plan:0,user:true,chat:true,target:'open-file',say:'Open the downloaded file',win:'web'}:{wait:true,plan:0,say:'Installing the Tally helper app…'};
  if(c.signing) return {wait:true,plan:0,say:'Signing you in…'};
  if(S.sync){
    if(S.sync.phase<4){
      if(!t.running) return {id:'reopen',plan:6,target:'task-tally',say:'Sync is paused. Open Tally to continue',ask:'Tally is closed, so the sync is paused. May I open it?',yes:'Open Tally'};
      if(!t.company) return companyStep(6);
      return {wait:true,plan:6,say:S.sync.phase<0?'Waiting for Sample Traders to finish syncing. Yours starts automatically.':'Syncing. You can close the browser, but keep Tally open.'};
    }
    return {done:true,plan:7,say:'Setup done'};
  }
  if(!t.running) return {id:'opentally',plan:1,target:'task-tally',say:'Open TallyPrime',ask:'May I open TallyPrime?',yes:'Open Tally'};
  if(!c.saved){
    const manualNeedsPort=S.mode==='manual'&&!t.seen;
    if(t.acts!=='Both'||manualNeedsPort||t.cfg){
      const a=t.acts!=='Both'?{ask:'Tally’s connectivity is off. May I turn it on?',yes:'Turn it on',key:'conn'}:{};
      const st=(id,target,say)=>({id,plan:2,win:'tally',target,say,...a});
      if(t.cfg) return t.acts!=='Both'?st('both','tally-both','Set “TallyPrime acts as” to Both'):st('accept','tally-accept',`Note the port: ${t.port}. Then press Accept`);
      if(t.menu==='connectivity') return st('cs','tally-cs','Open Client/Server configuration');
      if(t.menu==='settings') return st('conn','tally-connectivity','Choose Connectivity');
      if(t.menu==='help') return st('set','tally-settings','Choose Settings');
      return st('help','tally-help','Click F1: Help');
    }
    if(c.tab!=='config') return {id:'tab',plan:3,win:'connector',target:'con-config',say:'Open Tally Configuration'};
    if(c.field!==t.port) return {id:'port',plan:3,win:'connector',target:'con-port',type:t.port,say:`Type ${t.port} in Port`};
    if(c.tested!==true) return {id:'test',plan:3,win:'connector',target:'con-test',say:'Test the connection'};
    return {id:'save',plan:3,win:'connector',target:'con-save',say:'Save the configuration'};
  }
  if(!t.company) return companyStep(4);
  return {id:'connect',plan:5,chat:true,user:true,target:'web-start',say:'Connect Inter Test'};
}
function companyStep(plan){
  const t=S.tally, st=(id,target,say)=>({id,plan,win:'tally',target,say,key:'company',ask:'Which company should I open in Tally?',yes:'Inter Test'});
  if(t.menu==='select') return st('pick','tally-co','Pick Inter Test');
  if(t.menu==='company') return st('sel','tally-select','Choose Select');
  return st('comp','tally-company','Click K: Company');
}

/* ---------- rendering (screens are in views.js) ---------- */
function render(){
  const d=$('#desk');let el=$('#w-web');
  if(!el){el=document.createElement('div');el.className='win fullw';el.id='w-web';el.dataset.win='web';$('#wins').appendChild(el);el.style.zIndex=++z;}
  el.style.cssText+=';left:0;top:0;width:'+d.clientWidth+'px;height:'+d.clientHeight+'px';
  const v=el._v||(el._v=el.appendChild(Object.assign(document.createElement('div'),{className:'webview'}))),html=webHTML();   // the chat sits next to the page, so a redraw never touches it
  if(el._h!==html){
    const same=el._view===S.page,at=v.contains(document.activeElement)&&(document.activeElement.id||document.activeElement.dataset.g),car=at&&document.activeElement.selectionStart,
      sc=[...v.querySelectorAll('.body')].map(b=>same?b.scrollTop:0);
    el.classList.toggle('still',same);el._view=S.page;
    v.innerHTML=el._h=html;v.querySelectorAll('.body').forEach((b,i)=>b.scrollTop=sc[i]||0);
    if(at){const n=document.getElementById(at)||v.querySelector(`[data-g="${at}"]`);if(n&&n!==document.activeElement){n.focus({preventScroll:true});if(car!=null)try{n.setSelectionRange(car,car);}catch(e){}}}   // keep the keyboard where it was
  }
  drawAI();
}
const CHIPS=[['Is my data safe?','What is the helper app?'],['Is my data safe?'],['What is a port?','What does Both mean?'],['What is a port?'],['My company is missing'],['How many vouchers?','Is my data safe?'],['How long will it take?','Pause sync'],['Is my data safe?'],['Where does my bill go?'],['Where does my bill go?'],['What did you check?','Where does my bill go?'],['What changes in Tally?'],['What next?']];
const setHTML=(el,h)=>{if(el._h===h)return false;el.innerHTML=el._h=h;return true;};  // unchanged parts keep focus and do not replay motion
/* screens are redrawn as a whole, so carry the old bar width over and let it move */
function slide(bar,from){if(!bar||!from||FAST)return;const to=bar.style.width;bar.style.width=from;void bar.offsetWidth;bar.style.width=to;}
/* ---------- actions ---------- */
const A={
  mode:v=>{const first=!S.mode;S.mode=v;S.menu='';track((first?'Chose ':'Switched to ')+(v==='auto'?'“Do it for me”':'“Guide me”'));},
  grant:v=>{S.grants[v]=true;track('Permission given: '+v);},
  q:v=>answer(v),
  mute:()=>{const on=Voice.toggle();track(on?'Voice on':'Voice off');},
  pop:v=>{S.menu=S.menu===v?'':v;},
  pat:()=>{Pal.react('proud',1600);const t=['Hi! I’m right here.','That tickles.','Ready when you are.'][S.pats++%3];S.chat.push({t});Voice.say(t,false,'happy');$('#askIn').focus();},
  hands:()=>{Voice.handsFree(!Voice.hands);track(Voice.hands?'Hands-free on':'Hands-free off');},
  send:()=>{const i=$('#askIn'),v=i.value.trim();i.value='';i.focus();sendText(v);},
  one:()=>doOne(),
  sayAgain:()=>{Buddy.again();lastSaid='';},
  reset:()=>{forget();try{sessionStorage.removeItem(USER);}catch(e){}boot();}
};

/* ---------- guide spotlight + autopilot ---------- */
function targetEl(st){
  if(!st||!st.target)return null;
  if(st.win){
    const w=$('#w-'+st.win);
    if(!w||S.focus!==st.win)return $(`[data-g="task-${st.win}"]`);
  }
  return $(`[data-g="${st.target}"]`);
}
let lastSaid='',since=0,nudged='';
const stepKey=st=>S.run+S.mode+(st.id||'w'+st.plan)+(st.k||'')+(st.wait&&S.sync?S.sync.phase<0:'');
const asking=()=>{const s=nextStep();return S.mode==='auto'&&s.ask&&!S.grants[s.key||s.id]?s:null;};
function feel(e){                                // real events drive the feelings
  if(/turned on|test passed|connected on port|Company opened|signed in|Bill read|Bill approved|Vendor added/.test(e))Pal.react('happy',1500);
  if(/test failed/.test(e)){Pal.react('worry',3000);if(S.mode){const t='I couldn’t reach Tally. Let’s check the port together.';S.chat.push({t});Voice.say(t,false,'worry');}}
  if(/Tally closed/.test(e))Pal.react('worry',2500);
  if(/Sync complete/.test(e))Pal.react('proud',4000);
  if(/Reached dashboard/.test(e)&&S.mode)Pal.react('proud',3000);
  if(/value reached/.test(e)&&S.mode){Pal.react('proud',6000);confetti();}
}
function confetti(){if(FAST||matchMedia('(prefers-reduced-motion: reduce)').matches)return;for(let i=0;i<40;i++){const c=document.createElement('i');c.className='conf';c.style.cssText=`left:${50+Math.random()*30-15}%;background:${['#3146B0','#3380FF','#FDC53A','#03A000'][i%4]};--x:${Math.random()*500-250}px;--r:${Math.random()*720}deg;animation-delay:${Math.random()*.3}s`;document.body.append(c);setTimeout(()=>c.remove(),2600);}}
function baseMood(st){
  if(Voice.listening)return'listen';if(S.confirm||asking())return'curious';if(st.done)return'proud';
  if(st.id==='reopen'||S.con.tested===false)return'worry';
  if(st.reading||st.sending)return'think';if(st.id==='fill')return'care';
  if(st.wait)return S.sync&&S.sync.phase<4?'sleepy':'calm';
  return nudged===stepKey(st)?'care':'point';
}
function drawFace(){
  const st=nextStep(),t=Voice.listening?'Listening…':S.thinking?'Thinking…':S.confirm||asking()?'Waiting for your yes':st.done?'First bill done':st.reading?'Reading your bill':st.sending?'Sending it to Tally':S.mode==='auto'&&st.user?'Your turn':st.id==='reopen'?'Sync paused':st.wait&&S.sync&&S.sync.phase>=4?'Adding your file':st.wait&&!S.installed?'Waiting for the Tally helper app':st.wait?'Watching the sync':S.mode==='auto'&&!st.user?'Working on it':'Showing you the way';
  if($('#aiState').textContent!==t)$('#aiState').textContent=t;
  const b=$('#mute'),m=Voice.on?'Turn Zane’s voice off':'Turn Zane’s voice on';if(setHTML(b,ic(Voice.on?'volume-2':'volume-x',18))){b.title=m;b.setAttribute('aria-label',m);}
  const li=Voice.listening;$('#hint').textContent=li?'Listening. I’ll stop when you pause.':Human.hears?'Click the mic to talk. It stays on this computer.':'Click the mic to talk. Speech is turned into text online.';$('#askIn').placeholder=li?'Listening…':(asksNow()?'Answer, or ask me anything':'Ask Zane');$('.askrow').classList.toggle('typing',!li&&!!$('#askIn').value);
  $('#mic').classList.toggle('on',Voice.listening);$('#ai').classList.toggle('hearing',Voice.listening);$('#hands').classList.toggle('on',Voice.hands);$('#hands').setAttribute('aria-checked',Voice.hands);
}
function frame(){
  if(!S.mode)return Buddy.hide();
  const st=nextStep(),k=stepKey(st),q=asking();Pal.base(baseMood(st));drawFace();
  if(k!==lastSaid&&!Voice.listening&&!S.thinking){            // speak once per step
    const fresh=S.mode==='manual'||q||st.user;
    if(fresh){Voice.say(q?st.ask:line(st),false,q?'curious':lineMood(st));lastSaid=k;}
    else{lastSaid=k;if(S.phase!==st.plan){S.phase=st.plan;if(AUTO[st.plan])Voice.say(AUTO[st.plan],true,st.plan===7||st.plan===12?'proud':'point');}}
    since=Date.now();
  }
  if(!S.wins.web.open&&(q||st.chat))return Buddy.point(S.run+'shut',()=>$('[data-g="task-web"]'),'I’m waiting in the browser. Open it here.',FAST);
  if(S.doing||(S.mode==='auto'&&!st.user))return; // a step is being done, or autopilot drives the buddy
  const el=!st.chat&&!S.bye&&targetEl(st);if(!el)return Buddy.hide();   // nothing to point at: Zane is in the chat
  const g=el.dataset.g,swap=g.startsWith('task-')&&st.target!==g;
  const text=swap?`First, switch to ${{web:'the browser',tally:'TallyPrime',connector:'the Tally helper app'}[st.win]} here.`:line(st);
  Buddy.point(S.run+g+text,()=>$(`[data-g="${g}"]`),text,FAST);
  if(!FAST&&!st.user&&!S.confirm&&nudged!==k&&Date.now()-since>14000&&!Voice.listening){nudged=k;track('Offered help at: '+st.say); // offer help once per step
    Buddy.say('Take your time. Want a hand?','<button data-a="one">Do this one for me</button><button data-a="sayAgain">Say it again</button>');S.offered=k;Voice.say('Take your time. Want a hand?',true,'care');}
}
async function doOne(){const s=S;if(s.doing)return;s.doing=true;try{await oneStep();}finally{s.doing=false;}}
async function oneStep(){                          // does a single step, then hands back
  const st=nextStep(),el=targetEl(st);if(!el||st.wait||st.user){if(st.user){S.chat.push({t:(st.id==='openfile'?'Your browser keeps this click for you. I can take over after that.':'This one is your choice, so I’ll leave it to you.')});drawAI();}return;}
  const g=el.dataset.g,id=S.run;track('Did one step for the user: '+st.say);
  if(!await Buddy.drive(()=>$(`[data-g="${g}"]`),FAST)||id!==S.run)return;
  await wait(250);const now=targetEl(nextStep());if(!now||now.dataset.g!==g)return;
  if(st.type&&g===st.target){S.con.field=st.type;S.con.tested=null;render();}else now.click();
}
/* a click somewhere else inside the window she is pointing at */
document.addEventListener('click',e=>{
  if(!e.isTrusted||S.mode!=='manual')return;const st=nextStep(),el=targetEl(st),w=e.target.closest('.win');
  if(!el||!w||!el.closest('.win')||w!==el.closest('.win')||el.contains(e.target)||e.target.closest('input,.tbar,#ai'))return;
  const k=stepKey(st);setTimeout(()=>{if(stepKey(nextStep())!==k||!S.mode)return;Pal.react('care',1800);Buddy.say('Not that one. It’s right here.');track('Clicked elsewhere at: '+st.say);},60);
},true);
/* hold to talk: the button, or Option/Alt */
Voice.onChange=()=>drawAI();Voice.onText=t=>{$('#askIn').value=t;};
Voice.onHands=t=>asksNow()?sendText(t):heardHandsFree(t);
Voice.onHeard=t=>{$('#askIn').value='';sendText(t);};
Voice.onError=t=>{Pal.react('care',2500);if(asksNow())toast(t);else S.chat.push({t});drawAI();};
const hold=()=>{if((S.mode||asksNow())&&!Voice.listening){track('Started talking');Voice.start();}};
addEventListener('keydown',e=>{if(e.key==='Alt'&&!e.repeat&&(S.mode||asksNow())){e.preventDefault();hold();}});
addEventListener('keyup',e=>{if(e.key==='Alt')Voice.stop();});
addEventListener('blur',()=>Voice.stop());
/* click: talk, and she stops by herself when you pause (or click again). Hold: talk until you let go. */
let pressed=0;
$('#mic').addEventListener('pointerdown',e=>{e.preventDefault();if(Voice.listening)return Voice.stop();pressed=Date.now();hold();});
addEventListener('pointerup',()=>{if(pressed&&Date.now()-pressed>400)Voice.stop();pressed=0;});addEventListener('pointercancel',()=>{pressed=0;Voice.stop();});
$('#mic').addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();Voice.listening?Voice.stop():hold();}});
async function autopilot(){
  for(;;){
    await wait(350);
    if(S.mode!=='auto')continue;
    const id=S.run,st=nextStep();
    if(st.user)continue;
    if(st.wait||st.done||(st.ask&&!S.grants[st.key||st.id])){if(S.wins.web.open)Buddy.hide();continue;}
    const el=targetEl(st);if(!el)continue;
    const g=el.dataset.g;
    const landed=await Buddy.drive(()=>$(`[data-g="${g}"]`),FAST);
    if(!landed||id!==S.run||S.mode!=='auto')continue;
    await wait(250);if(id!==S.run||S.mode!=='auto')continue;
    const now=targetEl(nextStep());if(!now||now.dataset.g!==g)continue;
    if(st.type&&g===st.target){
      for(let i=1;i<=st.type.length;i++){await wait(130);if(id!==S.run)break;S.con.field=st.type.slice(0,i);S.con.tested=null;render();}
      if(id===S.run)track('Port '+st.type+' filled in by assistant');
    } else now.click();
  }
}

/* ---------- events ---------- */
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b)return;
  A[b.dataset.a](b.dataset.v);
  if(b.dataset.a!=='logToggle')render();
});
document.addEventListener('click',e=>{if(S.menu&&!e.target.closest('.pop,[data-a=pop]')){S.menu='';drawAI();}});
document.addEventListener('keydown',e=>{if(e.target.id==='askIn'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();const v=e.target.value.trim();if(v){e.target.value='';sendText(v);}}});
const shutSheet=()=>{$('#sheet').style.display='none';};
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet')shutSheet();});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if(S.menu){S.menu='';drawAI();return;}if($('#sheet').style.display==='flex')shutSheet();else if(S.voucherModal){A.vBack();render();}else if(S.del||(S.upload&&(!S.upload.files||S.upload.done))||S.a2t){if(S.del)S.del=false;else if(S.upload)S.upload=null;else A.a2tClose();render();}});
addEventListener('resize',()=>render());
function boot(){Voice.handsFree(false);Voice.cancel();Voice.hush();lastSaid=nudged='';$('#aiTitle').textContent=NAME;if(!$('#face').firstChild)$('#face').innerHTML=palSVG();$('#more').innerHTML=ic('sliders-horizontal',17);$('#mic').innerHTML=ic('mic',16);$('#send').innerHTML=ic('arrow-right',16);S=fresh();t0=0;z=10;$('#wins').innerHTML='';$('#dock').append(AI);AI.classList.remove('full');$('#tin').innerHTML='';$('#toast').style.display='none';render();track('Opened the chat');render();}
if(FAST)document.head.insertAdjacentHTML('beforeend','<style>*{animation:none!important;transition:none!important}</style>');
