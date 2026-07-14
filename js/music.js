/*
==========================================================
МУЗЫКА ПО РАЗДЕЛАМ
Главная — спокойная мелодия
Книга — пианино
Колесо — весёлая
Финал — романтичная
Переходы между разделами делаются плавным fade (crossfade).
music.js
==========================================================*/

/*==========================================================
    ОБЩИЙ ЛИМИТЕР (защита от хрипов и цифрового клиппинга)
    Все звуки сайта (музыка + звук страниц) идут через один
    и тот же лимитер перед выходом на динамики.
==========================================================*/
window.getRitaLimiter = function () {
    if (typeof Tone === "undefined") return null;
    if (!window.__ritaLimiter) {
        window.__ritaLimiter = new Tone.Limiter(-1).toDestination();
    }
    return window.__ritaLimiter;
};

document.addEventListener("DOMContentLoaded", () => {

    const startBtn = document.getElementById("startBtn");
    const soundBtn = document.getElementById("soundBtn");

    if (!soundBtn) return;

    let ready = false;
    let muted = false;
    let currentMood = null;
    let pendingMood = "main"; // раздел, в котором находится пользователь прямо сейчас

    const moods = {};
    const FADE_IN = 2.4;
    const FADE_OUT = 1.6;
    const getRitaLimiter = window.getRitaLimiter;

    /*==========================================================
        ПОСТРОЕНИЕ ВСЕХ ЧЕТЫРЁХ ТЕМ
        Все темы играют одновременно через Transport,
        но слышна только та, чья громкость поднята.
    ==========================================================*/
    function buildMoods() {
        if (ready) return;
        ready = true;

        const reverb = new Tone.Reverb({ decay: 4.5, wet: 0.32 }).connect(getRitaLimiter());

        /* ---------- ГЛАВНАЯ: спокойная мелодия ---------- */
        const mainVol = new Tone.Volume(-Infinity).connect(reverb);

        const mainPiano = new Tone.PolySynth(Tone.Synth, {
            oscillator: { type: "triangle8" },
            envelope: { attack: 0.005, decay: 1.2, sustain: 0.05, release: 1.4 }
        }).connect(mainVol);
        mainPiano.volume.value = -10;

        const mainPad = new Tone.PolySynth(Tone.Synth, {
            oscillator: { type: "sine" },
            envelope: { attack: 2, decay: 1, sustain: 0.6, release: 3 }
        }).connect(mainVol);
        mainPad.volume.value = -24;

        const mainChords = [["C4", "E4", "G4"], ["A3", "C4", "E4"], ["F3", "A3", "C4"], ["G3", "B3", "D4"]];
        const mainMelody = ["E5", null, "G5", "C6", null, "B5", "A5", null, "G5", "E5", null, "D5", "C5", null, "E5", "G5"];

        let mci = 0, mni = 0;
        new Tone.Loop((time) => {
            mainPad.triggerAttackRelease(mainChords[mci % mainChords.length], "1n", time);
            mci++;
        }, "1n").start(0);
        new Tone.Loop((time) => {
            const note = mainMelody[mni % mainMelody.length];
            if (note) mainPiano.triggerAttackRelease(note, "8n", time);
            mni++;
        }, "2n").start("4n");

        moods.main = { volume: mainVol };

        /* ---------- КНИГА: пианино ---------- */
        const bookVol = new Tone.Volume(-Infinity).connect(reverb);

        const bookPiano = new Tone.PolySynth(Tone.Synth, {
            oscillator: { type: "sine" },
            envelope: { attack: 0.02, decay: 1.6, sustain: 0.12, release: 2.2 }
        }).connect(bookVol);
        bookPiano.volume.value = -7;

        const bookMelody = ["C4", null, "E4", null, "G4", null, "E4", null, "D4", null, "F4", null, "A4", null, "F4", null];

        let bi = 0;
        new Tone.Loop((time) => {
            const note = bookMelody[bi % bookMelody.length];
            if (note) bookPiano.triggerAttackRelease(note, "4n", time);
            bi++;
        }, "4n").start(0);

        moods.book = { volume: bookVol };

        /* ---------- КОЛЕСО: весёлая ---------- */
        const wheelVol = new Tone.Volume(-Infinity).connect(reverb);

        const wheelSynth = new Tone.PolySynth(Tone.Synth, {
            oscillator: { type: "square8" },
            envelope: { attack: 0.01, decay: 0.25, sustain: 0.08, release: 0.3 }
        }).connect(wheelVol);
        wheelSynth.volume.value = -16;

        const wheelMelody = ["C5", "E5", "G5", "E5", "D5", "F5", "A5", "F5", "C5", "E5", "G5", "C6", "G5", "E5", "D5", "C5"];

        let wi = 0;
        new Tone.Loop((time) => {
            wheelSynth.triggerAttackRelease(wheelMelody[wi % wheelMelody.length], "16n", time);
            wi++;
        }, "8n").start(0);

        moods.wheel = { volume: wheelVol };

        /* ---------- ФИНАЛ: романтичная ---------- */
        const finalVol = new Tone.Volume(-Infinity).connect(reverb);

        const finalStrings = new Tone.PolySynth(Tone.Synth, {
            oscillator: { type: "sine" },
            envelope: { attack: 1.6, decay: 1, sustain: 0.7, release: 4 }
        }).connect(finalVol);
        finalStrings.volume.value = -15;

        const finalPiano = new Tone.PolySynth(Tone.Synth, {
            oscillator: { type: "triangle8" },
            envelope: { attack: 0.01, decay: 1.4, sustain: 0.1, release: 2 }
        }).connect(finalVol);
        finalPiano.volume.value = -11;

        const finalChords = [["D4", "F#4", "A4"], ["G3", "B3", "D4"], ["E4", "G4", "B4"], ["A3", "C#4", "E4"]];
        const finalMelody = ["A4", null, "F#5", "D5", null, "E5", "D5", null, "A4", "F#4", null, "D5", "C#5", null, "A4", null];

        let fci = 0, fni = 0;
        new Tone.Loop((time) => {
            finalStrings.triggerAttackRelease(finalChords[fci % finalChords.length], "1n", time);
            fci++;
        }, "1n").start(0);
        new Tone.Loop((time) => {
            const note = finalMelody[fni % finalMelody.length];
            if (note) finalPiano.triggerAttackRelease(note, "8n", time);
            fni++;
        }, "2n").start("4n");

        moods.final = { volume: finalVol };

        Tone.Transport.bpm.value = 76;
    }

    /*==========================================================
        ПЕРЕКЛЮЧЕНИЕ ТЕМ С ПЛАВНЫМ FADE
    ==========================================================*/
    function setMood(name) {
        pendingMood = name;

        if (!ready || muted || currentMood === name || !moods[name]) return;
        currentMood = name;

        Object.keys(moods).forEach((key) => {
            const vol = moods[key].volume;
            vol.volume.cancelScheduledValues(Tone.now());
            if (key === name) {
                vol.volume.rampTo(0, FADE_IN);
            } else {
                vol.volume.rampTo(-Infinity, FADE_OUT);
            }
        });
    }

    /*==========================================================
        ЗАПУСК МУЗЫКИ
    ==========================================================*/
    async function startMusic() {
        try {
            await Tone.start();
            buildMoods();

            Tone.Destination.volume.value = -Infinity;
            Tone.Destination.volume.cancelScheduledValues(Tone.now());
            Tone.Destination.volume.rampTo(0, 2.5);

            Tone.Transport.start();
            soundBtn.classList.add("playing");

            currentMood = null;
            setMood(pendingMood);
        } catch (e) {
            /* тихо игнорируем — если звук не завёлся, сайт всё равно работает */
        }
    }

    if (startBtn) {
        startBtn.addEventListener("click", startMusic, { once: true });
    }

    soundBtn.addEventListener("click", () => {
        if (typeof Tone === "undefined") return;

        if (!ready) {
            startMusic();
            return;
        }

        muted = !muted;
        window.RitaMuted = muted;

        Tone.Destination.volume.cancelScheduledValues(Tone.now());
        if (muted) {
            Tone.Destination.volume.rampTo(-Infinity, 1.8);
        } else {
            Tone.Destination.volume.rampTo(0, 1.8);
            // На случай если пока молчали, сменился раздел — досчитываем правильную тему
            currentMood = null;
            setMood(pendingMood);
        }
        soundBtn.textContent = muted ? "✕" : "♪";
    });

    /*==========================================================
        ОПРЕДЕЛЕНИЕ ТЕКУЩЕГО РАЗДЕЛА
    ==========================================================*/
    const sectionMoodMap = [
        { selector: "#gallery", mood: "book" },
        { selector: "#wheel", mood: "wheel" },
        { selector: "#quest", mood: "wheel" },
        { selector: "#love", mood: "final" },
        { selector: "#finalScene", mood: "final" }
    ];

    function observeSections() {
        const targets = sectionMoodMap
            .map((item) => ({ el: document.querySelector(item.selector), mood: item.mood }))
            .filter((t) => t.el);

        if (!targets.length) return;

        const observer = new IntersectionObserver((entries) => {
            let best = null;

            entries.forEach((entry) => {
                if (entry.isIntersecting && (!best || entry.intersectionRatio > best.intersectionRatio)) {
                    best = entry;
                }
            });

            const mood = best ? targets.find((t) => t.el === best.target)?.mood : "main";
            setMood(mood || "main");
        }, { threshold: [0.3, 0.5, 0.7] });

        targets.forEach((t) => observer.observe(t.el));
    }

    observeSections();

});
