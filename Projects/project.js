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
