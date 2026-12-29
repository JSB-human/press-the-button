// Chapter 5: 최후의 발악 (Stages 41-50)
window.STAGES_CH5 = [
  // 41. 클릭 반사
  {
    title: "41단계: 무적 반사 버튼",
    subtitle: "누를 때마다 '반사!'를 외치며 튕겨냅니다. 목이 쉴 때까지 계속 눌러보세요.",
    intro: "5장 진입! 반사! 반사! 무지개 반사!!",
    fakeHint: "힌트: 6번쯤 누르면 버튼도 목이 아픕니다.",
    hint: "도망가는 버튼을 끈질기게 6번 클릭하면 목이 쉬어서 항복합니다!",
    mount(ctx) {
      const { arena, clamp, startTimerIfNeeded, addTroll, setDialogue, shakeArena, advanceStage } = ctx;
      const r = arena.getBoundingClientRect();
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "target-btn"; btn.textContent = "반사 버튼";
      let bx = (r.width - 168) / 2, by = (r.height - 60) / 2, hits = 0;
      const lines = ["반사!", "무지개 반사!", "우주 반사!", "반사 반사!", "켁... 목 아파... 한 번만 더 누르면..."];
      const place = () => { btn.style.transform = `translate3d(${Math.round(bx)}px, ${Math.round(by)}px, 0)`; };
      place();
      btn.addEventListener("click", () => {
        startTimerIfNeeded(); hits += 1;
        if (hits <= 5) {
          Sound.boing(); shakeArena(); addTroll(lines[hits - 1], bx + 40, by - 10);
          bx = clamp(24 + Math.random() * (r.width - 216), 20, r.width - 188);
          by = clamp(24 + Math.random() * (r.height - 108), 20, r.height - 80);
          if (hits === 5) { btn.classList.add("is-tired"); btn.textContent = "목 쉬었다..."; }
          place(); setDialogue(lines[hits - 1], hits === 5 ? "defeated" : "smug");
        } else { btn.disabled = true; advanceStage(); }
      });
      arena.appendChild(btn);
    },
  },

  // 42. 광고 5초 스킵 지옥
  {
    title: "42단계: 광고 건너뛰기 지옥",
    subtitle: "5초 뒤에 광고를 건너뛸 수 있습니다... 근데 시간이 점점 느려집니다.",
    intro: "5초만 기다리세요~ 0.9초... 0.89초... 0.889초...",
    fakeHint: "힌트: 제논의 역설 때문에 영원히 0초가 안 됩니다.",
    hint: "기다릴 필요 없어요. 게임 속 보험 창 오른쪽 위 ‘✕’를 누르세요!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, advanceStage, addCleanup } = ctx;
      const card = document.createElement("div"); card.className = "center-card";
      card.innerHTML = `<div style="width:100%;display:flex;justify-content:space-between;align-items:center"><span class="lock-badge">AD · 스폰서 광고</span><button type="button" class="troll-close" id="ad-x" title="닫기">✕</button></div><h3 style="margin:0">버튼 보험 가입하세요!</h3><p style="margin:0;color:var(--ink-secondary)">클릭으로 상처받은 버튼을 위한 평생 보장 플랜</p><button type="button" class="target-btn terms-btn-inline is-locked" id="ad-skip">5.0초 후 건너뛰기</button>`;
      arena.appendChild(card);
      const skip = card.querySelector("#ad-skip"), adX = card.querySelector("#ad-x");
      let rem = 5.0;
      const id = setInterval(() => {
        if (rem > 1.0) rem -= 0.4;
        else rem = Math.max(0.01, rem * 0.92);
        skip.textContent = `${rem.toFixed(2)}초 후 건너뛰기`;
      }, 220);
      skip.addEventListener("click", () => { startTimerIfNeeded(); Sound.taunt(); addTroll("아직 안 끝남!", 300, 180); setDialogue("ㅋㅋㅋ 0.01초는 영원히 끝나지 않는다고! 위에 X 버튼 못 봤어?", "smug"); });
      adX.addEventListener("click", () => { startTimerIfNeeded(); clearInterval(id); Sound.unlock(); advanceStage(); });
      addCleanup(() => clearInterval(id));
    },
  },

  // 43. 눈치 게임 (3~5초 사이)
  {
    title: "43단계: 버튼의 거짓말 타이밍",
    subtitle: "시작 후 정확히 3초~5초 사이에 버튼을 누르세요. 버튼의 말은 절대 믿지 마세요!",
    intro: "내가 '지금 눌러!' 하면 바로 눌러야 해~ (진짜일까?)",
    fakeHint: "힌트: 버튼이 '지금 눌러!'라고 외칠 때는 보통 1.5초입니다.",
    hint: "'시작'을 누른 뒤 버튼의 거짓말('지금이야!')에 속지 말고, 속으로 3.5~4.5초를 세고 누르세요!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, shakeArena, advanceStage, addCleanup } = ctx;
      const card = document.createElement("div"); card.className = "center-card";
      card.innerHTML = `<h3 style="margin:0" id="ng-txt">준비되셨나요?</h3><button type="button" class="target-btn terms-btn-inline" id="ng-btn">시작하기</button>`;
      arena.appendChild(card);
      const txt = card.querySelector("#ng-txt"), btn = card.querySelector("#ng-btn");
      let started = false, t0 = 0, fakeT = null;
      btn.addEventListener("click", () => {
        startTimerIfNeeded();
        if (!started) {
          started = true; t0 = performance.now(); txt.textContent = "기다리세요..."; btn.textContent = "누르기!";
          fakeT = setTimeout(() => { if (started) { txt.textContent = "지금이야!! 빨리 눌러!!"; setDialogue("지금!! 지금 눌러야 해!! (거짓말)", "smug"); } }, 1400);
        } else {
          clearTimeout(fakeT); started = false;
          const sec = (performance.now() - t0) / 1000;
          if (sec >= 3.0 && sec <= 5.0) { btn.disabled = true; setDialogue(`${sec.toFixed(2)}초! 내 거짓말에 안 속았네!`, "defeated"); advanceStage(); }
          else { Sound.sadTrombone(); shakeArena(); addTroll(`${sec.toFixed(2)}초!`, 300, 180); txt.textContent = `${sec.toFixed(2)}초 (실패!)`; btn.textContent = "다시 시작"; setDialogue(sec < 3 ? "푸하하!! 거짓말에 속아서 너무 빨리 눌렀네 ㅋㅋ" : "너무 늦었잖아! 다시 해!", "smug"); }
        }
      });
      addCleanup(() => clearTimeout(fakeT));
    },
  },

  // 44. 축소 광선
  {
    title: "44단계: 축소 광선",
    subtitle: "클릭할 때마다 버튼이 점점 작아집니다! 4번 연속 명중시키세요.",
    intro: "개미만 해지면 못 누르겠지? ㅋㅋㅋ",
    fakeHint: "힌트: 4번째 버튼이 아주 작으니 에임을 집중하세요!",
    hint: "크기가 100% → 72% → 50% → 32%로 줄어듭니다. 4번 클릭하면 클리어!",
    mount(ctx) {
      const { arena, clamp, startTimerIfNeeded, setDialogue, spawnFloat, advanceStage } = ctx;
      const r = arena.getBoundingClientRect();
      const scales = [1, 0.72, 0.5, 0.34];
      let hit = 0;
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "target-btn"; btn.textContent = "축소 버튼 (4)";
      arena.appendChild(btn);
      function move() {
        const bx = clamp(40 + Math.random() * (r.width - 240), 30, r.width - 200);
        const by = clamp(40 + Math.random() * (r.height - 140), 30, r.height - 90);
        btn.style.transform = `translate3d(${Math.round(bx)}px, ${Math.round(by)}px, 0) scale(${scales[hit]})`;
      }
      move();
      btn.addEventListener("click", () => {
        startTimerIfNeeded(); hit += 1; Sound.hit(); spawnFloat("명중!", r.width / 2, 100);
        if (hit >= 4) { btn.disabled = true; advanceStage(); }
        else { btn.textContent = `축소 (${4 - hit})`; setDialogue(`더 작아진다! (${4 - hit}번 남음)`, "smug"); move(); }
      });
    },
  },

  // 45. 4분할 멀티버스
  {
    title: "45단계: 4분할 멀티버스",
    subtitle: "4개의 평행우주 미니 미션을 전부 완료하면 다음 단계로 넘어갑니다!",
    intro: "4개의 우주를 동시에 정복해봐라~",
    fakeHint: "힌트: 4칸을 전부 초록색으로 만들면 클리어!",
    hint: "좌상(3회 연타), 우상(진짜 찾기), 좌하(체크 후 클릭), 우하(1번 도망 후 클릭) 4칸을 모두 깨세요!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, setDialogue, advanceStage } = ctx;
      const grid = document.createElement("div"); grid.className = "quad-grid";
      arena.appendChild(grid);
      let cleared = 0;
      function markDone(cell) {
        if (cell.classList.contains("is-cleared")) return;
        cell.classList.add("is-cleared"); cell.innerHTML = `<strong>우주 정복 완료!</strong>`;
        Sound.coin(); cleared += 1;
        if (cleared >= 4) advanceStage();
        else setDialogue(`좋아! ${4 - cleared}개 우주 남았어!`, "normal");
      }

      // Q1: 3 taps
      const q1 = document.createElement("div"); q1.className = "quad-cell";
      q1.innerHTML = `<button type="button" class="target-btn is-tiny" style="position:relative">3번 연타 (3)</button>`;
      let q1c = 3;
      q1.querySelector("button").addEventListener("click", (e) => { startTimerIfNeeded(); q1c -= 1; Sound.click(); if (q1c <= 0) markDone(q1); else e.target.textContent = `3번 연타 (${q1c})`; });

      // Q2: Pick real
      const q2 = document.createElement("div"); q2.className = "quad-cell";
      q2.innerHTML = `<div class="row-wrap"><button type="button" class="ghost-btn">버톤</button><button type="button" class="target-btn is-tiny" style="position:relative" data-ok="1">버튼</button><button type="button" class="ghost-btn">버든</button></div>`;
      q2.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { startTimerIfNeeded(); if (b.dataset.ok) markDone(q2); else Sound.buzz(); }));

      // Q3: Checkbox + click
      const q3 = document.createElement("div"); q3.className = "quad-cell";
      q3.innerHTML = `<label class="terms-check"><input type="checkbox" /><span>동의</span></label><button type="button" class="target-btn is-tiny is-locked" style="position:relative">잠김</button>`;
      const q3chk = q3.querySelector("input"), q3btn = q3.querySelector("button");
      q3chk.addEventListener("change", () => { q3btn.classList.toggle("is-locked", !q3chk.checked); q3btn.textContent = q3chk.checked ? "클릭!" : "잠김"; });
      q3btn.addEventListener("click", () => { startTimerIfNeeded(); if (q3chk.checked) markDone(q3); else Sound.buzz(); });

      // Q4: 1-dodge button
      const q4 = document.createElement("div"); q4.className = "quad-cell";
      const q4b = document.createElement("button"); q4b.type = "button"; q4b.className = "target-btn is-tiny"; q4b.style.position = "relative"; q4b.textContent = "도망 버튼";
      let q4d = false;
      q4b.addEventListener("pointerenter", () => { if (!q4d) { q4d = true; Sound.dodge(); q4b.style.transform = "translate3d(18px,-16px,0)"; } });
      q4b.addEventListener("click", () => { startTimerIfNeeded(); markDone(q4); });
      q4.appendChild(q4b);

      grid.append(q1, q2, q3, q4);
    },
  },

  // 46. 대사창에 숨은 버튼
  {
    title: "46단계: 무대 밖으로 도망친 버튼",
    subtitle: "무대 안이 텅 비었습니다. 버튼이 UI 바깥으로 도망쳤습니다!",
    intro: "ㅋㅋㅋ 무대 안만 뒤져봤자 없지~ 난 아래 대사창 왼쪽 빨간 점에 숨었거든!",
    fakeHint: "힌트: 내가 방금 대사창에 숨었다고 말해버렸네...",
    hint: "무대 바로 아래 대사창의 맨 왼쪽 '빨간 동그라미 아이콘'을 클릭하세요!",
    mount(ctx) {
      const { arena, dialogueAvatar, startTimerIfNeeded, setDialogue, advanceStage, addCleanup } = ctx;
      const note = document.createElement("div"); note.className = "center-card";
      note.innerHTML = `<h3 style="margin:0">무대가 비어 있습니다.</h3><p style="margin:0;color:var(--ink-secondary)">버튼이 사각 틀 밖으로 탈출했습니다. 아래 대사창을 확인하세요.</p>`;
      arena.appendChild(note);
      dialogueAvatar.classList.add("is-hidden-target");

      const onAvatarClick = () => {
        startTimerIfNeeded(); Sound.unlock();
        dialogueAvatar.classList.remove("is-hidden-target");
        setDialogue("으악!! 대사창 아바타까지 눌러버리네!!", "defeated");
        advanceStage();
      };
      dialogueAvatar.addEventListener("click", onAvatarClick);
      addCleanup(() => dialogueAvatar.removeEventListener("click", onAvatarClick));
    },
  },

  // 47. 기억력 테스트 (1→6)
  {
    title: "47단계: 기억력 테스트 (1 → 6)",
    subtitle: "숫자 위치를 2초간 외운 뒤, 1번부터 6번까지 순서대로 누르세요!",
    intro: "2초 뒤에 다 뒤집는다~ 순서대로 누를 수 있겠어?",
    fakeHint: "힌트: 1번부터 6번까지 눈으로 경로를 그려두세요.",
    hint: "틀리면 숫자를 다시 2초 보여줍니다. 1 → 2 → 3 → 4 → 5 → 6 순서대로 클릭하세요!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, shakeArena, advanceStage, addCleanup } = ctx;
      const card = document.createElement("div"); card.className = "center-card";
      const grid = document.createElement("div"); grid.className = "mem-grid";
      card.appendChild(grid); arena.appendChild(card);

      const cue = document.createElement("strong");
      card.prepend(cue);
      let nums = [1, 2, 3, 4, 5, 6].sort(() => Math.random() - 0.5);
      let nextNum = 1, hidden = false, hideTimer = null;

      function startRound() {
        cue.textContent = "위치를 외우세요 · 2초";
        clearTimeout(hideTimer); nextNum = 1; hidden = false; grid.innerHTML = "";
        const tiles = nums.map((n) => {
          const b = document.createElement("button"); b.type = "button"; b.className = "mem-tile"; b.textContent = String(n);
          b.addEventListener("click", () => {
            startTimerIfNeeded(); if (!hidden || b.classList.contains("is-done")) return;
            if (n === nextNum) {
              Sound.coin(); b.classList.add("is-done"); b.textContent = String(n); nextNum += 1;
              cue.textContent = "다음 숫자 " + nextNum;
              if (nextNum > 6) advanceStage();
            } else {
              Sound.sadTrombone(); shakeArena(); addTroll("기억력 붕괴!", 300, 160);
              setDialogue("땡! 틀렸지롱~ 다시 보여줄게 외워!", "smug");
              startRound();
            }
          });
          grid.appendChild(b); return b;
        });
        hideTimer = setTimeout(() => {
          cue.textContent = "다음 숫자 1";
          hidden = true; tiles.forEach((t) => { t.textContent = "?"; });
          setDialogue("자, 이제 1번부터 순서대로 눌러봐!", "smug");
        }, 2000);
      }
      startRound();
      addCleanup(() => clearTimeout(hideTimer));
    },
  },

  // 48. 버튼의 협상 (뇌물)
  {
    title: "48단계: 버튼의 은밀한 협상",
    subtitle: "버튼이 뇌물을 제안합니다. 유혹을 3번 연속 거절하고 버튼을 누르세요!",
    intro: "우리 좋게 끝내자~ 지금 포기하면 '명예 졸업장' 바로 줄게!",
    fakeHint: "힌트: 명예 졸업장은 당연히 사기입니다.",
    hint: "'명예 졸업장 받기'는 함정! 위치가 바뀌는 '거절하고 누르기'만 3번 연속 클릭하세요!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, shakeArena, advanceStage } = ctx;
      const card = document.createElement("div"); card.className = "center-card";
      const offers = [
        "지금 그만두면 '48단계 명예 졸업장'을 드립니다!",
        "치킨 기프티콘(상상 속)을 드릴 테니 제발 멈추세요!",
        "마지막 제안! 버튼의 영원한 친구가 되어드릴게요!",
      ];
      let step = 0;
      function draw() {
        const swap = step % 2 === 1;
        const bribe = `<button type="button" class="ghost-btn" id="br-yes">제안 수락하기</button>`;
        const reject = `<button type="button" class="target-btn terms-btn-inline" id="br-no">거절하고 누르기 (${3 - step})</button>`;
        card.innerHTML = `<h3 style="margin:0">${offers[step]}</h3><div class="row-wrap">${swap ? reject + bribe : bribe + reject}</div>`;
        card.querySelector("#br-yes").addEventListener("click", () => {
          startTimerIfNeeded(); Sound.sadTrombone(); shakeArena(); step = 0;
          addTroll("뇌물 사기!", 300, 160); setDialogue("ㅋㅋㅋ 진짜 수락했네? 사기지롱! 처음부터 다시 거절해!", "smug"); draw();
        });
        card.querySelector("#br-no").addEventListener("click", () => {
          startTimerIfNeeded(); Sound.hit(); step += 1;
          if (step >= 3) advanceStage(); else { setDialogue("독하네... 더 좋은 조건 걸어볼게!", "smug"); draw(); }
        });
      }
      draw(); arena.appendChild(card);
    },
  },

  // 49. 49단계의 저주 (올스타 4연속 릴레이)
  {
    title: "49단계: 올스타 4연속 릴레이",
    subtitle: "최종 보스 직전 관문! 4가지 클래식 기믹을 연속으로 돌파하세요!",
    intro: "50단계 가기 전에 복습 타임! 4연속으로 뚫을 수 있어?",
    fakeHint: "힌트: 도망 → 오타찾기 → 3연타 → 초미니 순서입니다!",
    hint: "4개의 짧은 미니 라운드를 연속으로 깨면 대망의 50단계 최종 보스입니다!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, setDialogue, advanceStage } = ctx;
      const r = arena.getBoundingClientRect();
      let round = 0;

      function nextRound() {
        arena.innerHTML = "";
        const tag = document.createElement("div"); tag.className = "gravity-badge"; tag.textContent = `릴레이 ${round + 1} / 4`;
        arena.appendChild(tag);

        if (round === 0) {
          const b = document.createElement("button"); b.type = "button"; b.className = "target-btn"; b.textContent = "1차: 도망 버튼";
          let d = 0; b.style.transform = `translate3d(${Math.round(r.width / 2 - 84)}px, 190px, 0)`;
          b.addEventListener("pointerenter", () => { if (d < 2) { d++; Sound.dodge(); b.style.transform = `translate3d(${d === 1 ? 40 : r.width - 210}px, ${d === 1 ? 80 : Math.min(320, r.height - 92)}px, 0)`; } });
          b.addEventListener("click", () => { startTimerIfNeeded(); Sound.coin(); round = 1; nextRound(); });
          arena.appendChild(b);
        } else if (round === 1) {
          const card = document.createElement("div"); card.className = "center-card";
          const opts = ["버톤", "버든", "버툰", "버튼", "버턴", "버틴"];
          card.innerHTML = `<h3 style="margin:0">2차: 진짜 '버튼' 찾기</h3><div class="row-wrap">${opts.map((w) => `<button type="button" class="ghost-btn" data-ok="${w === "버튼" ? 1 : 0}">${w}</button>`).join("")}</div>`;
          card.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { if (b.dataset.ok === "1") { Sound.coin(); round = 2; nextRound(); } else Sound.buzz(); }));
          arena.appendChild(card);
        } else if (round === 2) {
          const b = document.createElement("button"); b.type = "button"; b.className = "target-btn"; b.textContent = "3차: 3연타! (3)";
          b.style.transform = `translate3d(${Math.round(r.width / 2 - 84)}px, 190px, 0)`;
          let c = 3;
          b.addEventListener("click", () => { c--; Sound.hit(); if (c <= 0) { round = 3; nextRound(); } else b.textContent = `3차: 3연타! (${c})`; });
          arena.appendChild(b);
        } else {
          const b = document.createElement("button"); b.type = "button"; b.className = "target-btn is-tiny is-tired"; b.textContent = "4차: 마지막!";
          b.style.transform = `translate3d(${Math.round(r.width - 150)}px, 70px, 0)`;
          b.addEventListener("click", () => { b.disabled = true; setDialogue("좋아... 대망의 50단계 최종 보스전이다!!", "defeated"); advanceStage(); });
          arena.appendChild(b);
        }
      }
      nextRound();
    },
  },

  // 50. 진 최종 보스 — 반항하는 버튼 Ω (오메가)
  {
    title: "50단계: 진 최종 보스 — 반항하는 버튼 Ω",
    subtitle: "대망의 마지막 단계! 회전 방패, 화면 반전, 가짜 엔딩을 모두 뚫고 HP 8을 깎으세요!",
    intro: "49단계를 전부 뚫고 여기까지 오다니... 내 최후의 모든 억까를 보여주마!!",
    fakeHint: "힌트: 가짜 50단계 클리어 화면에 절대 속지 마세요!",
    hint: "방패 4개 사이로 8번 명중시키세요! 중간에 뜨는 가짜 50단계 엔딩의 '전설의 트로피 받기'를 눌러 사기를 깨부수면 마지막 HP가 남습니다!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, shakeArena, spawnConfetti, advanceStage, addCleanup } = ctx;
      const hud = document.createElement("div"); hud.className = "boss-hud";
      hud.innerHTML = `<span class="boss-name">FINAL BOSS Ω</span><div class="boss-bar-track"><div class="boss-bar-fill" id="b50-fill"></div></div><span class="hud-value" id="b50-hp">8 / 8</span>`;
      arena.appendChild(hud);
      const fill = hud.querySelector("#b50-fill"), hpText = hud.querySelector("#b50-hp");
      const btn = document.createElement("button"); btn.type = "button"; btn.className = "target-btn"; btn.textContent = "최종 보스 Ω";
      arena.appendChild(btn);

      const shieldLabels = ["취소", "로딩 99%", "404 에러", "광고 스킵"];
      const shields = shieldLabels.map((label) => {
        const s = document.createElement("button"); s.type = "button"; s.className = "shield-orb"; s.textContent = label;
        s.addEventListener("click", (e) => {
          startTimerIfNeeded(); Sound.clank(); shakeArena();
          const r = arena.getBoundingClientRect();
          addTroll("방패 방어!", e.clientX - r.left - 24, e.clientY - r.top - 12);
          setDialogue(`ㅋㅋ '${label}' 방패에 막혔네! 50단계가 그렇게 쉬울 줄 알았어?!`, "smug");
        });
        arena.appendChild(s); return s;
      });

      let hp = 8, t = 0, flipTimer = null, rafId = null, last = performance.now(), fakeVictoryShown = false;

      btn.addEventListener("click", () => {
        startTimerIfNeeded(); hp -= 1; Sound.hit(); shakeArena();
        fill.style.transform = `scaleX(${hp / 8})`; hpText.textContent = `${hp} / 8`;

        if (hp === 7) { setDialogue("1타! 화면 기울이기 발동!!", "smug"); arena.classList.add("is-tilted"); }
        else if (hp === 5) {
          arena.classList.remove("is-tilted"); setDialogue("세상을 뒤집어주마!! 180도 반전!!", "smug");
          arena.classList.add("is-flipped"); flipTimer = setTimeout(() => arena.classList.remove("is-flipped"), 2600);
        } else if (hp === 3) {
          arena.classList.remove("is-flipped"); setDialogue("으악 3HP 남았다! 속도 최대치!!", "smug");
        } else if (hp === 2 && !fakeVictoryShown) {
          fakeVictoryShown = true; Sound.victory();
          const fake = document.createElement("div"); fake.className = "fake-victory";
          fake.innerHTML = `<span class="victory-badge">ALL 50 STAGES CLEARED!</span><h3 class="victory-title">축하합니다! 50단계 완전 정복!</h3><p style="margin:0;color:var(--ink-secondary)">버튼이 완전히 항복했습니다. 아래 버튼을 눌러 전설의 트로피를 받으세요.</p><button type="button" class="target-btn terms-btn-inline" id="fake-50">전설의 트로피 받기</button>`;
          arena.appendChild(fake);
          setDialogue("드디어 50단계를 다 깨셨군요! 축하합니다 ^^", "defeated");
          fake.querySelector("#fake-50").addEventListener("click", () => {
            Sound.sadTrombone(); shakeArena(); fake.remove();
            ctx.spawnFloat("50단계 사기 엔딩 ㅋㅋ", 360, 200);
            setDialogue("푸하하하!! 50단계 엔딩도 가짜였지롱!! 아직 2HP 남았어!!", "smug");
          });
        } else if (hp === 1) {
          btn.classList.add("is-tired", "is-tiny"); btn.textContent = "살려줘...";
          setDialogue("마지막 1HP... 제발! 50단계까지 왔으니 우리 화해하자!!", "defeated");
        } else if (hp <= 0) {
          btn.disabled = true; cancelAnimationFrame(rafId); arena.classList.remove("is-flipped", "is-tilted");
          spawnConfetti(); advanceStage();
        }
      });

      const loop = (now) => {
        const dt = Math.min(0.032, (now - last) / 1000); last = now;
        t += dt * (1.3 + (8 - hp) * 0.25);
        const r = arena.getBoundingClientRect();
        const cx = r.width / 2 + Math.sin(t * 0.95) * Math.min(180, r.width * 0.22);
        const cy = r.height / 2 + Math.sin(t * 1.9) * Math.min(72, r.height * 0.18) + 16;
        const halfW = hp === 1 ? 56 : 78, halfH = hp === 1 ? 22 : 28;
        btn.style.transform = `translate3d(${Math.round(cx - halfW)}px, ${Math.round(cy - halfH)}px, 0)`;
        const orbitR = hp === 1 ? Math.min(82, r.width * 0.24) : Math.min(112, r.width * 0.28);
        shields.forEach((s, i) => {
          const a = t * 1.95 + (i * Math.PI * 2) / shields.length;
          s.style.transform = `translate3d(${Math.round(cx + Math.cos(a) * orbitR - 36)}px, ${Math.round(cy + Math.sin(a) * orbitR - 16)}px, 0)`;
        });
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
      addCleanup(() => { cancelAnimationFrame(rafId); if (flipTimer) clearTimeout(flipTimer); });
    },
  },
];
