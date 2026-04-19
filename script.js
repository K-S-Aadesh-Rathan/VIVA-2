document.addEventListener('DOMContentLoaded', () => {


    // --- Interaction Logic (Nav, Clipboard, Animations) ---

    // Mobile Navigation Toggle
    const mobileNavToggle = document.querySelector('.mobile-nav-toggle');
    const mainNav = document.querySelector('.main-nav');
    const navLinks = document.querySelectorAll('.main-nav a');

    if (mobileNavToggle && mainNav) {
        mobileNavToggle.addEventListener('click', () => {
            mainNav.classList.toggle('open');
            const icon = mobileNavToggle.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-bars');
                icon.classList.toggle('fa-times');
            }
        });

        // Close menu when a link is clicked
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                mainNav.classList.remove('open');
                const icon = mobileNavToggle.querySelector('i');
                if (icon) {
                    icon.classList.add('fa-bars');
                    icon.classList.remove('fa-times');
                }
            });
        });
    }

    // Helper: Clipboard
    const copyToClipboard = (text) => {
        if (!navigator.clipboard) {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            return Promise.resolve();
        }
        return navigator.clipboard.writeText(text);
    };

    // Global Action Links (Call, Email, Whatsapp) — open in respective apps
    document.addEventListener('click', (e) => {
        const link = e.target.closest('.icon-btn'); // Only intercept icon buttons (no href)
        if (!link) return; // .action-link elements already have correct href, let them work natively

        const value = link.getAttribute('data-copy');
        const type = link.getAttribute('data-type');

        if (value && type) {
            e.preventDefault();
            let url;
            if (type === 'phone' || type === 'call') {
                url = 'tel:' + value;
            } else if (type === 'email') {
                url = 'mailto:' + value;
            } else if (type === 'whatsapp') {
                url = 'https://wa.me/' + value.replace('+', '');
            }
            if (url) window.open(url, '_self');
        }
    });

    // Intersection Observer for Scroll Animations
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    const fadeElements = document.querySelectorAll('.fade-in');
    fadeElements.forEach(el => {
        observer.observe(el);
    });

    // Hero Video Smooth Loop Transitions
    const heroVideo = document.querySelector('.hero-video');
    if (heroVideo) {
        // Handle video loop with fade effect
        heroVideo.addEventListener('timeupdate', function () {
            const fadeOutStart = this.duration - 1.5;
            const currentTime = this.currentTime;

            if (currentTime >= fadeOutStart && currentTime < this.duration) {
                const progress = (currentTime - fadeOutStart) / 1.5;
                this.style.opacity = 1 - (progress * 0.2);
            } else if (currentTime < 1.5) {
                const progress = currentTime / 1.5;
                this.style.opacity = 0.8 + (progress * 0.2);
            } else {
                this.style.opacity = 1;
            }
        });
        heroVideo.play().catch(() => {
            console.log('Video autoplay blocked by browser');
        });
    }

    // Active Nav State Logic
    const isSamePageHashLink = (a) => {
        try {
            const url = new URL(a.href, window.location.href);
            const current = new URL(window.location.href);
            return url.pathname === current.pathname && url.hash;
        } catch {
            return false;
        }
    };

    const smoothScrollToHash = (hash) => {
        const el = document.querySelector(hash);
        if (!el) return;
        el.scrollIntoView({ behavior: 'smooth' });
    };

    const setActiveNav = () => {
        const links = document.querySelectorAll('nav a');
        if (!links.length) return;

        const currentPath = (new URL(window.location.href)).pathname.split('/').pop() || 'index.html';
        const hash = window.location.hash;

        links.forEach(link => link.classList.remove('active'));

        // Prefer hash match on index page
        if ((currentPath === '' || currentPath === 'index.html') && hash) {
            const target = Array.from(links).find(l => {
                try {
                    const u = new URL(l.href, window.location.href);
                    return (u.pathname.split('/').pop() || 'index.html') === 'index.html' && u.hash === hash;
                } catch {
                    return false;
                }
            });
            if (target) {
                target.classList.add('active');
                return;
            }
        }

        // Fallback: match current page
        document.querySelectorAll(`.main-nav a[href="${currentPath}"]`).forEach(l => l.classList.add('active'));
    };

    // Smooth scrolling for same-page anchors
    document.querySelectorAll('a[href*="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            if (!isSamePageHashLink(this)) return;
            e.preventDefault();
            const url = new URL(this.href, window.location.href);
            if (url.hash) {
                history.pushState(null, '', url.hash);
                smoothScrollToHash(url.hash);
                setActiveNav();
            }
        });
    });

    window.addEventListener('hashchange', () => {
        setActiveNav();
    });

    // Initial state
    setActiveNav();
    if (window.location.hash) {
        window.setTimeout(() => smoothScrollToHash(window.location.hash), 80);
    }
});
