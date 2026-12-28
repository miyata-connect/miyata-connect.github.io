// App Storeのアプリの番号を入れる所は、ここだけ。
// App Storeに出たら、ページの住所の「id」の後ろの数字を store の "" の中に入れる。空のうちは「公開を準備中です」と出る。
const APPS = {
  walk: { name: "AI徒歩ナビ", scheme: "walkvoice", store: "" },
  car: { name: "AI車ナビ", scheme: "carnavi", store: "" },
};

// アプリが入っていれば、そのアプリを開く。入っていないときだけ、App Storeへ進む。
// リンクの「#」の後ろ（場所・ルート・マップ）は、アプリへ渡すだけ。このページには出さず、どこへも送らない。
(() => {
  const app = APPS[document.body.dataset.app], agent = navigator.userAgent;
  const text = document.getElementById("text"), go = document.getElementById("go"), shop = document.getElementById("shop");
  const say = (words) => { text.textContent = words; };
  const code = location.hash.slice(1);
  if (!/iPhone|iPad|iPod/.test(agent) && !(/Macintosh/.test(agent) && navigator.maxTouchPoints > 1)) { say("iPhoneのアプリです。iPhoneで、このリンクを押してください。"); return; }

  // LINEの中の画面で開いたときは、iPhoneのブラウザで開き直す（LINE公式の印）。ブラウザからなら、アプリを開ける
  const line = /\bLine\//i.test(agent);
  if (line && !/[?&]openExternalBrowser=1(&|$)/.test(location.search)) {
    location.replace(location.pathname + "?openExternalBrowser=1" + location.hash);
    return;
  }

  // App Storeの案内。番号が空のうちは、ボタンを出さない
  const page = /^\d+$/.test(app.store) ? "https://apps.apple.com/jp/app/id" + app.store : "";
  const guide = page ? "App Storeから入れたあと、届いたリンクをもう一度押してください。" : "App Storeでの公開を準備中です。";
  const toStore = () => {
    say(app.name + "が入っていません。" + guide);
    go.hidden = true;
    shop.hidden = !page;
    if (page) location.replace(page);
  };
  if (page) shop.href = page;
  if (!/^[A-Za-z0-9._~%=-]{1,20000}$/.test(code)) { say("リンクの中身が欠けています。届いたリンクを、もう一度押してください。"); return; }

  const link = app.scheme + "://go#" + code;
  go.textContent = app.name + "で開く";
  go.href = link;
  // SNSなどのアプリの中の画面は、アプリが入っていても開けないことがある。入っていないとは決めつけず、ボタンを出す
  const inside = line || /Instagram|FBAN|FBAV|Twitter|TikTok/i.test(agent);

  // アプリが入っていると、iPhoneが「開きますか？」と聞くので、このページは前から外れる。外れなければ、入っていない
  let found = false, left = false, timer = 0;
  const seen = () => {
    if (found) return;
    found = true;
    clearTimeout(timer);
    say(app.name + "で開きます。");
    go.hidden = false;
  };
  const away = () => { left = true; seen(); };
  addEventListener("blur", seen);
  addEventListener("pagehide", away);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") away(); });
  // 窓を閉じただけで、アプリへ移らなかったとき（取り消した、またはアプリがなく「開けません」と出た）は、両方の道を見せる
  addEventListener("focus", () => setTimeout(() => {
    if (!found || left) return;
    say("アプリが入っている方は、下のボタンで開けます。入っていない方は、" + guide);
    shop.hidden = !page;
  }, 700));
  say(app.name + "を開いています。");
  timer = setTimeout(() => {
    if (found) return;
    if (inside) { say("下のボタンを押すと、" + app.name + "で開きます。"); go.hidden = false; return; }
    toStore();
  }, 2000);
  location.href = link;
})();
