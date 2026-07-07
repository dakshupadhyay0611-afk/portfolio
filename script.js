document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize Lenis for Smooth Scrolling
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: true,
        mouseMultiplier: 1,
        smoothTouch: false,
        touchMultiplier: 2,
        infinite: false,
    });

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Sync GSAP ScrollTrigger with Lenis
    gsap.registerPlugin(ScrollTrigger);
    
    // Update ScrollTrigger on Lenis scroll
    lenis.on('scroll', ScrollTrigger.update);
    
    // Tell ScrollTrigger to use Lenis' ticker
    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });
    
    // Turn off GSAP's lag smoothing to avoid conflicts with Lenis
    gsap.ticker.lagSmoothing(0);

    // 2. Navigation Scroll Logic
    const nav = document.querySelector('.main-nav');
    let lastScrollY = 0;

    lenis.on('scroll', (e) => {
        const currentScrollY = e.animatedScroll;
        
        // Velocity Skew
        let skew = e.velocity * 0.15;
        skew = Math.max(-5, Math.min(5, skew)); // Clamp to 5 degrees max
        gsap.to('#smooth-content', { skewY: skew, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });

        
        // Add blurred background if scrolled past 50px
        if (currentScrollY > 50) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }

        // Hide on scroll down, show on scroll up
        if (currentScrollY > lastScrollY && currentScrollY > 100) {
            nav.classList.add('hidden');
        } else {
            nav.classList.remove('hidden');
        }
        
        lastScrollY = currentScrollY;
    });

    // 3. Hero Intro Animation Timeline
    const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    // Initial State: Page loads black, then fade in
    gsap.set('body', { autoAlpha: 0 });
    
    heroTl
        .to('body', { autoAlpha: 1, duration: 1 })
        // Ambient Lighting appears
        .to('.hero-ambient-light', { opacity: 1, duration: 2, stagger: 0.5 }, "-=0.5")
        // Wave forms fade in
        .to('.hero-waves', { opacity: 1, duration: 2 }, "-=1.5")
        // Title reveals from mask
        .to('.hero-title', { y: '0%', duration: 1.5, ease: 'expo.out' }, "-=1")
        // Editorial text staggers in
        .to('.hero-editorial p', { y: '0%', duration: 1, stagger: 0.15, ease: 'power3.out' }, "-=1")
        // Navigation fades in
        .from('.main-nav', { y: '-100%', opacity: 0, duration: 1, ease: 'power2.out' }, "-=0.5")
        // Scroll Indicator appears and animates
        .to('.scroll-indicator', { opacity: 1, duration: 1 }, "-=0.5")
        .to('.scroll-line', { y: '100%', duration: 2, repeat: -1, ease: 'power1.inOut' }, "-=0.5");

    // 4. Hero Parallax / Continuous Animation on Scroll
    gsap.to('.hero-title', {
        y: '-30%',
        ease: 'none',
        scrollTrigger: {
            trigger: '.hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true
        }
    });

    // --- AWWWARDS UPGRADES: DYNAMIC BG & MOUSE TRACKING ---
    
    // Ambient Light & Custom Cursor Mouse Tracking
    const light1 = document.getElementById('cursor-light');
    const light2 = document.getElementById('cursor-light-2');
    const customCursor = document.getElementById('custom-cursor');
    const cursorFollower = document.getElementById('cursor-follower');
    
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;

    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        // Instant cursor
        if(customCursor) {
            gsap.set(customCursor, { x: mouseX, y: mouseY });
        }
    });

    gsap.ticker.add(() => {
        if(light1 && light2) {
            gsap.set(light1, { x: mouseX, y: mouseY }); 
            gsap.to(light2, { x: mouseX * 0.9, y: mouseY * 0.9, duration: 1.5, ease: 'power2.out', overwrite: 'auto' });
        }
        if(cursorFollower) {
            gsap.to(cursorFollower, { x: mouseX, y: mouseY, duration: 0.6, ease: 'power3.out', overwrite: 'auto' });
        }
    });

    // Custom Cursor Hover States
    const hoverElements = document.querySelectorAll('.img-wrapper');
    hoverElements.forEach(el => {
        el.addEventListener('mouseenter', () => {
            if(cursorFollower) cursorFollower.classList.add('hover-view');
        });
        el.addEventListener('mouseleave', () => {
            if(cursorFollower) cursorFollower.classList.remove('hover-view');
        });
    });

    // Dynamic Global Background Gradients (Final Art Direction)
    const bgSections = [
        { selector: '.hero', c1: '#050505', c2: '#050505', c3: '#050505' },
        { selector: '.about', c1: '#050505', c2: '#0a0a0a', c3: '#050505' },
        { selector: '.megsan', c1: '#111111', c2: '#1a0505', c3: '#0d0d0d' }, // Graphite & Subtle Red
        { selector: '.zenora', c1: '#06120a', c2: '#1c1f13', c3: '#151a10' }, // Forest Green & Warm Cream
        { selector: '.porsche', c1: '#050505', c2: '#200505', c3: '#050505' }, // Pitch Black & Cinematic Red
        { selector: '.goboult', c1: '#121417', c2: '#151712', c3: '#1c2229' }, // Dark Grey & Olive
        { selector: '.jordan', c1: '#1a0505', c2: '#050505', c3: '#0a0505' }, // Chicago Red/Black
        { selector: '.footer', c1: '#050505', c2: '#050505', c3: '#050505' }
    ];

    bgSections.forEach((section) => {
        const el = document.querySelector(section.selector);
        if(el) {
            ScrollTrigger.create({
                trigger: el,
                start: 'top 50%',
                end: 'bottom 50%',
                onEnter: () => {
                    gsap.to('.global-gradient-bg', { 
                        '--bg-color1': section.c1, 
                        '--bg-color2': section.c2, 
                        '--bg-color3': section.c3, 
                        duration: 2.5, 
                        ease: 'sine.inOut',
                        overwrite: 'auto' 
                    });
                },
                onEnterBack: () => {
                    gsap.to('.global-gradient-bg', { 
                        '--bg-color1': section.c1, 
                        '--bg-color2': section.c2, 
                        '--bg-color3': section.c3, 
                        duration: 2.5, 
                        ease: 'sine.inOut',
                        overwrite: 'auto' 
                    });
                }
            });
        }
    });

    // Animate the gradient positions slowly over time
    gsap.to('.global-gradient-bg', {
        '--bg-x1': '20%', '--bg-y1': '80%',
        '--bg-x2': '80%', '--bg-y2': '20%',
        '--bg-x3': '70%', '--bg-y3': '70%',
        duration: 20,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
    });


    // Animate Waves slowly continuously
    gsap.to('.wave-path-1', {
        attr: { d: 'M0,50 Q25,70 50,50 T100,50 L100,100 L0,100 Z' },
        duration: 4,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
    });

    gsap.to('.wave-path-2', {
        attr: { d: 'M0,60 Q25,40 50,60 T100,60 L100,100 L0,100 Z' },
        duration: 5,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
        delay: 0.5
    });

    // 5. About Section Animations
    const aboutTl = gsap.timeline({
        scrollTrigger: {
            trigger: '.about',
            start: 'top 75%',
            end: 'bottom 25%',
            toggleActions: 'play none none none'
        }
    });

    aboutTl
        .to('.about-line', {
            y: '0%',
            duration: 1.2,
            stagger: 0.15,
            ease: 'expo.out'
        })
        .to('.about-p', {
            y: '0%',
            duration: 1,
            stagger: 0.1,
            ease: 'power3.out'
        }, "-=0.8");

    // 5. Scroll Reveals
    const fadeElements = gsap.utils.toArray('.reveal-fade');
    fadeElements.forEach(el => {
        let staggerDelay = 0;
        if(el.classList.contains('delay-1')) staggerDelay = 0.2;
        if(el.classList.contains('delay-2')) staggerDelay = 0.4;
        if(el.classList.contains('delay-3')) staggerDelay = 0.6;
        
        gsap.fromTo(el, 
            { y: 30, opacity: 0 },
            { 
                y: 0, 
                opacity: 1, 
                duration: 1.2, 
                ease: "power2.out",
                delay: staggerDelay,
                scrollTrigger: {
                    trigger: el,
                    start: "top 90%",
                    toggleActions: "play none none reverse"
                }
            }
        );
    });

    const slideElements = gsap.utils.toArray('.reveal-slide');
    slideElements.forEach(el => {
        gsap.fromTo(el, 
            { y: 50, opacity: 0 },
            { 
                y: 0, 
                opacity: 1, 
                duration: 1.6, 
                ease: "power2.out",
                scrollTrigger: {
                    trigger: el,
                    start: "top 90%",
                    toggleActions: "play none none reverse"
                }
            }
        );
    });

    // 7. Horizontal Scroll Gallery removed as per vertical grid architecture

    // 8. Lightbox Logic
    const lightbox = document.getElementById('lightbox');
    const lbImg = document.getElementById('lb-img');
    const lbTitle = document.getElementById('lb-title');
    const lbProject = document.getElementById('lb-project');
    const lbCurrent = document.getElementById('lb-current');
    const lbTotal = document.getElementById('lb-total');
    
    let currentImages = [];
    let currentIndex = 0;

    const allLightboxImages = document.querySelectorAll('.lightbox-img');
    
    allLightboxImages.forEach(img => {
        img.addEventListener('click', (e) => {
            e.stopPropagation();
            const project = img.getAttribute('data-project');
            currentImages = Array.from(document.querySelectorAll(`.lightbox-img[data-project="${project}"]`));
            currentIndex = currentImages.indexOf(img);
            openLightbox();
        });
    });

    function openLightbox() {
        lenis.stop(); // Prevent scrolling
        document.body.style.overflow = 'hidden'; // Fallback
        
        lbTotal.innerText = currentImages.length;
        
        // Preload current image immediately
        const currentImg = currentImages[currentIndex];
        lbImg.src = currentImg.src;
        lbTitle.innerText = currentImg.getAttribute('data-title') || 'Artwork';
        lbProject.innerText = currentImg.getAttribute('data-project');
        lbCurrent.innerText = currentIndex + 1;
        
        // Open animation
        lightbox.style.display = 'flex';
        // force reflow
        lightbox.offsetHeight;
        lightbox.classList.add('active');
        
        // Scale in image
        lbImg.classList.add('loaded');
    }

    function closeLightbox() {
        lbImg.classList.remove('loaded');
        lightbox.classList.remove('active');
        
        setTimeout(() => {
            lightbox.style.display = 'none';
            document.body.style.overflow = '';
            lenis.start();
        }, 400); // Matches CSS transition duration
    }

    function updateLightboxContent() {
        // Fade out slightly
        lbImg.style.opacity = '0';
        lbImg.style.transform = 'scale(0.98)';
        
        setTimeout(() => {
            const currentImg = currentImages[currentIndex];
            lbImg.src = currentImg.src;
            lbTitle.innerText = currentImg.getAttribute('data-title') || 'Artwork';
            lbProject.innerText = currentImg.getAttribute('data-project');
            lbCurrent.innerText = currentIndex + 1;
            
            // Fade back in
            lbImg.onload = () => {
                lbImg.style.opacity = '1';
                lbImg.style.transform = 'scale(1)';
            };
        }, 200);
    }

    function nextImage(e) {
        if(e) e.stopPropagation();
        currentIndex = (currentIndex + 1) % currentImages.length;
        updateLightboxContent();
    }

    function prevImage(e) {
        if(e) e.stopPropagation();
        currentIndex = (currentIndex - 1 + currentImages.length) % currentImages.length;
        updateLightboxContent();
    }

    // Event Listeners for Lightbox
    document.getElementById('lb-close').addEventListener('click', (e) => {
        e.stopPropagation();
        closeLightbox();
    });
    
    document.getElementById('lb-next').addEventListener('click', nextImage);
    document.getElementById('lb-prev').addEventListener('click', prevImage);
    
    // Close on overlay click
    document.querySelector('.lightbox-overlay').addEventListener('click', closeLightbox);

    // Prevent closing when clicking the image itself
    lbImg.addEventListener('click', (e) => {
        e.stopPropagation();
    });

    // Keyboard controls
    document.addEventListener('keydown', (e) => {
        if (!lightbox.classList.contains('active')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowRight') nextImage();
        if (e.key === 'ArrowLeft') prevImage();
    });

    // 9. Goboult Cursor Ripple Effect
    const goboultWrappers = document.querySelectorAll('.goboult .img-wrapper');
    
    goboultWrappers.forEach(wrapper => {
        const baseImg = wrapper.querySelector('img');
        if (!baseImg) return;
        
        let lastTime = 0;
        wrapper.addEventListener('mousemove', (e) => {
            const now = Date.now();
            if (now - lastTime < 40) return; // throttle DOM inserts
            lastTime = now;
            
            const rect = wrapper.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const ripple = document.createElement('div');
            ripple.classList.add('ripple-clone');
            
            ripple.style.setProperty('--x', `${x}px`);
            ripple.style.setProperty('--y', `${y}px`);
            ripple.style.setProperty('--w', `${rect.width}px`);
            ripple.style.setProperty('--h', `${rect.height}px`);
            
            ripple.style.left = `${x}px`;
            ripple.style.top = `${y}px`;
            
            const imgClone = baseImg.cloneNode();
            ripple.appendChild(imgClone);
            
            wrapper.appendChild(ripple);
            
            setTimeout(() => {
                if(wrapper.contains(ripple)) {
                    ripple.remove();
                }
            }, 1200); 
        });
    });

    // --- AWWWARDS UPGRADE: IMAGE PARALLAX ---
    gsap.utils.toArray('.img-wrapper img').forEach(img => {
        if(img.classList.contains('lightbox-main-img') || img.closest('.ripple-clone')) return;

        gsap.set(img, { scale: 1.15, yPercent: -10, transformOrigin: "center center" });

        gsap.to(img, {
            yPercent: 10,
            ease: "none",
            scrollTrigger: {
                trigger: img.parentElement,
                start: "top bottom",
                end: "bottom top",
                scrub: true
            }
        });
    });

    // --- AWWWARDS UPGRADE: FOOTER CURTAIN REVEAL ---
    gsap.fromTo('.footer-content', 
        { yPercent: -40, opacity: 0 },
        {
            yPercent: 0,
            opacity: 1,
            ease: "none",
            scrollTrigger: {
                trigger: '.footer',
                start: "top bottom",
                end: "bottom bottom",
                scrub: true
            }
        }
    );
});
