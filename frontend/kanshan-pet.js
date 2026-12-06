/*
 * 刘看山桌宠 (Liu Kanshan desktop pet) for Darlink.
 *
 * Drop-in: <script src="/kanshan-pet.js" data-context="landing|app" defer></script>
 * - drag it anywhere (mouse, touch or arrow keys when focused); the spot is remembered
 * - click it for the action menu: wave, dribble, laptop, nap, stroll, say something
 * - it strolls along on its own, naps when you are away, and wakes up when you come back
 * - hide it with × or 藏起来; a small tab on the right edge brings it back (also remembered)
 * Public API: window.KanshanPet.say(key|text), .play(action), .hide(), .show(), .roam(bool)
 * Animations: /files/kanshan/kanshan-{idle,wave,sway,laptop,sleepy,ball}.webp (+ -still.webp)
 * 刘看山形象 © 知乎.
 */
(function () {
  'use strict';
  if (window.KanshanPet) return;
  try { if (window.top !== window.self) return; } catch (_e) { return; }

  var script = document.currentScript;
  var CONTEXT = (script && script.getAttribute('data-context')) || 'app';
  var BASE = (script && script.getAttribute('data-base')) || '/files/kanshan/';
  var STORE_KEY = 'darlink-kanshan-pet';
  var SESSION_KEY = 'darlink-kanshan-greeted';
  var LANG_KEY = 'darlink-lang';

  var ACTIONS = {
    idle: { file: 'kanshan-idle', ms: 5000, loop: true },
    wave: { file: 'kanshan-wave', ms: 4000 },
    sway: { file: 'kanshan-sway', ms: 3000, loop: true },
    laptop: { file: 'kanshan-laptop', ms: 6000 },
    sleepy: { file: 'kanshan-sleepy', ms: 5000, loop: true },
    ball: { file: 'kanshan-ball', ms: 4000 }
  };

  var COPY = {
    zhHans: {
      name: '刘看山', role: '知乎吉祥物 · 你的 Darlink 向导',
      body: '和刘看山互动（可拖动）', hide: '藏起来', hideAria: '藏起刘看山', peek: '看山', peekAria: '叫出刘看山',
      roamOff: '别乱跑', roamOn: '随便逛', close: '关闭',
      acts: { wave: '打招呼', ball: '运球', laptop: '敲电脑', sleepy: '打个盹', stroll: '去散步', talk: '说句话' },
      say: {
        greet: '嗨，我是刘看山！点我玩，拖我走。',
        hero: '先说一句：你想认识什么样的人？',
        hot: '在热榜下表个态，分身会更像你哦。',
        stance: '记下了！立场相近的同学会先亮起来。',
        how: '小搭很会聊天的，别紧张～',
        plaza: '先读 TA 的回答，再决定要不要聊。',
        scenes: '学习、恋爱、社交，你想先找哪种搭子？',
        trust: '放心，分身只起草，发不发你说了算。',
        cta: '准备好了吗？我在这儿等你。',
        back: '你回来啦！', wave: '你好呀！', ball: '来一局？', laptop: '我上知乎查查资料……',
        sleepy: '呼……zzZ', stroll: '溜达溜达～', hide: '我先躲起来，想我了就点右边的小标签。',
        show: '我回来啦！', roamOff: '好，我就待在这儿。', roamOn: '那我到处逛逛～', poke: '嘿嘿，好痒～'
      },
      tips: [
        '有问题，就会有答案；有观点，就会遇见同频的人。',
        '先和 TA 的分身聊几句，再决定要不要加好友。',
        '认真回答问题的人，最可爱。',
        '累了就去热榜逛逛吧。',
        '今天也要记得喝水。',
        '分身说话太像你？说明你表达得很清楚！',
        '我的鼻子是黑色的，我的观点是鲜明的。'
      ]
    },
    zhHant: {
      name: '劉看山', role: '知乎吉祥物 · 你的 Darlink 嚮導',
      body: '和劉看山互動（可拖動）', hide: '藏起來', hideAria: '藏起劉看山', peek: '看山', peekAria: '叫出劉看山',
      roamOff: '別亂跑', roamOn: '隨便逛', close: '關閉',
      acts: { wave: '打招呼', ball: '運球', laptop: '敲電腦', sleepy: '打個盹', stroll: '去散步', talk: '說句話' },
      say: {
        greet: '嗨，我是劉看山！點我玩，拖我走。',
        hero: '先說一句：你想認識什麼樣的人？',
        hot: '在熱榜下表個態，分身會更像你哦。',
        stance: '記下了！立場相近的同學會先亮起來。',
        how: '小搭很會聊天的，別緊張～',
        plaza: '先讀 TA 的回答，再決定要不要聊。',
        scenes: '學習、戀愛、社交，你想先找哪種搭子？',
        trust: '放心，分身只起草，發不發你說了算。',
        cta: '準備好了嗎？我在這兒等你。',
        back: '你回來啦！', wave: '你好呀！', ball: '來一局？', laptop: '我上知乎查查資料……',
        sleepy: '呼……zzZ', stroll: '溜達溜達～', hide: '我先躲起來，想我了就點右邊的小標籤。',
        show: '我回來啦！', roamOff: '好，我就待在這兒。', roamOn: '那我到處逛逛～', poke: '嘿嘿，好癢～'
      },
      tips: [
        '有問題，就會有答案；有觀點，就會遇見同頻的人。',
        '先和 TA 的分身聊幾句，再決定要不要加好友。',
        '認真回答問題的人，最可愛。',
        '累了就去熱榜逛逛吧。',
        '今天也要記得喝水。',
        '分身說話太像你？說明你表達得很清楚！',
        '我的鼻子是黑色的，我的觀點是鮮明的。'
      ]
    },
    en: {
      name: 'Liu Kanshan', role: "Zhihu's mascot · your Darlink guide",
      body: 'Play with Liu Kanshan (draggable)', hide: 'Hide', hideAria: 'Hide Liu Kanshan', peek: 'Kanshan', peekAria: 'Bring Liu Kanshan back',
      roamOff: 'Stay put', roamOn: 'Roam', close: 'Close',
      acts: { wave: 'Wave', ball: 'Dribble', laptop: 'Laptop', sleepy: 'Nap', stroll: 'Stroll', talk: 'Say hi' },
      say: {
        greet: "Hi, I'm Liu Kanshan! Click to play, drag to move me.",
        hero: 'Start with one line: who would you like to meet?',
        hot: 'Take a stance on the hot list and your twin sounds more like you.',
        stance: 'Noted! Classmates who think alike will light up first.',
        how: 'Xiaoda is easy to talk to, no pressure.',
        plaza: 'Read their answers first, then decide whether to chat.',
        scenes: 'Study, romance or social: which buddy first?',
        trust: 'Relax: your twin only drafts, you decide what is sent.',
        cta: "Ready? I'll be right here.",
        back: 'Welcome back!', wave: 'Hello there!', ball: 'Fancy a game?', laptop: 'Let me look that up on Zhihu…',
        sleepy: 'Zzz…', stroll: 'Just strolling…', hide: "I'll hide. Click the little tab on the right to call me back.",
        show: "I'm back!", roamOff: "OK, I'll stay right here.", roamOn: "I'll wander around then!", poke: 'Hehe, that tickles!'
      },
      tips: [
        'Where there are questions, there are answers; where there are views, there are people like you.',
        'Chat with their twin first, then decide on a friend request.',
        'People who answer questions seriously are the best.',
        'Tired? Take a stroll through the hot list.',
        'Remember to drink some water today.',
        'Your twin sounds just like you? You must express yourself well!'
      ]
    }
  };

  /* ---------------- state ---------------- */
  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var saved = readStore();
  var state = {
    hidden: !!saved.hidden,
    roam: saved.roam !== false,
    x: 0, y: 0, size: 128,
    facing: 1,
    mode: 'idle',
    panelOpen: false,
    lastActivity: Date.now(),
    lastSay: 0,
    said: {},
    pokes: 0
  };
  var timers = { action: 0, bubble: 0, roam: 0, poke: 0 };
  var walkFrame = 0;
  var playToken = 0;
  var blobs = {};
  var currentObjectUrl = null;

  function readStore() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY) || '{}') || {}; } catch (_e) { return {}; }
  }
  function writeStore() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        hidden: state.hidden, roam: state.roam,
        rx: Math.round(vw() - state.size - state.x), by: Math.round(vh() - state.size - state.y)
      }));
    } catch (_e) { /* storage blocked */ }
  }
  // Landing: follow the page's own language. App: follow the app setting (darlink-lang, default en).
  function lang() {
    if (CONTEXT === 'landing') {
      var h = (document.documentElement.lang || '').toLowerCase();
      if (h.indexOf('zh-hant') === 0) return 'zhHant';
      if (h.indexOf('zh') === 0) return 'zhHans';
      if (h.indexOf('en') === 0) return 'en';
    }
    var v = null;
    try { v = localStorage.getItem(LANG_KEY); } catch (_e) {}
    if (v === 'en' || v === 'zhHans' || v === 'zhHant') return v;
    return CONTEXT === 'landing' ? 'zhHans' : 'en';
  }
  function t() { return COPY[lang()] || COPY.zhHans; }
  function vw() { return document.documentElement.clientWidth || window.innerWidth; }
  function vh() { return window.innerHeight; }
  function rand(a, b) { return a + Math.random() * (b - a); }

  /* ---------------- styles ---------------- */
  var css = [
    '.ks-pet{position:fixed;left:0;top:0;z-index:9000;width:var(--ks-size);height:var(--ks-size);transition:opacity .35s ease;-webkit-tap-highlight-color:transparent;font-family:-apple-system,BlinkMacSystemFont,"Helvetica Neue","PingFang SC","Microsoft YaHei","Noto Sans CJK SC","WenQuanYi Micro Hei",Arial,sans-serif}',
    '.ks-pet.ks-gone{opacity:0;pointer-events:none}',
    '.ks-body{position:absolute;inset:0;display:block;width:100%;height:100%;padding:0;margin:0;border:0;background:none;cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none;outline:none}',
    '.ks-body:focus-visible .ks-sprite{outline:2px solid rgba(23,114,246,.65);outline-offset:-6px;border-radius:16px}',
    '.ks-pet.ks-dragging .ks-body{cursor:grabbing}',
    '.ks-pet.ks-dragging .ks-sprite{outline:none!important}',
    '.ks-shadow{position:absolute;left:50%;bottom:4%;width:48%;height:7%;transform:translateX(-50%);border-radius:50%;background:rgba(18,18,18,.16);filter:blur(2px);transition:transform .2s ease,opacity .2s ease}',
    '.ks-pet.ks-dragging .ks-shadow{transform:translateX(-50%) scale(.7);opacity:.5}',
    '.ks-sprite{position:absolute;inset:0;transform-origin:50% 92%;transition:transform .18s ease}',
    '.ks-body:hover .ks-sprite{transform:translateY(-3px)}',
    '.ks-img{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;-webkit-user-drag:none;transform:scaleX(var(--ks-flip,1));transition:transform .12s ease}',
    '.ks-x{position:absolute;top:8%;right:6%;width:22px;height:22px;display:grid;place-items:center;padding:0;border:0;border-radius:50%;background:#fff;color:#8590a6;box-shadow:0 1px 4px rgba(18,18,18,.18);font-size:14px;line-height:1;cursor:pointer;opacity:0;transform:scale(.85);transition:opacity .15s ease,transform .15s ease}',
    '.ks-pet:hover .ks-x,.ks-x:focus-visible,.ks-pet.ks-touch .ks-x{opacity:1;transform:none}',
    '.ks-x:hover{color:#121212}',
    '.ks-bubble,.ks-panel{position:absolute;bottom:calc(100% - 6px);right:6px;background:#fff;color:#121212;border:1px solid rgba(18,18,18,.06);border-radius:8px;box-shadow:0 8px 28px rgba(18,18,18,.14);text-align:left}',
    '.ks-bubble{width:max-content;max-width:min(240px,calc(100vw - 32px));padding:9px 12px;font-size:13px;line-height:1.55;opacity:0;transform:translateY(6px);transition:opacity .2s ease,transform .2s ease;pointer-events:none}',
    '.ks-bubble.ks-on{opacity:1;transform:none}',
    '.ks-bubble::after,.ks-panel::after{content:"";position:absolute;bottom:-6px;right:calc(var(--ks-size) / 2 - 12px);width:10px;height:10px;background:#fff;border-right:1px solid rgba(18,18,18,.06);border-bottom:1px solid rgba(18,18,18,.06);transform:rotate(45deg)}',
    '.ks-bubble b{color:#1772f6;font-weight:600;margin-right:4px}',
    '.ks-panel{width:272px;padding:14px 14px 12px;font-size:13px}',
    '.ks-panel[hidden]{display:none}',
    '.ks-pet.ks-left .ks-bubble,.ks-pet.ks-left .ks-panel{right:auto;left:6px}',
    '.ks-pet.ks-left .ks-bubble::after,.ks-pet.ks-left .ks-panel::after{right:auto;left:calc(var(--ks-size) / 2 - 12px)}',
    '.ks-pet.ks-below .ks-bubble,.ks-pet.ks-below .ks-panel{bottom:auto;top:calc(100% - 4px)}',
    '.ks-pet.ks-below .ks-bubble::after,.ks-pet.ks-below .ks-panel::after{bottom:auto;top:-6px;transform:rotate(225deg)}',
    '.ks-head{display:flex;align-items:flex-start;gap:8px}',
    '.ks-head-text{display:grid;gap:1px;min-width:0}',
    '.ks-head strong{font-size:15px;line-height:1.4}',
    '.ks-head-text span{color:#8590a6;font-size:12px;line-height:1.4}',
    '.ks-close{margin-left:auto;width:24px;height:24px;padding:0;border:0;border-radius:4px;background:none;color:#8590a6;font-size:18px;line-height:1;cursor:pointer}',
    '.ks-close:hover{background:#f6f6f6;color:#121212}',
    '.ks-line{margin:8px 0 12px;padding:8px 10px;border-radius:4px;background:#f6f6f6;color:#444;line-height:1.6;min-height:38px}',
    '.ks-acts{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}',
    '.ks-act{display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 4px 7px;border:1px solid #ebebeb;border-radius:6px;background:#fff;color:#444;font:inherit;font-size:12px;cursor:pointer;transition:border-color .15s ease,color .15s ease,background .15s ease}',
    '.ks-act img{width:44px;height:44px;pointer-events:none}',
    '.ks-act .ks-ico{width:44px;height:44px;display:grid;place-items:center;font-size:22px;color:#1772f6}',
    '.ks-act:hover,.ks-act:focus-visible{border-color:#1772f6;color:#1772f6;background:rgba(23,114,246,.04);outline:none}',
    '.ks-foot{display:flex;gap:6px;margin-top:10px}',
    '.ks-foot button{flex:1;height:30px;border:0;border-radius:4px;font:inherit;font-size:12.5px;cursor:pointer}',
    '.ks-btn-tint{background:rgba(23,114,246,.08);color:#1772f6}',
    '.ks-btn-tint:hover{background:rgba(23,114,246,.15)}',
    '.ks-btn-plain{background:#f6f6f6;color:#444}',
    '.ks-btn-plain:hover{background:#ebebeb}',
    '.ks-peek{position:fixed;right:0;bottom:120px;z-index:9000;display:flex;align-items:center;gap:6px;height:44px;padding:0 10px 0 4px;border:0;border-radius:22px 0 0 22px;background:#fff;color:#1772f6;box-shadow:0 2px 12px rgba(18,18,18,.16);font:600 12px/1 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;cursor:pointer;transform:translateX(8px);transition:transform .2s ease,box-shadow .2s ease}',
    '.ks-peek:hover,.ks-peek:focus-visible{transform:none;box-shadow:0 4px 16px rgba(18,18,18,.2);outline:none}',
    '.ks-peek[hidden]{display:none}',
    '.ks-peek-face{width:36px;height:36px;border-radius:50%;overflow:hidden;background:#f2f4f8;flex:none}',
    '.ks-peek-face img{width:72px;height:72px;margin:-9px 0 0 -20px;max-width:none}',
    '@media (max-width:640px){.ks-panel{width:248px}.ks-act img,.ks-act .ks-ico{width:36px;height:36px}}',
    '@media (prefers-reduced-motion:reduce){.ks-pet,.ks-sprite,.ks-img,.ks-bubble,.ks-peek{transition:none}}'
  ].join('\n');

  /* ---------------- dom ---------------- */
  var root, body, sprite, img, bubble, bubbleText, panel, panelLine, closeBtn, hideX, roamBtn, hideBtn, peek, peekText;

  function el(tag, cls, attrs) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (attrs) Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    return n;
  }
  function stillUrl(name) { return BASE + ACTIONS[name].file + '-still.webp'; }
  function animUrl(name) { return BASE + ACTIONS[name].file + '.webp'; }

  function build() {
    var style = el('style', '', { 'data-kanshan-pet': '' });
    style.textContent = css;
    document.head.appendChild(style);

    root = el('div', 'ks-pet ks-gone', { role: 'region' });
    bubble = el('div', 'ks-bubble', { role: 'status', 'aria-live': 'polite' });
    bubbleText = el('span');
    bubble.appendChild(bubbleText);

    panel = el('div', 'ks-panel', { role: 'dialog', id: 'ks-panel' });
    panel.hidden = true;
    var head = el('div', 'ks-head');
    var headText = el('div', 'ks-head-text');
    var hn = el('strong'); var hr = el('span');
    headText.appendChild(hn); headText.appendChild(hr);
    closeBtn = el('button', 'ks-close', { type: 'button' });
    closeBtn.textContent = '×';
    head.appendChild(headText); head.appendChild(closeBtn);
    panelLine = el('div', 'ks-line', { 'aria-live': 'polite' });
    var acts = el('div', 'ks-acts');
    [['wave', 'wave'], ['ball', 'ball'], ['laptop', 'laptop'], ['sleepy', 'sleepy'], ['stroll', 'sway'], ['talk', null]].forEach(function (a) {
      var b = el('button', 'ks-act', { type: 'button', 'data-act': a[0] });
      if (a[1]) {
        var im = el('img', '', { alt: '', width: '44', height: '44', loading: 'lazy', decoding: 'async' });
        im.src = BASE + ACTIONS[a[1]].file + '-thumb.webp';
        b.appendChild(im);
      } else {
        var ico = el('span', 'ks-ico', { 'aria-hidden': 'true' });
        ico.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4A8 8 0 1 1 20 12z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/></svg>';
        b.appendChild(ico);
      }
      b.appendChild(el('span', 'ks-act-label'));
      acts.appendChild(b);
    });
    var foot = el('div', 'ks-foot');
    roamBtn = el('button', 'ks-btn-plain', { type: 'button' });
    hideBtn = el('button', 'ks-btn-tint', { type: 'button' });
    foot.appendChild(roamBtn); foot.appendChild(hideBtn);
    panel.appendChild(head); panel.appendChild(panelLine); panel.appendChild(acts); panel.appendChild(foot);
    panel.__name = hn; panel.__role = hr;

    body = el('button', 'ks-body', { type: 'button', 'aria-haspopup': 'dialog', 'aria-expanded': 'false', 'aria-controls': 'ks-panel' });
    body.appendChild(el('span', 'ks-shadow', { 'aria-hidden': 'true' }));
    sprite = el('span', 'ks-sprite', { 'aria-hidden': 'true' });
    img = el('img', 'ks-img', { alt: '', draggable: 'false', decoding: 'async' });
    img.src = stillUrl('idle');
    sprite.appendChild(img);
    body.appendChild(sprite);

    hideX = el('button', 'ks-x', { type: 'button' });
    hideX.textContent = '×';

    root.appendChild(bubble); root.appendChild(panel); root.appendChild(body); root.appendChild(hideX);
    document.body.appendChild(root);

    peek = el('button', 'ks-peek', { type: 'button' });
    var face = el('span', 'ks-peek-face', { 'aria-hidden': 'true' });
    var fi = el('img', '', { alt: '', width: '54', height: '54' });
    fi.src = stillUrl('idle');
    face.appendChild(fi);
    peekText = el('span');
    peek.appendChild(face); peek.appendChild(peekText);
    peek.hidden = true;
    document.body.appendChild(peek);

    if (window.matchMedia && window.matchMedia('(hover: none)').matches) root.classList.add('ks-touch');
    applyCopy();
  }

  function applyCopy() {
    var c = t();
    root.setAttribute('aria-label', c.name);
    body.setAttribute('aria-label', c.body);
    hideX.setAttribute('aria-label', c.hideAria);
    hideX.title = c.hide;
    panel.setAttribute('aria-label', c.name);
    panel.__name.textContent = c.name;
    panel.__role.textContent = c.role;
    closeBtn.setAttribute('aria-label', c.close);
    panel.querySelectorAll('.ks-act').forEach(function (b) {
      b.querySelector('.ks-act-label').textContent = c.acts[b.getAttribute('data-act')];
    });
    roamBtn.textContent = state.roam ? c.roamOff : c.roamOn;
    hideBtn.textContent = c.hide;
    peek.setAttribute('aria-label', c.peekAria);
    peekText.textContent = c.peek;
  }

  /* ---------------- animation ---------------- */
  function load(name) {
    if (!blobs[name]) {
      blobs[name] = (window.fetch ? fetch(animUrl(name)).then(function (r) { return r.ok ? r.blob() : null; }) : Promise.resolve(null))
        .catch(function () { return null; });
    }
    return blobs[name];
  }
  // A fresh object URL per play makes the animated WebP start again from frame one.
  function showAnim(name, userAsked) {
    var token = ++playToken;
    if (reduceMotion && (ACTIONS[name].loop || !userAsked)) {
      setSrc(stillUrl(name), null);
      return Promise.resolve(true);
    }
    var ready = false;
    var p = load(name).then(function (blob) {
      ready = true;
      if (token !== playToken) return false;
      if (blob && window.URL && URL.createObjectURL) {
        setSrc(URL.createObjectURL(blob), true);
      } else {
        setSrc(animUrl(name), null);
      }
      return true;
    });
    setTimeout(function () { if (!ready && token === playToken) setSrc(stillUrl(name), null); }, 60);
    return p;
  }
  function setSrc(url, isObject) {
    var old = currentObjectUrl;
    currentObjectUrl = isObject ? url : null;
    img.src = url;
    if (old) setTimeout(function () { URL.revokeObjectURL(old); }, 1500);
  }

  function play(name, opts) {
    opts = opts || {};
    if (!ACTIONS[name] || state.hidden) return;
    stopWalk();
    clearTimeout(timers.action);
    state.mode = name === 'idle' ? 'idle' : name === 'sleepy' ? 'sleep' : 'action';
    showAnim(name, opts.user).then(function (ok) {
      if (!ok || ACTIONS[name].loop) return;
      timers.action = setTimeout(function () {
        if (state.mode === 'action') play('idle');
        if (opts.then) opts.then();
      }, ACTIONS[name].ms);
    });
  }

  function setFacing(dir) {
    state.facing = dir < 0 ? -1 : 1;
    root.style.setProperty('--ks-flip', String(state.facing));
  }

  /* ---------------- position ---------------- */
  function sizeFor() { return vw() < 640 ? 92 : 128; }
  function clampPos() {
    var m = 4;
    state.x = Math.min(Math.max(state.x, m), Math.max(m, vw() - state.size - m));
    state.y = Math.min(Math.max(state.y, m), Math.max(m, vh() - state.size - m));
  }
  function place() {
    root.style.transform = 'translate3d(' + Math.round(state.x) + 'px,' + Math.round(state.y) + 'px,0)';
    root.classList.toggle('ks-left', state.x + state.size / 2 < vw() / 2);
    root.classList.toggle('ks-below', state.y < 240);
  }
  function defaultPos() {
    var rx = CONTEXT === 'app' ? 14 : 22;
    var by = CONTEXT === 'app' ? (vw() < 640 ? 132 : 104) : 14;
    return { x: vw() - state.size - rx, y: vh() - state.size - by };
  }
  function initPos() {
    state.size = sizeFor();
    root.style.setProperty('--ks-size', state.size + 'px');
    var d = defaultPos();
    if (typeof saved.rx === 'number' && typeof saved.by === 'number') {
      state.x = vw() - state.size - saved.rx;
      state.y = vh() - state.size - saved.by;
    } else {
      state.x = d.x; state.y = d.y;
    }
    clampPos(); place();
  }
  function onResize() {
    var rx = vw() - state.size - state.x;
    var by = vh() - state.size - state.y;
    state.size = sizeFor();
    root.style.setProperty('--ks-size', state.size + 'px');
    state.x = vw() - state.size - rx;
    state.y = vh() - state.size - by;
    clampPos(); place();
  }

  /* ---------------- walking ---------------- */
  function walkTo(tx, done, speedOverride) {
    if (state.hidden) return;
    stopWalk();
    clearTimeout(timers.action);
    tx = Math.min(Math.max(tx, 4), vw() - state.size - 4);
    var dir = tx >= state.x ? 1 : -1;
    setFacing(dir);
    state.mode = 'walk';
    showAnim('sway');
    var speed = speedOverride || (vw() < 640 ? 55 : 72); // px per second
    var last = performance.now();
    function step(now) {
      var dt = Math.min(64, now - last) / 1000;
      last = now;
      var dx = tx - state.x;
      if (Math.abs(dx) <= speed * dt || state.mode !== 'walk') {
        if (state.mode === 'walk') { state.x = tx; place(); walkFrame = 0; writeStore(); play('idle'); if (done) done(); }
        return;
      }
      state.x += Math.sign(dx) * speed * dt;
      place();
      walkFrame = requestAnimationFrame(step);
    }
    walkFrame = requestAnimationFrame(step);
  }
  function stopWalk() {
    if (walkFrame) cancelAnimationFrame(walkFrame);
    walkFrame = 0;
  }
  function stroll() {
    var span = Math.min(320, vw() * 0.35);
    var tx = state.x + (Math.random() < 0.5 ? -1 : 1) * rand(span * 0.4, span);
    if (tx < 8 || tx > vw() - state.size - 8) tx = state.x - (tx - state.x);
    walkTo(tx);
  }

  /* ---------------- speech ---------------- */
  function say(keyOrText, ms) {
    if (state.hidden) return;
    var c = t();
    var text = c.say[keyOrText] || keyOrText;
    if (!text) return;
    state.lastSay = Date.now();
    if (state.panelOpen) { panelLine.textContent = text; return; }
    bubbleText.textContent = text;
    bubble.classList.add('ks-on');
    clearTimeout(timers.bubble);
    timers.bubble = setTimeout(function () { bubble.classList.remove('ks-on'); }, ms || Math.max(3200, text.length * 160));
  }
  function randomTip() {
    var tips = t().tips;
    return tips[Math.floor(Math.random() * tips.length)];
  }

  /* ---------------- panel ---------------- */
  function openPanel() {
    state.panelOpen = true;
    bubble.classList.remove('ks-on');
    panel.hidden = false;
    body.setAttribute('aria-expanded', 'true');
    panelLine.textContent = randomTip();
    if (state.mode === 'sleep') { play('wave'); }
    var first = panel.querySelector('.ks-act');
    if (first && document.activeElement === body && !root.classList.contains('ks-touch')) first.focus({ preventScroll: true });
  }
  function closePanel(focusBody) {
    if (!state.panelOpen) return;
    state.panelOpen = false;
    panel.hidden = true;
    body.setAttribute('aria-expanded', 'false');
    if (focusBody) body.focus({ preventScroll: true });
  }
  function doAct(act) {
    var c = t();
    if (act === 'talk') { panelLine.textContent = randomTip(); play('wave', { user: true }); return; }
    if (act === 'stroll') { closePanel(false); say('stroll'); stroll(); return; }
    panelLine.textContent = c.say[act] || '';
    play(act, { user: true });
  }

  /* ---------------- hide / show ---------------- */
  function hide() {
    closePanel(false);
    say('hide', 1600);
    state.hidden = true;
    stopWalk();
    clearTimeout(timers.action);
    writeStore();
    setTimeout(function () {
      if (!state.hidden) return;
      bubble.classList.remove('ks-on');
      root.classList.add('ks-gone');
      peek.hidden = false;
    }, 1200);
  }
  function show() {
    state.hidden = false;
    peek.hidden = true;
    writeStore();
    root.classList.remove('ks-gone');
    var home = state.x;
    if (!reduceMotion) {
      state.x = vw() + 8; place();
      walkTo(home, function () { play('wave'); say('show'); }, Math.max(90, (state.x - home) / 2.4));
    } else {
      place(); play('wave'); say('show');
    }
  }

  /* ---------------- input ---------------- */
  var drag = null;
  function onPointerDown(e) {
    if (e.button != null && e.button !== 0) return;
    if (state.hidden) return;
    drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: state.x, oy: state.y, moved: false, lx: e.clientX, tilt: 0 };
    try { body.setPointerCapture(e.pointerId); } catch (_e) {}
  }
  function onPointerMove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 5) return;
    if (!drag.moved) {
      drag.moved = true;
      root.classList.add('ks-dragging');
      closePanel(false);
      bubble.classList.remove('ks-on');
      stopWalk(); clearTimeout(timers.action);
      state.mode = 'drag';
      showAnim('sway');
    }
    var vx = e.clientX - drag.lx;
    drag.lx = e.clientX;
    if (Math.abs(vx) > 1) setFacing(vx);
    drag.tilt = Math.max(-14, Math.min(14, drag.tilt * 0.7 + vx * 0.9));
    sprite.style.transform = 'rotate(' + drag.tilt.toFixed(1) + 'deg)';
    state.x = drag.ox + dx; state.y = drag.oy + dy;
    clampPos(); place();
    e.preventDefault();
  }
  function onPointerUp(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var wasDrag = drag.moved;
    drag = null;
    try { body.releasePointerCapture(e.pointerId); } catch (_e) {}
    if (wasDrag) {
      root.classList.remove('ks-dragging');
      sprite.style.transform = '';
      writeStore();
      play('idle');
      return;
    }
    poke();
  }
  function poke() {
    state.pokes += 1;
    clearTimeout(timers.poke);
    timers.poke = setTimeout(function () { state.pokes = 0; }, 1600);
    if (state.pokes >= 4) {
      state.pokes = 0;
      closePanel(false);
      play('ball', { user: true });
      say('poke');
      return;
    }
    if (state.panelOpen) { closePanel(false); return; }
    openPanel();
    if (state.mode !== 'action') play('wave', { user: true });
  }
  function onKey(e) {
    if (e.key === 'Escape' && state.panelOpen) { e.preventDefault(); closePanel(true); return; }
    if (document.activeElement !== body) return;
    var step = e.shiftKey ? 48 : 16;
    var moved = true;
    if (e.key === 'ArrowLeft') { state.x -= step; setFacing(-1); }
    else if (e.key === 'ArrowRight') { state.x += step; setFacing(1); }
    else if (e.key === 'ArrowUp') state.y -= step;
    else if (e.key === 'ArrowDown') state.y += step;
    else moved = false;
    if (moved) { e.preventDefault(); stopWalk(); clampPos(); place(); writeStore(); }
  }

  /* ---------------- activity, roaming, napping ---------------- */
  function activity() {
    var wasAsleep = state.mode === 'sleep';
    state.lastActivity = Date.now();
    if (wasAsleep && !state.hidden && !state.panelOpen) { play('wave'); say('back'); }
  }
  function watchFrames() {
    // Same-origin iframes (the app shell) swallow events; listen inside them too.
    document.querySelectorAll('iframe').forEach(function (f) {
      function attach() {
        try {
          var w = f.contentWindow;
          if (!w || w.__ksWatched) return;
          w.__ksWatched = true;
          ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) { w.addEventListener(ev, activity, { passive: true }); });
          w.addEventListener('mousemove', throttledActivity, { passive: true });
        } catch (_e) { /* cross-origin */ }
      }
      attach();
      f.addEventListener('load', attach);
    });
  }
  var lastMove = 0;
  function throttledActivity() {
    var now = Date.now();
    if (now - lastMove > 800) { lastMove = now; activity(); }
  }
  function tick() {
    clearTimeout(timers.roam);
    timers.roam = setTimeout(tick, rand(12000, 22000));
    if (state.hidden || state.panelOpen || drag || document.hidden) return;
    var idleFor = Date.now() - state.lastActivity;
    if (idleFor > 45000) {
      if (state.mode !== 'sleep') { play('sleepy'); say('sleepy', 2600); }
      return;
    }
    if (state.mode !== 'idle' || reduceMotion || !state.roam) return;
    var r = Math.random();
    if (r < 0.5) stroll();
    else if (r < 0.65) play('ball');
    else if (r < 0.8) play('laptop');
    else if (Date.now() - state.lastSay > 25000) { play('wave'); say(randomTip()); }
  }

  /* ---------------- landing: section tips ---------------- */
  function watchSections() {
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var key = entry.target.getAttribute('data-ks-say');
        if (!key || state.said[key] || state.hidden || state.panelOpen) return;
        if (Date.now() - state.lastSay < 7000) return;
        state.said[key] = true;
        say(key);
      });
    }, { threshold: 0.45 });
    document.querySelectorAll('[data-ks-say]').forEach(function (s) { if (s.getAttribute('data-ks-say') !== 'hero') io.observe(s); });
  }

  /* ---------------- boot ---------------- */
  function boot() {
    build();
    initPos();
    setFacing(-1);

    body.addEventListener('pointerdown', onPointerDown);
    body.addEventListener('pointermove', onPointerMove);
    body.addEventListener('pointerup', onPointerUp);
    body.addEventListener('pointercancel', onPointerUp);
    body.addEventListener('click', function (e) { if (e.detail === 0) poke(); }); // keyboard Enter/Space
    body.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    closeBtn.addEventListener('click', function () { closePanel(true); });
    hideX.addEventListener('click', function (e) { e.stopPropagation(); hide(); });
    hideBtn.addEventListener('click', hide);
    roamBtn.addEventListener('click', function () {
      state.roam = !state.roam;
      writeStore(); applyCopy();
      panelLine.textContent = t().say[state.roam ? 'roamOn' : 'roamOff'];
    });
    panel.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.ks-act');
      if (b) doAct(b.getAttribute('data-act'));
    });
    peek.addEventListener('click', show);
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', function (e) {
      if (state.panelOpen && !root.contains(e.target)) closePanel(false);
    });
    ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach(function (ev) { window.addEventListener(ev, activity, { passive: true }); });
    window.addEventListener('mousemove', throttledActivity, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('storage', function (e) { if (e.key === LANG_KEY) applyCopy(); });
    window.addEventListener('darlink:lang', applyCopy);
    watchFrames();
    setTimeout(watchFrames, 1500);

    if (state.hidden) {
      peek.hidden = false;
    } else {
      var greeted = false;
      try { greeted = !!sessionStorage.getItem(SESSION_KEY); sessionStorage.setItem(SESSION_KEY, '1'); } catch (_e) {}
      root.classList.remove('ks-gone');
      if (!greeted && !reduceMotion && CONTEXT === 'landing') {
        var home = state.x;
        state.x = vw() + 8; place();
        setTimeout(function () { walkTo(home, function () { play('wave'); say('greet', 5200); }); }, 900);
      } else if (!greeted) {
        play('wave'); setTimeout(function () { say('greet', 5200); }, 400);
      } else {
        play('idle');
      }
    }
    if (CONTEXT === 'landing') watchSections();
    var idleLoad = window.requestIdleCallback || function (fn) { return setTimeout(fn, 2500); };
    if (!reduceMotion) idleLoad(function () { load('sway'); });
    timers.roam = setTimeout(tick, 15000);
  }

  window.KanshanPet = {
    say: function (k, ms) { say(k, ms); },
    play: function (name) { if (name === 'stroll') stroll(); else play(name); },
    hide: hide,
    show: show,
    roam: function (on) { state.roam = !!on; writeStore(); applyCopy(); }
  };

  // Start once the page itself has finished loading, so the pet never competes with the page's own images.
  if (document.readyState === 'complete') boot();
  else window.addEventListener('load', boot, { once: true });
})();
