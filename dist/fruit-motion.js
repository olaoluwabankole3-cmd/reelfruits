(() => {
  const story = document.querySelector(".fruit-story");
  const scene = story.querySelector(".story-scene");
  const canvas = document.querySelector("#fruit-canvas");
  const context = canvas.getContext("2d");
  const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
  const label = document.querySelector("#story-step");
  const description = document.querySelector("#story-description");
  const progressBars = [...story.querySelectorAll(".story-progress span")];
  const stages = [
    ["Fresh fruit", "Mango, pineapple and coconut."],
    ["Gently dried", "The fruit becomes slices and chips."],
    ["Into the pouch", "The dried fruit drops into its pack."],
    ["The flavours come together", "Five more packs slide into the circle."],
    ["The ReelFruit range", "Eight flavours, together in one circle."],
  ];
  const tileSize = 384;
  const fruitNames = ["mango", "pineapple", "coconut"];
  const otherFlavours = [
    "fruit-and-nut-mix", "caramel-coconut-chips", "chocolate-coconut-chips",
    "honey-sesame-coconut-chips", "sweetened-coconut-flakes",
  ];
  const steps = [0, .16, .31, .48, .79, 1];
  let assets;
  let pendingFrame = 0;
  let previousStage = -1;

  if (!context) return;

  function loadImage(file) {
    const image = new Image();
    image.src = "assets/" + file + ".webp";
    return image.decode().then(() => image);
  }

  function unit(number) {
    return Math.max(0, Math.min(1, number));
  }

  function ease(number) {
    const t = unit(number);
    return t * t * (3 - 2 * t);
  }

  function paintImage(image, x, y, width, height, rotation, opacity) {
    if (opacity <= .005) return;
    context.save();
    context.globalAlpha = opacity;
    context.translate(x, y);
    context.rotate(rotation);
    context.drawImage(image, -width / 2, -height / 2, width, height);
    context.restore();
  }

  function drawShadow(x, y, radius, alpha) {
    const shadow = context.createRadialGradient(0, 0, 0, 0, 0, radius);
    shadow.addColorStop(0, "rgba(45,34,23," + alpha + ")");
    shadow.addColorStop(1, "rgba(45,34,23,0)");
    context.save();
    context.translate(x, y);
    context.scale(1, .20);
    context.fillStyle = shadow;
    context.fillRect(-radius, -radius, radius * 2, radius * 2);
    context.restore();
  }

  function drawFruit(item, index, progress, width, height) {
    const size = Math.min(width * .355, height * .84, 370);
    const baseX = width * (.5 + (index - 1) * .3067);
    const centerY = height * .51;
    const offset = index * .025;
    const spin = progress - offset;
    const wholeFade = ease((progress - .28 - offset) / .19);
    const drying = ease((progress - .31 - offset) / .22);
    const pouchArrival = ease((progress - .53 - offset) / .16);
    const fill = ease((progress - .69 - offset) / .18);
    const seal = ease((progress - .86 - offset) / .10);
    const float = Math.sin((spin * 3.5 + index * .31) * Math.PI) * size * .035;
    const freshY = centerY + float - wholeFade * size * .05;
    const turn = ((Math.round(spin * 70) % 24) + 24) % 24;
    const drift = Math.sin(spin * Math.PI * 2) * size * .07 * (index === 1 ? .32 : 1);
    const packWidth = size * .61;
    const packHeight = packWidth * (item.pouch.height / item.pouch.width);
    const packY = centerY + (1 - pouchArrival) * size * .28 + Math.sin(fill * Math.PI) * size * .033;
    const lipY = packY - packHeight * .456;

    drawShadow(baseX + size * .05, centerY + size * .43, size * .49, .24);
    if (wholeFade < .995) {
      const fruitSize = size * (1 - wholeFade * .37);
      context.save();
      context.globalAlpha = 1 - wholeFade;
      context.translate(baseX + drift, freshY);
      context.rotate(Math.sin(spin * 8 + index) * .07);
      context.drawImage(item.atlas, turn % 6 * tileSize, Math.floor(turn / 6) * tileSize, tileSize, tileSize,
        -fruitSize / 2, -fruitSize / 2, fruitSize, fruitSize);
      context.restore();
    }

    if (pouchArrival > 0) {
      context.save();
      context.shadowColor = "#163b3277";
      context.shadowBlur = 14;
      context.shadowOffsetY = 9;
      paintImage(item.pouch, baseX, packY, packWidth, packHeight,
        (1 - pouchArrival) * (index - 1) * .13, pouchArrival);
      context.restore();
    }

    const open = pouchArrival * (1 - seal);
    if (open > .01) {
      context.save();
      context.globalAlpha = open;
      const opening = context.createLinearGradient(baseX, lipY - packHeight * .035, baseX, lipY + packHeight * .035);
      opening.addColorStop(0, "#73654b");
      opening.addColorStop(.53, "#30271d");
      opening.addColorStop(1, "#574631");
      context.fillStyle = opening;
      context.beginPath();
      context.ellipse(baseX, lipY, packWidth * .392, packHeight * .021, 0, 0, Math.PI * 2);
      context.fill();
      context.restore();
    }

    const pieces = index === 2 ? 6 : 5;
    for (let piece = 0; piece < pieces; piece++) {
      const drop = ease((progress - .69 - offset - piece * .008) / .15);
      const visibility = drying * (1 - ease((drop - .74) / .26));
      const theta = piece / pieces * Math.PI * 2 + progress * 1.15 + index * .7;
      const spread = (0.19 + (piece % 3) * .076) * (0.1 + .90 * drying);
      const x = baseX + (1 - drop) * Math.cos(theta) * size * spread;
      const lift = pouchArrival * size * .55;
      const y = (1 - drop) * (centerY + Math.sin(theta) * size * spread * .74 - lift)
        + drop * (lipY + packHeight * .065);
      const pieceWidth = size * ((index === 2 ? .18 : .27) + (piece % 3) * .025)
        * (.6 + .4 * drying) * (1 - .46 * drop);
      const slice = item.dried[piece % item.dried.length];
      const pieceHeight = pieceWidth * (slice.height / slice.width);
      const lean = Math.sin(piece * 2.4 + index) * .95 + drop * .65;
      context.save();
      if (drop > 0) {
        // The front of the pouch occludes each piece as it passes the opening.
        context.beginPath();
        context.rect(0, 0, width, lipY + packHeight * .012);
        context.clip();
      }
      paintImage(slice, x, y, pieceWidth, pieceHeight, lean, visibility);
      context.restore();
    }

    if (seal > 0 && seal < 1) {
      const shine = Math.sin(seal * Math.PI) * .72;
      context.fillStyle = "rgba(255,241,185," + shine + ")";
      context.fillRect(baseX - packWidth * .38, lipY - 1, packWidth * .76, 2);
    }
  }

  function interpolate(from, to, fraction) {
    return from + (to - from) * fraction;
  }

  function drawRange(progress, width, height) {
    const { fruit, flavours } = assets;
    const diameter = Math.min(width * .96, height * .99, 650);
    const radius = diameter * .342;
    const packHeight = diameter * .268;
    const centerX = width / 2;
    const centerY = height * .50;
    const gather = ease((progress - .48) / .115);
    const arrange = ease((progress - .593) / .174);
    const rotation = ease((progress - .795) / .186) * Math.PI * 2;

    const size = Math.min(width * .355, height * .84, 370);
    const originalWidth = size * .61;
    const ring = [
      { image: fruit[1].pouch, index: 1 },
      { image: fruit[2].pouch, index: 2 },
      ...flavours.map((image, index) => ({ image, arrival: index })),
      { image: fruit[0].pouch, index: 0 },
    ];

    if (arrange > 0) {
      context.save();
      context.strokeStyle = "rgba(136,83,32," + arrange * .17 + ")";
      context.lineWidth = 1;
      context.beginPath();
      context.arc(centerX, centerY, radius, 0, Math.PI * 2);
      context.stroke();
      context.restore();
    }

    ring.forEach((pack, slot) => {
      const angle = slot / ring.length * Math.PI * 2 - Math.PI / 2 + rotation;
      const directionX = Math.cos(angle);
      const directionY = Math.sin(angle);
      const targetX = centerX + directionX * radius;
      const targetY = centerY + directionY * radius;
      const tilt = directionX * .59;
      const { image, index, arrival } = pack;
      const aspect = image.width / image.height;

      context.save();
      context.shadowColor = "rgba(74,43,19,.27)";
      context.shadowBlur = 11;
      context.shadowOffsetY = 6;
      if (index !== undefined) {
        const originalX = width * (.5 + (index - 1) * .3067);
        const closeX = centerX + (index - 1) * originalWidth * .69;
        const x = interpolate(interpolate(originalX, closeX, gather), targetX, arrange);
        const y = interpolate(height * .51, targetY, arrange);
        const initialHeight = (originalWidth / aspect) * (1 - gather * .38);
        const h = interpolate(initialHeight, packHeight, arrange);
        paintImage(image, x, y, h * aspect, h, tilt * arrange, 1);
      } else {
        const slide = ease((progress - .605 - arrival * .018) / .102);
        const entryX = targetX + directionX * diameter * .74;
        const entryY = targetY + directionY * diameter * .74;
        paintImage(image, interpolate(entryX, targetX, slide),
          interpolate(entryY, targetY, slide), packHeight * aspect, packHeight,
          tilt + (1 - slide) * .34, Math.min(1, slide * 2.6));
      }
      context.restore();
    });
  }

  function render() {
    pendingFrame = 0;
    if (!story.classList.contains("motion-ready")) return;
    const bounds = story.getBoundingClientRect();
    if (bounds.top > innerHeight || bounds.bottom < 0) return;
    const progress = unit(-bounds.top / Math.max(1, bounds.height - scene.clientHeight));
    const { width, height } = canvas.getBoundingClientRect();
    if (width === 0 || height === 0) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(width * ratio);
    const pixelHeight = Math.round(height * ratio);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, height);
    if (progress < .48) {
      assets.fruit.forEach((fruit, index) => drawFruit(fruit, index, progress / .48, width, height));
    } else {
      drawRange(progress, width, height);
    }
    scene.style.setProperty("--finish", ease((progress - .25) / .18));
    scene.style.setProperty("--range", ease((progress - .53) / .24));
    story.classList.toggle("show-range", progress >= .48);
    const stage = steps.slice(1, -1).filter(boundary => progress >= boundary).length;
    if (stage !== previousStage) {
      [label.textContent, description.textContent] = stages[stage];
      previousStage = stage;
    }
    progressBars.forEach((bar, index) => {
      bar.style.setProperty("--step-progress", (unit((progress - steps[index]) / (steps[index + 1] - steps[index])) * 100) + "%");
    });
  }

  function schedule() {
    if (!pendingFrame) pendingFrame = requestAnimationFrame(render);
  }

  function applyMotionPreference() {
    const animate = Boolean(assets) && !motionPreference.matches;
    story.classList.toggle("motion-ready", animate);
    if (animate) schedule();
    else {
      label.textContent = stages[4][0];
      description.textContent = "Explore all eight flavours.";
      story.classList.remove("show-range");
      scene.style.setProperty("--range", 1);
      previousStage = -1;
      scene.style.setProperty("--finish", 1);
    }
  }

  function prepare() {
    if (motionPreference.matches) return;
    const fruitAssets = Promise.all(fruitNames.map(async fruit => {
      const [atlas, dried, alternate, pouch] = await Promise.all([
        loadImage(fruit + "-rotation"), loadImage(fruit + "-dried"),
        loadImage(fruit + "-dried-alt"), loadImage(fruit),
      ]);
      return { atlas, dried: [dried, alternate], pouch };
    }));
    const flavourAssets = Promise.all(otherFlavours.map(flavour => loadImage("range/" + flavour)));
    Promise.all([fruitAssets, flavourAssets]).then(([fruit, flavours]) => {
      assets = { fruit, flavours };
      applyMotionPreference();
    }).catch(() => applyMotionPreference());
  }

  motionPreference.addEventListener("change", () => {
    applyMotionPreference();
    if (!assets) prepare();
  });
  addEventListener("scroll", schedule, { passive: true });
  addEventListener("resize", schedule);
  applyMotionPreference();
  prepare();
})();
