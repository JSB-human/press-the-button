// Chapter 2: 물리 & 감각 교란 (Stages 11-20)
window.STAGES_CH2 = [
  // 11. 중력 폭주 & 커서 교란
  {
    title: "11단계: 중력 폭주 & 커서 교란",
    subtitle: "통통 튀는 진짜 버튼을 3번 맞히세요. 때릴수록 더 얄미워집니다.",
    intro: "2장 시작! 통통통~ 잡을 수 있으면 잡아봐!",
    fakeHint: "힌트: 모니터를 거꾸로 돌리면 중력이 반대가 됩니다. (안 됨)",
    hint: "'가짜 통통'은 무시하고 '통통 버튼' / '진짜 통통'만 3번 클릭하세요! 가짜 커서에 속지 마세요.",
    mount(ctx) {
      const { arena, clamp, createCursorSvg, startTimerIfNeeded, addTroll, setDialogue, shakeArena, spawnFloat, advanceStage, addCleanup } = ctx;
      const badge = document.createElement("div"); badge.className = "gravity-badge"; badge.textContent = "남은 타격: 3";
      arena.appendChild(badge);
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "target-btn"; btn.textContent = "통통 버튼";
      arena.appendChild(btn);

      const bw = 168, bh = 60;
      let x = 140, y = 40, vx = 250, vy = 0, hitsLeft = 3, pointerX = -999, pointerY = -999, rafId = null, lastTime = performance.now();
      let decoy = null, dx = 400, dy = 80, dvx = -260, dvy = -120;
      const fakeCursors = [];

      const onMove = (e) => { const r = arena.getBoundingClientRect(); pointerX = e.clientX - r.left; pointerY = e.clientY - r.top; };
      arena.addEventListener("pointermove", onMove);

      btn.addEventListener("click", () => {
        startTimerIfNeeded(); hitsLeft -= 1; Sound.hit(); badge.textContent = `남은 타격: ${hitsLeft}`;
        spawnFloat(hitsLeft > 0 ? "명중!" : "박살!", x + bw / 2 - 20, y);
        if (hitsLeft === 2) {
          btn.textContent = "진짜 통통"; setDialogue("아야! 그럼 친구 하나 더 불러야지~", "smug"); vy = -340;
          decoy = document.createElement("button"); decoy.type = "button"; decoy.className = "target-btn is-fake-decoy"; decoy.textContent = "가짜 통통";
          decoy.addEventListener("click", () => { Sound.taunt(); shakeArena(); addTroll("가짜잖아 ㅋㅋ", dx + 40, dy); setDialogue("푸하하! '가짜 통통'이라고 써있는데!", "smug"); });
          arena.appendChild(decoy);
        } else if (hitsLeft === 1) {
          btn.classList.add("is-tired"); btn.textContent = "진짜 마지막"; setDialogue("가짜 커서 군단 출동!! 내 커서 어딨게~", "smug"); vy = -220;
          for (let i = 0; i < 7; i++) { const fc = createCursorSvg(); arena.appendChild(fc); fakeCursors.push({ el: fc, ox: (Math.random() - 0.5) * 320, oy: (Math.random() - 0.5) * 200, phase: Math.random() * 6 }); }
        } else { btn.disabled = true; cancelAnimationFrame(rafId); advanceStage(); }
      });

      const step = (now) => {
        const dt = Math.min(0.032, (now - lastTime) / 1000); lastTime = now;
        const r = arena.getBoundingClientRect();
        vy += (860 + (3 - hitsLeft) * 200) * dt; x += vx * dt; y += vy * dt;
        if (y + bh > r.height - 10) { y = r.height - bh - 10; vy = -Math.abs(vy) * (0.86 - (3 - hitsLeft) * 0.12); if (Math.abs(vy) < 180 && hitsLeft > 1) { vy = -480; Sound.boing(); } }
        if (y < 10) { y = 10; vy = Math.abs(vy) * 0.7; }
        if (x < 10) { x = 10; vx = Math.abs(vx); } else if (x + bw > r.width - 10) { x = r.width - bw - 10; vx = -Math.abs(vx); }
        if (Math.hypot(pointerX - (x + bw / 2), pointerY - (y + bh / 2)) < 110 && hitsLeft > 1 && y > r.height - bh - 90) { vy = -510; vx = pointerX > x + bw / 2 ? -260 : 260; }
        btn.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0) rotate(${clamp(vx * 0.03, -12, 12).toFixed(1)}deg)`;
        if (decoy) {
          dvy += 760 * dt; dx += dvx * dt; dy += dvy * dt;
          if (dy + bh > r.height - 10) { dy = r.height - bh - 10; dvy = -Math.max(360, Math.abs(dvy) * 0.88); }
          if (dx < 10) { dx = 10; dvx = Math.abs(dvx); } if (dx + bw > r.width - 10) { dx = r.width - bw - 10; dvx = -Math.abs(dvx); }
          decoy.style.transform = `translate3d(${Math.round(dx)}px, ${Math.round(dy)}px, 0)`;
        }
        fakeCursors.forEach((fc) => {
          fc.el.style.transform = `translate3d(${Math.round(clamp(pointerX + fc.ox + Math.sin(now * 0.005 + fc.phase) * 45, 8, r.width - 24))}px, ${Math.round(clamp(pointerY + fc.oy + Math.cos(now * 0.004 + fc.phase) * 35, 8, r.height - 24))}px, 0)`;
        });
        rafId = requestAnimationFrame(step);
      };
      rafId = requestAnimationFrame(step);
      addCleanup(() => { cancelAnimationFrame(rafId); arena.removeEventListener("pointermove", onMove); });
    },
  },

  // 12. 거꾸로 세상
  {
    title: "12단계: 거꾸로 세상",
    subtitle: "빨간 커서는 정반대로 움직여요. 목표에 맞춰 클릭하거나 손을 떼세요.",
    intro: "왼쪽으로 가면 오른쪽, 위로 가면 아래! 뇌 정지 올 준비 됐어?",
    fakeHint: "힌트: 마우스를 거꾸로 쥐면... 그래도 헷갈립니다 ㅋㅋ",
    hint: "빨간 커서 아이콘이 버튼 위에 올라갔을 때 클릭하세요! 검은 '자폭' 버튼은 피하세요.",
    mount(ctx) {
      const { arena, clamp, createCursorSvg, startTimerIfNeeded, addTroll, setDialogue, shakeArena, spawnFloat, advanceStage, addCleanup } = ctx;
      arena.classList.add("is-no-cursor", "is-touch-drag");
      const r = arena.getBoundingClientRect();
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "target-btn"; btn.textContent = "진짜 버튼";
      const bx = Math.max(16, r.width - 186), by = 48;
      btn.style.transform = `translate3d(${Math.round(bx)}px, ${Math.round(by)}px, 0)`; btn.style.pointerEvents = "none";
      arena.appendChild(btn);

      const traps = [{ x: 54, y: r.height - 110, label: "자폭 버튼" }, { x: r.width / 2 - 84, y: r.height / 2 - 30, label: "함정 버튼" }].map((t) => {
        const el = document.createElement("button"); el.type = "button"; el.className = "target-btn is-locked"; el.textContent = t.label;
        el.style.transform = `translate3d(${Math.round(t.x)}px, ${Math.round(t.y)}px, 0)`; el.style.pointerEvents = "none";
        arena.appendChild(el); return { ...t, w: 168, h: 60 };
      });
      const invCursor = createCursorSvg("inverted-cursor"); arena.appendChild(invCursor);
      let ix = r.width / 2, iy = r.height / 2;
      const onMove = (e) => {
        const a = arena.getBoundingClientRect();
        ix = clamp(a.width - (e.clientX - a.left), 4, a.width - 16);
        iy = clamp(a.height - (e.clientY - a.top), 4, a.height - 16);
        invCursor.style.transform = `translate3d(${Math.round(ix)}px, ${Math.round(iy)}px, 0)`;
      };
      const onClick = () => {
        startTimerIfNeeded();
        if (ix >= bx && ix <= bx + 168 && iy >= by && iy <= by + 60) { Sound.unlock(); spawnFloat("방향감각 천재!", bx + 20, by); advanceStage(); return; }
        if (traps.some((t) => ix >= t.x && ix <= t.x + t.w && iy >= t.y && iy <= t.y + t.h)) { Sound.sadTrombone(); shakeArena(); addTroll("방향 착각 ㅋㅋ", ix - 30, iy - 16); setDialogue("ㅋㅋㅋ 거꾸로 가서 자폭 버튼 눌러버렸네!", "smug"); }
        else { Sound.buzz(); spawnFloat("허공 클릭", ix - 20, iy - 14); }
      };
      const onTouchEnd = (e) => { if (e.pointerType === "touch") onClick(); };
      const onMouseClick = (e) => { if (e.pointerType !== "touch") onClick(); };
      arena.addEventListener("pointermove", onMove); arena.addEventListener("pointerdown", onMove); arena.addEventListener("pointerup", onTouchEnd); arena.addEventListener("click", onMouseClick);
      addCleanup(() => { arena.removeEventListener("pointermove", onMove); arena.removeEventListener("pointerdown", onMove); arena.removeEventListener("pointerup", onTouchEnd); arena.removeEventListener("click", onMouseClick); });
    },
  },

  // 13. 정전
  {
    title: "13단계: 정전 (배터리 방전 중)",
    subtitle: "손가락이나 마우스를 움직여 비추세요. 함정을 피하고 진짜 버튼을 누르세요.",
    intro: "딸깍! 불 껐지롱~ 아, 그리고 네 손전등 배터리 5% 남았대 ㅋㅋ",
    fakeHint: "힌트: 모니터 밝기를 100%로 올려도 똑같이 어둡습니다.",
    hint: "왼쪽 위 '충전' 버튼으로 배터리를 채우면서 찾으세요. '함정 버튼'이 아닌 '진짜 버튼'을 찾아야 합니다!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, shakeArena, advanceStage, addCleanup } = ctx;
      Sound.switchOff();
      arena.classList.add("is-touch-drag");
      const r = arena.getBoundingClientRect();
      const bw = Math.min(168, Math.floor((arena.clientWidth - 24) / 2)), bh = 60;
      arena.style.setProperty("--torch-width", bw + "px");
      addCleanup(() => arena.style.removeProperty("--torch-width"));
      const left = 8, right = arena.clientWidth - bw - 8;
      const bottom = r.height - bh - 26;
      const spots = [
        { x: left, y: 66 }, { x: right, y: 66 },
        { x: left, y: bottom }, { x: right, y: bottom },
        { x: (r.width - bw) / 2, y: (66 + bottom) / 2 },
      ];
      const hud = document.createElement("div"); hud.className = "battery-hud";
      hud.innerHTML = `<span id="bat-txt">배터리 100%</span><button type="button" class="battery-btn" id="bat-charge">충전</button>`;
      arena.appendChild(hud);
      const batTxt = hud.querySelector("#bat-txt"), batCharge = hud.querySelector("#bat-charge");
      let battery = 100, mx = r.width / 2, my = r.height / 2, relocated = false;
      const overlay = document.createElement("div"); overlay.className = "dark-overlay";
      const shuffled = [...spots].sort(() => Math.random() - 0.5);
      let realSpot = shuffled[0];
      [shuffled[1], shuffled[2]].forEach((sp) => {
        const d = document.createElement("button"); d.type = "button"; d.className = "target-btn"; d.textContent = "함정 버튼";
        d.style.transform = `translate3d(${Math.round(sp.x)}px, ${Math.round(sp.y)}px, 0)`;
        d.addEventListener("click", () => { startTimerIfNeeded(); Sound.sadTrombone(); shakeArena(); battery = Math.max(15, battery - 35); addTroll("배터리 강탈!", sp.x + 30, sp.y); setDialogue("ㅋㅋㅋ 함정 버튼 눌렀네! 배터리 35% 뺏어갈게~", "smug"); });
        arena.appendChild(d);
      });
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "target-btn"; btn.textContent = "진짜 버튼";
      const placeReal = () => { btn.style.transform = `translate3d(${Math.round(realSpot.x)}px, ${Math.round(realSpot.y)}px, 0)`; };
      placeReal();
      btn.addEventListener("click", () => { startTimerIfNeeded(); btn.disabled = true; overlay.remove(); advanceStage(); });
      arena.appendChild(btn); arena.appendChild(overlay);
      const updateLight = () => {
        const radius = Math.max(26, Math.round((battery / 100) * 112));
        overlay.style.background = `radial-gradient(circle ${radius}px at ${Math.round(mx)}px ${Math.round(my)}px, transparent 0%, rgba(20, 20, 19, 0.985) 100%)`;
        batTxt.textContent = `배터리 ${Math.round(battery)}%`;
      };
      batCharge.addEventListener("click", () => { startTimerIfNeeded(); Sound.unlock(); battery = 100; updateLight(); setDialogue("아 쫌! 충전 버튼 누가 거기다 뒀어!", "smug"); });
      const onMove = (e) => {
        const rect = arena.getBoundingClientRect(); mx = e.clientX - rect.left; my = e.clientY - rect.top; updateLight();
        if (!relocated && battery > 25 && Math.hypot(mx - (realSpot.x + bw / 2), my - (realSpot.y + bh / 2)) < 78) {
          relocated = true; Sound.dodge(); realSpot = shuffled[3]; placeReal(); setDialogue("어?! 들켰다! 다른 데로 튈게~ 다시 찾아봐 ㅋㅋ", "smug");
        }
      };
      const drainId = setInterval(() => { battery = Math.max(8, battery - 4.2); updateLight(); }, 250);
      updateLight(); arena.addEventListener("pointermove", onMove);
      arena.addEventListener("pointerdown", onMove);
      addCleanup(() => { clearInterval(drainId); arena.removeEventListener("pointerdown", onMove); arena.removeEventListener("pointermove", onMove); });
    },
  },

  // 14. NEW: 빙판길 (미끄러운 관성)
  {
    title: "14단계: 빙판길 버튼",
    subtitle: "바닥이 얼음판입니다. 버튼이 미끄러져 도망가니 구석에 몰아넣어 잡으세요!",
    intro: "미끌미끌~ 잡을 테면 잡아봐라 슝슝~",
    fakeHint: "힌트: 아이젠을 착용하면 덜 미끄럽습니다.",
    hint: "커서로 버튼을 천천히 모서리(구석) 쪽으로 몰아넣으면 벽에 갇혀서 클릭할 수 있습니다!",
    mount(ctx) {
      const { arena, clamp, startTimerIfNeeded, advanceStage, addCleanup } = ctx;
      arena.classList.add("is-touch-drag");
      const r = arena.getBoundingClientRect(), bw = 168, bh = 60;
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "target-btn"; btn.textContent = "미끌 버튼";
      arena.appendChild(btn);
      let x = (r.width - bw) / 2, y = (r.height - bh) / 2, vx = 0, vy = 0, mx = -999, my = -999, rafId = null;
      const onMove = (e) => { const a = arena.getBoundingClientRect(); mx = e.clientX - a.left; my = e.clientY - a.top; };
      arena.addEventListener("pointermove", onMove);
      btn.addEventListener("click", () => { startTimerIfNeeded(); btn.disabled = true; cancelAnimationFrame(rafId); advanceStage(); });
      const loop = () => {
        const a = arena.getBoundingClientRect();
        const cx = x + bw / 2, cy = y + bh / 2;
        const dist = Math.hypot(cx - mx, cy - my);
        if (dist < 145 && dist > 1) {
          const push = ((145 - dist) / 145) * 1.4;
          vx += ((cx - mx) / dist) * push;
          vy += ((cy - my) / dist) * push;
        }
        vx *= 0.96; vy *= 0.96;
        x += vx; y += vy;
        if (x < 10) { x = 10; vx = Math.abs(vx) * 0.4; }
        if (x > a.width - bw - 10) { x = a.width - bw - 10; vx = -Math.abs(vx) * 0.4; }
        if (y < 10) { y = 10; vy = Math.abs(vy) * 0.4; }
        if (y > a.height - bh - 10) { y = a.height - bh - 10; vy = -Math.abs(vy) * 0.4; }
        btn.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
      addCleanup(() => { cancelAnimationFrame(rafId); arena.removeEventListener("pointermove", onMove); });
    },
  },

  // 15. NEW: 자석 반발 (N극 vs N극 → S극 스위치!)
  {
    title: "15단계: 자석 반발 (N극 vs N극)",
    subtitle: "당신의 커서와 버튼이 같은 N극이라 절대 가까워질 수 없습니다!",
    intro: "밀어내기 파워! N극끼리는 영원히 만날 수 없지롱~",
    fakeHint: "힌트: 힘으로 밀어붙여도 물리 법칙은 못 이깁니다.",
    hint: "왼쪽 위 '커서 극성: N극 → S극 전환' 버튼을 먼저 누르면 버튼이 자석처럼 착 달라붙습니다!",
    mount(ctx) {
      const { arena, clamp, startTimerIfNeeded, setDialogue, advanceStage, addCleanup } = ctx;
      arena.classList.add("is-touch-drag");
      const r = arena.getBoundingClientRect(), bw = 168, bh = 60;
      const poleBtn = document.createElement("button"); poleBtn.type = "button"; poleBtn.className = "ghost-btn";
      poleBtn.style.position = "absolute"; poleBtn.style.left = "16px"; poleBtn.style.top = "16px"; poleBtn.style.zIndex = "15";
      poleBtn.textContent = "커서 극성: N극";
      arena.appendChild(poleBtn);

      const btn = document.createElement("button"); btn.type = "button"; btn.className = "target-btn"; btn.textContent = "[N극] 버튼";
      arena.appendChild(btn);
      let isS = false, x = r.width / 2 - bw / 2, y = r.height / 2 - bh / 2, mx = -999, my = -999, rafId = null;

      poleBtn.addEventListener("click", () => {
        startTimerIfNeeded(); isS = !isS; Sound.unlock();
        poleBtn.textContent = isS ? "커서 극성: S극" : "커서 극성: N극";
        setDialogue(isS ? "으악! S극으로 바꾸면 끌려가잖아!! 반칙이야!!" : "ㅋㅋ 다시 N극! 못 잡지롱~", isS ? "defeated" : "smug");
      });
      btn.addEventListener("click", () => { startTimerIfNeeded(); btn.disabled = true; cancelAnimationFrame(rafId); advanceStage(); });
      const onMove = (e) => { const a = arena.getBoundingClientRect(); mx = e.clientX - a.left; my = e.clientY - a.top; };
      arena.addEventListener("pointermove", onMove);

      const loop = () => {
        const a = arena.getBoundingClientRect();
        const cx = x + bw / 2, cy = y + bh / 2, dist = Math.hypot(mx - cx, my - cy);
        if (!isS && dist < 170 && dist > 1) {
          x = clamp(x - ((mx - cx) / dist) * 14, 14, a.width - bw - 14);
          y = clamp(y - ((my - cy) / dist) * 14, 64, a.height - bh - 14);
        } else if (isS && dist > 8) {
          x = clamp(x + ((mx - cx) / dist) * 6.5, 14, a.width - bw - 14);
          y = clamp(y + ((my - cy) / dist) * 6.5, 64, a.height - bh - 14);
        }
        btn.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
      addCleanup(() => { cancelAnimationFrame(rafId); arena.removeEventListener("pointermove", onMove); });
    },
  },

  // 16. NEW: 투명 버튼 (소나/메아리 탐색)
  {
    title: "16단계: 완전 투명 버튼",
    subtitle: "버튼이 투명 망토를 썼습니다. 빈 공간을 클릭해 거리 힌트로 찾아내세요!",
    intro: "나 안 보이지? 클릭하면 얼마나 가까운지 알려줄게~",
    fakeHint: "힌트: 화면 어딘가에 분명히 있습니다.",
    hint: "클릭할 때마다 뜨는 '얼음 / 미지근 / 따뜻 / 불타는 중!' 메시지와 거리를 따라 좁혀가세요!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, spawnFloat, advanceStage, addCleanup } = ctx;
      const r = arena.getBoundingClientRect();
      const tx = 70 + Math.random() * (r.width - 180);
      const ty = 70 + Math.random() * (r.height - 140);
      let clicks = 0;

      const onClick = (e) => {
        startTimerIfNeeded();
        clicks += 1;
        const a = arena.getBoundingClientRect();
        const mx = e.clientX - a.left, my = e.clientY - a.top;
        const ring = document.createElement("div"); ring.className = "sonar-ring";
        ring.style.setProperty("--sx", `${Math.round(mx - 22)}px`);
        ring.style.setProperty("--sy", `${Math.round(my - 22)}px`);
        arena.appendChild(ring); setTimeout(() => ring.remove(), 620);

        const dist = Math.hypot(mx - tx, my - ty);
        const closeness = Math.max(0, 1 - dist / 460);
        if (dist < 54) {
          const reveal = document.createElement("button"); reveal.type = "button"; reveal.className = "target-btn"; reveal.textContent = "들켰다!";
          reveal.style.transform = `translate3d(${Math.round(tx - 84)}px, ${Math.round(ty - 30)}px, 0)`;
          arena.appendChild(reveal);
          spawnFloat("명중!!", mx - 20, my - 20);
          advanceStage();
        } else if (dist < 120) {
          Sound.ping(0.95); spawnFloat("불타는 중! 바로 옆!", mx - 40, my - 18); setDialogue("으악!! 바로 코앞이야! 조금만 옆!", "defeated");
        } else if (dist < 220) {
          Sound.ping(0.6); spawnFloat("따뜻해요", mx - 24, my - 18); setDialogue("오 좀 가까워졌네~ 소리가 높아졌지?", "normal");
        } else {
          Sound.ping(closeness * 0.35); addTroll("얼음! 멀어!", mx - 30, my - 18); setDialogue("한참 멀었지롱~ 딴 데 찍어봐!", "smug");
        }

        // Fairness mercy: briefly flash faint silhouette after 6 misses
        if (clicks >= 6 && dist >= 54) {
          const ghost = document.createElement("div");
          ghost.className = "sonar-ring";
          ghost.style.setProperty("--sx", `${Math.round(tx - 22)}px`);
          ghost.style.setProperty("--sy", `${Math.round(ty - 22)}px`);
          arena.appendChild(ghost);
          setTimeout(() => ghost.remove(), 450);
        }
      };
      arena.addEventListener("click", onClick);
      addCleanup(() => arena.removeEventListener("click", onClick));
    },
  },

  // 17. NEW: 지진 발생
  {
    title: "17단계: 규모 9.0 대지진",
    subtitle: "화면이 미친 듯이 흔들립니다. 멀미 나기 전에 버튼을 2번 클릭하세요!",
    intro: "우르르 쾅쾅! 흔들려서 클릭할 수 있겠어?!",
    fakeHint: "힌트: 책상도 같이 흔들면 상쇄될지도 모릅니다.",
    hint: "버튼이 중앙 부근에서 크게 흔들립니다. 가운데 지점을 노려 2번 클릭하세요!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, setDialogue, spawnFloat, advanceStage, addCleanup } = ctx;
      const r = arena.getBoundingClientRect();
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "target-btn"; btn.textContent = "흔들 버튼 (2)";
      arena.appendChild(btn);
      let hits = 2, rafId = null;
      btn.addEventListener("click", () => {
        startTimerIfNeeded(); hits -= 1; Sound.hit();
        if (hits === 1) { btn.textContent = "흔들 버튼 (1)"; spawnFloat("1타!", r.width / 2, r.height / 2); setDialogue("으악! 더 세게 흔든다!!", "smug"); }
        else { btn.disabled = true; cancelAnimationFrame(rafId); advanceStage(); }
      });
      const loop = () => {
        const amp = hits === 2 ? 42 : 68;
        const bx = r.width / 2 - 84 + (Math.random() - 0.5) * amp * 2;
        const by = r.height / 2 - 30 + (Math.random() - 0.5) * amp * 2;
        btn.style.transform = `translate3d(${Math.round(bx)}px, ${Math.round(by)}px, 0) rotate(${((Math.random() - 0.5) * 14).toFixed(1)}deg)`;
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
      addCleanup(() => cancelAnimationFrame(rafId));
    },
  },

  // 18. NEW: 슬로우 모션 늪 (0.5초 지연 커서)
  {
    title: "18단계: 렉 걸린 커서 (지연 시간 0.5초)",
    subtitle: "버튼 위에서 기다리세요. 빨간 커서가 따라오면 클릭하거나 손을 떼세요.",
    intro: "렉 걸렸지롱~ 핑 500ms의 매운맛을 봐라!",
    fakeHint: "힌트: 공유기를 껐다 켜도 똑같습니다.",
    hint: "진짜 마우스를 버튼 위에 올려두고, 빨간 커서가 천천히 따라와 버튼 위로 올라올 때까지 기다렸다가 클릭하세요!",
    mount(ctx) {
      const { arena, createCursorSvg, startTimerIfNeeded, addTroll, setDialogue, spawnFloat, advanceStage, addCleanup } = ctx;
      arena.classList.add("is-no-cursor", "is-touch-drag");
      const r = arena.getBoundingClientRect();
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "target-btn"; btn.textContent = "버튼 누르기";
      let bx = Math.max(16, r.width - 190), by = r.height / 2 - 30, movedOnce = false;
      btn.style.transform = `translate3d(${Math.round(bx)}px, ${Math.round(by)}px, 0)`; btn.style.pointerEvents = "none";
      arena.appendChild(btn);

      const lagCursor = createCursorSvg("inverted-cursor"); arena.appendChild(lagCursor);
      let tx = 80, ty = r.height / 2, cx = 80, cy = r.height / 2, rafId = null;
      const onMove = (e) => { const a = arena.getBoundingClientRect(); tx = e.clientX - a.left; ty = e.clientY - a.top; };
      arena.addEventListener("pointermove", onMove);
      arena.addEventListener("pointerdown", onMove);

      const onClick = () => {
        startTimerIfNeeded();
        if (cx >= bx && cx <= bx + 168 && cy >= by && cy <= by + 60) {
          if (!movedOnce) {
            movedOnce = true; Sound.dodge(); bx = 60; by = 70;
            btn.style.transform = `translate3d(${Math.round(bx)}px, ${Math.round(by)}px, 0)`;
            setDialogue("앗 렉 때문에 빗나갔네? 왼쪽 위로 다시 와봐~ ㅋㅋ", "smug");
            return;
          }
          cancelAnimationFrame(rafId); spawnFloat("렉 돌파!", cx, cy); advanceStage();
        } else { Sound.buzz(); addTroll("렉 빗나감!", cx, cy - 12); setDialogue("아직 빨간 커서가 도착 안 했잖아! 기다려!", "smug"); }
      };
      const release = e => { if (e.pointerType === "touch") onClick(); };
      const click = e => { if (e.pointerType !== "touch") onClick(); };
      arena.addEventListener("pointerup", release);
      arena.addEventListener("click", click);
      const loop = () => { cx += (tx - cx) * 0.055; cy += (ty - cy) * 0.055; lagCursor.style.transform = `translate3d(${Math.round(cx)}px, ${Math.round(cy)}px, 0)`; rafId = requestAnimationFrame(loop); };
      rafId = requestAnimationFrame(loop);
      addCleanup(() => { cancelAnimationFrame(rafId); arena.removeEventListener("pointermove", onMove); arena.removeEventListener("pointerdown", onMove); arena.removeEventListener("pointerup", release); arena.removeEventListener("click", click); });
    },
  },

  // 19. NEW: 폭탄 회전판
  {
    title: "19단계: 폭탄 회전판",
    subtitle: "9개 버튼이 계속 자리를 바꿉니다. 폭탄을 피해 진짜 버튼을 누르세요!",
    intro: "빙글빙글~ 폭탄 누르면 꽝이다! 잘 보고 눌러!",
    fakeHint: "힌트: 폭탄은 까맣습니다.",
    hint: "1.1초마다 위치가 바뀝니다. '진짜 버튼'이 보이자마자 빠르게 클릭하세요!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, shakeArena, advanceStage, addCleanup } = ctx;
      const grid = document.createElement("div"); grid.className = "mole-grid";
      arena.appendChild(grid);
      let realPos = 0, bombPos = 4;
      function draw() {
        grid.innerHTML = "";
        for (let i = 0; i < 9; i++) {
          const b = document.createElement("button"); b.type = "button"; b.className = "mole-hole";
          if (i === realPos) { b.classList.add("is-target"); b.textContent = "진짜 버튼"; }
          else if (i === bombPos) { b.classList.add("is-bomb"); b.textContent = "폭탄!"; }
          else { b.textContent = "가짜"; }
          b.addEventListener("click", () => {
            startTimerIfNeeded();
            if (i === realPos) { clearInterval(rotId); advanceStage(); }
            else if (i === bombPos) { Sound.sadTrombone(); shakeArena(); addTroll("폭발!!", 320, 180); setDialogue("콰광!! 폭탄을 왜 눌러 ㅋㅋㅋ", "smug"); }
            else { Sound.buzz(); addTroll("가짜!", 320, 180); }
          });
          grid.appendChild(b);
        }
      }
      draw();
      const rotId = setInterval(() => {
        realPos = (realPos + 1 + Math.floor(Math.random() * 3)) % 9;
        bombPos = (realPos + 1 + Math.floor(Math.random() * 7)) % 9;
        draw();
      }, 950);
      addCleanup(() => clearInterval(rotId));
    },
  },

  // 20. NEW: 2장 중간보스 — 핀볼 대왕
  {
    title: "20단계: 2장 보스 — 초고속 핀볼 대왕",
    subtitle: "4면을 고속으로 튕겨 다니는 보스를 4번 명중시키세요!",
    intro: "2장 마지막! 시속 300km 핀볼 모드를 받아라!!",
    fakeHint: "힌트: 눈으로 쫓아가기 전에 길목을 지키세요.",
    hint: "벽에 튕기는 각도를 보고 길목에 커서를 미리 대고 있다가 4번 클릭하세요!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, setDialogue, shakeArena, spawnFloat, advanceStage, addCleanup } = ctx;
      const hud = document.createElement("div"); hud.className = "boss-hud";
      hud.innerHTML = `<span class="boss-name">2장 BOSS: 핀볼</span><div class="boss-bar-track"><div class="boss-bar-fill" id="b2-fill"></div></div><span class="hud-value" id="b2-hp">4 / 4</span>`;
      arena.appendChild(hud);
      const fill = hud.querySelector("#b2-fill"), hpTxt = hud.querySelector("#b2-hp");
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "target-btn"; btn.textContent = "핀볼 보스";
      arena.appendChild(btn);

      let hp = 4, x = 120, y = 120, vx = 290, vy = 220, rafId = null, last = performance.now();
      btn.addEventListener("click", () => {
        startTimerIfNeeded(); hp -= 1; Sound.hit(); shakeArena();
        fill.style.transform = `scaleX(${hp / 4})`; hpTxt.textContent = `${hp} / 4`;
        spawnFloat("명중!", x + 60, y);
        vx *= -1.16; vy *= 1.14;
        if (hp === 2) setDialogue("크윽! 더 빨라진다!!", "smug");
        if (hp === 1) { btn.classList.add("is-tired"); setDialogue("마지막 1HP! 속도 최대!!", "defeated"); }
        if (hp <= 0) { btn.disabled = true; cancelAnimationFrame(rafId); advanceStage(); }
      });
      const loop = (now) => {
        const dt = Math.min(0.032, (now - last) / 1000); last = now;
        const r = arena.getBoundingClientRect();
        x += vx * dt; y += vy * dt;
        if (x < 10) { x = 10; vx = Math.abs(vx); Sound.boing(); }
        if (x > r.width - 178) { x = r.width - 178; vx = -Math.abs(vx); Sound.boing(); }
        if (y < 52) { y = 52; vy = Math.abs(vy); Sound.boing(); }
        if (y > r.height - 70) { y = r.height - 70; vy = -Math.abs(vy); Sound.boing(); }
        btn.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
      addCleanup(() => cancelAnimationFrame(rafId));
    },
  },
];
