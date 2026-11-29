const $ = (id) => document.getElementById(id);
chrome.storage.local.get(["email", "env"]).then(({ email, env }) => {
  if (env) $("env").value = env;
  $("state").textContent = email ? `已登录：${email}` : "还没登录";
});
$("env").addEventListener("change", () => chrome.storage.local.set({ env: $("env").value, token: "", email: "" }).then(() => { $("state").textContent = "已切换服务器，请重新登录"; }));
$("login").addEventListener("click", async () => {
  $("login").disabled = true;
  await chrome.storage.local.set({ env: $("env").value });
  const res = await chrome.runtime.sendMessage({ type: "login", email: $("email").value.trim(), password: $("password").value });
  $("login").disabled = false;
  $("state").textContent = res && res.ok ? `已登录：${res.email}` : (res && res.error) || "登录失败";
});
