/* Environment helpers. Loaded first, so every other script can use them. */
const FAST=new URLSearchParams(location.search).has('test');   // ?test: no waits, no motion (used by automated checks)
const LIVE=!['127.0.0.1','localhost'].includes(location.hostname)||new URLSearchParams(location.search).has('live');   // published site, or ?live
/* 31 Dec 2026: all voice is hidden for now (Soundar asked). Nothing was deleted: set this to true to bring it all back,
   "Talk to Neo", the recorded and live calls, the spoken lines, the mic and the voice settings. */
const VOICE_ON=false;
document.documentElement.classList.toggle('novoice',!VOICE_ON);
const isPhone=()=>innerWidth<=600;
