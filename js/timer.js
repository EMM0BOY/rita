// Дата начала отношений
// Если нужно — поменяй год, месяц или день.
// Месяцы в JavaScript начинаются с 0,
// поэтому 11 = декабрь.

const startDate = new Date(2025, 11, 24, 0, 0, 0);

function updateTimer() {

    const timer = document.getElementById("relationshipTimer");
    const shortTimer = document.getElementById("timer");

    if (!timer && !shortTimer) return;

    const now = new Date();

    const diff = now - startDate;

    if (diff < 0) {
        if (timer) timer.innerHTML = "Наша история ещё не началась ❤️";
        if (shortTimer) shortTimer.innerHTML = "0 дней";
        return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    const hours = Math.floor(
        (diff % (1000 * 60 * 60 * 24)) /
        (1000 * 60 * 60)
    );

    const minutes = Math.floor(
        (diff % (1000 * 60 * 60)) /
        (1000 * 60)
    );

    const seconds = Math.floor(
        (diff % (1000 * 60)) /
        1000
    );

    if (timer) {
        timer.innerHTML = `
            <div>${days} дней</div>
            <div>${hours} часов</div>
            <div>${minutes} минут</div>
            <div>${seconds} секунд</div>
        `;
    }

    if (shortTimer) {
        shortTimer.innerHTML = `${days} дней`;
    }

}

updateTimer();

setInterval(updateTimer, 1000);