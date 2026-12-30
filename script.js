// =========================================================================
// EmailJS Configuration (Preserved)
// =========================================================================
const EMAILJS_SERVICE_ID = "service_jnu51a3";
const EMAILJS_TEMPLATE_ID = "template_0qbpjdh";
const EMAILJS_PUBLIC_KEY = "gdGSnoW2ltD8i_oVJ";

if (typeof emailjs !== "undefined") {
  emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
}

let prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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

let activeCertificateIndex = 0;
let certificateInterval = null;
let autoplayResumeTimeout = null;
let isAchievementVisible = false;
const pause = document.querySelector('.pause');
let paused = prefersReducedMotion;
let heroVisible = true;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
body.classList.toggle('motion', !motion.matches);
const intro = document.querySelector('.intro');
if (location.hash && location.hash !== '#home' || scrollY > 0 || prefersReducedMotion) intro.remove();
else {
  const skip = () => {
    intro.remove();
    requestAnimationFrame(syncScene);
    for (const event of ['pointerdown','keydown','scroll']) window.removeEventListener(event,skip);
  };
  intro.addEventListener('animationend', e => { if (e.target === intro) skip(); });
  for (const event of ['pointerdown','keydown','scroll']) window.addEventListener(event,skip,{passive:true});
}

function initTiltCards() {
  if (prefersReducedMotion || window.matchMedia("(pointer: coarse)").matches) return;

  tiltCards.forEach(card => {
    let rect = null;
    const maxTilt = Math.min(2, Number(card.dataset.tiltMax || 2));

    card.addEventListener("mouseenter", () => {
      rect = card.getBoundingClientRect();
      card.style.transition = "transform 0.12s ease-out";
    }, { passive: true });

    card.addEventListener("mousemove", e => {
      if (prefersReducedMotion) return;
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
  }, { threshold: 0 });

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

function startCertificateAutoplay() {
  stopCertificateAutoplay();
  if (paused || document.hidden || certificateZoom.open || autoplayResumeTimeout) return;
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

function loadCertificate(slide) {
  const image = slide.querySelector('img');
  if (!image.hasAttribute('src')) image.src = image.dataset.image;
}

if ('IntersectionObserver' in window) {
  const preview = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      loadCertificate(achievementSlides[0]);
      preview.disconnect();
    }
  }, {rootMargin:'450px'});
  preview.observe(achievementCarousel);
} else loadCertificate(achievementSlides[0]);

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
  const active = achievementSlides[activeCertificateIndex];
  loadCertificate(active);
  active.classList.add("is-active");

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
  autoplayResumeTimeout = window.setTimeout(() => { autoplayResumeTimeout = null; startCertificateAutoplay(); }, 6000);
}

prevArrow?.addEventListener("click", () => triggerManualCertificateChange(-1));
nextArrow?.addEventListener("click", () => triggerManualCertificateChange(1));

achievementCarousel?.addEventListener("mouseenter", stopCertificateAutoplay);
achievementCarousel?.addEventListener("mouseleave", () => {
  startCertificateAutoplay();
});


document.querySelectorAll(".view-cert-modal-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    stopCertificateAutoplay();
    const image = new Image();
    image.src = btn.dataset.src;
    image.alt = btn.closest('.achievement-slide').querySelector('img').alt;
    certificateZoomBody.replaceChildren(image);
    certificateZoom.showModal();
    certificateZoom.classList.add("is-visible");
  });
});
function closeCertificateZoom() { certificateZoom.close(); }
certificateZoom.addEventListener("close", () => {
  certificateZoomBody.replaceChildren();
  startCertificateAutoplay();
});
certificateZoomClose?.addEventListener("click", closeCertificateZoom);
certificateZoom?.addEventListener("click", e => {
  if (e.target === certificateZoom) closeCertificateZoom();
});

let touchStartX = 0, touchStartY = 0;
achievementCarousel?.addEventListener("touchstart", e => {
  touchStartY = e.changedTouches[0].screenY;
  touchStartX = e.changedTouches[0].screenX;
}, { passive: true });
achievementCarousel?.addEventListener("touchend", e => {
  if (Math.abs(touchStartY - e.changedTouches[0].screenY) > 55) return;
  const diff = touchStartX - e.changedTouches[0].screenX;
  if (Math.abs(diff) > 50) triggerManualCertificateChange(diff > 0 ? 1 : -1);
}, { passive: true });

// =========================================================================
// 7. NAVIGATION, THEME TOGGLE & MAGNETIC BUTTONS
// =========================================================================
let pearlLighting = false;
function setTheme(mode) {
  const isLight = mode === "light";
  pearlLighting = isLight;
  body.classList.toggle("light-mode", isLight);
  // Update the canvas in the same frame as the new glass and background.
  if (draw && orbitVisible && !prefersReducedMotion && !document.hidden) {
    draw(seconds,camera.x,camera.y,camera.scroll);
  }
  themeToggle?.setAttribute("aria-pressed", String(isLight));
  themeToggle?.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
  try { localStorage.setItem("portfolio-theme", mode); } catch {}
}

let themeTransition, blendTimer;
themeToggle?.addEventListener("click", () => {
  const next = pearlLighting ? "dark" : "light";
  if (prefersReducedMotion) {
    setTheme(next);
    return;
  }
  if (!document.startViewTransition) {
    body.classList.add("blending-theme");
    setTheme(next);
    clearTimeout(blendTimer);
    blendTimer = setTimeout(() => body.classList.remove("blending-theme"), 400);
    return;
  }

  // Capture complete palettes instead of partially transitioned glass surfaces.
  themeTransition?.skipTransition();
  const transition = document.startViewTransition(() => {
    body.classList.add("switching-theme");
    setTheme(next);
  });
  themeTransition = transition;
  transition.finished.finally(() => {
    if (themeTransition !== transition) return;
    body.classList.remove("switching-theme");
    themeTransition = null;
  });
});

navToggle?.addEventListener("click", () => {
  const isOpen = body.classList.toggle("nav-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});


function closeMenu() {
  if (body.classList.contains('nav-open')) navToggle.click();
}
navOverlay.addEventListener('click', closeMenu);
nav.addEventListener('click', closeMenu);
matchMedia('(min-width:961px)').addEventListener('change', closeMenu);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && body.classList.contains('nav-open')) {
    closeMenu();
    navToggle.focus();
  }
});
document.addEventListener('focusin',e => {
  if (!e.target.closest('.site-header')) closeMenu();
});
if (!prefersReducedMotion && !window.matchMedia("(pointer: coarse)").matches) {
  magneticItems.forEach(item => {
    item.addEventListener("mousemove", e => {
      if (prefersReducedMotion) return;
      const rect = item.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      item.style.transform = `translate(${x * 0.04}px, ${y * 0.08}px)`;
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

function initRoleSwitcher() {
  const items = [...document.querySelectorAll(".role-item")];
  if (!items.length) return;
  let currentIndex = 0;

  window.setInterval(() => {
    if (document.hidden || !heroVisible || prefersReducedMotion) return;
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

document.querySelectorAll('.skill-pills-grid').forEach((grid,index) => {
  const detail = document.createElement('p');
  detail.className = 'skill-detail';
  detail.id = 'skill-detail-' + index;
  detail.setAttribute('role', 'status');
  detail.hidden = true;
  grid.after(detail);
  const buttons = grid.querySelectorAll('button');
  buttons.forEach(button => {
    button.setAttribute('aria-controls', detail.id);
    button.addEventListener('click', () => {
      const expand = button.getAttribute('aria-expanded') === 'false';
      buttons.forEach(item => item.setAttribute('aria-expanded', String(expand && item === button)));
      detail.hidden = !expand;
      detail.textContent = expand ? button.innerText.trim() + ' — ' + button.dataset.detail : '';
    });
  });
});

const progressBar = document.querySelector('.scroll-progress');
const timeline = document.querySelector('.purpose-path-container');
const timelineFill = document.querySelector('.timeline-progress');
let scrollFrame = 0;
function updateScroll() {
  scrollFrame = 0;
  const y = Math.max(0, scrollY);
  const max = document.documentElement.scrollHeight - innerHeight;
  const rect = timeline.getBoundingClientRect();
  const position = Math.max(0, Math.min(1,(innerHeight*.65-rect.top)/rect.height));
  const depth = prefersReducedMotion ? 0 : Math.min(1,y / hero.offsetHeight);
  camera.scroll = depth;
  body.classList.toggle('scrolled',y > 500);
  progressBar.style.transform = 'scaleX(' + (max > 0 ? y/max : 0) + ')';
  timelineFill.style.transform = 'scaleY(' + position + ')';
  if (heroVisible || !depth || prefersReducedMotion) {
    const fraction = Math.min(1,depth*2.65);
    const eased = fraction*fraction*(3-2*fraction);
    portrait.style.transform = mobile.matches && !prefersReducedMotion
      ? 'perspective(850px) translateY(' + (eased*5) + 'px) rotateX(' + (eased*3) + 'deg) scale(' + (1-eased*.29) + ')'
      : '';
    if (mobile.matches) portrait.style.setProperty('--caption-scale', 1 / (1-eased*.29));
    hero.style.setProperty('--depth', depth*42+'px');
  }
}
function initScrollProgress() {
  function schedule() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll);
  }
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',() => {
    if (draw) resizeScene();
    schedule();
  });
  updateScroll();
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

    Promise.resolve().then(() => emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams))
      .then(() => {
        contactForm.classList.remove("is-loading");
        contactForm.classList.add("is-success");
        successMsg?.removeAttribute("hidden");
        resetFormBtn.disabled = false;
        resetFormBtn.focus();
        contactForm.reset();
      })
      .catch(error => {

        contactForm.classList.remove("is-loading");
        formFields.forEach(f => { f.disabled = false; });
        if (submitBtn) submitBtn.textContent = "Send Message";
        if (errorMsg) {
          const span = errorMsg.querySelector("span");
          if (span) span.textContent = "Could not send your message. Check your connection and try again.";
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
    contactForm.requestSubmit();
  });
}


// A tilted accretion plane and its lensed image around the photon ring.
function createOrbit(canvas) {
  const gl = canvas.getContext('webgl', {alpha:false, antialias:false, depth:false, powerPreference:'low-power'});
  if (!gl) return;
  const program = gl.createProgram();
  function attach(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, 'attribute vec2 p; void main(){gl_Position=vec4(p,0.,1.);}');
  attach(gl.FRAGMENT_SHADER, `
    precision highp float;
    uniform vec2 size;
    uniform float t;
    uniform vec3 camera;
    uniform bool pearl;
    float hash(vec2 p){
      vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
      q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    float noise(vec2 p){
      vec2 i=floor(p), f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                 mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    void main(){
      vec2 uv=(gl_FragCoord.xy-.5*size)/size.x;
      // Tilt the viewing ray and vary the camera distance independently of the sky.
      vec2 p=mat2(.977,-.213,.213,.977)*(uv-camera.xy*.012)*(8.-camera.z*.65);
      float r=max(.001,length(p));
      float a=atan(p.y,p.x);
      float horizon=r-1.;
      float drift=.023*sin(t*.38)+camera.y*.025+camera.z*.045;
      vec3 ray=normalize(vec3(p,-7.));
      vec3 normal=normalize(vec3(camera.x*.012,1.,.12+drift));
      float depth=-7.*normal.z/min(-.002,dot(ray,normal));
      vec3 hit=vec3(0.,0.,7.)+ray*depth;
      // A projected disk, with faster orbital motion along its inner edge.
      float disk=length(hit);
      float phase=atan(hit.z,hit.x)-t*.62/pow(max(1.,disk),1.5);
      float line=p.y+(.17+drift)/(.32+p.x*p.x)+camera.x*p.x*.012;
      float wind=noise(vec2(disk*8.+sin(phase)*.7,cos(phase)*5.))*.7
                +noise(vec2(disk*29.,sin(phase*3.)*4.))*.42;
      float band=exp(-abs(line)*5.)*(.32+wind)*exp(-abs(p.x)*.41);
      band+=exp(-abs(line)*60.)*1.28*exp(-abs(p.x)*.42);
      // Curved light paths near the rim and a second, fainter image of the disk.
      float arc=horizon-.08-.026*sin(a*2.+t*.32);
      float rings=noise(vec2(horizon*39.+sin(a*2.-t*.64),sin(a-t*.3)*5.));
      float light=exp(-abs(arc)*5.2)*(.16+rings*1.1)*smoothstep(.0,.12,horizon);
      light+=exp(-abs(horizon)*88.)*1.35+exp(-abs(horizon)*2.1)*.31;
      light*=.75+.28*sin(a-.6)+.15*sin(a*3.-t*.64);
      vec2 lens=p*(1.+.16/(.16+r*r));
      float cloud=noise(lens*2.+t*.023)*.62+noise(lens*6.-t*.03)*.25+noise(lens*18.)*.13;
      vec3 sky=vec3(.015,.019,.042)+vec3(.21,.23,.52)*cloud*exp(-abs(p.y)*1.15);
      vec2 grid=(lens+camera.xy*.01)*26.+vec2(t*.085,t*.032);
      float star=hash(floor(grid));
      sky+=smoothstep(.90,1.,star)*exp(-length(fract(grid)-.5)*13.)*(1.35+.42*sin(t+star*129.));
      sky*=smoothstep(.94,1.1,r);
      vec2 dust=vec2(r*31.,(a-t*.09)*12.732395);
      float fleck=hash(vec2(floor(dust.x),mod(floor(dust.y),80.)));
      light+=smoothstep(.93,1.,fleck)*exp(-length(fract(dust)-.5)*10.)*exp(-abs(horizon)*1.4);
      if (pearl) {
        // Light comes from beyond the disk. Keep the shadow opaque at the rim,
        // then scatter blue and violet into the surrounding silver atmosphere.
        float outer=smoothstep(1.,2.75,r);
        float side=smoothstep(-1.45,1.65,p.x);
        vec3 mist=mix(vec3(.54,.68,.91),vec3(.80,.72,.93),side);
        vec3 atmosphere=mix(mist,vec3(.904,.927,.972),outer);
        vec3 shadow=vec3(.012,.021,.066)+vec3(.058,.075,.144)*r*r;
        vec3 field=mix(shadow,atmosphere+(cloud-.52)*.23,smoothstep(.97,1.87,r));
        field+=sky*(1.-outer)*.70;
        vec3 plasma=mix(vec3(.46,.69,1.),vec3(1.,.69,.32),side);
        float flux=band+light;
        plasma=mix(plasma,vec3(1.,.97,.90),smoothstep(.76,1.86,flux));
        vec3 color=mix(field,plasma,1.-exp(-1.87*flux));
        gl_FragColor=vec4(color,1.);
        return;
      }
      vec3 gas=mix(vec3(.44,.46,1.),vec3(1.,.54,.28),smoothstep(-2.,1.8,p.x));
      gas=mix(gas,vec3(1.,.92,.8),clamp(band+light-.26,0.,1.));
      gl_FragColor=vec4(sky+gas*(band+light),1.);
    }`);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  const pos=gl.getAttribLocation(program,'p');
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
  const size=gl.getUniformLocation(program,'size'), time=gl.getUniformLocation(program,'t');
  const camera = gl.getUniformLocation(program,'camera');
  const pearl = gl.getUniformLocation(program,'pearl');
  return (seconds,x,y,z) => {
    gl.uniform1i(pearl,pearlLighting);
    gl.uniform3f(camera,x,y,z);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform2f(size,canvas.width,canvas.height);
    gl.uniform1f(time,seconds);
    gl.drawArrays(gl.TRIANGLES,0,3);
  };
}
const canvas = document.getElementById('scene');
const hero = document.querySelector('.hero');
const portrait = document.querySelector('.profile-card');
const mobile = matchMedia('(max-width:960px)');
const limited = isLowPowerDevice || navigator.deviceMemory <= 2 || navigator.connection?.saveData;
const camera = { x:0, y:0, targetX:0, targetY:0, scroll:0 };
let orbitVisible = false, draw, frame, last = 0, nextDraw = 0, seconds = 0, scale = 1, slow = 0;

hero.addEventListener('pointermove', e => {
  if (mobile.matches || prefersReducedMotion || e.pointerType !== 'mouse') return;
  camera.targetX = 2 * e.clientX / innerWidth - 1;
  camera.targetY = 1 - 2 * e.clientY / innerHeight;
}, {passive:true});
hero.addEventListener('pointerleave', () => {
  camera.targetX = camera.targetY = 0;
});

function resizeScene() {
  const cap = mobile.matches ? 896 : 1664;
  const width = Math.round(Math.min(cap, canvas.clientWidth * devicePixelRatio) * scale);
  if (!width || canvas.width === width) return;
  canvas.width = width;
  canvas.height = Math.round(width * 9 / 16);
}
function render(now) {
  const elapsed = last ? now - last : 0;
  const interval = 1000 / (mobile.matches ? 30 : 60);
  frame = requestAnimationFrame(render);
  // Keep the sub-frame remainder on high-refresh screens.
  if (now + .75 < nextDraw) return;
  nextDraw = Math.max(nextDraw + interval, now + interval * .45);
  if (elapsed > interval * 1.75) slow++;
  else slow = Math.max(0,slow-1);
  if (slow >= 10 && scale > .58) {
    scale = Math.max(.58,scale*.8);
    resizeScene();
    slow = 0;
  }
  last = now;
  seconds += Math.min(65,elapsed)/1000;
  const ease = 1 - Math.exp(-elapsed/175);
  camera.x += (camera.targetX-camera.x)*ease;
  camera.y += (camera.targetY-camera.y)*ease;
  draw(seconds,camera.x,camera.y,camera.scroll);
}
function syncScene() {
  cancelAnimationFrame(frame);
  last = nextDraw = 0;
  canvas.classList.remove('ready');
  canvas.style.visibility = 'hidden';
  if (intro.isConnected || !orbitVisible || limited || document.hidden || prefersReducedMotion) return;
  if (draw === undefined) {
    try { draw = createOrbit(canvas) || null; } catch { draw = null; }
  }
  if (!draw) return;
  resizeScene();
  canvas.style.visibility = 'visible';
  canvas.classList.add('ready');
  frame = requestAnimationFrame(render);
}
canvas.addEventListener('webglcontextlost', e => {
  e.preventDefault();
  draw = null;
  syncScene();
});
canvas.addEventListener('webglcontextrestored', () => {
  draw = undefined;
  syncScene();
});
window.addEventListener('pagehide', () => cancelAnimationFrame(frame));
window.addEventListener('pageshow', syncScene);
function updatePause() {
  pause.textContent = paused ? 'Play' : 'Pause';
  startCertificateAutoplay();
}
pause.addEventListener('click', () => { paused = !paused; updatePause(); });
motion.addEventListener('change', () => {
  prefersReducedMotion = motion.matches;
  if (motion.matches) intro.remove();
  paused = motion.matches;
  updateScroll();
  body.classList.toggle('motion', !motion.matches);
  updatePause();
  syncScene();
});
document.addEventListener('visibilitychange', () => {
  body.classList.toggle('suspended', document.hidden);
  syncScene();
  startCertificateAutoplay();
});
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target === canvas) {
        orbitVisible = entry.isIntersecting;
        syncScene();
      } else if (entry.target === achievementCarousel) {
        isAchievementVisible = entry.isIntersecting;
        startCertificateAutoplay();
      } else {
        heroVisible = entry.isIntersecting;
        if (heroVisible) updateScroll();
        entry.target.classList.toggle('suspended', !heroVisible);
      }
    }
  });
  [canvas, achievementCarousel, document.querySelector('.hero')].forEach(el => observer.observe(el));
  initNavObserver();
}

try { setTheme(localStorage.getItem('portfolio-theme') || 'dark'); } catch {}
initTiltCards();
initRoleSwitcher();
initScrollProgress();
updatePause();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
// About motion is independent of the hero canvas and certificate carousel.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia('(max-width: 680px)');

  function controlMotion(root, subject, update) {
    const toggle = root.querySelector('.motion-toggle');
    let visible = false, entered = false, paused = false, hovered = false, touching = false;
    function sync() {
      const active = visible && !document.hidden && !paused && !hovered &&
        !touching && !root.querySelector(':focus-visible:not(.motion-toggle)') && !reduced.matches;
      toggle.textContent = paused ? 'Play' : 'Pause';
      toggle.setAttribute('aria-label', toggle.textContent + ' ' + subject);
      update(active, entered);
    }
    toggle.addEventListener('click', () => { paused = !paused; sync(); });
    const surface = root.querySelector('.photo-deck, .skill-orbits');
    surface.addEventListener('pointerenter', event => {
      hovered = event.pointerType === 'mouse';
      sync();
    });
    surface.addEventListener('pointerleave', () => { hovered = false; sync(); });
    // Hold autoplay during a press, then give each manual move a full interval.
    root.addEventListener('pointerdown', event => {
      if (!event.isPrimary) return;
      touching = true;
      sync();
    });
    function release(event) {
      if (!event.isPrimary || !touching) return;
      touching = false;
      sync();
    }
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    root.addEventListener('focusin', sync);
    root.addEventListener('focusout', () => queueMicrotask(sync));
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', sync);
    new IntersectionObserver(entries => {
      const entry = entries[entries.length - 1];
      visible = entry.isIntersecting;
      if (entry.intersectionRatio >= .4) entered = true;
      sync();
    }, { threshold: [0, .4] }).observe(root.querySelector('.skill-orbits') || root);
    sync();
  }

  function initPhotos(stack) {
    const deck = stack.querySelector('.photo-deck');
    const photos = [...deck.querySelectorAll('img')];
    const count = photos.length;
    if (!count) return stack.remove();
    if (count === 1) return stack.querySelector('.photo-controls').remove();
    const previous = stack.querySelector('[aria-label="Previous photo"]');
    const next = stack.querySelector('[aria-label="Next photo"]');
    const counter = stack.querySelector('.photo-count');
    let current = 0, timer, start;
    function move(step) {
      current = (current + step + count) % count;
      photos.forEach((photo, i) => {
        const offset = (i - current + count) % count;
        photo.dataset.slot = offset === 0 ? 'front' : offset === 1 ? 'right' :
          offset === count - 1 ? 'left' : 'hidden';
        photo.setAttribute('aria-hidden', String(offset !== 0));
      });
      counter.textContent = (current + 1) + ' / ' + count;
    }
    move(0);
    deck.classList.add('ready');
    previous.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    stack.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault();
        move(event.key === 'ArrowRight' ? 1 : -1);
      }
    });
    deck.addEventListener('pointerdown', event => {
      if (!event.isPrimary) return;
      deck.setPointerCapture(event.pointerId);
      start = event;
    });
    deck.addEventListener('pointercancel', () => { start = null; });
    deck.addEventListener('pointerup', event => {
      if (!start || start.pointerId !== event.pointerId) return;
      const dx = event.clientX - start.clientX;
      if (Math.abs(dx) > Math.max(35, Math.abs(event.clientY - start.clientY))) move(dx < 0 ? 1 : -1);
      start = null;
    });
    controlMotion(stack, 'photo rotation', active => {
      clearInterval(timer);
      counter.setAttribute('aria-live', active ? 'off' : 'polite');
      if (active) timer = setInterval(() => move(1), 3100);
    });
  }

  // Project the equirectangular texture onto a sphere once, then rotate by
  // changing the sampled longitude. Both worlds share the UV lookup table.
  async function globeRenderer(stage) {
    const map = new Image();
    map.src = 'assets/images/earth-surface.webp';
    await map.decode();
    const size = small.matches ? 192 : 384;
    const width = size * 4;
    const texture = document.createElement('canvas');
    texture.width = width;
    texture.height = width / 2;
    const source = texture.getContext('2d');
    source.drawImage(map, 0, 0, width, width / 2);
    const pixels = source.getImageData(0, 0, width, width / 2).data;
    const light = new Uint8Array(pixels.length / 4);
    for (let i = 0; i < light.length; i++) {
      light[i] = (pixels[i*4] + pixels[i*4+1] * 2 + pixels[i*4+2]) / 4;
    }
    const longitude = new Uint16Array(size * size);
    const row = new Uint32Array(size * size);
    for (let y = 0; y < size; y++) {
      const v = (2*y + 1) / size - 1;
      const radius = Math.sqrt(1 - v*v);
      const latitude = Math.floor((.5 + Math.asin(v) / Math.PI) * width / 2);
      for (let x = 0; x < size; x++) {
        const u = ((2*x + 1) / size - 1) / radius;
        const i = y * size + x;
        if (Math.abs(u) > 1) continue;
        longitude[i] = (.5 + Math.asin(u) / (2*Math.PI)) * width;
        row[i] = latitude * width;
      }
    }
    const worlds = [...stage.querySelectorAll('canvas')].map((canvas, index) => {
      canvas.width = canvas.height = size;
      const context = canvas.getContext('2d');
      const image = context.createImageData(size, size);
      const palette = new Uint8ClampedArray(256 * 4);
      for (let i = 0; i < 256; i++) {
        const color = index ? [i*1.7, i*.96-11, i*.73-8] : [i*1.04-20, i*1.32, i*1.45+38];
        palette.set([...color, 255], i*4);
      }
      const shades = new Uint32Array(palette.buffer);
      const frame = new Uint32Array(image.data.buffer);
      let previous;
      return time => {
        const turns = index ? .06 - time/188 : -.26 + time/156;
        const offset = Math.floor((turns % 1 + 1) * width);
        if (offset === previous) return;
        previous = offset;
        for (let i = 0; i < frame.length; i++) {
          if (longitude[i]) frame[i] = shades[light[row[i] + (longitude[i] + offset) % width]];
        }
        context.putImageData(image, 0, 0);
      };
    });
    return time => worlds.forEach(render => render(time));
  }

  function initOrbits(space) {
    const stage = space.querySelector('.skill-orbits');
    const label = space.querySelector('.orbit-label');
    const list = space.querySelector('dl');
    const groups = [
      ['Frontend', ['html5','css3','javascript','react','flutter']],
      ['Backend & Databases', ['java','python','nodejs','django','mysql','postgresql','mongodb']],
      ['Tools', ['git','github','vscode','figma','docker']]
    ];
    const skills = new Map();
    document.querySelectorAll('#skills .skill-node img').forEach(img => {
      skills.set(img.src.split('/').pop().split('.')[0], img);
    });
    const paths = [...stage.querySelectorAll('ellipse')].map(ring => ({
      matrix: ring.transform.baseVal.getItem(0).matrix,
      rx: ring.rx.baseVal.value, ry: ring.ry.baseVal.value,
      period: Number(ring.dataset.period), buttons: []
    }));
    let total = 0;
    for (const [category, keys] of groups) {
      const icons = keys.map(key => skills.get(key)).filter(Boolean);
      const names = icons.map(img => img.nextElementSibling.textContent.trim());
      const title = document.createElement('dt');
      const text = document.createElement('dd');
      title.textContent = category;
      text.textContent = names.join(' · ');
      list.append(title, text);
      icons.forEach((img, i) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'orbit-icon';
        const name = names[i] + ' · ' + category;
        button.setAttribute('aria-label', name);
        button.append(img.cloneNode());
        stage.append(button);
        const describe = () => { label.textContent = name; };
        for (const event of ['pointerenter','focus','click']) button.addEventListener(event, describe);
        if (!total) describe();
        paths[total++ % paths.length].buttons.push(button);
      });
    }
    if (!total) return space.remove();
    let elapsed = 0, frame, last = 0, renderPlanets, started = false;
    function draw() {
      renderPlanets?.(elapsed);
      for (const {matrix, rx, ry, period, buttons} of paths) {
        buttons.forEach((button, i) => {
          const angle = (i / buttons.length + elapsed / period) * 2 * Math.PI;
          const depth = Math.sin(angle);
          const x = rx * Math.cos(angle), y = ry * depth;
          const dx = (matrix.a * x + matrix.c * y) / 6.4;
          const dy = (matrix.b * x + matrix.d * y) / 6.4;
          button.style.transform = 'translate(' + dx + 'cqw,' + dy + 'cqw) scale(' + (.94 + depth * .06) + ')';
          button.style.setProperty('--depth', .83 + depth * .17);
        });
      }
    }
    function tick(now) {
      if (!last) last = now;
      const delta = now - last;
      if (delta >= (small.matches ? 40 : 16)) {
        elapsed += Math.min(delta, 100) / 1000;
        last = now;
        draw();
      }
      frame = requestAnimationFrame(tick);
    }
    draw();
    controlMotion(space, 'skill orbits', (active, entered) => {
      cancelAnimationFrame(frame);
      if (!entered) return;
      if (!started) {
        started = true;
        globeRenderer(stage).then(render => {
          renderPlanets = render;
          draw();
          stage.classList.add('entered');
        });
      }
      stage.classList.toggle('running', active);
      if (active) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    });
  }

  const stack = document.querySelector('#about .photo-stack');
  const space = document.querySelector('#about .tech-space');
  if (stack) initPhotos(stack);
  if (space) initOrbits(space);
})();
