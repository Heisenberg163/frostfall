
const canvas = document.getElementById("snow-canvas");
const ctx = canvas.getContext("2d");

let width;
let height;
let snowflakes = [];

function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    createSnowflakes();
}

function createSnowflakes() {
    snowflakes = [];

    const amount = Math.min(
        180,
        Math.floor((width * height) / 6500)
    );

    for (let i = 0; i < amount; i++) {
        snowflakes.push({
            x: Math.random() * width,
            y: Math.random() * height,
            radius: Math.random() * 2.2 + 0.5,
            speed: Math.random() * 0.7 + 0.25,
            drift: Math.random() * 0.5 - 0.25,
            opacity: Math.random() * 0.65 + 0.25,

        });
    }
}

function animateSnow() {
    ctx.clearRect(0, 0, width, height);

    for (const flake of snowflakes) {
        ctx.beginPath();

        ctx.arc(
            flake.x,
            flake.y,
            flake.radius,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = `rgba(255,255,255,${flake.opacity})`;
        ctx.fill();

        flake.y += flake.speed;
        flake.x += flake.drift;

        if (flake.y > height + 5) {
            flake.y = -5;
            flake.x = Math.random() * width;
        }

        if (flake.x > width + 5) {
            flake.x = -5;
        }

        if (flake.x < -5) {
            flake.x = width + 5;
        }
    }

    requestAnimationFrame(animateSnow);
}

window.addEventListener("resize", resizeCanvas);

resizeCanvas();
animateSnow();

// Enter the winter interaction
const enterButton = document.getElementById("enter-button");
const description = document.getElementById("description");
const welcomeMessage = document.getElementById("welcome-message");

enterButton.addEventListener("click", () => {
    description.textContent =
        "The forest is quiet. Take your time and enjoy the snowfall.";

    enterButton.querySelector("span:first-child").textContent =
        "YOU ARE HERE";

    welcomeMessage.classList.add("visible");
});

// Gentle generated wind ambience
let audioContext;
let windSource;
let windFilter;
let windGain;
let windBuffer;
let soundEnabled = false;

const soundButton = document.getElementById("sound-button");

function createWindSound() {
    const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) {
        soundButton.textContent = "SOUND UNAVAILABLE";
        return false;
    }

    audioContext = new AudioContextClass();

    const bufferSize = audioContext.sampleRate * 3;
    windBuffer = audioContext.createBuffer(
        1,
        bufferSize,
        audioContext.sampleRate
    );

    const data = windBuffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
    }

    windSource = audioContext.createBufferSource();
    windSource.buffer = windBuffer;
    windSource.loop = true;

    windFilter = audioContext.createBiquadFilter();
    windFilter.type = "lowpass";
    windFilter.frequency.value = 350;

    windGain = audioContext.createGain();
    windGain.gain.value = 0;

    windSource.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(audioContext.destination);

    windSource.start();

    return true;
}

soundButton.addEventListener("click", async () => {
    if (!audioContext) {
        if (!createWindSound()) return;
    }

    if (audioContext.state === "suspended") {
        await audioContext.resume();
    }

    soundEnabled = !soundEnabled;

    windGain.gain.setTargetAtTime(
        soundEnabled ? 0.018 : 0,
        audioContext.currentTime,
        0.8
    );

    soundButton.textContent =
        soundEnabled ? "SOUND: ON" : "SOUND: OFF";

    soundButton.setAttribute(
        "aria-pressed",
        String(soundEnabled)
    );
});

// ==========================================
// FROSTFALL - CINEMATIC LAYERED SNOW SYSTEM
// ==========================================

const snowEngine = { 
    intensity: 1,
    wind: 0,
    weather: "calm",
    particles: [],
    running: true
};

let snowWidth = window.innerWidth;
let snowHeight = window.innerHeight;

function resizeSnowEngine() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    snowWidth = window.innerWidth;
    snowHeight = window.innerHeight;

    snowCanvas.width = snowWidth * dpr;
    snowCanvas.height = snowHeight * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    createSnowParticles();
}

function createSnowParticles() {
    snowEngine.particles = [];

    const amount = Math.floor(
        (snowWidth * snowHeight / 5000) *
        snowEngine.intensity
    );

    for (let i = 0; i < Math.min(amount, 350); i++) {
        const depth = Math.random();

        snowEngine.particles.push({
            x: Math.random() * snowWidth,
            y: Math.random() * snowHeight,
            radius: 0.5 + depth * 3,
            speed: 0.5 + depth * 2,
            drift: Math.random() - 0.5,
            opacity: 0.3 + depth * 0.6,
            depth: depth
        });
    }
}

    function updateSnowParticles() {
        snowEngine.particles.forEach(particle => {
            particle.x += particle.drift + snowEngine.wind;
            particle.y += particle.speed;

            if (particle.y > snowHeight + 10 ) {
                particle.y = -10;
                particle.x = Math.random() * snowWidth;
            }

            if (particle.x > snowWidth + 10) {
                particle.x = -10;
            }
        });
    }

    function drawSnowParticles() {
        snowContext.clearRect(0, 0, snowWidth, snowHeight);

        snowEngine.particles.forEach(particle => {
            snowContext.beginPath();

            snowContext.arc(
                particle.x,
                particle.y,
                particle.radius,
                0,
                Math.PI * 2
            );

            snowContext.fillStyle =
            `rgba(255,255,255,${particle.opacity})`;

            snowContext.fill();
        });
    }

    function animateSnowEngine() {
        if (!snowEngine.running) return;

        updateSnowParticles();
        drawSnowParticles();

        requestAnimationFrame(animateSnowEngine);
    }

    // Weather controls

    function setSnowIntensity(value) {
        snowEngine.intensity = Math.max(
            0.2,
            Math.min(2, Number(value))
        );

        createSnowParticles();
    }

    function setSnowWeather(weather) {
        snowEngine.weather = weather;

        if (weather === "calm") {
            snowEngine.wind = 0;
            setSnowIntensity(0.7);
        }

        if (weather === "snowfall") {
            snowEngine.wind = 0.3;
            setSnowIntensity(1);
        }

        if (weather === "blizzard") {
            snowEngine.wind = 2;
            setSnowIntensity(1.8);
        }
    }

    window.addEventListener("resize", resizeSnowEngine);

    resizeSnowEngine();
    animateSnowEngine();




            
        