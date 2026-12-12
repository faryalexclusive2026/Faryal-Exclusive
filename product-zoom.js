/*!
 * Faryal Exclusive - Product Image Zoom
 * Desktop: hover lens + zoom pane (like nureh.pk)
 * Phone/tablet: tap image -> fullscreen viewer with pinch, drag, double-tap zoom
 *
 * Setup: add before </body> in product.html
 *   <script src="product-zoom.js" defer></script>
 * If zoom does not appear, change CONFIG.selector below to your main product image.
 */
(function () {
  'use strict';

  var CONFIG = {
    // CSS selector(s) of the MAIN product image (not the small thumbnails)
    selector: '#mainImage, #main-image, #productImage, .main-image img, .product-main-image, .product-main img, .product-gallery .main img, .product-image img',
    zoom: 2.5,          // desktop zoom strength
    maxLightboxZoom: 5, // phone max zoom
    paneGap: 16
  };

  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- styles ---------- */
  var css = [
    '.fz-target{cursor:zoom-in;-webkit-tap-highlight-color:transparent}',
    '.fz-lens{position:fixed;pointer-events:none;z-index:99990;display:none;',
    '  background:rgba(212,175,55,.12);border:1px solid rgba(212,175,55,.8)}',
    '.fz-pane{position:fixed;pointer-events:none;z-index:99991;display:none;',
    '  background-color:#fff;background-repeat:no-repeat;border-radius:10px;',
    '  box-shadow:0 12px 40px rgba(0,0,0,.28);border:1px solid rgba(212,175,55,.6)}',
    '.fz-box{position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.94);',
    '  display:none;touch-action:none;overflow:hidden;user-select:none;-webkit-user-select:none}',
    '.fz-box.on{display:block}',
    '.fz-box img{position:absolute;left:50%;top:50%;max-width:100%;max-height:100%;',
    '  transform-origin:0 0;will-change:transform;-webkit-user-drag:none;pointer-events:none}',
    '.fz-close{position:absolute;top:14px;right:14px;width:44px;height:44px;border-radius:50%;',
    '  border:1px solid rgba(212,175,55,.8);background:rgba(0,0,0,.6);color:#d4af37;',
    '  font-size:26px;line-height:42px;text-align:center;cursor:pointer;z-index:2}',
    '.fz-hint{position:absolute;bottom:18px;left:0;right:0;text-align:center;',
    '  color:rgba(255,255,255,.7);font:13px sans-serif;pointer-events:none}'
  ].join('');
  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  function bigSrc(img) {
    return img.getAttribute('data-zoom-src') || img.currentSrc || img.src;
  }
  function isTarget(el) {
    return el && el.tagName === 'IMG' && el.matches(CONFIG.selector);
  }

  /* ---------- desktop: lens + pane ---------- */
  var lens, pane, active = null;

  function ensureHover() {
    if (lens) return;
    lens = document.createElement('div'); lens.className = 'fz-lens';
    pane = document.createElement('div'); pane.className = 'fz-pane';
    document.body.appendChild(lens);
    document.body.appendChild(pane);
  }

  function hideHover() {
    active = null;
    if (lens) { lens.style.display = 'none'; pane.style.display = 'none'; }
  }

  function moveHover(e) {
    var img = active;
    if (!img) return;
    var r = img.getBoundingClientRect();
    var z = CONFIG.zoom;
    var lw = r.width / z, lh = r.height / z;
    var lx = Math.min(Math.max(e.clientX - r.left - lw / 2, 0), r.width - lw);
    var ly = Math.min(Math.max(e.clientY - r.top - lh / 2, 0), r.height - lh);

    var sideRoom = window.innerWidth - r.right - CONFIG.paneGap;
    var inner = sideRoom < r.width;  // not enough room on the right -> zoom inside the image

    pane.style.width = r.width + 'px';
    pane.style.height = r.height + 'px';
    pane.style.top = r.top + 'px';
    pane.style.left = (inner ? r.left : r.right + CONFIG.paneGap) + 'px';
    pane.style.backgroundImage = 'url("' + bigSrc(img) + '")';
    pane.style.backgroundSize = (r.width * z) + 'px ' + (r.height * z) + 'px';
    pane.style.backgroundPosition = (-lx * z) + 'px ' + (-ly * z) + 'px';
    pane.style.display = 'block';

    if (inner) {
      lens.style.display = 'none';
    } else {
      lens.style.width = lw + 'px';
      lens.style.height = lh + 'px';
      lens.style.left = (r.left + lx) + 'px';
      lens.style.top = (r.top + ly) + 'px';
      lens.style.display = 'block';
    }
  }

  if (canHover) {
    document.addEventListener('mouseover', function (e) {
      if (isTarget(e.target)) { ensureHover(); active = e.target; moveHover(e); }
    });
    document.addEventListener('mousemove', function (e) {
      if (active) moveHover(e);
    });
    document.addEventListener('mouseout', function (e) {
      if (e.target === active) hideHover();
    });
    window.addEventListener('scroll', hideHover, { passive: true });
  }

  /* ---------- phone: fullscreen pinch viewer ---------- */
  var box, bimg, hintEl;
  var scale = 1, tx = 0, ty = 0;
  var pts = {};           // active pointers
  var startDist = 0, startScale = 1, lastTap = 0;

  function buildBox() {
    if (box) return;
    box = document.createElement('div'); box.className = 'fz-box';
    bimg = document.createElement('img'); bimg.alt = '';
    var x = document.createElement('div'); x.className = 'fz-close'; x.textContent = '\u00d7';
    x.setAttribute('aria-label', 'Close');
    hintEl = document.createElement('div'); hintEl.className = 'fz-hint';
    hintEl.textContent = 'Pinch or double-tap to zoom';
    box.appendChild(bimg); box.appendChild(x); box.appendChild(hintEl);
    document.body.appendChild(box);

    x.addEventListener('click', closeBox);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeBox(); });

    box.addEventListener('pointerdown', onDown);
    box.addEventListener('pointermove', onMove);
    box.addEventListener('pointerup', onUp);
    box.addEventListener('pointercancel', onUp);
  }

  function apply() {
    // image is centred via left/top 50%; translate(-50%,-50%) then user transform
    bimg.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + scale + ') translate(-50%,-50%)';
  }
  function reset() { scale = 1; tx = 0; ty = 0; apply(); }

  function openBox(src) {
    buildBox();
    bimg.src = src;
    reset();
    box.classList.add('on');
    document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { if (hintEl) hintEl.style.display = 'none'; }, 2500);
    hintEl.style.display = 'block';
  }
  function closeBox() {
    if (!box) return;
    box.classList.remove('on');
    document.documentElement.style.overflow = '';
    pts = {};
  }

  function dist() {
    var k = Object.keys(pts);
    var a = pts[k[0]], b = pts[k[1]];
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function onDown(e) {
    if (e.target.classList.contains('fz-close')) return;
    box.setPointerCapture(e.pointerId);
    pts[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (Object.keys(pts).length === 2) { startDist = dist(); startScale = scale; }
    if (Object.keys(pts).length === 1) {
      var now = Date.now();
      if (now - lastTap < 300) {            // double tap
        if (scale > 1.2) { reset(); }
        else {
          var cx = window.innerWidth / 2, cy = window.innerHeight / 2;
          scale = 2.5;
          tx = (cx - e.clientX) * (scale - 1);
          ty = (cy - e.clientY) * (scale - 1);
          apply();
        }
      }
      lastTap = now;
    }
  }

  function onMove(e) {
    if (!pts[e.pointerId]) return;
    var prev = pts[e.pointerId];
    var n = Object.keys(pts).length;
    if (n === 2) {
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      scale = Math.min(Math.max(startScale * dist() / startDist, 1), CONFIG.maxLightboxZoom);
      apply();
    } else if (n === 1 && scale > 1) {      // drag only when zoomed in
      tx += e.clientX - prev.x;
      ty += e.clientY - prev.y;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      apply();
    } else {
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
    }
  }

  function onUp(e) {
    delete pts[e.pointerId];
    if (scale <= 1.01) reset();
  }

  /* tap on product image (touch devices) opens the viewer */
  document.addEventListener('click', function (e) {
    if (canHover) return;
    if (isTarget(e.target)) { e.preventDefault(); openBox(bigSrc(e.target)); }
  }, true);

  /* mark the images so the cursor / tap hint shows (works for images loaded later too) */
  function mark() {
    var list = document.querySelectorAll(CONFIG.selector);
    for (var i = 0; i < list.length; i++) {
      if (list[i].tagName === 'IMG') list[i].classList.add('fz-target');
    }
  }
  mark();
  new MutationObserver(mark).observe(document.documentElement, { childList: true, subtree: true });
})();
