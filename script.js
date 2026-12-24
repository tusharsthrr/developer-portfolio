// =========================================================================
// EmailJS Configuration (Preserved)
// =========================================================================
const EMAILJS_SERVICE_ID = "service_jnu51a3";
const EMAILJS_TEMPLATE_ID = "template_0qbpjdh";
const EMAILJS_PUBLIC_KEY = "gdGSnoW2ltD8i_oVJ";

if (typeof emailjs !== "undefined") {
  emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
}

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isLowPowerDevice = typeof navigator.hardwareConcurrency === "number" && navigator.hardwareConcurrency <= 2;

const body = document.body;
const navToggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".site-nav");
const navOverlay = document.querySelector(".nav-overlay");
const themeToggle = document.querySelector(".theme-toggle");
const navLinks = [...document.querySelectorAll(".site-nav a")];
const revealItems = [...document.querySelectorAll("[data-reveal]")];
const magneticItems = [...document.querySelectorAll(".magnetic")];
const tiltCards = [...document.querySelectorAll(".tilt-card")];

const achievementCarousel = document.querySelector(".achievement-carousel-container");
const achievementSlides = [...document.querySelectorAll(".achievement-slide")];
const prevArrow = document.querySelector(".carousel-arrow.prev");
const nextArrow = document.querySelector(".carousel-arrow.next");
const progressBarFill = document.querySelector(".carousel-progress-fill");
const counterLabel = document.querySelector(".carousel-counter");
const certificateZoom = document.querySelector(".certificate-zoom");
const certificateZoomBody = document.querySelector(".certificate-zoom-body");
const certificateZoomClose = document.querySelector(".certificate-zoom-close");

const webglContainer = document.getElementById("webgl-container");
const canvas = document.getElementById("scene");
const ctx = canvas?.getContext("2d");

const cursorDot = document.querySelector(".cursor-dot");
const cursorRing = document.querySelector(".cursor-ring");

let mousePos = { x: -100, y: -100 };
let ringPos = { x: -100, y: -100 };
let dotPos = { x: -100, y: -100 };
let isCursorInitialized = false;
let lastScrollY = window.scrollY;

let activeCertificateIndex = 0;
let certificateInterval = null;
let autoplayResumeTimeout = null;
let isCertificateTransitioning = false;
let isAchievementVisible = false;
let isWindowLoaded = false;

let width = 0;
let height = 0;
let particles = [];
let particlesActive = true;
let mouse = { x: 0, y: 0, tx: 0, ty: 0, active: false };
let normalizedMouse = { x: 0, y: 0 };

function throttle(func, limit) {
  let inThrottle = false;
  return function (...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      window.setTimeout(() => { inThrottle = false; }, limit);
    }
  };
}

// =========================================================================
// 1. THREE.JS 3D HERO & DEPTH SCENE
// =========================================================================
let threeCleanup = null;

function initThreeScene() {
  if (!webglContainer || typeof THREE === "undefined") return false;
  if (prefersReducedMotion || isLowPowerDevice || window.innerWidth < 768) return false;

  try {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 7.5);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);
    webglContainer.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.55);
    scene.add(ambientLight);

    const blueLight = new THREE.PointLight(0x38bdf8, 2.4, 25);
    blueLight.position.set(4, 3, 5);
    scene.add(blueLight);

    const violetLight = new THREE.PointLight(0xa78bfa, 2.2, 25);
    violetLight.position.set(-4, -3, 4);
    scene.add(violetLight);

    // Hero Geometric Sculpture Group (positioned slightly right on desktop)
    const sculptureGroup = new THREE.Group();
    sculptureGroup.position.set(2.3, 0.15, 0);
    scene.add(sculptureGroup);

    const icoGeo = new THREE.IcosahedronGeometry(1.45, 1);
    const icoWireMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.24
    });
    const outerMesh = new THREE.Mesh(icoGeo, icoWireMat);
    sculptureGroup.add(outerMesh);

    const coreGeo = new THREE.OctahedronGeometry(0.78, 0);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xa78bfa,
      metalness: 0.7,
      roughness: 0.2,
      transparent: true,
      opacity: 0.55
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    sculptureGroup.add(coreMesh);

    const ringGeo1 = new THREE.TorusGeometry(2.05, 0.015, 12, 96);
    const ringMat1 = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.32 });
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI / 2.6;
    ring1.rotation.y = 0.3;
    sculptureGroup.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(2.45, 0.012, 12, 96);
    const ringMat2 = new THREE.MeshBasicMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.22 });
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = -Math.PI / 3;
    ring2.rotation.y = -0.5;
    sculptureGroup.add(ring2);

    // 3D Starfield Particle Cloud
    const starCount = 320;
    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const c1 = new THREE.Color(0x38bdf8);
    const c2 = new THREE.Color(0xa78bfa);
    const c3 = new THREE.Color(0x22d3ee);

    for (let i = 0; i < starCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 22;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 16;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 14 - 2;

      const pick = i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : c3;
      colors[i * 3] = pick.r;
      colors[i * 3 + 1] = pick.g;
      colors[i * 3 + 2] = pick.b;
    }

    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const starMat = new THREE.PointsMaterial({
      size: 0.045,
      vertexColors: true,
      transparent: true,
      opacity: 0.7
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    let rafId = null;
    const clock = new THREE.Clock();

    function renderLoop() {
      rafId = window.requestAnimationFrame(renderLoop);
      if (document.hidden) return;

      const elapsed = clock.getElapsedTime();
      const scrollRatio = Math.min(window.scrollY / (document.documentElement.scrollHeight - window.innerHeight || 1), 1);

      outerMesh.rotation.y = elapsed * 0.16 + normalizedMouse.x * 0.35;
      outerMesh.rotation.x = elapsed * 0.1 + normalizedMouse.y * 0.25;

      coreMesh.rotation.y = -elapsed * 0.28;
      coreMesh.rotation.z = elapsed * 0.18;

      ring1.rotation.z = elapsed * 0.22;
      ring2.rotation.z = -elapsed * 0.15;

      // Subtle floating + scroll depth transition
      sculptureGroup.position.y = 0.15 + Math.sin(elapsed * 0.9) * 0.12 - scrollRatio * 2.4;
      sculptureGroup.position.z = -scrollRatio * 4.0;

      starField.rotation.y = elapsed * 0.02 + normalizedMouse.x * 0.08;
      starField.rotation.x = normalizedMouse.y * 0.05;

      camera.position.x += (normalizedMouse.x * 0.45 - camera.position.x) * 0.04;
      camera.position.y += (-normalizedMouse.y * 0.3 - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    }

    renderLoop();

    const onResize = throttle(() => {
      if (window.innerWidth < 768) {
        renderer.setSize(0, 0);
        return;
      }
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    }, 150);

    window.addEventListener("resize", onResize);

    threeCleanup = () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
    };

    return true;
  } catch (err) {
    console.warn("WebGL 3D scene fallback activated:", err);
    return false;
  }
}

// =========================================================================
// 2. FALLBACK 2D AMBIENT CONSTELLATION CANVAS (if WebGL disabled)
// =========================================================================
function resizeParticlesCanvas() {
  if (!canvas || !ctx) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  if (width < 768 || prefersReducedMotion) {
    particles = [];
    ctx.clearRect(0, 0, width, height);
    return;
  }

  particles = Array.from({ length: 28 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.1,
    vy: (Math.random() - 0.5) * 0.1,
    radius: Math.random() * 1.4 + 0.7,
    color: Math.random() > 0.5 ? "167, 139, 250" : "56, 189, 248",
    opacity: Math.random() * 0.18 + 0.08
  }));
}

function animateParticles() {
  if (!ctx || !canvas) return;
  if (window.innerWidth < 768 || prefersReducedMotion) {
    ctx.clearRect(0, 0, width, height);
    return;
  }
  if (document.hidden || !particlesActive) {
    window.requestAnimationFrame(animateParticles);
    return;
  }

  ctx.clearRect(0, 0, width, height);
  particles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    if (p.x < -10) p.x = width + 10;
    if (p.x > width + 10) p.x = -10;
    if (p.y < -10) p.y = height + 10;
    if (p.y > height + 10) p.y = -10;

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${p.color}, ${p.opacity})`;
    ctx.fill();
  });

  window.requestAnimationFrame(animateParticles);
}

// =========================================================================
// 3. CUSTOM CURSOR & 3D TILT + SPECULAR GLARE
// =========================================================================
function updateCursor() {
  if (prefersReducedMotion || window.matchMedia("(pointer: coarse)").matches) return;

  if (!isCursorInitialized && mousePos.x !== -100) {
    ringPos.x = mousePos.x;
    ringPos.y = mousePos.y;
    dotPos.x = mousePos.x;
    dotPos.y = mousePos.y;
    isCursorInitialized = true;
  }

  ringPos.x += (mousePos.x - ringPos.x) * 0.15;
  ringPos.y += (mousePos.y - ringPos.y) * 0.15;
  dotPos.x += (mousePos.x - dotPos.x) * 0.36;
  dotPos.y += (mousePos.y - dotPos.y) * 0.36;

  const isHovering = body.classList.contains("cursor-hovering");
  if (cursorRing) {
    const scale = isHovering ? 1.55 : 1;
    cursorRing.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%) scale(${scale})`;
  }
  if (cursorDot) {
    const scale = isHovering ? 0.5 : 1;
    cursorDot.style.transform = `translate3d(${dotPos.x}px, ${dotPos.y}px, 0) translate(-50%, -50%) scale(${scale})`;
  }

  window.requestAnimationFrame(updateCursor);
}

function initCursorInteractions() {
  const hoverables = document.querySelectorAll("a, button, input, textarea, .tilt-card");
  hoverables.forEach(item => {
    item.addEventListener("mouseenter", () => body.classList.add("cursor-hovering"), { passive: true });
    item.addEventListener("mouseleave", () => body.classList.remove("cursor-hovering"), { passive: true });
  });
}

function initTiltCards() {
  if (prefersReducedMotion || window.matchMedia("(pointer: coarse)").matches) return;

  tiltCards.forEach(card => {
    let rect = null;
    const maxTilt = parseFloat(card.dataset.tiltMax || "7");

    card.addEventListener("mouseenter", () => {
      rect = card.getBoundingClientRect();
      card.style.transition = "transform 0.12s ease-out";
    }, { passive: true });

    card.addEventListener("mousemove", e => {
      if (!rect) rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const px = (x / rect.width) - 0.5;
      const py = (y / rect.height) - 0.5;

      const rotateY = px * maxTilt * 2;
      const rotateX = -py * maxTilt * 2;

      card.style.setProperty("--mouse-x", `${x}px`);
      card.style.setProperty("--mouse-y", `${y}px`);
      card.style.transform = `perspective(1100px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(6px)`;
    }, { passive: true });

    card.addEventListener("mouseleave", () => {
      rect = null;
      card.style.transition = "transform 0.45s cubic-bezier(0.16, 1, 0.3, 1)";
      card.style.transform = "";
    }, { passive: true });
  });
}

// =========================================================================
// 4. GSAP CHOREOGRAPHY & SCROLL REVEALS
// =========================================================================
function initGSAPAnimations() {
  if (prefersReducedMotion || typeof gsap === "undefined") return;

  if (typeof ScrollTrigger !== "undefined") {
    gsap.registerPlugin(ScrollTrigger);
  }

  // Hero entrance
  gsap.from(".hero-copy > *", {
    y: 26,
    opacity: 0,
    duration: 0.8,
    stagger: 0.09,
    ease: "power3.out",
    clearProps: "transform,opacity"
  });

  gsap.from(".hero-3d-stage", {
    y: 32,
    opacity: 0,
    duration: 0.95,
    delay: 0.25,
    ease: "power3.out",
    clearProps: "transform,opacity"
  });
}

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      entry.target.querySelectorAll("[data-count]").forEach(counter => {
        if (!counter.dataset.done) {
          counter.dataset.done = "true";
          animateCounter(counter);
        }
      });
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  revealItems.forEach(item => revealObserver.observe(item));
} else {
  revealItems.forEach(item => item.classList.add("is-visible"));
}

function animateCounter(counter) {
  const target = Number(counter.dataset.count || 0);
  const duration = 1400;
  const start = performance.now();
  const suffix = counter.dataset.suffix || "";

  if (prefersReducedMotion) {
    counter.textContent = target + suffix;
    return;
  }

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    counter.textContent = Math.round(target * eased);
    if (progress < 1) {
      window.requestAnimationFrame(tick);
    } else {
      counter.textContent = target + suffix;
    }
  }
  window.requestAnimationFrame(tick);
}

// =========================================================================
// 5. PRELOADER
// =========================================================================
function initPreloader() {
  const loadingScreen = document.querySelector(".loading-screen");
  const progressFill = document.querySelector(".loader-progress-fill");
  const progressPercent = document.querySelector(".loader-percentage");
  const statusTextEl = document.querySelector(".loader-status-text");

  if (!loadingScreen) {
    body.classList.remove("is-loading");
    body.classList.add("is-loaded");
    return;
  }

  const statusMessages = [
    "Initializing 3D Environment...",
    "Calibrating Spatial Shaders...",
    "Loading Interactive Showcase...",
    "Ready."
  ];
  let statusIndex = 0;
  let progress = 0;
  const startTime = performance.now();

  const statusInterval = window.setInterval(() => {
    if (progress >= 100) {
      window.clearInterval(statusInterval);
      return;
    }
    if (statusTextEl) {
      statusIndex = (statusIndex + 1) % statusMessages.length;
      statusTextEl.textContent = statusMessages[statusIndex];
    }
  }, 420);

  function finishPreloader() {
    window.clearInterval(statusInterval);
    loadingScreen.classList.add("is-exiting");
    body.classList.remove("is-loading");
    body.classList.add("is-loaded");

    isFaviconPageLoaded = true;
    stopFaviconRotation();
    initGSAPAnimations();

    document.querySelectorAll(".stats-grid [data-count]").forEach(counter => {
      if (!counter.dataset.done) {
        counter.dataset.done = "true";
        animateCounter(counter);
      }
    });

    window.setTimeout(() => {
      loadingScreen.setAttribute("hidden", "");
    }, 650);
  }

  function simulateProgress() {
    const elapsed = performance.now() - startTime;
    const minDurationPassed = elapsed > 900;
    const targetMax = (isWindowLoaded && minDurationPassed) ? 100 : 88;

    if (progress < targetMax) {
      const step = (isWindowLoaded && minDurationPassed) ? (100 - progress) * 0.28 + 2 : 2.6;
      progress = Math.min(progress + step, targetMax);
      if (progressPercent) progressPercent.textContent = `${Math.floor(progress)}%`;
      if (progressFill) progressFill.style.width = `${progress}%`;
    }

    if (progress >= 99.5) {
      if (progressPercent) progressPercent.textContent = "100%";
      if (progressFill) progressFill.style.width = "100%";
      window.setTimeout(finishPreloader, 180);
    } else {
      window.requestAnimationFrame(simulateProgress);
    }
  }

  window.requestAnimationFrame(simulateProgress);
}

// =========================================================================
// 6. CERTIFICATE CAROUSEL & MODAL
// =========================================================================
function startCertificateAutoplay() {
  stopCertificateAutoplay();
  if (prefersReducedMotion) return;
  if ("IntersectionObserver" in window && !isAchievementVisible) return;

  certificateInterval = window.setInterval(() => {
    showCertificate(activeCertificateIndex + 1, false);
  }, 4500);
}

function stopCertificateAutoplay() {
  if (certificateInterval) {
    window.clearInterval(certificateInterval);
    certificateInterval = null;
  }
}

function openCertificateZoom(src, isPdf = false) {
  if (!certificateZoom || !certificateZoomBody) return;
  stopCertificateAutoplay();
  certificateZoomBody.innerHTML = "";

  if (isPdf) {
    const iframe = document.createElement("iframe");
    iframe.src = src;
    iframe.title = "Certificate PDF";
    certificateZoomBody.appendChild(iframe);
  } else {
    const img = document.createElement("img");
    img.src = src;
    img.alt = "Certificate Preview";
    certificateZoomBody.appendChild(img);
  }

  certificateZoom.hidden = false;
  window.requestAnimationFrame(() => certificateZoom.classList.add("is-visible"));
}

function closeCertificateZoom() {
  if (!certificateZoom) return;
  certificateZoom.classList.remove("is-visible");
  window.setTimeout(() => {
    if (!certificateZoom.classList.contains("is-visible")) {
      certificateZoom.hidden = true;
      if (certificateZoomBody) certificateZoomBody.innerHTML = "";
    }
  }, 250);
  startCertificateAutoplay();
}

function showCertificate(index, resetAutoplay = true) {
  if (!achievementSlides.length) return;
  const prevIndex = activeCertificateIndex;
  const targetIndex = (index + achievementSlides.length) % achievementSlides.length;

  const isInitial = !achievementSlides.some(s => s.classList.contains("is-active"));
  if (!isInitial && prevIndex === targetIndex) return;

  achievementSlides.forEach(s => {
    if (s._exitTimer) {
      window.clearTimeout(s._exitTimer);
      s._exitTimer = null;
    }
    s.classList.remove("is-exiting");
  });

  if (!isInitial) {
    const prevSlide = achievementSlides[prevIndex];
    prevSlide.classList.remove("is-active");
    prevSlide.classList.add("is-exiting");
    prevSlide._exitTimer = window.setTimeout(() => {
      prevSlide.classList.remove("is-exiting");
      prevSlide._exitTimer = null;
    }, 500);
  }

  activeCertificateIndex = targetIndex;
  achievementSlides[activeCertificateIndex].classList.add("is-active");

  if (progressBarFill) {
    progressBarFill.style.width = `${((activeCertificateIndex + 1) / achievementSlides.length) * 100}%`;
  }
  if (counterLabel) {
    counterLabel.textContent = `${activeCertificateIndex + 1} / ${achievementSlides.length}`;
  }
  if (resetAutoplay) startCertificateAutoplay();
}

function triggerManualCertificateChange(direction) {
  if (!achievementSlides.length) return;
  stopCertificateAutoplay();
  if (autoplayResumeTimeout) window.clearTimeout(autoplayResumeTimeout);
  showCertificate(activeCertificateIndex + direction, false);
  autoplayResumeTimeout = window.setTimeout(startCertificateAutoplay, 6000);
}

prevArrow?.addEventListener("click", () => triggerManualCertificateChange(-1));
nextArrow?.addEventListener("click", () => triggerManualCertificateChange(1));

achievementCarousel?.addEventListener("mouseenter", stopCertificateAutoplay);
achievementCarousel?.addEventListener("mouseleave", () => {
  if (!autoplayResumeTimeout) startCertificateAutoplay();
});

document.querySelectorAll(".view-cert-modal-btn").forEach(btn => {
  btn.addEventListener("click", e => {
    e.preventDefault();
    e.stopPropagation();
    openCertificateZoom(btn.getAttribute("data-src") || "", btn.getAttribute("data-is-pdf") === "true");
  });
});

certificateZoomClose?.addEventListener("click", closeCertificateZoom);
certificateZoom?.addEventListener("click", e => {
  if (e.target === certificateZoom) closeCertificateZoom();
});

let touchStartX = 0;
achievementCarousel?.addEventListener("touchstart", e => {
  touchStartX = e.changedTouches[0].screenX;
}, { passive: true });
achievementCarousel?.addEventListener("touchend", e => {
  const diff = touchStartX - e.changedTouches[0].screenX;
  if (Math.abs(diff) > 50) triggerManualCertificateChange(diff > 0 ? 1 : -1);
}, { passive: true });

// =========================================================================
// 7. NAVIGATION, THEME TOGGLE & MAGNETIC BUTTONS
// =========================================================================
function setTheme(mode) {
  const isLight = mode === "light";
  body.classList.toggle("light-mode", isLight);
  themeToggle?.setAttribute("aria-pressed", String(isLight));
  themeToggle?.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
  localStorage.setItem("portfolio-theme", mode);
}

themeToggle?.addEventListener("click", event => {
  const nextTheme = body.classList.contains("light-mode") ? "dark" : "light";
  if (!document.startViewTransition || prefersReducedMotion) {
    setTheme(nextTheme);
    return;
  }
  const rect = themeToggle.getBoundingClientRect();
  const x = event.clientX || rect.left + rect.width / 2;
  const y = event.clientY || rect.top + rect.height / 2;
  const endRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

  const transition = document.startViewTransition(() => setTheme(nextTheme));
  transition.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`] },
      { duration: 480, easing: "cubic-bezier(0.4, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" }
    );
  });
});

navToggle?.addEventListener("click", () => {
  const isOpen = body.classList.toggle("nav-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});

navOverlay?.addEventListener("click", () => {
  body.classList.remove("nav-open");
  navToggle?.setAttribute("aria-expanded", "false");
});

nav?.addEventListener("click", e => {
  if (e.target.matches("a")) {
    body.classList.remove("nav-open");
    navToggle?.setAttribute("aria-expanded", "false");
  }
});

if (!prefersReducedMotion && !window.matchMedia("(pointer: coarse)").matches) {
  magneticItems.forEach(item => {
    item.addEventListener("mousemove", e => {
      const rect = item.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      item.style.transform = `translate(${x * 0.14}px, ${y * 0.2}px)`;
    });
    item.addEventListener("mouseleave", () => {
      item.style.transform = "";
    });
  });
}

function initNavObserver() {
  const sections = [...document.querySelectorAll("main section")];
  const map = {};
  navLinks.forEach(link => {
    if (link.hash) map[link.hash.slice(1)] = link;
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(l => l.classList.remove("is-active"));
        if (map[entry.target.id]) map[entry.target.id].classList.add("is-active");
      }
    });
  }, { rootMargin: "-28% 0px -55% 0px", threshold: 0 });

  sections.forEach(sec => observer.observe(sec));
}

function updateHeaderVisibility() {
  const currentScrollY = window.scrollY;
  const isScrollingDown = currentScrollY > lastScrollY;
  const isNearTop = currentScrollY < 90;
  body.classList.toggle("nav-hidden", isScrollingDown && !isNearTop && !body.classList.contains("nav-open"));
  lastScrollY = currentScrollY;
}

// =========================================================================
// 8. ROLE SWITCHER, TIMELINE, PROGRESS & SCROLL BAR
// =========================================================================
function initRoleSwitcher() {
  const items = [...document.querySelectorAll(".role-item")];
  if (!items.length) return;
  let currentIndex = 0;

  window.setInterval(() => {
    if (document.hidden) return;
    const nextIndex = (currentIndex + 1) % items.length;
    const curr = items[currentIndex];
    const next = items[nextIndex];
    curr.classList.remove("active");
    curr.classList.add("exiting");
    next.classList.add("active");
    window.setTimeout(() => curr.classList.remove("exiting"), 500);
    currentIndex = nextIndex;
  }, 2600);
}

function initTimelineProgress() {
  const container = document.querySelector(".purpose-path-container");
  const progress = document.querySelector(".timeline-progress");
  if (!container || !progress) return;

  function update() {
    const rect = container.getBoundingClientRect();
    const trigger = window.innerHeight * 0.65;
    const pct = Math.max(0, Math.min(100, ((trigger - rect.top) / rect.height) * 100));
    progress.style.height = `${pct}%`;
  }

  window.addEventListener("scroll", throttle(update, 20), { passive: true });
  update();
}

function initProgressAnimations() {
  const grid = document.querySelector(".currently-building-grid");
  if (!grid) return;
  const fills = grid.querySelectorAll(".progress-fill");
  const counters = grid.querySelectorAll(".progress-counter");

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      grid.classList.toggle("in-view", entry.isIntersecting);
      if (entry.isIntersecting) {
        const start = performance.now();
        const dur = 1400;
        function tick(now) {
          const p = Math.min((now - start) / dur, 1);
          const ease = 1 - Math.pow(1 - p, 3);
          fills.forEach(f => { f.style.transform = `scaleX(${ease})`; });
          counters.forEach(c => { c.textContent = `${Math.round((parseInt(c.dataset.target || "0", 10)) * ease)}%`; });
          if (p < 1) window.requestAnimationFrame(tick);
        }
        window.requestAnimationFrame(tick);
        observer.unobserve(grid);
      }
    });
  }, { threshold: 0.12 });

  observer.observe(grid);
}

function initScrollProgress() {
  const bar = document.querySelector(".scroll-progress");
  if (!bar) return;
  function update() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
  }
  window.addEventListener("scroll", throttle(update, 16), { passive: true });
  update();
}

// =========================================================================
// 9. EMAILJS CONTACT FORM HANDLER (Preserved)
// =========================================================================
const contactForm = document.querySelector(".contact-form");
if (contactForm) {
  const successMsg = contactForm.querySelector(".form-success-msg");
  const errorMsg = contactForm.querySelector(".form-error-msg");
  const submitBtn = contactForm.querySelector("button[type='submit']");
  const resetFormBtn = contactForm.querySelector(".reset-form-btn");
  const retryFormBtn = contactForm.querySelector(".form-retry-btn");
  const formFields = contactForm.querySelectorAll("input, textarea, button");

  contactForm.addEventListener("submit", event => {
    event.preventDefault();
    errorMsg?.setAttribute("hidden", "true");
    contactForm.classList.add("is-loading");
    formFields.forEach(f => { f.disabled = true; });
    if (submitBtn) submitBtn.textContent = "Sending...";

    const templateParams = {
      name: contactForm.querySelector('[name="name"]').value,
      from_name: contactForm.querySelector('[name="name"]').value,
      email: contactForm.querySelector('[name="email"]').value,
      from_email: contactForm.querySelector('[name="email"]').value,
      message: contactForm.querySelector('[name="message"]').value
    };

    emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams)
      .then(() => {
        contactForm.classList.remove("is-loading");
        contactForm.classList.add("is-success");
        successMsg?.removeAttribute("hidden");
        contactForm.reset();
      })
      .catch(error => {
        console.error("EmailJS Submission Error:", error);
        contactForm.classList.remove("is-loading");
        formFields.forEach(f => { f.disabled = false; });
        if (submitBtn) submitBtn.textContent = "Send Message";
        if (errorMsg) {
          const span = errorMsg.querySelector("span");
          if (span) span.textContent = "Something went wrong. Please check your credentials or try again.";
          errorMsg.removeAttribute("hidden");
        }
      });
  });

  resetFormBtn?.addEventListener("click", () => {
    contactForm.classList.remove("is-success");
    successMsg?.setAttribute("hidden", "true");
    formFields.forEach(f => { f.disabled = false; });
    if (submitBtn) submitBtn.textContent = "Send Message";
  });

  retryFormBtn?.addEventListener("click", () => {
    contactForm.dispatchEvent(new Event("submit", { cancelable: true, bubbles: true }));
  });
}

// =========================================================================
// 10. GLOBAL EVENTS, FAVICON & INITIALIZATION
// =========================================================================
window.addEventListener("mousemove", e => {
  mousePos.x = e.clientX;
  mousePos.y = e.clientY;
  normalizedMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
  normalizedMouse.y = (e.clientY / window.innerHeight) * 2 - 1;
}, { passive: true });

window.addEventListener("mouseleave", () => {
  mousePos.x = -100;
  mousePos.y = -100;
}, { passive: true });

window.addEventListener("keydown", e => {
  if (e.key === "Escape") closeCertificateZoom();
});

window.addEventListener("scroll", throttle(updateHeaderVisibility, 24), { passive: true });
window.addEventListener("load", () => { isWindowLoaded = true; });
window.addEventListener("pagehide", () => { if (threeCleanup) threeCleanup(); });

let isFaviconPageLoaded = false;
let rotationAngle = 0;
let rotationInterval = null;
const faviconLink = document.getElementById("favicon") || document.querySelector("link[rel*='icon']");
const defaultFaviconUrl = "assets/logo/tushar-pfp.svg";

function stopFaviconRotation() {
  if (rotationInterval) {
    window.clearInterval(rotationInterval);
    rotationInterval = null;
  }
  if (faviconLink) faviconLink.href = defaultFaviconUrl;
}

if ("IntersectionObserver" in window) {
  const achSection = document.getElementById("achievement");
  if (achSection) {
    const achObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        isAchievementVisible = entry.isIntersecting;
        if (isAchievementVisible) startCertificateAutoplay();
        else stopCertificateAutoplay();
      });
    }, { threshold: 0.05 });
    achObs.observe(achSection);
  }
}

setTheme(localStorage.getItem("portfolio-theme") || "dark");
const hasWebGL = initThreeScene();
if (!hasWebGL) {
  resizeParticlesCanvas();
  window.requestAnimationFrame(animateParticles);
  window.addEventListener("resize", throttle(resizeParticlesCanvas, 150));
}

if (!prefersReducedMotion) {
  window.requestAnimationFrame(updateCursor);
}

initCursorInteractions();
initTiltCards();
showCertificate(0);
initNavObserver();
initRoleSwitcher();
initTimelineProgress();
initProgressAnimations();
initScrollProgress();
initPreloader();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
