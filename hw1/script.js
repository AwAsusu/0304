document.addEventListener('DOMContentLoaded', () => {

    /* =========================================================================
       1. Custom Cursor
       ========================================================================= */
    const cursorDot = document.querySelector('.cursor-dot');
    const cursorRing = document.querySelector('.cursor-ring');
    let mouseX = 0;
    let mouseY = 0;
    let ringX = 0;
    let ringY = 0;

    // Check if it's touch device
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    if (!isTouchDevice && cursorDot && cursorRing) {
        window.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;

            // Immediate update for dot
            cursorDot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
        });

        // Smooth follow for ring
        const renderCursor = () => {
            ringX += (mouseX - ringX) * 0.15;
            ringY += (mouseY - ringY) * 0.15;
            cursorRing.style.transform = `translate(${ringX}px, ${ringY}px)`;
            requestAnimationFrame(renderCursor);
        };
        renderCursor();

        // Hover effects
        const interactiveElements = document.querySelectorAll('a, button, input, textarea, .bento-box');
        interactiveElements.forEach(el => {
            el.addEventListener('mouseenter', () => cursorRing.classList.add('hover'));
            el.addEventListener('mouseleave', () => cursorRing.classList.remove('hover'));
        });
    }

    /* =========================================================================
       2. Loading Sequence
       ========================================================================= */
    const loader = document.querySelector('.loader');

    // Only run loading sequence if loader exists (on index.html)
    if (loader) {
        const progress = document.querySelector('.progress');
        const loaderSpans = document.querySelectorAll('.loader-text span');
        const loaderStatus = document.querySelector('.loader-status');

        const statusMessages = [
            "正在載入神經網絡模型...",
            "解密視覺緩衝區...",
            "編譯 WebGL 著色器...",
            "建立安全通訊隧道...",
            "存取權限：已批准。"
        ];

        // Animate text
        gsap.to(loaderSpans, {
            opacity: 1,
            y: 0,
            stagger: 0.15,
            duration: 0.8,
            ease: "power2.out"
        });

        // Fake loading progress
        let loadProgress = 0;
        let statusIndex = 0;

        const loadInterval = setInterval(() => {
            loadProgress += Math.random() * 8;

            // Update status message based on progress
            if (loadProgress > (statusIndex + 1) * 20 && statusIndex < statusMessages.length - 1) {
                statusIndex++;
                loaderStatus.textContent = statusMessages[statusIndex];
            }

            if (loadProgress >= 100) {
                loadProgress = 100;
                clearInterval(loadInterval);
                loaderStatus.textContent = statusMessages[statusMessages.length - 1];
                loaderStatus.style.color = "var(--acc-green)";

                // Finish loading
                setTimeout(() => {
                    loader.classList.add('hidden');
                    document.body.classList.remove('loading');
                    initHeroAnimations();
                }, 800);
            }
            if (progress) progress.style.width = `${loadProgress}%`;
        }, 100);
    } else {
        // If not on home page, remove loading class immediately
        document.body.classList.remove('loading');
        // Slight delay before fading in elements on subpages
        setTimeout(() => {
            initSubpageAnimations();
        }, 100);
    }


    /* =========================================================================
       3. Three.js Background (WebGL Points)
       ========================================================================= */
    const canvas = document.getElementById('webgl-container');
    const scene = new THREE.Scene();

    // Camera
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Create Particles
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 2500;
    const posArray = new Float32Array(particlesCount * 3);

    for (let i = 0; i < particlesCount * 3; i++) {
        // Spread particles wider
        posArray[i] = (Math.random() - 0.5) * 20;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

    // Material
    const particlesMaterial = new THREE.PointsMaterial({
        size: 0.015,
        color: 0x0ff0fc, // Cyan
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending
    });

    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    // Mouse Interaction for Particles
    let targetX = 0;
    let targetY = 0;
    const windowHalfX = window.innerWidth / 2;
    const windowHalfY = window.innerHeight / 2;

    if (!isTouchDevice) {
        document.addEventListener('mousemove', (event) => {
            targetX = (event.clientX - windowHalfX) * 0.0015;
            targetY = (event.clientY - windowHalfY) * 0.0015;
        });
    }

    // Animation Loop
    const clock = new THREE.Clock();

    const tick = () => {
        const elapsedTime = clock.getElapsedTime();

        // Update particles rotation slowly and follow mouse gently
        particlesMesh.rotation.y += 0.001 + (targetX - particlesMesh.rotation.y) * 0.05;
        particlesMesh.rotation.x += 0.001 + (targetY - particlesMesh.rotation.x) * 0.05;

        // Gentle wave effect
        particlesMesh.position.y = Math.sin(elapsedTime * 0.3) * 0.15;

        renderer.render(scene, camera);
        requestAnimationFrame(tick);
    };

    tick();

    // Resize handler
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    /* =========================================================================
       4. GSAP Scroll Animations
       ========================================================================= */
    gsap.registerPlugin(ScrollTrigger);

    function initHeroAnimations() {
        if (!document.querySelector('.hero-title')) return;
        const tl = gsap.timeline();

        tl.to('.hero-title.slide-up', {
            y: 0,
            opacity: 1,
            duration: 1.2,
            ease: "power4.out"
        })
            .to('.fade-in', {
                y: 0,
                opacity: 1,
                stagger: 0.2,
                duration: 1,
                ease: "power2.out"
            }, "-=0.8");
    }

    function initSubpageAnimations() {
        gsap.to('.fade-in', {
            y: 0,
            opacity: 1,
            stagger: 0.1,
            duration: 0.8,
            ease: "power2.out"
        });
    }

    // Bento Grid Reveal
    const bentoBoxes = gsap.utils.toArray('.bento-box');
    if (bentoBoxes.length > 0) {
        bentoBoxes.forEach((box, i) => {
            gsap.from(box, {
                scrollTrigger: {
                    trigger: box,
                    start: "top 85%",
                    toggleActions: "play none none reverse"
                },
                y: 50,
                opacity: 0,
                duration: 0.8,
                ease: "power3.out",
                delay: i % 3 * 0.1 // Stagger by column
            });
        });
    }

    // Project Rows Reveal
    const projectRows = gsap.utils.toArray('.project-row');
    if (projectRows.length > 0) {
        projectRows.forEach(row => {
            const info = row.querySelector('.project-info');
            const media = row.querySelector('.project-media');

            const isReverse = row.classList.contains('reverse');

            gsap.from(info, {
                scrollTrigger: {
                    trigger: row,
                    start: "top 75%",
                },
                x: isReverse ? 50 : -50,
                opacity: 0,
                duration: 1,
                ease: "power3.out"
            });

            gsap.from(media, {
                scrollTrigger: {
                    trigger: row,
                    start: "top 75%",
                },
                scale: 0.9,
                opacity: 0,
                duration: 1,
                ease: "power3.out",
                delay: 0.2
            });
        });
    }

    // Massive Title Parallax
    const massiveTitle = document.querySelector('.massive');
    if (massiveTitle && document.querySelector('#work')) {
        gsap.to('.massive', {
            scrollTrigger: {
                trigger: '#work',
                start: "top bottom",
                end: "bottom top",
                scrub: 1
            },
            x: 150,
            opacity: 0.3
        });
    }

    /* =========================================================================
       5. 3D Tilt Effect for Cards (Vanilla JS)
       ========================================================================= */
    if (!isTouchDevice) {
        const tiltCards = document.querySelectorAll('.tilt-card');

        tiltCards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left; // x position within the element
                const y = e.clientY - rect.top;  // y position within the element

                const centerX = rect.width / 2;
                const centerY = rect.height / 2;

                const rotateX = ((y - centerY) / centerY) * -10; // Max 10 deg
                const rotateY = ((x - centerX) / centerX) * 10;

                card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;

                // Content layer separation for true 3D
                const content = card.querySelector('.bento-content');
                if (content) {
                    content.style.transform = `translateZ(40px)`;
                }
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
                const content = card.querySelector('.bento-content');
                if (content) {
                    content.style.transform = `translateZ(0px)`;
                }
            });
        });
    }

    /* =========================================================================
       6. Terminal Interaction
       ========================================================================= */
    const execBtn = document.querySelector('.execute-btn');
    const cmdBody = document.querySelector('.cmd-body');

    if (execBtn) {
        execBtn.addEventListener('click', function (e) {
            e.preventDefault();
            const originalText = this.innerHTML;
            this.innerHTML = '<span class="bracket">[</span> 處理中... <span class="bracket">]</span>';
            this.style.color = 'var(--acc-purple)';

            setTimeout(() => {
                this.innerHTML = '<span class="bracket">[</span> 智能合約已簽署 <span class="bracket">]</span>';
                this.style.color = 'var(--acc-green)';
                this.style.textShadow = '0 0 15px rgba(0, 255, 65, 0.6)';

                // Add success message to terminal
                const msg = document.createElement('p');
                msg.className = 'cmd-text success tc-font';
                msg.textContent = '> 核心協議傳輸成功，神經網路已記錄。請等待架構師回覆。';
                msg.style.marginTop = '2rem';
                cmdBody.appendChild(msg);

                // Disable inputs
                document.querySelectorAll('.cmd-input').forEach(input => {
                    input.readOnly = true;
                    input.style.opacity = '0.5';
                });
                this.disabled = true;
                this.style.cursor = 'not-allowed';
            }, 2000);
        });
    }
});
