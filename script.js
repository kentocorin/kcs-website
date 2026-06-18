document.addEventListener('DOMContentLoaded', () => {
    const mobileMenu = document.getElementById('mobile-menu');
    const navLinks = document.getElementById('nav-links');

    // Cover hero parallax background
    const coverBg = document.querySelector('.hero-cover-bg');
    if (coverBg && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        let ticking = false;
        function updateParallax() {
            const scrolled = window.scrollY;
            coverBg.style.transform = `translateY(${scrolled * 0.3}px) scale(1.05)`;
            ticking = false;
        }
        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(updateParallax);
                ticking = true;
            }
        });
        updateParallax();
    }

    // Mobile menu toggle
    if (mobileMenu && navLinks) {
        mobileMenu.addEventListener('click', () => {
            const isOpen = navLinks.classList.toggle('active');
            mobileMenu.classList.toggle('active', isOpen);
            mobileMenu.setAttribute('aria-expanded', String(isOpen));
            mobileMenu.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
        });

        // Close mobile menu when a link is clicked
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                mobileMenu.classList.remove('active');
                mobileMenu.setAttribute('aria-expanded', 'false');
                mobileMenu.setAttribute('aria-label', 'Open menu');
            });
        });
    }

    // Video placeholder interaction
    const videoPlaceholder = document.querySelector('.video-placeholder');
    const videoPlay = document.querySelector('.video-play');

    if (videoPlaceholder && videoPlay) {
        const playHandler = () => {
            // Replace placeholder with embedded video when a real URL is available.
            // For now, show a helpful message.
            alert('Video coming soon. This placeholder will be replaced with your introduction video.');
        };

        videoPlay.addEventListener('click', playHandler);
        videoPlaceholder.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                playHandler();
            }
        });
    }

    // Contact form handling
    const contactForm = document.getElementById('inquiry-form');
    const formResponse = document.getElementById('form-response');

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;

            const formData = new FormData(contactForm);
            const data = Object.fromEntries(formData.entries());

            try {
                const response = await fetch('/api/inquiry', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(data)
                });

                const result = await response.json();

                if (response.ok) {
                    contactForm.classList.add('hidden');
                    formResponse.classList.remove('hidden');
                } else {
                    alert(result.error || 'Something went wrong. Please try again.');
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                }
            } catch (error) {
                console.error('Error submitting form:', error);
                alert('Connection error. Please try again later.');
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }
        });
    }
});
