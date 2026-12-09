(function () {
  "use strict";

  const data = window.resumeData;
  if (!data) return;
  document.documentElement.classList.add("js");

  const escapeHTML = (value) =>
    String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);

  const byId = (id) => document.getElementById(id);
  const stops = byId("map-stops");
  const projects = data.projects;
  if (projects.length) {
    const points = projects.map((project, index) => ({
      x: projects.length === 1 ? 50 : 10 + 80 * index / (projects.length - 1),
      y: [66, 66, 38, 38, 63][index % 5]
    }));
    byId("active-track").setAttribute("d", "M-4 66 " +
      points.map(({ x, y }) => `L${x} ${y}`).join(" ") + ` H104`);
    const selectStop = (index) => {
      const project = projects[index];
      byId("ticket-title").textContent = project.title;
      byId("ticket-copy").textContent = project.description;
      byId("stop-count").textContent = `Stop ${index + 1} / ${projects.length}`;
      Array.from(stops.children).forEach((button, i) =>
        button.setAttribute("aria-pressed", String(i === index)));
    };
    projects.forEach((project, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "map-stop";
      button.style.setProperty("--x", points[index].x + "%");
      button.style.setProperty("--y", points[index].y + "%");
      button.setAttribute("aria-label", project.title);
      const label = document.createElement("span");
      label.textContent = project.title;
      button.append(label);
      button.addEventListener("click", () => selectStop(index));
      stops.append(button);
    });
    selectStop(Math.min(1, projects.length - 1));
    stops.addEventListener("keydown", (event) => {
      const index = Array.from(stops.children).indexOf(event.target);
      if (index < 0 || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      const next = (index + (event.key === "ArrowRight" ? 1 : -1) + projects.length) % projects.length;
      stops.children[next].focus();
      selectStop(next);
    });
  } else {
    stops.closest("section").hidden = true;
  }
  byId("person-name").textContent = data.basics.name;
  byId("person-role").textContent = data.basics.role;
  byId("person-summary").textContent = data.basics.summary;
  byId("availability-copy").textContent = data.basics.availability;
  document.querySelectorAll("[data-resume-label]").forEach((element) => {
    element.textContent = data.sectionLabels[element.dataset.resumeLabel];
  });
  document.title = `${data.basics.name} — Resume`;
  const description = `${data.basics.role}. ${data.basics.availability}. Explore projects, skills, experience, and education.`;
  document.querySelector('meta[name="description"]').content = description;
  document.querySelector('meta[property="og:title"]').content = document.title;
  document.querySelector('meta[property="og:description"]').content = description;
  document.querySelector('meta[name="twitter:title"]').content = document.title;
  document.querySelector('meta[name="twitter:description"]').content = description;
  const canonical = data.basics.canonicalUrl;
  document.querySelector('link[rel="canonical"]').href = canonical;
  document.querySelector('meta[property="og:url"]').content = canonical;
  const preview = new URL("assets/og-preview.png", canonical).href;
  document.querySelector('meta[property="og:image"]').content = preview;
  document.querySelector('meta[name="twitter:image"]').content = preview;
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: data.basics.name,
    jobTitle: data.basics.role,
    description: data.basics.summary,
    email: `mailto:${data.basics.email}`,
    url: canonical,
    sameAs: Array.isArray(data.basics.profiles) ? data.basics.profiles.map((profile) => profile.url) : [],
    knowsAbout: data.skills.flatMap((group) => group.items)
  };
  byId("person-jsonld").textContent = JSON.stringify(personSchema);
  byId("contact-link").href = `mailto:${data.basics.email}`;
  byId("hero-email").href = `mailto:${data.basics.email}`;
  byId("hero-email").textContent = data.basics.email;
  byId("footer-email").href = `mailto:${data.basics.email}`;
  byId("footer-email").textContent = data.basics.email;
  const profileLinks = Array.isArray(data.basics.profiles) ? data.basics.profiles : [];
  byId("profile-links").innerHTML = profileLinks.map((profile) => {
    try {
      const url = new URL(profile.url);
      if (url.protocol !== "https:" && url.protocol !== "http:") return "";
      return `<a href="${escapeHTML(url.href)}">${escapeHTML(profile.label)}</a>`;
    } catch {
      return "";
    }
  }).join("");

  const station = (title, date, lines, id, subtitle = "") => `
    <details class="station" data-station data-reveal id="station-${escapeHTML(id)}">
      <summary>
        <span class="station-dot" aria-hidden="true"></span>
        <span class="station-text">
          <span class="station-title">${escapeHTML(title)}</span>
          ${subtitle ? `<span class="station-caption">${escapeHTML(subtitle)}</span>` : ""}
        </span>
        ${date ? `<span class="station-date">${escapeHTML(date)}</span>` : ""}
        <span class="station-chevron" aria-hidden="true">+</span>
      </summary>
      <div class="station-ticket">${lines.map((line) => `<p>${line}</p>`).join("")}</div>
    </details>`;

  byId("experience-list").innerHTML = data.experience.map((item) =>
    station(item.title, item.date, [escapeHTML(item.organization)], item.id)
  ).join("");

  byId("projects-list").innerHTML = data.projects.map((item) =>
    station(item.title, "", [escapeHTML(item.description)], item.id)
  ).join("");

  byId("skills-list").innerHTML = data.skills.map((group, index) => `
    <article class="skill-line" style="--route-color: var(--${["blue", "gold", "purple"][index % 3]})">
      <h3>${escapeHTML(group.name)}</h3>
      <ul class="skill-items">${group.items.map((item) => `<li>${escapeHTML(item)}</li>`).join("")}</ul>
    </article>`).join("");

  byId("education-list").innerHTML = data.education.map((item) =>
    station(item.institution, item.date, [item.qualification, item.distinction].filter(Boolean).map(escapeHTML), item.id)
  ).join("");

  byId("eligibility-list").innerHTML = data.eligibility.map((item) =>
    station(item.title, item.date, [item.issuer, item.detail].filter(Boolean).map(escapeHTML), item.id)
  ).join("");

  byId("training-list").innerHTML = data.training.map((item) =>
    station(item.title, item.date, [escapeHTML(item.provider)], item.id, item.provider)
  ).join("");

  const pdfLink = byId("pdf-link");
  if (data.basics.pdfAvailable) {
    document.documentElement.classList.add("has-pdf");
    pdfLink.removeAttribute("aria-disabled");
    byId("pdf-status").textContent = "PDF ready";
    pdfLink.setAttribute("download", "Carmelo-Balsarza-Resume.pdf");
  } else {
    pdfLink.setAttribute("aria-disabled", "true");
    pdfLink.addEventListener("click", (event) => event.preventDefault());
  }

  const viewToggle = byId("view-toggle");
  let closedBeforePrint = [];
  window.addEventListener("beforeprint", () => {
    closedBeforePrint = Array.from(document.querySelectorAll("details[data-station]:not([open])"));
    closedBeforePrint.forEach(station => { station.open = true; });
  });
  window.addEventListener("afterprint", () => {
    closedBeforePrint.forEach(station => { station.open = false; });
    closedBeforePrint = [];
  });
  viewToggle.addEventListener("click", () => {
    const enteringPlain = document.documentElement.dataset.view !== "plain";
    document.documentElement.dataset.view = enteringPlain ? "plain" : "map";
    viewToggle.setAttribute("aria-pressed", String(enteringPlain));
    viewToggle.textContent = enteringPlain ? "Back to map" : "Plain resume";
    document.querySelectorAll("details[data-station]").forEach((item) => {
      if (enteringPlain) {
        item.dataset.openBeforePlain = String(item.open);
        item.open = true;
      } else {
        item.open = item.dataset.openBeforePlain === "true";
        delete item.dataset.openBeforePlain;
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (!event.target.matches("details[data-station] > summary")) return;
    const summaries = Array.from(document.querySelectorAll("details[data-station] > summary"));
    const current = summaries.indexOf(event.target);
    const direction = event.key === "ArrowDown" || event.key === "ArrowRight" ? 1
      : event.key === "ArrowUp" || event.key === "ArrowLeft" ? -1
        : 0;
    if (!direction) return;
    event.preventDefault();
    summaries[(current + direction + summaries.length) % summaries.length].focus();
  });

  const root = document.documentElement;
  const themeToggle = byId("theme-toggle");
  const themeIcon = themeToggle.querySelector(".theme-icon");
  const themeLabel = themeToggle.querySelector(".theme-label");
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  const storedTheme = (() => {
    try { return localStorage.getItem("career-map-theme"); }
    catch { return null; }
  })();
  if (storedTheme === "light" || storedTheme === "dark") root.dataset.theme = storedTheme;

  const currentTheme = () => root.dataset.theme || (systemTheme.matches ? "dark" : "light");
  const updateThemeButton = () => {
    const dark = currentTheme() === "dark";
    themeToggle.setAttribute("aria-label", "Dark mode");
    themeToggle.setAttribute("aria-pressed", String(dark));
    themeLabel.textContent = dark ? "Use light mode" : "Use dark mode";
    themeIcon.textContent = dark ? "☼" : "◐";
  };
  updateThemeButton();
  themeToggle.addEventListener("click", () => {
    const next = currentTheme() === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("career-map-theme", next); }
    catch { /* Theme still works for this visit if storage is unavailable. */ }
    updateThemeButton();
  });
  systemTheme.addEventListener?.("change", () => {
    if (!root.dataset.theme) updateThemeButton();
  });

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const revealItems = Array.from(document.querySelectorAll("[data-reveal]"));
  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    revealItems.forEach((item) => item.classList.add("will-reveal"));
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  const egg = byId("easter-egg");
  const eggMessage = byId("easter-message");
  egg.setAttribute("aria-controls", "easter-message");
  egg.setAttribute("aria-expanded", "false");
  egg.addEventListener("click", () => {
    const opened = eggMessage.hidden;
    eggMessage.hidden = !opened;
    egg.classList.toggle("is-punched", opened);
    egg.setAttribute("aria-expanded", String(opened));
    egg.setAttribute("aria-label", opened ? "Ticket punched" : "Punch the ticket for a small surprise");
  });
})();
