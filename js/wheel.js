document.addEventListener("DOMContentLoaded", () => {

    const wheel = document.getElementById("wheelSvg");
    const wheelWrap = document.querySelector(".wheel-wrap");
    const spinBtn = document.getElementById("spinBtn");
    const spinAgainBtn = document.getElementById("spinAgainBtn");
    const spinsLeftEl = document.getElementById("spinsLeft");

    const modal = document.getElementById("wheelModal");
    const modalIcon = document.getElementById("modalIcon");
    const modalTitle = document.getElementById("modalTitle");
    const modalText = document.getElementById("modalText");
    const modalBtn = document.getElementById("modalBtn");

    const questSection = document.getElementById("quest");

    if (!wheel || !spinBtn) return;

    const loveLetter =
`Рита,

если ты читаешь это — значит колесо оказалось к тебе справедливым.

Рядом с тобой мне не нужно быть кем-то другим — только собой, и этого всегда достаточно.

Спасибо, что смеёшься над моими шутками, что терпишь меня по утрам и остаёшься рядом, даже когда я не самый лёгкий человек на свете.

Я люблю тебя не за что-то одно, а за всё сразу — за характер, за доброту, за то, как ты смотришь на мир.

Что бы ни происходило дальше, я выбираю тебя. Сегодня, завтра и во все дни после.

Твой Дима.`;

    // порядок должен совпадать с data-index секторов в SVG (0..6)
    const segments = [
        { label: "100 поцелуев", icon: "💋", text: "Забирай прямо сейчас — все сто, я считаю вслух." },
        { label: "Крепкие объятия", icon: "🤗", text: "Долгие, тёплые — и без права отпускать первой." },
        { label: "Любовное письмо", icon: "💌", text: loveLetter },
        { label: "Массаж от Димы", icon: "💆‍♀️", text: "Записывайся — сегодня же, без очереди." },
        { label: "Прогулка вдвоём", icon: "🌙", text: "Куда захочешь — хоть на край города, хоть просто во двор." },
        { label: "Исполнение желания", icon: "✨", text: "Одно любое желание. Говори — сделаю." },
        { label: "Секретный подарок", icon: "🎁", text: "Настоящий подарок ждёт тебя в реальной жизни. Идём искать." }
    ];

    const totalSegments = segments.length;
    const secretIndex = totalSegments - 1;
    const segAngle = 360 / totalSegments;
    const SPIN_DURATION = 4700;

    let totalRotation = 0;
    let spinsUsed = 0;
    const maxSpins = 3;
    let spinning = false;

    /*==========================================================
        ЗВУК ТИКАНЬЯ И ПОБЕДЫ
    ==========================================================*/
    let tick = null, chime = null, soundReady = false;

    function buildWheelSound() {
        if (soundReady || typeof Tone === "undefined") return;
        soundReady = true;
        try {
            const destination = (typeof window.getRitaLimiter === "function" && window.getRitaLimiter()) || Tone.Destination;
            const tickVol = new Tone.Volume(-16).connect(destination);
            tick = new Tone.MembraneSynth({
                pitchDecay: 0.008,
                octaves: 1.5,
                envelope: { attack: 0.001, decay: 0.06, sustain: 0 }
            }).connect(tickVol);

            const chimeVol = new Tone.Volume(-8).connect(destination);
            chime = new Tone.PolySynth(Tone.Synth, {
                oscillator: { type: "triangle8" },
                envelope: { attack: 0.005, decay: 0.5, sustain: 0.1, release: 1.2 }
            }).connect(chimeVol);
        } catch (e) {
            tick = null;
            chime = null;
        }
    }

    function playTick() {
        if (typeof Tone === "undefined" || Tone.context.state !== "running" || window.RitaMuted) return;
        buildWheelSound();
        if (!tick) return;
        try { tick.triggerAttackRelease("C2", 0.05, Tone.now()); } catch (e) { /* тихо игнорируем */ }
    }

    function playWin(isSecret) {
        if (typeof Tone === "undefined" || Tone.context.state !== "running" || window.RitaMuted) return;
        buildWheelSound();
        if (!chime) return;
        try {
            const notes = isSecret ? ["C5", "E5", "G5", "C6"] : ["E5", "G5", "C6"];
            notes.forEach((n, i) => {
                chime.triggerAttackRelease(n, "8n", Tone.now() + i * 0.09);
            });
        } catch (e) { /* тихо игнорируем */ }
    }

    /*==========================================================
        ОТСЛЕЖИВАНИЕ ВРАЩЕНИЯ ДЛЯ ТИКАНЬЯ
    ==========================================================*/
    function currentAngleMod() {
        const style = getComputedStyle(wheel).transform;
        if (!style || style === "none") return 0;
        const match = style.match(/matrix\(([^)]+)\)/);
        if (!match) return 0;
        const parts = match[1].split(",").map(Number);
        let angle = Math.atan2(parts[1], parts[0]) * (180 / Math.PI);
        if (angle < 0) angle += 360;
        return angle;
    }

    function watchTicks(durationMs) {
        const start = performance.now();
        let lastBucket = Math.floor(currentAngleMod() / segAngle);

        function step(now) {
            const bucket = Math.floor(currentAngleMod() / segAngle);
            if (bucket !== lastBucket) {
                lastBucket = bucket;
                playTick();
                wheelWrap?.classList.remove("tick");
                void wheelWrap?.offsetWidth; // перезапуск CSS-анимации тика
                wheelWrap?.classList.add("tick");
            }
            if (now - start < durationMs) {
                requestAnimationFrame(step);
            }
        }
        requestAnimationFrame(step);
    }

    /*==========================================================
        ВРАЩЕНИЕ
    ==========================================================*/
    function spinTo(targetIndex) {

        const extraSpins = 5 + Math.floor(Math.random() * 2);
        const targetCenter = targetIndex * segAngle + segAngle / 2;
        const neededMod = (360 - targetCenter + 360) % 360;

        let base = totalRotation - (totalRotation % 360);
        let newRotation = base + extraSpins * 360 + neededMod;

        if (newRotation <= totalRotation) newRotation += 360;

        totalRotation = newRotation;
        wheel.style.transform = `rotate(${totalRotation}deg)`;
    }

    function highlightWinner(targetIndex) {
        const path = wheel.querySelector(`path[data-index="${targetIndex}"]`);
        if (!path) return;
        path.classList.add("segment-win");
        setTimeout(() => path.classList.remove("segment-win"), 2600);
    }

    function spawnWheelConfetti(isSecret) {
        if (!wheelWrap) return;
        const emojis = isSecret ? ["✨", "🎁", "❤️", "🌟"] : ["✨", "🌸", "❤️"];
        const count = isSecret ? 22 : 12;

        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                const bit = document.createElement("span");
                bit.className = "wheel-confetti";
                bit.textContent = emojis[Math.floor(Math.random() * emojis.length)];
                bit.style.left = (40 + Math.random() * 20) + "%";
                bit.style.setProperty("--drift", (Math.random() * 160 - 80) + "px");
                bit.style.animationDuration = (1.6 + Math.random() * 1.2) + "s";
                wheelWrap.appendChild(bit);
                setTimeout(() => bit.remove(), 3200);
            }, i * 45);
        }
    }

    function showModal(seg, isSecret) {

        modalIcon.textContent = seg.icon;
        modalTitle.textContent = seg.label;
        modalText.textContent = seg.text;

        if (isSecret) {
            modalBtn.textContent = "Начать квест →";
            modalBtn.dataset.action = "quest";
        } else {
            modalBtn.textContent = "Ура!";
            modalBtn.dataset.action = "close";
        }

        modal.classList.add("show");
    }

    /*==========================================================
        ОБЩАЯ ЛОГИКА ОДНОЙ ПРОКРУТКИ
    ==========================================================*/
    function resolveSpin(targetIndex, onDone) {
        buildWheelSound();
        spinTo(targetIndex);
        watchTicks(SPIN_DURATION);

        setTimeout(() => {
            spinning = false;

            const seg = segments[targetIndex];
            const isSecret = targetIndex === secretIndex;

            highlightWinner(targetIndex);
            spawnWheelConfetti(isSecret);
            playWin(isSecret);
            showModal(seg, isSecret);

            onDone(isSecret);
        }, SPIN_DURATION);
    }

    function revealSpinAgain() {
        if (!spinAgainBtn) return;
        spinAgainBtn.hidden = false;
    }

    spinBtn.addEventListener("click", () => {

        if (spinning || spinsUsed >= maxSpins) return;

        spinning = true;
        spinsUsed++;

        spinBtn.disabled = true;
        spinBtn.classList.add("spinning");
        spinBtn.textContent = "Крутится...";
        wheelWrap?.classList.add("charging");
        setTimeout(() => wheelWrap?.classList.remove("charging"), 260);

        let targetIndex;

        if (spinsUsed < maxSpins) {
            targetIndex = Math.floor(Math.random() * (totalSegments - 1));
        } else {
            targetIndex = secretIndex;
        }

        resolveSpin(targetIndex, () => {

            spinsLeftEl.textContent = Math.max(0, maxSpins - spinsUsed);
            spinBtn.classList.remove("spinning");

            if (spinsUsed >= maxSpins) {
                spinBtn.disabled = true;
                spinBtn.textContent = "Колесо откручено 🎉";
                revealSpinAgain();
            } else {
                spinBtn.disabled = false;
                spinBtn.textContent = "Крутить колесо";
            }

        });

    });

    /*==========================================================
        БОНУСНЫЕ ПРОКРУТКИ ПОСЛЕ ОСНОВНЫХ ТРЁХ
    ==========================================================*/
    spinAgainBtn?.addEventListener("click", () => {

        if (spinning) return;

        spinning = true;
        spinAgainBtn.disabled = true;
        spinAgainBtn.textContent = "Крутится...";
        wheelWrap?.classList.add("charging");
        setTimeout(() => wheelWrap?.classList.remove("charging"), 260);

        // бонусный раунд — чисто ради удовольствия, может выпасть что угодно
        const targetIndex = Math.floor(Math.random() * totalSegments);

        resolveSpin(targetIndex, () => {
            spinAgainBtn.disabled = false;
            spinAgainBtn.textContent = "Крутить ещё раз ✨";
        });

    });

    modalBtn.addEventListener("click", () => {

        modal.classList.remove("show");

        if (modalBtn.dataset.action === "quest" && questSection) {

            questSection.classList.add("unlocked");

            setTimeout(() => {
                questSection.scrollIntoView({ behavior: "smooth" });
            }, 400);
        }

    });

});
