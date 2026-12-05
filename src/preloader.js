/* ========================================
   AYUSH PHARMA & ENGINEERING

   LIVE HOMEPAGE PRELOADER

   No static center image.
   No duplicated homepage.
   No screenshot.
   No additional animation libraries.
======================================== */

const CONFIG = {
  /* ====================================
     OVERALL ANIMATION SPEED
  ==================================== */

  duration: 7,

  /* ====================================
     TYPOGRAPHY
  ==================================== */

  firstWord: "AYUSH",
  secondWord: "Pharma",
  thirdWord: "& engineering",

  /* ====================================
     BACKGROUND ASSET
  ==================================== */

  background: "/assets/images/intro-BG.jpg",

  /* ====================================
     CUSTOM SOIREN FONT
  ==================================== */

  customFont: "/fonts/soiren.otf",

  fontFamily: "SoirenIntro",

  fallbackFont: "Arial, Helvetica, sans-serif",

  fontWeight: 600,
  subtitleFontWeight: 600,
  fontFaceWeight: "600",

  /* ====================================
     TYPOGRAPHY POSITIONING
  ==================================== */

  firstWordX: 0.025,
  secondWordX: 0.547,

  titleY: 0.433,

  firstWordWidth: 0.36,
  secondWordWidth: 0.426,

  titleHeight: 0.117,

  subtitleWidth: 0.25,
  subtitleHeight: 0.045,
  subtitleGap: 0.021,

  /* ====================================
     LIVE HOMEPAGE PREVIEW

     Width relative to the screen.
  ==================================== */

  showCenterPreview: true,

  previewWidth: 0.128,

  previewAspectRatio: 16 / 9,

  /* ====================================
     BACKGROUND OPENING
  ==================================== */

  backgroundAnimation: true,

  backgroundRevealDuration: 0.39,

  /* ====================================
     TYPOGRAPHY REVEAL
  ==================================== */

  titleStart: 0.39,

  titleDuration: 0.2,

  letterStagger: 0.024,

  subtitleDelay: 0.05,

  subtitleDuration: 0.2,

  subtitleStagger: 0.024,

  /* ====================================
     HORIZONTAL SEPARATION
  ==================================== */

  splitStart: 1.01,

  splitDuration: 0.23,

  /* ====================================
     LIVE HOMEPAGE EXPANSION
  ==================================== */

  expansionStart: 1.58,

  expansionDuration: 0.25,

  /* ====================================
     AUTOMATIC HOMEPAGE COMPLETION
  ==================================== */

  get homepageStart() {
    return this.expansionStart + this.expansionDuration;
  },

  homepageDuration: 0.12,

  /* ====================================
     PERFORMANCE
  ==================================== */

  imageLoadTimeout: 4000,

  fontLoadTimeout: 5000,

  maxDevicePixelRatio: 2,

  maxFrameDelta: 33.34,

  optimizeHoldState: true,

  /* ====================================
     PREVIEW MODE
  ==================================== */

  showControls: false,
};

/* ========================================
   AUTOMATIC TIMELINE
======================================== */

const BASE_DURATION = 4.2;

const END_TIME = CONFIG.homepageStart + CONFIG.homepageDuration;

let initialized = false;

/* ========================================
   INITIALIZE PRELOADER
======================================== */

export async function initializePreloader() {
  if (initialized) return;

  initialized = true;

  /* ====================================
     DOM ELEMENTS
  ==================================== */

  const root = document.documentElement;

  const preloader = document.getElementById("preloader");

  const texture = document.getElementById("texture");

  const opening = document.getElementById("opening");

  const canvas = document.getElementById("screen");

  const website = document.getElementById("website");

  const reactContainer = document.getElementById("root");

  const controls = document.getElementById("controls");

  const speedSelect = document.getElementById("speed");

  const replayButton = document.getElementById("replay");

  if (
    !preloader ||
    !texture ||
    !opening ||
    !canvas ||
    !website ||
    !reactContainer ||
    !controls ||
    !speedSelect ||
    !replayButton
  ) {
    throw new Error("Required preloader elements are missing.");
  }

  const ctx = canvas.getContext("2d", {
    alpha: true,
  });

  /* ====================================
     ANIMATION STATE
  ==================================== */

  let W = 0;
  let H = 0;

  let pixelRatio = 1;

  let backgroundImage = null;

  let fontLoaded = false;

  let duration = CONFIG.duration;

  let currentTime = 0;

  let elapsedTime = 0;

  let lastFrameTime = null;

  let frame = 0;

  let ready = false;

  let playing = false;

  let needsResize = false;

  let cachedLayout = null;

  let holdRendered = false;

  let textVisible = false;

  let backgroundRevealComplete = false;

  let previewVisible = false;

  let pageSuspended = false;

  let lastPreviewKey = "";

  let lastOpacity = 1;

  /* ====================================
     PREVIEW MODE
  ==================================== */

  const previewMode =
    CONFIG.showControls ||
    new URLSearchParams(window.location.search).get("preview") === "1";

  controls.hidden = !previewMode;

  speedSelect.value = String(duration);

  speedSelect.disabled = true;

  replayButton.disabled = true;

  website.inert = root.classList.contains("is-loading");

  /* ====================================
     MATHEMATICAL UTILITIES
  ==================================== */

  function clamp(value) {
    return Math.max(0, Math.min(1, value));
  }

  function mix(a, b, progress) {
    return a + (b - a) * progress;
  }

  function smooth(value) {
    const x = clamp(value);

    return x * x * x * (x * (x * 6 - 15) + 10);
  }

  function cubic(value) {
    return 1 - Math.pow(1 - clamp(value), 3);
  }

  /* ====================================
     LOAD BACKGROUND IMAGE

     Only the blue background is loaded.
     The old center image is not required.
  ==================================== */

  function loadBackground() {
    if (!CONFIG.background) {
      return Promise.resolve(null);
    }

    return new Promise((resolve) => {
      const image = new Image();

      image.decoding = "async";

      image.alt = "";

      image.draggable = false;

      let settled = false;

      const timeout = setTimeout(() => {
        console.warn("Background image loading timeout.");

        finish(null);
      }, CONFIG.imageLoadTimeout);

      function finish(result) {
        if (settled) return;

        settled = true;

        clearTimeout(timeout);

        image.onload = null;
        image.onerror = null;

        resolve(result);
      }

      image.onload = async () => {
        try {
          if (typeof image.decode === "function") {
            await image.decode();
          }

          finish(image.naturalWidth > 0 ? image : null);
        } catch {
          finish(image.naturalWidth > 0 ? image : null);
        }
      };

      image.onerror = () => {
        console.warn("Background image unavailable.");

        finish(null);
      };

      image.src = CONFIG.background;
    });
  }

  /* ====================================
     LOAD CUSTOM SOIREN FONT
  ==================================== */

  async function loadCustomFont() {
    if (!CONFIG.customFont) return false;

    let timeoutId;

    try {
      const font = new FontFace(
        CONFIG.fontFamily,

        `url("${CONFIG.customFont}") format("opentype")`,

        {
          weight: CONFIG.fontFaceWeight,

          style: "normal",

          stretch: "normal",
        },
      );

      const loadedFont = await Promise.race([
        font.load(),

        new Promise((_, reject) => {
          timeoutId = setTimeout(() => {
            reject(new Error("Font loading timeout."));
          }, CONFIG.fontLoadTimeout);
        }),
      ]);

      document.fonts.add(loadedFont);

      fontLoaded = loadedFont.status === "loaded";

      return fontLoaded;
    } catch (error) {
      console.warn("Soiren unavailable. Using fallback font.", error);

      fontLoaded = false;

      return false;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  function getFontFamily() {
    return fontLoaded ? `"${CONFIG.fontFamily}"` : CONFIG.fallbackFont;
  }

  /* ====================================
     SHARED TYPOGRAPHY SETTINGS
  ==================================== */

  function applyFont(context, size, weight) {
    context.font = `${weight} ${size}px ${getFontFamily()}`;

    context.textAlign = "left";

    context.textBaseline = "alphabetic";

    context.direction = "ltr";

    context.fillStyle = "#ffffff";

    if ("fontKerning" in context) {
      context.fontKerning = "normal";
    }

    if ("letterSpacing" in context) {
      context.letterSpacing = "0px";
    }

    if ("wordSpacing" in context) {
      context.wordSpacing = "0px";
    }

    if ("textRendering" in context) {
      context.textRendering = "optimizeLegibility";
    }
  }

  /* ====================================
     FULL WORD MEASUREMENT
  ==================================== */

  function measureWord(word, weight) {
    const measureSize = 100;

    applyFont(ctx, measureSize, weight);

    const metrics = ctx.measureText(word);

    const characters = Array.from(word);

    const left = -(metrics.actualBoundingBoxLeft || 0);

    const right = metrics.actualBoundingBoxRight || metrics.width;

    const ascent = metrics.actualBoundingBoxAscent || 75;

    const descent = metrics.actualBoundingBoxDescent || 0;

    const width = Math.max(1, right - left);

    const height = Math.max(1, ascent + descent);

    const boundaries = [left];

    let previousBoundary = left;

    for (let i = 1; i < characters.length; i++) {
      const prefix = characters.slice(0, i).join("");

      const measuredBoundary = ctx.measureText(prefix).width;

      const boundary = Math.max(
        previousBoundary,
        Math.min(right, measuredBoundary),
      );

      boundaries.push(boundary);

      previousBoundary = boundary;
    }

    boundaries.push(right);

    return {
      word,

      weight,

      measureSize,

      left,

      right,

      ascent,

      descent,

      width,

      height,

      boundaries,

      characterCount: characters.length,
    };
  }

  /* ====================================
     PRE-RENDERED WORD TEXTURES

     The complete word is cached once.
     No repeated font rasterization.
  ==================================== */

  function createWordTexture(word, weight, displayWidth, displayHeight) {
    const metrics = measureWord(word, weight);

    const buffer = document.createElement("canvas");

    buffer.width = Math.max(1, Math.ceil(displayWidth * pixelRatio));

    buffer.height = Math.max(1, Math.ceil(displayHeight * pixelRatio));

    const bufferContext = buffer.getContext("2d", {
      alpha: true,
    });

    if (!bufferContext) {
      throw new Error("Unable to create typography texture.");
    }

    const scaleX = buffer.width / metrics.width;

    const scaleY = buffer.height / metrics.height;

    bufferContext.setTransform(scaleX, 0, 0, scaleY, 0, 0);

    applyFont(bufferContext, metrics.measureSize, weight);

    bufferContext.fillText(metrics.word, -metrics.left, metrics.ascent);

    const cuts = metrics.boundaries.map((boundary) => {
      return Math.max(
        0,
        Math.min(
          buffer.width,

          Math.round(
            ((boundary - metrics.left) / metrics.width) * buffer.width,
          ),
        ),
      );
    });

    cuts[0] = 0;

    cuts[cuts.length - 1] = buffer.width;

    return {
      buffer,

      cuts,

      characterCount: metrics.characterCount,

      width: displayWidth,

      height: displayHeight,
    };
  }

  /* ====================================
     TYPOGRAPHY LAYOUT

     Retains original AYUSH proportions.
  ==================================== */

  function calculateLayout() {
    if (cachedLayout) {
      return cachedLayout;
    }

    const mobile = W <= 600;

    const firstWidth = W * CONFIG.firstWordWidth;

    const secondWidth = W * CONFIG.secondWordWidth;

    const subtitleWidth = W * CONFIG.subtitleWidth;

    const titleHeight = Math.min(H * CONFIG.titleHeight, W * 0.105);

    const titleTop = mobile ? H * 0.46 : H * CONFIG.titleY;

    const subtitleHeight = Math.min(H * CONFIG.subtitleHeight, W * 0.038);

    const subtitleTop = mobile
      ? titleTop + titleHeight + 5
      : titleTop + titleHeight + H * CONFIG.subtitleGap;

    cachedLayout = {
      firstWidth,

      secondWidth,

      subtitleWidth,

      titleHeight,

      titleTop,

      subtitleHeight,

      subtitleTop,

      firstX: W * CONFIG.firstWordX,

      secondX: W * CONFIG.secondWordX,

      first: createWordTexture(
        CONFIG.firstWord,
        CONFIG.fontWeight,
        firstWidth,
        titleHeight,
      ),

      second: createWordTexture(
        CONFIG.secondWord,
        CONFIG.fontWeight,
        secondWidth,
        titleHeight,
      ),

      third: createWordTexture(
        CONFIG.thirdWord,
        CONFIG.subtitleFontWeight,
        subtitleWidth,
        subtitleHeight,
      ),
    };

    return cachedLayout;
  }

  /* ====================================
     RESPONSIVE CANVAS

     Prevent repeated canvas resizing.
  ==================================== */

  function resize(force = false) {
    if (!ctx) return false;

    const nextWidth = preloader.clientWidth || window.innerWidth;

    const nextHeight = preloader.clientHeight || window.innerHeight;

    const nextDpr = Math.min(
      window.devicePixelRatio || 1,

      CONFIG.maxDevicePixelRatio,
    );

    if (
      !force &&
      W === nextWidth &&
      H === nextHeight &&
      pixelRatio === nextDpr
    ) {
      return false;
    }

    W = Math.max(1, nextWidth);

    H = Math.max(1, nextHeight);

    pixelRatio = nextDpr;

    canvas.width = Math.max(1, Math.round(W * pixelRatio));

    canvas.height = Math.max(1, Math.round(H * pixelRatio));

    ctx.setTransform(
      canvas.width / W,

      0,

      0,

      canvas.height / H,

      0,

      0,
    );

    ctx.imageSmoothingEnabled = true;

    ctx.imageSmoothingQuality = "high";

    cachedLayout = null;

    holdRendered = false;

    textVisible = false;

    lastPreviewKey = "";

    return true;
  }

  /* ====================================
     BACKGROUND OPENING
  ==================================== */

  function drawBackground(time) {
    if (backgroundRevealComplete) return;

    const progress = CONFIG.backgroundAnimation
      ? smooth(time / CONFIG.backgroundRevealDuration)
      : 1;

    opening.style.opacity = String(1 - progress);

    if (progress >= 1) {
      opening.style.opacity = "0";

      backgroundRevealComplete = true;
    }
  }

  /* ====================================
     MASKED TYPOGRAPHY ANIMATION
  ==================================== */

  function drawMaskedWord(
    wordTexture,
    x,
    y,
    time,
    startTime,
    animationDuration,
    stagger,
  ) {
    if (time < startTime) return;

    const { buffer, cuts, characterCount, width, height } = wordTexture;

    const completeTime =
      startTime + Math.max(0, characterCount - 1) * stagger + animationDuration;

    ctx.save();

    ctx.beginPath();

    ctx.rect(x, y, width, height);

    ctx.clip();

    if (time >= completeTime) {
      ctx.drawImage(buffer, x, y, width, height);

      ctx.restore();

      return;
    }

    for (let index = 0; index < characterCount; index++) {
      const delay = startTime + index * stagger;

      const progress = cubic((time - delay) / animationDuration);

      if (progress <= 0) continue;

      const sourceX = cuts[index];

      const sourceWidth = cuts[index + 1] - sourceX;

      if (sourceWidth <= 0) continue;

      const destinationX = x + (sourceX / buffer.width) * width;

      const destinationWidth = (sourceWidth / buffer.width) * width;

      const offsetY = height * 1.15 * (1 - progress);

      ctx.drawImage(
        buffer,

        sourceX,

        0,

        sourceWidth,

        buffer.height,

        destinationX,

        y + offsetY,

        destinationWidth,

        height,
      );
    }

    ctx.restore();
  }

  /* ====================================
     TYPOGRAPHY CHOREOGRAPHY
  ==================================== */

  function drawTypography(time, split, expansion) {
    const layout = calculateLayout();

    const initialGap = W * 0.008;

    const totalWidth = layout.firstWidth + layout.secondWidth + initialGap;

    const initialLeft = (W - totalWidth) / 2;

    const initialRight = initialLeft + layout.firstWidth + initialGap;

    const leftX = mix(initialLeft, layout.firstX, split) - W * 0.65 * expansion;

    const rightX =
      mix(initialRight, layout.secondX, split) + W * 0.65 * expansion;

    /* AYUSH */

    drawMaskedWord(
      layout.first,

      leftX,

      layout.titleTop,

      time,

      CONFIG.titleStart,

      CONFIG.titleDuration,

      CONFIG.letterStagger,
    );

    /* Pharma */

    const secondStart =
      CONFIG.titleStart +
      Array.from(CONFIG.firstWord).length * CONFIG.letterStagger;

    drawMaskedWord(
      layout.second,

      rightX,

      layout.titleTop,

      time,

      secondStart,

      CONFIG.titleDuration,

      CONFIG.letterStagger,
    );

    /* & engineering */

    const thirdStart =
      secondStart +
      Array.from(CONFIG.secondWord).length * CONFIG.letterStagger +
      CONFIG.subtitleDelay;

    drawMaskedWord(
      layout.third,

      rightX,

      layout.subtitleTop,

      time,

      thirdStart,

      CONFIG.subtitleDuration,

      CONFIG.subtitleStagger,
    );
  }

  /* ====================================
     LIVE HOMEPAGE VISIBILITY
  ==================================== */

  function setPreviewVisibility(visible) {
    if (
      previewVisible === visible &&
      root.classList.contains("is-live-preview") === visible
    ) {
      return;
    }

    previewVisible = visible;

    root.classList.toggle(
      "is-live-preview",

      visible,
    );
  }

  /* ====================================
     LIVE HOMEPAGE GEOMETRY

     Transform the actual React homepage.

     The entire page remains rendered at
     the original viewport dimensions.
  ==================================== */

  function setPreviewGeometry(x, y, width, height) {
    if (!W || !H) return;

    const scaleX = Math.max(0.0001, width / W);

    const scaleY = Math.max(0.0001, height / H);

    const key = [x, y, width, height, W, H]
      .map((value) => value.toFixed(4))
      .join(":");

    if (key === lastPreviewKey) return;

    lastPreviewKey = key;

    website.style.setProperty("--preview-x", `${x}px`);

    website.style.setProperty("--preview-y", `${y}px`);

    website.style.setProperty("--preview-width", `${W}px`);

    website.style.setProperty("--preview-height", `${H}px`);

    website.style.setProperty("--preview-scale-x", String(scaleX));

    website.style.setProperty("--preview-scale-y", String(scaleY));
  }

  /* ====================================
     CLEAR PREVIEW TRANSFORM
  ==================================== */

  function clearPreviewGeometry() {
    const properties = [
      "--preview-x",

      "--preview-y",

      "--preview-width",

      "--preview-height",

      "--preview-scale-x",

      "--preview-scale-y",
    ];

    properties.forEach((property) => {
      website.style.removeProperty(property);
    });

    lastPreviewKey = "";
  }

  /* ====================================
     ACTUAL HOMEPAGE ANIMATION

     Phase 1:
     Small live homepage appears between
     AYUSH and Pharma.

     Phase 2:
     Actual homepage expands to fullscreen.
  ==================================== */

  function drawLiveHomepage(split, expansion) {
    const layout = calculateLayout();

    const gapStart = layout.firstX + layout.firstWidth;

    const gapEnd = layout.secondX;

    const gapCenter = (gapStart + gapEnd) / 2;

    const previewWidth = W * CONFIG.previewWidth;

    const previewHeight = previewWidth / CONFIG.previewAspectRatio;

    const centerY = layout.titleTop + layout.titleHeight / 2;

    const showHoldPreview = CONFIG.showCenterPreview;

    /* ==================================
       SMALL HOMEPAGE REVEAL
    ================================== */

    if (expansion <= 0) {
      if (!showHoldPreview || split <= 0) {
        setPreviewVisibility(false);

        return;
      }

      const width = previewWidth * split;

      const height = previewHeight * split;

      setPreviewGeometry(
        gapCenter - width / 2,

        centerY - height / 2,

        width,

        height,
      );

      setPreviewVisibility(true);

      return;
    }

    /* ==================================
       FULLSCREEN HOMEPAGE EXPANSION
    ================================== */

    const initialWidth = showHoldPreview ? previewWidth : 0;

    const initialHeight = showHoldPreview ? previewHeight : 0;

    const width = mix(
      initialWidth,

      W,

      expansion,
    );

    const height = mix(
      initialHeight,

      H,

      expansion,
    );

    const centerX = mix(
      gapCenter,

      W / 2,

      expansion,
    );

    const currentCenterY = mix(
      centerY,

      H / 2,

      expansion,
    );

    setPreviewGeometry(
      centerX - width / 2,

      currentCenterY - height / 2,

      width,

      height,
    );

    setPreviewVisibility(true);
  }

  /* ====================================
     HOLD STATE OPTIMIZATION
  ==================================== */

  function getHoldStart() {
    const firstLength = Array.from(CONFIG.firstWord).length;

    const secondLength = Array.from(CONFIG.secondWord).length;

    const thirdLength = Array.from(CONFIG.thirdWord).length;

    const firstEnd =
      CONFIG.titleStart +
      Math.max(0, firstLength - 1) * CONFIG.letterStagger +
      CONFIG.titleDuration;

    const secondStart = CONFIG.titleStart + firstLength * CONFIG.letterStagger;

    const secondEnd =
      secondStart +
      Math.max(0, secondLength - 1) * CONFIG.letterStagger +
      CONFIG.titleDuration;

    const thirdStart =
      secondStart + secondLength * CONFIG.letterStagger + CONFIG.subtitleDelay;

    const thirdEnd =
      thirdStart +
      Math.max(0, thirdLength - 1) * CONFIG.subtitleStagger +
      CONFIG.subtitleDuration;

    return Math.max(
      firstEnd,

      secondEnd,

      thirdEnd,

      CONFIG.splitStart + CONFIG.splitDuration,

      CONFIG.backgroundRevealDuration,
    );
  }

  const HOLD_START = getHoldStart();

  /* ====================================
     HOMEPAGE FINALIZATION

     No separate homepage fade-in.

     The homepage is already visible
     and fullscreen when the intro ends.
  ==================================== */

  function drawHomepageCompletion(time) {
    if (time < CONFIG.homepageStart) {
      return;
    }

    setPreviewGeometry(0, 0, W, H);

    setPreviewVisibility(true);

    const progress = cubic(
      (time - CONFIG.homepageStart) / Math.max(0.001, CONFIG.homepageDuration),
    );

    const opacity = 1 - progress;

    if (opacity !== lastOpacity) {
      lastOpacity = opacity;

      preloader.style.opacity = String(opacity);
    }
  }

  /* ====================================
     MAIN ANIMATION RENDERER
  ==================================== */

  function render(time, force = false) {
    if (!ready || !ctx || !W || !H) {
      return;
    }

    currentTime = Math.max(
      0,

      Math.min(END_TIME, time),
    );

    time = currentTime;

    /* BACKGROUND */

    drawBackground(time);

    /* STATIC HOLD OPTIMIZATION */

    const isHoldState = time >= HOLD_START && time < CONFIG.expansionStart;

    if (CONFIG.optimizeHoldState && isHoldState && holdRendered && !force) {
      return;
    }

    holdRendered = isHoldState;

    /* HORIZONTAL SEPARATION */

    const split = smooth((time - CONFIG.splitStart) / CONFIG.splitDuration);

    /* LIVE HOMEPAGE EXPANSION */

    const expansion = smooth(
      (time - CONFIG.expansionStart) / CONFIG.expansionDuration,
    );

    /* TYPOGRAPHY */

    const shouldDrawText = time >= CONFIG.titleStart && expansion < 1;

    if (shouldDrawText) {
      ctx.clearRect(0, 0, W, H);

      drawTypography(
        time,

        split,

        expansion,
      );

      textVisible = true;
    } else if (textVisible || force) {
      ctx.clearRect(0, 0, W, H);

      textVisible = false;
    }

    /* ANIMATE ACTUAL HOMEPAGE */

    drawLiveHomepage(
      split,

      expansion,
    );

    /* COMPLETE FULLSCREEN TRANSITION */

    drawHomepageCompletion(time);

    if (time >= END_TIME) {
      finishPreloader();
    }
  }

  /* ====================================
     FRAME SCHEDULER
  ==================================== */

  function cancelFrame() {
    if (frame) {
      cancelAnimationFrame(frame);

      frame = 0;
    }
  }

  function scheduleFrame() {
    if (!playing || document.hidden || pageSuspended || frame) {
      return;
    }

    frame = requestAnimationFrame(tick);
  }

  /* ====================================
     STABLE ANIMATION CLOCK

     Protects against large frame jumps.
  ==================================== */

  function tick(now) {
    frame = 0;

    if (!playing || document.hidden || pageSuspended) {
      lastFrameTime = null;

      return;
    }

    try {
      /* HANDLE RESIZING */

      if (needsResize) {
        needsResize = false;

        if (resize()) {
          calculateLayout();

          render(
            currentTime,

            true,
          );

          lastFrameTime = now;

          scheduleFrame();

          return;
        }
      }

      /* INITIAL FRAME TIMESTAMP */

      if (lastFrameTime === null) {
        lastFrameTime = now;

        scheduleFrame();

        return;
      }

      const delta = Math.min(
        Math.max(
          now - lastFrameTime,

          0,
        ),

        CONFIG.maxFrameDelta,
      );

      lastFrameTime = now;

      elapsedTime += delta / 1000;

      const time = (elapsedTime * BASE_DURATION) / duration;

      render(time);

      if (playing) {
        scheduleFrame();
      }
    } catch (error) {
      console.error(
        "Preloader rendering failed:",

        error,
      );

      finishPreloader();
    }
  }

  /* ====================================
     EMERGENCY FALLBACK
  ==================================== */

  function resetSafetyTimeout() {
    clearTimeout(window.__loaderFallback);

    if (document.hidden || pageSuspended) {
      return;
    }

    window.__loaderFallback = setTimeout(
      () => {
        if (playing) {
          console.warn("Preloader safety timeout reached.");

          finishPreloader();
        }
      },

      Math.max(
        15000,

        duration * 4000,
      ),
    );
  }

  /* ====================================
     FINISH PRELOADER

     Restore normal document flow.

     The same homepage becomes interactive.
  ==================================== */

  function finishPreloader() {
    const wasActive = playing || root.classList.contains("is-loading");

    playing = false;

    cancelFrame();

    lastFrameTime = null;

    holdRendered = false;

    clearTimeout(window.__loaderFallback);

    /* HIDE THE PRELOADER */

    preloader.style.opacity = "0";

    preloader.hidden = true;

    /* RESTORE NORMAL HOMEPAGE */

    root.classList.remove(
      "is-loading",

      "is-revealing",

      "is-live-preview",
    );

    previewVisible = false;

    clearPreviewGeometry();

    /* ENABLE INTERACTION */

    website.inert = false;

    /* CLEAR CANVAS */

    if (ctx && W && H) {
      ctx.clearRect(0, 0, W, H);
    }

    /* ANNOUNCE INTRO COMPLETION */

    if (wasActive) {
      window.dispatchEvent(new CustomEvent("intro:complete"));
    }
  }

  /* ====================================
     PLAY / REPLAY
  ==================================== */

  function play() {
    if (!ready || !ctx) return;

    cancelFrame();

    clearTimeout(window.__loaderFallback);

    /* RESET ANIMATION STATE */

    playing = true;

    currentTime = 0;

    elapsedTime = 0;

    lastFrameTime = null;

    holdRendered = false;

    needsResize = false;

    backgroundRevealComplete = false;

    textVisible = false;

    lastOpacity = 1;

    lastPreviewKey = "";

    /* RESET VISUAL STATE */

    root.classList.remove(
      "is-revealing",

      "is-live-preview",
    );

    root.classList.add("is-loading");

    website.inert = true;

    preloader.hidden = false;

    preloader.style.opacity = "1";

    opening.style.opacity = "1";

    setPreviewVisibility(false);

    clearPreviewGeometry();

    window.scrollTo(0, 0);

    resize();

    calculateLayout();

    /* ACCESSIBILITY */

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finishPreloader();

      return;
    }

    resetSafetyTimeout();

    /* DRAW FIRST FRAME BEFORE PLAYBACK */

    render(
      0,

      true,
    );

    scheduleFrame();
  }

  /* ====================================
     REPLAY CONTROLS
  ==================================== */

  replayButton.addEventListener(
    "click",

    play,
  );

  speedSelect.addEventListener(
    "change",

    (event) => {
      duration = Number(event.target.value) || CONFIG.duration;

      play();
    },
  );

  /* ====================================
     RESPONSIVE RESIZE
  ==================================== */

  window.addEventListener(
    "resize",

    () => {
      if (!ready || !playing) {
        return;
      }

      needsResize = true;

      scheduleFrame();
    },

    {
      passive: true,
    },
  );

  /* ====================================
     SAFARI VISIBILITY PROTECTION
  ==================================== */

  document.addEventListener(
    "visibilitychange",

    () => {
      if (!playing) return;

      cancelFrame();

      lastFrameTime = null;

      if (document.hidden) {
        clearTimeout(window.__loaderFallback);

        return;
      }

      if (!pageSuspended) {
        resetSafetyTimeout();

        scheduleFrame();
      }
    },
  );

  /* ====================================
     PAGE LIFECYCLE PROTECTION
  ==================================== */

  window.addEventListener(
    "pagehide",

    () => {
      pageSuspended = true;

      cancelFrame();

      lastFrameTime = null;

      clearTimeout(window.__loaderFallback);
    },
  );

  window.addEventListener(
    "pageshow",

    (event) => {
      pageSuspended = false;

      if (!event.persisted) {
        if (playing) {
          scheduleFrame();
        }

        return;
      }

      if (ready && playing) {
        lastFrameTime = null;

        needsResize = true;

        resetSafetyTimeout();

        scheduleFrame();
      } else if (!ready) {
        window.__introFallbackTriggered = true;

        finishPreloader();
      }
    },
  );

  /* ====================================
     KEYBOARD CONTROLS
  ==================================== */

  window.addEventListener(
    "keydown",

    (event) => {
      if (
        previewMode &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        event.key.toLowerCase() === "r"
      ) {
        play();
      }

      if (event.key === "Escape" && root.classList.contains("is-loading")) {
        window.__introFallbackTriggered = true;

        finishPreloader();
      }
    },
  );

  /* ====================================
     PREPARE STATIC BACKGROUND
  ==================================== */

  function prepareBackground() {
    texture.replaceChildren();

    if (backgroundImage) {
      texture.appendChild(backgroundImage);
    } else {
      console.warn("intro-BG.jpg unavailable. Using gradient fallback.");
    }
  }

  /* ====================================
     PREPARE LIVE HOMEPAGE

     React is already mounted.

     No old image references.
  ==================================== */

  function prepareHomepage() {
    if (!reactContainer.firstElementChild) {
      throw new Error("React homepage has not been mounted.");
    }

    website.inert = true;

    setPreviewVisibility(false);

    clearPreviewGeometry();
  }

  /* ====================================
     START INITIALIZATION
  ==================================== */

  if (!ctx) {
    finishPreloader();

    return;
  }

  if (window.__introFallbackTriggered) {
    finishPreloader();

    return;
  }

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    finishPreloader();

    return;
  }

  try {
    /* LOAD REQUIRED ASSETS */

    const [loadedBackground, customFontReady] = await Promise.all([
      loadBackground(),

      loadCustomFont(),
    ]);

    backgroundImage = loadedBackground;

    fontLoaded = customFontReady;

    /* DO NOT REOPEN A SKIPPED PRELOADER */

    if (window.__introFallbackTriggered) {
      finishPreloader();

      return;
    }

    /* PREPARE RENDERING LAYERS */

    prepareBackground();

    prepareHomepage();

    /* PREPARE FONT TEXTURES */

    resize(true);

    calculateLayout();

    ready = true;

    window.previewReady = true;

    replayButton.disabled = false;

    speedSelect.disabled = false;

    /* INITIALIZATION LOG */

    console.info(
      "AYUSH live homepage preloader initialized.",

      {
        backgroundLoaded: !!backgroundImage,

        customFontLoaded: fontLoaded,

        activeFont: getFontFamily(),

        liveHomepage: true,

        referenceSpeed: duration,

        expansionStart: CONFIG.expansionStart,

        expansionEnd: CONFIG.homepageStart,

        actualIntroDuration: (END_TIME * duration) / BASE_DURATION,

        staticCenterImage: false,
      },
    );

    /* START ANIMATION */

    play();
  } catch (error) {
    console.error(
      "Preloader initialization failed:",

      error,
    );

    finishPreloader();
  }
}
