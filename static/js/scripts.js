/* ==========================================================
   MAILERPRO NAVIGATION
   ========================================================== */

document.addEventListener("DOMContentLoaded", () => {

    /* ========================================
       PROFILE DROPDOWN
    ======================================== */

    const profile = document.getElementById("tbProfile");
    const dropdown = document.getElementById("tbDropdown");
    const chevron = document.getElementById("tbChevron");

    if (profile && dropdown && chevron) {

        profile.addEventListener("click", (e) => {
            e.stopPropagation();
            dropdown.classList.toggle("open");
            chevron.classList.toggle("open");
        });

        document.addEventListener("click", () => {
            dropdown.classList.remove("open");
            chevron.classList.remove("open");
        });

    }

/* ========================================
   MEGA MENU
======================================== */

function closeMegaMenus() {
    document.querySelectorAll(".mega").forEach(menu => {
        menu.classList.remove("active");
    });
}

function openMega(id) {

    const menu = document.getElementById(id);

    if (!menu) return;

    closeMegaMenus();
    menu.classList.add("active");
}

window.toggleMega = openMega;

document.querySelectorAll(".nav-item").forEach(item => {

    const mega = item.querySelector(".mega");
    const link = item.querySelector(".nav-link");

    if (!mega || !link) return;

    // Open menu when hovering the nav link
    link.addEventListener("mouseenter", () => {

        if (window.innerWidth <= 980) return;

        openMega(mega.id);

    });

    // Keep menu open while mouse is over it
    mega.addEventListener("mouseenter", () => {

        if (window.innerWidth <= 980) return;

        mega.classList.add("active");

    });

    // Close only after leaving BOTH the link and the dropdown
    function tryClose() {

        setTimeout(() => {

            if (
                !link.matches(":hover") &&
                !mega.matches(":hover")
            ) {
                mega.classList.remove("active");
            }

        }, 100);

    }

    link.addEventListener("mouseleave", tryClose);
    mega.addEventListener("mouseleave", tryClose);

});

document.addEventListener("click", (e) => {

    if (!e.target.closest("nav")) {
        closeMegaMenus();
    }

});

    /* ========================================
       LANGUAGE MENU
    ======================================== */

    const langMenu = document.getElementById("langMenu");

    window.toggleLangMenu = function () {

        if (langMenu) {
            langMenu.classList.toggle("active");
        }

    };

    window.setLang = function (code, flag) {

        const currentLang = document.getElementById("currentLang");
        const currentFlag = document.getElementById("currentFlag");

        if (currentLang) currentLang.textContent = code;
        if (currentFlag) currentFlag.textContent = flag;

        if (langMenu) {
            langMenu.classList.remove("active");
        }

    };

    document.addEventListener("click", (e) => {

        if (
            !e.target.closest(".lang-btn") &&
            !e.target.closest(".lang-menu")
        ) {

            if (langMenu) {
                langMenu.classList.remove("active");
            }

        }

    });

    /* ========================================
       MOBILE DRAWER
    ======================================== */

    window.openMobile = function () {
        const drawer = document.getElementById("mobileDrawer");
        const panel = document.getElementById("mobilePanel");

        if (!drawer || !panel) return;

        drawer.style.display = "block";
        document.body.style.overflow = "hidden";

        requestAnimationFrame(() => {
            panel.classList.add("open");
        });
    };

    window.closeMobile = function () {
        const drawer = document.getElementById("mobileDrawer");
        const panel = document.getElementById("mobilePanel");

        if (!drawer || !panel) return;

        panel.classList.remove("open");

        setTimeout(() => {
            if (!panel.classList.contains("open")) {
                drawer.style.display = "none";
                document.body.style.overflow = "";
            }
        }, 330);
    };

    window.toggleMobileSub = function (id, button) {
      const target = document.getElementById(id);

      if (!target || !button) return;

      // Toggle only the section that was clicked.
      // Other expanded sections remain open.
      const isOpen = !target.hidden;

      target.hidden = isOpen;
      button.setAttribute("aria-expanded", String(!isOpen));
    };

    /* ========================================
       HERO ROTATING TEXT
    ======================================== */

    const phrases = document.querySelectorAll(".rotating .phrase");

    if (phrases.length) {

        let current = 0;

        phrases[0].classList.add("show");

        setInterval(() => {

            phrases[current].classList.remove("show");

            current++;

            if (current >= phrases.length) {
                current = 0;
            }

            phrases[current].classList.add("show");

        }, 3300);

    }

    /* ========================================
       ESC KEY
    ======================================== */

    document.addEventListener("keydown", (e) => {

        if (e.key !== "Escape") return;

        closeMegaMenus();

        if (langMenu) {
            langMenu.classList.remove("active");
        }

        window.closeMobile();

    });

});

/* ========================================
   SEARCH
======================================== */

function openSearch() {

    alert("Search coming soon.");

}







/* ========================================
   PREMIUM NUMBER COUNTER ANIMATION
======================================== */

document.addEventListener("DOMContentLoaded", () => {

    const counters = document.querySelectorAll(".count");

    if (!counters.length) return;

    const ANIMATION_DURATION = 2000;

    const startCounting = (counter) => {

        const targetValue = counter.getAttribute("data-target");

        // Skip elements without a valid numeric target.
        if (
            targetValue === null ||
            targetValue.trim() === "" ||
            !Number.isFinite(Number(targetValue))
        ) {
            return;
        }

        const target = Number(targetValue);
        const isDecimal = targetValue.includes(".");
        let startTime = null;

        // Prevent multiple animations on the same element.
        if (counter.dataset.animationId) {
            cancelAnimationFrame(Number(counter.dataset.animationId));
        }

        const animate = (timestamp) => {

            if (!startTime) startTime = timestamp;

            const progress = timestamp - startTime;
            const progressPercentage = Math.min(
                progress / ANIMATION_DURATION,
                1
            );

            const easeProgress =
                progressPercentage * (2 - progressPercentage);

            const currentValue = easeProgress * target;

            if (progressPercentage < 1) {

                counter.innerText = isDecimal
                    ? currentValue.toFixed(1)
                    : Math.floor(currentValue);

                counter.dataset.animationId =
                    requestAnimationFrame(animate);

            } else {

                counter.innerText = isDecimal
                    ? target.toFixed(1)
                    : target;

                delete counter.dataset.animationId;

            }
        };

        counter.dataset.animationId = requestAnimationFrame(animate);
    };


    const stopCounting = (counter) => {

        if (counter.dataset.animationId) {
            cancelAnimationFrame(
                Number(counter.dataset.animationId)
            );
            delete counter.dataset.animationId;
        }

        // Only reset elements with valid targets.
        const targetValue = counter.getAttribute("data-target");

        if (
            targetValue !== null &&
            targetValue.trim() !== "" &&
            Number.isFinite(Number(targetValue))
        ) {
            counter.innerText = "0";
        }
    };


    if (!("IntersectionObserver" in window)) {
        counters.forEach(startCounting);
        return;
    }

    const observer = new IntersectionObserver((entries) => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {
                startCounting(entry.target);
            } else {
                stopCounting(entry.target);
            }

        });

    }, {
        threshold: 0.15
    });

    counters.forEach(counter => observer.observe(counter));

});






/* How it works section interactions */

document.addEventListener("DOMContentLoaded", () => {
  const steps = document.querySelectorAll('.step');
  const dashElements = document.querySelectorAll('.active-element');

  // Initialize targets for dashboard width bars safely
  const fillBars = document.querySelectorAll('.fill-bar');
  fillBars.forEach(bar => {
    const targetWidth = bar.getAttribute('data-target-width') || bar.getAttribute('data-width');
    bar.style.setProperty('--target-width', targetWidth);
  });

  // Safe Counter Runner for Dashboard numbers
  const runValueCounter = (elementId, target, suffix = '') => {
    const el = document.getElementById(elementId);
    if (!el) return;
    let start = 0;
    const duration = 1000;
    const startTime = performance.now();

    const update = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const ease = progress * (2 - progress);
      const val = Math.floor(ease * target);
      el.innerText = val.toLocaleString();
      if (progress < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  };

  // Percent text incremental animator
  const animatePercentText = (rowElement) => {
    const pctTxt = rowElement.querySelector('.pct-text');
    if (!pctTxt || pctTxt.dataset.animated === 'true') return;
    pctTxt.dataset.animated = 'true';
    const target = parseInt(pctTxt.getAttribute('data-pct'));
    let start = 0;

    const interval = setInterval(() => {
      start += 2;
      if (start >= target) {
        pctTxt.innerText = target + '%';
        clearInterval(interval);
      } else {
        pctTxt.innerText = start + '%';
      }
    }, 15);
  };

  // State Machine linking Steps to visual components
  const updateVisuals = (stepIndex) => {
    // 1. Highlight active step copy blocks
    steps.forEach(step => {
      const idx = step.getAttribute('data-step-index');
      if (idx === stepIndex) {
        step.classList.add('active-step');
      } else {
        step.classList.remove('active-step');
      }
    });

    // 2. Animate and toggle visibility of components in the dashboard graphic
    dashElements.forEach(el => {
      const elStep = el.getAttribute('data-step');
      if (elStep === stepIndex) {
        el.classList.add('show-visual-item');
        if (el.querySelector('.pct-text')) animatePercentText(el);
      } else {
        el.classList.remove('show-visual-item');
        const pctTxt = el.querySelector('.pct-text');
        if (pctTxt) {
          pctTxt.innerText = '0%';
          pctTxt.removeAttribute('data-animated');
        }
      }
    });

    // 3. Trigger special actions on absolute target goals
    if (stepIndex === '1') runValueCounter('liveCounter', 3241);
    if (stepIndex === '4') runValueCounter('revCounter', 14280);
  };

  // Premium observer configuration to detect active readings accurately
  const stepObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      // Fires when step is around the upper-middle frame of viewport window
      if (entry.isIntersecting) {
        const activeIdx = entry.target.getAttribute('data-step-index');
        updateVisuals(activeIdx);
      }
    });
  }, {
    rootMargin: "-25% 0px -40% 0px", // Focus window optimized for responsive screen centers
    threshold: 0.1
  });

  steps.forEach(step => stepObserver.observe(step));
});




// ─── HIGH-END FEATURES SECTION ENGINE ───
document.addEventListener("DOMContentLoaded", () => {
  const cards = document.querySelectorAll('.feat-card');

  // 1. Staggered Scroll Entrance Reveal Loader
  const featureObserver = new IntersectionObserver((entries) => {
    let delayCounter = 0;

    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.classList.contains('reveal-active')) {
        // Apply structured cascade timing loops to render left-to-right
        setTimeout(() => {
          entry.target.classList.add('reveal-active');
        }, delayCounter * 120); // 120ms staging delays between each box layout
        delayCounter++;
      }
    });
  }, {
    threshold: 0.1, // Fires immediately when top boundaries break view frame
    rootMargin: "0px 0px -50px 0px"
  });

  // 2. Dual Interaction: Mouse Tracker & 3D Parallax Tilt Vectoring
  cards.forEach(card => {
    featureObserver.observe(card);

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      // Calculate localized relative center offsets (-0.5 to +0.5)
      const centerX = x / rect.width - 0.5;
      const centerY = y / rect.height - 0.5;

      // Limit max tilt threshold rotation to 10 degrees for elite smoothness
      const maxTilt = 10;
      const tiltX = (centerX * maxTilt).toFixed(2);
      const tiltY = (-centerY * maxTilt).toFixed(2); // Invert Y vector to match human movement physics

      // Bind data adjustments to active graphics frame engine
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
      card.style.setProperty('--tilt-x', `${tiltX}deg`);
      card.style.setProperty('--tilt-y', `${tiltY}deg`);
    });

    // Clean reset vector: returns element back onto flat perspective layer smoothly on mouse exit
    card.addEventListener('mouseleave', () => {
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    });
  });
});




/* Features header controller */

// ─── PREMIUM TEXT REVEAL CONTROLLER ───

document.addEventListener("DOMContentLoaded", () => {

    const headerContainer = document.querySelector(".features-header");

    // Some pages don't have a features header.
    if (!headerContainer) return;

    const itemsToStagger = headerContainer.querySelectorAll(".reveal-item");

    // Avoid errors in browsers without IntersectionObserver.
    if (!("IntersectionObserver" in window)) {
        headerContainer.classList.add("animate-header");
        return;
    }

    const headerObserver = new IntersectionObserver((entries) => {

        entries.forEach(entry => {

            if (
                entry.isIntersecting &&
                !headerContainer.classList.contains("animate-header")
            ) {

                headerContainer.classList.add("animate-header");

                itemsToStagger.forEach((item, index) => {
                    item.style.transitionDelay = `${index * 150}ms`;
                });

                headerObserver.unobserve(entry.target);
            }

        });

    }, {
        threshold: 0.2,
        rootMargin: "0px 0px -50px 0px"
    });

    headerObserver.observe(headerContainer);

});




/* Testimonials Reveal Controller */

// ─── TESTIMONIALS TEXT REVEAL CONTROLLER ───
document.addEventListener("DOMContentLoaded", () => {
  const tHeaderContainer = document.querySelector('.testimonials-header');
  if (!tHeaderContainer) return;

  const tItemsToStagger = tHeaderContainer.querySelectorAll('.t-reveal-item');

  const tHeaderObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !tHeaderContainer.classList.contains('animate-t-header')) {

        // 1. Fire container animation class
        tHeaderContainer.classList.add('animate-t-header');

        // 2. Cascade delay sequence mapping (180ms rhythmic stepping)
        tItemsToStagger.forEach((item, index) => {
          item.style.transitionDelay = `${index * 180}ms`;
        });

        // Turn off observer to lock layout states into GPU RAM memory safely
        tHeaderObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.2, // Triggers perfectly when 20% of the block crosses the screen window
    rootMargin: "0px 0px -40px 0px"
  });

  tHeaderObserver.observe(tHeaderContainer);
});







// ─── HIGH-VISIBILITY BACKGROUND MESH ENGINE ───
document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("hero-canvas");
  const hero = document.querySelector(".hero");

  if (!canvas || !hero) return;

  const ctx = canvas.getContext("2d");

  if (!ctx) return;

  let particles = [];
  // Increased mouse tracking radius to 200px for a larger, highly visible interactive wave
  const mouse = { x: null, y: null, radius: 200 };

  const resizeCanvas = () => {
    canvas.width = hero.offsetWidth;
    canvas.height = hero.offsetHeight;
    initParticles();
  };

  class Particle {
    constructor() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height;
      this.vx = (Math.random() - 0.5) * 0.5;
      this.vy = (Math.random() - 0.5) * 0.5;

      // Increased dot thickness (Randomly between 2px and 4px for higher visibility)
      this.radius = Math.random() * 2 + 2;

      // Alternate between your primary blue and secondary emerald green brand colors
      this.color = Math.random() > 0.5 ? "rgba(59, 130, 246, 0.7)" : "rgba(16, 185, 129, 0.7)";
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;

      if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
      if (this.y < 0 || this.y > canvas.height) this.vy *= -1;

      // Magnetic pull towards the mouse cursor
      if (mouse.x !== null && mouse.y !== null) {
        const dx = this.x - mouse.x;
        const dy = this.y - mouse.y;
        const distance = Math.hypot(dx, dy);

        if (distance < mouse.radius) {
          const force = (mouse.radius - distance) / mouse.radius;
          // Subtle gravitation push/pull effect to keep layout dynamic
          this.x += (dx / distance) * force * 1.5;
          this.y += (dy / distance) * force * 1.5;
        }
      }
    }

    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.fill();
    }
  }

  const initParticles = () => {
    particles = [];
    const density = window.innerWidth < 768 ? 50 : 120; // Increased node counts for a denser look
    for (let i = 0; i < density; i++) {
      particles.push(new Particle());
    }
  };

  const drawLines = () => {
    // 1. Structural Connections between individual floating nodes
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.hypot(dx, dy);

        // Extended attachment distance threshold to 130px
        if (dist < 130) {
          // Double the previous transparency limit (up to 0.35) for bright web lines
          const alpha = (1 - dist / 130) * 0.35;
          ctx.strokeStyle = `rgba(59, 130, 246, ${alpha})`;
          ctx.lineWidth = 1.2; // Made connection lines crisper and thicker
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }

      // 2. NEW INTERACTION: Nodes throw visible lightning web lines straight to your mouse cursor
      if (mouse.x !== null && mouse.y !== null) {
        const dxMouse = particles[i].x - mouse.x;
        const dyMouse = particles[i].y - mouse.y;
        const distMouse = Math.hypot(dxMouse, dyMouse);

        if (distMouse < mouse.radius) {
          const alphaMouse = (1 - distMouse / mouse.radius) * 0.45; // Brightest connections near mouse
          ctx.strokeStyle = `rgba(16, 185, 129, ${alphaMouse})`; // Uses your emerald color for cursor glow
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }
      }
    }
  };

  const animate = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    drawLines();
    requestAnimationFrame(animate);
  };

  window.addEventListener("resize", resizeCanvas);
  hero.addEventListener("mousemove", (e) => {
    const rect = hero.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });

  hero.addEventListener("mouseleave", () => {
    mouse.x = null;
    mouse.y = null;
  });

  resizeCanvas();
  animate();
});










// ─── HIGH-END FOOTER INTERACTION ENGINE ───
document.addEventListener("DOMContentLoaded", () => {
  // 1. Staggered Entrance Reveal Loader
  const footerGrid = document.querySelector('.footer-grid');

  if (footerGrid) {
    const footerItems = footerGrid.querySelectorAll('.footer-brand, .footer-col');

    // Assign custom incremental delay paths to columns
    footerItems.forEach((item, index) => {
      item.style.transitionDelay = `${index * 80}ms`;
    });

    const footerObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          footerGrid.classList.add('reveal-footer-active');
          footerObserver.unobserve(entry.target); // Unobserve to lock performance
        }
      });
    }, {
      threshold: 0.05, // Fires early when the footer top edge breaks the viewport
      rootMargin: "0px 0px -20px 0px"
    });

    footerObserver.observe(footerGrid);
  }

  // 2. Magnetic Attraction Logic for Social Icon Links
  const socialButtons = document.querySelectorAll('.social-btn');

  socialButtons.forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      // Calculate local mouse centers
      const x = e.clientX - rect.left - (rect.width / 2);
      const y = e.clientY - rect.top - (rect.height / 2);

      // Elastic pull strength factor
      const strength = 0.3;
      btn.style.transform = `translate3d(${x * strength}px, ${y * strength}px, 0px) scale(1.05)`;
    });

    btn.addEventListener('mouseleave', () => {
      // Snap cleanly back to origin
      btn.style.transform = 'translate3d(0px, 0px, 0px)';
    });
  });
});






// ─── HIGH-END INTEGRATIONS INTERACTION ENGINE ───
document.addEventListener("DOMContentLoaded", () => {
  const intGrid = document.getElementById('intGridContainer');
  const intCopy = document.getElementById('intCopyContainer');

  // 1. Grid Cards Staggered Cascade Allocator
  if (intGrid) {
    const cards = intGrid.querySelectorAll('.int-stagger-card');
    cards.forEach((card, index) => {
      // Calculates a sleek horizontal/vertical winding delay cascade sequence
      card.style.transitionDelay = `${index * 60}ms`;
    });

    const gridObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          intGrid.classList.add('reveal-grid-active');
          gridObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

    gridObserver.observe(intGrid);
  }

  // 2. Text Column Reveal & Bullet point Timeline Controller
  if (intCopy) {
    const revealNodes = intCopy.querySelectorAll('.int-reveal-node');
    const listItems = intCopy.querySelectorAll('.int-stagger-li');

    // Sequence delays for headers
    revealNodes.forEach((node, index) => {
      node.style.transitionDelay = `${index * 100}ms`;
    });

    // Sequence delays for the checkmarks and list text content lines
    listItems.forEach((li, index) => {
      const checkCircle = li.querySelector('.int-check');
      const baseDelay = 300; // Fires right after headers finish cutting in

      li.style.transitionDelay = `${baseDelay + (index * 120)}ms`;
      if (checkCircle) {
        // Pop circle bubbles up right as the line arrives
        checkCircle.style.transitionDelay = `${baseDelay + (index * 120) + 100}ms`;
      }
    });

    const copyObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          intCopy.classList.add('reveal-text-active');
          copyObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

    copyObserver.observe(intCopy);
  }
});







// ─── HIGH-VISIBILITY TRUST ODOMETER CONTROLLER ───
document.addEventListener("DOMContentLoaded", () => {
  const labelContainer = document.querySelector('.logos-label');
  const countElement = document.querySelector('.odometer-count');

  if (!labelContainer || !countElement) return;

  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !labelContainer.classList.contains('label-animate')) {

        // 1. Kick off the line text cascade reveal class
        labelContainer.classList.add('label-animate');

        // 2. High-performance odometer roll sequence
        const targetValue = parseInt(countElement.getAttribute('data-target'), 10);
        const ANIMATION_DURATION = 1800; // Complete the count in exactly 1.8 seconds
        const startTime = performance.now();

        const runOdometerTick = (now) => {
          const progress = Math.min((now - startTime) / ANIMATION_DURATION, 1);

          // Ease-Out Quad formula: Rolls fast at the start, decelerates elegantly at the end
          const easeProgress = progress * (2 - progress);
          const currentCount = Math.floor(easeProgress * targetValue);

          // Render with clean local string arrays (converts to "12,000" automatically)
          countElement.innerText = currentCount.toLocaleString();

          if (progress < 1) {
            requestAnimationFrame(runOdometerTick);
          } else {
            countElement.innerText = targetValue.toLocaleString(); // Guardrail strict match finish
          }
        };

        // Delayed slightly (200ms) to let the fade-up lift transition begin first
        setTimeout(() => {
          requestAnimationFrame(runOdometerTick);
        }, 200);

        // Terminate tracking on this node to lock performance frames into memory safely
        countObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: "0px 0px -20px 0px"
  });

  countObserver.observe(labelContainer);
});








// ─── LIGHTWEIGHT RECOMMENDATIONS LOGIC ENGINE ───
document.addEventListener("DOMContentLoaded", () => {
  const cards = document.querySelectorAll('.rec-stagger-card');
  if (!cards.length) return;

  // Distribute slight stagger delay timers sequentially (60ms delays)
  cards.forEach((card, index) => {
    // Calculates a beautiful cascading reveal delay effect automatically
    card.style.transitionDelay = `${(index % 3) * 60}ms`;
  });

  const recObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // 1. Trigger the clean layout entrance slide
        entry.target.classList.add('reveal-active');

        // 2. Trigger micro-animations inside the visual mockups
        entry.target.classList.add('reveal-active-ui');

        // 3. Fills up your Card 2 Sales bars automatically
        const salesBars = entry.target.querySelectorAll('.sales-bar-fill');
        salesBars.forEach(bar => {
          // Grabs your hardcoded HTML inline widths (e.g. 72%) and animates them
          const inlineWidth = bar.style.width || bar.getAttribute('data-width');
          if (inlineWidth) {
            bar.style.width = '0%'; // Temporary reset to force animation pass
            setTimeout(() => { bar.style.width = inlineWidth; }, 50);
          }
        });

        // Unobserve to keep site performance high and lightweight
        recObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1, // Fires smoothly as soon as 10% of the card enters the view
    rootMargin: "0px 0px -40px 0px"
  });

  cards.forEach(card => recObserver.observe(card));
});
