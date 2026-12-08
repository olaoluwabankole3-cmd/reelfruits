(() => {
  const hero = document.querySelector(".hero");
  const field = hero.querySelector(".reel-field");
  const button = document.querySelector("#hero-reel-toggle");
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const context = field.getContext("2d");
  if (!context) return;

  // Each filmstrip crosses the entire hero on its own heading.
  const strips = [
    [-26, -.96, .6, .28], [-17, -.70, 2.7, .34], [-31, -.35, 4.6, .35],
    [-13, -.08, 1.4, .32], [-25, .24, 5.8, .30], [-37, .75, 5.1, .30],
    [31, -.84, 3.5, .29], [48, -.56, 2.1, .34], [27, -.25, 4.2, .34],
    [38, .04, .2, .38], [24, .38, 1.8, .30], [69, .56, 2.4, .29],
  ].map(([angle, offset, phase, opacity], index) => ({
    angle: angle * Math.PI / 180,
    offset, phase, opacity, index,
  }));

  const image = new Image();
  const pieces = [];
  let ratio = 1;
  const cursor = { x: 0, y: 0, targetX: 0, targetY: 0, strength: 0, present: false };
  let width = 0;
  let height = 0;
  let wantsMotion = !preference.matches;
  let inView = false;
  let loaded = false;
  let request = 0;
  let elapsed = 0;
  let lastTime = 0;
  let lastPaint = 0;

  function draw() {
    if (!loaded || !width || !height) return;
    const time = elapsed / 1000;
    const span = Math.hypot(width, height) * .70 + 150;
    const reach = Math.min(220, width * .39);
    const scale = Math.min(width, height);
    const compact = width <= 620;
    const samples = Math.ceil(span * 2 / 16);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    let count = 0;
    for (const strip of strips) {
      if (compact && strip.index % 3 === 1) continue;
      const directionX = Math.cos(strip.angle);
      const directionY = Math.sin(strip.angle);
      const crossX = -directionY;
      const crossY = directionX;
      const edge = (Math.abs(crossX) * width + Math.abs(crossY) * height) / 2;
      const halfWidth = Math.max(23, Math.min(46, scale * (.043 + (strip.index % 4) * .006)));
      const wave = Math.min(154, scale * (.108 + strip.index % 3 * .033));
      const originX = width / 2 + crossX * edge * strip.offset;
      const originY = height / 2 + crossY * edge * strip.offset;
      const wavelength = 148 + (strip.index % 5) * 36;
      const repeat = halfWidth * 6.4;

      let previous = null;
      for (let i = 0; i <= samples; i++) {
        const along = (i / samples * 2 - 1) * span;
        const cycle = along / wavelength + strip.phase + time * .33;
        const curve = Math.sin(cycle) * wave + Math.cos(cycle * 1.8 + strip.phase) * wave * .18;
        const baseX = originX + along * directionX + curve * crossX;
        const baseY = originY + along * directionY + curve * crossY;
        const dx = baseX - cursor.x;
        const dy = baseY - cursor.y;
        const distance = Math.hypot(dx, dy);
        const near = Math.max(0, 1 - distance / reach) ** 2 * cursor.strength;
        const centerX = baseX + dx / Math.max(distance, 20) * 54 * near;
        const centerY = baseY + dy / Math.max(distance, 20) * 54 * near;
        const slope = wave / wavelength * (Math.cos(cycle) - Math.sin(cycle * 1.8 + strip.phase) * .324);
        const invLength = 1 / Math.hypot(1, slope);
        const twist = Math.cos(cycle * 1.28 + strip.phase);
        const projectedWidth = halfWidth * (.57 + .43 * Math.abs(twist)) * (1 + near * .17);
        const acrossX = (crossX - directionX * slope) * invLength * projectedWidth;
        const acrossY = (crossY - directionY * slope) * invLength * projectedWidth;
        const depth = Math.cos(cycle + strip.phase) * .54 - near * .18;
        const opacity = (strip.opacity + .13 + near * .24) * (.76 + .24 * Math.abs(twist));
        const slide = along / repeat + strip.phase - time * (.19 + strip.index % 3 * .022);
        const point = { x: centerX, y: centerY, acrossX, acrossY, depth, opacity, slide };

        if (previous && centerX > -85 && centerX < width + 85 &&
            centerY > -85 && centerY < height + 85) {
          const piece = pieces[count] || (pieces[count] = {});
          piece.a = previous;
          piece.b = point;
          piece.depth = (previous.depth + depth) / 2;
          count++;
        }
        previous = point;
      }
    }

    pieces.length = count;
    pieces.sort((a, b) => b.depth - a.depth);
    for (const { a, b } of pieces) {
      const acrossX = a.acrossX + b.acrossX;
      const acrossY = a.acrossY + b.acrossY;
      const forwardX = b.x - a.x;
      const forwardY = b.y - a.y;
      // Map a narrow texture slice across the average width of this span.
      context.setTransform(ratio * acrossX, ratio * acrossY, ratio * forwardX,
        ratio * forwardY, ratio * (a.x - acrossX / 2), ratio * (a.y - acrossY / 2));
      context.globalAlpha = (a.opacity + b.opacity) / 2;
      const start = a.slide - Math.floor(a.slide);
      const length = b.slide - a.slide;
      const first = Math.min(length, 1 - start);
      context.drawImage(image, 0, start * image.height, image.width, first * image.height,
        0, 0, 1, first / length + .025);
      if (first < length) {
        context.drawImage(image, 0, 0, image.width, (length - first) * image.height,
          0, first / length, 1, 1 - first / length + .025);
      }
    }
  }

  function resize() {
    const bounds = field.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    ratio = Math.min(devicePixelRatio || 1, 1.5);
    field.width = Math.round(width * ratio);
    field.height = Math.round(height * ratio);
    draw();
  }

  function tick(time) {
    request = 0;
    if (!wantsMotion || !inView || document.hidden) return;
    if (lastTime) elapsed += Math.min(42, time - lastTime);
    lastTime = time;
    cursor.x += (cursor.targetX - cursor.x) * .17;
    cursor.y += (cursor.targetY - cursor.y) * .17;
    cursor.strength += ((cursor.present ? 1 : 0) - cursor.strength) * .12;
    if (time - lastPaint >= 25) {
      lastPaint = time;
      draw();
    }
    request = requestAnimationFrame(tick);
  }

  function syncPlayback() {
    const label = wantsMotion ? "Pause background animation" : "Play background animation";
    button.setAttribute("aria-label", label);
    button.title = label;
    button.toggleAttribute("data-playing", wantsMotion);
    if (loaded && wantsMotion && inView && !document.hidden) {
      if (!request) request = requestAnimationFrame(tick);
    } else {
      cancelAnimationFrame(request);
      request = 0;
      lastTime = 0;
    }
  }

  function setPointer(event) {
    const bounds = field.getBoundingClientRect();
    cursor.targetX = event.clientX - bounds.left;
    cursor.targetY = event.clientY - bounds.top;
    if (!cursor.present) {
      cursor.x = cursor.targetX;
      cursor.y = cursor.targetY;
    }
    cursor.present = true;
  }

  let touchTimer;
  hero.addEventListener("pointermove", event => {
    if (event.pointerType !== "touch" && wantsMotion) setPointer(event);
  }, { passive: true });
  hero.addEventListener("pointerdown", event => {
    if (event.pointerType !== "touch" || !wantsMotion || event.target.closest("a,button")) return;
    setPointer(event);
    clearTimeout(touchTimer);
    touchTimer = setTimeout(() => { cursor.present = false; }, 380);
  }, { passive: true });
  hero.addEventListener("pointerleave", event => {
    if (event.pointerType !== "touch") cursor.present = false;
  });
  button.addEventListener("click", () => { wantsMotion = !wantsMotion; syncPlayback(); });
  preference.addEventListener("change", () => { wantsMotion = !preference.matches; syncPlayback(); });
  document.addEventListener("visibilitychange", syncPlayback);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    syncPlayback();
  }).observe(hero);
  new ResizeObserver(resize).observe(field);

  image.src = "assets/fruit-filmstrip.webp";
  image.decode().then(() => {
    loaded = true;
    button.hidden = false;
    resize();
    syncPlayback();
  }).catch(() => { button.hidden = true; });
})();
