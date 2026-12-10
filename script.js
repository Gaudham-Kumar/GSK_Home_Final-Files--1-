(function () {
  const toggleBtn = document.querySelector(".mobile-menu-toggle");
  const closeBtn = document.getElementById("mobileMenuClose");
  const drawer = document.getElementById("mobileNavDrawer");
  const backdrop = document.getElementById("mobileNavBackdrop");
  const drawerLinks = drawer ? drawer.querySelectorAll("a[href^='#']") : [];
  const allNavItems = document.querySelectorAll(".main-nav .nav-item");
  const mobileNavItems = document.querySelectorAll(".mobile-nav-item");

  function setActiveNavByHref(targetHref) {
    if (!targetHref || !targetHref.startsWith("#")) return;

    allNavItems.forEach((item) => {
      const link = item.querySelector("a[href]");
      item.classList.toggle("is-active", link && link.getAttribute("href") === targetHref);
    });

    mobileNavItems.forEach((item) => {
      const link = item.querySelector("a[href]");
      item.classList.toggle("is-active", link && link.getAttribute("href") === targetHref);
    });
  }

  document.querySelectorAll(".main-nav a[href^='#']").forEach((link) => {
    link.addEventListener("click", () => {
      setActiveNavByHref(link.getAttribute("href"));
    });
  });

  if (!toggleBtn || !drawer || !backdrop) return;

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
      setActiveNavByHref(link.getAttribute("href"));
      closeMenu();
    });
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
})();


const scrollTopBtn = document.getElementById("scrollTopBtn");
  const homeSection = document.getElementById("home");

  function updateScrollTopVisibility() {
    if (!scrollTopBtn) return;

    if (!homeSection) {
      scrollTopBtn.classList.toggle("is-hidden", window.scrollY < 200);
      return;
    }

    const homeRect = homeSection.getBoundingClientRect();
    const isPastHome = homeRect.bottom <= 80;
    scrollTopBtn.classList.toggle("is-hidden", !isPastHome);
  }

  if (scrollTopBtn) {
    scrollTopBtn.addEventListener("click", () => {
      if (homeSection) {
        homeSection.scrollIntoView({ behavior: "smooth", block: "start" });
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });

    window.addEventListener("scroll", updateScrollTopVisibility, { passive: true });
    window.addEventListener("resize", updateScrollTopVisibility, { passive: true });
    updateScrollTopVisibility();
  }




/* =====================================================
   PREMIUM 3D CARD TILT
   Smooth movement + all four corners + cursor glow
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

    cards.forEach((card) => {
        const isHeroCard =
            card.classList.contains("service-card") ||
            card.classList.contains("testimonial-card");

        const activeLift = isHeroCard ? 12 : 14;
        const activeScale = isHeroCard ? 1.015 : 1.018;
        const maxTilt = isHeroCard ? 6.5 : 7.5;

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
            const smoothness = isHovering ? 0.08 : 0.065;

            currentX += (targetX - currentX) * smoothness;
            currentY += (targetY - currentY) * smoothness;
            currentLift += (targetLift - currentLift) * smoothness;
            currentScale += (targetScale - currentScale) * smoothness;

            currentGlowX += (targetGlowX - currentGlowX) * smoothness;
            currentGlowY += (targetGlowY - currentGlowY) * smoothness;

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

    /* Preserve the original navbar position */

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


    /* Move navbar outside the clipped hero section */

    document.body.appendChild(header);

    header.classList.add("is-fixed-navbar");


    /* Keep placeholder height synchronized */

    function syncPlaceholderHeight() {

        const headerHeight = header.getBoundingClientRect().height;

        if (headerHeight > 0) {

            placeholder.style.height = `${headerHeight}px`;

        }

    }


    /* Calculate position from the ACTUAL container */

    function updateStickyNavbar() {

        syncPlaceholderHeight();

        const originalPosition = placeholder.getBoundingClientRect();

        const isScrolled = window.scrollY > 40;


        /* Exact original horizontal position */

        header.style.left = `${originalPosition.left}px`;


        /* Automatically updated responsive width */

        header.style.width = `${originalPosition.width}px`;


        /* Original position at top, sticky at scroll */

        header.style.top = isScrolled
            ? "0px"
            : `${originalPosition.top}px`;


        header.classList.toggle("is-scrolled", isScrolled);

    }


    /* Smooth resize handling */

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


    /* Scroll */

    window.addEventListener("scroll", updateStickyNavbar, {
        passive: true
    });


    /* Browser zoom and viewport resizing */

    window.addEventListener("resize", handleResize, {
        passive: true
    });


    /* Initial layout synchronization */

    requestAnimationFrame(() => {

        updateStickyNavbar();

    });

})();
