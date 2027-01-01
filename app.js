/* =========================================================
   ALTAMIS · LEVEL 05
   Main App Controller (Gate, 3D Hero UI, Games, Modal)
   ========================================================= */

(function () {
  "use strict";

  const Audio = window.BirthdayAudio;

  // ---------- Elements ----------
  const startGate = document.getElementById("start-gate");
  const startBtn = document.getElementById("start-btn");
  const giftTrigger = document.getElementById("gift-trigger");
  const mainContent = document.getElementById("main-content");
  const topBar = document.getElementById("top-bar");
  const audioToggle = document.getElementById("audio-toggle");
  const audioLabel = audioToggle.querySelector(".audio-label");

  // Hero 3D actions
  const heroActionStatus = document.getElementById("hero-action-status");
  const heroActionBtns = document.querySelectorAll("[data-hero-action]");

  // Balloon game
  const balloonArena = document.getElementById("balloon-arena");
  const balloonStars = document.querySelectorAll("#balloon-stars .star-slot");
  const balloonCountEl = document.getElementById("balloon-count");
  const balloonHint = document.getElementById("balloon-hint");
  const balloonVictory = document.getElementById("balloon-victory");
  const replayBalloonBtn = document.getElementById("replay-balloon-btn");

  // Cake candles
  const candles = document.querySelectorAll("#candles-row .candle");
  const candleCountEl = document.getElementById("candle-count");
  const wishBanner = document.getElementById("wish-banner");
  const blowAllBtn = document.getElementById("blow-all-btn");
  const relightBtn = document.getElementById("relight-btn");

  // Album lightbox modal
  const photoTriggers = document.querySelectorAll(".photo-trigger");
  const photoModal = document.getElementById("photo-modal");
  const modalBackdrop = document.getElementById("modal-backdrop");
  const modalClose = document.getElementById("modal-close");
  const modalImg = document.getElementById("modal-img");
  const modalLabel = document.getElementById("modal-label");
  const modalCaption = document.getElementById("modal-caption");

  // Footer
  const confettiBtn = document.getElementById("confetti-btn");
  const resetBtn = document.getElementById("reset-btn");

  // ---------- Confetti Engine ----------
  const canvas = document.getElementById("confetti-canvas");
  const cctx = canvas.getContext("2d");
  const CONFETTI_COLORS = ["#1d4ed8", "#f5b800", "#e53935", "#f5f2ed", "#3b82f6"];
  let particles = [];
  let confettiRaf = null;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);

  function launchConfetti(count = 90) {
    const cx = window.innerWidth / 2;
    const cy = Math.min(window.innerHeight * 0.34, 260);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 11;
      particles.push({
        x: cx + (Math.random() - 0.5) * 140,
        y: cy + (Math.random() - 0.5) * 60,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 5.5,
        size: 7 + Math.random() * 7,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.25,
        gravity: 0.22 + Math.random() * 0.1,
        life: 1,
        decay: 0.008 + Math.random() * 0.006,
      });
    }
    if (!confettiRaf) {
      confettiRaf = requestAnimationFrame(updateConfetti);
    }
  }

  function updateConfetti() {
    cctx.clearRect(0, 0, canvas.width, canvas.height);
    particles = particles.filter((p) => p.life > 0 && p.y < canvas.height + 40);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.985;
      p.rotation += p.rotSpeed;
      p.life -= p.decay;

      cctx.save();
      cctx.globalAlpha = Math.max(0, p.life);
      cctx.translate(p.x, p.y);
      cctx.rotate(p.rotation);
      cctx.fillStyle = p.color;
      cctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.68);
      cctx.restore();
    }

    if (particles.length > 0) {
      confettiRaf = requestAnimationFrame(updateConfetti);
    } else {
      confettiRaf = null;
      cctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  // ---------- Start Gate ----------
  let gateOpened = false;

  function openSurprise() {
    if (gateOpened) return;
    gateOpened = true;

    if (Audio) {
      Audio.unlock();
      Audio.start();
      Audio.playFanfare();
    }

    startGate.classList.add("is-opening");
    launchConfetti(105);

    window.setTimeout(() => {
      startGate.classList.add("hidden");
      mainContent.classList.remove("hidden");
      topBar.classList.remove("hidden");

      if (window.AltamisHero3D) window.AltamisHero3D.resize();
      if (window.KineticDeck) window.KineticDeck.resize();

      startBalloonGame();
      window.scrollTo({ top: 0 });
    }, 400);
  }

  startBtn.addEventListener("click", openSurprise);
  giftTrigger.addEventListener("click", openSurprise);

  // Guarantee audio unlock/resume on subsequent taps on mobile browsers
  function resumeAudioOnGesture() {
    if (!gateOpened || !Audio || Audio.isMuted()) return;
    if (!Audio.isRunning()) {
      Audio.unlock();
    }
  }
  document.addEventListener("pointerdown", resumeAudioOnGesture, { passive: true });
  document.addEventListener("touchstart", resumeAudioOnGesture, { passive: true });

  audioToggle.addEventListener("click", () => {
    if (!Audio) return;
    const isMuted = Audio.toggleMute();
    audioToggle.classList.toggle("is-muted", isMuted);
    audioToggle.setAttribute("aria-pressed", String(!isMuted));
    audioToggle.setAttribute("aria-label", isMuted ? "Nyalakan musik latar" : "Matikan musik latar");
    audioLabel.textContent = isMuted ? "Musik: Mati" : "Musik: Nyala";
  });

  // ---------- Hero 3D Actions ----------
  let statusTimer = null;

  function setActiveActionButton(activeName) {
    heroActionBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.heroAction === activeName));
    });
  }

  function handleHeroFeedback(action) {
    if (statusTimer) clearTimeout(statusTimer);
    setActiveActionButton(action);

    if (action === "jump") {
      heroActionStatus.textContent = "Aksi: Lompat tinggi.";
      launchConfetti(32);
      if (Audio) Audio.playJump();
    } else if (action === "dance") {
      heroActionStatus.textContent = "Aksi: Joget ulang tahun.";
      launchConfetti(42);
      if (Audio) Audio.playFanfare();
    } else if (action === "wave") {
      heroActionStatus.textContent = "Aksi: Melambai menyapa.";
      if (Audio) Audio.playClick();
    }

    statusTimer = window.setTimeout(() => {
      setActiveActionButton("");
      heroActionStatus.textContent = "Geser untuk putar 360°, ketuk karakter untuk melompat.";
    }, action === "dance" ? 2600 : 1800);
  }

  window.onHero3DAction = handleHeroFeedback;

  heroActionBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const action = btn.dataset.heroAction;
      if (window.AltamisHero3D) {
        window.AltamisHero3D.triggerAction(action);
      } else {
        handleHeroFeedback(action);
      }
    });
  });

  // ---------- Misi 01: Pecahkan 5 Balon ----------
  const BALLOON_COLORS = ["#e53935", "#f5b800", "#1d4ed8", "#3b82f6", "#f5f2ed"];
  const BALLOON_TARGET = 5;
  const MAX_ACTIVE_BALLOONS = 6;

  let poppedCount = 0;
  let balloonInterval = null;
  let balloonGameActive = false;

  function updateBalloonUI() {
    balloonCountEl.textContent = `${poppedCount} / ${BALLOON_TARGET}`;
    balloonStars.forEach((star, idx) => {
      star.classList.toggle("filled", idx < poppedCount);
    });
  }

  function clearActiveBalloons() {
    balloonArena.querySelectorAll(".balloon, .pop-burst").forEach((el) => el.remove());
  }

  function stopBalloonSpawner() {
    if (balloonInterval) {
      clearInterval(balloonInterval);
      balloonInterval = null;
    }
  }

  function spawnBalloon() {
    if (!balloonGameActive || document.hidden) return;
    if (balloonArena.querySelectorAll(".balloon").length >= MAX_ACTIVE_BALLOONS) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "balloon";
    btn.setAttribute("aria-label", "Pecahkan balon");

    const color = BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)];
    const arenaWidth = Math.max(200, balloonArena.clientWidth - 72);
    const leftPx = 8 + Math.random() * arenaWidth;
    const duration = 5.4 + Math.random() * 2.2;

    btn.style.backgroundColor = color;
    btn.style.left = `${leftPx}px`;
    btn.style.animationDuration = `${duration}s`;

    let popped = false;
    function handlePop(e) {
      if (popped || !balloonGameActive) return;
      popped = true;
      e.preventDefault();
      e.stopPropagation();

      if (Audio) Audio.playPop();

      const popLabel = document.createElement("span");
      popLabel.className = "pop-burst";
      popLabel.textContent = "POP";
      popLabel.style.left = btn.offsetLeft + btn.offsetWidth / 2 + "px";
      popLabel.style.top = Math.max(24, btn.offsetTop + btn.offsetHeight / 2) + "px";
      balloonArena.appendChild(popLabel);
      window.setTimeout(() => popLabel.remove(), 520);

      btn.remove();

      poppedCount = Math.min(BALLOON_TARGET, poppedCount + 1);
      updateBalloonUI();
      balloonHint.classList.add("hidden");

      if (poppedCount >= BALLOON_TARGET) {
        balloonGameActive = false;
        stopBalloonSpawner();
        clearActiveBalloons();
        balloonVictory.classList.remove("hidden");
        launchConfetti(85);
        if (Audio) Audio.playFanfare();
      }
    }

    btn.addEventListener("pointerdown", handlePop);
    btn.addEventListener("click", handlePop);
    btn.addEventListener("animationend", () => {
      if (!popped) btn.remove();
    });

    balloonArena.appendChild(btn);
  }

  function startBalloonGame() {
    stopBalloonSpawner();
    clearActiveBalloons();
    poppedCount = 0;
    balloonGameActive = true;
    balloonVictory.classList.add("hidden");
    balloonHint.classList.remove("hidden");
    updateBalloonUI();

    spawnBalloon();
    window.setTimeout(spawnBalloon, 550);
    window.setTimeout(spawnBalloon, 1100);
    balloonInterval = window.setInterval(spawnBalloon, 1200);
  }

  replayBalloonBtn.addEventListener("click", () => {
    if (Audio) Audio.playClick();
    startBalloonGame();
  });

  // ---------- Misi 02: Tiup 5 Lilin ----------
  let candlesCelebrated = false;

  function updateCandleUI() {
    const blownOut = Array.from(candles).filter((c) => c.classList.contains("is-out")).length;
    candleCountEl.textContent = `${blownOut} / 5`;

    if (blownOut === candles.length) {
      wishBanner.classList.remove("hidden");
      blowAllBtn.classList.add("hidden");
      relightBtn.classList.remove("hidden");
      if (!candlesCelebrated) {
        candlesCelebrated = true;
        launchConfetti(110);
        if (Audio) Audio.playFanfare();
      }
    } else {
      wishBanner.classList.add("hidden");
      blowAllBtn.classList.remove("hidden");
      relightBtn.classList.add("hidden");
    }
  }

  candles.forEach((candle) => {
    candle.addEventListener("click", () => {
      if (candle.classList.contains("is-out")) return;
      candle.classList.add("is-out");
      if (Audio) Audio.playBlow();
      updateCandleUI();
    });
  });

  blowAllBtn.addEventListener("click", () => {
    const lit = Array.from(candles).filter((c) => !c.classList.contains("is-out"));
    if (lit.length === 0) return;
    if (Audio) Audio.playBlow();
    lit.forEach((candle, idx) => {
      window.setTimeout(() => {
        candle.classList.add("is-out");
        updateCandleUI();
      }, idx * 85);
    });
  });

  relightBtn.addEventListener("click", () => {
    candlesCelebrated = false;
    candles.forEach((c) => c.classList.remove("is-out"));
    if (Audio) Audio.playClick();
    updateCandleUI();
  });

  // ---------- Album Lightbox Modal ----------
  let lastTriggerEl = null;

  function openModal(trigger) {
    lastTriggerEl = trigger;
    const src = trigger.dataset.src;
    const label = trigger.dataset.label || "";
    const caption = trigger.dataset.caption || "";

    modalImg.src = src;
    modalImg.alt = caption;
    modalLabel.textContent = label;
    modalCaption.textContent = caption;
    photoModal.classList.remove("hidden");
    modalClose.focus();
    if (Audio) Audio.playClick();
  }

  function closeModal() {
    if (photoModal.classList.contains("hidden")) return;
    photoModal.classList.add("hidden");
    modalImg.removeAttribute("src");
    if (lastTriggerEl) {
      lastTriggerEl.focus();
      lastTriggerEl = null;
    }
  }

  photoTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => openModal(trigger));
  });
  modalClose.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", closeModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  // ---------- Footer Buttons ----------
  confettiBtn.addEventListener("click", () => {
    launchConfetti(110);
    if (Audio) Audio.playFanfare();
  });

  resetBtn.addEventListener("click", () => {
    if (Audio) Audio.playClick();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
})();
