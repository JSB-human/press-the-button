const walkthroughs = require("./notes.js");
const chapters = ["첫 번째 함정", "움직임과 감각", "화면 속 속임수", "추리와 타이밍", "마지막 반항"];
const stages = chapters.flatMap((_, i) => window["STAGES_CH" + (i + 1)]);
const title = n => stages[n-1].title.replace(/^\d+단계:\s*/, "");
const pad = n => String(n).padStart(2, "0");
const link = n => `/guide/${n}/`;
const art = ["star","smile","glove","star","mascot"];

function directory() {
  return `
    <div class="intro"><h1>버튼을 눌러보세요 공략집</h1>
    <p>1단계부터 50단계까지 막힌 단계만 골라 보세요. 풀이 순서와 놓치기 쉬운 함정을 모았습니다.</p></div>
    <nav class="tabs" aria-label="장 바로가기">${chapters.map((_, i) => `<a href="#ch${i+1}">${i+1}장</a>`).join("")}</nav>
    ${chapters.map((name, i) => `<section id="ch${i+1}"><h2>${i+1}장 · ${name}</h2>
      <div class="tiles">${Array.from({length:10}, (_, j) => {
        const n = i*10+j+1;
        return `<a href="${link(n)}"><b>${pad(n)}</b><span>${title(n)}</span></a>`;
      }).join("")}</div></section>`).join("")}`;
}

function article(n) {
  const chapter = Math.floor((n-1)/10);
  const [heading, first, next, trap] = walkthroughs[n-1];
  const related = [1,2,3,4].map(offset => chapter*10 + (n-1+offset)%10 + 1)
    .filter(i => i !== 42).slice(0,3);
  return `
    <article>
      <div class="intro">
        <img class="art" alt="" src="/${art[chapter]}.svg">
        <a href="/guide/#ch${chapter+1}">← ${chapter+1}장 · ${chapters[chapter]}</a>
        <h1><b>${n}단계</b> ${title(n)} 공략</h1>
      </div>
      <div class="paper">
        <h2>${heading}</h2>
        <ol><li>${first}</li><li>${next}</li></ol>
        <div class="trap"><strong>여기서 막혔다면</strong><p>${trap}</p></div>
      </div>
      ${n === 42 ? "" : '<aside hidden data-ad aria-label="광고"><small>광고</small></aside>'}
      <section class="practice"><h2>같은 장에서 더 연습하기</h2>
        <dl>${related.map(i => `<dt><a href="${link(i)}">${i}단계 · ${title(i)} 공략 →</a></dt><dd>${walkthroughs[i-1][1]}</dd>`).join("")}</dl>
      </section>
    </article>
    <nav class="pager" aria-label="공략 이동">
      ${n>1 ? `<a href="${link(n-1)}">← ${n-1}단계</a>` : ""}
      <a href="/guide/#ch${chapter+1}">전체 공략</a>
      ${n<50 ? `<a href="${link(n+1)}">${n+1}단계 →</a>` : ""}
    </nav>`;
}

module.exports = { chapters, stages, walkthroughs, title, link, directory, article };
