"use strict";

/* =========================================================
   1. SECONDARY REVIEW TABS
   Original functionality preserved
========================================================= */

function showTab(tabName) {
  document.querySelectorAll(".tab-button-bonus").forEach((el) => el.classList.remove("active"));

  document.querySelectorAll(".tab-content-bonus").forEach((el) => el.classList.remove("active"));

  document.querySelector(`button[onclick="showTab('${tabName}')"]`)?.classList.add("active");

  document.getElementById(tabName)?.classList.add("active");
}

/* =========================================================
   2. ALL4WINS NAVIGATION SYSTEM
   Reviews pages
========================================================= */

(() => {
  const navigation = document.getElementById("special-navBar");

  if (!navigation) return;

  const toggleButton = navigation.querySelector("#navigation-toggle");

  const sideNavigation = navigation.querySelector("#side-navigation");

  const overlay = navigation.querySelector("#navigation-overlay");

  const closeButton = navigation.querySelector("#navigation-close");

  if (!toggleButton || !sideNavigation || !overlay || !closeButton) {
    console.warn("All4Wins navigation: required elements not found.");

    return;
  }

  const desktopQuery = window.matchMedia("(min-width: 1200px)");

  const SWIPE_THRESHOLD = 50;
  const EDGE_WIDTH = 24;
  const AXIS_THRESHOLD = 12;

  let isMenuOpen = false;

  let touchStartX = 0;
  let touchStartY = 0;

  let touchStarted = false;
  let gestureAxis = null;
  let gestureTarget = null;
  let gestureHandled = false;

  /* -------------------------------------------------------
     DEVICE CHECK
  ------------------------------------------------------- */

  function isDesktop() {
    return desktopQuery.matches;
  }

  /* -------------------------------------------------------
     OPEN NAVIGATION
  ------------------------------------------------------- */

  function openSideNavigation() {
    if (isDesktop() || isMenuOpen) return;

    isMenuOpen = true;

    sideNavigation.classList.add("open");
    overlay.classList.add("show");

    // Hide mobile navigation tab.
    navigation.classList.add("menu-open");

    sideNavigation.setAttribute("aria-hidden", "false");

    toggleButton.setAttribute("aria-expanded", "true");

    toggleButton.setAttribute("aria-label", "Close navigation menu");

    document.body.classList.add("nav-menu-open");
  }

  /* -------------------------------------------------------
     CLOSE NAVIGATION
  ------------------------------------------------------- */

  function closeSideNavigation(returnFocus = false) {
    if (isDesktop() || !isMenuOpen) return;

    isMenuOpen = false;

    sideNavigation.classList.remove("open");
    overlay.classList.remove("show");

    // Restore mobile navigation tab.
    navigation.classList.remove("menu-open");

    sideNavigation.setAttribute("aria-hidden", "true");

    toggleButton.setAttribute("aria-expanded", "false");

    toggleButton.setAttribute("aria-label", "Open navigation menu");

    document.body.classList.remove("nav-menu-open");

    if (returnFocus) {
      toggleButton.focus();
    }
  }

  /* -------------------------------------------------------
     MOBILE TOGGLE BUTTON
  ------------------------------------------------------- */

  toggleButton.addEventListener("click", () => {
    if (isMenuOpen) {
      closeSideNavigation();
    } else {
      openSideNavigation();
    }
  });

  /* -------------------------------------------------------
     CLOSE BUTTON AND OVERLAY
  ------------------------------------------------------- */

  closeButton.addEventListener("click", () => {
    closeSideNavigation(true);
  });

  overlay.addEventListener("click", () => {
    closeSideNavigation(true);
  });

  /* -------------------------------------------------------
     DROPDOWN MENUS
     Reviews and Bonus
  ------------------------------------------------------- */

  const dropdownButtons = navigation.querySelectorAll(".dropdown-toggle");

  dropdownButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const dropdownId = button.getAttribute("aria-controls");

      const dropdown = document.getElementById(dropdownId);

      if (!dropdown) return;

      const isExpanded = button.getAttribute("aria-expanded") === "true";

      button.setAttribute("aria-expanded", String(!isExpanded));

      dropdown.hidden = isExpanded;
    });
  });

  /* -------------------------------------------------------
     ACTIVE PAGE DETECTION
  ------------------------------------------------------- */

  function normalizePath(path) {
    let decoded;

    try {
      decoded = decodeURIComponent(path);
    } catch (error) {
      decoded = path;
    }

    if (decoded === "/") return "/";

    return decoded.replace(/\/+$/, "") + "/";
  }

  const currentPath = normalizePath(window.location.pathname);

  const navigationLinks = navigation.querySelectorAll(".navigation-links a[href]");

  navigationLinks.forEach((link) => {
    const linkURL = new URL(link.href, window.location.origin);

    if (linkURL.origin !== window.location.origin) return;

    if (normalizePath(linkURL.pathname) !== currentPath) {
      return;
    }

    link.classList.add("active");

    link.setAttribute("aria-current", "page");

    const parentDropdown = link.closest(".dropdown-menu");

    if (parentDropdown) {
      parentDropdown.hidden = false;

      const parentButton = navigation.querySelector(`[aria-controls="${parentDropdown.id}"]`);

      if (parentButton) {
        parentButton.setAttribute("aria-expanded", "true");
      }
    }
  });

  /* -------------------------------------------------------
     CLOSE AFTER NAVIGATION LINK SELECTION
  ------------------------------------------------------- */

  navigationLinks.forEach((link) => {
    link.addEventListener("click", () => {
      if (!isDesktop()) {
        closeSideNavigation();
      }
    });
  });

  /* -------------------------------------------------------
     ESCAPE KEY
  ------------------------------------------------------- */

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isMenuOpen) {
      closeSideNavigation(true);
    }
  });

  /* -------------------------------------------------------
     SWIPE EXCLUSION

     Reviews pages may contain their own sliders.
     Exclude horizontal components from menu gestures.
  ------------------------------------------------------- */

  function isHorizontalSlider(target) {
    return target instanceof Element && !!target.closest(".news-slider, .slider, .slider-wrapper, [data-horizontal-swipe]");
  }

  /* -------------------------------------------------------
     RESET GESTURE
  ------------------------------------------------------- */

  function resetGesture() {
    touchStarted = false;
    gestureAxis = null;
    gestureTarget = null;
    gestureHandled = false;
  }

  /* -------------------------------------------------------
     TOUCH START
  ------------------------------------------------------- */

  document.addEventListener(
    "touchstart",
    (event) => {
      if (isDesktop() || event.touches.length !== 1) {
        resetGesture();
        return;
      }

      if (isHorizontalSlider(event.target)) {
        resetGesture();
        return;
      }

      const touch = event.touches[0];

      touchStartX = touch.clientX;
      touchStartY = touch.clientY;

      gestureTarget = event.target;

      touchStarted = true;
      gestureAxis = null;
      gestureHandled = false;
    },
    {
      passive: true,
      capture: true,
    },
  );

  /* -------------------------------------------------------
     TOUCH MOVE

     Left edge:
     - Prevent accidental browser back gesture.
     - Open navigation on rightward swipe.

     Right edge:
     - Prevent accidental browser forward gesture.

     Open drawer:
     - Swipe left to close.

     Vertical scrolling:
     - Always allowed.
  ------------------------------------------------------- */

  document.addEventListener(
    "touchmove",
    (event) => {
      if (isDesktop() || !touchStarted || event.touches.length !== 1) {
        return;
      }

      if (isHorizontalSlider(gestureTarget)) return;

      const touch = event.touches[0];

      const deltaX = touch.clientX - touchStartX;
      const deltaY = touch.clientY - touchStartY;

      /* Determine gesture direction. */

      if (!gestureAxis) {
        if (Math.abs(deltaX) < AXIS_THRESHOLD && Math.abs(deltaY) < AXIS_THRESHOLD) {
          return;
        }

        gestureAxis = Math.abs(deltaX) > Math.abs(deltaY) ? "horizontal" : "vertical";
      }

      /* Preserve vertical scrolling. */

      if (gestureAxis !== "horizontal") return;

      const screenWidth = window.innerWidth;

      const startedAtLeftEdge = touchStartX <= EDGE_WIDTH;

      const startedAtRightEdge = touchStartX >= screenWidth - EDGE_WIDTH;

      const startedInsideDrawer = sideNavigation.contains(gestureTarget);

      /* LEFT EDGE PROTECTION */

      if (startedAtLeftEdge && deltaX > 0) {
        if (event.cancelable) {
          event.preventDefault();
        }

        if (!isMenuOpen && deltaX >= SWIPE_THRESHOLD && !gestureHandled) {
          gestureHandled = true;
          openSideNavigation();
        }

        return;
      }

      /* RIGHT EDGE PROTECTION */

      if (startedAtRightEdge && deltaX < 0) {
        if (event.cancelable) {
          event.preventDefault();
        }

        return;
      }

      /* CLOSE DRAWER */

      if (isMenuOpen && startedInsideDrawer && deltaX < 0) {
        if (event.cancelable) {
          event.preventDefault();
        }

        if (Math.abs(deltaX) >= SWIPE_THRESHOLD && !gestureHandled) {
          gestureHandled = true;
          closeSideNavigation();
        }
      }
    },
    {
      passive: false,
      capture: true,
    },
  );

  /* -------------------------------------------------------
     TOUCH END / CANCEL
  ------------------------------------------------------- */

  document.addEventListener("touchend", resetGesture, {
    passive: true,
    capture: true,
  });

  document.addEventListener("touchcancel", resetGesture, {
    passive: true,
    capture: true,
  });

  /* -------------------------------------------------------
     RESPONSIVE NAVIGATION
  ------------------------------------------------------- */

  function updateNavigationMode() {
    isMenuOpen = false;

    sideNavigation.classList.remove("open");
    overlay.classList.remove("show");

    navigation.classList.remove("menu-open");

    toggleButton.setAttribute("aria-expanded", "false");

    document.body.classList.remove("nav-menu-open");

    sideNavigation.setAttribute("aria-hidden", isDesktop() ? "false" : "true");
  }

  if (desktopQuery.addEventListener) {
    desktopQuery.addEventListener("change", updateNavigationMode);
  } else {
    desktopQuery.addListener(updateNavigationMode);
  }

  updateNavigationMode();
})();

/* =========================================================
   3. BACK TO TOP BUTTON
   Original smooth-scroll functionality preserved
========================================================= */

let isScrolling = false;

window.addEventListener("scroll", () => {
  const scrollButton = document.querySelector(".scroll-to-top");

  if (!scrollButton) return;

  if (window.scrollY > 100) {
    scrollButton.classList.add("show");
  } else {
    scrollButton.classList.remove("show");
  }
});

/* ---------------------------------------------------------
   BACK TO TOP CLICK
--------------------------------------------------------- */

document.querySelector(".scroll-to-top")?.addEventListener("click", (event) => {
  event.preventDefault();

  isScrolling = true;

  window.scrollTo({
    top: 0,
    behavior: "smooth",
  });

  setTimeout(() => {
    isScrolling = false;
  }, 300);
});

console.log("All4Wins Reviews JavaScript loaded successfully!");
