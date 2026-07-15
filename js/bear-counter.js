// ================================================
// Плюшевый медвежонок со стеклянным сердцем
// Дата отсчёта — та же, что и в js/timer.js
// ================================================

(function () {

    const bearStartDate = new Date(2025, 11, 24, 0, 0, 0);

    const numberEl = document.getElementById("bearDaysNumber");
    const captionEl = document.getElementById("bearDaysCaption");

    if (!numberEl || !captionEl) return;

    function daysWord(n) {

        const mod10 = n % 10;
        const mod100 = n % 100;

        if (mod100 >= 11 && mod100 <= 14) return "дней";
        if (mod10 === 1) return "день";
        if (mod10 >= 2 && mod10 <= 4) return "дня";

        return "дней";

    }

    function updateDays() {

        const now = new Date();
        const diff = now - bearStartDate;

        const days = diff > 0 ? Math.floor(diff / 86400000) : 0;

        numberEl.textContent = days;
        captionEl.textContent = `${daysWord(days)} вместе ❤️`;

    }

    updateDays();
    setInterval(updateDays, 30000);

    // ================================================
    // Моргание, наклон и слежение глазами за курсором
    // Отключается при prefers-reduced-motion
    // ================================================

    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion) return;

    const pupilLeft = document.getElementById("pupilLeft");
    const pupilRight = document.getElementById("pupilRight");
    const eyelidLeft = document.getElementById("eyelidLeft");
    const eyelidRight = document.getElementById("eyelidRight");
    const bearSvg = document.querySelector(".bear-svg");

    // --- случайное моргание ---

    function scheduleBlink() {

        const delay = 2600 + Math.random() * 3800;

        setTimeout(() => {

            if (eyelidLeft) eyelidLeft.classList.add("blink");
            if (eyelidRight) eyelidRight.classList.add("blink");

            setTimeout(() => {
                if (eyelidLeft) eyelidLeft.classList.remove("blink");
                if (eyelidRight) eyelidRight.classList.remove("blink");
            }, 130);

            scheduleBlink();

        }, delay);

    }

    scheduleBlink();

    // --- плавное слежение зрачков за курсором ---

    if (bearSvg && pupilLeft && pupilRight) {

        const baseLeft = { x: 176, y: 144 };
        const baseRight = { x: 244, y: 144 };

        const target = { dx: 0, dy: 0 };
        const current = { dx: 0, dy: 0 };

        const maxOffset = 3.2;

        function pointerToOffset(clientX, clientY) {

            const rect = bearSvg.getBoundingClientRect();

            if (!rect.width || !rect.height) return;

            const viewW = 420;
            const viewH = 460;

            const scale = Math.min(rect.width / viewW, rect.height / viewH);

            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height * 0.42;

            let dx = (clientX - centerX) / (scale * 40);
            let dy = (clientY - centerY) / (scale * 40);

            const len = Math.sqrt(dx * dx + dy * dy);

            if (len > 1) {
                dx /= len;
                dy /= len;
            }

            target.dx = dx * maxOffset;
            target.dy = dy * maxOffset;

        }

        window.addEventListener(
            "mousemove",
            (e) => pointerToOffset(e.clientX, e.clientY),
            { passive: true }
        );

        window.addEventListener(
            "touchmove",
            (e) => {
                if (e.touches && e.touches[0]) {
                    pointerToOffset(e.touches[0].clientX, e.touches[0].clientY);
                }
            },
            { passive: true }
        );

        function animateEyes() {

            current.dx += (target.dx - current.dx) * 0.06;
            current.dy += (target.dy - current.dy) * 0.06;

            pupilLeft.style.transform =
                `translate(${baseLeft.x + current.dx}px, ${baseLeft.y + current.dy}px)`;

            pupilRight.style.transform =
                `translate(${baseRight.x + current.dx}px, ${baseRight.y + current.dy}px)`;

            requestAnimationFrame(animateEyes);

        }

        requestAnimationFrame(animateEyes);

    }

})();
