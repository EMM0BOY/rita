/*
==========================================================
PREMIUM PHOTO BOOK
gallery.js (Guaranteed Click Fix)
==========================================================*/

(() => {
    "use strict";

    /*==========================================================
        ELEMENTS
    ==========================================================*/
    const pages = [...document.querySelectorAll(".book-page")];
    const cover = document.querySelector(".book-cover");
    const book = document.querySelector(".photo-book");
    const bookPages = document.querySelector(".book-pages");
    const prevBtn = document.getElementById("bookPrev");
    const nextBtn = document.getElementById("bookNext");
    const progressBox = document.getElementById("bookProgress");
    const introVeil = document.getElementById("bookIntroVeil");
    const motesBox = document.getElementById("bookMotes");
    const finaleBox = document.getElementById("bookFinale");
    const finaleReplayBtn = document.getElementById("bookFinaleReplay");
    const gallerySection = document.getElementById("gallery");
    const envelope = document.getElementById("bookEnvelope");
    const letterOverlay = document.getElementById("bookLetter");
    const letterCloseBtn = document.getElementById("bookLetterClose");
    const letterPetalsBox = document.getElementById("letterPetals");

    if (!pages.length) return;

    /*==========================================================
        STATE & CONSTANTS
    ==========================================================*/
    const state = {
        opened: false,
        busy: false,
        spread: 0,
        mobile: false,
        touchStartX: 0,
        touchStartY: 0
    };

    const PAGE_COUNT = pages.length;
    const SPREAD_COUNT = Math.ceil(PAGE_COUNT / 2);
    const FALLBACK_TIME = 900; // Предохранитель разблокировки в миллисекундах

    /*==========================================================
        HELPERS
    ==========================================================*/
    function isMobile() {
        return window.innerWidth <= 1100;
    }

    function clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }

    function lastIndex() {
        return state.mobile ? PAGE_COUNT - 1 : SPREAD_COUNT - 1;
    }

    /*==========================================================
        RENDER FUNCTIONS
    ==========================================================*/
    function updateDevice() {
        const wasMobile = state.mobile;
        state.mobile = isMobile();
        if (bookPages) {
            bookPages.classList.toggle("single", state.mobile);
        }
        if (wasMobile !== state.mobile) {
            dotsBuiltFor = null;
        }
    }

    function clearPages() {
        pages.forEach(page => {
            page.classList.remove("visible", "turn-next", "turn-prev", "reveal-next", "reveal-prev");
        });
    }

    function renderPages() {
        clearPages();
        if (state.mobile) {
            if (pages[state.spread]) pages[state.spread].classList.add("visible");
            return;
        }

        const left = state.spread * 2;
        const right = left + 1;

        if (pages[left]) pages[left].classList.add("visible");
        if (pages[right]) pages[right].classList.add("visible");
    }

    let dotsBuiltFor = null;

    function buildDots() {
        if (!progressBox) return;
        const count = state.mobile ? PAGE_COUNT : SPREAD_COUNT;
        if (dotsBuiltFor === count) return;

        progressBox.innerHTML = "";
        for (let i = 0; i < count; i++) {
            const dot = document.createElement("span");
            dot.className = "dot";
            progressBox.appendChild(dot);
        }
        dotsBuiltFor = count;
    }

    function renderCounter() {
        if (!progressBox) return;

        buildDots();

        const dots = progressBox.querySelectorAll(".dot");
        dots.forEach((dot, idx) => {
            dot.classList.toggle("active", idx === state.spread);
        });

        const left = state.mobile ? state.spread + 1 : state.spread * 2 + 1;
        const right = state.mobile ? state.spread + 1 : Math.min(PAGE_COUNT, left + 1);
        const label = left === right ? `Страница ${left} из ${PAGE_COUNT}` : `Страницы ${left}-${right} из ${PAGE_COUNT}`;
        progressBox.setAttribute("aria-hidden", "false");
        progressBox.setAttribute("role", "img");
        progressBox.setAttribute("aria-label", label);
    }

    function renderButtons() {
        if (prevBtn) prevBtn.disabled = state.spread === 0;

        if (nextBtn) {
            const onLastPage = state.opened && state.spread >= lastIndex();
            nextBtn.disabled = false;
            nextBtn.textContent = !onLastPage
                ? "Дальше →"
                : (state.finaleShown ? "К колесу желаний →" : "Продолжить →");
        }
    }

    function refresh() {
        updateDevice();
        renderPages();
        renderCounter();
        renderButtons();

        if (state.opened && state.spread >= lastIndex() && !state.envelopeShown && !state.envelopeScheduled) {
            state.envelopeScheduled = true;
            setTimeout(showEnvelope, 900);
        }

        // Финал больше не выскакивает поверх конверта раньше времени —
        // остаётся спокойный запас, чтобы заметить и открыть письмо.
        if (state.opened && state.spread >= lastIndex() && !state.finaleShown) {
            scheduleFinaleFallback();
        }
    }

    /*==========================================================
        ТИХИЕ ЗВУКИ (переворот страницы, обложка)
    ==========================================================*/
    let noise = null;
    let noiseReady = false;

    function buildSound() {
        if (noiseReady || typeof Tone === "undefined") return;
        noiseReady = true;
        try {
            const destination = (typeof window.getRitaLimiter === "function" && window.getRitaLimiter()) || Tone.Destination;
            const noiseVolume = new Tone.Volume(-24).connect(destination);
            const filter = new Tone.Filter(1400, "bandpass").connect(noiseVolume);
            filter.Q.value = 0.6;
            noise = new Tone.NoiseSynth({
                noise: { type: "pink" },
                envelope: { attack: 0.008, decay: 0.15, sustain: 0 }
            }).connect(filter);
        } catch (e) {
            noise = null;
        }
    }

    function playPageSound(kind) {
        // Звук проигрывается только если пользователь уже включил звук на сайте
        if (typeof Tone === "undefined" || Tone.context.state !== "running" || window.RitaMuted) return;
        buildSound();
        if (!noise) return;
        try {
            const duration = kind === "cover" ? 0.32 : 0.16;
            noise.triggerAttackRelease(duration, Tone.now());
        } catch (e) {
            /* тихо игнорируем */
        }
    }

    /*==========================================================
        ANIMATIONS & NAVIGATION (WITH SAFETIES)
    ==========================================================*/
    function openBook(callback) {
        if (state.opened || !cover || !bookPages) {
            if (callback) callback();
            return;
        }
        state.opened = true;
        cover.classList.add("open");
        playPageSound("cover");

        let resolved = false;
        const handleOpenComplete = () => {
            if (resolved) return;
            resolved = true;
            bookPages.classList.add("ready");
            if (callback) callback();
        };

        // Ждем CSS, но подстраховываемся таймаутом
        cover.addEventListener("transitionend", handleOpenComplete, { once: true });
        setTimeout(handleOpenComplete, 500);
    }

    function listenAnimationEnd(targetElement) {
        let resolved = false;
        
        const handleFlipComplete = () => {
            if (resolved) return;
            resolved = true;
            refresh();
            state.busy = false; // Кнопки ГАРАНТИРОВАННО разблокируются
        };

        if (targetElement) {
            targetElement.addEventListener("animationend", (e) => {
                if (e.target !== targetElement) return;
                handleFlipComplete();
            }, { once: true });
        }

        // Жесткий предохранитель: если CSS не ответил, принудительно оживляем книгу через 900мс
        setTimeout(handleFlipComplete, FALLBACK_TIME);
    }

    function flipForward() {
        if (state.mobile) {
            clearPages();
            if (pages[state.spread]) pages[state.spread].classList.add("visible");
            refresh();
            state.busy = false;
            return;
        }

        const previous = state.spread - 1;
        const oldRight = previous * 2 + 1;
        const newLeft = state.spread * 2;
        const newRight = newLeft + 1;

        clearPages();

        let animatedPage = null;
        if (pages[oldRight]) {
            pages[oldRight].classList.add("visible", "turn-next");
            animatedPage = pages[oldRight];
        }
        if (pages[newLeft]) pages[newLeft].classList.add("visible", "reveal-next");
        if (pages[newRight]) pages[newRight].classList.add("visible");

        playPageSound("page");
        listenAnimationEnd(animatedPage);
    }

    function flipBackward() {
        if (state.mobile) {
            clearPages();
            if (pages[state.spread]) pages[state.spread].classList.add("visible");
            refresh();
            state.busy = false;
            return;
        }

        const nextSpread = state.spread + 1;
        const oldLeft = nextSpread * 2;
        const newLeft = state.spread * 2;
        const newRight = newLeft + 1;

        clearPages();

        let animatedPage = null;
        if (pages[oldLeft]) {
            pages[oldLeft].classList.add("visible", "turn-prev");
            animatedPage = pages[oldLeft];
        }
        if (pages[newLeft]) pages[newLeft].classList.add("visible");
        if (pages[newRight]) pages[newRight].classList.add("visible", "reveal-prev");

        playPageSound("page");
        listenAnimationEnd(animatedPage);
    }

    function scrollToWheel() {
        const wheel = document.getElementById("wheel");
        if (!wheel) return;
        setTimeout(() => {
            wheel.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 250);
    }

    /*==========================================================
        ФИНАЛ ПОСЛЕ ПОСЛЕДНЕЙ СТРАНИЦЫ
    ==========================================================*/
    state.finaleShown = false;
    state.envelopeShown = false;
    state.envelopeScheduled = false;
    let petalTimer = null;
    let finaleTimer = null;

    // Даём Рите достаточно времени заметить и открыть конверт,
    // прежде чем на страницу мягко наплывёт финальная сцена.
    const FINALE_FALLBACK_DELAY = 6500;   // если конверт не тронут
    const FINALE_AFTER_LETTER_DELAY = 1300; // после того как письмо закрыто

    function scheduleFinaleFallback() {
        if (state.finaleShown || finaleTimer) return;
        finaleTimer = setTimeout(() => {
            finaleTimer = null;
            // Пока письмо открыто — не перебиваем момент, ждём, когда закроют
            if (letterOverlay && letterOverlay.classList.contains("open")) return;
            showFinale();
        }, FINALE_FALLBACK_DELAY);
    }

    function cancelFinaleFallback() {
        if (finaleTimer) {
            clearTimeout(finaleTimer);
            finaleTimer = null;
        }
    }

    function spawnPetals() {
        if (!finaleBox) return;
        const emojis = ["🌸", "🌹", "❤️"];
        const count = state.mobile ? 10 : 18;

        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                if (!finaleBox.classList.contains("show")) return;
                const petal = document.createElement("span");
                petal.className = "book-finale-petal";
                petal.textContent = emojis[Math.floor(Math.random() * emojis.length)];
                petal.style.left = Math.random() * 92 + "%";
                petal.style.setProperty("--drift", (Math.random() * 80 - 40) + "px");
                petal.style.animationDuration = (3.5 + Math.random() * 2.5) + "s";
                finaleBox.appendChild(petal);
                setTimeout(() => petal.remove(), 6500);
            }, i * 260);
        }
    }

    function showFinale() {
        if (!finaleBox || state.finaleShown) return;
        cancelFinaleFallback();
        state.finaleShown = true;
        finaleBox.classList.add("show");
        spawnPetals();
        petalTimer = setInterval(spawnPetals, 4200);
    }

    function hideFinale() {
        if (!finaleBox) return;
        finaleBox.classList.remove("show");
        if (petalTimer) clearInterval(petalTimer);
        petalTimer = null;
    }

    finaleReplayBtn?.addEventListener("click", () => {
        cancelFinaleFallback();
        hideFinale();
        state.finaleShown = false;
        closeLetter();
        envelope?.classList.remove("show");
        state.envelopeShown = false;
        state.envelopeScheduled = false;
        state.spread = 0;
        refresh();
        book?.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    /*==========================================================
        КОНВЕРТ И ПИСЬМО НА ПОСЛЕДНЕЙ СТРАНИЦЕ
    ==========================================================*/
    function spawnLetterPetals() {
        if (!letterPetalsBox) return;
        const emojis = ["🌸", "🌹", "❤️"];
        const count = state.mobile ? 8 : 14;

        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                if (!letterOverlay || !letterOverlay.classList.contains("open")) return;
                const petal = document.createElement("span");
                petal.className = "finale-petal";
                petal.textContent = emojis[Math.floor(Math.random() * emojis.length)];
                petal.style.left = Math.random() * 92 + "%";
                petal.style.setProperty("--drift", (Math.random() * 80 - 40) + "px");
                petal.style.animationDuration = (5 + Math.random() * 2.5) + "s";
                letterPetalsBox.appendChild(petal);
                setTimeout(() => petal.remove(), 8500);
            }, i * 280);
        }
    }

    function showEnvelope() {
        if (state.envelopeShown || !envelope) return;
        state.envelopeShown = true;
        envelope.classList.add("show");
    }

    function openLetter() {
        if (!letterOverlay) return;
        cancelFinaleFallback();
        letterOverlay.classList.add("open");
        playPageSound("cover");
        spawnLetterPetals();
        document.addEventListener("keydown", handleLetterEsc);
    }

    function closeLetter() {
        if (!letterOverlay) return;
        const wasOpen = letterOverlay.classList.contains("open");
        letterOverlay.classList.remove("open");
        document.removeEventListener("keydown", handleLetterEsc);

        // Письмо было прочитано — мягко подводим к финальной сцене чуть позже
        if (wasOpen && !state.finaleShown) {
            cancelFinaleFallback();
            setTimeout(showFinale, FINALE_AFTER_LETTER_DELAY);
        }
    }

    function handleLetterEsc(e) {
        if (e.key === "Escape") closeLetter();
    }

    envelope?.addEventListener("click", openLetter);
    envelope?.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openLetter();
        }
    });
    letterCloseBtn?.addEventListener("click", closeLetter);
    letterOverlay?.addEventListener("click", (e) => {
        if (e.target === letterOverlay) closeLetter();
    });

    /*==========================================================
        ЗАСТАВКА ПЕРЕД АЛЬБОМОМ
    ==========================================================*/
    function playVeilIntro() {
        if (!introVeil) return;
        const lines = introVeil.querySelectorAll(".book-intro-veil-line");
        lines.forEach((line, idx) => {
            setTimeout(() => line.classList.add("active"), idx * 2300);
        });

        const totalTime = lines.length * 2300 + 400;
        setTimeout(() => {
            introVeil.classList.add("hidden");
            setTimeout(() => introVeil.classList.add("removed"), 1200);
        }, totalTime);
    }

    let veilPlayed = false;
    if (introVeil && gallerySection) {
        const veilObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting && !veilPlayed) {
                    veilPlayed = true;
                    playVeilIntro();
                    veilObserver.disconnect();
                }
            });
        }, { threshold: 0.35 });
        veilObserver.observe(gallerySection);
    } else if (introVeil) {
        playVeilIntro();
    }

    /*==========================================================
        ПЫЛИНКИ В СВЕТЕ
    ==========================================================*/
    function buildMotes() {
        if (!motesBox) return;
        const count = window.innerWidth < 700 ? 0 : 14;
        for (let i = 0; i < count; i++) {
            const mote = document.createElement("span");
            mote.style.left = Math.random() * 100 + "%";
            mote.style.top = Math.random() * 100 + "%";
            mote.style.animationDuration = (8 + Math.random() * 10) + "s";
            mote.style.animationDelay = (Math.random() * 10) + "s";
            motesBox.appendChild(mote);
        }
    }
    buildMotes();

    /*==========================================================
        EVENT HANDLERS
    ==========================================================*/
    const handleNext = function () {

    if (state.busy) return;

    /* Первый клик — только открыть книгу */

    if (!state.opened) {

        openBook(() => {

            refresh();

        });

        return;

    }

    if (state.spread >= lastIndex()) {

        if (state.finaleShown) {
            scrollToWheel();
        } else {
            showFinale();
        }

        return;

    }

    state.busy = true;

    state.spread++;

    flipForward();

};
    const handlePrev = function() {
        if (state.busy) return;
        if (state.spread <= 0) return;

        state.busy = true;
        state.spread--;
        flipBackward();
    };

    /*==========================================================
        STATIC LISTENERS ATTACHMENT
    ==========================================================*/
    prevBtn?.addEventListener("click", handlePrev);
    nextBtn?.addEventListener("click", handleNext);

    /* Keyboard */
    document.addEventListener("keydown", (e) => {
        const active = document.activeElement;
        if (active && (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.isContentEditable)) return;

        if (e.key === "ArrowRight") {
            e.preventDefault();
            handleNext();
        } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            handlePrev();
        }
    });

    /* Touch Swipes */
    if (book) {
        book.addEventListener("touchstart", (e) => {
            const t = e.changedTouches[0];
            state.touchStartX = t.clientX;
            state.touchStartY = t.clientY;
        }, { passive: true });

        book.addEventListener("touchend", (e) => {
            if (state.busy) return;
            
            const t = e.changedTouches[0];
            const dx = t.clientX - state.touchStartX;
            const dy = t.clientY - state.touchStartY;

            if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy)) return;

            if (dx < 0) {
                handleNext();
            } else {
                handlePrev();
            }
        }, { passive: true });
    }

    /* Resize */
    let resizeTimer = null;
    window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            if (state.busy) return;
            updateDevice();
            state.spread = clamp(state.spread, 0, lastIndex());
            refresh();
        }, 150);
    });

    /*==========================================================
        API GLOBAL OUTLET
    ==========================================================*/
    window.RitaAlbum = {
        next: handleNext,
        prev: handlePrev,
        open: () => openBook(),
        refresh: refresh,
        getPage() { return state.spread; },
        goTo(index) {
            if (state.busy) return;
            state.spread = clamp(index, 0, lastIndex());
            refresh();
        }
    };

    /*==========================================================
        INITIALIZE
    ==========================================================*/
    updateDevice();
    refresh();
})();