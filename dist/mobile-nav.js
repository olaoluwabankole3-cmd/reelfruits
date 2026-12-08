(() => {
  const header = document.querySelector(".store-nav");
  const toggle = header?.querySelector(".film-menu");
  const menu = header?.querySelector("#reel-navigation");
  if (!toggle || !menu) return;

  const mobile = matchMedia("(max-width: 620px)");
  const label = toggle.querySelector(".film-menu-label");

  function setOpen(open) {
    toggle.setAttribute("aria-expanded", String(open));
    label.textContent = open ? "Close" : "Menu";
  }

  function syncLayout() {
    setOpen(false);
    toggle.hidden = !mobile.matches;
    header.classList.toggle("has-film-menu", mobile.matches);
  }

  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") === "false"));
  menu.addEventListener("click", event => {
    if (!mobile.matches || !event.target.closest("a")) return;
    setOpen(false);
    toggle.focus({ preventScroll: true });
  });
  document.addEventListener("pointerdown", event => {
    if (mobile.matches && !header.contains(event.target)) setOpen(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });
  mobile.addEventListener("change", syncLayout);
  syncLayout();
})();
