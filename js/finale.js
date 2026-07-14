/*
==========================================================
ФИНАЛЬНАЯ СЦЕНА
Экран почти пустой. Появляется роза. Потом слова.
Больше ничего — без кнопок, без меню.
finale.js
==========================================================*/

(() => {
    "use strict";

    const scene = document.getElementById("finalScene");
    if (!scene) return;

    const rose = document.getElementById("finaleRose");
    const petalsBox = document.getElementById("finalePetals");
    const line1 = document.getElementById("finaleLine1");
    const line2 = document.getElementById("finaleLine2");
    const soundBtn = document.getElementById("soundBtn");

    let played = false;

    function spawnPetals() {
        if (!petalsBox) return;
        const emojis = ["🌸", "🌹", "❤️"];
        const isMobile = window.innerWidth < 700;
        const count = isMobile ? 9 : 16;

        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                const petal = document.createElement("span");
                petal.className = "finale-petal";
                petal.textContent = emojis[Math.floor(Math.random() * emojis.length)];
                petal.style.left = Math.random() * 94 + "%";
                petal.style.setProperty("--drift", (Math.random() * 90 - 45) + "px");
                petal.style.animationDuration = (5.5 + Math.random() * 3) + "s";
                petalsBox.appendChild(petal);
                setTimeout(() => petal.remove(), 9500);
            }, i * 320);
        }
    }

    function dimChrome() {
        // Убираем визуальный шум интерфейса — остаётся только сцена
        if (soundBtn) soundBtn.style.opacity = "0.15";
    }

    function playSequence() {
        if (played) return;
        played = true;

        scene.classList.add("active");

        setTimeout(spawnPetals, 500);
        setTimeout(dimChrome, 1200);
        setTimeout(() => rose?.classList.add("show"), 1000);
        setTimeout(() => line1?.classList.add("show"), 2800);
        setTimeout(() => line1?.classList.remove("show"), 6800);
        setTimeout(() => line2?.classList.add("show"), 7600);
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting && entry.intersectionRatio > 0.5) {
                playSequence();
                observer.disconnect();
            }
        });
    }, { threshold: [0.5] });

    observer.observe(scene);
})();
