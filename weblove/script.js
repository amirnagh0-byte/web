/* =========================================================
   إعدادات التخصيص (غيّر الرقم السري والرسالة من هنا)
   ========================================================= */
const CONFIG = {
  SECRET_CODE: "1627",
  LOVE_LETTER_TEXT:
    "حبيت يوم 2 المرادي يكون بشكل مختلف عشان انتي تستاهلي كل الحلو الي فالدنيا عشان انتي جميله وحلوه وروحك حلوه زيك بالظبط ياحبيبتي دايما فخور بيكي وبحبك وبشجاعتك يارب تكون عجبتك و بحب اشوف ضحكتك\n\nيارب المفاجأة تكون عجبتك ؟",
  INTRO_REDIRECT_DELAY: 5200
};

document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page;

  // حماية الصفحات الداخلية: منع الدخول المباشر باللينك بدون فك القفل
  if (page && page !== "lock" && sessionStorage.getItem("site_unlocked") !== "true") {
    window.location.replace("index.html");
    return;
  }

  initFloatingHearts(page === "surprise" ? 28 : 14);
  initPersistentMusicPlayer();
  initScrollReveal();

  if (page === "lock") {
    initLockScreen();
  } else if (page === "intro") {
    initIntroPage();
  } else if (page === "birthday") {
    initDotMatrixHeart();
    initScratchCards();
    initEnvelopeLetter();
  } else if (page === "surprise") {
    initSurprisePage();
  }
});

/* =========================================================
   1. القلوب العائمة في الخلفية
   ========================================================= */
function initFloatingHearts(count = 14) {
  const container = document.getElementById("floating-hearts-bg");
  if (!container) return;

  const symbols = ["❤", "🩷", "♥"];
  for (let i = 0; i < count; i++) {
    const heart = document.createElement("span");
    heart.className = "bg-heart";
    heart.textContent = symbols[i % symbols.length];
    heart.style.left = `${Math.random() * 100}%`;
    heart.style.fontSize = `${12 + Math.random() * 16}px`;
    heart.style.animationDuration = `${9 + Math.random() * 11}s`;
    heart.style.animationDelay = `${Math.random() * 8}s`;
    container.appendChild(heart);
  }
}

/* =========================================================
   2. مشغل الموسيقى المستمر بين الصفحات
   ========================================================= */
function initPersistentMusicPlayer() {
  const audio = document.getElementById("bg-music");
  const toggleBtn = document.getElementById("music-toggle-btn");
  const timerEl = document.getElementById("music-timer");

  if (!audio || !toggleBtn || !timerEl) return;

  const savedTime = parseFloat(sessionStorage.getItem("music_time") || "0");
  const shouldPlay = sessionStorage.getItem("music_playing") !== "false";

  if (!isNaN(savedTime) && savedTime > 0) {
    audio.currentTime = savedTime;
  }

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const updateUI = () => {
    toggleBtn.textContent = audio.paused ? "▶" : "❚❚";
    timerEl.textContent = formatTime(audio.currentTime || 0);
  };

  if (shouldPlay) {
    audio.play().then(updateUI).catch(updateUI);
  } else {
    updateUI();
  }

  toggleBtn.addEventListener("click", () => {
    if (audio.paused) {
      audio.play().then(() => {
        sessionStorage.setItem("music_playing", "true");
        updateUI();
      });
    } else {
      audio.pause();
      sessionStorage.setItem("music_playing", "false");
      updateUI();
    }
  });

  audio.addEventListener("timeupdate", () => {
    timerEl.textContent = formatTime(audio.currentTime);
    sessionStorage.setItem("music_time", String(audio.currentTime));
  });
}

/* =========================================================
   3. الصفحة الأولى: شاشة القفل (index.html)
   ========================================================= */
function initLockScreen() {
  let currentInput = "";
  const pinBoxes = document.querySelectorAll(".pin-box");
  const pinBoxesContainer = document.getElementById("pin-boxes");
  const pinHint = document.getElementById("pin-hint");
  const keyButtons = document.querySelectorAll(".key-btn[data-key]");
  const backspaceBtn = document.getElementById("key-backspace");
  const submitBtn = document.getElementById("key-submit");

  const renderBoxes = () => {
    pinBoxes.forEach((box, idx) => {
      if (idx < currentInput.length) {
        box.textContent = "•";
        box.classList.add("filled");
      } else {
        box.textContent = "";
        box.classList.remove("filled");
      }
    });
  };

  const unlockSuccess = () => {
    sessionStorage.setItem("site_unlocked", "true");
    sessionStorage.setItem("music_playing", "true");
    sessionStorage.setItem("music_time", "0");

    document.getElementById("icon-locked").classList.add("hidden");
    document.getElementById("icon-unlocked").classList.remove("hidden");
    document.getElementById("lock-title").textContent = "Key to my heart";
    document.getElementById("lock-subtitle").textContent = "UNLOCKED";

    document.getElementById("keypad-stage").classList.add("hidden");
    document.getElementById("unlocked-stage").classList.remove("hidden");

    setTimeout(() => {
      window.location.href = "intro.html";
    }, 2000);
  };

  const checkCode = () => {
    if (currentInput === CONFIG.SECRET_CODE) {
      unlockSuccess();
    } else {
      pinBoxesContainer.classList.add("shake");
      pinHint.textContent = "WRONG DATE — TRY AGAIN";
      pinHint.classList.add("error");
      setTimeout(() => {
        pinBoxesContainer.classList.remove("shake");
        currentInput = "";
        renderBoxes();
      }, 450);
    }
  };

  keyButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (currentInput.length < 4) {
        currentInput += btn.dataset.key;
        pinHint.textContent = "ENTER OUR SPECIAL DATE (DDMM)";
        pinHint.classList.remove("error");
        renderBoxes();
        if (currentInput.length === 4) {
          setTimeout(checkCode, 220);
        }
      }
    });
  });

  backspaceBtn.addEventListener("click", () => {
    currentInput = currentInput.slice(0, -1);
    renderBoxes();
  });

  submitBtn.addEventListener("click", checkCode);

  document.addEventListener("keydown", (e) => {
    if (e.key >= "0" && e.key <= "9" && currentInput.length < 4) {
      currentInput += e.key;
      renderBoxes();
      if (currentInput.length === 4) {
        setTimeout(checkCode, 220);
      }
    } else if (e.key === "Backspace") {
      currentInput = currentInput.slice(0, -1);
      renderBoxes();
    } else if (e.key === "Enter") {
      checkCode();
    }
  });
}

/* =========================================================
   4. الصفحة الثانية: الانتقال التلقائي من الترحيب (intro.html)
   ========================================================= */
function initIntroPage() {
  setTimeout(() => {
    window.location.href = "birthday.html";
  }, CONFIG.INTRO_REDIRECT_DELAY);
}

/* =========================================================
   5. القلب المكون من النقاط التفاعلية (birthday.html)
   ========================================================= */
function initDotMatrixHeart() {
  const canvas = document.getElementById("heart-matrix-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const cols = 25;
  const rows = 19;
  const spacing = 17;
  const offsetX = (canvas.width - (cols - 1) * spacing) / 2;
  const offsetY = (canvas.height - (rows - 1) * spacing) / 2;

  let mouse = { x: -999, y: -999 };
  let time = 0;

  const updatePointer = (clientX, clientY) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = (clientX - rect.left) * (canvas.width / rect.width);
    mouse.y = (clientY - rect.top) * (canvas.height / rect.height);
  };

  canvas.addEventListener("mousemove", (e) => updatePointer(e.clientX, e.clientY));
  canvas.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY);
    },
    { passive: true }
  );
  canvas.addEventListener("mouseleave", () => (mouse = { x: -999, y: -999 }));
  canvas.addEventListener("touchend", () => (mouse = { x: -999, y: -999 }));

  const isInsideHeart = (nx, ny) => {
    const x = nx * 1.25;
    const y = -ny * 1.25 + 0.15;
    return Math.pow(x * x + y * y - 1, 3) - x * x * Math.pow(y, 3) <= 0;
  };

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    time += 0.05;
    const pulse = 1 + Math.sin(time * 2.2) * 0.05;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const baseX = offsetX + c * spacing;
        const baseY = offsetY + r * spacing;

        const nx = (c - (cols - 1) / 2) / ((cols - 1) / 2);
        const ny = (r - (rows - 1) / 2) / ((rows - 1) / 2);

        const inHeart = isInsideHeart(nx / pulse, ny / pulse);

        const dx = baseX - mouse.x;
        const dy = baseY - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const hoverBoost = dist < 55 ? (1 - dist / 55) * 3.2 : 0;

        ctx.beginPath();
        const radius = (inHeart ? 2.5 : 1.35) + hoverBoost;
        ctx.arc(baseX, baseY, radius, 0, Math.PI * 2);

        if (inHeart) {
          ctx.fillStyle = hoverBoost > 0.5 ? "#e03e6b" : "#d14d72";
        } else {
          ctx.fillStyle = hoverBoost > 0.5 ? "rgba(209, 77, 114, 0.45)" : "rgba(180, 165, 170, 0.35)";
        }
        ctx.fill();
      }
    }

    requestAnimationFrame(draw);
  }

  draw();
}

/* =========================================================
   6. كروت الخدش التفاعلية (Scratch Cards)
   ========================================================= */
function initScratchCards() {
  const cards = document.querySelectorAll(".scratch-card");

  cards.forEach((card) => {
    const canvas = card.querySelector(".scratch-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const setupCanvas = () => {
      canvas.width = card.offsetWidth || 300;
      canvas.height = card.offsetHeight || 200;

      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, "#f6c1d1");
      grad.addColorStop(0.5, "#f3b1c5");
      grad.addColorStop(1, "#f7cad8");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
        ctx.beginPath();
        ctx.arc(
          Math.random() * canvas.width,
          Math.random() * canvas.height,
          Math.random() * 1.8,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      ctx.fillStyle = "#b54969";
      ctx.font = "600 14px 'Plus Jakarta Sans', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Scratch Me", canvas.width / 2, canvas.height / 2);
    };

    setupCanvas();

    let isScratching = false;
    let moveCount = 0;

    const getPos = (e) => {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: clientX - rect.left,
        y: clientY - rect.top
      };
    };

    const scratchAt = (pos) => {
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 24, 0, Math.PI * 2);
      ctx.fill();

      moveCount++;
      if (moveCount > 45 && !canvas.classList.contains("revealed")) {
        canvas.classList.add("revealed");
      }
    };

    canvas.addEventListener("mousedown", (e) => {
      isScratching = true;
      scratchAt(getPos(e));
    });

    canvas.addEventListener("mousemove", (e) => {
      if (!isScratching) return;
      scratchAt(getPos(e));
    });

    window.addEventListener("mouseup", () => {
      isScratching = false;
    });

    canvas.addEventListener(
      "touchstart",
      (e) => {
        isScratching = true;
        scratchAt(getPos(e));
      },
      { passive: true }
    );

    canvas.addEventListener(
      "touchmove",
      (e) => {
        if (!isScratching) return;
        e.preventDefault();
        scratchAt(getPos(e));
      },
      { passive: false }
    );

    canvas.addEventListener("touchend", () => {
      isScratching = false;
    });
  });
}

/* =========================================================
   7. الظرف والكتابة التلقائية للرسالة (Envelope & Typewriter)
   ========================================================= */
function initEnvelopeLetter() {
  const envelope = document.getElementById("envelope-wrapper");
  const paper = document.getElementById("letter-paper");
  const typedEl = document.getElementById("letter-typed-text");
  const sigEl = document.getElementById("letter-signature");
  const instructionEl = document.getElementById("envelope-instruction");

  if (!envelope || !paper || !typedEl) return;

  let opened = false;

  const openLetter = () => {
    if (opened) return;
    opened = true;

    envelope.classList.add("opening");
    if (instructionEl) instructionEl.textContent = "A MESSAGE JUST FOR YOU";

    setTimeout(() => {
      envelope.classList.add("hidden");
      paper.classList.remove("hidden");

      let idx = 0;
      const text = CONFIG.LOVE_LETTER_TEXT;

      const typeInterval = setInterval(() => {
        typedEl.textContent += text.charAt(idx);
        idx++;
        if (idx >= text.length) {
          clearInterval(typeInterval);
          typedEl.classList.add("done");
          if (sigEl) sigEl.classList.remove("hidden");
        }
      }, 38);
    }, 550);
  };

  envelope.addEventListener("click", openLetter);
  envelope.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openLetter();
    }
  });
}

/* =========================================================
   8. الصفحة الرابعة: المفاجأة النهائية (surprise.html)
   ========================================================= */
function initSurprisePage() {
  const teaser = document.getElementById("one-last-thing");
  const reveal = document.getElementById("final-reveal");

  if (!teaser || !reveal) return;

  setTimeout(() => {
    teaser.classList.add("hidden");
    reveal.classList.remove("hidden");
  }, 2200);
}

/* =========================================================
   9. ظهور العناصر بنعومة عند التمرير (Scroll Reveal)
   ========================================================= */
function initScrollReveal() {
  const elements = document.querySelectorAll(".reveal");
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  elements.forEach((el) => observer.observe(el));
}