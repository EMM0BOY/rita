// ===============================
// Запуск сайта
// ===============================

document.addEventListener("DOMContentLoaded", () => {

    // === PASSWORD PROTECTION ===
    const passwordScreen = document.getElementById("passwordScreen");
    const passwordInput = document.getElementById("passwordInput");
    const passwordBtn = document.getElementById("passwordBtn");
    const passwordError = document.getElementById("passwordError");

    const correctPassword = "2412";

    function unlockSite() {
        passwordScreen.style.transition = "opacity 1s ease";
        passwordScreen.style.opacity = "0";
        setTimeout(() => {
            passwordScreen.style.display = "none";
            const intro = document.getElementById("intro");
            if (intro) {
                intro.style.display = "flex";
                intro.style.opacity = "1";
            }
        }, 800);
    }

    if (passwordBtn) {
        passwordBtn.addEventListener("click", () => {
            if (passwordInput.value === correctPassword) {
                unlockSite();
            } else {
                passwordError.style.display = "block";
                passwordInput.value = "";
                setTimeout(() => passwordError.style.display = "none", 3000);
            }
        });

        passwordInput.addEventListener("keypress", (e) => {
            if (e.key === "Enter") passwordBtn.click();
        });
    }

    // Original start logic
    const startBtn = document.getElementById("startBtn");
    const intro = document.getElementById("intro");
    const story = document.getElementById("story");

    story.style.display = "none";

    startBtn.addEventListener("click", () => {

        intro.style.opacity = "0";

        intro.style.transition = "1.2s";

        setTimeout(() => {

            intro.style.display = "none";

            story.style.display = "flex";
            story.scrollIntoView({
                behavior: "smooth"
            });

            story.style.opacity = "0";

            requestAnimationFrame(() => {
                story.style.transition = "1.5s";
                story.style.opacity = "1";
            });

            if (typeof startTyping === "function") {
                startTyping();
            }

        }, 1200);

    });

});
const observer = new IntersectionObserver(entries=>{

    entries.forEach(entry=>{

        if(entry.isIntersecting){

            entry.target.classList.add("show");

        }

    });

});

document.querySelectorAll("section").forEach(section=>{

    observer.observe(section);

});