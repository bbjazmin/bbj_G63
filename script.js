document.addEventListener("DOMContentLoaded", () => {
    const numbers = document.querySelectorAll(".number");
    let animated = false;

    const animateNumbers = () => {
        numbers.forEach(num => {
            const target = parseFloat(num.getAttribute("data-target"));
            const isDecimal = target % 1 !== 0;
            const duration = 1500;
            const stepTime = 20;
            const steps = duration / stepTime;
            const increment = target / steps;
            let current = 0;

            const timer = setInterval(() => {
                current += increment;
                if (current >= target) {
                    num.textContent = isDecimal ? target.toFixed(1) : Math.round(target);
                    clearInterval(timer);
                } else {
                    num.textContent = isDecimal ? current.toFixed(1) : Math.round(current);
                }
            }, stepTime);
        });
    };

    window.addEventListener("scroll", () => {
        const specsSection = document.querySelector(".specs");
        const sectionPos = specsSection.getBoundingClientRect().top;
        const screenPos = window.innerHeight / 1.3;

        if (sectionPos < screenPos && !animated) {
            animateNumbers();
            animated = true;
        }
    });

    const engineBtn = document.getElementById("engine-btn");
    const statusText = document.getElementById("engine-status");
    let isRunning = false;
    let audioCtx = null;
    let osc1 = null;
    let osc2 = null;
    let lfo = null;
    let masterGain = null;

    function startV8Sound() {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();

        osc1 = audioCtx.createOscillator();
        osc2 = audioCtx.createOscillator();
        lfo = audioCtx.createOscillator();
        const lfoGain = audioCtx.createGain();
        const filter = audioCtx.createBiquadFilter();
        masterGain = audioCtx.createGain();

        osc1.type = "sawtooth";
        osc2.type = "triangle";

        const now = audioCtx.currentTime;
        osc1.frequency.setValueAtTime(35, now);
        osc1.frequency.exponentialRampToValueAtTime(115, now + 0.35);
        osc1.frequency.exponentialRampToValueAtTime(44, now + 1.3);

        osc2.frequency.setValueAtTime(70, now);
        osc2.frequency.exponentialRampToValueAtTime(230, now + 0.35);
        osc2.frequency.exponentialRampToValueAtTime(88, now + 1.3);

        lfo.frequency.value = 14;
        lfoGain.gain.value = 6;
        lfo.connect(lfoGain);
        lfoGain.connect(osc1.frequency);

        filter.type = "lowpass";
        filter.frequency.value = 260;

        masterGain.gain.setValueAtTime(0.01, now);
        masterGain.gain.linearRampToValueAtTime(0.35, now + 0.15);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(masterGain);
        masterGain.connect(audioCtx.destination);

        osc1.start();
        osc2.start();
        lfo.start();
    }

    function stopV8Sound() {
        if (audioCtx && masterGain) {
            const now = audioCtx.currentTime;
            masterGain.gain.linearRampToValueAtTime(0.001, now + 0.3);
            setTimeout(() => {
                if (osc1) osc1.stop();
                if (osc2) osc2.stop();
                if (lfo) lfo.stop();
                if (audioCtx) audioCtx.close();
            }, 320);
        }
    }

    engineBtn.addEventListener("click", () => {
        isRunning = !isRunning;
        if (isRunning) {
            startV8Sound();
            engineBtn.classList.add("active");
            engineBtn.innerHTML = "STOP<br>ENGINE";
            statusText.textContent = "VROOOOM! A 4.0 V8 Biturbó duruzsol... 🔥💖";
            document.body.style.boxShadow = "inset 0 0 80px rgba(255, 77, 166, 0.25)";
        } else {
            stopV8Sound();
            engineBtn.classList.remove("active");
            engineBtn.innerHTML = "START<br>ENGINE";
            statusText.textContent = "A motor leállítva.";
            document.body.style.boxShadow = "none";
        }
    });
});