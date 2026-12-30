/* Environment helpers. Loaded first, so every other script can use them. */
const FAST=new URLSearchParams(location.search).has('test');   // ?test: no waits, no motion (used by automated checks)
const LIVE=!['127.0.0.1','localhost'].includes(location.hostname)||new URLSearchParams(location.search).has('live');   // published site, or ?live
const isPhone=()=>innerWidth<=600;
