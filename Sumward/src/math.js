"use strict";
Sumward.math = (() => {
  const pick = array => array[Math.floor(Math.random()*array.length)];
  const ruleBook = {
    "+": (a,b,limit) => a+b <= limit ? a+b : null,
    "−": (a,b) => a >= b ? a-b : null,
    "×": (a,b) => a*b,
    "÷": (a,b) => a/b
  };
  function session(level, mode=Sumward.config.modes.classic) {
    const maxTier=level.difficulty<=2 && mode===Sumward.config.modes.classic ? 5 : mode.maxTier;
    return {operations:level.operations, maxTier, tier:Math.max(0,Math.min(maxTier,level.difficulty+mode.offset)), last:"",
      rightRun:0, wrongRun:0, attempts:0, correct:0};
  }
  function problem(state, requiredOperation) {
    const sign = requiredOperation || pick(state.operations);
    const limited = ["×","÷"].includes(sign) ? Sumward.config.factorLimits : Sumward.config.numberLimits;
    const limit = limited[state.tier];
    // Drawing from a finite pool guarantees a different question even at the easiest tier.
    const pool = [];
    for (let a=1; a<=limit; a++) {
      for (let b=1; b<=limit; b++) {
        const left = sign === "÷" ? a*b : a;
        const answer = ruleBook[sign](left,b,limit);
        const text = left+" "+sign+" "+b;
        if (answer !== null && text !== state.last) pool.push({a:left,b,sign,text,answer});
      }
    }
    const q = pick(pool);
    state.last = q.text;
    const nearby = [-3,-2,-1,1,2,3].map(d=>q.answer+d)
      .filter(n=>n>=0 && n<=(["×","÷"].includes(sign) ? limit*limit : limit));
    // Sample without replacement, then shuffle the three answer positions.
    const choices = [q.answer];
    while (choices.length<3) choices.push(nearby.splice(Math.floor(Math.random()*nearby.length),1)[0]);
    for (let i=2;i>0;i--) {
      const j = Math.floor(Math.random()*(i+1));
      [choices[i],choices[j]] = [choices[j],choices[i]];
    }
    return {...q, choices};
  }
  function record(state, correct) {
    const cfg = Sumward.config;
    state.attempts++;
    if (correct) {
      state.correct++; state.wrongRun = 0; state.rightRun++;
      if (state.rightRun >= cfg.harderAfter) {
        state.tier = Math.min(state.maxTier,state.tier+1); state.rightRun=0;
      }
    } else {
      state.rightRun=0; state.wrongRun++;
      if (state.wrongRun >= cfg.easierAfter) { state.tier=Math.max(0,state.tier-1); state.wrongRun=0; }
    }
  }
  return {session,problem,record,ruleBook};
})();
