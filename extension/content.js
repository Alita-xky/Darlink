// Adds a "分身评论" button on Zhihu question / article pages. Drafts only: nothing is ever sent for you.
(() => {
  if (document.getElementById("darlink-twin-fab")) return;
  const fab = document.createElement("button");
  fab.id = "darlink-twin-fab";
  fab.type = "button";
  fab.textContent = "分身评论";
  document.body.appendChild(fab);

  const panel = document.createElement("div");
  panel.id = "darlink-twin-panel";
  panel.hidden = true;
  panel.innerHTML = `
    <div class="dl-head"><b>你的分身来起草</b><button type="button" class="dl-x" aria-label="关闭">×</button></div>
    <p class="dl-topic"></p>
    <textarea class="dl-text" placeholder="点「让分身写」，分身会用你的口吻和立场写一条评论"></textarea>
    <div class="dl-row">
      <button type="button" class="dl-primary" data-act="write">让分身写</button>
      <button type="button" data-act="fill">填入评论框</button>
      <button type="button" data-act="copy">复制</button>
    </div>
    <p class="dl-note">只起草，不会替你发送。发不发由你决定。</p>`;
  document.body.appendChild(panel);

  const topicTitle = () => {
    const h1 = document.querySelector("h1.QuestionHeader-title, h1.Post-Title, h1");
    return (h1 ? h1.textContent : document.title).replace(/ - 知乎$/, "").trim().slice(0, 150);
  };
  const topicContext = () => {
    const detail = document.querySelector(".QuestionRichText, .Post-RichText, .RichContent-inner");
    return detail ? detail.textContent.trim().slice(0, 400) : "";
  };
  const text = panel.querySelector(".dl-text");
  const note = panel.querySelector(".dl-note");

  fab.addEventListener("click", () => {
    panel.hidden = !panel.hidden;
    panel.querySelector(".dl-topic").textContent = topicTitle();
  });
  panel.querySelector(".dl-x").addEventListener("click", () => { panel.hidden = true; });

  panel.addEventListener("click", async (event) => {
    const act = event.target.closest("button[data-act]")?.dataset.act;
    if (act === "write") {
      event.target.disabled = true;
      event.target.textContent = "分身正在写…";
      const res = await chrome.runtime.sendMessage({ type: "take", title: topicTitle(), context: topicContext() });
      event.target.disabled = false;
      event.target.textContent = "再写一版";
      if (res && res.ok) text.value = res.text;
      else note.textContent = (res && res.error) || "分身暂时没空";
    }
    if (act === "copy") {
      try { await navigator.clipboard.writeText(text.value); note.textContent = "已复制，粘贴到评论框即可。"; } catch (_e) { /* ignore */ }
    }
    if (act === "fill") {
      // the comment editor must be open; we only insert text, the user presses send
      const editor = [...document.querySelectorAll(".CommentEditor-input [contenteditable='true'], .public-DraftEditor-content, [contenteditable='true']")]
        .find((el) => el.offsetParent !== null);
      if (!editor) { note.textContent = "先点开知乎的评论框，再点「填入评论框」。"; return; }
      editor.focus();
      document.execCommand("insertText", false, text.value);
      note.textContent = "已填入，检查一下再自己点发送。";
    }
  });
})();
