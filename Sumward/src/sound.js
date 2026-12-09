"use strict";
Sumward.audio = (() => {
  // Each note is [start time, start Hz, end Hz, duration]. No audio assets.
  const effects={
    jump:["triangle",[[0,265,490,.12]]],
    coin:["sine",[[0,790,850,.08],[.065,1130,1190,.13]]],
    correct:["triangle",[[0,440,440,.12],[.09,554,554,.12],[.18,659,659,.18]]],
    wrong:["sine",[[0,330,310,.10],[.10,294,294,.15]]],
    hurt:["triangle",[[0,294,245,.13],[.11,220,208,.13]]],
    finish:["triangle",[[0,392,392,.12],[.1,494,494,.12],[.2,587,587,.12],[.32,784,784,.26]]]
  };
  let context,master,muted=false;
  // A browser needs a user gesture before it can start its sound system.
  function unlock() {
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio || muted)return;
    try {
      if(!context){
        context=new Audio();master=context.createGain();master.gain.value=.12;master.connect(context.destination);
      }
      if(context.state==="suspended")context.resume().catch(()=>{});
    }catch{/* Silent play remains available on devices without an audio output. */}
  }
  function setMuted(value) {
    muted=value;
    if(master)master.gain.setTargetAtTime(value?0:.12,context.currentTime,.008);
  }
  function play(name) {
    if(muted || !context || context.state!=="running" || !effects[name])return;
    const [type,notes]=effects[name],now=context.currentTime;
    for(const [offset,from,to,duration] of notes) {
      const oscillator=context.createOscillator(), envelope=context.createGain(),start=now+offset;
      oscillator.type=type;oscillator.frequency.setValueAtTime(from,start);
      oscillator.frequency.exponentialRampToValueAtTime(to,start+duration);
      envelope.gain.setValueAtTime(.001,start);
      envelope.gain.exponentialRampToValueAtTime(.55,start+.009);
      envelope.gain.exponentialRampToValueAtTime(.001,start+duration);
      oscillator.connect(envelope);envelope.connect(master);
      oscillator.onended=()=>{oscillator.disconnect();envelope.disconnect();};
      oscillator.start(start);oscillator.stop(start+duration+.005);
    }
  }
  window.addEventListener("keydown",unlock,{capture:true});
  window.addEventListener("pointerdown",unlock,{capture:true});
  return {play,setMuted,unlock};
})();
