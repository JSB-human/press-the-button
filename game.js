// Core game engine for 50-stage "버튼을 눌러보세요" (with stars, streaks, achievements, persistence & juice)
(function () {
  const appShell = document.getElementById("app-shell");
  const chapterBadge = document.getElementById("chapter-badge");
  const arena = document.getElementById("arena");
  const hudStage = document.getElementById("hud-stage");
  const hudStars = document.getElementById("hud-stars");
  const hudTimer = document.getElementById("hud-timer");
  const hudTrolls = document.getElementById("hud-trolls");
  const stageTitle = document.getElementById("stage-title");
  const stageSubtitle = document.getElementById("stage-subtitle");
  const dialogueText = document.getElementById("dialogue-text");
  const dialogueAvatar = document.getElementById("dialogue-avatar");
  const avatarMood = document.getElementById("avatar-mood");
  const streakPill = document.getElementById("streak-pill");
  const footerNote = document.getElementById("footer-note");
  const brandGroup = document.querySelector(".brand-group");
  const chapterTabs = document.getElementById("chapter-tabs");
  const stageDots = document.getElementById("stage-dots");
  const btnHint = document.getElementById("btn-hint");
  const btnPrev = document.getElementById("btn-prev");
  const btnNext = document.getElementById("btn-next");
  const btnRestart = document.getElementById("btn-restart");
  const btnSound = document.getElementById("btn-sound");
  const btnStageMap = document.getElementById("btn-stage-map");
  const btnAchievements = document.getElementById("btn-achievements");
  const mapModal = document.getElementById("map-modal");
  const mapGrid = document.getElementById("map-grid");
  const btnMapClose = document.getElementById("btn-map-close");
  const achModal = document.getElementById("ach-modal");
  const achGrid = document.getElementById("ach-grid");
  const btnAchClose = document.getElementById("btn-ach-close");
  const toastStack = document.getElementById("toast-stack");
  const iconSoundOn = document.getElementById("icon-sound-on");
  const iconSoundOff = document.getElementById("icon-sound-off");

  const STORAGE_KEY = "press_the_button_50_v1";
  const STAGES = [
    ...(window.STAGES_CH1 || []),
    ...(window.STAGES_CH2 || []),
    ...(window.STAGES_CH3 || []),
    ...(window.STAGES_CH4 || []),
    ...(window.STAGES_CH5 || []),
  ];
  const TOTAL_STAGES = STAGES.length;
  const CHAPTER_NAMES = ["1장", "2장", "3장", "4장", "5장"];
  const CHAPTER_TITLES = [
    "제1실험실 · 입문 억까",
    "제2실험실 · 물리 & 감각 교란",
    "제3실험실 · 메타 & UI 배신",
    "제4실험실 · 두뇌 & 타이밍",
    "제5실험실 · 최후의 발악",
  ];

  const ACHIEVEMENTS = [
    { id: "first_clear", name: "첫 반항 제압", desc: "1단계 버튼의 훼이크를 뚫고 클리어" },
    { id: "trolled_5", name: "속는 게 취미", desc: "버튼의 함정에 5번 이상 당하기" },
    { id: "trolled_20", name: "인내심 테스트 합격", desc: "함정에 20번 당하고도 안 나가기" },
    { id: "hint_victim", name: "실험 노트", desc: "힌트를 처음 펼쳐 보기" },
    { id: "streak_3", name: "무실수 장인", desc: "3개 스테이지 연속으로 안 당하고 클리어" },
    { id: "ch1_clear", name: "1장 정복자", desc: "10단계 1장 보스 격파" },
    { id: "capitalism", name: "자본주의 파괴자", desc: "21단계 100만원 가격표를 깎아 결제" },
    { id: "stars_30", name: "별 사냥꾼", desc: "총 별 30개 이상 수집" },
    { id: "out_of_bounds", name: "화면 밖의 눈", desc: "46단계 대사창에 숨은 버튼 발견" },
    { id: "all_50", name: "전설의 UI 지배자", desc: "50개 단계 모두 클리어" },
  ];

  const state = {
    stageIndex: 0,
    starsByStage: {}, // { stageIdx: 1|2|3 }
    unlockedAch: new Set(),
    trolls: 0,
    stageTrolls: 0,
    stageStartedAt: performance.now(),
    cleanStreak: 0,
    startedAt: null,
    elapsedMs: 0,
    timerRaf: null,
    running: false,
    cleanups: [],
    best: {},

    advancing: false,
  };

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        if (Number.isInteger(parsed.stageIndex)) state.stageIndex = parsed.stageIndex;
        state.best = parsed.best || {};
        if (parsed.starsByStage) state.starsByStage = parsed.starsByStage;
        if (Array.isArray(parsed.unlockedAch)) state.unlockedAch = new Set(parsed.unlockedAch);
      }
    } catch (_) {}
  }

  function persistSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        stageIndex: state.stageIndex, best: state.best,
        starsByStage: state.starsByStage,
        unlockedAch: [...state.unlockedAch],
      }));
    } catch (_) {}
  }

  function getTotalStars() {
    return Object.values(state.starsByStage).reduce((sum, n) => sum + n, 0);
  }

  function syncStarHud() {
    hudStars.textContent = `${getTotalStars()}`;
    if (getTotalStars() >= 30) unlockAchievement("stars_30");
  }

  function unlockAchievement(id) {
    if (state.unlockedAch.has(id)) return;
    const def = ACHIEVEMENTS.find((a) => a.id === id);
    if (!def) return;
    state.unlockedAch.add(id);
    persistSave();
    Sound.achievement();

    const toast = document.createElement("div");
    toast.className = "ach-toast";
    toast.innerHTML = `<span class="ach-toast-kicker">업적 달성</span><span class="ach-toast-name">${def.name}</span><span class="ach-toast-desc">${def.desc}</span>`;
    toastStack.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transition = "opacity 0.25s ease";
      setTimeout(() => toast.remove(), 260);
    }, 1800);
  }

  function addCleanup(fn) { state.cleanups.push(fn); }

  function runCleanups() {
    while (state.cleanups.length) {
      const fn = state.cleanups.pop();
      try { fn(); } catch (_) {}
    }
    arena.classList.remove("is-flipped", "is-shaking", "is-tilted", "is-no-cursor", "is-touch-drag");
    dialogueAvatar.classList.remove("is-hidden-target");
    footerNote.textContent = "규칙은 단 하나: 진짜 버튼을 클릭하세요.";
    closeHint();
  }

  function formatTime(ms) {
    const totalTenths = Math.floor(ms / 100);
    const tenths = totalTenths % 10;
    const totalSecs = Math.floor(totalTenths / 10);
    const secs = totalSecs % 60;
    const mins = Math.floor(totalSecs / 60);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${tenths}`;
  }

  const potential = document.getElementById("potential");
  function starsFor(seconds) {
    if (!state.stageTrolls && seconds < 18) return 3;
    return state.stageTrolls <= 1 && seconds < 32 ? 2 : 1;
  }

  function updateAttempt(ms) {
    const time = formatTime(ms);
    if (hudTimer.textContent !== time) hudTimer.textContent = time;
    const stars = starsFor(ms / 1000);
    const rating = "★".repeat(stars) + "☆".repeat(3 - stars);
    if (potential.textContent !== rating) potential.textContent = rating;
  }

  function startTimerIfNeeded() {
    if (state.running || state.advancing) return;
    state.running = true;
    state.startedAt = performance.now() - state.elapsedMs;
    const tick = (now) => {
      if (!state.running) return;
      state.elapsedMs = now - state.startedAt;
      updateAttempt(Math.max(0, now - state.stageStartedAt));
      state.timerRaf = requestAnimationFrame(tick);
    };
    state.timerRaf = requestAnimationFrame(tick);
  }

  function stopTimer() {
    state.running = false;
    if (state.timerRaf) { cancelAnimationFrame(state.timerRaf); state.timerRaf = null; }
  }

  function updateStreakUI() {
    if (state.cleanStreak >= 2) {
      streakPill.textContent = `무실수 ${state.cleanStreak}연속`;
      streakPill.classList.remove("is-hidden");
    } else {
      streakPill.classList.add("is-hidden");
    }
  }

  function addTroll(msg, x, y) {
    state.trolls += 1;
    state.stageTrolls += 1;
    state.cleanStreak = 0;
    updateStreakUI();
    hudTrolls.textContent = String(state.stageTrolls);
    if (state.trolls >= 5) unlockAchievement("trolled_5");
    if (state.trolls >= 20) unlockAchievement("trolled_20");
    if (msg && typeof x === "number" && typeof y === "number") spawnFloat(msg, x, y);
  }

  function setDialogue(text, mood = "normal") {
    dialogueText.textContent = text;
    avatarMood.classList.remove("is-smug", "is-defeated");
    if (mood === "smug") avatarMood.classList.add("is-smug");
    if (mood === "defeated") avatarMood.classList.add("is-defeated");
  }

  function shakeArena() {
    arena.classList.remove("is-shaking");
    void arena.offsetWidth;
    arena.classList.add("is-shaking");
  }

  function spawnFloat(text, x, y) {
    const el = document.createElement("div");
    el.className = "pop-float";
    el.textContent = text;
    el.style.setProperty("--fx", `${Math.round(x)}px`);
    el.style.setProperty("--fy", `${Math.round(y)}px`);
    arena.appendChild(el);
    setTimeout(() => el.remove(), 820);
  }

  function spawnSparks(x, y) {
    const colors = ["#dc3a2b", "#d98a1c", "#171614", "#22804d"];
    for (let i = 0; i < 14; i++) {
      const s = document.createElement("div");
      s.className = "spark-dot";
      s.style.backgroundColor = colors[i % colors.length];
      arena.appendChild(s);
      const angle = (Math.PI * 2 * i) / 14 + (Math.random() - 0.5) * 0.35;
      const spd = 70 + Math.random() * 110;
      const vx = Math.cos(angle) * spd, vy = Math.sin(angle) * spd;
      const t0 = performance.now();
      const step = (now) => {
        const age = (now - t0) / 420;
        if (age >= 1 || !s.isConnected) { s.remove(); return; }
        s.style.transform = `translate3d(${Math.round(x + vx * age)}px, ${Math.round(y + vy * age)}px, 0) scale(${(1 - age).toFixed(2)})`;
        s.style.opacity = String(1 - age);
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  }

  function spawnConfetti() {
    const colors = ["#dc3a2b", "#d98a1c", "#22804d", "#171614", "#f25546"];
    const rect = arena.getBoundingClientRect();
    const cx = rect.width / 2, cy = rect.height / 2;
    for (let i = 0; i < 48; i++) {
      const p = document.createElement("div");
      p.className = "confetti-piece";
      p.style.backgroundColor = colors[i % colors.length];
      arena.appendChild(p);
      const angle = (Math.PI * 2 * i) / 48 + (Math.random() - 0.5) * 0.4;
      const speed = 130 + Math.random() * 250;
      let vx = Math.cos(angle) * speed, vy = Math.sin(angle) * speed - 130;
      let x = cx, y = cy, rot = Math.random() * 360;
      const start = performance.now();
      const anim = (now) => {
        const age = now - start;
        if (age > 1150 || !p.isConnected) { p.remove(); return; }
        vy += 14; x += vx * 0.016; y += vy * 0.016; rot += 9;
        p.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rot}deg)`;
        p.style.opacity = String(Math.max(0, 1 - age / 1150));
        requestAnimationFrame(anim);
      };
      requestAnimationFrame(anim);
    }
  }

  function createCursorSvg(cls = "fake-cursor") {
    const el = document.createElement("div");
    el.className = cls;
    el.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="#fbf9f4" stroke-width="1.8"><path d="M4 2l15 10-6.5 1.5L15 21l-3 1.2-2.6-7.3L4 19V2z"/></svg>`;
    return el;
  }

  function clamp(val, min, max) { return Math.max(min, Math.min(max, val)); }

  // Living eyes follow the player's mouse globally!
  const pupils = avatarMood.querySelectorAll(".pupil");
  window.addEventListener("pointermove", (e) => {
    const r = dialogueAvatar.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const angle = Math.atan2(dy, dx);
    const px = Math.cos(angle) * 2.4;
    const py = Math.sin(angle) * 2.4;
    pupils.forEach((p) => { p.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`; });
  });

  function renderChapterNav() {
    const currentCh = Math.floor(state.stageIndex / 10);
    chapterTabs.innerHTML = "";
    CHAPTER_NAMES.forEach((label, chIdx) => {
      if (chIdx * 10 >= TOTAL_STAGES) return;
      const t = document.createElement("button");
      t.type = "button";
      t.className = "chapter-tab" + (chIdx === currentCh ? " is-active" : "");
      t.textContent = label;
      t.addEventListener("click", () => { Sound.click(); loadStage(chIdx * 10); });
      chapterTabs.appendChild(t);
    });

    stageDots.innerHTML = "";
    const start = currentCh * 10;
    const end = Math.min(TOTAL_STAGES, start + 10);
    for (let i = start; i < end; i++) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "stage-dot";
      dot.setAttribute("aria-label", `${i + 1}단계로 이동`);
      dot.textContent = i + 1;
      dot.title = `${i + 1}단계: ${STAGES[i].title}`;
      if (state.starsByStage[i]) dot.classList.add("is-done");
      if (i === state.stageIndex) dot.classList.add("is-current");
      dot.addEventListener("click", () => { Sound.click(); loadStage(i); });
      stageDots.appendChild(dot);
    }
  }

  const filters = document.querySelectorAll("[data-route]");
  const surprise = document.getElementById("surprise");
  filters.forEach(button => button.onclick = () => renderStageMap(button.dataset.route));

  function renderStageMap(route = "all") {
    const choices = [];
    filters.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.route === route)));
    mapGrid.parentElement.scrollTop = 0;
    document.getElementById("completed").textContent = Object.keys(state.starsByStage).length + " / 50 완료";
    mapGrid.innerHTML = "";
    STAGES.forEach((s, i) => {
      const c = document.createElement("button");
      c.type = "button";
      c.className = "map-cell";
      const stars = state.starsByStage[i] || 0;
      if ((route === "todo" && stars) || (route === "retry" && (!stars || stars === 3))) return;
      choices.push(i);
      if (stars > 0) c.classList.add("is-done");
      if (i === state.stageIndex) c.classList.add("is-current");
      const shortTitle = s.title.replace(/^\d+단계:\s*/, "");
      const starStr = stars > 0 ? "★".repeat(stars) + "☆".repeat(3 - stars) : "☆☆☆";
      c.innerHTML = `<span class="map-cell-num">${String(i + 1).padStart(2, "0")}</span><span>${shortTitle}</span><span class="map-cell-stars">${starStr}</span><small>${state.best[i] ? state.best[i].toFixed(2)+"초" : "—"}</small>`;
      c.addEventListener("click", () => { Sound.click(); mapModal.classList.add("is-hidden"); loadStage(i); });
      mapGrid.appendChild(c);
    });
    surprise.disabled = !choices.length;
    if (!choices.length) {
      mapGrid.textContent = route === "todo" ? "50단계 모두 성공!" : "별 1~2개로 깬 단계가 여기에 모여요.";
    }
    surprise.onclick = () => {
      const pool = choices.length > 1 ? choices.filter(i => i !== state.stageIndex) : choices;
      if (!pool.length) return;
      Sound.click();
      mapModal.classList.add("is-hidden");
      loadStage(pool[Math.floor(Math.random() * pool.length)]);
    };
  }

  function renderAchievementsModal() {
    achGrid.innerHTML = "";
    ACHIEVEMENTS.forEach((a) => {
      const unlocked = state.unlockedAch.has(a.id);
      const card = document.createElement("div");
      card.className = "ach-card " + (unlocked ? "is-unlocked" : "is-locked");
      card.innerHTML = `<strong style="font-size:0.9rem">${unlocked ? a.name : "???"}</strong><span style="font-size:0.8rem;color:var(--ink-secondary)">${a.desc}</span>`;
      achGrid.appendChild(card);
    });
  }

  function advanceStage() {
    if (state.advancing) return;
    state.advancing = true;
    stopTimer();
    runCleanups();
    btnHint.disabled = true;
    Sound.stageClear();

    const stageTimeSec = (performance.now() - state.stageStartedAt) / 1000;
    updateAttempt(stageTimeSec * 1000);
    const earnedStars = starsFor(stageTimeSec);

    const best = state.best[state.stageIndex];
    state.best[state.stageIndex] = Math.min(best ?? Infinity, stageTimeSec);
    const prev = state.starsByStage[state.stageIndex] || 0;
    state.starsByStage[state.stageIndex] = Math.max(prev, earnedStars);
    persistSave();
    syncStarHud();

    if (state.stageTrolls === 0) {
      state.cleanStreak += 1;
      if (state.cleanStreak >= 3) unlockAchievement("streak_3");
    } else {
      state.cleanStreak = 0;
    }
    updateStreakUI();

    // Stage-specific achievements
    if (state.stageIndex === 0) unlockAchievement("first_clear");
    if (state.stageIndex === 9) unlockAchievement("ch1_clear");
    if (state.stageIndex === 20) unlockAchievement("capitalism");
    if (state.stageIndex === 45) unlockAchievement("out_of_bounds");
    const complete = Object.keys(state.starsByStage).length === TOTAL_STAGES;
    if (complete) unlockAchievement("all_50");

    const r = arena.getBoundingClientRect();
    const banner = document.createElement("div");
    banner.className = "clear-banner";
    banner.innerHTML = `<div class="clear-banner-stars">${"★".repeat(earnedStars)}${"☆".repeat(3 - earnedStars)}</div><div class="clear-banner-title">${state.stageIndex + 1}단계 돌파!</div>`;
    const finish = complete && (state.stageIndex === 49 || !prev);
    const next = state.stageIndex === TOTAL_STAGES - 1
      ? STAGES.findIndex((_, i) => !state.starsByStage[i]) : state.stageIndex + 1;
    banner.innerHTML += `
      <strong>${stageTimeSec.toFixed(2)}초 · 실수 ${state.stageTrolls}회</strong>
      <span>${!best || stageTimeSec < best ? "새 최고 기록!" : "최고 " + best.toFixed(2) + "초"} · 누적 별 ${getTotalStars()} / 150</span>
      <small>★★★ 무실수 18초 미만 · ★★ 실수 1회 이하 32초 미만</small>
      <div><button class="ghost-btn">↻ 재도전</button>
      <button class="ghost-btn proceed">${finish ? "엔딩 보기" : (next + 1) + "단계로 →"}</button></div>`;
    arena.replaceChildren(banner);
    spawnSparks(r.width / 2, r.height / 2);
    renderChapterNav();
    banner.querySelector("button").onclick = () => loadStage(state.stageIndex);
    const proceed = banner.querySelector(".proceed");
    proceed.onclick = () => finish ? showVictory() : loadStage(next);
    proceed.focus({preventScroll:true});

    const clearLines = [
      "으악 눌렸네... 다음 판은 진짜 각오해.",
      "운 좋았네? 다음엔 손목 나갈 걸?",
      "치사하게 잘하네... 인정 못 해.",
      "아 진짜 짜증나네, 다음 스테이지로 꺼져!",
      "이걸 뚫어?! 개발자 나와!!",
    ];
    setDialogue(clearLines[state.stageIndex % clearLines.length], "defeated");


  }

  function showVictory() {
    toastStack.replaceChildren();
    runCleanups();
    stopTimer();
    Sound.victory();
    btnHint.classList.add("is-hidden");
    hudStage.textContent = "50 / 50";
    arena.dataset.stage = "victory";
    document.getElementById("guide-link").href = "/guide/";
    stageTitle.dataset.number = "★";
    stageTitle.textContent = "50단계 완전 정복! 진짜 엔딩";
    stageSubtitle.textContent = "세상의 모든 반항하는 버튼을 제압했습니다.";
    setDialogue("완패야... 50단계를 전부 깨다니 당신은 진정한 인간 승리입니다.", "defeated");
    renderChapterNav();

    const rank = getTotalStars() === 150 ? "별 150개를 모은 완벽주의자" : "전설의 버튼 조련사";
    arena.innerHTML = `
      <div class="victory-panel">
        <span class="victory-badge">ALL 50 STAGES CLEARED · ★ ${getTotalStars()} / ${TOTAL_STAGES * 3}</span>
        <h3 class="victory-title">${rank}</h3>
        <div class="victory-stats">
          <div class="stat-box"><span class="stat-box-label">이번 플레이</span><span class="stat-box-val">${formatTime(state.elapsedMs)}</span></div>
          <div class="stat-box"><span class="stat-box-label">이번 실수</span><span class="stat-box-val">${state.trolls}회</span></div>
          <div class="stat-box"><span class="stat-box-label">달성 업적</span><span class="stat-box-val">${state.unlockedAch.size} / ${ACHIEVEMENTS.length}</span></div>
        </div>
        <div class="victory-actions">
          <button type="button" class="target-btn terms-btn-inline" id="btn-play-again">1단계부터 다시 도전</button>
          <button type="button" class="ghost-btn" id="btn-open-map-win">50단계 지도 보기</button>
        </div>
      </div>
    `;
    spawnConfetti();
    arena.querySelector("#btn-play-again").addEventListener("click", () => { Sound.click(); resetGame(); });
    arena.querySelector("#btn-open-map-win").addEventListener("click", () => { Sound.click(); renderStageMap(); mapModal.classList.remove("is-hidden"); });
  }

  const ctx = {
    arena, brandGroup, footerNote, dialogueAvatar,
    addCleanup, startTimerIfNeeded, addTroll, setDialogue,
    shakeArena, spawnFloat, spawnSparks, spawnConfetti, createCursorSvg, clamp, advanceStage,
  };

  function loadStage(index) {
    toastStack.replaceChildren();
    runCleanups();
    state.stageIndex = clamp(index, 0, TOTAL_STAGES - 1);
    state.advancing = false;
    btnHint.disabled = false;
    stopTimer();
    persistSave();
    state.stageTrolls = 0;
    hudTrolls.textContent = "0";
    updateAttempt(0);
    state.stageStartedAt = performance.now();
    const def = STAGES[state.stageIndex];

    const chIdx = Math.floor(state.stageIndex / 10);
    if (appShell) appShell.dataset.chapter = String(chIdx + 1);
    if (chapterBadge) chapterBadge.textContent = CHAPTER_TITLES[chIdx] || CHAPTER_TITLES[0];

    arena.innerHTML = "";
    hudStage.textContent = `${String(state.stageIndex + 1).padStart(2, "0")} / ${String(TOTAL_STAGES).padStart(2, "0")}`;
    stageTitle.textContent = def.title.replace(/^\d+단계:\s*/, "");
    document.getElementById("guide-link").href = `/guide/${state.stageIndex + 1}/`;
    stageTitle.dataset.number = String(state.stageIndex + 1).padStart(2, "0");
    stageSubtitle.textContent = def.subtitle;
    setDialogue(def.intro, "normal");
    renderChapterNav();

    btnPrev.disabled = state.stageIndex === 0;
    btnNext.disabled = state.stageIndex === TOTAL_STAGES - 1;

    btnHint.classList.remove("is-hidden");

    arena.dataset.stage = state.stageIndex + 1;
    def.mount(ctx);
    startTimerIfNeeded();
  }

  function resetGame() {
    stopTimer();
    state.trolls = 0;
    state.cleanStreak = 0;
    state.elapsedMs = 0;
    state.startedAt = null;
    updateStreakUI();
    hudTimer.textContent = "00:00.0";
    hudTrolls.textContent = "0";
    loadStage(0);
  }

  const tip = document.getElementById("tip");
  function closeHint() {
    tip.hidden = true;
    btnHint.textContent = "힌트";
    btnHint.setAttribute("aria-expanded", "false");
  }
  btnHint.onclick = () => {
    Sound.click();
    if (!tip.hidden) return closeHint();
    tip.textContent = STAGES[state.stageIndex].hint;
    tip.style.setProperty("--head", arena.offsetTop + "px");
    tip.hidden = false;
    btnHint.textContent = "닫기";
    btnHint.setAttribute("aria-expanded", "true");
    unlockAchievement("hint_victim");
  };
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (!mapModal.classList.contains("is-hidden")) btnMapClose.click();
    else if (!achModal.classList.contains("is-hidden")) btnAchClose.click();
    else closeHint();
  });

  btnPrev.addEventListener("click", () => { if (state.stageIndex > 0) { Sound.click(); loadStage(state.stageIndex - 1); } });
  btnNext.addEventListener("click", () => { if (state.stageIndex < TOTAL_STAGES - 1) { Sound.click(); loadStage(state.stageIndex + 1); } });
  btnRestart.addEventListener("click", () => { Sound.click(); loadStage(state.stageIndex); });

  btnStageMap.addEventListener("click", () => { Sound.click(); renderStageMap(); mapModal.classList.remove("is-hidden"); });
  btnMapClose.addEventListener("click", () => { Sound.click(); mapModal.classList.add("is-hidden"); });
  mapModal.addEventListener("click", (e) => { if (e.target === mapModal) mapModal.classList.add("is-hidden"); });

  btnAchievements.addEventListener("click", () => { Sound.click(); renderAchievementsModal(); achModal.classList.remove("is-hidden"); });
  btnAchClose.addEventListener("click", () => { Sound.click(); achModal.classList.add("is-hidden"); });
  achModal.addEventListener("click", (e) => { if (e.target === achModal) achModal.classList.add("is-hidden"); });

  btnSound.addEventListener("click", () => {
    const next = !Sound.isEnabled();
    Sound.setEnabled(next);
    btnSound.setAttribute("aria-pressed", String(next));
    iconSoundOn.classList.toggle("is-hidden", !next);
    iconSoundOff.classList.toggle("is-hidden", next);
    if (next) Sound.click();
  });

  loadSave();
  const entry = new URL(location.href);
  const requested = Number(entry.searchParams.get("stage"));
  if (Number.isInteger(requested) && requested >= 1 && requested <= TOTAL_STAGES) {
    state.stageIndex = requested - 1;
    entry.searchParams.delete("stage");
    history.replaceState(null, "", entry);
  }
  syncStarHud();
  if (TOTAL_STAGES > 0) loadStage(state.stageIndex);
})();
