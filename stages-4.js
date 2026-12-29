// Chapter 4: 두뇌 & 타이밍 억까 (Stages 31-40)
window.STAGES_CH4 = [
  // 31. 5.00초 감각 스톱워치
  {
    title: "31단계: 5초를 맞춰라 (블라인드)",
    subtitle: "스톱워치를 시작하고 4.3초~5.7초 사이에 정지시키세요. 단, 2.5초 후 숫자가 가려집니다!",
    intro: "4장 시작! 눈 감고 5초 셀 수 있어? 못 맞히면 다시 처음부터야~",
    fakeHint: "힌트: 속으로 하나, 둘, 셋, 넷, 다섯을 천천히 세어보세요.",
    hint: "시작을 누르고 2.5초에 숫자가 '??.??'로 가려진 뒤 약 2.5초 더 세고 정지를 누르세요!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, shakeArena, advanceStage, addCleanup } = ctx;
      const card = document.createElement("div"); card.className = "center-card";
      card.innerHTML = `<div class="big-mono" id="sw-disp">0.00초</div><p style="margin:0;color:var(--ink-secondary)">목표 구간: 4.30초 ~ 5.70초</p><button type="button" class="target-btn terms-btn-inline" id="sw-btn">시작하기</button>`;
      arena.appendChild(card);
      const disp = card.querySelector("#sw-disp"), btn = card.querySelector("#sw-btn");
      let running = false, t0 = 0, rafId = null;

      btn.addEventListener("click", () => {
        startTimerIfNeeded();
        if (!running) {
          running = true; t0 = performance.now(); btn.textContent = "지금 정지!";
          const tick = (now) => {
            if (!running) return;
            const sec = (now - t0) / 1000;
            disp.textContent = sec >= 2.5 ? "?.??초 (가림)" : `${sec.toFixed(2)}초`;
            rafId = requestAnimationFrame(tick);
          };
          rafId = requestAnimationFrame(tick);
        } else {
          running = false; cancelAnimationFrame(rafId);
          const sec = (performance.now() - t0) / 1000;
          disp.textContent = `${sec.toFixed(2)}초`;
          if (sec >= 4.3 && sec <= 5.7) { btn.disabled = true; Sound.unlock(); setDialogue(`오! ${sec.toFixed(2)}초! 인간 시계네?!`, "defeated"); advanceStage(); }
          else { Sound.sadTrombone(); shakeArena(); addTroll(`${sec.toFixed(2)}초 땡!`, 300, 160); btn.textContent = "다시 시작"; setDialogue(`${sec.toFixed(2)}초라니 감각이 엉망이네 ㅋㅋ 다시 해!`, "smug"); }
        }
      });
      addCleanup(() => cancelAnimationFrame(rafId));
    },
  },

  // 32. 거짓말쟁이 3형제
  {
    title: "32단계: 거짓말쟁이 3형제",
    subtitle: "A, B, C 중 오직 1명만 진실을 말합니다. 진짜 버튼을 찾아 누르세요!",
    intro: "논리 퀴즈 시간~ 찍어서 틀리면 3형제가 비웃어줄게!",
    fakeHint: "힌트: 3명 중 누가 진짜인지 모순을 찾아보세요.",
    hint: "A가 진짜라면 B도 참이 되어 모순! B가 진짜라면 C만 참이 되어 딱 1명만 진실! 정답은 '버튼 B'입니다.",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, shakeArena, advanceStage } = ctx;
      const card = document.createElement("div"); card.className = "center-card";
      card.innerHTML = `<div style="text-align:left;font-size:0.9rem;display:flex;flex-direction:column;gap:6px;width:100%"><div><strong>버튼 A:</strong> "내가 진짜 버튼이야!"</div><div><strong>버튼 B:</strong> "나는 진짜가 아니야."</div><div><strong>버튼 C:</strong> "A는 거짓말쟁이야!"</div></div><div class="row-wrap"><button type="button" class="target-btn terms-btn-inline" data-id="A">버튼 A</button><button type="button" class="target-btn terms-btn-inline" data-id="B">버튼 B</button><button type="button" class="target-btn terms-btn-inline" data-id="C">버튼 C</button></div>`;
      arena.appendChild(card);
      card.querySelectorAll("button").forEach((b) => {
        b.addEventListener("click", () => {
          startTimerIfNeeded();
          if (b.dataset.id === "B") { b.disabled = true; advanceStage(); }
          else { Sound.sadTrombone(); shakeArena(); addTroll("논리 붕괴!", 300, 180); setDialogue("땡!! 모순이 생기잖아! 다시 생각해봐 ㅋㅋ", "smug"); }
        });
      });
    },
  },

  // 33. 가위바위보 반칙 심판
  {
    title: "33단계: 치사한 가위바위보",
    subtitle: "버튼을 가위바위보로 이기세요. 근데 버튼이 반칙을 씁니다.",
    intro: "가위바위보! 넌 절대 나를 못 이겨~ (후출시 스킬 보유)",
    fakeHint: "힌트: 정정당당하게 해서는 평생 못 이깁니다.",
    hint: "한 번 지고 나면 나타나는 '반칙 신고 (옐로카드)' 버튼을 눌러 버튼을 퇴장시키세요!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, shakeArena, advanceStage } = ctx;
      const card = document.createElement("div"); card.className = "center-card";
      card.innerHTML = `<h3 style="margin:0" id="rps-msg">가위, 바위, 보 중 선택!</h3><div class="row-wrap"><button type="button" class="ghost-btn" data-m="가위">가위</button><button type="button" class="ghost-btn" data-m="바위">바위</button><button type="button" class="ghost-btn" data-m="보">보</button></div><button type="button" class="target-btn terms-btn-inline is-hidden" id="rps-ref">반칙 신고 (옐로카드)</button>`;
      arena.appendChild(card);
      const msg = card.querySelector("#rps-msg"), ref = card.querySelector("#rps-ref");
      const counter = { 가위: "바위", 바위: "보", 보: "가위" };
      card.querySelectorAll("[data-m]").forEach((b) => {
        b.addEventListener("click", () => {
          startTimerIfNeeded(); Sound.taunt(); shakeArena();
          const mine = b.dataset.m, cpu = counter[mine];
          msg.textContent = `당신: ${mine} vs 버튼: ${cpu} (늦게 냄!)`;
          addTroll("후출시 반칙!", 300, 160);
          setDialogue(`ㅋㅋㅋ 네가 ${mine} 내는 거 보고 ${cpu} 냈지롱~`, "smug");
          ref.classList.remove("is-hidden");
        });
      });
      ref.addEventListener("click", () => { ref.disabled = true; Sound.alarm(); setDialogue("으악 심판 부르는 게 어딨어!! 퇴장당했다!", "defeated"); advanceStage(); });
    },
  },

  // 34. 암산 지옥
  {
    title: "34단계: 초간단 암산 테스트",
    subtitle: "쉬운 수학 문제 3개만 풀면 통과입니다!",
    intro: "초등학생도 푸는 암산~ 3번째 문제만 살짝 매울 수도?",
    fakeHint: "힌트: 3번째 문제는 암산하지 마세요.",
    hint: "3번째 말도 안 되는 곱셈 문제가 나오면 아래 '모르겠는데요?' 버튼을 누르세요. 그게 정답입니다!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, shakeArena, advanceStage } = ctx;
      const card = document.createElement("div"); card.className = "center-card";
      let step = 0;
      function draw() {
        if (step === 0) {
          card.innerHTML = `<div class="big-mono">1 + 1 = ?</div><div class="row-wrap"><button type="button" class="ghost-btn" data-ok="1">2</button><button type="button" class="ghost-btn">11</button><button type="button" class="ghost-btn">귀요미</button></div>`;
        } else if (step === 1) {
          card.innerHTML = `<div class="big-mono">3 × 4 = ?</div><div class="row-wrap"><button type="button" class="ghost-btn">7</button><button type="button" class="ghost-btn" data-ok="1">12</button><button type="button" class="ghost-btn">34</button></div>`;
        } else {
          card.innerHTML = `<div class="big-mono" style="font-size:1.5rem">847,291 × 918,374 = ?</div><div class="row-wrap"><button type="button" class="ghost-btn">778,130,024,834</button><button type="button" class="ghost-btn">778,130,024,836</button><button type="button" class="target-btn terms-btn-inline" data-ok="1">모르겠는데요?</button></div>`;
        }
        card.querySelectorAll("button").forEach((b) => {
          b.addEventListener("click", () => {
            startTimerIfNeeded();
            if (b.dataset.ok) {
              Sound.coin(); step += 1;
              if (step >= 3) { setDialogue("솔직한 게 최고지! 통과시켜줄게 ㅋㅋ", "defeated"); advanceStage(); }
              else draw();
            } else { Sound.buzz(); shakeArena(); addTroll("오답!", 300, 180); setDialogue("틀렸지롱~ 다시 풀어!", "smug"); }
          });
        });
      }
      draw(); arena.appendChild(card);
    },
  },

  // 35. 두더지 잡기
  {
    title: "35단계: 버튼 두더지 잡기",
    subtitle: "튀어나오는 빨간 버튼을 5번 잡으세요! 폭탄을 누르면 점수가 깎입니다.",
    intro: "두더지처럼 튀어나올게~ 잡을 수 있으면 잡아봐!",
    fakeHint: "힌트: 빨간 칸만 누르고 검은 폭탄은 무시하세요.",
    hint: "빨간 '여기!' 칸을 5번 클릭하면 클리어! 검은 '폭탄'은 건드리지 마세요.",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, shakeArena, advanceStage, addCleanup } = ctx;
      const badge = document.createElement("div"); badge.className = "gravity-badge"; badge.textContent = "잡은 횟수: 0 / 5";
      arena.appendChild(badge);
      const grid = document.createElement("div"); grid.className = "mole-grid"; arena.appendChild(grid);
      let score = 0, activeIdx = -1, bombIdx = -1;
      const holes = Array.from({ length: 9 }, (_, i) => {
        const h = document.createElement("button"); h.type = "button"; h.className = "mole-hole"; h.textContent = "";
        const strike = () => {
          if (score >= 5) return;
          startTimerIfNeeded();
          if (i === activeIdx) {
            Sound.hit(); score += 1; activeIdx = -1; h.className = "mole-hole"; h.textContent = "";
            badge.textContent = `잡은 횟수: ${score} / 5`;
            if (score >= 5) { clearTimeout(timer); timer = setTimeout(advanceStage, 120); }
            else { setDialogue(score >= 3 ? "이제부터 전력 질주다!" : "한 번 더 잡아 봐!", "smug"); schedule(140); }
          } else if (i === bombIdx) {
            bombIdx = -1; h.textContent = "펑!";
            Sound.sadTrombone(); shakeArena(); score = Math.max(0, score - 1); badge.textContent = `잡은 횟수: ${score} / 5`;
            addTroll("폭탄 쾅!", 300, 180); setDialogue("ㅋㅋ 폭탄 눌러서 점수 1점 깎였지롱!", "smug");
          }
        };
        h.addEventListener("pointerdown", e => { if (e.button === 0) strike(); });
        h.addEventListener("click", e => { if (!e.detail) strike(); });
        grid.appendChild(h); return h;
      });
      let timer, last = -1;
      function schedule(delay) {
        clearTimeout(timer);
        timer = setTimeout(pop, delay);
      }
      function pop() {
        holes.forEach((h) => { h.className = "mole-hole"; h.textContent = ""; });
        activeIdx = (last + 1 + Math.floor(Math.random() * 8)) % 9;
        last = activeIdx;
        bombIdx = (activeIdx + 1 + Math.floor(Math.random() * 7)) % 9;
        holes[activeIdx].classList.add("is-target"); holes[activeIdx].textContent = "여기!";
        holes[bombIdx].classList.add("is-bomb"); holes[bombIdx].textContent = "폭탄";
        schedule(1030 - 105 * score);
      }
      pop();
      addCleanup(() => clearTimeout(timer));
    },
  },

  // 36. 감전 미로 탈출
  {
    title: "36단계: 감전 미로 탈출",
    subtitle: "하얀 길만 따라가서 오른쪽 빨간 버튼을 누르세요. 검은 벽에 닿으면 감전됩니다!",
    intro: "수전증 테스트! 검은 벽에 스치기만 해도 처음부터야~",
    fakeHint: "힌트: 마우스를 천천히, 숨을 참고 이동하세요.",
    hint: "출발에서 하얀 길을 따라 드래그하세요. 손가락이 도착에 닿으면 성공! 마우스는 도착을 클릭하세요.",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, shakeArena, advanceStage } = ctx;
      const wrap = document.createElement("div"); wrap.className = "maze-wrap";
      wrap.innerHTML = `
        <div class="maze-path" style="left:2%;top:10%;width:28%;height:18%"></div>
        <div class="maze-path" style="left:22%;top:10%;width:9%;height:68%"></div>
        <div class="maze-path" style="left:22%;top:60%;width:36%;height:18%"></div>
        <div class="maze-path" style="left:49%;top:24%;width:9%;height:54%"></div>
        <div class="maze-path" style="left:49%;top:24%;width:48%;height:18%"></div>
      `;
      const startZone = document.createElement("button"); startZone.type = "button"; startZone.className = "ghost-btn";
      startZone.textContent = "출발"; startZone.style.position = "absolute"; startZone.style.left = "3.5%"; startZone.style.top = "13%"; startZone.style.zIndex = "5";
      const goalBtn = document.createElement("button"); goalBtn.type = "button"; goalBtn.className = "target-btn is-tiny is-locked";
      goalBtn.textContent = "도착!"; goalBtn.style.left = "auto"; goalBtn.style.right = "4%"; goalBtn.style.top = "27%"; goalBtn.style.zIndex = "5";
      wrap.appendChild(startZone); wrap.appendChild(goalBtn); arena.appendChild(wrap);

      arena.classList.add("is-touch-drag");
      let active = false;
      const activateMaze = () => {
        startTimerIfNeeded(); active = true; goalBtn.classList.remove("is-locked");
        setDialogue("출발! 벽에 닿지 말고 끝까지 가봐!", "normal");
      };
      startZone.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") activateMaze(); });
      const cancelDrag = e => {
        if (e.pointerType !== "mouse" && active) {
          active = false;
          goalBtn.classList.add("is-locked");
          setDialogue("손을 떼지 말고 출발부터 도착까지 이어 봐!");
        }
      };
      wrap.addEventListener("pointerup", cancelDrag);
      wrap.addEventListener("pointercancel", cancelDrag);
      startZone.addEventListener("pointerdown", activateMaze);
      wrap.addEventListener("pointermove", (e) => {
        if (!active) return;
        const under = document.elementFromPoint(e.clientX, e.clientY);
        if (under === goalBtn && e.pointerType === "touch") { goalBtn.click(); return; }
        if (under === wrap || !wrap.contains(under)) {
          active = false; Sound.alarm(); shakeArena(); goalBtn.classList.add("is-locked");
          addTroll("감전!!", 160, 140); setDialogue("찌릿!! 벽에 닿았잖아! '출발'부터 다시 와!", "smug");
        }
      });
      goalBtn.addEventListener("click", () => {
        if (!active) { Sound.buzz(); setDialogue("왼쪽 '출발' 칸을 먼저 지나와야 열립니다!", "smug"); return; }
        goalBtn.disabled = true; advanceStage();
      });
    },
  },

  // 37. 청기 백기
  {
    title: "37단계: 청기 백기 지옥",
    subtitle: "화면의 지시를 똑바로 읽고 4번 연속 성공하세요!",
    intro: "청기 올려 백기 내리지 말고 올려! 헷갈리지? ㅋㅋ",
    fakeHint: "힌트: 이중 부정 문장을 천천히 읽어보세요.",
    hint: "지시문에 맞게 '빨강', '파랑', '아무것도 안 누르기(패스)' 중 정답을 4번 연속 고르세요!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, shakeArena, advanceStage } = ctx;
      const qs = [
        { text: "빨간 버튼을 누르세요!", ans: "red" },
        { text: "빨간 버튼을 누르지 말고, 파란 버튼을 누르세요!", ans: "blue" },
        { text: "파란 버튼을 누르지 마세요! 빨간 버튼도 누르지 마세요!", ans: "pass" },
        { text: "빨간 버튼을 누르지 말라고 하지 마세요! (=누르세요)", ans: "red" },
      ];
      let idx = 0;
      const card = document.createElement("div"); card.className = "center-card";
      arena.appendChild(card);
      function draw() {
        card.innerHTML = `<span class="lock-badge">${idx + 1} / ${qs.length}</span><h3 style="margin:0">${qs[idx].text}</h3><div class="row-wrap"><button type="button" class="target-btn terms-btn-inline" data-c="red">빨간 버튼</button><button type="button" class="ghost-btn" style="background:#2563eb;color:#fff;height:46px;padding:0 20px" data-c="blue">파란 버튼</button><button type="button" class="ghost-btn" style="height:46px" data-c="pass">안 누르기 (패스)</button></div>`;
        card.querySelectorAll("button").forEach((b) => {
          b.addEventListener("click", () => {
            startTimerIfNeeded();
            if (b.dataset.c === qs[idx].ans) { Sound.coin(); idx += 1; if (idx >= qs.length) advanceStage(); else draw(); }
            else { Sound.sadTrombone(); shakeArena(); idx = 0; addTroll("헷갈림 ㅋㅋ", 300, 180); setDialogue("땡! 헷갈렸네~ 1번부터 다시!", "smug"); draw(); }
          });
        });
      }
      draw();
    },
  },

  // 38. 타이핑 추격전
  {
    title: "38단계: 탈주 버튼 검거 (타이핑)",
    subtitle: "버튼이 오른쪽 탈출구로 걸어가고 있습니다! 문장을 입력해서 멈춰 세우세요!",
    intro: "뚜벅뚜벅... 탈출구까지 도착하면 네 패배야~",
    fakeHint: "힌트: 오타 없이 빠르게 치고 Enter를 누르세요.",
    hint: "제시된 짧은 문장 3개를 입력하고 Enter(또는 발사)를 눌러 탈주 버튼을 막으세요!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, shakeArena, advanceStage, addCleanup } = ctx;
      const phrases = ["거기 서라", "도망가지 마", "잡았다 요놈"];
      let idx = 0, bx = 24, rafId = null, last = performance.now();

      const runner = document.createElement("div"); runner.className = "target-btn is-tiny"; runner.textContent = "탈주 중...";
      runner.style.top = "36px"; arena.appendChild(runner);

      const card = document.createElement("div"); card.className = "center-card"; card.style.top = "62%";
      card.innerHTML = `<div style="font-weight:700">입력할 문장 (<span id="tp-cnt">1/3</span>): <span id="tp-word" style="color:var(--accent-red)">${phrases[0]}</span></div><input type="text" class="captcha-input" id="tp-inp" placeholder="띄어쓰기까지 그대로" autocomplete="off" enterkeyhint="send" /><button type="button" class="ghost-btn" id="tp-send">발사</button>`;
      arena.appendChild(card);
      const inp = card.querySelector("#tp-inp"), word = card.querySelector("#tp-word"), cnt = card.querySelector("#tp-cnt");
      if (matchMedia("(pointer:fine)").matches) inp.focus({preventScroll:true});
      function submit() {
        startTimerIfNeeded();
        if (inp.value.trim() !== phrases[idx]) {
          Sound.buzz();
          shakeArena();
          inp.focus();
          return;
        }
        Sound.hit();
        idx += 1;
        bx = Math.max(24, bx - 140);
        inp.value = "";
        if (idx >= phrases.length) return advanceStage();
        word.textContent = phrases[idx];
        cnt.textContent = (idx + 1) + "/3";
        setDialogue("으악 발이 묶였다! 계속 뛸 거야!", "smug");
        inp.focus();
      }
      card.querySelector("#tp-send").onclick = submit;
      inp.addEventListener("keydown", e => {
        if (e.key !== "Enter" || e.isComposing || e.keyCode === 229) return;
        e.preventDefault();
        if (!e.repeat) submit();
      });

      const loop = (now) => {
        const dt = Math.min(0.032, (now - last) / 1000); last = now;
        const r = arena.getBoundingClientRect();
        bx += Math.min(42, (r.width - 154) / 10) * dt;
        if (bx > r.width - 130) {
          Sound.sadTrombone(); shakeArena(); bx = 24; idx = 0; word.textContent = phrases[0]; cnt.textContent = "1/3"; inp.value = "";
          addTroll("탈주 성공 ㅋㅋ", r.width - 140, 60); setDialogue("ㅋㅋㅋ 탈출 성공! 처음부터 다시 잡아봐!", "smug");
        }
        runner.style.transform = `translate3d(${Math.round(bx)}px, 0, 0)`;
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
      addCleanup(() => cancelAnimationFrame(rafId));
    },
  },

  // 39. 컵 야바위
  {
    title: "39단계: 밑장 빼기 야바위",
    subtitle: "3개의 컵 중 진짜 버튼이 숨은 컵을 2번 맞히세요!",
    intro: "내 손은 눈보다 빠르지~ 어느 컵에 들어있게?",
    fakeHint: "힌트: 1번 맞혀도 한 번 더 섞습니다.",
    hint: "빨간 컵이 이동하는 곳을 따라가세요. 놓쳤다면 다시 섞어도 됩니다. 두 번째는 더 빨라요!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, shakeArena, advanceStage } = ctx;
      const card = document.createElement("div"); card.className = "center-card";
      let wins = 0, realCup = Math.floor(Math.random() * 3), busy = false;
      card.innerHTML = `<span class="lock-badge" id="cup-st">성공: 0 / 2</span><div class="cup-row"><button type="button" class="cup-btn" data-i="0">컵 1</button><button type="button" class="cup-btn" data-i="1">컵 2</button><button type="button" class="cup-btn" data-i="2">컵 3</button></div><button type="button" class="ghost-btn" id="cup-peek">위치 보기 & 섞기</button>`;
      arena.appendChild(card);
      const st = card.querySelector("#cup-st"), cups = [...card.querySelectorAll(".cup-btn")];

      const peek = card.querySelector("#cup-peek");
      let timer;
      ctx.addCleanup(() => clearTimeout(timer));
      const order = [...cups];
      function shuffle() {
        busy = true;
        peek.disabled = true;
        cups.forEach(c => { c.disabled = true; c.textContent = "?"; });
        cups[realCup].classList.add("marked");
        cups[realCup].textContent = "여기!";
        let left = wins ? 5 : 3;
        function swap() {
          cups[realCup].classList.remove("marked");
          cups[realCup].textContent = "?";
          if (!left) {
            st.textContent = "성공 " + wins + " / 2";
            busy = peek.disabled = false;
            order.forEach((c,i) => { c.disabled = false; c.textContent = "컵 " + (i+1); });
            setDialogue("자, 어느 컵에 숨었게?", "smug");
            return;
          }
          const a = Math.floor(Math.random()*3), b = (a+1+Math.floor(Math.random()*2))%3;
          [order[a],order[b]] = [order[b],order[a]];
          const pitch = cups[1].offsetLeft - cups[0].offsetLeft;
          order.forEach((c,i) => {
            c.style.transitionDuration = wins ? "310ms" : "440ms";
            c.style.transform = "translateX(" + ((i-cups.indexOf(c))*pitch) + "px)";
          });
          order[b].style.zIndex = 1;
          order[a].style.zIndex = 0;
          Sound.dodge();
          st.textContent = "남은 섞기 " + --left;
          timer = setTimeout(swap, wins ? 420 : 580);
        }
        timer = setTimeout(swap, 950);
      }
      peek.onclick = () => { startTimerIfNeeded(); shuffle(); };
      cups.forEach(c => c.disabled = true);
      cups.forEach((c, i) => {
        c.addEventListener("click", () => {
          startTimerIfNeeded(); if (busy) return;
          if (i === realCup) {
            Sound.coin(); wins += 1; st.textContent = `성공: ${wins} / 2`;
            if (wins >= 2) advanceStage();
            else { realCup = Math.floor(Math.random() * 3); setDialogue("어? 맞혔네? 한 판 더 섞는다!", "smug"); shuffle(); }
          } else { Sound.buzz(); shakeArena(); addTroll("꽝!", 300, 180); setDialogue("꽝이지롱~ 놓쳤다면 다시 섞어 봐!", "smug"); }
        });
      });
    },
  },

  // 40. 4장 중간보스 — 10초 봉인 해제
  {
    title: "40단계: 4장 보스 — 10초 봉인 해제",
    subtitle: "10초 안에 4개의 봉인을 모두 해제하고 중앙 보스 버튼을 누르세요!",
    intro: "4장 마지막! 10초 안에 봉인 4개 풀고 나까지 누를 수 있겠어?",
    fakeHint: "힌트: 네 모서리의 봉인 4개를 먼저 빠르게 클릭하세요!",
    hint: "네 귀퉁이의 봉인 4개를 클릭해 끄고, 가운데 빨간 보스 버튼을 10초 안에 클릭하세요!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, shakeArena, advanceStage, addCleanup } = ctx;
      const r = arena.getBoundingClientRect();
      const timerBadge = document.createElement("div"); timerBadge.className = "gravity-badge"; timerBadge.textContent = "남은 시간: 10.0초";
      arena.appendChild(timerBadge);

      const boss = document.createElement("button"); boss.type = "button"; boss.className = "target-btn is-locked"; boss.textContent = "봉인됨 (4)";
      boss.style.transform = `translate3d(${Math.round((r.width - 168) / 2)}px, ${Math.round((r.height - 60) / 2)}px, 0)`;
      arena.appendChild(boss);

      const coords = [{ x: 26, y: 58 }, { x: r.width - 130, y: 58 }, { x: 26, y: r.height - 76 }, { x: r.width - 130, y: r.height - 76 }];
      let sealsLeft = 4, timeLeft = 10.0, started = false;
      const sealEls = [];

      function resetRound() {
        sealsLeft = 4; timeLeft = 10.0; started = false;
        timerBadge.textContent = "남은 시간: 10.0초";
        boss.classList.add("is-locked"); boss.textContent = "봉인됨 (4)";
        sealEls.forEach((s) => { s.disabled = false; s.textContent = "봉인 해제"; s.style.opacity = "1"; });
      }

      coords.forEach((c) => {
        const s = document.createElement("button"); s.type = "button"; s.className = "ghost-btn"; s.textContent = "봉인 해제";
        s.style.position = "absolute"; s.style.left = `${Math.round(c.x)}px`; s.style.top = `${Math.round(c.y)}px`;
        s.addEventListener("click", () => {
          startTimerIfNeeded(); started = true; s.disabled = true; s.textContent = "해제됨"; s.style.opacity = "0.4";
          Sound.click(); sealsLeft -= 1;
          if (sealsLeft === 0) { boss.classList.remove("is-locked"); boss.textContent = "지금 눌러!"; Sound.unlock(); setDialogue("봉인이 다 풀렸다! 시간 끝나기 전에 눌러!", "defeated"); }
          else boss.textContent = `봉인됨 (${sealsLeft})`;
        });
        arena.appendChild(s); sealEls.push(s);
      });

      boss.addEventListener("click", () => {
        if (sealsLeft > 0) { Sound.clank(); return; }
        boss.disabled = true; clearInterval(tickId); advanceStage();
      });

      const tickId = setInterval(() => {
        if (!started) return;
        timeLeft -= 0.1;
        if (timeLeft <= 0) { Sound.sadTrombone(); shakeArena(); addTroll("시간 초과!", r.width / 2, 100); setDialogue("시간 초과! 봉인 다시 잠겼지롱~", "smug"); resetRound(); }
        else timerBadge.textContent = `남은 시간: ${timeLeft.toFixed(1)}초`;
      }, 100);
      addCleanup(() => clearInterval(tickId));
    },
  },
];
