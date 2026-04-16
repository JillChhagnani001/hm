const body = document.body;
const progressFill = document.querySelector('.progress-fill');
const sections = [...document.querySelectorAll('[data-section]')];
const navLinks = [...document.querySelectorAll('.floating-nav a')];
const revealItems = [...document.querySelectorAll('.reveal')];
const parallaxItems = [...document.querySelectorAll('[data-parallax]')];
const phaseCards = [...document.querySelectorAll('[data-phase-card]')];
const tiltCards = [...document.querySelectorAll('.card-tilt')];
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const supportsIntersectionObserver = 'IntersectionObserver' in window;

body.classList.add('js-ready');

const setProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
    progressFill.style.transform = `scaleX(${Math.min(Math.max(progress, 0), 1)})`;
};

const setActiveNav = (id) => {
    navLinks.forEach((link) => {
        const isMatch = link.getAttribute('href') === `#${id}`;
        link.classList.toggle('is-active', isMatch);
        if (isMatch) {
            link.setAttribute('aria-current', 'page');
        } else {
            link.removeAttribute('aria-current');
        }
    });
};

const setActivePhase = (activeIndex) => {
    phaseCards.forEach((card, index) => {
        card.classList.remove('is-active', 'is-before', 'is-after');

        if (index === activeIndex) {
            card.classList.add('is-active');
        } else if (index < activeIndex) {
            card.classList.add('is-before');
        } else {
            card.classList.add('is-after');
        }
    });
};

revealItems.forEach((item, index) => {
    item.style.setProperty('--reveal-delay', `${Math.min(index * 70, 420)}ms`);
});

if (!prefersReducedMotion && supportsIntersectionObserver) {
    const revealObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    revealObserver.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.18,
            rootMargin: '0px 0px -8% 0px',
        }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
} else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
}

if (supportsIntersectionObserver) {
    const sectionObserver = new IntersectionObserver(
        (entries) => {
            const visibleEntry = entries
                .filter((entry) => entry.isIntersecting)
                .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

            if (visibleEntry) {
                setActiveNav(visibleEntry.target.dataset.section);
            }
        },
        {
            threshold: [0.3, 0.55, 0.8],
            rootMargin: '-10% 0px -45% 0px',
        }
    );

    sections.forEach((section) => sectionObserver.observe(section));
}

if (!supportsIntersectionObserver && phaseCards.length) {
    setActivePhase(0);
}

let ticking = false;

const updateParallax = () => {
    if (prefersReducedMotion) {
        return;
    }

    const viewportHeight = window.innerHeight;

    parallaxItems.forEach((item) => {
        const speed = Number(item.dataset.parallax || 0.1);
        const bounds = item.getBoundingClientRect();
        const distanceFromCenter = bounds.top + bounds.height / 2 - viewportHeight / 2;
        const translateY = distanceFromCenter * speed * -0.25;
        item.style.setProperty('--float-y', `${translateY}px`);
    });
};

const onScroll = () => {
    setProgress();

    if (!ticking) {
        window.requestAnimationFrame(() => {
            updateParallax();
            ticking = false;
        });
        ticking = true;
    }
};

window.addEventListener('scroll', onScroll, { passive: true });
window.addEventListener('resize', onScroll);

navLinks.forEach((link) => {
    link.addEventListener('click', () => {
        const id = link.getAttribute('href')?.slice(1);
        if (id) {
            setActiveNav(id);
        }
    });
});

if (!prefersReducedMotion) {
    tiltCards.forEach((card) => {
        card.addEventListener('pointermove', (event) => {
            const bounds = card.getBoundingClientRect();
            const offsetX = (event.clientX - bounds.left) / bounds.width - 0.5;
            const offsetY = (event.clientY - bounds.top) / bounds.height - 0.5;
            card.style.setProperty('--tilt-x', `${offsetY * -7}deg`);
            card.style.setProperty('--tilt-y', `${offsetX * 9}deg`);
        });

        card.addEventListener('pointerleave', () => {
            card.style.setProperty('--tilt-x', '0deg');
            card.style.setProperty('--tilt-y', '0deg');
        });
    });
}

setProgress();
updateParallax();
setActivePhase(0);
setActiveNav('intro');
