"use strict";

/* =========================================================
   1. ALL4WINS NAVIGATION SYSTEM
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

    // Hide the mobile tab while the drawer is open.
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

    // Restore the mobile tab.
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
     Multiple dropdowns can remain expanded.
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

  /* -------------------------------------------------------
     CLOSE AFTER SELECTING A NAVIGATION LINK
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
     SLIDER EXCLUSION

     IMPORTANT:
     The news pages use .slider and .slider-wrapper.
     Their horizontal gestures must not be intercepted
     by the navigation system.
  ------------------------------------------------------- */

  function isHorizontalSlider(target) {
    return target instanceof Element && !!target.closest(".slider, .slider-wrapper, [data-horizontal-swipe]");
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

     News sliders:
     - Excluded from navigation gestures.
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

      /* Detect gesture direction. */

      if (!gestureAxis) {
        if (Math.abs(deltaX) < AXIS_THRESHOLD && Math.abs(deltaY) < AXIS_THRESHOLD) {
          return;
        }

        gestureAxis = Math.abs(deltaX) > Math.abs(deltaY) ? "horizontal" : "vertical";
      }

      /* Allow vertical scrolling. */

      if (gestureAxis !== "horizontal") return;

      const screenWidth = window.innerWidth;

      const startedAtLeftEdge = touchStartX <= EDGE_WIDTH;

      const startedAtRightEdge = touchStartX >= screenWidth - EDGE_WIDTH;

      const startedInsideDrawer = sideNavigation.contains(gestureTarget);

      /* LEFT EDGE: browser back protection. */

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

      /* RIGHT EDGE: browser forward protection. */

      if (startedAtRightEdge && deltaX < 0) {
        if (event.cancelable) {
          event.preventDefault();
        }

        return;
      }

      /* CLOSE DRAWER: swipe left inside menu. */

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
   2. BACK TO TOP ARROW
   Original functionality preserved
========================================================= */

window.addEventListener("scroll", function () {
  const scrollButton = document.querySelector(".scroll-to-top");

  if (!scrollButton) return;

  if (document.body.scrollTop > 100 || document.documentElement.scrollTop > 100) {
    scrollButton.classList.add("show");
  } else {
    scrollButton.classList.remove("show");
  }
});

/* =========================================================
   3. NEWS SLIDER WITH SMOOTH SCROLLBAR
   Original functionality preserved
========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  const sliders = document.querySelectorAll(".slider");

  sliders.forEach((sliderContainer) => {
    const slider = sliderContainer.querySelector(".slider-wrapper");

    const backBtn = sliderContainer.querySelector(".back-btn");

    const forthBtn = sliderContainer.querySelector(".forth-btn");

    const rangeInput = sliderContainer.querySelector(".slider-range");

    if (!slider || !backBtn || !forthBtn) return;

    /* -----------------------------------------------------
       BOX WIDTH
    ----------------------------------------------------- */

    const updateBoxWidth = () => {
      const newsBox = slider.querySelector(".news-box");

      return newsBox ? newsBox.offsetWidth + parseInt(getComputedStyle(newsBox).marginRight || 0) : 515;
    };

    let boxWidth = updateBoxWidth();
    let totalWidth = slider.scrollWidth;

    /* -----------------------------------------------------
       RESIZE
    ----------------------------------------------------- */

    window.addEventListener("resize", () => {
      boxWidth = updateBoxWidth();
      totalWidth = slider.scrollWidth;
    });

    /* -----------------------------------------------------
       BACK BUTTON
    ----------------------------------------------------- */

    backBtn.addEventListener("click", () => {
      if (window.innerWidth < 768) {
        slider.scrollLeft <= 0
          ? slider.scrollTo({
              left: totalWidth - slider.offsetWidth,
              behavior: "smooth",
            })
          : slider.scrollBy({
              left: -boxWidth,
              behavior: "smooth",
            });
      } else {
        slider.scrollBy({
          left: -boxWidth,
          behavior: "smooth",
        });
      }
    });

    /* -----------------------------------------------------
       FORWARD BUTTON
    ----------------------------------------------------- */

    forthBtn.addEventListener("click", () => {
      if (window.innerWidth < 768) {
        slider.scrollLeft + slider.offsetWidth >= totalWidth
          ? slider.scrollTo({
              left: 0,
              behavior: "smooth",
            })
          : slider.scrollBy({
              left: boxWidth,
              behavior: "smooth",
            });
      } else {
        slider.scrollBy({
          left: boxWidth,
          behavior: "smooth",
        });
      }
    });

    /* -----------------------------------------------------
       MOBILE / TABLET SWIPE SUPPORT
    ----------------------------------------------------- */

    const isTouchDevice = () => "ontouchstart" in window || navigator.maxTouchPoints > 0;

    if (isTouchDevice()) {
      let startX = 0;
      let moved = false;

      slider.addEventListener("touchstart", (e) => {
        startX = e.touches[0].clientX;
        moved = false;
      });

      slider.addEventListener("touchmove", (e) => {
        const diff = startX - e.touches[0].clientX;

        if (Math.abs(diff) > 30) {
          moved = true;
        }
      });

      slider.addEventListener("touchend", (e) => {
        if (!moved) return;

        const endX = e.changedTouches[0].clientX;
        const diff = startX - endX;

        const visibleCards = Math.floor(slider.offsetWidth / boxWidth);

        const scrollDistance = boxWidth * (visibleCards || 1);

        if (diff > 30) {
          // Swipe left: next.

          if (slider.scrollLeft + slider.offsetWidth >= totalWidth) {
            slider.scrollTo({
              left: 0,
              behavior: "smooth",
            });
          } else {
            slider.scrollBy({
              left: scrollDistance,
              behavior: "smooth",
            });
          }
        } else if (diff < -30) {
          // Swipe right: previous.

          if (slider.scrollLeft <= 0) {
            slider.scrollTo({
              left: totalWidth - slider.offsetWidth,
              behavior: "smooth",
            });
          } else {
            slider.scrollBy({
              left: -scrollDistance,
              behavior: "smooth",
            });
          }
        }

        moved = false;
      });
    }

    /* -----------------------------------------------------
       RANGE INPUT FUNCTIONALITY
       DESKTOP ONLY
    ----------------------------------------------------- */

    if (rangeInput && window.innerWidth >= 768) {
      let isDragging = false;

      const updateRange = () => {
        if (!isDragging) {
          const maxScroll = totalWidth - slider.offsetWidth;

          rangeInput.value = maxScroll > 0 ? (slider.scrollLeft / maxScroll) * 100 : 0;
        }
      };

      slider.addEventListener("scroll", updateRange);

      rangeInput.addEventListener("mousedown", () => (isDragging = true));

      rangeInput.addEventListener("touchstart", () => (isDragging = true));

      document.addEventListener("mouseup", () => (isDragging = false));

      document.addEventListener("touchend", () => (isDragging = false));

      rangeInput.addEventListener("input", () => {
        const maxScroll = totalWidth - slider.offsetWidth;

        slider.scrollLeft = (rangeInput.value / 100) * Math.max(0, maxScroll);
      });
    }
  });
});
