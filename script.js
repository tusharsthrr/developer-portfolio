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
const magnetic = document.querySelector(".magnetic");
const tiltCards = [...document.querySelectorAll(".tilt-card:not(.skills-category-card)")];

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
let heroVisible = true;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
body.classList.toggle('motion', !motion.matches);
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
      revealObserver.unobserve(entry.target);
    });
  }, { threshold: 0 });

  revealItems.forEach(item => revealObserver.observe(item));
} else {
  revealItems.forEach(item => item.classList.add("is-visible"));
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

function showCertificate(index) {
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
}

prevArrow?.addEventListener("click", () => showCertificate(activeCertificateIndex - 1));
nextArrow?.addEventListener("click", () => showCertificate(activeCertificateIndex + 1));

document.querySelectorAll(".view-cert-modal-btn").forEach(btn => {
  btn.addEventListener("click", () => {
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
  if (Math.abs(diff) > 50) showCertificate(activeCertificateIndex + (diff > 0 ? 1 : -1));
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
const desktopPointer = matchMedia('(min-width:961px) and (hover:hover) and (pointer:fine)');
magnetic.addEventListener('pointermove', event => {
  if (prefersReducedMotion || !desktopPointer.matches || event.pointerType !== 'mouse') return;
  const rect = magnetic.getBoundingClientRect();
  magnetic.style.setProperty('--pull-x', (event.clientX - rect.left - rect.width / 2) * .05 + 'px');
  magnetic.style.setProperty('--pull-y', (event.clientY - rect.top - rect.height / 2) * .1 + 'px');
});
function resetPull() {
  magnetic.style.removeProperty('--pull-x');
  magnetic.style.removeProperty('--pull-y');
}
magnetic.addEventListener('pointerleave', resetPull);
magnetic.addEventListener('pointercancel', resetPull);
magnetic.addEventListener('focus', resetPull);
desktopPointer.addEventListener('change', resetPull);
window.addEventListener('blur', resetPull);
motion.addEventListener('change', resetPull);

const sections = [...document.querySelectorAll('main > section[id]')].map(section => ({
  section, link: navLinks.find(link => link.hash === '#' + section.id)
}));
const indicator = document.createElement('span');
indicator.className = 'nav-indicator';
indicator.setAttribute('aria-hidden', 'true');
nav.append(indicator);
let currentLink;
function alignIndicator() {
  if (!currentLink) return;
  const x = currentLink.offsetLeft + currentLink.offsetWidth / 2 - 14;
  const y = currentLink.offsetTop + currentLink.offsetHeight - 5;
  indicator.style.transform = 'translate(' + x + 'px,' + y + 'px)';
}
function updateSection(atBottom) {
  const active = atBottom ? sections.at(-1) :
    sections.findLast(({section}) => section.getBoundingClientRect().top <= innerHeight * .32) || sections[0];
  if (active.link === currentLink) return;
  currentLink = active.link;
  indicator.hidden = !currentLink;
  for (const link of navLinks) {
    link.classList.toggle('is-active', link === currentLink);
    if (link === currentLink) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  alignIndicator();
}
const navResize = new ResizeObserver(alignIndicator);
navResize.observe(nav);
navLinks.forEach(link => navResize.observe(link));

const roleSwitcher = document.querySelector('.role-switcher');
roleSwitcher.addEventListener('click', () => {
  const current = roleSwitcher.querySelector('.active');
  current.classList.remove('active');
  (current.nextElementSibling || roleSwitcher.firstElementChild).classList.add('active');
});

// A numeric destination lets the browser reverse a running transition, including
// when switching directly between two skills with different line counts.
function makePanel(content, id) {
  const panel = document.createElement('div');
  panel.id = id;
  panel.className = 'detail-panel';
  panel.append(content);
  panel.inert = true;
  function measure() {
    panel.style.height = panel.inert ? '0px' : getComputedStyle(content).height;
  }
  new ResizeObserver(measure).observe(content);
  return {panel, setOpen(open) {
    panel.inert = !open;
    measure();
  }};
}

// Keep native details as a fallback. Anchor both columns at their original
// centered positions, excluding the changing panel from the centering math.
document.querySelectorAll('.project-details').forEach((details, index) => {
  const card = details.closest('.ultron-hero, .task-project');
  const [media, copy] = card.children;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'detail-toggle';
  button.textContent = details.querySelector('summary').textContent;
  const {panel,setOpen} = makePanel(details.querySelector('p'), 'project-detail-' + index);
  button.setAttribute('aria-controls', panel.id);
  button.setAttribute('aria-expanded', 'false');
  const group = document.createElement('div');
  group.className = 'project-details';
  group.append(button, panel);
  details.replaceWith(group);
  function align() {
    const stacked = media.offsetWidth >= card.clientWidth * .75;
    // Subtract before rounding so fractional line heights never move a focused button.
    const collapsed = copy.getBoundingClientRect().height - panel.getBoundingClientRect().height;
    const difference = stacked ? 0 : Math.round(media.offsetHeight - collapsed);
    copy.style.marginBlock = Math.max(0, difference / 2) + 'px';
    media.style.marginTop = Math.max(0, -difference / 2) + 'px';
  }
  card.classList.add('anchored');
  const observer = new ResizeObserver(align);
  observer.observe(media);
  observer.observe(copy);
  align();
  button.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(open));
    setOpen(open);
  });
});

document.querySelectorAll('.skill-pills-grid').forEach((grid,index) => {
  const detail = document.createElement('p');
  detail.className = 'skill-detail';
  detail.setAttribute('role', 'status');
  const {panel,setOpen} = makePanel(detail, 'skill-detail-' + index);
  grid.after(panel);
  const buttons = grid.querySelectorAll('button');
  buttons.forEach(button => {
    button.setAttribute('aria-controls', panel.id);
    button.addEventListener('click', () => {
      const expand = button.getAttribute('aria-expanded') === 'false';
      buttons.forEach(item => item.setAttribute('aria-expanded', String(expand && item === button)));
      if (expand) detail.textContent = button.innerText.trim() + ' — ' + button.dataset.detail;
      setOpen(expand);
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
  updateSection(max > 0 && y >= max - 1);
  camera.scroll = depth;
  body.classList.toggle('scrolled',y > 500);
  progressBar.style.transform = 'scaleX(' + (max > 0 ? y/max : 0) + ')';
  timelineFill.style.transform = 'scaleY(' + position + ')';
  if (heroVisible || !depth || prefersReducedMotion) {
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
  if (!orbitVisible || limited || document.hidden || prefersReducedMotion) return;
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
motion.addEventListener('change', () => {
  prefersReducedMotion = motion.matches;
  updateScroll();
  body.classList.toggle('motion', !motion.matches);
  syncScene();
});
document.addEventListener('visibilitychange', () => {
  body.classList.toggle('suspended', document.hidden);
  syncScene();
});
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target === canvas) {
        orbitVisible = entry.isIntersecting;
        syncScene();
      } else {
        heroVisible = entry.isIntersecting;
        if (heroVisible) updateScroll();
        entry.target.classList.toggle('suspended', !heroVisible);
      }
    }
  });
  [canvas, document.querySelector('.hero')].forEach(el => observer.observe(el));
  new ResizeObserver(updateScroll).observe(document.querySelector("main"));
}

try { setTheme(localStorage.getItem('portfolio-theme') || 'dark'); } catch {}
initTiltCards();
initScrollProgress();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
// About motion is independent of the hero canvas and certificate carousel.
(() => {
  const small = matchMedia('(max-width: 680px)');

  function initPhotos(stack) {
    const deck = stack.querySelector('.photo-deck');
    const photos = [...deck.querySelectorAll('img')];
    const count = photos.length;
    if (!count) return stack.remove();
    if (count === 1) return stack.querySelector('.photo-controls').remove();
    const previous = stack.querySelector('[aria-label="Previous photo"]');
    const next = stack.querySelector('[aria-label="Next photo"]');
    const counter = stack.querySelector('.photo-count');
    let current = 0, start;
    function move(step) {
      current = (current + step + count) % count;
      photos.forEach((photo, i) => {
        const offset = (i - current + count) % count;
        // Keep the next and previous photos on their respective sides across wraparound.
        photo.dataset.slot = offset === 0 ? 'front' : offset === 1 ? 'right' :
          offset === count - 1 ? 'left' : offset <= count / 2 ? 'back-right' : 'back-left';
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
    counter.setAttribute('aria-live', 'polite');
  }

  // Project the existing cloud-covered map once. Only the two layers move.
  async function paintWorlds(stage) {
    const map = new Image();
    map.src = 'assets/images/earth-surface.webp';
    await map.decode();
    const source = document.createElement('canvas');
    const w = source.width = map.naturalWidth;
    const h = source.height = map.naturalHeight;
    const ctx = source.getContext('2d');
    ctx.drawImage(map, 0, 0);
    const texture = ctx.getImageData(0, 0, w, h).data;
    const size = small.matches ? 320 : 560;
    for (const [index, canvas] of stage.querySelectorAll('canvas').entries()) {
      canvas.width = canvas.height = size;
      const context = canvas.getContext('2d');
      const frame = context.createImageData(size, size);
      const out = frame.data;
      const latitude = index ? .26 : .35;
      const longitude = index ? .582 : .265;
      const sin = Math.sin(latitude), cos = Math.cos(latitude);
      for (let y = 0; y < size; y++) {
        const v = (2*y + 1) / size - 1;
        for (let x = 0; x < size; x++) {
          const u = (2*x + 1) / size - 1;
          const r2 = u*u + v*v;
          if (r2 > 1) continue;
          const z = Math.sqrt(1 - r2);
          const lon = longitude + Math.atan2(u, z*cos + v*sin) / (2*Math.PI);
          const lat = .5 + Math.asin(v*cos - z*sin) / Math.PI;
          const texel = 4 * (Math.floor(lat*h)*w + Math.floor((lon+1)%1*w));
          const i = (y*size+x)*4;
          // Grazing light leaves the contact side in shadow. The blue air
          // brightens at the limb without recoloring the continents.
          const sun = -.45*u - .73*v + .48*z;
          const daylight = Math.max(0, Math.min(1, (sun+.15)*1.25));
          const light = .095 + .95 * daylight ** .72;
          const air = (1-z) ** 3 * (.5 + .5*daylight);
          const rim = (1-z) ** 12;
          out[i]   = texture[texel]*light + 36*air + 114*rim;
          out[i+1] = texture[texel+1]*light + 105*air + 140*rim + 4;
          out[i+2] = texture[texel+2]*light + 192*air + 154*rim + 14;
          out[i+3] = 255;
        }
      }
      context.putImageData(frame, 0, 0);
    }
  }

  function initEncounter(stage) {
    // Both clips and the glowing line share the same jagged boundary.
    // Coordinates are relative to the center of a 1000-unit square.
    const edge = Array.from(stage.querySelector('#crust').points,
      p => (50+p.x/10) + '% ' + (50+p.y/10) + '%').join(',');
    stage.querySelectorAll('.hemisphere').forEach((half, i) => {
      const side = i ? '100%' : '0%';
      half.style.clipPath = 'polygon(' + side + ' 0,50% 0,' + edge + ',50% 100%,' + side + ' 100%)';
    });
    let ready = false, visible = false;
    const sync = () => stage.classList.toggle('entered', ready && visible && !motion.matches);
    motion.addEventListener('change', sync);
    const prepare = new IntersectionObserver(([view]) => {
      if (!view.isIntersecting) return;
      prepare.disconnect();
      paintWorlds(stage).catch(() => {
        stage.classList.add('map-fallback');
      }).finally(() => {
        ready = true;
        stage.classList.add('painted');
        sync();
      });
    }, {rootMargin:'600px'});
    prepare.observe(stage);
    new IntersectionObserver(entries => {
      for (const view of entries) {
        if (!view.isIntersecting) visible = false;
        else if (view.intersectionRatio >= .15) visible = true;
        sync();
      }
    }, {threshold:[0,.15]}).observe(stage);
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
    const strip = space.querySelector('.tech-icons');
    initEncounter(stage);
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
        strip.append(button);
        const describe = () => { label.textContent = name; };
        for (const event of ['pointerenter','focus','click']) button.addEventListener(event, describe);
        if (!total) describe();
        total++;
      });
    }
  }

  const stack = document.querySelector('#about .photo-stack');
  const space = document.querySelector('#about .tech-space');
  if (stack) initPhotos(stack);
  if (space) initOrbits(space);
})();
