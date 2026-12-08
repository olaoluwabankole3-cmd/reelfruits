(() => {
  const root = document.documentElement;
  const earliestReveal = performance.now() + 450;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let revealTimer;
  let removalTimer;

  root.dataset.pageLoading = "active";
  const limitTimer = setTimeout(reveal, 1800);

  function dismiss() {
    delete root.dataset.pageLoading;
    clearTimeout(limitTimer);
    clearTimeout(revealTimer);
    clearTimeout(removalTimer);
    removeEventListener("load", pageLoaded);
    document.removeEventListener("focusin", dismiss);
  }

  function reveal() {
    if (root.dataset.pageLoading !== "active") return;
    if (reduceMotion.matches) {
      dismiss();
      return;
    }
    root.dataset.pageLoading = "leaving";
    removalTimer = setTimeout(dismiss, 200);
  }

  function pageLoaded() {
    revealTimer = setTimeout(reveal, Math.max(0, earliestReveal - performance.now()));
  }

  addEventListener("load", pageLoaded, { once: true });
  addEventListener("pagehide", dismiss, { once: true });
  document.addEventListener("focusin", dismiss, { once: true });
})();
