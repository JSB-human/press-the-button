const fs = require("node:fs");
const assert = require("node:assert/strict");
const origin = "https://button.jsbean.art";
const site = "버튼을 눌러보세요";
const image = origin + "/share.png";
const out = process.argv.includes("--check") ? ".vercel/test-dist" : "dist";
const read = path => fs.readFileSync(path, "utf8");
const write = (path, content) => fs.writeFileSync(out + path, content);
const escape = s => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const paths = [];
const titles = new Set();
const summaries = new Set();

// Stage files register definitions only. Their DOM handlers run exclusively in the game.
global.window = {};
const assets = ["styles.css","game.js","sound.js","mascot.svg","star.svg","glove.svg","smile.svg","share.png","guide/guide.css","guide/ads.js"];
for (let i = 1; i <= 5; i++) {
  const file = "stages-" + i + ".js";
  require("./" + file);
  assets.push(file);
}
const {stages, walkthroughs, title, link, directory, article} = require("./guide/guide.js");
assert.equal(stages.length, 50);
assert.equal(walkthroughs.length, stages.length);
fs.mkdirSync(out + "/guide", { recursive:true });
for (const file of assets) fs.copyFileSync(file, out + "/" + file);

function page(path, name, description, type, template, extra = {}) {
  const url = origin + path;
  const graph = [{ "@type":type, name, description, url, inLanguage:"ko-KR", image, ...extra }];
  if (path !== "/") {
    const crumbs = [[site, "/"], ["50단계 공략집", "/guide/"]];
    if (path !== "/guide/") crumbs.push([extra.headline, path]);
    graph.push({"@type":"BreadcrumbList", itemListElement:crumbs.map(([name, href], i) =>
      ({"@type":"ListItem", position:i+1, name, item:origin+href}))});
  }
  const ld = JSON.stringify({"@context":"https://schema.org","@graph":graph}).replaceAll("<","\\u003c");
  const head = `<title>${escape(name)}</title>
  <meta name="description" content="${escape(description)}">
  <link rel="canonical" href="${url}">
  <link rel="alternate" type="application/rss+xml" title="${site} 공략" href="${origin}/rss.xml">
  <meta property="og:type" content="${type === "Article" ? "article" : "website"}">
  <meta property="og:locale" content="ko_KR">
  <meta property="og:site_name" content="${site}">
  <meta property="og:title" content="${escape(name)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${image}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <script type="application/ld+json">${ld}</script>`;
  const html = template.replace("{{head}}", () => head);
  assert(!html.includes("{{") && !html.includes("undefined"), path);
  assert.equal(html.match(/<h1\b/g)?.length, 1);
  assert(!titles.has(name) && !summaries.has(description), path);
  titles.add(name);
  summaries.add(description);
  paths.push(url);
  fs.mkdirSync(out + path, {recursive:true});
  write(path + "index.html", html);
}

page("/", site + " | 50단계 반항하는 버튼 게임", "도망가는 빨간 버튼부터 최종 보스까지, 모바일과 PC에서 즐기는 50단계 순발력·추리 퍼즐 게임입니다. 단계별 공략을 보고 별과 기록에 도전하세요.", "VideoGame", read("index.html"), {genre:"퍼즐", gamePlatform:"Web browser"});
const guide = read("guide/index.html");
function render(body, n) {
  return guide.replace("{{body}}", () => body)
    .replace("{{play}}", n ? "/?stage=" + n : "/")
    .replace("{{label}}", n ? n + "단계 도전" : "게임으로")
    .replace("{{ads}}", n && n !== 42 ? '<script src="/guide/ads.js"></script>' : "");
}
page("/guide/", site + " 공략집 | 1~50단계 정답과 힌트", "버튼을 눌러보세요 게임의 전체 50단계 공략입니다. 단계별 정답, 터치와 마우스 조작법, 보스 공략과 자주 놓치는 함정을 확인하세요.", "CollectionPage", render(directory()));

const items = walkthroughs.map(([heading, first, second, tip], i) => {
  const n = i+1;
  assert(stages[i].title.startsWith(n + "단계:") && tip, "Check walkthrough " + n);
  const headline = n + "단계 " + title(n) + " 공략";
  const description = heading + ". " + first;
  const url = origin + link(n);
  page(link(n), headline + " | " + site, description, "Article", render(article(n), n),
    {headline, mainEntityOfPage:url, articleSection:Math.ceil(n/10) + "장", articleBody:[first,second,tip].join(" ")});
  return `<item><title>${escape(headline)}</title><link>${url}</link><guid>${url}</guid><description>${escape([heading,first,second,tip].join(" "))}</description></item>`;
});
write("/rss.xml", `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${site} 공략집</title><link>${origin}/guide/</link><description>50단계 풀이와 조작 요령</description><language>ko-KR</language>
${items.join("\n")}
</channel></rss>`);
write("/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(url => "<url><loc>" + url + "</loc></url>").join("\n")}
</urlset>`);
write("/robots.txt", "User-agent: *\nAllow: /\n\nSitemap: " + origin + "/sitemap.xml\n");
console.log("Generated", paths.length, "pages and", items.length, "feed entries");
