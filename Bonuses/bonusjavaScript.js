"use strict";
/// more info popUp
const elsModals = document.querySelectorAll(".modal");

const toggleModal = (ev) => {
  const elBtn = ev.currentTarget;
  const elModal = document.querySelector(elBtn.dataset.modal);
  if (elModal) {
    // Close all currently open modals:
    elsModals.forEach((el) => {
      if (el !== elModal) el.classList.remove("is-active");
    });
    // Toggle open/close targeted one:
    elModal.classList.toggle("is-active");
  }
};

const elsBtns = document.querySelectorAll("[data-modal]");
elsBtns.forEach((el) => el.addEventListener("click", toggleModal));

// smartphone menu

/* =========================================================
   ALL4WINS NAVIGATION SYSTEM
   Homepage navigation redesign
========================================================= */

(() => {
  "use strict";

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

  /* ---------------------------------------------------------
     DEVICE CHECK
  --------------------------------------------------------- */

  function isDesktop() {
    return desktopQuery.matches;
  }

  /* ---------------------------------------------------------
     OPEN NAVIGATION
  --------------------------------------------------------- */

  function openSideNavigation() {
    if (isDesktop() || isMenuOpen) return;

    isMenuOpen = true;

    sideNavigation.classList.add("open");
    overlay.classList.add("show");
    navigation.classList.add("menu-open");

    sideNavigation.setAttribute("aria-hidden", "false");
    toggleButton.setAttribute("aria-expanded", "true");
    toggleButton.setAttribute("aria-label", "Close navigation menu");

    document.body.classList.add("nav-menu-open");
  }

  /* ---------------------------------------------------------
     CLOSE NAVIGATION
  --------------------------------------------------------- */

  function closeSideNavigation(returnFocus = false) {
    if (isDesktop() || !isMenuOpen) return;

    isMenuOpen = false;

    sideNavigation.classList.remove("open");
    overlay.classList.remove("show");
    navigation.classList.remove("menu-open");

    sideNavigation.setAttribute("aria-hidden", "true");
    toggleButton.setAttribute("aria-expanded", "false");
    toggleButton.setAttribute("aria-label", "Open navigation menu");

    document.body.classList.remove("nav-menu-open");

    if (returnFocus) {
      toggleButton.focus();
    }
  }

  /* ---------------------------------------------------------
     TOGGLE BUTTON
  --------------------------------------------------------- */

  toggleButton.addEventListener("click", () => {
    if (isMenuOpen) {
      closeSideNavigation();
    } else {
      openSideNavigation();
    }
  });

  /* ---------------------------------------------------------
     CLOSE BUTTON AND OVERLAY
  --------------------------------------------------------- */

  closeButton.addEventListener("click", () => {
    closeSideNavigation(true);
  });

  overlay.addEventListener("click", () => {
    closeSideNavigation(true);
  });

  /* ---------------------------------------------------------
     DROPDOWN MENUS
     Multiple dropdowns can remain expanded.
  --------------------------------------------------------- */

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

  /* ---------------------------------------------------------
     ACTIVE PAGE DETECTION
  --------------------------------------------------------- */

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

    const linkPath = normalizePath(linkURL.pathname);

    if (linkPath !== currentPath) return;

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

  /* ---------------------------------------------------------
     CLOSE AFTER SELECTING A NAVIGATION LINK
  --------------------------------------------------------- */

  navigationLinks.forEach((link) => {
    link.addEventListener("click", () => {
      if (!isDesktop()) {
        closeSideNavigation();
      }
    });
  });

  /* ---------------------------------------------------------
     ESCAPE KEY
  --------------------------------------------------------- */

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isMenuOpen) {
      closeSideNavigation(true);
    }
  });

  /* ---------------------------------------------------------
     SWIPE HANDLING
     - Swipe right from left screen edge: open menu.
     - Swipe left inside open menu: close menu.
     - Vertical scrolling remains available.
     - News slider keeps its own horizontal gestures.
  --------------------------------------------------------- */

  function isHorizontalSlider(target) {
    return target instanceof Element && !!target.closest(".news-slider, [data-horizontal-swipe]");
  }

  function resetGesture() {
    touchStarted = false;
    gestureAxis = null;
    gestureTarget = null;
    gestureHandled = false;
  }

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
    { passive: true, capture: true },
  );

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

      /* Determine whether the gesture is horizontal or vertical. */

      if (!gestureAxis) {
        if (Math.abs(deltaX) < AXIS_THRESHOLD && Math.abs(deltaY) < AXIS_THRESHOLD) {
          return;
        }

        gestureAxis = Math.abs(deltaX) > Math.abs(deltaY) ? "horizontal" : "vertical";
      }

      /* Always allow normal vertical scrolling. */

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

      if (!isMenuOpen && startedAtRightEdge && deltaX < 0) {
        if (event.cancelable) {
          event.preventDefault();
        }

        return;
      }

      /* DRAWER CLOSE GESTURE */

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
    { passive: false, capture: true },
  );

  document.addEventListener("touchend", resetGesture, { passive: true, capture: true });

  document.addEventListener("touchcancel", resetGesture, { passive: true, capture: true });

  /* ---------------------------------------------------------
     RESPONSIVE STATE
  --------------------------------------------------------- */

  function updateNavigationMode() {
    isMenuOpen = false;

    sideNavigation.classList.remove("open");
    overlay.classList.remove("show");
    navigation.classList.remove("menu-open");

    sideNavigation.setAttribute("aria-hidden", isDesktop() ? "false" : "true");
    toggleButton.setAttribute("aria-expanded", "false");

    document.body.classList.remove("nav-menu-open");
  }

  if (desktopQuery.addEventListener) {
    desktopQuery.addEventListener("change", updateNavigationMode);
  } else {
    desktopQuery.addListener(updateNavigationMode);
  }

  updateNavigationMode();
})();

// back to the top arrow
// Event listener to show the scroll-to-top button when scrolling
window.addEventListener("scroll", function () {
  const scrollButton = document.querySelector(".scroll-to-top");

  // Show the button when the page is scrolled down 100px or more
  if (document.body.scrollTop > 100 || document.documentElement.scrollTop > 100) {
    scrollButton.classList.add("show");
  } else {
    scrollButton.classList.remove("show");
  }
});
