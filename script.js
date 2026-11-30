(() => {
  const FRAME_COUNT = 149;
  const FOLDER_PATH = './smooth_video_with_natural_motion_f3b8065b_1080p-ezgif-split';
  const LERP_FACTOR = 0.085; // Inertia damping factor for ultra-smooth scrubbing

  const canvas = document.getElementById('animation-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const images = new Array(FRAME_COUNT);
  let targetProgress = 0;
  let currentProgress = 0;
  let lastRenderedIndex = -1;

  // Format frame URL: ezgif-frame-001.png ... ezgif-frame-149.png
  function getFrameUrl(index) {
    const frameNum = String(index + 1).padStart(3, '0');
    return `${FOLDER_PATH}/ezgif-frame-${frameNum}.png`;
  }

  // Draw image on canvas with responsive framing (keeps face centered on desktop & upper-center on mobile)
  function drawImageCover(img) {
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const cw = canvas.width;
    const ch = canvas.height;
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;

    const isMobile = window.innerWidth <= 768;
    const scale = Math.max(cw / iw, ch / ih);
    const sw = iw * scale;
    const sh = ih * scale;
    const sx = (cw - sw) * 0.5;
    const sy = isMobile ? (ch - sh) * 0.15 : (ch - sh) * 0.5;

    ctx.drawImage(img, 0, 0, iw, ih, sx, sy, sw, sh);
  }

  // Find the closest loaded frame to avoid any flickering or blanks
  function getBestAvailableFrame(targetIndex) {
    if (images[targetIndex] && images[targetIndex].complete && images[targetIndex].naturalWidth > 0) {
      return { img: images[targetIndex], index: targetIndex };
    }

    for (let offset = 1; offset < FRAME_COUNT; offset++) {
      const prev = targetIndex - offset;
      if (prev >= 0 && images[prev] && images[prev].complete && images[prev].naturalWidth > 0) {
        return { img: images[prev], index: prev };
      }
      const next = targetIndex + offset;
      if (next < FRAME_COUNT && images[next] && images[next].complete && images[next].naturalWidth > 0) {
        return { img: images[next], index: next };
      }
    }

    return null;
  }

  // Render a specific frame index
  function renderFrame(index) {
    const best = getBestAvailableFrame(index);
    if (!best) return;

    drawImageCover(best.img);
    lastRenderedIndex = best.index;
  }

  // Resize canvas according to device pixel ratio
  function handleResize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    if (lastRenderedIndex >= 0) {
      renderFrame(lastRenderedIndex);
    }
  }

  // Calculate target scroll progress [0, 1] across entire document scroll
  function updateScrollTarget() {
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (scrollHeight > 0) {
      targetProgress = Math.min(Math.max(window.scrollY / scrollHeight, 0), 1);
    } else {
      targetProgress = 0;
    }
  }

  // Preload all 149 frames progressively
  function preloadImages() {
    const firstImg = new Image();
    firstImg.src = getFrameUrl(0);
    firstImg.onload = () => {
      images[0] = firstImg;
      handleResize();
      renderFrame(0);
    };

    for (let i = 1; i < FRAME_COUNT; i++) {
      const img = new Image();
      img.src = getFrameUrl(i);
      img.onload = () => {
        images[i] = img;
        const currentTargetIndex = Math.min(
          FRAME_COUNT - 1,
          Math.max(0, Math.round(currentProgress * (FRAME_COUNT - 1)))
        );
        if (currentTargetIndex === i) {
          renderFrame(i);
        }
      };
    }
  }

  // Animation frame loop with lerp inertia
  function tick() {
    const delta = targetProgress - currentProgress;

    if (Math.abs(delta) > 0.0001) {
      currentProgress += delta * LERP_FACTOR;
    } else {
      currentProgress = targetProgress;
    }

    const frameIndex = Math.min(
      FRAME_COUNT - 1,
      Math.max(0, Math.round(currentProgress * (FRAME_COUNT - 1)))
    );

    if (frameIndex !== lastRenderedIndex) {
      renderFrame(frameIndex);
    }

    requestAnimationFrame(tick);
  }

  // Mobile Menu Hamburger Toggle
  const mobileToggle = document.getElementById('mobile-menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      const isOpen = navMenu.classList.toggle('open');
      mobileToggle.classList.toggle('active', isOpen);
      mobileToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        mobileToggle.classList.remove('active');
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Active navigation link tracking on scroll
  const sections = document.querySelectorAll('section[id], div[id="skills"]');

  function updateActiveNavLink() {
    let current = 'home';
    const scrollPos = window.scrollY + 250;

    sections.forEach(sec => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        current = sec.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${current}`) {
        link.classList.add('active');
      }
    });
  }

  // Scroll listeners
  window.addEventListener('resize', handleResize, { passive: true });
  window.addEventListener('scroll', () => {
    updateScrollTarget();
    updateActiveNavLink();
  }, { passive: true });

  // Init
  handleResize();
  preloadImages();
  updateScrollTarget();
  currentProgress = targetProgress;
  requestAnimationFrame(tick);
})();
