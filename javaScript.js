"use strict";

// more info popUp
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

// news slider
if (document.querySelector(".news-slider") && document.querySelector(".news-wrapper") && document.querySelectorAll(".news-item").length > 0 && document.querySelector(".forth-btn") && document.querySelector(".back-btn")) {
  let currentSlide = 0,
    isDragging = false,
    isTransitioning = false,
    startX = 0,
    currentTranslate = 0,
    previousTranslate = 0,
    autoSlideTimer = null,
    autoSlideDelay = 7000;
  const slides = document.querySelectorAll(".news-item"),
    newsWrapper = document.querySelector(".news-wrapper"),
    firstClone = slides[0].cloneNode(true),
    lastClone = slides[slides.length - 1].cloneNode(true);

  newsWrapper.append(firstClone);
  newsWrapper.prepend(lastClone);
  const allSlides = document.querySelectorAll(".news-item"),
    totalSlides = allSlides.length;

  function setSlideWidth() {
    const sliderWidth = document.querySelector(".news-slider").offsetWidth;
    allSlides.forEach((slide) => (slide.style.width = `${sliderWidth}px`));
    newsWrapper.style.width = `${totalSlides * sliderWidth}px`;
    newsWrapper.style.transform = `translateX(-${(currentSlide + 1) * document.querySelector(".news-slider").offsetWidth}px)`;
  }

  setSlideWidth();
  window.addEventListener("resize", setSlideWidth);

  function updateSlidePosition() {
    newsWrapper.style.transition = "transform 0.5s ease";
    newsWrapper.style.transform = `translateX(-${(currentSlide + 1) * document.querySelector(".news-slider").offsetWidth}px)`;
  }

  function moveToNextSlide() {
    if (isTransitioning) return;
    ((isTransitioning = true), currentSlide++, updateSlidePosition(), newsWrapper.addEventListener("transitionend", handleTransitionEnd));
  }

  function moveToPreviousSlide() {
    if (isTransitioning) return;
    ((isTransitioning = true), currentSlide--, updateSlidePosition(), newsWrapper.addEventListener("transitionend", handleTransitionEnd));
  }

  function handleTransitionEnd() {
    const sliderWidth = document.querySelector(".news-slider").offsetWidth;
    ((isTransitioning = false), (newsWrapper.style.transition = "none"));
    if (currentSlide === totalSlides - 2) currentSlide = 0;
    else if (currentSlide === -1) currentSlide = totalSlides - 3;
    newsWrapper.style.transform = `translateX(-${(currentSlide + 1) * sliderWidth}px)`;
    newsWrapper.removeEventListener("transitionend", handleTransitionEnd);
  }

  function startAutoSlide() {
    stopAutoSlide(); // Clear any previous timers to avoid multiple intervals
    autoSlideTimer = setInterval(() => {
      if (!isDragging && !isTransitioning) moveToNextSlide();
    }, autoSlideDelay);
  }

  function stopAutoSlide() {
    clearInterval(autoSlideTimer);
    autoSlideTimer = null;
  }

  function pauseAutoSlideDuringInteraction() {
    stopAutoSlide();
    setTimeout(startAutoSlide, autoSlideDelay); // Restart auto-slide after interaction
  }

  document.querySelector(".forth-btn").addEventListener("click", () => {
    pauseAutoSlideDuringInteraction();
    moveToNextSlide();
  });

  document.querySelector(".back-btn").addEventListener("click", () => {
    pauseAutoSlideDuringInteraction();
    moveToPreviousSlide();
  });

  function handleTouchStart(e) {
    if (isTransitioning) return;

    stopAutoSlide();

    isDragging = true;

    startX = e.type.includes("mouse") ? e.clientX : e.touches[0].clientX;

    previousTranslate = -(currentSlide + 1) * document.querySelector(".news-slider").offsetWidth;

    currentTranslate = previousTranslate;

    newsWrapper.style.transition = "none";
  }

  function handleTouchMove(e) {
    if (!isDragging) return;
    const currentX = e.type.includes("mouse") ? e.clientX : e.touches[0].clientX;
    currentTranslate = previousTranslate + (currentX - startX);
    newsWrapper.style.transform = `translateX(${currentTranslate}px)`;
  }

  function handleTouchEnd() {
    if (!isDragging) return;

    isDragging = false;

    const sliderWidth = document.querySelector(".news-slider").offsetWidth;
    const movedBy = currentTranslate - previousTranslate;

    // Normal tap — do not change slides
    if (Math.abs(movedBy) < 10) {
      newsWrapper.style.transform = `translateX(${previousTranslate}px)`;
      currentTranslate = previousTranslate;

      startAutoSlide();
      return;
    }

    // Intentional swipe
    if (movedBy < -sliderWidth / 4) {
      moveToNextSlide();
    } else if (movedBy > sliderWidth / 4) {
      moveToPreviousSlide();
    } else {
      updateSlidePosition();
    }

    pauseAutoSlideDuringInteraction();
  }

  ["touchstart", "mousedown"].forEach((evt) => newsWrapper.addEventListener(evt, handleTouchStart));
  ["touchmove", "mousemove"].forEach((evt) => newsWrapper.addEventListener(evt, handleTouchMove));
  ["touchend", "mouseup", "mouseleave"].forEach((evt) => newsWrapper.addEventListener(evt, handleTouchEnd));

  startAutoSlide();
}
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
     NEWS SLIDER DETECTION

     Sliders keep their own touch functionality.
     Browser horizontal gesture protection still applies.
  --------------------------------------------------------- */

  function isHorizontalSlider(target) {
    return target instanceof Element && !!target.closest(".news-slider, .slider, .slider-wrapper, [data-horizontal-swipe]");
  }

  /* ---------------------------------------------------------
     RESET GESTURE
  --------------------------------------------------------- */

  function resetGesture() {
    touchStarted = false;
    gestureAxis = null;
    gestureTarget = null;
    gestureHandled = false;
  }

  /* ---------------------------------------------------------
     ORIGINAL BROWSER SWIPE PROTECTION
     
     Uses window-level touch tracking to avoid the original
     this.touchStartX / window.touchStartX mismatch.

     Horizontal gestures:
     - Prevent browser Back gestures.
     - Prevent browser Forward gestures.

     Vertical gestures:
     - Allow normal page scrolling.
  --------------------------------------------------------- */

  window.addEventListener(
    "touchstart",
    (event) => {
      if (isDesktop() || event.touches.length !== 1) {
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

  /* ---------------------------------------------------------
     UNIFIED HORIZONTAL GESTURE HANDLER

     Original browser protection and new menu gestures
     are handled together.
  --------------------------------------------------------- */

  window.addEventListener(
    "touchmove",
    (event) => {
      if (isDesktop() || !touchStarted || event.touches.length !== 1) {
        return;
      }

      const touch = event.touches[0];

      const deltaX = touch.clientX - touchStartX;
      const deltaY = touch.clientY - touchStartY;

      /* Determine movement direction. */

      if (!gestureAxis) {
        if (Math.abs(deltaX) < AXIS_THRESHOLD && Math.abs(deltaY) < AXIS_THRESHOLD) {
          return;
        }

        gestureAxis = Math.abs(deltaX) > Math.abs(deltaY) ? "horizontal" : "vertical";
      }

      /* Allow vertical scrolling. */

      if (gestureAxis !== "horizontal") return;

      /*
         RESTORED ORIGINAL PROTECTION:

         Prevent default browser horizontal navigation
         in both directions, regardless of screen position.

         This must remain a non-passive listener.
      */

      if (event.cancelable) {
        event.preventDefault();
      }

      /*
         Preserve slider gestures.
         Their own touch handlers still receive the events.
      */

      if (isHorizontalSlider(gestureTarget)) return;

      /* ---------------------------------------------------
         SWIPE RIGHT: OPEN MENU
      --------------------------------------------------- */

      if (!isMenuOpen && deltaX >= SWIPE_THRESHOLD && !gestureHandled) {
        gestureHandled = true;
        openSideNavigation();
        return;
      }

      /* ---------------------------------------------------
         SWIPE LEFT: CLOSE MENU
      --------------------------------------------------- */

      const startedInsideDrawer = sideNavigation.contains(gestureTarget);
      const startedOnOverlay = gestureTarget === overlay;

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

  /* ---------------------------------------------------------
     TOUCH END / CANCEL
  --------------------------------------------------------- */

  window.addEventListener("touchend", resetGesture, {
    passive: true,
    capture: true,
  });

  window.addEventListener("touchcancel", resetGesture, {
    passive: true,
    capture: true,
  });

  /* ---------------------------------------------------------
     BROWSER HISTORY PROTECTION
     
     Original code used two identical popstate handlers.
     One handler is sufficient.

     NOTE: This also affects ordinary browser Back navigation,
     not just touch gestures.
  --------------------------------------------------------- */

  window.addEventListener("popstate", () => {
    history.pushState(null, null, location.href);
  });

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
