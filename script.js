/**
 * ================================================
 * ZERO NET - Main JavaScript
 * Features: Formspree Integration, Animations, Navigation
 * ================================================
 */

(function() {
    'use strict';

    // ==========================================
    // CONFIGURATION
    // ==========================================
    const CONFIG = {
        formspreeEndpoint: 'https://formspree.io/f/xnnnonqb',
        whatsappNumber: '6285156431962',  // Ganti dengan nomor WA bisnis
        modalAutoCloseDelay: 3000          // ms sebelum modal tutup otomatis
    };

    // ==========================================
    // DOM ELEMENTS
    // ==========================================
    const elements = {
        form: document.getElementById('contactForm'),
        modal: document.getElementById('successModal'),
        modalContent: document.getElementById('modalContent'),
        feedback: document.getElementById('formFeedback'),
        submitBtn: document.getElementById('submitBtn'),
        mobileMenuBtn: document.getElementById('mobileMenuBtn'),
        mobileMenu: document.getElementById('mobileMenu'),
        nav: document.querySelector('nav')
    };

    // ==========================================
    // FORMSPREE FORM HANDLER
    // ==========================================
    function initForm() {
        if (!elements.form) {
            console.warn('[ZeroNet] Form element not found');
            return;
        }

        elements.form.addEventListener('submit', handleFormSubmit);
        console.log('[ZeroNet] Form initialized with Formspree');
    }

    async function handleFormSubmit(event) {
        event.preventDefault();

        const form = event.target;

        // Validasi dasar
        if (!validateForm(form)) return;

        // Tampilkan state loading
        setLoading(true);

        try {
            // Kirim data ke Formspree menggunakan Fetch API
            const response = await fetch(CONFIG.formspreeEndpoint, {
                method: 'POST',
                body: new FormData(form),
                headers: {
                    'Accept': 'application/json'
                }
            });

            const data = await response.json();

            if (response.ok) {
                // SUKSES
                console.log('[ZeroNet] Form submitted successfully:', data);
                showSuccessModal();
                form.reset();
                clearErrors();

                // Auto-close modal setelah delay
                setTimeout(closeModal, CONFIG.modalAutoCloseDelay);

            } else {
                // Error dari server
                throw new Error(data.error || 'Gagal mengirim pesan');
            }

        } catch (error) {
            console.error('[ZeroNet] Form error:', error);
            showError(error.message);

        } finally {
            // Kembalikan tombol ke normal
            setLoading(false);
        }
    }

    function validateForm(form) {
        let isValid = true;
        clearErrors();

        const nameInput = form.querySelector('#name');
        const emailInput = form.querySelector('#email');

        // Validasi nama
        if (!nameInput.value.trim()) {
            showFieldError(nameInput, 'Nama wajib diisi');
            isValid = false;
        }

        // Validasi email
        if (!emailInput.value.trim()) {
            showFieldError(emailInput, 'Email wajib diisi');
            isValid = false;
        } else if (!isValidEmail(emailInput.value)) {
            showFieldError(emailInput, 'Format email tidak valid');
            isValid = false;
        }

        return isValid;
    }

    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    function showFieldError(input, message) {
        input.classList.add('error');

        // Buat elemen error
        const errorEl = document.createElement('p');
        errorEl.className = 'field-error text-red-400 text-xs mt-1 ml-1';
        errorEl.textContent = message;

        input.parentNode.appendChild(errorEl);

        // Hapus error saat user mulai mengetik
        input.addEventListener('input', function handler() {
            input.classList.remove('error');
            errorEl.remove();
            input.removeEventListener('input', handler);
        }, { once: true });
    }

    function clearErrors() {
        // Hapus semua pesan error field
        document.querySelectorAll('.field-error').forEach(el => el.remove());
        
        // Hapus class error dari inputs
        document.querySelectorAll('.form-input.error').forEach(el => {
            el.classList.remove('error');
        });

        // Sembunyikan feedback container
        if (elements.feedback) {
            elements.feedback.classList.add('hidden');
            elements.feedback.innerHTML = '';
        }
    }

    function showError(message) {
        if (!elements.feedback) return;

        elements.feedback.className = 'mt-4 p-4 rounded-xl bg-red-500/10 border border-red-500/30';
        elements.feedback.innerHTML = `
            <div class="flex flex-col items-center gap-2 text-red-400 text-center">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                <div>
                    <p class="font-medium">${message}</p>
                    <a href="https://wa.me/${CONFIG.whatsappNumber}" target="_blank" rel="noopener noreferrer" class="underline text-sm mt-1 inline-block">
                        Atau hubungi via WhatsApp →
                    </a>
                </div>
            </div>
        `;
        elements.feedback.classList.remove('hidden');
    }

    function setLoading(isLoading) {
        if (!elements.submitBtn) return;

        elements.submitBtn.disabled = isLoading;

        const btnText = elements.submitBtn.querySelector('.btn-text');

        if (isLoading) {
            // Simpan teks original
            elements.submitBtn.dataset.originalText = btnText.innerHTML;
            
            // Tampilkan loading
            btnText.innerHTML = `
                <svg class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                </svg>
                Mengirim...
            `;
        } else {
            // Kembalikan teks original
            btnText.innerHTML = elements.submitBtn.dataset.originalText || `
                Kirim Pesan
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
                </svg>
            `;
        }
    }

    // ==========================================
    // MODAL FUNCTIONS
    // ==========================================
    function showSuccessModal() {
        if (!elements.modal || !elements.modalContent) return;

        elements.modal.classList.remove('hidden');
        elements.modal.classList.add('flex');
        
        // Trigger animasi
        requestAnimationFrame(() => {
            elements.modalContent.style.transform = 'scale(1)';
            elements.modalContent.style.opacity = '1';
        });

        // Prevent body scroll
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        if (!elements.modal || !elements.modalContent) return;

        elements.modalContent.style.transform = 'scale(0.95)';
        elements.modalContent.style.opacity = '0';

        setTimeout(() => {
            elements.modal.classList.add('hidden');
            elements.modal.classList.remove('flex');
            document.body.style.overflow = '';
        }, 200);
    }

    // Expose globally untuk onclick di HTML
    window.closeModal = closeModal;

    function initModalEvents() {
        if (!elements.modal) return;

        // Tombol tutup di dalam modal
        const closeBtn = elements.modal.querySelector('button');
        if (closeBtn) {
            closeBtn.addEventListener('click', closeModal);
        }

        // Klik luar modal untuk tutup
        elements.modal.addEventListener('click', function(event) {
            if (event.target === elements.modal) {
                closeModal();
            }
        });

        // Tombol Escape
        document.addEventListener('keydown', function(event) {
            if (event.key === 'Escape') {
                closeModal();
            }
        });
    }

    // ==========================================
    // MOBILE MENU
    // ==========================================
    function initMobileMenu() {
        if (!elements.mobileMenuBtn || !elements.mobileMenu) return;

        elements.mobileMenuBtn.addEventListener('click', toggleMobileMenu);

        // Tutup menu saat klik link
        const menuLinks = elements.mobileMenu.querySelectorAll('a');
        menuLinks.forEach(function(link) {
            link.addEventListener('click', closeMobileMenu);
        });

        // Tutup saat klik di luar
        document.addEventListener('click', function(event) {
            if (!elements.mobileMenu.contains(event.target) && 
                !elements.mobileMenuBtn.contains(event.target)) {
                closeMobileMenu();
            }
        });
    }

    function toggleMobileMenu() {
        elements.mobileMenu.classList.toggle('hidden');
    }

    function closeMobileMenu() {
        elements.mobileMenu.classList.add('hidden');
    }

    // ==========================================
    // NAVBAR SCROLL EFFECT
    // ==========================================
    function initNavScroll() {
        if (!elements.nav) return;

        let lastScrollY = 0;

        window.addEventListener('scroll', function() {
            const currentScrollY = window.pageYOffset;

            if (currentScrollY > 50) {
                elements.nav.style.backgroundColor = 'rgba(10, 14, 23, 0.98)';
                elements.nav.style.boxShadow = '0 4px 30px rgba(0, 0, 0, 0.3)';
            } else {
                elements.nav.style.backgroundColor = 'rgba(10, 14, 23, 0.85)';
                elements.nav.style.boxShadow = 'none';
            }

            lastScrollY = currentScrollY;
        }, { passive: true });
    }

    // ==========================================
    // SCROLL REVEAL ANIMATION
    // ==========================================
    function initScrollReveal() {
        const revealElements = document.querySelectorAll('.reveal');

        if (!revealElements.length) return;

        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver(function(entries) {
            entries.forEach(function(entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    // Stop observing setelah animasi
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        revealElements.forEach(function(el) {
            observer.observe(el);
        });
    }

    // ==========================================
    // SMOOTH SCROLL FOR ANCHOR LINKS
    // ==========================================
    function initSmoothScroll() {
        const anchorLinks = document.querySelectorAll('a[href^="#"]');

        anchorLinks.forEach(function(anchor) {
            anchor.addEventListener('click', function(event) {
                event.preventDefault();

                const targetId = this.getAttribute('href');
                const targetElement = document.querySelector(targetId);

                if (targetElement) {
                    const navHeight = elements.nav ? elements.nav.offsetHeight : 0;
                    const targetPosition = targetElement.offsetTop - navHeight;

                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            });
        });
    }

    // ==========================================
    // REDUCED MOTION CHECK
    // ==========================================
    function checkReducedMotion() {
        const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        
        if (mediaQuery.matches) {
            document.documentElement.style.setProperty('--animation-duration', '0.01ms');
            console.log('[ZeroNet] Reduced motion enabled');
        }
    }

    // ==========================================
    // INITIALIZATION
    // ==========================================
    function init() {
        console.log('[ZeroNet] Initializing website...');

        checkReducedMotion();
        initMobileMenu();
        initNavScroll();
        initScrollReveal();
        initSmoothScroll();
        initModalEvents();
        initForm();

        console.log('[ZeroNet] Website ready!');
    }

    // Jalankan saat DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();