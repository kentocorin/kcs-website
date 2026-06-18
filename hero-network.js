(function () {
    'use strict';

    const canvas = document.getElementById('hero-network');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width, height, dpr;
    let nodes = [];
    let animationId = null;
    let isVisible = true;

    function getCssRgb(variable, alpha) {
        const rgb = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
        return `rgba(${rgb || '190, 98, 89'}, ${alpha})`;
    }

    const config = {
        nodeCount: 28,
        connectionDistance: 130,
        nodeRadius: 3,
        nodeColor: getCssRgb('--md-sys-color-primary-rgb', 0.55),
        lineColor: getCssRgb('--md-sys-color-primary-rgb', 0.20),
        speed: 0.35
    };

    function resize() {
        const parent = canvas.parentElement;
        width = parent.clientWidth;
        height = parent.clientHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';

        ctx.scale(dpr, dpr);

        if (nodes.length === 0) {
            initNodes();
        }
    }

    function initNodes() {
        nodes = [];
        for (let i = 0; i < config.nodeCount; i++) {
            nodes.push({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * config.speed,
                vy: (Math.random() - 0.5) * config.speed,
                pulse: Math.random() * Math.PI * 2
            });
        }
    }

    function draw() {
        ctx.clearRect(0, 0, width, height);

        // Draw connections
        ctx.strokeStyle = config.lineColor;
        ctx.lineWidth = 1.5;

        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const dx = nodes[i].x - nodes[j].x;
                const dy = nodes[i].y - nodes[j].y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < config.connectionDistance) {
                    const opacity = 1 - dist / config.connectionDistance;
                    ctx.globalAlpha = opacity * 0.7;
                    ctx.beginPath();
                    ctx.moveTo(nodes[i].x, nodes[i].y);
                    ctx.lineTo(nodes[j].x, nodes[j].y);
                    ctx.stroke();
                }
            }
        }

        ctx.globalAlpha = 1;

        // Draw nodes with a subtle pulse
        for (const node of nodes) {
            const pulseScale = 1 + Math.sin(node.pulse) * 0.15;

            ctx.fillStyle = config.nodeColor;
            ctx.beginPath();
            ctx.arc(node.x, node.y, config.nodeRadius * pulseScale, 0, Math.PI * 2);
            ctx.fill();

            // Soft outer glow
            ctx.fillStyle = getCssRgb('--md-sys-color-primary-rgb', 0.08);
            ctx.beginPath();
            ctx.arc(node.x, node.y, config.nodeRadius * pulseScale * 3, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function update() {
        for (const node of nodes) {
            node.x += node.vx;
            node.y += node.vy;
            node.pulse += 0.03;

            // Bounce off edges
            if (node.x < 0 || node.x > width) node.vx *= -1;
            if (node.y < 0 || node.y > height) node.vy *= -1;

            node.x = Math.max(0, Math.min(width, node.x));
            node.y = Math.max(0, Math.min(height, node.y));
        }
    }

    function loop() {
        if (!isVisible) return;
        update();
        draw();
        animationId = requestAnimationFrame(loop);
    }

    function start() {
        if (animationId) return;
        loop();
    }

    function stop() {
        if (animationId) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            isVisible = entry.isIntersecting;
            if (isVisible) {
                start();
            } else {
                stop();
            }
        });
    });

    resize();
    observer.observe(canvas);

    window.addEventListener('resize', () => {
        resize();
        draw();
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            stop();
        } else if (isVisible) {
            start();
        }
    });

    if (prefersReducedMotion) {
        draw();
    } else {
        start();
    }
})();
