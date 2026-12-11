(function () {
  const toggleBtn = document.querySelector(".mobile-menu-toggle");
  const closeBtn = document.getElementById("mobileMenuClose");
  const drawer = document.getElementById("mobileNavDrawer");
  const backdrop = document.getElementById("mobileNavBackdrop");
  const drawerLinks = drawer ? drawer.querySelectorAll("a[href^='#']") : [];
  const desktopNavLinks = document.querySelectorAll(".main-nav a[href^='#']");
  const allNavItems = document.querySelectorAll(".main-nav .nav-item");
  const mobileNavItems = document.querySelectorAll(".mobile-nav-item");

  const sectionIds = ["#home", "#about", "#services", "#contact"];
  const trackedSections = sectionIds
    .map((id) => document.querySelector(id))
    .filter(Boolean);

  let currentActiveHref = "#home";
  let scrollLockHref = null;
  let scrollLockTimer = null;

  // Projects is a separate page, so it is active by page, not by scroll position
  const projectsHref = "projects.html";
  const isProjectsPage = /\/projects(\.html)?\/?$/.test(window.location.pathname);

  function setActiveNavByHref(targetHref) {
    if (!targetHref || (!targetHref.startsWith("#") && targetHref !== projectsHref)) return;
    currentActiveHref = targetHref;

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
    if (isProjectsPage) {
      setActiveNavByHref(projectsHref);
      return;
    }

    if (!trackedSections.length) return;
    if (scrollLockHref) {
      setActiveNavByHref(scrollLockHref);
      return;
    }

    const header = document.querySelector(".hero-header");
    const headerOffset = header ? header.getBoundingClientRect().height + 24 : 110;
    const scrollMarker = window.scrollY + Math.min(220, Math.max(110, headerOffset));

    // If scrolled to the very bottom of the page, activate the last tracked section (#contact)
    const nearBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
    if (nearBottom) {
      const lastSection = trackedSections[trackedSections.length - 1];
      setActiveNavByHref(`#${lastSection.id}`);
      return;
    }

    let activeSection = trackedSections[0];

    for (const section of trackedSections) {
      const sectionTop = section.getBoundingClientRect().top + window.scrollY;
      if (scrollMarker >= sectionTop) {
        activeSection = section;
      } else {
        break;
      }
    }

    const nextHref = `#${activeSection.id}`;
    if (nextHref !== currentActiveHref) {
      setActiveNavByHref(nextHref);
    }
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

  // Close the mobile menu when leaving for the Projects page
  drawer.querySelectorAll(`a[href="${projectsHref}"]`).forEach((link) => {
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
        scrollTopBtn.classList.toggle(
            "is-hidden",
            window.scrollY <= 100
        );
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

    window.addEventListener(
        "scroll",
        updateScrollTopVisibility,
        { passive: true }
    );

    window.addEventListener(
        "resize",
        updateScrollTopVisibility,
        { passive: true }
    );

    updateScrollTopVisibility();
}




/* =====================================================
   PREMIUM 3D CARD TILT
   Smooth movement + all four corners + cursor glow
   No spring bounce (critically damped / smooth lerp)
===================================================== */

(() => {
    const cards = document.querySelectorAll(
        ".service-card, .testimonial-card, .services-video-link"
    );

    const finePointer = window.matchMedia(
        "(hover: hover) and (pointer: fine)"
    );

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );

    if (!cards.length || !finePointer.matches || reducedMotion.matches) {
        return;
    }

    cards.forEach((card, index) => {
        const isHeroCard =
            card.classList.contains("service-card") ||
            card.classList.contains("testimonial-card");

        const activeLift = isHeroCard ? 12 : 14;
        const activeScale = isHeroCard ? 1.015 : 1.018;
        const maxTilt = isHeroCard ? 6.5 : 7.5;

        card.style.animationDelay = `${(index * 0.25) % 2.5}s`;

        let targetX = 0;
        let targetY = 0;
        let currentX = 0;
        let currentY = 0;

        let targetLift = 0;
        let currentLift = 0;

        let targetScale = 1;
        let currentScale = 1;

        let targetGlowX = 50;
        let targetGlowY = 50;
        let currentGlowX = 50;
        let currentGlowY = 50;

        let animationFrame = null;
        let isHovering = false;

        function animateCard() {
            const smoothness = isHovering ? 0.14 : 0.1;

            currentX += (targetX - currentX) * smoothness;
            currentY += (targetY - currentY) * smoothness;
            currentLift += (targetLift - currentLift) * smoothness;
            currentScale += (targetScale - currentScale) * smoothness;

            const glowSmoothness = 0.12;
            currentGlowX += (targetGlowX - currentGlowX) * glowSmoothness;
            currentGlowY += (targetGlowY - currentGlowY) * glowSmoothness;

            card.style.setProperty("--tilt-x", `${currentX.toFixed(3)}deg`);
            card.style.setProperty("--tilt-y", `${currentY.toFixed(3)}deg`);
            card.style.setProperty("--lift-z", `${currentLift.toFixed(2)}px`);
            card.style.setProperty("--card-scale", `${currentScale.toFixed(4)}`);
            card.style.setProperty("--glow-x", `${currentGlowX.toFixed(2)}%`);
            card.style.setProperty("--glow-y", `${currentGlowY.toFixed(2)}%`);

            const tiltDone =
                Math.abs(targetX - currentX) < 0.008 &&
                Math.abs(targetY - currentY) < 0.008;

            const motionDone =
                Math.abs(targetLift - currentLift) < 0.05 &&
                Math.abs(targetScale - currentScale) < 0.0005;

            const glowDone =
                Math.abs(targetGlowX - currentGlowX) < 0.04 &&
                Math.abs(targetGlowY - currentGlowY) < 0.04;

            if (!tiltDone || !motionDone || !glowDone) {
                animationFrame = requestAnimationFrame(animateCard);
            } else {
                currentX = targetX;
                currentY = targetY;
                currentLift = targetLift;
                currentScale = targetScale;
                currentGlowX = targetGlowX;
                currentGlowY = targetGlowY;

                card.style.setProperty("--tilt-x", `${currentX}deg`);
                card.style.setProperty("--tilt-y", `${currentY}deg`);
                card.style.setProperty("--lift-z", `${currentLift}px`);
                card.style.setProperty("--card-scale", `${currentScale}`);
                card.style.setProperty("--glow-x", `${currentGlowX}%`);
                card.style.setProperty("--glow-y", `${currentGlowY}%`);

                animationFrame = null;
            }
        }

        function startAnimation() {
            if (!animationFrame) {
                animationFrame = requestAnimationFrame(animateCard);
            }
        }

        function updateCardPosition(event) {
            const rect = card.getBoundingClientRect();
            if (!rect.width || !rect.height) return;

            const x = (event.clientX - rect.left) / rect.width;
            const y = (event.clientY - rect.top) / rect.height;

            const normalizedX = Math.max(-1, Math.min(1, (x - 0.5) * 2));
            const normalizedY = Math.max(-1, Math.min(1, (y - 0.5) * 2));

            targetX = -normalizedY * maxTilt;
            targetY = normalizedX * maxTilt;

            targetGlowX = Math.max(0, Math.min(100, x * 100));
            targetGlowY = Math.max(0, Math.min(100, y * 100));

            startAnimation();
        }

        card.addEventListener("pointerenter", (event) => {
            if (event.pointerType !== "mouse") return;

            isHovering = true;
            targetLift = activeLift;
            targetScale = activeScale;
            card.classList.add("is-pointer-active");

            updateCardPosition(event);
        });

        card.addEventListener("pointermove", (event) => {
            if (event.pointerType !== "mouse" || !isHovering) return;

            updateCardPosition(event);
        });

        card.addEventListener("pointerleave", (event) => {
            if (event.pointerType !== "mouse") return;

            isHovering = false;
            card.classList.remove("is-pointer-active");

            targetX = 0;
            targetY = 0;
            targetLift = 0;
            targetScale = 1;
            targetGlowX = 50;
            targetGlowY = 50;

            startAnimation();
        });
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

})();


/* =====================================================
   SERVICE — CLICK TO SET ACTIVE FEATURED STATE
===================================================== */

(() => {
    const serviceCards = document.querySelectorAll(".service-card");

    if (serviceCards.length) {
        serviceCards.forEach((card) => {
            card.addEventListener("click", (event) => {
                if (event.target.closest("a.service-card-btn")) return;

                serviceCards.forEach((item) => {
                    item.classList.toggle("is-featured", item === card);
                });
            });
        });
    }
})();


/* =====================================================
   TESTIMONIALS CAROUSEL — MIDDLE-ONLY ACTIVE LOOP,
   AUTO-SCROLL (5-10s), PREV/NEXT & PAGINATION
===================================================== */

(() => {
    const carousel = document.getElementById("testimonialsCarousel");
    const track = document.getElementById("testimonialsTrack");
    const prevBtn = document.getElementById("testimonialPrevBtn");
    const nextBtn = document.getElementById("testimonialNextBtn");
    const paginationContainer = document.getElementById("testimonialPagination");

    if (!carousel || !track) return;

    const cols = Array.from(track.querySelectorAll(".testimonial-col"));
    const total = cols.length;
    if (!total) return;

    const rawInterval = Number(carousel.getAttribute("data-interval")) || 7000;
    const autoScrollDelay = Math.min(10000, Math.max(5000, rawInterval));

    let centerIndex = total > 1 ? 1 : 0;
    let autoTimer = null;
    const dots = [];

    function renderLoop() {
        const leftIndex = (centerIndex - 1 + total) % total;
        const rightIndex = (centerIndex + 1) % total;
        const visibleIndices = total >= 3
            ? [leftIndex, centerIndex, rightIndex]
            : cols.map((_, idx) => idx);

        const fragment = document.createDocumentFragment();

        visibleIndices.forEach((idx, slotPos) => {
            const col = cols[idx];
            const card = col.querySelector(".testimonial-card");
            const isMiddleActive = slotPos === 1;

            col.classList.toggle("is-featured", isMiddleActive);
            if (card) {
                card.classList.toggle("is-featured", isMiddleActive);
            }

            fragment.appendChild(col);
        });

        track.innerHTML = "";
        track.appendChild(fragment);

        dots.forEach((dot, idx) => {
            const isSelected = idx === centerIndex;
            dot.classList.toggle("is-active", isSelected);
            dot.setAttribute("aria-selected", String(isSelected));
        });
    }

    function goTo(index) {
        centerIndex = ((index % total) + total) % total;
        renderLoop();
    }

    function stopAutoScroll() {
        if (autoTimer !== null) {
            window.clearInterval(autoTimer);
            autoTimer = null;
        }
    }

    function startAutoScroll() {
        stopAutoScroll();
        if (total <= 1) return;

        autoTimer = window.setInterval(() => {
            goTo(centerIndex + 1);
        }, autoScrollDelay);
    }

    if (paginationContainer) {
        paginationContainer.innerHTML = "";
        cols.forEach((_, idx) => {
            const dot = document.createElement("button");
            dot.type = "button";
            dot.className = "testimonial-dot";
            dot.setAttribute("role", "tab");
            dot.setAttribute("aria-label", `Go to testimonial ${idx + 1}`);
            dot.setAttribute("aria-selected", String(idx === centerIndex));
            dot.addEventListener("click", () => {
                goTo(idx);
                startAutoScroll();
            });
            paginationContainer.appendChild(dot);
            dots.push(dot);
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener("click", () => {
            goTo(centerIndex - 1);
            startAutoScroll();
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener("click", () => {
            goTo(centerIndex + 1);
            startAutoScroll();
        });
    }

    carousel.addEventListener("pointerenter", stopAutoScroll);
    carousel.addEventListener("pointerleave", startAutoScroll);

    renderLoop();
    startAutoScroll();
})();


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
   REGISTERED MOTION VARIABLES (SMOOTH INTERPOLATION)
   Same as CSS @property, used by the idle float animation.
===================================================== */

if (window.CSS && CSS.registerProperty) {
    [
        ["--idle-y", "<length>", "0px"],
        ["--idle-tilt-x", "<angle>", "0deg"],
        ["--idle-tilt-y", "<angle>", "0deg"]
    ].forEach(([name, syntax, initialValue]) => {
        CSS.registerProperty({ name, syntax, inherits: false, initialValue });
    });
}