(() => {
  "use strict";
  const portrait = document.querySelector("#portrait");
  const canvas = document.querySelector("#pixel-portrait");
  const pixelSwitch = document.querySelector("#pixel-switch");
  const enablePixelView = () => {
    const context = canvas.getContext("2d");
    if (!context || !portrait.naturalWidth) return;
    context.drawImage(portrait, 0, 0, canvas.width, canvas.height);
    pixelSwitch.disabled = false;
  };
  portrait.addEventListener("load", enablePixelView, { once: true });
  if (portrait.complete) enablePixelView();
  pixelSwitch.addEventListener("click", () => {
    const showPixels = canvas.hidden;
    canvas.hidden = !showPixels;
    pixelSwitch.setAttribute("aria-pressed", String(showPixels));
  });

  const files = [
    { name: "diagram.svg", folder: "images" },
    { name: "notes.md", folder: "documents" },
    { name: "index.js", folder: "scripts" }
  ];
  const tree = document.querySelector("#file-tree");
  const sortButton = document.querySelector("#sort-files");
  let sorted = false;
  function drawTree() {
    const list = document.createElement("ul");
    for (const file of files) {
      const row = document.createElement("li");
      const path = document.createElement("span");
      path.textContent = sorted ? file.folder + "/" : "";
      row.append(path, file.name);
      list.append(row);
    }
    tree.replaceChildren(list);
    sortButton.textContent = sorted ? "Undo sort" : "Run sort";
  }
  sortButton.addEventListener("click", () => {
    sorted = !sorted;
    drawTree();
    document.querySelector("#sort-status").textContent = sorted ? "3 files organized" : "Original paths restored";
  });
  drawTree();
  const projectLink = document.querySelector("#lab-project");
  const source = window.resumeData.projects.find(project => project.id === "file-autosorter");
  if (source) {
    projectLink.textContent = source.title;
    projectLink.addEventListener("click", () => {
      document.getElementById("station-" + source.id).open = true;
    });
  } else {
    projectLink.parentElement.textContent = "Sort the sample files by type.";
  }
})();
