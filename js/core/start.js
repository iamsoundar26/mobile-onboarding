/* Starts the prototype once every other script has loaded. */
voiceActions();forget();boot();   // no resume: a refresh always starts again at sign-up
Human.check().then(()=>{if(Human.connected&&!FAST)Human.prepare(voiceLines());});
setInterval(frame,120);
autopilot();

