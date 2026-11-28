/*!
 * Blazo Pets — Walking Dog Loading Screen & 2-Page Complete Preload Controller
 * 1. Renders the animated walking terrier loading screen immediately at paint 0.
 * 2. Upon site entry (or reload), keeps the website hidden until AT LEAST 2 full
 *    pages (HTML, stylesheets, fonts, images, and videos) have completely loaded.
 * 3. Automatically displays whenever any subsequent page, media, form, or network
 *    loading happens, preserving continuous walk-cycle phase across navigations.
 * 4. Entry hand-off: on first entry the dog breaks from its trot into a gallop and
 *    dashes off screen-right over the hero, the hero intro video starts as it
 *    leaves, and the BLAZO PETS title is revealed in the dog's wake.
 */
(function () {
  'use strict';

  var SITE_PAGES = [
    'index.html'
  ];

  var STORAGE_GATE_KEY = 'blazo_two_page_gate_v1';
  var STORAGE_PAGES_KEY = 'blazo_loaded_pages_v1';
  var STORAGE_CURTAIN_KEY = 'blazo_nav_curtain_v1';
  var STORAGE_EPOCH_KEY = 'blazo_anim_epoch_v1';

  var CYCLE_MS = 760;           // Brisk terrier trot period matching reference video
  var MIN_ENTRY_MS = 760;       // 1 walk cycle on initial entry (kept short on purpose)
  var MIN_TRANSITION_MS = 760;  // 1 full walk cycle when loading happens mid-session
  var ASSET_TIMEOUT_MS = 6500;  // Safety cap so a stalled asset never traps the viewer

  // Entry hand-off choreography (ms). Total ≈ 1.05s, no extra forced wait.
  var EXIT_RUN_DELAY_MS = 150;  // anticipation crouch before the dash
  var EXIT_RUN_MS = 900;        // dash from centre to fully off screen-right
  var EXIT_VIDEO_CUE = 0.45;    // fraction of the dash at which the hero video starts
  var TITLE_SETTLE_AT = 55;     // wipe % at which the title's floor shadow settles in

  var isPreloadFrame = window.location.search.indexOf('blazo_preload=1') !== -1;
  var isHttpProtocol = window.location.protocol === 'http:' || window.location.protocol === 'https:';

  function normalizePageName(rawHref) {
    if (!rawHref) return 'index.html';
    try {
      var u = new URL(rawHref, window.location.href);
      var seg = u.pathname.split('/').pop() || 'index.html';
      if (seg.indexOf('.') === -1) return 'index.html';
      return seg.toLowerCase();
    } catch (e) {
      var clean = rawHref.split('?')[0].split('#')[0].split('/').pop();
      return clean || 'index.html';
    }
  }

  function getCurrentPageName() {
    var name = normalizePageName(window.location.pathname);
    return SITE_PAGES.indexOf(name) !== -1 ? name : 'index.html';
  }

  /* ==========================================================================
     1. Preload-Iframe Worker Mode (used on file:// where fetch is restricted)
     ========================================================================== */
  if (isPreloadFrame) {
    document.documentElement.classList.remove('blazo-loading', 'blazo-gate-locked');
    var preloadOverlay = document.getElementById('blazo-loader');
    if (preloadOverlay) preloadOverlay.style.display = 'none';

    window.addEventListener('load', function () {
      waitForDocumentResources(document).then(function () {
        if (window.parent && window.parent !== window) {
          window.parent.postMessage(
            { type: 'BLAZO_PRELOAD_READY', page: getCurrentPageName() },
            '*'
          );
        }
      });
    });
    return;
  }

  /* ==========================================================================
     2. Session State Tracking (Loaded Pages, 2-Page Gate & Walk Phase Epoch)
     ========================================================================== */
  var loadedPages = new Set();

  function loadSessionState() {
    try {
      var raw = sessionStorage.getItem(STORAGE_PAGES_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          parsed.forEach(function (p) { loadedPages.add(p); });
        }
      }
    } catch (e) {}
  }

  function saveSessionState(gatePassed) {
    try {
      sessionStorage.setItem(STORAGE_PAGES_KEY, JSON.stringify(Array.from(loadedPages)));
      if (gatePassed) {
        sessionStorage.setItem(STORAGE_GATE_KEY, '1');
      }
    } catch (e) {}
  }

  function hasInitialGatePassed() {
    try {
      return sessionStorage.getItem(STORAGE_GATE_KEY) === '1' && loadedPages.size >= 1;
    } catch (e) {
      return false;
    }
  }

  function getSharedEpoch() {
    try {
      var saved = Number(sessionStorage.getItem(STORAGE_EPOCH_KEY));
      if (saved && isFinite(saved)) return saved;
      var nowEpoch = Date.now();
      sessionStorage.setItem(STORAGE_EPOCH_KEY, String(nowEpoch));
      return nowEpoch;
    } catch (e) {
      return Date.now();
    }
  }

  loadSessionState();
  var sharedAnimEpoch = getSharedEpoch();

  /* ==========================================================================
     3. Walking Dog SVG Markup & Procedural 60/120fps Trot Animator
     ========================================================================== */
  var DOG_SVG_MARKUP =
    '<span class="blazo-sr-only">Loading BLAZO PETS, please wait…</span>' +
    '<svg class="blazo-dog-svg" viewBox="75 35 250 250" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<ellipse id="blazo-dog-shadow" cx="183" cy="272" rx="62" ry="4.6" fill="#0A3A66" opacity="0.2"/>' +
      '<g id="blazo-dog-far-limbs">' +
        '<path id="blazo-leg-far-back" d="M147 216 L157 240 L166 264 L172.2 264.2" stroke="#BDBFC1" stroke-width="13.8" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path id="blazo-leg-far-front" d="M213 216 L203 240 L194 264 L200.2 264.3" stroke="#BDBFC1" stroke-width="13.8" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</g>' +
      '<g id="blazo-dog-body-group">' +
        '<g id="blazo-dog-tail" transform="translate(116, 175)">' +
          '<line x1="0" y1="0" x2="-15" y2="-28" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round"/>' +
        '</g>' +
        '<path id="blazo-dog-torso" d="M124 167 H201 V154 H245 V168 C248 178 248 193 244 205 C239 221 226 232 208 232 H148 C126 232 110 216 110 194 V181 C110 173 116 167 124 167 Z" fill="#FFFFFF"/>' +
        '<g id="blazo-dog-head-group">' +
          '<g id="blazo-ear-far" transform="translate(228, 77)">' +
            '<path d="M-7.5 3 C-7.5 -9 -5.2 -20 0 -20 C5.2 -20 7.5 -9 7.5 3 Z" fill="#BDBFC1"/>' +
          '</g>' +
          '<path d="M201 142 L203.5 75 H229 C239 75 245 81 248 90 H288 C295 90 299 95 299 103 V114 C299 129 288 139 272 139 H245 V142 Z" fill="#FFFFFF"/>' +
          '<g id="blazo-ear-near" transform="translate(212, 77)">' +
            '<path d="M-8.5 3 C-8.5 -10 -5.6 -21 0 -21 C5.6 -21 8.5 -10 8.5 3 Z" fill="#FFFFFF"/>' +
            '<path d="M-2 2 C-2 -6.5 0 -14 2.6 -14 C5 -14 5.8 -6.5 5.4 2 Z" fill="#C2C4C6"/>' +
          '</g>' +
          '<ellipse cx="295.5" cy="97" rx="9.5" ry="11.5" transform="rotate(-8 295.5 97)" fill="#000000"/>' +
          '<path d="M236 104 Q243 110.5 250 104" stroke="#000000" stroke-width="3.8" stroke-linecap="round" fill="none"/>' +
          '<rect x="199.5" y="140.5" width="47" height="14" fill="#000000"/>' +
          '<g id="blazo-collar-tag" transform="translate(246.5, 150)">' +
            '<circle cx="2.5" cy="5.5" r="7.2" fill="#9A9C9F" stroke="#000000" stroke-width="2.6"/>' +
          '</g>' +
        '</g>' +
      '</g>' +
      '<g id="blazo-dog-near-limbs">' +
        '<path id="blazo-leg-near-back" d="M137 216 L127 240 L118 264 L124.2 264.3" stroke="#FFFFFF" stroke-width="13.8" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path id="blazo-leg-near-front" d="M223 216 L233 240 L242 264 L248.2 264.2" stroke="#FFFFFF" stroke-width="13.8" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</g>' +
    '</svg>';

  var loaderEl = document.getElementById('blazo-loader');
  if (!loaderEl) {
    loaderEl = document.createElement('div');
    loaderEl.id = 'blazo-loader';
    loaderEl.className = 'blazo-loader';
    loaderEl.setAttribute('role', 'status');
    loaderEl.setAttribute('aria-live', 'polite');
    loaderEl.setAttribute('aria-label', 'Loading BLAZO PETS');
    if (document.body) {
      document.body.insertBefore(loaderEl, document.body.firstChild);
    }
  }
  if (!loaderEl.querySelector('.blazo-dog-svg')) {
    loaderEl.innerHTML = DOG_SVG_MARKUP;
  }

  var svgRefs = null;
  function bindSvgRefs() {
    svgRefs = {
      svg: loaderEl.querySelector('.blazo-dog-svg'),
      shadow: document.getElementById('blazo-dog-shadow'),
      bodyGroup: document.getElementById('blazo-dog-body-group'),
      headGroup: document.getElementById('blazo-dog-head-group'),
      tail: document.getElementById('blazo-dog-tail'),
      earNear: document.getElementById('blazo-ear-near'),
      earFar: document.getElementById('blazo-ear-far'),
      collarTag: document.getElementById('blazo-collar-tag'),
      legNearFront: document.getElementById('blazo-leg-near-front'),
      legFarFront: document.getElementById('blazo-leg-far-front'),
      legNearBack: document.getElementById('blazo-leg-near-back'),
      legFarBack: document.getElementById('blazo-leg-far-back')
    };
  }
  bindSvgRefs();

  function computeLimbPath(hx, hy, groundY, phase, isFront, strideHalf, stanceEnd, liftK) {
    var p = ((phase % 1) + 1) % 1;
    var kneeStanceBias = isFront ? 2.0 : -1.8;
    var ax, ay, kx, ky, px, py;

    if (p <= stanceEnd) {
      var s = p / stanceEnd; // 0 (front contact) -> 1 (back push-off)
      var offsetX = strideHalf * (1 - 2 * s);
      ax = hx + offsetX;
      ay = groundY;
      kx = (hx + ax) * 0.5 + kneeStanceBias * Math.sin(Math.PI * s);
      ky = (hy + ay) * 0.5;
      var pushTilt = Math.sin(Math.PI * s);
      px = ax + 6.2;
      py = ay + 1.4 * pushTilt;
    } else {
      var w = (p - stanceEnd) / (1 - stanceEnd); // 0 -> 1 swing forward
      var easeW = 0.5 - 0.5 * Math.cos(Math.PI * w);
      var lift = Math.sin(Math.PI * w);
      var baseX = -strideHalf + 2 * strideHalf * easeW;
      var kneeSwingLead = (isFront ? 13.5 : 9.5) * liftK;
      var ankleLift = (isFront ? 17.0 : 14.5) * liftK;

      ax = hx + baseX - (isFront ? 4.5 : 2.5) * lift;
      ay = groundY - ankleLift * Math.pow(lift, 0.85);
      kx = (hx + ax) * 0.5 + kneeSwingLead * lift;
      ky = (hy + ay) * 0.5 - 2.2 * lift;

      var pawDX = 6.2 * (1 - 1.38 * lift);
      var pawDY = 4.2 * lift;
      px = ax + pawDX;
      py = ay + pawDY;
    }

    return (
      'M' + hx.toFixed(1) + ' ' + hy.toFixed(1) +
      ' L' + kx.toFixed(1) + ' ' + ky.toFixed(1) +
      ' L' + ax.toFixed(1) + ' ' + ay.toFixed(1) +
      ' L' + px.toFixed(1) + ' ' + py.toFixed(1)
    );
  }

  var rafId = null;
  var reducedMotionQuery = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false };

  // Gait presets: leg phase offsets, half-stride, stance share and lift scale.
  // Trot pairs diagonals; gallop pairs fronts and hinds with a slight lead.
  var GAIT_TROT = { nf: 0, fb: 0.04, ff: 0.50, nb: 0.54, stride: 20, stance: 0.52, lift: 1 };
  var GAIT_GALLOP = { nf: 0, ff: 0.08, nb: 0.50, fb: 0.57, stride: 36, stance: 0.36, lift: 1.55 };

  function lerp(a, b, t) { return a + (b - a) * t; }

  /**
   * Draws one pose.
   * u      walk-cycle phase (0..1, wraps)
   * g      gait blend, 0 = trot, 1 = gallop
   * crouch anticipation crouch before the dash, 0..1
   * still  true for reduced motion: a calm standing pose
   */
  function renderDogPose(u, g, crouch, still) {
    if (!svgRefs || !svgRefs.bodyGroup) bindSvgRefs();
    if (!svgRefs || !svgRefs.bodyGroup) return;

    var twoPi = Math.PI * 2;
    var m = still ? 0 : 1;

    // Body: two-beat bounce in both gaits, deeper and pitched in the gallop
    var bounce = m * lerp(Math.sin(twoPi * 2 * u - 0.5) * 3.0, -Math.cos(twoPi * 2 * u) * 4.8, g) + 4.5 * crouch;
    var pitch = m * lerp(Math.cos(twoPi * 2 * u) * 0.7, Math.sin(twoPi * u) * 3.4 + 1.6, g) - 3.2 * crouch;

    svgRefs.bodyGroup.setAttribute(
      'transform',
      'translate(0, ' + bounce.toFixed(2) + ') rotate(' + pitch.toFixed(2) + ' 180 198)'
    );

    // Head: soft nod at the trot, reaching forward into the gallop
    var headBob = m * lerp(Math.sin(twoPi * 2 * (u - 0.07) - 0.5) * 1.3, Math.sin(twoPi * u - 0.6) * 2.0 + 1.0, g);
    var headNod = m * lerp(Math.sin(twoPi * 2 * (u - 0.1)) * 1.0, Math.sin(twoPi * (u - 0.08)) * 2.4 + 1.5, g);
    svgRefs.headGroup.setAttribute(
      'transform',
      'translate(0, ' + headBob.toFixed(2) + ') rotate(' + headNod.toFixed(2) + ' 223 146)'
    );

    // Tail: happy wag at the trot, streaming back at speed
    var tailAngle = m * lerp(Math.sin(twoPi * u * 2) * 12, -58 + Math.sin(twoPi * u * 2) * 8, g);
    svgRefs.tail.setAttribute(
      'transform',
      'translate(116, 175) rotate(' + tailAngle.toFixed(2) + ')'
    );

    // Ears flop with the stride, then fold back in the wind
    var earTrot = Math.sin(twoPi * 2 * (u - 0.12)) * 2.8;
    var earRun = -26 + Math.sin(twoPi * 2 * (u - 0.1)) * 6;
    svgRefs.earNear.setAttribute(
      'transform',
      'translate(212, 77) rotate(' + (m * lerp(earTrot, earRun, g)).toFixed(2) + ')'
    );
    svgRefs.earFar.setAttribute(
      'transform',
      'translate(228, 77) rotate(' + (m * lerp(-earTrot * 0.85, earRun * 0.85, g)).toFixed(2) + ')'
    );

    var tagSwing = m * lerp(Math.sin(twoPi * 2 * (u - 0.14)) * 9, -26 + Math.sin(twoPi * 2 * (u - 0.14)) * 10, g);
    svgRefs.collarTag.setAttribute(
      'transform',
      'translate(246.5, 150) rotate(' + tagSwing.toFixed(2) + ')'
    );

    // Contact shadow tightens as the body lifts
    if (svgRefs.shadow) {
      svgRefs.shadow.setAttribute('rx', (62 + bounce * 1.4).toFixed(2));
    }

    // Four articulated limbs. Hips follow the body's bounce and pitch so legs stay attached.
    var sinP = Math.sin(pitch * Math.PI / 180);
    var hipFront = 216 + bounce + 38 * sinP;
    var hipBack = 216 + bounce - 38 * sinP;
    var groundY = 264;
    var stride = lerp(GAIT_TROT.stride, GAIT_GALLOP.stride, g);
    var stance = lerp(GAIT_TROT.stance, GAIT_GALLOP.stance, g);
    var lift = lerp(GAIT_TROT.lift, GAIT_GALLOP.lift, g);
    function off(k) { return lerp(GAIT_TROT[k], GAIT_GALLOP[k], g); }

    svgRefs.legNearFront.setAttribute('d', computeLimbPath(223, hipFront, groundY, u + off('nf'), true, stride, stance, lift));
    svgRefs.legFarFront.setAttribute('d', computeLimbPath(213, hipFront, groundY, u + off('ff'), true, stride, stance, lift));
    svgRefs.legNearBack.setAttribute('d', computeLimbPath(137, hipBack, groundY, u + off('nb'), false, stride, stance, lift));
    svgRefs.legFarBack.setAttribute('d', computeLimbPath(147, hipBack, groundY, u + off('fb'), false, stride, stance, lift));
  }

  function currentTrotPhase() {
    var elapsedWall = Math.max(0, Date.now() - sharedAnimEpoch);
    return reducedMotionQuery.matches ? 0.02 : (elapsedWall % CYCLE_MS) / CYCLE_MS;
  }

  function renderDogFrame() {
    renderDogPose(currentTrotPhase(), 0, 0, reducedMotionQuery.matches);
  }

  function animationLoop() {
    renderDogFrame();
    if (isLoaderVisible) {
      rafId = window.requestAnimationFrame(animationLoop);
    } else {
      rafId = null;
    }
  }

  function startDogAnimation() {
    renderDogFrame();
    if (rafId === null) {
      rafId = window.requestAnimationFrame(animationLoop);
    }
  }

  function stopDogAnimation() {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  /* ==========================================================================
     4. Overlay Show / Hide State Machine
     ========================================================================== */
  var isLoaderVisible = document.documentElement.classList.contains('blazo-loading');
  var activeLockCount = 0;
  var shownAtTime = performance.now();
  var hideTimer = null;

  if (isLoaderVisible) {
    if (document.body) document.body.setAttribute('aria-busy', 'true');
    startDogAnimation();
  } else {
    renderDogFrame();
  }

  function showLoaderOverlay(immediate) {
    if (hideTimer) {
      clearTimeout(hideTimer);
      hideTimer = null;
    }
    if (exitState) abortEntryExit();
    if (!isLoaderVisible) {
      resetDogPlacement();
      isLoaderVisible = true;
      shownAtTime = performance.now();
      if (!immediate) {
        document.documentElement.classList.add('blazo-loading-fadein');
      }
      document.documentElement.classList.add('blazo-loading');
      if (document.body) document.body.setAttribute('aria-busy', 'true');
      startDogAnimation();
    }
  }

  function hideLoaderOverlay(minDurationMs) {
    var minMs = typeof minDurationMs === 'number' ? minDurationMs : MIN_TRANSITION_MS;
    var elapsed = performance.now() - shownAtTime;
    var remaining = Math.max(0, minMs - elapsed);

    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(function () {
      if (activeLockCount > 0) return;
      if (canRunEntryExit()) {
        beginEntryExit();
        return;
      }
      finishTitleEntrance();
      isLoaderVisible = false;
      try { sessionStorage.removeItem(STORAGE_CURTAIN_KEY); } catch (e) {}
      document.documentElement.classList.remove(
        'blazo-loading',
        'blazo-loading-fadein',
        'blazo-gate-locked'
      );
      if (document.body) document.body.removeAttribute('aria-busy');
      window.dispatchEvent(new CustomEvent('blazo:reveal'));

      setTimeout(function () {
        if (!isLoaderVisible) stopDogAnimation();
      }, 480);
    }, remaining);
  }

  /* --------------------------------------------------------------------------
     4b. Entry hand-off: trot -> gallop -> dash off screen-right
     -------------------------------------------------------------------------- */
  var exitState = null;
  var pendingHeroPlay = null;

  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function smoothstep(a, b, v) {
    var t = clamp01((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  }

  function resetDogPlacement() {
    if (svgRefs && svgRefs.svg) svgRefs.svg.style.transform = '';
    loaderEl.classList.remove('is-exiting');
  }

  function heroLogo() {
    return document.querySelector('.hero-main-logo');
  }

  function setTitleWipe(pct) {
    var logo = heroLogo();
    if (logo) logo.style.setProperty('--blazo-wipe', pct.toFixed(2) + '%');
  }

  // Final state = the hero exactly as it was before this feature (no mask, no inline style)
  function finishTitleEntrance() {
    var root = document.documentElement;
    if (!root.classList.contains('blazo-entrance')) return;
    root.classList.remove('blazo-entrance', 'blazo-title-settle');
    var logo = heroLogo();
    if (logo) logo.style.removeProperty('--blazo-wipe');
  }

  function playHeroIntroNow() {
    if (pendingHeroPlay) {
      var fn = pendingHeroPlay;
      pendingHeroPlay = null;
      fn();
    }
  }

  function canRunEntryExit() {
    if (reducedMotionQuery.matches) return false;
    if (!document.documentElement.classList.contains('blazo-entrance')) return false;
    if (!svgRefs || !svgRefs.svg) bindSvgRefs();
    return Boolean(svgRefs && svgRefs.svg && svgRefs.bodyGroup);
  }

  function beginEntryExit() {
    var root = document.documentElement;
    stopDogAnimation();
    isLoaderVisible = false;

    // Keep the overlay (and dog) painted, but let the real hero show through underneath
    loaderEl.classList.add('is-exiting');
    setTitleWipe(-20);
    root.classList.remove('blazo-loading', 'blazo-loading-fadein', 'blazo-gate-locked');
    try { sessionStorage.removeItem(STORAGE_CURTAIN_KEY); } catch (e) {}
    if (document.body) document.body.removeAttribute('aria-busy');

    var svgRect = svgRefs.svg.getBoundingClientRect();
    var logo = heroLogo();
    var logoRect = logo ? logo.getBoundingClientRect() : null;

    exitState = {
      start: performance.now(),
      last: performance.now(),
      u: currentTrotPhase(),
      distance: Math.max(0, window.innerWidth - svgRect.left) + 24,
      dogCenter: svgRect.left + svgRect.width * 0.5,
      logoLeft: logoRect ? logoRect.left : 0,
      logoWidth: logoRect && logoRect.width > 0 ? logoRect.width : 0,
      videoCued: false,
      settled: false,
      raf: null
    };

    window.dispatchEvent(new CustomEvent('blazo:reveal'));
    exitState.raf = window.requestAnimationFrame(stepEntryExit);
  }

  function stepEntryExit(now) {
    var st = exitState;
    if (!st) return;
    var t = now - st.start;
    var dt = Math.min(48, Math.max(0, now - st.last));
    st.last = now;

    // Anticipation: quick crouch, then spring out of it as the dash starts
    var crouch = t < 140 ? Math.sin((t / 140) * Math.PI * 0.5) : 1 - smoothstep(140, 270, t);
    // Gait shifts from trot into gallop while the stride rate climbs
    var g = smoothstep(90, 400, t);
    st.u = (st.u + dt / lerp(CYCLE_MS, 330, g)) % 1;

    var s = clamp01((t - EXIT_RUN_DELAY_MS) / EXIT_RUN_MS);
    var x = st.distance * Math.pow(s, 2.1);

    renderDogPose(st.u, g, crouch, false);
    svgRefs.svg.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0)';

    // Title is unveiled in the dog's wake: the soft wipe edge rides just behind its body
    if (st.logoWidth) {
      var wipe = ((st.dogCenter + x - st.logoLeft) / st.logoWidth) * 100;
      setTitleWipe(Math.max(-20, Math.min(130, wipe)));
      if (!st.settled && wipe >= TITLE_SETTLE_AT) {
        st.settled = true;
        document.documentElement.classList.add('blazo-title-settle');
      }
    }

    if (!st.videoCued && s >= EXIT_VIDEO_CUE) {
      st.videoCued = true;
      playHeroIntroNow();
    }

    if (s >= 1) {
      completeEntryExit();
      return;
    }
    st.raf = window.requestAnimationFrame(stepEntryExit);
  }

  function completeEntryExit() {
    exitState = null;
    playHeroIntroNow();
    setTitleWipe(130);
    document.documentElement.classList.add('blazo-title-settle');
    // Overlay is now empty (dog off screen, backdrop faded): drop it without a fade
    loaderEl.classList.add('is-gone');
    loaderEl.classList.remove('is-exiting');
    setTimeout(function () {
      loaderEl.classList.remove('is-gone');
      if (!isLoaderVisible && svgRefs && svgRefs.svg) svgRefs.svg.style.transform = '';
      finishTitleEntrance();
    }, 720);
  }

  // A new loading lock arrived mid-dash: settle everything to its final state at once
  function abortEntryExit() {
    if (!exitState) return;
    if (exitState.raf) window.cancelAnimationFrame(exitState.raf);
    exitState = null;
    playHeroIntroNow();
    finishTitleEntrance();
    loaderEl.classList.remove('is-exiting', 'is-gone');
    resetDogPlacement();
  }

  function acquireLock(immediate) {
    activeLockCount += 1;
    showLoaderOverlay(Boolean(immediate));
    var released = false;
    return function releaseLock(minMs) {
      if (released) return;
      released = true;
      activeLockCount = Math.max(0, activeLockCount - 1);
      if (activeLockCount === 0) {
        hideLoaderOverlay(minMs);
      }
    };
  }

  /* ==========================================================================
     5. Resource & Full-Page Completeness Checkers
     ========================================================================== */
  function withTimeout(promise, ms) {
    return new Promise(function (resolve) {
      var timer = setTimeout(resolve, ms);
      promise.then(
        function (val) { clearTimeout(timer); resolve(val); },
        function () { clearTimeout(timer); resolve(); }
      );
    });
  }

  function waitForImageElement(img) {
    if (!img || !img.getAttribute('src')) return Promise.resolve();
    var loadPromise = img.complete
      ? Promise.resolve()
      : new Promise(function (resolve) {
          img.addEventListener('load', resolve, { once: true });
          img.addEventListener('error', resolve, { once: true });
        });

    return withTimeout(
      loadPromise.then(function () {
        if (typeof img.decode === 'function' && img.naturalWidth > 0) {
          return img.decode().catch(function () {});
        }
      }),
      ASSET_TIMEOUT_MS
    );
  }

  function waitForVideoElement(video) {
    if (!video) return Promise.resolve();
    var src = video.currentSrc || video.getAttribute('src');
    if (!src) {
      var sourceTag = video.querySelector('source[src]');
      src = sourceTag ? sourceTag.getAttribute('src') : '';
    }
    if (!src) return Promise.resolve();
    if (video.readyState >= 3) return Promise.resolve();

    return withTimeout(
      new Promise(function (resolve) {
        function done() {
          video.removeEventListener('canplaythrough', done);
          video.removeEventListener('canplay', done);
          video.removeEventListener('loadeddata', onLoadedData);
          video.removeEventListener('error', done);
          resolve();
        }
        function onLoadedData() {
          if (video.readyState >= 3) done();
        }
        video.addEventListener('canplaythrough', done, { once: true });
        video.addEventListener('canplay', done, { once: true });
        video.addEventListener('loadeddata', onLoadedData);
        video.addEventListener('error', done, { once: true });
        if (video.preload !== 'auto') video.preload = 'auto';
        if (video.networkState === 0 || video.readyState === 0) {
          try { video.load(); } catch (e) { done(); }
        }
      }),
      ASSET_TIMEOUT_MS
    );
  }

  function waitForDocumentResources(doc) {
    var domComplete = doc.readyState === 'complete'
      ? Promise.resolve()
      : withTimeout(
          new Promise(function (resolve) {
            window.addEventListener('load', resolve, { once: true });
          }),
          ASSET_TIMEOUT_MS
        );

    var fontsReady = (doc.fonts && doc.fonts.ready)
      ? withTimeout(doc.fonts.ready, 3500)
      : Promise.resolve();

    return domComplete.then(function () {
      var imgs = Array.prototype.slice.call(doc.querySelectorAll('img:not([loading="lazy"])'));
      var vids = Array.prototype.slice.call(doc.querySelectorAll('video'));
      var tasks = [fontsReady]
        .concat(imgs.map(waitForImageElement))
        .concat(vids.map(waitForVideoElement));
      return Promise.all(tasks);
    });
  }

  function preloadAssetImage(url) {
    if (!url) return Promise.resolve();
    return withTimeout(
      new Promise(function (resolve) {
        var img = new Image();
        img.onload = function () {
          if (typeof img.decode === 'function') {
            img.decode().then(resolve, resolve);
          } else {
            resolve();
          }
        };
        img.onerror = resolve;
        img.src = url;
      }),
      ASSET_TIMEOUT_MS
    );
  }

  function preloadAssetVideo(url) {
    if (!url) return Promise.resolve();
    return withTimeout(
      new Promise(function (resolve) {
        var v = document.createElement('video');
        v.preload = 'auto';
        v.muted = true;
        v.playsInline = true;
        function cleanup() {
          v.oncanplaythrough = null;
          v.oncanplay = null;
          v.onerror = null;
          resolve();
        }
        v.oncanplaythrough = cleanup;
        v.oncanplay = cleanup;
        v.onerror = cleanup;
        v.src = url;
        try { v.load(); } catch (e) { cleanup(); }
      }),
      ASSET_TIMEOUT_MS
    );
  }

  function preloadStylesheetHref(href) {
    if (!href) return Promise.resolve();
    var exists = Array.prototype.some.call(
      document.head.querySelectorAll('link[rel="stylesheet"], link[rel="preload"][as="style"]'),
      function (existing) { return existing.getAttribute('href') === href; }
    );
    if (exists) return Promise.resolve();

    return withTimeout(
      new Promise(function (resolve) {
        var link = document.createElement('link');
        link.rel = 'preload';
        link.as = 'style';
        link.href = href;
        link.onload = resolve;
        link.onerror = resolve;
        document.head.appendChild(link);
      }),
      3000
    );
  }

  var origFetch = window.fetch ? window.fetch.bind(window) : null;
  var inflightPagePreloads = new Map();

  function preloadFullPage(pageName) {
    var target = normalizePageName(pageName);
    if (inflightPagePreloads.has(target)) {
      return inflightPagePreloads.get(target);
    }

    var job;
    if (isHttpProtocol && origFetch) {
      job = origFetch(target, { credentials: 'same-origin' })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.text();
        })
        .then(function (html) {
          var parser = new DOMParser();
          var doc = parser.parseFromString(html, 'text/html');

          var styleHrefs = Array.prototype.slice
            .call(doc.querySelectorAll('link[rel="stylesheet"][href]'))
            .map(function (el) { return el.getAttribute('href'); });

          var imgUrls = Array.prototype.slice
            .call(doc.querySelectorAll('img[src]'))
            .map(function (el) { return el.getAttribute('src'); });

          var vidUrls = Array.prototype.slice
            .call(doc.querySelectorAll('video[src], video source[src]'))
            .map(function (el) { return el.getAttribute('src'); });

          return Promise.all(
            styleHrefs.map(preloadStylesheetHref)
              .concat(imgUrls.map(preloadAssetImage))
              .concat(vidUrls.map(preloadAssetVideo))
          );
        })
        .then(function () {
          loadedPages.add(target);
          saveSessionState(loadedPages.size >= 2);
          inflightPagePreloads.delete(target);
        })
        .catch(function () {
          inflightPagePreloads.delete(target);
        });
    } else {
      // file:// fallback: load full second page in a hidden 0x0 iframe until all its assets finish
      job = withTimeout(
        new Promise(function (resolve) {
          var iframe = document.createElement('iframe');
          iframe.setAttribute('aria-hidden', 'true');
          iframe.tabIndex = -1;
          iframe.style.cssText =
            'position:fixed;width:0;height:0;border:0;opacity:0;pointer-events:none;visibility:hidden;';

          function finish() {
            window.removeEventListener('message', onMsg);
            if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
            loadedPages.add(target);
            saveSessionState(loadedPages.size >= 2);
            resolve();
          }

          function onMsg(ev) {
            if (ev && ev.data && ev.data.type === 'BLAZO_PRELOAD_READY' && ev.data.page === target) {
              finish();
            }
          }

          window.addEventListener('message', onMsg);
          iframe.onerror = finish;
          iframe.src = target + '?blazo_preload=1';
          document.body.appendChild(iframe);
        }),
        ASSET_TIMEOUT_MS + 1500
      ).then(function () {
        inflightPagePreloads.delete(target);
      });
    }

    inflightPagePreloads.set(target, job);
    return job;
  }

  function pickSecondPageToPreload(currentPage) {
    return currentPage === 'index.html' ? 'services.html' : 'index.html';
  }

  /* ==========================================================================
     6. Page Integrations (Home Video Sync, Contact Form, Media & Link Hooks)
     ========================================================================== */
  function syncHomeIntroVideo() {
    var intro = document.getElementById('dog-intro');
    if (!intro) return;

    if (isLoaderVisible) {
      // Keep the walking-in hero video paused at 0s while the loading screen covers the page
      try {
        intro.pause();
        intro.currentTime = 0;
      } catch (e) {}

      window.addEventListener('blazo:reveal', function () {
        function play() {
          intro.currentTime = 0;
          var p = intro.play();
          if (p && typeof p.catch === 'function') p.catch(function () {});
        }
        // During the entry dash the video starts on cue, as the dog leaves
        if (exitState) {
          pendingHeroPlay = play;
        } else {
          play();
        }
      }, { once: true });
    }
  }

  function bindContactFormLoader() {
    var form = document.getElementById('contact-form');
    if (!form) return;

    form.addEventListener('submit', function (event) {
      event.preventDefault();
      event.stopImmediatePropagation();
      var status = document.getElementById('form-status');
      if (status) status.classList.remove('visible');

      trackPromise(
        new Promise(function (resolve) {
          setTimeout(resolve, MIN_TRANSITION_MS);
        }),
        { immediate: false, minDurationMs: MIN_TRANSITION_MS }
      ).then(function () {
        if (status) status.classList.add('visible');
        form.reset();
      });
    }, true);
  }

  function bindMediaBufferingWatchers() {
    var videos = Array.prototype.slice.call(document.querySelectorAll('video'));
    videos.forEach(function (vid) {
      var stallTimer = null;
      var releaseBufferLock = null;

      function clearStall() {
        if (stallTimer) {
          clearTimeout(stallTimer);
          stallTimer = null;
        }
        if (releaseBufferLock) {
          var rel = releaseBufferLock;
          releaseBufferLock = null;
          rel(420);
        }
      }

      vid.addEventListener('waiting', function () {
        if (vid.classList.contains('is-hidden') || vid.paused) return;
        var intro = document.getElementById('dog-intro');
        if (vid.id === 'dog-loop' && intro && !intro.classList.contains('is-hidden')) {
          return;
        }
        if (stallTimer || releaseBufferLock) return;
        stallTimer = setTimeout(function () {
          stallTimer = null;
          if (COVER_ON_BACKGROUND_LOADS && !vid.paused && vid.readyState < 3 && !isLoaderVisible) {
            releaseBufferLock = acquireLock(false);
          }
        }, 280);
      });

      vid.addEventListener('playing', clearStall);
      vid.addEventListener('canplay', clearStall);
      vid.addEventListener('ended', clearStall);
      vid.addEventListener('pause', clearStall);
      vid.addEventListener('error', clearStall);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      syncHomeIntroVideo();
      bindContactFormLoader();
      bindMediaBufferingWatchers();
    });
  } else {
    syncHomeIntroVideo();
    bindContactFormLoader();
    bindMediaBufferingWatchers();
  }

  function navigateToWithCurtain(href) {
    var targetPage = normalizePageName(href);
    if (!loadedPages.has(targetPage)) {
      try { sessionStorage.setItem(STORAGE_CURTAIN_KEY, '1'); } catch (e) {}
      showLoaderOverlay(false);
      setTimeout(function () {
        window.location.href = href;
      }, 170);
    } else {
      window.location.href = href;
    }
  }

  // Intercept internal page navigation: show walking-dog curtain whenever destination requires loading
  document.addEventListener('click', function (ev) {
    if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) {
      return;
    }
    var link = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
    if (!link) return;
    if (link.target && link.target !== '_self') return;
    if (link.hasAttribute('download')) return;

    var rawHref = link.getAttribute('href');
    if (!rawHref || rawHref.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(rawHref)) {
      return;
    }

    try {
      var resolved = new URL(rawHref, window.location.href);
      if (isHttpProtocol && resolved.origin !== window.location.origin) return;
      var targetPage = normalizePageName(resolved.pathname);
      if (SITE_PAGES.indexOf(targetPage) === -1) return;

      var currentPage = getCurrentPageName();
      if (targetPage === currentPage && !resolved.hash) {
        ev.preventDefault();
        return;
      }
      if (targetPage === currentPage && resolved.hash) {
        return;
      }

      if (!loadedPages.has(targetPage)) {
        ev.preventDefault();
        navigateToWithCurtain(resolved.href);
      }
    } catch (e) {}
  });

  // Restore cleanly if browser restores page from bfcache
  window.addEventListener('pageshow', function (ev) {
    if (ev.persisted && isLoaderVisible && activeLockCount === 0) {
      hideLoaderOverlay(0);
    }
  });

  /* ==========================================================================
     7. Network Fetch / XHR Activity Hook ("Whenever Any Loading Happens")
     ========================================================================== */
  function trackPromise(promise, opts) {
    var options = opts || {};
    var delayMs = typeof options.delayMs === 'number' ? options.delayMs : 0;
    var minMs = typeof options.minDurationMs === 'number' ? options.minDurationMs : MIN_TRANSITION_MS;
    var release = null;
    var timer = null;

    if (delayMs <= 0) {
      release = acquireLock(Boolean(options.immediate));
    } else {
      timer = setTimeout(function () {
        timer = null;
        release = acquireLock(false);
      }, delayMs);
    }

    function done() {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      if (release) {
        var r = release;
        release = null;
        r(minMs);
      }
    }

    return Promise.resolve(promise).then(
      function (res) { done(); return res; },
      function (err) { done(); throw err; }
    );
  }

  var COVER_ON_BACKGROUND_LOADS = false; // the site must never be hidden behind the loader after the entrance
  if (origFetch && COVER_ON_BACKGROUND_LOADS) {
    window.fetch = function (input, init) {
      var p = origFetch(input, init);
      if (!isLoaderVisible) {
        trackPromise(p, { delayMs: 160, minDurationMs: MIN_TRANSITION_MS }).catch(function () {});
      }
      return p;
    };
  }

  if (window.XMLHttpRequest && COVER_ON_BACKGROUND_LOADS) {
    var origSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.send = function () {
      var xhr = this;
      if (!isLoaderVisible) {
        var p = new Promise(function (resolve) {
          xhr.addEventListener('loadend', resolve, { once: true });
        });
        trackPromise(p, { delayMs: 160, minDurationMs: MIN_TRANSITION_MS });
      }
      return origSend.apply(this, arguments);
    };
  }

  /* ==========================================================================
     7b. First-visit entrance: short and hard-capped, never a waiting room
     The loader ends as soon as the hero can show its first frame (intro video
     data, title and sky backdrop), and never later than GATE_MAX_MS after
     navigation start. Everything below the fold loads lazily afterwards.
     A failed or slow file can never hold the page. Without JavaScript the page
     is never hidden.
     ========================================================================== */
  var GATE_MAX_MS = 2000;          // hard cap, measured from navigation start

  function ensureProgressBar() {
    if (!loaderEl) return null;
    var wrap = loaderEl.querySelector('.blazo-progress');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.className = 'blazo-progress';
      wrap.setAttribute('aria-hidden', 'true');
      wrap.appendChild(document.createElement('span'));
      loaderEl.appendChild(wrap);
    }
    return wrap.firstChild;
  }

  function heroFirstFrame(video) {
    if (!video) return Promise.resolve();
    if (video.readyState >= 2) return Promise.resolve();
    return new Promise(function (resolve) {
      video.addEventListener('loadeddata', resolve, { once: true });
      video.addEventListener('error', resolve, { once: true });
    });
  }

  function waitForGate() {
    return new Promise(function (resolve) {
      var bar = ensureProgressBar();
      var total = 0, done = 0, finished = false;
      var gate = window.__blazoGate = { items: 0, done: 0, reason: '', ms: 0 };

      function finish(reason) {
        if (finished) return;
        finished = true;
        gate.reason = reason;
        gate.ms = Math.round(performance.now());
        if (bar) bar.style.transform = 'scaleX(1)';
        resolve();
      }
      function track(promise) {
        total += 1;
        gate.items = total;
        Promise.resolve(promise).then(tick, tick);
      }
      function tick() {
        done += 1;
        gate.done = done;
        if (bar) bar.style.transform = 'scaleX(' + (done / total).toFixed(3) + ')';
        if (done >= total) finish('hero ready');
      }

      setTimeout(function () { finish('cap'); }, Math.max(0, GATE_MAX_MS - performance.now()));

      function collect() {
        track(preloadAssetImage('assets/studio-bg.jpg'));
        var logo = document.querySelector('#home .hero-main-logo');
        if (logo) track(waitForImageElement(logo));
        track(heroFirstFrame(document.getElementById('dog-intro')));
      }
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', collect, { once: true });
      } else {
        collect();
      }
    });
  }

  // After the reveal, quietly warm the popup product photos on fast connections
  function prefetchProductPhotos() {
    var c = navigator.connection;
    if (c && (c.saveData || /(^|-)2g|3g/.test(c.effectiveType || ''))) return;
    var list = window.BLAZO_SERVICES;
    if (!Array.isArray(list)) return;
    var urls = [];
    list.forEach(function (s) {
      (s && Array.isArray(s.products) ? s.products : []).forEach(function (p) {
        if (p && typeof p.photo === 'string' && /^assets\//.test(p.photo) && urls.indexOf(p.photo) === -1) urls.push(p.photo);
      });
    });
    var idle = window.requestIdleCallback || function (fn) { return setTimeout(fn, 1200); };
    idle(function () {
      urls.forEach(function (u) { var im = new Image(); im.decoding = 'async'; im.src = u; });
    });
  }
  window.addEventListener('blazo:reveal', function () { setTimeout(prefetchProductPhotos, 2500); }, { once: true });

  /* ==========================================================================
     8. Initial Entry Gate: Require >= 2 Pages Completely Loaded Before Reveal
     ========================================================================== */
  function areCurrentMediaImmediatelyReady() {
    if (document.readyState !== 'complete') return false;
    var imgs = document.querySelectorAll('img:not([loading="lazy"])');
    for (var i = 0; i < imgs.length; i++) {
      if (imgs[i].getAttribute('src') && !imgs[i].complete) return false;
    }
    var vids = document.querySelectorAll('video');
    for (var j = 0; j < vids.length; j++) {
      var src = vids[j].currentSrc || vids[j].getAttribute('src');
      if (src && vids[j].readyState < 3) return false;
    }
    return true;
  }

  function runInitialBoot() {
    // The inline 2 s cap already showed the page: never cover it again
    if (window.__blazoSkip) {
      try { saveSessionState(true); } catch (e) {}
      return;
    }
    window.__blazoBooted = true;
    var currentPage = getCurrentPageName();
    var gateAlreadyDone = hasInitialGatePassed();
    var hadNavCurtain = false;
    try {
      hadNavCurtain = sessionStorage.getItem(STORAGE_CURTAIN_KEY) === '1';
    } catch (e) {}

    if (!gateAlreadyDone) {
      // Initial website entry: keep loader active until full continuous page (fonts, images, videos) is ready
      var releaseBoot = acquireLock(true);

      waitForGate().then(function () {
        loadedPages.add(currentPage);
        saveSessionState(true);
        releaseBoot(MIN_ENTRY_MS);
      });
    } else if (!loadedPages.has(currentPage) || hadNavCurtain) {
      // Navigating to a page that had not yet been loaded
      var releasePage = acquireLock(true);
      waitForGate().then(function () {
        loadedPages.add(currentPage);
        saveSessionState(true);
        releasePage(MIN_TRANSITION_MS);
      });
    } else {
      // Page was already loaded in this tab: never show the loader again
      if (isLoaderVisible && activeLockCount === 0) {
        hideLoaderOverlay(0);
      }
    }
  }

  runInitialBoot();

  /* ==========================================================================
     9. Public API
     ========================================================================== */
  window.BlazoLoader = {
    show: function () { return acquireLock(false); },
    hide: function () {
      activeLockCount = 0;
      hideLoaderOverlay(0);
    },
    track: function (promise, opts) { return trackPromise(promise, opts); },
    preloadPage: preloadFullPage,
    isPageLoaded: function (url) { return loadedPages.has(normalizePageName(url)); },
    navigateTo: navigateToWithCurtain,
    getLoadedPages: function () { return Array.from(loadedPages); },
    isActive: function () { return isLoaderVisible; }
  };
})();
