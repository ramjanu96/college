(function () {
  var STORAGE_KEY = "slNavLoaderPage";

  function armNavLoader(label) {
    try {
      sessionStorage.setItem(STORAGE_KEY, label);
    } catch (e) {}
  }

  var loader = document.getElementById("site-loader");
  if (loader) {
    var pending = null;
    try {
      pending = sessionStorage.getItem(STORAGE_KEY);
    } catch (e) {}
    var nameEl = document.getElementById("site-loader-page-name");
    var hintEl = loader.querySelector(".site-loader__hint");
    if (pending && nameEl) {
      nameEl.textContent = pending;
      nameEl.removeAttribute("hidden");
      if (hintEl) hintEl.textContent = "Loading " + pending + "…";
    }
    if (pending) {
      try {
        sessionStorage.removeItem(STORAGE_KEY);
      } catch (e2) {}
    }

    function hideLoader() {
      loader.classList.add("site-loader--done");
      loader.setAttribute("aria-busy", "false");
      loader.setAttribute("aria-hidden", "true");
      setTimeout(function () {
        if (loader.parentNode) loader.remove();
      }, 550);
    }
    window.addEventListener("load", function () {
      setTimeout(hideLoader, 450);
    });

    loader.querySelectorAll("a[href]").forEach(function (link) {
      var href = (link.getAttribute("href") || "").trim();
      if (!/\.html?$/i.test(href)) return;
      link.addEventListener("click", function () {
        armNavLoader(link.textContent.trim());
      });
    });
  }

  var nav = document.querySelector(".site-nav");
  if (nav) {
    nav.querySelectorAll("a[href]").forEach(function (link) {
      var href = (link.getAttribute("href") || "").trim();
      if (!href || /^(https?:|mailto:|#|tel:)/i.test(href)) return;
      if (!/\.html?$/i.test(href)) return;
      link.addEventListener("click", function () {
        armNavLoader(link.textContent.trim());
        var t = document.querySelector(".nav-toggle");
        if (t && window.matchMedia("(max-width: 900px)").matches) {
          nav.classList.remove("is-open");
          t.setAttribute("aria-expanded", "false");
        }
      });
    });
  }

  var brandHome = document.querySelector('.brand[href="index.html"]');
  if (brandHome) {
    brandHome.addEventListener("click", function () {
      armNavLoader("Home");
    });
  }

  var toggle = document.querySelector(".nav-toggle");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  /* Gallery lightbox */
  var lightbox = document.getElementById("gallery-lightbox");
  var lbImg = lightbox && lightbox.querySelector(".gallery-lightbox__img");
  var lbCap = lightbox && lightbox.querySelector(".gallery-lightbox__caption");
  var lbClose = lightbox && lightbox.querySelector(".gallery-lightbox__close");
  var lbBackdrop = lightbox && lightbox.querySelector(".gallery-lightbox__backdrop");
  var galleryGrid = document.querySelector(".gallery-grid--lightbox");
  var galleryItems = [];
  var currentGalleryIndex = -1;

  function toLargeImageUrl(url) {
    if (!url) return url;
    return url.replace(/w=\d+/gi, "w=1600").replace(/q=\d+/gi, "q=85");
  }

  function showGalleryIndex(nextIndex) {
    if (!lightbox || !lbImg) return;
    if (!galleryItems.length) return;
    var len = galleryItems.length;
    currentGalleryIndex = ((nextIndex % len) + len) % len;
    var item = galleryItems[currentGalleryIndex];
    lbImg.src = toLargeImageUrl(item.src);
    lbImg.alt = item.alt || "";
    if (lbCap) {
      lbCap.textContent = item.caption || "";
      if (!item.caption) lbCap.setAttribute("hidden", "");
      else lbCap.removeAttribute("hidden");
    }
  }

  function closeLightbox() {
    if (!lightbox || !lbImg) return;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("hidden", "");
    lbImg.removeAttribute("src");
    document.body.style.overflow = "";
    currentGalleryIndex = -1;
  }

  function openLightbox(img, caption) {
    if (!lightbox || !lbImg) return;
    var src = img && img.src ? img.src : "";
    var alt = img && img.alt ? img.alt : "";
    if (galleryItems.length && src) {
      var matchIndex = -1;
      for (var i = 0; i < galleryItems.length; i++) {
        if (galleryItems[i].src === src) {
          matchIndex = i;
          break;
        }
      }
      if (matchIndex >= 0) {
        showGalleryIndex(matchIndex);
      } else {
        lbImg.src = toLargeImageUrl(src);
        lbImg.alt = alt;
        if (lbCap) {
          lbCap.textContent = caption || "";
          if (!caption) lbCap.setAttribute("hidden", "");
          else lbCap.removeAttribute("hidden");
        }
      }
    } else {
      lbImg.src = toLargeImageUrl(src);
      lbImg.alt = alt;
      if (lbCap) {
        lbCap.textContent = caption || "";
        if (!caption) lbCap.setAttribute("hidden", "");
        else lbCap.removeAttribute("hidden");
      }
    }
    lightbox.removeAttribute("hidden");
    requestAnimationFrame(function () {
      lightbox.classList.add("is-open");
    });
    document.body.style.overflow = "hidden";
    if (lbClose) lbClose.focus();
  }

  if (lightbox && galleryGrid && lbImg) {
    var figures = galleryGrid.querySelectorAll("figure");
    galleryItems = [];

    figures.forEach(function (fig) {
      var img = fig.querySelector("img");
      if (!img) return;
      fig.setAttribute("tabindex", "0");
      fig.setAttribute("role", "button");
      var capEl = fig.querySelector("figcaption");
      var caption = capEl ? capEl.textContent.trim() : "";
      galleryItems.push({
        src: img.src,
        alt: img.alt || "",
        caption: caption || ""
      });
      fig.setAttribute(
        "aria-label",
        caption ? "View larger: " + caption : "View larger image"
      );

      function activate(e) {
        if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
        if (e.type === "keydown") e.preventDefault();
        openLightbox(img, caption);
      }

      fig.addEventListener("click", function (e) {
        if (e.target === fig || e.target === img) activate(e);
      });
      fig.addEventListener("keydown", activate);
    });

    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lbBackdrop) lbBackdrop.addEventListener("click", closeLightbox);
    lbImg.addEventListener("click", function () {
      if (!lightbox.classList.contains("is-open")) return;
      if (currentGalleryIndex < 0) return;
      showGalleryIndex(currentGalleryIndex + 1);
    });
    document.addEventListener("keydown", function (e) {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") showGalleryIndex(currentGalleryIndex + 1);
      if (e.key === "ArrowLeft") showGalleryIndex(currentGalleryIndex - 1);
    });
  }
})();
