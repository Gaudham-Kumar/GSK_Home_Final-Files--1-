(function () {
  const toggleBtn = document.querySelector(".mobile-menu-toggle");
  const closeBtn = document.getElementById("mobileMenuClose");
  const drawer = document.getElementById("mobileNavDrawer");
  const backdrop = document.getElementById("mobileNavBackdrop");
  const drawerLinks = drawer ? drawer.querySelectorAll("a[href^='#']") : [];
  const desktopNavLinks = document.querySelectorAll(".main-nav a[href^='#']");
  const allNavItems = document.querySelectorAll(".main-nav .nav-item");
  const mobileNavItems = document.querySelectorAll(".mobile-nav-item");

  // This page is "Projects"; the footer is "Contact Us"
  const pageHref = "project.html";
  const footer = document.getElementById("contact");

  let scrollLockHref = null;
  let scrollLockTimer = null;

  function setActiveNavByHref(targetHref) {
    if (!targetHref) return;

    allNavItems.forEach((item) => {
      const link = item.querySelector("a[href]");
      item.classList.toggle("is-active", link && link.getAttribute("href") === targetHref);
    });

    mobileNavItems.forEach((item) => {
      const link = item.querySelector("a[href]");
      item.classList.toggle("is-active", link && link.getAttribute("href") === targetHref);
    });
  }

  function lockActiveDuringScroll(targetHref) {
    if (!targetHref || !targetHref.startsWith("#")) return;
    setActiveNavByHref(targetHref);
    scrollLockHref = targetHref;

    if (scrollLockTimer !== null) {
      window.clearTimeout(scrollLockTimer);
    }

    scrollLockTimer = window.setTimeout(() => {
      scrollLockHref = null;
      scrollLockTimer = null;
      syncActiveNavWithScroll();
    }, 850);
  }

  function syncActiveNavWithScroll() {
    if (scrollLockHref) {
      setActiveNavByHref(scrollLockHref);
      return;
    }

    const header = document.querySelector(".hero-header");
    const headerOffset = header ? header.getBoundingClientRect().height + 24 : 110;
    const marker = Math.min(220, Math.max(110, headerOffset));

    const nearBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;

    // Contact Us becomes active only after the visitor scrolls to the footer
    const atFooter =
      footer && window.scrollY > 40 &&
      (nearBottom || footer.getBoundingClientRect().top <= marker);

    setActiveNavByHref(atFooter ? "#contact" : pageHref);
  }

  desktopNavLinks.forEach((link) => {
    link.addEventListener("click", () => {
      lockActiveDuringScroll(link.getAttribute("href"));
    });
  });

  window.addEventListener("scroll", syncActiveNavWithScroll, { passive: true });
  window.addEventListener("resize", syncActiveNavWithScroll, { passive: true });
  window.addEventListener("load", syncActiveNavWithScroll, { passive: true });

  if (!toggleBtn || !drawer || !backdrop) {
    syncActiveNavWithScroll();
    return;
  }

  function openMenu() {
    drawer.classList.add("is-open");
    backdrop.classList.add("is-open");
    toggleBtn.classList.add("is-open");
    backdrop.hidden = false;
    drawer.setAttribute("aria-hidden", "false");
    toggleBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }

  function closeMenu() {
    drawer.classList.remove("is-open");
    backdrop.classList.remove("is-open");
    toggleBtn.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    toggleBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    window.setTimeout(() => {
      if (!drawer.classList.contains("is-open")) {
        backdrop.hidden = true;
      }
    }, 280);
  }

  toggleBtn.addEventListener("click", () => {
    const isOpen = drawer.classList.contains("is-open");
    if (isOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", closeMenu);
  }

  backdrop.addEventListener("click", closeMenu);

  drawerLinks.forEach((link) => {
    link.addEventListener("click", () => {
      lockActiveDuringScroll(link.getAttribute("href"));
      closeMenu();
    });
  });

  // Close the mobile menu when leaving for another page
  drawer.querySelectorAll("a[href*='.html']").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && drawer.classList.contains("is-open")) {
      closeMenu();
      toggleBtn.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth >= 1200 && drawer.classList.contains("is-open")) {
      closeMenu();
    }
  });

  syncActiveNavWithScroll();
})();

/* =========================================
   SCROLL TO TOP — HERO-BASED VISIBILITY
========================================= */

const scrollTopBtn = document.getElementById("scrollTopBtn");
const homeSection = document.getElementById("home");

function updateScrollTopVisibility() {
  if (!scrollTopBtn) return;

  if (!homeSection) {
    scrollTopBtn.classList.toggle("is-hidden", window.scrollY <= 100);
    return;
  }

  const homeRect = homeSection.getBoundingClientRect();
  const isPastHero = homeRect.bottom <= 0;

  scrollTopBtn.classList.toggle("is-hidden", !isPastHero);
}

if (scrollTopBtn) {
  scrollTopBtn.addEventListener("click", () => {
    if (homeSection) {
      homeSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    } else {
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    }
  });

  window.addEventListener("scroll", updateScrollTopVisibility, { passive: true });
  window.addEventListener("resize", updateScrollTopVisibility, { passive: true });
  updateScrollTopVisibility();
}

/* =====================================================
   CONTACT FORM POPUP & CONFIRMATION MESSAGE POPUP
===================================================== */

(() => {
  const formBackdrop = document.getElementById("contactFormBackdrop");
  const formDialog = document.getElementById("contactFormDialog");
  const formCloseBtn = document.getElementById("contactFormClose");
  const contactForm = document.getElementById("gskContactForm");

  const nameInput = document.getElementById("contactName");
  const numberInput = document.getElementById("contactNumber");
  const emailInput = document.getElementById("contactEmail");
  const dateInput = document.getElementById("contactDate");

  const errorName = document.getElementById("errorName");
  const errorNumber = document.getElementById("errorNumber");
  const errorEmail = document.getElementById("errorEmail");
  const errorDate = document.getElementById("errorDate");

  const messageBackdrop = document.getElementById("contactMessageBackdrop");
  const messageDialog = document.getElementById("contactMessageDialog");
  const messageCloseBtn = document.getElementById("contactMessageClose");
  const messageOkBtn = document.getElementById("contactMessageOkBtn");
  const messageTitle = document.getElementById("contactMessageTitle");
  const messageText = document.getElementById("contactMessageText");

  if (!formBackdrop || !formDialog || !contactForm) return;

  function clearErrors() {
    [
      [nameInput, errorName],
      [numberInput, errorNumber],
      [emailInput, errorEmail],
      [dateInput, errorDate]
    ].forEach(([input, errorEl]) => {
      if (input) input.classList.remove("is-invalid");
      if (errorEl) errorEl.textContent = "";
    });
  }

  function setFieldError(input, errorEl, message) {
    if (input) input.classList.add("is-invalid");
    if (errorEl) errorEl.textContent = message;
  }

  function openFormPopup() {
    clearErrors();
    formBackdrop.classList.add("is-open");
    formBackdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (nameInput) {
      window.setTimeout(() => nameInput.focus(), 60);
    }
  }

  function closeFormPopup() {
    formBackdrop.classList.remove("is-open");
    formBackdrop.setAttribute("aria-hidden", "true");
    if (!messageBackdrop || !messageBackdrop.classList.contains("is-open")) {
      document.body.style.overflow = "";
    }
  }

  function openMessagePopup(submittedName, submittedDate) {
    if (messageTitle) {
      messageTitle.textContent = "Thank You!";
    }
    if (messageText) {
      messageText.textContent =
        `Thank you, ${submittedName}. Your inquiry for ${submittedDate} has been submitted successfully.`;
    }
    if (messageBackdrop) {
      messageBackdrop.classList.add("is-open");
      messageBackdrop.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    }
  }

  function closeMessagePopup() {
    if (!messageBackdrop) return;
    messageBackdrop.classList.remove("is-open");
    messageBackdrop.setAttribute("aria-hidden", "true");
    if (!formBackdrop.classList.contains("is-open")) {
      document.body.style.overflow = "";
    }
  }

  const triggerSelectors = [
    ".main-nav a[href='#contact']",
    "#mobileNavDrawer a[href='#contact']",
    ".site-footer a[href='#contact']",
    ".site-footer a[href^='mailto:']"
  ];

  document.querySelectorAll(triggerSelectors.join(", ")).forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      openFormPopup();
    });
  });

  if (formCloseBtn) {
    formCloseBtn.addEventListener("click", closeFormPopup);
  }

  if (messageCloseBtn) {
    messageCloseBtn.addEventListener("click", closeMessagePopup);
  }

  if (messageOkBtn) {
    messageOkBtn.addEventListener("click", closeMessagePopup);
  }

  if (messageBackdrop && messageDialog) {
    messageBackdrop.addEventListener("click", (event) => {
      if (!messageDialog.contains(event.target)) {
        closeMessagePopup();
      }
    });
  }

  function validateForm() {
    clearErrors();
    let isValid = true;
    let firstInvalid = null;

    const nameVal = nameInput ? nameInput.value.trim() : "";
    const numberVal = numberInput ? numberInput.value.trim() : "";
    const emailVal = emailInput ? emailInput.value.trim() : "";
    const dateVal = dateInput ? dateInput.value.trim() : "";

    if (!nameVal) {
      setFieldError(nameInput, errorName, "Please fill in your name.");
      isValid = false;
      if (!firstInvalid) firstInvalid = nameInput;
    } else if (!/^[A-Za-z][A-Za-z\s.'-]{1,79}$/.test(nameVal)) {
      setFieldError(
        nameInput,
        errorName,
        "Name must be at least 2 characters and contain only letters and spaces."
      );
      isValid = false;
      if (!firstInvalid) firstInvalid = nameInput;
    }

    const digitsOnly = numberVal.replace(/\D/g, "");
    if (!numberVal) {
      setFieldError(numberInput, errorNumber, "Please fill in your phone number.");
      isValid = false;
      if (!firstInvalid) firstInvalid = numberInput;
    } else if (!/^[+]?[0-9\s\-()]{7,20}$/.test(numberVal) || digitsOnly.length < 7 || digitsOnly.length > 15) {
      setFieldError(
        numberInput,
        errorNumber,
        "Enter a valid phone number containing 7 to 15 digits."
      );
      isValid = false;
      if (!firstInvalid) firstInvalid = numberInput;
    }

    if (!emailVal) {
      setFieldError(emailInput, errorEmail, "Please fill in your email address.");
      isValid = false;
      if (!firstInvalid) firstInvalid = emailInput;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailVal)) {
      setFieldError(
        emailInput,
        errorEmail,
        "Enter a valid email address (e.g. name@example.com)."
      );
      isValid = false;
      if (!firstInvalid) firstInvalid = emailInput;
    }

    if (!dateVal) {
      setFieldError(dateInput, errorDate, "Please select a date.");
      isValid = false;
      if (!firstInvalid) firstInvalid = dateInput;
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(dateVal) || Number.isNaN(Date.parse(dateVal))) {
      setFieldError(dateInput, errorDate, "Please choose a valid date.");
      isValid = false;
      if (!firstInvalid) firstInvalid = dateInput;
    }

    if (!isValid && firstInvalid) {
      firstInvalid.focus();
    }

    return { isValid, nameVal, dateVal };
  }

  [
    [nameInput, errorName],
    [numberInput, errorNumber],
    [emailInput, errorEmail],
    [dateInput, errorDate]
  ].forEach(([input, errorEl]) => {
    if (!input) return;
    input.addEventListener("input", () => {
      input.classList.remove("is-invalid");
      if (errorEl) errorEl.textContent = "";
    });
    input.addEventListener("change", () => {
      input.classList.remove("is-invalid");
      if (errorEl) errorEl.textContent = "";
    });
  });

  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const result = validateForm();
    if (!result.isValid) return;

    contactForm.reset();
    clearErrors();
    closeFormPopup();
    openMessagePopup(result.nameVal, result.dateVal);
  });
})();


/* =====================================================
   GSK SYNERGY — RESPONSIVE STICKY NAVBAR
   Keeps navbar aligned with its original container.
   Automatically updates dimensions on browser zoom
   and viewport resizing.
===================================================== */

(() => {

    const header = document.querySelector(".hero-header");

    if (!header) return;

    const heroContainer = header.closest(".hero-container");

    if (!heroContainer) return;

    const originalRect = header.getBoundingClientRect();

    const placeholder = document.createElement("div");

    placeholder.className = "hero-header-placeholder";

    placeholder.setAttribute("aria-hidden", "true");

    Object.assign(placeholder.style, {
        display: "block",
        width: "auto",
        height: `${originalRect.height}px`,
        flex: "0 0 auto",
        alignSelf: "stretch",
        visibility: "hidden",
        pointerEvents: "none"
    });

    header.parentNode.insertBefore(placeholder, header);

    document.body.appendChild(header);

    header.classList.add("is-fixed-navbar");

    function syncPlaceholderHeight() {

        const headerHeight = header.getBoundingClientRect().height;

        if (headerHeight > 0) {

            placeholder.style.height = `${headerHeight}px`;

        }

    }

    function updateStickyNavbar() {

        syncPlaceholderHeight();

        const originalPosition = placeholder.getBoundingClientRect();

        const isScrolled = window.scrollY > 40;

        header.style.left = `${originalPosition.left}px`;
        header.style.width = `${originalPosition.width}px`;
        header.style.top = isScrolled
            ? "0px"
            : `${originalPosition.top}px`;

        header.classList.toggle("is-scrolled", isScrolled);

    }

    let resizeFrame = null;

    function handleResize() {

        if (resizeFrame) {

            cancelAnimationFrame(resizeFrame);

        }

        resizeFrame = requestAnimationFrame(() => {

            updateStickyNavbar();

            resizeFrame = null;

        });

    }

    window.addEventListener("scroll", updateStickyNavbar, {
        passive: true
    });

    window.addEventListener("resize", handleResize, {
        passive: true
    });

    requestAnimationFrame(() => {

        updateStickyNavbar();

    });

    window.addEventListener("load", updateStickyNavbar);

})();


/* =====================================================
   PROJECT GALLERY: FILTERS, LOAD MORE & LIGHTBOX
===================================================== */
(() => {
  const galleryData = {
    marine: [
      {
        src: "Images/Marine Projects (1).jpg",
        title: "Offshore Marine Structural Inspection",
        caption: "Marine Projects — Offshore platform inspection and safety compliance"
      },
      {
        src: "Images/Marine Projects (2).jpg",
        title: "Heavy Marine Crane & Vessel Yard",
        caption: "Marine Projects — Heavy-lift marine vessel assembly and yard operations"
      },
      {
        src: "Images/Marine Projects (3).jpg",
        title: "Cable Tray & Deck Installation",
        caption: "Marine Projects — Marine deck cable routing and structural support"
      },
      {
        src: "Images/Marine Projects (4).jpg",
        title: "Topside Module Fabrication",
        caption: "Marine Projects — Offshore topside structural framing and alignment"
      },
      {
        src: "Images/Marine Projects (5).jpg",
        title: "Marine Piping & Commissioning",
        caption: "Marine Projects — On-site marine piping and commissioning team"
      },
      {
        src: "Images/Marine Projects (6).jpg",
        title: "Port Yard Steelwork & Scaffolding",
        caption: "Marine Projects — Port yard structural steelwork and staging"
      },
      {
        src: "Images/Marine Projects (7).jpg",
        title: "Marine Equipment Hoisting",
        caption: "Marine Projects — Precision crane hoisting for marine enclosures"
      },
      {
        src: "Images/Marine Projects (8).jpg",
        title: "Site Supervision & Safety Check",
        caption: "Marine Projects — Marine site engineering and QA/QC verification"
      }
    ],
    solar: [
      {
        src: "Images/Banner.jpg",
        title: "Utility-Scale Solar Array",
        caption: "Solar Projects — High-capacity solar PV field layout and string wiring"
      },
      {
        src: "Images/Section (1).jpg",
        title: "Solar & Structural Engineering",
        caption: "Solar Projects — Structural inspection and site execution"
      },
      {
        src: "Images/Section (2).jpg",
        title: "Solar Power Plant Commissioning",
        caption: "Solar Projects — Testing, commissioning, and grid integration"
      }
    ],
    other: [
      {
        src: "Images/Section (2).jpg",
        title: "Industrial EPC & Infrastructure",
        caption: "Other Projects — End-to-end engineering, procurement, and construction"
      },
      {
        src: "Images/Section (1).jpg",
        title: "Technical Consultation & Design",
        caption: "Other Projects — System design, consultation, and operations support"
      }
    ]
  };

  const INITIAL_COUNT = 6;

  const gridEl = document.getElementById("galleryBentoGrid");
  const filterBtns = document.querySelectorAll(".gallery-filter-btn");
  const loadMoreBtn = document.getElementById("galleryLoadMoreBtn");
  const loadMoreLabel = loadMoreBtn ? loadMoreBtn.querySelector(".load-more-label") : null;

  const lightboxEl = document.getElementById("projectLightbox");
  const lightboxBackdrop = document.getElementById("lightboxBackdrop");
  const lightboxImage = document.getElementById("lightboxImage");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxPagination = document.getElementById("lightboxPagination");
  const lightboxCloseBtn = document.getElementById("lightboxCloseBtn");
  const lightboxPrevBtn = document.getElementById("lightboxPrevBtn");
  const lightboxNextBtn = document.getElementById("lightboxNextBtn");
  const lightboxZoomInBtn = document.getElementById("lightboxZoomInBtn");
  const lightboxZoomOutBtn = document.getElementById("lightboxZoomOutBtn");
  const lightboxZoomReadout = document.getElementById("lightboxZoomReadout");

  if (!gridEl || !filterBtns.length) return;

  let activeCategory = "marine";
  let visibleCount = INITIAL_COUNT;
  let lightboxIndex = 0;
  let zoomLevel = 1;

  function getActiveItems() {
    return galleryData[activeCategory] || [];
  }

  function updateLoadMoreButton() {
    if (!loadMoreBtn || !loadMoreLabel) return;
    const total = getActiveItems().length;
    if (visibleCount >= total) {
      loadMoreBtn.hidden = true;
      loadMoreBtn.disabled = true;
    } else {
      loadMoreBtn.hidden = false;
      loadMoreBtn.disabled = false;
      loadMoreLabel.textContent = "Load More >";
    }
  }

  function renderGallery() {
    const items = getActiveItems().slice(0, visibleCount);
    gridEl.innerHTML = "";

    items.forEach((item, index) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "gallery-card";
      card.setAttribute("data-slot", String(index));
      card.setAttribute("data-tooltip", item.title);
      card.setAttribute("aria-label", `${item.title} — Open in lightbox`);

      const media = document.createElement("span");
      media.className = "gallery-card-media";

      const img = document.createElement("img");
      img.src = item.src;
      img.alt = item.title;
      img.loading = "lazy";

      media.appendChild(img);
      card.appendChild(media);

      card.addEventListener("click", () => openLightbox(index));
      gridEl.appendChild(card);
    });

    updateLoadMoreButton();
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextCategory = btn.getAttribute("data-category");
      if (!nextCategory || nextCategory === activeCategory) return;

      activeCategory = nextCategory;
      visibleCount = INITIAL_COUNT;

      filterBtns.forEach((b) => {
        const isSelected = b === btn;
        b.classList.toggle("is-active", isSelected);
        b.setAttribute("aria-selected", String(isSelected));
      });

      renderGallery();
    });
  });

  if (loadMoreBtn) {
    loadMoreBtn.addEventListener("click", () => {
      if (loadMoreBtn.disabled || loadMoreBtn.classList.contains("is-loading")) return;
      loadMoreBtn.classList.add("is-loading");
      loadMoreBtn.disabled = true;

      window.setTimeout(() => {
        visibleCount = getActiveItems().length;
        loadMoreBtn.classList.remove("is-loading");
        renderGallery();
      }, 550);
    });
  }

  /* Lightbox Controls */
  function applyZoom() {
    if (!lightboxImage) return;
    lightboxImage.style.transform = `scale(${zoomLevel})`;
    if (lightboxZoomReadout) {
      lightboxZoomReadout.textContent = `${Math.round(zoomLevel * 100)}%`;
    }
  }

  function updateLightboxSlide() {
    const items = getActiveItems();
    if (!items.length || !lightboxImage) return;

    lightboxIndex = (lightboxIndex + items.length) % items.length;
    const current = items[lightboxIndex];

    zoomLevel = 1;
    applyZoom();

    lightboxImage.src = current.src;
    lightboxImage.alt = current.title;

    if (lightboxCaption) {
      lightboxCaption.textContent = `${current.title} — ${current.caption}`;
    }
    if (lightboxPagination) {
      lightboxPagination.textContent = `${lightboxIndex + 1} / ${items.length}`;
    }
  }

  function openLightbox(index) {
    if (!lightboxEl) return;
    lightboxIndex = index;
    updateLightboxSlide();
    lightboxEl.classList.add("is-open");
    lightboxEl.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    if (!lightboxEl) return;
    lightboxEl.classList.remove("is-open");
    lightboxEl.setAttribute("aria-hidden", "true");
    zoomLevel = 1;
    applyZoom();
    document.body.style.overflow = "";
  }

  if (lightboxCloseBtn) lightboxCloseBtn.addEventListener("click", closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener("click", closeLightbox);

  if (lightboxPrevBtn) {
    lightboxPrevBtn.addEventListener("click", () => {
      lightboxIndex -= 1;
      updateLightboxSlide();
    });
  }

  if (lightboxNextBtn) {
    lightboxNextBtn.addEventListener("click", () => {
      lightboxIndex += 1;
      updateLightboxSlide();
    });
  }

  if (lightboxZoomInBtn) {
    lightboxZoomInBtn.addEventListener("click", () => {
      zoomLevel = Math.min(3, Number((zoomLevel + 0.25).toFixed(2)));
      applyZoom();
    });
  }

  if (lightboxZoomOutBtn) {
    lightboxZoomOutBtn.addEventListener("click", () => {
      zoomLevel = Math.max(0.5, Number((zoomLevel - 0.25).toFixed(2)));
      applyZoom();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (!lightboxEl || !lightboxEl.classList.contains("is-open")) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") {
      lightboxIndex -= 1;
      updateLightboxSlide();
    }
    if (event.key === "ArrowRight") {
      lightboxIndex += 1;
      updateLightboxSlide();
    }
  });

  renderGallery();
})();