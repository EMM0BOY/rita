/*
==========================================================
ЭФФЕКТ ПРИСУТСТВИЯ
Книга слегка наклоняется вслед за курсором (2-3°),
когда мышь находится рядом с ней.
presence.js
==========================================================*/

(() => {
    "use strict";

    const book = document.querySelector(".photo-book");
    const shell = document.querySelector(".book-shell");
    if (!book || !shell) return;

    // Не включаем эффект на тач-устройствах — там нет курсора
    const isTouch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isTouch || reducedMotion) return;

    const MAX_TILT = 3;      // максимальный угол наклона в градусах
    const ZONE = 1.6;        // зона реакции вокруг книги (1 = только сама книга)

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let raf = null;

    function lerp(a, b, t) {
        return a + (b - a) * t;
    }

    function render() {
        currentX = lerp(currentX, targetX, 0.12);
        currentY = lerp(currentY, targetY, 0.12);

        shell.style.transform = `perspective(2500px) rotateX(${currentX.toFixed(2)}deg) rotateY(${currentY.toFixed(2)}deg)`;

        if (Math.abs(currentX - targetX) > 0.01 || Math.abs(currentY - targetY) > 0.01) {
            raf = requestAnimationFrame(render);
        } else {
            raf = null;
        }
    }

    function schedule() {
        if (!raf) raf = requestAnimationFrame(render);
    }

    function handleMove(e) {
        const rect = book.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        // Расширенная зона реакции вокруг книги
        const zoneW = rect.width * ZONE;
        const zoneH = rect.height * ZONE;

        const dx = (e.clientX - cx) / (zoneW / 2);
        const dy = (e.clientY - cy) / (zoneH / 2);

        const clampedX = Math.max(-1, Math.min(1, dx));
        const clampedY = Math.max(-1, Math.min(1, dy));

        targetY = clampedX * MAX_TILT;
        targetX = -clampedY * MAX_TILT;

        schedule();
    }

    function handleLeave() {
        targetX = 0;
        targetY = 0;
        schedule();
    }

    document.addEventListener("mousemove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave, { passive: true });

    // Если пользователь свернул вкладку или ушёл курсором за пределы окна,
    // мягко возвращаем книгу в исходное положение
    window.addEventListener("blur", handleLeave);
})();
