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

        let targetX = 0;
        let targetY = 0;

        let currentX = 0;
        let currentY = 0;

        let targetGlowX = 50;
        let targetGlowY = 50;

        let currentGlowX = 50;
        let currentGlowY = 50;

        let animationFrame = null;
        let isHovering = false;

        const smoothness = 0.16;

        function animateCard() {

            currentX += (targetX - currentX) * smoothness;
            currentY += (targetY - currentY) * smoothness;

            currentGlowX +=
                (targetGlowX - currentGlowX) * smoothness;

            currentGlowY +=
                (targetGlowY - currentGlowY) * smoothness;

            card.style.setProperty(
                "--tilt-x",
                `${currentX.toFixed(3)}deg`
            );

            card.style.setProperty(
                "--tilt-y",
                `${currentY.toFixed(3)}deg`
            );

            card.style.setProperty(
                "--glow-x",
                `${currentGlowX.toFixed(2)}%`
            );

            card.style.setProperty(
                "--glow-y",
                `${currentGlowY.toFixed(2)}%`
            );

            const tiltFinished =
                Math.abs(targetX - currentX) < 0.015 &&
                Math.abs(targetY - currentY) < 0.015;

            const glowFinished =
                Math.abs(targetGlowX - currentGlowX) < 0.05 &&
                Math.abs(targetGlowY - currentGlowY) < 0.05;

            if (!tiltFinished || !glowFinished) {
                animationFrame = requestAnimationFrame(animateCard);
            } else {
                currentX = targetX;
                currentY = targetY;
                currentGlowX = targetGlowX;
                currentGlowY = targetGlowY;

                card.style.setProperty("--tilt-x", `${currentX}deg`);
                card.style.setProperty("--tilt-y", `${currentY}deg`);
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

        card.addEventListener("pointerenter", (event) => {
            if (event.pointerType !== "mouse") return;

            isHovering = true;
            card.classList.add("is-pointer-active");

            updateCardPosition(event);
        });

        function updateCardPosition(event) {
            const rect = card.getBoundingClientRect();

            if (!rect.width || !rect.height) return;

            /*
              Cursor position across the entire card:
              Left = -1, Centre = 0, Right = 1
              Top = -1, Centre = 0, Bottom = 1
            */

            const x = (event.clientX - rect.left) / rect.width;
            const y = (event.clientY - rect.top) / rect.height;

            const normalizedX = Math.max(-1, Math.min(1, (x - 0.5) * 2));
            const normalizedY = Math.max(-1, Math.min(1, (y - 0.5) * 2));

            /*
              Both axes work independently.
              This ensures all four corners respond.
            */

            const maxTilt = 10;

            targetX = -normalizedY * maxTilt;
            targetY = normalizedX * maxTilt;

            targetGlowX = Math.max(0, Math.min(100, x * 100));
            targetGlowY = Math.max(0, Math.min(100, y * 100));

            startAnimation();
        }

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

            targetGlowX = 50;
            targetGlowY = 50;

            startAnimation();
        });

    });

})();



/* =====================================================
   GSK SYNERGY — STICKY NAVBAR
   Preserves original navbar position and layout.
===================================================== */

(() => {
    const header = document.querySelector(".hero-header");

    if (!header) return;

    // Preserve the navbar's original location in the layout.
    const originalRect = header.getBoundingClientRect();

    const placeholder = document.createElement("div");

    placeholder.className = "hero-header-placeholder";
    placeholder.setAttribute("aria-hidden", "true");

    placeholder.style.width = `${originalRect.width}px`;
    placeholder.style.height = `${originalRect.height}px`;
    placeholder.style.flex = "0 0 auto";
    placeholder.style.visibility = "hidden";
    placeholder.style.pointerEvents = "none";

    header.parentNode.insertBefore(placeholder, header);

    // Move the existing navbar outside the clipped hero container.
    document.body.appendChild(header);

    header.classList.add("is-fixed-navbar");

    function updateStickyNavbar() {
        const rect = placeholder.getBoundingClientRect();
        const isScrolled = window.scrollY > 40;

        // Preserve the original horizontal position and width.
        header.style.left = `${rect.left}px`;
        header.style.width = `${rect.width}px`;

        // At the top, retain the original navbar top position.
        // After scrolling, keep it at the top of the viewport.
        header.style.top = isScrolled ? "0px" : `${rect.top}px`;

        header.classList.toggle("is-scrolled", isScrolled);
    }

    let resizeFrame = null;

    
function handleResize() {
    requestAnimationFrame(() => {
        const rect = placeholder.getBoundingClientRect();

        header.style.left = `${rect.left}px`;
        header.style.width = `${rect.width}px`;

        updateStickyNavbar();
    });
}

window.addEventListener("scroll", updateStickyNavbar, {
    passive: true
});

window.addEventListener("resize", handleResize, {
    passive: true
});


    // Wait for the page layout to settle.
    requestAnimationFrame(updateStickyNavbar);

})();
