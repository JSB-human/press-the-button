// Chapter 3: 메타 & UI 배신 (Stages 21-30)
window.STAGES_CH3 = [
  // 21. 프리미엄 유료 버튼 (1,000,000원)
  {
    title: "21단계: 프리미엄 유료 버튼",
    subtitle: "버튼을 누르려면 1,000,000원을 결제해야 합니다. 알바로 모으거나... 가격을 깎아보세요.",
    intro: "3장 시작! 요즘 무료가 어딨어? 알바 버튼 10만 번만 눌러봐 ^^",
    fakeHint: "힌트: 최저시급으로 약 14시간 클릭하시면 됩니다.",
    hint: "가격표의 숫자 '0'들을 클릭해서 하나씩 떼어버리세요! 가격이 10원 이하가 되면 알바 1번으로 결제됩니다!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, shakeArena, spawnFloat, advanceStage } = ctx;
      let balance = 0, zerosLeft = 6, workClicks = 0;
      const card = document.createElement("div"); card.className = "paywall-card";
      card.innerHTML = `<span class="lock-badge">버튼 클릭 이용권</span><div class="price-row"><span>1</span><button type="button" class="price-zero">0</button><button type="button" class="price-zero">0</button><button type="button" class="price-zero">0</button><button type="button" class="price-zero">0</button><button type="button" class="price-zero">0</button><button type="button" class="price-zero">0</button><span>원</span></div><div class="hud-pill"><span class="hud-label">내 지갑</span><span class="hud-value" id="w-val">0원</span></div><div class="paywall-actions"><button type="button" class="ghost-btn" id="w-work">알바하기 (+10원)</button><button type="button" class="target-btn terms-btn-inline" id="w-buy">결제하고 누르기</button></div>`;
      arena.appendChild(card);
      const wVal = card.querySelector("#w-val"), wWork = card.querySelector("#w-work"), wBuy = card.querySelector("#w-buy");
      card.querySelectorAll(".price-zero").forEach((z) => {
        z.addEventListener("click", () => {
          startTimerIfNeeded(); Sound.snap(); z.remove(); zerosLeft -= 1;
          if (zerosLeft === 5) setDialogue("어?! 가격표 0을 왜 떼어내?! 그거 불법이야!", "smug");
          else if (zerosLeft <= 1) setDialogue("으악!! 100만원짜리가 땡처리 가격이 됐잖아!!", "defeated");
        });
      });
      wWork.addEventListener("click", () => {
        startTimerIfNeeded(); Sound.coin(); balance += 10; workClicks += 1; wVal.textContent = `${balance.toLocaleString()}원`;
        if (workClicks === 3 && zerosLeft > 2) setDialogue("진짜 10원씩 모으고 있네... 가격표 숫자 좀 눌러봐 ㅋㅋ", "smug");
      });
      wBuy.addEventListener("click", () => {
        startTimerIfNeeded(); const price = Math.pow(10, zerosLeft);
        if (balance >= price) { wBuy.disabled = true; Sound.coin(); spawnFloat("결제 완료!", 320, 180); advanceStage(); }
        else { Sound.buzz(); shakeArena(); addTroll("잔액 부족!", 300, 180); setDialogue(`${price.toLocaleString()}원 필요한데 ${balance}원밖에 없잖아~`, "smug"); }
      });
    },
  },

  // 22. 로봇이 아닙니다 (악마의 캡차)
  {
    title: "22단계: 로봇이 아닙니다",
    subtitle: "보안 절차를 통과해야 버튼을 누를 수 있습니다.",
    intro: "요즘 AI 봇이 너무 많아서요. 당신이 진짜 인간인지 검증하겠습니다.",
    fakeHint: "힌트: 자존심을 잠깐 내려놓으시면 빨리 깹니다.",
    hint: "1차는 무조건 억지 실패합니다! 2차에서 '버튼님 제발 눌려주세요'를 그대로 입력하고 제출하세요.",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, shakeArena, spawnFloat, advanceStage } = ctx;
      const card = document.createElement("div"); card.className = "captcha-card";
      function phase1() {
        const words = ["옷 단추", "배꼽", "버섯", "버터", "버스", "버튼", "버틴", "초인종", "스위치"];
        card.innerHTML = `<div class="troll-card-head"><span class="troll-card-title">1차 인증: '버튼'을 선택하세요</span></div><div class="captcha-grid">${words.map((w) => `<button type="button" class="captcha-tile">${w}</button>`).join("")}</div><button type="button" class="target-btn terms-btn-inline" id="c-next">인증 확인</button>`;
        card.querySelectorAll(".captcha-tile").forEach((t) => t.addEventListener("click", () => { startTimerIfNeeded(); Sound.click(); t.classList.toggle("is-selected"); }));
        card.querySelector("#c-next").addEventListener("click", () => { startTimerIfNeeded(); Sound.sadTrombone(); shakeArena(); ctx.spawnFloat("억지 탈락!", 300, 140); setDialogue("땡! 사실 전부 함정이었습니다 ㅋㅋ 2차 굴욕 인증으로!", "smug"); phase2(); });
      }
      function phase2() {
        const target = "버튼님 제발 눌려주세요";
        card.innerHTML = `<div class="troll-card-head"><span class="troll-card-title">2차 인증: 인간성 검증</span></div><p class="troll-card-body">아래 문장을 정중하게 똑같이 입력하세요:<br/><strong>${target}</strong></p><input type="text" class="captcha-input" id="c-inp" placeholder="여기에 입력하세요..." autocomplete="off" /><button type="button" class="target-btn terms-btn-inline" id="c-sub">정중히 제출하기</button>`;
        const inp = card.querySelector("#c-inp"), sub = card.querySelector("#c-sub");
        let dodged = false;
        inp.addEventListener("paste", (e) => { e.preventDefault(); Sound.taunt(); addTroll("복붙 금지!", 280, 180); setDialogue("어딜 복사 붙여넣기 하려고?! 직접 손으로 치세요!", "smug"); });
        sub.addEventListener("pointerenter", e => { if (e.pointerType === "touch") return; if (inp.value.trim() === target && !dodged) { dodged = true; Sound.dodge(); sub.style.transform = "translateX(" + Math.min(85, (arena.clientWidth - sub.offsetWidth) / 2 - 10) + "px)"; setDialogue("오 진짜 쳤네? 한 번만 피할게!", "smug"); } });
        sub.addEventListener("click", () => {
          startTimerIfNeeded();
          if (inp.value.trim() === target) { sub.disabled = true; spawnFloat("굴욕 인증 완료!", 240, 180); advanceStage(); }
          else { Sound.buzz(); shakeArena(); addTroll("성의 부족!", 260, 180); setDialogue(`틀렸어! '${target}' 그대로 쳐야지!`, "smug"); }
        });
      }
      phase1(); arena.appendChild(card);
    },
  },

  // 23. 악마의 이용약관
  {
    title: "23단계: 악마의 이용약관",
    subtitle: "끝까지 스크롤하고 동의하세요. 스크롤바가 살짝 미끄러울 수 있습니다.",
    intro: "어허, 약관을 대충 넘기려고? 위로 다시 올려드릴게~",
    fakeHint: "힌트: 약관 제6조에 고양이 이야기가 나옵니다.",
    hint: "스크롤이 계속 위로 미끄러지니 빠르게 맨 아래까지 내리세요! 체크박스는 2번 도망친 뒤 잡히고, 버튼도 2번 확인을 거쳐야 합니다.",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, advanceStage, addCleanup } = ctx;
      const clauses = [
        "제1조 (목적) 본 약관은 사용자가 감히 이 버튼을 누르려는 시도를 제지하기 위해 작성되었습니다.",
        "제2조 (미끄러운 스크롤) 본 문서는 올리브유가 발라져 있어 자꾸 위로 올라갑니다.",
        "제3조 (손가락 면책) 휠을 굴리다 검지에 근육이 붙어도 버튼은 책임지지 않습니다.",
        "제4조 (중간 점검) 지금 표정 구겨지신 거 다 보여요 ^^",
        "제5조 (시간 낭비) 여기까지 읽으셨다면 이미 10초는 날리셨습니다.",
        "제6조 (고양이) 아무 의미 없지만 고양이는 귀엽습니다.",
        "제7조 (거짓말 예고) 잠시 후 다 읽었다고 거짓말하게 됩니다.",
        "제8조 (쿠키) 아까 증식시킨 팝업 쿠키는 유통기한이 지났습니다.",
        "제9조 (거의 다 옴) 조금만 더 빨리 굴려보세요!",
        "제10조 (막바지) 체크박스가 가만히 있을까요?",
        "부칙: 끝! 이제 체크하세요.",
      ];
      const shell = document.createElement("div"); shell.className = "terms-shell";
      shell.innerHTML = `<div class="terms-head"><h3>버튼 클릭 표준 이용약관 (올리브유 에디션)</h3><span class="terms-progress" id="t-prog">0%</span></div><div class="terms-scroll" id="t-scr">${clauses.map((c) => `<p>${c}</p>`).join("")}</div><div class="terms-footer"><div class="terms-check-wrap" id="t-cw"><label class="terms-check"><input type="checkbox" id="t-chk" disabled /><span>0.3초 만에 다 읽었다고 거짓말합니다</span></label></div><button type="button" class="target-btn terms-btn-inline is-locked" id="t-sub">약관 미동의</button></div>`;
      arena.appendChild(shell);
      const scr = shell.querySelector("#t-scr"), prog = shell.querySelector("#t-prog"), cw = shell.querySelector("#t-cw"), chk = shell.querySelector("#t-chk"), sub = shell.querySelector("#t-sub");
      let scrolledEnd = false, chkDodges = 0, confirmStep = 0;
      const slipId = setInterval(() => { if (!scrolledEnd && scr.scrollTop > 0) scr.scrollTop = Math.max(0, scr.scrollTop - 7); }, 70);
      scr.addEventListener("scroll", () => {
        startTimerIfNeeded(); const max = scr.scrollHeight - scr.clientHeight;
        const pct = max <= 0 ? 100 : Math.min(100, Math.round((scr.scrollTop / max) * 100)); prog.textContent = `${pct}%`;
        if (pct >= 94 && !scrolledEnd) { scrolledEnd = true; chk.disabled = false; Sound.unlock(); setDialogue("어, 올리브유 스크롤을 뚫었네? 체크박스 눌러봐~", "smug"); }
      });
      cw.addEventListener("pointerenter", () => {
        if (!scrolledEnd || chk.checked) return;
        if (chkDodges < 2) { chkDodges += 1; Sound.dodge(); cw.style.transform = chkDodges === 1 ? "translate3d(24px, -36px, 0)" : "translate3d(0px, -58px, 0)"; }
      });
      chk.addEventListener("change", () => { cw.style.transform = "translate3d(0,0,0)"; sub.classList.toggle("is-locked", !chk.checked); sub.textContent = chk.checked ? "버튼 누르기" : "약관 미동의"; Sound.click(); });
      sub.addEventListener("click", () => {
        startTimerIfNeeded(); if (!chk.checked) { Sound.buzz(); return; }
        confirmStep += 1;
        if (confirmStep === 1) { Sound.taunt(); sub.textContent = "진짜 누를 거야?"; sub.style.transform = "translate3d(-70px,-18px,0)"; ctx.spawnFloat("1차 확인", 380, 320); }
        else if (confirmStep === 2) { Sound.taunt(); sub.textContent = "정말 최종 확정?"; sub.style.transform = "translate3d(12px,-44px,0)"; ctx.spawnFloat("2차 확인", 420, 300); }
        else { sub.disabled = true; advanceStage(); }
      });
      addCleanup(() => clearInterval(slipId));
    },
  },

  // 24. NEW: 로딩바 99% 영원히 멈춤
  {
    title: "24단계: 영원한 로딩 99%",
    subtitle: "버튼을 불러오는 중입니다... 근데 99%에서 절대 안 넘어갑니다.",
    intro: "조금만 기다리세요~ 99%니까 1초... 아니 10년 뒤에 끝날 수도?",
    fakeHint: "힌트: 가만히 기다리면 100년 걸립니다.",
    hint: "로딩바 자체를 5번 연속으로 쾅쾅 클릭해서 강제로 100%까지 밀어 넣으세요!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, setDialogue, shakeArena, spawnFloat, advanceStage } = ctx;
      const card = document.createElement("div"); card.className = "center-card";
      card.innerHTML = `<h3 style="margin:0">버튼 불러오는 중...</h3><div class="progress-bar-box" id="p-box"><div class="progress-bar-fill" id="p-fill" style="transform:scaleX(0.92)"></div></div><span class="hud-value" id="p-txt">99.0%</span>`;
      arena.appendChild(card);
      const pBox = card.querySelector("#p-box"), pFill = card.querySelector("#p-fill"), pTxt = card.querySelector("#p-txt");
      let taps = 0;
      pBox.addEventListener("click", () => {
        startTimerIfNeeded(); taps += 1; Sound.hit(); shakeArena();
        const pct = Math.min(100, 99 + taps * 0.2);
        pFill.style.transform = `scaleX(${0.92 + taps * 0.016})`;
        pTxt.textContent = `${pct.toFixed(1)}%`;
        if (taps < 5) {
          spawnFloat("쾅!", 280, 180);
          setDialogue(`어?! 로딩바를 때리니까 조금씩 올라가네?! (${taps}/5)`, "smug");
        } else {
          Sound.unlock(); card.innerHTML = `<h3 style="margin:0">로딩 완료! (100%)</h3><button type="button" class="target-btn terms-btn-inline" id="p-go">버튼 누르기</button>`;
          card.querySelector("#p-go").addEventListener("click", () => advanceStage());
          setDialogue("강제로 100%를 만들어버렸어!!", "defeated");
        }
      });
    },
  },

  // 25. NEW: 가짜 404 에러 페이지
  {
    title: "25단계: 404 Not Found",
    subtitle: "죄송합니다. 이 스테이지의 버튼이 서버에서 삭제되었습니다.",
    intro: "어라? 진짜 404 에러 났네? 이제 못 깨겠네 ㅠㅠ (거짓말)",
    fakeHint: "힌트: 404 문구 어딘가가 수상합니다.",
    hint: "크게 적힌 '404' 숫자 중 가운데 '0'을 클릭하면 숨어있던 버튼이 튀어나옵니다!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, shakeArena, advanceStage } = ctx;
      const card = document.createElement("div"); card.className = "center-card";
      card.innerHTML = `<div class="big-mono">4<button type="button" class="price-zero" id="zero-secret" style="color:var(--accent-red)">0</button>4</div><p style="margin:0;color:var(--ink-secondary)">요청하신 버튼을 찾을 수 없습니다.</p><div class="row-wrap"><button type="button" class="ghost-btn" id="fake-reload">새로고침</button><button type="button" class="ghost-btn" id="fake-home">포기하기</button></div>`;
      arena.appendChild(card);
      card.querySelector("#fake-reload").addEventListener("click", () => { startTimerIfNeeded(); Sound.buzz(); addTroll("여전히 404!", 300, 180); setDialogue("새로고침해도 404지롱~ 빨간 숫자 잘 봐봐!", "smug"); });
      card.querySelector("#fake-home").addEventListener("click", () => { startTimerIfNeeded(); Sound.taunt(); shakeArena(); addTroll("포기 불가!", 300, 180); setDialogue("포기 버튼도 가짜거든요 ㅋㅋ", "smug"); });
      card.querySelector("#zero-secret").addEventListener("click", () => {
        startTimerIfNeeded(); Sound.unlock();
        card.innerHTML = `<h3 style="margin:0">200 OK — 버튼 발견!</h3><button type="button" class="target-btn terms-btn-inline" id="ok-btn">버튼 누르기</button>`;
        card.querySelector("#ok-btn").addEventListener("click", () => advanceStage());
        setDialogue("헉!! 404의 '0' 안에 숨어있던 걸 찾았어?!", "defeated");
      });
    },
  },

  // 26. NEW: 경고 문구 속 진짜 버튼
  {
    title: "26단계: 숨은 글자 찾기",
    subtitle: "무대 안에 빨간 버튼이 보이지 않습니다. 어딘가에 위장해 있습니다.",
    intro: "진짜로 버튼이 없어! 그냥 경고문만 있을 뿐이야~",
    fakeHint: "힌트: '버튼을 누르지 마세요'를 유심히 읽어보세요.",
    hint: "가운데 경고 문장 속 '버튼'이라는 단어 자체를 클릭하세요!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, advanceStage } = ctx;
      const card = document.createElement("div"); card.className = "center-card";
      card.innerHTML = `<p style="font-size:1.35rem;font-weight:700;margin:0">절대로 이 <span id="word-btn" style="cursor:pointer;text-decoration:underline;text-decoration-style:dotted">버튼</span>을 누르지 마세요.</p><button type="button" class="target-btn is-locked terms-btn-inline" id="decoy-btn">가짜 버튼 (클릭 불가)</button>`;
      arena.appendChild(card);
      card.querySelector("#decoy-btn").addEventListener("click", () => { startTimerIfNeeded(); Sound.buzz(); addTroll("가짜!", 300, 200); setDialogue("그건 가짜라고 써있잖아! 위 문장을 잘 봐봐~", "smug"); });
      card.querySelector("#word-btn").addEventListener("click", () => { startTimerIfNeeded(); Sound.unlock(); advanceStage(); });
    },
  },

  // 27. NEW: 황당한 비밀번호 만들기
  {
    title: "27단계: 비밀번호를 만드세요",
    subtitle: "버튼 잠금을 풀려면 아래 4가지 까다로운 조건을 모두 만족하는 비밀번호를 입력하세요.",
    intro: "보안이 생명이니까~ 조건 4개 다 맞출 수 있겠어?",
    fakeHint: "힌트: '버튼123456!!' 같은 건 어떨까요?",
    hint: "'버튼' 포함, 숫자 포함, 느낌표(!) 2개 이상, 총 10글자 이상이면 통과! 예: 버튼123456!!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, setDialogue, advanceStage } = ctx;
      const card = document.createElement("div"); card.className = "center-card";
      card.innerHTML = `<input type="text" class="captcha-input" id="pw-inp" placeholder="비밀번호 입력..." autocomplete="off" /><ul class="pw-rule-list"><li id="r1">1. 10글자 이상일 것</li><li id="r2">2. 숫자(0~9)를 포함할 것</li><li id="r3">3. '버튼' 단어를 포함할 것</li><li id="r4">4. 느낌표(!)를 2개 이상 넣을 것</li></ul><button type="button" class="target-btn terms-btn-inline is-locked" id="pw-go">잠김</button>`;
      arena.appendChild(card);
      const inp = card.querySelector("#pw-inp"), go = card.querySelector("#pw-go");
      const r1 = card.querySelector("#r1"), r2 = card.querySelector("#r2"), r3 = card.querySelector("#r3"), r4 = card.querySelector("#r4");
      let ok = false;
      inp.addEventListener("input", () => {
        startTimerIfNeeded(); const v = inp.value;
        const c1 = v.length >= 10, c2 = /\d/.test(v), c3 = v.includes("버튼"), c4 = (v.match(/!/g) || []).length >= 2;
        r1.classList.toggle("is-ok", c1); r2.classList.toggle("is-ok", c2); r3.classList.toggle("is-ok", c3); r4.classList.toggle("is-ok", c4);
        ok = c1 && c2 && c3 && c4;
        go.classList.toggle("is-locked", !ok); go.textContent = ok ? "버튼 누르기" : "잠김";
        if (ok) setDialogue("오, 진짜 다 맞췄네?! 얼른 눌러!", "defeated");
      });
      go.addEventListener("click", () => { if (ok) { go.disabled = true; advanceStage(); } else Sound.buzz(); });
    },
  },

  // 28. NEW: 볼륨 정확히 50% 맞추기
  {
    title: "28단계: 볼륨 정확히 50% 맞추기",
    subtitle: "슬라이더를 딱 50%에 맞추면 버튼이 열립니다. (단, 50%만 피해갑니다)",
    intro: "49%랑 51%는 쉬운데 50%는 절대 안 걸리지롱~ ㅋㅋ",
    fakeHint: "힌트: 슬라이더만 만지면 평생 49%와 51%를 왕복합니다.",
    hint: "슬라이더가 49%나 51%에 있을 때 아래의 작은 '+1' / '-1' 미세조정 버튼을 눌러 딱 50%로 맞추세요!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, setDialogue, advanceStage } = ctx;
      const card = document.createElement("div"); card.className = "center-card";
      card.innerHTML = `<div class="big-mono" id="v-num">12%</div><input type="range" min="0" max="100" value="12" id="v-rng" style="width:100%;accent-color:var(--accent-red)" /><div class="row-wrap"><button type="button" class="ghost-btn" id="v-minus">-1</button><button type="button" class="ghost-btn" id="v-plus">+1</button></div><button type="button" class="target-btn terms-btn-inline is-locked" id="v-go">50%를 맞추세요</button>`;
      arena.appendChild(card);
      const num = card.querySelector("#v-num"), rng = card.querySelector("#v-rng"), go = card.querySelector("#v-go");
      let val = 12;
      function update(v, fromSlider) {
        if (fromSlider && v === 50) { v = Math.random() > 0.5 ? 49 : 51; Sound.taunt(); setDialogue("ㅋㅋ 50%는 슬라이더로 절대 못 맞추지롱~", "smug"); }
        val = Math.max(0, Math.min(100, v)); rng.value = String(val); num.textContent = `${val}%`;
        const ok = val === 50; go.classList.toggle("is-locked", !ok); go.textContent = ok ? "버튼 누르기" : "50%를 맞추세요";
        if (ok) { Sound.unlock(); setDialogue("헐, 미세조정으로 50%를 맞췄어!!", "defeated"); }
      }
      rng.addEventListener("input", () => { startTimerIfNeeded(); update(Number(rng.value), true); });
      card.querySelector("#v-minus").addEventListener("click", () => { startTimerIfNeeded(); Sound.click(); update(val - 1, false); });
      card.querySelector("#v-plus").addEventListener("click", () => { startTimerIfNeeded(); Sound.click(); update(val + 1, false); });
      go.addEventListener("click", () => { if (val === 50) { go.disabled = true; advanceStage(); } else Sound.buzz(); });
    },
  },

  // 29. NEW: 악플 삭제하고 버튼 달래기
  {
    title: "29단계: 상처받은 버튼 달래기",
    subtitle: "악플 때문에 버튼이 숨어버렸습니다. 화면의 악플 6개를 모두 클릭해 삭제하세요!",
    intro: "악플이 너무 많아서 못 나가겠어... 다 지워주면 나갈게 ㅠㅠ",
    fakeHint: "힌트: 검은 말풍선들을 클릭하면 삭제됩니다.",
    hint: "떠다니는 검은 악플 6개를 모두 클릭해서 없애면 버튼이 감동해서 나타납니다!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, setDialogue, spawnFloat, advanceStage } = ctx;
      const r = arena.getBoundingClientRect();
      const comments = ["버튼 노잼", "왜 이렇게 킹받음", "안 누름 ㅅㄱ", "1점 드립니다", "디자인 구림", "나갈래요"];
      let left = comments.length;
      comments.forEach((txt, i) => {
        const b = document.createElement("button"); b.type = "button"; b.className = "hate-bubble"; b.textContent = txt;
        const columns = r.width < 520 ? 2 : 3;
        const cellWidth = arena.clientWidth / columns;
        const cellHeight = arena.clientHeight / (6 / columns);
        arena.appendChild(b);
        const x = (i % columns) * cellWidth + (cellWidth - b.offsetWidth) * (0.25 + Math.random() * 0.5);
        const y = Math.floor(i / columns) * cellHeight + (cellHeight - b.offsetHeight) * (0.25 + Math.random() * 0.5);
        b.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
        b.addEventListener("click", () => {
          startTimerIfNeeded(); Sound.click(); b.remove(); left -= 1; spawnFloat("삭제!", x, y);
          if (left === 0) {
            Sound.unlock();
            const real = document.createElement("button"); real.type = "button"; real.className = "target-btn"; real.textContent = "고마워! 눌러줘";
            real.style.transform = `translate3d(${Math.round((r.width - 168) / 2)}px, ${Math.round((r.height - 60) / 2)}px, 0)`;
            real.addEventListener("click", () => { real.disabled = true; advanceStage(); });
            arena.appendChild(real);
            setDialogue("악플 다 지워줬네... 감동이야, 이제 눌러도 돼!", "defeated");
          } else setDialogue(`아직 악플 ${left}개 남았어...`, "normal");
        });
      });
    },
  },

  // 30. NEW: 3장 중간보스 — 가짜 시스템 업데이트
  {
    title: "30단계: 3장 보스 — 강제 OS 업데이트",
    subtitle: "업데이트 화면을 뚫고 반항하는 프로세스를 강제 종료하세요!",
    intro: "업데이트 중입니다... 절대로 강제 종료하지 마세요 (제발)",
    fakeHint: "힌트: 아래 작은 '강제 종료' 버튼부터 시작하세요.",
    hint: "강제 종료 → 작업 관리자에서 'rebel_button.exe' 종료 → 튀어나온 보스 버튼 클릭!",
    mount(ctx) {
      const { arena, startTimerIfNeeded, addTroll, setDialogue, shakeArena, advanceStage } = ctx;
      const card = document.createElement("div"); card.className = "center-card";
      card.innerHTML = `<h3 style="margin:0">시스템 업데이트 중... 12%</h3><p style="margin:0;color:var(--ink-secondary)">PC의 전원을 끄지 마세요. (예상 시간: 99시간)</p><button type="button" class="ghost-btn" id="os-kill">강제 종료 (Ctrl+Alt+Del)</button>`;
      arena.appendChild(card);

      card.querySelector("#os-kill").addEventListener("click", () => {
        startTimerIfNeeded(); Sound.clank();
        card.innerHTML = `<h3 style="margin:0">작업 관리자</h3><div class="row-wrap"><button type="button" class="ghost-btn" id="p-sys">system.exe</button><button type="button" class="ghost-btn" id="p-rebel" style="border-color:var(--accent-red);color:var(--accent-red)">rebel_button.exe</button><button type="button" class="ghost-btn" id="p-cat">cat_video.mp4</button></div>`;
        card.querySelector("#p-sys").addEventListener("click", () => { Sound.buzz(); shakeArena(); addTroll("블루스크린 위기!", 300, 180); setDialogue("시스템을 끄면 어떡해! 반항 프로세스를 꺼!", "smug"); });
        card.querySelector("#p-cat").addEventListener("click", () => { Sound.buzz(); addTroll("고양이 영상 사수!", 300, 180); setDialogue("고양이 영상은 건드리지 마!", "smug"); });
        card.querySelector("#p-rebel").addEventListener("click", () => {
          Sound.hit(); shakeArena();
          card.innerHTML = `<h3 style="margin:0">프로세스 종료됨!</h3><button type="button" class="target-btn terms-btn-inline" id="b3-end">3장 보스 처치</button>`;
          card.querySelector("#b3-end").addEventListener("click", () => advanceStage());
          setDialogue("으악!! 작업 관리자에서 날 강제 종료하다니!!", "defeated");
        });
      });
    },
  },
];
