document.addEventListener("DOMContentLoaded", () => {

    const stops = [...document.querySelectorAll(".quest-stop")];
    const questDone = document.querySelector(".quest-done");
    const questSection = document.getElementById("quest");

    if (!stops.length) return;

    function spawnHearts() {

        for (let i = 0; i < 26; i++) {

            const h = document.createElement("div");
            h.className = "quest-heart";
            h.textContent = Math.random() > 0.5 ? "❤️" : "💛";
            h.style.left = Math.random() * 100 + "vw";
            h.style.fontSize = (16 + Math.random() * 18) + "px";
            h.style.setProperty("--qx", (Math.random() * 120 - 60) + "px");
            h.style.animationDuration = (2 + Math.random() * 1.5) + "s";
            h.style.animationDelay = (Math.random() * 0.5) + "s";

            document.body.appendChild(h);

            setTimeout(() => h.remove(), 4000);
        }
    }

    stops.forEach((stop, index) => {

        const btn = stop.querySelector(".quest-next");
        if (!btn) return;

        btn.addEventListener("click", () => {

            stop.classList.remove("active");

            const next = stops[index + 1];

            if (next) {
                next.classList.add("active");
            } else if (questDone) {
                questDone.classList.add("show");
                spawnHearts();
            }

            if (questSection) {
                questSection.scrollIntoView({ behavior: "smooth", block: "start" });
            }
        });
    });

});
