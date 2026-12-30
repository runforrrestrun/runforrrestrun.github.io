"use strict";

/* =========================================================
   1. ALL4WINS NAVIGATION SYSTEM
   News and News-Articles pages
========================================================= */

function initAll4WinsNavigation() {
  const navigation = document.getElementById("special-navBar");

  if (!navigation) return;

  const toggleButton = navigation.querySelector("#navigation-toggle") || navigation.querySelector(".toggle-button");

  const sideNavigation = navigation.querySelector("#side-navigation");

  const overlay = navigation.querySelector("#navigation-overlay") || navigation.querySelector(".overlay");

  const closeButton = navigation.querySelector("#navigation-close") || navigation.querySelector(".close-button");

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
    let decodedPath = path;

    try {
      decodedPath = decodeURIComponent(path);
    } catch (error) {
      // Keep original path if decoding fails.
    }

    if (decodedPath === "/") return "/";

    return decodedPath.replace(/\/+$/, "") + "/";
  }

  const currentPath = normalizePath(window.location.pathname);

  const navigationLinks = navigation.querySelectorAll(".navigation-links a[href]");

  navigationLinks.forEach((link) => {
    const linkURL = new URL(link.href, window.location.origin);

    if (linkURL.origin !== window.location.origin) return;

    if (normalizePath(linkURL.pathname) !== currentPath) return;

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
   SWIPE HELPERS
------------------------------------------------------- */

  function isHorizontalSlider(target) {
    return target instanceof Element && !!target.closest(".news-slider, .slider, .slider-wrapper, [data-horizontal-swipe]");
  }

  function resetGesture() {
    touchStarted = false;
    gestureAxis = null;
    gestureTarget = null;
    gestureHandled = false;
  }

  /* -------------------------------------------------------
   TOUCH START
   Track ALL horizontal gestures, including sliders.
------------------------------------------------------- */

  window.addEventListener(
    "touchmove",
    (event) => {
      if (isDesktop() || !touchStarted || event.touches.length !== 1) {
        return;
      }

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

      /*
       Original browser protection restored.
       Prevent horizontal Back and Forward gestures.
    */

      if (event.cancelable) {
        event.preventDefault();
      }

      /*
       Sliders retain their own functionality.
       They cannot trigger navigation menu gestures.
    */

      if (isHorizontalSlider(gestureTarget)) return;

      const startedInsideDrawer = sideNavigation.contains(gestureTarget);

      const startedOnOverlay = gestureTarget === overlay;

      /* SWIPE RIGHT: OPEN MENU */

      if (!isMenuOpen && deltaX >= SWIPE_THRESHOLD && !gestureHandled) {
        gestureHandled = true;
        openSideNavigation();
        return;
      }

      /* SWIPE LEFT: CLOSE MENU */

      if (isMenuOpen && (startedInsideDrawer || startedOnOverlay) && deltaX <= -SWIPE_THRESHOLD && !gestureHandled) {
        gestureHandled = true;
        closeSideNavigation();
      }
    },
    {
      passive: false,
      capture: true,
    },
  );

  /* -------------------------------------------------------
   TOUCH MOVE

   Prevent horizontal browser navigation.
   Preserve vertical scrolling.
   Preserve custom slider functionality.
------------------------------------------------------- */

  document.addEventListener(
    "touchmove",
    (event) => {
      if (isDesktop() || !touchStarted || event.touches.length !== 1) {
        return;
      }

      const touch = event.touches[0];

      const deltaX = touch.clientX - touchStartX;
      const deltaY = touch.clientY - touchStartY;

      /* Detect movement direction. */

      if (!gestureAxis) {
        if (Math.abs(deltaX) < AXIS_THRESHOLD && Math.abs(deltaY) < AXIS_THRESHOLD) {
          return;
        }

        gestureAxis = Math.abs(deltaX) > Math.abs(deltaY) ? "horizontal" : "vertical";
      }

      /* Allow normal vertical scrolling. */

      if (gestureAxis !== "horizontal") return;

      /*
       RESTORED ORIGINAL PROTECTION

       Prevent horizontal browser back/forward gestures
       regardless of where the swipe starts.
    */

      if (event.cancelable) {
        event.preventDefault();
      }

      /*
       Sliders retain their own touch handling.
       Do not interpret their gestures as menu gestures.
    */

      if (isHorizontalSlider(gestureTarget)) return;

      const startedInsideDrawer = sideNavigation.contains(gestureTarget);

      const startedOnOverlay = gestureTarget === overlay;

      /* SWIPE RIGHT: OPEN MENU */

      if (!isMenuOpen && deltaX >= SWIPE_THRESHOLD && !gestureHandled) {
        gestureHandled = true;
        openSideNavigation();

        return;
      }

      /* SWIPE LEFT: CLOSE MENU */

      if (isMenuOpen && (startedInsideDrawer || startedOnOverlay) && deltaX <= -SWIPE_THRESHOLD && !gestureHandled) {
        gestureHandled = true;
        closeSideNavigation();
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

  window.addEventListener("touchend", resetGesture, {
    passive: true,
    capture: true,
  });

  window.addEventListener("touchcancel", resetGesture, {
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
}

/* ---------------------------------------------------------
   INITIALIZE NAVIGATION
--------------------------------------------------------- */

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAll4WinsNavigation);
} else {
  initAll4WinsNavigation();
}

/* =========================================================
   2. BACK TO TOP BUTTON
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
   3. DYNAMIC NEWS SLIDERS
   Original functionality preserved
========================================================= */

// Slider functionality (works for static or dynamically added sliders)

function initSliders(root = document) {
  const sliders = root.classList && root.classList.contains("slider") ? [root] : root.querySelectorAll(".slider");

  sliders.forEach((sliderContainer) => {
    const slider = sliderContainer.querySelector(".slider-wrapper");

    const backBtn = sliderContainer.querySelector(".back-btn");

    const forthBtn = sliderContainer.querySelector(".forth-btn");

    const rangeInput = sliderContainer.querySelector(".slider-range");

    if (!slider || !backBtn || !forthBtn) return;

    const updateBoxWidth = () => {
      const newsBox = slider.querySelector(".news-box");

      return newsBox ? newsBox.offsetWidth + parseInt(getComputedStyle(newsBox).marginRight) : 515;
    };

    let boxWidth = updateBoxWidth();
    let totalWidth = slider.scrollWidth;

    /* Recalculate on resize */

    const resizeHandler = () => {
      boxWidth = updateBoxWidth();
      totalWidth = slider.scrollWidth;
    };

    window.addEventListener("resize", resizeHandler);

    /* Back button */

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

    /* Forward button */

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

    /* Swipe support */

    let startX = null;

    slider.addEventListener("touchstart", (e) => {
      startX = e.touches[0].clientX;
    });

    slider.addEventListener("touchmove", (e) => {
      if (startX === null) return;

      const diff = startX - e.touches[0].clientX;

      if (Math.abs(diff) > 30) {
        e.preventDefault();

        if (window.innerWidth < 768) {
          if (diff > 50) {
            slider.scrollLeft + slider.offsetWidth >= totalWidth
              ? slider.scrollTo({
                  left: 0,
                  behavior: "smooth",
                })
              : slider.scrollBy({
                  left: boxWidth,
                  behavior: "smooth",
                });
          } else if (diff < -50) {
            slider.scrollLeft <= 0
              ? slider.scrollTo({
                  left: totalWidth - slider.offsetWidth,
                  behavior: "smooth",
                })
              : slider.scrollBy({
                  left: -boxWidth,
                  behavior: "smooth",
                });
          }
        } else {
          if (diff > 50) {
            slider.scrollBy({
              left: boxWidth,
              behavior: "smooth",
            });
          }

          if (diff < -50) {
            slider.scrollBy({
              left: -boxWidth,
              behavior: "smooth",
            });
          }
        }

        startX = e.touches[0].clientX;
      }
    });

    slider.addEventListener("touchend", () => {
      startX = null;
    });

    /* Range input (desktop only) */

    if (rangeInput && window.innerWidth >= 768) {
      let isDragging = false;

      const updateRange = () => {
        if (!isDragging) {
          rangeInput.value = (slider.scrollLeft / (totalWidth - slider.offsetWidth)) * 100;
        }
      };

      slider.addEventListener("scroll", updateRange);

      rangeInput.addEventListener("mousedown", () => (isDragging = true));

      rangeInput.addEventListener("touchstart", () => (isDragging = true));

      document.addEventListener("mouseup", () => (isDragging = false));

      document.addEventListener("touchend", () => (isDragging = false));

      rangeInput.addEventListener("input", () => {
        slider.scrollTo({
          left: (rangeInput.value / 100) * (totalWidth - slider.offsetWidth),
          behavior: "smooth",
        });
      });
    }
  });
}

/* =========================================================
   4. CASINO NAME NORMALIZATION
   Original functionality preserved
========================================================= */

// Normalize string helper (remove special characters and lowercase)

function normalize(str) {
  return str ? str.toLowerCase().replace(/[^a-z0-9]/g, "") : "";
}

/* =========================================================
   5. NEWS-ARTICLE PROMO PAGE LOGIC
   Original functionality preserved
========================================================= */

document.addEventListener("DOMContentLoaded", async () => {
  const path = window.location.pathname;

  const promoMatch = path.match(/News-Articles\/([^/]+)/i);

  if (!promoMatch) {
    // Not a promo page: initialize all sliders normally.
    initSliders();

    return;
  }

  const casinoRaw = promoMatch[1].split(/[-_]/)[0];

  const normalizedCasinoUrl = normalize(casinoRaw);

  console.log("Promo page detected. Casino name (normalized):", normalizedCasinoUrl);

  let targetContainer = document.querySelector("#promo-content") || document.querySelector("main");

  if (!targetContainer) return;

  try {
    const response = await fetch("/News/");

    if (!response.ok) {
      throw new Error("Failed to fetch news page");
    }

    const html = await response.text();

    const parser = new DOMParser();

    const doc = parser.parseFromString(html, "text/html");

    // Find slider dynamically using normalized comparison.

    const sliders = Array.from(doc.querySelectorAll(".slider"));

    const slider = sliders.find((s) => normalize(s.dataset.casino) === normalizedCasinoUrl);

    if (!slider) {
      console.log(`No slider found for casino: ${normalizedCasinoUrl}`);

      return;
    }

    const clonedSlider = slider.cloneNode(true);

    targetContainer.appendChild(clonedSlider);

    // Initialize slider functionality for cloned slider.

    initSliders(clonedSlider);

    console.log("Slider appended and initialized for", normalizedCasinoUrl);
  } catch (err) {
    console.error("Error loading casino slider:", err);
  }
});
