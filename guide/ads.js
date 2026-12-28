// Only the reading page owns a manual slot. Never load ads in the game.
(() => {
  const box = document.querySelector("article [data-ad]");
  if (!box || location.hostname !== "button.jsbean.art") return;
  const client = "ca-pub-2428762540238019";
  const slot = document.createElement("ins");
  slot.className = "adsbygoogle";
  slot.dataset.adClient = client;
  slot.dataset.adSlot = "8719477431";
  const space = box.parentElement.clientWidth;
  if (space < 250) return;
  slot.style.display = "block";
  slot.style.width = (space >= 728 ? 728 : Math.min(space, 336)) + "px";
  slot.style.height = (space >= 728 ? 90 : space >= 336 ? 280 : 250) + "px";
  box.append(slot);
  box.hidden = false;

  const watchWidth = new ResizeObserver(() => {
    if (box.clientWidth < parseInt(slot.style.width, 10)) collapse();
  });
  const collapse = () => {
    watchWidth.disconnect();
    status.disconnect();
    box.hidden = true;
  };
  const status = new MutationObserver(() => {
    if (slot.dataset.adStatus === "unfilled") collapse();
  });
  watchWidth.observe(box);
  status.observe(slot, {attributes:true, attributeFilter:["data-ad-status"]});
  const loader = document.createElement("script");
  loader.async = true;
  loader.crossOrigin = "anonymous";
  loader.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + client;
  loader.onerror = collapse;
  loader.onload = () => {
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); }
    catch { collapse(); }
  };
  document.head.append(loader);
})();
