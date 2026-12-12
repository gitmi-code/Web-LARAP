document.addEventListener('DOMContentLoaded', () => {
  /* =========================================================
     1. PEMUTAR MUSIK, LIRIK SINKRON & UNLOCK FLOW
     ========================================================= */
  const audio = document.getElementById('bg-music');
  const playPauseBtn = document.getElementById('play-pause-btn');
  const iconPlay = document.getElementById('icon-play');
  const iconPause = document.getElementById('icon-pause');
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const progressBar = document.getElementById('progress-bar');
  const currentTimeEl = document.getElementById('current-time');
  const remainingTimeEl = document.getElementById('remaining-time');
  const volumeSlider = document.getElementById('volume-slider');
  const albumCoverBox = document.querySelector('.album-cover-box');

  const lyricPrevEl = document.getElementById('lyric-prev');
  const lyricCurrentEl = document.getElementById('lyric-current');
  const lyricNextEl = document.getElementById('lyric-next');

  const listenStatusText = document.getElementById('listen-status-text');
  const enterJourneyBtn = document.getElementById('enter-journey-btn');
  const openingScreen = document.getElementById('opening-screen');
  const mainContent = document.getElementById('main-content');
  const floatingMusicBtn = document.getElementById('floating-music-btn');
  const floatingMusicIcon = document.getElementById('floating-music-icon');
  const musicEq = document.getElementById('music-eq');

  // Lirik sinkron "Where The Adventure Begins - Tim Halperin"
  const syncedLyrics = [
    { time: 0, text: "♪ Instrumental Intro — Bersiap memulai perjalanan..." },
    { time: 18, text: "Head out on our own with our hope in the clouds" },
    { time: 24, text: "And we're starting to see that we're onto something" },
    { time: 30, text: "Feel it coming, we'll keep running, nothing in our way" },
    { time: 37, text: "And we got no reason to wait" },
    { time: 41, text: "Let the journey take you where it wants to" },
    { time: 46, text: "We'll continue to find our way through anything we face" },
    { time: 54, text: "We got what it takes..." },
    { time: 58, text: "Here we go, all we need is an open road" },
    { time: 65, text: "And a chance to see a never-ending world that's beautiful" },
    { time: 74, text: "Here we go, with the sunlight on our skin" },
    { time: 81, text: "It's a brand new day, it's ours to take and we will let it in" },
    { time: 89, text: "This is where the adventure begins ✨" },
    { time: 98, text: "Every step, writing stories that seek to be read" },
    { time: 105, text: "Taking hold of the moment as we discover every color" },
    { time: 113, text: "Filled with wonder, now we finally see" },
    { time: 120, text: "We got everything we need..." },
    { time: 125, text: "Here we go, all we need is an open road" },
    { time: 132, text: "And a chance to see a never-ending world that's beautiful" },
    { time: 141, text: "This is where the adventure begins — Happy Birthday Iqbal!" }
  ];

  let isPlaying = false;
  let listenedSeconds = 0;
  let unlocked = false;
  const REQUIRED_SECONDS = 6; // Wajib dengar 6 detik sebelum tombol terbuka

  audio.volume = parseFloat(volumeSlider.value);

  function formatTime(sec) {
    if (isNaN(sec) || !isFinite(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function updatePlayUI(playing) {
    isPlaying = playing;
    if (playing) {
      iconPlay.classList.add('hidden');
      iconPause.classList.remove('hidden');
      albumCoverBox.classList.add('playing');
      floatingMusicIcon.textContent = '🔊';
      musicEq.classList.remove('paused');
    } else {
      iconPlay.classList.remove('hidden');
      iconPause.classList.add('hidden');
      albumCoverBox.classList.remove('playing');
      floatingMusicIcon.textContent = '🔇';
      musicEq.classList.add('paused');
    }
  }

  function updateLyricsDisplay(currentTime) {
    let activeIdx = 0;
    for (let i = 0; i < syncedLyrics.length; i++) {
      if (currentTime >= syncedLyrics[i].time) {
        activeIdx = i;
      } else {
        break;
      }
    }
    lyricPrevEl.textContent = activeIdx > 0 ? syncedLyrics[activeIdx - 1].text : '♪ Where The Adventure Begins';
    lyricCurrentEl.textContent = syncedLyrics[activeIdx].text;
    lyricNextEl.textContent = activeIdx < syncedLyrics.length - 1 ? syncedLyrics[activeIdx + 1].text : '♪ Special Birthday Edition untuk Iqbal';
  }

  // Tombol Play / Pause utama
  playPauseBtn.addEventListener('click', () => {
    if (audio.paused) {
      audio.play().then(() => {
        updatePlayUI(true);
      }).catch((err) => {
        console.error('Gagal memutar audio:', err);
        listenStatusText.textContent = 'Pastikan file WhereTheAdventureBegins.mp3 ada di folder yang sama.';
      });
    } else {
      audio.pause();
      updatePlayUI(false);
    }
  });

  // Tombol Previous & Next (geser 10 detik)
  prevBtn.addEventListener('click', () => {
    audio.currentTime = Math.max(0, audio.currentTime - 10);
  });

  nextBtn.addEventListener('click', () => {
    if (audio.duration) {
      audio.currentTime = Math.min(audio.duration, audio.currentTime + 10);
    }
  });

  // Update Progress Bar, Lirik & Hitung Waktu Mendengarkan
  audio.addEventListener('loadedmetadata', () => {
    remainingTimeEl.textContent = `-${formatTime(audio.duration)}`;
  });

  audio.addEventListener('timeupdate', () => {
    const cur = audio.currentTime;
    const dur = audio.duration || 0;

    if (dur > 0) {
      progressBar.value = (cur / dur) * 100;
      currentTimeEl.textContent = formatTime(cur);
      remainingTimeEl.textContent = `-${formatTime(Math.max(0, dur - cur))}`;
    }

    updateLyricsDisplay(cur);
  });

  // Hitung durasi dengar nyata setiap 1 detik
  setInterval(() => {
    if (isPlaying && !unlocked) {
      listenedSeconds += 1;
      const sisa = Math.max(0, REQUIRED_SECONDS - listenedSeconds);
      if (sisa > 0) {
        listenStatusText.textContent = `Mendengarkan musik... (${sisa} detik lagi terbuka)`;
      } else {
        unlocked = true;
        listenStatusText.textContent = 'Musik terhubung • Petualangan siap dibuka!';
        enterJourneyBtn.classList.remove('hidden');
      }
    }
  }, 1000);

  // Seek manual progress bar
  progressBar.addEventListener('input', () => {
    if (audio.duration) {
      audio.currentTime = (progressBar.value / 100) * audio.duration;
    }
  });

  // Volume slider
  volumeSlider.addEventListener('input', () => {
    audio.volume = parseFloat(volumeSlider.value);
  });

  // Masuk ke Halaman Utama
  enterJourneyBtn.addEventListener('click', () => {
    openingScreen.classList.add('fade-out');
    setTimeout(() => {
      openingScreen.classList.add('hidden');
      mainContent.classList.remove('hidden');
      floatingMusicBtn.classList.remove('hidden');
      triggerScrollReveal();
      initRunGamePreview();
    }, 650);
  });

  // Kontrol Musik Melayang di Halaman Utama
  floatingMusicBtn.addEventListener('click', () => {
    if (audio.paused) {
      audio.play().then(() => updatePlayUI(true));
    } else {
      audio.pause();
      updatePlayUI(false);
    }
  });

  /* =========================================================
     2. SCROLL REVEAL ANIMATION
     ========================================================= */
  function triggerScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.14 }
    );
    reveals.forEach((el) => observer.observe(el));
  }

  /* =========================================================
     3. KUE ULANG TAHUN INTERAKTIF & KONFETI
     ========================================================= */
  const cakeStage = document.getElementById('cake-stage');
  const candlesOverlay = document.getElementById('candles-overlay');
  const blowCandleBtn = document.getElementById('blow-candle-btn');
  const cakeInstruction = document.getElementById('cake-instruction');
  const secretMessageCard = document.getElementById('secret-message-card');
  let candlesBlown = false;

  function blowOutCandles() {
    if (candlesBlown) return;
    candlesBlown = true;

    candlesOverlay.classList.add('blown');
    blowCandleBtn.textContent = '✨ Lilin Sudah Ditiup — Selamat Kepala Dua!';
    blowCandleBtn.disabled = true;
    cakeInstruction.textContent = 'Hore! Harapanmu sudah mengudara. Ini pesan spesial dari Armi buatmu:';

    launchConfetti();

    setTimeout(() => {
      secretMessageCard.classList.remove('hidden');
      secretMessageCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 550);
  }

  cakeStage.addEventListener('click', blowOutCandles);
  cakeStage.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      blowOutCandles();
    }
  });
  blowCandleBtn.addEventListener('click', blowOutCandles);

  // Efek Konfeti
  const confettiCanvas = document.getElementById('confetti-canvas');
  const cCtx = confettiCanvas.getContext('2d');
  let confettiPieces = [];
  let confettiRunning = false;

  function resizeConfetti() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeConfetti);
  resizeConfetti();

  function launchConfetti() {
    const colors = ['#7BC8DF', '#1E6B8B', '#FDF5E6', '#FFD166', '#4CC9F0', '#FFFFFF'];
    confettiPieces = [];
    for (let i = 0; i < 140; i++) {
      confettiPieces.push({
        x: Math.random() * confettiCanvas.width,
        y: Math.random() * confettiCanvas.height - confettiCanvas.height,
        w: Math.random() * 10 + 6,
        h: Math.random() * 6 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        speedY: Math.random() * 3.5 + 2.2,
        speedX: Math.random() * 2 - 1,
        rotation: Math.random() * 360,
        rotSpeed: Math.random() * 8 - 4
      });
    }
    if (!confettiRunning) {
      confettiRunning = true;
      animateConfetti();
    }
  }

  function animateConfetti() {
    cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    let activeCount = 0;

    confettiPieces.forEach((p) => {
      p.y += p.speedY;
      p.x += p.speedX;
      p.rotation += p.rotSpeed;

      if (p.y < confettiCanvas.height + 20) {
        activeCount++;
        cCtx.save();
        cCtx.translate(p.x, p.y);
        cCtx.rotate((p.rotation * Math.PI) / 180);
        cCtx.fillStyle = p.color;
        cCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        cCtx.restore();
      }
    });

    if (activeCount > 0) {
      requestAnimationFrame(animateConfetti);
    } else {
      confettiRunning = false;
      cCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  /* =========================================================
     4. MINI-GAME: ENDLESS FUN RUN (GAYA SUPER MARIO RUN)
     ========================================================= */
  const canvas = document.getElementById('run-canvas');
  const ctx = canvas.getContext('2d');
  const gameOverlay = document.getElementById('game-overlay');
  const gameOverlayTitle = document.getElementById('game-overlay-title');
  const gameOverlayMsg = document.getElementById('game-overlay-msg');
  const startGameBtn = document.getElementById('start-game-btn');
  const scoreEl = document.getElementById('game-score');
  const bestEl = document.getElementById('game-best');

  let bestScore = parseInt(localStorage.getItem('iqbal_run_best') || '0', 10);
  bestEl.textContent = bestScore;

  const GROUND_Y = 225;
  let gameRunning = false;
  let animFrameId = null;
  let score = 0;
  let gameSpeed = 5.2;
  let frameCount = 0;

  const player = {
    x: 85,
    y: GROUND_Y - 42,
    w: 30,
    h: 42,
    vy: 0,
    gravity: 0.65,
    jumpPower: -11.5,
    jumpsLeft: 2,
    runCycle: 0
  };

  let obstacles = [];
  let stars = [];
  let bgMountains = [
    { x: 0, w: 260, h: 110, speed: 0.6 },
    { x: 240, w: 320, h: 145, speed: 0.6 },
    { x: 540, w: 290, h: 120, speed: 0.6 },
    { x: 810, w: 260, h: 130, speed: 0.6 }
  ];

  function resetGame() {
    score = 0;
    gameSpeed = 5.2;
    frameCount = 0;
    scoreEl.textContent = '0';
    player.y = GROUND_Y - player.h;
    player.vy = 0;
    player.jumpsLeft = 2;
    obstacles = [];
    stars = [];
  }

  function jumpPlayer() {
    if (!gameRunning) return;
    if (player.jumpsLeft > 0) {
      player.vy = player.jumpPower;
      player.jumpsLeft--;
    }
  }

  // Kontrol Lompat (Spasi / Klik / Tap)
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && document.activeElement.tagName !== 'BUTTON') {
      if (!mainContent.classList.contains('hidden')) {
        e.preventDefault();
        if (gameRunning) {
          jumpPlayer();
        }
      }
    }
  });

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    jumpPlayer();
  });

  startGameBtn.addEventListener('click', () => {
    resetGame();
    gameOverlay.classList.add('hidden');
    gameRunning = true;
    gameLoop();
  });

  function spawnEntities() {
    // Spawn batu / semak gunung
    if (frameCount % Math.max(58, Math.floor(105 - gameSpeed * 4)) === 0) {
      const isDoubleRock = Math.random() > 0.65;
      obstacles.push({
        x: canvas.width + 20,
        y: GROUND_Y - (isDoubleRock ? 34 : 26),
        w: isDoubleRock ? 42 : 28,
        h: isDoubleRock ? 34 : 26,
        type: isDoubleRock ? 'bush' : 'rock'
      });
    }

    // Spawn bintang harapan
    if (frameCount % 48 === 0) {
      const heightOffset = Math.random() > 0.5 ? 85 : 42;
      stars.push({
        x: canvas.width + 20,
        y: GROUND_Y - heightOffset,
        r: 10,
        collected: false
      });
    }
  }

  function drawBackground() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Matahari / Bulan Hangat di Pojok Kanan Atas
    ctx.fillStyle = '#FDF5E6';
    ctx.beginPath();
    ctx.arc(690, 56, 24, 0, Math.PI * 2);
    ctx.fill();

    // Siluet Pegunungan Parallax
    bgMountains.forEach((m) => {
      if (gameRunning) {
        m.x -= m.speed;
        if (m.x + m.w < 0) m.x = canvas.width;
      }
      ctx.fillStyle = 'rgba(20, 62, 88, 0.55)';
      ctx.beginPath();
      ctx.moveTo(m.x, GROUND_Y);
      ctx.lineTo(m.x + m.w * 0.5, GROUND_Y - m.h);
      ctx.lineTo(m.x + m.w, GROUND_Y);
      ctx.closePath();
      ctx.fill();
    });

    // Garis Laut Biru & Pasir/Jalur Gunung
    ctx.fillStyle = '#1E6B8B';
    ctx.fillRect(0, GROUND_Y, canvas.width, 14);

    ctx.fillStyle = '#FDF5E6';
    ctx.fillRect(0, GROUND_Y + 14, canvas.width, canvas.height - GROUND_Y - 14);
  }

  function drawHiker() {
    const px = player.x;
    const py = player.y;

    // Ransel Gunung
    ctx.fillStyle = '#1E6B8B';
    ctx.fillRect(px - 6, py + 12, 10, 18);

    // Badan Jaket Krem
    ctx.fillStyle = '#FDF5E6';
    ctx.beginPath();
    ctx.roundRect(px + 2, py + 12, 20, 18, 5);
    ctx.fill();

    // Kepala & Topi Petualang
    ctx.fillStyle = '#FFD6A5';
    ctx.beginPath();
    ctx.arc(px + 13, py + 7, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#144d66';
    ctx.fillRect(px + 6, py, 16, 4);

    // Kaki Berlari
    const swing = gameRunning ? Math.sin(frameCount * 0.3) * 5 : 0;
    ctx.strokeStyle = '#0f2c40';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(px + 9, py + 30);
    ctx.lineTo(px + 7 + swing, py + 41);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(px + 16, py + 30);
    ctx.lineTo(px + 18 - swing, py + 41);
    ctx.stroke();
  }

  function drawObstaclesAndStars() {
    // Rintangan (Batu / Semak)
    obstacles.forEach((obs) => {
      if (obs.type === 'rock') {
        ctx.fillStyle = '#243b4d';
        ctx.beginPath();
        ctx.moveTo(obs.x, obs.y + obs.h);
        ctx.lineTo(obs.x + obs.w * 0.35, obs.y);
        ctx.lineTo(obs.x + obs.w * 0.8, obs.y + 5);
        ctx.lineTo(obs.x + obs.w, obs.y + obs.h);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = '#1b5e58';
        ctx.beginPath();
        ctx.arc(obs.x + 12, obs.y + 20, 14, 0, Math.PI * 2);
        ctx.arc(obs.x + 28, obs.y + 18, 16, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Bintang Harapan
    stars.forEach((s) => {
      if (s.collected) return;
      ctx.fillStyle = '#FFD166';
      ctx.strokeStyle = '#1E6B8B';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }

  function handleGameOver() {
    gameRunning = false;
    cancelAnimationFrame(animFrameId);

    if (score > bestScore) {
      bestScore = score;
      localStorage.setItem('iqbal_run_best', bestScore.toString());
      bestEl.textContent = bestScore;
    }

    let customMsg = `Skor kamu: ${score}. Terus melangkah, setiap rintangan cuma batu loncatan menuju puncak yang lebih tinggi!`;
    if (score >= 150) {
      customMsg = `Luar biasa, Iqbal! Skor ${score} — semangat kepala duamu sudah siap menaklukkan puncak tertinggi mana pun!`;
    } else if (score >= 60) {
      customMsg = `Keren! Skor ${score} tercapai. Nikmati setiap proses pendakiannya dan gas main lagi!`;
    }

    gameOverlayTitle.textContent = 'Petualangan Terhenti!';
    gameOverlayMsg.textContent = customMsg;
    startGameBtn.textContent = '↻ Main Lagi';
    gameOverlay.classList.remove('hidden');
  }

  function gameLoop() {
    if (!gameRunning) return;

    frameCount++;
    gameSpeed += 0.0012; // Kecepatan naik perlahan

    // Fisika Lompat Pemain
    player.vy += player.gravity;
    player.y += player.vy;

    if (player.y >= GROUND_Y - player.h) {
      player.y = GROUND_Y - player.h;
      player.vy = 0;
      player.jumpsLeft = 2;
    }

    spawnEntities();

    // Update Posisi Rintangan & Cek Tabrakan
    for (let i = obstacles.length - 1; i >= 0; i--) {
      const obs = obstacles[i];
      obs.x -= gameSpeed;

      // Hitbox toleran agar nyaman dimainkan
      if (
        player.x + 6 < obs.x + obs.w - 4 &&
        player.x + player.w - 6 > obs.x + 4 &&
        player.y + 4 < obs.y + obs.h &&
        player.y + player.h - 2 > obs.y + 4
      ) {
        handleGameOver();
        return;
      }

      if (obs.x + obs.w < -20) {
        obstacles.splice(i, 1);
        score += 5;
        scoreEl.textContent = score;
      }
    }

    // Update Bintang & Cek Koleksi
    for (let i = stars.length - 1; i >= 0; i--) {
      const s = stars[i];
      s.x -= gameSpeed;

      const dx = player.x + player.w / 2 - s.x;
      const dy = player.y + player.h / 2 - s.y;
      if (!s.collected && Math.hypot(dx, dy) < s.r + 18) {
        s.collected = true;
        score += 15;
        scoreEl.textContent = score;
      }

      if (s.x < -20 || s.collected) {
        stars.splice(i, 1);
      }
    }

    drawBackground();
    drawObstaclesAndStars();
    drawHiker();

    animFrameId = requestAnimationFrame(gameLoop);
  }

  function initRunGamePreview() {
    drawBackground();
    drawHiker();
  }
});