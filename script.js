/**
 * ============================================================
 * ELITE GAME MODS — script.js
 * ============================================================
 * Architecture: Module-style IIFE pattern. All logic is grouped
 * into named init functions, each responsible for one feature.
 * A single DOMContentLoaded listener at the bottom boots them all.
 *
 * Module map:
 *  1. initCanvas()          — animated bg grid + particles
 *  2. initNavbar()          — scroll state + hamburger menu
 *  3. animateCounters()     — hero stat number count-up
 *  4. animatePlaceholder()  — search input cycling placeholder
 *  5. initSearch()          — live filter + tag pills
 *  6. initScrollReveal()    — IntersectionObserver card reveal
 *  7. initCarousel()        — featured carousel nav + autoplay
 *  8. initFAQ()             — accordion open/close
 *  9. initModal()           — open / close / step navigation
 * 10. showToast()           — notification helper
 * 11. initToastLoop()       — periodic activity toasts
 * ============================================================
 */

'use strict';

/* ── CONSTANTS ───────────────────────────────────────────── */

/** Games cycled in the search placeholder animation */
const SEARCH_SUGGESTIONS = [
  'Search games...',
  'Try "PUBG Mobile"...',
  'Try "Free Fire"...',
  'Try "Genshin Impact"...',
  'Try "Minecraft"...',
  'Try "FIFA Mobile"...',
  'Try "COD Mobile"...',
];

/** Names shown in periodic toast notifications */
const TOAST_NAMES = [
  'Alex_GG', 'ProGamer99', 'ShadowByte', 'NightWolf', 'CyberX',
  'Striker07', 'BladeRunner', 'PhoenixRise', 'DarkMatter', 'VortexPro',
];

/** Games shown in toast notifications */
const TOAST_GAMES = [
  'PUBG Mobile', 'Free Fire', 'Genshin Impact',
  'COD Mobile', 'Minecraft', 'Brawl Stars', 'FIFA Mobile',
];


/* ══════════════════════════════════════════════════════════
   1. CANVAS — ANIMATED BACKGROUND
   ══════════════════════════════════════════════════════════
   Draws two layers on every animation frame:
     A) A scrolling dot-grid (gives a "radar" / sci-fi feel)
     B) Floating particles that drift upward slowly

   Performance notes:
   - Uses requestAnimationFrame (synced to display refresh)
   - Canvas is position:fixed so it only renders once for
     the whole page scroll — no per-section overhead
   - Particle count is capped and scales with screen width
*/
function initCanvas() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');

  // ── Resize handler
  // Canvas resolution must match physical pixels.
  // Without this, it looks blurry on retina displays.
  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  resize();
  window.addEventListener('resize', resize);

  // ── Particle system setup
  const PARTICLE_COUNT = Math.min(60, Math.floor(window.innerWidth / 22));

  /**
   * Creates a single particle with randomized starting state.
   * Called once per particle on init, and again when a particle
   * drifts off the top of the screen (recycled, not deleted).
   */
  function createParticle() {
    return {
      x:       Math.random() * canvas.width,
      y:       Math.random() * canvas.height,
      size:    Math.random() * 2 + 0.4,
      speedX:  (Math.random() - 0.5) * 0.3,
      speedY:  -(Math.random() * 0.4 + 0.1), // always drifts upward
      opacity: Math.random() * 0.5 + 0.1,
      // Each particle gets a random accent colour
      hue: [180, 160, 270][Math.floor(Math.random() * 3)], // blue / green / purple
    };
  }

  const particles = Array.from({ length: PARTICLE_COUNT }, createParticle);

  // ── Grid configuration
  // The grid scrolls slowly using an offset that increments each frame.
  let gridOffset = 0;
  const GRID_SIZE   = 48;   // pixels between grid lines
  const GRID_COLOUR = 'rgba(0, 200, 255, 0.04)';

  // ── Main render loop
  function draw() {
    // Clear the entire canvas each frame
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // — Draw scrolling dot-grid —
    // We draw dots at grid intersections instead of full lines.
    // Offset drifts the grid diagonally for a subtle motion effect.
    gridOffset = (gridOffset + 0.15) % GRID_SIZE;

    ctx.fillStyle = GRID_COLOUR;
    for (let x = -GRID_SIZE + gridOffset; x < canvas.width + GRID_SIZE; x += GRID_SIZE) {
      for (let y = -GRID_SIZE + gridOffset; y < canvas.height + GRID_SIZE; y += GRID_SIZE) {
        ctx.beginPath();
        ctx.arc(x, y, 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // — Draw particles —
    particles.forEach(p => {
      // Move the particle
      p.x += p.speedX;
      p.y += p.speedY;

      // Recycle particle when it drifts off the top
      if (p.y < -10) {
        Object.assign(p, createParticle(), {
          y: canvas.height + 10, // restart from the bottom
        });
      }

      // Draw a glowing dot
      const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3);
      gradient.addColorStop(0, `hsla(${p.hue}, 100%, 65%, ${p.opacity})`);
      gradient.addColorStop(1, `hsla(${p.hue}, 100%, 65%, 0)`);

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }

  draw();
}


/* ══════════════════════════════════════════════════════════
   2. NAVBAR
   ══════════════════════════════════════════════════════════
   Two responsibilities:
     A) Scroll-state: adds .scrolled to navbar when page
        scrolls past 40px (triggers darker bg in CSS)
     B) Hamburger: toggles mobile menu open/close
        + updates aria-expanded for accessibility
*/
function initNavbar() {
  const navbar      = document.getElementById('navbar');
  const hamburger   = document.getElementById('nav-hamburger');
  const navLinks    = document.getElementById('nav-links');

  if (!navbar) return;

  // A) Scroll state
  const scrollThreshold = 40;

  function onScroll() {
    navbar.classList.toggle('scrolled', window.scrollY > scrollThreshold);
  }

  window.addEventListener('scroll', onScroll, { passive: true });

  // B) Hamburger toggle
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      hamburger.classList.toggle('open', isOpen);
      hamburger.setAttribute('aria-expanded', String(isOpen));
    });

    // Close menu when a nav link is clicked (smooth scroll handles the rest)
    navLinks.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });

    // Close menu when clicking outside
    document.addEventListener('click', e => {
      if (!navbar.contains(e.target)) {
        navLinks.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      }
    });
  }
}


/* ══════════════════════════════════════════════════════════
   3. COUNTER ANIMATION
   ══════════════════════════════════════════════════════════
   Counts stat numbers from 0 up to their data-target value.
   Uses an easing function so it decelerates near the end,
   which feels much more natural than a linear count.

   Elements need: data-target="2400000" data-suffix="+"
*/
function animateCounters() {
  const counters = document.querySelectorAll('.stat-num[data-target]');

  counters.forEach(el => {
    const target   = parseInt(el.dataset.target, 10);
    const suffix   = el.dataset.suffix || '';
    const duration = 1800; // ms total animation time
    let   startTime = null;

    /**
     * Ease-out cubic function — fast start, slow finish.
     * t = progress 0–1, returns eased value 0–1.
     */
    function easeOut(t) {
      return 1 - Math.pow(1 - t, 3);
    }

    /**
     * Format large numbers with K/M abbreviations.
     * 2400000 → "2.4M", 340 → "340"
     */
    function formatNum(n) {
      if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
      if (n >= 1_000)     return Math.round(n / 1_000) + 'K';
      return Math.round(n).toString();
    }

    function tick(timestamp) {
      if (!startTime) startTime = timestamp;
      const elapsed  = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased    = easeOut(progress);
      const current  = Math.round(eased * target);

      el.textContent = formatNum(current) + suffix;

      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    }

    // Only start once hero section enters viewport
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        requestAnimationFrame(tick);
        observer.disconnect();
      }
    }, { threshold: 0.5 });

    observer.observe(el);
  });
}


/* ══════════════════════════════════════════════════════════
   4. SEARCH PLACEHOLDER ANIMATION
   ══════════════════════════════════════════════════════════
   Cycles placeholder text through SEARCH_SUGGESTIONS array.
   Uses a typewriter effect: character-by-character reveal,
   brief pause, then character-by-character erase.

   Only runs when the input is NOT focused (user is not typing).
*/
function animatePlaceholder() {
  const input = document.getElementById('search-input');
  if (!input) return;

  let   currentIndex = 0;
  let   charIndex    = 0;
  let   isDeleting   = false;
  let   timeoutId    = null;

  function type() {
    const current = SEARCH_SUGGESTIONS[currentIndex];

    if (isDeleting) {
      // Erase one character
      charIndex--;
      input.placeholder = current.slice(0, charIndex);
    } else {
      // Type one character
      charIndex++;
      input.placeholder = current.slice(0, charIndex);
    }

    // Decide next action + delay
    let delay = isDeleting ? 40 : 80;

    if (!isDeleting && charIndex === current.length) {
      // Finished typing — pause then start deleting
      delay = 1800;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      // Finished deleting — move to next suggestion
      isDeleting = false;
      currentIndex = (currentIndex + 1) % SEARCH_SUGGESTIONS.length;
      delay = 300;
    }

    timeoutId = setTimeout(type, delay);
  }

  // Pause animation while input is focused
  input.addEventListener('focus',  () => clearTimeout(timeoutId));
  input.addEventListener('blur',   () => {
    if (!input.value) {
      charIndex  = 0;
      isDeleting = false;
      type();
    }
  });

  // Start after a short initial delay
  setTimeout(type, 1200);
}


/* ══════════════════════════════════════════════════════════
   5. SEARCH & FILTER
   ══════════════════════════════════════════════════════════
   Two filter mechanisms that work together:
     A) Text input → filters cards by game name
     B) Tag pills  → filters cards by genre (data-genre attr)

   When both are active, both conditions must match (AND logic).
   The "no results" empty state shows when nothing matches.
*/
function initSearch() {
  const input         = document.getElementById('search-input');
  const clearBtn      = document.getElementById('search-clear');
  const clearSearchBtn= document.getElementById('clear-search-btn');
  const tagButtons    = document.querySelectorAll('.search-tag');
  const cards         = document.querySelectorAll('.game-card');
  const noResults     = document.getElementById('no-results');
  const noResultsText = document.getElementById('no-results-query');

  if (!input) return;

  let activeGenre = ''; // empty string = show all
  let searchQuery = '';

  /**
   * Core filter function.
   * Runs on every keystroke and tag click.
   * A card is shown if:
   *   - its title contains the search text (case-insensitive), AND
   *   - its data-genre contains the active genre tag
   */
  function filterCards() {
    const q     = searchQuery.toLowerCase().trim();
    const genre = activeGenre.toLowerCase();
    let   visibleCount = 0;

    cards.forEach(card => {
      const name      = (card.dataset.game  || '').toLowerCase();
      const cardGenre = (card.dataset.genre || '').toLowerCase();

      const matchesSearch = !q     || name.includes(q);
      const matchesGenre  = !genre || cardGenre.includes(genre);

      if (matchesSearch && matchesGenre) {
        card.classList.remove('hidden');
        visibleCount++;
      } else {
        card.classList.add('hidden');
      }
    });

    // Show/hide empty state
    if (noResults) {
      noResults.hidden = visibleCount > 0;
      if (noResultsText) {
        noResultsText.textContent = q || genre;
      }
    }
  }

  // A) Text input
  input.addEventListener('input', () => {
    searchQuery = input.value;
    // Show/hide clear button
    if (clearBtn) clearBtn.hidden = !searchQuery;
    filterCards();
  });

  // Clear button inside input
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      input.value = '';
      searchQuery = '';
      clearBtn.hidden = true;
      filterCards();
      input.focus();
    });
  }

  // Clear button in empty state
  if (clearSearchBtn) {
    clearSearchBtn.addEventListener('click', () => {
      input.value = '';
      searchQuery = '';
      activeGenre = '';
      if (clearBtn) clearBtn.hidden = true;
      tagButtons.forEach(t => t.classList.remove('active'));
      const allTag = document.querySelector('.search-tag[data-query=""]');
      if (allTag) allTag.classList.add('active');
      filterCards();
    });
  }

  // B) Tag pills
  tagButtons.forEach(tag => {
    tag.addEventListener('click', () => {
      // Update active tag styling
      tagButtons.forEach(t => t.classList.remove('active'));
      tag.classList.add('active');

      // Set genre filter (empty = all)
      activeGenre = tag.dataset.query || '';
      filterCards();
    });
  });
}


/* ══════════════════════════════════════════════════════════
   6. SCROLL REVEAL
   ══════════════════════════════════════════════════════════
   Uses IntersectionObserver to detect when .reveal-card or
   .step-card elements enter the viewport, then adds .visible
   which triggers the CSS transition (translate + opacity).

   Why IntersectionObserver instead of scroll events?
   - No layout thrash (doesn't read scrollY repeatedly)
   - Fires off the main thread
   - Automatically disconnects after all elements are revealed
     (garbage-collection friendly)
*/
function initScrollReveal() {
  const targets = document.querySelectorAll('.reveal-card, .step-card');

  if (!targets.length) return;

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          // Unobserve — the element only needs to animate in once
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,   // trigger when 12% of the element is visible
      rootMargin: '0px', // no margin
    }
  );

  targets.forEach(el => observer.observe(el));
}


/* ══════════════════════════════════════════════════════════
   7. CAROUSEL
   ══════════════════════════════════════════════════════════
   Three sub-features:
     A) Arrow button navigation (smooth scroll by card width)
     B) Touch/mouse drag to scroll on mobile
     C) Autoplay — auto-scrolls every 4s when not interacted with
     D) Dot indicators — update active dot based on scroll position
*/
function initCarousel() {
  const track    = document.getElementById('carousel-track');
  const prevBtn  = document.getElementById('carousel-prev');
  const nextBtn  = document.getElementById('carousel-next');
  const dotsWrap = document.getElementById('carousel-dots');

  if (!track) return;

  const dots  = dotsWrap ? Array.from(dotsWrap.querySelectorAll('.c-dot')) : [];
  let autoplayTimer = null;

  // ── A) Arrow navigation ──
  // Gets the width of one card (+ its gap) to scroll exactly one card
  function getScrollStep() {
    const card = track.querySelector('.featured-card');
    if (!card) return 220;
    const style = window.getComputedStyle(track);
    const gap   = parseInt(style.gap || style.columnGap || '16', 10);
    return card.offsetWidth + gap;
  }

  function scrollTo(direction) {
    const step = getScrollStep();
    track.scrollBy({ left: direction * step, behavior: 'smooth' });
    resetAutoplay();
  }

  if (prevBtn) prevBtn.addEventListener('click', () => scrollTo(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => scrollTo(+1));

  // ── B) Touch/drag scrolling ──
  // Tracks pointer start position and calculates drag delta.
  // Using pointer events covers both touch and mouse drag.
  let isDragging   = false;
  let dragStartX   = 0;
  let scrollStartX = 0;

  // Drag threshold — pointer must move more than this many px
  // before we treat it as a drag (vs a click on a child link).
  const DRAG_THRESHOLD = 6;
  let hasDragged = false;

  track.addEventListener('pointerdown', e => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    isDragging   = true;
    hasDragged   = false;
    dragStartX   = e.clientX;
    scrollStartX = track.scrollLeft;
    // No setPointerCapture — that blocks child <a> clicks
  });

  track.addEventListener('pointermove', e => {
    if (!isDragging) return;
    const delta = dragStartX - e.clientX;
    // Only start scrolling once threshold is exceeded
    if (!hasDragged && Math.abs(delta) < DRAG_THRESHOLD) return;
    hasDragged = true;
    track.style.cursor = 'grabbing';
    track.scrollLeft = scrollStartX + delta;
    e.preventDefault();
  });

  track.addEventListener('pointerup', e => {
    isDragging = false;
    track.style.cursor = '';
    if (hasDragged) e.stopPropagation();
    hasDragged = false;
    resetAutoplay();
  });

  // Block link clicks that were actually drag-ends (capture phase)
  track.addEventListener('click', e => {
    if (hasDragged) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  // ── C) Autoplay ──
  function startAutoplay() {
    autoplayTimer = setInterval(() => {
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (track.scrollLeft >= maxScroll - 4) {
        // Wrap back to start
        track.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        scrollTo(+1);
      }
    }, 4000);
  }

  function resetAutoplay() {
    clearInterval(autoplayTimer);
    startAutoplay();
  }

  // Pause autoplay on hover
  track.addEventListener('mouseenter', () => clearInterval(autoplayTimer));
  track.addEventListener('mouseleave', resetAutoplay);

  startAutoplay();

  // ── D) Dot indicators ──
  // Recalculates the active dot whenever the scroll position changes.
  // Uses requestAnimationFrame to throttle rapid scroll events.
  let scrollRafId = null;

  function updateDots() {
    if (!dots.length) return;
    const step        = getScrollStep();
    const activeIndex = Math.round(track.scrollLeft / step);
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i === activeIndex);
    });
  }

  track.addEventListener('scroll', () => {
    if (scrollRafId) cancelAnimationFrame(scrollRafId);
    scrollRafId = requestAnimationFrame(updateDots);
  }, { passive: true });

  updateDots(); // initial state
}


/* ══════════════════════════════════════════════════════════
   8. FAQ ACCORDION
   ══════════════════════════════════════════════════════════
   Classic accordion: one item open at a time.
   Animates height by setting max-height to the scrollHeight
   of the content (so the transition knows the target height).

   Why max-height instead of height?
   - CSS can't transition to height: auto
   - max-height can transition from 0 to a fixed large value,
     but that causes uneven animation timing.
   - Setting max-height to the exact scrollHeight gives a
     perfectly timed animation in both directions.
*/
function initFAQ() {
  const items = document.querySelectorAll('.faq-item');

  items.forEach(item => {
    const questionBtn = item.querySelector('.faq-q');
    const answer      = item.querySelector('.faq-a');

    if (!questionBtn || !answer) return;

    questionBtn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      // Close all other items first (accordion behaviour)
      items.forEach(other => {
        if (other !== item && other.classList.contains('open')) {
          other.classList.remove('open');
          const otherQ = other.querySelector('.faq-q');
          const otherA = other.querySelector('.faq-a');
          if (otherQ) otherQ.setAttribute('aria-expanded', 'false');
          if (otherA) otherA.style.maxHeight = '0';
        }
      });

      // Toggle this item
      if (isOpen) {
        item.classList.remove('open');
        questionBtn.setAttribute('aria-expanded', 'false');
        answer.style.maxHeight = '0';
      } else {
        item.classList.add('open');
        questionBtn.setAttribute('aria-expanded', 'true');
        // Set max-height to the exact content height for smooth animation
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });
}


/* ══════════════════════════════════════════════════════════
   9. MODAL SYSTEM
   ══════════════════════════════════════════════════════════
   Manages a two-step platform selection modal.

   Public API (used internally):
     openModal(gameTitle)  — opens modal with game context
     closeModal()          — closes modal, resets to step 1
     goToStep(n)           — transitions between step panels

   Accessibility features:
     - aria-hidden toggled on overlay
     - Focus trapped inside modal while open
     - Escape key closes modal
     - Focus returns to the trigger element on close

   Step flow:
     Step 1: User selects platform tile (Android / iOS / PC)
       → stores selection, populates step 2 header
       → calls goToStep(2)
     Step 2: Shows content summary for game + platform
       → "View all resources" is the final action (placeholder)
       → "Back" button returns to step 1
*/
function initModal() {
  const overlay        = document.getElementById('platform-modal');
  const closeBtn       = document.getElementById('modal-close');
  const modalTitle     = document.getElementById('modal-title');
  const step1          = document.getElementById('m-step-1');
  const step2          = document.getElementById('m-step-2');
  const platformTiles  = document.querySelectorAll('.platform-tile');
  const chosenGame     = document.getElementById('m-chosen-game');
  const chosenPlatform = document.getElementById('m-chosen-platform');
  const backBtn        = document.getElementById('btn-step-back');
  const accessBtn      = document.getElementById('btn-access-content');
  const dots           = document.querySelectorAll('.m-dot');

  if (!overlay) return;

  let currentGameTitle = '';
  let focusTrigger     = null; // element that opened the modal (for focus return)

  // ── Open modal ──
  function openModal(gameTitle) {
    currentGameTitle = gameTitle || 'Game Resources';

    // Set the game name in the modal header
    if (modalTitle) modalTitle.textContent = currentGameTitle;

    // Reset to step 1
    goToStep(1);

    // Show overlay
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');

    // Move focus to close button (accessibility)
    setTimeout(() => {
      if (closeBtn) closeBtn.focus();
    }, 100);

    // Prevent body scroll behind modal
    document.body.style.overflow = 'hidden';
  }

  // ── Close modal ──
  function closeModal() {
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');

    // Restore body scroll
    document.body.style.overflow = '';

    // Return focus to the element that triggered the modal
    if (focusTrigger) {
      focusTrigger.focus();
      focusTrigger = null;
    }

    // Reset platform tile selection styles
    platformTiles.forEach(t => t.classList.remove('selected'));
  }

  // ── Navigate between steps ──
  function goToStep(n) {
    const allSteps = [step1, step2];

    allSteps.forEach((s, i) => {
      if (!s) return;
      s.classList.toggle('active', i + 1 === n);
    });

    // Update stepper dots
    dots.forEach((dot, i) => {
      dot.classList.toggle('active', i + 1 <= n);
    });
  }

  // ── Event: All [data-modal] triggers on the page ──
  // Instead of targeting each button individually, we use
  // event delegation on the document — catches dynamically
  // added buttons too.
  document.addEventListener('click', e => {
    const trigger = e.target.closest('[data-modal]');
    if (!trigger) return;

    const targetModal = trigger.dataset.modal;
    if (targetModal !== 'platform-modal') return;

    focusTrigger = trigger;
    const gameTitle = trigger.dataset.game || '';
    openModal(gameTitle);
  });

  // ── Event: Close button ──
  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }

  // ── Event: Click overlay background to close ──
  overlay.addEventListener('click', e => {
    // Only close if the click is directly on the overlay (not inside modal-box)
    if (e.target === overlay) closeModal();
  });

  // ── Event: Escape key to close ──
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) {
      closeModal();
    }
  });

  // ── Event: Platform tile selection (step 1 → step 2) ──
  platformTiles.forEach(tile => {
    tile.addEventListener('click', () => {
      const platform = tile.dataset.platform;

      // Visual feedback — highlight selected tile briefly
      platformTiles.forEach(t => t.classList.remove('selected'));
      tile.classList.add('selected');

      // Populate step 2 with selections
      if (chosenGame)     chosenGame.textContent     = currentGameTitle;
      if (chosenPlatform) chosenPlatform.textContent = platform;

      // Advance to step 2 after a brief pause (lets user see the selection)
      setTimeout(() => goToStep(2), 250);
    });
  });

  // ── Event: Back button (step 2 → step 1) ──
  if (backBtn) {
    backBtn.addEventListener('click', () => {
      platformTiles.forEach(t => t.classList.remove('selected'));
      goToStep(1);
    });
  }

  // ── Event: Access content button (placeholder) ──
  // In a real app, this would navigate to the resource page.
  // Here it closes the modal and shows a toast confirmation.
  if (accessBtn) {
    accessBtn.addEventListener('click', () => {
      const platform = chosenPlatform ? chosenPlatform.textContent : 'your platform';
      closeModal();
      showToast(
        `📂 Browsing ${currentGameTitle} resources for ${platform}`,
        4000
      );
    });
  }

  // ── Focus trap ──
  // Keeps keyboard focus cycling inside the modal while it's open.
  // Prevents users tabbing into the background page.
  overlay.addEventListener('keydown', e => {
    if (e.key !== 'Tab' || !overlay.classList.contains('open')) return;

    // Collect all focusable elements inside the modal
    const focusable = Array.from(
      overlay.querySelectorAll(
        'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
    ).filter(el => !el.closest('[hidden]'));

    if (!focusable.length) return;

    const first = focusable[0];
    const last  = focusable[focusable.length - 1];

    if (e.shiftKey) {
      // Shift+Tab: if on first element, wrap to last
      if (document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    } else {
      // Tab: if on last element, wrap to first
      if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}


/* ══════════════════════════════════════════════════════════
   10. TOAST NOTIFICATIONS
   ══════════════════════════════════════════════════════════
   Creates and displays a non-blocking notification strip
   at the bottom-left of the viewport.

   Usage:
     showToast('Message text', durationMs)

   The toast auto-removes itself after `duration` ms.
   The .removing class triggers the CSS exit animation
   before the element is actually removed from the DOM.
*/
function showToast(message, duration = 3500) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  // Create toast element
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  toast.innerHTML = `
    <i class="fa-solid fa-circle-check toast-icon" aria-hidden="true"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  // Schedule removal
  const removeTimer = setTimeout(() => {
    toast.classList.add('removing');
    // Wait for exit animation to finish before removing from DOM
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  }, duration);

  // Allow manual dismiss (click)
  toast.addEventListener('click', () => {
    clearTimeout(removeTimer);
    toast.classList.add('removing');
    toast.addEventListener('animationend', () => toast.remove(), { once: true });
  });
}


/* ══════════════════════════════════════════════════════════
   11. PERIODIC ACTIVITY TOASTS
   ══════════════════════════════════════════════════════════
   Shows random "someone is browsing X" toasts periodically
   to signal platform activity.

   Fires after initial delay, then on a randomised interval
   (8–16s) to feel natural rather than mechanical.
*/
function initToastLoop() {
  function randomItem(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function fireToast() {
    const name = randomItem(TOAST_NAMES);
    const game = randomItem(TOAST_GAMES);
    showToast(`${name} is browsing ${game} resources`, 3500);

    // Re-schedule at a random interval
    const nextDelay = 8000 + Math.random() * 8000;
    setTimeout(fireToast, nextDelay);
  }

  // First toast after 5 seconds
  setTimeout(fireToast, 5000);
}


/* ══════════════════════════════════════════════════════════
   BOOT — DOMContentLoaded
   ══════════════════════════════════════════════════════════
   Single entry point. All init functions are called here
   in order of visual priority (above-fold first).

   Wrapping everything in DOMContentLoaded ensures the DOM
   is fully parsed before any querySelector calls run.
*/
document.addEventListener('DOMContentLoaded', () => {

  initCanvas();          // 1. Background animation — first, no layout dependency
  initNavbar();          // 2. Navbar scroll + hamburger
  animateCounters();     // 3. Hero stat numbers
  animatePlaceholder();  // 4. Search typewriter effect
  initSearch();          // 5. Live filter + tag pills
  initScrollReveal();    // 6. Scroll-triggered card reveal
  initCarousel();        // 7. Featured carousel
  initFAQ();             // 8. FAQ accordion
  initModal();           // 9. Platform modal system
  initToastLoop();       // 10. Periodic activity toasts

  // ── Smooth anchor scroll polyfill ──
  // Most modern browsers handle scroll-behavior: smooth natively,
  // but this ensures all [href="#..."] links get consistent
  // smooth scrolling with the navbar offset respected.
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (!target) return;

      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

});
