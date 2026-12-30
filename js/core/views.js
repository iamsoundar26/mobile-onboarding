/* Shared pieces for the screens: the checklist mark, the Tally setup steps, and the page drawn inside the browser frame.
   The page is only ever the sign-up / log-in screen (onboard.js) or the plain welcome page the chat lies over. */
const ck=(s,z=24,work)=>`<svg class="ck ${s} ${work?'work':''}" width="${z}" height="${z}" viewBox="0 0 24 24" aria-hidden="true">${s==='done'?'<circle class="f" cx="12" cy="12" r="11"/><path class="t" d="m7.5 12.4 3 3 6-6.4"/>':'<circle class="r" cx="12" cy="12" r="10" pathLength="60"/>'}</svg><span class="vh2">${{done:'Done: ',doing:'Now: ',later:'Later: '}[s]}</span>`;
const STEPS=[['Install the Tally helper app','The Tally helper app is a small app that lets AI Accountant read your Tally. Install it on the computer where you run Tally.'],['Log in to the Tally helper app','Open the Tally helper app on the computer where it is installed.'],['Connect TallyPrime','Allow the Tally helper app to make a secure Tally connection.'],['Choose your company','Select the Tally company that should sync with AI Accountant.'],['Sync your data','We will pull your books and prepare the integration.']];
const setupFlags=()=>[S.installed,S.installed&&!S.con.signing,S.con.saved,S.connected,!!(S.sync&&S.sync.phase>=4)];
const setupAt=()=>{const i=setupFlags().findIndex(f=>!f);return i<0?5:i;};

function webHTML(){
  const page=S.page==='signup'||S.page==='login'?authHTML():welcomeHTML();
  return `<div style="flex:1;min-height:0;display:flex;flex-direction:column;position:relative">${page}</div>`;
}
