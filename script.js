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