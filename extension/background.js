// Talks to the Darlink server (address looked up from the fixed entry, so tunnel changes are fine).
const ENTRIES = { prod: "https://alitaxky.icu/darlink/backend.json", demo: "https://alitaxky.icu/darlink-demo/backend.json" };

async function serverBase() {
  const { env = "demo" } = await chrome.storage.local.get("env");
  const res = await fetch(`${ENTRIES[env] || ENTRIES.demo}?t=${Date.now()}`, { cache: "no-store" });
  const data = await res.json();
  if (!/^https:\/\//.test(data.url || "")) throw new Error("no server");
  return data.url.replace(/\/$/, "");
}

async function api(path, body) {
  const base = await serverBase();
  const res = await fetch(base + path, {
    method: body ? "POST" : "GET",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  return res.json();
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  (async () => {
    try {
      if (msg.type === "login") {
        const res = await api("/api/auth/verify", { email: msg.email, password: msg.password, code: "", lang: "zhHans" });
        if (res.ok && res.session) {
          await chrome.storage.local.set({ token: res.session.token, email: res.session.email });
          return sendResponse({ ok: true, email: res.session.email });
        }
        return sendResponse({ ok: false, error: res.error || "登录失败" });
      }
      if (msg.type === "take") {
        const { token } = await chrome.storage.local.get("token");
        if (!token) return sendResponse({ ok: false, error: "请先点浏览器右上角的插件图标登录 Darlink" });
        const res = await api("/api/twin/take", { user_token: token, title: msg.title, context: msg.context, kind: "comment" });
        return sendResponse(res.ok ? { ok: true, text: res.text } : { ok: false, error: res.reason === "auth_required" ? "登录已失效，请重新登录" : "分身暂时没空，稍后再试" });
      }
      sendResponse({ ok: false, error: "unknown" });
    } catch (e) {
      sendResponse({ ok: false, error: "连不上 Darlink 服务器" });
    }
  })();
  return true;
});
