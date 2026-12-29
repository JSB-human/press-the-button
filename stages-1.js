// Chapter 1: 입문 억까 (Stages 1-10)
window.STAGES_CH1 = [
  // 1. 아주 평범한 버튼
  {
    title: "1단계: 아주 평범한 버튼",
    subtitle: "그냥 빨간 버튼을 한 번 누르면 됩니다. 진짜 쉬워요.",
    intro: "안녕? 그냥 이 버튼 한 번만 눌러볼래? (안 도망갈게 진짜로)",
    fakeHint: "힌트: 마우스 왼쪽 버튼을 손가락으로 꾸욱 누르시면 됩니다 ^^",
    hint: "5번 도망친 뒤 항복하는 척할 때 누르면 '훼이크'가 터지고 진짜 작은 버튼이 튀어나옵니다. 그걸 잡으세요!",
    mount(ctx) {
      const { arena, clamp, startTimerIfNeeded, addTroll, setDialogue, shakeArena, spawnFloat, advanceStage, addCleanup } = ctx;
      const rect = arena.getBoundingClientRect();
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "target-btn waiting";
      btn.textContent = "버튼 누르기";
      arena.appendChild(btn);

      let bw = btn.offsetWidth, bh = btn.offsetHeight;
      let bx = (rect.width - bw) / 2, by = (rect.height - bh) / 2;
      let dodges = 0, lastDodge = 0, surrendered = false, fakeSprung = false;
      const quips = [
        "ㅋㅋ 거짓말이지롱~",
        "어딜 만지려고? 손 씻고 오셨나요?",
        "벌써 세 번이나 따라왔어?",
        "아깝다! 1mm 차이였는데 ㅋㅋ",
        "에휴 알았어, 이제 진짜 안 도망갈게. 와서 눌러~",
      ];
      const place = (scale = 1) => { btn.style.transform = `translate3d(${Math.round(bx)}px, ${Math.round(by)}px, 0) scale(${scale})`; };
      place();

      const resize = new ResizeObserver(() => {
        bw = btn.offsetWidth;
        bh = btn.offsetHeight;
        const w = arena.clientWidth, h = arena.clientHeight;
        if (!dodges || surrendered) {
          bx = (w - bw) / 2;
          by = (h - bh) / 2;
        } else {
          bx = clamp(bx, 8, w - bw - 8);
          by = clamp(by, 8, h - bh - 16);
        }
        place(dodges >= 3 && !surrendered ? 0.86 : 1);
        const tiny = arena.querySelector(".is-tiny");
        if (tiny) tiny.style.transform = "translate3d(" + (w - tiny.offsetWidth - 14) + "px,16px,0)";
      });
      resize.observe(arena);
      addCleanup(() => resize.disconnect());

      const trail = document.createElement("span");
      trail.className = "escape-trail";
      trail.setAttribute("aria-hidden", "true");
      arena.prepend(trail);
      const doDodge = (mx, my) => {
        trail.textContent = ["슝!", "휙!", "쌩~", "폴짝!", "헉…"][dodges];
        trail.style.left = bx + bw / 2 + "px";
        trail.style.top = by + bh / 2 + "px";
        const a = arena.getBoundingClientRect();
        startTimerIfNeeded();
        btn.classList.remove("waiting");
        lastDodge = performance.now();
        dodges += 1;
        Sound.dodge();
        if (dodges >= 5) {
          surrendered = true;
          bx = (a.width - bw) / 2; by = (a.height - bh) / 2;
          btn.classList.add("is-tired");
          btn.textContent = "항복... 눌러줘";
          place(1);
          setDialogue(quips[4], "defeated");
          return;
        }
        bx = clamp(mx > a.width / 2 ? 16 + Math.random() * Math.max(20, a.width * 0.28) : a.width * 0.52 + Math.random() * Math.max(20, a.width * 0.34 - bw), 12, Math.max(12, a.width - bw - 12));
        by = clamp(my > a.height / 2 ? 16 + Math.random() * Math.max(20, a.height * 0.28) : a.height * 0.52 + Math.random() * Math.max(20, a.height * 0.34 - bh), 12, Math.max(12, a.height - bh - 12));
        place(dodges >= 3 ? 0.86 : 1);
        btn.textContent = "도망 중 " + dodges + " / 5";
        setDialogue(quips[Math.min(dodges - 1, 3)], "smug");
      };

      const onMove = (e) => {
        if (surrendered || e.pointerType === "touch") return;
        const a = arena.getBoundingClientRect();
        const mx = e.clientX - a.left, my = e.clientY - a.top;
        if (Math.hypot(mx - (bx + bw / 2), my - (by + bh / 2)) < 138 && performance.now() - lastDodge > 90) {
          doDodge(mx, my);
        }
      };

      let dodgedTap = false;
      btn.addEventListener("pointerdown", (e) => {
        dodgedTap = false;
        if (!surrendered && e.pointerType === "touch") {
          dodgedTap = true;
          e.preventDefault();
          startTimerIfNeeded();
          const a = arena.getBoundingClientRect();
          doDodge(e.clientX - a.left, e.clientY - a.top);
        }
      });

      btn.addEventListener("click", () => {
        startTimerIfNeeded();
        if (dodgedTap) return;
        if (!surrendered) return doDodge(bx + bw / 2, by + bh / 2);
        if (!fakeSprung) {
          trail.remove();
          fakeSprung = true; surrendered = true;
          Sound.sadTrombone(); shakeArena();
          spawnFloat("ㅋㅋ 훼이크!", bx + 40, by - 10);
          btn.classList.remove("is-tired"); btn.classList.add("is-locked"); btn.textContent = "속았지롱 ㅋㅋ";
          setDialogue("푸하하!! 항복한 줄 알았지?! 진짜는 저기 작은 애야!", "smug");

          const a = arena.getBoundingClientRect();
          const realBtn = document.createElement("button");
          realBtn.type = "button"; realBtn.className = "target-btn is-tiny"; realBtn.textContent = "진짜 버튼";
          let rx = a.width - 140, ry = 16, tinyDodges = 0;
          realBtn.style.transform = `translate3d(${Math.round(rx)}px, ${Math.round(ry)}px, 0)`;
          realBtn.addEventListener("pointerenter", (e) => {
            if (e.pointerType === "touch") return;
            if (tinyDodges < 2) {
              tinyDodges += 1; Sound.dodge();
              rx = tinyDodges === 1 ? 28 : a.width - 150; ry = a.height - 76;
              realBtn.style.transform = `translate3d(${Math.round(rx)}px, ${Math.round(ry)}px, 0)`;
              setDialogue(tinyDodges === 1 ? "어딜 잡아! 한 번만 더 피해볼까?" : "으악 이제 진짜 구석이다...", "smug");
            }
          });
          realBtn.addEventListener("click", () => { realBtn.disabled = true; spawnFloat("드디어!", rx + 20, ry); advanceStage(); });
          arena.appendChild(realBtn);
          return;
        }
        Sound.buzz(); addTroll("가짜라니까!", bx + 40, by - 10);
      });

      arena.addEventListener("pointermove", onMove);
      addCleanup(() => arena.removeEventListener("pointermove", onMove));
    },
  },

  // 2. 틀리면 섞어드림
  {
    title: "2단계: 틀리면 섞어드림",
    subtitle: "36개 중 오타 없는 진짜 '버튼 누르기'를 찾으세요. 단, 틀리면 위치가 섞입니다.",
    intro: "다 똑같아 보이지? 틀릴 때마다 친절하게 다시 섞어줄게 ^^",
    fakeHint: "힌트: 눈을 크게 뜨고 한글을 읽으세요.",
    hint: "오타 없는 '버튼 누르기'에 마우스를 올리면 1번만 옆 칸과 자리를 바꿉니다. 눈으로 따라가서 클릭하세요!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, shakeArena, spawnFloat, advanceStage } = ctx;
      const fakes = ["버톤 누르기", "버든 누르기", "버튼 누르가", "버튼 누르긔", "버튼 두르기", "버툰 누르기", "버턴 누르기", "버튼 누르키", "버튼 누르기.", "버튼 누를기"];
      const mocks = ["섞는다~", "ㅋㅋ 땡", "오타지롱", "다시 찾아!", "시력 검사"];
      const grid = document.createElement("div");
      grid.className = "clone-grid";
      arena.appendChild(grid);
      const total = 36;
      let realIdx = Math.floor(Math.random() * total);
      let swappedOnce = false;

      function buildGrid() {
        grid.innerHTML = "";
        for (let i = 0; i < total; i++) {
          const b = document.createElement("button");
          b.type = "button"; b.className = "clone-btn";
          const isReal = i === realIdx;
          b.textContent = isReal ? "버튼 누르기" : fakes[(i * 7 + realIdx) % fakes.length];
          if (isReal) {
            b.addEventListener("pointerenter", (event) => {
              if (event.pointerType === "touch") return;
              if (!swappedOnce) {
                swappedOnce = true; Sound.taunt();
                const columns = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
                realIdx = realIdx % columns === columns - 1 ? realIdx - 1 : realIdx + 1;
                setDialogue("어?! 들켰네? 옆 칸이랑 자리만 슬쩍 바꿀게~ ㅋㅋ", "smug");
                buildGrid();
              }
            });
          }
          b.addEventListener("click", (e) => {
            startTimerIfNeeded();
            const r = arena.getBoundingClientRect();
            if (isReal) { b.disabled = true; spawnFloat("눈썰미 ㄷㄷ", e.clientX - r.left - 30, e.clientY - r.top - 10); advanceStage(); }
            else {
              Sound.buzz(); shakeArena();
              addTroll(mocks[Math.floor(Math.random() * mocks.length)], e.clientX - r.left - 24, e.clientY - r.top - 12);
              setDialogue("틀렸지롱~ 룰에 따라 36개 전부 다시 섞어드렸습니다 ^^", "smug");
              realIdx = Math.floor(Math.random() * total);
              buildGrid();
            }
          });
          grid.appendChild(b);
        }
      }
      buildGrid();
    },
  },

  // 3. 팝업 지옥
  {
    title: "3단계: 팝업 지옥 (증식 주의)",
    subtitle: "팝업을 치우고 빨간 버튼을 누르세요. 아무 버튼이나 막 누르면 일이 커집니다.",
    intro: "동의 버튼을 누르면 더 좋은 팝업을 2배로 드립니다!",
    fakeHint: "힌트: 동의 버튼을 10번 누르면 포기할지도... (거짓말)",
    hint: "검은 버튼을 누르면 팝업이 증식합니다! ✕로 닫거나 창을 드래그해 치운 뒤, 마지막 '99.9% 로딩' 배너도 두 번 클릭해서 떼어내세요.",
    mount(ctx) {
      const { arena, clamp, startTimerIfNeeded, addTroll, setDialogue, shakeArena, spawnFloat, advanceStage } = ctx;
      const rect = arena.getBoundingClientRect();
      const bx = (rect.width - 168) / 2, by = (rect.height - 60) / 2;
      const btn = document.createElement("button");
      btn.type = "button"; btn.className = "target-btn"; btn.textContent = "버튼 누르기";
      btn.style.transform = `translate3d(${Math.round(bx)}px, ${Math.round(by)}px, 0)`;
      btn.addEventListener("click", () => { startTimerIfNeeded(); btn.disabled = true; spawnFloat("탈출!", bx + 60, by); advanceStage(); });
      arena.appendChild(btn);

      const tape = document.createElement("button");
      tape.type = "button"; tape.className = "fake-tape";
      tape.textContent = "버튼 로딩 중... 99.9% (클릭 금지)";
      tape.style.transform = `translate3d(${Math.round(bx - 42)}px, ${Math.round(by + 6)}px, 0) rotate(-3deg)`;
      let tapeTaps = 0;
      tape.addEventListener("click", () => {
        startTimerIfNeeded(); tapeTaps += 1;
        if (tapeTaps === 1) {
          Sound.clank(); tape.textContent = "로딩 중... 99.99% (진짜 거의 다 됨)";
          tape.style.transform = `translate3d(${Math.round(bx - 42)}px, ${Math.round(by + 6)}px, 0) rotate(4deg)`;
          setDialogue("어딜 떼려고! 지금 99.99%라고요!", "smug");
        } else { Sound.unlock(); tape.remove(); setDialogue("으악 테이프를 뜯어버렸어!!", "defeated"); }
      });
      arena.appendChild(tape);

      let zTop = 30;
      const spawnCard = (data, dx, dy, runawayX = false) => {
        const card = document.createElement("div"); card.className = "troll-card";
        let cx = clamp((rect.width - 330) / 2 + dx, 12, Math.max(12, rect.width - 342));
        let cy = clamp((rect.height - 170) / 2 + dy, 12, Math.max(12, rect.height - 180));
        card.style.zIndex = String(++zTop);
        card.style.transform = `translate3d(${Math.round(cx)}px, ${Math.round(cy)}px, 0)`;
        card.innerHTML = `<div class="troll-card-head"><span class="troll-card-title">${data.title}</span><button type="button" class="troll-close" aria-label="창 닫기">✕</button></div><p class="troll-card-body">${data.body}</p><div class="troll-card-actions"><button type="button" class="mini-btn is-primary">${data.cta}</button></div>`;
        const closeBtn = card.querySelector(".troll-close"), fakeBtn = card.querySelector(".mini-btn");
        let xDodged = false;
        closeBtn.addEventListener("pointerenter", () => {
          if (runawayX && !xDodged) { xDodged = true; Sound.dodge(); closeBtn.style.transform = "translate3d(-180px, 0, 0)"; setDialogue("ㅋㅋ X 버튼도 다리가 달렸거든요~", "smug"); }
        });
        closeBtn.addEventListener("click", (e) => { e.stopPropagation(); startTimerIfNeeded(); Sound.click(); card.remove(); });
        fakeBtn.addEventListener("click", (e) => {
          e.stopPropagation(); startTimerIfNeeded(); Sound.taunt(); shakeArena();
          const r = arena.getBoundingClientRect();
          addTroll("팝업 증식!", e.clientX - r.left - 24, e.clientY - r.top - 12);
          setDialogue("감사합니다! 동의해주셔서 보너스 팝업 2개 더 띄워드렸어요 ^^", "smug");
          for (let k = 0; k < 2; k++) spawnCard({ title: "보너스 광고 당첨!", body: "아까 검은 버튼을 누르신 덕분에 무료 팝업이 도착했습니다.", cta: "또 받기" }, (Math.random() - 0.5) * 180, (Math.random() - 0.5) * 120, false);
        });
        let dragging = false, ox = 0, oy = 0;
        card.addEventListener("pointerdown", (e) => { if (e.target.closest("button")) return; dragging = true; card.style.zIndex = String(++zTop); ox = e.clientX - cx; oy = e.clientY - cy; card.setPointerCapture(e.pointerId); });
        card.addEventListener("pointermove", (e) => { if (!dragging) return; cx = e.clientX - ox; cy = e.clientY - oy; card.style.transform = `translate3d(${Math.round(cx)}px, ${Math.round(cy)}px, 0)`; });
        card.addEventListener("pointerup", () => { dragging = false; });
        arena.appendChild(card);
      };
      [
        { title: "긴급 시스템 알림", body: "지금 버튼을 누르면 개발자가 울 수도 있습니다.", cta: "개발자 위로하기", dx: -26, dy: -34, rx: false },
        { title: "로봇 확인", body: "당신이 로봇이 아니라면 절대 아래 버튼을 누르지 마세요.", cta: "저는 로봇입니다", dx: 24, dy: 20, rx: false },
        { title: "VIP 뉴스레터", body: "매일 새벽 3시 버튼 안부 문자를 받으시겠습니까?", cta: "무조건 받기", dx: -12, dy: 6, rx: true },
        { title: "쿠키 14,820개 동의", body: "초코칩 쿠키를 포함한 모든 추적 쿠키에 동의하세요.", cta: "전부 다 동의", dx: 4, dy: -10, rx: true },
      ].forEach((c) => spawnCard(c, c.dx, c.dy, c.rx));
    },
  },

  // 4. 굳게 잠긴 버튼
  {
    title: "4단계: 굳게 잠긴 버튼",
    subtitle: "버튼에 자물쇠가 채워졌습니다. 페이지 구석구석을 뒤져 열쇠를 찾아보세요.",
    intro: "열쇠 없이 누르겠다고? 절대 못 열지~ (아래쪽은 보지 마)",
    fakeHint: "힌트: 자물쇠를 100번 클릭하면 부서질지도 모릅니다. (안 부서짐)",
    hint: "아래 바닥글의 열쇠는 1회용 불량품입니다! 부러지고 나면 맨 위 왼쪽 제목 옆에 생기는 '진짜 열쇠'를 끌어다 놓으세요.",
    mount(ctx) {
      const { arena, brandGroup, footerNote, clamp, startTimerIfNeeded, addTroll, setDialogue, shakeArena, spawnFloat, advanceStage, addCleanup } = ctx;
      const rect = arena.getBoundingClientRect();
      const cage = document.createElement("div"); cage.className = "lock-cage";
      let cx = (rect.width - 180) / 2, cy = (rect.height - 96) / 2;
      cage.style.transform = `translate3d(${Math.round(cx)}px, ${Math.round(cy)}px, 0)`;
      const badge = document.createElement("div"); badge.className = "lock-badge";
      badge.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg><span>잠금 상태</span>`;
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "target-btn is-locked"; btn.style.position = "relative"; btn.textContent = "잠겨 있음";
      let unlocked = false, postUnlockDodge = false;

      btn.addEventListener("pointerenter", () => {
        if (unlocked && !postUnlockDodge) {
          postUnlockDodge = true; Sound.dodge();
          cx = clamp(cx + 170, 20, rect.width - 200);
          cage.style.transform = `translate3d(${Math.round(cx)}px, ${Math.round(cy)}px, 0)`;
          setDialogue("잠금만 풀렸지 가만히 있어준다곤 안 했어! ㅋㅋ", "smug");
        }
      });
      btn.addEventListener("click", () => {
        startTimerIfNeeded();
        if (!unlocked) { Sound.clank(); shakeArena(); addTroll("철컹!", cx + 70, cy); setDialogue("철컹! 맨손으로 자물쇠를 뜯으려고요? 어림없지~", "smug"); }
        else { btn.disabled = true; spawnFloat("해제 성공!", cx + 55, cy); advanceStage(); }
      });
      cage.appendChild(badge); cage.appendChild(btn); arena.appendChild(cage);

      const createdKeys = [];
      function makeKey(label, isReal, parentEl) {
        const keyEl = document.createElement("span"); keyEl.className = "key-token"; keyEl.setAttribute("role", "button"); keyEl.setAttribute("tabindex", "0");
        keyEl.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg><span>${label}</span>`;
        parentEl.appendChild(keyEl); createdKeys.push(keyEl);
        let dragging = false, moved = false;
        keyEl.addEventListener("pointerdown", (e) => { startTimerIfNeeded(); dragging = true; moved = false; keyEl.classList.add("is-dragging"); keyEl.style.left = `${e.clientX - 34}px`; keyEl.style.top = `${e.clientY - 16}px`; keyEl.setPointerCapture(e.pointerId); });
        keyEl.addEventListener("pointermove", (e) => { if (!dragging) return; moved = true; keyEl.style.left = `${e.clientX - 34}px`; keyEl.style.top = `${e.clientY - 16}px`; });
        keyEl.addEventListener("pointercancel", () => {
          dragging = false;
          keyEl.classList.remove("is-dragging");
          keyEl.style.left = keyEl.style.top = "";
        });
        keyEl.addEventListener("pointerup", (e) => {
          if (!dragging) return; dragging = false; keyEl.classList.remove("is-dragging"); keyEl.style.left = ""; keyEl.style.top = "";
          if (!moved) { setDialogue("클릭 말고 자물쇠 위로 드래그해서 꽂아보세요!", "smug"); return; }
          const br = btn.getBoundingClientRect();
          if (e.clientX < br.left - 28 || e.clientX > br.right + 28 || e.clientY < br.top - 28 || e.clientY > br.bottom + 28 || unlocked) return;
          if (!isReal) {
            Sound.snap(); shakeArena(); keyEl.remove(); ctx.spawnFloat("뚝! 부러짐", cx + 60, cy - 8);
            setDialogue("앗! 방금 그거 싸구려라 부러졌네 ㅋㅋ 진짜 열쇠는 맨 위 제목 옆에 있어!", "smug");
            makeKey("진짜 열쇠", true, brandGroup);
          } else {
            unlocked = true; Sound.unlock(); keyEl.remove(); btn.classList.remove("is-locked"); btn.textContent = "버튼 누르기"; badge.innerHTML = `<span>잠금 해제됨</span>`;
            setDialogue("으악!! 제목 옆에 숨긴 것까지 찾아오다니!", "defeated");
          }
        });
      }
      footerNote.innerHTML = `<span>규칙은 단 하나: 진짜 버튼을 클릭하세요.</span>`;
      makeKey("열쇠", false, footerNote);
      addCleanup(() => createdKeys.forEach((k) => k.remove()));
    },
  },

  // 5. 버튼 DIY 조립 키트
  {
    title: "5단계: 버튼 DIY 조립 키트",
    subtitle: "버튼이 산산조각 났습니다. 순서대로 [버][튼][누르][기]를 조립해서 누르세요.",
    intro: "직접 만들어서 눌러야 제맛이지~ 아, 검은 '취소' 조각은 절대 넣지 마 ^^",
    fakeHint: "힌트: 설명서는 스웨덴어로 되어 있어서 분실했습니다.",
    hint: "'버', '튼', '누르', '기' 빨간 조각 4개를 가운데 점선 칸에 순서대로 드래그해서 끼워 넣으세요!",
    mount(ctx) {
      const { arena, clamp, startTimerIfNeeded, addTroll, setDialogue, shakeArena, advanceStage } = ctx;
      const rect = arena.getBoundingClientRect();
      const order = ["버", "튼", "누르", "기"];
      const board = document.createElement("div"); board.className = "assembly-board";
      const slots = order.map((_, idx) => { const s = document.createElement("div"); s.className = "assembly-slot"; s.textContent = String(idx + 1); board.appendChild(s); return s; });
      arena.appendChild(board);

      let filledCount = 0;
      const piecesDef = [
        { label: "버", slot: 0, x: 48, y: 46, trap: false },
        { label: "튼", slot: 1, x: Math.max(120, rect.width - 130), y: 54, trap: false },
        { label: "누르", slot: 2, x: 70, y: rect.height - 96, trap: false },
        { label: "기", slot: 3, x: Math.max(120, rect.width - 150), y: rect.height - 90, trap: false },
        { label: "취소", slot: -1, x: rect.width / 2 - 33, y: 36, trap: true },
      ];
      const pieceEls = [];
      function spawnPieces() {
        pieceEls.forEach((el) => el.remove()); pieceEls.length = 0; filledCount = 0;
        slots.forEach((s, i) => { s.classList.remove("is-filled"); s.textContent = String(i + 1); });
        piecesDef.forEach((def) => {
          const p = document.createElement("div"); p.className = "assembly-piece" + (def.trap ? " is-trap" : ""); p.textContent = def.label;
          let px = clamp(def.x, 16, rect.width - 84), py = clamp(def.y, 16, rect.height - 70), dodged = false;
          p.style.transform = `translate3d(${Math.round(px)}px, ${Math.round(py)}px, 0)`;
          let dragging = false, ox = 0, oy = 0;
          p.addEventListener("pointerenter", e => {
            if (e.pointerType === "touch") return;
            if (def.slot === 3 && !dodged && filledCount >= 3) {
              dodged = true; Sound.dodge(); px = px > rect.width / 2 ? 40 : rect.width - 110; py = 40;
              p.style.transform = `translate3d(${Math.round(px)}px, ${Math.round(py)}px, 0)`;
              setDialogue("마지막 조각은 공짜로 못 주지~ ㅋㅋ", "smug");
            }
          });
          p.addEventListener("pointerdown", (e) => { startTimerIfNeeded(); dragging = true; const a = arena.getBoundingClientRect(); ox = e.clientX - a.left - px; oy = e.clientY - a.top - py; p.setPointerCapture(e.pointerId); p.style.zIndex = "30"; });
          p.addEventListener("pointermove", (e) => { if (!dragging) return; const a = arena.getBoundingClientRect(); px = clamp(e.clientX - a.left - ox, 6, a.width - 72); py = clamp(e.clientY - a.top - oy, 6, a.height - 58); p.style.transform = `translate3d(${Math.round(px)}px, ${Math.round(py)}px, 0)`; });
          p.addEventListener("pointercancel", () => { dragging = false; p.style.zIndex = "10"; });
          p.addEventListener("pointerup", (e) => {
            if (!dragging) return; dragging = false; p.style.zIndex = "10";
            const br = board.getBoundingClientRect();
            if (e.clientX < br.left || e.clientX > br.right || e.clientY < br.top || e.clientY > br.bottom) return;
            if (def.trap) { Sound.sadTrombone(); shakeArena(); addTroll("조립 취소됨!", rect.width / 2 - 40, rect.height / 2 - 40); setDialogue("푸하하!! '취소'를 조립해서 전부 초기화됐네 ㅋㅋㅋ", "smug"); spawnPieces(); return; }
            const targetSlot = slots[def.slot], sr = targetSlot.getBoundingClientRect();
            if (Math.abs(e.clientX - (sr.left + sr.width / 2)) < 75 && Math.abs(e.clientY - (sr.top + sr.height / 2)) < 65) {
              Sound.click(); targetSlot.classList.add("is-filled"); targetSlot.textContent = def.label; p.remove(); filledCount += 1;
              if (filledCount === 4) {
                Sound.unlock(); board.remove(); pieceEls.forEach((el) => el.remove());
                const doneBtn = document.createElement("button"); doneBtn.type = "button"; doneBtn.className = "target-btn"; doneBtn.textContent = "버튼 누르기";
                doneBtn.style.transform = `translate3d(${Math.round((rect.width - 168) / 2)}px, ${Math.round((rect.height - 60) / 2)}px, 0)`;
                doneBtn.addEventListener("click", () => { doneBtn.disabled = true; advanceStage(); });
                arena.appendChild(doneBtn); setDialogue("오, 진짜 조립했네?! 얼른 눌러봐!", "defeated");
              }
            } else { Sound.buzz(); addTroll("자리 틀림!", px, py - 10); setDialogue(`순서가 틀렸어! '${def.label}'은 ${def.slot + 1}번 칸이야.`, "smug"); }
          });
          arena.appendChild(p); pieceEls.push(p);
        });
      }
      spawnPieces();
    },
  },

  // 6. 무궁화 꽃이 피었습니다
  {
    title: "6단계: 무궁화 꽃이 피었습니다",
    subtitle: "안 볼 때만 움직이거나 터치하세요. 걸리면 출발선에서 다시 시작하세요.",
    intro: "무궁화 꽃이 피었습니다~ 빨간불에 1픽셀이라도 움직이면 바로 걸린다!",
    fakeHint: "힌트: 마우스에서 손을 떼고 숨도 참으세요.",
    hint: "'안 보는 중'일 때 오른쪽 버튼으로 커서를 옮기고, '감시 중!'으로 바뀌면 마우스를 완전히 멈추세요!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, shakeArena, advanceStage, addCleanup } = ctx;
      arena.classList.add("is-touch-drag");
      const r = arena.getBoundingClientRect();
      const zone = document.createElement("div"); zone.className = "rlgl-zone";
      zone.innerHTML = `<span>출발선</span><span style="font-size:0.72rem;margin-top:4px;opacity:0.8">걸리면 여기 터치</span>`;
      zone.addEventListener("pointerdown", () => {
        if (busted) { busted = false; btn.classList.remove("is-locked"); btn.textContent = "버튼 누르기"; setDialogue("좋아 출발선 복귀 확인! 다시 도전해봐~", "normal"); }
      });
      arena.appendChild(zone);
      const eyeBox = document.createElement("div"); eyeBox.className = "rlgl-eye-box"; eyeBox.textContent = "안 보는 중 — 움직여도 됨";
      arena.appendChild(eyeBox);
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "target-btn"; btn.textContent = "버튼 누르기";
      const bx = Math.min(r.width - 164, Math.max(160, r.width - 200)), by = (r.height - 60) / 2;
      btn.style.transform = `translate3d(${Math.round(bx)}px, ${Math.round(by)}px, 0)`;
      arena.appendChild(btn);

      let watching = false, busted = false, lastX = null, lastY = null, switchTimer = null;
      function scheduleToggle() {
        switchTimer = setTimeout(() => {
          watching = !watching; lastX = null; lastY = null;
          if (watching) { Sound.alarm(); eyeBox.classList.add("is-watching"); eyeBox.textContent = "감시 중! 절대 움직이지 마!"; setDialogue("딱 걸려라~ 움직이기만 해봐!", "smug"); }
          else { Sound.click(); eyeBox.classList.remove("is-watching"); eyeBox.textContent = "안 보는 중 — 지금 움직여!"; }
          scheduleToggle();
        }, watching ? 1300 + Math.random() * 700 : 1200 + Math.random() * 800);
      }
      scheduleToggle();

      const onMove = (e) => {
        startTimerIfNeeded();
        const a = arena.getBoundingClientRect();
        const mx = e.clientX - a.left, my = e.clientY - a.top;
        if (busted) {
          if (mx < 128) { busted = false; btn.classList.remove("is-locked"); btn.textContent = "버튼 누르기"; setDialogue("좋아 출발선 복귀 확인! 다시 도전해봐~", "normal"); }
          return;
        }
        if (watching) {
          if (lastX === null) { lastX = mx; lastY = my; return; }
          if (Math.hypot(mx - lastX, my - lastY) > 12) {
            busted = true; Sound.sadTrombone(); shakeArena(); btn.classList.add("is-locked"); btn.textContent = "출발선 복귀!";
            addTroll("움직였다!!", mx - 30, my - 20); setDialogue("ㅋㅋㅋ 움직였네!! 왼쪽 초록 출발선 찍고 다시 와!", "smug");
          }
        }
      };

      btn.addEventListener("click", () => {
        startTimerIfNeeded();
        if (busted || watching) {
          busted = true; Sound.sadTrombone(); shakeArena(); btn.classList.add("is-locked"); btn.textContent = "출발선 복귀!";
          addTroll("걸렸다!", bx, by - 14); setDialogue("눈 뜨고 보는데 대놓고 누르네?! 출발선으로!", "smug"); return;
        }
        btn.disabled = true; clearTimeout(switchTimer); advanceStage();
      });
      arena.addEventListener("pointermove", onMove);
      arena.addEventListener("pointerdown", onMove);
      addCleanup(() => { arena.removeEventListener("pointerdown", onMove); clearTimeout(switchTimer); arena.removeEventListener("pointermove", onMove); });
    },
  },

  // 7. 깊은 잠에 빠진 버튼
  {
    title: "7단계: 깊은 잠에 빠진 버튼",
    subtitle: "버튼이 자고 있어서 클릭이 안 먹힙니다. 소음 게이지를 100%까지 채워 깨우세요!",
    intro: "쿨쿨... Zzz... 5분만 더 잘래... 깨우지 마...",
    fakeHint: "힌트: 자장가를 불러주면 더 깊게 잡니다.",
    hint: "아래 '경적 울리기' 버튼을 빠르게 연타해서 소음 게이지를 100%로 채우세요! ('조용히 시키기'는 함정!)",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, advanceStage, addCleanup } = ctx;
      const rect = arena.getBoundingClientRect();
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "target-btn is-locked"; btn.textContent = "쿨쿨... Zzz";
      const bx = (rect.width - 168) / 2, by = 92;
      btn.style.transform = `translate3d(${Math.round(bx)}px, ${Math.round(by)}px, 0)`;
      arena.appendChild(btn);

      const panel = document.createElement("div"); panel.className = "sleep-panel";
      panel.innerHTML = `<div class="sleep-row"><span style="font-weight:700;font-size:0.9rem">기상 소음 게이지</span><span class="hud-value" id="noise-val">0%</span></div><div class="sleep-meter-track"><div class="sleep-meter-fill" id="noise-fill" style="transform:scaleX(0)"></div></div><div class="sleep-row"><button type="button" class="ghost-btn" id="btn-horn">경적 울리기 (연타!)</button><button type="button" class="ghost-btn is-hidden" id="btn-mute-trap">조용히 시키기</button></div>`;
      arena.appendChild(panel);
      const noiseVal = panel.querySelector("#noise-val"), noiseFill = panel.querySelector("#noise-fill"), btnHorn = panel.querySelector("#btn-horn"), btnMuteTrap = panel.querySelector("#btn-mute-trap");
      let noise = 0, awake = false;
      const syncNoise = () => { noiseVal.textContent = `${Math.round(noise)}%`; noiseFill.style.transform = `scaleX(${noise / 100})`; if (noise > 48 && !awake) btnMuteTrap.classList.remove("is-hidden"); };

      btnHorn.addEventListener("click", () => {
        startTimerIfNeeded(); if (awake) return;
        Sound.horn(); noise = Math.min(100, noise + 14); syncNoise();
        btn.style.transform = `translate3d(${Math.round(bx + (Math.random() - 0.5) * 14)}px, ${Math.round(by)}px, 0)`;
        if (noise >= 100) {
          awake = true; Sound.unlock(); btn.classList.remove("is-locked"); btn.textContent = "으악! 깼어!";
          btn.style.transform = `translate3d(${Math.round(bx)}px, ${Math.round(by - 20)}px, 0)`; panel.remove();
          setDialogue("으아악 시끄러워!! 일어났다고! 이제 누르면 되잖아!!", "defeated");
        } else if (noise > 60) setDialogue("음냐... 시끄러워... 알람 끄고 싶다...", "smug");
      });
      btnMuteTrap.addEventListener("click", () => { Sound.sadTrombone(); noise = 0; syncNoise(); addTroll("다시 잠듦 ㅋㅋ", rect.width / 2 - 40, 180); setDialogue("고마워~ 조용하니까 꿀잠 자네 Zzz (게이지 0%)", "smug"); });
      btn.addEventListener("click", () => { startTimerIfNeeded(); if (!awake) { Sound.buzz(); addTroll("Zzz...", bx + 60, by - 10); setDialogue("쿨쿨... 아무리 눌러도 안 들려요...", "smug"); } else { btn.disabled = true; advanceStage(); } });
      const decay = setInterval(() => { if (!awake && noise > 0) { noise = Math.max(0, noise - 3.6); syncNoise(); } }, 120);
      addCleanup(() => clearInterval(decay));
    },
  },

  // 8. NEW: 색맹 테스트
  {
    title: "8단계: 극한 색감 테스트",
    subtitle: "25개의 버튼 중 색깔이 미묘하게 다른 진짜 버튼 1개를 찾으세요.",
    intro: "다 똑같은 빨강 같지? 절대 시력자만 찾을 수 있지롱~",
    fakeHint: "힌트: 모니터 색온도를 조절해도 소용없습니다.",
    hint: "25개 중 살짝 더 밝은 주황빛이 도는 1개가 진짜입니다! 틀리면 색과 위치가 바뀝니다.",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, shakeArena, spawnFloat, advanceStage } = ctx;
      const grid = document.createElement("div"); grid.className = "color-grid";
      arena.appendChild(grid);
      const palettes = [
        { base: "#dc3a2b", odd: "#ee5a3e" },
        { base: "#22804d", odd: "#339d62" },
        { base: "#c97b18", odd: "#e2982e" },
      ];
      let palIdx = 0;
      let oddIdx = Math.floor(Math.random() * 25);

      function render() {
        grid.innerHTML = "";
        const pal = palettes[palIdx % palettes.length];
        for (let i = 0; i < 25; i++) {
          const b = document.createElement("button"); b.type = "button"; b.className = "color-tile";
          b.style.backgroundColor = i === oddIdx ? pal.odd : pal.base;
          b.textContent = "버튼";
          b.addEventListener("click", (e) => {
            startTimerIfNeeded();
            const r = arena.getBoundingClientRect();
            if (i === oddIdx) { b.disabled = true; spawnFloat("매의 눈!", e.clientX - r.left - 24, e.clientY - r.top - 10); advanceStage(); }
            else {
              Sound.buzz(); shakeArena();
              addTroll("색맹ㅋㅋ", e.clientX - r.left - 24, e.clientY - r.top - 10);
              setDialogue("땡! 틀렸으니 색깔도 바꾸고 위치도 섞어드림 ^^", "smug");
              palIdx += 1; oddIdx = Math.floor(Math.random() * 25); render();
            }
          });
          grid.appendChild(b);
        }
      }
      render();
    },
  },

  // 9. NEW: 가짜 커서 15마리
  {
    title: "9단계: 가짜 커서 대침공",
    subtitle: "내 진짜 커서가 어딨는지 헷갈리시죠? 침착하게 진짜 버튼을 누르세요.",
    intro: "커서가 16개면 16배로 누르기 쉽겠네? ㅋㅋㅋ",
    fakeHint: "힌트: 진짜 커서는 모니터 중앙에... 아닐 수도 있습니다.",
    hint: "가짜 커서 15마리는 무시하세요! 진짜 버튼은 마우스를 처음 올릴 때 1번만 반대편으로 이동하고 그다음엔 잡힙니다.",
    mount(ctx) {
      const { arena, clamp, createCursorSvg, startTimerIfNeeded, setDialogue, advanceStage, addCleanup } = ctx;
      const r = arena.getBoundingClientRect();
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "target-btn"; btn.textContent = "버튼 누르기";
      let bx = (r.width - 168) / 2, by = (r.height - 60) / 2, jumped = false;
      btn.style.transform = `translate3d(${Math.round(bx)}px, ${Math.round(by)}px, 0)`;
      btn.addEventListener("pointerenter", () => {
        if (!jumped) {
          jumped = true; Sound.dodge();
          bx = r.width - 210; by = r.height - 95;
          btn.style.transform = `translate3d(${Math.round(bx)}px, ${Math.round(by)}px, 0)`;
          setDialogue("어, 진짜 커서 찾았네? 그럼 한 번만 도망갈게!", "smug");
        }
      });
      btn.addEventListener("click", () => { startTimerIfNeeded(); btn.disabled = true; advanceStage(); });
      arena.appendChild(btn);

      const swarm = Array.from({ length: 15 }, (_, i) => {
        const el = createCursorSvg();
        arena.appendChild(el);
        return { el, dx: (Math.random() - 0.5) * 440, dy: (Math.random() - 0.5) * 280, dir: i % 2 === 0 ? 1 : -1 };
      });
      const onMove = (e) => {
        const a = arena.getBoundingClientRect();
        const mx = e.clientX - a.left, my = e.clientY - a.top;
        swarm.forEach((s) => {
          const fx = clamp(s.dir > 0 ? mx + s.dx : a.width - mx + s.dx * 0.4, 8, a.width - 22);
          const fy = clamp(s.dir > 0 ? my + s.dy : a.height - my + s.dy * 0.4, 8, a.height - 22);
          s.el.style.transform = `translate3d(${Math.round(fx)}px, ${Math.round(fy)}px, 0)`;
        });
      };
      arena.addEventListener("pointermove", onMove);
      addCleanup(() => arena.removeEventListener("pointermove", onMove));
    },
  },

  // 10. NEW: 1장 중간보스 — 3단 변신 버튼
  {
    title: "10단계: 1장 보스 — 3단 변신 버튼",
    subtitle: "3번 맞혀야 쓰러집니다. 매번 다른 패턴으로 변신합니다!",
    intro: "1장 마지막 관문이다! 내 3단 변신을 견딜 수 있을까?",
    fakeHint: "힌트: 3번 누르면 끝납니다. 간단하죠?",
    hint: "1타(가짜 2개 피하기) → 2타(회전 궤도) → 3타(초소형 버튼) 순서대로 3번 명중시키세요!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, shakeArena, spawnFloat, advanceStage, addCleanup } = ctx;
      const hud = document.createElement("div"); hud.className = "boss-hud";
      hud.innerHTML = `<span class="boss-name">1장 BOSS</span><div class="boss-bar-track"><div class="boss-bar-fill" id="b1-fill"></div></div><span class="hud-value" id="b1-hp">3 / 3</span>`;
      arena.appendChild(hud);
      const fill = hud.querySelector("#b1-fill"), hpTxt = hud.querySelector("#b1-hp");
      let hp = 3, rafId = null;

      function renderPhase() {
        arena.querySelectorAll(".target-btn").forEach((n) => n.remove());
        if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
        const r = arena.getBoundingClientRect();
        fill.style.transform = `scaleX(${hp / 3})`;
        hpTxt.textContent = `${hp} / 3`;

        if (hp === 3) {
          const isNarrow = r.width < 560;
          const spots = isNarrow
            ? [{ x: (r.width - 150) / 2, y: 78 }, { x: (r.width - 150) / 2, y: 162 }, { x: (r.width - 150) / 2, y: 246 }]
            : [{ x: 40, y: r.height / 2 - 30 }, { x: (r.width - 168) / 2, y: r.height / 2 - 30 }, { x: r.width - 208, y: r.height / 2 - 30 }];
          const realI = Math.floor(Math.random() * 3);
          spots.forEach((pt, idx) => {
            const b = document.createElement("button"); b.type = "button"; b.className = "target-btn";
            b.textContent = idx === realI ? "진짜 보스" : "분신 보스";
            b.style.transform = `translate3d(${Math.round(pt.x)}px, ${Math.round(pt.y)}px, 0)`;
            b.addEventListener("click", () => {
              startTimerIfNeeded();
              if (idx === realI) { hp = 2; Sound.hit(); shakeArena(); setDialogue("크윽 1타! 이제 2단계 회전 모드다!", "smug"); renderPhase(); }
              else { Sound.buzz(); addTroll("분신!", pt.x + 40, pt.y - 12); setDialogue("그건 분신이잖아! 글자 좀 읽어!", "smug"); }
            });
            arena.appendChild(b);
          });
        } else if (hp === 2) {
          const b = document.createElement("button"); b.type = "button"; b.className = "target-btn"; b.textContent = "회전 보스";
          arena.appendChild(b);
          let t = 0, last = performance.now();
          const radX = Math.min(155, r.width * 0.26), radY = Math.min(105, r.height * 0.25);
          const tick = (now) => {
            t += Math.min(0.032, (now - last) / 1000) * 2.4; last = now;
            const cx = r.width / 2 + Math.cos(t) * radX - 78, cy = r.height / 2 + Math.sin(t) * radY - 18;
            b.style.transform = `translate3d(${Math.round(cx)}px, ${Math.round(cy)}px, 0)`;
            rafId = requestAnimationFrame(tick);
          };
          rafId = requestAnimationFrame(tick);
          b.addEventListener("click", () => { hp = 1; Sound.hit(); shakeArena(); setDialogue("으악 2타! 마지막 초소형 모드 발동!", "defeated"); renderPhase(); });
        } else if (hp === 1) {
          const b = document.createElement("button"); b.type = "button"; b.className = "target-btn is-tiny is-tired"; b.textContent = "마지막 1HP";
          let bx = 80, by = 90, dodges = 0;
          b.style.transform = `translate3d(${bx}px, ${by}px, 0)`;
          b.addEventListener("pointerenter", () => {
            if (dodges < 2) {
              dodges += 1; Sound.dodge();
              bx = dodges === 1 ? r.width - 150 : r.width / 2 - 56;
              by = dodges === 1 ? r.height - 90 : r.height / 2;
              b.style.transform = `translate3d(${Math.round(bx)}px, ${Math.round(by)}px, 0)`;
            }
          });
          b.addEventListener("click", () => { b.disabled = true; Sound.hit(); spawnFloat("1장 클리어!", bx, by - 10); advanceStage(); });
          arena.appendChild(b);
        }
      }
      renderPhase();
      addCleanup(() => { if (rafId) cancelAnimationFrame(rafId); });
    },
  },
];
