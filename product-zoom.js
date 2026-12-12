/*!
 * Faryal Exclusive - product page add-on
 *  1) Desktop: hover zoom (gold lens on the photo + big zoom pane on the right, like nureh.pk)
 *  2) Phone: small photos sit BELOW the main photo (desktop layout is untouched)
 *
 * Add this line in the product page, just above <script src="site.js" defer></script>:
 *   <script src="product-zoom.js" defer></script>
 */
(function () {
  'use strict';

  var CONFIG = {
    selector: '.slides img',   // main product photo(s) on the product page
    zoom: 2.5,                 // how much bigger the zoom pane shows the photo
    gap: 16,                   // space between photo and zoom pane (px)
    minWidth: 861              // desktop layout starts here (same as the page's own breakpoint)
  };

  /* ---------- styles ---------- */
  var st = document.createElement('style');
  st.textContent =
    '.fz-lens{position:fixed;display:none;pointer-events:none;z-index:99990;' +
    'background:rgba(247,168,12,.14);border:1px solid rgba(247,168,12,.9)}' +
    '.fz-pane{position:fixed;display:none;pointer-events:none;z-index:99991;' +
    'background-color:#fff;background-repeat:no-repeat;border-radius:14px;' +
    'border:1px solid rgba(247,168,12,.55);box-shadow:0 20px 50px -18px rgba(0,0,0,.45)}' +
    /* phone: small photos go under the big photo, whatever order the page built them in */
    '@media (max-width:860px){' +
    '.pdp .gallery{display:flex;flex-direction:column;justify-content:flex-start}' +
    '.pdp .gallery .stage{order:1;flex:none;width:100%}' +
    '.pdp .gallery .thumbs{order:2;padding-bottom:4px}' +
    '}';
  document.head.appendChild(st);

  /* ---------- desktop hover zoom ---------- */
  var lens, pane, active = null;

  function desktopOk() {
    return window.innerWidth >= CONFIG.minWidth &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  }

  function build() {
    if (lens) return;
    lens = document.createElement('div'); lens.className = 'fz-lens';
    pane = document.createElement('div'); pane.className = 'fz-pane';
    document.body.appendChild(lens);
    document.body.appendChild(pane);
  }

  function hide() {
    active = null;
    if (lens) { lens.style.display = 'none'; pane.style.display = 'none'; }
  }

  function clamp(v, a, b) { return Math.min(Math.max(v, a), b); }

  // The page shows photos with object-fit: contain, so find where the photo really is inside the box
  function photoRect(img) {
    var r = img.getBoundingClientRect();
    var nw = img.naturalWidth, nh = img.naturalHeight;
    if (!nw || !nh) return { box: r, l: r.left, t: r.top, w: r.width, h: r.height };
    var k = Math.min(r.width / nw, r.height / nh);
    var w = nw * k, h = nh * k;
    return { box: r, l: r.left + (r.width - w) / 2, t: r.top + (r.height - h) / 2, w: w, h: h };
  }

  function show(e) {
    var img = active;
    if (!img) return;
    var c = photoRect(img);
    var z = CONFIG.zoom;
    var lw = c.w / z, lh = c.h / z;
    var lx = clamp(e.clientX - c.l - lw / 2, 0, c.w - lw);
    var ly = clamp(e.clientY - c.t - lh / 2, 0, c.h - lh);

    // not enough room on the right -> zoom inside the photo itself
    var inner = window.innerWidth - (c.box.right + CONFIG.gap) < c.w;

    pane.style.width = c.w + 'px';
    pane.style.height = c.h + 'px';
    pane.style.top = c.t + 'px';
    pane.style.left = (inner ? c.l : c.box.right + CONFIG.gap) + 'px';
    pane.style.backgroundImage = 'url("' + (img.currentSrc || img.src) + '")';
    pane.style.backgroundSize = (c.w * z) + 'px ' + (c.h * z) + 'px';
    pane.style.backgroundPosition = (-lx * z) + 'px ' + (-ly * z) + 'px';
    pane.style.display = 'block';

    if (inner) {
      lens.style.display = 'none';
    } else {
      lens.style.width = lw + 'px';
      lens.style.height = lh + 'px';
      lens.style.left = (c.l + lx) + 'px';
      lens.style.top = (c.t + ly) + 'px';
      lens.style.display = 'block';
    }
  }

  document.addEventListener('mouseover', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG' && t.matches(CONFIG.selector) && desktopOk()) {
      build();
      active = t;
      show(e);
    }
  });
  document.addEventListener('mousemove', function (e) { if (active) show(e); });
  document.addEventListener('mouseout', function (e) { if (e.target === active) hide(); });
  document.addEventListener('scroll', hide, true);   // also when the photo slider is swiped
  window.addEventListener('resize', hide);
})();
