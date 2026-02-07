document.addEventListener("DOMContentLoaded", () => {
    /* ----------------------------- */
    /* LENIS (SAFE INIT) */
    /* ----------------------------- */
    if (window.Lenis) {
        new Lenis({ autoRaf: true });
    } else {
        console.warn("Lenis not loaded. Smooth scroll disabled.");
    }

    const container = document.querySelector(".trail-container");

    const config = {
        imageCount: 15,
        imageLifespan: 550,
        removalDelay: 50,
        mouseThreshold: 100,
        scrollThreshold: 50,
        idleCursorInterval: 300,
        inDuration: 750,
        outDuration: 1000,
        inEasing: "cubic-bezier(.07,.5,.5,1)",
        outEasing: "cubic-bezier(.87, 0, .13, 1)",
        poolSize: 30, // Object pool size
    };

    const imagePaths = Array.from(
        { length: config.imageCount },
        (_, i) => `assets/img${i + 1}.jpg`
    );

    // ========== OPTIMIZATION 1: Preload all images ==========
    const preloadedImages = [];
    imagePaths.forEach((src) => {
        const img = new Image();
        img.src = src;
        preloadedImages.push(img);
    });

    // ========== OPTIMIZATION 2: Object Pool for DOM elements ==========
    const imagePool = [];
    const activeTrail = [];

    const getPooledImage = () => {
        if (imagePool.length > 0) {
            return imagePool.pop();
        }
        const img = document.createElement("img");
        img.classList.add("trail-img");
        return img;
    };

    const returnToPool = (img) => {
        img.style.cssText = "";
        img.removeAttribute("src");
        if (imagePool.length < config.poolSize) {
            imagePool.push(img);
        }
    };

    // ========== OPTIMIZATION 3: Cache container rect ==========
    let containerRect = container.getBoundingClientRect();
    let rectCacheTime = 0;
    const RECT_CACHE_DURATION = 100; // Cache for 100ms

    const getCachedRect = () => {
        const now = performance.now();
        if (now - rectCacheTime > RECT_CACHE_DURATION) {
            containerRect = container.getBoundingClientRect();
            rectCacheTime = now;
        }
        return containerRect;
    };

    // Update cache on resize/scroll (debounced)
    let resizeTimeout;
    const updateRectCache = () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            containerRect = container.getBoundingClientRect();
            rectCacheTime = performance.now();
        }, 50);
    };
    window.addEventListener("resize", updateRectCache, { passive: true });

    // State variables
    let mouseX = 0,
        mouseY = 0,
        lastMouseX = 0,
        lastMouseY = 0;

    let isMoving = false,
        isCursorInContainer = false,
        isAnimating = false;

    let lastRemovalTime = 0,
        lastSteadyImageTime = 0,
        lastScrollTime = 0;

    let moveTimeout = null,
        scrollTimeout = null;

    // ========== OPTIMIZATION 4: Faster distance check (avoid sqrt) ==========
    const thresholdSquared = config.mouseThreshold * config.mouseThreshold;

    const hasMovedEnough = () => {
        const dx = mouseX - lastMouseX;
        const dy = mouseY - lastMouseY;
        return (dx * dx + dy * dy) > thresholdSquared;
    };

    const isInContainer = (x, y) => {
        const rect = getCachedRect();
        return (
            x >= rect.left &&
            x <= rect.right &&
            y >= rect.top &&
            y <= rect.bottom
        );
    };

    // Set initial mouse position
    const setInitialMousePos = (event) => {
        mouseX = event.clientX;
        mouseY = event.clientY;
        lastMouseX = mouseX;
        lastMouseY = mouseY;
        isCursorInContainer = isInContainer(mouseX, mouseY);
        document.removeEventListener("mouseover", setInitialMousePos, false);
    };
    document.addEventListener("mouseover", setInitialMousePos, false);

    const createImage = () => {
        const img = getPooledImage();
        const rotation = (Math.random() - 0.5) * 50;
        const randomIndex = Math.floor(Math.random() * preloadedImages.length);

        img.src = preloadedImages[randomIndex].src;

        const rect = getCachedRect();
        const left = mouseX - rect.left;
        const top = mouseY - rect.top;

        // Use transform for positioning (GPU accelerated)
        img.style.cssText = `
            left: ${left}px;
            top: ${top}px;
            transform: translate(-50%, -50%) rotate(${rotation}deg) scale(0);
            transition: transform ${config.inDuration}ms ${config.inEasing};
            opacity: 1;
        `;

        container.appendChild(img);

        // Force reflow only once, then animate
        img.offsetHeight;
        img.style.transform = `translate(-50%, -50%) rotate(${rotation}deg) scale(1)`;

        activeTrail.push({
            element: img,
            rotation,
            removeTime: performance.now() + config.imageLifespan,
        });
    };

    const createTrailImage = () => {
        if (!isCursorInContainer) return;

        const now = performance.now();

        if (isMoving && hasMovedEnough()) {
            lastMouseX = mouseX;
            lastMouseY = mouseY;
            createImage();
            return;
        }

        if (!isMoving && now - lastSteadyImageTime >= config.idleCursorInterval) {
            lastSteadyImageTime = now;
            createImage();
        }
    };

    const createScrollTrailImage = () => {
        if (!isCursorInContainer) return;

        lastMouseX += (config.mouseThreshold + 10) * (Math.random() > 0.5 ? 1 : -1);
        lastMouseY += (config.mouseThreshold + 10) * (Math.random() > 0.5 ? 1 : -1);

        createImage();

        lastMouseX = mouseX;
        lastMouseY = mouseY;
    };

    const removeOldImages = () => {
        const now = performance.now();

        if (now - lastRemovalTime < config.removalDelay || activeTrail.length === 0)
            return;

        const oldest = activeTrail[0];
        if (now >= oldest.removeTime) {
            const imgData = activeTrail.shift();
            const img = imgData.element;

            img.style.transition = `transform ${config.outDuration}ms ${config.outEasing}`;
            img.style.transform = `translate(-50%, -50%) rotate(${imgData.rotation}deg) scale(0)`;

            lastRemovalTime = now;

            setTimeout(() => {
                if (img.parentNode) {
                    img.parentNode.removeChild(img);
                }
                returnToPool(img);
            }, config.outDuration);
        }
    };

    // ========== OPTIMIZATION 5: Smart animation loop ==========
    const startAnimation = () => {
        if (isAnimating) return;
        isAnimating = true;
        animate();
    };

    const stopAnimation = () => {
        // Only stop if no trail items remain
        if (activeTrail.length === 0) {
            isAnimating = false;
        }
    };

    const animate = () => {
        if (!isAnimating) return;

        createTrailImage();
        removeOldImages();

        // Keep animating if we have trail items or cursor is in container
        if (activeTrail.length > 0 || isCursorInContainer) {
            requestAnimationFrame(animate);
        } else {
            isAnimating = false;
        }
    };

    // ========== OPTIMIZATION 6: Throttled mouse tracking ==========
    let lastMouseMoveTime = 0;
    const MOUSE_THROTTLE = 16; // ~60fps

    document.addEventListener("mousemove", (e) => {
        const now = performance.now();
        if (now - lastMouseMoveTime < MOUSE_THROTTLE) return;
        lastMouseMoveTime = now;

        mouseX = e.clientX;
        mouseY = e.clientY;
        isCursorInContainer = isInContainer(mouseX, mouseY);

        if (isCursorInContainer) {
            isMoving = true;
            startAnimation();

            clearTimeout(moveTimeout);
            moveTimeout = setTimeout(() => {
                isMoving = false;
            }, 100);
        }
    }, { passive: true });

    // ========== OPTIMIZATION 7: Combined scroll handler ==========
    window.addEventListener("scroll", () => {
        const now = performance.now();

        // Update cursor container check
        isCursorInContainer = isInContainer(mouseX, mouseY);

        if (isCursorInContainer) {
            isMoving = true;
            lastMouseX += Math.random() - 0.5;
            startAnimation();

            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                isMoving = false;
            }, 100);

            // Create scroll trail images (throttled)
            if (now - lastScrollTime >= config.scrollThreshold) {
                lastScrollTime = now;
                createScrollTrailImage();
            }
        }

        // Update rect cache on scroll
        updateRectCache();
    }, { passive: true });
});
