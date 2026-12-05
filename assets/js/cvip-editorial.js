(function () {
    // Mobile navigation drawer toggle
    const toggle = document.getElementById('mobileToggle');
    const drawer = document.getElementById('mobileDrawer');
    if (toggle && drawer) {
        toggle.addEventListener('click', function () {
            const open = drawer.classList.toggle('open');
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
    }

    // Ensure reveal-text elements become visible smoothly
    const reveals = document.querySelectorAll('.reveal-text');
    if (reveals.length) {
        if ('IntersectionObserver' in window) {
            const io = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                    }
                });
            }, { threshold: 0.05 });
            reveals.forEach(function (el) { io.observe(el); });
        } else {
            reveals.forEach(function (el) { el.classList.add('visible'); });
        }
    }

    // Smooth cross-fading campus background slider in editorial heroes
    const heroSliders = document.querySelectorAll('.hero-bg-slider');
    heroSliders.forEach(function (slider) {
        const slides = Array.from(slider.querySelectorAll('.hero-bg-slide'));
        if (slides.length <= 1) return;
        let idx = Math.max(0, slides.findIndex(function (s) { return s.classList.contains('active'); }));
        setInterval(function () {
            slides[idx].classList.remove('active');
            idx = (idx + 1) % slides.length;
            slides[idx].classList.add('active');
        }, 6000);
    });

    // Live countdown to December 9, 2026 (09:00 IST)
    const dEl = document.getElementById('cdDays');
    if (dEl) {
        const target = new Date('2026-12-09T09:00:00+05:30').getTime();
        const hEl = document.getElementById('cdHours');
        const mEl = document.getElementById('cdMins');
        const sEl = document.getElementById('cdSecs');
        const pad = function (n) { return String(Math.max(0, n)).padStart(2, '0'); };

        function tick() {
            const diff = Math.max(0, target - Date.now());
            dEl.textContent = pad(Math.floor(diff / 86400000));
            if (hEl) hEl.textContent = pad(Math.floor((diff % 86400000) / 3600000));
            if (mEl) mEl.textContent = pad(Math.floor((diff % 3600000) / 60000));
            if (sEl) sEl.textContent = pad(Math.floor((diff % 60000) / 1000));
        }

        tick();
        setInterval(tick, 1000);
    }

    // Rotating Editorial LED-Wall Showcase (Homepage)
    const showcase = document.getElementById('editorialShowcase');
    if (showcase) {
        const stage = showcase.querySelector('.showcase-stage');
        const panels = Array.from(showcase.querySelectorAll('.showcase-panel'));
        const tabs = Array.from(showcase.querySelectorAll('.showcase-tab'));
        const prevBtn = document.getElementById('edShowcasePrev');
        const nextBtn = document.getElementById('edShowcaseNext');
        const counterEl = document.getElementById('edShowcaseCounter');
        const kickerEl = document.getElementById('edShowcaseKicker');
        const titleEl = document.getElementById('edShowcaseTitle');
        const progressEl = document.getElementById('edShowcaseProgress');

        const DURATION = 5500;
        let active = 0;
        let timer = null;
        let touchStartX = null;

        function syncHeight() {
            if (!stage || !panels.length) return;
            if (window.innerWidth >= 992) {
                const maxH = panels.reduce(function (acc, p) {
                    return Math.max(acc, p.offsetHeight);
                }, 410);
                stage.style.height = maxH + 'px';
            } else if (panels[active]) {
                stage.style.height = panels[active].offsetHeight + 'px';
            }
        }

        function resetProgress() {
            if (!progressEl) return;
            progressEl.style.transition = 'none';
            progressEl.style.width = '0%';
            void progressEl.offsetWidth;
            progressEl.style.transition = 'width ' + DURATION + 'ms linear';
            progressEl.style.width = '100%';
        }

        function show(idx) {
            active = (idx + panels.length) % panels.length;
            panels.forEach(function (p, i) { p.classList.toggle('active', i === active); });
            tabs.forEach(function (t, i) { t.classList.toggle('active', i === active); });

            const p = panels[active];
            if (kickerEl && p.dataset.kicker) kickerEl.textContent = p.dataset.kicker;
            if (titleEl && p.dataset.title) titleEl.textContent = p.dataset.title;
            if (counterEl) {
                counterEl.textContent = String(active + 1).padStart(2, '0') + ' / ' + String(panels.length).padStart(2, '0');
            }
            syncHeight();
            resetProgress();
        }

        function start() {
            stop();
            resetProgress();
            timer = setInterval(function () { show(active + 1); }, DURATION);
        }

        function stop() {
            if (timer) {
                clearInterval(timer);
                timer = null;
            }
            if (progressEl) {
                progressEl.style.transition = 'none';
            }
        }

        tabs.forEach(function (tab, i) {
            tab.addEventListener('click', function () { show(i); start(); });
        });
        if (prevBtn) prevBtn.addEventListener('click', function () { show(active - 1); start(); });
        if (nextBtn) nextBtn.addEventListener('click', function () { show(active + 1); start(); });

        showcase.addEventListener('mouseenter', stop);
        showcase.addEventListener('mouseleave', start);

        showcase.addEventListener('touchstart', function (e) {
            touchStartX = e.changedTouches[0].screenX;
            stop();
        }, { passive: true });

        showcase.addEventListener('touchend', function (e) {
            if (touchStartX !== null) {
                const dx = e.changedTouches[0].screenX - touchStartX;
                if (Math.abs(dx) > 40) {
                    show(dx < 0 ? active + 1 : active - 1);
                }
                touchStartX = null;
            }
            start();
        }, { passive: true });

        window.addEventListener('resize', syncHeight);
        window.addEventListener('load', syncHeight);
        show(0);
        start();
    }
})();
