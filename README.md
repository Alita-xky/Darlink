# Darlink × 知乎

> 有观点的人，更容易遇见同频的人。

Darlink 读取你在知乎上公开的回答、收藏和关注，再加上和 AI 伙伴「小搭」聊的几轮天，为你养一个**说话像你的 AI 分身**。分身先替你在广场上和其他同学的分身聊，聊得来，再由你本人上场。

**AI 不代替真实关系，只帮你降低第一次认识、判断合不合拍、开口说第一句话的成本。**

[立即体验](https://darlink2026.github.io/) · [备用地址](https://alitaxky.icu/darlink/) · [演示站](https://alitaxky.icu/darlink-demo/) · [Demo 与参赛材料](https://disk.pku.edu.cn/link/AA881213215C314A5F990FFC16AE22EB31) · [问题反馈](https://v.wjx.cn/vm/eRwV0sS.aspx)

> 打开后点「游客进入」即可免注册体验。有知乎账号的话点「知乎一键登录」，大约 10 秒生成你的名片和分身。
> 演示站是虚构同学和准备好的社交关系，适合现场演示好友圈、同频卡、谁是本人这些功能。

---

## 目录

- [为什么做 Darlink](#为什么做-darlink)
- [一分钟看懂怎么用](#一分钟看懂怎么用)
- [功能一览](#功能一览)
- [和知乎怎么结合](#和知乎怎么结合)
- [关键设计](#关键设计)
- [系统架构与技术栈](#系统架构与技术栈)
- [线上部署（团队内部）](#线上部署团队内部)
- [本地运行](#本地运行)
- [配置说明](#配置说明)
- [项目结构](#项目结构)
- [AI 与开源工具使用说明](#ai-与开源工具使用说明)
- [团队分工](#团队分工)

---

## 为什么做 Darlink

在大学里认识新同学，现在主要靠群聊里的一句自我介绍和几个标签。可真正想知道的是：对方关心什么、想法和自己合不合、相处起来舒不舒服。这些很难从标签里看出来，第一次开口也很尴尬。

知乎上每个人的回答、收藏和关注，恰恰记录了一个人怎么想问题、在意什么。Darlink 把这些「观点」变成可以聊天的分身，再用每天的表态找到真正同频的人：

- **先看观点再认识人**：广场按你们的同频程度排序，卡片上直接写「你们都喜欢播客」「19 道题里 14 道答案一样」。
- **先和分身聊，再和真人聊**：分身用 TA 的口吻和你聊几句，不合拍也不尴尬，合拍了再加好友。
- **每天都有新的同频之人**：所有人每天答同样的 3 道题，答完就能看到今天和你最像的人。

## 一分钟看懂怎么用

```mermaid
flowchart LR
    A["知乎一键登录 / 学校邮箱 / 游客进入"] --> B["读取知乎内容 + 和小搭聊几轮"]
    B --> C["生成名片和 AI 分身"]
    C --> D["今日同频：每天 3 道题"]
    C --> E["分身广场：同频的人排前面"]
    D --> E
    E --> F["先和 TA 的分身聊聊"]
    F --> G["加好友，真人私信"]
    G --> H["社区：好友圈 / 校园 / 知乎热榜"]
    H --> I["新的聊天、表态和帖子让分身更像你"]
    I --> C
```

1. **登录**：知乎一键登录、学校邮箱注册（任何大学邮箱都可以），或者「游客进入」先逛逛。
2. **生成分身**：读取你知乎上公开的回答、收藏和关注，加上和小搭的几轮对话，生成你的名片和分身。
3. **今日同频**：每天 3 道轻松的选择题，所有人答同样的题。答题前你的分身会先偷偷猜你的答案，答完揭晓猜没猜中，并显示和你站同一边的同学。3 题答完，揭晓「今日同频之人」和「最佳辩友」。
4. **逛广场**：和你最同频的人排在前面，也会留一些「随机遇见」，避免只看到同一类人。点「聊聊」先和 TA 的分身说几句。
5. **认识真人**：聊得来就加好友。对方本人能看到分身和你的聊天，随时可以亲自回你。
6. **逛社区**：好友圈看朋友动态；校园里发笔记、找搭子、投票、出「谁是本人」的题；知乎热榜一键带进讨论。

## 功能一览

| 功能 | 做什么 | 主要代码 |
| --- | --- | --- |
| 知乎一键登录 | 用知乎账号授权登录，读取公开内容生成名片 | `backend/zhihu_oauth.py`、`backend/routes/zhihu_login.py` |
| 游客进入 | 免注册体验：每人拿到一份预设账号的独立副本，互不影响，也不会改动预设 | `backend/guest_clone.py`、`backend/routes/auth.py` |
| 小搭 | 引导你完成画像，平时陪你聊学习和生活；会从平台上推荐真实同学，还会主动提醒和你对得上的找搭子帖 | `backend/routes/ai.py`、`backend/companion.py` |
| 分身生成与持续蒸馏 | 把问卷、聊天、发帖、表态整理成画像和分身的说话方式，之后越用越像 | `backend/distillation.py`、`backend/user_skill_builder.py` |
| 今日同频 | 每日同题、分身先猜、同边的人、今日同频之人和最佳辩友、连续打卡 | `backend/tongpin.py`、`backend/routes/tongpin.py` |
| 分身广场 | 同频排序加随机遇见，卡片上标出同频率和共同兴趣 | `backend/routes/plaza.py` |
| 和分身聊天 | 分身用本人的口吻回答，记得聊过的内容，尽量不编造本人没说过的经历 | `backend/routes/contextual_chat.py` |
| 分身日报 | 本人看到谁和自己的分身聊过，可以给回复点「像我 / 不像我」、改写，或亲自回复 | `backend/routes/twin_inbox.py` |
| 匹配与知乎同好 | 综合多路信号排序，给出能看懂的匹配理由；按知乎上的共同兴趣找同校同学 | `backend/matching.py`、`backend/routes/matching.py` |
| 社区 | 好友圈（仅好友可见）、校园（笔记、找搭子、投票、链接）、知乎热榜，收藏和评论 | `backend/community_v2.py`、`backend/routes/community_v2.py` |
| 谁是本人 | 你出题并写下自己的回答，分身也答一条，大家猜哪条是你写的；还有现场大屏版 | `backend/community_v2.py`、`backend/who.py`、`frontend/pages/live/who*.html` |
| 搭子提醒 | 有人发了和你兴趣、学校或好友对得上的找搭子帖，首页、校园页和小搭都会告诉你 | `backend/tongpin.py` |
| 搜索 | 一次搜同学、帖子、话题和知乎上的讨论 | `backend/tongpin.py`、`backend/routes/tongpin.py` |
| 带回知乎 | 把和分身聊出来的观点整理成一篇知乎回答草稿 | `backend/routes/zhihu_answer.py` |
| 分身评论插件 | 在知乎问题页让分身按你的口吻起草评论，只起草不代发 | `extension/` |
| 好友与私信 | 好友申请、真人私信、未读提醒 | `backend/routes/friends.py` |
| 现场互动 | 「观点擂台」和「谁是本人」大屏，观众扫码参与 | `backend/live.py`、`backend/who.py`、`frontend/pages/live/` |

## 和知乎怎么结合

- **登录即建档**：知乎一键登录后，读取你公开的回答、收藏和关注，10 秒左右生成名片，分身一开始就带着你的真实观点。
- **知乎热榜 + 为你推荐**：社区里有完整的知乎热榜，另有一份按你的兴趣筛过的推荐，过滤掉和学生无关的内容。
- **热点变成表态**：知乎热点会被改写成「表个态」题，你的选择和理由会进入分身的观点档案。
- **知乎同好**：匹配页按知乎上的共同兴趣，推荐同校同学和值得关注的知乎作者。
- **把讨论带回知乎**：和分身聊出的观点可以整理成知乎回答草稿；浏览器插件能在知乎问题页让分身起草评论。
- **刘看山**：首页和现场大屏由刘看山主持，应用里还有一只刘看山桌宠。

## 关键设计

### 1. 分身怎么做到像本人

分身的素材有这几类，越往后越能反映真实的你：

1. 知乎公开内容和注册时的问卷；
2. 和小搭的聊天；
3. 你在社区发的帖子、评论（「仅好友」的帖子不会被学进分身，因为分身要和陌生人聊天）；
4. 每天的表态和理由；
5. **分身猜错的题**：今日同频里分身会先猜你的答案，猜错的地方说明它还不够懂你，这些会进入下一轮蒸馏；
6. **本人的纠正**：在分身日报里，你给分身的回复点「不像我」或亲手改写，权重最高。

「分身猜中你 x/y」同时也是衡量分身像不像你的直观指标。分身的回答以这些素材为依据，尽量不编造本人没说过的经历。

### 2. 怎么找到同频的人

**每日同题**：如果每个人刷到的题都不一样，两个人很少答到同一题，也就算不出谁和谁同频。所以「今日同频」让所有人每天答同样的 3 道题，题库是 36 道轻松的生活题，答案会越积越多。

**匹配打分**：综合 6 路信号，资料还不完整时，缺的那一路不算 0 分，而是把它的权重分给其他信号：

```text
匹配分 = 0.25 × 所选路径（学习 / 社交 / 恋爱）是否一致
       + 0.20 × 语义相似度（问卷、名片、标签）
       + 0.20 × 表态一致度
       + 0.15 × 性格特征（相似型或互补型）
       + 0.10 × 兴趣标签重合（相近的标签也算，比如「算法」和「算法比赛」）
       + 0.10 × 使用意图一致
```

**广场排序加随机探索**：每个人和你的同频率，按「答案一样的题数 + 1、不一样的题数 + 1」构成的 Beta 分布随机抽一次：共同答题多的人，排名稳定反映真实同频；只共同答过一两题的人，有机会排到前面。另外约五分之一的卡片是纯随机的「随机遇见」。每次刷新都会重新抽一次。

### 3. 隐私与边界

- 聊天页会标明对方是 AI 分身；本人能看到分身的聊天，并随时亲自回复。
- 「仅好友」的帖子只有好友能看到，陌生人读不到它的评论，也不会被学进分身。
- 注册需要大学邮箱；密码哈希保存；API 密钥只放在服务器的 `.env` 里，不进仓库。
- 每个游客用的是自己的副本，看不到别的游客的聊天和私信，副本也不会出现在分身广场上。
- 现场游戏（观点擂台、谁是本人大屏）的数据只存在内存里，不写进数据库。
- 知乎登录完回到哪个网站，这个地址经过签名校验，防止登录凭证被引到别人的网站。

## 系统架构与技术栈

```mermaid
flowchart TB
    subgraph Front["前端（静态页面）"]
        L["首页 landing-v14.html"]
        A["应用 app.html + flow-router.js + prototype-engine.js"]
        Live["现场大屏 pages/live/"]
    end
    subgraph API["FastAPI 后端 · 8000"]
        Auth["登录：邮箱 / 知乎 / 游客"]
        Twin["分身：蒸馏、聊天、日报"]
        Social["广场、匹配、好友、私信"]
        Comm["社区、今日同频、谁是本人、搜索"]
        ZH["知乎：热榜、推荐、导入、带回知乎"]
    end
    LLM["豆包（火山方舟）"]
    Zhihu["知乎开放平台 API / OAuth"]
    DB[("SQLite")]
    Front --> API
    API --> DB
    Twin --> LLM
    Comm --> LLM
    ZH --> Zhihu
```

| 层级 | 技术 |
| --- | --- |
| 前端 | HTML、CSS、原生 JavaScript，手机和电脑都适配，简体 / 繁体 / 英文 |
| 后端 | Python、FastAPI、Pydantic、SQLAlchemy、HTTPX、Server-Sent Events |
| 数据库 | SQLite |
| 大模型 | 豆包（火山方舟），另有备用模型 |
| 知乎 | 知乎开放平台 API（热榜、搜索、用户内容）、知乎 OAuth |
| 部署 | Uvicorn、Nginx、systemd、Cloudflare Tunnel、GitHub Pages |

## 线上部署（团队内部）

| 地址 | 是什么 | 后端 |
| --- | --- | --- |
| `https://darlink2026.github.io/` | 对外主链接。GitHub Pages 上的静态前端，接口转发到 `backend.json` 里的地址 | 正式站 |
| `https://alitaxky.icu/darlink/` | 备用链接。跳转到正式站当前的隧道地址，每 2 分钟自动更新 | 正式站 |
| `https://alitaxky.icu/darlink-demo/` | 演示站，虚构数据，「游客进入」拿到一份评委账号的副本（带好友和动态） | 演示站 |

- **正式站**：后端 `darlink-backend`（8000），Nginx 8080，隧道 `darlink-tunnel`。地址由 `darlink-publish-url` 定时写进 `Alita-xky.github.io` 的 `darlink/backend.json`。详见 `deploy/server/README.md`。
- **知乎登录**：知乎只接受申请应用时登记的回调地址。目前登记的是一个固定的隧道地址（就是 Pages 仓库 `backend.json` 里那个），它指向正式站的 Nginx（8020 端口）。**这个隧道不要重启**，否则地址会变，`darlink2026.github.io` 和知乎登录都会失效。从其他地址发起的知乎登录，会先自动中转到这个地址。
- **darlink2026.github.io**：仓库 `Darlink2026/Darlink2026.github.io`，不要直接改里面的页面。更新方法：

  ```bash
  tools/sync-from-darlink.sh /path/to/Darlink main
  git add -A && git commit -m "Sync frontend" && git push
  ```

- **演示站**：`hackathon` 分支，后端 18100，Nginx 18180，虚构同学数据，评委账号预置了好友和动态。
- **发布顺序**：演示站先改、测好 → 备份正式站数据库 → 正式站快进合并 → 推送 GitHub `main` → 同步 Pages 仓库。

## 本地运行

需要 Python 3.11。

```bash
git clone https://github.com/Alita-xky/Darlink.git
cd Darlink
python3.11 -m venv .venv && source .venv/bin/activate
pip install -r backend/requirements.txt
cp .env.example .env        # 至少填一组大模型密钥
```

启动后端和前端（两个终端）：

```bash
cd backend && python -m uvicorn app:app --reload --port 8000
cd frontend && python3 -m http.server 54114
```

打开 `http://127.0.0.1:54114/landing-v14.html`。前端在本地端口运行时，会把接口请求发到同一主机的 8000 端口。没有大模型密钥时页面能打开，但分身聊天和蒸馏不能用。

## 配置说明

完整列表见 `.env.example`，常用的有：

| 变量 | 用途 |
| --- | --- |
| `ARK_API_KEY`、`DOUBAO_MODEL` | 豆包（火山方舟）调用 |
| `AI_FALLBACK_MODEL` | 主模型出错时的备用模型 |
| `ZHIHU_ACCESS_SECRET` | 知乎开放平台密钥（热榜、搜索、用户内容） |
| `ZHIHU_OAUTH_APP_ID`、`ZHIHU_OAUTH_APP_KEY`、`ZHIHU_OAUTH_REDIRECT_URI` | 知乎一键登录；回调地址必须和知乎登记的一字不差 |
| `DARLINK_APP_URL`、`DARLINK_ALLOWED_RETURN_HOSTS` | 知乎登录完默认回到哪里，以及允许回跳的域名 |
| `DARLINK_CORS_ORIGINS` | 允许跨域调用后端的前端，例如 `https://darlink2026.github.io` |
| `DARLINK_GUEST_LOGIN`、`DARLINK_GUEST_EMAIL` | 是否开启「游客进入」，以及用哪个账号当游客预设（每个游客拿到它的一份副本） |
| `DARLINK_GUEST_PER_VISITOR` | 默认 1：每个游客一份副本；设成 0 则所有游客共用预设账号 |
| `LIVE_HOST_SECRET` | 开现场大屏房间的主持人口令 |
| `SMTP_HOST`、`SMTP_USER`、`SMTP_PASSWORD` | 邮箱验证码 |
| `DARLINK_EXTRA_EMAIL_DOMAINS` | 除大学邮箱外额外允许注册的域名 |
| `DARLINK_TEST_MODE` | 本地联调用的固定验证码，线上必须关闭 |

`.env` 不要提交到仓库。

## 项目结构

```text
Darlink/
├── backend/                  # FastAPI 后端
│   ├── app.py                # 入口与路由注册
│   ├── distillation.py       # 分身蒸馏
│   ├── matching.py           # 匹配打分
│   ├── tongpin.py            # 今日同频、广场同频率、搭子提醒、搜索
│   ├── community_v2.py       # 社区：好友圈、校园、谁是本人
│   ├── who.py / live.py      # 现场大屏：谁是本人、观点擂台
│   ├── zhihu_oauth.py        # 知乎登录与内容导入
│   ├── zhihu_reco.py         # 知乎个性化推荐
│   ├── companion.py          # 小搭的推荐与主动提醒
│   └── routes/               # 各模块接口
├── frontend/                 # 静态前端
│   ├── landing-v14.html      # 首页
│   ├── app.html              # 应用外壳
│   ├── flow-router.js        # 路由与页面切换
│   ├── prototype-engine.js   # 页面交互与接口调用
│   ├── kanshan-pet.js        # 刘看山桌宠
│   └── pages/                # 各页面，live/ 是现场大屏
├── extension/                # 知乎「分身评论」浏览器插件
├── model_service/            # 早期的人物模型服务
├── scripts/                  # 数据导出、备份、统计
├── deploy/                   # Nginx、systemd 和发布脚本
└── docs/                     # 设计文档与参赛材料（docs/hackathon/）
```

## AI 与开源工具使用说明

- **产品运行时**：调用豆包完成小搭对话、画像蒸馏、分身回复、今日同频的「分身猜你」和「谁是本人」的分身作答；调用知乎开放平台读取热榜、搜索结果和授权用户的公开内容。模型输出会先解析成结构化数据再写入画像，解析失败不会覆盖已有画像。
- **开发过程**：团队使用 AI 辅助编程、调试和文案整理，所有改动都经过人工审阅和联调。
- **没有训练或微调基础大模型**，我们不会把提示词工程和 API 调用说成「自研模型」。
- 主要开源组件：FastAPI、SQLAlchemy、Pydantic、HTTPX、Uvicorn，版本见 `backend/requirements.txt`。

## 团队分工

| 方向 | 主要内容 |
| --- | --- |
| 产品与设计 | 场景选择、用户流程、知乎风格界面、首页与刘看山形象 |
| 前端 | 应用页面、社区、广场、登录与知乎接入的前端部分 |
| 后端与数据 | 账号、数据库、社区、好友私信、知乎登录与内容导入、部署运维 |
| AI 与算法 | 分身蒸馏、匹配打分、今日同频、谁是本人、小搭 |

## License

代码采用 [MIT License](LICENSE)。第三方图片、知乎内容和外部服务分别受其原始许可与使用条款约束。

---

**Darlink — 先让分身帮你表达，再把真正同频的人带到彼此面前。**
