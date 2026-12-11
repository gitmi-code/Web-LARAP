document.addEventListener('DOMContentLoaded', () => {
  // Elemen Audio & Kontrol Player
  const audio = document.getElementById('bg-music');
  const playerCard = document.querySelector('.player-card');
  const btnPlay = document.getElementById('btn-play');
  const iconPlay = document.getElementById('icon-play');
  const iconPause = document.getElementById('icon-pause');
  const btnPrev = document.getElementById('btn-prev');
  const btnNext = document.getElementById('btn-next');
  const progressBar = document.getElementById('progress-bar');
  const currentTimeEl = document.getElementById('current-time');
  const remainingTimeEl = document.getElementById('remaining-time');
  const volumeSlider = document.getElementById('volume-slider');

  // Elemen Penguncian & Transisi Halaman
  const unlockPill = document.getElementById('unlock-pill');
  const pillText = document.getElementById('pill-text');
  const openingScreen = document.getElementById('opening-screen');
  const mainContent = document.getElementById('main-content');

  // Elemen Halaman Utama
  const floatingAudioBtn = document.getElementById('floating-audio-btn');
  const floatingAudioLabel = document.getElementById('floating-audio-label');
  const btnBlowCandle = document.getElementById('btn-blow-candle');
  const candleFlame = document.getElementById('candle-flame');
  const candleSmoke = document.getElementById('candle-smoke');
  const secretNote = document.getElementById('secret-note');

  // Pengaturan Awal
  const REQUIRED_LISTEN_SECONDS = 5; // Wajib dengar 5 detik sebelum terbuka
  let isUnlocked = false;
  audio.volume = parseFloat(volumeSlider.value);

  // Format Waktu (detik -> m:ss)
  function formatTime(seconds) {
    if (isNaN(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }

  // Update Tampilan Slider (efek warna putih terisi)
  function updateRangeFill(slider, value, max) {
    const percentage = max > 0 ? (value / max) * 100 : 0;
    slider.style.background = `linear-gradient(to right, #FFFFFF ${percentage}%, rgba(255, 255, 255, 0.25) ${percentage}%)`;
  }

  updateRangeFill(volumeSlider, audio.volume, 1);
  updateRangeFill(progressBar, 0, 100);

  // Toggle Play / Pause
  function togglePlay() {
    if (audio.paused) {
      audio.play().catch((err) => {
        console.warn('Pemutaran audio memerlukan interaksi pengguna:', err);
      });
    } else {
      audio.pause();
    }
  }

  btnPlay.addEventListener('click', togglePlay);

  audio.addEventListener('play', () => {
    iconPlay.classList.add('hidden');
    iconPause.classList.remove('hidden');
    playerCard.classList.add('is-playing');
  });

  audio.addEventListener('pause', () => {
    iconPlay.classList.remove('hidden');
    iconPause.classList.add('hidden');
    playerCard.classList.remove('is-playing');
  });

  // Tombol Previous (Ulang dari awal) & Next (Maju 10 detik)
  btnPrev.addEventListener('click', () => {
    audio.currentTime = 0;
  });

  btnNext.addEventListener('click', () => {
    if (!isNaN(audio.duration)) {
      audio.currentTime = Math.min(audio.duration, audio.currentTime + 10);
    }
  });

  // Metadata Durasi Dimuat
  audio.addEventListener('loadedmetadata', () => {
    remainingTimeEl.textContent = `-${formatTime(audio.duration)}`;
  });

  // Update Progress Bar & Logika Buka Kunci Halaman
  audio.addEventListener('timeupdate', () => {
    const duration = audio.duration || 0;
    const current = audio.currentTime || 0;

    if (duration > 0) {
      const percent = (current / duration) * 100;
      progressBar.value = percent;
      updateRangeFill(progressBar, percent, 100);
      currentTimeEl.textContent = formatTime(current);
      remainingTimeEl.textContent = `-${formatTime(duration - current)}`;
    }

    // Cek syarat waktu mendengarkan untuk membuka kunci
    if (!isUnlocked) {
      if (current >= REQUIRED_LISTEN_SECONDS) {
        isUnlocked = true;
        unlockPill.classList.remove('locked', 'counting');
        unlockPill.classList.add('unlocked');
        pillText.textContent = '✨ Buka Ucapan Ulang Tahun';
      } else if (!audio.paused) {
        const sisaDetik = Math.ceil(REQUIRED_LISTEN_SECONDS - current);
        unlockPill.classList.add('counting');
        pillText.textContent = `Mendengarkan... (${sisaDetik}d)`;
      }
    }
  });

  // Scrubbing Progress Bar
  progressBar.addEventListener('input', () => {
    if (!isNaN(audio.duration)) {
      const seekTime = (progressBar.value / 100) * audio.duration;
      audio.currentTime = seekTime;
      updateRangeFill(progressBar, progressBar.value, 100);
    }
  });

  // Kontrol Volume
  volumeSlider.addEventListener('input', () => {
    audio.volume = parseFloat(volumeSlider.value);
    audio.muted = audio.volume === 0;
    updateRangeFill(volumeSlider, audio.volume, 1);
  });

  // Klik Tombol Pill untuk Masuk ke Halaman Utama
  unlockPill.addEventListener('click', () => {
    if (!isUnlocked) {
      // Beri getaran halus jika diklik sebelum waktunya
      unlockPill.animate(
        [
          { transform: 'translateX(0)' },
          { transform: 'translateX(-6px)' },
          { transform: 'translateX(6px)' },
          { transform: 'translateX(0)' }
        ],
        { duration: 300 }
      );
      return;
    }

    // Transisi masuk ke halaman utama
    openingScreen.classList.add('fade-out');
    setTimeout(() => {
      openingScreen.classList.add('hidden');
      mainContent.classList.remove('hidden');
      window.scrollTo({ top: 0, behavior: 'instant' });
      initScrollReveal();
    }, 750);
  });

  // Kontrol Mute / Unmute Melayang di Halaman Utama
  floatingAudioBtn.addEventListener('click', () => {
    if (audio.paused) {
      audio.play();
      floatingAudioBtn.classList.remove('muted');
      floatingAudioLabel.textContent = 'Musik Aktif';
    } else {
      audio.muted = !audio.muted;
      if (audio.muted) {
        floatingAudioBtn.classList.add('muted');
        floatingAudioLabel.textContent = 'Musik Dibisukan';
      } else {
        floatingAudioBtn.classList.remove('muted');
        floatingAudioLabel.textContent = 'Musik Aktif';
      }
    }
  });

  // Animasi Scroll Reveal
  function initScrollReveal() {
    const reveals = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    reveals.forEach((el) => observer.observe(el));
  }

  // Interaksi Tiup Lilin Virtual
  btnBlowCandle.addEventListener('click', () => {
    candleFlame.classList.add('hidden');
    candleSmoke.classList.remove('hidden');
    secretNote.classList.remove('hidden');
    btnBlowCandle.textContent = '🎉 Selamat Ulang Tahun!';
    btnBlowCandle.disabled = true;
    btnBlowCandle.style.opacity = '0.85';
    btnBlowCandle.style.cursor = 'default';
  });
});