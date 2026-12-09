"use strict";
Sumward.input = (() => {
  const held = new Set();
  const pressed = new Set();
  const handled = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown",
    "KeyA", "KeyD", "Space", "Enter", "NumpadEnter", "Escape", "KeyM", "KeyH", "KeyF"]);
  const normalize = code => code === "NumpadEnter" ? "Enter" : code;
  window.addEventListener("keydown", event => {
    if(event.target.closest?.("select"))return;
    if (event.ctrlKey || event.metaKey || event.altKey || !handled.has(event.code)) return;
    // Keep native keyboard activation for the utility buttons.
    if ((event.code === "Enter" || event.code === "Space") && event.target.closest?.("button")) return;
    event.preventDefault();
    const code = normalize(event.code);
    if (!held.has(code) && !event.repeat) pressed.add(code);
    held.add(code);
  });
  window.addEventListener("keyup", event => held.delete(normalize(event.code)));
  function clear() { held.clear(); pressed.clear(); }
  window.addEventListener("blur", clear);
  return {
    down: (...keys) => keys.some(key => held.has(key)),
    hit: (...keys) => keys.some(key => pressed.has(key)),
    endStep: () => pressed.clear(), clear
  };
})();
