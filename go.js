// 「#」の後ろの場所を読み、ボタンに入れる。どこへも送らない
(() => {
  const a = location.hash.slice(1).split("."), y = Number(a[1]) / 1e5, x = Number(a[2]) / 1e5;
  const ok = a.length === 4 && a[0] === "1" && /^-?\d+$/.test(a[1]) && /^-?\d+$/.test(a[2]) && Math.abs(y) <= 90 && Math.abs(x) <= 180;
  if (!ok) { document.getElementById("name").textContent = "場所を読めませんでした"; return; }
  let name = "";
  try { name = new TextDecoder().decode(Uint8Array.from(atob(a[3].replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0))); } catch {}
  document.getElementById("name").textContent = name || "送られてきた場所";
  const app = document.getElementById("app"), map = document.getElementById("map");
  app.href = app.dataset.scheme + "://go#" + location.hash.slice(1);
  map.href = `https://maps.apple.com/?q=${y},${x}`;
  app.hidden = map.hidden = false;
})();
