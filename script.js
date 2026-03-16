document.addEventListener('DOMContentLoaded', () => {

    // ── LOADING SCREEN ───────────────────────────────────────
    const loader = document.getElementById('loader');
    window.addEventListener('load', () => {
        setTimeout(() => loader.classList.add('hidden'), 800);
    });

    // ── MARIGOLD PETAL RAIN ──────────────────────────────────
    const petalContainer = document.getElementById('petal-container');
    const PETAL_COLORS = ['#FF8C00','#FFB347','#FFD700','#FF6600','#FFC200','#E8A020','#FFAA33','#FF7700'];

    function spawnPetal() {
        if (document.hidden) return;
        const p = document.createElement('div');
        p.classList.add('petal');
        const size = (Math.random() * 10 + 7) + 'px';
        const drift = (Math.random() * 60 - 30) + 'px';    // horizontal swing ±30px
        const initRX = Math.floor(Math.random() * 360);     // random start rotateX
        const initRY = Math.floor(Math.random() * 360);     // random start rotateY
        p.style.cssText = `
            width:${size}; height:${size};
            left:${(Math.random() * 110 - 5)}vw;
            background:${PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)]};
            animation-name:petalFall3d;
            animation-duration:${(Math.random() * 6 + 7)}s;
            animation-delay:${(Math.random() * 3)}s;
            --drift:${drift};
            transform:rotateX(${initRX}deg) rotateY(${initRY}deg);
            box-shadow: 1px 2px 4px rgba(0,0,0,0.25);
        `;
        petalContainer.appendChild(p);
        const total = (parseFloat(p.style.animationDuration) + parseFloat(p.style.animationDelay)) * 1000;
        setTimeout(() => { p.remove(); spawnPetal(); }, total);
    }
    for (let i = 0; i < 25; i++) spawnPetal();

    // ── DARK MODE ────────────────────────────────────────────
    const themeToggle = document.getElementById('theme-toggle');
    const html = document.documentElement;
    const savedTheme = localStorage.getItem('artify-theme') || 'light';
    html.setAttribute('data-theme', savedTheme);
    themeToggle.textContent = savedTheme === 'dark' ? '☀️' : '🌙';

    themeToggle.addEventListener('click', () => {
        const current = html.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-theme', next);
        localStorage.setItem('artify-theme', next);
        themeToggle.textContent = next === 'dark' ? '☀️' : '🌙';
    });

    // ── SCROLLED HEADER ──────────────────────────────────────
    const header = document.getElementById('site-header');
    const backToTop = document.getElementById('back-to-top');
    window.addEventListener('scroll', () => {
        const s = window.scrollY > 60;
        header.classList.toggle('scrolled', s);
        backToTop.classList.toggle('visible', window.scrollY > 400);
    }, { passive: true });
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    // ── INTERSECTION OBSERVER (REVEAL + STAGGER) ─────────────
    const reveals = document.querySelectorAll('.reveal');
    let cardIndex = 0;
    const ro = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const delay = el.classList.contains('pin-card') ? (cardIndex++ % 4) * 90 : 0;
            setTimeout(() => el.classList.add('visible'), delay);
            ro.unobserve(el);
        });
    }, { threshold: 0.08 });
    reveals.forEach(el => ro.observe(el));

    // ── CATEGORY FILTER ──────────────────────────────────────
    const pills = document.querySelectorAll('.pill');
    const pinCards = document.querySelectorAll('.pin-card');
    const countDisplay = document.getElementById('count-display');
    const emptyState = document.getElementById('empty-state');

    function updateCount() {
        const visible = document.querySelectorAll('.pin-card:not(.hidden)').length;
        countDisplay.textContent = visible;
        emptyState.style.display = visible === 0 ? 'block' : 'none';
    }

    pills.forEach(pill => {
        pill.addEventListener('click', () => {
            pills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            const filter = pill.dataset.filter;
            pinCards.forEach(card => {
                const match = filter === 'all' || card.dataset.category === filter;
                card.classList.toggle('hidden', !match);
                if (match && !card.classList.contains('visible')) {
                    setTimeout(() => card.classList.add('visible'), 60);
                }
            });
            updateCount();
            // reset search
            document.getElementById('search-input').value = '';
        });
    });

    // ── SEARCH ───────────────────────────────────────────────
    const searchInput = document.getElementById('search-input');
    searchInput.addEventListener('input', () => {
        const q = searchInput.value.toLowerCase().trim();
        // reset all pills
        pills.forEach(p => p.classList.remove('active'));
        document.querySelector('.pill[data-filter="all"]').classList.add('active');
        pinCards.forEach(card => {
            const title = card.querySelector('h3').textContent.toLowerCase();
            const region = card.querySelector('p').textContent.toLowerCase();
            const artist = (card.dataset.artist || '').toLowerCase();
            const match = !q || title.includes(q) || region.includes(q) || artist.includes(q);
            card.classList.toggle('hidden', !match);
        });
        updateCount();
    });

    // ── LIGHTBOX ─────────────────────────────────────────────
    const lightbox   = document.getElementById('lightbox');
    const lbImg      = document.getElementById('lightbox-img');
    const lbCaption  = document.getElementById('lightbox-caption');
    const lbArtist   = document.getElementById('lightbox-artist');
    const lbClose    = document.getElementById('lightbox-close');
    const lbBackdrop = document.getElementById('lightbox-backdrop');

    pinCards.forEach(card => {
        card.addEventListener('click', e => {
            if (e.target.closest('button')) return;
            const img    = card.querySelector('img');
            const title  = card.querySelector('.pin-info h3').textContent;
            const region = card.querySelector('.pin-info p').textContent;
            const artist = card.dataset.artist || '';
            lbImg.src = img.src;
            lbImg.alt = img.alt;
            lbCaption.textContent = `${title}  ·  ${region}`;
            lbArtist.textContent  = artist ? `by ${artist}` : '';
            lightbox.classList.add('open');
            document.body.style.overflow = 'hidden';
        });
    });

    const closeLightbox = () => {
        lightbox.classList.remove('open');
        document.body.style.overflow = '';
    };
    lbClose.addEventListener('click', closeLightbox);
    lbBackdrop.addEventListener('click', closeLightbox);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });

    // ── SAVE BUTTON ──────────────────────────────────────────
    document.querySelectorAll('.pin-save-btn').forEach(btn => {
        btn.addEventListener('click', e => {
            e.stopPropagation();
            const saved = btn.classList.toggle('saved');
            btn.textContent = saved ? 'Saved ✓' : 'Save';
        });
    });

    // ── NEWSLETTER ────────────────────────────────────────────
    const newsletterForm = document.getElementById('newsletter-form');
    const subscribeMsg   = document.getElementById('subscribe-msg');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', e => {
            e.preventDefault();
            newsletterForm.style.display = 'none';
            subscribeMsg.style.display = 'block';
        });
    }

    updateCount();
});
