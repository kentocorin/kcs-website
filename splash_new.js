(function () {
    'use strict';

    const splash = document.getElementById('splash');
    const splashMotif = document.getElementById('splash-motif');
    const hero = document.querySelector('.hero');
    const persistentMotif = document.getElementById('persistent-motif');
    const navbar = document.getElementById('navbar');
    const headerMotif = document.getElementById('header-motif');
    const flyingMotif = document.getElementById('flying-motif');

    if (!splash || !splashMotif || !hero || !persistentMotif) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
        finishSplashImmediately();
        return;
    }

    // Keep hero text hidden until the splash hands over.
    hero.classList.add('is-intro');

    /*
     * Thrown-object bezier in the (time, scale) plane.
     *
     * Imagine graphing an object tossed upward then falling to the ground:
     *   x-axis = time (0 -> 1)
     *   y-axis = scale of the KCS logo
     *
     * P0 = start point  -> small logo before the throw
     * P1 = control point -> release: throw upward (scale increases sharply)
     * P2 = control point -> falling: arc back down
     * P3 = end point    -> logo lands at its final resting scale
     */
    const bezier = {
        p0: { x: 0, y: 0.35 },
        p1: { x: 0.20, y: 1.55 },
        p2: { x: 0.70, y: 1.55 },
        p3: { x: 1, y: 0.375 }
    };

    function cubicBezier(t, p0, p1, p2, p3) {
        const mt = 1 - t;
        return (
            mt * mt * mt * p0 +
            3 * mt * mt * t * p1 +
            3 * mt * t * t * p2 +
            t * t * t * p3
        );
    }

    function sampleScale(t) {
        return cubicBezier(t, bezier.p0.y, bezier.p1.y, bezier.p2.y, bezier.p3.y);
    }

    /*
     * Compute the pixel delta from the splash motif's start position
     * (centre of viewport) to the persistent motif's final resting position.
     */
    function computeFinalDelta() {
        const splashRect = splashMotif.getBoundingClientRect();
        const persistentRect = persistentMotif.getBoundingClientRect();

        return {
            x: persistentRect.left + persistentRect.width / 2 - (splashRect.left + splashRect.width / 2),
            y: persistentRect.top + persistentRect.height / 2 - (splashRect.top + splashRect.height / 2)
        };
    }

    /*
     * Build the throw keyframes.
     *
     * Phase 1 (ascent, t = 0 -> 0.5):
     *   Position is locked to the viewport centre; ONLY scale animates.
     *
     * Phase 2 (descent, t = 0.5 -> 1):
     *   The logo follows a smooth arch from centre to the persistent motif.
     *   - x(p) uses smoothstep (3p^2 - 2p^3) so horizontal motion starts from
     *     rest and eases to rest.
     *   - y(p) uses a sin^2 arch: -h * sin^2(πp). This peaks at mid-descent,
     *     starts and ends with zero vertical velocity, and lands exactly at
     *     finalDelta.y blended through the same smoothstep.
     */
    function buildThrowKeyframes(finalDelta) {
        const steps = 24;
        const apexT = 0.5;
        const arcHeight = 120;
        const keyframes = [];

        function smoothstep(p) {
            return 3 * p * p - 2 * p * p * p;
        }

        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const scale = sampleScale(t);
            let x, y;

            if (t <= apexT) {
                // Ascent: position is locked to centre; only scale animates.
                x = 0;
                y = 0;
            } else {
                // Descent: smooth arch from centre to final position.
                const p = (t - apexT) / (1 - apexT);
                x = finalDelta.x * smoothstep(p);
                y = -arcHeight * Math.pow(Math.sin(Math.PI * p), 2)
                    + finalDelta.y * smoothstep(p);
            }

            keyframes.push({
                transform: `translate(${x}px, ${y}px) scale(${scale})`,
                offset: t
            });
        }

        return keyframes;
    }

    function runThrowAnimation() {
        const finalDelta = computeFinalDelta();
        const keyframes = buildThrowKeyframes(finalDelta);

        const anim = splashMotif.animate(keyframes, {
            duration: 2400,
            easing: 'linear',
            fill: 'forwards'
        });

        anim.addEventListener('finish', startReveal);
    }

    /*
     * The splash wave itself becomes the mask that reveals the page.
     * We set the mask centre to the persistent motif's position, then expand
     * the mask radius. The page content inside the circle is revealed
     * immediately as the white splash is masked away.
     */
    function startReveal() {
        const persistentRect = persistentMotif.getBoundingClientRect();
        const xPct = ((persistentRect.left + persistentRect.width / 2) / window.innerWidth) * 100;
        const yPct = ((persistentRect.top + persistentRect.height / 2) / window.innerHeight) * 100;

        splash.style.setProperty('--ripple-x', `${xPct}%`);
        splash.style.setProperty('--ripple-y', `${yPct}%`);

        // Reveal the content beneath as the mask expands.
        hero.classList.remove('is-intro');
        persistentMotif.classList.add('is-visible');

        splash.classList.add('is-revealing');

        // Uncover the navbar immediately so it's visible during rollout.
        if (navbar) {
            navbar.classList.add('is-visible');
        }

        // Hand the companion over to the header once the splash is gone.
        setTimeout(() => {
            splash.remove();
            initScrollCompanion();
        }, 3000);
    }

    function finishSplashImmediately() {
        splash.classList.add('is-done');
        persistentMotif.classList.add('is-visible');
        hero.classList.remove('is-intro');
        if (navbar && headerMotif) {
            navbar.classList.add('is-visible');
            headerMotif.classList.add('is-visible');
        }
        initScrollCompanion();
        setTimeout(() => splash.remove(), 800);
    }

    /*
     * On scroll, send a flying motif from the hero up to the header companion
     * spot in the top right. The hero motif parks, the header motif appears,
     * and the flying motif is removed once it arrives.
     */
    function initScrollCompanion() {
        let hasFlown = false;

        function onScroll() {
            // Purely viewport-relative trigger: halfway through the first viewport.
            const scrollProgress = window.scrollY / window.innerHeight;
            const isPastHero = scrollProgress > 0.5;

            if (isPastHero && !hasFlown && flyingMotif && headerMotif) {
                hasFlown = true;
                flyMotifToHeader();
            }
        }

        function buildFlightKeyframes(startX, startY, endX, endY) {
            const steps = 24;
            const apexT = 0.5;
            const arcHeight = 140;
            const deltaX = endX - startX;
            const deltaY = endY - startY;
            const keyframes = [];

            // Scale bezier for the flight: current size -> apex -> header size.
            const s0 = 1.0, s1 = 1.55, s2 = 1.55, s3 = 0.4;

            function smoothstep(p) {
                return 3 * p * p - 2 * p * p * p;
            }

            for (let i = 0; i <= steps; i++) {
                const t = i / steps;
                const scale = cubicBezier(t, s0, s1, s2, s3);
                let x, y;

                if (t <= apexT) {
                    // Ascent: lift straight up from the hero motif.
                    const p = t / apexT;
                    x = startX;
                    y = startY - arcHeight * 0.5 * (1 - Math.cos(Math.PI * p));
                } else {
                    // Descent: arc over to the header position.
                    const p = (t - apexT) / (1 - apexT);
                    x = startX + deltaX * smoothstep(p);
                    y = startY - arcHeight + deltaY * smoothstep(p);
                }

                keyframes.push({
                    transform: `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${scale})`,
                    offset: t
                });
            }

            return keyframes;
        }

        function flyMotifToHeader() {
            const startRect = persistentMotif.getBoundingClientRect();
            const endRect = headerMotif.getBoundingClientRect();

            const startX = startRect.left + startRect.width / 2;
            const startY = startRect.top + startRect.height / 2;
            const endX = endRect.left + endRect.width / 2;
            const endY = endRect.top + endRect.height / 2;

            // Ensure only one motif is visible: hide the hero motif instantly.
            persistentMotif.classList.add('is-gone');

            // Place the flying motif at the hero motif's position.
            flyingMotif.style.transform = `translate(${startX}px, ${startY}px) translate(-50%, -50%) scale(1)`;
            flyingMotif.classList.add('is-active');

            // Animate it with the same thrown-arc logic as the intro.
            const keyframes = buildFlightKeyframes(startX, startY, endX, endY);
            const anim = flyingMotif.animate(keyframes, {
                duration: 1200,
                easing: 'linear',
                fill: 'forwards'
            });

            anim.addEventListener('finish', () => {
                flyingMotif.classList.remove('is-active');
                flyingMotif.style.transform = '';
                headerMotif.classList.add('is-visible');
            });
        }

        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    function start() {
        runThrowAnimation();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start);
    } else {
        start();
    }
})();
