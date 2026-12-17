/* Faryal Exclusive: small shared extras (cookie notice, back to top, motion, saved details at checkout).
   Loaded with "defer" on every page. It never blocks the first paint. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var safe = function (f) { try { return f(); } catch (e) { return null; } };

  var css = [
    "html{" + (reduce ? "" : "scroll-behavior:smooth;") + "}",
    /* frosted sticky header that shrinks a little */
    ".site-header{transition:background .3s,box-shadow .3s}",
    ".site-header .brand{transform-origin:left center;transition:transform .3s}",
    ".site-header.fx-stuck{background:rgba(5,5,4,.78)!important;-webkit-backdrop-filter:blur(14px) saturate(1.2);backdrop-filter:blur(14px) saturate(1.2);box-shadow:0 6px 24px rgba(0,0,0,.35)}",
    ".site-header.fx-stuck .brand{transform:scale(.9)}",
    /* hover and press feedback */
    ".btn,.icon-btn,.arch-card,.chip{transition:transform .2s ease,box-shadow .25s ease,background-color .25s,color .25s}",
    ".btn:active,.icon-btn:active{transform:scale(.96)}",
    "@media(hover:hover){.icon-btn:hover{transform:translateY(-1px)}.btn:hover{box-shadow:0 8px 22px rgba(247,168,12,.28)}}",
    /* scroll reveal, plays once */
    ".fx-rv{opacity:0;transform:translateY(26px)}",
    ".fx-rv.fx-in{opacity:1;transform:none;transition:opacity .8s ease,transform .8s cubic-bezier(.2,.7,.2,1)}",
    /* magnetic button */
    ".fx-mag{will-change:transform}",
    /* tilt card + spotlight border */
    ".product{transform-style:preserve-3d}",
    ".product.fx-tilting{transition:transform .08s linear!important}",
    ".product::before{content:'';position:absolute;inset:0;border-radius:inherit;padding:2px;pointer-events:none;z-index:3;opacity:0;transition:opacity .3s;background:radial-gradient(160px circle at var(--px,50%) var(--py,50%),#f7a80c,transparent 70%);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}",
    ".product:hover::before{opacity:1}",
    /* cursor spotlight */
    "#fxSpot{position:fixed;left:0;top:0;width:520px;height:520px;margin:-260px 0 0 -260px;pointer-events:none;z-index:1;opacity:0;transition:opacity .4s;background:radial-gradient(circle,rgba(247,168,12,.09),transparent 62%)}",
    "#fxSpot.on{opacity:1}",
    /* back to top */
    "#fxTop{position:fixed;right:16px;bottom:18px;width:44px;height:44px;border-radius:50%;border:1px solid rgba(247,168,12,.55);background:rgba(16,14,10,.88);color:#f7a80c;cursor:pointer;z-index:55;display:flex;align-items:center;justify-content:center;opacity:0;visibility:hidden;transform:translateY(10px);transition:opacity .3s,transform .3s,visibility .3s,bottom .3s}",
    "#fxTop.on{opacity:1;visibility:visible;transform:none}",
    "#fxTop:focus-visible,#fxCookie button:focus-visible{outline:2px solid #f7a80c;outline-offset:3px}",
    /* cookie notice */
    "#fxCookie{position:fixed;left:12px;right:12px;bottom:12px;z-index:60;max-width:560px;margin:0 auto;background:#100e0a;color:#f8f4ed;border:1px solid rgba(247,168,12,.38);border-radius:14px;padding:14px 16px;display:flex;gap:14px;align-items:center;font:500 12.5px/1.5 Montserrat,system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.5)}",
    "#fxCookie p{margin:0;flex:1}#fxCookie a{color:#f7a80c;text-decoration:underline}",
    "#fxCookie button{flex:none;background:#f7a80c;color:#050504;border:0;border-radius:24px;padding:10px 20px;font:700 12px Montserrat,system-ui,sans-serif;cursor:pointer}",
    "body.fx-cookie #fxTop{bottom:96px}",
    /* WhatsApp chat button, bottom right on every page (official green) */
    "#fxWa{position:fixed;right:16px;bottom:76px;width:56px;height:56px;border-radius:50%;background:#25D366;color:#fff;display:flex;align-items:center;justify-content:center;z-index:54;box-shadow:0 6px 18px rgba(0,0,0,.35);transition:transform .2s ease,box-shadow .2s}",
    "#fxWa:hover{transform:scale(1.08);box-shadow:0 8px 22px rgba(0,0,0,.45)}#fxWa:active{transform:scale(.96)}",
    "#fxWa:focus-visible{outline:2px solid #fff;outline-offset:3px}",
    "body.fx-cookie #fxWa{bottom:154px}",
    "@media print{#fxWa{display:none}}",
    "@media(max-width:520px){#fxCookie{flex-direction:column;align-items:stretch;text-align:left}#fxCookie button{width:100%}}",
    "@media(prefers-reduced-motion:reduce){.fx-rv{opacity:1;transform:none}}"
  ].join("\n");
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  /* ---- cookie notice ---- */
  var seen = safe(function () { return localStorage.getItem("fx_cookie_ok"); });
  if (!seen) {
    var box = document.createElement("div");
    box.id = "fxCookie"; box.setAttribute("role", "region"); box.setAttribute("aria-label", "Cookie notice");
    box.innerHTML = '<p>We use cookies to run the store and to measure visits and ads. See our <a href="/privacy.html">Privacy Policy</a>.</p><button type="button">OK</button>';
    document.body.appendChild(box); document.body.classList.add("fx-cookie");
    box.querySelector("button").addEventListener("click", function () {
      safe(function () { localStorage.setItem("fx_cookie_ok", "1"); });
      box.remove(); document.body.classList.remove("fx-cookie");
    });
  }

  /* ---- WhatsApp chat button ---- */
  if (!document.getElementById("fxWa")) {
    var wa = document.createElement("a");
    wa.id = "fxWa"; wa.href = "https://wa.me/message/FCLR2FNZDITIG1"; wa.target = "_blank"; wa.rel = "noopener";
    wa.setAttribute("aria-label", "Chat with us on WhatsApp");
    wa.innerHTML = '<svg viewBox="0 0 24 24" width="32" height="32" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';
    document.body.appendChild(wa);
  }

  /* ---- back to top + sticky header state (one scroll listener) ---- */
  var top = document.createElement("button");
  top.id = "fxTop"; top.type = "button"; top.setAttribute("aria-label", "Back to top");
  top.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>';
  top.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); });
  document.body.appendChild(top);
  var header = document.getElementById("siteHeader") || document.querySelector(".site-header");
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = window.pageYOffset;
      top.classList.toggle("on", y > 900);
      if (header) header.classList.toggle("fx-stuck", y > 40);
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* ---- scroll reveal, once, only for blocks that start below the screen ---- */
  if (!reduce && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("fx-in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".section .heading, .trust, .faq-box, footer .footer-inner").forEach(function (el) {
      if (el.getBoundingClientRect().top > window.innerHeight) { el.classList.add("fx-rv"); io.observe(el); }
    });
  }

  /* ---- mouse-only effects ---- */
  if (fine && !reduce) {
    /* magnetic main button */
    var mag = document.querySelector(".hero-copy .btn");
    if (mag) {
      mag.classList.add("fx-mag");
      document.addEventListener("pointermove", function (e) {
        var r = mag.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        var dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy), reach = 110;
        mag.style.transform = d < reach ? "translate(" + (dx * .28).toFixed(1) + "px," + (dy * .28).toFixed(1) + "px)" : "";
      }, { passive: true });
    }
    /* cursor spotlight */
    var spot = document.createElement("div"); spot.id = "fxSpot"; spot.setAttribute("aria-hidden", "true"); document.body.appendChild(spot);
    var sx = 0, sy = 0, sraf = 0;
    document.addEventListener("pointermove", function (e) {
      sx = e.clientX; sy = e.clientY; spot.classList.add("on");
      if (!sraf) sraf = requestAnimationFrame(function () { spot.style.transform = "translate(" + sx + "px," + sy + "px)"; sraf = 0; });
    }, { passive: true });
    document.addEventListener("mouseleave", function () { spot.classList.remove("on"); });
    /* tilting product cards */
    var cur = null, traf = 0;
    document.addEventListener("pointermove", function (e) {
      var c = e.target.closest ? e.target.closest(".product") : null;
      if (cur && cur !== c) { cur.style.transform = ""; cur.classList.remove("fx-tilting"); }
      cur = c; if (!c || traf) return;
      traf = requestAnimationFrame(function () {
        traf = 0;
        var r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        c.classList.add("fx-tilting");
        c.style.setProperty("--px", (px * 100).toFixed(0) + "%"); c.style.setProperty("--py", (py * 100).toFixed(0) + "%");
        c.style.transform = "perspective(800px) rotateX(" + ((.5 - py) * 7).toFixed(2) + "deg) rotateY(" + ((px - .5) * 7).toFixed(2) + "deg) translateY(-3px)";
      });
    }, { passive: true });
    document.addEventListener("pointerleave", function () { if (cur) { cur.style.transform = ""; cur.classList.remove("fx-tilting"); } }, true);
  }

  /* ---- checkout: fill in saved account details ---- */
  var nameEl = document.getElementById("customerName");
  if (nameEl) {
    var s = safe(function () {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (/^sb-.*-auth-token$/.test(k)) return JSON.parse(localStorage.getItem(k));
      }
    });
    var u = s && (s.user || (s.currentSession && s.currentSession.user));
    if (u) {
      var m = u.user_metadata || {};
      [["customerName", m.full_name], ["customerPhone", m.phone], ["customerEmail", u.email]].forEach(function (p) {
        var el = document.getElementById(p[0]); if (el && !el.value && p[1]) el.value = p[1];
      });
    }
  }
})();
