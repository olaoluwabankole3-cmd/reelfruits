(() => {
  const root = document.documentElement;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let revealTimer;
  let removalTimer;

  root.dataset.pageLoading = "active";
  const limitTimer = setTimeout(reveal, 3000);

  function dismiss() {
    delete root.dataset.pageLoading;
    clearTimeout(limitTimer);
    clearTimeout(revealTimer);
    clearTimeout(removalTimer);
    document.removeEventListener("DOMContentLoaded", pageReady);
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

  function pageReady() {
    revealTimer = setTimeout(reveal, reduceMotion.matches ? 0 : 1250);
  }

  document.addEventListener("DOMContentLoaded", pageReady, { once: true });
  addEventListener("pagehide", dismiss, { once: true });
  document.addEventListener("focusin", dismiss, { once: true });
})();
