const WEDDING_CONFIG = {
  monogram: "A & F",
  waxSeal: "A&F",
  coupleShort: "Muhammad Akmal & Fatimatuzzahro'",

  groomShortName: "Muhammad Akmal",
  groomFullName: "Muhammad Akmal bin Adnan",
  groomChildOrder: "Putra",
  groomParents: "Bapak Adnan & Ibu Ratna Sarie",

  brideShortName: "Fatimatuzzahro'",
  brideFullName: "Fatimatuzzahro' binti Moch. Masykur",
  brideChildOrder: "Putri Ketiga",
  brideParents: "Bapak Moch. Masykur & Ibu Siti Rohimah",

  eventIsoStart: "2024-07-21T08:30:00+07:00",
  eventIsoEnd: "2024-07-21T11:00:00+07:00",
  eventDateShort: "Ahad, 21 Juli 2024",

  akadDate: "Ahad, 21 Juli 2024",
  akadTime: "08.30 WIB – Selesai",
  akadVenue: "Masjid Riyadhus Shalihin Bekasi",
  akadAddress: "Bekasi, Jawa Barat",

  resepsiDate: "Ahad, 21 Juli 2024",
  resepsiTime: "10.00 – 11.00 WIB",
  resepsiVenue: "Masjid Riyadhus Shalihin Bekasi",
  resepsiAddress: "Bekasi, Jawa Barat",

  googleMapsUrl: "https://maps.google.com/?q=Masjid+Riyadhus+Shalihin+Bekasi",

  // ID Video YouTube Nasyid Latar (dari https://youtu.be/Xn4IdApc2CY?is=F2ueuGaY_E8ci1ZT)
  nasyidYoutubeId: "Xn4IdApc2CY",

  bankAccounts: [
    { bank: "Bank Syariah Indonesia (BSI)", number: "7123456789", holder: "a.n. Muhammad Akmal" },
    { bank: "BCA Syariah", number: "0098765432", holder: "a.n. Fatimatuzzahro'" }
  ],

  storageKey: "undangan_akmal_fatimatuzzahro_rsvp_v1"
};

/* AUDIO LATAR NASYID VIA YOUTUBE IFRAME PLAYER API (RESMI) */
class YoutubeNasyidPlayer {
  constructor(videoId) {
    this.videoId = videoId;
    this.player = null;
    this.isReady = false;
    this.wantsPlay = false;
    this.isMuted = false;
    this.hasError = false;
    this.fadeTimer = null;
  }

  init() {
    if (document.getElementById("yt-iframe-api-script")) return;
    window.onYouTubeIframeAPIReady = () => this._createPlayer();
    const tag = document.createElement("script");
    tag.id = "yt-iframe-api-script";
    tag.src = "https://www.youtube.com/iframe_api";
    tag.async = true;
    document.head.appendChild(tag);
  }

  _createPlayer() {
    if (!window.YT || !window.YT.Player) return;
    const isHttp = window.location.protocol === "http:" || window.location.protocol === "https:";
    const playerVars = {
      autoplay: 0,
      controls: 0,
      disablekb: 1,
      fs: 0,
      iv_load_policy: 3,
      loop: 1,
      modestbranding: 1,
      playlist: this.videoId,
      playsinline: 1,
      rel: 0
    };
    if (isHttp) playerVars.origin = window.location.origin;

    this.player = new window.YT.Player("ytNasyidPlayer", {
      width: "220",
      height: "220",
      videoId: this.videoId,
      playerVars,
      events: {
        onReady: () => {
          this.isReady = true;
          if (this.wantsPlay && !this.isMuted) {
            this._playWithFade();
          }
        },
        onStateChange: (e) => {
          if (e.data === window.YT.PlayerState.ENDED && !this.isMuted) {
            this.player.seekTo(0, true);
            this.player.playVideo();
          }
        },
        onError: () => {
          this.hasError = true;
          this.isMuted = true;
          const fab = document.getElementById("audioToggle");
          if (fab) {
            fab.classList.add("is-muted");
            fab.classList.remove("is-playing");
          }
        }
      }
    });
  }

  _fadeVolumeTo(targetVol, durationMs = 1200) {
    if (!this.player || typeof this.player.setVolume !== "function") return;
    if (this.fadeTimer) window.clearInterval(this.fadeTimer);
    const steps = 16;
    const stepMs = Math.max(30, Math.floor(durationMs / steps));
    let current = 0;
    try { current = Number(this.player.getVolume()) || 0; } catch {}
    const delta = (targetVol - current) / steps;
    let count = 0;
    this.fadeTimer = window.setInterval(() => {
      count += 1;
      current += delta;
      try {
        this.player.setVolume(Math.max(0, Math.min(100, Math.round(current))));
      } catch {}
      if (count >= steps) {
        window.clearInterval(this.fadeTimer);
        this.fadeTimer = null;
      }
    }, stepMs);
  }

  _playWithFade() {
    if (!this.player || !this.isReady) return;
    try {
      this.player.unMute();
      this.player.setVolume(0);
      this.player.playVideo();
      this._fadeVolumeTo(80, 1400);
    } catch {}
  }

  async start() {
    this.wantsPlay = true;
    this.isMuted = false;
    if (this.isReady && this.player) {
      this._playWithFade();
    }
  }

  toggleMute() {
    if (this.hasError) {
      showToast("Nasyid YouTube tidak dapat diputar (periksa koneksi / izin embed)");
      return true;
    }
    this.isMuted = !this.isMuted;
    if (this.isReady && this.player) {
      try {
        if (this.isMuted) {
          this.player.pauseVideo();
          this.player.mute();
        } else {
          this.wantsPlay = true;
          this._playWithFade();
        }
      } catch {}
    }
    return this.isMuted;
  }
}

const nasyidAudio = new YoutubeNasyidPlayer(WEDDING_CONFIG.nasyidYoutubeId);

/* PAGE-BY-PAGE CONTROLLER (8 TAHAP POTRET DINAMIS + GULIR OTOMATIS PERLAHAN) */
const STORY_STEPS = [
  { pageId: "page-salam",    stage: null,       camera: "salam",    label: "Salam",    durationMs: 8500 },
  { pageId: "page-mempelai", stage: "ikhwan",   camera: "ikhwan",   label: "Ikhwan",   durationMs: 6800 },
  { pageId: "page-mempelai", stage: "akhwat",   camera: "akhwat",   label: "Akhwat",   durationMs: 6800 },
  { pageId: "page-mempelai", stage: "together", camera: "together", label: "Bersama",  durationMs: 7500 },
  { pageId: "page-acara",    stage: null,       camera: "other",    label: "Acara",    durationMs: 8500 },
  { pageId: "page-rsvp",     stage: null,       camera: "other",    label: "RSVP",     durationMs: 8500 },
  { pageId: "page-hadiah",   stage: null,       camera: "other",    label: "Hadiah",   durationMs: 7500 },
  { pageId: "page-penutup",  stage: null,       camera: "other",    label: "Penutup",  durationMs: 0 }
];

let currentStep = 0;
let autoPlayTimer = null;
let isAutoPlaying = false;
let isScrollLocked = false;
let scrollUnlockTimer = null;
let leaveCleanupTimer = null;
let animFrameId = null;
let triggerParticleBurst = () => {};

function stopAutoPlay(silent = false) {
  if (autoPlayTimer) {
    window.clearTimeout(autoPlayTimer);
    autoPlayTimer = null;
  }
  if (!isAutoPlaying) return;
  isAutoPlaying = false;
  const btn = document.getElementById("btnAutoPlay");
  if (btn) { btn.classList.remove("is-active"); btn.setAttribute("aria-pressed", "false"); }
  if (!silent) showToast("Mode putar otomatis dijeda");
}

function scheduleNextAutoStep() {
  if (!isAutoPlaying) return;
  if (autoPlayTimer) window.clearTimeout(autoPlayTimer);
  const stepCfg = STORY_STEPS[currentStep];
  if (!stepCfg || currentStep >= STORY_STEPS.length - 1 || !stepCfg.durationMs) {
    stopAutoPlay(true);
    return;
  }
  autoPlayTimer = window.setTimeout(() => {
    if (!isAutoPlaying) return;
    if (currentStep < STORY_STEPS.length - 1) {
      goToStep(currentStep + 1, true);
      scheduleNextAutoStep();
    } else {
      stopAutoPlay(true);
    }
  }, stepCfg.durationMs);
}

function startAutoPlay(silent = false) {
  if (currentStep >= STORY_STEPS.length - 1) goToStep(0, true);
  isAutoPlaying = true;
  const btn = document.getElementById("btnAutoPlay");
  if (btn) { btn.classList.add("is-active"); btn.setAttribute("aria-pressed", "true"); }
  if (!silent) showToast("Mode gulir otomatis perlahan aktif");
  scheduleNextAutoStep();
}

function toggleAutoPlay() {
  if (isAutoPlaying) stopAutoPlay(false);
  else startAutoPlay(false);
}

function goToStep(index, fromAuto = false) {
  if (!fromAuto && isAutoPlaying) stopAutoPlay(true);
  const clamped = Math.max(0, Math.min(STORY_STEPS.length - 1, index));
  const changed = clamped !== currentStep;
  const prevStep = STORY_STEPS[currentStep];
  const nextStep = STORY_STEPS[clamped];
  const dir = clamped >= currentStep ? "next" : "prev";
  currentStep = clamped;

  const deck = document.getElementById("pagesDeck");
  if (deck) deck.setAttribute("data-dir", dir);

  if (changed) {
    triggerParticleBurst();
    isScrollLocked = true;
    if (scrollUnlockTimer) window.clearTimeout(scrollUnlockTimer);
    scrollUnlockTimer = window.setTimeout(() => { isScrollLocked = false; }, 520);
  }

  const isSamePage = prevStep && prevStep.pageId === nextStep.pageId;
  let enteringSlide = null;

  document.querySelectorAll(".page-slide").forEach((slide) => {
    const isTarget = slide.id === nextStep.pageId;
    slide.classList.remove("is-leaving-next", "is-leaving-prev", "is-entering");

    if (isTarget) {
      if (!slide.classList.contains("is-active")) {
        if (slide.scrollTop !== 0) slide.scrollTop = 0;
        slide.classList.add("is-active");
        if (changed && !isSamePage) enteringSlide = slide;
      } else {
        slide.classList.add("is-active");
      }
    } else if (slide.classList.contains("is-active")) {
      slide.classList.remove("is-active");
      slide.classList.add(dir === "next" ? "is-leaving-next" : "is-leaving-prev");
    }
  });

  if (leaveCleanupTimer) window.clearTimeout(leaveCleanupTimer);
  leaveCleanupTimer = window.setTimeout(() => {
    document.querySelectorAll(".page-slide.is-leaving-next, .page-slide.is-leaving-prev").forEach((s) => {
      s.classList.remove("is-leaving-next", "is-leaving-prev");
    });
  }, 540);

  const mempelaiPage = document.getElementById("page-mempelai");
  let activeMempelaiPanel = null;
  if (nextStep.stage && mempelaiPage) {
    mempelaiPage.setAttribute("data-stage", nextStep.stage);
    mempelaiPage.querySelectorAll(".mempelai-stage-panel").forEach((panel) => {
      panel.classList.remove("is-3d-zooming");
    });
    activeMempelaiPanel = mempelaiPage.querySelector(`.stage-${nextStep.stage}`);
  }

  // Jalankan class animasi masuk dalam 1 rAF tanpa memaksa synchronous layout reflow (offsetWidth)
  // Untuk halaman Mempelai, biarkan 3D dolly-zoom tampil fokus tanpa bentrok dengan slideGlideIn
  if (enteringSlide || activeMempelaiPanel) {
    if (animFrameId) window.cancelAnimationFrame(animFrameId);
    animFrameId = window.requestAnimationFrame(() => {
      if (enteringSlide && !activeMempelaiPanel) enteringSlide.classList.add("is-entering");
      if (activeMempelaiPanel) activeMempelaiPanel.classList.add("is-3d-zooming");
      animFrameId = null;
    });
  }

  // Update arah kamera pelaminan hanya jika berubah
  if (document.body.getAttribute("data-camera") !== nextStep.camera) {
    document.body.setAttribute("data-camera", nextStep.camera);
  }

  document.querySelectorAll("[data-mempelai-step]").forEach((btn) => {
    btn.classList.toggle("is-current", Number(btn.getAttribute("data-mempelai-step")) === currentStep);
  });

  const fill = document.getElementById("topProgressFill");
  const pill = document.getElementById("topStepPill");
  if (fill) fill.style.transform = `scaleX(${(currentStep + 1) / STORY_STEPS.length})`;
  if (pill) pill.textContent = `${currentStep + 1}/${STORY_STEPS.length} • ${nextStep.label}`;

  document.querySelectorAll(".nav-tab-btn").forEach((tab) => {
    tab.classList.toggle("is-active", tab.getAttribute("data-tab-page") === nextStep.pageId);
  });

  const btnPrev = document.getElementById("btnPrevStep");
  const btnNext = document.getElementById("btnNextStep");
  if (btnPrev) btnPrev.disabled = currentStep === 0;
  if (btnNext) btnNext.disabled = currentStep === STORY_STEPS.length - 1;
}

function initDeckNavigation() {
  document.querySelectorAll("[data-go-step]").forEach((btn) => {
    btn.addEventListener("click", () => goToStep(Number(btn.getAttribute("data-go-step"))));
  });
  document.querySelectorAll("[data-mempelai-step]").forEach((btn) => {
    btn.addEventListener("click", () => goToStep(Number(btn.getAttribute("data-mempelai-step"))));
  });

  document.getElementById("btnPrevStep").addEventListener("click", () => goToStep(currentStep - 1));
  document.getElementById("btnNextStep").addEventListener("click", () => goToStep(currentStep + 1));
  const btnAuto = document.getElementById("btnAutoPlay");
  if (btnAuto) btnAuto.addEventListener("click", toggleAutoPlay);

  document.addEventListener("keydown", (e) => {
    if (!document.body.classList.contains("invitation-ready")) return;
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "PageDown") {
      e.preventDefault();
      goToStep(currentStep + 1);
    }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp") {
      e.preventDefault();
      goToStep(currentStep - 1);
    }
  });

  const deck = document.getElementById("pagesDeck");

  // Helper cek apakah elemen scroll internal masih bisa digulir sebelum pindah halaman
  const canInnerScroll = (target, deltaY) => {
    const wishesList = target && target.closest ? target.closest(".wishes-list") : null;
    if (wishesList && wishesList.scrollHeight > wishesList.clientHeight + 4) {
      if (deltaY > 0 && wishesList.scrollTop + wishesList.clientHeight < wishesList.scrollHeight - 4) return true;
      if (deltaY < 0 && wishesList.scrollTop > 4) return true;
    }
    const activeSlide = deck.querySelector(".page-slide.is-active");
    if (activeSlide && activeSlide.scrollHeight > activeSlide.clientHeight + 6) {
      if (deltaY > 0 && activeSlide.scrollTop + activeSlide.clientHeight < activeSlide.scrollHeight - 6) return true;
      if (deltaY < 0 && activeSlide.scrollTop > 6) return true;
    }
    return false;
  };

  // Navigasi halus via Mouse Wheel / Trackpad Scroll
  let wheelAccum = 0;
  let wheelResetTimer = null;
  deck.addEventListener("wheel", (e) => {
    if (!document.body.classList.contains("invitation-ready")) return;
    if (Math.abs(e.deltaY) < 4) return;
    if (canInnerScroll(e.target, e.deltaY)) return;

    e.preventDefault();
    if (isScrollLocked) return;

    wheelAccum += e.deltaY;
    if (wheelResetTimer) window.clearTimeout(wheelResetTimer);
    wheelResetTimer = window.setTimeout(() => { wheelAccum = 0; }, 180);

    if (wheelAccum >= 28) {
      wheelAccum = 0;
      if (currentStep < STORY_STEPS.length - 1) goToStep(currentStep + 1);
    } else if (wheelAccum <= -28) {
      wheelAccum = 0;
      if (currentStep > 0) goToStep(currentStep - 1);
    }
  }, { passive: false });

  // Navigasi halus via Geser Vertikal (Scroll ke Atas/Bawah) & Horizontal di HP
  let touchStartX = 0, touchStartY = 0, touchStartScrollTop = 0, touchTarget = null;
  deck.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1) return;
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    touchTarget = e.target;
    const activeSlide = deck.querySelector(".page-slide.is-active");
    touchStartScrollTop = activeSlide ? activeSlide.scrollTop : 0;
  }, { passive: true });

  deck.addEventListener("touchend", (e) => {
    if (e.changedTouches.length !== 1 || isScrollLocked) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;

    // Geser horizontal (kiri / kanan)
    if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.35) {
      goToStep(dx < 0 ? currentStep + 1 : currentStep - 1);
      return;
    }

    // Geser vertikal (scroll atas -> halaman selanjutnya, scroll bawah -> halaman sebelumnya)
    if (Math.abs(dy) > 42 && Math.abs(dy) > Math.abs(dx) * 1.15) {
      const goingNext = dy < 0;
      const activeSlide = deck.querySelector(".page-slide.is-active");
      const slideScrolled = activeSlide ? Math.abs(activeSlide.scrollTop - touchStartScrollTop) > 10 : false;

      if (slideScrolled || canInnerScroll(touchTarget, goingNext ? 1 : -1)) {
        if (isAutoPlaying) stopAutoPlay(true);
        return;
      }

      if (goingNext && currentStep < STORY_STEPS.length - 1) {
        goToStep(currentStep + 1);
      } else if (!goingNext && currentStep > 0) {
        goToStep(currentStep - 1);
      }
    }
  }, { passive: true });

  // Jeda otomatis jika tamu sedang mengisi form RSVP atau membuka modal kalender
  document.addEventListener("focusin", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    if ((tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") && isAutoPlaying) {
      stopAutoPlay(true);
    }
  });

  goToStep(0);
}

function bindConfigData() {
  document.querySelectorAll("[data-bind]").forEach((el) => {
    const key = el.getAttribute("data-bind");
    if (WEDDING_CONFIG[key]) el.textContent = WEDDING_CONFIG[key];
  });
  const mapsBtn = document.getElementById("btnGoogleMaps");
  if (mapsBtn) mapsBtn.href = WEDDING_CONFIG.googleMapsUrl;

  const bankContainer = document.getElementById("bankCardsContainer");
  if (bankContainer) {
    bankContainer.innerHTML = "";
    WEDDING_CONFIG.bankAccounts.forEach((acc) => {
      const formatted = acc.number.replace(/(\d{4})(?=\d)/g, "$1 ");
      const card = document.createElement("div");
      card.className = "bank-card tilt-card";
      card.innerHTML = `
        <div class="bank-card-top">
          <span class="bank-name"></span>
          <span class="card-chip" aria-hidden="true"></span>
        </div>
        <div class="bank-number"></div>
        <div class="bank-holder"></div>
        <button type="button" class="btn btn-outline-gold btn-copy-bank">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="9" y="9" width="13" height="13" rx="2"/>
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
          </svg>
          <span>Salin Nomor Rekening</span>
        </button>
      `;
      card.querySelector(".bank-name").textContent = acc.bank;
      card.querySelector(".bank-number").textContent = formatted;
      card.querySelector(".bank-holder").textContent = acc.holder;
      card.querySelector(".btn-copy-bank").addEventListener("click", () => {
        copyToClipboard(acc.number, `Nomor rekening ${acc.bank} berhasil disalin`);
      });
      bankContainer.appendChild(card);
    });
  }
}

function initGuestFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const rawName = params.get("to") || params.get("kepada");
  const cleanName = rawName ? rawName.trim().slice(0, 70) : "";
  if (cleanName) {
    const coverGuestEl = document.getElementById("coverGuestName");
    const rsvpNameInput = document.getElementById("rsvpName");
    if (coverGuestEl) coverGuestEl.textContent = cleanName;
    if (rsvpNameInput) rsvpNameInput.value = cleanName;
  }
}

function initImageFallbacks() {
  document.querySelectorAll(".character-img").forEach((img) => {
    const fallbackId = img.getAttribute("data-fallback-id");
    const fallbackSvg = fallbackId ? document.getElementById(fallbackId) : null;
    const showImg = () => {
      img.classList.add("is-loaded");
      if (fallbackSvg) fallbackSvg.classList.add("is-hidden");
      if (typeof img.decode === "function") img.decode().catch(() => {});
    };
    const showSvg = () => { img.classList.remove("is-loaded"); if (fallbackSvg) fallbackSvg.classList.remove("is-hidden"); };
    img.addEventListener("load", () => (img.naturalWidth > 0 ? showImg() : showSvg()));
    img.addEventListener("error", showSvg);
    if (img.complete) (img.naturalWidth > 0 ? showImg() : showSvg());
  });
}

/* ANIMASI GERBANG PINTU 3D TERBUKA DI ATAS AWAN */
function initCoverAndAudio() {
  const cover = document.getElementById("coverOverlay");
  const btnOpen = document.getElementById("btnOpenInvitation");
  const audioFab = document.getElementById("audioToggle");
  let opened = false;

  const openGate = () => {
    if (opened) return;
    opened = true;
    nasyidAudio.start().catch(() => {});
    triggerParticleBurst();
    cover.classList.add("is-opening");
    document.body.classList.add("invitation-ready");
    // Sembunyikan layer gerbang bersih tepat setelah pintu selesai terbuka (~1.55s) lalu mulai gulir otomatis perlahan
    window.setTimeout(() => {
      cover.classList.add("is-opened");
      startAutoPlay(true);
    }, 1550);
  };

  btnOpen.addEventListener("click", openGate);

  audioFab.addEventListener("click", () => {
    const muted = nasyidAudio.toggleMute();
    audioFab.classList.toggle("is-muted", muted);
    audioFab.classList.toggle("is-playing", !muted);
    showToast(muted ? "Nasyid dijeda" : "Nasyid diputar");
  });

  // Muat YouTube IFrame API sejak awal agar siap diputar segera saat tombol diklik
  nasyidAudio.init();
}

function initCountdown() {
  const targetMs = new Date(WEDDING_CONFIG.eventIsoStart).getTime();
  const elD = document.getElementById("cdDays");
  const elH = document.getElementById("cdHours");
  const elM = document.getElementById("cdMinutes");
  const elS = document.getElementById("cdSeconds");
  const pad = (n) => String(Math.max(0, n)).padStart(2, "0");

  const updateDigit = (el, val) => {
    const nextStr = pad(val);
    if (el.textContent !== nextStr) {
      el.textContent = nextStr;
      el.classList.remove("is-tick");
      void el.offsetWidth;
      el.classList.add("is-tick");
    }
  };

  const statusBadge = document.getElementById("countdownStatus");
  let cdTimer = null;
  const update = () => {
    const diff = targetMs - Date.now();
    if (diff <= 0) {
      elD.textContent = elH.textContent = elM.textContent = elS.textContent = "00";
      if (statusBadge) statusBadge.classList.add("is-shown");
      if (cdTimer) { window.clearInterval(cdTimer); cdTimer = null; }
      return;
    }
    if (statusBadge) statusBadge.classList.remove("is-shown");
    updateDigit(elD, Math.floor(diff / 86400000));
    updateDigit(elH, Math.floor((diff / 3600000) % 24));
    updateDigit(elM, Math.floor((diff / 60000) % 60));
    updateDigit(elS, Math.floor((diff / 1000) % 60));
  };
  update();
  if (targetMs > Date.now()) {
    cdTimer = window.setInterval(update, 1000);
  }
}

function initCalendarModal() {
  const modal = document.getElementById("calendarModal");
  const btnOpen = document.getElementById("btnSaveCalendar");
  const btnClose = document.getElementById("btnCloseCalModal");
  const btnGoogle = document.getElementById("btnGoogleCal");
  const btnIcs = document.getElementById("btnDownloadIcs");

  const toUtcCalStr = (iso) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const title = `Pernikahan ${WEDDING_CONFIG.coupleShort}`;
  const location = `${WEDDING_CONFIG.akadVenue}, ${WEDDING_CONFIG.akadAddress}`;
  const details = `Undangan Walimatul 'Ursy ${WEDDING_CONFIG.groomFullName} & ${WEDDING_CONFIG.brideFullName}. Akad: ${WEDDING_CONFIG.akadTime}, Resepsi: ${WEDDING_CONFIG.resepsiTime}.`;
  const startUtc = toUtcCalStr(WEDDING_CONFIG.eventIsoStart);
  const endUtc = toUtcCalStr(WEDDING_CONFIG.eventIsoEnd);

  btnGoogle.href =
    "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    `&text=${encodeURIComponent(title)}&dates=${startUtc}/${endUtc}` +
    `&details=${encodeURIComponent(details)}&location=${encodeURIComponent(location)}`;

  btnIcs.addEventListener("click", () => {
    const icsContent = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Undangan Pernikahan Islami//ID",
      "BEGIN:VEVENT", `DTSTART:${startUtc}`, `DTEND:${endUtc}`,
      `SUMMARY:${title}`, `DESCRIPTION:${details}`, `LOCATION:${location}`,
      "END:VEVENT", "END:VCALENDAR"
    ].join("\r\n");
    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url; link.download = "undangan-pernikahan.ics";
    document.body.appendChild(link); link.click(); link.remove();
    URL.revokeObjectURL(url);
    modal.classList.remove("is-open");
    showToast("File kalender (.ics) berhasil diunduh");
  });

  btnOpen.addEventListener("click", () => modal.classList.add("is-open"));
  btnClose.addEventListener("click", () => modal.classList.remove("is-open"));
  modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.remove("is-open"); });
}

function initRsvp() {
  const form = document.getElementById("rsvpForm");
  const nameInput = document.getElementById("rsvpName");
  const statusInput = document.getElementById("rsvpStatus");
  const countInput = document.getElementById("rsvpCount");
  const msgInput = document.getElementById("rsvpMessage");
  const listEl = document.getElementById("wishesList");
  const statTotal = document.getElementById("statTotalWishes");
  const statAttending = document.getElementById("statAttending");
  const statGuests = document.getElementById("statGuests");

  const defaultSeed = [
    { id: "seed-1", name: "Ahmad & Keluarga", status: "Hadir", guests: 2, message: "Barakallahu lakuma wa baraka 'alaikuma wa jama'a bainakuma fi khair. Semoga menjadi keluarga sakinah, mawaddah, warahmah.", createdAt: "Baru saja" },
    { id: "seed-2", name: "Aisyah Rahmah", status: "InsyaAllah Hadir", guests: 1, message: "MasyaAllah tabarakallah, selamat menempuh hidup baru Muhammad Akmal & Fatimatuzzahro'. Semoga Allah senantiasa melimpahkan keberkahan.", createdAt: "Hari ini" }
  ];

  const loadWishes = () => {
    try {
      const raw = localStorage.getItem(WEDDING_CONFIG.storageKey);
      if (!raw) { localStorage.setItem(WEDDING_CONFIG.storageKey, JSON.stringify(defaultSeed)); return defaultSeed; }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : defaultSeed;
    } catch { return defaultSeed; }
  };

  const saveWishes = (items) => { try { localStorage.setItem(WEDDING_CONFIG.storageKey, JSON.stringify(items)); } catch {} };

  const renderWishes = () => {
    const items = loadWishes();
    listEl.innerHTML = "";
    let attendingCount = 0, guestSum = 0;

    items.forEach((item) => {
      if (item.status === "Hadir" || item.status === "InsyaAllah Hadir") {
        attendingCount += 1;
        guestSum += Number(item.guests) || 1;
      }
      const card = document.createElement("div"); card.className = "wish-item";
      const header = document.createElement("div"); header.className = "wish-header";
      const author = document.createElement("span"); author.className = "wish-author"; author.textContent = item.name;
      const badge = document.createElement("span");
      badge.className = "wish-badge " + (item.status === "Hadir" ? "wish-badge--hadir" : item.status === "InsyaAllah Hadir" ? "wish-badge--insyaallah" : "wish-badge--tidak");
      badge.textContent = item.status === "Berhalangan" ? item.status : `${item.status} • ${item.guests} org`;
      header.appendChild(author); header.appendChild(badge);
      const msg = document.createElement("p"); msg.className = "wish-message"; msg.textContent = item.message;
      const meta = document.createElement("div"); meta.className = "wish-meta"; meta.textContent = item.createdAt || "";
      card.appendChild(header); card.appendChild(msg); card.appendChild(meta);
      listEl.appendChild(card);
    });

    statTotal.textContent = items.length;
    statAttending.textContent = attendingCount;
    statGuests.textContent = guestSum;
  };

  statusInput.addEventListener("change", () => {
    const isAbsent = statusInput.value === "Berhalangan";
    countInput.disabled = isAbsent;
    countInput.style.opacity = isAbsent ? "0.45" : "1";
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    const message = msgInput.value.trim();
    const status = statusInput.value;
    const guests = status === "Berhalangan" ? 0 : Number(countInput.value) || 1;
    if (!name || !message) { showToast("Mohon lengkapi nama dan ucapan doa terlebih dahulu"); return; }
    const nowLabel = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
    const items = loadWishes();
    items.unshift({ id: "w-" + Date.now(), name, status, guests, message, createdAt: nowLabel });
    saveWishes(items); renderWishes();
    msgInput.value = "";
    showToast("Jazakumullahu khairan, ucapan Anda telah tersimpan");
  });

  renderWishes();
}

let toastTimer = null;
function showToast(message) {
  const el = document.getElementById("toast");
  if (!el) return;
  el.textContent = message;
  el.classList.add("is-shown");
  if (toastTimer) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.classList.remove("is-shown"), 2800);
}

async function copyToClipboard(text, successMsg) {
  try {
    if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
    else {
      const ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
    }
    showToast(successMsg || "Berhasil disalin");
  } catch { showToast("Gagal menyalin otomatis, silakan salin manual"); }
}

function initDynamicMotion() {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;

  const isFinePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const prismFacet = document.querySelector(".prism-facet");
  let targetX = 0, targetY = 0, curX = 0, curY = 0, parallaxDirty = false;

  // Parallax & tilt hanya untuk desktop mouse (0 beban di layar sentuh HP)
  if (isFinePointer) {
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      targetX = ((e.clientX / window.innerWidth) - 0.5) * 14;
      targetY = ((e.clientY / window.innerHeight) - 0.5) * 10;
      parallaxDirty = true;
    }, { passive: true });

    document.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const card = e.target.closest(".tilt-card");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      const rx = ((e.clientY - rect.top) / rect.height - 0.5) * -4.5;
      const ry = ((e.clientX - rect.left) / rect.width - 0.5) * 4.5;
      card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-2px)`;
    }, { passive: true });

    document.addEventListener("pointerout", (e) => {
      const card = e.target.closest(".tilt-card");
      if (card && !card.contains(e.relatedTarget)) card.style.transform = "";
    }, { passive: true });
  }

  const canvas = document.getElementById("ambientCanvas");
  const viewport = document.querySelector(".portrait-viewport");
  if (!canvas || !viewport) return;
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

  const resize = () => {
    const r = viewport.getBoundingClientRect();
    w = r.width; h = r.height;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize, { passive: true });
  if (window.visualViewport) window.visualViewport.addEventListener("resize", resize, { passive: true });

  const particles = Array.from({ length: 18 }, () => ({
    x: Math.random() * (w || 390),
    y: Math.random() * (h || 780),
    r: 1 + Math.random() * 1.9,
    vy: -0.18 - Math.random() * 0.28,
    vx: (Math.random() - 0.5) * 0.18,
    phase: Math.random() * Math.PI * 2,
    sparkle: Math.random() > 0.7
  }));

  let burstEnergy = 0;
  triggerParticleBurst = () => { burstEnergy = 1.25; };

  let lastFrameTime = 0;
  const frame = (now) => {
    window.requestAnimationFrame(frame);
    if (document.hidden) return;
    // Batasi kanvas debu ke ~30fps ringan agar GPU 100% fokus untuk transisi halaman 60fps
    if (now - lastFrameTime < 32) return;
    lastFrameTime = now;

    // Update prism-facet HANYA saat mouse bergerak di desktop (tidak pernah menyentuh :root!)
    if (parallaxDirty && prismFacet) {
      curX += (targetX - curX) * 0.12;
      curY += (targetY - curY) * 0.12;
      prismFacet.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
      if (Math.abs(targetX - curX) < 0.08 && Math.abs(targetY - curY) < 0.08) {
        parallaxDirty = false;
      }
    }

    burstEnergy *= 0.9;
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.phase += 0.04;
      p.y += p.vy * (1 + burstEnergy * 1.2);
      p.x += p.vx + Math.sin(p.phase) * 0.18;

      if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
      if (p.x < -10) p.x = w + 10;
      if (p.x > w + 10) p.x = -10;

      const alpha = 0.22 + (Math.sin(p.phase) + 1) * 0.22;
      if (p.sparkle) {
        const s = p.r * 2.1;
        const inner = s * 0.26;
        ctx.fillStyle = (i % 2 === 0)
          ? `rgba(248, 228, 168, ${alpha.toFixed(2)})`
          : `rgba(196, 228, 255, ${(alpha * 0.85).toFixed(2)})`;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - s);
        ctx.lineTo(p.x + inner, p.y - inner);
        ctx.lineTo(p.x + s, p.y);
        ctx.lineTo(p.x + inner, p.y + inner);
        ctx.lineTo(p.x, p.y + s);
        ctx.lineTo(p.x - inner, p.y + inner);
        ctx.lineTo(p.x - s, p.y);
        ctx.lineTo(p.x - inner, p.y - inner);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = (i % 3 === 0)
          ? `rgba(192, 224, 255, ${(alpha * 0.72).toFixed(2)})`
          : `rgba(229, 198, 120, ${alpha.toFixed(2)})`;
        ctx.fill();
      }
    }
  };
  window.requestAnimationFrame(frame);
}

/* SINKRONISASI TINGGI VIEWPORT HP DINAMIS (ANDROID/IOS/WHATSAPP WEBVIEW) */
function initDynamicViewport() {
  const syncViewportHeight = () => {
    const h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    if (h > 0) {
      document.documentElement.style.setProperty("--app-height", `${Math.round(h)}px`);
    }
  };
  syncViewportHeight();
  window.addEventListener("resize", syncViewportHeight, { passive: true });
  window.addEventListener("orientationchange", () => {
    window.setTimeout(syncViewportHeight, 120);
  }, { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", syncViewportHeight, { passive: true });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initDynamicViewport();
  bindConfigData();
  initGuestFromUrl();
  initImageFallbacks();
  initCoverAndAudio();
  initDeckNavigation();
  initCountdown();
  initCalendarModal();
  initRsvp();
  initDynamicMotion();
});
