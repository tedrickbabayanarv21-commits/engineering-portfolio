/* ==========================================================================
   Tedrick Babayanarv: Engineering Portfolio
   main.js: site behaviour. Content is edited in site-data.js and the
   HTML pages; this file normally does not need to change.
   ========================================================================== */
(function () {
  "use strict";

  var doc = document;
  var body = doc.body;
  var ROOT = body.getAttribute("data-root") || "";
  var SITE = window.SITE || {};
  var ENTRIES = (window.ENTRIES || []).filter(function (e) { return e.published; });
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isHttp = location.protocol.indexOf("http") === 0;

  // Add ?placeholders to a URL to show hidden image/document slots.
  var SHOW_PH = !!SITE.showPlaceholders || /[?&]placeholders\b/.test(location.search);
  if (SHOW_PH) doc.documentElement.classList.add("show-placeholders");

  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function esc(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function isExternal(url) { return /^https?:\/\//i.test(url); }
  function href(url) { return isExternal(url) ? url : ROOT + url; }

  /* ----------------------------------------------------------------------
     Header: border on scroll, mobile menu
     ---------------------------------------------------------------------- */
  function initHeader() {
    var header = $("[data-header]");
    if (header) {
      var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    var nav = $(".nav");
    var toggle = $("[data-nav-toggle]");
    if (!nav || !toggle) return;

    function setOpen(open) {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "Close" : "Menu";
      body.classList.toggle("is-locked", open);
    }
    toggle.addEventListener("click", function () { setOpen(!nav.classList.contains("is-open")); });
    $$(".nav__list a").forEach(function (a) { a.addEventListener("click", function () { setOpen(false); }); });
    doc.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) { setOpen(false); toggle.focus(); }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 760 && nav.classList.contains("is-open")) setOpen(false);
    });
  }

  /* ----------------------------------------------------------------------
     Site data binding: email, LinkedIn, other links, year
     ---------------------------------------------------------------------- */
  function initSiteData() {
    $$("[data-site]").forEach(function (el) {
      var key = el.getAttribute("data-site");
      var display = el.getAttribute("data-display"); // "url" shows a tidy URL
      var value = SITE[key];
      var text = $("[data-site-text]", el) || el;
      if (!value) {
        text.classList.add("ph-inline");
        return; // keep the fallback text written in the HTML
      }
      if (key === "email") {
        el.setAttribute("href", "mailto:" + value);
        if (display !== "keep") text.textContent = value;
      } else {
        el.setAttribute("href", value);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener");
        if (display === "url") text.textContent = value.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
      }
      text.classList.remove("ph-inline");
    });

    // Other professional links (contact page)
    $$("[data-site-links]").forEach(function (list) {
      var links = (SITE.links || []).filter(function (l) { return l.url; });
      if (!links.length) return;
      list.innerHTML = links.map(function (l) {
        return '<li><a class="contact-row" href="' + esc(l.url) + '" target="_blank" rel="noopener">' +
          '<span class="label">' + esc(l.label) + '</span>' +
          '<span class="contact-row__value">' + esc(l.url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")) + '</span>' +
          '<span class="arrow" aria-hidden="true">↗</span></a></li>';
      }).join("");
    });

    $$("[data-year]").forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
  }

  /* ----------------------------------------------------------------------
     Entry lists (Home + Projects pages)
     ---------------------------------------------------------------------- */
  function entryTemplate(e) {
    var summary = e.summary
      ? '<p class="entry__summary">' + esc(e.summary) + '</p>'
      : '<p class="entry__summary ph ph--compact">One-sentence summary of this entry (edit in assets/js/site-data.js).</p>';
    return (
      '<a class="entry reveal" href="' + esc(href(e.url)) + '">' +
        '<span class="entry__num">' + esc(e.number) + '</span>' +
        '<div class="entry__media"><div class="media' + (e.coverContain ? " media--contain" : "") + '" data-label="' + esc(e.title) + ': cover image"' +
          (e.coverFallback ? ' data-fallback="' + esc(e.coverFallback) + '"' : "") + ">" +
          '<img src="' + esc(href(e.cover)) + '" alt="' + esc(e.coverAlt || "") + '" loading="lazy" decoding="async"></div></div>' +
        '<div class="entry__body">' +
          '<span class="label entry__type">' + esc(e.type) + '</span>' +
          '<h3 class="entry__title">' + esc(e.title) + '</h3>' +
          '<p class="entry__meta"><span>' + esc(e.context) + '</span><span>' + esc(e.year) + '</span></p>' +
          summary +
          (e.facts && e.facts.length
            ? '<ul class="entry__facts">' + e.facts.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul>"
            : "") +
          '<span class="link-arrow entry__cta">View entry <span class="arrow" aria-hidden="true">→</span></span>' +
        '</div>' +
      '</a>'
    );
  }

  function initEntries() {
    $$("[data-entries]").forEach(function (el) {
      var limit = parseInt(el.getAttribute("data-limit") || "0", 10);
      var list = limit ? ENTRIES.slice(0, limit) : ENTRIES;
      el.innerHTML = list.map(entryTemplate).join("");
    });
    $$("[data-entries-count]").forEach(function (el) {
      var n = ENTRIES.length;
      el.textContent = (n < 10 ? "0" + n : n) + (n === 1 ? " Entry" : " Entries");
    });
  }

  /* ----------------------------------------------------------------------
     Previous / next navigation on project pages
     ---------------------------------------------------------------------- */
  function initEntryNav() {
    var nav = $("[data-entry-nav]");
    var id = body.getAttribute("data-entry");
    if (!nav || !id) return;
    var i = ENTRIES.findIndex(function (e) { return e.id === id; });
    var prev = i > 0 ? ENTRIES[i - 1] : null;
    var next = i >= 0 && i < ENTRIES.length - 1 ? ENTRIES[i + 1] : null;

    function link(e, cls, label) {
      return '<a class="' + cls + '" href="' + esc(href(e.url)) + '">' +
        '<span class="label">' + label + ' · ' + esc(e.number) + '</span>' +
        '<span class="entry-nav__title">' + esc(e.title) + '</span></a>';
    }
    nav.innerHTML =
      '<div class="container entry-nav__inner">' +
        (prev ? link(prev, "entry-nav__prev", "← Previous") : "<span></span>") +
        '<a class="entry-nav__all" href="' + ROOT + 'projects.html"><span class="label">All entries</span></a>' +
        (next ? link(next, "entry-nav__next", "Next →") : "<span></span>") +
      "</div>";
  }

  /* ----------------------------------------------------------------------
     Media frames: mark loaded and missing images
     ---------------------------------------------------------------------- */
  function initMedia(ctx) {
    $$(".media", ctx).forEach(function (frame) {
      var img = $("img", frame);
      if (!img || frame.getAttribute("data-media-init")) return;
      frame.setAttribute("data-media-init", "1");

      function loaded() {
        frame.classList.remove("is-missing");
        frame.classList.add("is-loaded");
        makeZoomable(frame, img);
      }
      function missing() {
        frame.classList.add("is-missing");
        if (frame.hasAttribute("data-fallback") && !SHOW_PH) frame.classList.add("media--quiet");
        if (!frame.getAttribute("data-label")) frame.setAttribute("data-label", img.getAttribute("alt") || "");
        frame.setAttribute("title", "Add image: " + img.getAttribute("src"));
      }
      if (img.complete) {
        if (img.naturalWidth > 0) loaded(); else missing();
      } else {
        img.addEventListener("load", loaded, { once: true });
        img.addEventListener("error", missing, { once: true });
      }
    });
  }

  /* ----------------------------------------------------------------------
     Lightbox for figures and galleries
     ---------------------------------------------------------------------- */
  var lightbox = null;
  var lbState = { items: [], index: 0, opener: null };

  function makeZoomable(frame, img) {
    if (frame.closest("a") || frame.hasAttribute("data-no-zoom")) return;
    frame.setAttribute("data-zoom", "");
    frame.setAttribute("tabindex", "0");
    frame.setAttribute("role", "button");
    frame.setAttribute("aria-label", "Expand image" + (img.alt ? ": " + img.alt : ""));
    if (!$(".zoom-hint", frame)) {
      var hint = doc.createElement("span");
      hint.className = "zoom-hint";
      hint.setAttribute("aria-hidden", "true");
      hint.textContent = "Expand";
      frame.appendChild(hint);
    }
    frame.addEventListener("click", function () { openLightbox(frame); });
    frame.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(frame); }
    });
  }

  function buildLightbox() {
    lightbox = doc.createElement("div");
    lightbox.className = "lightbox";
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", "Image viewer");
    lightbox.innerHTML =
      '<div class="lightbox__bar">' +
        '<span class="lightbox__count" aria-live="polite"></span>' +
        '<div class="lightbox__controls">' +
          '<button type="button" data-lb="actual">Actual size</button>' +
          '<button type="button" data-lb="prev">Prev</button>' +
          '<button type="button" data-lb="next">Next</button>' +
          '<button type="button" data-lb="close">Close</button>' +
        "</div>" +
      "</div>" +
      '<div class="lightbox__stage"><img alt=""></div>' +
      '<p class="lightbox__caption"></p>';
    body.appendChild(lightbox);

    var stage = $(".lightbox__stage", lightbox);
    lightbox.addEventListener("click", function (e) {
      var action = e.target.getAttribute && e.target.getAttribute("data-lb");
      if (action === "close") closeLightbox();
      else if (action === "prev") stepLightbox(-1);
      else if (action === "next") stepLightbox(1);
      else if (action === "actual") toggleActual();
      else if (e.target === stage) closeLightbox();
      else if (e.target.tagName === "IMG") toggleActual();
    });
    doc.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") stepLightbox(-1);
      else if (e.key === "ArrowRight") stepLightbox(1);
      else if (e.key === "Tab") trapFocus(e);
    });

    // Swipe on touch devices
    var x0 = null;
    stage.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    stage.addEventListener("touchend", function (e) {
      if (x0 === null || stage.classList.contains("is-actual")) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) stepLightbox(dx < 0 ? 1 : -1);
      x0 = null;
    });
  }

  function trapFocus(e) {
    var f = $$("button:not([hidden])", lightbox);
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function groupFor(frame) {
    var scope = frame.closest("[data-gallery]") || doc;
    return $$(".media[data-zoom]", scope).filter(function (f) {
      return scope !== doc || !f.closest("[data-gallery]");
    });
  }

  function openLightbox(frame) {
    if (!lightbox) buildLightbox();
    lbState.items = groupFor(frame);
    lbState.index = Math.max(0, lbState.items.indexOf(frame));
    lbState.opener = frame;
    var multiple = lbState.items.length > 1;
    $('[data-lb="prev"]', lightbox).hidden = !multiple;
    $('[data-lb="next"]', lightbox).hidden = !multiple;
    showLightboxItem();
    lightbox.classList.add("is-open");
    body.classList.add("is-locked");
    $('[data-lb="close"]', lightbox).focus();
  }

  function showLightboxItem() {
    var frame = lbState.items[lbState.index];
    var src = $("img", frame);
    var stage = $(".lightbox__stage", lightbox);
    var img = $("img", stage);
    stage.classList.remove("is-actual");
    $('[data-lb="actual"]', lightbox).textContent = "Actual size";
    img.classList.remove("is-ready");
    img.onload = function () { img.classList.add("is-ready"); };
    img.src = src.getAttribute("data-full") || src.currentSrc || src.src;
    img.alt = src.alt || "";
    if (img.complete) img.classList.add("is-ready");

    var fig = frame.closest("figure");
    var cap = fig ? $("figcaption", fig) : null;
    var figs = fig ? $$("figure.fig:not(.fig--plain)", fig.closest(".figures, .project-content") || doc).filter(function (f) { return f.offsetParent !== null; }) : [];
    var num = fig && figs.indexOf(fig) >= 0 ? "Fig. " + String(figs.indexOf(fig) + 1).padStart(2, "0") + "  ·  " : "";
    $(".lightbox__caption", lightbox).textContent = cap ? num + cap.textContent.trim() : (img.alt || "");
    $(".lightbox__count", lightbox).textContent =
      String(lbState.index + 1).padStart(2, "0") + " / " + String(lbState.items.length).padStart(2, "0");
  }

  function stepLightbox(d) {
    var n = lbState.items.length;
    if (n < 2) return;
    lbState.index = (lbState.index + d + n) % n;
    showLightboxItem();
  }

  function toggleActual() {
    var stage = $(".lightbox__stage", lightbox);
    var on = stage.classList.toggle("is-actual");
    $('[data-lb="actual"]', lightbox).textContent = on ? "Fit to screen" : "Actual size";
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    body.classList.remove("is-locked");
    if (lbState.opener) lbState.opener.focus();
  }

  /* ----------------------------------------------------------------------
     Table of contents + scroll spy (project pages)
     ---------------------------------------------------------------------- */
  function initToc() {
    var toc = $("[data-toc]");
    var sections = $$(".project-content .doc-section[id]");
    if (!toc || !sections.length) return;

    toc.innerHTML = sections.map(function (s, i) {
      var h = $("h2", s);
      var n = String(i + 1).padStart(2, "0");
      return '<li><a href="#' + s.id + '"><span>' + n + "</span>" + esc(h ? h.textContent : s.id) + "</a></li>";
    }).join("");

    var details = toc.closest("details");
    if (details) {
      var mq = window.matchMedia("(min-width: 1101px)");
      var sync = function () { details.open = mq.matches; };
      sync();
      if (mq.addEventListener) mq.addEventListener("change", sync);
      // On desktop the contents list is always shown
      $("summary", details).addEventListener("click", function (e) { if (mq.matches) e.preventDefault(); });
    }

    var links = $$("a", toc);
    if (!("IntersectionObserver" in window)) return;
    var current = null;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) current = en.target.id;
      });
      links.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("href") === "#" + current); });
    }, { rootMargin: "-25% 0px -65% 0px" });
    sections.forEach(function (s) { io.observe(s); });
  }

  /* ----------------------------------------------------------------------
     Supporting documents: inline PDF viewer + "pending upload" state
     ---------------------------------------------------------------------- */
  function initDocs() {
    $$(".doc[data-src]").forEach(function (item, i) {
      var src = item.getAttribute("data-src");
      var title = ($(".doc__title", item) || {}).textContent || "Document";
      var viewBtn = $("[data-doc-view]", item);
      var dl = $("[data-doc-download]", item);
      var open = $("[data-doc-open]", item);
      var viewer = $(".doc__viewer", item);
      if (dl) dl.setAttribute("href", src);
      if (open) open.setAttribute("href", src);

      if (viewBtn && viewer) {
        var vid = "doc-viewer-" + i;
        viewer.id = vid;
        viewBtn.setAttribute("aria-controls", vid);
        viewBtn.setAttribute("aria-expanded", "false");
        viewBtn.addEventListener("click", function () {
          var expanded = viewBtn.getAttribute("aria-expanded") === "true";
          if (!expanded && !viewer.firstChild) {
            viewer.innerHTML =
              '<iframe src="' + esc(src) + '#view=FitH" title="' + esc(title) + '" loading="lazy"></iframe>' +
              '<p>If the document does not display on your device, use <a href="' + esc(src) +
              '" target="_blank" rel="noopener">Open</a> or Download.</p>';
          }
          viewer.hidden = expanded;
          viewBtn.setAttribute("aria-expanded", String(!expanded));
          viewBtn.textContent = expanded ? "View" : "Hide";
        });
      }

      // Mark documents that have not been uploaded yet (works once hosted).
      // Documents marked data-optional are hidden until the file exists.
      if (isHttp && window.fetch) {
        fetch(src, { method: "HEAD", cache: "no-store" }).then(function (r) {
          item.classList.add(r.ok ? "is-available" : "is-missing");
        }).catch(function () { item.classList.add("is-missing"); }).then(updateDocLists);
      } else {
        item.classList.add("is-available"); // cannot check when opened as a local file
      }
    });
    updateDocLists();
  }

  function updateDocLists() {
    $$("[data-docs-empty]").forEach(function (note) {
      var list = note.previousElementSibling;
      if (!list) return;
      var items = $$(".doc", list);
      var pending = items.some(function (d) { return !d.classList.contains("is-available") && !d.classList.contains("is-missing"); });
      var visible = items.some(function (d) { return d.classList.contains("is-available"); });
      note.classList.toggle("is-shown", !pending && !visible && !SHOW_PH);
    });
  }

  /* ----------------------------------------------------------------------
     Optional media: hidden until the image file exists
     ---------------------------------------------------------------------- */
  function probeImage(url, done) {
    if (isHttp && window.fetch) {
      fetch(url, { method: "HEAD", cache: "no-store" })
        .then(function (r) { done(r.ok); })
        .catch(function () { done(false); });
    } else {
      var im = new Image();
      im.onload = function () { done(true); };
      im.onerror = function () { done(false); };
      im.src = url;
    }
  }

  function initOptional() {
    var items = $$("[data-optional]").filter(function (el) { return !el.classList.contains("doc"); });
    var remaining = items.length;
    function settle() {
      if (--remaining > 0) return;
      $$("[data-optional-group]").forEach(function (g) {
        if ($("[data-optional].is-available", g)) g.classList.add("is-available");
      });
    }
    if (!items.length) { settle(); return; }
    items.forEach(function (el) {
      var img = $("img", el);
      if (!img) { el.classList.add("is-available"); settle(); return; }
      probeImage(img.src, function (ok) {
        if (ok) el.classList.add("is-available");
        settle();
      });
    });
  }

  /* ----------------------------------------------------------------------
     Resume page
     ---------------------------------------------------------------------- */
  function initResume() {
    var el = $("[data-resume]");
    var r = SITE.resume || {};
    if (!el || !r.available || !r.file) return;
    var src = ROOT + r.file;
    el.innerHTML =
      '<div class="section-head__row" style="margin-bottom:1.5rem">' +
        '<span class="label">' + (r.updated ? "Updated " + esc(r.updated) : "Resume · PDF") + "</span>" +
        '<div class="actions">' +
          '<a class="btn" href="' + esc(src) + '" target="_blank" rel="noopener">Open <span class="arrow" aria-hidden="true">↗</span></a>' +
          '<a class="btn btn--solid" href="' + esc(src) + '" download>Download PDF <span class="arrow" aria-hidden="true">↓</span></a>' +
        "</div>" +
      "</div>" +
      '<div class="resume-frame"><iframe src="' + esc(src) + '#view=FitH" title="Resume: Tedrick Babayanarv"></iframe></div>';
  }

  /* ----------------------------------------------------------------------
     Scroll reveal
     ---------------------------------------------------------------------- */
  function initReveal() {
    var items = $$(".reveal");
    // Content is only hidden for the fade-in once this script is running.
    doc.documentElement.classList.add("reveal-ready");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------------------------------------------------------------------- */
  // Each step runs independently, so a failure in one never blanks the page.
  [initHeader, initSiteData, initEntries, initEntryNav, function () { initMedia(doc); },
   initOptional, initToc, initDocs, initResume, initReveal].forEach(function (fn) {
    try { fn(); } catch (err) { if (window.console) console.error(err); }
  });
})();
