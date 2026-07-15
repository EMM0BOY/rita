// ================================================
// Золотое свечение курсора (как было)
// ================================================

const glow = document.createElement("div");

glow.id = "cursorGlow";

document.body.appendChild(glow);

document.addEventListener("mousemove", (e) => {

    glow.style.left = e.clientX + "px";
    glow.style.top = e.clientY + "px";

});

// ================================================
// Живые частицы курсора:
// золотая пыль / сердечки / лепестки роз / свечение
// Реагируют на скорость движения мыши и клики.
// Отключаются на телефонах и при prefers-reduced-motion.
// ================================================

(function () {

    const isTouchDevice =
        window.matchMedia("(pointer: coarse)").matches ||
        window.innerWidth < 768;

    const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (isTouchDevice || reduceMotion) return;

    const canvas = document.createElement("canvas");
    canvas.id = "cursorFx";

    Object.assign(canvas.style, {
        position: "fixed",
        inset: "0",
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: "9995",
        mixBlendMode: "screen"
    });

    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d");

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const MAX_PARTICLES = 260;

    let particles = [];

    function rand(min, max) {
        return min + Math.random() * (max - min);
    }

    function heartPath(ctx, size) {

        const s = size / 12;

        ctx.beginPath();
        ctx.moveTo(0, 3 * s);
        ctx.bezierCurveTo(-6 * s, -4 * s, -12 * s, 3 * s, 0, 10 * s);
        ctx.bezierCurveTo(12 * s, 3 * s, 6 * s, -4 * s, 0, 3 * s);
        ctx.closePath();

    }

    class Particle {

        constructor(x, y, type) {

            this.type = type;
            this.x = x;
            this.y = y;
            this.life = 1;
            this.rotation = rand(0, Math.PI * 2);
            this.rotSpeed = rand(-0.06, 0.06);
            this.gravity = 0;

            switch (type) {

                case "gold":
                    this.size = rand(1.4, 3.2);
                    this.vx = rand(-0.35, 0.35);
                    this.vy = rand(-0.35, 0.1);
                    this.decay = rand(0.014, 0.024);
                    break;

                case "heart":
                    this.size = rand(7, 13);
                    this.vx = rand(-0.25, 0.25);
                    this.vy = rand(-0.55, -0.2);
                    this.decay = rand(0.009, 0.015);
                    break;

                case "petal":
                    this.size = rand(6, 14);
                    const angle = rand(0, Math.PI * 2);
                    const speed = rand(1.4, 4.2);
                    this.vx = Math.cos(angle) * speed;
                    this.vy = Math.sin(angle) * speed;
                    this.decay = rand(0.011, 0.018);
                    this.gravity = 0.035;
                    break;

                case "glow":
                default:
                    this.size = rand(1.6, 3.6);
                    this.vx = rand(-0.15, 0.15);
                    this.vy = rand(-0.15, 0.15);
                    this.decay = rand(0.02, 0.032);
                    break;

            }

        }

        update() {

            this.x += this.vx;
            this.y += this.vy;

            if (this.gravity) {
                this.vy += this.gravity;
                this.vx *= 0.985;
            }

            this.rotation += this.rotSpeed;
            this.life -= this.decay;

        }

        draw(ctx) {

            if (this.life <= 0) return;

            ctx.save();

            ctx.globalAlpha = Math.max(this.life, 0);
            ctx.translate(this.x, this.y);
            ctx.rotate(this.rotation);

            if (this.type === "gold") {

                ctx.fillStyle = "#ffd76d";
                ctx.shadowColor = "#ffd76d";
                ctx.shadowBlur = 9;

                ctx.beginPath();
                ctx.arc(0, 0, this.size, 0, Math.PI * 2);
                ctx.fill();

            } else if (this.type === "glow") {

                ctx.fillStyle = "rgba(255,241,205,0.9)";
                ctx.shadowColor = "#fff3cf";
                ctx.shadowBlur = 14;

                ctx.beginPath();
                ctx.arc(0, 0, this.size, 0, Math.PI * 2);
                ctx.fill();

            } else if (this.type === "heart") {

                ctx.fillStyle = "#ff7fa8";
                ctx.shadowColor = "#ff7fa8";
                ctx.shadowBlur = 8;

                heartPath(ctx, this.size);
                ctx.fill();

            } else if (this.type === "petal") {

                const grad = ctx.createLinearGradient(-this.size, 0, this.size, 0);
                grad.addColorStop(0, "rgba(244,63,109,0.15)");
                grad.addColorStop(0.5, "#f43f6d");
                grad.addColorStop(1, "rgba(255,190,200,0.25)");

                ctx.fillStyle = grad;
                ctx.shadowColor = "#f43f6d";
                ctx.shadowBlur = 6;

                ctx.beginPath();
                ctx.ellipse(0, 0, this.size, this.size * 0.55, 0, 0, Math.PI * 2);
                ctx.fill();

            }

            ctx.restore();

        }

    }

    function spawn(x, y, type) {

        if (particles.length >= MAX_PARTICLES) {
            particles.shift();
        }

        particles.push(new Particle(x, y, type));

    }

    let last = { x: window.innerWidth / 2, y: window.innerHeight / 2, t: performance.now() };
    let goldCooldown = 0;
    let heartCooldown = 0;

    document.addEventListener("mousemove", (e) => {

        const now = performance.now();
        const dt = Math.max(now - last.t, 1);

        const dx = e.clientX - last.x;
        const dy = e.clientY - last.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const speed = dist / dt;

        if (speed > 0.55) {

            if (now - goldCooldown > 16) {

                goldCooldown = now;

                spawn(e.clientX + rand(-5, 5), e.clientY + rand(-5, 5), "gold");
                spawn(e.clientX + rand(-5, 5), e.clientY + rand(-5, 5), "gold");

                if (Math.random() < 0.12) {
                    spawn(e.clientX, e.clientY, "glow");
                }

            }

        } else if (speed > 0.02) {

            if (now - heartCooldown > 240) {

                heartCooldown = now;
                spawn(e.clientX + rand(-6, 6), e.clientY + rand(-6, 6), "heart");

            }

        }

        last.x = e.clientX;
        last.y = e.clientY;
        last.t = now;

    }, { passive: true });

    document.addEventListener("click", (e) => {

        for (let i = 0; i < 14; i++) {
            spawn(e.clientX, e.clientY, "petal");
        }

        for (let i = 0; i < 6; i++) {
            spawn(e.clientX, e.clientY, "glow");
        }

    });

    let rafId = null;

    function loop() {

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw(ctx);
        }

        particles = particles.filter(
            (p) =>
                p.life > 0 &&
                p.x > -60 &&
                p.x < canvas.width + 60 &&
                p.y > -60 &&
                p.y < canvas.height + 60
        );

        rafId = requestAnimationFrame(loop);

    }

    loop();

    window.addEventListener("beforeunload", () => {
        if (rafId) cancelAnimationFrame(rafId);
        particles = [];
    });

})();
