const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");

function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

resize();
window.addEventListener("resize", resize);

const mouse = {
    x: -1000,
    y: -1000
};

document.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
});

class Particle {

    constructor() {

        this.reset();

        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;

    }

    reset() {

        this.radius = Math.random() * 2 + 1;

        this.speedX = (Math.random() - 0.5) * 0.4;
        this.speedY = (Math.random() - 0.5) * 0.4;

        this.alpha = Math.random() * 0.7 + 0.2;

    }

    update() {

        this.x += this.speedX;
        this.y += this.speedY;

        if (this.x < 0 || this.x > canvas.width)
            this.speedX *= -1;

        if (this.y < 0 || this.y > canvas.height)
            this.speedY *= -1;

        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;

        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 180) {

            this.x -= dx * 0.003;
            this.y -= dy * 0.003;

        }

    }

    draw() {

        ctx.beginPath();

        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);

        ctx.fillStyle = `rgba(255,215,120,${this.alpha})`;

        ctx.shadowBlur = 18;
        ctx.shadowColor = "#ffd76d";

        ctx.fill();

    }

}

const particles = [];

const particleCount = window.innerWidth < 700 ? 80 : 170;

for (let i = 0; i < particleCount; i++) {

    particles.push(new Particle());

}

function connect() {

    for (let a = 0; a < particles.length; a++) {

        for (let b = a + 1; b < particles.length; b++) {

            const dx = particles[a].x - particles[b].x;
            const dy = particles[a].y - particles[b].y;

            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 130) {

                ctx.beginPath();

                ctx.strokeStyle = `rgba(255,215,120,${0.12 - dist / 1200})`;

                ctx.lineWidth = 1;

                ctx.moveTo(particles[a].x, particles[a].y);

                ctx.lineTo(particles[b].x, particles[b].y);

                ctx.stroke();

            }

        }

    }

}

function animate() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach(p => {

        p.update();
        p.draw();

    });

    connect();

    requestAnimationFrame(animate);

}

animate();