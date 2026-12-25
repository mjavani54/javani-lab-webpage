(() => {
  "use strict";
  const viewer = document.querySelector("#lab-viewer");
  const rows = Array.from(document.querySelectorAll("details.jl-more"));
  const toggleAll = document.querySelector(".jl-expand-all");
  if (toggleAll && rows.length) {
    const sync = () => {
      toggleAll.textContent = rows.every(row => row.open) ? "Collapse all" : "Expand all";
    };
    toggleAll.hidden = false;
    toggleAll.addEventListener("click", () => {
      const open = !rows.every(row => row.open);
      rows.forEach(row => { row.open = open; });
      sync();
    });
    rows.forEach(row => row.addEventListener("toggle", sync));
    sync();
    const reveal = () => {
      const row = rows.find(r => "#" + r.id === window.location.hash);
      if (row && !row.open) {
        row.open = true;
        row.scrollIntoView({ block: "start", behavior: "instant" });
      }
    };
    window.addEventListener("hashchange", reveal);
    reveal();
  }
  // Direct SVG links remain usable without JavaScript or dialog support.
  if (!viewer || !viewer.showModal) return;
  const title = viewer.querySelector("#jl-view-name");
  const canvas = viewer.querySelector(".jl-canvas");
  const caption = viewer.querySelector("#jl-view-caption");
  const sources = viewer.querySelector(".jl-source-links");
  const full = viewer.querySelector(".jl-full");
  const close = viewer.querySelector(".jl-close");
  const magnify = viewer.querySelector(".jl-magnify");
  const hint = viewer.querySelector(".jl-pan");
  const scale = zoomed => {
    canvas.classList.toggle("jl-magnified", zoomed);
    magnify.textContent = zoomed ? "Fit to screen" : "Zoom in";
    hint.hidden = !zoomed;
    canvas.scrollLeft = 0;
  };
  magnify.addEventListener("click", () => scale(!canvas.classList.contains("jl-magnified")));
  let opener;
  document.querySelectorAll(".jl-zoom").forEach(link => {
    link.setAttribute("aria-haspopup", "dialog");
    link.addEventListener("click", event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const figure = link.closest(".jl-figure");
      const art = link.querySelector("img").cloneNode(true);
      art.loading = "eager";
      title.textContent = link.querySelector(".jl-figure-bar > span").textContent;
      canvas.replaceChildren(art);
      caption.textContent = figure.querySelector(".jl-caption").textContent;
      sources.replaceChildren(figure.querySelector(".jl-sources").cloneNode(true));
      full.href = link.href;
      opener = link;
      viewer.showModal();
      viewer.scrollTop = 0;
      scale(false);
      document.documentElement.classList.add("jl-show");
      close.focus({ preventScroll: true });
    });
  });
  close.addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", e => { if (e.target === viewer) viewer.close(); });
  viewer.addEventListener("close", () => {
    document.documentElement.classList.remove("jl-show");
    if (opener) opener.focus({ preventScroll: true });
  });
})();

// Filters are an enhancement: every featured study is available without JavaScript.
(() => {
  const tabs = document.querySelector(".jh-tabs");
  if (!tabs) return;
  const controls = Array.from(tabs.querySelectorAll("button[data-category]"));
  const items = Array.from(document.querySelectorAll(".jl-card[data-area]"));
  const count = document.querySelector("#jh-count");
  const show = category => {
    controls.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.category === category)));
    items.forEach(item => { item.hidden = category !== "all" && item.dataset.area !== category; });
    const total = items.filter(item => !item.hidden).length;
    count.textContent = total + (total === 1 ? " featured study" : " featured studies");
  };
  controls.forEach(button => button.addEventListener("click", () => show(button.dataset.category)));
  tabs.hidden = false;

  // Keep the spotlight and deep links usable after a visitor filters the cards.
  const revealStudy = hash => {
    const target = document.getElementById(hash.slice(1))?.closest(".jl-card");
    if (target && target.hidden) show("all");
  };
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener("click", () => revealStudy(a.hash)));
  window.addEventListener("hashchange", () => {
    const target = document.getElementById(location.hash.slice(1));
    if (target?.closest(".jl-card")?.hidden) {
      revealStudy(location.hash);
      target.scrollIntoView({block:"start",behavior:"instant"});
    }
  });
})();
