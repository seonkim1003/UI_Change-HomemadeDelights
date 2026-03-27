document.addEventListener('DOMContentLoaded', function () {

    // --- Banner Functionality (Restored) ---
    const banner = document.getElementById('promo-banner');
    const closeBannerBtn = document.getElementById('close-banner');

    if (banner && closeBannerBtn) {
        closeBannerBtn.addEventListener('click', function () {
            banner.style.display = 'none';
        });
    }

    // --- Mobile Navigation Toggle (Restored) ---
    const navToggle = document.querySelector('.nav-toggle');
    const navLinks = document.querySelector('.nav-links');

    // Add transition class after a short delay to prevent animation on page load
    setTimeout(() => {
        if (navLinks) {
            navLinks.classList.add('transition-ready');
        }
    }, 100);

    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            navLinks.classList.toggle('nav-open');
            navToggle.classList.toggle('is-active');
            document.body.classList.toggle('body-no-scroll');
        });

        // Close menu when a link is clicked
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                if (navLinks.classList.contains('nav-open')) {
                    navLinks.classList.remove('nav-open');
                    navToggle.classList.remove('is-active');
                    document.body.classList.remove('body-no-scroll');
                }
            });
        });
    }

    // --- Fade-in on Scroll Animation (Restored) ---
    const faders = document.querySelectorAll('.fade-in');

    const appearOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };

    const appearOnScroll = new IntersectionObserver(function (entries, appearOnScroll) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            } else {
                entry.target.classList.add('is-visible');
                appearOnScroll.unobserve(entry.target);
            }
        });
    }, appearOptions);

    faders.forEach(fader => {
        appearOnScroll.observe(fader);
    });

    // --- Carousel & Lightbox Functionality ---
    const carouselTrack = document.querySelector('.carousel-track');
    if (carouselTrack) {
        const slides = Array.from(carouselTrack.children);
        const carouselContainer = carouselTrack.closest('.carousel-container');
        const dotsContainer = carouselContainer ? carouselContainer.querySelector('.carousel-dots') : null;
        const nextButton = document.querySelector('.carousel-button.next');
        const prevButton = document.querySelector('.carousel-button.prev');
        const lightbox = document.getElementById('lightbox');
        const lightboxImage = document.getElementById('lightbox-image');
        const lightboxCaption = document.getElementById('lightbox-caption');
        const lightboxClose = document.getElementById('lightbox-close');
        const lightboxPrevBtn = document.getElementById('lightbox-prev');
        const lightboxNextBtn = document.getElementById('lightbox-next');

        let currentIndex = 0;
        let slidesPerPage = 3;

        const updateSlidesPerPage = () => {
            if (window.innerWidth <= 768) {
                slidesPerPage = 1;
            } else if (window.innerWidth <= 992) {
                slidesPerPage = 2;
            } else {
                slidesPerPage = 3;
            }
        };

        const syncDots = () => {
            if (!dotsContainer) return;
            const dots = dotsContainer.querySelectorAll('.carousel-dot');
            dots.forEach((d, i) => d.classList.toggle('active', i === currentIndex));
        };

        const buildDots = () => {
            if (!dotsContainer || !slides.length) return;
            dotsContainer.innerHTML = '';
            updateSlidesPerPage();
            const maxStart = Math.max(0, slides.length - slidesPerPage);
            for (let i = 0; i <= maxStart; i++) {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'carousel-dot';
                btn.setAttribute('aria-label', 'Slide position ' + (i + 1));
                if (i === currentIndex) btn.classList.add('active');
                btn.addEventListener('click', () => {
                    currentIndex = i;
                    updateCarousel();
                });
                dotsContainer.appendChild(btn);
            }
        };

        const updateCarousel = () => {
            if (!slides[0]) return;
            const slideWidth = slides[0].getBoundingClientRect().width;
            carouselTrack.style.transform = 'translateX(-' + slideWidth * currentIndex + 'px)';
            if (prevButton) prevButton.disabled = currentIndex === 0;
            if (nextButton) nextButton.disabled = currentIndex >= slides.length - slidesPerPage;
            syncDots();
        };

        if (nextButton) {
            nextButton.addEventListener('click', () => {
                if (currentIndex < slides.length - slidesPerPage) {
                    currentIndex++;
                    updateCarousel();
                }
            });
        }

        if (prevButton) {
            prevButton.addEventListener('click', () => {
                if (currentIndex > 0) {
                    currentIndex--;
                    updateCarousel();
                }
            });
        }

        window.addEventListener('resize', () => {
            updateSlidesPerPage();
            if (currentIndex > Math.max(0, slides.length - slidesPerPage)) {
                currentIndex = Math.max(0, slides.length - slidesPerPage);
            }
            buildDots();
            updateCarousel();
        });

        updateSlidesPerPage();
        buildDots();
        updateCarousel();

        // --- Lightbox Logic ---
        if (lightbox && lightboxImage && lightboxCaption) {
            const galleryData = slides.map(slide => {
                const img = slide.querySelector('img');
                return {
                    src: img.dataset.largeSrc,
                    caption: img.dataset.caption
                };
            });

            let lightboxIndex = 0;

            function showLightbox(index) {
                const item = galleryData[index];
                lightboxImage.src = item.src;
                lightboxCaption.textContent = item.caption;
                lightboxIndex = index;
                lightbox.classList.add('active');
                document.body.classList.add('body-no-scroll');
            }

            function hideLightbox() {
                lightbox.classList.remove('active');
                document.body.classList.remove('body-no-scroll');
            }

            function showNextImage() {
                lightboxIndex = (lightboxIndex + 1) % galleryData.length;
                showLightbox(lightboxIndex);
            }

            function showPrevImage() {
                lightboxIndex = (lightboxIndex - 1 + galleryData.length) % galleryData.length;
                showLightbox(lightboxIndex);
            }

            slides.forEach((slide, index) => {
                const img = slide.querySelector('img');
                if (img) {
                    img.addEventListener('click', () => showLightbox(index));
                }
            });

            if (lightboxClose) lightboxClose.addEventListener('click', hideLightbox);
            if (lightboxNextBtn) lightboxNextBtn.addEventListener('click', showNextImage);
            if (lightboxPrevBtn) lightboxPrevBtn.addEventListener('click', showPrevImage);

            lightbox.addEventListener('click', (e) => {
                if (e.target === lightbox) hideLightbox();
            });

            document.addEventListener('keydown', (e) => {
                if (lightbox.classList.contains('active')) {
                    if (e.key === 'Escape') hideLightbox();
                    if (e.key === 'ArrowRight') showNextImage();
                    if (e.key === 'ArrowLeft') showPrevImage();
                }
            });
        }
    }

    // --- Language Switcher Functionality ---
    const languageSelect = document.getElementById('language-select');
    const translatableElements = document.querySelectorAll('[data-translate]');

    // Custom Dropdown Elements
    const langDropdown = document.querySelector('.lang-dropdown');
    const langBtn = document.querySelector('.lang-btn');
    const currentLangSpan = document.querySelector('.current-lang');
    const langOptions = document.querySelectorAll('.lang-menu li');

    const updateTranslations = (language) => {
        translatableElements.forEach(element => {
            const key = element.dataset.translate;
            if (translations[language] && translations[language][key]) {
                element.innerHTML = translations[language][key];
            }
        });
    };

    const setLanguage = (language) => {
        document.documentElement.lang = language;
        localStorage.setItem('language', language);
        updateTranslations(language);

        // Update Custom UI
        if (currentLangSpan) {
            currentLangSpan.textContent = language === 'ko' ? '🇰🇷 KO' : '🇺🇸 EN';
        }

        if (langOptions) {
            langOptions.forEach(opt => {
                if (opt.dataset.value === language) {
                    opt.classList.add('selected');
                } else {
                    opt.classList.remove('selected');
                }
            });
        }

        // Sync hidden select
        if (languageSelect) {
            languageSelect.value = language;
        }
    };

    const getInitialLanguage = () => {
        const savedLanguage = localStorage.getItem('language');
        const browserLanguage = navigator.language.split('-')[0];
        return savedLanguage || (translations[browserLanguage] ? browserLanguage : 'en');
    };

    // Initialize
    const initialLanguage = getInitialLanguage();
    setLanguage(initialLanguage);

    // Event Listeners for Custom Dropdown
    if (langDropdown && langBtn) {
        langBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            langDropdown.classList.toggle('active');
        });

        langOptions.forEach(option => {
            option.addEventListener('click', () => {
                const selectedLang = option.dataset.value;
                setLanguage(selectedLang);
                langDropdown.classList.remove('active');
            });
        });

        // Close when clicking outside
        document.addEventListener('click', (e) => {
            if (!langDropdown.contains(e.target)) {
                langDropdown.classList.remove('active');
            }
        });
    }

    // Keep hidden select listener just in case other things use it, 
    // though our custom UI calls setLanguage directly.
    if (languageSelect) {
        languageSelect.addEventListener('change', (e) => {
            setLanguage(e.target.value);
        });
    }
});

