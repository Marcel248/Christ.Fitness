/* ==========================================================================
   COACH SPORTIF — JAVASCRIPT PRINCIPAL
   Fonctionnalités : Header scroll, Menu mobile, Slider, Scroll reveal,
                     Formulaire de contact avec validation, Compteurs animés, Toast
   ========================================================================== */

'use strict';

/* -------------------------------------------------------------------------
   1. HEADER : Effet au scroll
   ------------------------------------------------------------------------- */
function initHeader() {
    const header = document.getElementById('site-header');
    if (!header) return;

    const onScroll = () => {
        if (window.scrollY > 60) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll(); // état initial
}

/* -------------------------------------------------------------------------
   2. MENU BURGER (Mobile)
   ------------------------------------------------------------------------- */
function initMobileMenu() {
    const burger = document.getElementById('burger');
    const menu   = document.getElementById('mobile-menu');
    if (!burger || !menu) return;

    let isOpen = false;

    const toggle = () => {
        isOpen = !isOpen;
        burger.classList.toggle('open', isOpen);
        menu.classList.toggle('open', isOpen);
        document.body.style.overflow = isOpen ? 'hidden' : '';
    };

    burger.addEventListener('click', toggle);

    // Fermer en cliquant sur un lien
    menu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            isOpen = false;
            burger.classList.remove('open');
            menu.classList.remove('open');
            document.body.style.overflow = '';
        });
    });

    // Fermer avec Escape
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && isOpen) toggle();
    });
}

/* -------------------------------------------------------------------------
   3. SCROLL REVEAL (Intersection Observer)
   ------------------------------------------------------------------------- */
function initScrollReveal() {
    const elements = document.querySelectorAll('.reveal');
    if (!elements.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12,
        rootMargin: '0px 0px -60px 0px'
    });

    elements.forEach(el => observer.observe(el));
}

/* -------------------------------------------------------------------------
   4. SLIDER DE TÉMOIGNAGES
   ------------------------------------------------------------------------- */
function initTestimonialSlider() {
    const track  = document.getElementById('testi-track');
    const dots   = document.getElementById('testi-dots');
    const prevBtn = document.getElementById('prev-testi');
    const nextBtn = document.getElementById('next-testi');

    if (!track) return;

    const slides     = track.querySelectorAll('.testi-slide');
    const dotsEl     = dots ? dots.querySelectorAll('.slider-dot') : [];
    const total      = slides.length;
    let current      = 0;
    let autoInterval = null;

    const goTo = (index) => {
        current = (index + total) % total;
        track.style.transform = `translateX(-${current * 100}%)`;

        dotsEl.forEach((d, i) => d.classList.toggle('active', i === current));
    };

    const next = () => goTo(current + 1);
    const prev = () => goTo(current - 1);

    if (nextBtn) nextBtn.addEventListener('click', () => { next(); resetAuto(); });
    if (prevBtn) prevBtn.addEventListener('click', () => { prev(); resetAuto(); });

    dotsEl.forEach((dot, i) => {
        dot.addEventListener('click', () => { goTo(i); resetAuto(); });
    });

    // Autoplay
    const startAuto = () => { autoInterval = setInterval(next, 5000); };
    const resetAuto = () => { clearInterval(autoInterval); startAuto(); };

    // Swipe touch
    let startX = 0;
    track.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => {
        const diff = startX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 50) {
            diff > 0 ? next() : prev();
            resetAuto();
        }
    });

    startAuto();
    goTo(0);
}

/* -------------------------------------------------------------------------
   5. FORMULAIRE DE CONTACT : Validation & Soumission simulée
   ------------------------------------------------------------------------- */
function initContactForm() {
    const form    = document.getElementById('contact-form');
    const success = document.getElementById('form-success');
    if (!form) return;

    // Règles de validation
    const rules = {
        name: {
            validate: v => v.trim().length >= 2,
            msg: 'Veuillez entrer votre nom (au moins 2 caractères).'
        },
        email: {
            validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
            msg: 'Adresse email invalide.'
        },
        objectif: {
            validate: v => v !== '',
            msg: 'Veuillez sélectionner votre objectif.'
        },
        message: {
            validate: v => v.trim().length >= 10,
            msg: 'Votre message doit contenir au moins 10 caractères.'
        }
    };

    // Validation live (au blur)
    Object.keys(rules).forEach(fieldId => {
        const field = document.getElementById(fieldId);
        if (!field) return;
        field.addEventListener('blur', () => validateField(fieldId));
        field.addEventListener('input', () => {
            if (field.classList.contains('error')) validateField(fieldId);
        });
    });

    function validateField(id) {
        const field = document.getElementById(id);
        const rule  = rules[id];
        if (!field || !rule) return true;

        const valid = rule.validate(field.value);
        field.classList.toggle('error', !valid);

        // Retirer/ajouter le message d'erreur
        let errEl = field.parentElement.querySelector('.field-error');
        if (!valid) {
            if (!errEl) {
                errEl = document.createElement('p');
                errEl.className = 'field-error';
                errEl.style.cssText = 'color:#e55;font-size:0.75rem;margin-top:6px;';
                field.parentElement.appendChild(errEl);
            }
            errEl.textContent = rule.msg;
        } else {
            if (errEl) errEl.remove();
        }
        return valid;
    }

    function validateAll() {
        return Object.keys(rules).map(id => validateField(id)).every(Boolean);
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!validateAll()) {
            showToast('Veuillez corriger les erreurs avant d\'envoyer.', 'error');
            return;
        }

        // Loader
        const btnText    = document.getElementById('btn-text');
        const btnSpinner = document.getElementById('btn-spinner');
        const submitBtn  = document.getElementById('submit-btn');

        if (btnText)    btnText.style.display = 'none';
        if (btnSpinner) btnSpinner.style.display = 'inline';
        if (submitBtn)  submitBtn.disabled = true;

        // Envoi réel : message prérempli dans WhatsApp
        const val = id => document.getElementById(id).value.trim();
        const select = document.getElementById('objectif');
        const texte = [
            'Bonjour Christ Fitness,',
            'Nom : ' + val('name'),
            'E-mail : ' + val('email'),
            val('phone') ? 'Téléphone : ' + val('phone') : '',
            'Objectif : ' + select.options[select.selectedIndex].text,
            '',
            val('message')
        ].filter((l, i) => l || i === 5).join('\n');
        const url = 'https://wa.me/2290161975264?text=' + encodeURIComponent(texte);

        const link = document.getElementById('wa-link');
        if (link) link.href = url;
        window.open(url, '_blank', 'noopener');

        form.style.display = 'none';
        if (success) success.style.display = 'block';
    });

    // Réinitialisation
    window.resetForm = () => {
        form.reset();
        form.style.display = 'block';
        if (success) success.style.display = 'none';

        const btnText    = document.getElementById('btn-text');
        const btnSpinner = document.getElementById('btn-spinner');
        const submitBtn  = document.getElementById('submit-btn');
        if (btnText)    btnText.style.display = 'inline';
        if (btnSpinner) btnSpinner.style.display = 'none';
        if (submitBtn)  submitBtn.disabled = false;

        // Nettoyer les erreurs
        form.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
        form.querySelectorAll('.field-error').forEach(el => el.remove());
    };
}

/* -------------------------------------------------------------------------
   6. TOAST NOTIFICATIONS
   ------------------------------------------------------------------------- */
function showToast(msg, type = 'success') {
    // Retirer les anciens toasts
    document.querySelectorAll('.toast').forEach(t => t.remove());

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span style="margin-right:8px">${type === 'success' ? '✓' : '✕'}</span>
        ${msg}`;
    document.body.appendChild(toast);

    requestAnimationFrame(() => {
        requestAnimationFrame(() => toast.classList.add('show'));
    });

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, 4000);
}

/* -------------------------------------------------------------------------
   7. COMPTEURS ANIMÉS (pour les métriques type "100+")
   ------------------------------------------------------------------------- */
function initCounters() {
    const counters = document.querySelectorAll('.metric-val');
    if (!counters.length) return;

    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const text = el.textContent;
            const match = text.match(/(\d+)/);
            if (!match) return;

            const target = parseInt(match[1]);
            const suffix = text.replace(match[1], '').trim(); // "+", "%", etc.
            let current  = 0;
            const step   = Math.ceil(target / 50);
            const duration = 1200;
            const interval = duration / (target / step);

            const timer = setInterval(() => {
                current = Math.min(current + step, target);
                el.textContent = current + suffix;
                if (current >= target) clearInterval(timer);
            }, interval);

            observer.unobserve(el);
        });
    }, { threshold: 0.5 });

    counters.forEach(el => observer.observe(el));
}

/* -------------------------------------------------------------------------
   8. SMOOTH SCROLL pour les ancres
   ------------------------------------------------------------------------- */
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', e => {
            const id = anchor.getAttribute('href');
            if (id === '#') return;
            const target = document.querySelector(id);
            if (!target) return;
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    });
}

/* -------------------------------------------------------------------------
   9. ACTIVE NAV : Marquer le lien actif selon la page courante
   ------------------------------------------------------------------------- */
function initActiveNav() {
    const page = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('nav a, .mobile-menu a').forEach(link => {
        const href = link.getAttribute('href');
        if (href === page) {
            link.classList.add('active');
        } else if (href !== 'contact.html' && link.classList.contains('nav-cta')) {
            // ne pas retirer active sur nav-cta contact si on est pas sur contact
        }
    });
}

/* -------------------------------------------------------------------------
   10. PARALLAX léger sur les sections hero
   ------------------------------------------------------------------------- */
function initParallax() {
    const heroes = document.querySelectorAll('.hero, .hero-about, .hero-services, .hero-testimonials, .hero-contact');
    if (!heroes.length || window.matchMedia('(max-width: 768px)').matches) return;

    window.addEventListener('scroll', () => {
        const y = window.scrollY;
        heroes.forEach(h => {
            h.style.backgroundPositionY = `calc(center + ${y * 0.3}px)`;
        });
    }, { passive: true });
}

/* -------------------------------------------------------------------------
   11. HOVER sur les cards spécialités : cursor pointer
   ------------------------------------------------------------------------- */
function initCardInteractions() {
    document.querySelectorAll('.specialty-card').forEach(card => {
        card.style.cursor = 'pointer';
        card.addEventListener('click', () => {
            window.location.href = 'service.html';
        });
    });

    // Service cards → contact
    document.querySelectorAll('.service-card').forEach(card => {
        card.style.cursor = 'pointer';
    });
}

/* -------------------------------------------------------------------------
   INIT GLOBAL
   ------------------------------------------------------------------------- */
document.addEventListener('DOMContentLoaded', () => {
    initHeader();
    initMobileMenu();
    initScrollReveal();
    initTestimonialSlider();
    initContactForm();
    initSmoothScroll();
    initCounters();
    initParallax();
    initCardInteractions();
});

// Rendre showToast disponible globalement
window.showToast = showToast;
