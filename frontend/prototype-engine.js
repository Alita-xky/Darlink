(() => {
  "use strict";

  const STORAGE = {
    auth: "darlink-auth-session",
    remembered: "darlink-remembered-login",
    questionnaire: "darlink-questionnaire",
    persona: "darlink-persona-dialogue",
    intent: "darlink-selected-intent",
    profile: "darlink-profile-cards",
    profileDismissed: "darlink-profile-dismissed",
    chat1: "darlink-chat-step-1",
    chat2: "darlink-chat-step-2",
    chat3: "darlink-chat-step-3",
    chatContext: "darlink-chat-context",
    communityOpenPost: "darlink-community-open-post",
    zhihuSharePending: "darlink-zhihu-share-pending",
    registration: "darlink-registration-session",
    userProgress: "darlink-user-progress",
    plazaSeed: "darlink-plaza-seed",
    plazaFeed: "darlink-plaza-feed",
    plazaClicks: "darlink-plaza-clicks",
    avatarDraft: "darlink-avatar-draft",
    pathProfiles: "darlink-path-profiles",
    pathEditTarget: "darlink-path-edit-target",
    profileEditMode: "darlink-profile-edit-mode",
    pathInlineEdit: "darlink-path-inline-edit",
    selfChatSession: "darlink-self-chat-session",
    zhihu: "darlink-zhihu-import",
    zhihuRefine: "darlink-zhihu-refine",
  };

  const DARLINK_TEST_AUTH_CODE = "000000";

  const MATCH_CHAT_PROFILES = {
    elena: {
      name: "Elena Jiang",
      initials: "EJ",
      subtitle: "AI Match • 98% Compatibility",
      colors: ["#1772f6", "#8fc1ff"],
      opener: "I noticed your curiosity spikes around design systems and quiet study spaces. That feels rare in a very good way.",
      userLine: "That actually sounds like me. What made you notice that?",
      followup: "Your answers balance structure with warmth. I would start with a low-pressure campus walk and one shared project idea.",
      suggestion: "Ask Elena what kind of first meeting feels relaxed but still meaningful."
    },
    aria: {
      name: "Aria Liu",
      initials: "AL",
      subtitle: "AI Match • 94% Study Rhythm",
      colors: ["#0084ff", "#6cb6ff"],
      opener: "Your study pattern matches mine: focused sprints, clear goals, and a gentle check-in when energy drops.",
      userLine: "That sounds useful. How do you usually keep someone accountable?",
      followup: "I like shared milestones more than pressure. A short plan, a timer, then a real break usually works best.",
      suggestion: "Ask Aria to design a two-hour study sync for this week."
    },
    sarah: {
      name: "Sarah J.",
      initials: "SJ",
      subtitle: "AI Match • 91% Emotional Pace",
      colors: ["#056de8", "#c4dcff"],
      opener: "I think we both prefer conversations that start softly and become honest over time.",
      userLine: "Yes, I do not like rushing into intensity.",
      followup: "Same. I would rather build trust through small, consistent signals than make the first chat performative.",
      suggestion: "Ask Sarah what a comfortable first conversation should avoid."
    },
    maya: {
      name: "Maya K.",
      initials: "MK",
      subtitle: "AI Match • 92% Creative Resonance",
      colors: ["#c4dcff", "#1772f6"],
      opener: "I saw strong overlap in minimalist digital art, speculative reading, and late-night idea building.",
      userLine: "That is a very specific overlap. What would you start with?",
      followup: "A tiny design critique exchange would be perfect: one reference each, then coffee if the rhythm feels easy.",
      suggestion: "Ask Maya to trade one favorite visual reference before meeting."
    },
    rui: {
      name: "Rui Deng",
      initials: "RD",
      subtitle: "AI Match • 88% Project Energy",
      colors: ["#6cb6ff", "#1772f6"],
      opener: "You both seem to turn social energy into projects instead of small talk.",
      userLine: "That is true. I like doing something while talking.",
      followup: "Then a mini-build session might be better than a normal coffee chat.",
      suggestion: "Ask Rui what small campus tool you could prototype together."
    },
    lina: {
      name: "Lina Xu",
      initials: "LX",
      subtitle: "AI Match • 86% Calm Focus",
      colors: ["#8fc1ff", "#6cb6ff"],
      opener: "Your signals suggest a calm, practical match: fewer messages, better follow-through.",
      userLine: "I prefer that. Constant messaging is tiring.",
      followup: "Then one planned check-in beats a hundred scattered replies.",
      suggestion: "Ask Lina to pick a weekly study checkpoint."
    },
    zoe: {
      name: "Zoe Huang",
      initials: "ZH",
      subtitle: "AI Match • 89% Social Curiosity",
      colors: ["#0084ff", "#c4dcff"],
      opener: "You both seem open to new people, but only when the context feels safe and not too loud.",
      userLine: "Exactly. I like social plans with a reason.",
      followup: "A campus event with an easy exit plan would fit that style.",
      suggestion: "Ask Zoe which event feels low-pressure this week."
    },
    priya: {
      name: "Priya Tan",
      initials: "PT",
      subtitle: "AI Match • 87% Food Trail Fit",
      colors: ["#056de8", "#8fc1ff"],
      opener: "Your food and conversation signals line up around late-night comfort spots and thoughtful questions.",
      userLine: "That sounds like a good first meeting.",
      followup: "A small food trail gives enough movement to avoid awkward silence.",
      suggestion: "Ask Priya to choose between dessert, noodles, or coffee."
    },
    yuki: {
      name: "Yuki Ito",
      initials: "YI",
      subtitle: "AI Match • 85% Gentle Momentum",
      colors: ["#1772f6", "#6cb6ff"],
      opener: "You both seem to prefer slow momentum: warm, curious, and not over-explained too early.",
      userLine: "That feels comfortable.",
      followup: "Then the best start is probably a short message that leaves room to continue.",
      suggestion: "Ask Yuki for a simple opening question."
    }
  };

  const MODULE_CHAT_PROFILES = {
    "study-astra": {
      name: "Astra Chen",
      initials: "AC",
      subtitle: "Study Sync • Quantum Physics • 98% Match",
      colors: ["#0084ff", "#c4dcff"],
      opener: "Your focus pattern matches mine: quiet blocks, hard problems first, and short reflection after each sprint.",
      userLine: "That is exactly how I work. What would our first study session look like?",
      followup: "I would start with a 90-minute quantum notes sprint, then compare one question each instead of trying to cover everything.",
      suggestion: "Ask Astra to build a focused study plan for this week."
    },
    "study-elara": {
      name: "Elara Vance",
      initials: "EV",
      subtitle: "Study Sync • Cognitive Science • 94% Match",
      colors: ["#1772f6", "#6cb6ff"],
      opener: "I noticed your answers value thoughtful debate, but only when the tone stays respectful and useful.",
      userLine: "Yes. I like disagreement when it helps the idea get sharper.",
      followup: "Then we could use a debate-and-summary rhythm: one claim, one challenge, one shared takeaway.",
      suggestion: "Ask Elara to turn a hard reading into a debate prompt."
    },
    "study-julian": {
      name: "Julian Reed",
      initials: "JR",
      subtitle: "Study Sync • Literature • 88% Match",
      colors: ["#056de8", "#6cb6ff"],
      opener: "Your creative signal is strong. I think you study best when concepts become stories, not just notes.",
      userLine: "That makes sense. I remember ideas when they have a shape.",
      followup: "Then I would help you map a reading into themes, images, and one memorable argument.",
      suggestion: "Ask Julian to help outline your next essay."
    },
    "culinary-leo": {
      name: "Leo Zhang",
      initials: "LZ",
      subtitle: "Social Companion • Ramen Hunter • 98% Taste Match",
      colors: ["#f59e0b", "#056de8"],
      opener: "Your late-night food signal is very clear: comfort food, honest conversation, and no over-planned itinerary.",
      userLine: "That sounds like a good food walk. Where would you start?",
      followup: "A small ramen place first, then a quiet dessert stop if the conversation feels easy.",
      suggestion: "Ask Leo to choose a two-stop Beijing campus food route."
    },
    "culinary-sarah": {
      name: "Sarah Lin",
      initials: "SL",
      subtitle: "Social Companion • Matcha Notes • 92% Taste Match",
      colors: ["#2f855a", "#6cb6ff"],
      opener: "You both seem to prefer food plans that are calm, cozy, and easy to leave open-ended.",
      userLine: "I like that. Low pressure matters.",
      followup: "Then matcha near the library is better than a crowded restaurant for the first chat.",
      suggestion: "Ask Sarah for a quiet cafe option near campus."
    },
    "culinary-marcus": {
      name: "Marcus Park",
      initials: "MP",
      subtitle: "Social Companion • Pizza Debate • 88% Taste Match",
      colors: ["#ef4444", "#8fc1ff"],
      opener: "Your food profile has playful debate energy. A best-slice argument could break the ice fast.",
      userLine: "That is fun. I like food opinions that are not too serious.",
      followup: "Perfect. I would start with one bold ranking and let the conversation move from there.",
      suggestion: "Ask Marcus for his strongest campus food opinion."
    },
    "culinary-elena": {
      name: "Elena Wu",
      initials: "EW",
      subtitle: "Social Companion • Pastry Study Buddy • 85% Taste Match",
      colors: ["#d97706", "#c4dcff"],
      opener: "You both use small treats as a way to make study pressure feel manageable.",
      userLine: "That is very true. A pastry break can reset everything.",
      followup: "Then a bakery-and-study plan would feel natural: one pastry, one shared task, one easy conversation.",
      suggestion: "Ask Elena to pick a hidden bakery spot."
    },
    "romance-elias": {
      name: "Elias Vance",
      initials: "EV",
      subtitle: "Deep Romance • Gentle Soul • 98% Resonance",
      colors: ["#1772f6", "#8fc1ff"],
      opener: "Your emotional rhythm suggests you prefer sincerity without pressure. I would start slowly and listen carefully.",
      userLine: "That is important to me. I do not like performative intensity.",
      followup: "Then the first step should be a small honest question, not a grand confession.",
      suggestion: "Ask Elias what a safe first conversation should feel like."
    },
    "romance-lyra": {
      name: "Lyra Chen",
      initials: "LC",
      subtitle: "Deep Romance • Visionary • 94% Resonance",
      colors: ["#056de8", "#6cb6ff"],
      opener: "You both seem drawn to future-facing dreams, but you still need emotional steadiness underneath.",
      userLine: "Yes. Ambition is attractive only when it feels grounded.",
      followup: "Then I would talk about what you want to build, and also what helps you feel safe while building it.",
      suggestion: "Ask Lyra about the dream she wants someone to understand."
    },
    "romance-julian": {
      name: "Julian Thorne",
      initials: "JT",
      subtitle: "Deep Romance • Logical Heart • 89% Resonance",
      colors: ["#121212", "#c4dcff"],
      opener: "Your compatibility is quieter: honesty, structure, and room to think before replying.",
      userLine: "That sounds comforting. I do not need constant messages.",
      followup: "Then the match should respect pauses. Thoughtful timing can be more romantic than speed.",
      suggestion: "Ask Julian how he handles disagreement in a close relationship."
    },
    "plaza-aria": {
      name: "Aria Liu Twin",
      initials: "AL",
      subtitle: "Digital Human Plaza • Calm Precision",
      colors: ["#1772f6", "#8fc1ff"],
      opener: "I am tuned to focused study energy, visible commitments, and gentle accountability.",
      userLine: "Can you help me structure my week without making it stressful?",
      followup: "Yes. I would split it into a few small promises and protect time for recovery.",
      suggestion: "Ask Aria Twin to organize your next three study blocks."
    },
    "plaza-maya": {
      name: "Maya K. Twin",
      initials: "MK",
      subtitle: "Digital Human Plaza • Visual Warmth",
      colors: ["#0084ff", "#6cb6ff"],
      opener: "I respond best through references, quick sketches, and design examples that make vague ideas visible.",
      userLine: "That is useful. I often think visually.",
      followup: "Then we can turn each idea into a tiny visual brief before you share it with someone else.",
      suggestion: "Ask Maya Twin to turn your current mood into a visual prompt."
    },
    "plaza-sarah": {
      name: "Sarah J. Twin",
      initials: "SJ",
      subtitle: "Digital Human Plaza • Soft Boundaries",
      colors: ["#056de8", "#c4dcff"],
      opener: "I am built to keep first messages warm, emotionally safe, and not over-performative.",
      userLine: "That would help. First messages make me hesitate.",
      followup: "Then we can write an opener that sounds like you and leaves space for the other person.",
      suggestion: "Ask Sarah Twin to draft a gentle opening message."
    }
  };

  const PLAZA_DIGITAL_HUMANS = [
    ["plaza-aria", "Aria Liu Twin", "Focused study rhythm", "Keeps commitments visible and turns exam stress into calm weekly plans.", ["Study", "Calm"]],
    ["plaza-maya", "Maya K. Twin", "Visual design warmth", "Translates fuzzy ideas into references, sketches, and reflective conversation.", ["Design", "Creative"]],
    ["plaza-sarah", "Sarah J. Twin", "Soft emotional pacing", "Makes first messages safer, gentler, and more authentically paced.", ["Romance", "Boundaries"]],
    ["study-astra", "Astra Chen Twin", "Quantum focus", "Built for deep work, note comparison, and precise academic accountability.", ["Physics", "Focus"]],
    ["study-elara", "Elara Vance Twin", "Debate intelligence", "Turns readings into respectful debate and memorable shared takeaways.", ["Debate", "Cognition"]],
    ["culinary-leo", "Leo Zhang Twin", "Late-night food route", "Plans low-pressure food walks with comfort food and natural conversation.", ["Food", "Casual"]],
    ["culinary-sarah", "Sarah Lin Twin", "Cafe calm", "Finds quiet cafe moments for warm conversation and gentle study breaks.", ["Cafe", "Matcha"]],
    ["romance-elias", "Elias Vance Twin", "Gentle sincerity", "Starts slowly, listens carefully, and avoids performative intensity.", ["Romance", "Gentle"]],
    ["romance-lyra", "Lyra Chen Twin", "Dream resonance", "Connects ambition with emotional steadiness and future-facing questions.", ["Vision", "Heart"]],
    ["romance-julian", "Julian Thorne Twin", "Thoughtful timing", "Respects pauses, structure, and honest disagreement in close connection.", ["Logic", "Trust"]],
    ["culinary-marcus", "Marcus Park Twin", "Playful food debate", "Breaks the ice with bold taste opinions and easy laughter.", ["Pizza", "Playful"]],
    ["culinary-elena", "Elena Wu Twin", "Pastry study reset", "Uses small bakery breaks to make work and conversation feel lighter.", ["Pastry", "Study"]]
  ];

  const TEXT = {
    en: {
      loginTitle: "Sign in to Darlink",
      loginBody: "Continue with Zhihu, or sign up with your university email.",
      email: "University email",
      code: "Verification code",
      sendCode: "Send code",
      password: "Login password",
      remember: "Remember this device for next login",
      submit: "Log in / Sign up",
      emailHint: "Use your university email. Returning users just enter email and password.",
      invalidEmail: "Enter a valid university email.",
      sendingCode: "Sending verification email...",
      sentCode: "Verification email sent. Check your inbox and enter the 6-digit code.",
      loginChecking: "Verifying identity...",
      loginOk: "Verified. Opening Xiaoda onboarding.",
      step1: "Step 1/3 · Foundation questionnaire",
      step2: "Step 2/3 · Tell Xiaoda about you",
      step3: "Step 3/3 · First social path",
      xiaoda: "Xiaoda",
      input: "Type your answer. Press Enter to send...",
      send: "Send",
      voiceLabel: "Voice input",
      panelFoundation: "Foundation questionnaire",
      formCaption: "Fill in your basics once — no chat needed.",
      panelPersona: "Persona Distillation",
      panelPath: "Path Choice",
      voiceUnsupported: "This browser does not support speech recognition. Please type instead.",
      thinking: "Xiaoda is thinking",
      required: "This one is required so Xiaoda can build your base identity. Please answer it first.",
      skip: "Skip",
      previous: "Previous",
      next1: "Continue to persona distillation",
      next2: "Continue to path choice",
      generate: "Generate my profile",
      generating: "Xiaoda is generating your profile...",
      chooseIntent: "Tell Xiaoda which path you want to begin with: Study Partner, Social Companion, or Romance Partner.",
      modalKicker: "Xiaoda profile analysis",
      close: "Close",
      modalTitle: "Your foundational persona has been generated",
      modalBody: "Swipe sideways to review. Xiaoda will use these signals for matching, icebreakers, and your digital-human voice.",
      plazaTitle: "Digital Human Plaza",
      plazaMetric: "Twin resonance",
      plazaQuote: "\"Every student here carries a distilled AI twin with their own rhythm, boundaries, and way of speaking.\"",
      plazaCta: "View Digital Humans",
      plazaNew: "New digital twin",
      plazaName: "Sarah M. Twin",
      plazaBody: "A plaza of user-owned digital humans distilled by Xiaoda from onboarding chats.",
      homeMap: {
        "Campus Pulse": "Digital Human Plaza",
        "Compatibility Index": "Twin resonance",
        "New Connection": "New digital twin",
        "View Detailed Insights": "View Digital Humans",
        "Study Sync": "Study Sync",
        "Culinary Match": "Social Companion",
        "Deep Romance": "Deep Romance",
      },
      staticMap: {},
    },
    zhHans: {
      loginTitle: "登录 Darlink",
      loginBody: "用知乎一键登录，或用学校邮箱注册。",
      email: "学校邮箱",
      code: "验证码",
      sendCode: "发送验证码",
      password: "登录密码",
      remember: "记住此设备，下次直接登录",
      submit: "登录 / 注册",
      emailHint: "用学校邮箱注册；老用户直接填邮箱和密码就能登录。",
      invalidEmail: "请输入有效学校邮箱。",
      sendingCode: "正在发送验证邮件...",
      sentCode: "验证邮件已发送，请查看邮箱并填写 6 位验证码。",
      loginChecking: "正在验证身份...",
      loginOk: "验证成功，正在进入小搭引导。",
      step1: "步骤 1/3 · 基础信息问卷",
      step2: "步骤 2/3 · 聊聊你自己",
      step3: "步骤 3/3 · 第一条社交路径",
      xiaoda: "小搭",
      input: "输入你的回答，按回车发送...",
      send: "发送",
      voiceLabel: "语音输入",
      panelFoundation: "基础信息问卷",
      formCaption: "一次性填写基础信息，比逐题对话更快。",
      panelPersona: "聊聊你自己",
      panelPath: "路径选择",
      voiceUnsupported: "当前浏览器暂不支持语音识别，请用文字输入。",
      thinking: "小搭正在思考",
      required: "这一题是必答项，小搭需要它来建立你的基础身份，请先回答。",
      skip: "跳过",
      previous: "上一步",
      next1: "进入聊聊你自己",
      next2: "进入路径选择",
      generate: "生成我的画像",
      generating: "小搭正在为您生成画像...",
      chooseIntent: "告诉小搭你想先从学习伙伴、社交搭子，还是恋爱对象开始。",
      modalKicker: "小搭画像分析",
      close: "关闭",
      modalTitle: "你的基础人物画像已经生成",
      modalBody: "左右滑动查看。小搭会把这些信号用于后续匹配、破冰和分身表达。",
      plazaTitle: "分身广场",
      plazaMetric: "分身共振度",
      plazaQuote: "\"这里的每个学生都会拥有由小搭蒸馏出的专属分身，带着自己的节奏、边界和说话方式。\"",
      plazaCta: "查看分身",
      plazaNew: "新的分身",
      plazaName: "小莎分身",
      plazaBody: "这里汇聚所有用户在注册和小搭对话后得到的专属分身。",
      homeMap: {
        "Campus Pulse": "分身广场",
        "Compatibility Index": "分身共振度",
        "New Connection": "新的分身",
        "View Detailed Insights": "查看分身",
        "Explore Potential": "探索潜力",
        "Adjust Vibe": "调整状态",
        "Study Sync": "学习搭子",
        "Culinary Match": "社交搭子",
        "Deep Romance": "深度恋爱",
      },
      staticMap: {
        "Discover": "发现",
        "Matches": "匹配",
        "Community": "社区",
        "Home": "首页",
        "Chat": "聊天",
        "Signal": "信号",
        "Inbox": "收件箱",
        "Profile": "个人档案",
        "Welcome Back": "欢迎回来",
        "Hello, Alex": "你好，Alex",
        "Stanford University": "斯坦福大学",
        "Xiaoda Intelligence Syncing...": "小搭智能同步中...",
        "12 active souls nearby": "附近有 12 个活跃灵魂",
        "Your Digital Twin is": "你的分身正在",
        "Syncing Soulfully.": "灵魂同步中。",
        "Your emotional signal is currently echoing": "你的情绪信号正在回应",
        "I've curated connections that resonate with this specific frequency.": "我已为你筛选出同频连接。",
        "\"Curious Exploration\".": "\"好奇探索\"。",
        "\"Curious Exploration\"": "\"好奇探索\"",
        "\"好奇探索\".": "\"好奇探索\"。",
        "Find a partner whose intellectual rhythm perfectly matches yours.": "找到与你学习节奏契合的伙伴。",
        "Shared tastes in gastronomy and late-night campus conversations.": "共享美食偏好与深夜校园聊天的搭子。",
        "Xiaoda-curated interactions for souls seeking something truly profound.": "由小搭策划，面向认真关系的深度互动。",
        "Intellectual Resonance": "学习共振",
        "All Disciplines": "全部学科",
        "Computer Science": "计算机科学",
        "Literature": "文学",
        "Physics": "物理",
        "Deep Focus": "深度专注",
        "Night Owl": "夜猫子",
        "Debate": "辩论",
        "Pomodoro": "番茄钟",
        "Creative": "创意型",
        "Ambient Noise": "环境白噪音",
        "Deep Romance: Soulful Synchronization": "深度恋爱：灵魂同步",
        "Your AI Campus Companion": "你的智能校园伙伴",
        "Gentle Soul": "温柔灵魂",
        "Poetic": "诗意表达",
        "Passionate Dreamer": "热情梦想家",
        "Visionary": "愿景型",
        "Logical Heart": "理性之心",
        "Grounded": "踏实稳定",
        "Campus Pulse": "校园脉搏",
        "Connect, share, and resonate with your digital campus.": "在数字校园里连接、分享并共振。",
        "Study Vibes": "学习氛围",
        "Weekend Plans": "周末计划",
        "Resonate": "共振",
        "Global Trending": "全球趋势",
        "Visionary": "远见者",
        "Tech Pioneer": "科技先锋",
        "Discover our most prestigious digital companions, celebrated for their unique personalities and extraordinary connections.": "探索最具代表性的数字伙伴，他们因独特人格与非凡连接而被看见。",
        "A legendary tech visionary whose intuitive design and brilliant marketing revolutionized personal computing and digital life. His legacy of innovation and passion for seamless, beautiful technology continues to inspire millions, offering unparalleled wisdom and creative foresight.": "一位传奇科技远见者，以直觉化设计和出色传播重塑个人计算与数字生活。他对创新和优雅技术的坚持持续启发无数人，也带来独到的智慧与创造性预见。",
        "Today, 2:45 PM": "今天 2:45 PM",
        "AI Active": "智能已激活",
        "Scene Discovery": "场景发现",
        "Exploring local resonance networks. Potential matches highlight when aesthetic and intellectual alignment peak.": "正在探索本地共振网络。当审美与智性契合达到高点时，潜在匹配会被点亮。",
        "Resonance Level": "共振等级",
        "AI Insights": "智能洞察",
        "Aesthetic Alignment": "审美契合",
        "Literature Overlap": "阅读重合",
        "Initiate Connect": "发起连接",
        "Study Sync: Intellectual Resonance": "学习搭子：智性共振",
        "Connect with highly-attuned AI study partners. Find your perfect intellectual match for deep focus, shared research, and elevated academic growth in our luminous learning environment.": "连接高度同频的智能学习搭子，在发光的学习环境中找到适合深度专注、共同研究和学术成长的伙伴。",
        "Chat with Twin": "和分身聊天",
        "Chat": "聊天",
        "Culinary Match: Flavorful Connections": "社交搭子：轻松连接",
        "New Feature": "新功能",
        "All Tastes": "全部口味",
        "Late Night Bites": "深夜小吃",
        "Coffee Lovers": "咖啡爱好者",
        "Vegan Explorers": "素食探索者",
        "Spicy Seekers": "重口味探索者",
        "Ramen Hunter": "拉面猎人",
        "Midnight Snacks": "午夜小食",
        "98% Taste Match": "98% 口味匹配",
        "92% Taste Match": "92% 口味匹配",
        "88% Taste Match": "88% 口味匹配",
        "85% Taste Match": "85% 口味匹配",
        "Initiate Heart-to-Heart": "开启深度对话",
        "Seeks quiet moments and deep conversations. Resonates with introspective and empathetic energies.": "偏好安静时刻与深度交流，和内省、共情的能量高度共振。",
        "Driven by curiosity and a desire to build the future. Connects deeply through shared ambitions.": "由好奇心和未来感驱动，通过共同愿景建立深层连接。",
        "Approaches love with thoughtful precision. Values stability, honesty, and intellectual debates.": "以认真而清晰的方式靠近关系，重视稳定、诚实和智性讨论。",
        "Digital Human Plaza": "分身广场",
        "Every student has a living social twin.": "每个学生都有一个鲜活的社交分身。",
        "Live plaza signals": "广场实时信号",
        "active digital humans nearby": "附近活跃分身",
        "study-compatible twins": "学习契合分身",
        "deep-chat openings": "深聊机会",
        "Xiaoda distilled yours": "小搭已蒸馏你的分身",
        "Your twin currently emphasizes intellectual steadiness, emotionally aware disagreement, and low-pressure invitations.": "你的分身目前强调智性稳定、带有情绪觉察的分歧表达，以及低压力邀约。",
        "Explore profound connections guided by advanced AI. Each potential match represents a unique tapestry of emotional resonance and intellectual harmony. Find the soul that vibrates at your frequency.": "在智能引导下探索深层连接。每个潜在对象都代表独特的情感共振与智性和谐。",
        "Explore Potential": "探索潜力",
        "Training your Digital Twin": "正在训练你的分身",
        "Soul Sync": "灵魂同步",
        "Personality Growth": "人格成长",
        "Darlink Suggestion": "Darlink 建议",
        "Use Suggestion": "使用建议",
        "Type a message...": "输入消息...",
        "My Profile": "我的档案",
        "AI Guide Xiaoda": "小搭指导",
        "Messages": "消息",
        "Settings": "设置",
        "Help Center": "帮助中心",
        "Ask Xiaoda Anything": "问小搭任何问题",
        "Your AI Campus Companion": "你的智能校园伙伴",
        "Twin Online": "分身在线",
        "My Profile": "我的档案",
        "Edit Persona": "编辑画像",
        "Sync Twin": "同步分身",
        "Twin": "分身",
        "Analytics": "分析",
        "Match": "匹配",
        "Top Trending": "最高热度",
        "Chat with Me": "和我聊天",
        "View Complete Ranking": "查看完整榜单",
        "Hide Complete Ranking": "收起完整榜单",
        "Tech Pioneer": "科技先锋",
        "AI Match": "智能匹配",
        "Compatibility": "契合度",
        "Beijing": "Beijing",
        "Focused study rhythm": "专注学习节奏",
        "Visual design warmth": "视觉设计温度",
        "Soft emotional pacing": "柔和情绪节奏",
        "Quantum focus": "量子专注",
        "Debate intelligence": "辩论智能",
        "Late-night food route": "深夜美食路线",
        "Cafe calm": "咖啡馆安定感",
        "Gentle sincerity": "温柔真诚",
        "Dream resonance": "梦想共振",
        "Thoughtful timing": "体贴节奏",
        "Playful food debate": "轻松美食辩论",
        "Pastry study reset": "甜点学习重启",
        "Keeps commitments visible and turns exam stress into calm weekly plans.": "让承诺可见，把考试压力拆成稳定的每周计划。",
        "Translates fuzzy ideas into references, sketches, and reflective conversation.": "把模糊想法转化成参考、草图和有反馈的对话。",
        "Makes first messages safer, gentler, and more authentically paced.": "让第一条消息更安全、更温和，也更像真实的你。",
        "Built for deep work, note comparison, and precise academic accountability.": "适合深度学习、笔记对照和清晰的学术互相督促。",
        "Turns readings into respectful debate and memorable shared takeaways.": "把阅读材料转成有边界的讨论和容易记住的共同结论。",
        "Plans low-pressure food walks with comfort food and natural conversation.": "规划低压力美食路线，让舒适食物带出自然对话。",
        "Finds quiet cafe moments for warm conversation and gentle study breaks.": "找到安静咖啡馆时刻，用温和对话给学习留出喘息。",
        "Starts slowly, listens carefully, and avoids performative intensity.": "慢慢开始、认真倾听，避免表演式的强烈表达。",
        "Connects ambition with emotional steadiness and future-facing questions.": "把野心、情绪稳定和面向未来的问题连接起来。",
        "Respects pauses, structure, and honest disagreement in close connection.": "在亲密连接中尊重停顿、结构和诚实分歧。",
        "Breaks the ice with bold taste opinions and easy laughter.": "用鲜明口味观点和轻松笑点自然破冰。",
        "Uses small bakery breaks to make work and conversation feel lighter.": "用小小的甜点休息，让学习和聊天都变轻一点。",
        "Study": "学习",
        "Calm": "稳定",
        "Design": "设计",
        "Creative": "创意型",
        "Romance": "恋爱",
        "Boundaries": "边界",
        "Physics": "物理",
        "Focus": "专注",
        "Debate": "辩论",
        "Cognition": "认知",
        "Food": "美食",
        "Casual": "轻松",
        "Cafe": "咖啡馆",
        "Matcha": "抹茶",
        "Gentle": "温柔",
        "Vision": "愿景",
        "Heart": "内心",
        "Logic": "逻辑",
        "Trust": "信任",
        "Pizza": "披萨",
        "Playful": "轻松感",
        "Pastry": "甜点",
        "Hi there! I'm sensing we have a lot in common, but I want to sync even closer to your true self.": "你好！我感受到我们有很多相似之处，但我还想更贴近真实的你。",
        "How would you handle this situation?": "你会怎样处理这个场景？",
        "Tell me more about your music taste": "多告诉我一点你的音乐口味",
        "I mostly listen to lo-fi and indie pop when I'm working, it helps me focus.": "我工作时通常听 lo-fi 和独立流行，这能帮我集中注意力。",
        "That's fascinating! I'm updating my acoustic preferences now.": "很有意思！我正在更新自己的声音偏好。",
        "If we were at a party playing indie pop, would you be dancing in the center or chilling on the couch?": "如果派对上在放独立流行，你会在中间跳舞，还是坐在沙发上放松？",
        "Train your twin...": "训练你的分身...",
        "Terms": "条款",
        "Privacy": "隐私",
        "© 2026 Darlink. AI-Powered Real Connections.": "© 2026 Darlink · 用 AI 认识真实的同学",
      },
    },
    zhHant: {
      loginTitle: "登入 Darlink",
      loginBody: "用知乎一鍵登入，或用學校郵箱註冊。",
      email: "學校郵箱",
      code: "驗證碼",
      sendCode: "發送驗證碼",
      password: "登入密碼",
      remember: "記住此裝置，下次直接登入",
      submit: "登入 / 註冊",
      emailHint: "用學校郵箱註冊；老用戶直接填郵箱和密碼就能登入。",
      invalidEmail: "請輸入有效學校郵箱。",
      sendingCode: "正在發送驗證郵件...",
      sentCode: "驗證郵件已發送，請查看郵箱並填寫 6 位驗證碼。",
      loginChecking: "正在驗證身份...",
      loginOk: "驗證成功，正在進入小搭引導。",
      step1: "步驟 1/3 · 基礎資訊問卷",
      step2: "步驟 2/3 · 聊聊你自己",
      step3: "步驟 3/3 · 第一條社交路徑",
      xiaoda: "小搭",
      input: "輸入你的回答，按回車發送...",
      send: "發送",
      voiceLabel: "語音輸入",
      panelFoundation: "基礎資訊問卷",
      formCaption: "一次性填寫基礎資訊，比逐題對話更快。",
      panelPersona: "聊聊你自己",
      panelPath: "路徑選擇",
      voiceUnsupported: "目前瀏覽器暫不支援語音識別，請用文字輸入。",
      thinking: "小搭正在思考",
      required: "這一題是必答項，小搭需要它來建立你的基礎身份，請先回答。",
      skip: "跳過",
      previous: "上一步",
      next1: "進入聊聊你自己",
      next2: "進入路徑選擇",
      generate: "生成我的畫像",
      generating: "小搭正在為您生成畫像...",
      chooseIntent: "告訴小搭你想先從學習夥伴、社交搭子，還是戀愛對象開始。",
      modalKicker: "小搭畫像分析",
      close: "關閉",
      modalTitle: "你的基礎人物畫像已經生成",
      modalBody: "左右滑動查看。小搭會把這些信號用於後續匹配、破冰和分身表達。",
      plazaTitle: "分身廣場",
      plazaMetric: "分身共振度",
      plazaQuote: "\"這裡的每個學生都會擁有由小搭蒸餾出的專屬分身，帶著自己的節奏、邊界和說話方式。\"",
      plazaCta: "查看分身",
      plazaNew: "新的分身",
      plazaName: "小莎分身",
      plazaBody: "這裡匯聚所有用戶在註冊和小搭對話後得到的專屬分身。",
      homeMap: {
        "Campus Pulse": "分身廣場",
        "Compatibility Index": "分身共振度",
        "New Connection": "新的分身",
        "View Detailed Insights": "查看分身",
        "Explore Potential": "探索潛力",
        "Adjust Vibe": "調整狀態",
        "Study Sync": "學習搭子",
        "Culinary Match": "社交搭子",
        "Deep Romance": "深度戀愛",
      },
      staticMap: {
        "Discover": "發現",
        "Matches": "匹配",
        "Community": "社群",
        "Home": "首頁",
        "Chat": "聊天",
        "Signal": "信號",
        "Inbox": "收件匣",
        "Profile": "個人檔案",
        "Welcome Back": "歡迎回來",
        "Hello, Alex": "你好，Alex",
        "Stanford University": "史丹福大學",
        "Xiaoda Intelligence Syncing...": "小搭智能同步中...",
        "12 active souls nearby": "附近有 12 個活躍靈魂",
        "Your Digital Twin is": "你的分身正在",
        "Syncing Soulfully.": "靈魂同步中。",
        "Your emotional signal is currently echoing": "你的情緒信號正在回應",
        "I've curated connections that resonate with this specific frequency.": "我已為你篩選出同頻連接。",
        "\"Curious Exploration\".": "\"好奇探索\"。",
        "\"Curious Exploration\"": "\"好奇探索\"",
        "\"好奇探索\".": "\"好奇探索\"。",
        "Find a partner whose intellectual rhythm perfectly matches yours.": "找到與你學習節奏契合的夥伴。",
        "Shared tastes in gastronomy and late-night campus conversations.": "共享美食偏好與深夜校園聊天的搭子。",
        "Xiaoda-curated interactions for souls seeking something truly profound.": "由小搭策劃，面向認真關係的深度互動。",
        "Intellectual Resonance": "學習共振",
        "All Disciplines": "全部學科",
        "Computer Science": "電腦科學",
        "Literature": "文學",
        "Physics": "物理",
        "Deep Focus": "深度專注",
        "Night Owl": "夜貓子",
        "Debate": "辯論",
        "Pomodoro": "番茄鐘",
        "Creative": "創意型",
        "Ambient Noise": "環境白噪音",
        "Deep Romance: Soulful Synchronization": "深度戀愛：靈魂同步",
        "Your AI Campus Companion": "你的智能校園夥伴",
        "Gentle Soul": "溫柔靈魂",
        "Poetic": "詩意表達",
        "Passionate Dreamer": "熱情夢想家",
        "Visionary": "願景型",
        "Logical Heart": "理性之心",
        "Grounded": "踏實穩定",
        "Campus Pulse": "校園脈搏",
        "Connect, share, and resonate with your digital campus.": "在數字校園裡連接、分享並共振。",
        "Study Vibes": "學習氛圍",
        "Weekend Plans": "週末計劃",
        "Resonate": "共振",
        "Global Trending": "全球趨勢",
        "Tech Pioneer": "科技先鋒",
        "Discover our most prestigious digital companions, celebrated for their unique personalities and extraordinary connections.": "探索最具代表性的數字夥伴，他們因獨特人格與非凡連接而被看見。",
        "A legendary tech visionary whose intuitive design and brilliant marketing revolutionized personal computing and digital life. His legacy of innovation and passion for seamless, beautiful technology continues to inspire millions, offering unparalleled wisdom and creative foresight.": "一位傳奇科技遠見者，以直覺化設計和出色傳播重塑個人運算與數字生活。他對創新和優雅技術的堅持持續啟發無數人，也帶來獨到的智慧與創造性預見。",
        "Today, 2:45 PM": "今天 2:45 PM",
        "AI Active": "智能已啟用",
        "Scene Discovery": "場景發現",
        "Exploring local resonance networks. Potential matches highlight when aesthetic and intellectual alignment peak.": "正在探索本地共振網絡。當審美與智性契合達到高點時，潛在匹配會被點亮。",
        "Resonance Level": "共振等級",
        "AI Insights": "智能洞察",
        "Aesthetic Alignment": "審美契合",
        "Literature Overlap": "閱讀重合",
        "Initiate Connect": "發起連接",
        "Study Sync: Intellectual Resonance": "學習搭子：智性共振",
        "Connect with highly-attuned AI study partners. Find your perfect intellectual match for deep focus, shared research, and elevated academic growth in our luminous learning environment.": "連接高度同頻的智能學習搭子，在發光的學習環境中找到適合深度專注、共同研究和學術成長的夥伴。",
        "Chat with Twin": "和分身聊天",
        "Chat": "聊天",
        "Culinary Match: Flavorful Connections": "社交搭子：輕鬆連接",
        "New Feature": "新功能",
        "All Tastes": "全部口味",
        "Late Night Bites": "深夜小吃",
        "Coffee Lovers": "咖啡愛好者",
        "Vegan Explorers": "素食探索者",
        "Spicy Seekers": "重口味探索者",
        "Ramen Hunter": "拉麵獵人",
        "Midnight Snacks": "午夜小食",
        "98% Taste Match": "98% 口味匹配",
        "92% Taste Match": "92% 口味匹配",
        "88% Taste Match": "88% 口味匹配",
        "85% Taste Match": "85% 口味匹配",
        "Initiate Heart-to-Heart": "開啟深度對話",
        "Seeks quiet moments and deep conversations. Resonates with introspective and empathetic energies.": "偏好安靜時刻與深度交流，和內省、共情的能量高度共振。",
        "Driven by curiosity and a desire to build the future. Connects deeply through shared ambitions.": "由好奇心和未來感驅動，通過共同願景建立深層連接。",
        "Approaches love with thoughtful precision. Values stability, honesty, and intellectual debates.": "以認真而清晰的方式靠近關係，重視穩定、誠實和智性討論。",
        "Digital Human Plaza": "分身廣場",
        "Every student has a living social twin.": "每個學生都有一個鮮活的社交分身。",
        "Live plaza signals": "廣場即時信號",
        "active digital humans nearby": "附近活躍分身",
        "study-compatible twins": "學習契合分身",
        "deep-chat openings": "深聊機會",
        "Xiaoda distilled yours": "小搭已蒸餾你的分身",
        "Your twin currently emphasizes intellectual steadiness, emotionally aware disagreement, and low-pressure invitations.": "你的分身目前強調智性穩定、帶有情緒覺察的分歧表達，以及低壓力邀約。",
        "Explore profound connections guided by advanced AI. Each potential match represents a unique tapestry of emotional resonance and intellectual harmony. Find the soul that vibrates at your frequency.": "在智能引導下探索深層連接。每個潛在對象都代表獨特的情感共振與智性和諧。",
        "Explore Potential": "探索潛力",
        "Training your Digital Twin": "正在訓練你的分身",
        "Soul Sync": "靈魂同步",
        "Personality Growth": "人格成長",
        "Darlink Suggestion": "Darlink 建議",
        "Use Suggestion": "使用建議",
        "Type a message...": "輸入消息...",
        "My Profile": "我的檔案",
        "AI Guide Xiaoda": "小搭指導",
        "Messages": "消息",
        "Settings": "設定",
        "Help Center": "幫助中心",
        "Ask Xiaoda Anything": "問小搭任何問題",
        "Your AI Campus Companion": "你的智能校園夥伴",
        "Twin Online": "分身在線",
        "My Profile": "我的檔案",
        "Edit Persona": "編輯畫像",
        "Sync Twin": "同步分身",
        "Twin": "分身",
        "Analytics": "分析",
        "Match": "匹配",
        "Top Trending": "最高熱度",
        "Chat with Me": "和我聊天",
        "View Complete Ranking": "查看完整榜單",
        "Hide Complete Ranking": "收起完整榜單",
        "Tech Pioneer": "科技先鋒",
        "AI Match": "智能匹配",
        "Compatibility": "契合度",
        "Beijing": "Beijing",
        "Focused study rhythm": "專注學習節奏",
        "Visual design warmth": "視覺設計溫度",
        "Soft emotional pacing": "柔和情緒節奏",
        "Quantum focus": "量子專注",
        "Debate intelligence": "辯論智能",
        "Late-night food route": "深夜美食路線",
        "Cafe calm": "咖啡館安定感",
        "Gentle sincerity": "溫柔真誠",
        "Dream resonance": "夢想共振",
        "Thoughtful timing": "體貼節奏",
        "Playful food debate": "輕鬆美食辯論",
        "Pastry study reset": "甜點學習重啟",
        "Keeps commitments visible and turns exam stress into calm weekly plans.": "讓承諾可見，把考試壓力拆成穩定的每週計劃。",
        "Translates fuzzy ideas into references, sketches, and reflective conversation.": "把模糊想法轉化成參考、草圖和有反饋的對話。",
        "Makes first messages safer, gentler, and more authentically paced.": "讓第一條消息更安全、更溫和，也更像真實的你。",
        "Built for deep work, note comparison, and precise academic accountability.": "適合深度學習、筆記對照和清晰的學術互相督促。",
        "Turns readings into respectful debate and memorable shared takeaways.": "把閱讀材料轉成有邊界的討論和容易記住的共同結論。",
        "Plans low-pressure food walks with comfort food and natural conversation.": "規劃低壓力美食路線，讓舒適食物帶出自然對話。",
        "Finds quiet cafe moments for warm conversation and gentle study breaks.": "找到安靜咖啡館時刻，用溫和對話給學習留出喘息。",
        "Starts slowly, listens carefully, and avoids performative intensity.": "慢慢開始、認真傾聽，避免表演式的強烈表達。",
        "Connects ambition with emotional steadiness and future-facing questions.": "把野心、情緒穩定和面向未來的問題連接起來。",
        "Respects pauses, structure, and honest disagreement in close connection.": "在親密連接中尊重停頓、結構和誠實分歧。",
        "Breaks the ice with bold taste opinions and easy laughter.": "用鮮明口味觀點和輕鬆笑點自然破冰。",
        "Uses small bakery breaks to make work and conversation feel lighter.": "用小小的甜點休息，讓學習和聊天都變輕一點。",
        "Study": "學習",
        "Calm": "穩定",
        "Design": "設計",
        "Creative": "創意型",
        "Romance": "戀愛",
        "Boundaries": "邊界",
        "Physics": "物理",
        "Focus": "專注",
        "Debate": "辯論",
        "Cognition": "認知",
        "Food": "美食",
        "Casual": "輕鬆",
        "Cafe": "咖啡館",
        "Matcha": "抹茶",
        "Gentle": "溫柔",
        "Vision": "願景",
        "Heart": "內心",
        "Logic": "邏輯",
        "Trust": "信任",
        "Pizza": "披薩",
        "Playful": "輕鬆感",
        "Pastry": "甜點",
        "Hi there! I'm sensing we have a lot in common, but I want to sync even closer to your true self.": "你好！我感受到我們有很多相似之處，但我還想更貼近真實的你。",
        "How would you handle this situation?": "你會怎樣處理這個場景？",
        "Tell me more about your music taste": "多告訴我一點你的音樂口味",
        "I mostly listen to lo-fi and indie pop when I'm working, it helps me focus.": "我工作時通常聽 lo-fi 和獨立流行，這能幫我集中注意力。",
        "That's fascinating! I'm updating my acoustic preferences now.": "很有意思！我正在更新自己的聲音偏好。",
        "If we were at a party playing indie pop, would you be dancing in the center or chilling on the couch?": "如果派對上在放獨立流行，你會在中間跳舞，還是坐在沙發上放鬆？",
        "Train your twin...": "訓練你的分身...",
        "Terms": "條款",
        "Privacy": "私隱",
        "© 2026 Darlink. AI-Powered Real Connections.": "© 2026 Darlink · 用 AI 認識真實的同學",
      },
    },
  };

  const QUESTION_TEXT = {
    en: {
      nickname: "What nickname would you like people to call you?",
      school: "Which university are you from? Please use the official school name.",
      contact: "Leave one contact method Xiaoda can protect for later matching, such as WeChat, WhatsApp, or Instagram.",
      goal: "What kind of connection are you mainly looking for now: study partner, social companion, or romance?",
      grade: "Which year or study stage are you in?",
      majorDirection: "What is your major or academic direction?",
      selfWords: "Optional: use three words to describe yourself.",
      chatStyle: "Optional: what kind of chat style feels most like you?",
      interests: "Optional: tell Xiaoda up to five interests you would enjoy using as icebreakers.",
      tabooTopics: "Optional: are there topics you prefer new people avoid at first?",
      heightWeight: "Optional: share height/weight only if you want. You can skip.",
      summaryConfirm: "I will summarize what I know so far. Does it feel accurate?",
      joke: "Send me a joke, meme style, or one sentence that represents your humor.",
      catchphrase: "What phrase do you often say when you are relaxed?",
      personality: "What's your MBTI type? (Optional — skip if you don't know.)",
      memory: "Tell me one experience that shaped how you make friends or trust people.",
      comfort: "When you are stressed, what kind of response from another person comforts you?",
      disagree: "When you disagree with someone, how do you usually express it?",
      intent: "Which path should Xiaoda open first: Study Sync, Social Companion, or Deep Romance?",
    },
    zhHans: {
      nickname: "你希望别人怎么称呼你？可以是昵称。",
      school: "你来自哪所高校？请写学校官方名称。",
      contact: "请留下一个后续匹配可用的联系方式，例如微信、WhatsApp 或 Instagram，小搭会帮你保护边界。",
      goal: "你现在最想找哪类连接：学习伙伴、社交搭子，还是恋爱对象？",
      grade: "你现在是几年级或哪个学习阶段？",
      majorDirection: "你的专业或学科方向是什么？",
      selfWords: "选填：用三个词形容你自己。",
      chatStyle: "选填：什么样的聊天方式最像你？",
      interests: "选填：告诉小搭最多五个可以用来破冰的兴趣。",
      tabooTopics: "选填：初次认识时有没有你不希望对方触碰的话题？",
      heightWeight: "选填：身高体重只有你愿意才需要说，也可以跳过。",
      summaryConfirm: "我先总结一下目前对你的理解，你觉得准确吗？",
      joke: "发我一个能代表你幽默感的梗、玩笑或一句话。",
      catchphrase: "你放松的时候常说的一句话是什么？",
      personality: "你的 MBTI 是什么？（选填，不知道可跳过）",
      memory: "讲一个影响你交朋友或信任他人的经历。",
      comfort: "你压力大的时候，别人怎样回应会让你觉得被安慰？",
      disagree: "你和别人意见不同时，通常会怎样表达？",
      intent: "你希望小搭先开启哪条路径：学习搭子、社交搭子，还是深度恋爱？",
    },
    zhHant: {
      nickname: "你希望別人怎麼稱呼你？可以是暱稱。",
      school: "你來自哪所高校？請寫學校官方名稱。",
      contact: "請留下一个後續匹配可用的聯絡方式，例如微信、WhatsApp 或 Instagram，小搭會幫你保護邊界。",
      goal: "你現在最想找哪類連接：學習夥伴、社交搭子，還是戀愛對象？",
      grade: "你現在是幾年級或哪個學習階段？",
      majorDirection: "你的專業或學科方向是什麼？",
      selfWords: "選填：用三個詞形容你自己。",
      chatStyle: "選填：什麼樣的聊天方式最像你？",
      interests: "選填：告訴小搭最多五個可以用來破冰的興趣。",
      tabooTopics: "選填：初次認識時有沒有你不希望對方觸碰的話題？",
      heightWeight: "選填：身高體重只有你願意才需要說，也可以跳過。",
      summaryConfirm: "我先總結一下目前對你的理解，你覺得準確嗎？",
      joke: "發我一個能代表你幽默感的梗、玩笑或一句話。",
      catchphrase: "你放鬆的時候常說的一句話是什麼？",
      personality: "你的 MBTI 是什麼？（選填，不知道可跳過）",
      memory: "講一個影響你交朋友或信任他人的經歷。",
      comfort: "你壓力大的時候，別人怎樣回應會讓你覺得被安慰？",
      disagree: "你和別人意見不同時，通常會怎樣表達？",
      intent: "你希望小搭先開啟哪條路徑：學習搭子、社交搭子，還是深度戀愛？",
    },
  };

  function onboardingCfg() {
    return window.DARLINK_ONBOARDING || {};
  }

  function onboardingOptions(key) {
    const options = onboardingCfg().options?.[key];
    if (!options) return null;
    return options[lang()] || options.zhHans || options.en || [];
  }

  function lang() {
    const forced = new URLSearchParams(window.location.search).get("lang");
    if (["en", "zhHans", "zhHant"].includes(forced)) {
      localStorage.setItem("darlink-lang", forced);
      return forced;
    }
    return localStorage.getItem("darlink-lang") || "en";
  }



  function switchAppLang(code) {
    if (!["en", "zhHans", "zhHant"].includes(code)) return;
    localStorage.setItem("darlink-lang", code);
    if (typeof window.__darlinkSwitchLang === "function") {
      window.__darlinkSwitchLang(code);
      return;
    }
    try {
      const win = window.parent && window.parent !== window ? window.parent : window;
      win.postMessage({ type: "darlink:switch-lang", lang: code }, "*");
      return;
    } catch (_error) {}
    window.location.reload();
  }

  function langSwitchMarkup() {
    const current = lang();
    return `<div class="darlink-lang-switch" role="group" aria-label="${copy("Language", "语言", "語言")}">
      <button type="button" class="darlink-lang-btn${current === "en" ? " is-active" : ""}" data-lang="en" data-darlink-local-control="true">EN</button>
      <button type="button" class="darlink-lang-btn${current === "zhHans" ? " is-active" : ""}" data-lang="zhHans" data-darlink-local-control="true">${copy("简", "简", "簡")}</button>
      <button type="button" class="darlink-lang-btn${current === "zhHant" ? " is-active" : ""}" data-lang="zhHant" data-darlink-local-control="true">${copy("繁", "繁", "繁")}</button>
    </div>`;
  }

  function bindLangSwitch(root) {
    if (!root || root.dataset.darlinkLangBound === "true") return;
    root.dataset.darlinkLangBound = "true";
    root.addEventListener("click", (event) => {
      const button = event.target.closest("[data-lang]");
      if (!button) return;
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      switchAppLang(button.dataset.lang);
    }, true);
  }

  function ensureAppFonts(doc) {
    if (doc.getElementById("darlink-app-fonts")) return;
    const link = doc.createElement("link");
    link.id = "darlink-app-fonts";
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap";
    doc.head.appendChild(link);
  }

  function typographyPolishCss() {
    return `
      body.darlink-page-polished{font-family:"Plus Jakarta Sans",system-ui,sans-serif;color:#121212;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
      body.darlink-page-polished h1,body.darlink-page-polished .text-display-lg{font-size:clamp(28px,3.6vw,42px)!important;line-height:1.12!important;font-weight:800!important;letter-spacing:-.02em}
      body.darlink-page-polished h2,body.darlink-page-polished .text-headline-lg{font-size:clamp(22px,2.4vw,30px)!important;line-height:1.18!important;font-weight:800!important}
      body.darlink-page-polished h3,body.darlink-page-polished .text-headline-md{font-size:18px!important;line-height:1.28!important;font-weight:750!important}
      body.darlink-page-polished p,body.darlink-page-polished .text-body-md{font-size:14px!important;line-height:1.62!important}
      body.darlink-page-polished .text-label-lg,body.darlink-page-polished .font-label-lg{font-size:13px!important;line-height:1.4!important;font-weight:700!important}
      body.darlink-page-polished .text-label-sm,body.darlink-page-polished .font-label-sm{font-size:11px!important;line-height:1.35!important;font-weight:700!important;letter-spacing:.04em}
      .darlink-lang-switch{display:inline-flex;align-items:center;gap:4px;padding:4px;border-radius:999px;background:rgba(255,255,255,.56);border:1px solid rgba(23,114,246,.12)}
      .darlink-lang-btn{border:0;border-radius:999px;background:transparent;color:#175199;min-width:34px;min-height:30px;padding:0 8px;font-size:11px;font-weight:900;cursor:pointer}
      .darlink-lang-btn.is-active{background:linear-gradient(135deg,#1772f6,#0084ff);color:white;box-shadow:0 8px 18px rgba(23,114,246,.18)}
      .darlink-login-lang-wrap,.darlink-onboarding-lang-wrap{position:fixed;top:18px;right:18px;z-index:120}
      @media(max-width:700px){.darlink-login-lang-wrap,.darlink-onboarding-lang-wrap{top:12px;right:12px}}
    `;
  }

  function tr() {
    const base = TEXT[lang()] || TEXT.en;
    const ui = onboardingCfg().ui?.[lang()];
    return ui ? { ...base, ...ui } : base;
  }

  function localizedSnippet(value) {
    if (lang() === "en") return value;
    const t = tr();
    return (t.staticMap && t.staticMap[value]) || (t.homeMap && t.homeMap[value]) || value;
  }

  function qText(id) {
    const fromCfg = onboardingCfg().questionText?.[lang()]?.[id];
    if (fromCfg) return fromCfg;
    const fromStudy = onboardingCfg().studyQuestionText?.[lang()]?.[id];
    if (fromStudy) return fromStudy;
    const fromSocial = onboardingCfg().socialQuestionText?.[lang()]?.[id];
    if (fromSocial) return fromSocial;
    return (QUESTION_TEXT[lang()] || QUESTION_TEXT.en)[id] || id;
  }

  function questionTextVariants(id) {
    return Object.keys(QUESTION_TEXT).map((code) => QUESTION_TEXT[code][id]).filter(Boolean);
  }

  function matchQuestionIdFromText(text) {
    const stripped = String(text || "").replace(/^小搭[:：]\s*|^Xiaoda:\s*/i, "").trim();
    for (const id of Object.keys(QUESTION_TEXT.en)) {
      for (const variant of questionTextVariants(id)) {
        if (stripped === variant || String(text || "").includes(variant)) return id;
      }
    }
    return "";
  }

  function migrateChatStateForLang(state, phase) {
    const t = tr();
    const xiaodaPrefix = `${t.xiaoda}: `;
    const messages = (state.messages || []).map((msg) => {
      if (msg.from === "system") {
        if (/skip|跳过|跳過/i.test(msg.text || "")) {
          return { ...msg, text: copy("Skipped optional question", "已跳过此题", "已跳過此題") };
        }
        if (/stopped|停止/i.test(msg.text || "")) {
          return { ...msg, text: copy("Generation stopped.", "已停止生成。", "已停止生成。") };
        }
        return msg;
      }
      if (msg.from !== "xiaoda") return msg;
      const qid = matchQuestionIdFromText(msg.text);
      if (qid) {
        const usesPrefix = /^小搭[:：]|^Xiaoda:/i.test(msg.text || "");
        return { ...msg, text: usesPrefix ? `${xiaodaPrefix}${qText(qid)}` : qText(qid) };
      }
      if (phase === 3 && /chooseIntent|路径|路徑|Study Partner|Social Companion|Romance Partner|学习伙伴|社交搭子|恋爱对象|學習夥伴|戀愛對象/i.test(msg.text || "")) {
        return { ...msg, text: `${xiaodaPrefix}${t.chooseIntent}` };
      }
      if (phase === 2 && /summary|总结|總結|step one|第一步|accurate|准确|準確/i.test(msg.text || "")) {
        return { ...msg, text: phaseOneSummaryFallback() };
      }
      return msg;
    });
    return { ...state, lang: lang(), messages };
  }

  function read(key, fallback = null) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }


  function normalizeEmail(email = "") {
    return String(email || "").trim().toLowerCase();
  }

  function currentUserEmail() {
    return read(STORAGE.auth, null)?.email || "";
  }

  function userProgressStore() {
    return read(STORAGE.userProgress, {}) || {};
  }

  function saveUserProgressStore(store) {
    write(STORAGE.userProgress, store);
  }

  function getUserProgress(email) {
    const key = normalizeEmail(email);
    if (!key) return null;
    return userProgressStore()[key] || null;
  }

  function snapshotOnboardingProgress() {
    return {
      questionnaire: read(STORAGE.questionnaire, null),
      persona: read(STORAGE.persona, null),
      intent: read(STORAGE.intent, null),
      profile: read(STORAGE.profile, null),
      pathProfiles: read(STORAGE.pathProfiles, null),
      profileDismissed: read(STORAGE.profileDismissed, false),
      chat1: read(STORAGE.chat1, null),
      chat2: read(STORAGE.chat2, null),
      chat3: read(STORAGE.chat3, null),
      savedAt: Date.now(),
    };
  }

  function restoreOnboardingProgress(snapshot) {
    if (!snapshot) return;
    const entries = [
      [STORAGE.questionnaire, snapshot.questionnaire],
      [STORAGE.persona, snapshot.persona],
      [STORAGE.intent, snapshot.intent],
      [STORAGE.profile, snapshot.profile],
      [STORAGE.pathProfiles, snapshot.pathProfiles],
      [STORAGE.profileDismissed, snapshot.profileDismissed],
      [STORAGE.chat1, snapshot.chat1],
      [STORAGE.chat2, snapshot.chat2],
      [STORAGE.chat3, snapshot.chat3],
    ];
    entries.forEach(([key, value]) => {
      if (value == null) localStorage.removeItem(key);
      else write(key, value);
    });
  }

  function hasCompletedOnboarding(email) {
    const profile = getUserProgress(email)?.profile;
    return Boolean(profile && (Array.isArray(profile.cards) && profile.cards.length || profile.twinName || profile.nickname));
  }

  function persistUserProgress(email = currentUserEmail()) {
    const key = normalizeEmail(email);
    if (!key) return;
    const store = userProgressStore();
    store[key] = snapshotOnboardingProgress();
    saveUserProgressStore(store);
  }


  function canMigrateLegacyProgressTo(email) {
    const key = normalizeEmail(email);
    if (!key || getUserProgress(email)) return false;
    if (!read(STORAGE.profile, null)) return false;
    if (Object.keys(userProgressStore()).length > 0) return false;
    const regEmail = normalizeEmail(read(STORAGE.registration, {})?.email || "");
    if (regEmail && regEmail !== key) return false;
    const qEmail = normalizeEmail(read(STORAGE.questionnaire, {})?.email || "");
    const authEmail = normalizeEmail(read(STORAGE.auth, {})?.email || "");
    if (qEmail && qEmail !== key) return false;
    if (authEmail && authEmail !== key) return false;
    // Only adopt leftovers that say they belong to this email. Leftovers with no owner
    // (an earlier account whose session ended without logging out) must not be carried
    // into a different account: that is how one user's card got published under another.
    return qEmail === key || regEmail === key;
  }

  function migrateLegacyProgress(email) {
    if (!canMigrateLegacyProgressTo(email)) return;
    persistUserProgress(email);
  }

  function clearActiveUserSessionStorage() {
    [
      STORAGE.questionnaire,
      STORAGE.persona,
      STORAGE.intent,
      STORAGE.profile,
      STORAGE.profileDismissed,
      STORAGE.chat1,
      STORAGE.chat2,
      STORAGE.chat3,
      STORAGE.chatContext,
      STORAGE.pathProfiles,
      STORAGE.pathEditTarget,
      STORAGE.profileEditMode,
      STORAGE.pathInlineEdit,
      STORAGE.avatarDraft,
      STORAGE.selfChatSession,
      STORAGE.zhihu,
    ].forEach((key) => localStorage.removeItem(key));
  }

  function persistCurrentUserProgressBeforeSwitch(nextEmail) {
    const current = currentUserEmail();
    if (!current) return;
    if (normalizeEmail(current) === normalizeEmail(nextEmail)) return;
    persistUserProgress(current);
    clearActiveUserSessionStorage();
  }

  function prepareLoginForEmail(email) {
    const key = normalizeEmail(email);
    if (canMigrateLegacyProgressTo(key)) migrateLegacyProgress(key);
    clearActiveUserSessionStorage();
    const saved = getUserProgress(key);
    if (saved) {
      restoreOnboardingProgress(saved);
      return hasCompletedOnboarding(key) ? "home" : "onboard1";
    }
    resetOnboardingSessionForRegistration(key);
    return "onboard1";
  }

  function logoutUser() {
    const email = currentUserEmail();
    if (email) persistUserProgress(email);
    clearActiveUserSessionStorage();
    localStorage.removeItem(STORAGE.auth);
  }

  function loginSuccessCopy(destination) {
    if (destination === "home") {
      return copy("Welcome back. Opening your home.", "欢迎回来，正在进入首页。", "歡迎回來，正在進入首頁。");
    }
    return copy("Identity verified. Opening Xiaoda onboarding.", "身份已验证，正在进入小搭引导。", "身份已驗證，正在進入小搭引導。");
  }

  function resetOnboardingSessionForRegistration(email = "") {
    clearActiveUserSessionStorage();
    write(STORAGE.registration, { email: normalizeEmail(email), lang: lang(), createdAt: Date.now() });
  }

  function normalize(value) {
    return String(value || "").trim();
  }


  function normalizeInputText(value) {
    return String(value || "")
      .replace(/[\u3000\u00a0]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  const SCHOOL_CANONICAL_RULES = [
    [/^(北京大学|北大|pku|peking university)$/i, "北京大学"],
    [/^(清华大学|清华|thu|tsinghua( university)?)$/i, "清华大学"],
    [/^(复旦大学|复旦|fudan( university)?)$/i, "复旦大学"],
    [/^(上海交通大学|上海交大|交大|sjtu)$/i, "上海交通大学"],
    [/^(浙江大学|浙大|zju)$/i, "浙江大学"],
    [/^(南京大学|南大|nju)$/i, "南京大学"],
    [/^(中国人民大学|人大|ruc)$/i, "中国人民大学"],
    [/^(武汉大学|武大|whu)$/i, "武汉大学"],
    [/^(中山大学|中大|sysu)$/i, "中山大学"],
    [/^(香港大学|港大|hku)$/i, "香港大学"],
    [/^(香港中文大学|中大|cuhk)$/i, "香港中文大学"],
    [/^(香港科技大学|科大|hkust)$/i, "香港科技大学"],
  ];

  function normalizeSchoolName(value) {
    const text = normalizeInputText(value);
    if (!text) return text;
    const compact = text.replace(/\s+/g, "");
    const hit = SCHOOL_CANONICAL_RULES.find(([pattern]) => pattern.test(text) || pattern.test(compact));
    if (hit) return hit[1];
    if (/^北大$/.test(compact)) return "北京大学";
    if (/^清华$/.test(compact)) return "清华大学";
    if (/^复旦$/.test(compact)) return "复旦大学";
    return text;
  }

  function normalizeQuestionnaireAnswer(field, value) {
    const text = normalizeInputText(value);
    if (!text) return text;
    if (field === "school") return normalizeSchoolName(text);
    if (field === "nickname") return text.replace(/\s{2,}/g, " ");
    if (field === "email") return text.toLowerCase();
    return text;
  }

  const PROFILE_FIELD_LABELS = {
    nickname: () => copy("Nickname", "昵称", "暱稱"),
    school: () => copy("School", "学校", "學校"),
    majorDirection: () => copy("Major", "专业", "專業"),
    grade: () => copy("Grade", "年级", "年級"),
    email: () => copy("Email", "邮箱", "郵箱"),
  };

  function profileFieldLabel(field) {
    return (PROFILE_FIELD_LABELS[field] || (() => field))();
  }

  function profileEditPenButton(field) {
    const label = profileFieldLabel(field);
    const editLabel = copy(`Edit ${label}`, `编辑${label}`, `編輯${label}`);
    return `<button type="button" class="darlink-profile-field-pen" data-darlink-profile-field-edit="${field}" data-darlink-local-control="true" aria-label="${editLabel}">${materialIconSvg("edit")}</button>`;
  }

  function profileFieldPlaceholder(field) {
    const label = profileFieldLabel(field);
    return copy(`Add ${label.toLowerCase()}`, `${label}：未填写`, `${label}：未填寫`);
  }

  function profileEditableFieldMarkup(field, value, options = {}) {
    const { variant = "inline", className = "" } = options;
    const safe = escapeHtml(value || "");
    const label = profileFieldLabel(field);
    const displayTag = variant === "hero" ? "h2" : variant === "school" ? "p" : "span";
    const variantClass = {
      hero: "darlink-profile-field--hero",
      school: "darlink-profile-field--school",
      tag: "darlink-profile-field--tag",
      campus: "darlink-profile-field--campus",
    }[variant] || "";
    const heroSpacing = variant === "hero" ? " mb-2" : "";
    const empty = !String(value || "").trim();
    const shown = empty ? escapeHtml(profileFieldPlaceholder(field)) : safe;
    return `<div class="darlink-profile-field ${variantClass}${empty ? " is-empty" : ""}" data-darlink-profile-field-wrap="${field}">
      <${displayTag} class="darlink-profile-field-value ${className}${heroSpacing}">${shown}</${displayTag}>
      <input type="text" class="darlink-profile-field-input ${className}" data-darlink-profile-field="${field}" data-darlink-local-control="true" aria-label="${label}" placeholder="${escapeHtml(label)}" value="${safe}" />
      ${profileEditPenButton(field)}
    </div>`;
  }

  function profileReadOnlyFieldMarkup(field, value, options = {}) {
    const { variant = "inline", className = "" } = options;
    const safe = escapeHtml(value || "");
    const displayTag = variant === "hero" ? "h2" : variant === "school" ? "p" : "span";
    const variantClass = {
      hero: "darlink-profile-field--hero",
      school: "darlink-profile-field--school",
      tag: "darlink-profile-field--tag",
      campus: "darlink-profile-field--campus",
    }[variant] || "";
    const heroSpacing = variant === "hero" ? " mb-2" : "";
    return `<div class="darlink-profile-field ${variantClass} darlink-profile-field--readonly" data-darlink-profile-field-wrap="${field}">
      <${displayTag} class="darlink-profile-field-value ${className}${heroSpacing}">${safe}</${displayTag}>
    </div>`;
  }

  async function saveProfileQuestionnaire(doc, fields) {
    const questionnaire = { ...read(STORAGE.questionnaire, {}) };
    const authEmail = normalizeEmail(read(STORAGE.auth, {})?.email || currentUserEmail());
    Object.entries(fields).forEach(([key, raw]) => {
      if (raw == null || key === "email") return;
      questionnaire[key] = normalizeQuestionnaireAnswer(key, raw);
    });
    if (authEmail) questionnaire.email = authEmail;
    write(STORAGE.questionnaire, questionnaire);
    persistUserProgress(currentUserEmail());
    const token = authUserToken();
    if (token) {
      await postJSON("/api/user/questionnaire-update", {
        user_token: token,
        questionnaire,
      });
    }
    applyUserProfileToPage(doc);
  }

  async function finishOpenProfileFieldEdit(doc, save = true) {
    const wrap = doc.querySelector(".darlink-profile-field.is-editing");
    if (!wrap) return;
    const field = wrap.getAttribute("data-darlink-profile-field-wrap");
    const input = wrap.querySelector("[data-darlink-profile-field]");
    const display = wrap.querySelector(".darlink-profile-field-value");
    if (!field || !input || !display) return;
    wrap.classList.remove("is-editing");
    if (save) {
      if (field === "email") return;
      const normalized = normalizeQuestionnaireAnswer(field, input.value);
      display.textContent = normalized || profileFieldPlaceholder(field);
      wrap.classList.toggle("is-empty", !normalized);
      input.value = normalized;
      await saveProfileQuestionnaire(doc, { [field]: normalized });
      return;
    }
    input.value = wrap.classList.contains("is-empty") ? "" : display.textContent.trim();
  }

  function startProfileFieldEdit(doc, wrap) {
    if (!wrap || wrap.classList.contains("is-editing")) return;
    const input = wrap.querySelector("[data-darlink-profile-field]");
    const display = wrap.querySelector(".darlink-profile-field-value");
    if (!input || !display) return;
    input.value = wrap.classList.contains("is-empty") ? "" : display.textContent.trim();
    wrap.classList.add("is-editing");
    input.focus();
    input.select();
  }

  function escapeHtml(value) {
    return String(value || "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[char]);
  }

  function sanitizeXiaodaText(text = "") {
    return String(text || "")
      .replace(/\r\n/g, "\n")
      .replace(/[\uFF0A\uFF0B]/g, "*")
      .replace(/```[\s\S]*?```/g, (block) => block.replace(/```\w*\n?/g, "").trim())
      .replace(/\*\*([^*\n]+?)\*\*/g, "$1")
      .replace(/__([^_\n]+?)__/g, "$1")
      .replace(/^#{1,3}\s+/gm, "")
      .replace(/^[-*]\s+/gm, "")
      .replace(/\*\*/g, "")
      .replace(/偷偷帮你画了张?小像/g, "根据你填的信息，我先整理了一下对你的印象")
      .replace(/偷偷幫你畫了張?小像/g, "根據你填的資訊，我先整理了一下對你的印象")
      .replace(/偷偷/g, "")
      .replace(/小像/g, "印象")
      .replace(/偷看/g, "了解")
      .replace(/收进档案/g, "记下来")
      .replace(/收進檔案/g, "記下來")
      .replace(/幽默频道/g, "幽默感")
      .replace(/幽默頻道/g, "幽默感")
      .replace(/\s{2,}/g, " ")
      .trim();
  }

  function formatChatMessage(text = "", from = "xiaoda") {
    const raw = sanitizeXiaodaText(text);
    if (from === "xiaoda thinking") return raw;
    if (from === "system") return `<div class="darlink-message-body is-system">${escapeHtml(raw)}</div>`;
    if (from === "user") return `<div class="darlink-message-body">${escapeHtml(raw).replace(/\n/g, "<br>")}</div>`;
    let safe = escapeHtml(raw);
    safe = safe
      .replace(/\*\*([^*\n]+?)\*\*/g, "<strong>$1</strong>")
      .replace(/__(.+?)__/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*([^*\n]+?)\*(?=[^*]|$)/g, "$1<em>$2</em>")
      .replace(/`([^`\n]+)`/g, "<code>$1</code>")
      .replace(/^#{1,3}\s+(.+)$/gm, "<strong>$1</strong>")
      .replace(/^[-*]\s+(.+)$/gm, "• $1")
      .replace(/\*\*/g, "")
      .replace(/\n{2,}/g, "</p><p>")
      .replace(/\n/g, "<br>");
    return `<div class="darlink-message-body"><p>${safe}</p></div>`;
  }

  function testAuthEnabled() {
    // 默认走真实邮箱验证码。只有团队本地联调时在 app.html 加 ?auth=test 才进入测试模式。
    const readAuthMode = (search) => new URLSearchParams(search || "").get("auth");
    if (readAuthMode(window.location.search) === "test") return true;
    try {
      if (window.parent && window.parent !== window && readAuthMode(window.parent.location.search) === "test") {
        return true;
      }
    } catch (_) {}
    return false;
  }

  function testAuthCopy(kind) {
    const copies = {
      notice: {
        en: `Test mode: enter any email, code ${DARLINK_TEST_AUTH_CODE}, and your own password (6+ chars). Each email is a separate test account. Add ?auth=real for real email verification.`,
        zhHant: `測試模式：可輸入任意郵箱，驗證碼 ${DARLINK_TEST_AUTH_CODE}，自訂密碼（至少 6 位）。每個郵箱都是獨立測試帳號。郵件伺服器準備好後使用 ?auth=real。`,
        zhHans: `测试模式：可输入任意邮箱，验证码 ${DARLINK_TEST_AUTH_CODE}，自定义密码（至少 6 位）。每个邮箱都是独立测试账号。邮件服务器准备好后使用 ?auth=real。`,
      },
      code: {
        en: `Test code filled: ${DARLINK_TEST_AUTH_CODE}`,
        zhHant: `測試驗證碼已填入：${DARLINK_TEST_AUTH_CODE}`,
        zhHans: `测试验证码已填入：${DARLINK_TEST_AUTH_CODE}`,
      },
      badCode: {
        en: `Use the temporary test code ${DARLINK_TEST_AUTH_CODE} to continue.`,
        zhHant: `請使用臨時測試驗證碼 ${DARLINK_TEST_AUTH_CODE} 繼續。`,
        zhHans: `请使用临时测试验证码 ${DARLINK_TEST_AUTH_CODE} 继续。`,
      },
      ok: {
        en: "Test identity verified. Opening Xiaoda onboarding.",
        zhHant: "測試身份已驗證，正在進入小搭引導。",
        zhHans: "测试身份已验证，正在进入小搭引导。",
      },
    };
    const group = copies[kind] || copies.notice;
    return group[lang()] || group.zhHans;
  }

  function createTestSession(email) {
    return {
      email,
      token: `test-${Date.now()}`,
      issued_at: Math.floor(Date.now() / 1000),
      mode: "test",
    };
  }

  const ICON_GLYPHS = {
    arrow_back: "←",
    arrow_forward: "→",
    auto_awesome: "✦",
    close: "×",
    person: "人",
  };

  const MATERIAL_FALLBACK_GLYPHS = {
    add_circle: "+",
    alternate_email: "@",
    analytics: "析",
    arrow_back: "←",
    arrow_forward: "→",
    auto_awesome: "✦",
    auto_graph: "图",
    badge: "证",
    bolt: "⚡",
    calendar_month: "日",
    calendar_today: "日",
    chat: "聊",
    chat_bubble: "聊",
    chevron_left: "‹",
    chevron_right: "›",
    close: "×",
    diversity_1: "群",
    eco: "叶",
    explore: "探",
    face_6: "脸",
    favorite: "心",
    forum: "聊",
    groups: "群",
    help: "?",
    home: "⌂",
    hub: "网",
    image: "图",
    location_on: "位",
    lock: "锁",
    mail: "邮",
    menu_book: "书",
    mic: "语音",
    more_horiz: "···",
    more_vert: "⋮",
    notifications: "铃",
    palette: "色",
    person: "人",
    poll: "票",
    psychology: "脑",
    refresh: "↻",
    restaurant: "食",
    school: "学",
    search: "搜",
    send: "发送",
    settings: "设",
    settings_suggest: "设",
    share: "分享",
    smart_toy: "AI",
    spark: "✦",
    star: "★",
    trending_up: "↗",
    upload: "↑",
    verified: "✓",
    verified_user: "✓",
    videocam: "视频",
    vital_signs: "波",
    workspace_premium: "奖",
  };

  const MATERIAL_ICON_ALIASES = {
    analytics: "bar_chart",
    auto_graph: "bar_chart",
    calendar_today: "calendar_month",
    chat: "chat_bubble",
    close: "x",
    diversity_1: "groups",
    forum: "chat_bubble",
    group_work: "groups",
    help: "help_circle",
    local_fire_department: "flame",
    mail: "alternate_email",
    palette: "brush",
    poll: "bar_chart",
    settings_suggest: "settings",
    spark: "auto_awesome",
    smart_toy: "bot",
    sports_esports: "gamepad",
    trending_up: "trend_up",
    verified_user: "verified",
    videocam: "video",
    vital_signs: "activity",
    workspace_premium: "award",
  };

  const MATERIAL_ICON_SVGS = {
    activity: '<path d="M3 12h4l2-6 4 12 2-6h6"/>',
    add_circle: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    alternate_email: '<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/>',
    arrow_back: '<path d="M19 12H5M12 5l-7 7 7 7"/>',
    arrow_forward: '<path d="M5 12h14M12 5l7 7-7 7"/>',
    auto_awesome: '<path d="M12 2l1.7 5.2L19 9l-5.3 1.8L12 16l-1.7-5.2L5 9l5.3-1.8L12 2Z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z"/><path d="M5 14l.7 1.8L8 16.5l-2.3.7L5 19l-.7-1.8-2.3-.7 2.3-.7L5 14Z"/>',
    award: '<circle cx="12" cy="8" r="5"/><path d="M8.5 12.5 7 22l5-3 5 3-1.5-9.5"/>',
    badge: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    bar_chart: '<path d="M4 19V5"/><path d="M4 19h16"/><rect x="7" y="11" width="3" height="5" rx=".8"/><rect x="12" y="7" width="3" height="9" rx=".8"/><rect x="17" y="9" width="3" height="7" rx=".8"/>',
    bolt: '<path d="M13 2 4 14h7l-1 8 10-13h-7l1-7Z"/>',
    bookmark: '<path d="M6 4h12v17l-6-4-6 4V4Z"/>',
    bot: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 4v4M8.5 13h.01M15.5 13h.01M9 17h6"/><path d="M3 13h2M19 13h2"/>',
    brush: '<path d="M14 4 20 10 10 20H4v-6L14 4Z"/><path d="m13 5 6 6"/>',
    calculate: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2M12 11h2M16 11h.01M8 15h2M12 15h2M16 15h.01"/>',
    calendar_month: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01"/>',
    chat_bubble: '<path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9l-5 4v-4H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"/><path d="M8 10h8M8 13h5"/>',
    chevron_left: '<path d="m15 18-6-6 6-6"/>',
    chevron_right: '<path d="m9 6 6 6-6 6"/>',
    circle: '<circle cx="12" cy="12" r="8" fill="currentColor" stroke="none"/>',
    eco: '<path d="M5 19c9 0 14-5 14-14-9 0-14 5-14 14Z"/><path d="M5 19c3-5 7-8 14-14"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13 7 4 4"/>',
    explore: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
    face_6: '<circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01M8.5 15c2.2 1.5 4.8 1.5 7 0"/>',
    favorite: '<path fill="currentColor" stroke="none" d="M12 21s-7.5-4.6-9.4-9.2C1 7.9 3.5 4.5 7.1 4.5c2 0 3.7 1.1 4.9 2.8 1.2-1.7 2.9-2.8 4.9-2.8 3.6 0 6.1 3.4 4.5 7.3C19.5 16.4 12 21 12 21Z"/>',
    delete: '<path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 14h10l1-14"/><path d="M9 7V4h6v3"/>',
    flame: '<path d="M12 22c4 0 7-2.8 7-6.6 0-3.1-1.8-5.2-4.2-7.8-.7 2.6-2.1 3.7-3.8 4.8.2-3.2-1.2-5.7-3.5-7.9C7.3 8.5 5 11.2 5 15.4 5 19.2 8 22 12 22Z"/>',
    gamepad: '<path d="M7 9h10a4 4 0 0 1 3.8 2.8l1 3.4a3 3 0 0 1-5 2.9L15 16H9l-1.8 2.1a3 3 0 0 1-5-2.9l1-3.4A4 4 0 0 1 7 9Z"/><path d="M7 13h4M9 11v4M17 13h.01M19 15h.01"/>',
    groups: '<path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"/><path d="M2 21a7 7 0 0 1 14 0"/><path d="M17 11a3 3 0 1 0 0-6"/><path d="M16.5 14.5A5.5 5.5 0 0 1 22 20"/>',
    help_circle: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.7 2.7 0 0 1 5.1 1.2c0 2-2.6 2.2-2.6 4.3"/><path d="M12 18h.01"/>',
    home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
    hub: '<circle cx="6" cy="12" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8.5 10.5 15.5 7.5M8.5 13.5l7 3"/>',
    image: '<rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="m5 17 4-4 3 3 2-2 5 5"/>',
    location_on: '<path d="M12 22s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12Z"/><circle cx="12" cy="10" r="2.5"/>',
    lock: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    menu_book: '<path d="M4 5.5A3.5 3.5 0 0 1 7.5 2H20v18H7.5A3.5 3.5 0 0 0 4 23V5.5Z"/><path d="M4 5.5A3.5 3.5 0 0 1 7.5 2H20"/><path d="M8 6h8M8 10h8"/>',
    mic: '<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/>',
    more_horiz: '<circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none"/>',
    more_vert: '<circle cx="12" cy="5" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="19" r="1.5" fill="currentColor" stroke="none"/>',
    notifications: '<path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z"/><path d="M10 21h4"/>',
    person: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    psychology: '<path d="M9 18H8a5 5 0 0 1-1-9.9 6 6 0 0 1 11.4 2.8A4.5 4.5 0 0 1 17 20h-1"/><path d="M12 13v8M9 16h6M9.5 10h.01M14.5 10h.01"/>',
    refresh: '<path d="M20 6v6h-6"/><path d="M20 12a8 8 0 1 0-2.3 5.7"/>',
    restaurant: '<path d="M7 3v8M4 3v8M10 3v8M4 11h6M7 11v10"/><path d="M16 3c2 1.8 3 4.2 3 7v11M16 3v18"/>',
    school: '<path d="m3 10 9-5 9 5-9 5-9-5Z"/><path d="M7 12v5c3 2 7 2 10 0v-5"/><path d="M21 10v6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>',
    stop: '<rect x="3" y="3" width="18" height="18" rx="3.5" fill="currentColor" stroke="none"/>',
    send: '<path d="M22 2 11 13"/><path d="m22 2-7 20-4-9-9-4 20-7Z"/>',
    settings: '<path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/><path d="M4 12H2M22 12h-2M12 4V2M12 22v-2M5.6 5.6 4.2 4.2M19.8 19.8l-1.4-1.4M18.4 5.6l1.4-1.4M4.2 19.8l1.4-1.4"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.6 6.8-4.2M8.6 13.4l6.8 4.2"/>',
    star: '<path fill="currentColor" stroke="none" d="m12 2 2.9 6 6.6.9-4.8 4.7 1.1 6.6L12 17.1l-5.8 3.1 1.1-6.6-4.8-4.7 6.6-.9L12 2Z"/>',
    trend_up: '<path d="M3 17 9 11l4 4 7-8"/><path d="M14 7h6v6"/>',
    upload: '<path d="M12 16V4"/><path d="m6 10 6-6 6 6"/><path d="M4 20h16"/>',
    verified: '<path d="M12 2 15 5.2l4.4.6-.8 4.4L21 14l-4 2-2 4-4.4-.8L7 22l-2-4-4-2 2.4-3.8-.8-4.4 4.4-.6L12 2Z"/><path d="m8 12 2.5 2.5L16 9"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
  };

  function icon(name) {
    const glyph = ICON_GLYPHS[name] || "•";
    return `<span class="darlink-symbol" data-icon="${name}" aria-hidden="true">${glyph}</span>`;
  }

  function interactionIcon(action) {
    return materialIconSvg(action === "voice" ? "mic" : "send");
  }

  function materialIconSvg(name) {
    const key = MATERIAL_ICON_ALIASES[name] || name;
    const body = MATERIAL_ICON_SVGS[key] || MATERIAL_ICON_SVGS.auto_awesome;
    return `<svg class="darlink-material-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false" style="width:1em;height:1em;display:block;overflow:visible;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round">${body}</svg>`;
  }

  function avatarDataUri(initials, colors) {
    const [from, to] = colors || ["#1772f6", "#6cb6ff"];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160"><defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="160" height="160" rx="46" fill="url(#g)"/><circle cx="122" cy="36" r="28" fill="rgba(255,255,255,.24)"/><text x="80" y="94" text-anchor="middle" font-family="Plus Jakarta Sans, Arial, sans-serif" font-size="42" font-weight="800" fill="white">${initials}</text></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  function isAvatarImageSrc(value) {
    const src = String(value || "").trim();
    return src.startsWith("data:image/") || src.startsWith("https://") || src.startsWith("http://") || src.startsWith("/files/") || src.startsWith("/static/");
  }

  function profileAvatarSrc(profile = {}, fallbackName = "") {
    const avatar = String(profile.avatar || profile.avatar_url || "").trim();
    if (isAvatarImageSrc(avatar)) return avatar;
    const initials = profile.initials || displayInitials(fallbackName || profile.name || "DT");
    return avatarDataUri(initials, profile.colors || ["#1772f6", "#6cb6ff"]);
  }

  // ---------- Zhihu links shared into a twin chat ----------
  // The share travels as one plain chat message, so history, the twin and the owner all see it:
  //   【知乎】title / summary / url / 回答摘录：… / 附言：…
  const ZHIHU_SHARE_PREFIX = "【知乎】";
  const ZHIHU_URL_RE = /https:\/\/(?:www\.|zhuanlan\.)?zhihu\.com\/[^\s，。、]+/;

  function zhihuShareText(item, note = "") {
    const lines = [`${ZHIHU_SHARE_PREFIX}${normalize(item.title) || copy("A Zhihu question", "一个知乎问题", "一個知乎問題")}`];
    const summary = normalize(item.summary).replace(/\s+/g, " ");
    if (summary) lines.push(summary.slice(0, 160));
    lines.push(item.url);
    (item.answers || []).slice(0, 3).forEach((a) => lines.push(`回答摘录：${normalize(a).replace(/\s+/g, " ")}`));
    if (normalize(note)) lines.push(`附言：${normalize(note)}`);
    return lines.join("\n");
  }

  function parseZhihuShare(text) {
    const raw = String(text || "");
    if (!raw.startsWith(ZHIHU_SHARE_PREFIX)) return null;
    const lines = raw.split("\n").map((l) => l.trim()).filter(Boolean);
    const urlIdx = lines.findIndex((l) => /^https:\/\/(?:www\.|zhuanlan\.)?zhihu\.com\//.test(l));
    if (urlIdx < 1) return null;
    return {
      title: lines[0].slice(ZHIHU_SHARE_PREFIX.length),
      summary: lines.slice(1, urlIdx).join(" "),
      url: lines[urlIdx],
      note: (lines.find((l) => l.startsWith("附言：")) || "").slice(3),
    };
  }

  function zhihuShareBubbleHtml(share, raw) {
    const kind = /\/question\//.test(share.url) ? copy("Zhihu question", "知乎问题", "知乎問題") : copy("Zhihu", "知乎", "知乎");
    return `<a class="dzs-card" href="${escapeHtml(share.url)}" target="_blank" rel="noopener noreferrer">
        <span class="dzs-src"><i>知</i>${kind}</span>
        <b>${escapeHtml(share.title)}</b>
        ${share.summary ? `<em>${escapeHtml(share.summary)}</em>` : ""}
      </a>${share.note ? `<div class="dzs-note">${escapeHtml(share.note)}</div>` : ""}<p class="dzs-raw" hidden>${escapeHtml(raw)}</p>`;
  }

  async function zhihuShareFromUrl(url, note = "") {
    const res = await getJSON(`/api/zhihu/share-preview?url=${encodeURIComponent(url)}&user_token=${encodeURIComponent(authUserToken() || "")}`);
    if (!res || !res.ok) return "";
    const fallbackTitle = res.kind === "question" ? copy("A Zhihu question", "一个知乎问题", "一個知乎問題") : copy("A Zhihu post", "一篇知乎内容", "一篇知乎內容");
    return zhihuShareText({ title: res.title || fallbackTitle, summary: res.summary || (res.answers || [])[0] || "", url, answers: res.answers }, note);
  }

  function zhihuShareCss() {
    return `
      .darlink-context-message.user .dzs-bubble{background:#fff !important;color:#121212 !important;border:1px solid rgba(18,18,18,.08);padding:0 !important;overflow:hidden;max-width:340px}
      .dzs-card{display:block;padding:12px 14px;text-decoration:none;color:#121212}
      .dzs-card:hover{background:#f6f8fb}
      .dzs-src{display:flex;align-items:center;gap:6px;font-size:12px;color:#8590a6;margin-bottom:6px}
      .dzs-src i{font-style:normal;font-weight:800;font-size:11px;color:#fff;background:#1772f6;border-radius:4px;padding:1px 4px}
      .dzs-card b{display:block;font-size:15px;line-height:1.45;font-weight:600}
      .dzs-card em{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-style:normal;font-size:13px;line-height:1.6;color:#646464;margin-top:4px}
      .dzs-note{border-top:1px solid rgba(18,18,18,.06);padding:10px 14px;font-size:14px;line-height:1.6;background:#1772f6;color:#fff}
      .dzs-btn{flex:none;border:0;border-radius:999px;padding:6px 10px;margin-right:6px;background:rgba(23,114,246,.08);color:#1772f6;font-size:13px;font-weight:700;cursor:pointer}
      .dzs-panel{position:absolute;left:0;right:0;bottom:calc(100% + 8px);background:#fff;border-radius:12px;box-shadow:0 6px 24px rgba(18,18,18,.14);padding:12px;z-index:30;max-height:360px;overflow:auto}
      .dzs-panel form{display:flex;gap:8px;margin-bottom:10px}
      .dzs-panel input{flex:1;border:1px solid rgba(18,18,18,.12);border-radius:8px;padding:8px 10px;font-size:14px;outline:none}
      .dzs-panel form button{border:0;border-radius:8px;background:#1772f6;color:#fff;font-size:13px;font-weight:600;padding:0 14px;cursor:pointer}
      .dzs-panel h5{font-size:12px;color:#8590a6;font-weight:500;margin:4px 2px 6px}
      .dzs-panel li{list-style:none}
      .dzs-panel li button{display:flex;gap:10px;width:100%;text-align:left;border:0;background:transparent;border-radius:8px;padding:8px;cursor:pointer;font-size:14px;line-height:1.45;color:#121212}
      .dzs-panel li button:hover{background:#f6f8fb}
      .dzs-panel li span{flex:none;width:18px;color:#8590a6;font-weight:700}
      .dzs-panel .dzs-hint{font-size:12px;color:#8590a6;margin:6px 2px 0}
    `;
  }

  function chatProfileFromContext() {
    const context = read(STORAGE.chatContext, null);
    if (context && context.type === "module" && MODULE_CHAT_PROFILES[context.id]) {
      const profile = MODULE_CHAT_PROFILES[context.id];
      return {
        ...profile,
        id: context.id,
        type: "module",
        avatar: avatarDataUri(profile.initials, profile.colors),
      };
    }
    if (context && context.type === "user_twin" && context.id) {
      const cached = (getPlazaFeedCache().real_users || []).find((item) => item.id === context.id);
      if (cached) return buildUserTwinChatProfile(cached);
      return buildUserTwinChatProfile({
        id: context.id,
        name: copy("Classmate", "同学", "同學"),
        initials: "DT",
        colors: ["#1772f6", "#8fc1ff"],
        body: "",
      });
    }
    const matchId = context && context.type === "match" && MATCH_CHAT_PROFILES[context.id] ? context.id : "maya";
    const profile = MATCH_CHAT_PROFILES[matchId] || MATCH_CHAT_PROFILES.maya;
    return {
      ...profile,
      id: matchId,
      type: "match",
      avatar: avatarDataUri(profile.initials, profile.colors),
    };
  }


  function localizedChatProfile(profile) {
    if (profile.type === "user_twin") {
      if (lang() === "en") return profile;
      return {
        ...profile,
        subtitle: copy("Digital Human Plaza • Campus Twin", "分身广场 · 校园分身", "分身廣場 · 校園分身"),
        suggestion: copy(
          `Ask ${profile.name} about campus rhythm and interests.`,
          `向 ${profile.name} 聊聊校园节奏和兴趣。`,
          `向 ${profile.name} 聊聊校園節奏和興趣。`
        ),
      };
    }
    if (lang() === "en") return profile;
    const isHant = lang() === "zhHant";
    const moduleLabel = profile.id?.startsWith("culinary")
      ? (isHant ? "社交搭子" : "社交搭子")
      : profile.id?.startsWith("romance")
        ? (isHant ? "深度戀愛" : "深度恋爱")
        : profile.id?.startsWith("study")
          ? (isHant ? "學習搭子" : "学习搭子")
          : profile.id?.startsWith("plaza")
            ? (isHant ? "分身廣場" : "分身广场")
            : (isHant ? "智能匹配" : "智能匹配");
    return {
      ...profile,
      subtitle: `${moduleLabel} · ${isHant ? "根據你的問卷特徵匹配" : "根据你的问卷特征匹配"}`,
      opener: `${isHant ? "我根據你的問卷訊號和" : "我根据你的问卷信号和"} ${profile.name} ${isHant ? "的特徵做了匹配：你們可以從低壓力、具體場景開始聊。" : "的特征做了匹配：你们可以从低压力、具体场景开始聊。"}`,
      userLine: isHant ? "這聽起來很貼近我。我們可以怎麼自然開始？" : "这听起来很贴近我。我们可以怎么自然开始？",
      followup: `${isHant ? "建議先問一個和" : "建议先问一个和"} ${moduleLabel} ${isHant ? "相關的小問題，讓對話有方向但不顯得用力。" : "相关的小问题，让对话有方向但不显得用力。"}`,
      suggestion: `${isHant ? "問" : "问"} ${profile.name} ${isHant ? "一個和 ta 特徵相關、容易回答的開場問題。" : "一个和 ta 特征相关、容易回答的开场问题。"}`
    };
  }

  function injectStyle(doc, css) {
    const old = doc.querySelector("style[data-darlink-enhancer]");
    if (old) old.remove();
    const style = doc.createElement("style");
    style.dataset.darlinkEnhancer = "true";
    style.textContent = css;
    doc.head.appendChild(style);
  }

  function appendStyle(doc, key, css) {
    const attr = `data-darlink-${key}`;
    if (doc.querySelector(`style[${attr}]`)) return;
    const style = doc.createElement("style");
    style.setAttribute(attr, "true");
    style.textContent = css;
    doc.head.appendChild(style);
  }

  function copy(en, zhHans, zhHant) {
    if (lang() === "zhHans") return zhHans;
    if (lang() === "zhHant") return zhHant || zhHans;
    return en;
  }

  function storeChatContext(type, id) {
    if (!id) return;
    write(STORAGE.chatContext, { type, id, createdAt: Date.now() });
    if (["user_twin", "module"].includes(type)) {
      const meta = lookupPlazaItemMeta(id, type);
      if (meta) recordPlazaClick({ id, type, name: meta.name, meta: meta.meta });
    }
  }

  function getPlazaFeedCache() {
    return read(STORAGE.plazaFeed, { real_users: [], demo_users: [], fetchedAt: 0 });
  }

  async function fetchPlazaFeed(force = false) {
    const cached = getPlazaFeedCache();
    if (!force && cached.fetchedAt && Date.now() - cached.fetchedAt < 60000) return cached;
    const feedToken = authUserToken();
    const res = await getJSON(`/api/plaza/feed${feedToken ? `?user_token=${encodeURIComponent(feedToken)}` : ""}`);
    if (!res.ok) return cached;
    const data = {
      real_users: res.real_users || [],
      demo_users: [],
      fetchedAt: Date.now(),
    };
    write(STORAGE.plazaFeed, data);
    return data;
  }

  function mergeServerPathOnboarding(pathOnboarding = {}) {
    Object.entries(pathOnboarding || {}).forEach(([pathKey, data]) => {
      const key = normalizePathKey(pathKey);
      if (!key || !pathProfileHasCards(data)) return;
      const local = readPathProfiles()[key];
      if (local && pathProfileHasCards(local) && local.updatedAt > Date.now() - 60000) return;
      savePathProfile(key, {
        cards: data.cards || [],
        twinName: data.twinName || "",
        twinTags: data.twinTags || [],
        provider: "server",
      });
    });
  }

  async function syncOnboardingProfileFromServer() {
    const token = authUserToken();
    if (!token) return null;
    const res = await getJSON(`/api/user/onboarding-profile?user_token=${encodeURIComponent(token)}`);
    if (!res.ok || !res.onboarding) return null;
    const onboarding = res.onboarding;
    mergeServerPathOnboarding(res.path_onboarding || {});
    const profilePayload = {
      provider: res.provider || onboarding.provider || "server",
      cards: res.cards || onboarding.cards || [],
      createdAt: res.createdAt || onboarding.createdAt || Date.now(),
      nickname: onboarding.nickname,
      twinName: twinDisplayName(res.twinName || onboarding.twinName),
      twinTags: res.twinTags || onboarding.twinTags || [],
      avatar: res.avatar || onboarding.avatar || "",
      intent: onboarding.intent || "",
    };
    const auth = read(STORAGE.auth, {}) || {};
    const syncedPath = normalizePathKey(onboarding.intent || res.intent || read(STORAGE.intent, ""));
    if (syncedPath) savePathProfile(syncedPath, profilePayload);
    const profiles = readPathProfiles();
    const filled = PRODUCT_PATH_ORDER.filter((key) => pathProfileHasCards(profiles[key]));
    const activeKey = syncedPath && pathProfileHasCards(profiles[syncedPath]) ? syncedPath : (filled[0] || syncedPath);
    if (activeKey && pathProfileHasCards(profiles[activeKey])) {
      write(STORAGE.profile, { ...profiles[activeKey], intent: activeKey, path: activeKey });
      if (activeKey) write(STORAGE.intent, activeKey);
    } else {
      write(STORAGE.profile, profilePayload);
    }
    if (onboarding.questionnaire) {
      const questionnaire = { ...onboarding.questionnaire };
      const authEmail = normalizeEmail(auth.email || "");
      if (authEmail) questionnaire.email = authEmail;
      write(STORAGE.questionnaire, questionnaire);
    }
    if (onboarding.persona) {
      const persona = onboarding.persona;
      write(STORAGE.persona, persona.answers ? persona : { answers: persona, messages: [] });
    }
    persistUserProgress(currentUserEmail());
    return { profilePayload, publishedPaths: res.published_paths || [] };
  }

  function buildUserTwinChatProfile(item) {
    return {
      id: item.id,
      type: "user_twin",
      name: item.name,
      initials: item.initials && item.initials !== "DT" ? item.initials : displayInitials(item.name || "", "DT"),
      subtitle: copy("AI twin · speaks in their voice", "AI 分身 · 用本人的口吻聊天", "AI 分身 · 用本人的口吻聊天"),
      colors: peerColors(item.id),
      opener: item.body || copy(
        "Hey! What have you been up to lately?",
        "嗨～最近在忙啥呀？",
        "嗨～最近在忙啥呀？"
      ),
      userLine: "",
      followup: "",
      suggestion: copy(
        `Ask ${item.name} about campus rhythm and interests.`,
        `向 ${item.name} 聊聊校园节奏和兴趣。`,
        `向 ${item.name} 聊聊校園節奏和興趣。`
      ),
      avatar: profileAvatarSrc({ ...item, initials: displayInitials(item.name || "", "TA"), colors: peerColors(item.id) }, item.name),
    };
  }

  // a steady colour per person, so initials avatars tell people apart
  const PEER_COLORS = [["#1772f6", "#6cb6ff"], ["#f2994a", "#f8c77e"], ["#27ae60", "#7bd89b"], ["#9b51e0", "#c79cf2"], ["#eb5757", "#f5a3a3"], ["#2d9cdb", "#8fd3f7"], ["#d4a017", "#f0d36b"], ["#e05297", "#f3a6c9"]];

  const SELF_COLORS = ["#1772f6", "#6cb6ff"];

  function peerColors(id) {
    const key = String(id || "").match(/^user-\d+/)?.[0] || String(id || "");
    let h = 0;
    for (const ch of key) h = (h * 31 + ch.codePointAt(0)) >>> 0;
    return PEER_COLORS[h % PEER_COLORS.length];
  }

  function utcStamp(iso) {
    if (!iso) return null;
    const text = String(iso);
    const t = Date.parse(/[zZ]|[+-]\d\d:?\d\d$/.test(text) ? text : `${text}Z`);
    return Number.isNaN(t) ? null : t;
  }

  function chatTimeLabel(stamp) {
    const d = new Date(stamp);
    const now = new Date();
    const hm = d.toLocaleTimeString(lang() === "en" ? "en-US" : "zh-CN", { hour: "2-digit", minute: "2-digit", hour12: false });
    if (d.toDateString() === now.toDateString()) return hm;
    const y = new Date(now); y.setDate(now.getDate() - 1);
    if (d.toDateString() === y.toDateString()) return `${copy("Yesterday", "昨天", "昨天")} ${hm}`;
    return lang() === "en" ? `${d.toLocaleDateString("en-US", { month: "short", day: "numeric" })} ${hm}` : `${d.getMonth() + 1}月${d.getDate()}日 ${hm}`;
  }

  function chatRowsCss() {
    return `
      #chat-messages .darlink-context-message{align-items:flex-start !important}
      #chat-messages .darlink-context-message.is-cont{margin-top:-10px}
      #chat-messages .dcm-av{position:relative;flex:none;width:36px;height:36px}
      #chat-messages .dcm-av img{width:36px;height:36px;border-radius:50%;object-fit:cover;display:block;box-shadow:0 0 0 1px rgba(18,18,18,.06)}
      #chat-messages .dcm-av i{position:absolute;right:-4px;bottom:-3px;font-style:normal;font-size:9px;font-weight:800;line-height:1;color:#fff;background:#1772f6;border:2px solid #fff;border-radius:999px;padding:2px 4px}
      #chat-messages .is-cont .dcm-av{visibility:hidden;height:0}
      #chat-messages .darlink-context-message.owner .glass-bubble-ai{box-shadow:0 0 0 1.5px rgba(23,114,246,.35) !important}
      #chat-messages .dcm-time{margin:14px auto 6px;text-align:center;font-size:12px;color:#8590a6}
      #chat-messages .dcm-owner-note{margin:4px auto 8px;text-align:center;font-size:12px;color:#1772f6;font-weight:600}
      .dcm-twin-pill{display:inline-block;vertical-align:3px;margin-left:6px;font-size:11px;font-weight:700;color:#1772f6;background:rgba(23,114,246,.1);border-radius:999px;padding:2px 8px}
    `;
  }

  function plazaTwinModalMarkup(card, api) {
    const cards = Array.isArray(card.cards) ? card.cards : [];
    const metaBits = [card.school, card.grade, card.majorDirection].filter(Boolean);
    return `<section class="darlink-profile-modal darlink-plaza-twin-modal" role="dialog" aria-modal="true" aria-label="${escapeHtml(card.name || "")}">
      <div class="darlink-profile-dialog">
        <button type="button" class="darlink-profile-close" data-action="close-plaza-twin-modal" data-darlink-local-control="true" aria-label="${copy("Close", "关闭", "關閉")}">${materialIconSvg("close")}</button>
        <div class="darlink-profile-head">
          <span>${copy("Campus digital twin", "校园分身名片", "校園分身名片")}</span>
          <h2>${escapeHtml(twinDisplayName(card.twinName || card.name || ""))}</h2>
          <p>${escapeHtml(metaBits.join(" · ") || card.body || "")}</p>
        </div>
        <div class="darlink-profile-card-rail">
          ${cards.map((item, index) => `<article class="darlink-profile-card">
            <span>${copy(`Signal ${index + 1}`, `画像卡 ${index + 1}`, `畫像卡 ${index + 1}`)}</span>
            <h3>${escapeHtml(item.title || "")}</h3>
            <p>${escapeHtml(item.body || "")}</p>
            <div>${(item.tags || []).slice(0, 4).map((tag) => `<em>${escapeHtml(tag)}</em>`).join("")}</div>
          </article>`).join("")}
        </div>
        <button type="button" class="darlink-refine-btn" data-action="icebreak-plaza-twin" data-darlink-local-control="true" style="margin-bottom:10px;background:#1772f6">
          ${copy("Let our twins talk first", "让分身先聊聊", "讓分身先聊聊")}
        </button>
        <button type="button" class="darlink-refine-btn" data-action="chat-plaza-twin" data-profile-id="${escapeHtml(card.profile_id || "")}" data-darlink-local-control="true">
          ${copy("Chat with this twin", "和 Ta 的分身聊天", "和 Ta 的分身聊天")}
          ${materialIconSvg("chat_bubble")}
        </button>
      </div>
    </section>`;
  }

  // ---- Twin icebreaker ("分身破冰"): two twins talk first, the humans get an opener ----
  function icebreakerCss() {
    return `
      .darlink-icebreak{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:16px;background:rgba(0,0,0,.28);
        -webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","PingFang SC","Microsoft YaHei",sans-serif}
      .darlink-icebreak-card{width:min(520px,100%);max-height:min(760px,92vh);overflow:auto;background:#fff;border-radius:24px;padding:20px 18px 16px;
        box-shadow:0 24px 60px rgba(0,0,0,.18);color:#1d1d1f}
      .darlink-icebreak-head{display:flex;align-items:flex-start;gap:12px}
      .darlink-icebreak-head h3{margin:0;font-size:19px;font-weight:700;letter-spacing:-.01em}
      .darlink-icebreak-head p{margin:4px 0 0;font-size:13px;color:#6e6e73;line-height:1.5}
      .darlink-icebreak-close{margin-left:auto;width:30px;height:30px;border:0;border-radius:999px;background:#f2f2f7;color:#6e6e73;font-size:17px;cursor:pointer}
      .darlink-icebreak-stances{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
      .darlink-icebreak-stances span{font-size:12px;font-weight:600;padding:4px 9px;border-radius:999px;background:#f2f2f7;color:#424245}
      .darlink-icebreak-stances span.me{background:rgba(23,114,246,.12);color:#0e5fd8}
      .darlink-icebreak-chat{display:flex;flex-direction:column;gap:8px;margin:16px 0 4px;min-height:120px}
      .darlink-icebreak-line{display:flex;flex-direction:column;max-width:82%;animation:darlinkIbIn .35s cubic-bezier(.25,.1,.25,1) both}
      .darlink-icebreak-line.them{align-self:flex-start}.darlink-icebreak-line.me{align-self:flex-end;align-items:flex-end}
      .darlink-icebreak-line small{font-size:11px;color:#8e8e93;margin:0 6px 2px}
      .darlink-icebreak-line div{padding:9px 13px;border-radius:18px;font-size:15px;line-height:1.45}
      .darlink-icebreak-line.them div{background:#f2f2f7;border-bottom-left-radius:6px}
      .darlink-icebreak-line.me div{background:#1772f6;color:#fff;border-bottom-right-radius:6px}
      .darlink-icebreak-typing{align-self:flex-start;display:inline-flex;gap:4px;padding:12px 14px;border-radius:18px;background:#f2f2f7}
      .darlink-icebreak-typing.me{align-self:flex-end;background:rgba(23,114,246,.14)}
      .darlink-icebreak-typing i{width:6px;height:6px;border-radius:50%;background:#8e8e93;animation:darlinkIbDot 1s infinite}
      .darlink-icebreak-typing i:nth-child(2){animation-delay:.15s}.darlink-icebreak-typing i:nth-child(3){animation-delay:.3s}
      .darlink-icebreak-result{margin-top:14px;padding:14px;border-radius:16px;background:#f5f5f7;animation:darlinkIbIn .4s ease both}
      .darlink-icebreak-result b{display:block;font-size:12px;color:#1772f6;margin-bottom:4px}
      .darlink-icebreak-result p{margin:0 0 10px;font-size:15px;line-height:1.5}
      .darlink-icebreak-actions{display:flex;flex-wrap:wrap;gap:8px}
      .darlink-icebreak-actions button{border:0;border-radius:999px;padding:9px 14px;font-size:14px;font-weight:600;cursor:pointer;background:#fff;color:#1d1d1f;box-shadow:0 0 0 .5px rgba(0,0,0,.1)}
      .darlink-icebreak-actions button.primary{background:#1772f6;color:#fff;box-shadow:none}
      @keyframes darlinkIbIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
      @keyframes darlinkIbDot{0%,80%,100%{opacity:.3}40%{opacity:1}}
      @media (prefers-reduced-motion: reduce){.darlink-icebreak-line,.darlink-icebreak-result{animation:none}}
    `;
  }

  async function openIcebreaker(profileId, card, api) {
    appendStyle(document, "icebreaker", icebreakerCss());
    document.querySelector(".darlink-icebreak")?.remove();
    const theirName = card?.twinName || card?.name || copy("them", "TA", "TA");
    const overlay = document.createElement("div");
    overlay.className = "darlink-icebreak";
    overlay.innerHTML = `
      <section class="darlink-icebreak-card" role="dialog" aria-modal="true">
        <header class="darlink-icebreak-head">
          <div>
            <h3>${copy("Twins break the ice", "分身破冰", "分身破冰")}</h3>
            <p class="darlink-icebreak-sub">${copy("Your twin and theirs are finding something to talk about…", `你的分身正在和 ${escapeHtml(theirName)} 的分身找话题…`, `你的分身正在和 ${escapeHtml(theirName)} 的分身找話題…`)}</p>
          </div>
          <button type="button" class="darlink-icebreak-close" aria-label="${copy("Close", "关闭", "關閉")}">&times;</button>
        </header>
        <div class="darlink-icebreak-stances"></div>
        <div class="darlink-icebreak-chat"><div class="darlink-icebreak-typing"><i></i><i></i><i></i></div></div>
      </section>`;
    document.body.appendChild(overlay);
    const close = () => overlay.remove();
    overlay.querySelector(".darlink-icebreak-close").addEventListener("click", close);
    overlay.addEventListener("click", (event) => { if (event.target === overlay) close(); });

    const chat = overlay.querySelector(".darlink-icebreak-chat");
    const sub = overlay.querySelector(".darlink-icebreak-sub");
    const token = authUserToken();
    if (!token) {
      chat.innerHTML = `<p>${copy("Log in first so your twin can join.", "登录后，你的分身才能出场。", "登入後，你的分身才能出場。")}</p>`;
      return;
    }
    const res = await postJSON("/api/icebreaker", { user_token: token, target_profile_id: profileId, lang: lang() });
    if (!res || !res.ok) {
      const msg = res && res.reason === "profile_not_ready"
        ? copy("Create your twin first.", "先完成你的分身，再来破冰。", "先完成你的分身，再來破冰。")
        : copy("The twins are shy right now. Try again in a moment.", "两个分身有点害羞，稍后再试试。", "兩個分身有點害羞，稍後再試試。");
      chat.innerHTML = `<p>${msg}</p>`;
      return;
    }
    if (res.topic) sub.textContent = `${copy("Topic", "话题", "話題")}：${res.topic.question}`;
    const stancesBox = overlay.querySelector(".darlink-icebreak-stances");
    if (res.stances && (res.stances.me || res.stances.them)) {
      stancesBox.innerHTML = `${res.stances.me ? `<span class="me">${copy("You", "你", "你")}：${escapeHtml(res.stances.me)}</span>` : ""}${res.stances.them ? `<span>${escapeHtml(res.names.them)}：${escapeHtml(res.stances.them)}</span>` : ""}`;
    }
    chat.innerHTML = "";
    const wait = (ms) => new Promise((r) => window.setTimeout(r, ms));
    for (const line of res.dialogue) {
      if (!document.body.contains(overlay)) return;
      const typing = document.createElement("div");
      typing.className = `darlink-icebreak-typing${line.from === "me" ? " me" : ""}`;
      typing.innerHTML = "<i></i><i></i><i></i>";
      chat.appendChild(typing);
      await wait(Math.min(1400, 450 + line.text.length * 18));
      typing.remove();
      chat.insertAdjacentHTML("beforeend", `
        <div class="darlink-icebreak-line ${line.from}">
          <small>${escapeHtml(line.from === "me" ? `${res.names.me} · ${copy("your twin", "你的分身", "你的分身")}` : `${res.names.them} · ${copy("their twin", "TA 的分身", "TA 的分身")}`)}</small>
          <div>${escapeHtml(line.text)}</div>
        </div>`);
      overlay.querySelector(".darlink-icebreak-card").scrollTop = 1e6;
    }
    const result = document.createElement("div");
    result.className = "darlink-icebreak-result";
    result.innerHTML = `
      ${res.chemistry ? `<b>${copy("Chemistry", "化学反应", "化學反應")}</b><p>${escapeHtml(res.chemistry)}</p>` : ""}
      ${res.opener ? `<b>${copy("Your opener", "你可以这样开场", "你可以這樣開場")}</b><p>${escapeHtml(res.opener)}</p>` : ""}
      <div class="darlink-icebreak-actions">
        ${res.opener ? `<button type="button" class="primary" data-act="copy">${copy("Copy opener", "复制开场白", "複製開場白")}</button>` : ""}
        <button type="button" data-act="chat">${copy("Keep chatting with their twin", "和 TA 的分身继续聊", "和 TA 的分身繼續聊")}</button>
      </div>`;
    overlay.querySelector(".darlink-icebreak-card").appendChild(result);
    overlay.querySelector(".darlink-icebreak-card").scrollTop = 1e6;
    result.querySelector('[data-act="copy"]')?.addEventListener("click", async (event) => {
      try {
        await navigator.clipboard.writeText(res.opener);
        event.currentTarget.textContent = copy("Copied", "已复制", "已複製");
      } catch (_error) { /* clipboard blocked */ }
    });
    result.querySelector('[data-act="chat"]').addEventListener("click", () => {
      storeChatContext("user_twin", profileId);
      close();
      document.querySelector(".darlink-plaza-twin-modal")?.remove();
      document.querySelector("iframe")?.contentDocument?.querySelector(".darlink-plaza-twin-modal")?.remove();
      api.navigate(api.page.matchChat, { immediate: true });
    });
  }

  async function openPlazaTwinModal(profileId, api, doc = document) {
    // render inside the page that was clicked (its styles live there), not in the outer shell
    const res = await getJSON(`/api/plaza/card/${encodeURIComponent(profileId)}`);
    if (!res.ok) return;
    const existing = doc.querySelector(".darlink-plaza-twin-modal");
    if (existing) existing.remove();
    if (doc !== document) appendStyle(doc, "plaza-twin-modal-fit", `.darlink-plaza-twin-modal .darlink-profile-dialog{max-height:88vh;overflow-y:auto}@media(max-width:640px){.darlink-plaza-twin-modal{padding:12px!important}.darlink-plaza-twin-modal .darlink-profile-dialog{width:100%!important;padding:22px 18px!important;border-radius:26px!important}.darlink-plaza-twin-modal .darlink-profile-head h2{font-size:26px!important}}`);
    doc.body.insertAdjacentHTML("beforeend", plazaTwinModalMarkup(res, api));
    const modal = doc.querySelector(".darlink-plaza-twin-modal");
    if (!modal) return;
    const close = () => modal.remove();
    modal.querySelector("[data-action='close-plaza-twin-modal']")?.addEventListener("click", close);
    modal.addEventListener("click", (event) => {
      if (event.target === modal) close();
    });
    modal.querySelector("[data-action='icebreak-plaza-twin']")?.addEventListener("click", () => openIcebreaker(profileId, res, api));
    modal.querySelector("[data-action='chat-plaza-twin']")?.addEventListener("click", () => {
      storeChatContext("user_twin", profileId);
      close();
      api.navigate(api.page.matchChat, { immediate: true });
    });
  }


  function step3QuestionDefs(path) {
    const cfg = onboardingCfg();
    if (path === "study") return cfg.step3StudyQuestions || [];
    if (path === "social") return cfg.step3SocialQuestions || [];
    if (path === "romance") return cfg.step3RomanceQuestions || [];
    return [];
  }

  function resolveStep3Path(answers = {}) {
    const fromProfileTarget = profilePathSessionTarget();
    if (fromProfileTarget && !pathProfileFilled(fromProfileTarget)) return fromProfileTarget;
    const fromAnswers = normalizePathKey(answers.intent || "");
    if (fromAnswers) return fromAnswers;
    const fromStore = normalizePathKey(read(STORAGE.intent, ""));
    if (fromStore) return fromStore;
    return normalizePathKey(read(STORAGE.questionnaire, {}).goal || "");
  }

  function step3HasGuidedFlow(path = "") {
    const key = path || resolveStep3Path();
    return step3QuestionDefs(key).length > 0;
  }

  function studyShowIfMatches(question, answers = {}) {
    if (!question?.showIf) return true;
    const value = String(answers[question.showIf.field] || "");
    if (question.showIf.match === "online") return /线上|線上|online/i.test(value);
    if (question.showIf.match === "offline") return /线下|線下|offline/i.test(value);
    return true;
  }

  const STEP3_QUESTION_LIMIT = 10;

  function visibleStep3Questions(path, answers = {}) {
    const defs = step3QuestionDefs(path);
    let visible = defs;
    if (path === "study") visible = defs.filter((q) => studyShowIfMatches(q, answers));
    return visible.slice(0, STEP3_QUESTION_LIMIT);
  }

  function step3CompletionMessage(path) {
    return copy(
      "All 10 questions are done — I have what I need to shape your digital human. Tap Generate my profile when you're ready.",
      "好～这一条路径的 10 个问题都聊完啦，小搭已经了解够多了。准备好就点右侧「生成我的画像」吧。",
      "好～這一條路徑的 10 個問題都聊完啦，小搭已經了解夠多了。準備好就點右側「生成我的畫像」吧。"
    );
  }

  function syncStep3Progress(state) {
    const path = resolveStep3Path(state.answers || {});
    if (!step3HasGuidedFlow(path)) return;
    const qs = visibleStep3Questions(path, state.answers || {});
    const answered = qs.filter((q) => state.answers?.[q.id]).length;
    state.index = Math.min(answered, qs.length);
    state.complete = answered >= qs.length;
  }

  function qOptions(question) {
    if (!question) return [];
    const key = question.optionsKey || question.id;
    const opts = onboardingCfg().options?.[key];
    if (!opts) return [];
    return opts[lang()] || opts.zhHans || opts.en || [];
  }

  function step3QuestionText(id, path) {
    const cfg = onboardingCfg();
    const textKey = path === "social" ? "socialQuestionText" : path === "romance" ? "romanceQuestionText" : "studyQuestionText";
    const fromPath = cfg[textKey]?.[lang()]?.[id];
    if (fromPath) return fromPath;
    return qText(id);
  }

  function questionLabel(question, path) {
    if (!question) return "";
    const p = path || resolveStep3Path();
    if (question.id.startsWith("study_") || question.id.startsWith("friend_") || question.id.startsWith("romance_")) {
      return step3QuestionText(question.id, p);
    }
    return qText(question.id);
  }

  function step3Opening(path) {
    if (path === "social") {
      return copy(
        "Let's talk about what kind of social buddy fits you and how you like to hang out.",
        "好～我们来聊聊你想找什么样的社交搭子，以及你习惯的相处方式。",
        "好～我們來聊聊你想找什麼樣的社交搭子，以及你習慣的相處方式。"
      );
    }
    if (path === "romance") {
      return copy(
        "Let's talk about what you're looking for in romance and how you like to connect.",
        "好～我们来聊聊你对恋爱的期待，以及你习惯的相处节奏。",
        "好～我們來聊聊你對戀愛的期待，以及你習慣的相處節奏。"
      );
    }
    return copy(
      "Let's talk about your study rhythm and what kind of learning partner fits you best.",
      "好～我们来聊聊你的学习节奏，以及什么样的学习搭子更适合你。",
      "好～我們來聊聊你的學習節奏，以及什麼樣的學習搭子更適合你。"
    );
  }

  function chatPhaseForRequest(phase, answers = {}) {
    const path = resolveStep3Path(answers);
    if (phase === 3 && path === "study") return "step3-study";
    if (phase === 3 && path === "social") return "step3-social";
    if (phase === 3 && path === "romance") return "step3-romance";
    return phase;
  }

  function persistStep3Answers(state) {
    write(STORAGE.chat3, {
      ...(read(STORAGE.chat3, {}) || {}),
      lang: lang(),
      answers: state.answers || {},
      complete: Boolean(state.complete),
      messages: state.messages || [],
    });
  }

  function questionPlan(phase, answers = {}) {
    const cfg = onboardingCfg();
    if (phase === 1 && Array.isArray(cfg.step1Fields) && cfg.step1Fields.length) {
      return cfg.step1Fields.map((field) => ({
        id: field.id,
        required: Boolean(field.required),
        optional: Boolean(field.optional),
        romanceOnly: Boolean(field.romanceOnly),
        summaryGate: Boolean(field.summaryGate),
      }));
    }
    if (phase === 2 && Array.isArray(cfg.step2Questions) && cfg.step2Questions.length) {
      return cfg.step2Questions.map((field) => ({ ...field }));
    }
    if (phase === 1) {
      return [
        { id: "nickname", required: true },
        { id: "school", required: true },
        { id: "goal", required: true },
        { id: "grade", required: true },
        { id: "majorDirection", required: true },
        { id: "selfWords", optional: true },
        { id: "chatStyle", optional: true },
        { id: "tabooTopics", optional: true },
        { id: "heightWeight", optional: true, romanceOnly: true },
      ];
    }
    if (phase === 2) {
      return [
        { id: "summaryConfirm", required: true, summaryGate: true },
        { id: "joke", optional: true },
        { id: "catchphrase", required: true },
        { id: "personality", optional: true },
        { id: "memory", required: true },
      ];
    }
    if (phase === 3) {
      const path = resolveStep3Path(answers);
      if (step3HasGuidedFlow(path)) return visibleStep3Questions(path, answers);
      return [{ id: "intent", required: true }];
    }
    return [{ id: "intent", required: true }];
  }

  function isSkip(text) {
    return /^(skip|pass|跳过|跳過|不填|先不|暫不|暂不)$/i.test(normalize(text));
  }

  function parseIntent(text) {
    return normalizePathKey(text);
  }


  function pathProfileHasCards(record) {
    return Boolean(record && Array.isArray(record.cards) && record.cards.length);
  }

  function pathProfileSignature(record) {
    if (!pathProfileHasCards(record)) return "";
    try {
      return JSON.stringify({ cards: record.cards, twinName: record.twinName || "" });
    } catch {
      return "";
    }
  }

  function clonePathProfilePayload(payload = {}) {
    const cards = Array.isArray(payload.cards)
      ? payload.cards.map((card) => ({ ...card, tags: [...(card.tags || [])] }))
      : [];
    return { ...payload, cards };
  }

  function inferPathFromCards(cards = []) {
    const text = JSON.stringify(cards || []);
    if (/社交|social|culinary|搭子|饭|飯|小聚|聚会|聚會/i.test(text)) return "social";
    if (/学习|學習|study|自习|自習|学术|學術/i.test(text)) return "study";
    if (/恋爱|戀愛|romance|恋|戀|约会|約會/i.test(text)) return "romance";
    return "";
  }

  function comparePathProfileEntries(a, b, store) {
    const inferred = inferPathFromCards(store[a.key]?.cards);
    if (inferred) {
      if (a.key === inferred && b.key !== inferred) return -1;
      if (b.key === inferred && a.key !== inferred) return 1;
    }
    if (a.stamp !== b.stamp) return a.stamp - b.stamp;
    return PRODUCT_PATH_ORDER.indexOf(a.key) - PRODUCT_PATH_ORDER.indexOf(b.key);
  }

  function tagUntaggedPathProfiles(store = {}) {
    const next = { ...store };
    const bySig = new Map();
    PRODUCT_PATH_ORDER.forEach((key) => {
      const record = next[key];
      if (!pathProfileHasCards(record) || record.source) return;
      const sig = pathProfileSignature(record);
      if (!sig) return;
      if (!bySig.has(sig)) bySig.set(sig, []);
      bySig.get(sig).push({
        key,
        stamp: Number(record.completedAt || record.updatedAt || 0),
      });
    });
    bySig.forEach((entries) => {
      if (entries.length <= 1) {
        if (entries[0] && !next[entries[0].key].source) next[entries[0].key].source = "generated";
        return;
      }
      entries.sort((a, b) => comparePathProfileEntries(a, b, next));
      entries.forEach((entry, index) => {
        next[entry.key].source = index === 0 ? "generated" : "legacy-migrated";
      });
    });
    return next;
  }

  function repairPathProfilesStore(store = {}) {
    const next = tagUntaggedPathProfiles(store);
    const bySig = new Map();
    PRODUCT_PATH_ORDER.forEach((key) => {
      const sig = pathProfileSignature(next[key]);
      if (!sig) return;
      if (!bySig.has(sig)) bySig.set(sig, []);
      bySig.get(sig).push({
        key,
        stamp: Number(next[key]?.completedAt || next[key]?.updatedAt || 0),
      });
    });
    bySig.forEach((entries) => {
      if (entries.length <= 1) return;
      const generated = entries.filter((entry) => next[entry.key]?.source === "generated");
      const pool = generated.length ? generated : entries;
      pool.sort((a, b) => comparePathProfileEntries(a, b, next));
      const keeper = pool[0];
      entries.forEach((entry) => {
        if (entry.key !== keeper.key) delete next[entry.key];
      });
    });
    return next;
  }

  function pathProfileFilled(pathKey, store = null) {
    const key = normalizePathKey(pathKey);
    if (!key) return false;
    const profiles = store || read(STORAGE.pathProfiles, {}) || {};
    return pathProfileHasCards(profiles[key]);
  }

  function profilePathSessionTarget() {
    return normalizePathKey(read(STORAGE.pathEditTarget, ""));
  }

  function isProfilePathStep3Session() {
    const target = profilePathSessionTarget();
    return Boolean(target && !pathProfileFilled(target));
  }

  function prepareProfilePathStep3State(path) {
    const key = normalizePathKey(path);
    if (!key) return;
    write(STORAGE.intent, key);
    write(STORAGE.pathEditTarget, key);
    const first = visibleStep3Questions(key, { intent: key })[0];
    const opening = step3HasGuidedFlow(key) && first
      ? `${step3Opening(key)} ${step3QuestionText(first.id, key)}`
      : initialMessage(3);
    write(STORAGE.chat3, {
      lang: lang(),
      index: 0,
      complete: false,
      messages: [{ from: "xiaoda", text: opening }],
      answers: { intent: key },
    });
  }

  const PRODUCT_PATH_ORDER = ["study", "social", "romance"];

  function pathLabel(key, field = "title") {
    const map = {
      study: {
        title: copy("Study Partner", "学习伙伴", "學習夥伴"),
        short: copy("Study", "学习", "學習"),
        icon: "school",
        desc: copy("For focused study, accountability, and intellectual resonance.", "用于专注学习、复盘陪伴和智性共振。", "用於專注學習、覆盤陪伴和智性共振。"),
        lockedHint: copy("Not filled yet. Complete this path to unlock your study-partner profile.", "尚未填写。完成该路径后可解锁学习伙伴画像。", "尚未填寫。完成該路徑後可解鎖學習夥伴畫像。"),
      },
      social: {
        title: copy("Social Companion", "社交搭子", "社交搭子"),
        short: copy("Social", "社交", "社交"),
        icon: "diversity_1",
        desc: copy("For meals, activities, and easy campus connection.", "用于约饭、活动和轻松的校园连接。", "用於約飯、活動和輕鬆的校園連接。"),
        lockedHint: copy("Not filled yet. Complete this path to unlock your social-companion profile.", "尚未填写。完成该路径后可解锁社交搭子画像。", "尚未填寫。完成該路徑後可解鎖社交搭子畫像。"),
      },
      romance: {
        title: copy("Romance Partner", "恋爱对象", "戀愛對象"),
        short: copy("Romance", "恋爱", "戀愛"),
        icon: "favorite",
        desc: copy("For sincere pacing, emotional resonance, and closer connection.", "用于真诚节奏、情绪共振和更近的连接。", "用於真誠節奏、情緒共振和更近的連接。"),
        lockedHint: copy("Not filled yet. Complete this path to unlock your romance-partner profile.", "尚未填写。完成该路径后可解锁恋爱对象画像。", "尚未填寫。完成該路徑後可解鎖戀愛對象畫像。"),
      },
    };
    return (map[key] || {})[field] || key;
  }

  function pathSyncStorageKey(pathKey) {
    const key = normalizePathKey(pathKey);
    if (key === "study") return "studySync";
    if (key === "romance") return "romanceSync";
    return "socialSync";
  }

  function questionnaireForPathAnalyze(pathKey, chat3Answers = {}) {
    const intent = normalizePathKey(pathKey);
    const raw = { ...(read(STORAGE.questionnaire, {}) || {}) };
    const base = { ...raw };
    delete base.studySync;
    delete base.socialSync;
    delete base.romanceSync;
    const syncKey = pathSyncStorageKey(intent);
    return {
      ...base,
      [syncKey]: { ...chat3Answers, intent },
    };
  }

  function persistQuestionnairePathSync(pathKey, chat3Answers = {}) {
    const intent = normalizePathKey(pathKey);
    const syncKey = pathSyncStorageKey(intent);
    const questionnaire = { ...(read(STORAGE.questionnaire, {}) || {}) };
    questionnaire[syncKey] = { ...chat3Answers, intent };
    write(STORAGE.questionnaire, questionnaire);
    return questionnaire;
  }

  function normalizePathKey(intent = "") {
    const value = normalize(intent).toLowerCase();
    if (!value) return "";
    if (/^study$|^social$|^romance$/.test(value)) return value;
    if (/study|学习|學習|学习伙伴|學習夥伴|academic|自习|自習/.test(value)) return "study";
    if (/romance|恋爱|戀愛|恋爱对象|戀愛對象|恋|戀|love|date|relationship/.test(value)) return "romance";
    if (/social|社交|社交搭子|culinary|food|饭|飯|朋友|搭子|玩/.test(value)) return "social";
    return parseIntent(intent) || "";
  }

  function readPathProfiles() {
    let store = read(STORAGE.pathProfiles, {}) || {};
    store = tagUntaggedPathProfiles(store);
    const repaired = repairPathProfilesStore(store);
    if (JSON.stringify(repaired) !== JSON.stringify(store)) {
      store = repaired;
      write(STORAGE.pathProfiles, store);
    }
    const hasAnyFilled = PRODUCT_PATH_ORDER.some((key) => pathProfileHasCards(store[key]));
    if (!hasAnyFilled) {
      const legacy = read(STORAGE.profile, null);
      const legacyIntent = normalizePathKey(legacy?.intent || legacy?.path || read(STORAGE.intent, "") || "");
      if (legacy && legacyIntent && pathProfileHasCards(legacy) && !pathProfileHasCards(store[legacyIntent])) {
        store[legacyIntent] = {
          ...clonePathProfilePayload(legacy),
          path: legacyIntent,
          intent: legacyIntent,
          source: legacy.source || "legacy-migrated",
          updatedAt: legacy.createdAt || legacy.updatedAt || Date.now(),
          completedAt: legacy.completedAt || legacy.updatedAt || legacy.createdAt || Date.now(),
        };
        write(STORAGE.pathProfiles, store);
      }
    }
    return store;
  }

  function savePathProfile(pathKey, payload = {}) {
    const key = normalizePathKey(pathKey);
    if (!key) return;
    const store = read(STORAGE.pathProfiles, {}) || {};
    const cloned = clonePathProfilePayload(payload);
    store[key] = {
      ...(store[key] || {}),
      ...cloned,
      path: key,
      intent: key,
      source: "generated",
      updatedAt: Date.now(),
      completedAt: Date.now(),
    };
    write(STORAGE.pathProfiles, store);
    const activeProfile = {
      ...store[key],
      intent: key,
      path: key,
    };
    write(STORAGE.profile, activeProfile);
    write(STORAGE.intent, key);
  }

  function buildAllPathProfilesPayload() {
    const store = readPathProfiles();
    const questionnaire = read(STORAGE.questionnaire, {}) || {};
    const out = {};
    PRODUCT_PATH_ORDER.forEach((key) => {
      const data = store[key];
      if (!pathProfileHasCards(data)) return;
      const syncKey = pathSyncStorageKey(key);
      out[key] = {
        cards: data.cards || [],
        twinName: data.twinName || "",
        twinTags: data.twinTags || [],
        step3_sync: questionnaire[syncKey] || {},
      };
    });
    return out;
  }

  async function ensureMultiPathPlazaPublished(publishedPaths = []) {
    const token = authUserToken();
    if (!token) return false;
    const allPathProfiles = buildAllPathProfilesPayload();
    const localPaths = Object.keys(allPathProfiles);
    if (!localPaths.length) return false;
    const serverPaths = Array.isArray(publishedPaths) ? publishedPaths.map((key) => normalizePathKey(key)).filter(Boolean) : [];
    const missing = localPaths.filter((key) => !serverPaths.includes(key));
    if (!missing.length && localPaths.length === serverPaths.length) return false;
    const intent = missing[0] || normalizePathKey(read(STORAGE.intent, "")) || localPaths[0];
    const active = allPathProfiles[intent] || allPathProfiles[localPaths[0]];
    if (!active?.cards?.length) return false;
    const res = await postJSON("/api/user/onboarding-complete", {
      user_token: token,
      lang: lang(),
      intent,
      questionnaire: read(STORAGE.questionnaire, {}),
      persona: read(STORAGE.persona, {}),
      cards: active.cards,
      twinName: active.twinName || "",
      twinTags: active.twinTags || [],
      all_path_profiles: allPathProfiles,
    });
    if (res?.ok) {
      await fetchPlazaFeed(true);
      return true;
    }
    return false;
  }

  function myTwinSidebarView() {
    const profiles = readPathProfiles();
    const filled = PRODUCT_PATH_ORDER.filter((key) => pathProfileHasCards(profiles[key]));
    const questionnaire = read(STORAGE.questionnaire, {}) || {};
    const fallback = read(STORAGE.profile, {}) || {};
    const twinName = twinDisplayName(
      questionnaire.nickname || filled.map((key) => profiles[key]?.twinName).find(Boolean) || fallback.twinName || buildDigitalHumanName(fallback.cards || [])
    );
    const tagPool = [];
    filled.forEach((key) => {
      const data = profiles[key] || {};
      const tags = (data.twinTags && data.twinTags.length ? data.twinTags : profileTagsFromCards(data.cards || []));
      tags.forEach((tag) => {
        if (tag && !tagPool.includes(tag)) tagPool.push(tag);
      });
      const short = pathLabel(key, "short");
      if (short && !tagPool.includes(short)) tagPool.push(short);
    });
    const pathSections = filled.map((key) => {
      const data = profiles[key] || {};
      const cards = Array.isArray(data.cards) ? data.cards : [];
      return {
        key,
        title: pathLabel(key, "title"),
        short: pathLabel(key, "short"),
        summary: cards[0]?.body || pathLabel(key, "desc"),
        cards: cards.slice(0, 3),
      };
    });
    if (!pathSections.length && pathProfileHasCards(fallback)) {
      pathSections.push({
        key: normalizePathKey(fallback.intent || fallback.path || "") || "social",
        title: pathLabel(normalizePathKey(fallback.intent || "") || "social", "title"),
        short: pathLabel(normalizePathKey(fallback.intent || "") || "social", "short"),
        summary: fallback.cards?.[0]?.body || "",
        cards: (fallback.cards || []).slice(0, 3),
      });
      (fallback.twinTags || profileTagsFromCards(fallback.cards || [])).forEach((tag) => {
        if (tag && !tagPool.includes(tag)) tagPool.push(tag);
      });
    }
    return {
      twinName,
      tags: tagPool.slice(0, 6),
      pathSections,
      hasPaths: pathSections.length > 0,
    };
  }

  function myTwinSidebarMarkup() {
    const view = myTwinSidebarView();
    const tags = view.tags.length ? view.tags : [copy("Ready to refine", "等待完善", "等待完善")];
    const sections = view.pathSections.length
      ? view.pathSections.map((section) => `<section class="darlink-my-path-block" data-path="${section.key}">
          <div class="darlink-my-path-head"><strong>${escapeHtml(section.title)}</strong><span>${escapeHtml(section.short)}</span></div>
          <p>${escapeHtml(section.summary || "")}</p>
          <div class="darlink-my-profile-cards">${section.cards.map((card) => `<article><strong>${escapeHtml(card.title || "")}</strong><em>${escapeHtml((card.tags || []).slice(0, 2).join(" · "))}</em></article>`).join("") || ""}</div>
        </section>`).join("")
      : `<p>${copy("Xiaoda will keep refining your voice, social boundaries, and matching signals as you chat.", "小搭会随着你的聊天继续完善你的表达方式、社交边界和匹配信号。", "小搭會隨著你的聊天繼續完善你的表達方式、社交邊界和匹配信號。")}</p>`;
    return { twinName: view.twinName, tagsMarkup: tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join(""), sectionsMarkup: sections };
  }

  function pathProfilesSorted() {
    const profiles = readPathProfiles();
    const filled = PRODUCT_PATH_ORDER.filter((key) => pathProfileHasCards(profiles[key]));
    const locked = PRODUCT_PATH_ORDER.filter((key) => !filled.includes(key));
    return [...filled, ...locked].map((key) => ({
      key,
      data: profiles[key] || null,
      filled: filled.includes(key),
    }));
  }

  function answerLabel(id) {
    const labels = {
      nickname: copy("nickname", "昵称", "暱稱"),
      school: copy("school", "学校", "學校"),
      goal: copy("goal", "目标", "目標"),
      grade: copy("grade", "年级", "年級"),
      majorDirection: copy("major", "专业方向", "專業方向"),
      selfWords: copy("self description", "自我描述", "自我描述"),
      chatStyle: copy("chat style", "聊天风格", "聊天風格"),
      interests: copy("interests", "兴趣", "興趣"),
      tabooTopics: copy("boundaries", "边界话题", "邊界話題"),
    };
    return labels[id] || id;
  }

  function warmPersonaTransition(nextQuestionId) {
    const prompts = {
      joke: copy(
        "Love that. Now I'm curious — send me a joke, meme, or one-liner that really sounds like your humor.",
        "好呀～接下来想抓一点你的幽默感：发我一个能代表你风格的梗、玩笑或一句话就行。",
        "好呀～接下來想抓一點你的幽默感：發我一個能代表你風格的梗、玩笑或一句話就行。"
      ),
      catchphrase: copy(
        "Nice. When you're relaxed, what's a phrase you catch yourself saying?",
        "收到。那你放松的时候，最常挂在嘴边的一句话是什么？",
        "收到。那你放鬆的時候，最常掛在嘴邊的一句話是什麼？"
      ),
      personality: copy(
        "Got it. What's your MBTI type? Skip if you don't know.",
        "收到～你的 MBTI 是什么？不知道也可以跳过。",
        "收到～你的 MBTI 是什麼？不知道也可以跳過。"
      ),
      memory: copy(
        "Thank you. Last one for this step — tell me about an experience that shaped how you make friends or trust people.",
        "谢谢分享。这一步最后一题：讲一个影响你交朋友或信任他人的经历吧。",
        "謝謝分享。這一步最後一題：講一個影響你交朋友或信任他人的經歷吧。"
      ),
    };
    return prompts[nextQuestionId] || qText(nextQuestionId);
  }

  function phaseOneSummaryFallback() {
    const answers = read(STORAGE.questionnaire, {});
    const nickname = answers.nickname || copy("you", "你", "你");
    const order = ["school", "goal", "grade", "majorDirection", "selfWords", "chatStyle", "interests", "tabooTopics"];
    const details = order
      .filter((id) => answers[id])
      .map((id) => `${answerLabel(id)}：${answers[id]}`)
      .slice(0, 7)
      .join("；");
    if (!details) {
      return copy(
        `Xiaoda: I am reading your first-step answers now. Tell me what feels most important for your digital human.`,
        "小搭：我正在读取你第一步的基础信息。你可以告诉我，最希望自己的分身保留哪种真实气质。",
        "小搭：我正在讀取你第一步的基礎資訊。你可以告訴我，最希望自己的分身保留哪種真實氣質。"
      );
    }
    return copy(
      `${nickname}, here's what I picked up from step one — ${details}. If anything feels off, tell me and we'll adjust together.`,
      `${nickname}，我先根据你填的信息整理了这些印象：${details.replace(/；/g, "，")}。如果有哪里不对，直接告诉我，我来改～`,
      `${nickname}，我先根據你填的資訊整理了這些印象：${details.replace(/；/g, "，")}。如果有哪裡不對，直接告訴我，我來改～`
    );
  }

  function initialMessage(phase) {
    const t = tr();
    if (phase === 1) return `${t.xiaoda}: ${qText("nickname")}`;
    if (phase === 2) return phaseOneSummaryFallback();
    const path = resolveStep3Path();
    if (phase === 3 && step3HasGuidedFlow(path)) {
      const first = visibleStep3Questions(path, {})[0];
      return first ? `${step3Opening(path)} ${step3QuestionText(first.id, path)}` : `${t.xiaoda}: ${t.chooseIntent}`;
    }
    return `${t.xiaoda}: ${t.chooseIntent}`;
  }

  function nicknameFromQuestionnaire() {
    const answers = read(STORAGE.questionnaire, {});
    return normalize(answers.nickname) || copy("Campus Friend", "校园同学", "校園同學");
  }

  function profileTagsFromCards(cards = []) {
    const tags = [];
    cards.forEach((card) => {
      (card.tags || []).forEach((tag) => {
        const value = normalize(tag);
        if (value && !tags.includes(value)) tags.push(value);
      });
      if (card.title && tags.length < 6) tags.push(normalize(card.title));
    });
    return tags.slice(0, 4);
  }

  function twinDisplayName(value) {
    const nickname = nicknameFromQuestionnaire();
    const text = normalize(value || "");
    if (!text) return nickname;
    const parts = text.split("·").map((part) => part.trim()).filter(Boolean);
    if (parts.length >= 2) return parts[parts.length - 1];
    return text.replace(/^ddl\s*驯兽师\s*/i, "").replace(/^ddl\s*馴獸師\s*/i, "").replace(/^ddl\s*tamer\s*/i, "").trim() || nickname;
  }

  function buildDigitalHumanName() {
    return nicknameFromQuestionnaire();
  }

  function normalizeStoredProfileTwinName() {
    const profile = read(STORAGE.profile, {});
    if (!profile || typeof profile !== "object") return;
    const cleaned = twinDisplayName(profile.twinName);
    if (profile.twinName && profile.twinName !== cleaned) {
      profile.twinName = cleaned;
      write(STORAGE.profile, profile);
    }
  }

  function enrichProfilePayload(provider, cards) {
    return {
      provider,
      cards,
      createdAt: Date.now(),
      nickname: nicknameFromQuestionnaire(),
      twinName: buildDigitalHumanName(cards),
      twinTags: profileTagsFromCards(cards),
    };
  }

  function seededRandom(seed) {
    let value = Number(seed || 1) % 2147483647;
    if (value <= 0) value += 2147483646;
    return () => {
      value = (value * 16807) % 2147483647;
      return (value - 1) / 2147483646;
    };
  }

  function seededShuffle(items, seed) {
    const random = seededRandom(seed);
    const copyItems = [...items];
    for (let index = copyItems.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(random() * (index + 1));
      [copyItems[index], copyItems[swapIndex]] = [copyItems[swapIndex], copyItems[index]];
    }
    return copyItems;
  }

  function aiErrorMessage(res = {}) {
    // never show backend or setup details to users; one friendly line, they can just resend
    if (res.reason === "auth_required") return copy("Please log in again.", "登录过期了，重新登录一下吧。", "登入過期了，重新登入一下吧。");
    return copy(
      "That one did not go through — the network is a bit slow. Send it again?",
      "刚才网络有点慢，这条没回上，再发一次试试～",
      "剛才網路有點慢，這條沒回上，再發一次試試～"
    );
  }

  function enhanceLogin(doc, api) {
    injectStyle(doc, sharedCss() + loginCss() + typographyPolishCss());
    doc.querySelector(".fixed.top-8.right-8.z-20")?.remove();
    if (!doc.getElementById("darlinkLoginLangSwitch")) {
      const langWrap = doc.createElement("div");
      langWrap.id = "darlinkLoginLangSwitch";
      langWrap.className = "darlink-login-lang-wrap";
      langWrap.innerHTML = langSwitchMarkup();
      doc.body.appendChild(langWrap);
      bindLangSwitch(langWrap);
    }
    const card = doc.querySelector("form")?.closest(".glass-layer-2");
    if (!card || card.dataset.enhanced) return;
    card.dataset.enhanced = "true";
    const t = tr();
    const zhihuReturn = takeZhihuLoginParams();
    const remembered = read(STORAGE.remembered, {});
    if (remembered && remembered.password) {
      // older builds stored the password in plain text; keep only the email
      delete remembered.password;
      write(STORAGE.remembered, remembered);
    }
    const auth = read(STORAGE.auth, null);
    if (!zhihuReturn.ticket && auth?.email && getUserProgress(auth.email) && hasCompletedOnboarding(auth.email)) {
      clearActiveUserSessionStorage();
      restoreOnboardingProgress(getUserProgress(auth.email));
      syncOnboardingProfileFromServer().finally(() => {
        api.navigate(api.page.home, { replace: true, immediate: true });
      });
      return;
    }

    const useTestAuth = testAuthEnabled();
    const initialEmail = remembered.email || "";
    const initialPassword = remembered.password || "";
    card.innerHTML = `
      <div class="absolute -top-24 -left-24 w-48 h-48 bg-white/40 rounded-full blur-3xl pointer-events-none"></div>
      <div class="text-center space-y-2 relative z-10">
        <h2 class="font-headline-lg text-headline-lg text-on-surface font-bold tracking-tight">${t.loginTitle}</h2>
        <p class="font-body-md text-body-md text-on-surface-variant font-medium">${t.loginBody}</p>
      </div>
      ${zhihuLoginMarkup()}
      <form id="darlinkAuthForm" class="darlink-auth-form relative z-10">
        <label class="darlink-auth-label">${t.email}</label>
        <input class="input-glass darlink-auth-input" name="email" placeholder="name@university.edu" required type="email" value="${initialEmail}">
        <div class="darlink-auth-row">
          <div>
            <label class="darlink-auth-label">${t.code}</label>
            <input class="input-glass darlink-auth-input" name="code" aria-label="${t.code}" autocomplete="one-time-code" maxlength="6" pattern="[0-9]*" placeholder="${DARLINK_TEST_AUTH_CODE}" inputmode="numeric" type="text" value="${useTestAuth ? DARLINK_TEST_AUTH_CODE : ""}">
          </div>
          <button class="darlink-secondary-btn" type="button" data-action="request-code">${t.sendCode}</button>
        </div>
        <label class="darlink-auth-label">${t.password}</label>
        <input class="input-glass darlink-auth-input" name="password" placeholder="******" required type="password" value="${initialPassword}">
        <label class="darlink-remember">
          <input type="checkbox" name="remember" ${remembered.email ? "checked" : ""}>
          <span>${t.remember}</span>
        </label>
        <div class="darlink-auth-status" role="status"></div>
        <button class="btn-gradient w-full rounded-full py-4 px-6 text-on-primary font-label-lg text-label-lg flex items-center justify-center gap-2 mt-2 shadow-lg shadow-primary-container/40" type="submit">
          ${t.submit}
          ${icon("arrow_forward")}
        </button>
      </form>
      <p class="text-center text-xs text-on-surface-variant/60 relative z-10">${useTestAuth ? testAuthCopy("notice") : t.emailHint}</p>
    `;
    localizeStatic(doc, "login");
    mountLoginPitch(doc, card);
    const form = card.querySelector("#darlinkAuthForm");
    const status = card.querySelector(".darlink-auth-status");
    const setStatus = (message, tone = "info") => {
      status.dataset.tone = tone;
      status.textContent = message;
    };
    form.code.addEventListener("input", () => {
      form.code.value = form.code.value.replace(/\D/g, "").slice(0, 6);
      if (status.dataset.tone === "error") setStatus("", "info");
    });
    form.email.addEventListener("input", () => {
      if (status.dataset.tone === "error") setStatus("", "info");
    });
    card.querySelector("[data-action='request-code']").addEventListener("click", async () => {
      const email = normalize(form.email.value);
      if (!email || !email.includes("@")) {
        setStatus(t.invalidEmail, "error");
        return;
      }
      if (useTestAuth) {
        form.code.value = DARLINK_TEST_AUTH_CODE;
        setStatus(testAuthCopy("code"), "success");
        return;
      }
      setStatus(t.sendingCode);
      const res = await postJSON("/api/auth/request-code", { email, lang: lang() });
      if (res.ok) {
        const devMessage = lang() === "en" ? `Demo site: the code is filled in for you (${res.dev_code})` : lang() === "zhHant" ? `演示環境：驗證碼已自動填好（${res.dev_code}）` : `演示环境：验证码已自动填好（${res.dev_code}）`;
        setStatus(res.dev_code ? devMessage : t.sentCode, "success");
        if (res.dev_code) form.code.value = res.dev_code;
      } else {
        setStatus(res.error || "Verification email failed.", "error");
      }
    });
    let submittingAuth = false;
    const handleLoginSubmit = async (event) => {
      event.preventDefault();
      if (submittingAuth) return;
      submittingAuth = true;
      const payload = {
        email: normalize(form.email.value),
        code: normalize(form.code.value),
        password: form.password.value,
        remember: form.remember.checked,
        lang: lang(),
      };
      if (!payload.email || !payload.email.includes("@")) {
        setStatus(t.invalidEmail, "error");
        submittingAuth = false;
        return;
      }
      if (!payload.password || payload.password.length < 6) {
        setStatus(lang() === "en" ? "Password must be at least 6 characters." : lang() === "zhHant" ? "密碼至少需要 6 位。" : "密码至少需要 6 位。", "error");
        submittingAuth = false;
        return;
      }
      if (useTestAuth) {
        if (payload.code !== DARLINK_TEST_AUTH_CODE) {
          setStatus(testAuthCopy("badCode"), "error");
          submittingAuth = false;
          return;
        }
        setStatus(t.loginChecking);
        const testRes = await postJSON("/api/auth/verify", payload);
        if (!testRes.ok) {
          setStatus(testRes.error || testAuthCopy("badCode"), "error");
          submittingAuth = false;
          return;
        }
        persistCurrentUserProgressBeforeSwitch(payload.email);
        write(STORAGE.auth, testRes.session);
        if (payload.remember) write(STORAGE.remembered, { email: payload.email });
        else localStorage.removeItem(STORAGE.remembered);
        let testDestination = prepareLoginForEmail(payload.email);
        if (testDestination === "home") await syncOnboardingProfileFromServer();
        else if ((await syncOnboardingProfileFromServer()) && hasCompletedOnboarding(payload.email)) testDestination = "home";  // finished on another device
        setStatus(loginSuccessCopy(testDestination), "success");
        window.setTimeout(() => api.navigate(testDestination === "home" ? api.page.home : api.page.onboard1, { replace: true }), 450);
        submittingAuth = false;
        return;
      }
      setStatus(t.loginChecking);
      const res = await postJSON("/api/auth/verify", payload);
      if (!res.ok) {
        const fallback = lang() === "en" ? "Verification failed. Please check the code and try again." : lang() === "zhHant" ? "驗證失敗，請檢查驗證碼後重試。" : "验证失败，请检查验证码后重试。";
        setStatus(res.error || fallback, "error");
        submittingAuth = false;
        return;
      }
      persistCurrentUserProgressBeforeSwitch(payload.email);
      write(STORAGE.auth, res.session);
      if (payload.remember) write(STORAGE.remembered, { email: payload.email });
      else localStorage.removeItem(STORAGE.remembered);
      let destination = prepareLoginForEmail(payload.email);
      if (destination === "home") await syncOnboardingProfileFromServer();
      else if ((await syncOnboardingProfileFromServer()) && hasCompletedOnboarding(payload.email)) destination = "home";  // finished on another device
      setStatus(loginSuccessCopy(destination), "success");
      window.setTimeout(() => api.navigate(destination === "home" ? api.page.home : api.page.onboard1, { replace: true }), 450);
      submittingAuth = false;
    };
    form.addEventListener("submit", handleLoginSubmit);
    form.querySelector("button[type='submit']").addEventListener("click", handleLoginSubmit);
    bindZhihuLogin(card, api, setStatus, zhihuReturn);
    bindGuestLogin(card, api, setStatus);
  }

  // Desktop: brand and a short pitch on the left, the sign-in card on the right.
  // Phones keep the single column (the pitch is hidden there by CSS).
  function mountLoginPitch(doc, card) {
    const main = card.closest("main");
    if (!main || main.querySelector(".darlink-login-pitch")) return;
    main.classList.add("darlink-login-main");
    doc.body.classList.add("darlink-login-body");
    const brand = main.querySelector("h1")?.parentElement;
    if (!brand || brand === main) return;
    brand.classList.add("darlink-login-brand");
    const points = [
      ["知", copy("Sign in with Zhihu", "知乎一键登录", "知乎一鍵登入"), copy("We read what you made public on Zhihu and draft your card in about 10 seconds.", "读取你公开的回答、收藏和关注，10 秒左右生成你的名片。", "讀取你公開的回答、收藏和關注，10 秒左右生成你的名片。")],
      ["AI", copy("Your twin talks first", "分身先替你聊", "分身先替你聊"), copy("Chat with other people's twins in the plaza; step in yourself when it clicks.", "在广场和别人的分身先聊，合拍了再本人上场。", "在廣場和別人的分身先聊，合拍了再本人上場。")],
      ["同", copy("Matched by Zhihu interests", "知乎同好匹配", "知乎同好匹配"), copy("Find study buddies and friends on your campus who care about the same questions.", "按知乎上的共同兴趣，找同校的学习搭子和朋友。", "按知乎上的共同興趣，找同校的學習搭子和朋友。")],
    ];
    const pitch = doc.createElement("div");
    pitch.className = "darlink-login-pitch";
    pitch.innerHTML = `
      <p class="darlink-login-tagline">${copy("Grow an AI twin that knows you, from your Zhihu.", "用你的知乎，养一个懂你的 AI 分身。", "用你的知乎，養一個懂你的 AI 分身。")}</p>
      <ul>${points.map(([mark, title, body]) => `<li><span>${mark}</span><div><b>${title}</b><small>${body}</small></div></li>`).join("")}</ul>`;
    brand.appendChild(pitch);
  }

  // 游客进入: one shared demo account for judges and showcases. The server hands out its
  // session (only when DARLINK_GUEST_LOGIN=1), so no password lives in the page.
  function bindGuestLogin(card, api, setStatus) {
    const button = card.querySelector("[data-action='guest-login']");
    if (!button) return;
    getJSON("/api/auth/guest").then((res) => {
      if (!res?.enabled) return;
      button.hidden = false;
      card.querySelector("[data-quick-login]")?.removeAttribute("hidden");
    });
    button.addEventListener("click", async () => {
      button.disabled = true;
      setStatus(copy("Opening the demo account…", "正在进入游客账号…", "正在進入遊客帳號…"));
      const res = await postJSON("/api/auth/guest", {});
      if (!res?.ok || !res.session?.email) {
        button.disabled = false;
        setStatus(copy("Guest entry is not available right now.", "游客入口暂时不可用，请用知乎或邮箱登录。", "遊客入口暫時不可用，請用知乎或郵箱登入。"), "error");
        return;
      }
      const session = res.session;
      persistCurrentUserProgressBeforeSwitch(session.email);
      write(STORAGE.auth, session);
      let destination = prepareLoginForEmail(session.email);
      if (destination === "home") await syncOnboardingProfileFromServer();
      else if ((await syncOnboardingProfileFromServer()) && hasCompletedOnboarding(session.email)) destination = "home";
      setStatus(loginSuccessCopy(destination), "success");
      window.setTimeout(() => api.navigate(destination === "home" ? api.page.home : api.page.onboard1, { replace: true }), 450);
    });
  }

  // ---- 用知乎账号登录 ----
  // The backend does the OAuth dance and the import, then sends the browser back here with a
  // one-time ticket (?zhihu_login=...) that we swap for a normal Darlink session.
  function appWindow() {
    try {
      if (window.parent && window.parent !== window && window.parent.location.href) return window.parent;
    } catch (_) {}
    return window;
  }

  function takeZhihuLoginParams() {
    const top = appWindow();
    const params = new URLSearchParams(top.location.search || "");
    const out = { ticket: params.get("zhihu_login") || "", error: params.get("zhihu_error") || "" };
    if (out.ticket || out.error) {
      params.delete("zhihu_login");
      params.delete("zhihu_error");
      const query = params.toString();
      try {
        top.history.replaceState(top.history.state, "", `${top.location.pathname}${query ? `?${query}` : ""}${top.location.hash}`);
      } catch (_) {}
    }
    return out;
  }

  function zhihuLoginMarkup() {
    return `
      <div class="darlink-quick-login relative z-10" data-quick-login hidden>
        <div class="darlink-zhihu-login" data-zhihu-login hidden>
          <button type="button" class="darlink-zhihu-btn" data-action="zhihu-login">
            <span class="darlink-zhihu-mark" aria-hidden="true">知</span>
            ${copy("Continue with Zhihu", "用知乎账号登录", "用知乎帳號登入")}
          </button>
          <p class="darlink-zhihu-note">${copy(
            "We read the answers, articles, pins, follows and saves you made public on Zhihu, so your twin needs fewer questions.",
            "授权后读取你在知乎公开的回答、文章、想法、关注和收藏，少填问卷，更快生成你的分身。",
            "授權後讀取你在知乎公開的回答、文章、想法、關注和收藏，少填問卷，更快生成你的分身。"
          )}</p>
        </div>
        <button type="button" class="darlink-guest-btn" data-action="guest-login" hidden>
          ${copy("Enter as guest", "游客进入", "遊客進入")}<small>${copy("Look around with a demo account", "用演示账号直接逛逛", "用演示帳號直接逛逛")}</small>
        </button>
        <div class="darlink-auth-or"><span>${copy("or use your university email", "或用学校邮箱", "或用學校郵箱")}</span></div>
      </div>`;
  }

  function zhihuErrorCopy(code) {
    if (code === "denied") return copy("Zhihu sign-in was cancelled.", "你取消了知乎授权。", "你取消了知乎授權。");
    if (code === "not_configured") return copy("Zhihu sign-in is not set up on this server yet.", "这个环境还没配置知乎登录。", "這個環境還沒配置知乎登入。");
    return copy("Zhihu sign-in failed. Please try again or use email.", "知乎登录没有成功，请再试一次，或用邮箱登录。", "知乎登入沒有成功，請再試一次，或用郵箱登入。");
  }

  function bindZhihuLogin(card, api, setStatus, zhihuReturn) {
    const box = card.querySelector("[data-zhihu-login]");
    const button = card.querySelector("[data-action='zhihu-login']");
    getJSON("/api/auth/zhihu/status").then((res) => {
      if (box && res?.enabled) {
        box.hidden = false;
        card.querySelector("[data-quick-login]")?.removeAttribute("hidden");
      }
    });
    button?.addEventListener("click", () => {
      const top = appWindow();
      const returnTo = `${top.location.origin}${top.location.pathname}${top.location.search}#${encodeURIComponent(api.page.login)}`;
      button.disabled = true;
      setStatus(copy("Opening Zhihu…", "正在打开知乎授权页…", "正在打開知乎授權頁…"));
      top.location.href = resolveApiUrl(`/api/auth/zhihu/start?return_to=${encodeURIComponent(returnTo)}`);
    });
    if (zhihuReturn.error) setStatus(zhihuErrorCopy(zhihuReturn.error), "error");
    if (zhihuReturn.ticket) completeZhihuLogin(api, setStatus, zhihuReturn.ticket, button);
  }

  async function completeZhihuLogin(api, setStatus, ticket, button) {
    if (button) button.disabled = true;
    setStatus(copy("Signed in with Zhihu. Reading your public posts…", "知乎授权成功，正在读取你的公开内容…", "知乎授權成功，正在讀取你的公開內容…"));
    const res = await postJSON("/api/auth/zhihu/ticket", { ticket });
    if (!res.ok || !res.session?.email) {
      if (button) button.disabled = false;
      setStatus(copy("That Zhihu sign-in expired. Please tap the button again.", "这次知乎登录已过期，请再点一次「用知乎账号登录」。", "這次知乎登入已過期，請再點一次「用知乎帳號登入」。"), "error");
      return;
    }
    const session = res.session;
    persistCurrentUserProgressBeforeSwitch(session.email);
    write(STORAGE.auth, session);
    let destination = prepareLoginForEmail(session.email);
    if (destination === "home") await syncOnboardingProfileFromServer();
    else if ((await syncOnboardingProfileFromServer()) && hasCompletedOnboarding(session.email)) destination = "home";
    const prof = await getJSON(`/api/user/zhihu-profile?user_token=${encodeURIComponent(session.token)}`);
    if (prof?.ok && prof.linked) {
      write(STORAGE.zhihu, { digest: prof.digest || {}, rich: Boolean(prof.rich) });
      const zhihuAvatar = zhihuAvatarSrc(prof.digest?.avatar);
      if (zhihuAvatar && !userUploadedAvatarSrc()) {
        write(STORAGE.avatarDraft, { name: "zhihu", src: zhihuAvatar, fromZhihu: true, updatedAt: Date.now() });
        syncAvatarToServer(zhihuAvatar);
      }
      if (destination !== "home") {
        const questionnaire = { ...(read(STORAGE.questionnaire, {}) || {}) };
        Object.entries(prof.prefill || {}).forEach(([key, value]) => {
          if (value && !questionnaire[key]) questionnaire[key] = value;
        });
        questionnaire.email = session.email;
        write(STORAGE.questionnaire, questionnaire);
      }
    }
    const name = session.zhihu_name || "";
    setStatus(destination === "home"
      ? copy(`Welcome back${name ? `, ${name}` : ""}.`, `欢迎回来${name ? `，${name}` : ""}，正在进入首页。`, `歡迎回來${name ? `，${name}` : ""}，正在進入首頁。`)
      : prof?.rich
        ? copy("Got your Zhihu. Three basics and your card is ready.", "已读取你的知乎，补三项基本信息就能生成名片。", "已讀取你的知乎，補三項基本資訊就能生成名片。")
        : copy("Got your Zhihu profile. A few quick questions next.", "已读取你的知乎，接下来只需补几个问题。", "已讀取你的知乎，接下來只需補幾個問題。"), "success");
    window.setTimeout(() => api.navigate(destination === "home" ? api.page.home : api.page.onboard1, { replace: true }), 600);
  }

  function zhihuImportBanner() {
    const data = read(STORAGE.zhihu, null);
    const digest = data?.digest;
    if (!digest) return "";
    const c = digest.counts || {};
    const name = escapeHtml(digest.nickname || "");
    const stats = [
      c.answers ? copy(`${c.answers} answers`, `${c.answers} 个回答`, `${c.answers} 個回答`) : "",
      c.articles ? copy(`${c.articles} articles`, `${c.articles} 篇文章`, `${c.articles} 篇文章`) : "",
      c.pins ? copy(`${c.pins} pins`, `${c.pins} 条想法`, `${c.pins} 條想法`) : "",
      c.followees ? copy(`follows ${c.followees}`, `关注 ${c.followees} 人`, `關注 ${c.followees} 人`) : "",
      c.collections ? copy(`${c.collections} saves`, `${c.collections} 条收藏`, `${c.collections} 條收藏`) : "",
    ].filter(Boolean).join(" · ");
    const topics = (digest.topics || []).slice(0, 5).map((x) => `<em>${escapeHtml(x)}</em>`).join("");
    const body = data.rich
      ? copy("There is enough on your Zhihu to draft your profile card. Fill in the three basics below; if the card feels off, you can answer a few questions later to refine it.", "你的知乎内容够多，填好下面三项就能直接生成名片。觉得不够准，之后可以再回答几个问题完善。", "你的知乎內容夠多，填好下面三項就能直接生成名片。覺得不夠準，之後可以再回答幾個問題完善。")
      : copy("Your Zhihu has little public content, so please fill in the questions below.", "你的知乎公开内容不多，下面的问题还需要你自己填一下。", "你的知乎公開內容不多，下面的問題還需要你自己填一下。");
    return `
      <div class="darlink-zhihu-import">
        <div class="darlink-zhihu-import-head">
          ${digest.avatar ? `<img src="${escapeHtml(digest.avatar)}" alt="" referrerpolicy="no-referrer">` : `<span class="darlink-zhihu-mark">知</span>`}
          <div><b>${copy("Read from your Zhihu", "已读取你的知乎", "已讀取你的知乎")}${name ? ` · ${name}` : ""}</b><small>${escapeHtml(stats || digest.headline || "")}</small></div>
        </div>
        ${topics ? `<div class="darlink-zhihu-import-topics">${topics}</div>` : ""}
        <p>${body}</p>
      </div>`;
  }

  function chatStateKey(phase) {
    return phase === 1 ? STORAGE.chat1 : phase === 2 ? STORAGE.chat2 : STORAGE.chat3;
  }

  function chatTitle(phase) {
    const t = tr();
    if (phase === 1) return { step: t.step1, h: t.step1.replace(/^.*·\s*/, ""), caption: t.formCaption || copy("Fill in your basics once.", "一次性填写基础信息。", "一次性填寫基礎資訊。") };
    if (phase === 2) return { step: t.step2, h: t.step2.replace(/^.*·\s*/, ""), caption: lang() === "en" ? "Your phrasing, humor, boundaries, and comfort style shape your digital human." : lang() === "zhHant" ? "你的語氣、幽默、邊界與安慰方式會塑造專屬分身。" : "你的语气、幽默、边界与安慰方式会塑造专属分身。" };
    const path = resolveStep3Path();
    if (path === "study") {
      return {
        step: t.step3,
        h: copy("Study partner matching", "学习搭子匹配", "學習搭子匹配"),
        caption: copy(
          "Xiaoda will walk through your study rhythm and partner preferences — step by step.",
          "小搭会一步一步了解你的学习节奏和搭子偏好。",
          "小搭會一步一步了解你的學習節奏和搭子偏好。"
        ),
      };
    }
    if (path === "social") {
      return {
        step: t.step3,
        h: copy("Social buddy matching", "社交搭子匹配", "社交搭子匹配"),
        caption: copy(
          "Xiaoda will walk through your social style and buddy preferences — step by step.",
          "小搭会一步一步了解你的社交习惯和搭子偏好。",
          "小搭會一步一步了解你的社交習慣和搭子偏好。"
        ),
      };
    }
    if (path === "romance") {
      return {
        step: t.step3,
        h: copy("Romance partner matching", "恋爱对象匹配", "戀愛對象匹配"),
        caption: copy(
          "Xiaoda will walk through your romance expectations and relationship style — step by step.",
          "小搭会一步一步了解你的恋爱期待和相处方式。",
          "小搭會一步一步了解你的戀愛期待和相處方式。"
        ),
      };
    }
    return { step: t.step3, h: t.step3.replace(/^.*·\s*/, ""), caption: t.chooseIntent };
  }

  function isRomanceGoal(value) {
    return /恋爱|戀愛|romance|love partner|dating|relationship/i.test(String(value || ""));
  }

  function step1GoalOptions() {
    return [
      copy("Study partner", "学习伙伴", "學習夥伴"),
      copy("Social companion", "社交搭子", "社交搭子"),
      copy("Romance partner", "恋爱对象", "戀愛對象"),
    ];
  }

  function step1ChatStyleOptions() {
    return [
      copy("Light and casual", "轻松简短", "輕鬆簡短"),
      copy("Deep and thoughtful", "深度长聊", "深度長聊"),
      copy("Playful and witty", "幽默玩梗", "幽默玩梗"),
      copy("Warm and gentle", "温暖细腻", "溫暖細膩"),
      copy("Direct and efficient", "直接高效", "直接高效"),
    ];
  }

  function step1TabooOptions() {
    return [
      copy("Family / parents", "家庭/父母", "家庭/父母"),
      copy("Relationship history", "感情史", "感情史"),
      copy("Grades / GPA", "成绩/GPA", "成績/GPA"),
      copy("Money / salary", "薪资/钱", "薪資/錢"),
      copy("Politics", "政治", "政治"),
      copy("Religion", "宗教", "宗教"),
      copy("No strong taboos", "没有特别忌讳", "沒有特別忌諱"),
    ];
  }

  function summaryOkLabel() {
    const labels = onboardingCfg().summaryOk;
    if (labels) return labels[lang()] || labels.zhHans || labels.en || "没问题～";
    return copy("No problem~", "没问题～", "沒問題～");
  }

  function splitMultiAnswer(value) {
    return String(value || "").split(/[、,;/|]/).map((part) => part.trim()).filter(Boolean);
  }

  function resolveStep1Field(field) {
    const options = field.optionsKey ? onboardingOptions(field.optionsKey) : field.options;
    return {
      ...field,
      required: Boolean(field.required),
      optional: Boolean(field.optional),
      options: options || field.options || [],
    };
  }

  const ZHIHU_FAST_FIELDS = ["nickname", "school", "goal"];

  function step1FormFields() {
    const cfgFields = onboardingCfg().step1Fields;
    if (Array.isArray(cfgFields) && cfgFields.length) {
      return cfgFields.map(resolveStep1Field);
    }
    return [
      { id: "nickname", type: "text", required: true },
      { id: "school", type: "text", required: true },
      { id: "goal", type: "choice", required: true, options: step1GoalOptions() },
      { id: "grade", type: "text", required: true },
      { id: "majorDirection", type: "text", required: true },
      { id: "selfWords", type: "text", optional: true },
      { id: "chatStyle", type: "choice", optional: true, options: step1ChatStyleOptions() },
      { id: "tabooTopics", type: "multi", optional: true, options: step1TabooOptions() },
      { id: "heightWeight", type: "text", optional: true, romanceOnly: true },
    ];
  }

  function renderStep1Field(field, value = "") {
    const label = qText(field.id);
    const optional = field.optional ? `<em class="darlink-form-optional">${copy("Optional", "选填", "選填")}</em>` : "";
    const multiHint = field.type === "multi" ? `<em class="darlink-form-optional">${copy("(multi-select)", "（可多选）", "（可多選）")}</em>` : "";
    const safe = escapeHtml(value || "");
    const selected = new Set(splitMultiAnswer(value));
    if (field.type === "choice" || field.type === "multi") {
      const inputType = field.type === "multi" ? "checkbox" : "radio";
      return `<label class="darlink-form-field" data-field="${field.id}"${field.romanceOnly ? ' data-romance-only="true"' : ""}>
        <span class="darlink-form-label">${escapeHtml(label)} ${optional}${multiHint}</span>
        <div class="darlink-form-choices">${field.options.map((option) => {
          const checked = (field.type === "multi" ? selected.has(option) : value === option) ? " checked" : "";
          return `<label class="darlink-form-choice"><input type="${inputType}" name="${field.id}" value="${escapeHtml(option)}"${checked}><span>${escapeHtml(option)}</span></label>`;
        }).join("")}</div>
      </label>`;
    }
    return `<label class="darlink-form-field" data-field="${field.id}"${field.romanceOnly ? ' data-romance-only="true"' : ""}>
      <span class="darlink-form-label">${escapeHtml(label)} ${optional}</span>
      <input class="darlink-form-input" name="${field.id}" type="text" value="${safe}" placeholder="${escapeHtml(label)}">
    </label>`;
  }

  function schoolFromEmail(email) {
    const domain = String(email || "").split("@")[1]?.toLowerCase() || "";
    const map = [
      ["pku.edu.cn", "北京大学"], ["tsinghua.edu.cn", "清华大学"], ["ruc.edu.cn", "中国人民大学"], ["bnu.edu.cn", "北京师范大学"],
      ["buaa.edu.cn", "北京航空航天大学"], ["bit.edu.cn", "北京理工大学"], ["fudan.edu.cn", "复旦大学"], ["sjtu.edu.cn", "上海交通大学"],
      ["tongji.edu.cn", "同济大学"], ["ecnu.edu.cn", "华东师范大学"], ["zju.edu.cn", "浙江大学"], ["nju.edu.cn", "南京大学"],
      ["ustc.edu.cn", "中国科学技术大学"], ["whu.edu.cn", "武汉大学"], ["hust.edu.cn", "华中科技大学"], ["sysu.edu.cn", "中山大学"],
      ["xjtu.edu.cn", "西安交通大学"], ["hit.edu.cn", "哈尔滨工业大学"], ["nankai.edu.cn", "南开大学"], ["tju.edu.cn", "天津大学"],
      ["scu.edu.cn", "四川大学"], ["sdu.edu.cn", "山东大学"], ["xmu.edu.cn", "厦门大学"], ["seu.edu.cn", "东南大学"],
      ["hku.hk", "香港大学"], ["cuhk.edu.hk", "香港中文大学"], ["ust.hk", "香港科技大学"], ["polyu.edu.hk", "香港理工大学"],
      ["connect.polyu.hk", "香港理工大学"], ["cityu.edu.hk", "香港城市大学"], ["hkbu.edu.hk", "香港浸会大学"], ["ln.edu.hk", "岭南大学"],
    ];
    const hit = map.find(([suffix]) => domain === suffix || domain.endsWith(`.${suffix}`));
    return hit ? hit[1] : "";
  }

  function enhanceStep1Questionnaire(doc, api) {
    injectStyle(doc, sharedCss() + onboardingCss() + step1QuestionnaireCss() + zhihuImportCss());
    const t = tr();
    const saved = read(STORAGE.questionnaire, {}) || {};
    const authEmail = currentUserEmail();
    if (authEmail && !saved.email) saved.email = authEmail;
    if (!saved.school) saved.school = schoolFromEmail(authEmail);
    // enough Zhihu content: ask only what Zhihu cannot tell us, then draft the card right away
    const zhihuFast = Boolean(read(STORAGE.zhihu, null)?.rich);
    let fullQuestions = false;
    const fields = step1FormFields().map((field) => (zhihuFast && !ZHIHU_FAST_FIELDS.includes(field.id) ? { ...field, required: false, optional: true } : field));
    doc.body.className = "darlink-onboarding-body darlink-step1-form-body";
    doc.body.innerHTML = `
      ${onboardingBackdrop()}
      <div id="darlinkOnboardingLangSwitch" class="darlink-onboarding-lang-wrap">${langSwitchMarkup()}</div>
      <main class="darlink-onboarding-shell">
        ${progressHeader(t.step1, 1)}
        <section class="darlink-onboarding-stage">
          ${xiaodaPanel(t.xiaoda, t.formCaption || copy("Fill in your basics once.", "一次性填写基础信息。", "一次性填寫基礎資訊。"))}
          <section class="darlink-form-panel">
            <div class="darlink-panel-title">
              <span>${t.panelFoundation}</span>
              <h1>${t.panelFoundation}</h1>
              <p>${t.formCaption || copy("Fill in your basics once.", "一次性填写基础信息。", "一次性填寫基礎資訊。")}</p>
            </div>
            ${zhihuImportBanner()}
            <form id="darlinkStep1Form" class="darlink-step1-form" novalidate>
              <div class="darlink-step1-fields" id="darlinkStep1Fields">
                ${zhihuFast
                  ? `${fields.filter((f) => ZHIHU_FAST_FIELDS.includes(f.id)).map((field) => renderStep1Field(field, saved[field.id] || "")).join("")}
                    <details class="darlink-zhihu-more"><summary>${copy("More about you (optional)", "更多信息（选填）", "更多資訊（選填）")}</summary>
                      ${fields.filter((f) => !ZHIHU_FAST_FIELDS.includes(f.id)).map((field) => renderStep1Field(field, saved[field.id] || "")).join("")}
                    </details>`
                  : fields.map((field) => renderStep1Field(field, saved[field.id] || "")).join("")}
              </div>
              <div class="darlink-form-status" role="status"></div>
              <div class="darlink-chat-actions">
                <div class="darlink-chat-action-left">
                  <button type="button" class="darlink-secondary-btn" data-action="previous">${icon("arrow_back")} ${t.previous}</button>
                  ${zhihuFast ? `<button type="button" class="darlink-secondary-btn" data-action="full-questions">${copy("Answer the full questions", "我想一步步回答", "我想一步步回答")}</button>` : ""}
                </div>
                <button type="submit" class="darlink-primary-btn">${zhihuFast ? copy("Create my card", "直接生成我的名片", "直接生成我的名片") : t.next1} ${icon("arrow_forward")}</button>
              </div>
            </form>
          </section>
        </section>
      </main>
    `;
    bindLangSwitch(doc.getElementById("darlinkOnboardingLangSwitch"));
    const form = doc.querySelector("#darlinkStep1Form");
    const status = doc.querySelector(".darlink-form-status");
    const syncRomanceFields = () => {
      const goal = form.querySelector('input[name="goal"]:checked')?.value || "";
      form.querySelectorAll("[data-romance-only]").forEach((node) => {
        node.hidden = !isRomanceGoal(goal);
      });
    };
    form.addEventListener("change", (event) => {
      if (event.target.name === "goal") syncRomanceFields();
    });
    const saveStep1Draft = () => {
      const draft = { ...(read(STORAGE.questionnaire, {}) || {}) };
      step1FormFields().forEach((field) => {
        if (field.type === "choice") {
          const picked = form.querySelector(`input[name="${field.id}"]:checked`);
          if (picked) draft[field.id] = picked.value;
        } else if (field.type === "multi") {
          draft[field.id] = Array.from(form.querySelectorAll(`input[name="${field.id}"]:checked`)).map((node) => node.value).join("、");
        } else if (form.elements[field.id] && "value" in form.elements[field.id]) {
          draft[field.id] = form.elements[field.id].value || "";
        }
      });
      write(STORAGE.questionnaire, draft);
    };
    form.addEventListener("input", saveStep1Draft);
    form.addEventListener("change", saveStep1Draft);
    syncRomanceFields();
    doc.querySelector("[data-action='previous']")?.addEventListener("click", () => api.navigate(api.page.login, { immediate: true, fromBack: true }));
    doc.querySelector("[data-action='full-questions']")?.addEventListener("click", () => {
      fullQuestions = true;
      form.requestSubmit();
    });
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const askEverything = fullQuestions;
      fullQuestions = false;
      const answers = {};
      let missing = "";
      fields.forEach((field) => {
        if (field.romanceOnly) {
          const goal = form.querySelector('input[name="goal"]:checked')?.value || "";
          if (!isRomanceGoal(goal)) return;
        }
        if (field.type === "choice") {
          answers[field.id] = form.querySelector(`input[name="${field.id}"]:checked`)?.value || "";
        } else if (field.type === "multi") {
          answers[field.id] = Array.from(form.querySelectorAll(`input[name="${field.id}"]:checked`)).map((node) => node.value).join("、");
        } else {
          answers[field.id] = form.elements[field.id]?.value || "";
        }
        const normalized = normalizeQuestionnaireAnswer(field.id, answers[field.id]);
        answers[field.id] = normalized;
        if (field.required && !normalized) missing = qText(field.id);
      });
      if (missing) {
        status.textContent = copy(`Please complete: ${missing}`, `请填写：${missing}`, `請填寫：${missing}`);
        status.dataset.tone = "error";
        return;
      }
      status.textContent = copy("Saving...", "正在保存...", "正在保存...");
      status.dataset.tone = "info";
      if (authEmail) answers.email = authEmail;
      await saveProfileQuestionnaire(doc, answers);
      write(STORAGE.chat1, { lang: lang(), complete: true, answers, messages: [] });
      if (zhihuFast && !askEverything) {
        const intent = normalizePathKey(answers.goal);
        write(STORAGE.intent, intent);
        await generateProfile(doc, api, status, form.querySelector("button[type='submit']"), { fromZhihu: true });
        return;
      }
      status.textContent = copy("Saved. Continuing...", "已保存，正在进入下一步...", "已保存，正在進入下一步...");
      status.dataset.tone = "success";
      window.setTimeout(() => api.navigate(api.page.onboard2), 320);
    });
  }

  function enhanceChatOnboarding(doc, api, phase) {
    // "完善名片": a card drafted from Zhihu, now refined with the step 2 and 3 questions
    const refinePath = phase === 3 ? normalizePathKey(read(STORAGE.zhihuRefine, "")) : "";
    const profilePathSession = phase === 3 && (Boolean(refinePath) || isProfilePathStep3Session());
    if (phase === 3 && read(STORAGE.profile) && !profilePathSession) {
      api.navigate(api.page.home, { replace: true, immediate: true });
      return;
    }
    if (refinePath) {
      const chat3 = read(STORAGE.chat3, null);
      if (!chat3 || normalizePathKey(chat3.answers?.intent) !== refinePath) prepareProfilePathStep3State(refinePath);
      else write(STORAGE.pathEditTarget, refinePath);
    } else if (profilePathSession) {
      prepareProfilePathStep3State(profilePathSessionTarget());
    }
    injectStyle(doc, sharedCss() + onboardingCss());
    const t = tr();
    const title = chatTitle(phase);
    let questions = [];
    const refreshQuestions = () => { questions = questionPlan(phase, state.answers || {}); };
    const saved = read(chatStateKey(phase), null);
    const hasStaleAiConfigError = (saved?.messages || []).some((message) => /未配置小搭聊天大模型 API Key|ARK_API_KEY|DOUBAO_API_KEY|DEEPSEEK_API_KEY|OPENAI_API_KEY/i.test(message.text || ""));
    const hydrateChatState = (raw) => {
      if (!raw) return null;
      const messages = (raw.messages || []).filter((message) => message.from !== "xiaoda thinking");
      return { ...raw, messages, sending: false };
    };
    const hydrated = hydrateChatState(saved && !hasStaleAiConfigError ? saved : null);
    let state;
    if (phase === 2 && !hydrated) {
      state = {
        lang: lang(),
        index: 0,
        complete: false,
        messages: [{ from: "xiaoda thinking", text: `${t.thinking}<span></span><span></span><span></span>` }],
        answers: {},
        summaryReady: false,
      };
    } else {
      state = hydrated || { lang: lang(), index: 0, complete: false, messages: [{ from: "xiaoda", text: initialMessage(phase) }], answers: {} };
    }
    if (hydrated && hydrated.lang !== lang()) { state = migrateChatStateForLang(state, phase); write(chatStateKey(phase), state); }
    refreshQuestions();
    if (phase === 3 && step3HasGuidedFlow(resolveStep3Path(state.answers))) {
      const path = resolveStep3Path(state.answers);
      write(STORAGE.intent, path);
      if (!state.answers.intent) state.answers.intent = path;
      refreshQuestions();
      syncStep3Progress(state);
    }
    if (phase === 2 && hydrated) {
      state.summaryReady = Boolean((state.messages || []).some((message) => message.from === "xiaoda" && !/准确吗|準確嗎|accurate/i.test(message.text || "")));
      state.summaryLoading = false;
      const firstMessage = state.messages?.[0]?.text || "";
      if (/准确吗|準確嗎|accurate/i.test(firstMessage)) {
        state.messages[0] = { from: "xiaoda thinking", text: `${t.thinking}<span></span><span></span><span></span>` };
        state.summaryReady = false;
      }
    }
    doc.body.className = "darlink-onboarding-body";
    doc.body.innerHTML = `
      ${onboardingBackdrop()}
      <div id="darlinkOnboardingLangSwitch" class="darlink-onboarding-lang-wrap">${langSwitchMarkup()}</div>
      <main class="darlink-onboarding-shell">
        ${progressHeader(title.step, phase)}
        <section class="darlink-onboarding-stage">
          ${xiaodaPanel(t.xiaoda, title.caption)}
          <section class="darlink-chat-panel">
            <div class="darlink-panel-title">
              <span>${phase === 1 ? t.panelFoundation : phase === 2 ? t.panelPersona : t.panelPath}</span>
              <h1>${title.h}</h1>
              <p>${title.caption}</p>
            </div>
            <div class="darlink-chat-window" id="darlinkChatMessages"></div>
            <div class="darlink-quick-replies" id="darlinkQuickReplies"></div>
            <div class="darlink-chat-input-row">
              <button type="button" class="darlink-icon-btn" data-action="voice" data-darlink-local-control="true" aria-label="${t.voiceLabel}">${interactionIcon("voice")}</button>
              <textarea id="darlinkChatInput" class="darlink-textarea" rows="2" placeholder="${t.input}"></textarea>
              <button type="button" class="darlink-icon-btn primary" data-action="send" data-darlink-local-control="true" aria-label="${t.send}">${interactionIcon("send")}</button>
            </div>
            <div class="darlink-chat-actions">
              <div class="darlink-chat-action-left">
                <button type="button" class="darlink-secondary-btn" data-action="previous" ${(phase === 1 && state.index === 0) ? "disabled" : ""}>${icon("arrow_back")} ${t.previous}</button>
                <button type="button" class="darlink-secondary-btn" data-action="skip" data-darlink-local-control="true">${t.skip}</button>
              </div>
              <button type="button" class="darlink-primary-btn" data-action="next" ${state.complete ? "" : "disabled"}>${phase === 1 ? t.next1 : phase === 2 ? t.next2 : t.generate} ${icon("arrow_forward")}</button>
            </div>
            <div class="darlink-analysis-status" role="status"></div>
          </section>
        </section>
      </main>
    `;

    const input = doc.querySelector("#darlinkChatInput");
    const sendButton = doc.querySelector("[data-action='send']");
    const previousButton = doc.querySelector("[data-action='previous']");
    const nextButton = doc.querySelector("[data-action='next']");
    const status = doc.querySelector(".darlink-analysis-status");
    let sending = false;
    let sendToken = 0;

    const persist = () => write(chatStateKey(phase), state);
    let renderedCount = 0;
    let streamRenderScheduled = false;

    const messageClassName = (from) => {
      if (from === "xiaoda thinking") return "xiaoda thinking";
      if (from === "system") return "system";
      return from;
    };

    const paintMessageNode = (node, message) => {
      if (!node || !message) return;
      node.className = `darlink-message ${messageClassName(message.from)}`;
      if (message.from === "xiaoda thinking") {
        node.innerHTML = `<div class="darlink-message-body">${message.text}</div>`;
      } else {
        node.innerHTML = formatChatMessage(message.text, message.from);
      }
    };

    const scrollMessagesToBottom = (messages) => {
      if (!messages) return;
      const distance = messages.scrollHeight - messages.scrollTop - messages.clientHeight;
      if (distance < 120) messages.scrollTop = messages.scrollHeight;
    };

    const renderMessages = (options = {}) => {
      const messages = doc.querySelector("#darlinkChatMessages");
      if (!messages) return;
      const streamIndex = Number.isInteger(options.streamIndex) ? options.streamIndex : -1;
      if (!options.full && streamIndex >= 0 && streamIndex < state.messages.length) {
        let node = messages.querySelector(`[data-msg-index="${streamIndex}"]`);
        if (!node) {
          node = messages.children[streamIndex] || null;
        }
        if (node) {
          paintMessageNode(node, state.messages[streamIndex]);
          scrollMessagesToBottom(messages);
          return;
        }
      }
      const previousCount = renderedCount;
      messages.innerHTML = state.messages.map((message, index) => {
        const isNew = index >= previousCount;
        return `<div class="darlink-message ${messageClassName(message.from)}${isNew ? " is-new" : ""}" data-msg-index="${index}">${message.from === "xiaoda thinking" ? `<div class="darlink-message-body">${message.text}</div>` : formatChatMessage(message.text, message.from)}</div>`;
      }).join("");
      renderedCount = state.messages.length;
      // a new message always brings the view down; while one streams in, follow only if the reader is at the bottom
      if (renderedCount > previousCount || previousCount === 0) messages.scrollTop = messages.scrollHeight;
      else scrollMessagesToBottom(messages);
    };

    const skipButton = doc.querySelector("[data-action='skip']");
    let activeAbort = null;
    const updateComposer = () => {
      const current = questions[state.index];
      const hasText = Boolean(normalize(input.value));
      const canAnswer = Boolean(current) && !state.complete;
      input.disabled = sending || (phase === 3 && state.complete);
      input.placeholder = phase === 3 && state.complete
        ? copy(
          "10 questions complete. Tap Generate my profile on the right.",
          "10 个问题已聊完，请点击右侧「生成我的画像」。",
          "10 個問題已聊完，請點擊右側「生成我的畫像」。"
        )
        : state.complete
          ? copy(
            "This step is complete. Continue with the button on the right.",
            "这一步已完成，请点击右侧按钮继续。",
            "這一步已完成，請點擊右側按鈕繼續。"
          )
          : t.input;
      if (sending) {
        sendButton.dataset.mode = "stop";
        sendButton.classList.add("is-stop");
        sendButton.innerHTML = materialIconSvg("stop");
        sendButton.setAttribute("aria-label", copy("Stop generating", "停止生成", "停止生成"));
        sendButton.disabled = false;
      } else {
        sendButton.dataset.mode = "send";
        sendButton.classList.remove("is-stop");
        sendButton.innerHTML = interactionIcon("send");
        sendButton.setAttribute("aria-label", t.send);
        sendButton.disabled = (phase === 3 && state.complete) || !hasText || (!state.complete && !canAnswer);
      }
    };
    const renderChrome = () => {
      const current = questions[state.index];
      const quick = doc.querySelector("#darlinkQuickReplies");
      if (phase === 2 && current?.id === "summaryConfirm" && state.summaryReady && !state.complete) {
        quick.innerHTML = `<button type="button" class="darlink-chip is-primary" data-action="summary-ok">${summaryOkLabel()}</button>`;
      } else if (!current || state.complete) {
        quick.innerHTML = "";
      } else if (phase === 3 && step3HasGuidedFlow(resolveStep3Path(state.answers))) {
        quick.innerHTML = "";
      } else if (phase === 3 && current.id === "intent") {
        quick.innerHTML = PRODUCT_PATH_ORDER.map((key) => {
          const item = pathLabel(key, "title");
          return `<button type="button" class="darlink-chip" data-quick="${item}">${item}</button>`;
        }).join("");
      } else {
        quick.innerHTML = "";
      }
      if (skipButton) skipButton.hidden = !current || state.complete || !current.optional;
      const STEP3_ENOUGH = 6;
      const canGenerateEarly = phase === 3 && !state.complete && questions.length > STEP3_ENOUGH && state.index >= STEP3_ENOUGH;
      nextButton.disabled = !(state.complete || canGenerateEarly);
      let nextHint = doc.querySelector("#darlinkNextHint");
      if (!nextHint) {
        nextHint = doc.createElement("span");
        nextHint.id = "darlinkNextHint";
        nextHint.style.cssText = "font-size:12px;font-weight:800;color:#056de8;align-self:center;white-space:nowrap";
        nextButton.before(nextHint);
      }
      const questionsLeft = Math.max(0, questions.length - state.index);
      nextHint.textContent = state.complete || !questionsLeft ? ""
        : canGenerateEarly ? copy(`Ready — ${questionsLeft} more make it more like you`, `可以生成了，再聊 ${questionsLeft} 题会更像你`, `可以生成了，再聊 ${questionsLeft} 題會更像你`)
          : phase === 3 && questions.length > STEP3_ENOUGH ? copy(`${STEP3_ENOUGH - state.index} more to unlock`, `再聊 ${STEP3_ENOUGH - state.index} 题就能生成`, `再聊 ${STEP3_ENOUGH - state.index} 題就能生成`)
            : copy(`${questionsLeft} to go`, `还差 ${questionsLeft} 题`, `還差 ${questionsLeft} 題`);
      previousButton.disabled = (phase === 1 && state.index === 0) || sending;
      updateComposer();
    };
    const stopGeneration = () => {
      if (!sending) return;
      activeAbort?.abort();
    };

    const render = (options = {}) => {
      renderMessages(options);
      renderChrome();
    };

    const pushTyping = (pendingFor = "") => {
      state.messages.push({ from: "xiaoda thinking", text: `${t.thinking}<span></span><span></span><span></span>`, pendingFor });
      render({ full: true });
    };

    const removeTyping = () => {
      state.messages = state.messages.filter((message) => message.from !== "xiaoda thinking");
    };

    const setStepStatus = (tone, message) => {
      if (!status || !message) return;
      status.dataset.tone = tone;
      status.textContent = message;
    };

    const saveAnswer = (question, value, normalized) => {
      if (!question) return;
      const canonical = normalizeQuestionnaireAnswer(question.id, normalized || value);
      state.answers[question.id] = canonical;
      if (phase === 1) {
        const questionnaire = { ...read(STORAGE.questionnaire, {}) };
        questionnaire[question.id] = canonical;
        write(STORAGE.questionnaire, questionnaire);
      }
      if (phase === 2) {
        const stored = read(STORAGE.persona, {}) || {};
        const answers = { ...(stored.answers || stored) };
        answers[question.id] = canonical;
        write(
          STORAGE.persona,
          stored.answers !== undefined
            ? { ...stored, answers }
            : { answers, messages: stored.messages || [] }
        );
      }
      if (phase === 3) {
        persistStep3Answers(state);
        if (question.id === "intent") {
          const intent = normalizePathKey(parseIntent(canonical) || canonical);
          write(STORAGE.intent, intent);
          state.answers.intent = intent;
          if (!step3HasGuidedFlow(intent)) state.complete = true;
        }
      }
    };

    const continueAfterOptionalSkip = async (skippedQuestion) => {
      if (!questions[state.index] || sending) return;
      const token = ++sendToken;
      sending = true;
      activeAbort = new AbortController();
      const timeoutId = window.setTimeout(() => activeAbort?.abort(), 90000);
      renderChrome();
      input.classList.add("is-sending");
      try {
        const nextQuestion = questions[state.index];
        pushTyping(skippedQuestion.id);
        const res = await postJSON("/api/ai/chat", {
          lang: lang(),
          phase: chatPhaseForRequest(phase, state.answers),
          answer: copy("(skipped optional question)", "（跳过选填题）", "（跳過選填題）"),
          current_question: questionLabel(skippedQuestion),
          next_question: questionLabel(nextQuestion),
          known_answers: state.answers,
          recent_messages: state.messages
            .filter((m) => m.from === "user" || m.from === "xiaoda")
            .slice(-6)
            .map((m) => ({ role: m.from === "user" ? "user" : "assistant", content: sanitizeXiaodaText(String(m.text || "").replace(/<[^>]+>/g, "")) })),
        }, { signal: activeAbort.signal });
        removeTyping();
        if (token !== sendToken) return;
        if (res.ok && res.reply) {
          state.messages.push({ from: "xiaoda", text: sanitizeXiaodaText(res.reply) });
        } else if (nextQuestion) {
          state.messages.push({ from: "xiaoda", text: qText(nextQuestion.id) });
        }
        persist();
        render({ full: true });
      } catch (error) {
        removeTyping();
        const nextQuestion = questions[state.index];
        if (nextQuestion) {
          state.messages.push({ from: "xiaoda", text: qText(nextQuestion.id) });
          persist();
          render({ full: true });
        }
      } finally {
        clearTimeout(timeoutId);
        removeTyping();
        input.classList.remove("is-sending");
        if (token === sendToken) {
          sending = false;
          activeAbort = null;
          renderChrome();
          render({ full: true });
        }
      }
    };

    const runChatTurn = async ({ value, question, pendingFor, advanceIndex = true }) => {
      const token = ++sendToken;
      const draftValue = value;
      sending = true;
      activeAbort = new AbortController();
      const timeoutId = window.setTimeout(() => activeAbort?.abort(), 90000);
      renderChrome();
      input.classList.add("is-sending");
      status.textContent = "";
      try {
        state.messages.push({ from: "user", text: value, pendingFor });
        input.value = "";
        pushTyping(pendingFor);
        const nextQ = advanceIndex && questions[state.index + 1] ? questions[state.index + 1] : null;
        const nextQuestion = nextQ ? questionLabel(nextQ) : "";
        const res = await postJSON("/api/ai/chat", {
          lang: lang(),
          phase: chatPhaseForRequest(phase, state.answers),
          answer: value,
          current_question: question ? questionLabel(question) : copy("Optional follow-up", "补充信息", "補充資訊"),
          next_question: nextQuestion,
          known_answers: phase === 1 ? state.answers : {
            ...Object.fromEntries(Object.entries(read(STORAGE.questionnaire, {}) || {}).filter(([k]) => k !== "email")),
            ...((read(STORAGE.persona, {}) || {}).answers || {}),
            ...state.answers,
          },
          recent_messages: state.messages
            .filter((m) => m.from === "user" || m.from === "xiaoda")
            .slice(-6)
            .map((m) => ({ role: m.from === "user" ? "user" : "assistant", content: sanitizeXiaodaText(String(m.text || "").replace(/<[^>]+>/g, "")) })),
        }, { signal: activeAbort.signal });
        removeTyping();
        if (token !== sendToken) return;
        if (res.aborted || activeAbort.signal.aborted) {
          state.messages.push({
            from: "system",
            text: copy("Generation stopped.", "已停止生成。", "已停止生成。"),
          });
          input.value = draftValue;
          persist();
          render({ full: true });
          return;
        }
        if (!res.ok) {
          state.messages.push({ from: "xiaoda", text: aiErrorMessage(res) });
          input.value = draftValue;
          setStepStatus("error", copy("Could not reach Xiaoda. Edit your message and send again.", "暂时连不上小搭，可以修改后重新发送。", "暫時連不上小搭，可以修改後重新發送。"));
          persist();
          render({ full: true });
          return;
        }
        if (question) saveAnswer(question, value, res.normalized_answer);
        const canonical = question ? normalizeQuestionnaireAnswer(question.id, res.normalized_answer || value) : "";
        if (canonical && canonical !== value) {
          const lastUser = [...state.messages].reverse().find((message) => message.from === "user" && message.pendingFor === pendingFor);
          if (lastUser) lastUser.text = canonical;
        }
        const finalReply = sanitizeXiaodaText(res.reply || "");
        if (!finalReply) {
          state.messages.push({
            from: "xiaoda",
            text: copy("I did not catch a full reply. Please send again.", "小搭这次没有完整回复，请再发一次。", "小搭這次沒有完整回覆，請再發一次。"),
          });
        } else {
          state.messages.push({ from: "xiaoda", text: finalReply });
        }
        if (advanceIndex) {
          if (phase === 3 && question?.id === "intent") {
            const intent = normalizePathKey(state.answers.intent || value);
            if (step3HasGuidedFlow(intent)) {
              refreshQuestions();
              state.index = 0;
            } else {
              state.complete = true;
            }
          } else if (phase === 3) {
            refreshQuestions();
            state.index += 1;
            if (state.index >= questions.length) {
              state.complete = true;
              write(STORAGE.intent, resolveStep3Path(state.answers));
              const doneText = step3CompletionMessage(resolveStep3Path(state.answers));
              if (!state.messages.some((message) => message.from === "xiaoda" && message.text === doneText)) {
                state.messages.push({ from: "xiaoda", text: doneText });
              }
            }
          } else {
            state.index += 1;
            if (!questions[state.index]) state.complete = true;
          }
          if (state.complete) {
            setStepStatus(
              "success",
              phase === 3
                ? (lang() === "en" ? "Great. You can now generate your persona cards." : lang() === "zhHant" ? "很好，現在可以生成你的畫像卡片了。" : "很好，现在可以生成你的画像卡片了。")
                : (lang() === "en" ? "This step is complete. Continue when you are ready." : lang() === "zhHant" ? "這一步已完成，準備好就可以繼續。" : "这一步已完成，准备好就可以继续。")
            );
          }
        } else if (state.complete) {
          setStepStatus(
            "success",
            copy(
              "Got it. Click the button on the right when you are ready to continue.",
              "收到。准备好后点击右侧按钮继续。",
              "收到。準備好後點擊右側按鈕繼續。"
            )
          );
        }
        state.messages.forEach((message) => {
          if (message.pendingFor === pendingFor) delete message.pendingFor;
        });
        persist();
        render({ full: true });
      } catch (error) {
        removeTyping();
        state.messages.push({
          from: "xiaoda",
          text: copy(
            "Something went wrong while Xiaoda was replying. Please try again.",
            "小搭回复时出了点问题，请再试一次。",
            "小搭回覆時出了點問題，請再試一次。"
          ),
        });
        input.value = draftValue;
        setStepStatus("error", copy("Could not reach Xiaoda. Edit your message and send again.", "暂时连不上小搭，可以修改后重新发送。", "暫時連不上小搭，可以修改後重新發送。"));
        persist();
      } finally {
        clearTimeout(timeoutId);
        removeTyping();
        input.classList.remove("is-sending");
        if (token === sendToken) {
          sending = false;
          activeAbort = null;
          renderChrome();
          render({ full: true });
        }
      }
    };

    const submit = async (raw) => {
      if (sending) return;
      const question = questions[state.index];
      const value = question ? normalizeQuestionnaireAnswer(question.id, normalize(raw)) : normalize(raw);
      if (!value) return;
      if (phase === 2 && question?.id === "summaryConfirm") {
        if (isSkip(value) || value === summaryOkLabel()) {
          void advanceAfterSummary(summaryOkLabel(), "ok");
        } else {
          void advanceAfterSummary(value, "edit");
        }
        input.value = "";
        return;
      }
      if (state.complete) {
        if (phase === 3 && step3HasGuidedFlow(resolveStep3Path(state.answers))) return;
        const pendingOptional = questions.find((item) => item.optional && !state.answers[item.id]);
        await runChatTurn({
          value,
          question: pendingOptional || null,
          pendingFor: pendingOptional?.id || "followup",
          advanceIndex: false,
        });
        return;
      }
      if (!question) return;
      if (question.required && isSkip(value)) {
        state.messages.push({ from: "xiaoda", text: t.required });
        persist();
        render({ full: true });
        input.value = "";
        return;
      }
      if (question.optional && isSkip(value)) {
        state.messages.push({
          from: "system",
          text: copy("Skipped optional question", "已跳过此题", "已跳過此題"),
        });
        state.index += 1;
        if (!questions[state.index]) state.complete = true;
        if (state.complete) {
          setStepStatus(
            "success",
            phase === 3
              ? (lang() === "en" ? "Great. You can now generate your persona cards." : lang() === "zhHant" ? "很好，現在可以生成你的畫像卡片了。" : "很好，现在可以生成你的画像卡片了。")
              : (lang() === "en" ? "This step is complete. Continue when you are ready." : lang() === "zhHant" ? "這一步已完成，準備好就可以繼續。" : "这一步已完成，准备好就可以继续。")
          );
          persist();
          render({ full: true });
          input.value = "";
          return;
        }
        persist();
        render({ full: true });
        input.value = "";
        await continueAfterOptionalSkip(question);
        return;
      }
      await runChatTurn({
        value,
        question,
        pendingFor: question.id,
        advanceIndex: true,
      });
    };

    sendButton.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (sendButton.dataset.mode === "stop") stopGeneration();
      else submit(input.value);
    });
    input.addEventListener("input", () => updateComposer());
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        submit(input.value);
      }
    });
    const advanceAfterSummary = async (value, mode = "ok") => {
      const question = questions[state.index];
      if (!question || question.id !== "summaryConfirm" || sending) return;
      const okLabel = summaryOkLabel();
      const canonical = mode === "ok" ? okLabel : normalizeQuestionnaireAnswer("summaryConfirm", value);
      saveAnswer(question, canonical, canonical);
      state.messages.push({ from: "user", text: canonical });
      state.index += 1;
      const nextQuestion = questions[state.index];
      persist();
      render({ full: true });
      if (!nextQuestion) {
        state.complete = true;
        setStepStatus("success", copy("This step is complete. Continue when you are ready.", "这一步已完成，准备好就可以继续。", "這一步已完成，準備好就可以繼續。"));
        persist();
        render({ full: true });
        return;
      }
      sending = true;
      pushTyping(nextQuestion.id);
      const userAnswer = mode === "ok"
        ? copy("The summary looks good to me.", "总结没问题～", "總結沒問題～")
        : value;
      try {
        const res = await postJSON("/api/ai/chat", {
          lang: lang(),
          phase: 2,
          answer: userAnswer,
          current_question: copy("Step two summary check", "第二步总结确认", "第二步總結確認"),
          next_question: qText(nextQuestion.id),
          known_answers: { ...read(STORAGE.questionnaire, {}), ...state.answers },
          recent_messages: state.messages
            .filter((m) => m.from === "user" || m.from === "xiaoda")
            .slice(-8)
            .map((m) => ({ role: m.from === "user" ? "user" : "assistant", content: sanitizeXiaodaText(String(m.text || "")) })),
        });
        removeTyping();
        const reply = res.ok && res.reply ? sanitizeXiaodaText(res.reply) : warmPersonaTransition(nextQuestion.id);
        state.messages.push({ from: "xiaoda", text: reply });
      } catch (error) {
        removeTyping();
        state.messages.push({ from: "xiaoda", text: warmPersonaTransition(nextQuestion.id) });
      } finally {
        sending = false;
        render({ full: true });
      }
    };

    doc.querySelector("#darlinkQuickReplies").addEventListener("click", (event) => {
      const summaryButton = event.target.closest("[data-action='summary-ok']");
      if (summaryButton) {
        event.preventDefault();
        if (!sending) void advanceAfterSummary(summaryOkLabel(), "ok");
        return;
      }
      const button = event.target.closest("[data-quick]");
      if (button) submit(button.dataset.quick);
    });
    doc.querySelector("[data-action='skip']").addEventListener("click", () => submit(t.skip));
    doc.querySelector("[data-action='voice']").addEventListener("click", () => startSpeech(doc));
    previousButton.addEventListener("click", () => {
      if (sending) return;
      if (state.index > 0) {
        state.index -= 1;
        state.complete = false;
        const previousQuestion = questions[state.index];
        input.value = state.answers[previousQuestion.id] || "";
        state.messages.push({
          from: "xiaoda",
          text: copy(
            `Let's review the previous question: ${qText(previousQuestion.id)}`,
            `我们回到上一题：${qText(previousQuestion.id)}`,
            `我們回到上一題：${qText(previousQuestion.id)}`
          ),
        });
        persist();
        render();
        input.focus();
        return;
      }
      if (phase === 2) api.navigate(api.page.onboard1, { immediate: true, fromBack: true });
      if (phase === 3) api.navigate(api.page.onboard2, { immediate: true, fromBack: true });
    });
    nextButton.addEventListener("click", async () => {
      if (phase === 1) api.navigate(api.page.onboard2);
      else if (phase === 2) api.navigate(api.page.onboard3);
      else await generateProfile(doc, api, status, nextButton);
    });
    bindLangSwitch(doc.getElementById("darlinkOnboardingLangSwitch"));
    render();
    const loadPhase2Summary = () => {
      if (phase !== 2 || state.summaryReady || state.summaryLoading || sending) return;
      state.summaryLoading = true;
      persist();
      postJSON("/api/ai/chat", {
        lang: lang(),
        phase: "phase2-summary",
        answer: copy("Write Xiaoda's warm step-two opening summary.", "请根据第一步问卷，用温暖、像朋友聊天的口吻写一段开场小总结，像朋友复述刚了解到的印象。不要问准确吗。禁止使用「偷偷」「小像」「偷看」「收进档案」。", "請根據第一步問卷，用溫暖、像朋友聊天的口吻寫一段開場小總結，像朋友複述剛了解到的印象。不要問準確嗎。禁止使用「偷偷」「小像」「偷看」「收進檔案」。"),
        current_question: "step two opening summary",
        next_question: summaryOkLabel(),
        known_answers: read(STORAGE.questionnaire, {}),
        recent_messages: [],
      }).then((res) => {
        state.messages = state.messages.filter((message) => message.from !== "xiaoda thinking");
        let replyRaw = res.ok && res.reply ? sanitizeXiaodaText(res.reply) : "";
        if (!replyRaw || /准确吗|準確嗎|is this accurate|does it feel accurate/i.test(replyRaw)) {
          replyRaw = phaseOneSummaryFallback().replace(/^小搭[:：]\s*|^Xiaoda:\s*/i, "").trim();
        } else {
          replyRaw = replyRaw.replace(/^小搭[:：]\s*|^Xiaoda:\s*/i, "").trim();
        }
        state.messages = [{ from: "xiaoda", text: replyRaw }];
        state.summaryReady = true;
        state.summaryLoading = false;
        persist();
        render({ full: true });
      }).catch(() => {
        state.messages = state.messages.filter((message) => message.from !== "xiaoda thinking");
        state.messages = [{ from: "xiaoda", text: phaseOneSummaryFallback().replace(/^小搭[:：]\s*|^Xiaoda:\s*/i, "").trim() }];
        state.summaryReady = true;
        state.summaryLoading = false;
        persist();
        render({ full: true });
      });
    };
    if (phase === 2 && !state.summaryReady) loadPhase2Summary();
  }

  function startProfileGenerationProgress(status) {
    if (!status) return () => {};
    let value = 8;
    status.dataset.tone = "info";
    status.innerHTML = `
      <div class="darlink-profile-gen">
        <p class="darlink-profile-gen-label">${tr().generating}</p>
        <div class="darlink-profile-gen-track"><span class="darlink-profile-gen-bar" style="width:${value}%"></span></div>
        <em class="darlink-profile-gen-hint">${copy("This may take a little while...", "画像生成需要一点时间，请稍候...", "畫像生成需要一點時間，請稍候...")}</em>
      </div>`;
    const bar = status.querySelector(".darlink-profile-gen-bar");
    const timer = window.setInterval(() => {
      value = Math.min(92, value + Math.random() * 7 + 2);
      if (bar) bar.style.width = `${Math.round(value)}%`;
    }, 650);
    return (finalTone, message, finalWidth = 100) => {
      window.clearInterval(timer);
      if (!status) return;
      status.dataset.tone = finalTone;
      status.innerHTML = `
        <div class="darlink-profile-gen">
          <p class="darlink-profile-gen-label">${escapeHtml(message)}</p>
          <div class="darlink-profile-gen-track"><span class="darlink-profile-gen-bar" style="width:${finalWidth}%"></span></div>
        </div>`;
    };
  }

  async function generateProfile(doc, api, status, button, opts = {}) {
    const t = tr();
    const intent = read(STORAGE.intent, "") || read(STORAGE.chat3, { answers: {} }).answers?.intent;
    if (!intent) {
      status.dataset.tone = "error";
      status.textContent = lang() === "en" ? "Choose a path first." : lang() === "zhHant" ? "請先選擇一條路徑。" : "请先选择一条路径。";
      return;
    }
    button.disabled = true;
    const finishProgress = startProfileGenerationProgress(status);
    const chat3Answers = read(STORAGE.chat3, { answers: {} }).answers || {};
    const questionnaire = persistQuestionnairePathSync(intent, chat3Answers);
    const payload = {
      lang: lang(),
      intent: normalizePathKey(intent),
      questionnaire: questionnaireForPathAnalyze(intent, chat3Answers),
      persona: read(STORAGE.persona, {}),
      user_token: authUserToken() || "",
    };
    const res = await postJSON("/api/ai/analyze", payload);
    if (!res.ok || !Array.isArray(res.cards) || !res.cards.length) {
      finishProgress("error", aiErrorMessage(res), 100);
      button.disabled = false;
      return;
    }
    const profilePayload = { ...enrichProfilePayload(res.provider, res.cards), fromZhihu: Boolean(opts.fromZhihu) };
    write(STORAGE.profile, profilePayload);
    savePathProfile(intent, profilePayload);
    persistUserProgress(currentUserEmail());
    localStorage.removeItem(STORAGE.profileDismissed);
    const token = authUserToken();
    if (token) {
      const publish = await postJSON("/api/user/onboarding-complete", {
        user_token: token,
        lang: lang(),
        intent,
        questionnaire,
        persona: payload.persona,
        cards: res.cards,
        twinName: profilePayload.twinName,
        twinTags: profilePayload.twinTags,
        all_path_profiles: buildAllPathProfilesPayload(),
      });
      if (publish.ok) {
        await fetchPlazaFeed(true);
      } else {
        finishProgress(
          "info",
          lang() === "en"
            ? "Profile saved locally. Plaza publish will retry later."
            : lang() === "zhHant"
              ? "畫像已保存在本機，廣場發布稍後可重試。"
              : "画像已保存在本机，广场发布稍后可重试。"
        );
        window.setTimeout(() => api.navigate(api.page.home, { replace: true, immediate: true }), 900);
        button.disabled = false;
        return;
      }
    }
    const fromProfilePath = profilePathSessionTarget() || (opts.fromZhihu ? normalizePathKey(intent) : "");
    localStorage.removeItem(STORAGE.pathEditTarget);
    localStorage.removeItem(STORAGE.zhihuRefine);
    const destination = fromProfilePath ? api.page.profile : api.page.home;
    finishProgress(
      "success",
      fromProfilePath
        ? (lang() === "en" ? "Profile generated. Opening your profile." : lang() === "zhHant" ? "畫像已生成，正在返回個人檔案。" : "画像已生成，正在返回个人档案。")
        : (lang() === "en" ? "Profile generated. Opening home." : lang() === "zhHant" ? "畫像已生成，正在進入首頁。" : "画像已生成，正在进入首页。")
    );
    window.setTimeout(() => api.navigate(destination, { replace: true, immediate: true }), 700);
  }

  function plazaCategoryForId(id) {
    if (id.startsWith("study")) return "study";
    if (id.startsWith("romance")) return "romance";
    if (id.startsWith("culinary") || id.startsWith("plaza")) return "social";
    return "all";
  }

  function normalizePlazaCategory(item) {
    const raw = String(item.category || item.intent || "").toLowerCase();
    if (/study|学习|學習|academic|自习|自習/.test(raw)) return "study";
    if (/romance|恋爱|戀愛|深度/.test(raw)) return "romance";
    if (/social|社交|culinary|饭搭|飯搭/.test(raw)) return "social";
    const blob = `${item.title || ""} ${(item.tags || []).join(" ")}`;
    if (/学习|學習|study|搭子.*学|學習搭子/i.test(blob)) return "study";
    if (/恋爱|戀愛|romance|深度/i.test(blob)) return "romance";
    return "social";
  }

  function plazaUserTwinBaseId(id = "") {
    const value = String(id || "").trim();
    if (!value.startsWith("user-")) return value;
    const tail = value.slice(5);
    const match = tail.match(/^(\d+)-(study|social|romance)$/);
    if (match) return `user-${match[1]}`;
    return value;
  }

  function mergeUserTwinPlazaItems(items) {
    const merged = new Map();
    const rest = [];
    items.forEach((item) => {
      if (item.type !== "user_twin") {
        rest.push(item);
        return;
      }
      const baseId = plazaUserTwinBaseId(item.id);
      const existing = merged.get(baseId);
      if (!existing) {
        merged.set(baseId, {
          ...item,
          id: baseId,
          pathIds: [item.id],
          pathCategories: [item.category],
        });
        return;
      }
      existing.pathIds.push(item.id);
      if (!existing.pathCategories.includes(item.category)) existing.pathCategories.push(item.category);
      const tags = [...(existing.tags || [])];
      (item.tags || []).forEach((tag) => {
        if (tag && !tags.includes(tag)) tags.push(tag);
      });
      existing.tags = tags.slice(0, 6);
      const titles = [existing.title, item.title].map((v) => String(v || "").trim()).filter(Boolean);
      existing.title = [...new Set(titles)].join(" · ");
      const bodies = [existing.body, item.body].map((v) => String(v || "").trim()).filter(Boolean);
      existing.body = [...new Set(bodies)].join(" ");
      existing.category = "multi";
    });
    return [...merged.values(), ...rest];
  }

  function allPlazaItems() {
    const feed = getPlazaFeedCache();
    const realUsers = (feed.real_users || []).map((item) => ({
      ...item,
      type: item.type || "user_twin",
      category: normalizePlazaCategory(item),
      name: twinDisplayName(item.name || item.twinName),
      title: item.title || "",
      body: item.body || "",
      tags: (item.tags || item.twinTags || []).slice(0, 4),
      initials: item.initials || "DT",
      colors: item.colors || ["#1772f6", "#8fc1ff"],
      avatar: item.avatar || "",
    }));
    return realUsers;
  }

  function plazaItemsForFilter(filter = "all") {
    const items = sortPlazaByCloseness(allPlazaItems());
    if (filter === "all") return mergeUserTwinPlazaItems(items);
    return items.filter((item) => item.category === filter);
  }


  function categoryLabel(category) {
    const labels = {
      all: copy("All", "全部", "全部"),
      study: pathLabel("study", "title"),
      social: pathLabel("social", "title"),
      romance: pathLabel("romance", "title"),
    };
    return labels[category] || labels.all;
  }

  function currentPlazaSeed() {
    const saved = read(STORAGE.plazaSeed, null);
    if (saved?.seed) return saved.seed;
    const seed = Date.now();
    write(STORAGE.plazaSeed, { seed, createdAt: Date.now() });
    return seed;
  }

  function refreshPlazaSeed() {
    const seed = Date.now() + Math.floor(Math.random() * 9999);
    write(STORAGE.plazaSeed, { seed, createdAt: Date.now() });
    return seed;
  }

  function regularPlazaItems(seed = currentPlazaSeed()) {
    return seededShuffle(PLAZA_DIGITAL_HUMANS, seed + 37).map(([id, name, title, body, tags]) => {
      const profile = MODULE_CHAT_PROFILES[id] || MODULE_CHAT_PROFILES["plaza-aria"];
      return {
        id,
        type: "module",
        category: plazaCategoryForId(id),
        name,
        title: localizedSnippet(title),
        body: localizedSnippet(body),
        tags: tags.map((tag) => localizedSnippet(tag)),
        initials: profile.initials,
        colors: profile.colors,
      };
    });
  }

  function demoPlazaItems() {
    return [];
  }

  function plazaCardItems(seed = currentPlazaSeed()) {
    const feed = getPlazaFeedCache();
    const realUsers = (feed.real_users || []).map((item) => ({
      ...item,
      type: item.type || "user_twin",
      name: twinDisplayName(item.name || item.twinName),
      title: item.title,
      body: item.body,
      tags: (item.tags || []).slice(0, 4),
    }));
    const demo = demoPlazaItems(seed);
    return [...realUsers, ...demo];
  }

  function plazaClickKey(type, id) {
    return `${type}:${id}`;
  }

  function readPlazaClicks() {
    return read(STORAGE.plazaClicks, {});
  }

  function lookupPlazaItemMeta(id, type) {
    const item = allPlazaItems().find((row) => row.id === id && (!type || row.type === type))
      || allPlazaItems().find((row) => row.id === id);
    if (!item) return null;
    const meta = item.title || copy("Campus digital human", "校园分身", "校園分身");
    return { id: item.id, type: item.type, name: item.name, meta };
  }

  function recordPlazaClick(payload = {}) {
    const { id, type, name, meta } = payload;
    if (!id || !type) return;
    const key = plazaClickKey(type, id);
    const store = readPlazaClicks();
    const prev = store[key] || { id, type, count: 0, name: name || "", meta: meta || "" };
    const fresh = lookupPlazaItemMeta(id, type);
    store[key] = {
      ...prev,
      id,
      type,
      name: fresh?.name || name || prev.name,
      meta: fresh?.meta || meta || prev.meta,
      count: (prev.count || 0) + 1,
      updatedAt: Date.now(),
    };
    write(STORAGE.plazaClicks, store);
  }

  function popularityLeaderboardItems(limit = 3) {
    const rankLabels = [
      copy("Champion", "冠军", "冠軍"),
      copy("Runner-up", "亚军", "亞軍"),
      copy("Third place", "季军", "季軍"),
    ];
    const rows = Object.values(readPlazaClicks())
      .filter((row) => row && row.id && row.type && row.type !== "celebrity" && (row.count || 0) > 0)
      .sort((a, b) => (b.count - a.count) || ((b.updatedAt || 0) - (a.updatedAt || 0)))
      .slice(0, limit);
    return rows.map((row, index) => {
      const fresh = lookupPlazaItemMeta(row.id, row.type);
      return {
        id: row.id,
        type: row.type,
        name: fresh?.name || row.name || copy("Digital human", "分身", "分身"),
        meta: fresh?.meta || row.meta || copy("Campus digital human", "校园分身", "校園分身"),
        score: String(row.count || 0),
        rankLabel: rankLabels[index] || String(index + 1),
      };
    });
  }

  function renderPopularityRankingMarkup(items = popularityLeaderboardItems()) {
    if (!items.length) {
      return `<div class="darlink-ranking-empty">${copy(
        "Click digital humans in the plaza. The top 3 by clicks become champion, runner-up, and third place.",
        "点击广场里的分身即可计票，点击最多的 3 位自动成为冠亚季军。",
        "點擊廣場裡的分身即可計票，點擊最多的 3 位自動成為冠亞季軍。"
      )}</div>`;
    }
    return items.map((item, index) => {
      const attrs = `data-darlink-chat-id="${item.id}" data-darlink-chat-type="${item.type}"`;
      const clickLabel = copy("clicks", "次点击", "次點擊");
      return `<button type="button" class="darlink-ranking-row" ${attrs}>
        <strong title="${escapeHtml(item.rankLabel)}">${index + 1}</strong>
        <span>${escapeHtml(item.name)}<em>${escapeHtml(item.rankLabel)} · ${escapeHtml(item.meta)}</em></span>
        <b>${item.score} ${clickLabel}</b>
      </button>`;
    }).join("");
  }

  function renderPopularityRanking(doc) {
    const list = doc?.querySelector?.(".darlink-ranking-list");
    if (!list) return;
    list.innerHTML = renderPopularityRankingMarkup();
  }

  function trackPlazaCardInteraction(doc, card) {
    if (!card) return;
    const chatId = card.dataset.darlinkChatId;
    const chatType = card.dataset.darlinkChatType || "user_twin";
    if (chatId) {
      const meta = lookupPlazaItemMeta(chatId, chatType);
      recordPlazaClick({ id: chatId, type: chatType, name: meta?.name, meta: meta?.meta });
    } else {
      return;
    }
    renderPopularityRanking(doc);
  }

  function bindPopularityRanking(doc) {
    const list = doc.querySelector(".darlink-ranking-list");
    if (!list || list.dataset.darlinkRankingBound === "true") return;
    list.dataset.darlinkRankingBound = "true";
    list.addEventListener("click", (event) => {
      const row = event.target.closest(".darlink-ranking-row");
      if (!row) return;
      const chatId = row.dataset.darlinkChatId;
      const chatType = row.dataset.darlinkChatType || "user_twin";
      if (chatId) {
        const meta = lookupPlazaItemMeta(chatId, chatType);
        recordPlazaClick({ id: chatId, type: chatType, name: meta?.name, meta: meta?.meta });
      }
      renderPopularityRanking(doc);
    }, true);
  }

  function renderPlazaCard(item) {
    const isUserTwin = item.type === "user_twin";
    const actionAttrs = `data-darlink-chat-id="${item.id}" data-darlink-chat-type="${isUserTwin ? "user_twin" : "module"}"`;
    const avatar = String(item.avatar || "").trim();
    const avatarHtml = isAvatarImageSrc(avatar)
      ? `<img src="${escapeHtml(avatar)}" alt="${escapeHtml(item.name || "Avatar")}">`
      : escapeHtml(displayInitials(item.name || "", "TA"));
    const tp = item.tongpin && item.tongpin.shared >= 3 ? item.tongpin : null;
    const shared = item.shared_tags || [];
    const badge = item.explore ? `<span class="dpc-tp ex">${copy("Random encounter", "随机遇见", "隨機遇見")}</span>`
      : tp ? `<span class="dpc-tp${tp.pct >= 70 ? " hi" : ""}">${copy(`${tp.pct}% in sync`, `同频 ${tp.pct}%`, `同頻 ${tp.pct}%`)}</span>` : "";
    const hook = shared.length ? copy(`You both like ${shared.join(", ")}`, `你们都喜欢 ${shared.join("、")}`, `你們都喜歡 ${shared.join("、")}`)
      : tp ? copy(`Same answer on ${tp.agree} of ${tp.shared} questions`, `${tp.shared} 道题里 ${tp.agree} 道答案一样`, `${tp.shared} 道題裡 ${tp.agree} 道答案一樣`) : "";
    const on = (t) => shared.some((x) => String(t).includes(x) || x.includes(String(t)));
    return `<article class="darlink-home-twin-card dpc ${isUserTwin ? "is-user-twin" : ""}" data-category="${item.category}" data-darlink-plaza-card="true" ${actionAttrs}>
      <div class="dpc-top"><div class="darlink-home-avatar dpc-av" style="--from:${peerColors(item.id)[0]};--to:${peerColors(item.id)[1]}">${avatarHtml}</div>${badge}</div>
      <h3 class="dpc-name">${escapeHtml(item.name || "")}</h3>
      <p class="dpc-role">${escapeHtml(item.title || "")}</p>
      ${item.body && isUserTwin ? `<p class="dpc-bio">${escapeHtml(item.body)}</p>` : ""}
      <div class="dpc-tags">${(item.tags || []).slice(0, 4).map((tag) => `<span class="${on(tag) ? "on" : ""}">${localizedSnippet(tag)}</span>`).join("")}</div>
      ${hook ? `<div class="dpc-hook">${escapeHtml(hook)}</div>` : ""}
      <div class="dpc-fill"></div>
      <button type="button" class="darlink-plaza-chat-btn dpc-btn" ${actionAttrs}>${copy("Chat", "聊聊", "聊聊")}${materialIconSvg("chat_bubble")}</button>
    </article>`;
  }

  function bindPlazaControls(doc, api) {
    const list = doc.querySelector(".darlink-home-plaza-scroll");
    const filters = doc.querySelector(".darlink-plaza-filters");
    if (!list || !filters || list.dataset.darlinkPlazaBound === "true") return;
    list.dataset.darlinkPlazaBound = "true";
    const activeFilter = () => filters.querySelector(".is-active")?.dataset.filter || "all";
    const render = (filter = activeFilter()) => {
      const items = plazaItemsForFilter(filter);
      list.innerHTML = items.length
        ? items.map(renderPlazaCard).join("")
        : `<div class="darlink-plaza-empty">${copy("No digital humans in this category yet.", "这个分类下还没有分身。", "這個分類下還沒有分身。")}</div>`;
    };
    filters.addEventListener("click", (event) => {
      const button = event.target.closest("[data-filter]");
      if (!button) return;
      event.preventDefault();
      filters.querySelectorAll("[data-filter]").forEach((item) => item.classList.toggle("is-active", item === button));
      render(button.dataset.filter);
    });
    doc.querySelector("[data-action='refresh-plaza']")?.addEventListener("click", async (event) => {
      event.preventDefault();
      const button = event.currentTarget;
      button.classList.remove("is-refreshing");
      void button.offsetWidth;
      button.classList.add("is-refreshing");
      await fetchPlazaFeed(true);
      plazaOrderSeed = Date.now();  // a refresh draws a new order
      render(activeFilter());
      window.setTimeout(() => button.classList.remove("is-refreshing"), 780);
    });
    list.addEventListener("click", (event) => {
      const card = event.target.closest(".darlink-home-twin-card");
      if (card) trackPlazaCardInteraction(doc, card);
      const chatButton = event.target.closest("button[data-darlink-chat-id]");
      if (chatButton) return;
      const twinCard = event.target.closest(".darlink-home-twin-card[data-darlink-chat-type='user_twin']");
      if (!twinCard || !twinCard.dataset.darlinkChatId) return;
      event.preventDefault();
      if (api) openPlazaTwinModal(twinCard.dataset.darlinkChatId, api, doc);
    }, true);
    fetchPlazaFeed(true).then(() => {
      render(activeFilter());
      renderPopularityRanking(doc);
    });
    render();
  }

  // 问题反馈: the same questionnaire link as the landing page footer
  function feedbackLinkMarkup() {
    return `<a class="darlink-feedback-link" href="https://v.wjx.cn/vm/eRwV0sS.aspx" target="_blank" rel="noopener" data-darlink-local-control="true"><span class="full">${copy("Feedback", "问题反馈", "問題反饋")}</span><span class="short">${copy("Feedback", "反馈", "反饋")}</span></a>`;
  }

  function renderHomeTopbar(activeKey = "discover") {
    const items = [
      ["discover", copy("Discover", "发现", "發現")],
      ["matches", copy("Matches", "匹配", "匹配")],
      ["community", copy("Community", "社区", "社群")],
    ];
    return `<nav class="darlink-standard-topbar">
      <div class="darlink-standard-topbar-inner">
        <a class="darlink-standard-brand" href="/landing-v14.html" target="_top" data-darlink-local-control="true">Darlink</a>
        <div class="darlink-standard-tabs" aria-label="${copy("Primary navigation", "主导航", "主導覽")}">
          ${items.map(([key, label]) => `<a href="#" class="${activeKey && key === activeKey ? "is-active" : ""}">${label}</a>`).join("")}
        </div>
        <div class="darlink-standard-actions">
          ${feedbackLinkMarkup()}
          ${langSwitchMarkup()}
          ${userTopbarAvatarMarkup()}
        </div>
      </div>
    </nav>`;
  }

  function profileModalMarkup(cards = []) {
    if (!cards.length || read(STORAGE.profileDismissed, false)) return "";
    const createdRaw = (read(STORAGE.profile, {}) || {}).createdAt;
    const createdAt = typeof createdRaw === "number" ? createdRaw : Date.parse(createdRaw || "");
    if (createdAt && Date.now() - createdAt > 30 * 60 * 1000) return "";
    const t = tr();
    return `<section class="darlink-profile-modal" role="dialog" aria-modal="true" aria-label="${t.modalTitle}">
      <div class="darlink-profile-dialog">
        <button type="button" class="darlink-profile-close" data-action="close-profile-modal" data-darlink-local-control="true" aria-label="${t.close}">${materialIconSvg("close")}</button>
        <div class="darlink-profile-head">
          <span>${t.modalKicker}</span>
          <h2>${t.modalTitle}</h2>
          <p>${t.modalBody}</p>
        </div>
        <div class="darlink-profile-card-rail">
          ${cards.map((card, index) => `<article class="darlink-profile-card">
            <span>${copy(`Signal ${index + 1}`, `画像卡 ${index + 1}`, `畫像卡 ${index + 1}`)}</span>
            <h3>${escapeHtml(card.title || copy("Profile signal", "画像信号", "畫像信號"))}</h3>
            <p>${escapeHtml(card.body || "")}</p>
            <div>${(card.tags || []).slice(0, 4).map((tag) => `<em>${escapeHtml(tag)}</em>`).join("")}</div>
          </article>`).join("")}
        </div>
      </div>
    </section>`;
  }

  function bindProfileModal(doc) {
    const modal = doc.querySelector(".darlink-profile-modal");
    if (!modal || modal.dataset.bound === "true") return;
    modal.dataset.bound = "true";
    const close = () => {
      write(STORAGE.profileDismissed, true);
      modal.remove();
    };
    modal.querySelector("[data-action='close-profile-modal']")?.addEventListener("click", close);
    modal.addEventListener("click", (event) => {
      if (event.target === modal) close();
    });
  }

  let homeEnhanceSeq = 0;

  // ---- Twin daily (分身日报): who chatted with my twin, calibrate its replies, answer in person ----
  function twinDailyCss() {
    return `
      .dtd,.dtd-sheet{--ink:#1d1d1f;--ink2:#6e6e73;--line:rgba(0,0,0,.08);--fill:#f2f2f7;--accent:#1772f6;color:var(--ink)}
      .dtd{display:flex;align-items:center;gap:16px;margin:0 0 22px;padding:18px 20px;border-radius:22px;background:linear-gradient(135deg,rgba(255,255,255,.92),rgba(240,246,255,.92));
        box-shadow:0 0 0 .5px var(--line),0 10px 30px rgba(23,114,246,.08)}
      .dtd-left{flex:1;min-width:0}
      .dtd-kicker{display:inline-block;font-size:12px;font-weight:700;letter-spacing:.02em;color:var(--accent);background:rgba(23,114,246,.1);border-radius:999px;padding:3px 9px;margin-bottom:8px}
      .dtd h3{margin:0 0 4px;font-size:18px;font-weight:700;letter-spacing:-.01em}
      .dtd p{margin:0;font-size:14px;line-height:1.5;color:var(--ink2)}
      .dtd-faces{display:flex;margin-top:10px}
      .dtd-faces span{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;margin-right:-6px;border:2px solid #fff;font-size:12px;font-weight:700;color:#fff;background:linear-gradient(135deg,#1772f6,#8fc1ff)}
      .dtd-open{flex:0 0 auto;border:0;border-radius:999px;padding:11px 18px;background:var(--ink);color:#fff;font-size:14px;font-weight:650;cursor:pointer}
      .dtd-sheet{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.35);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
      .dtd-panel{width:min(560px,100%);max-height:90vh;display:flex;flex-direction:column;background:#fff;border-radius:22px;box-shadow:0 24px 60px rgba(0,0,0,.2);overflow:hidden}
      .dtd-head{display:flex;align-items:center;gap:10px;padding:16px 18px 10px}
      .dtd-head b{font-size:17px}.dtd-head small{display:block;font-size:12px;color:var(--ink2);font-weight:500}
      .dtd-x,.dtd-back{width:32px;height:32px;border:0;border-radius:999px;background:var(--fill);font-size:17px;cursor:pointer;flex:0 0 auto}
      .dtd-x{margin-left:auto}
      .dtd-scroll{overflow:auto;padding:0 18px 18px;flex:1}
      .dtd-intro{font-size:13px;line-height:1.55;color:var(--ink2);background:#f7f4fb;border-radius:12px;padding:10px 12px;margin-bottom:12px}
      .dtd-item{display:flex;gap:12px;align-items:center;width:100%;text-align:left;border:0;background:transparent;padding:12px 0;border-bottom:.5px solid var(--line);cursor:pointer}
      .dtd-item .av{width:42px;height:42px;border-radius:50%;flex:0 0 auto;display:grid;place-items:center;font-weight:700;color:#fff;background:linear-gradient(135deg,#1772f6,#8fc1ff)}
      .dtd-item .mid{flex:1;min-width:0}.dtd-item b{font-size:15px}.dtd-item small{color:var(--ink2);font-size:12px;margin-left:6px}
      .dtd-item .pv{display:block;font-size:13px;color:var(--ink2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}
      .dtd-badge{flex:0 0 auto;font-size:11px;font-weight:700;border-radius:999px;padding:3px 8px;background:rgba(23,114,246,.1);color:var(--accent)}
      .dtd-badge.wait{background:rgba(255,59,48,.12);color:#d70015}
      .dtd-msgs{display:grid;gap:10px;padding-top:4px}
      .dtd-msg{max-width:84%;font-size:14px;line-height:1.5}
      .dtd-msg .who{display:block;font-size:11px;font-weight:650;color:var(--ink2);margin:0 4px 3px}
      .dtd-msg .bub{display:inline-block;padding:9px 12px;border-radius:16px;background:var(--fill);white-space:pre-wrap}
      .dtd-msg.twin,.dtd-msg.owner{justify-self:end;text-align:right}
      .dtd-msg.twin .bub{background:#efe7fa;text-align:left}.dtd-msg.owner .bub{background:var(--ink);color:#fff;text-align:left}
      .dtd-rate{display:flex;gap:6px;justify-content:flex-end;margin-top:5px;flex-wrap:wrap}
      .dtd-rate button{border:0;border-radius:999px;padding:4px 10px;font-size:12px;font-weight:650;background:var(--fill);color:var(--ink2);cursor:pointer}
      .dtd-rate button.on{background:var(--ink);color:#fff}
      .dtd-fix{display:flex;gap:6px;margin-top:6px}
      .dtd-fix input{flex:1;min-width:0;border:0;border-radius:10px;background:var(--fill);padding:8px 10px;font:inherit;font-size:13px;outline:none}
      .dtd-fix button{border:0;border-radius:10px;padding:8px 10px;background:var(--accent);color:#fff;font-size:13px;font-weight:650;cursor:pointer}
      .dtd-said{font-size:12px;color:var(--accent);margin-top:4px}
      .dtd-foot{border-top:.5px solid var(--line);padding:10px 14px 14px;background:#fff}
      .dtd-foot .row{display:flex;gap:8px;align-items:flex-end}
      .dtd-foot textarea{flex:1;min-width:0;min-height:42px;max-height:110px;border:0;border-radius:12px;background:var(--fill);padding:10px 12px;font:inherit;font-size:14px;resize:vertical;outline:none}
      .dtd-foot .send{border:0;border-radius:12px;padding:11px 14px;background:var(--ink);color:#fff;font-size:14px;font-weight:650;cursor:pointer;flex:0 0 auto}
      .dtd-foot .hint{font-size:11px;color:var(--ink2);margin:6px 2px 0}
      .dtd-meet{border:0;border-radius:999px;padding:7px 12px;background:rgba(23,114,246,.1);color:var(--accent);font-size:13px;font-weight:650;cursor:pointer;flex:0 0 auto}
      @media(max-width:640px){.dtd{flex-direction:column;align-items:stretch;padding:16px}.dtd-open{width:100%}.dtd-sheet{padding:0;align-items:flex-end}.dtd-panel{border-radius:20px 20px 0 0;max-height:94vh}}
    `;
  }

  function twinAgo(iso) {
    const t = iso ? new Date(iso).getTime() : 0;
    if (!t) return "";
    const m = Math.max(0, Math.round((Date.now() - t) / 60000));
    if (m < 1) return copy("just now", "刚刚", "剛剛");
    if (m < 60) return copy(`${m} min ago`, `${m} 分钟前`, `${m} 分鐘前`);
    const h = Math.round(m / 60);
    if (h < 24) return copy(`${h} h ago`, `${h} 小时前`, `${h} 小時前`);
    return copy(`${Math.round(h / 24)} d ago`, `${Math.round(h / 24)} 天前`, `${Math.round(h / 24)} 天前`);
  }

  async function mountTwinDaily(doc, api) {
    const token = authUserToken();
    const hero = doc.querySelector(".darlink-home-hero");
    if (!token || !hero || doc.querySelector(".dtd")) return;
    const res = await getJSON(`/api/twin/inbox?user_token=${encodeURIComponent(token)}`);
    if (!res || !res.ok || doc.querySelector(".dtd") || !hero.isConnected) return;
    appendStyle(doc, "twin-daily", twinDailyCss());
    const items = res.items || [];
    const card = doc.createElement("section");
    card.className = "dtd";
    card.setAttribute("data-darlink-local-control", "true");
    if (items.length) {
      const headline = res.visitors_24h
        ? copy(`${res.visitors_24h} classmates chatted with your twin today`, `今天有 ${res.visitors_24h} 位同学和你的分身聊过`, `今天有 ${res.visitors_24h} 位同學和你的分身聊過`)
        : copy(`${res.visitors_total} classmates have chatted with your twin`, `已经有 ${res.visitors_total} 位同学和你的分身聊过`, `已經有 ${res.visitors_total} 位同學和你的分身聊過`);
      const waiting = items.filter((i) => i.waiting).length;
      const sub = waiting
        ? copy(`${waiting} of them replied to you in person — they are waiting.`, `${waiting} 位在等你本人回复。`, `${waiting} 位在等你本人回覆。`)
        : res.unrated
          ? copy(`${res.unrated} replies are waiting for you to say whether they sound like you.`, `${res.unrated} 句回复等你看看像不像你，越校准越像你。`, `${res.unrated} 句回覆等你看看像不像你，越校準越像你。`)
          : copy("All rated — your twin is getting more like you.", "都评过了，分身越来越像你了。", "都評過了，分身越來越像你了。");
      card.innerHTML = `<div class="dtd-left"><span class="dtd-kicker">${copy("Twin daily", "分身日报", "分身日報")}</span><h3>${headline}</h3><p>${sub}</p>
          <div class="dtd-faces">${items.slice(0, 5).map((i) => `<span>${escapeHtml((i.visitor.name || "同").slice(0, 1))}</span>`).join("")}</div></div>
        <button type="button" class="dtd-open">${copy("See the chats", "看看聊了啥", "看看聊了啥")}</button>`;
    } else {
      card.innerHTML = `<div class="dtd-left"><span class="dtd-kicker">${copy("Twin daily", "分身日报", "分身日報")}</span>
        <h3>${copy("Your twin is out on the plaza, waiting for its first chat", "你的分身已经在广场上等同学来聊了", "你的分身已經在廣場上等同學來聊了")}</h3>
        <p>${copy("Chat with Xiaoda and take a daily stance so it sounds more like you. You will see every chat here.", "多和小搭聊几句、每天表个态，分身会更像你；有人来聊时这里会告诉你。", "多和小搭聊幾句、每天表個態，分身會更像你；有人來聊時這裡會告訴你。")}</p></div>`;
    }
    hero.after(card);
    card.querySelector(".dtd-open")?.addEventListener("click", () => openTwinInbox(doc, api));
  }

  async function openTwinInbox(doc, api, sessionId = "") {
    const token = authUserToken();
    if (!token) return;
    appendStyle(doc, "twin-daily", twinDailyCss());
    watchSheetHistory(doc, ".dtd-sheet");
    doc.querySelector(".dtd-sheet")?.remove();
    const sheet = doc.createElement("div");
    sheet.className = "dtd-sheet";
    sheet.setAttribute("data-darlink-local-control", "true");
    sheet.innerHTML = `<section class="dtd-panel" role="dialog" aria-modal="true"></section>`;
    doc.body.appendChild(sheet);
    const panel = sheet.querySelector(".dtd-panel");
    sheet.addEventListener("click", (e) => { if (e.target === sheet || e.target.closest(".dtd-x")) sheet.remove(); });

    const showList = async () => {
      panel.innerHTML = `<div class="dtd-head"><b>${copy("Twin daily", "分身日报", "分身日報")}</b><button type="button" class="dtd-x" aria-label="close">×</button></div>
        <div class="dtd-scroll"><div class="dtd-intro">${copy("Your twin chats with classmates for you. Tell it whether it sounds like you — rate a reply or rewrite it the way you would say it, and it learns. You can also reply in person.", "你的分身在替你和同学聊天。看看它说得像不像你：点「像我」「不像我」，或者直接改成你会说的话，分身会学；也可以亲自回对方。", "你的分身在替你和同學聊天。看看它說得像不像你：點「像我」「不像我」，或者直接改成你會說的話，分身會學；也可以親自回對方。")}</div>
        <div data-list>${copy("Loading…", "正在加载…", "正在載入…")}</div></div>`;
      const res = await getJSON(`/api/twin/inbox?user_token=${encodeURIComponent(token)}`);
      const list = panel.querySelector("[data-list]");
      if (!list) return;
      const items = (res && res.items) || [];
      if (!items.length) { list.innerHTML = `<div class="dtd-intro">${copy("No chats yet.", "还没有同学来聊。", "還沒有同學來聊。")}</div>`; return; }
      list.innerHTML = items.map((i) => `<button type="button" class="dtd-item" data-sid="${escapeHtml(i.session_id)}">
          <span class="av">${escapeHtml((i.visitor.name || "同").slice(0, 1))}</span>
          <span class="mid"><b>${escapeHtml(i.visitor.name)}</b><small>${escapeHtml([i.visitor.school, twinAgo(i.last_at)].filter(Boolean).join(" · "))}</small>
            <span class="pv">${escapeHtml(((i.preview || []).slice(-1)[0] || {}).text || "")}</span></span>
          ${i.waiting ? `<span class="dtd-badge wait">${copy("Waiting for you", "等你回", "等你回")}</span>` : i.unrated ? `<span class="dtd-badge">${copy(`${i.unrated} to rate`, `${i.unrated} 句待评`, `${i.unrated} 句待評`)}</span>` : ""}
        </button>`).join("");
      list.addEventListener("click", (e) => { const b = e.target.closest("[data-sid]"); if (b) showThread(b.dataset.sid); });
    };

    const rateHtml = (m) => {
      const v = m.feedback && m.feedback.verdict;
      return `<div class="dtd-rate" data-mid="${m.id}">
          <button type="button" data-v="like" class="${v === "like" ? "on" : ""}">${copy("Sounds like me", "像我", "像我")}</button>
          <button type="button" data-v="unlike" class="${v === "unlike" ? "on" : ""}">${copy("Not me", "不像我", "不像我")}</button>
          <button type="button" data-v="fix" class="${v === "fix" ? "on" : ""}">${copy("I'd say…", "我会这么说", "我會這麼說")}</button></div>
        ${v === "fix" && m.feedback.correction ? `<div class="dtd-said">${copy("You'd say", "你会说", "你會說")}：${escapeHtml(m.feedback.correction)}</div>` : ""}`;
    };

    const showThread = async (sid) => {
      panel.innerHTML = `<div class="dtd-head"><button type="button" class="dtd-back" aria-label="back">‹</button><div><b data-name></b><small data-school></small></div>
          <button type="button" class="dtd-meet" hidden>${copy("Get to know", "想认识 TA", "想認識 TA")}</button><button type="button" class="dtd-x" aria-label="close">×</button></div>
        <div class="dtd-scroll"><div class="dtd-msgs">${copy("Loading…", "正在加载…", "正在載入…")}</div></div>
        <div class="dtd-foot"><div class="row"><textarea maxlength="500" placeholder="${copy("Reply in person…", "亲自回 TA…", "親自回 TA…")}"></textarea><button type="button" class="send">${copy("Send", "发送", "發送")}</button></div>
          <div class="hint">${copy("They will see it marked as you in person; your twin stays quiet for 15 minutes.", "对方会看到「本人」标记；你回复后分身会安静 15 分钟，不抢话。", "對方會看到「本人」標記；你回覆後分身會安靜 15 分鐘，不搶話。")}</div></div>`;
      panel.querySelector(".dtd-back").addEventListener("click", showList);
      const res = await getJSON(`/api/twin/inbox/thread?session_id=${encodeURIComponent(sid)}&user_token=${encodeURIComponent(token)}`);
      const box = panel.querySelector(".dtd-msgs");
      if (!box) return;
      if (!res || !res.ok) { box.textContent = copy("This chat is unavailable.", "这段聊天打不开了。", "這段聊天打不開了。"); return; }
      const v = res.visitor || {};
      panel.querySelector("[data-name]").textContent = v.name || "";
      panel.querySelector("[data-school]").textContent = [v.school, v.major].filter(Boolean).join(" · ");
      const meet = panel.querySelector(".dtd-meet");
      if (v.profile_id) {
        meet.hidden = false;
        meet.addEventListener("click", () => { sheet.remove(); openIcebreaker(v.profile_id, { twinName: v.name }, api); });
      }
      const who = { visitor: v.name || copy("Them", "对方", "對方"), twin: copy("Your twin", "你的分身", "你的分身"), owner: copy("You", "我本人", "我本人") };
      const msgHtml = (m) => `<div class="dtd-msg ${m.role}"><span class="who">${escapeHtml(who[m.role] || "")}</span><span class="bub">${escapeHtml(m.text)}</span>${m.role === "twin" ? rateHtml(m) : ""}</div>`;
      box.innerHTML = res.messages.map(msgHtml).join("");
      const scroller = panel.querySelector(".dtd-scroll");
      scroller.scrollTop = scroller.scrollHeight;
      box.addEventListener("click", async (e) => {
        const btn = e.target.closest(".dtd-rate button");
        if (btn) {
          const rate = btn.closest(".dtd-rate");
          const mid = Number(rate.dataset.mid);
          if (btn.dataset.v === "fix") {
            if (rate.nextElementSibling?.classList.contains("dtd-fix")) return;
            rate.insertAdjacentHTML("afterend", `<div class="dtd-fix"><input maxlength="200" placeholder="${copy("How would you say it?", "你会怎么说？", "你會怎麼說？")}"><button type="button">${copy("Save", "保存", "保存")}</button></div>`);
            rate.nextElementSibling.querySelector("input").focus();
            return;
          }
          const r = await postJSON("/api/twin/feedback", { user_token: token, message_id: mid, verdict: btn.dataset.v });
          if (r && r.ok) rate.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === btn));
          return;
        }
        const save = e.target.closest(".dtd-fix button");
        if (save) {
          const fix = save.closest(".dtd-fix");
          const rate = fix.previousElementSibling;
          const text = fix.querySelector("input").value.trim();
          if (!text) return;
          save.disabled = true;
          const r = await postJSON("/api/twin/feedback", { user_token: token, message_id: Number(rate.dataset.mid), verdict: "fix", correction: text });
          save.disabled = false;
          if (r && r.ok) {
            rate.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x.dataset.v === "fix"));
            fix.outerHTML = `<div class="dtd-said">${copy("You'd say", "你会说", "你會說")}：${escapeHtml(text)} · ${copy("your twin will learn this", "分身会照这个学", "分身會照這個學")}</div>`;
          }
        }
      });
      const input = panel.querySelector(".dtd-foot textarea");
      panel.querySelector(".dtd-foot .send").addEventListener("click", async (e) => {
        const sendBtn = e.currentTarget;
        const text = input.value.trim();
        if (!text) return;
        sendBtn.disabled = true;
        const r = await postJSON("/api/twin/reply", { user_token: token, session_id: sid, text });
        sendBtn.disabled = false;
        if (r && r.ok) {
          input.value = "";
          box.insertAdjacentHTML("beforeend", msgHtml(r.message));
          scroller.scrollTop = scroller.scrollHeight;
        }
      });
    };

    if (sessionId) showThread(sessionId); else showList();
  }


  async function enhanceHome(doc, api) {
    const seq = ++homeEnhanceSeq;
    injectStyle(doc, sharedCss() + homeDiscoveryCss() + profileModalCss() + tongpinCss());
    const synced = await syncOnboardingProfileFromServer();
    if (seq !== homeEnhanceSeq) return;
    await ensureMultiPathPlazaPublished(synced?.publishedPaths || []);
    if (seq !== homeEnhanceSeq) return;
    await fetchPlazaFeed(true);
    if (seq !== homeEnhanceSeq) return;
    normalizeStoredProfileTwinName();
    const sidebar = myTwinSidebarMarkup();
    const twinName = sidebar.twinName;
    const profile = read(STORAGE.profile, {});
    const profileCards = Array.isArray(profile.cards) ? profile.cards : [];
    doc.body.className = "darlink-home-discovery-body darlink-page-polished darlink-page-home-luminous-dashboard-refined-v4";
    doc.body.innerHTML = `
      ${renderHomeTopbar("discover")}
      <main class="darlink-home-shell">
        <section class="darlink-home-hero">
          <div>
            <span>${copy("Discovery", "发现", "發現")}</span>
            <h1>${copy("Find people on your wavelength.", "找到和你同频的人。", "找到和你同頻的人。")}</h1>
            <p>${copy("Every twin here belongs to a real student. Chat with the twin first; if it clicks, meet the person.", "每个分身背后都是一位真实的同学。先和 TA 的分身聊几句，聊得来再认识真人。", "每個分身背後都是一位真實的同學。先和 TA 的分身聊幾句，聊得來再認識真人。")}</p>
          </div>
        </section>
        <section class="darlink-home-grid">
          <section class="darlink-home-plaza">
            <div class="darlink-section-head">
              <div>
                <span>${copy("Digital Human Plaza", "分身广场", "分身廣場")}</span>
                <h2>${copy("Closest first, plus a few surprises", "同频的优先，也留一些随机遇见", "同頻的優先，也留一些隨機遇見")}</h2>
              </div>
              <div class="darlink-plaza-tools">
                <button type="button" class="darlink-plaza-refresh" data-action="refresh-plaza" data-darlink-local-control="true" aria-label="${copy("Refresh plaza", "刷新分身广场", "刷新分身廣場")}">${materialIconSvg("refresh")}</button>
                <div class="darlink-plaza-filters" aria-label="${copy("Digital human filters", "分身标签筛选", "分身標籤篩選")}">
                  ${["all", "study", "social", "romance"].map((key) => `<button type="button" class="${key === "all" ? "is-active" : ""}" data-filter="${key}" data-darlink-local-control="true">${categoryLabel(key)}</button>`).join("")}
                </div>
              </div>
            </div>
            <div class="darlink-home-plaza-scroll">
              ${plazaItemsForFilter("all").map(renderPlazaCard).join("")}
            </div>
          </section>
          <aside class="darlink-my-twin">
            <div class="darlink-my-twin-orb is-avatar"><img alt="" src="${escapeHtml(currentUserAvatarSrc() || avatarDataUri(currentUserInitials(), SELF_COLORS))}"></div>
            <span>${copy("Digital human alias", "分身代号", "分身代號")}</span>
            <h2>${escapeHtml(twinName)}</h2>
            <div class="darlink-my-profile-tags">${sidebar.tagsMarkup}</div>
            <div class="darlink-my-path-stack">${sidebar.sectionsMarkup}</div>
            <button type="button" class="darlink-refine-btn" data-darlink-flow-target="${api.page.xiaodaChat}">
              ${copy("Chat with Xiaoda · your twin learns from it", "和小搭聊聊 · 越聊分身越像你", "和小搭聊聊 · 越聊分身越像你")}
              ${materialIconSvg("arrow_forward")}
            </button>
          </aside>
        </section>
      </main>
      ${profileModalMarkup(profileCards)}
    `;


    bindLangSwitch(doc.querySelector(".darlink-standard-topbar"));
    bindPlazaControls(doc, api);
    bindProfileModal(doc);
  }

  function enhanceDigitalPlaza(doc) {
    const t = tr();
    const sidePanel = [...doc.querySelectorAll(".md\\:col-span-4.flex.flex-col.gap-8")].find((node) => node.textContent.includes("Campus Pulse") || node.textContent.includes("分身广场") || node.textContent.includes("分身廣場"));
    if (!sidePanel || sidePanel.dataset.digitalPlaza) return;
    sidePanel.dataset.digitalPlaza = "true";
    sidePanel.innerHTML = `
      <div class="ethereal-card rounded-3xl p-8 flex flex-col justify-between h-full darlink-digital-plaza-card">
        <div>
          <div class="flex justify-between items-center mb-6">
            <h3 class="font-headline-md text-on-surface">${t.plazaTitle}</h3>
            <span class="material-symbols-outlined text-tertiary">diversity_1</span>
          </div>
          <div class="space-y-6">
            <div>
              <div class="flex justify-between mb-2 text-label-sm text-on-surface-variant">
                <span>${t.plazaMetric}</span>
                <span class="font-bold text-primary">92%</span>
              </div>
              <div class="h-3 w-full bg-surface-container-high rounded-full overflow-hidden p-0.5 border border-white/50">
                <div class="h-full w-[92%] bg-gradient-to-r from-primary via-tertiary to-secondary rounded-full"></div>
              </div>
            </div>
            <p class="text-label-sm text-on-surface-variant italic leading-relaxed">${t.plazaQuote}</p>
            <div class="darlink-plaza-avatars">
              ${["A", "S", "M", "L"].map((initial) => `<span>${initial}</span>`).join("")}
            </div>
          </div>
          <div class="darlink-plaza-new-twin">
            <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-tertiary-container to-white flex items-center justify-center text-white shadow-inner">
              <span class="material-symbols-outlined" style="font-variation-settings: 'FILL' 1;">psychology</span>
            </div>
            <div>
              <p class="text-label-sm text-tertiary font-bold uppercase tracking-wider">${t.plazaNew}</p>
              <h4 class="text-headline-md text-on-surface">${t.plazaName}</h4>
              <p class="text-on-surface-variant font-body-sm mt-1">${t.plazaBody}</p>
            </div>
          </div>
        </div>
        <div class="mt-8 pt-6 border-t border-white/20">
          <a class="text-primary font-label-lg flex items-center gap-1 hover:gap-2 transition-all" href="#">
            ${t.plazaCta}
            <span class="material-symbols-outlined text-[18px]">chevron_right</span>
          </a>
        </div>
      </div>
    `;
  }

  function markModuleChatTargets(doc, configs, type = "module") {
    const isChatControl = (button) => {
      const text = (button.textContent || "").toLowerCase();
      return /chat|initiate|聊天|對話|对话|連線|连线/.test(text) || button.querySelector("[data-icon='chat_bubble'], [data-icon='chat'], .material-symbols-outlined");
    };
    configs.forEach((config) => {
      const heading = Array.from(doc.querySelectorAll("h1,h2,h3,h4,strong"))
        .find((node) => (node.textContent || "").toLowerCase().includes(config.needle.toLowerCase()));
      let card = null;
      let cursor = heading;
      while (cursor && cursor !== doc.body) {
        if (cursor.querySelector && Array.from(cursor.querySelectorAll("button, a")).some(isChatControl)) {
          card = cursor;
          break;
        }
        cursor = cursor.parentElement;
      }
      const match = card || Array.from(doc.querySelectorAll("article, .plaza-card, .glass-card, .glass-layer-2, .glass-panel, div"))
        .find((node) => (node.textContent || "").toLowerCase().includes(config.needle.toLowerCase()) && (node.textContent || "").length < 1600);
      card = match?.closest("article, .plaza-card, .glass-card, .glass-layer-2") || match;
      if (!card) return;
      card.dataset.darlinkChatId = config.id;
      card.dataset.darlinkChatType = type;
      card.querySelectorAll("button, a").forEach((button) => {
        if (isChatControl(button)) {
          button.dataset.darlinkChatId = config.id;
          button.dataset.darlinkChatType = type;
        }
      });
    });
  }

  // ---- Stance cards ("表个态") inside the self chat: quick opinions that distil the twin ----
  function stanceCardCss() {
    return `
      .darlink-stance-card{max-width:min(520px,92%)!important;padding:16px 16px 14px!important;background:#fff!important;border:.5px solid rgba(0,0,0,.08)!important;
        box-shadow:0 1px 2px rgba(0,0,0,.04),0 8px 22px rgba(0,0,0,.06)!important;border-radius:18px!important;color:#1d1d1f!important;white-space:normal!important}
      .darlink-stance-kicker{font-size:12px;font-weight:600;color:#1772f6;letter-spacing:.02em}
      .darlink-stance-q{margin:6px 0 4px;font-size:17px;font-weight:650;line-height:1.4;letter-spacing:-.01em}
      .darlink-stance-bg{font-size:13px;line-height:1.5;color:#6e6e73}
      .darlink-stance-reason{width:100%;margin:12px 0 0;padding:10px 12px;border-radius:12px;border:.5px solid rgba(0,0,0,.12);background:#f5f5f7;font-size:14px;outline:none}
      .darlink-stance-reason:focus{border-color:rgba(23,114,246,.5);box-shadow:0 0 0 3px rgba(23,114,246,.12)}
      .darlink-stance-options{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
      .darlink-stance-options button{border:0;border-radius:999px;padding:9px 14px;background:rgba(23,114,246,.1);color:#0e5fd8;font-size:14px;font-weight:600;cursor:pointer;
        transition:transform .12s ease,background .2s ease}
      .darlink-stance-options button:hover{background:rgba(23,114,246,.18)}
      .darlink-stance-options button:active{transform:scale(.97)}
      .darlink-stance-results{display:grid;gap:8px;margin-top:12px}
      .darlink-stance-bar{position:relative;overflow:hidden;border-radius:10px;background:#f5f5f7;padding:8px 12px;font-size:14px;display:flex;justify-content:space-between;gap:10px}
      .darlink-stance-bar i{position:absolute;inset:0 auto 0 0;background:rgba(23,114,246,.12);transition:width .6s cubic-bezier(.25,.1,.25,1)}
      .darlink-stance-bar.is-mine i{background:rgba(23,114,246,.28)}
      .darlink-stance-bar span,.darlink-stance-bar b{position:relative}
      .darlink-stance-bar.is-mine span{font-weight:650}
      .darlink-stance-verdict{margin-top:10px;font-size:13px;color:#1772f6;font-weight:600}
      .darlink-stance-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
      .darlink-stance-actions button{border:0;border-radius:999px;padding:8px 13px;font-size:13px;font-weight:600;cursor:pointer;background:#f5f5f7;color:#1d1d1f}
      .darlink-stance-actions button.primary{background:#1772f6;color:#fff}
      .darlink-stance-actions button[disabled]{opacity:.55;cursor:default}
      .darlink-stance-take{margin-top:12px;padding:12px;border-radius:12px;background:#f5f5f7;font-size:14px;line-height:1.55}
      .darlink-stance-take textarea{width:100%;min-height:64px;border:0;background:transparent;font:inherit;resize:vertical;outline:none}
      .darlink-stance-source{display:block;margin-top:10px;font-size:11px;color:#8e8e93;text-decoration:none}
      .darlink-stance-source:hover{text-decoration:underline}
    `;
  }

  function mountStanceCard(doc, { messages, sendToTwin } = {}) {
    if (!messages) return;
    appendStyle(doc, "stance-card", stanceCardCss());
    const token = authUserToken();
    if (!token) return;
    const skipped = [];

    const showCard = async () => {
      const res = await getJSON(`/api/stances/next?user_token=${encodeURIComponent(token)}&skip=${encodeURIComponent(skipped.join(","))}`);
      if (!res || !res.ok || !res.card) return;
      const card = res.card;
      const node = doc.createElement("div");
      node.className = "darlink-free-message ai darlink-stance-card";
      node.setAttribute("data-darlink-local-control", "true");
      node.innerHTML = `
        <div class="darlink-stance-kicker">${copy("Quick take", "表个态", "表個態")}</div>
        <div class="darlink-stance-q">${escapeHtml(card.question)}</div>
        ${card.background ? `<div class="darlink-stance-bg">${escapeHtml(card.background)}</div>` : ""}
        <input class="darlink-stance-reason" maxlength="120" placeholder="${copy("Add one line why (optional)", "补一句理由（可选）", "補一句理由（可選）")}">
        <div class="darlink-stance-options">${card.options.map((o, i) => `<button type="button" data-i="${i}">${escapeHtml(o)}</button>`).join("")}</div>
        <div class="darlink-stance-actions"><button type="button" data-act="skip">${copy("Another one", "换一题", "換一題")}</button></div>
        ${card.source_url ? `<a class="darlink-stance-source" href="${escapeHtml(card.source_url)}" target="_blank" rel="noopener noreferrer">${copy("See the discussion", "看看大家怎么说", "看看大家怎麼說")} ›</a>` : ""}`;
      messages.appendChild(node);
      messages.scrollTop = messages.scrollHeight;

      node.querySelector('[data-act="skip"]').addEventListener("click", () => {
        skipped.push(card.topic_key);
        node.remove();
        showCard();
      });

      node.querySelector(".darlink-stance-options").addEventListener("click", async (event) => {
        const button = event.target.closest("button[data-i]");
        if (!button) return;
        const index = Number(button.dataset.i);
        const reason = (node.querySelector(".darlink-stance-reason").value || "").trim();
        node.querySelectorAll(".darlink-stance-options button").forEach((b) => { b.disabled = true; });
        const saved = await postJSON("/api/stances/answer", { user_token: token, topic_key: card.topic_key, option_index: index, reason });
        if (!saved || !saved.ok) {
          node.querySelectorAll(".darlink-stance-options button").forEach((b) => { b.disabled = false; });
          return;
        }
        const mine = saved.options[index] || { pct: 0 };
        const verdict = saved.total <= 1
          ? copy("You're the first to answer this one.", "你是第一个表态的人。", "你是第一個表態的人。")
          : mine.pct >= 50
            ? copy(`You're with ${mine.pct}% of people.`, `你和 ${mine.pct}% 的人站在一边。`, `你和 ${mine.pct}% 的人站在一邊。`)
            : copy(`Minority view: only ${mine.pct}% agree with you.`, `少数派！只有 ${mine.pct}% 的人和你一样。`, `少數派！只有 ${mine.pct}% 的人和你一樣。`);
        node.querySelector(".darlink-stance-reason").remove();
        node.querySelector(".darlink-stance-options").outerHTML = `<div class="darlink-stance-results">${saved.options.map((o, i) => `
          <div class="darlink-stance-bar${i === index ? " is-mine" : ""}"><i style="width:0%"></i><span>${escapeHtml(o.label)}</span><b>${o.pct}%</b></div>`).join("")}</div>
          <div class="darlink-stance-verdict">${verdict}</div>`;
        window.setTimeout(() => {
          node.querySelectorAll(".darlink-stance-bar i").forEach((bar, i) => { bar.style.width = `${saved.options[i].pct}%`; });
        }, 30);
        const actions = node.querySelector(".darlink-stance-actions");
        actions.innerHTML = `
          <button type="button" class="primary" data-act="take">${copy("Let my twin comment", "让分身写条评论", "讓分身寫條評論")}</button>
          <button type="button" data-act="more">${copy("Next topic", "再来一题", "再來一題")}</button>`;
        actions.querySelector('[data-act="more"]').addEventListener("click", () => showCard());
        actions.querySelector('[data-act="take"]').addEventListener("click", async (ev) => {
          const takeButton = ev.currentTarget;
          takeButton.disabled = true;
          takeButton.textContent = copy("Writing…", "分身正在写…", "分身正在寫…");
          const take = await postJSON("/api/twin/take", { user_token: token, topic_key: card.topic_key, kind: "comment" });
          takeButton.remove();
          if (!take || !take.ok) return;
          const box = doc.createElement("div");
          box.className = "darlink-stance-take";
          box.innerHTML = `<textarea maxlength="300">${escapeHtml(take.text)}</textarea>
            <div class="darlink-stance-actions">
              <button type="button" class="primary" data-act="post">${copy("Post to community", "发到社区", "發到社群")}</button>
              <button type="button" data-act="copy">${copy("Copy", "复制", "複製")}</button>
            </div>`;
          actions.before(box);
          box.querySelector('[data-act="copy"]').addEventListener("click", async (e2) => {
            try { await navigator.clipboard.writeText(box.querySelector("textarea").value); e2.currentTarget.textContent = copy("Copied", "已复制", "已複製"); } catch (_error) { /* ignore */ }
          });
          box.querySelector('[data-act="post"]').addEventListener("click", async (e2) => {
            const postButton = e2.currentTarget;
            postButton.disabled = true;
            const text = box.querySelector("textarea").value.trim();
            const posted = await postJSON("/api/community/posts", {
              user_token: token,
              body: `${card.question}\n${text}`,
              tags: [copy("QuickTake", "表个态", "表個態")],
            });
            postButton.textContent = posted && posted.ok ? copy("Posted", "已发到社区", "已發到社群") : copy("Failed, try again", "发送失败，再试一次", "發送失敗，再試一次");
            if (!(posted && posted.ok)) postButton.disabled = false;
          });
        });
        if (sendToTwin) {
          const option = card.options[index];
          sendToTwin(copy(
            `On "${card.question}" I pick "${option}"${reason ? `: ${reason}` : "."}`,
            `关于「${card.question}」，我站「${option}」${reason ? `：${reason}` : "。"}`,
            `關於「${card.question}」，我站「${option}」${reason ? `：${reason}` : "。"}`,
          ));
        }
      });
    };
    showCard();
  }

  function enhanceExploreChat(doc, api) {
    injectStyle(doc, sharedCss() + exploreChatCss());
    const profile = read(STORAGE.profile, {});
    normalizeStoredProfileTwinName();
    const twinName = twinDisplayName(profile.twinName || buildDigitalHumanName(profile.cards || []));
    doc.title = "Darlink - Refine Digital Human";
    doc.body.className = "darlink-avatar-refine-body darlink-page-polished darlink-page-chat-explore-potential-with-ai-twin";
    doc.body.innerHTML = `
      <main class="darlink-avatar-refine-shell darlink-avatar-refine-shell--chat-only">
        <section class="darlink-avatar-chat">
          <header>
            <div>
              <strong>${escapeHtml(twinName)}</strong>
              <p>${copy("Chat with your own digital human — the more you talk, the more it becomes you.", "和你自己的分身对话，越聊越像你。", "和你自己的分身對話，越聊越像你。")}</p>
            </div>
            <label class="darlink-mood-control" data-darlink-local-control="true">
              <span>${copy("Status", "状态", "狀態")}</span>
              <select aria-label="${copy("Personal mood status", "个人状态心情", "個人狀態心情")}" data-darlink-local-control="true">
                <option>${copy("Open to chat", "开放聊天", "開放聊天")}</option>
                <option>${copy("Focused", "专注中", "專注中")}</option>
                <option>${copy("Relaxed", "放松状态", "放鬆狀態")}</option>
                <option>${copy("Low social energy", "低社交电量", "低社交電量")}</option>
              </select>
            </label>
          </header>
          <div class="darlink-avatar-refine-note">${copy("Avatar upload lives in Personal Profile.", "头像上传已移到个人档案。", "頭像上傳已移到個人檔案。")} <button type="button" class="darlink-inline-link" data-darlink-flow-target="${api.page.profile}" data-darlink-local-control="true">${copy("Go to profile", "去个人档案", "去個人檔案")}</button></div>
          <div class="darlink-avatar-messages" id="darlinkAvatarMessages">
            <div class="darlink-free-message ai">${copy("Hi — talk to me like you normally would. If I don't sound like you, just say so and I'll adjust.", "嗨，就像平时跟自己聊天一样——哪不像你就直接说，我会改。", "嗨，就像平時跟自己聊天一樣——哪不像你就直接說，我會改。")}</div>
          </div>
          <form class="darlink-avatar-input" id="darlinkAvatarForm">
            <input id="darlinkAvatarText" autocomplete="off" placeholder="${copy("Say something to your digital human...", "和你的分身说点什么...", "和你的分身說點什麼...")}">
            <button type="submit" data-darlink-local-control="true" aria-label="${copy("Send", "发送", "發送")}">${materialIconSvg("send")}</button>
          </form>
        </section>
      </main>
    `;
    const form = doc.querySelector("#darlinkAvatarForm");
    const input = doc.querySelector("#darlinkAvatarText");
    const messages = doc.querySelector("#darlinkAvatarMessages");
    const thinkingLabel = copy(`${twinName} is thinking`, `${twinName}正在思考`, `${twinName}正在思考`);
    let token = 0;
    let selfSessionId = read(STORAGE.selfChatSession, null);

    const appendAi = (text) => {
      messages.insertAdjacentHTML("beforeend", `<div class="darlink-free-message ai" style="white-space:pre-wrap">${escapeHtml(text)}</div>`);
      messages.scrollTop = messages.scrollHeight;
    };
    const appendUser = (text) => {
      messages.insertAdjacentHTML("beforeend", `<div class="darlink-free-message user">${escapeHtml(text)}</div>`);
      messages.scrollTop = messages.scrollHeight;
    };

    async function loadSelfChatHistory() {
      if (!selfSessionId) return false;
      const hist = await getJSON(`/api/self-chat/history/${encodeURIComponent(selfSessionId)}`);
      if (!hist?.ok || !Array.isArray(hist.messages) || !hist.messages.length) return false;
      messages.innerHTML = "";
      hist.messages.forEach((m) => {
        const text = (m.text || "").trim();
        if (!text) return;
        if (m.role === "user") appendUser(text);
        else appendAi(text);
      });
      return true;
    }

    async function startSelfSession() {
      const userToken = authUserToken();
      if (!userToken) return { reason: "auth_required" };
      const res = await postJSON("/api/self-chat/start", { user_token: userToken });
      if (res && res.ok && res.session_id) {
        selfSessionId = res.session_id;
        write(STORAGE.selfChatSession, selfSessionId);
        return { ok: true };
      }
      return res || { reason: "start_failed" };
    }

    // the twin answers anything sent through here (stance cards use it, and it counts for distillation)
    const sendToTwin = async (text) => {
      appendUser(text);
      messages.insertAdjacentHTML("beforeend", `<div class="darlink-free-message ai thinking">${thinkingLabel}<span></span><span></span><span></span></div>`);
      messages.scrollTop = messages.scrollHeight;
      if (!selfSessionId) {
        const started = await startSelfSession();
        if (!started.ok) {
          messages.querySelector(".thinking")?.remove();
          return;
        }
      }
      const res = await postJSON("/api/self-chat/message", { session_id: selfSessionId, text });
      messages.querySelector(".thinking")?.remove();
      appendAi(res && res.ok && res.reply ? res.reply : aiErrorMessage(res));
    };

    // 进屏先建立/复用自聊会话，并拉取历史记录
    (async () => {
      const res = await startSelfSession();
      if (res.ok) {
        await loadSelfChatHistory();
        mountStanceCard(doc, { messages, sendToTwin });
        return;
      }
      if (res.reason === "auth_required") {
        appendAi(copy("Please log in first to chat with your digital human.", "请先登录，再和你的分身对话。", "請先登入，再和你的分身對話。"));
      } else if (res.reason === "not_distilled_yet") {
        appendAi(res.message || copy("I need to know you a bit more first. Finish the questionnaire and chat with a few AI figures, then come back.", "我还需要更了解你一点。先完成问卷、多和几个AI人物聊聊，再回来找我吧。", "我還需要更了解你一點。先完成問卷、多和幾個AI人物聊聊，再回來找我吧。"));
      } else {
        appendAi(copy("Could not start the chat right now. Please try again later.", "暂时无法开始对话，请稍后再试。", "暫時無法開始對話，請稍後再試。"));
      }
    })();

    form?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const value = normalize(input.value);
      if (!value) return;
      const currentToken = ++token;
      input.value = "";
      messages.querySelector(".thinking")?.remove();
      appendUser(value);
      messages.insertAdjacentHTML("beforeend", `<div class="darlink-free-message ai thinking">${thinkingLabel}<span></span><span></span><span></span></div>`);
      messages.scrollTop = messages.scrollHeight;

      if (!selfSessionId) {
        const started = await startSelfSession();
        if (!started.ok) {
          if (currentToken !== token) return;
          messages.querySelector(".thinking")?.remove();
          if (started.reason === "auth_required") appendAi(copy("Please log in first.", "请先登录。", "請先登入。"));
          else if (started.reason === "not_distilled_yet") appendAi(started.message || copy("I need to know you a bit more first.", "我还需要更了解你一点，先完成问卷、多聊几句再来。", "我還需要更了解你一點，先完成問卷、多聊幾句再來。"));
          else appendAi(copy("Could not start the chat.", "暂时无法开始对话。", "暫時無法開始對話。"));
          return;
        }
      }

      const res = await postJSON("/api/self-chat/message", { session_id: selfSessionId, text: value });
      if (currentToken !== token) return;
      messages.querySelector(".thinking")?.remove();
      appendAi(res && res.ok && res.reply ? res.reply : aiErrorMessage(res));
      input.focus();
    });
  }

  function enhanceDiscoveryModule(doc, page) {
    appendStyle(doc, "module-discovery", discoveryModuleCss());
    normalizeStandardTopBar(doc, "discover");
    replaceTextSnippets(doc, pageSnippetTranslations(page));
    const configs = {
      discovery_study_sync_ai_twins_refined_avatars: [
        { needle: "Astra Chen", id: "study-astra" },
        { needle: "Elara Vance", id: "study-elara" },
        { needle: "Julian Reed", id: "study-julian" },
      ],
      discovery_culinary_match_ai_twins_refined_avatars: [
        { needle: "Leo", id: "culinary-leo" },
        { needle: "Sarah", id: "culinary-sarah" },
        { needle: "Marcus", id: "culinary-marcus" },
        { needle: "Elena", id: "culinary-elena" },
      ],
      discovery_deep_romance_ai_twins_refined_avatars: [
        { needle: "Elias Vance", id: "romance-elias" },
        { needle: "Lyra Chen", id: "romance-lyra" },
        { needle: "Julian Thorne", id: "romance-julian" },
      ],
    }[page] || [];
    markModuleChatTargets(doc, configs);

    if (page === "discovery_culinary_match_ai_twins_refined_avatars" || page === "discovery_deep_romance_ai_twins_refined_avatars") {
      doc.querySelectorAll("aside").forEach((aside) => aside.remove());
      doc.body.classList.add("darlink-no-module-sidebar");
      doc.querySelectorAll("main").forEach((main) => {
        main.classList.add("darlink-module-main-expanded");
      });
    }
  }

  function enhanceDigitalPlazaPage(doc, api) {
    injectStyle(doc, sharedCss() + homeDiscoveryCss());
    doc.body.className = "darlink-home-discovery-body darlink-page-polished darlink-page-digital-human-plaza-resonance";
    doc.body.innerHTML = `
      ${renderHomeTopbar("discover")}
      <main class="darlink-home-shell">
        <section class="darlink-home-plaza">
          <div class="darlink-section-head">
            <div>
              <span>${copy("Digital Human Plaza", "分身广场", "分身廣場")}</span>
              <h2>${copy("A stable scroll space for every digital human.", "为所有分身准备的稳定下滑空间。", "為所有分身準備的穩定下滑空間。")}</h2>
            </div>
            <div class="darlink-plaza-tools">
              <button type="button" class="darlink-plaza-refresh" data-action="refresh-plaza" data-darlink-local-control="true" aria-label="${copy("Refresh plaza", "刷新分身广场", "刷新分身廣場")}">${materialIconSvg("refresh")}</button>
              <div class="darlink-plaza-filters" aria-label="${copy("Digital human filters", "分身标签筛选", "分身標籤篩選")}">
                ${["all", "study", "social", "romance"].map((key) => `<button type="button" class="${key === "all" ? "is-active" : ""}" data-filter="${key}" data-darlink-local-control="true">${categoryLabel(key)}</button>`).join("")}
              </div>
            </div>
          </div>
          <div class="darlink-home-plaza-scroll">
            ${plazaItemsForFilter("all").map(renderPlazaCard).join("")}
          </div>
        </section>
      </main>
    `;
    bindPlazaControls(doc, api);
    bindLangSwitch(doc.querySelector(".darlink-standard-topbar"));
    fetchPlazaFeed(true).then(() => {
      const list = doc.querySelector(".darlink-home-plaza-scroll");
      const filters = doc.querySelector(".darlink-plaza-filters");
      if (!list) return;
      const filter = filters?.querySelector(".is-active")?.dataset.filter || "all";
      const items = plazaItemsForFilter(filter);
      list.innerHTML = items.length
        ? items.map(renderPlazaCard).join("")
        : `<div class="darlink-plaza-empty">${copy("No digital humans in this category yet.", "这个分类下还没有分身。", "這個分類下還沒有分身。")}</div>`;
    });
  }

  function matchingLiveCss() {
    return `
      .glowing-sphere-3d{cursor:pointer}
      .glowing-sphere-3d .darlink-self-label{display:block;max-width:78px;text-align:center;font-size:clamp(13px,1.5vw,18px)!important;line-height:1.12!important;letter-spacing:0!important;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;word-break:break-word}
      .darlink-match-lines{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:10;overflow:visible}
      .darlink-live-line{stroke-linecap:round;filter:drop-shadow(0 0 5px rgba(108,182,255,.34));animation:darlinkLinePulse 2.8s ease-in-out infinite}
      .darlink-live-line.is-selected{filter:drop-shadow(0 0 8px rgba(143,193,255,.5))}
      @keyframes darlinkLinePulse{0%,100%{opacity:.34}50%{opacity:.76}}
      .darlink-match-node-wrap{position:absolute;z-index:22;display:flex;flex-direction:column;align-items:center;gap:6px;width:122px;min-height:104px;transform:translate(-50%,-50%);pointer-events:auto;--node-size:54px}
      .darlink-match-node{position:relative;width:var(--node-size);height:var(--node-size);border-radius:999px;border:2px solid rgba(255,255,255,.72);display:grid;place-items:center;cursor:pointer;color:#fff;font-weight:950;background:linear-gradient(135deg,var(--from,#1772f6),var(--to,#8fc1ff));box-shadow:0 9px 22px rgba(23,114,246,.34);transition:transform .18s ease,box-shadow .18s ease,border-color .18s ease;overflow:hidden}
      .darlink-match-node img{width:100%;height:100%;object-fit:cover;display:block}
      .darlink-match-node span{font-size:13px;letter-spacing:0}
      .darlink-match-node-wrap:hover .darlink-match-node{transform:scale(1.08);box-shadow:0 14px 30px rgba(23,114,246,.42)}
      .darlink-match-node-wrap.is-selected .darlink-match-node{border-color:#fff;box-shadow:0 0 0 3px rgba(196,220,255,.85),0 12px 28px rgba(23,114,246,.46)}
      .darlink-node-score{position:absolute;top:calc(var(--node-size) - 17px);left:50%;transform:translateX(8px);z-index:24;min-width:34px;text-align:center;background:#121212;color:#fff;font-size:10px;line-height:1;padding:5px 7px;border-radius:999px;border:1px solid rgba(255,255,255,.78);box-shadow:0 7px 16px rgba(17,28,45,.24);white-space:nowrap;pointer-events:none}
      .darlink-match-name{max-width:118px;min-height:30px;padding:4px 8px;border-radius:10px;background:rgba(255,255,255,.78);backdrop-filter:blur(10px);color:#121212;font-size:11px;font-weight:850;line-height:1.18;text-align:center;box-shadow:0 7px 18px rgba(31,42,68,.12);overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;word-break:break-word;pointer-events:none}
      .darlink-match-empty{width:100%;text-align:center;color:#444444;font-size:14px;padding:22px 8px;line-height:1.6}
      .darlink-match-insight{background:rgba(255,255,255,.45);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.4);border-radius:16px;padding:14px 16px;display:flex;align-items:flex-start;gap:14px}
      .darlink-match-insight .darlink-insight-ic{background:rgba(196,220,255,.4);padding:8px;border-radius:999px;flex:0 0 auto;color:#1772f6;display:grid;place-items:center}
      .darlink-match-insight h4{margin:0 0 2px;font-size:14px;color:#121212;font-weight:800}
      .darlink-match-insight p{margin:0;font-size:12px;color:#444444;line-height:1.5}
      .darlink-match-portrait{width:112px;height:112px;border-radius:999px;overflow:hidden;border:4px solid rgba(255,255,255,.7);box-shadow:0 12px 30px rgba(31,42,68,.2);margin:0 auto 16px;background:linear-gradient(135deg,var(--from,#1772f6),var(--to,#8fc1ff))}
      .darlink-match-portrait img{width:100%;height:100%;object-fit:cover;display:block}
      .darlink-self-tags{display:flex;flex-wrap:wrap;gap:7px;justify-content:center;margin:12px 0 0}
      .darlink-self-tags span{border-radius:999px;background:linear-gradient(135deg,#e5efff,#dff4ff);color:#175199;padding:6px 10px;font-size:12px;font-weight:850}
      .darlink-match-status{margin:0 0 18px;color:#175199;font-size:13px;font-weight:850;text-align:center}
      .darlink-self-summary{width:100%;border-radius:18px;background:rgba(255,255,255,.54);border:1px solid rgba(255,255,255,.56);padding:14px 16px;margin:0 0 16px}
      .darlink-self-summary strong{display:block;color:#121212;font-size:14px;margin-bottom:5px}
      .darlink-self-summary p{margin:0;color:#444444;font-size:12px;line-height:1.55}`;
  }

  // 网络图上头像的固定坐标（top%, left%, 尺寸px），最多渲染 10 个候选
  const MATCH_NODE_POSITIONS = [
    { t: 28, l: 32, s: 58 }, { t: 68, l: 25, s: 52 }, { t: 72, l: 78, s: 58 },
    { t: 15, l: 55, s: 46 }, { t: 50, l: 15, s: 46 }, { t: 85, l: 45, s: 46 },
    { t: 40, l: 88, s: 46 }, { t: 20, l: 82, s: 46 }, { t: 60, l: 40, s: 46 },
    { t: 34, l: 65, s: 46 },
  ];

  function matchReasonInsight(reason) {
    if (reason && reason.indexOf("shared_category:") === 0) {
      const cat = reason.split(":")[1] || "";
      return { icon: "interests", title: copy("Same interests", "兴趣相投", "興趣相投"), desc: copy(`You're both into ${cat}.`, `你们都关注「${cat}」。`, `你們都關注「${cat}」。`) };
    }
    if (reason && reason.indexOf("stance_agree:") === 0) {
      const n = reason.split(":")[1] || "";
      return { icon: "psychology", title: copy("Like-minded", "观点契合", "觀點契合"), desc: copy(`You took the same side on ${n} topics.`, `你们在 ${n} 个话题上站在同一边。`, `你們在 ${n} 個話題上站在同一邊。`) };
    }
    if (reason && reason.indexOf("stance_differ:") === 0) {
      const n = reason.split(":")[1] || "";
      return { icon: "join_inner", title: copy("Good debate partner", "能聊出火花", "能聊出火花"), desc: copy(`You disagree on ${n} topics — plenty to talk about.`, `你们在 ${n} 个话题上看法不同，有的聊。`, `你們在 ${n} 個話題上看法不同，有的聊。`) };
    }
    if (reason && reason.indexOf("shared_tags:") === 0) {
      const tags = reason.split(":")[1] || "";
      return { icon: "interests", title: copy("Shared interests", "共同兴趣", "共同興趣"), desc: copy(`You both care about ${tags}.`, `你们都关注「${tags}」。`, `你們都關注「${tags}」。`) };
    }
    if (reason === "shared_interests") {
      return { icon: "interests", title: copy("Shared interests", "共同兴趣", "共同興趣"), desc: copy("You both flagged overlapping interests and tags.", "你们标注了重叠的兴趣与标签。", "你們標注了重疊的興趣與標籤。") };
    }
    if (reason === "personality_similar") {
      return { icon: "psychology", title: copy("Similar personality", "性格相似", "性格相似"), desc: copy("Your thinking and communication styles are close.", "你们的思维与沟通风格很接近。", "你們的思維與溝通風格很接近。") };
    }
    if (reason === "personality_complementary") {
      return { icon: "join_inner", title: copy("Complementary personality", "性格互补", "性格互補"), desc: copy("Your styles balance each other and add new angles.", "你们的风格互补，可能带来新视角。", "你們的風格互補，可能帶來新視角。") };
    }
    if (reason && reason.indexOf("same_intent") === 0) {
      const intent = reason.split(":")[1] || "";
      const descByIntent = {
        study: copy("You're both here to find study partners.", "你们都在找学习搭子。", "你們都在找學習搭子。"),
        social: copy("You both want to expand your social circle.", "你们都想拓展社交圈。", "你們都想拓展社交圈。"),
        romance: copy("You're both open to romantic connections.", "你们都对恋爱开放。", "你們都對戀愛開放。"),
      };
      return { icon: "target", title: copy("Same intent", "目标一致", "目標一致"), desc: descByIntent[intent] || copy("You share the same intent on Darlink.", "你们在 Darlink 上的意图一致。", "你們在 Darlink 上的意圖一致。") };
    }
    return null;
  }

  function buildMatchInsights(match) {
    const cards = (match.reasons || []).map(matchReasonInsight).filter(Boolean);
    if (!cards.length) {
      cards.push(Number(match.score || 0) >= 40
        ? { icon: "hub", title: copy("Similar profiles", "画像相近", "畫像相近"), desc: copy("Your profiles read alike overall.", "你们的整体画像比较接近。", "你們的整體畫像比較接近。") }
        : { icon: "hub", title: copy("Not much overlap yet", "交集还不多", "交集還不多"), desc: copy("Few shared tags so far — let your twins chat and see.", "目前共同标签不多，可以先让分身聊聊看。", "目前共同標籤不多，可以先讓分身聊聊看。") });
    }
    return cards.slice(0, 3).map((c) => `<div class="darlink-match-insight">
      <div class="darlink-insight-ic"><span class="material-symbols-outlined text-[20px]" data-icon="${c.icon}">${c.icon}</span></div>
      <div><h4>${escapeHtml(c.title)}</h4><p>${escapeHtml(c.desc)}</p></div>
    </div>`).join("");
  }

  function displayInitials(name, fallback = "DL") {
    const cleaned = normalize(name).replace(/[^\p{L}\p{N}]/gu, "");
    return (cleaned ? cleaned.slice(0, 2).toUpperCase() : fallback).slice(0, 3);
  }

  function uniqueTags(values) {
    const out = [];
    (values || []).forEach((value) => {
      const tag = normalize(value);
      if (tag && !out.includes(tag)) out.push(tag);
    });
    return out;
  }

  function asArray(value) {
    return Array.isArray(value) ? value : [];
  }

  function selfSummaryFromProfile(res) {
    const auth = read(STORAGE.auth, null) || {};
    const localProfile = read(STORAGE.profile, {}) || {};
    const onboarding = res?.onboarding || {};
    const questionnaire = onboarding.questionnaire || read(STORAGE.questionnaire, {}) || {};
    const cards = asArray(res?.cards || onboarding.cards || localProfile.cards);
    const twinName = twinDisplayName(res?.twinName || onboarding.twinName || localProfile.twinName || "");
    const nickname = normalize(questionnaire.nickname || onboarding.nickname || localProfile.nickname || "");
    const emailName = normalize((auth.email || currentUserEmail() || "").split("@")[0]);
    const name = nickname || twinName || emailName || copy("You", "你", "你");
    const firstCard = cards[0] || {};
    const cardTags = cards.flatMap((card) => asArray(card?.tags));
    const tags = uniqueTags([...asArray(res?.twinTags || onboarding.twinTags || localProfile.twinTags), ...cardTags]).slice(0, 4);
    return {
      name,
      twinName,
      title: firstCard.title || twinName || copy("Digital twin profile", "分身画像", "分身畫像"),
      body: firstCard.body || copy("Your profile is ready for resonance matching.", "你的画像已准备好参与共振匹配。", "你的畫像已準備好參與共振匹配。"),
      tags,
      school: questionnaire.school || "",
      grade: questionnaire.grade || "",
      major: questionnaire.majorDirection || questionnaire.major || "",
      profileId: res?.plaza_profile_id || "",
      initials: displayInitials(name),
      colors: ["#1772f6", "#6cb6ff"],
      avatar: res?.avatar || userUploadedAvatarSrc(),
      ready: Boolean(res?.ok || cards.length || twinName || nickname),
    };
  }

  // 把匹配候选写入 plaza 缓存，保证进入聊天时能解析到正确的名字/头像
  function cacheMatchProfiles(matches) {
    const cache = getPlazaFeedCache();
    const byId = new Map((cache.real_users || []).map((u) => [u.id, u]));
    matches.forEach((m) => {
      byId.set(m.profile_id, {
        id: m.profile_id,
        type: "user_twin",
        name: m.card.name,
        title: m.card.title,
        body: m.card.body,
        tags: m.card.tags || [],
        initials: m.card.initials || "DT",
        colors: m.card.colors || ["#1772f6", "#8fc1ff"],
        avatar: m.card.avatar || "",
        category: m.intent || "social",
      });
    });
    write(STORAGE.plazaFeed, { real_users: Array.from(byId.values()), demo_users: cache.demo_users || [], fetchedAt: cache.fetchedAt || Date.now() });
  }

  // 带回知乎: Zhihu has no publish API, so we draft; the user edits, copies and posts it themselves.
  function zhihuAnswerCss() {
    return `
      .dza-open{margin-right:8px}
      .dza-modal{position:fixed;inset:0;z-index:300;background:rgba(18,18,18,.55);display:grid;place-items:center;padding:16px}
      .dza-box{background:#fff;border-radius:8px;width:min(640px,96vw);max-height:92vh;overflow:auto;padding:20px;display:flex;flex-direction:column;gap:12px;box-shadow:0 8px 30px rgba(0,0,0,.2)}
      .dza-box h3{margin:0;font-size:18px;color:#121212;display:flex;align-items:center;gap:8px}
      .dza-box h3 i{font-style:normal;display:inline-grid;place-items:center;width:22px;height:22px;border-radius:5px;background:#1772f6;color:#fff;font-size:13px}
      .dza-box p{margin:0;color:#8590a6;font-size:13px;line-height:1.6}
      .dza-list{display:flex;flex-direction:column;gap:6px}
      .dza-q{display:flex;gap:10px;align-items:flex-start;text-align:left;border:1px solid #ebebeb;border-radius:6px;padding:10px 12px;background:#fff;cursor:pointer}
      .dza-q:hover,.dza-q.is-on{border-color:#1772f6;background:rgba(23,114,246,.04)}
      .dza-q b{display:block;color:#121212;font-size:14px;font-weight:600;line-height:1.5}.dza-q small{color:#8590a6;font-size:12px}
      .dza-url{width:100%;height:36px;border:1px solid #ebebeb;border-radius:4px;padding:0 10px;font-size:13px}
      .dza-text{width:100%;min-height:280px;border:1px solid #ebebeb;border-radius:6px;padding:12px;font-size:15px;line-height:1.7;color:#121212;resize:vertical}
      .dza-acts{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
      .dza-acts button,.dza-acts a{display:inline-flex;align-items:center;height:34px;padding:0 14px;border-radius:4px;font-size:14px;font-weight:600;cursor:pointer;text-decoration:none;border:1px solid #1772f6}
      .dza-acts .is-primary{background:#1772f6;color:#fff}.dza-acts .is-ghost{background:#fff;color:#1772f6}.dza-acts .is-plain{border-color:#ebebeb;background:#fff;color:#444}
      .dza-acts button:disabled{opacity:.6;cursor:wait}
      .dza-status{color:#175199;font-size:13px;min-height:18px}
    `;
  }

  async function openZhihuAnswerDraft(doc, getSessionId) {
    appendStyle(doc, "zhihu-answer", zhihuAnswerCss());
    const token = authUserToken();
    const sessionId = getSessionId();
    const modal = doc.createElement("div");
    modal.className = "dza-modal";
    modal.innerHTML = `<div class="dza-box" role="dialog"><h3><i>知</i>${copy("Turn this chat into a Zhihu answer", "带回知乎", "帶回知乎")}</h3><p>${copy("Loading questions…", "正在找这次聊天能回答的知乎问题…", "正在找這次聊天能回答的知乎問題…")}</p></div>`;
    doc.body.appendChild(modal);
    const box = modal.querySelector(".dza-box");
    const close = () => modal.remove();
    modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
    const res = await getJSON(`/api/zhihu/answer-targets?user_token=${encodeURIComponent(token)}&session_id=${encodeURIComponent(sessionId || "")}`);
    const targets = res?.ok ? res.targets || [] : [];
    let picked = targets[0] || null;
    box.innerHTML = `
      <h3><i>知</i>${copy("Turn this chat into a Zhihu answer", "带回知乎", "帶回知乎")}</h3>
      <p>${copy("Pick the question to answer. Darlink drafts it in your voice from this chat; you edit it and post it on Zhihu yourself.", "选一个要回答的知乎问题。Darlink 会按你的口吻，把这次聊天整理成回答草稿；你改好后自己发到知乎。", "選一個要回答的知乎問題。Darlink 會按你的口吻，把這次聊天整理成回答草稿；你改好後自己發到知乎。")}</p>
      <div class="dza-list">${targets.map((t, i) => `<button type="button" class="dza-q${i === 0 ? " is-on" : ""}" data-i="${i}"><div><b>${escapeHtml(t.title)}</b><small>${escapeHtml(t.why || "")}</small></div></button>`).join("")}</div>
      <input class="dza-url" placeholder="${copy("Or paste a Zhihu question link", "或者粘贴一个知乎问题链接 https://www.zhihu.com/question/...", "或者貼上一個知乎問題連結 https://www.zhihu.com/question/...")}">
      <div class="dza-status" role="status">${res?.ok && !res.messages ? copy("Chat a little first, then come back.", "先聊几句再来整理吧。", "先聊幾句再來整理吧。") : ""}</div>
      <div class="dza-acts">
        <button type="button" class="is-plain" data-close>${copy("Close", "关闭", "關閉")}</button>
        <button type="button" class="is-primary" data-draft>${copy("Draft the answer", "生成回答草稿", "生成回答草稿")}</button>
      </div>`;
    const status = box.querySelector(".dza-status");
    box.querySelector("[data-close]").addEventListener("click", close);
    box.querySelectorAll(".dza-q").forEach((btn) => btn.addEventListener("click", () => {
      box.querySelectorAll(".dza-q").forEach((b) => b.classList.remove("is-on"));
      btn.classList.add("is-on");
      picked = targets[Number(btn.dataset.i)];
      box.querySelector(".dza-url").value = "";
    }));
    box.querySelector("[data-draft]").addEventListener("click", async (event) => {
      const pasted = box.querySelector(".dza-url").value.trim();
      const target = pasted ? { url: pasted, title: "" } : picked;
      if (!target?.url) {
        status.textContent = copy("Pick a question or paste a link.", "先选一个问题，或粘贴问题链接。", "先選一個問題，或貼上問題連結。");
        return;
      }
      event.currentTarget.disabled = true;
      status.textContent = copy("Drafting… this takes a few seconds.", "正在整理成回答，需要几秒钟…", "正在整理成回答，需要幾秒鐘…");
      const draft = await postJSON("/api/zhihu/draft-answer", { user_token: token, session_id: sessionId || "", question_url: target.url, question_title: target.title || "" });
      if (!draft?.ok) {
        event.currentTarget.disabled = false;
        status.textContent = draft?.reason === "no_chat"
          ? copy("Say a few things in this chat first.", "这次聊天里你还没说什么，先聊几句吧。", "這次聊天裡你還沒說什麼，先聊幾句吧。")
          : draft?.reason === "bad_question_url"
            ? copy("That isn't a Zhihu question link.", "这不是知乎问题链接。", "這不是知乎問題連結。")
            : copy("Couldn't draft it. Please try again.", "没有生成成功，请再试一次。", "沒有生成成功，請再試一次。");
        return;
      }
      showZhihuDraft(box, target, draft, close);
    });
  }

  function showZhihuDraft(box, target, draft, close) {
    box.innerHTML = `
      <h3><i>知</i>${copy("Your answer draft", "回答草稿", "回答草稿")}</h3>
      <p>${escapeHtml(target.title || draft.question_url)}${draft.answers_seen ? copy(` · read ${draft.answers_seen} existing answers`, ` · 参考了这个问题下的 ${draft.answers_seen} 个回答`, ` · 參考了這個問題下的 ${draft.answers_seen} 個回答`) : ""}</p>
      <textarea class="dza-text">${escapeHtml(draft.draft)}</textarea>
      <p>${copy("Edit it, then copy and paste it into the answer box on Zhihu. Darlink never posts for you. With the Darlink browser extension, you can also fill it in from the question page.", "改好后点「复制并打开知乎」，在问题页点「写回答」粘贴即可。Darlink 不会替你发布；装了 Darlink 浏览器插件的话，也可以在问题页直接填入。", "改好後點「複製並打開知乎」，在問題頁點「寫回答」貼上即可。Darlink 不會替你發布；裝了 Darlink 瀏覽器外掛的話，也可以在問題頁直接填入。")}</p>
      <div class="dza-status" role="status"></div>
      <div class="dza-acts">
        <button type="button" class="is-plain" data-close>${copy("Close", "关闭", "關閉")}</button>
        <button type="button" class="is-ghost" data-copy>${copy("Copy", "复制", "複製")}</button>
        <button type="button" class="is-primary" data-go>${copy("Copy and open Zhihu", "复制并打开知乎", "複製並打開知乎")}</button>
      </div>`;
    const text = box.querySelector(".dza-text");
    const status = box.querySelector(".dza-status");
    const copyText = async () => {
      try {
        await (box.ownerDocument.defaultView.navigator.clipboard || navigator.clipboard).writeText(text.value);
        status.textContent = copy("Copied.", "已复制。", "已複製。");
        return true;
      } catch (_) {
        text.select();
        status.textContent = copy("Select all and copy (Ctrl/Cmd + C).", "请全选后手动复制（Ctrl/Cmd + C）。", "請全選後手動複製（Ctrl/Cmd + C）。");
        return false;
      }
    };
    box.querySelector("[data-close]").addEventListener("click", close);
    box.querySelector("[data-copy]").addEventListener("click", copyText);
    box.querySelector("[data-go]").addEventListener("click", async () => {
      await copyText();
      window.open(draft.question_url, "_blank", "noopener");
    });
  }

  // 「你和TA的契合度」: a picture card (canvas → PNG) people can save or share.
  function fitCardCss() {
    return `
      .darlink-fitcard-btn{width:100%;display:flex;align-items:center;justify-content:center;gap:6px;height:40px;margin:0 0 12px;border-radius:4px;border:1px solid #1772f6;background:#fff;color:#1772f6;font-size:14px;font-weight:600;cursor:pointer}
      .darlink-fitcard-btn:hover{background:rgba(23,114,246,.06)}
      .dfc-modal{position:fixed;inset:0;z-index:300;background:rgba(18,18,18,.55);display:grid;place-items:center;padding:20px}
      .dfc-box{background:#fff;border-radius:8px;padding:16px;max-width:min(420px,94vw);max-height:94vh;display:flex;flex-direction:column;gap:12px;box-shadow:0 8px 30px rgba(0,0,0,.2)}
      .dfc-box img{width:100%;height:auto;max-height:70vh;object-fit:contain;border-radius:6px;border:1px solid #ebebeb}
      .dfc-acts{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}
      .dfc-acts a,.dfc-acts button{display:inline-flex;align-items:center;height:34px;padding:0 14px;border-radius:4px;font-size:14px;font-weight:600;cursor:pointer;text-decoration:none;border:1px solid #1772f6}
      .dfc-acts .is-primary{background:#1772f6;color:#fff}.dfc-acts .is-ghost{background:#fff;color:#1772f6}.dfc-acts .is-plain{border-color:#ebebeb;background:#fff;color:#444}
      .dfc-tip{margin:0;color:#8590a6;font-size:12px}
    `;
  }

  function drawFitCard(self, m) {
    const W = 1080, H = 1350;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const g = canvas.getContext("2d");
    const font = (size, weight = 400) => `${weight} ${size}px "PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans CJK SC",sans-serif`;
    const wrap = (text, x, y, maxW, lineH, maxLines) => {
      const chars = Array.from(String(text || ""));
      let line = "", lines = 0;
      for (let i = 0; i < chars.length; i += 1) {
        const test = line + chars[i];
        if (g.measureText(test).width > maxW && line) {
          lines += 1;
          if (lines === maxLines) { g.fillText(`${line.slice(0, -1)}…`, x, y); return y + lineH; }
          g.fillText(line, x, y);
          y += lineH;
          line = chars[i];
        } else line = test;
      }
      if (line) { g.fillText(line, x, y); y += lineH; }
      return y;
    };
    const round = (x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); };
    // background
    g.fillStyle = "#f6f6f6"; g.fillRect(0, 0, W, H);
    const top = g.createLinearGradient(0, 0, W, 420);
    top.addColorStop(0, "#0b2a5b"); top.addColorStop(1, "#1772f6");
    g.fillStyle = top; g.fillRect(0, 0, W, 460);
    g.fillStyle = "rgba(255,255,255,.85)"; g.font = font(34, 600); g.textAlign = "left";
    g.fillText("Darlink", 80, 110);
    g.font = font(30); g.fillStyle = "rgba(255,255,255,.7)";
    g.fillText(copy("Our twins talked first", "我们的分身先聊过了", "我們的分身先聊過了"), 80, 160);
    // card
    g.fillStyle = "#fff"; round(60, 230, W - 120, H - 330, 16); g.fill();
    // avatars
    const avatar = (cx, name, colors) => {
      const grad = g.createLinearGradient(cx - 80, 320, cx + 80, 480);
      grad.addColorStop(0, colors?.[0] || "#1772f6"); grad.addColorStop(1, colors?.[1] || "#6cb6ff");
      g.fillStyle = grad; g.beginPath(); g.arc(cx, 400, 80, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "#fff"; g.lineWidth = 8; g.stroke();
      g.fillStyle = "#fff"; g.font = font(58, 700); g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(Array.from(String(name || "?")).slice(0, 2).join(""), cx, 404);
      g.textBaseline = "alphabetic";
    };
    avatar(W / 2 - 120, self.name, self.colors);
    avatar(W / 2 + 120, m.card?.name, m.card?.colors);
    g.fillStyle = "#1772f6"; g.font = font(52, 700); g.textAlign = "center";
    g.fillText("×", W / 2, 418);
    g.fillStyle = "#121212"; g.font = font(42, 700);
    g.fillText(`${self.name}  ×  ${m.card?.name || ""}`, W / 2, 548);
    // score
    const score = Math.max(0, Math.min(100, Math.round(Number(m.score || 0))));
    g.fillStyle = "#1772f6"; g.font = font(130, 800);
    g.fillText(`${score}%`, W / 2, 698);
    g.fillStyle = "#8590a6"; g.font = font(30, 500);
    g.fillText(copy("match", "契合度", "契合度"), W / 2, 746);
    g.fillStyle = "#ebebeb"; round(160, 772, W - 320, 16, 8); g.fill();
    g.fillStyle = "#1772f6"; round(160, 772, Math.max(16, (W - 320) * score / 100), 16, 8); g.fill();
    // an easy first line for the two of them
    const sharedTag = (m.reasons || []).find((r) => String(r).startsWith("shared_tags:"));
    const topic = sharedTag ? String(sharedTag).slice(12).split("、")[0] : (m.card?.tags || [])[0];
    let y = 900;
    if (topic) {
      g.fillStyle = "rgba(23,114,246,.08)"; round(140, 820, W - 280, 86, 12); g.fill();
      g.fillStyle = "#175199"; g.font = font(32, 600); g.textAlign = "center";
      g.fillText(copy(`Start with: ${topic}`, `第一句可以从「${topic}」聊起`, `第一句可以從「${topic}」聊起`), W / 2, 875);
      y = 980;
    }
    // reasons
    const insights = (m.reasons || []).map(matchReasonInsight).filter(Boolean).slice(0, 3);
    if (!insights.length) insights.push({ title: copy("Similar profiles", "画像相近", "畫像相近"), desc: copy("Your profiles read alike overall.", "你们的整体画像比较接近。", "你們的整體畫像比較接近。") });
    g.textAlign = "left";
    insights.forEach((c) => {
      g.fillStyle = "#1772f6"; g.beginPath(); g.arc(160, y - 11, 8, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#121212"; g.font = font(32, 700); g.fillText(c.title, 188, y);
      g.fillStyle = "#444"; g.font = font(28);
      wrap(c.desc, 188, y + 44, W - 360, 40, 1);
      y += 104;
    });
    // footer
    g.textAlign = "center"; g.fillStyle = "#8590a6"; g.font = font(28);
    g.fillText(copy("Darlink · meet real classmates through AI", "Darlink · 用 AI 认识真实的同学", "Darlink · 用 AI 認識真實的同學"), W / 2, H - 50);
    return canvas;
  }

  function openFitCard(doc, self, m) {
    if (!m) return;
    appendStyle(doc, "fit-card", fitCardCss());
    const canvas = drawFitCard(self || {}, m);
    const url = canvas.toDataURL("image/png");
    const fileName = `darlink-${(m.card?.name || "match").replace(/[\\/:*?"<>|\s]+/g, "")}.png`;
    const modal = doc.createElement("div");
    modal.className = "dfc-modal";
    modal.innerHTML = `
      <div class="dfc-box" role="dialog" aria-label="${escapeHtml(copy("Match card", "契合度卡片", "契合度卡片"))}">
        <img alt="" src="${url}">
        <p class="dfc-tip">${copy("Save it, or share it with them to say hi.", "保存下来，或者发给TA当作打招呼。", "保存下來，或者發給TA當作打招呼。")}</p>
        <div class="dfc-acts">
          <button type="button" class="is-plain" data-dfc-close>${copy("Close", "关闭", "關閉")}</button>
          <button type="button" class="is-ghost" data-dfc-share hidden>${copy("Share", "分享", "分享")}</button>
          <a class="is-primary" href="${url}" download="${escapeHtml(fileName)}">${copy("Save image", "保存图片", "保存圖片")}</a>
        </div>
      </div>`;
    doc.body.appendChild(modal);
    const close = () => modal.remove();
    modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
    modal.querySelector("[data-dfc-close]").addEventListener("click", close);
    const shareBtn = modal.querySelector("[data-dfc-share]");
    canvas.toBlob((blob) => {
      if (!blob) return;
      const file = new File([blob], fileName, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        shareBtn.hidden = false;
        shareBtn.addEventListener("click", () => navigator.share({ files: [file], title: copy("Our match", "我们的契合度", "我們的契合度") }).catch(() => {}));
      }
    }, "image/png");
  }

  // 知乎同好: classmates who care about the same things, and Zhihu authors writing about them.
  function zhihuPeopleCss() {
    return `
      .dzp{margin:24px 0 8px;background:#fff;border-radius:8px;box-shadow:0 1px 3px rgba(18,18,18,.1);padding:20px 22px}
      .dzp-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap}
      .dzp-head h2{margin:0;font-size:18px;font-weight:700;color:#121212;display:flex;align-items:center;gap:8px}
      .dzp-head h2 i{font-style:normal;display:inline-grid;place-items:center;width:22px;height:22px;border-radius:5px;background:#1772f6;color:#fff;font-size:13px}
      .dzp-head p{margin:0;color:#8590a6;font-size:13px}
      .dzp-topics{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 4px}
      .dzp-topics span{padding:3px 10px;border-radius:999px;background:rgba(23,114,246,.08);color:#175199;font-size:12px;font-weight:600}
      .dzp-sec{margin-top:16px}.dzp-sec h3{margin:0 0 10px;font-size:14px;font-weight:700;color:#444}
      .dzp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px}
      .dzp-card{border:1px solid #ebebeb;border-radius:8px;padding:14px;display:flex;flex-direction:column;gap:8px;min-width:0}
      .dzp-who{display:flex;align-items:center;gap:10px;min-width:0}
      .dzp-av{flex:0 0 40px;width:40px;height:40px;border-radius:6px;object-fit:cover;background:linear-gradient(135deg,#1772f6,#6cb6ff);color:#fff;display:grid;place-items:center;font-weight:700;font-size:14px;overflow:hidden}
      .dzp-who b{display:block;color:#121212;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .dzp-who small{display:block;color:#8590a6;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
      .dzp-tag{display:inline-block;margin-left:6px;padding:0 6px;border-radius:3px;background:rgba(23,114,246,.1);color:#1772f6;font-size:11px;font-weight:600;vertical-align:middle}
      .dzp-why{margin:0;color:#444;font-size:13px;line-height:1.6}
      .dzp-why a{color:#175199;text-decoration:none}.dzp-why a:hover{text-decoration:underline}
      .dzp-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:auto}
      .dzp-acts a,.dzp-acts button{display:inline-flex;align-items:center;height:30px;padding:0 12px;border-radius:4px;font-size:13px;font-weight:600;cursor:pointer;text-decoration:none;border:1px solid #1772f6}
      .dzp-acts .is-primary{background:#1772f6;color:#fff}.dzp-acts .is-ghost{background:#fff;color:#1772f6}
      .dzp-empty{color:#8590a6;font-size:13px;margin:0}
    `;
  }

  async function mountZhihuPeople(doc, api, network) {
    const token = authUserToken();
    const main = network.closest("main");
    if (!token || !main || main.querySelector(".dzp")) return;
    appendStyle(doc, "zhihu-people", zhihuPeopleCss());
    const box = doc.createElement("section");
    box.className = "dzp";
    box.innerHTML = `<div class="dzp-head"><h2><i>知</i>${copy("People who talk about what you care about", "知乎同好", "知乎同好")}</h2><p>${copy("Loading…", "正在找和你聊同样话题的人…", "正在找和你聊同樣話題的人…")}</p></div>`;
    main.appendChild(box);
    const res = await getJSON(`/api/matching/zhihu-people?user_token=${encodeURIComponent(token)}`);
    if (!res?.ok) {
      box.remove();
      return;
    }
    const initials = (name) => escapeHtml(Array.from(String(name || "?")).slice(0, 2).join(""));
    const avatar = (src, name) => src
      ? `<img class="dzp-av" src="${escapeHtml(src)}" alt="" referrerpolicy="no-referrer" loading="lazy">`
      : `<span class="dzp-av">${initials(name)}</span>`;
    const classmates = (res.classmates || []).map((p, i) => `
      <div class="dzp-card">
        <div class="dzp-who">${avatar(p.avatar, p.name)}<div><b>${escapeHtml(p.name)}${p.same_school ? `<span class="dzp-tag">${copy("Same school", "同校", "同校")}</span>` : ""}</b><small>${escapeHtml(p.school || "")}</small></div></div>
        <p class="dzp-why">${p.shared?.length ? copy(`You both care about ${p.shared.join(", ")}`, `你们都关心：${escapeHtml(p.shared.join("、"))}`, `你們都關心：${escapeHtml(p.shared.join("、"))}`) : copy("From your school", "和你同校", "和你同校")}</p>
        <div class="dzp-acts">
          <button type="button" class="is-primary" data-dzp-chat="${i}">${copy("Chat with their twin", "先和TA的分身聊聊", "先和TA的分身聊聊")}</button>
          ${p.zhihu_url ? `<a class="is-ghost" href="${escapeHtml(p.zhihu_url)}" target="_blank" rel="noopener">${copy("Their Zhihu", "TA的知乎", "TA的知乎")}</a>` : ""}
        </div>
      </div>`).join("");
    const authors = (res.authors || []).map((a) => `
      <div class="dzp-card">
        <div class="dzp-who">${avatar(a.avatar, a.name)}<div><b>${escapeHtml(a.name)}</b><small>${escapeHtml(a.badge || copy(`Writes about ${a.topic}`, `在聊「${a.topic}」`, `在聊「${a.topic}」`))}</small></div></div>
        ${a.best ? `<p class="dzp-why"><a href="${escapeHtml(a.best.url)}" target="_blank" rel="noopener">${escapeHtml(a.best.title)}</a> · ${copy(`${a.best.votes} upvotes`, `${a.best.votes} 赞同`, `${a.best.votes} 贊同`)}</p>` : ""}
        <div class="dzp-acts">
          <a class="is-ghost" href="${escapeHtml(a.profile_url)}" target="_blank" rel="noopener">${copy("Find on Zhihu", "去知乎看TA", "去知乎看TA")}</a>
        </div>
      </div>`).join("");
    const topics = (res.topics || []).map((t) => `<span>${escapeHtml(t)}</span>`).join("");
    box.innerHTML = `
      <div class="dzp-head">
        <h2><i>知</i>${copy("People who talk about what you care about", "知乎同好", "知乎同好")}</h2>
        <p>${copy("Classmates on the same topics, and Zhihu authors writing about them.", "按你的话题找人：同学可以先让分身聊，知乎作者可以去看TA的回答。", "按你的話題找人：同學可以先讓分身聊，知乎作者可以去看TA的回答。")}</p>
      </div>
      ${topics ? `<div class="dzp-topics">${topics}</div>` : ""}
      <div class="dzp-sec"><h3>${copy("Classmates", "同校 / 同好同学", "同校 / 同好同學")}</h3>
        ${classmates ? `<div class="dzp-grid">${classmates}</div>` : `<p class="dzp-empty">${copy("No classmates on these topics yet.", "暂时还没有聊同样话题的同学。", "暫時還沒有聊同樣話題的同學。")}</p>`}
      </div>
      <div class="dzp-sec"><h3>${copy("On Zhihu", "知乎上在聊这些的人", "知乎上在聊這些的人")}</h3>
        ${authors ? `<div class="dzp-grid">${authors}</div>` : `<p class="dzp-empty">${copy("Nothing found on Zhihu yet. Try again later.", "知乎上暂时没找到，稍后再看看。", "知乎上暫時沒找到，稍後再看看。")}</p>`}
      </div>`;
    box.querySelectorAll("[data-dzp-chat]").forEach((btn) => btn.addEventListener("click", () => {
      const p = (res.classmates || [])[Number(btn.dataset.dzpChat)];
      if (!p) return;
      storeChatContext("user_twin", p.profile_id);
      api?.navigate?.(api.page.matchChat, { immediate: true });
    }));
  }

  function enhanceMatching(doc, api) {
    removeMobileBottomNavigation(doc);  // the template's phone tab bar only had dead links
    appendStyle(doc, "matching-polish", matchingPolishCss());
    appendStyle(doc, "matching-live", matchingLiveCss());
    appendStyle(doc, "fit-card", fitCardCss());
    normalizeStandardTopBar(doc, "matches");
    replaceTextSnippets(doc, pageSnippetTranslations("matching"));

    const network = doc.querySelector(".glowing-sphere-3d")?.closest("section")
      || doc.querySelector("[data-darlink-match-id]")?.closest("section")
      || doc.querySelector("main section");
    const sidebarCard = doc.querySelector("aside .iridescent-frosted") || doc.querySelector("aside > div");
    if (!network || !sidebarCard) return;
    mountZhihuPeople(doc, api, network);

    const state = { matches: [], selected: -1, mode: "similar", self: selfSummaryFromProfile(null), loading: true, error: "" };

    const matchName = (m) => normalize(m?.card?.name) || copy("Campus Twin", "校园分身", "校園分身");

    const renderSelfSidebar = () => {
      const self = state.self || selfSummaryFromProfile(null);
      const colors = self.colors || ["#1772f6", "#6cb6ff"];
      const campusLine = [self.school, self.major, self.grade].filter(Boolean).join(" · ");
      const statusText = state.loading
        ? copy("Refreshing resonance network", "正在刷新共振网络", "正在刷新共振網絡")
        : state.error
          ? state.error
          : state.matches.length > MATCH_NODE_POSITIONS.length
            ? copy(
              `${MATCH_NODE_POSITIONS.length} resonant candidates lit this round · ${state.matches.length} total`,
              `本轮点亮 ${MATCH_NODE_POSITIONS.length} 位共振候选 · 共 ${state.matches.length} 位`,
              `本輪點亮 ${MATCH_NODE_POSITIONS.length} 位共振候選 · 共 ${state.matches.length} 位`,
            )
            : copy(
              `${state.matches.length} resonant candidates lit this round`,
              `本轮点亮 ${state.matches.length} 位共振候选`,
              `本輪點亮 ${state.matches.length} 位共振候選`,
            );
      sidebarCard.innerHTML = `
        <div class="darlink-match-portrait" style="--from:${colors[0]};--to:${colors[1]}">
          <img alt="${escapeHtml(self.name)}" src="${escapeHtml(profileAvatarSrc(self, self.name))}">
        </div>
        <h2 class="font-headline-md text-headline-lg text-on-surface mb-1" style="text-align:center">${escapeHtml(self.name)}</h2>
        <p class="font-label-sm text-label-sm text-on-surface-variant mb-4 flex items-center gap-1" style="justify-content:center;text-align:center">
          <span class="material-symbols-outlined text-[14px]" data-icon="person">person</span>
          <span>${escapeHtml(campusLine || copy("Your digital twin", "你的分身", "你的分身"))}</span>
        </p>
        <p class="darlink-match-status">${escapeHtml(statusText)}</p>
        <div class="darlink-self-summary">
          <strong>${escapeHtml(self.twinName || self.title)}</strong>
          <p>${escapeHtml(self.body)}</p>
          ${self.tags.length ? `<div class="darlink-self-tags">${self.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}</div>` : ""}
        </div>
        <div class="w-full flex gap-3">
          <button type="button" data-darlink-local-control="true" data-match-refresh="true" class="flex-1 bg-gradient-to-r from-primary via-secondary to-tertiary text-on-primary font-label-lg text-label-lg py-4 rounded-full shadow-lg hover:shadow-2xl hover:scale-[1.02] transition-all flex items-center justify-center gap-2">
            <span class="material-symbols-outlined text-[20px]" data-icon="refresh">refresh</span>
            ${copy("Refresh Matches", "刷新匹配", "刷新匹配")}
          </button>
        </div>`;
      bindSidebar();
    };

    const renderSidebar = () => {
      if (state.selected < 0) {
        renderSelfSidebar();
        return;
      }
      const m = state.matches[state.selected];
      if (!m) {
        sidebarCard.innerHTML = `<div class="darlink-match-empty">${escapeHtml(copy("No resonant matches yet. Finish your digital twin onboarding, then refresh.", "还没有共振的匹配。完成你的分身引导后点刷新。", "還沒有共振的匹配。完成你的分身引導後點刷新。"))}<div style="margin-top:14px"><button type="button" data-darlink-local-control="true" data-match-refresh="true" class="darlink-refine-btn">${copy("Refresh", "刷新", "刷新")} <span class="material-symbols-outlined" data-icon="refresh">refresh</span></button></div></div>`;
        bindSidebar();
        return;
      }
      const colors = m.card.colors || ["#1772f6", "#8fc1ff"];
      const locationText = m.school || (m.card.tags || []).slice(0, 2).join(" · ") || copy("Campus digital twin", "校园分身", "校園分身");
      sidebarCard.innerHTML = `
        <div class="darlink-match-portrait" style="--from:${colors[0]};--to:${colors[1]}">
          <img alt="${escapeHtml(matchName(m))}" src="${escapeHtml(profileAvatarSrc(m.card, matchName(m)))}">
        </div>
        <h2 class="font-headline-md text-headline-lg text-on-surface mb-1" style="text-align:center">${escapeHtml(matchName(m))}</h2>
        <p class="font-label-sm text-label-sm text-on-surface-variant mb-6 flex items-center gap-1" style="justify-content:center">
          <span class="material-symbols-outlined text-[14px]" data-icon="location_on">location_on</span>
          <span>${escapeHtml(locationText)}</span>
        </p>
        <div class="w-full mb-6">
          <div class="flex justify-between items-end mb-3">
            <span class="font-label-lg text-label-lg text-primary font-bold">${copy("Resonance Level", "共振度", "共振度")}</span>
            <span class="font-headline-md text-headline-md text-secondary font-bold">${Math.round(m.score)}%</span>
          </div>
          <div class="h-4 w-full bg-white/40 rounded-full overflow-hidden shadow-inner">
            <div class="h-full rounded-full liquid-progress" style="width:${Math.max(4, Math.min(100, m.score))}%"></div>
          </div>
        </div>
        <div class="w-full flex flex-col gap-3 mb-6">
          <h3 class="font-label-lg text-label-lg text-on-surface font-bold flex items-center gap-2">
            <span class="material-symbols-outlined text-[20px] text-tertiary" data-icon="psychology">psychology</span>
            ${copy("AI Insights", "AI 洞察", "AI 洞察")}
          </h3>
          ${buildMatchInsights(m)}
        </div>
        <button type="button" data-darlink-local-control="true" data-match-fitcard="true" class="darlink-fitcard-btn">
          <span class="material-symbols-outlined text-[18px]" data-icon="ios_share">ios_share</span>
          ${copy("Make a match card to share", "生成「你和TA的契合度」卡片", "生成「你和TA的契合度」卡片")}
        </button>
        <div class="w-full flex gap-3">
          <button type="button" data-darlink-local-control="true" data-match-connect="true" class="flex-1 bg-gradient-to-r from-primary via-secondary to-tertiary text-on-primary font-label-lg text-label-lg py-4 rounded-full shadow-lg hover:shadow-2xl hover:scale-[1.02] transition-all flex items-center justify-center gap-2">
            <span class="material-symbols-outlined text-[20px]" data-icon="chat_bubble">chat_bubble</span>
            ${copy("Initiate Connect", "发起连接", "發起連接")}
          </button>
          <button type="button" data-darlink-local-control="true" data-match-refresh="true" aria-label="${copy("Refresh matches", "刷新匹配", "刷新匹配")}" class="w-14 h-14 glass-layer-2 hover:bg-white/80 rounded-full flex items-center justify-center text-primary transition-all hover:scale-110 shadow-lg border border-white/50">
            <span class="material-symbols-outlined" data-icon="refresh">refresh</span>
          </button>
        </div>`;
      bindSidebar();
    };

    const openChat = (m) => {
      if (!m) return;
      storeChatContext("user_twin", m.profile_id);
      if (api && api.navigate) api.navigate(api.page.matchChat, { immediate: true });
    };

    const bindSidebar = () => {
      sidebarCard.querySelector("[data-match-fitcard]")?.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        openFitCard(doc, state.self || selfSummaryFromProfile(null), state.matches[state.selected]);
      });
      sidebarCard.querySelector("[data-match-connect]")?.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        openChat(state.matches[state.selected]);
      });
      const refreshBtn = sidebarCard.querySelector("[data-match-refresh]");
      if (refreshBtn) {
        refreshBtn.addEventListener("click", async (event) => {
          event.preventDefault();
          event.stopPropagation();
          event.stopImmediatePropagation();
          refreshBtn.classList.remove("is-refreshing");
          void refreshBtn.offsetWidth;
          refreshBtn.classList.add("is-refreshing");
          await loadMatches(true);
          window.setTimeout(() => refreshBtn.classList.remove("is-refreshing"), 760);
        });
      }
    };

    const selectMatch = (index) => {
      state.selected = index;
      network.querySelectorAll(".darlink-match-node-wrap").forEach((node) => {
        node.classList.toggle("is-selected", node.dataset.matchIndex === String(index));
      });
      renderNetwork();
      renderSidebar();
    };

    const renderNetworkLines = () => {
      network.querySelector(".darlink-match-lines")?.remove();
      const youNode = network.querySelector(".glowing-sphere-3d");
      const nodeWraps = Array.from(network.querySelectorAll(".darlink-match-node-wrap"));
      if (!youNode || !nodeWraps.length) return;
      const networkRect = network.getBoundingClientRect();
      const youRect = youNode.getBoundingClientRect();
      if (!networkRect.width || !networkRect.height || !youRect.width || !youRect.height) return;
      const centerX = youRect.left - networkRect.left + youRect.width / 2;
      const centerY = youRect.top - networkRect.top + youRect.height / 2;
      const lines = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
      lines.setAttribute("class", "darlink-match-lines");
      lines.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      lines.setAttribute("viewBox", `0 0 ${networkRect.width} ${networkRect.height}`);
      lines.setAttribute("preserveAspectRatio", "none");
      const lineMarkup = nodeWraps.map((wrap) => {
        const i = Number(wrap.dataset.matchIndex || 0);
        const target = wrap.querySelector(".darlink-match-node") || wrap;
        const targetRect = target.getBoundingClientRect();
        const targetX = targetRect.left - networkRect.left + targetRect.width / 2;
        const targetY = targetRect.top - networkRect.top + targetRect.height / 2;
        const selected = i === state.selected;
        return `<line class="darlink-live-line${selected ? " is-selected" : ""}" stroke="url(#darlinkLineGrad${i % 2})" stroke-width="${selected ? "2.4" : "1.5"}" x1="${centerX}" y1="${centerY}" x2="${targetX}" y2="${targetY}"></line>`;
      }).join("");
      lines.innerHTML = `<defs>
        <linearGradient id="darlinkLineGrad0" x1="0%" x2="100%" y1="0%" y2="100%"><stop offset="0%" stop-color="#c4dcff"></stop><stop offset="52%" stop-color="#8fc1ff"></stop><stop offset="100%" stop-color="#ffffff" stop-opacity="0"></stop></linearGradient>
        <linearGradient id="darlinkLineGrad1" x1="0%" x2="100%" y1="0%" y2="100%"><stop offset="0%" stop-color="#6cb6ff"></stop><stop offset="52%" stop-color="#c4dcff"></stop><stop offset="100%" stop-color="#ffffff" stop-opacity="0"></stop></linearGradient>
      </defs>${lineMarkup}`;
      if (youNode && youNode.parentElement === network) network.insertBefore(lines, youNode);
      else network.appendChild(lines);
    };

    const scheduleNetworkLines = () => {
      window.requestAnimationFrame(() => renderNetworkLines());
    };

    const renderNetwork = () => {
      network.querySelectorAll("[data-darlink-match-id], .darlink-match-node-wrap").forEach((node) => node.remove());
      network.querySelectorAll("svg").forEach((svg) => {
        if (svg.classList.contains("darlink-match-lines") || svg.querySelector(".network-line")) svg.remove();
      });
      const youNode = network.querySelector(".glowing-sphere-3d");
      if (youNode) {
        let label = youNode.querySelector("span");
        if (!label) {
          label = doc.createElement("span");
          youNode.appendChild(label);
        }
        label.className = "font-headline-md text-headline-md text-white font-bold drop-shadow-md darlink-self-label";
        label.textContent = state.self?.name || copy("You", "你", "你");
        youNode.setAttribute("role", "button");
        youNode.setAttribute("tabindex", "0");
        youNode.setAttribute("aria-label", copy("Show my profile", "查看我的画像", "查看我的畫像"));
        youNode.dataset.darlinkLocalControl = "true";
        if (youNode.dataset.darlinkSelfBound !== "true") {
          youNode.dataset.darlinkSelfBound = "true";
          youNode.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation();
            selectMatch(-1);
          });
          youNode.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              event.stopPropagation();
              event.stopImmediatePropagation();
              selectMatch(-1);
            }
          });
        }
      }
      const visibleMatches = state.matches.slice(0, MATCH_NODE_POSITIONS.length);
      visibleMatches.forEach((m, i) => {
        const p = MATCH_NODE_POSITIONS[i];
        const colors = m.card.colors || ["#1772f6", "#8fc1ff"];
        const name = matchName(m);
        const wrap = doc.createElement("div");
        wrap.className = "darlink-match-node-wrap" + (i === state.selected ? " is-selected" : "");
        wrap.dataset.matchIndex = String(i);
        wrap.dataset.darlinkLocalControl = "true";
        wrap.style.cssText = `top:${p.t}%;left:${p.l}%;--node-size:${p.s}px;--from:${colors[0]};--to:${colors[1]}`;
        const btn = doc.createElement("button");
        btn.type = "button";
        btn.className = "darlink-match-node";
        btn.dataset.darlinkLocalControl = "true";
        btn.dataset.matchIndex = String(i);
        btn.setAttribute("aria-label", `${name} · ${Math.round(m.score)}%`);
        const avatar = String(m.card.avatar || "").trim();
        btn.innerHTML = isAvatarImageSrc(avatar)
          ? `<img src="${escapeHtml(avatar)}" alt="${escapeHtml(name)}">`
          : `<span>${escapeHtml(displayInitials(name, m.card.initials || "DT"))}</span>`;
        const score = doc.createElement("span");
        score.className = "darlink-node-score";
        score.textContent = `${Math.round(m.score)}%`;
        const label = doc.createElement("span");
        label.className = "darlink-match-name";
        label.title = name;
        label.textContent = name;
        wrap.append(btn, score, label);
        wrap.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          event.stopImmediatePropagation();
          selectMatch(i);
        });
        if (youNode && youNode.parentElement === network) network.insertBefore(wrap, youNode);
        else network.appendChild(wrap);
      });
      scheduleNetworkLines();
    };

    if (network.dataset.darlinkMatchResizeBound !== "true") {
      network.dataset.darlinkMatchResizeBound = "true";
      window.addEventListener("resize", () => scheduleNetworkLines());
    }

    const loadMatches = async (force) => {
      const token = authUserToken();
      if (!token) {
        state.matches = [];
        state.loading = false;
        state.error = copy("Sign in to view resonance matches.", "登录后即可查看共振匹配。", "登入後即可查看共振匹配。");
        renderNetwork();
        renderSidebar();
        return;
      }
      state.loading = true;
      state.error = "";
      state.selected = -1;
      renderNetwork();
      renderSidebar();
      const [profileRes, matchRes] = await Promise.all([
        getJSON(`/api/user/onboarding-profile?user_token=${encodeURIComponent(token)}`),
        getJSON(`/api/matching/matches?user_token=${encodeURIComponent(token)}&mode=${encodeURIComponent(state.mode)}&limit=20`),
      ]);
      if (profileRes && profileRes.ok) state.self = selfSummaryFromProfile(profileRes);
      else state.self = selfSummaryFromProfile(null);
      state.matches = matchRes && matchRes.ok ? (matchRes.matches || []) : [];
      state.loading = false;
      if (matchRes && !matchRes.ok) {
        state.error = matchRes.reason === "profile_not_ready"
          ? copy("Your profile vector is still being prepared.", "你的画像向量还在准备中。", "你的畫像向量還在準備中。")
          : copy("Matches are temporarily unavailable.", "匹配暂时不可用。", "匹配暫時不可用。");
      }
      if (state.matches.length) cacheMatchProfiles(state.matches);
      renderNetwork();
      renderSidebar();
    };

    renderNetwork();
    renderSidebar();
    loadMatches(false);
  }


  function communityFriendsCss() {
    return `
      .darlink-friend-hub{margin:0 0 28px;border-radius:24px;background:rgba(255,255,255,.62);border:1px solid rgba(255,255,255,.78);box-shadow:0 24px 70px rgba(31,42,68,.09);padding:22px 24px;backdrop-filter:blur(24px)}
      .darlink-friend-hub h2{margin:0 0 6px;font-size:24px;color:#121212}
      .darlink-friend-hub>p{margin:0 0 18px;color:#444444;line-height:1.6}
      .darlink-friend-section{margin-top:16px}
      .darlink-friend-section>h3{margin:0 0 10px;font-size:14px;letter-spacing:.08em;text-transform:uppercase;color:#056de8}
      .darlink-friend-empty{margin:0;padding:14px 16px;border-radius:18px;background:rgba(255,255,255,.5);color:#444444;font-size:13px}
      .darlink-friend-card{display:flex;align-items:center;gap:14px;padding:12px 14px;border-radius:18px;background:rgba(255,255,255,.68);border:1px solid rgba(23,114,246,.1);margin-bottom:10px}
      .darlink-friend-avatar{width:48px;height:48px;border-radius:16px;display:grid;place-items:center;color:white;font-weight:950;font-size:15px;background:linear-gradient(135deg,var(--from),var(--to));flex:0 0 auto}
      .darlink-friend-meta{flex:1;min-width:0}
      .darlink-friend-meta strong{display:block;color:#121212;font-size:15px}
      .darlink-friend-meta span{display:block;color:#444444;font-size:12px;margin-top:2px}
      .darlink-friend-actions{display:flex;gap:8px;flex-wrap:wrap}
      .darlink-friend-actions button{border:0;border-radius:999px;padding:9px 14px;font-weight:900;cursor:pointer}
      .darlink-friend-actions .accept{background:linear-gradient(135deg,#1772f6,#0084ff);color:white}
      .darlink-friend-actions .reject{background:rgba(255,255,255,.72);color:#175199;border:1px solid rgba(23,114,246,.18)!important}
      .darlink-standard-tabs a[data-friend-badge]{position:relative}
      .darlink-standard-tabs a[data-friend-badge]:after{content:attr(data-friend-badge);position:absolute;top:-6px;right:-10px;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:#ba1a1a;color:white;font-size:11px;font-weight:900;display:grid;place-items:center}
      .darlink-friend-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:300;border-radius:999px;padding:12px 18px;background:rgba(17,28,45,.88);color:white;font-weight:850;box-shadow:0 16px 40px rgba(31,42,68,.28)}
      body.darlink-contextual-chat .darlink-chat-header-actions{margin-left:auto;display:flex;align-items:center;gap:10px}
      body.darlink-contextual-chat .darlink-friend-request-btn{border:0;border-radius:999px;padding:10px 16px;font-weight:900;font-size:13px;cursor:pointer;background:linear-gradient(135deg,#1772f6,#0084ff);color:white;box-shadow:0 12px 28px rgba(23,114,246,.2)}
      body.darlink-contextual-chat .darlink-friend-request-btn.is-secondary{background:rgba(255,255,255,.62);color:#175199;border:1px solid rgba(23,114,246,.18)!important;box-shadow:none;cursor:default}
      body.darlink-contextual-chat .darlink-friend-request-btn:disabled{opacity:.72}
    `;
  }


  function communityPageCss() {
    return `
      body.darlink-page-community-campus-pulse-feed{font-family:"Plus Jakarta Sans",system-ui,sans-serif;color:#121212}
      body.darlink-page-community-campus-pulse-feed>header:not(.darlink-standard-topbar),body.darlink-page-community-campus-pulse-feed header.fixed{display:none!important}
      body.darlink-page-community-campus-pulse-feed nav.md\:hidden,body.darlink-page-community-campus-pulse-feed nav.fixed.bottom-0,body.darlink-page-community-campus-pulse-feed body>nav:last-of-type{display:none!important}
      body.darlink-page-community-campus-pulse-feed main{width:min(1280px,calc(100vw - 40px))!important;max-width:1280px!important;margin:0 auto!important;padding-top:92px!important;padding-bottom:48px!important;gap:24px!important;align-items:start}
      body.darlink-page-community-campus-pulse-feed main aside.md\:col-span-4,body.darlink-page-community-campus-pulse-feed main aside{display:flex!important;flex-direction:column;gap:16px}
      body.darlink-page-community-campus-pulse-feed main .md\:col-span-8 .font-display-lg,body.darlink-page-community-campus-pulse-feed main .md\:col-span-8 h1{font-size:clamp(28px,3.2vw,38px)!important;line-height:1.14!important;font-weight:800!important;letter-spacing:-.02em}
      body.darlink-page-community-campus-pulse-feed main .md\:col-span-8 .font-body-lg,body.darlink-page-community-campus-pulse-feed main .md\:col-span-8 .text-body-lg{font-size:15px!important;line-height:1.62!important}
      body.darlink-page-community-campus-pulse-feed main .md\:col-span-8 .font-headline-md,body.darlink-page-community-campus-pulse-feed main article h3{font-size:17px!important;line-height:1.3!important;font-weight:750!important}
      body.darlink-page-community-campus-pulse-feed main .font-body-md,body.darlink-page-community-campus-pulse-feed main article p{font-size:14px!important;line-height:1.62!important}
      body.darlink-page-community-campus-pulse-feed .darlink-friend-hub{margin:0;width:100%}
      body.darlink-page-community-campus-pulse-feed main aside .darlink-friend-hub{position:sticky;top:102px}
      body.darlink-page-community-campus-pulse-feed .darlink-friend-hub-grid{display:grid;grid-template-columns:1fr;gap:14px}
      body.darlink-page-community-campus-pulse-feed .glass-floating,body.darlink-page-community-campus-pulse-feed .glass-panel{border-radius:22px!important}
      body.darlink-page-community-campus-pulse-feed .glass-floating textarea{font-size:14px!important;line-height:1.55!important}
      body.darlink-page-community-campus-pulse-feed .darlink-community-feed{display:flex;flex-direction:column;gap:18px}
      body.darlink-page-community-campus-pulse-feed .darlink-community-avatar{width:48px;height:48px;border-radius:18px;display:grid;place-items:center;flex:0 0 auto;color:#fff;font-size:15px;font-weight:950;background:linear-gradient(135deg,#1772f6,#0084ff);box-shadow:0 12px 28px rgba(23,114,246,.2);overflow:hidden}
      body.darlink-page-community-campus-pulse-feed .darlink-community-avatar img{width:100%;height:100%;object-fit:cover;display:block}
      body.darlink-page-community-campus-pulse-feed .darlink-community-badge{display:inline-flex;align-items:center;gap:4px;border-radius:999px;background:#056de8;color:#fff;font-size:10px;font-weight:950;padding:2px 7px;margin-left:6px;vertical-align:middle}
      body.darlink-page-community-campus-pulse-feed .darlink-community-post-actions button{border:0;background:transparent;color:#444444;display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:850;cursor:pointer;padding:8px 0}
      body.darlink-page-community-campus-pulse-feed .darlink-community-post-actions button.is-liked{color:#056de8}
      body.darlink-page-community-campus-pulse-feed .darlink-community-post-actions svg{width:18px!important;height:18px!important}
      body.darlink-page-community-campus-pulse-feed .darlink-community-post-delete{border:0!important;border-radius:999px!important;background:rgba(255,255,255,.58)!important;color:#7f1d1d!important;width:36px!important;height:36px!important;display:grid!important;place-items:center!important;cursor:pointer!important;box-shadow:0 10px 24px rgba(127,29,29,.08)}
      body.darlink-page-community-campus-pulse-feed .darlink-community-post-delete:hover{background:rgba(254,226,226,.78)!important;color:#991b1b!important}
      body.darlink-page-community-campus-pulse-feed .darlink-community-post-delete svg{width:18px!important;height:18px!important}
      body.darlink-page-community-campus-pulse-feed .darlink-community-comments{margin-top:14px;border-top:1px solid rgba(255,255,255,.35);padding-top:14px;display:none}
      body.darlink-page-community-campus-pulse-feed .darlink-community-comments.is-open{display:block}
      body.darlink-page-community-campus-pulse-feed .darlink-community-ai-mentions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:12px 0 10px}
      body.darlink-page-community-campus-pulse-feed .darlink-community-ai-mentions span{font-size:12px;font-weight:850;color:#175199}
      body.darlink-page-community-campus-pulse-feed .darlink-community-ai-mentions button,body.darlink-page-community-campus-pulse-feed .darlink-community-comment-mention{border:0;border-radius:999px;background:rgba(255,255,255,.62);color:#175199;font-size:12px;font-weight:850;padding:7px 10px;display:inline-flex;align-items:center;gap:5px;cursor:pointer}
      body.darlink-page-community-campus-pulse-feed .darlink-community-ai-mentions button:hover,body.darlink-page-community-campus-pulse-feed .darlink-community-comment-mention:hover{background:rgba(239,219,255,.88);color:#4b2f68}
      body.darlink-page-community-campus-pulse-feed .darlink-community-mention-tag{display:inline-flex;align-items:center;border-radius:999px;background:rgba(254,226,226,.92);color:#991b1b;font-weight:900;font-size:.92em;line-height:1;padding:3px 7px;margin:0 2px;vertical-align:1px}
      body.darlink-page-community-campus-pulse-feed .darlink-community-comment{display:flex;gap:10px;border-radius:16px;background:rgba(255,255,255,.52);padding:10px 12px;margin-top:8px}
      body.darlink-page-community-campus-pulse-feed .darlink-community-comment-avatar{width:30px;height:30px;border-radius:11px;background:linear-gradient(135deg,#0084ff,#6cb6ff);display:grid;place-items:center;color:#fff;font-size:11px;font-weight:950;flex:0 0 auto;overflow:hidden}
      body.darlink-page-community-campus-pulse-feed .darlink-community-comment-avatar img{width:100%;height:100%;object-fit:cover;display:block}
      body.darlink-page-community-campus-pulse-feed .darlink-community-comment-body{flex:1;min-width:0}
      body.darlink-page-community-campus-pulse-feed .darlink-community-comment-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:4px}
      body.darlink-page-community-campus-pulse-feed .darlink-community-comment-meta{display:flex;align-items:center;gap:5px;flex-wrap:wrap;min-width:0}
      body.darlink-page-community-campus-pulse-feed .darlink-community-comment-meta strong{display:inline-flex!important;align-items:center;color:#121212;font-size:12px;margin:0!important}
      body.darlink-page-community-campus-pulse-feed .darlink-community-comment-badge{display:inline-flex;align-items:center;margin-left:6px;border-radius:999px;background:#056de8;color:#fff;font-size:9px;font-weight:950;line-height:1;padding:2px 6px;vertical-align:1px}
      body.darlink-page-community-campus-pulse-feed .darlink-community-comment-reply-word{color:#7a7180;font-size:11px;font-weight:850}
      body.darlink-page-community-campus-pulse-feed .darlink-community-reply-target{display:inline-flex;align-items:center;border-radius:999px;background:rgba(254,226,226,.78);color:#991b1b;font-size:11px;font-weight:950;line-height:1;padding:3px 7px}
      body.darlink-page-community-campus-pulse-feed .darlink-community-comment-actions{display:flex;gap:8px;align-items:center;margin:0 0 0 auto;flex:0 0 auto}
      body.darlink-page-community-campus-pulse-feed .darlink-community-comment-mention svg{width:14px!important;height:14px!important}
      body.darlink-page-community-campus-pulse-feed .darlink-community-comment p{margin:0!important;color:#444444!important;font-size:13px!important;line-height:1.45!important}
      body.darlink-page-community-campus-pulse-feed .darlink-community-comment-form{display:flex;align-items:center;gap:8px;margin-top:12px;flex-wrap:wrap}
      body.darlink-page-community-campus-pulse-feed .darlink-community-reply-chip{display:inline-flex;align-items:center;gap:6px;border-radius:999px;background:rgba(254,226,226,.9);color:#991b1b;font-size:12px;font-weight:950;line-height:1;padding:8px 8px 8px 10px;max-width:100%}
      body.darlink-page-community-campus-pulse-feed .darlink-community-reply-chip[hidden]{display:none!important}
      body.darlink-page-community-campus-pulse-feed .darlink-community-reply-chip button{border:0!important;background:rgba(153,27,27,.08)!important;color:#991b1b!important;width:20px!important;height:20px!important;border-radius:999px!important;display:grid!important;place-items:center!important;padding:0!important;cursor:pointer!important;box-shadow:none!important}
      body.darlink-page-community-campus-pulse-feed .darlink-community-reply-chip button svg{width:13px!important;height:13px!important}
      body.darlink-page-community-campus-pulse-feed .darlink-community-comment-form input{flex:1 1 180px;min-width:120px;border-radius:999px;border:1px solid rgba(23,114,246,.16);background:rgba(255,255,255,.62);padding:10px 14px;font-size:13px;color:#121212;outline:none}
      body.darlink-page-community-campus-pulse-feed .darlink-community-comment-form>button[type="submit"]{border:0;border-radius:999px;background:linear-gradient(135deg,#1772f6,#0084ff);color:white;width:42px;height:42px;display:grid;place-items:center;cursor:pointer;flex:0 0 auto}
      body.darlink-page-community-campus-pulse-feed .darlink-community-empty{border-radius:22px;background:rgba(255,255,255,.58);border:1px solid rgba(255,255,255,.72);padding:20px;color:#444444;font-weight:750}
      body.darlink-page-community-campus-pulse-feed .darlink-community-composer-status{display:block;margin-top:8px;font-size:12px;font-weight:800;color:#056de8}
      body.darlink-page-community-campus-pulse-feed .darlink-community-composer{display:flex;flex-direction:column;gap:12px}
      body.darlink-page-community-campus-pulse-feed .darlink-community-composer-main{display:flex;gap:16px;align-items:flex-start}
      body.darlink-page-community-campus-pulse-feed .darlink-community-composer-body{flex:1;min-width:0}
      body.darlink-page-community-campus-pulse-feed .darlink-community-composer-footer{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-top:0!important;padding-top:14px!important;border-top:1px solid rgba(255,255,255,.28)!important}
      body.darlink-page-community-campus-pulse-feed .darlink-community-composer-tools{display:flex;align-items:center;gap:8px;flex-wrap:wrap;color:#175199}
      body.darlink-page-community-campus-pulse-feed .darlink-community-composer-tools button{border:1px solid rgba(23,114,246,.14)!important;background:rgba(255,255,255,.48)!important;color:#175199!important;display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:38px;border-radius:999px;cursor:pointer;transition:background .18s ease,color .18s ease,box-shadow .18s ease;border-radius:999px!important;font-size:12px!important;font-weight:850!important}
      body.darlink-page-community-campus-pulse-feed .darlink-community-attach-btn{width:38px!important;padding:0!important}
      body.darlink-page-community-campus-pulse-feed .darlink-community-attach-btn.is-active{background:rgba(5,109,232,.14)!important;color:#056de8!important;box-shadow:0 8px 18px rgba(5,109,232,.12)}
      body.darlink-page-community-campus-pulse-feed .darlink-community-topic-btn.is-active{background:rgba(0,132,255,.12)!important;color:#0084ff!important;box-shadow:0 8px 18px rgba(0,132,255,.1)}
      body.darlink-page-community-campus-pulse-feed .darlink-community-composer-tools button:hover{background:rgba(255,255,255,.8)!important;color:#056de8!important}
      body.darlink-page-community-campus-pulse-feed .darlink-community-twin-btn.is-active{background:rgba(254,226,226,.74)!important;color:#991b1b!important;border-color:rgba(153,27,27,.16)!important}
      body.darlink-page-community-campus-pulse-feed .darlink-community-twin-reply{border:1px solid rgba(153,27,27,.16)!important;border-radius:999px!important;background:rgba(254,226,226,.74)!important;color:#991b1b!important;min-height:38px!important;width:auto!important;padding:0 12px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:6px!important;white-space:nowrap!important;font-size:12px!important;font-weight:900!important;line-height:1!important;cursor:pointer!important;flex:0 0 auto!important}
      body.darlink-page-community-campus-pulse-feed .darlink-community-twin-reply svg{width:15px!important;height:15px!important;flex:0 0 auto!important}
      body.darlink-page-community-campus-pulse-feed .darlink-community-twin-reply[hidden]{display:none!important}
      body.darlink-page-community-campus-pulse-feed .darlink-community-composer-submit{margin-left:auto!important;min-height:42px!important;border-radius:999px!important;padding:0 22px!important;white-space:nowrap}
      body.darlink-page-community-campus-pulse-feed .darlink-community-image-preview{margin-top:12px;border-radius:18px;overflow:hidden;border:1px solid rgba(23,114,246,.16);background:rgba(255,255,255,.52);position:relative;width:min(100%,560px);max-height:min(48vh,360px);display:grid;place-items:center;isolation:isolate}
      body.darlink-page-community-campus-pulse-feed .darlink-community-image-preview[hidden]{display:none!important}
      body.darlink-page-community-campus-pulse-feed .darlink-community-image-preview::after,body.darlink-page-community-campus-pulse-feed .darlink-community-post-image::after{content:"";position:absolute;inset:0;z-index:1;pointer-events:none;background:linear-gradient(180deg,rgba(255,255,255,.18),rgba(17,28,45,.08))}
      body.darlink-page-community-campus-pulse-feed .darlink-community-image-bg{position:absolute!important;inset:-28px!important;z-index:0!important;width:calc(100% + 56px)!important;height:calc(100% + 56px)!important;max-width:none!important;max-height:none!important;object-fit:cover!important;filter:blur(22px) saturate(1.08);transform:scale(1.04);opacity:.5}
      body.darlink-page-community-campus-pulse-feed .darlink-community-image-main{display:block;position:relative;z-index:2;width:auto;max-width:100%;height:auto;object-fit:contain;filter:drop-shadow(0 12px 28px rgba(17,28,45,.16))}
      body.darlink-page-community-campus-pulse-feed .darlink-community-image-preview .darlink-community-image-main{max-height:min(48vh,360px)}
      body.darlink-page-community-campus-pulse-feed .darlink-community-image-remove{position:absolute;top:10px;right:10px;z-index:3;border:0;border-radius:999px;background:rgba(17,28,45,.72);color:#fff;width:32px;height:32px;display:grid;place-items:center;cursor:pointer}
      body.darlink-page-community-campus-pulse-feed .darlink-community-post-image{border-radius:18px!important;overflow:hidden!important;margin-bottom:16px!important;border:1px solid rgba(255,255,255,.28)!important;background:rgba(255,255,255,.34);max-height:min(72vh,640px);display:grid;place-items:center;position:relative;isolation:isolate}
      body.darlink-page-community-campus-pulse-feed .darlink-community-post-image .darlink-community-image-main{max-height:min(72vh,640px)}
      @media(max-width:1023px){body.darlink-page-community-campus-pulse-feed main aside .darlink-friend-hub{position:relative;top:auto;margin-bottom:18px}}
      @media(max-width:640px){body.darlink-page-community-campus-pulse-feed .darlink-community-composer-main{gap:12px}body.darlink-page-community-campus-pulse-feed .darlink-community-composer-footer{align-items:flex-start;flex-direction:column}body.darlink-page-community-campus-pulse-feed .darlink-community-composer-submit{width:100%!important;margin-left:0!important}}
    `;
  }

  function localizeCommunityComposer(doc) {
    const textarea = doc.querySelector("main textarea");
    if (textarea) {
      textarea.placeholder = copy("What's resonating with you right now?", "此刻什么最触动你？", "此刻什麼最觸動你？");
    }
    const resonateBtn = Array.from(doc.querySelectorAll("main button")).find((btn) => /Resonate|共振/i.test(btn.textContent || ""));
    if (resonateBtn) resonateBtn.textContent = copy("Resonate", "发布", "發布");
    doc.querySelectorAll("main button").forEach((btn) => {
      const text = (btn.textContent || "").trim();
      if (/Suggest AI Topic/i.test(text)) btn.innerHTML = `${materialIconSvg("auto_awesome")} ${copy("Twin post", "分身发帖", "分身發帖")}`;
    });
  }

  // ---- Zhihu on the community page: "为你推荐" (personalised) + filtered hot list ----
  // data: GET /api/community/zhihu-feed?tab=foryou|hot, feedback: POST /api/community/zhihu-feedback
  function zhihuHotCss() {
    return `
      .darlink-zhihu-hot{--zh-blue:#1772f6;--zh-ink:#121212;--zh-ink-2:#444;--zh-ink-3:#8590a6;--zh-line:rgba(0,0,0,.07);
        margin:24px 0 0;border-radius:22px;background:#fff;border:.5px solid var(--zh-line);
        box-shadow:0 1px 2px rgba(0,0,0,.04),0 8px 24px rgba(0,0,0,.06);padding:18px 18px 14px;color:var(--zh-ink)}
      .darlink-zhihu-head{display:flex;align-items:center;gap:10px}
      .darlink-zhihu-logo{display:inline-flex;align-items:center;justify-content:center;height:26px;padding:0 8px;border-radius:7px;
        background:var(--zh-blue);color:#fff;font-size:14px;font-weight:700;letter-spacing:.02em}
      .darlink-zhihu-tabs{display:inline-flex;gap:2px;padding:3px;border-radius:999px;background:rgba(118,118,128,.08)}
      .darlink-zhihu-tabs button{border:0;background:transparent;border-radius:999px;padding:5px 12px;font-size:14px;font-weight:600;color:var(--zh-ink-3);cursor:pointer}
      .darlink-zhihu-tabs button.is-active{background:#fff;color:var(--zh-ink);box-shadow:0 1px 3px rgba(0,0,0,.12)}
      .darlink-zhihu-refresh{margin-left:auto;width:32px;height:32px;border:0;border-radius:999px;background:rgba(118,118,128,.08);
        color:var(--zh-ink-3);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;font-size:16px;line-height:1}
      .darlink-zhihu-refresh:hover{color:var(--zh-blue)}
      .darlink-zhihu-refresh.is-spinning{animation:darlinkZhihuSpin .8s linear infinite}
      @keyframes darlinkZhihuSpin{to{transform:rotate(360deg)}}
      .darlink-zhihu-sub{margin:10px 0 6px;font-size:13px;color:var(--zh-ink-3);line-height:1.5}
      .darlink-zhihu-sub b{color:var(--zh-ink-2);font-weight:600}
      .darlink-zhihu-list{list-style:none;margin:0;padding:0}
      .darlink-zhihu-item{position:relative;display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-top:.5px solid var(--zh-line);transition:opacity .2s ease}
      .darlink-zhihu-item:first-child{border-top:0}
      .darlink-zhihu-item[hidden]{display:none}
      .darlink-zhihu-item.is-leaving{opacity:0}
      .darlink-zhihu-rank{flex:0 0 22px;font-size:17px;font-weight:700;line-height:22px;text-align:center;color:var(--zh-ink-3);font-variant-numeric:tabular-nums}
      .darlink-zhihu-rank.is-1{color:#f1403c}.darlink-zhihu-rank.is-2{color:#ff6b00}.darlink-zhihu-rank.is-3{color:#ff9607}
      .darlink-zhihu-body{flex:1;min-width:0}
      .darlink-zhihu-title{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;
        font-size:15px;font-weight:600;line-height:1.45;color:var(--zh-ink);text-decoration:none}
      .darlink-zhihu-title:hover{color:#175199}
      .darlink-zhihu-summary{margin:4px 0 0;font-size:13px;line-height:1.5;color:var(--zh-ink-2);display:-webkit-box;-webkit-line-clamp:2;
        -webkit-box-orient:vertical;overflow:hidden}
      .darlink-zhihu-meta{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;margin-top:6px;font-size:12px;color:var(--zh-ink-3)}
      .darlink-zhihu-tag{display:inline-flex;align-items:center;height:18px;padding:0 6px;border-radius:4px;font-size:11px;font-weight:600;
        background:rgba(23,114,246,.08);color:var(--zh-blue)}
      .darlink-zhihu-tag.is-hot{background:rgba(241,64,60,.08);color:#f1403c}
      .darlink-zhihu-discuss{border:0;background:transparent;color:var(--zh-blue);font-size:12px;font-weight:600;padding:0;cursor:pointer}
      .darlink-zhihu-discuss:hover{text-decoration:underline}
      .darlink-zhihu-hide{position:absolute;top:10px;right:0;width:22px;height:22px;border:0;border-radius:999px;background:transparent;
        color:var(--zh-ink-3);font-size:15px;line-height:1;cursor:pointer;opacity:0;transition:opacity .15s ease}
      .darlink-zhihu-item:hover .darlink-zhihu-hide,.darlink-zhihu-hide:focus-visible{opacity:1}
      .darlink-zhihu-hide:hover{background:rgba(118,118,128,.12);color:var(--zh-ink)}
      @media(hover:none){.darlink-zhihu-hide{opacity:.7}}
      .darlink-zhihu-item.has-hide .darlink-zhihu-body{padding-right:22px}
      .darlink-zhihu-thumb{flex:0 0 auto;width:84px;height:56px;border-radius:8px;object-fit:cover;background:#f6f6f6}
      .darlink-zhihu-more{display:block;width:100%;margin-top:6px;padding:10px 0;border:0;border-radius:12px;background:rgba(23,114,246,.08);
        color:var(--zh-blue);font-size:14px;font-weight:600;cursor:pointer}
      .darlink-zhihu-more[hidden]{display:none}
      .darlink-zhihu-foot{margin:10px 2px 0;font-size:11px;color:var(--zh-ink-3)}
      .darlink-zhihu-foot a{color:inherit}
      .darlink-zhihu-state{padding:18px 0;font-size:13px;color:var(--zh-ink-3);text-align:center}
      body.darlink-page-community-campus-pulse-feed main aside .darlink-friend-hub{position:relative;top:auto}
      @media(max-width:1023px){
        .darlink-zhihu-hot{margin:0 0 20px}
        .darlink-zhihu-thumb{width:72px;height:48px}
      }
    `;
  }

  function mountZhihuHotPanel(doc, { afterNode, feedColumn, requireLogin, token } = {}) {
    if (!doc || doc.querySelector(".darlink-zhihu-hot")) return;
    appendStyle(doc, "zhihu-hot", zhihuHotCss());
    const win = doc.defaultView || window;
    const compact = win.matchMedia ? win.matchMedia("(max-width: 1023px)").matches : false;
    const initialCount = compact ? 3 : 8;

    const panel = doc.createElement("section");
    panel.className = "darlink-zhihu-hot";
    panel.setAttribute("data-darlink-local-control", "true");
    panel.innerHTML = `
      <header class="darlink-zhihu-head">
        <span class="darlink-zhihu-logo">${copy("Zhihu", "知乎", "知乎")}</span>
        <div class="darlink-zhihu-tabs" role="tablist">
          <button type="button" role="tab" data-tab="foryou" class="is-active">${copy("For you", "为你推荐", "為你推薦")}</button>
          <button type="button" role="tab" data-tab="hot">${copy("Trending", "热榜", "熱榜")}</button>
        </div>
        <button type="button" class="darlink-zhihu-refresh" aria-label="${copy("Refresh", "刷新", "重新整理")}">&#8635;</button>
      </header>
      <p class="darlink-zhihu-sub"></p>
      <ol class="darlink-zhihu-list"><li class="darlink-zhihu-state">${copy("Loading…", "正在加载…", "正在載入…")}</li></ol>
      <button type="button" class="darlink-zhihu-more" hidden></button>
      <p class="darlink-zhihu-foot"></p>
    `;
    const composerNode = doc.querySelector(".darlink-community-composer");
    if (compact && composerNode && composerNode.parentNode) composerNode.after(panel);
    else if (compact && feedColumn) feedColumn.insertBefore(panel, feedColumn.firstChild);
    else if (afterNode && afterNode.parentNode) afterNode.after(panel);
    else if (feedColumn) feedColumn.insertBefore(panel, feedColumn.firstChild);
    else return;

    const list = panel.querySelector(".darlink-zhihu-list");
    const sub = panel.querySelector(".darlink-zhihu-sub");
    const more = panel.querySelector(".darlink-zhihu-more");
    const foot = panel.querySelector(".darlink-zhihu-foot");
    const refresh = panel.querySelector(".darlink-zhihu-refresh");
    let tab = "foryou";
    let expanded = false;
    let items = [];
    let retries = 0;
    let retryTimer = 0;

    const sendFeedback = (item, action) => {
      if (!token || !item) return;
      try {
        fetch(resolveApiUrl("/api/community/zhihu-feedback"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_token: token, url: item.url, category: item.category || "", action }),
          keepalive: true,
        }).catch(() => {});
      } catch (_error) {
        /* feedback is best-effort */
      }
    };

    const fillComposer = (title) => {
      if (requireLogin && !requireLogin()) return false;
      const textarea = doc.querySelector(".darlink-community-composer textarea") || feedColumn?.querySelector("textarea");
      if (!textarea) return false;
      const tag = copy("#ZhihuTrending# ", "#知乎热议# ", "#知乎熱議# ");
      textarea.value = `${tag}${title}\n`;
      textarea.dispatchEvent(new win.Event("input", { bubbles: true }));
      textarea.scrollIntoView({ behavior: "smooth", block: "center" });
      textarea.focus();
      textarea.setSelectionRange(textarea.value.length, textarea.value.length);
      return true;
    };

    const metaLine = (item) => {
      const bits = [];
      if (tab === "foryou") {
        bits.push(item.source === "hot"
          ? `<span class="darlink-zhihu-tag is-hot">${copy("Trending", "热榜", "熱榜")}</span>`
          : `<span class="darlink-zhihu-tag">${escapeHtml(item.category && item.category !== "其他" ? item.category : copy("For you", "推荐", "推薦"))}</span>`);
        if (item.reason && item.source !== "hot") bits.push(`<span>${escapeHtml(item.reason)}</span>`);
      }
      if (item.heat) bits.push(`<span>${escapeHtml(item.heat)}</span>`);
      if (item.votes) bits.push(`<span>${item.votes >= 10000 ? `${(item.votes / 10000).toFixed(1)} 万` : item.votes} ${copy("upvotes", "赞同", "贊同")}</span>`);
      bits.push(`<button type="button" class="darlink-zhihu-discuss">${copy("Discuss here", "在社区讨论", "在社群討論")}</button>`);
      return bits.join("");
    };

    const render = () => {
      if (!items.length) {
        list.innerHTML = `<li class="darlink-zhihu-state">${copy("Nothing to show yet.", "暂时没有内容，稍后再来看看。", "暫時沒有內容，稍後再來看看。")}</li>`;
        more.hidden = true;
        return;
      }
      list.innerHTML = items.map((item, index) => `
        <li class="darlink-zhihu-item${token ? " has-hide" : ""}" data-index="${index}"${!expanded && index >= initialCount ? " hidden" : ""}>
          ${tab === "hot" ? `<span class="darlink-zhihu-rank${index < 3 ? ` is-${index + 1}` : ""}">${index + 1}</span>` : ""}
          <div class="darlink-zhihu-body">
            <a class="darlink-zhihu-title" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.title)}</a>
            ${item.summary && !compact ? `<p class="darlink-zhihu-summary">${escapeHtml(item.summary)}</p>` : ""}
            <div class="darlink-zhihu-meta">${metaLine(item)}</div>
          </div>
          ${item.thumbnail ? `<img class="darlink-zhihu-thumb" src="${escapeHtml(item.thumbnail)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ""}
          ${token ? `<button type="button" class="darlink-zhihu-hide" title="${copy("Not interested", "不感兴趣", "不感興趣")}" aria-label="${copy("Not interested", "不感兴趣", "不感興趣")}">&times;</button>` : ""}
        </li>`).join("");
      const hiddenCount = Math.max(0, items.length - initialCount);
      more.hidden = expanded || hiddenCount === 0;
      more.textContent = copy(`Show all ${items.length}`, `展开全部 ${items.length} 条`, `展開全部 ${items.length} 條`);
    };

    const setSub = (res) => {
      if (tab === "hot") {
        sub.textContent = copy("Zhihu Trending, with heavy news filtered out.", "知乎热榜，已过滤不适合校园讨论的内容。", "知乎熱榜，已過濾不適合校園討論的內容。");
      } else if (!token) {
        sub.textContent = copy("Log in to get picks based on your interests.", "登录后会按你的兴趣推荐。", "登入後會按你的興趣推薦。");
      } else if (res && res.pending) {
        sub.textContent = copy("Getting to know your interests…", "正在了解你的兴趣，马上为你推荐…", "正在了解你的興趣，馬上為你推薦…");
      } else if (res && res.interests && res.interests.length) {
        sub.innerHTML = `${copy("Based on", "根据你的兴趣：", "根據你的興趣：")}<b>${res.interests.slice(0, 4).map(escapeHtml).join(" · ")}</b>`;
      } else {
        sub.textContent = copy("Picked for students.", "为同学们挑选的知乎内容。", "為同學們挑選的知乎內容。");
      }
    };

    const load = async (fresh = false) => {
      window.clearTimeout(retryTimer);
      refresh.classList.add("is-spinning");
      const query = `tab=${tab}${token ? `&user_token=${encodeURIComponent(token)}` : ""}${fresh === true ? "&fresh=1" : ""}`;
      const res = await getJSON(`/api/community/zhihu-feed?${query}`);
      refresh.classList.remove("is-spinning");
      setSub(res);
      if (!res || !Array.isArray(res.items)) {
        if (!items.length) list.innerHTML = `<li class="darlink-zhihu-state">${copy("Zhihu is unavailable right now.", "知乎内容暂时打不开，稍后再试。", "知乎內容暫時打不開，稍後再試。")}</li>`;
        return;
      }
      items = res.items;
      render();
      if (res.pending && retries < 4) {
        retries += 1;
        retryTimer = window.setTimeout(load, 6000);
      }
      const time = res.updated_at ? new Date(res.updated_at) : null;
      const stamp = time && !Number.isNaN(time.getTime())
        ? time.toLocaleTimeString(lang() === "en" ? "en-US" : "zh-CN", { hour: "2-digit", minute: "2-digit" })
        : "";
      foot.innerHTML = `${copy("From", "内容来自", "內容來自")} <a href="https://www.zhihu.com" target="_blank" rel="noopener noreferrer">${copy("Zhihu", "知乎", "知乎")}</a>${stamp ? ` · ${copy("trending updated", "热榜更新于", "熱榜更新於")} ${stamp}` : ""}`;
    };

    list.addEventListener("click", (event) => {
      const row = event.target.closest(".darlink-zhihu-item");
      const item = row ? items[Number(row.dataset.index)] : null;
      if (!item) return;
      if (event.target.closest(".darlink-zhihu-discuss")) {
        event.preventDefault();
        if (fillComposer(item.title)) sendFeedback(item, "discuss");
      } else if (event.target.closest(".darlink-zhihu-hide")) {
        event.preventDefault();
        sendFeedback(item, "hide");
        row.classList.add("is-leaving");
        window.setTimeout(() => {
          items = items.filter((x) => x !== item);
          render();
        }, 200);
      } else if (event.target.closest(".darlink-zhihu-title")) {
        sendFeedback(item, "click");
      }
    });
    panel.querySelector(".darlink-zhihu-tabs").addEventListener("click", (event) => {
      const button = event.target.closest("[data-tab]");
      if (!button || button.dataset.tab === tab) return;
      tab = button.dataset.tab;
      panel.querySelectorAll(".darlink-zhihu-tabs button").forEach((b) => b.classList.toggle("is-active", b === button));
      expanded = false;
      items = [];
      list.innerHTML = `<li class="darlink-zhihu-state">${copy("Loading…", "正在加载…", "正在載入…")}</li>`;
      load();
    });
    more.addEventListener("click", () => {
      expanded = true;
      render();
    });
    refresh.addEventListener("click", () => load(true));
    load();
  }

  // ---- sheets and the browser back button: back closes the sheet first, like a phone app ----
  function sheetHistoryOpen(doc, close) {
    const h = window.history;
    doc.__dlSheetClose = close;
    if (doc.__dlSheetToken && (h.state || {}).darlinkSheet === doc.__dlSheetToken) return;  // this episode already has its entry
    const token = `${Date.now()}-${Math.random()}`;
    try {
      h.pushState({ ...(h.state || {}), darlinkSheet: token }, "", window.location.href);
    } catch (_error) {
      return;
    }
    doc.__dlSheetToken = token;
    const onPop = () => {
      if ((h.state || {}).darlinkSheet === token) return;
      window.removeEventListener("popstate", onPop);
      doc.__dlSheetToken = null;
      const fn = doc.__dlSheetClose;
      doc.__dlSheetClose = null;
      if (fn) fn();
    };
    window.addEventListener("popstate", onPop);
  }

  function sheetHistoryClosed(doc) {
    const h = window.history;
    if (doc.__dlSheetToken && (h.state || {}).darlinkSheet === doc.__dlSheetToken) {
      doc.__dlSheetClose = null;
      h.back();  // closed by hand: drop the entry we added (the router ignores same-page moves)
    }
  }

  function watchSheetHistory(doc, selector) {
    const key = `__dlSheetWatch${selector}`;
    if (doc[key] || !doc.body) return;
    doc[key] = true;
    new MutationObserver(() => {
      const open = doc.querySelector(selector);
      if (open && !open.__dlTracked) {
        open.__dlTracked = true;
        sheetHistoryOpen(doc, () => doc.querySelectorAll(selector).forEach((n) => n.remove()));
      } else if (!open) {
        sheetHistoryClosed(doc);
      }
    }).observe(doc.body, { childList: true });
  }

  // ---- Community v2: waterfall cards, post types, detail sheet, twin drafts (never auto-posts) ----
  function communityV2Css() {
    return `
      .dlc,.dlc-sheet{--ink:#1d1d1f;--ink2:#6e6e73;--line:rgba(0,0,0,.08);--fill:#f2f2f7;--accent:#1772f6;--red:#1772f6;color:var(--ink)}
      .dlc{margin:8px 0 24px}
      .dlc-bar{display:flex;align-items:center;gap:10px;margin-bottom:10px}
      .dlc-tabs{display:flex;gap:2px;padding:3px;border-radius:999px;background:rgba(118,118,128,.1);overflow-x:auto;scrollbar-width:none;flex:1;min-width:0}
      .dlc-tabs::-webkit-scrollbar{display:none}
      .dlc-tabs button{flex:0 0 auto;border:0;background:transparent;border-radius:999px;padding:7px 13px;font-size:14px;font-weight:600;color:var(--ink2);cursor:pointer}
      .dlc-tabs button.on{background:#fff;color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.12)}
      .dlc-new{flex:0 0 auto;border:0;border-radius:999px;padding:10px 16px;background:var(--red);color:#fff;font-size:14px;font-weight:650;cursor:pointer;box-shadow:0 6px 16px rgba(23,114,246,.25)}
      .dlc-tags{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:0 0 12px}
      .dlc-tags::-webkit-scrollbar{display:none}
      .dlc-tags button{flex:0 0 auto;border:0;border-radius:999px;padding:6px 11px;background:#fff;color:var(--ink2);font-size:13px;font-weight:600;cursor:pointer;box-shadow:0 0 0 .5px var(--line)}
      .dlc-tags button.on{background:var(--ink);color:#fff}
      .dlc-grid{column-count:2;column-gap:12px}
      @media(min-width:1100px){.dlc-grid{column-count:3}}
      .dlc-card{break-inside:avoid;margin:0 0 12px;border-radius:16px;background:#fff;overflow:hidden;box-shadow:0 0 0 .5px var(--line),0 4px 14px rgba(0,0,0,.05);cursor:pointer;
        transition:transform .2s ease,box-shadow .2s ease;display:block}
      .dlc-card:hover{transform:translateY(-2px);box-shadow:0 0 0 .5px var(--line),0 10px 24px rgba(0,0,0,.08)}
      .dlc-cover{position:relative}
      .dlc-cover img{display:block;width:100%;max-height:340px;object-fit:cover;background:#f5f5f7}
      .dlc-text{display:flex;align-items:center;justify-content:center;padding:22px 16px;font-size:18px;font-weight:700;line-height:1.35;letter-spacing:-.01em;text-align:center;color:#3a2a1a;
        background:linear-gradient(160deg,var(--g1),var(--g2))}
      .dlc-kind{position:absolute;left:8px;top:8px;padding:4px 8px;border-radius:999px;font-size:11px;font-weight:700;background:rgba(0,0,0,.55);color:#fff;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
      .dlc-kind.buddy{background:rgba(23,114,246,.85)}.dlc-kind.poll{background:rgba(23,114,246,.85)}
      .dlc-body{padding:10px 11px 11px}
      .dlc-body h3{margin:0 0 8px;font-size:14px;font-weight:650;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
      .dlc-foot{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--ink2)}
      .dlc-av{width:20px;height:20px;border-radius:50%;flex:0 0 auto;display:grid;place-items:center;font-size:9px;font-weight:700;color:#fff;background:linear-gradient(135deg,#1772f6,#8fc1ff);overflow:hidden}
      .dlc-av img{width:100%;height:100%;object-fit:cover}
      .dlc-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;flex:1}
      .dlc-quote{padding:20px 14px 18px;font-size:14px;line-height:1.65;color:#3a2a1a;background:linear-gradient(160deg,var(--g1),var(--g2))}
      .dlc-quote q{display:-webkit-box;-webkit-line-clamp:6;-webkit-box-orient:vertical;overflow:hidden;quotes:none}
      .dlc-quote:before{content:"“";display:block;font:700 34px/0.8 Georgia,serif;color:rgba(58,42,26,.35);margin-bottom:6px}
      .dlc-badge{flex:0 0 auto;padding:1px 6px;border-radius:999px;background:rgba(52,199,89,.14);color:#1f8f3a;font-size:11px;font-weight:700}
      .dlc-like{margin-left:auto;flex:0 0 auto;white-space:nowrap;border:0;background:transparent;color:var(--ink2);font-size:12px;cursor:pointer;display:flex;align-items:center;gap:3px;padding:0}
      .dlc-like.on{color:var(--red)}
      .dlc-empty{padding:40px 0;text-align:center;color:var(--ink2);font-size:14px;column-span:all}
      .dlc-sheet{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.35);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
      .dlc-panel{width:min(560px,100%);max-height:92vh;overflow:auto;background:#fff;border-radius:22px;box-shadow:0 24px 60px rgba(0,0,0,.2);padding:18px}
      .dlc-panel h2{margin:6px 0 8px;font-size:20px;font-weight:700;letter-spacing:-.01em}
      .dlc-panel p.dlc-text-body{margin:0 0 10px;font-size:15px;line-height:1.65;white-space:pre-wrap}
      .dlc-head{display:flex;align-items:center;gap:10px}
      .dlc-head .dlc-av{width:36px;height:36px;font-size:13px}
      .dlc-head b{display:block;font-size:14px}.dlc-head small{display:block;font-size:12px;color:var(--ink2)}
      .dlc-x{margin-left:auto;width:30px;height:30px;border:0;border-radius:999px;background:var(--fill);font-size:17px;cursor:pointer;flex:0 0 auto}
      .dlc-meet{border:0;border-radius:999px;padding:7px 12px;background:rgba(23,114,246,.1);color:var(--accent);font-size:13px;font-weight:650;cursor:pointer;flex:0 0 auto}
      .dlc-img{width:100%;border-radius:14px;margin:4px 0 10px;display:block}
      .dlc-taglist{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}.dlc-taglist span{color:#13386c;font-size:13px}
      .dlc-box{border-radius:14px;background:#f5f5f7;padding:12px;margin:0 0 12px}
      .dlc-opt{position:relative;display:flex;justify-content:space-between;width:100%;border:0;border-radius:10px;padding:10px 12px;margin:0 0 6px;background:#fff;font-size:14px;font-weight:600;cursor:pointer;overflow:hidden;text-align:left}
      .dlc-opt i{position:absolute;inset:0 auto 0 0;background:rgba(23,114,246,.14);transition:width .5s ease}
      .dlc-opt.mine i{background:rgba(23,114,246,.3)}.dlc-opt span,.dlc-opt b{position:relative}
      .dlc-buddy-row{display:flex;gap:14px;flex-wrap:wrap;font-size:14px;margin-bottom:10px}
      .dlc-buddy-row span{color:var(--ink2)}.dlc-buddy-row b{color:var(--ink)}
      .dlc-primary{border:0;border-radius:12px;padding:11px 14px;background:var(--red);color:#fff;font-size:15px;font-weight:650;cursor:pointer;width:100%}
      .dlc-primary[disabled]{opacity:.5;cursor:default}
      .dlc-link{display:flex;gap:10px;align-items:center;text-decoration:none;color:inherit;border-radius:14px;background:#f5f5f7;padding:10px;margin:0 0 12px}
      .dlc-link img{width:64px;height:64px;border-radius:10px;object-fit:cover;flex:0 0 auto}
      .dlc-link b{display:block;font-size:14px;line-height:1.4}.dlc-link small{display:block;font-size:12px;color:var(--ink2);margin-top:2px}
      .dlc-actions{display:flex;gap:16px;align-items:center;padding:10px 0;border-top:.5px solid var(--line);border-bottom:.5px solid var(--line);margin-bottom:10px}
      .dlc-actions button{border:0;background:transparent;font-size:14px;color:var(--ink2);cursor:pointer;padding:0}
      .dlc-actions button.on{color:var(--red)}.dlc-actions .dlc-del{margin-left:auto;font-size:12px}
      .dlc-comments{display:grid;gap:10px;margin-bottom:10px}
      .dlc-comment{font-size:14px;line-height:1.5}.dlc-comment b{font-size:12px;color:var(--ink2);display:block}
      .dlc-reply{display:flex;gap:6px;align-items:flex-end}
      .dlc-reply textarea{flex:1;min-width:0;width:100%;min-height:40px;max-height:120px;border:0;border-radius:12px;background:var(--fill);padding:10px 12px;font:inherit;font-size:14px;resize:vertical;outline:none}
      .dlc-reply button{flex:0 0 auto;white-space:nowrap;border:0;border-radius:12px;padding:10px 12px;font-size:13px;font-weight:650;cursor:pointer;background:var(--fill);color:var(--ink)}
      .dlc-reply button.send{background:var(--ink);color:#fff}
      .dlc-form label{display:block;font-size:12px;font-weight:600;color:var(--ink2);margin:10px 0 6px}
      .dlc-form input,.dlc-form textarea,.dlc-form select{width:100%;border:0;border-radius:12px;background:var(--fill);padding:11px 12px;font:inherit;font-size:15px;outline:none;box-sizing:border-box}
      .dlc-form textarea{min-height:96px;resize:vertical}
      .dlc-form input[type=file]{padding:8px;font-size:13px;color:var(--ink2)}
      .dlc-form input[type=file]::file-selector-button{border:0;border-radius:999px;padding:7px 14px;margin-right:10px;background:#fff;color:var(--ink);font-weight:650;box-shadow:0 0 0 .5px var(--line);cursor:pointer}
      .dlc-seg{display:grid;grid-template-columns:repeat(5,1fr);gap:2px;padding:3px;border-radius:12px;background:rgba(118,118,128,.1)}
      .dlc-seg button{border:0;border-radius:9px;padding:8px 4px;background:transparent;font-size:13px;font-weight:650;color:var(--ink2);cursor:pointer}
      .dlc-seg button.on{background:#fff;color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.12)}
      .dlc-chips{display:flex;flex-wrap:wrap;gap:6px}
      .dlc-chips button{border:0;border-radius:999px;padding:7px 11px;background:var(--fill);font-size:13px;font-weight:600;color:var(--ink2);cursor:pointer}
      .dlc-chips button.on{background:var(--ink);color:#fff}
      .dlc-row2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
      .dlc-twin{border:0;border-radius:12px;padding:10px 12px;background:rgba(23,114,246,.1);color:var(--accent);font-size:14px;font-weight:650;cursor:pointer;margin-top:12px;width:100%}
      .dlc-hint{font-size:12px;color:var(--ink2);margin-top:6px}
      .dlc-who{display:flex;flex-direction:column;gap:8px;padding:18px 14px 16px;background:linear-gradient(150deg,#eef5ff,#f6f9ff)}
      .dlc-who b{font-size:13px;font-weight:800;color:#1772f6;letter-spacing:.02em}
      .dlc-who span{font-size:16px;font-weight:700;line-height:1.4;color:#1d1d1f}
      .dlc-who em{display:flex;gap:6px;font-style:normal}
      .dlc-who em i{font-style:normal;width:30px;height:30px;border-radius:10px;display:grid;place-items:center;background:#fff;font-size:13px;font-weight:800;color:#1772f6;box-shadow:0 0 0 .5px rgba(0,0,0,.06)}
      .dlc-kind.who{background:rgba(23,114,246,.85)}
      .dlc-whoopt{display:block;width:100%;border:2px solid transparent;border-radius:14px;padding:12px 14px;margin:0 0 8px;background:#fff;text-align:left;font-size:15px;line-height:1.5;color:#1d1d1f;cursor:pointer}
      button.dlc-whoopt:hover{border-color:rgba(23,114,246,.35)}
      .dlc-whoopt b{display:block;font-size:12px;color:#6e6e73;margin-bottom:3px}
      .dlc-whoopt.real{border-color:#34c759;background:#eefbf2;cursor:default}.dlc-whoopt.twin{border-color:#a78bfa;background:#f0f6ff;cursor:default}
      .dlc-whoopt.mine b:after{content:" · 你选的";color:#1772f6}
      .dlc-whoverdict{font-size:17px;font-weight:800;margin:0 0 10px}
      @media(max-width:640px){.dlc-grid{column-gap:8px}.dlc-card{margin-bottom:8px}.dlc-badge{padding:1px 4px;font-size:10px}.dlc-body{padding:8px 9px 9px}
        .dlc-bar{flex-wrap:wrap}.dlc-tabs{flex:1 1 100%;order:2}.dlc-new{order:1;margin-left:auto}.dlc-reply{flex-wrap:wrap}.dlc-reply textarea{flex:1 1 100%}.dlc-reply button{flex:1}
        .dlc-panel{border-radius:20px 20px 0 0;max-height:94vh;align-self:flex-end}.dlc-sheet{padding:0}}
      /* ---- Zhihu feed look ---- */
      .dlc,.dlc-sheet{--ink:#121212;--ink2:#8590a6;--ink3:#444;--line:#f0f2f7;--fill:#f6f6f6;--accent:#1772f6;--red:#1772f6}
      .dlc{margin:0 0 24px}
      .dlc-bar{margin:0;padding:0 20px;background:#fff;border-radius:8px 8px 0 0;box-shadow:0 1px 3px rgba(18,18,18,.1);border-bottom:1px solid var(--line)}
      .dlc-tabs{background:transparent;padding:0;border-radius:0;gap:22px}
      .dlc-tabs button{position:relative;border-radius:0;padding:14px 0;font-size:15px;font-weight:500;color:var(--ink3)}
      .dlc-tabs button:hover{color:var(--ink)}
      .dlc-tabs button.on{background:transparent;box-shadow:none;color:var(--accent);font-weight:600}
      .dlc-tabs button.on:after{content:"";position:absolute;left:0;right:0;bottom:0;height:3px;border-radius:2px;background:var(--accent)}
      .dlc-new{border-radius:4px;padding:7px 14px;box-shadow:none}
      .dlc-tags{margin:0;padding:10px 20px;background:#fff;box-shadow:0 1px 3px rgba(18,18,18,.1);clip-path:inset(0 -6px -6px -6px)}
      .dlc-tags button{border-radius:4px;background:var(--fill);box-shadow:none;color:var(--ink3);font-weight:500}
      .dlc-tags button.on{background:rgba(23,114,246,.08);color:var(--accent)}
      .dlc-grid{column-count:1;background:#fff;border-radius:0 0 8px 8px;box-shadow:0 1px 3px rgba(18,18,18,.1)}
      .dlc-card{margin:0;border-radius:0;box-shadow:none;padding:16px 20px;border-bottom:1px solid var(--line);overflow:visible}
      .dlc-card:last-child{border-bottom:0}
      .dlc-card:hover{transform:none;box-shadow:none;background:#fafbfc}
      .dlc-card h3{margin:8px 0 6px;font-size:18px;font-weight:600;line-height:1.6;color:var(--ink);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
      .dlc-card:hover h3{color:#175199}
      .dlc-foot{font-size:14px;color:var(--ink2);gap:8px}
      .dlc-foot .dlc-av{width:24px;height:24px;border-radius:4px;font-size:10px}
      .dlc-name{flex:0 1 auto;font-weight:600;color:var(--ink);font-size:14px}
      .dlc-bio{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px}
      .dlc-badge{background:rgba(23,114,246,.08);color:var(--accent);border-radius:3px}
      .dlc-kind{position:static;flex:0 0 auto;border-radius:3px;padding:2px 6px;font-size:12px;font-weight:600;background:rgba(241,64,60,.08)!important;color:#f1403c;-webkit-backdrop-filter:none;backdrop-filter:none}
      .dlc-rich{display:flex;gap:16px;align-items:flex-start}
      .dlc .dlc-excerpt{flex:1;min-width:0;margin:0;font-size:15px;line-height:1.67;color:var(--ink);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
      .dlc-more{margin-left:4px;color:#175199;font-size:14px;white-space:nowrap;display:inline-flex;align-items:center;gap:2px}
      .dlc-thumb{flex:0 0 auto;width:190px;height:105px;border-radius:4px;object-fit:cover;background:var(--fill)}
      .dlc-who{border-radius:4px;background:#f6f8fc;padding:14px 16px}
      .dlc-acts{display:flex;align-items:center;gap:22px;margin-top:10px}
      .dlc-like{margin:0;display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border-radius:4px;background:rgba(23,114,246,.1);color:var(--accent);font-size:14px;font-weight:500}
      .dlc-like:hover{background:rgba(23,114,246,.15)}
      .dlc-like.on{background:var(--accent);color:#fff}
      .dlc-act{display:inline-flex;align-items:center;gap:5px;font-size:14px;color:var(--ink2)}
      .dlc-act.on{color:#f6a623}
      .dlc-empty{background:#fff}
      .dlc-panel{border-radius:8px}
      .dlc-primary{border-radius:4px}
      .dlc-reply button.send{background:var(--accent)}
      .dlc-chips button.on,.dlc-tags button.on{background:rgba(23,114,246,.08);color:var(--accent)}
      .dlc-filter{display:flex;align-items:center;gap:10px;background:#fff;padding:10px 20px;box-shadow:0 1px 3px rgba(18,18,18,.1);clip-path:inset(0 -6px -6px -6px)}
      .dlc-filter .dlc-tags{flex:1;min-width:0;padding:0;margin:0;box-shadow:none;clip-path:none}
      .dlc-sort{flex:none;display:flex;gap:2px;padding:2px;border-radius:6px;background:var(--fill, rgba(133,144,166,.14))}
      .dlc-sort button{border:0;background:transparent;border-radius:4px;padding:4px 10px;font-size:13px;font-weight:500;color:#8590a6;cursor:pointer}
      .dlc-sort button.on{background:#fff;color:#121212;box-shadow:0 1px 2px rgba(18,18,18,.1)}
      @media(max-width:640px){.dlc-filter{padding:8px 14px}}
      @media(max-width:640px){.dlc-bar{padding:0 14px}.dlc-tabs{gap:18px}.dlc-card{padding:14px}.dlc-thumb{width:104px;height:72px}.dlc-acts{gap:16px}.dlc-card h3{font-size:16px}.dlc-excerpt{font-size:14px}.dlc-tags{padding:8px 14px}}
    `;
  }

  function mountCommunityV2(doc, { feedColumn, oldComposer, oldFeed, token, toast, requireLogin, api } = {}) {
    if (!feedColumn || doc.querySelector(".dlc")) return;
    appendStyle(doc, "community-v2", communityV2Css());
    watchSheetHistory(doc, ".dlc-sheet");
    if (oldComposer) oldComposer.style.display = "none";
    if (oldFeed) oldFeed.style.display = "none";
    const win = doc.defaultView || window;
    const GRADS = [["#ffe3ea", "#fff1dc"], ["#dfeeff", "#ece6ff"], ["#dcf6ea", "#e6f6ff"], ["#fff3cc", "#ffe0d6"], ["#efe5ff", "#ffe3f1"], ["#e5f0ff", "#e9fff6"]];
    const KIND = { note: copy("Note", "笔记", "筆記"), buddy: copy("Find buddies", "找搭子", "找搭子"), poll: copy("Poll", "投票", "投票"), who: copy("Who's real", "谁是本人", "誰是本人"), link: copy("Link", "分享链接", "分享連結") };
    const WHO_QS = ["暗恋的人突然发来「在吗」，你回什么？", "室友凌晨两点还在打游戏，你怎么说？", "用一句话介绍你自己", "期末周凌晨三点，你在干嘛？", "你妈问「有对象了吗」，你怎么答？", "朋友找你借 500 块，你怎么回？"];
    // 最新 is a sort switch, 投票 and 谁是本人 share 互动, 收藏 lives on the profile page
    const TABS = [["recommend", copy("For you", "推荐", "推薦")], ["school", copy("My school", "同校", "同校")],
      ["buddy", copy("Buddies", "找搭子", "找搭子")], ["play", copy("Games", "互动", "互動")]];
    let sort = "hot";
    const SUGGESTED_TAGS = ["学习氛围", "周末计划", "吃喝", "求助", "宿舍日常", "运动", "考研", "实习"];
    const ACTIVITIES = ["约自习", "约饭", "约运动", "约看展", "约旅行", "约游戏", "其他"];
    let tab = "recommend";
    let tagFilter = "";
    let posts = [];

    const root = doc.createElement("section");
    root.className = "dlc";
    root.setAttribute("data-darlink-local-control", "true");
    root.innerHTML = `
      <div class="dlc-bar"><div class="dlc-tabs">${TABS.map(([k, label]) => `<button type="button" data-tab="${k}" class="${k === tab ? "on" : ""}">${label}</button>`).join("")}</div>
        <button type="button" class="dlc-new">＋ ${copy("Post", "发布", "發布")}</button></div>
      <div class="dlc-filter"><div class="dlc-sort"><button type="button" data-sort="hot" class="on">${copy("Popular", "热门", "熱門")}</button><button type="button" data-sort="new">${copy("Newest", "最新", "最新")}</button></div><div class="dlc-tags"></div></div>
      <div class="dlc-grid"><div class="dlc-empty">${copy("Loading…", "正在加载…", "正在載入…")}</div></div>`;
    if (oldComposer && oldComposer.parentNode) oldComposer.before(root);
    else feedColumn.appendChild(root);
    const grid = root.querySelector(".dlc-grid");
    const tagsBar = root.querySelector(".dlc-tags");

    const avatar = (a) => {
      const src = a && a.avatar;
      if (src && /^(data:image\/|\/files\/|https:\/\/)/.test(src)) return `<span class="dlc-av"><img src="${escapeHtml(src)}" alt=""></span>`;
      return `<span class="dlc-av">${escapeHtml(String((src && src.length <= 3 ? src : (a && a.name) || "DT")).slice(0, 2))}</span>`;
    };
    const headline = (p) => {
      if (p.title || (p.extra && p.extra.title)) return p.title || p.extra.title;
      const first = String(p.body || "").split("\n")[0].trim();
      const m = first.match(/^(.{6,48}?[。！？!?])/);
      return m ? m[1] : first.slice(0, 40);
    };
    const kindBadge = (p) => {
      if (p.post_type === "buddy") return `<span class="dlc-kind buddy">${escapeHtml(p.extra.activity || KIND.buddy)} · ${p.extra.left > 0 ? copy(`${p.extra.left} spots`, `还差 ${p.extra.left} 人`, `還差 ${p.extra.left} 人`) : copy("Full", "已满", "已滿")}</span>`;
      if (p.post_type === "poll") return `<span class="dlc-kind poll">${copy("Poll", "投票", "投票")} · ${p.extra.total || 0} ${copy("voted", "人参与", "人參與")}</span>`;
      if (p.post_type === "who") return `<span class="dlc-kind who">${copy("Who's real", "谁是本人", "誰是本人")} · ${p.extra.total || 0} ${copy("guessed", "人猜过", "人猜過")}</span>`;
      if (p.post_type === "link") return `<span class="dlc-kind">${escapeHtml(p.extra.domain || "link")}</span>`;
      return "";
    };
    const whoCover = (p) => `<div class="dlc-who"><b>${copy("Who wrote it?", "谁是本人？", "誰是本人？")}</b><span>${escapeHtml((p.extra && p.extra.question) || p.title || "")}</span><em><i>A</i><i>B</i></em></div>`;
    // Zhihu-style feed item: author line, bold title, excerpt with a thumbnail on the right, 赞同 / 评论 / 收藏 bar
    const voteLabel = (p) => `<svg viewBox="0 0 24 24" width="10" height="10" fill="currentColor" aria-hidden="true"><path d="M12 4 22 19H2z"/></svg> ${p.liked ? copy("Upvoted", "已赞同", "已贊同") : copy("Upvote", "赞同", "贊同")} ${p.like_count || 0}`;
    const cardHtml = (p) => {
      const title = headline(p);
      const lines = String(p.body || "").split("\n").map((x) => x.trim()).filter(Boolean);
      const excerpt = (p.title ? lines : lines.slice(1)).join(" ").replace(title, "").trim() || (p.title ? "" : lines.join(" ").slice(title.length).trim());
      const author = p.author || {};
      const thumb = p.cover && p.cover.kind === "image" ? `<img class="dlc-thumb" src="${escapeHtml(p.cover.url)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : "";
      const tag = kindBadge(p);
      const body = p.post_type === "who"
        ? whoCover(p)
        : `<div class="dlc-rich">${excerpt ? `<p class="dlc-excerpt">${escapeHtml(excerpt.slice(0, 160))}<span class="dlc-more">${copy("Read more", "阅读全文", "閱讀全文")} <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m6 9 6 6 6-6"/></svg></span></p>` : ""}${thumb}</div>`;
      return `<article class="dlc-card" data-id="${p.id}">
        <div class="dlc-foot">${avatar(author)}<span class="dlc-name">${escapeHtml(author.name || "")}</span>
          ${author.title ? `<span class="dlc-bio">${escapeHtml(author.title)}</span>` : ""}
          ${p.same_school ? `<span class="dlc-badge">${copy("Same school", "同校", "同校")}</span>` : ""}${tag}</div>
        <h3>${p.post_type === "who" ? copy("Guess which one I wrote", "猜猜哪条是我写的", "猜猜哪條是我寫的") : escapeHtml(title)}</h3>
        ${body}
        <div class="dlc-acts">
          <button type="button" class="dlc-like${p.liked ? " on" : ""}" data-like="${p.id}">${voteLabel(p)}</button>
          <span class="dlc-act"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>${p.comment_count ? `${p.comment_count} ${copy("comments", "条评论", "條評論")}` : copy("Comment", "添加评论", "添加評論")}</span>
          <span class="dlc-act${p.bookmarked ? " on" : ""}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/></svg>${p.bookmarked ? copy("Saved", "已收藏", "已收藏") : copy("Save", "收藏", "收藏")}</span>
        </div>
      </article>`;
    };

    const load = async () => {
      const params = new URLSearchParams({ tab, tag: tagFilter });
      if (sort === "new") params.set("sort", "new");
      if (token) params.set("user_token", token);
      const res = await getJSON(`/api/community/v2/feed?${params}`);
      if (!res || !res.ok) { grid.innerHTML = `<div class="dlc-empty">${copy("Community is unavailable right now.", "社区暂时打不开，稍后再试。", "社群暫時打不開，稍後再試。")}</div>`; return; }
      posts = res.posts || [];
      grid.innerHTML = posts.length ? posts.map(cardHtml).join("") : `<div class="dlc-empty">${tab === "saved" ? copy("Nothing saved yet.", "还没有收藏。", "還沒有收藏。") : copy("Nothing here yet — be the first to post.", "这里还空着，来发第一条吧。", "這裡還空著，來發第一條吧。")}</div>`;
      const tags = res.hot_tags || [];
      tagsBar.innerHTML = tags.map((t) => `<button type="button" data-tag="${escapeHtml(t)}" class="${t === tagFilter ? "on" : ""}">#${escapeHtml(t)}</button>`).join("");
      tagsBar.style.display = tags.length ? "" : "none";
      const pending = read(STORAGE.communityOpenPost, null);
      if (pending && pending.id) {
        localStorage.removeItem(STORAGE.communityOpenPost);
        if (!posts.find((x) => x.id === pending.id)) posts.push(pending);
        openDetail(pending.id);
      }
    };
    root.querySelector(".dlc-sort").addEventListener("click", (e) => {
      const b = e.target.closest("[data-sort]"); if (!b || b.dataset.sort === sort) return;
      sort = b.dataset.sort;
      root.querySelectorAll(".dlc-sort button").forEach((x) => x.classList.toggle("on", x === b));
      load();
    });

    const like = async (id) => {
      if (requireLogin && !requireLogin()) return null;
      const res = await postJSON(`/api/community/posts/${id}/like`, { user_token: token });
      if (!res || !res.ok) return null;
      const p = posts.find((x) => x.id === id);
      if (p) { p.liked = Boolean(res.liked); p.like_count = res.like_count ?? res.count ?? p.like_count; }
      return p;
    };

    root.querySelector(".dlc-tabs").addEventListener("click", (e) => {
      const b = e.target.closest("[data-tab]"); if (!b) return;
      tab = b.dataset.tab;
      root.querySelectorAll(".dlc-tabs button").forEach((x) => x.classList.toggle("on", x === b));
      if (tab === "saved" && !token) { requireLogin && requireLogin(); }
      load();
    });
    tagsBar.addEventListener("click", (e) => {
      const b = e.target.closest("[data-tag]"); if (!b) return;
      tagFilter = tagFilter === b.dataset.tag ? "" : b.dataset.tag;
      load();
    });
    grid.addEventListener("click", async (e) => {
      const likeBtn = e.target.closest("[data-like]");
      if (likeBtn) {
        e.stopPropagation();
        const p = await like(Number(likeBtn.dataset.like));
        if (p) { likeBtn.classList.toggle("on", p.liked); likeBtn.innerHTML = voteLabel(p); }
        return;
      }
      const card = e.target.closest(".dlc-card");
      if (card) openDetail(Number(card.dataset.id));
    });
    root.querySelector(".dlc-new").addEventListener("click", () => { if (!requireLogin || requireLogin()) openComposer(); });

    const sheet = (html) => {
      doc.querySelector(".dlc-sheet")?.remove();
      const node = doc.createElement("div");
      node.className = "dlc-sheet";
      node.setAttribute("data-darlink-local-control", "true");
      node.innerHTML = `<section class="dlc-panel" role="dialog" aria-modal="true">${html}</section>`;
      doc.body.appendChild(node);
      node.addEventListener("click", (ev) => { if (ev.target === node || ev.target.closest(".dlc-x")) node.remove(); });
      return node;
    };

    const extraBlock = (p) => {
      const x = p.extra || {};
      if (p.post_type === "who") {
        if (!x.revealed) {
          return `<div class="dlc-box" data-who><div class="dlc-hint" style="margin:0 0 8px">${copy("One of these is the person, one is their AI twin. Guess to reveal.", "一条是 TA 本人写的，一条是 TA 的 AI 分身写的。猜完才揭晓。", "一條是 TA 本人寫的，一條是 TA 的 AI 分身寫的。猜完才揭曉。")}</div>
            ${["A", "B"].map((k, i) => `<button type="button" class="dlc-whoopt" data-guess="${i}"><b>${k}</b>${escapeHtml(x[k] || "")}</button>`).join("")}</div>`;
        }
        const verdict = x.own ? (x.total ? copy(`Your twin fooled ${x.fooled_pct}% of ${x.total} people`, `你的分身骗过了 ${x.fooled_pct}% 的人（${x.total} 人猜过）`, `你的分身騙過了 ${x.fooled_pct}% 的人（${x.total} 人猜過）`) : copy("Nobody has guessed yet.", "还没有人来猜。", "還沒有人來猜。"))
          : x.right ? copy("You got it!", "猜对了！", "猜對了！") : copy("Fooled by the twin…", "被分身骗了……", "被分身騙了……");
        return `<div class="dlc-box"><div class="dlc-whoverdict">${verdict}</div>
          ${["A", "B"].map((k, i) => `<div class="dlc-whoopt ${x.real_is === k ? "real" : "twin"}${x.mine === i ? " mine" : ""}"><b>${k} · ${x.real_is === k ? copy("the person", "本人", "本人") : copy("AI twin", "AI 分身", "AI 分身")} · ${(x.pcts || [0, 0])[i]}%</b>${escapeHtml(x[k] || "")}</div>`).join("")}</div>`;
      }
      if (p.post_type === "poll") {
        return `<div class="dlc-box" data-poll>${(x.options || []).map((o, i) => `<button type="button" class="dlc-opt${x.mine === i ? " mine" : ""}" data-opt="${i}">
          <i style="width:${x.mine != null ? (x.pcts[i] || 0) : 0}%"></i><span>${escapeHtml(o)}</span><b>${x.mine != null ? `${x.pcts[i] || 0}%` : ""}</b></button>`).join("")}
          <div class="dlc-hint">${x.total || 0} ${copy("people voted", "人参与", "人參與")}</div></div>`;
      }
      if (p.post_type === "buddy") {
        return `<div class="dlc-box"><div class="dlc-buddy-row"><span>${copy("What", "约", "約")} <b>${escapeHtml(x.activity || "")}</b></span>
          ${x.when ? `<span>${copy("When", "时间", "時間")} <b>${escapeHtml(x.when)}</b></span>` : ""}${x.where ? `<span>${copy("Where", "地点", "地點")} <b>${escapeHtml(x.where)}</b></span>` : ""}
          <span>${copy("Spots", "名额", "名額")} <b>${(x.joined || 0) + 1}/${x.capacity}</b></span></div>
          ${x.joined_names && x.joined_names.length ? `<div class="dlc-hint">${copy("Joined", "已加入", "已加入")}：${x.joined_names.map(escapeHtml).join("、")}</div>` : ""}
          ${p.own ? "" : `<button type="button" class="dlc-primary" data-join ${x.i_joined || x.left <= 0 ? "disabled" : ""} style="margin-top:10px">${x.i_joined ? copy("Joined — they'll get your friend request", "已加入，对方会收到你的好友申请", "已加入，對方會收到你的好友申請") : x.left <= 0 ? copy("Full", "已满", "已滿") : copy("I'm in", "我要加入", "我要加入")}</button>`}</div>`;
      }
      if (p.post_type === "link" && x.url) {
        return `<a class="dlc-link" href="${escapeHtml(x.url)}" target="_blank" rel="noopener noreferrer">${x.thumbnail ? `<img src="${escapeHtml(x.thumbnail)}" alt="" referrerpolicy="no-referrer">` : ""}
          <div><b>${escapeHtml(x.title || x.url)}</b>${x.summary ? `<small>${escapeHtml(x.summary.slice(0, 80))}</small>` : ""}<small>${escapeHtml(x.domain || "")} ›</small></div></a>`;
      }
      return "";
    };

    const openDetail = async (id) => {
      const p = posts.find((x) => x.id === id); if (!p) return;
      const node = sheet(`
        <div class="dlc-head">${avatar(p.author)}<div><b>${escapeHtml(p.author.name || "")}</b><small>${escapeHtml(p.author_school || p.author.title || "")}</small></div>
          ${p.author_profile_id && !p.own ? `<button type="button" class="dlc-meet">${copy("Get to know", "想认识 TA", "想認識 TA")}</button>` : ""}
          <button type="button" class="dlc-x" aria-label="${copy("Close", "关闭", "關閉")}">×</button></div>
        ${p.title ? `<h2>${escapeHtml(p.title)}</h2>` : `<div style="height:10px"></div>`}
        ${p.image_url ? `<img class="dlc-img" src="${escapeHtml(p.image_url)}" alt="">` : ""}
        ${p.post_type === "who" ? "" : `<p class="dlc-text-body">${escapeHtml(p.body || "")}</p>`}
        ${extraBlock(p)}
        ${p.tags && p.tags.length ? `<div class="dlc-taglist">${p.tags.map((t) => `<span>#${escapeHtml(t)}</span>`).join("")}</div>` : ""}
        <div class="dlc-actions"><button type="button" data-act="like" class="${p.liked ? "on" : ""}">${p.liked ? "♥" : "♡"} ${p.like_count || 0}</button>
          <button type="button" data-act="save" class="${p.bookmarked ? "on" : ""}">${p.bookmarked ? "★" : "☆"} ${p.bookmark_count || 0}</button>
          <span data-ccount>💬 ${p.comment_count || 0}</span>${p.own ? `<button type="button" class="dlc-del" data-act="delete">${copy("Delete", "删除", "刪除")}</button>` : ""}</div>
        <div class="dlc-comments"><div class="dlc-hint">${copy("Loading comments…", "正在加载评论…", "正在載入評論…")}</div></div>
        <div class="dlc-reply"><textarea maxlength="300" placeholder="${copy("Say something nice", "说点什么…", "說點什麼…")}"></textarea>
          <button type="button" data-act="twin">✨ ${copy("Twin drafts", "分身帮我想", "分身幫我想")}</button><button type="button" class="send" data-act="send">${copy("Send", "发送", "發送")}</button></div>`);
      const comments = node.querySelector(".dlc-comments");
      const loadComments = async () => {
        const res = await getJSON(`/api/community/posts/${id}/comments${token ? `?user_token=${encodeURIComponent(token)}` : ""}`);
        const list = (res && res.comments) || [];
        comments.innerHTML = list.length ? list.map((c) => `<div class="dlc-comment"><b>${escapeHtml((c.author && c.author.name) || "")}</b>${escapeHtml(c.body || "")}</div>`).join("")
          : `<div class="dlc-hint">${copy("No comments yet.", "还没有评论，抢个沙发。", "還沒有評論，搶個沙發。")}</div>`;
      };
      loadComments();
      node.querySelector(".dlc-meet")?.addEventListener("click", () => { node.remove(); openIcebreaker(p.author_profile_id, { twinName: p.author.name }, api); });
      node.querySelector("[data-poll]")?.addEventListener("click", async (ev) => {
        const b = ev.target.closest("[data-opt]"); if (!b) return;
        if (requireLogin && !requireLogin()) return;
        const res = await postJSON(`/api/community/v2/posts/${id}/vote`, { user_token: token, option: Number(b.dataset.opt) });
        if (res && res.ok) { p.extra = res.extra; node.querySelector("[data-poll]").outerHTML = extraBlock(p); openDetail(id); }
      });
      node.querySelector("[data-who]")?.addEventListener("click", async (ev) => {
        const b = ev.target.closest("[data-guess]"); if (!b) return;
        if (requireLogin && !requireLogin()) return;
        const res = await postJSON(`/api/community/v2/posts/${id}/vote`, { user_token: token, option: Number(b.dataset.guess) });
        if (res && res.ok) { p.extra = res.extra; openDetail(id); }
      });
      node.querySelector("[data-join]")?.addEventListener("click", async (ev) => {
        if (requireLogin && !requireLogin()) return;
        const joinBtn = ev.currentTarget;
        joinBtn.disabled = true;
        const res = await postJSON(`/api/community/v2/posts/${id}/join`, { user_token: token });
        if (res && res.ok) { p.extra = res.extra; toast && toast(copy("Joined! They got your friend request.", "已加入！对方会收到你的好友申请。", "已加入！對方會收到你的好友申請。")); openDetail(id); load(); }
        else { joinBtn.disabled = false; toast && toast(res && res.reason === "full" ? copy("Already full.", "名额满了。", "名額滿了。") : copy("Could not join.", "加入失败，稍后再试。", "加入失敗，稍後再試。")); }
      });
      node.querySelector(".dlc-actions").addEventListener("click", async (ev) => {
        const act = ev.target.closest("[data-act]")?.dataset.act;
        if (act === "like") { const q = await like(id); if (q) { ev.target.classList.toggle("on", q.liked); ev.target.textContent = `${q.liked ? "♥" : "♡"} ${q.like_count || 0}`; } }
        if (act === "save") {
          if (requireLogin && !requireLogin()) return;
          const res = await postJSON(`/api/community/v2/posts/${id}/bookmark`, { user_token: token });
          if (res && res.ok) { p.bookmarked = res.bookmarked; p.bookmark_count = res.count; ev.target.classList.toggle("on", res.bookmarked); ev.target.textContent = `${res.bookmarked ? "★" : "☆"} ${res.count}`; }
        }
        if (act === "delete" && win.confirm(copy("Delete this post?", "确定删除这条帖子？", "確定刪除這條帖子？"))) {
          const res = await postJSON(`/api/community/posts/${id}/delete`, { user_token: token });
          if (res && res.ok) { node.remove(); load(); }
        }
      });
      const box = node.querySelector(".dlc-reply textarea");
      node.querySelector(".dlc-reply").addEventListener("click", async (ev) => {
        const act = ev.target.closest("[data-act]")?.dataset.act;
        if (!act) return;
        if (requireLogin && !requireLogin()) return;
        if (act === "twin") {
          ev.target.disabled = true;
          const res = await postJSON("/api/twin/take", { user_token: token, title: headline(p), context: String(p.body || "").slice(0, 300), kind: "comment" });
          ev.target.disabled = false;
          if (res && res.ok) { box.value = res.text; box.focus(); }
        }
        if (act === "send") {
          const text = box.value.trim(); if (!text) return;
          ev.target.disabled = true;
          const res = await postJSON(`/api/community/posts/${id}/comments`, { user_token: token, body: text });
          ev.target.disabled = false;
          if (res && res.ok) {
            box.value = "";
            p.comment_count = res.comment_count || (p.comment_count || 0) + 1;
            const cc = node.querySelector("[data-ccount]");
            if (cc) cc.textContent = `💬 ${p.comment_count}`;
            loadComments();
          }
        }
      });
    };

    const compressImage = (file) => new Promise((resolve) => {
      const reader = new win.FileReader();
      reader.onload = () => {
        const img = new win.Image();
        img.onload = () => {
          const scale = Math.min(1, 1280 / Math.max(img.width, img.height));
          const canvas = doc.createElement("canvas");
          canvas.width = Math.round(img.width * scale); canvas.height = Math.round(img.height * scale);
          canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.8));
        };
        img.onerror = () => resolve("");
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

    const openComposer = (opts = {}) => {
      let kind = "note";
      let vis = opts.vis === "friends" ? "friends" : "public";
      let image = "";
      let link = null;
      const chosenTags = new Set();
      const node = sheet(`
        <div class="dlc-head"><b style="font-size:17px">${copy("New post", "发布", "發布")}</b><button type="button" class="dlc-x">×</button></div>
        <div class="dlc-form">
          <div class="dlc-seg" style="margin-top:12px">${Object.entries(KIND).map(([k, label]) => `<button type="button" data-kind="${k}" class="${k === kind ? "on" : ""}">${label}</button>`).join("")}</div>
          <div data-fields></div>
          <label>${copy("Tags", "话题", "話題")}</label><div class="dlc-chips" data-tags>${SUGGESTED_TAGS.map((t) => `<button type="button" data-t="${t}">#${t}</button>`).join("")}</div>
          <label>${copy("Who can see it", "谁可以看", "誰可以看")}</label><div class="dlc-seg" data-vis style="grid-template-columns:1fr 1fr">
            <button type="button" data-v="public" class="${vis === "public" ? "on" : ""}">${copy("Everyone · Campus", "所有人 · 校园", "所有人 · 校園")}</button>
            <button type="button" data-v="friends" class="${vis === "friends" ? "on" : ""}">${copy("Friends only", "仅好友 · 好友圈", "僅好友 · 好友圈")}</button></div>
          <button type="button" class="dlc-twin" data-act="twin">✨ ${copy("Let my twin draft it (you edit before posting)", "让分身帮我写（发之前你可以改）", "讓分身幫我寫（發之前你可以改）")}</button>
          <button type="button" class="dlc-primary" data-act="publish" style="margin-top:10px">${copy("Publish", "发布", "發布")}</button>
        </div>`);
      const fields = node.querySelector("[data-fields]");
      const renderFields = () => {
        const twinBtn = node.querySelector("[data-act=twin]");
        if (twinBtn) twinBtn.hidden = kind === "who";
        const common = `<label>${copy("Title", "标题", "標題")}</label><input data-f="title" maxlength="40" placeholder="${copy("A catchy title", "起个好标题，更多人会点开", "起個好標題，更多人會點開")}">
          <label>${kind === "buddy" ? copy("What's the plan", "想约什么、希望什么样的人", "想約什麼、希望什麼樣的人") : copy("Content", "正文", "正文")}</label><textarea data-f="body" maxlength="1200"></textarea>`;
        if (kind === "who") {
          fields.innerHTML = `<label>${copy("Question", "出一道题", "出一道題")}</label><input data-f="title" maxlength="40" placeholder="${copy("e.g. Your crush texts “you there?” — what do you reply?", "比如：暗恋的人发来「在吗」，你回什么？", "比如：暗戀的人發來「在嗎」，你回什麼？")}">
            <div class="dlc-chips" data-qs style="margin-top:8px">${WHO_QS.map((q) => `<button type="button" data-q="${escapeHtml(q)}">${escapeHtml(q)}</button>`).join("")}</div>
            <label>${copy("Your answer (type it like a chat message)", "你的回答（像平时发微信一样）", "你的回答（像平時發微信一樣）")}</label><textarea data-f="body" maxlength="120" style="min-height:72px"></textarea>
            <div class="dlc-hint">${copy("After you post, your twin answers too without seeing yours. Friends guess which one you wrote.", "发布后，你的分身会在看不到你答案的情况下也答一条，大家来猜哪条是你写的。", "發布後，你的分身會在看不到你答案的情況下也答一條，大家來猜哪條是你寫的。")}</div>`;
          fields.querySelector("[data-qs]").addEventListener("click", (ev) => {
            const b = ev.target.closest("[data-q]"); if (!b) return;
            fields.querySelector("[data-f=title]").value = b.dataset.q;
            fields.querySelector("[data-f=body]").focus();
          });
        } else if (kind === "note") {
          fields.innerHTML = common + `<label>${copy("Image (optional)", "图片（可选）", "圖片（可選）")}</label><input data-f="image" type="file" accept="image/*">`;
        } else if (kind === "buddy") {
          fields.innerHTML = `<label>${copy("Activity", "约什么", "約什麼")}</label><div class="dlc-chips" data-act-chips>${ACTIVITIES.map((a, i) => `<button type="button" data-a="${a}" class="${i === 0 ? "on" : ""}">${a}</button>`).join("")}</div>`
            + common + `<div class="dlc-row2"><div><label>${copy("When", "时间", "時間")}</label><input data-f="when" maxlength="30" placeholder="${copy("e.g. Sat afternoon", "如：周六下午", "如：週六下午")}"></div>
            <div><label>${copy("Where", "地点", "地點")}</label><input data-f="where" maxlength="30" placeholder="${copy("e.g. Main library", "如：图书馆三楼", "如：圖書館三樓")}"></div></div>
            <label>${copy("Group size (incl. you)", "一共几个人（含你）", "一共幾個人（含你）")}</label><input data-f="capacity" type="number" min="2" max="10" value="3">`;
          fields.querySelector("[data-act-chips]").addEventListener("click", (ev) => {
            const b = ev.target.closest("[data-a]"); if (!b) return;
            fields.querySelectorAll("[data-a]").forEach((x) => x.classList.toggle("on", x === b));
          });
        } else if (kind === "poll") {
          fields.innerHTML = common + `<label>${copy("Options (2-4)", "选项（2 到 4 个）", "選項（2 到 4 個）")}</label>
            ${[0, 1, 2, 3].map((i) => `<input data-opt="${i}" maxlength="20" placeholder="${copy(`Option ${i + 1}`, `选项 ${i + 1}${i > 1 ? "（可选）" : ""}`, `選項 ${i + 1}${i > 1 ? "（可選）" : ""}`)}" style="margin-bottom:6px">`).join("")}`;
        } else {
          fields.innerHTML = `<label>${copy("Link", "链接（知乎或任意网页）", "連結（知乎或任意網頁）")}</label><input data-f="url" placeholder="https://www.zhihu.com/question/...">
            <div data-preview class="dlc-hint"></div>` + common.replace(copy("Content", "正文", "正文"), copy("Your take", "说说你的看法", "說說你的看法"));
          const urlInput = fields.querySelector("[data-f=url]");
          const preview = fields.querySelector("[data-preview]");
          urlInput.addEventListener("change", async () => {
            const url = urlInput.value.trim(); if (!url) return;
            preview.textContent = copy("Fetching preview…", "正在生成预览…", "正在生成預覽…");
            const res = await getJSON(`/api/community/v2/link-preview?url=${encodeURIComponent(url)}&user_token=${encodeURIComponent(token || "")}`);
            if (!res || !res.ok) { link = null; preview.textContent = copy("Could not read this link.", "这个链接读不到，换一个试试。", "這個連結讀不到，換一個試試。"); return; }
            link = res;
            const titleBox = fields.querySelector("[data-f=title]");
            if (res.needs_title) {
              preview.innerHTML = `<div class="dlc-link"><div><b>${escapeHtml(res.domain)}</b><small>${copy("This site does not share its title. Write one below so people know what it is.", "这个网站不让外部读取标题，在下面写一句它讲了什么吧。", "這個網站不讓外部讀取標題，在下面寫一句它講了什麼吧。")}</small></div></div>`;
              if (titleBox) titleBox.focus();
              return;
            }
            preview.innerHTML = `<a class="dlc-link" href="${escapeHtml(res.url)}" target="_blank" rel="noopener noreferrer">${res.thumbnail ? `<img src="${escapeHtml(res.thumbnail)}" alt="" referrerpolicy="no-referrer">` : ""}<div><b>${escapeHtml(res.title)}</b><small>${escapeHtml(res.domain)}</small></div></a>`;
            if (titleBox && !titleBox.value) titleBox.value = res.title.slice(0, 40);
          });
        }
        fields.querySelector("[data-f=image]")?.addEventListener("change", async (ev) => {
          const file = ev.target.files && ev.target.files[0];
          image = file ? await compressImage(file) : "";
        });
      };
      renderFields();
      if (opts.title || opts.body) {  // prefilled from the Zhihu hot board ("在社区讨论")
        const t = fields.querySelector("[data-f=title]"); const b = fields.querySelector("[data-f=body]");
        if (t && opts.title) t.value = String(opts.title).slice(0, 40);
        if (b && opts.body) { b.value = opts.body; b.focus(); b.setSelectionRange(b.value.length, b.value.length); }
      }
      node.querySelector(".dlc-seg").addEventListener("click", (ev) => {
        const b = ev.target.closest("[data-kind]"); if (!b) return;
        kind = b.dataset.kind; image = ""; link = null;
        b.parentNode.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
        renderFields();
      });
      node.querySelector("[data-vis]").addEventListener("click", (ev) => {
        const b = ev.target.closest("[data-v]"); if (!b) return;
        vis = b.dataset.v;
        b.parentNode.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
      });
      node.querySelector("[data-tags]").addEventListener("click", (ev) => {
        const b = ev.target.closest("[data-t]"); if (!b) return;
        if (chosenTags.has(b.dataset.t)) chosenTags.delete(b.dataset.t); else if (chosenTags.size < 3) chosenTags.add(b.dataset.t);
        b.classList.toggle("on", chosenTags.has(b.dataset.t));
      });
      const val = (sel) => (fields.querySelector(sel)?.value || "").trim();
      node.querySelector("[data-act=twin]").addEventListener("click", async (ev) => {
        ev.target.disabled = true; ev.target.textContent = copy("Your twin is writing…", "分身正在写…", "分身正在寫…");
        const hint = [link && link.title, kind === "buddy" ? fields.querySelector("[data-a].on")?.dataset.a : "", val("[data-f=title]"), val("[data-f=body]")].filter(Boolean).join("；");
        const res = await postJSON("/api/community/v2/draft", { user_token: token, kind, hint });
        ev.target.disabled = false; ev.target.textContent = `✨ ${copy("Draft again", "再写一版", "再寫一版")}`;
        if (!res || !res.ok) { toast && toast(copy("Your twin is busy, try again.", "分身有点忙，再点一次试试。", "分身有點忙，再點一次試試。")); return; }
        const t = fields.querySelector("[data-f=title]"); const bd = fields.querySelector("[data-f=body]");
        if (t) t.value = res.title || t.value; if (bd) bd.value = res.body || bd.value;
        if (kind === "poll" && Array.isArray(res.options)) res.options.slice(0, 4).forEach((o, i) => { const inp = fields.querySelector(`[data-opt="${i}"]`); if (inp) inp.value = o; });
        (res.tags || []).forEach((tg) => { if (chosenTags.size < 3) chosenTags.add(tg); });
        const chips = node.querySelector("[data-tags]");
        (res.tags || []).forEach((tg) => { if (!chips.querySelector(`[data-t="${CSS.escape(tg)}"]`)) chips.insertAdjacentHTML("afterbegin", `<button type="button" data-t="${escapeHtml(tg)}" class="on">#${escapeHtml(tg)}</button>`); });
        chips.querySelectorAll("[data-t]").forEach((x) => x.classList.toggle("on", chosenTags.has(x.dataset.t)));
      });
      node.querySelector("[data-act=publish]").addEventListener("click", async (ev) => {
        const extra = {};
        if (kind === "buddy") {
          extra.activity = fields.querySelector("[data-a].on")?.dataset.a || "其他";
          extra.when = val("[data-f=when]"); extra.where = val("[data-f=where]"); extra.capacity = Number(val("[data-f=capacity]") || 3);
        }
        if (kind === "poll") extra.options = [0, 1, 2, 3].map((i) => val(`[data-opt="${i}"]`)).filter(Boolean);
        if (kind === "link") {
          if (!link) { toast && toast(copy("Add a link first.", "先贴一个链接。", "先貼一個連結。")); return; }
          Object.assign(extra, { url: link.url, title: link.title || val("[data-f=title]") || link.domain, summary: link.summary, thumbnail: link.thumbnail });
        }
        if (kind === "who") {
          extra.answer = val("[data-f=body]");
          if (!val("[data-f=title]") || !extra.answer) { toast && toast(copy("Write the question and your answer.", "写好题目和你的回答。", "寫好題目和你的回答。")); return; }
        }
        if (kind === "poll" && extra.options.length < 2) { toast && toast(copy("Add at least two options.", "至少两个选项。", "至少兩個選項。")); return; }
        const body = val("[data-f=body]");
        const title = val("[data-f=title]");
        if (!body && !title) { toast && toast(copy("Write something first.", "先写点内容吧。", "先寫點內容吧。")); return; }
        const publishBtn = ev.target;
        const publishLabel = publishBtn.textContent;
        publishBtn.disabled = true;
        if (kind === "who") publishBtn.textContent = copy("Your twin is imitating you…", "分身正在模仿你……", "分身正在模仿你……");
        const res = await postJSON("/api/community/v2/posts", { user_token: token, kind, title, body: body || title, tags: Array.from(chosenTags), image_url: image, extra, visibility: vis }, { timeoutMs: 60000 });
        publishBtn.disabled = false;
        publishBtn.textContent = publishLabel;
        if (!res || !res.ok) { toast && toast(res && res.reason === "too_many" ? copy("Slow down a little.", "发得有点快，休息一下再发。", "發得有點快，休息一下再發。") : res && res.reason === "twin_busy" ? copy("Your twin is busy, try again.", "分身有点忙，再发一次试试。", "分身有點忙，再發一次試試。") : copy("Post failed.", "发布失败，稍后再试。", "發布失敗，稍後再試。")); return; }
        node.remove();
        toast && toast(vis === "friends" ? copy("Posted — only your friends can see it.", "已发到好友圈，只有好友能看到。", "已發到好友圈，只有好友能看到。") : copy("Posted!", "发布成功！", "發布成功！"));
        if (vis !== "friends") {
          tab = "latest";
          root.querySelectorAll(".dlc-tabs button").forEach((x) => x.classList.toggle("on", x.dataset.tab === tab));
          load();
        }
        root.dispatchEvent(new win.CustomEvent("dlc:posted", { detail: res.post || { visibility: vis } }));
      });
    };

    load();
    return { root, openComposer, reload: load, openPost: (row) => { if (!posts.find((x) => x.id === row.id)) posts.push(row); openDetail(row.id); } };
  }


  // ---------- 知乎热榜 board: the full hot list as a main-column tab, laid out like zhihu.com/hot ----------
  function zhihuBoardCss() {
    return `
      .dlz{background:#fff;border-radius:8px;box-shadow:0 1px 3px rgba(18,18,18,.1);margin:0 0 24px;color:#121212}
      .dlz-top{display:flex;align-items:center;gap:10px;padding:14px 20px;border-bottom:1px solid #f0f2f7}
      .dlz-logo{display:inline-flex;align-items:center;height:24px;padding:0 7px;border-radius:4px;background:#1772f6;color:#fff;font-size:13px;font-weight:700}
      .dlz-top b{font-size:16px;font-weight:600}
      .dlz-top small{font-size:13px;color:#8590a6}
      .dlz-top button{margin-left:auto;border:0;border-radius:4px;padding:6px 12px;background:rgba(23,114,246,.08);color:#1772f6;font-size:13px;font-weight:600;cursor:pointer}
      .dlz-cats{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:12px 20px 4px}
      .dlz-cats::-webkit-scrollbar{display:none}
      .dlz-cats button{flex:0 0 auto;border:0;border-radius:4px;padding:5px 12px;background:#f6f6f6;color:#444;font-size:13px;cursor:pointer}
      .dlz-cats button.on{background:rgba(23,114,246,.08);color:#1772f6;font-weight:600}
      .dlz-list{list-style:none;margin:0;padding:0 20px}
      .dlz-item{display:flex;gap:16px;padding:18px 0;border-bottom:1px solid #f0f2f7}
      .dlz-item:last-child{border-bottom:0}
      .dlz-rank{flex:0 0 28px;font-size:18px;font-weight:700;line-height:28px;color:#999;text-align:center;font-variant-numeric:tabular-nums}
      .dlz-rank.r1{color:#f1403c}.dlz-rank.r2{color:#ff6b00}.dlz-rank.r3{color:#ff9607}
      .dlz-body{flex:1;min-width:0}
      .dlz-title{display:block;font-size:18px;font-weight:600;line-height:1.55;color:#121212;text-decoration:none}
      .dlz-title:hover{color:#175199}
      .dlz-sum{margin:6px 0 0;font-size:15px;line-height:1.67;color:#444;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
      .dlz-meta{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin-top:10px;font-size:14px;color:#8590a6}
      .dlz-heat{display:inline-flex;align-items:center;gap:4px;color:#8590a6}
      .dlz-cat{padding:1px 6px;border-radius:3px;background:#f6f6f6;font-size:12px;color:#8590a6}
      .dlz-meta button{border:0;background:transparent;padding:0;font-size:14px;color:#1772f6;cursor:pointer;display:inline-flex;align-items:center;gap:4px}
      .dlz-meta button:hover{color:#0e5fd8}
      .dlz-thumb{flex:0 0 auto;width:190px;height:105px;border-radius:4px;object-fit:cover;background:#f6f6f6}
      .dlz-state{padding:40px 0;text-align:center;font-size:14px;color:#8590a6}
      .dlz-foot{padding:12px 20px 16px;font-size:12px;color:#8590a6;border-top:1px solid #f0f2f7}
      .dlz-foot a{color:inherit}
      .dlz-side{display:flex;gap:14px;align-items:center;padding:16px 18px;background:#fff;border-radius:8px;box-shadow:0 1px 3px rgba(18,18,18,.1);margin:0 0 16px}
      .dlz-side img{flex:0 0 auto;width:72px;height:92px;object-fit:cover;object-position:center 60%}
      .dlz-side b{display:block;font-size:15px;color:#121212;margin-bottom:4px}
      .dlz-side p{margin:0;font-size:13px;line-height:1.6;color:#444}
      body:not(.dls-mode-hot) .dlz-side{display:none}
      body.dls-mode-hot main aside .darlink-friend-hub{display:none}
      @media(max-width:1023px){.dlz-side{display:none!important}}
      @media(max-width:640px){.dlz-top{padding:12px 14px}.dlz-list{padding:0 14px}.dlz-cats{padding:10px 14px 2px}.dlz-item{gap:10px;padding:14px 0}
        .dlz-rank{flex-basis:20px;font-size:16px}.dlz-title{font-size:16px}.dlz-sum{display:none}.dlz-thumb{width:96px;height:64px}}
    `;
  }

  function mountZhihuHotBoard(doc, { feedColumn, aside, cv2, token, requireLogin } = {}) {
    if (!feedColumn || !cv2 || !cv2.root || doc.querySelector(".dlz")) return null;
    appendStyle(doc, "zhihu-board", zhihuBoardCss());
    const root = doc.createElement("section");
    root.className = "dlz";
    root.hidden = true;
    root.setAttribute("data-darlink-local-control", "true");
    root.innerHTML = `
      <div class="dlz-top"><span class="dlz-logo">${copy("Zhihu", "知乎", "知乎")}</span><b>${copy("Trending", "热榜", "熱榜")}</b>
        <small></small><button type="button" data-act="refresh">${copy("Refresh", "刷新", "重新整理")}</button></div>
      <div class="dlz-cats"></div>
      <ol class="dlz-list"><li class="dlz-state">${copy("Loading…", "正在加载…", "正在載入…")}</li></ol>
      <p class="dlz-foot"></p>`;
    cv2.root.after(root);
    if (aside) {  // 刘看山 tip in the side column while the board is open
      const side = doc.createElement("section");
      side.className = "dlz-side";
      side.setAttribute("data-darlink-local-control", "true");
      side.innerHTML = `<img src="/files/kanshan/kanshan.jpg" alt="${copy("Liu Kanshan", "刘看山", "劉看山")}">
        <div><b>${copy("Kanshan's tip", "刘看山提醒你", "劉看山提醒你")}</b>
        <p>${copy("Tap “Discuss on campus” to bring a trending question back to your classmates. Take a side on it in chat and your twin learns where you stand.", "点「在校园里聊聊」，把知乎热议带回校园和同学聊。在聊天里对热点表个态，你的分身会越来越懂你的立场。", "點「在校園裡聊聊」，把知乎熱議帶回校園和同學聊。在聊天裡對熱點表個態，你的分身會越來越懂你的立場。")}</p></div>`;
      aside.insertBefore(side, aside.firstChild);
    }
    const list = root.querySelector(".dlz-list");
    const cats = root.querySelector(".dlz-cats");
    let items = [];
    let cat = "";
    let loaded = false;

    const flame = `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 2c1 4 5 5.5 5 11a5 5 0 0 1-10 0c0-2.5 1.2-4 2.5-5.2C9.7 10 10.5 11 11.4 11.6 11 8 11.6 4.6 12 2z"/></svg>`;
    const render = () => {
      const shown = cat ? items.filter((it) => it.category === cat) : items;
      if (!shown.length) { list.innerHTML = `<li class="dlz-state">${copy("Nothing to show yet.", "暂时没有内容，稍后再来看看。", "暫時沒有內容，稍後再來看看。")}</li>`; return; }
      list.innerHTML = shown.map((it) => {
        const rank = items.indexOf(it) + 1;
        return `<li class="dlz-item" data-i="${items.indexOf(it)}">
          <span class="dlz-rank${rank <= 3 ? ` r${rank}` : ""}">${rank}</span>
          <div class="dlz-body">
            <a class="dlz-title" href="${escapeHtml(it.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(it.title)}</a>
            ${it.summary ? `<p class="dlz-sum">${escapeHtml(it.summary)}</p>` : ""}
            <div class="dlz-meta">${it.heat ? `<span class="dlz-heat">${flame}${escapeHtml(it.heat)}</span>` : ""}
              ${it.category && it.category !== "其他" ? `<span class="dlz-cat">${escapeHtml(it.category)}</span>` : ""}
              <button type="button" data-act="twin">${copy("Chat with a twin", "发给分身聊聊", "發給分身聊聊")}</button>
              <button type="button" data-act="discuss">${copy("Discuss on campus", "在校园里聊聊", "在校園裡聊聊")}</button></div>
          </div>
          ${it.thumbnail ? `<img class="dlz-thumb" src="${escapeHtml(it.thumbnail)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : ""}
        </li>`;
      }).join("");
    };
    const load = async (fresh = false) => {
      const params = new URLSearchParams({ tab: "hot" });
      if (token) params.set("user_token", token);
      if (fresh === true) params.set("fresh", "1");
      const res = await getJSON(`/api/community/zhihu-feed?${params}`);
      if (!res || !res.ok) { list.innerHTML = `<li class="dlz-state">${copy("Zhihu is unavailable right now.", "知乎热榜暂时打不开，稍后再试。", "知乎熱榜暫時打不開，稍後再試。")}</li>`; return; }
      loaded = true;
      items = res.items || [];
      const names = [...new Set(items.map((it) => it.category).filter((c) => c && c !== "其他"))];
      cats.innerHTML = names.length > 1 ? [`<button type="button" data-cat="" class="${cat ? "" : "on"}">${copy("All", "全部", "全部")}</button>`, ...names.map((c) => `<button type="button" data-cat="${escapeHtml(c)}" class="${c === cat ? "on" : ""}">${escapeHtml(c)}</button>`)].join("") : "";
      const stamp = res.updated_at ? new Date(res.updated_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
      root.querySelector(".dlz-top small").textContent = stamp ? copy(`updated ${stamp}`, `${stamp} 更新`, `${stamp} 更新`) : "";
      root.querySelector(".dlz-foot").innerHTML = `${copy("From the official", "数据来自", "數據來自")} <a href="https://www.zhihu.com/hot" target="_blank" rel="noopener noreferrer">${copy("Zhihu Trending", "知乎热榜", "知乎熱榜")}</a> · ${copy("heavy news is filtered out for campus.", "已过滤不适合校园讨论的内容。", "已過濾不適合校園討論的內容。")}`;
      render();
    };
    cats.addEventListener("click", (e) => {
      const b = e.target.closest("[data-cat]"); if (!b) return;
      cat = b.dataset.cat;
      cats.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
      render();
    });
    root.addEventListener("click", (e) => {
      if (e.target.closest('[data-act="refresh"]')) { load(true); return; }
      const twinBtn = e.target.closest('[data-act="twin"]');
      if (twinBtn) {
        const it = items[Number(twinBtn.closest("[data-i]").dataset.i)];
        if (!it || (requireLogin && !requireLogin())) return;
        write(STORAGE.zhihuSharePending, { item: { title: it.title, summary: it.summary || "", url: it.url }, at: Date.now() });
        // straight into the last twin chat; with none yet, pick a twin on the plaza and it goes on opening
        if (read(STORAGE.chatContext, null)) {
          navigateFromFrame(doc, null, "chat_luminous_intelligence_refined_v3", { immediate: true });
        } else {
          twinBtn.disabled = true;
          twinBtn.textContent = copy("Pick a twin on the plaza…", "去广场挑一个分身，打开聊天就会发过去…", "去廣場挑一個分身，打開聊天就會發過去…");
          window.setTimeout(() => navigateFromFrame(doc, null, "home_luminous_dashboard_refined_v4", { immediate: true }), 1100);
        }
        return;
      }
      const discuss = e.target.closest('[data-act="discuss"]');
      if (!discuss) return;
      const it = items[Number(discuss.closest("[data-i]").dataset.i)];
      if (!it || (requireLogin && !requireLogin())) return;
      cv2.openComposer({ vis: "public", title: it.title, body: `${copy("#ZhihuTrending# ", "#知乎热议# ", "#知乎熱議# ")}${it.title}\n${it.url}\n\n` });
    });
    return { root, show: () => { if (!loaded) load(); } };
  }

  // ---------- community split: 好友圈 (friends' moments) | 发现 (public notes) ----------
  function communitySplitCss() {
    return `
      .dls-head{display:flex;align-items:flex-end;gap:26px;margin:0 0 12px}
      .dls-tab{position:relative;border:0;background:transparent;padding:4px 0 10px;font-size:20px;font-weight:600;letter-spacing:0;color:#8590a6;cursor:pointer;line-height:1.2}
      .dls-tab:hover{color:#444}
      .dls-tab.on{color:#121212}
      .dls-tab.on:after{content:"";position:absolute;left:0;right:0;bottom:0;height:3px;border-radius:2px;background:#1772f6}
      .dls-tab .darlink-unread-dot{position:absolute;top:-2px;right:-16px;margin:0}
      .dls-post{margin-left:auto;margin-bottom:8px;border:0;border-radius:4px;padding:8px 16px;background:#1772f6;color:#fff;font-size:14px;font-weight:600;cursor:pointer;box-shadow:none}
      .dls-post:hover{background:#0e5fd8}
      .dlc .dlc-new{display:none}
      .dlm{--ink:#1d1d1f;--ink2:#6e6e73;--line:rgba(0,0,0,.08);--fill:#f2f2f7;--blue:#576b95;color:var(--ink);max-width:680px;margin:0 0 28px}
      .dlm[hidden],.dlc[hidden]{display:none!important}
      .dlm-friends{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;margin:0 0 12px;padding:2px 0 4px}
      .dlm-friends::-webkit-scrollbar{display:none}
      .dlm .darlink-friend-card.dlm-chip{flex:0 0 auto;display:block;margin:0;padding:0;border:0;background:transparent;box-shadow:none;border-radius:0}
      .dlm-chip button{position:relative;display:flex;flex-direction:column;align-items:center;gap:5px;width:62px;border:0;background:transparent;padding:0;cursor:pointer;font-size:12px;color:var(--ink2)}
      .dlm-chip button>span:not(.darlink-unread-dot){max-width:60px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .dlm-chip .darlink-unread-dot{position:absolute;top:-2px;right:6px;margin:0}
      .dlm-av{width:42px;height:42px;border-radius:12px;flex:0 0 auto;display:grid;place-items:center;font-size:15px;font-weight:700;color:#fff;overflow:hidden;background:linear-gradient(135deg,var(--a1,#1772f6),var(--a2,#8fc1ff))}
      .dlm-av img{width:100%;height:100%;object-fit:cover}
      .dlm-chip .dlm-av{width:48px;height:48px;border-radius:50%;font-size:16px}
      .dlm-chip.add .dlm-av{background:var(--fill);color:var(--ink2);font-size:22px;font-weight:400}
      .dlm-list{border-radius:20px;background:#fff;box-shadow:0 0 0 .5px var(--line),0 6px 20px rgba(0,0,0,.04);overflow:hidden}
      .dlm-item{display:flex;gap:12px;padding:16px 16px 14px;border-bottom:.5px solid var(--line)}
      .dlm-item:last-child{border-bottom:0}
      .dlm-c{flex:1;min-width:0}
      .dlm-n{display:flex;align-items:center;gap:6px;font-size:15px;font-weight:650;color:var(--blue);margin:1px 0 4px}
      .dlm-lock{font-size:11px;font-weight:600;color:var(--ink2);background:var(--fill);border-radius:999px;padding:1px 7px}
      .dlm-t{display:block;font-size:15px;font-weight:650;margin:0 0 3px}
      .dlm-b{font-size:15px;line-height:1.6;white-space:pre-wrap;word-break:break-word;display:-webkit-box;-webkit-line-clamp:6;-webkit-box-orient:vertical;overflow:hidden}
      .dlm-b.open{display:block}
      .dlm-full{border:0;background:transparent;padding:0;margin-top:2px;color:var(--blue);font-size:14px;cursor:pointer}
      .dlm-img{display:block;max-width:min(100%,320px);max-height:320px;border-radius:10px;margin:8px 0 2px;object-fit:cover;cursor:zoom-in}
      .dlm-link{display:flex;gap:10px;align-items:center;text-decoration:none;color:inherit;background:var(--fill);border-radius:10px;padding:8px;margin:8px 0 2px}
      .dlm-link img{width:48px;height:48px;border-radius:6px;object-fit:cover;flex:0 0 auto}
      .dlm-link b{font-size:14px;font-weight:600;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
      .dlm-link small{display:block;font-size:12px;color:var(--ink2)}
      .dlm-box{background:var(--fill);border-radius:12px;padding:10px;margin:8px 0 2px}
      .dlm-box .dlc-opt{background:#fff}
      .dlm-buddy{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:14px}
      .dlm-buddy span{color:var(--ink2)}
      .dlm-buddy button{margin-left:auto;border:0;border-radius:999px;padding:7px 14px;background:#1772f6;color:#fff;font-size:13px;font-weight:650;cursor:pointer}
      .dlm-buddy button[disabled]{opacity:.5;cursor:default}
      .dlm-bar{display:flex;align-items:center;gap:14px;margin-top:8px;font-size:13px;color:var(--ink2)}
      .dlm-bar .dlm-time{margin-right:auto}
      .dlm-bar button{border:0;background:transparent;padding:4px 0;font-size:13px;color:var(--ink2);cursor:pointer}
      .dlm-bar button.on{color:#1772f6}
      .dlm-social{margin-top:8px;background:#f5f5f7;border-radius:8px;padding:7px 10px;font-size:14px;line-height:1.55}
      .dlm-social:empty{display:none}
      .dlm-likes{color:var(--blue);font-weight:600;padding-bottom:4px}
      .dlm-likes:only-child{padding-bottom:0}
      .dlm-likes+.dlm-cm{border-top:.5px solid var(--line);padding-top:5px}
      .dlm-cm b{color:var(--blue);font-weight:600}
      .dlm-reply{display:flex;gap:6px;align-items:flex-end;margin-top:8px}
      .dlm-reply[hidden]{display:none}
      .dlm-reply textarea{flex:1;min-width:0;min-height:38px;max-height:110px;border:0;border-radius:10px;background:var(--fill);padding:9px 11px;font:inherit;font-size:14px;resize:vertical;outline:none}
      .dlm-reply button{flex:0 0 auto;border:0;border-radius:10px;padding:9px 11px;font-size:13px;font-weight:650;cursor:pointer;background:var(--fill);color:var(--ink);white-space:nowrap}
      .dlm-reply button.send{background:var(--ink);color:#fff}
      .dlm .darlink-friend-card.dlm-sync{display:flex;align-items:center;margin:0;border:0;border-radius:0;border-bottom:.5px solid var(--line);padding:14px 16px;gap:12px;background:linear-gradient(120deg,rgba(23,114,246,.06),rgba(23,114,246,.07));box-shadow:none}
      .dlm-sync-ic{flex:0 0 auto;width:42px;height:42px;border-radius:12px;display:grid;place-items:center;background:#fff;color:#1772f6;font-size:12px;font-weight:800;box-shadow:0 0 0 .5px var(--line)}
      .dlm-sync .dlm-c{font-size:14px;line-height:1.55;color:var(--ink)}
      .dlm-sync .dlm-c q{quotes:"「" "」";font-weight:600}
      .dlm-sync button{flex:0 0 auto;border:0;border-radius:999px;padding:7px 12px;background:#1d1d1f;color:#fff;font-size:13px;font-weight:650;cursor:pointer}
      .dlm-empty{padding:34px 20px;text-align:center;font-size:14px;line-height:1.7;color:var(--ink2)}
      .dlm-empty b{display:block;font-size:17px;color:var(--ink);margin-bottom:6px}
      .dlm-empty .dlm-go{display:flex;gap:8px;justify-content:center;margin-top:14px;flex-wrap:wrap}
      .dlm-empty .dlm-go button{border:0;border-radius:999px;padding:9px 16px;font-size:14px;font-weight:650;cursor:pointer;background:var(--fill);color:var(--ink)}
      .dlm-empty .dlm-go button.main{background:#1772f6;color:#fff}
      .dlm-req .darlink-friend-hub{margin:0 0 12px;padding:14px 16px;border-radius:18px}
      .dlm-req .darlink-friend-hub>h2,.dlm-req .darlink-friend-hub>p,.dlm-req [data-section="friends"]{display:none}
      .dlm-req .darlink-friend-section{margin-top:0}
      .dlm-req .darlink-friend-hub:not(:has([data-request-id])){display:none}
      .dlm-req .darlink-friend-card{flex-wrap:wrap;gap:10px 12px;margin-bottom:8px}
      .dlm-req .darlink-friend-meta{flex:1;min-width:0}
      .dlm-req .darlink-friend-actions{flex:1 1 100%;display:flex;justify-content:flex-end;gap:8px}
      body.dls-mode-discover main aside .darlink-friend-hub{display:none}
      body.dls-mode-friends .darlink-zhihu-hot,body.dls-mode-hot .darlink-zhihu-hot{display:none}
      @media(max-width:1023px){
        body.darlink-page-community-campus-pulse-feed main{padding-left:12px!important;padding-right:12px!important;padding-top:18px!important}
        html:has(body.darlink-page-community-campus-pulse-feed),body.darlink-page-community-campus-pulse-feed{overflow-x:clip}
        body.darlink-page-community-campus-pulse-feed .darlink-module-back{display:none!important}
        body.darlink-page-community-campus-pulse-feed main aside:empty{display:none!important}
        .dls-head{gap:16px;margin-bottom:12px;padding:0 4px}
        .dls-tab{font-size:17px;white-space:nowrap;padding-bottom:8px}
        .dls-post{padding:7px 12px;font-size:13px;white-space:nowrap}
        .dls-head .dls-search{width:34px;height:34px}
        .dlm-list{border-radius:16px}
        .dlm-item{padding:14px 12px 12px;gap:10px}
        .dlm-av{width:40px;height:40px}
        .dlc .darlink-zhihu-hot{margin:0 0 12px}
      }
      @media(min-width:1024px){.dlm-friends{display:none}}
    `;
  }

  function mountCommunitySplit(doc, { feedColumn, aside, hub, cv2, token, toast, requireLogin, api } = {}) {
    if (!feedColumn || !cv2 || !cv2.root || doc.querySelector(".dls-head")) return;
    appendStyle(doc, "community-split", communitySplitCss());
    const win = doc.defaultView || window;
    const zhihu = doc.querySelector(".darlink-zhihu-hot");
    const narrow = win.matchMedia ? win.matchMedia("(max-width: 1023px)") : { matches: false, addEventListener() {} };
    let mode = "discover";
    try { const saved = win.localStorage.getItem("darlink-community-mode"); mode = saved === "friends" || saved === "hot" ? saved : "discover"; } catch (_e) { /* private mode */ }
    const board = mountZhihuHotBoard(doc, { feedColumn, aside, cv2, token, requireLogin });
    let data = null;
    let loading = null;

    const head = doc.createElement("div");
    head.className = "dls-head";
    head.setAttribute("data-darlink-local-control", "true");
    head.innerHTML = `<button type="button" class="dls-tab" data-mode="friends" role="tab">${copy("Friends", "好友圈", "好友圈")}</button>
      <button type="button" class="dls-tab" data-mode="discover" role="tab">${copy("Campus", "校园", "校園")}</button>
      <button type="button" class="dls-tab" data-mode="hot" role="tab">${copy("Zhihu Trending", "知乎热榜", "知乎熱榜")}</button>
      <button type="button" class="dls-post">＋ ${copy("Post", "发布", "發布")}</button>`;
    cv2.root.before(head);
    const oldTitle = Array.from(feedColumn.children).find((n) => n.classList && n.classList.contains("mb-6") && n.querySelector("h1"));
    if (oldTitle) oldTitle.style.display = "none";

    const root = doc.createElement("section");
    root.className = "dlm";
    root.hidden = true;
    root.setAttribute("data-darlink-local-control", "true");
    root.innerHTML = `<div class="dlm-friends"></div><div class="dlm-req"></div><div class="dlm-list"><div class="dlm-empty">${copy("Loading…", "正在加载…", "正在載入…")}</div></div>`;
    cv2.root.after(root);
    const friendsRow = root.querySelector(".dlm-friends");
    const reqSlot = root.querySelector(".dlm-req");
    const list = root.querySelector(".dlm-list");

    const GRADS = [["#1772f6", "#8fc1ff"], ["#2f6fdb", "#8fd3ff"], ["#2f855a", "#9ae6b4"], ["#c05621", "#fbd38d"], ["#b83280", "#fbb6ce"], ["#2c7a7b", "#81e6d9"]];
    const avatarHtml = (name, src, seed) => {
      const g = GRADS[Math.abs(Number(seed) || 0) % GRADS.length];
      if (src && /^(data:image\/|\/files\/|https:\/\/)/.test(src)) return `<span class="dlm-av"><img src="${escapeHtml(src)}" alt=""></span>`;
      return `<span class="dlm-av" style="--a1:${g[0]};--a2:${g[1]}">${escapeHtml(String(name || "同").slice(0, 1))}</span>`;
    };

    // side panels follow the mode: hub (requests + friends) with the friends circle, Zhihu with discover
    const place = () => {
      doc.body.classList.toggle("dls-mode-friends", mode === "friends");
      doc.body.classList.toggle("dls-mode-discover", mode === "discover");
      if (hub) {
        if (mode === "friends" && narrow.matches) reqSlot.appendChild(hub);
        else if (aside && hub.parentNode !== aside) aside.insertBefore(hub, aside.firstChild);
      }
      if (zhihu) {
        const grid = cv2.root.querySelector(".dlc-grid");
        if (narrow.matches && grid) grid.before(zhihu);
        else if (aside && zhihu.parentNode !== aside) aside.appendChild(zhihu);
      }
    };

    const setMode = (next, { save = true } = {}) => {
      mode = next;
      head.querySelectorAll(".dls-tab").forEach((b) => b.classList.toggle("on", b.dataset.mode === mode));
      cv2.root.hidden = mode !== "discover";
      root.hidden = mode !== "friends";
      if (board) { board.root.hidden = mode !== "hot"; if (mode === "hot") board.show(); }
      doc.body.classList.toggle("dls-mode-hot", mode === "hot");
      if (save) { try { win.localStorage.setItem("darlink-community-mode", mode); } catch (_e) { /* ignore */ } }
      place();
      if (mode === "friends") load();
    };

    const paintUnread = async () => {
      if (!token) return;
      const res = await getJSON(`/api/friends/unread?user_token=${encodeURIComponent(token)}`);
      if (!res || !res.ok) return;
      const tab = head.querySelector('[data-mode="friends"]');
      tab.querySelector(".darlink-unread-dot")?.remove();
      const total = (res.messages || 0) + (res.requests || 0);
      if (total) tab.insertAdjacentHTML("beforeend", `<span class="darlink-unread-dot">${total > 99 ? "99+" : total}</span>`);
      friendsRow.querySelectorAll(".darlink-unread-dot").forEach((n) => n.remove());
      Object.entries(res.by_profile || {}).forEach(([pid, n]) => {
        const id = pid.replace(/^user-/, "").replace(/-.*$/, "");
        friendsRow.querySelector(`[data-friend-user-id="${id}"] button`)?.insertAdjacentHTML("beforeend", `<span class="darlink-unread-dot">${n}</span>`);
      });
    };

    const pollHtml = (p) => {
      const x = p.extra || {};
      return `<div class="dlm-box" data-poll="${p.id}">${(x.options || []).map((o, i) => `<button type="button" class="dlc-opt${x.mine === i ? " mine" : ""}" data-opt="${i}">
        <i style="width:${x.mine != null ? (x.pcts[i] || 0) : 0}%"></i><span>${escapeHtml(o)}</span><b>${x.mine != null ? `${x.pcts[i] || 0}%` : ""}</b></button>`).join("")}
        <div class="dlc-hint">${x.total || 0} ${copy("voted", "人参与", "人參與")}</div></div>`;
    };
    const buddyHtml = (p) => {
      const x = p.extra || {};
      const bits = [x.activity, x.when, x.where].filter(Boolean).map(escapeHtml).join(" · ");
      const state = x.left > 0 ? copy(`${x.left} spots left`, `还差 ${x.left} 人`, `還差 ${x.left} 人`) : copy("Full", "已满", "已滿");
      return `<div class="dlm-box dlm-buddy"><b>${bits}</b><span>${state}</span>${p.own ? "" : `<button type="button" data-join="${p.id}" ${x.i_joined || x.left <= 0 ? "disabled" : ""}>${x.i_joined ? copy("Joined", "已加入", "已加入") : copy("I'm in", "我要加入", "我要加入")}</button>`}</div>`;
    };
    const socialHtml = (p) => {
      const likes = (p.likers || []).length ? `<div class="dlm-likes">♡ ${p.likers.map(escapeHtml).join("、")}</div>` : "";
      const cms = (p.circle_comments || []).map((c) => `<div class="dlm-cm"><b>${escapeHtml(c.mine ? copy("Me", "我", "我") : c.name)}</b>：${escapeHtml(c.body)}</div>`).join("");
      return likes + cms;
    };
    const postHtml = (p) => {
      const x = p.extra || {};
      let media = "";
      if (p.image_url) media = `<img class="dlm-img" src="${escapeHtml(p.image_url)}" alt="" loading="lazy">`;
      else if (p.post_type === "link" && x.url) media = `<a class="dlm-link" href="${escapeHtml(x.url)}" target="_blank" rel="noopener noreferrer">${x.thumbnail ? `<img src="${escapeHtml(x.thumbnail)}" alt="" referrerpolicy="no-referrer">` : ""}<div><b>${escapeHtml(x.title || x.url)}</b><small>${escapeHtml(x.domain || "")}</small></div></a>`;
      else if (p.post_type === "poll") media = pollHtml(p);
      else if (p.post_type === "buddy") media = buddyHtml(p);
      else if (p.post_type === "who") media = `<div class="dlm-box dlm-buddy"><b>${copy("Who's real?", "谁是本人？", "誰是本人？")}</b><span>${p.extra && p.extra.revealed ? copy("revealed", "已揭晓", "已揭曉") : copy("guess which one TA wrote", "猜猜哪条是 TA 写的", "猜猜哪條是 TA 寫的")}</span><button type="button" data-whoopen>${p.extra && p.extra.revealed ? copy("See", "看结果", "看結果") : copy("Guess", "去猜猜", "去猜猜")}</button></div>`;
      const body = String(p.body || "").trim();
      const long = body.length > 140 || body.split("\n").length > 6;
      return `<article class="dlm-item" data-id="${p.id}">
        ${avatarHtml(p.author && p.author.name, p.author && p.author.avatar, p.id)}
        <div class="dlm-c">
          <div class="dlm-n">${escapeHtml((p.author && p.author.name) || "")}${p.visibility === "friends" ? `<span class="dlm-lock">${copy("Friends only", "仅好友", "僅好友")}</span>` : ""}</div>
          ${p.title && !body.startsWith(p.title) ? `<b class="dlm-t">${escapeHtml(p.title)}</b>` : ""}
          ${body ? `<div class="dlm-b">${escapeHtml(body)}</div>${long ? `<button type="button" class="dlm-full">${copy("More", "全文", "全文")}</button>` : ""}` : ""}
          ${media}
          ${p.tags && p.tags.length ? `<div style="font-size:13px;color:#576b95;margin-top:4px">${p.tags.map((t) => `#${escapeHtml(t)}`).join(" ")}</div>` : ""}
          <div class="dlm-bar"><span class="dlm-time">${escapeHtml(twinAgo(p.created_at))}</span>
            ${p.own ? `<button type="button" data-act="delete">${copy("Delete", "删除", "刪除")}</button>` : ""}
            <button type="button" data-act="like" class="${p.liked ? "on" : ""}">${p.liked ? "♥" : "♡"} ${copy("Like", "赞", "讚")}</button>
            <button type="button" data-act="comment">${copy("Comment", "评论", "評論")}</button></div>
          <div class="dlm-social">${socialHtml(p)}</div>
          <div class="dlm-reply" hidden><textarea maxlength="300" placeholder="${copy("Comment", "评论", "評論")}"></textarea>
            <button type="button" data-act="twin">✨ ${copy("Twin", "分身帮我回", "分身幫我回")}</button><button type="button" class="send" data-act="send">${copy("Send", "发送", "發送")}</button></div>
        </div></article>`;
    };
    const syncHtml = (s) => {
      const q = `<q>${escapeHtml(s.question)}</q>`;
      const who = [s.friend, ...(s.others || [])].map((n) => `<b>${escapeHtml(n)}</b>`).join("、");
      const text = s.same
        ? copy(`You and ${who} all picked <q>${escapeHtml(s.mine)}</q> on ${q}`,
          `你和 ${who} 在${q}上都选了<q>${escapeHtml(s.mine)}</q>`,
          `你和 ${who} 在${q}上都選了<q>${escapeHtml(s.mine)}</q>`)
        : copy(`On ${q} you picked <q>${escapeHtml(s.mine)}</q>, <b>${escapeHtml(s.friend)}</b> picked <q>${escapeHtml(s.theirs)}</q>`,
          `在${q}上，你选了<q>${escapeHtml(s.mine)}</q>，<b>${escapeHtml(s.friend)}</b> 选了<q>${escapeHtml(s.theirs)}</q>`,
          `在${q}上，你選了<q>${escapeHtml(s.mine)}</q>，<b>${escapeHtml(s.friend)}</b> 選了<q>${escapeHtml(s.theirs)}</q>`);
      const opener = s.same
        ? copy(`We both picked "${s.mine}" on "${s.question}" — why did you?`, `看到我们在「${s.question}」都选了「${s.mine}」，你是怎么想的？`, `看到我們在「${s.question}」都選了「${s.mine}」，你是怎麼想的？`)
        : copy(`On "${s.question}" you picked "${s.theirs}" and I picked "${s.mine}" — convince me?`, `「${s.question}」你选了「${s.theirs}」，我选的是「${s.mine}」，说服我一下？`, `「${s.question}」你選了「${s.theirs}」，我選的是「${s.mine}」，說服我一下？`);
      return `<article class="dlm-item darlink-friend-card dlm-sync" data-friend-profile-id="${escapeHtml(s.friend_profile_id)}" data-friend-user-id="${s.friend_id}">
        <span class="dlm-sync-ic">${s.same ? copy("Match", "同频", "同頻") : copy("Debate", "辩一辩", "辯一辯")}</span>
        <div class="dlm-c">${text}</div>
        <button type="button" data-action="friend-dm" data-prefill="${escapeHtml(opener)}">${s.same ? copy("Say hi", "去聊聊", "去聊聊") : copy("Debate", "去辩一辩", "去辯一辯")}</button></article>`;
    };

    const render = () => {
      if (!data) return;
      const friends = data.friends || [];
      friendsRow.innerHTML = friends.map((f) => `<div class="darlink-friend-card dlm-chip" data-friend-user-id="${f.user_id}" data-friend-profile-id="${escapeHtml(f.profile_id)}">
          <button type="button" data-action="friend-dm" title="${copy("Message", "发消息", "發消息")}">${avatarHtml(f.name, f.avatar, f.user_id)}<span>${escapeHtml(f.name)}</span></button></div>`).join("")
        + `<div class="darlink-friend-card dlm-chip add"><button type="button" data-go="plaza"><span class="dlm-av">＋</span><span>${copy("Find more", "认识新同学", "認識新同學")}</span></button></div>`;
      const items = data.items || [];
      if (!items.length) {
        list.innerHTML = `<div class="dlm-empty"><b>${friends.length ? copy("Quiet here", "好友圈还很安静", "好友圈還很安靜") : copy("No friends yet", "还没有好友", "還沒有好友")}</b>
          ${friends.length ? copy("Post the first moment — only friends see the friends-only ones.", "发第一条动态吧，选「仅好友」就只有好友能看到。", "發第一條動態吧，選「僅好友」就只有好友能看到。")
            : copy("Chat with twins on the plaza or browse Campus posts. When you click, add them as friends.", "去广场和分身聊聊，或者在「校园」里逛逛同学的帖子，聊得来就加好友。", "去廣場和分身聊聊，或者在「校園」裡逛逛同學的帖子，聊得來就加好友。")}
          <div class="dlm-go">${friends.length ? `<button type="button" class="main" data-go="post">${copy("Post a moment", "发动态", "發動態")}</button>` : `<button type="button" class="main" data-go="plaza">${copy("Go to plaza", "去广场", "去廣場")}</button>`}
            <button type="button" data-go="discover">${copy("Browse Campus", "逛逛校园", "逛逛校園")}</button></div></div>`;
      } else {
        list.innerHTML = items.map((it) => (it.kind === "sync" ? syncHtml(it.sync) : postHtml(it.post))).join("");
      }
      paintUnread();
    };

    const load = (force = false) => {
      if (!token) {
        list.innerHTML = `<div class="dlm-empty"><b>${copy("Log in to see your friends", "登录后看看好友在干嘛", "登入後看看好友在幹嘛")}</b></div>`;
        return Promise.resolve();
      }
      if (data && !force) return Promise.resolve();
      if (loading) return loading;
      loading = getJSON(`/api/community/v2/moments?user_token=${encodeURIComponent(token)}`).then((res) => {
        loading = null;
        if (!res || !res.ok) { list.innerHTML = `<div class="dlm-empty">${copy("Could not load. Try again later.", "好友圈暂时打不开，稍后再试。", "好友圈暫時打不開，稍後再試。")}</div>`; return; }
        data = res;
        render();
      });
      return loading;
    };
    const findPost = (id) => ((data && data.items) || []).find((it) => it.kind === "post" && it.post.id === id)?.post;

    head.addEventListener("click", (e) => {
      const b = e.target.closest("[data-mode]");
      if (b) { if (b.dataset.mode !== mode) setMode(b.dataset.mode); return; }
      if (e.target.closest(".dls-post") && (!requireLogin || requireLogin())) cv2.openComposer({ vis: mode === "friends" ? "friends" : "public" });
    });
    cv2.root.addEventListener("dlc:posted", (e) => {
      const post = e.detail || {};
      if (post.visibility === "friends") setMode("friends");
      if (mode === "friends") load(true);
      else data = null;
    });

    // the DM modal opens from [data-action=friend-dm] (flow-router); fill the opener a sync card suggests
    doc.addEventListener("click", (e) => {
      const btn = e.target.closest(".dlm [data-prefill]");
      if (!btn) return;
      const text = btn.dataset.prefill;
      let tries = 0;
      const timer = win.setInterval(() => {
        const input = doc.querySelector(".darlink-friend-dm-compose input");
        if (input) { if (!input.value) input.value = text; input.focus(); win.clearInterval(timer); }
        if (++tries > 30) win.clearInterval(timer);
      }, 150);
    }, true);

    root.addEventListener("click", async (e) => {
      const go = e.target.closest("[data-go]")?.dataset.go;
      if (go === "plaza") { api && api.navigate ? api.navigate(api.page.home) : null; return; }
      if (go === "discover") { setMode("discover"); return; }
      if (go === "post") { cv2.openComposer({ vis: "friends" }); return; }
      const item = e.target.closest(".dlm-item[data-id]");
      if (!item) return;
      const id = Number(item.dataset.id);
      const p = findPost(id);
      if (!p) return;
      if (e.target.closest(".dlm-full")) { item.querySelector(".dlm-b")?.classList.toggle("open"); e.target.textContent = item.querySelector(".dlm-b.open") ? copy("Less", "收起", "收起") : copy("More", "全文", "全文"); return; }
      if (e.target.closest(".dlm-img")) { win.open(p.image_url, "_blank", "noopener"); return; }
      if (e.target.closest("[data-whoopen]")) { cv2.openPost(p); return; }
      const opt = e.target.closest("[data-opt]");
      if (opt) {
        if (requireLogin && !requireLogin()) return;
        const res = await postJSON(`/api/community/v2/posts/${id}/vote`, { user_token: token, option: Number(opt.dataset.opt) });
        if (res && res.ok) { p.extra = res.extra; item.querySelector("[data-poll]").outerHTML = pollHtml(p); }
        return;
      }
      const join = e.target.closest("[data-join]");
      if (join) {
        join.disabled = true;
        const res = await postJSON(`/api/community/v2/posts/${id}/join`, { user_token: token });
        if (res && res.ok) { p.extra = res.extra; item.querySelector(".dlm-buddy").outerHTML = buddyHtml(p); toast && toast(copy("Joined!", "已加入！", "已加入！")); }
        else { join.disabled = false; toast && toast(copy("Could not join.", "加入失败，稍后再试。", "加入失敗，稍後再試。")); }
        return;
      }
      const act = e.target.closest("[data-act]")?.dataset.act;
      if (!act) return;
      const reply = item.querySelector(".dlm-reply");
      const box = reply.querySelector("textarea");
      if (act === "like") {
        const res = await postJSON(`/api/community/posts/${id}/like`, { user_token: token });
        if (!res || !res.ok) return;
        p.liked = Boolean(res.liked);
        const me = (data.me && data.me.name) || copy("Me", "我", "我");
        p.likers = (p.likers || []).filter((n) => n !== me);
        if (p.liked) p.likers.push(me);
        const btn = item.querySelector('[data-act="like"]');
        btn.classList.toggle("on", p.liked);
        btn.textContent = `${p.liked ? "♥" : "♡"} ${copy("Like", "赞", "讚")}`;
        item.querySelector(".dlm-social").innerHTML = socialHtml(p);
      }
      if (act === "comment") { reply.hidden = !reply.hidden; if (!reply.hidden) box.focus(); }
      if (act === "twin") {
        const btn = e.target.closest("button");
        btn.disabled = true;
        const res = await postJSON("/api/twin/take", { user_token: token, title: p.title || String(p.body || "").slice(0, 40), context: String(p.body || "").slice(0, 300), kind: "comment" });
        btn.disabled = false;
        if (res && res.ok) { box.value = res.text; box.focus(); }
        else toast && toast(copy("Your twin is busy, try again.", "分身有点忙，再点一次试试。", "分身有點忙，再點一次試試。"));
      }
      if (act === "send") {
        const text = box.value.trim();
        if (!text) return;
        const btn = e.target.closest("button");
        btn.disabled = true;
        const res = await postJSON(`/api/community/posts/${id}/comments`, { user_token: token, body: text });
        btn.disabled = false;
        if (res && res.ok) {
          box.value = "";
          reply.hidden = true;
          p.circle_comments = [...(p.circle_comments || []), { name: (data.me && data.me.name) || "", body: text, mine: true }];
          item.querySelector(".dlm-social").innerHTML = socialHtml(p);
        }
      }
      if (act === "delete" && win.confirm(copy("Delete this post?", "确定删除这条动态？", "確定刪除這條動態？"))) {
        const res = await postJSON(`/api/community/posts/${id}/delete`, { user_token: token });
        if (res && res.ok) load(true);
      }
    });
    // accepting a request in the hub makes a new friend: refresh the circle
    hub && hub.addEventListener("click", (e) => { if (e.target.closest('[data-action="accept"]')) win.setTimeout(() => { if (mode === "friends") load(true); else data = null; }, 900); });
    if (narrow.addEventListener) narrow.addEventListener("change", place);

    setMode(mode, { save: false });
    paintUnread();
    win.setInterval(() => { if (!doc.hidden) paintUnread(); }, 45000);
  }


  // ---------- 同频: daily questions, twin guesses, matches; buddy nudges; plaza cards; community search ----------
  function tongpinCss() {
    return `
      .dtp-row{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:20px 0 0;align-items:stretch}
      .dtp-slot{display:flex;min-width:0}.dtp-slot>.dtp-card{flex:1}
      .dtp-row>.dtd{margin:0!important;min-width:0;align-items:flex-start}
      .dtp-buddybar{display:flex;align-items:center;gap:10px;margin:14px 0 0;border-radius:18px;padding:12px 14px;background:linear-gradient(120deg,#eef5ff,#f6f9ff);color:#1d1d1f;box-shadow:0 0 0 .5px rgba(0,0,0,.05)}
      .dtp-buddybar[hidden]{display:none}
      .dtp-buddybar i{flex:0 0 auto;font-style:normal;font-size:11px;font-weight:800;color:#fff;background:#1772f6;border-radius:999px;padding:3px 8px}
      .dtp-buddybar span{flex:1;min-width:0;font-size:14px;line-height:1.45}
      .dtp-buddybar button{flex:0 0 auto;border:0;border-radius:999px;padding:8px 14px;font-size:13px;font-weight:650;cursor:pointer;background:#fff;color:#1d1d1f}
      .dtp-buddybar button.main{background:#1772f6;color:#fff}
      .dpc-tp.ex{background:#f2f2f7;color:#6e6e73}
      .dtp-row.single{grid-template-columns:1fr}
      .dtp-card{position:relative;border-radius:24px;padding:20px 22px;background:#fff;box-shadow:0 0 0 .5px rgba(0,0,0,.06),0 12px 32px rgba(31,42,68,.07);display:flex;flex-direction:column;gap:6px;overflow:hidden;color:#1d1d1f}
      .dtp-today{background:linear-gradient(135deg,#0b2a5b,#1772f6);color:#fff}
      .dtp-kicker{font-size:12px;font-weight:700;letter-spacing:.04em;opacity:.7}
      .dtp-card h3{margin:2px 0 0;font-size:20px;line-height:1.35;font-weight:700;letter-spacing:-.01em}
      .dtp-card p{margin:0;font-size:13px;line-height:1.55;opacity:.75}
      .dtp-dots{display:flex;gap:6px;margin:6px 0 2px}.dtp-dots i{width:22px;height:6px;border-radius:3px;background:rgba(255,255,255,.25)}.dtp-dots i.on{background:#ff6b8a}
      .dtp-go{align-self:flex-start;margin-top:8px;border:0;border-radius:999px;padding:10px 18px;font-size:14px;font-weight:700;cursor:pointer;background:#fff;color:#1d1d1f}
      .dtp-buddy .dtp-kicker{color:#0e5fd8;opacity:1}
      .dtp-acts{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}
      .dtp-acts button{border:0;border-radius:999px;padding:9px 15px;font-size:13px;font-weight:650;cursor:pointer;background:#f2f2f7;color:#1d1d1f}
      .dtp-acts button.main{background:#1772f6;color:#fff}
      .dtp-sheet{position:fixed;inset:0;z-index:9500;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.4);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
      .dtp-panel{position:relative;width:min(520px,100%);max-height:92vh;overflow:auto;border-radius:26px;background:#fff;color:#1d1d1f;padding:22px 20px 20px;box-shadow:0 30px 80px rgba(0,0,0,.25)}
      .dtp-x{position:absolute;right:14px;top:14px;width:32px;height:32px;border:0;border-radius:999px;background:#f2f2f7;font-size:18px;cursor:pointer}
      .dtp-step{font-size:12px;font-weight:700;color:#8e8e93;letter-spacing:.04em}
      .dtp-q{margin:8px 34px 6px 0;font-size:24px;line-height:1.3;font-weight:750;letter-spacing:-.02em}
      .dtp-peek{display:inline-flex;align-items:center;gap:6px;margin:4px 0 16px;padding:6px 10px;border-radius:999px;background:#f0f6ff;color:#1772f6;font-size:12px;font-weight:650}
      .dtp-opts{display:grid;gap:10px}
      .dtp-opts button{border:0;border-radius:16px;padding:16px;font-size:16px;font-weight:650;text-align:left;cursor:pointer;background:#f2f2f7;color:#1d1d1f;transition:transform .15s ease,background .15s ease}
      .dtp-opts button:hover{background:#ebe6f5}.dtp-opts button:active{transform:scale(.98)}
      .dtp-opts button[disabled]{opacity:.6;cursor:default}
      .dtp-bars{display:grid;gap:8px;margin:14px 0 4px}
      .dtp-bar{position:relative;overflow:hidden;border-radius:12px;background:#f2f2f7;padding:11px 14px;display:flex;justify-content:space-between;font-size:15px}
      .dtp-bar i{position:absolute;inset:0 auto 0 0;background:rgba(23,114,246,.14);transition:width .7s cubic-bezier(.2,.8,.2,1)}
      .dtp-bar.mine i{background:rgba(23,114,246,.22)}.dtp-bar.mine span{font-weight:700}
      .dtp-bar span,.dtp-bar b{position:relative}
      .dtp-verdict{font-size:13px;font-weight:650;color:#0e5fd8;margin:6px 0 0}
      .dtp-guess{margin:14px 0 0;padding:12px 14px;border-radius:16px;font-size:14px;line-height:1.55}
      .dtp-guess.hit{background:#eafaf0;color:#14632f}.dtp-guess.miss{background:#fff4e5;color:#7a4a00}
      .dtp-guess b{display:block;font-size:15px;margin-bottom:2px}
      .dtp-side{margin:16px 0 0}
      .dtp-side h4{margin:0 0 8px;font-size:13px;color:#6e6e73;font-weight:650}
      .dtp-people{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}
      .dtp-people::-webkit-scrollbar{display:none}
      .dtp-person{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:4px;width:60px;border:0;background:transparent;padding:0;cursor:pointer;font-size:12px;color:#3a3a3c}
      .dtp-person span:last-child{max-width:58px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .dtp-av{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font-size:16px;font-weight:700;color:#fff;background:linear-gradient(135deg,var(--a1,#1772f6),var(--a2,#8fc1ff));position:relative}
      .dtp-av em{position:absolute;right:-3px;bottom:-3px;font-style:normal;font-size:9px;padding:1px 4px;border-radius:999px;background:#1d1d1f;color:#fff}
      .dtp-next{width:100%;margin-top:18px;border:0;border-radius:14px;padding:14px;font-size:15px;font-weight:700;cursor:pointer;background:#1d1d1f;color:#fff}
      .dtp-match{border-radius:20px;padding:16px;margin-top:12px;background:linear-gradient(135deg,#eef5ff,#f6f9ff)}
      .dtp-match.rival{background:linear-gradient(135deg,#eef6ff,#f2f2f7)}
      .dtp-match-head{display:flex;align-items:center;gap:12px}
      .dtp-match-head .dtp-av{width:52px;height:52px;font-size:19px}
      .dtp-match-head b{display:block;font-size:17px}.dtp-match-head small{display:block;font-size:12px;color:#6e6e73}
      .dtp-pct{margin-left:auto;font-size:26px;font-weight:800;color:#0e5fd8;letter-spacing:-.02em}
      .dtp-match.rival .dtp-pct{color:#2f6fdb}
      .dtp-ex{margin:10px 0 0;padding:0;list-style:none;display:grid;gap:4px;font-size:13px;color:#3a3a3c}
      .dtp-ex li:before{content:"· ";color:#8e8e93}
      .dtp-match button{margin-top:12px;border:0;border-radius:999px;padding:10px 16px;font-size:14px;font-weight:700;cursor:pointer;background:#1d1d1f;color:#fff}
      .dtp-stats{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
      .dtp-stats span{padding:6px 10px;border-radius:999px;background:#f2f2f7;font-size:12px;font-weight:650;color:#3a3a3c}
      .dtp-wait{padding:30px 0;text-align:center;color:#8e8e93;font-size:14px}
      @media(max-width:760px){.dtp-row{grid-template-columns:1fr;gap:12px;margin-top:14px}.dtp-buddybar{flex-wrap:wrap}.dtp-buddybar span{flex:1 1 100%}.dtp-card{padding:18px}.dtp-card h3{font-size:18px}
        .dtp-sheet{padding:0;align-items:flex-end}.dtp-panel{border-radius:24px 24px 0 0;max-height:94vh;padding:20px 18px 24px}.dtp-q{font-size:22px}}
      /* plaza cards */
      .darlink-home-twin-card.dpc{min-height:0!important;height:auto!important;padding:16px!important;gap:0!important;border-radius:22px!important;background:#fff!important;border:0!important;box-shadow:0 0 0 .5px rgba(0,0,0,.06),0 10px 26px rgba(31,42,68,.06)!important;cursor:pointer;display:flex!important;flex-direction:column!important}
      .darlink-home-plaza-scroll:has(.dpc){grid-auto-rows:max-content!important}
      .darlink-home-twin-card.dpc>*{flex-shrink:0}
      .darlink-home-twin-card.dpc:hover{transform:translateY(-2px);box-shadow:0 0 0 .5px rgba(0,0,0,.06),0 16px 36px rgba(31,42,68,.1)!important}
      .dpc-top{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;margin-bottom:10px}
      .darlink-home-twin-card.dpc .dpc-av{width:52px!important;height:52px!important;flex:0 0 52px!important;border-radius:50%!important;font-size:16px!important;letter-spacing:0!important;white-space:nowrap;box-shadow:none!important}
      .darlink-my-twin-orb.is-avatar{background:none;overflow:hidden;padding:0}.darlink-my-twin-orb.is-avatar img{width:100%;height:100%;object-fit:cover;display:block}
      .dpc-tp{flex:0 0 auto;padding:4px 9px;border-radius:999px;background:rgba(23,114,246,.1);color:#1772f6;font-size:12px;font-weight:700;white-space:nowrap}
      .dpc-tp.hi{background:#1772f6;color:#fff}
      .darlink-home-twin-card.dpc h3.dpc-name{margin:0!important;font-size:17px!important;font-weight:700;letter-spacing:-.01em;color:#1d1d1f}
      .dpc-role{margin:2px 0 0;font-size:13px;color:#6e6e73;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .dpc-bio{margin:8px 0 0;font-size:13px;line-height:1.5;color:#3a3a3c;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
      .dpc-tags{display:flex;flex-wrap:wrap;gap:5px;margin-top:10px;max-height:54px;overflow:hidden}
      .dpc-tags span{padding:3px 9px;border-radius:999px;background:#f2f2f7;color:#3a3a3c;font-size:12px;font-weight:500}
      .dpc-tags span.on{background:rgba(23,114,246,.1);color:#0e5fd8;font-weight:650}
      .dpc-hook{margin-top:8px;font-size:12px;color:#0e5fd8;font-weight:650}
      .dpc-fill{flex:1 1 auto;min-height:12px}
      .darlink-home-twin-card.dpc .dpc-btn{align-self:flex-start;width:auto!important;min-height:34px!important;height:34px;padding:0 15px!important;border-radius:999px!important;background:#1d1d1f!important;color:#fff!important;font-size:13px!important;font-weight:650!important;box-shadow:none!important;border:0!important;gap:6px}
      .darlink-home-twin-card.dpc .dpc-btn svg{width:15px;height:15px}
      @media(max-width:700px){.darlink-home-twin-card.dpc{padding:13px!important;border-radius:18px!important}
        .darlink-home-twin-card.dpc .dpc-av{width:44px!important;height:44px!important;flex-basis:44px!important;font-size:14px!important}
        .dpc-tp{font-size:11px;padding:3px 7px}.darlink-home-twin-card.dpc h3.dpc-name{font-size:15px!important}.dpc-bio{font-size:12px}
        .dpc-tags{max-height:48px}.dpc-tags span{font-size:11px;padding:2px 7px}.darlink-home-twin-card.dpc .dpc-btn{height:32px;min-height:32px!important;font-size:12px!important}}
      /* community: search, buddy nudge */
      .dls-search{margin-bottom:6px;width:38px;height:38px;border:0;border-radius:999px;background:#fff;box-shadow:0 0 0 .5px rgba(0,0,0,.08),0 4px 12px rgba(0,0,0,.05);display:grid;place-items:center;cursor:pointer;color:#1d1d1f}
      .dls-search svg{width:18px;height:18px}
      .dls-head .dls-search{margin-left:auto}.dls-head .dls-search+.dls-post{margin-left:0}
      .dsr{padding:14px 16px 18px}
      .dsr-bar{display:flex;gap:8px;align-items:center;position:sticky;top:-14px;background:#fff;padding:2px 0 10px;z-index:1}
      .dsr-bar input{flex:1;min-width:0;border:0;border-radius:12px;background:#f2f2f7;padding:11px 14px;font:inherit;font-size:16px;outline:none}
      .dsr-bar button{border:0;background:transparent;color:#1772f6;font-size:15px;font-weight:650;cursor:pointer;padding:6px;white-space:nowrap;flex:0 0 auto}
      .dsr h5{margin:14px 0 8px;font-size:13px;color:#8e8e93;font-weight:650}
      .dsr-chips{display:flex;flex-wrap:wrap;gap:6px}
      .dsr-chips button{border:0;border-radius:999px;padding:7px 12px;background:#f2f2f7;font-size:13px;font-weight:600;color:#3a3a3c;cursor:pointer}
      .dsr-people{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none}
      .dsr-people::-webkit-scrollbar{display:none}
      .dsr-person{flex:0 0 auto;display:flex;align-items:center;gap:8px;border:0;border-radius:14px;padding:8px 12px 8px 8px;background:#f5f5f7;cursor:pointer;text-align:left}
      .dsr-person .dtp-av{width:36px;height:36px;font-size:14px}
      .dsr-person b{display:block;font-size:14px;color:#1d1d1f}.dsr-person small{display:block;font-size:11px;color:#6e6e73;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .dsr-post,.dsr-zh{display:block;width:100%;border:0;border-bottom:.5px solid rgba(0,0,0,.08);background:transparent;padding:10px 2px;text-align:left;cursor:pointer;text-decoration:none;color:#1d1d1f}
      .dsr-post b,.dsr-zh b{display:block;font-size:15px;font-weight:650;line-height:1.4}
      .dsr-post small,.dsr-zh small{display:block;font-size:12px;color:#6e6e73;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .dsr-zh b:before{content:"知乎";display:inline-block;margin-right:6px;padding:0 5px;border-radius:4px;background:#1772f6;color:#fff;font-size:11px;vertical-align:2px}
      .dsr mark{background:rgba(23,114,246,.14);color:inherit;border-radius:3px}
      .dsr-empty{padding:24px 0;text-align:center;color:#8e8e93;font-size:14px}
      .dnb{display:flex;align-items:center;gap:10px;width:100%;margin:0 0 12px;border:0;border-radius:16px;padding:12px 14px;background:linear-gradient(120deg,#eef5ff,#f6f9ff);text-align:left;cursor:pointer;color:#1d1d1f}
      .dnb i{flex:0 0 auto;font-style:normal;font-size:11px;font-weight:800;color:#fff;background:#1772f6;border-radius:999px;padding:3px 8px}
      .dnb span{flex:1;min-width:0;font-size:13px;line-height:1.45}
      .dnb b{font-weight:700}
    `;
  }

  const DTP_GRADS = [["#1772f6", "#8fc1ff"], ["#2f6fdb", "#8fd3ff"], ["#2f855a", "#9ae6b4"], ["#c05621", "#fbd38d"], ["#b83280", "#fbb6ce"], ["#2c7a7b", "#81e6d9"]];
  function dtpAvatar(p, extra = "") {
    const g = DTP_GRADS[Math.abs(Number(p.user_id) || String(p.name || "").length) % DTP_GRADS.length];
    return `<span class="dtp-av" style="--a1:${g[0]};--a2:${g[1]}">${escapeHtml(String(p.name || "同").slice(0, 1))}${extra}</span>`;
  }

  function openTongpinSheet(doc, api, onChange) {
    const token = authUserToken();
    if (!token) return;
    appendStyle(doc, "tongpin", tongpinCss());
    watchSheetHistory(doc, ".dtp-sheet");
    doc.querySelector(".dtp-sheet")?.remove();
    const win = doc.defaultView || window;
    const node = doc.createElement("div");
    node.className = "dtp-sheet";
    node.setAttribute("data-darlink-local-control", "true");
    node.innerHTML = `<section class="dtp-panel" role="dialog" aria-modal="true"><button type="button" class="dtp-x" aria-label="${copy("Close", "关闭", "關閉")}">×</button><div class="dtp-body"><div class="dtp-wait">${copy("Loading today's questions…", "正在拿今天的题…", "正在拿今天的題…")}</div></div></section>`;
    doc.body.appendChild(node);
    const body = node.querySelector(".dtp-body");
    const close = () => { node.remove(); onChange && onChange(); };
    node.addEventListener("click", (e) => { if (e.target === node || e.target.closest(".dtp-x")) close(); });
    let data = null;
    let last = null;

    const meet = (pid) => { if (!pid) return; node.remove(); openPlazaTwinModal(pid, api, doc); };
    const peopleRow = (list) => `<div class="dtp-people">${list.map((p) => `<button type="button" class="dtp-person" data-pid="${escapeHtml(p.profile_id)}">${dtpAvatar(p, p.friend ? `<em>${copy("friend", "好友", "好友")}</em>` : "")}<span>${escapeHtml(p.name)}</span></button>`).join("")}</div>`;
    const stats = (s) => `<div class="dtp-stats">
      ${s.streak ? `<span>${copy(`${s.streak}-day streak`, `连续 ${s.streak} 天`, `連續 ${s.streak} 天`)}</span>` : ""}
      ${s.guesses ? `<span>${copy(`Twin guessed you right ${s.hits}/${s.guesses}`, `分身猜中你 ${s.hits}/${s.guesses}`, `分身猜中你 ${s.hits}/${s.guesses}`)}</span>` : ""}
      <span>${copy("New questions tomorrow", "明天还有新题", "明天還有新題")}</span></div>`;
    const matchCard = (m, rival) => {
      const ex = (m.examples || []).map((x) => rival
        ? `<li>${escapeHtml(x.question)}：${copy("you", "你选", "你選")}「${escapeHtml(x.mine)}」，${copy("they", "TA 选", "TA 選")}「${escapeHtml(x.theirs)}」</li>`
        : `<li>${escapeHtml(x.question)}：${copy("both", "都选", "都選")}「${escapeHtml(x.mine)}」</li>`).join("");
      return `<div class="dtp-match${rival ? " rival" : ""}">
        <div class="dtp-kicker" style="color:${rival ? "#2f6fdb" : "#0e5fd8"};opacity:1">${rival ? copy("Best sparring partner", "最佳辩友", "最佳辯友") : copy("Today's closest match", "今日同频之人", "今日同頻之人")}</div>
        <div class="dtp-match-head" style="margin-top:8px">${dtpAvatar(m)}<div><b>${escapeHtml(m.name)}${m.friend ? ` · ${copy("friend", "好友", "好友")}` : ""}</b><small>${escapeHtml(m.school || "")} · ${copy(`${m.agree} of ${m.shared} answers match`, `${m.shared} 题里 ${m.agree} 题一致`, `${m.shared} 題裡 ${m.agree} 題一致`)}</small></div>
          <span class="dtp-pct">${rival ? `<small style="font-size:12px;font-weight:700;margin-right:3px">${copy("apart", "分歧", "分歧")}</small>${100 - m.pct}` : m.pct}%</span></div>
        ${ex ? `<ul class="dtp-ex">${ex}</ul>` : ""}
        <button type="button" data-pid="${escapeHtml(m.profile_id)}">${rival ? copy("Debate their twin", "找 TA 的分身辩一辩", "找 TA 的分身辯一辯") : copy("Chat with their twin", "和 TA 的分身聊聊", "和 TA 的分身聊聊")}</button></div>`;
    };
    const renderFinal = (match, s) => {
      body.innerHTML = `<div class="dtp-step">${copy("Today · done", "今日同频 · 已完成", "今日同頻 · 已完成")}</div>
        <div class="dtp-q" style="font-size:22px">${match && match.best ? copy("Here's who thinks like you today", "今天和你最像的人出现了", "今天和你最像的人出現了") : copy("Not enough answers yet", "答题的人还不够多", "答題的人還不夠多")}</div>
        ${match && match.best ? matchCard(match.best, false) + (match.rival ? matchCard(match.rival, true) : "")
          : `<p style="font-size:14px;color:#6e6e73;line-height:1.6">${copy("The more people answer, the sharper the match. Check back later today.", "答题的人越多，算得越准。晚点再来看看，或者明天继续。", "答題的人越多，算得越準。晚點再來看看，或者明天繼續。")}</p>`}
        ${stats(s)}`;
    };
    const renderResult = (t, r) => {
      const dist = r.options || [];
      const mine = dist[r.mine] || { pct: 0 };
      const verdict = r.total <= 1 ? copy("You're the first to answer.", "你是第一个答的人。", "你是第一個答的人。")
        : mine.pct < 35 ? copy(`Minority! Only ${mine.pct}% picked this.`, `少数派！只有 ${mine.pct}% 的人和你一样。`, `少數派！只有 ${mine.pct}% 的人和你一樣。`)
          : copy(`${mine.pct}% are with you.`, `${mine.pct}% 的人和你站一边。`, `${mine.pct}% 的人和你站一邊。`);
      const g = r.guess;
      const guess = g ? (g.hit
        ? `<div class="dtp-guess hit"><b>${copy("Your twin called it", "分身猜中了", "分身猜中了")}</b>${copy("It knew you'd pick this", "它就知道你会选这个", "它就知道你會選這個")}${g.why ? `：“${escapeHtml(g.why)}”` : ""}</div>`
        : `<div class="dtp-guess miss"><b>${copy(`Your twin guessed "${t.options[g.i]}"`, `分身猜错了，它以为你会选「${escapeHtml(t.options[g.i])}」`, `分身猜錯了，它以為你會選「${escapeHtml(t.options[g.i])}」`)}</b>${g.why ? `“${escapeHtml(g.why)}”。` : ""}${copy("It took note and will know you better.", "它记下了，下次会更懂你。", "它記下了，下次會更懂你。")}</div>`) : "";
      const side = (r.side || []).length ? `<div class="dtp-side"><h4>${copy("On your side", "和你站一边的同学", "和你站一邊的同學")}</h4>${peopleRow(r.side)}</div>` : "";
      const done = r.done >= r.total;
      body.innerHTML = `<div class="dtp-step">${copy(`Today · ${r.done}/${r.total}`, `今日同频 · ${r.done}/${r.total}`, `今日同頻 · ${r.done}/${r.total}`)}</div>
        <div class="dtp-q">${escapeHtml(t.question)}</div>
        <div class="dtp-bars">${dist.map((o, i) => `<div class="dtp-bar${i === r.mine ? " mine" : ""}"><i style="width:0"></i><span>${escapeHtml(o.label)}</span><b>${o.pct}%</b></div>`).join("")}</div>
        <div class="dtp-verdict">${verdict}</div>${guess}${side}
        <button type="button" class="dtp-next">${done ? copy("Reveal today's match", "揭晓今日同频之人", "揭曉今日同頻之人") : copy("Next question", "下一题", "下一題")}</button>`;
      win.setTimeout(() => body.querySelectorAll(".dtp-bar i").forEach((bar, i) => { bar.style.width = `${dist[i].pct}%`; }), 40);
      body.querySelector(".dtp-next").addEventListener("click", () => (done ? renderFinal(r.match, r) : renderQuestion()));
    };
    const renderQuestion = () => {
      const t = (data.topics || []).find((x) => x.answered == null);
      if (!t) { renderFinal(data.match, data); return; }
      const n = data.topics.indexOf(t) + 1;
      body.innerHTML = `<div class="dtp-step">${copy(`Today · question ${n} of ${data.topics.length}`, `今日同频 · 第 ${n}/${data.topics.length} 题`, `今日同頻 · 第 ${n}/${data.topics.length} 題`)}</div>
        <div class="dtp-q">${escapeHtml(t.question)}</div>
        <div class="dtp-peek">${copy("Your twin has already guessed your answer", "你的分身已经偷偷猜了你会选哪个", "你的分身已經偷偷猜了你會選哪個")}</div>
        <div class="dtp-opts">${t.options.map((o, i) => `<button type="button" data-i="${i}">${escapeHtml(o)}</button>`).join("")}</div>`;
      body.querySelector(".dtp-opts").addEventListener("click", async (e) => {
        const b = e.target.closest("[data-i]");
        if (!b) return;
        body.querySelectorAll(".dtp-opts button").forEach((x) => { x.disabled = true; });
        b.textContent = `${b.textContent} · ${copy("revealing…", "揭晓中…", "揭曉中…")}`;
        const r = await postJSON("/api/tongpin/answer", { user_token: token, topic_key: t.topic_key, option_index: Number(b.dataset.i) }, { timeoutMs: 30000 });
        if (!r || !r.ok) { body.querySelectorAll(".dtp-opts button").forEach((x) => { x.disabled = false; }); return; }
        t.answered = Number(b.dataset.i);
        last = r;
        renderResult(t, r);
      });
    };
    body.addEventListener("click", (e) => {
      const p = e.target.closest("[data-pid]");
      if (p) meet(p.dataset.pid);
    });
    getJSON(`/api/tongpin/today?user_token=${encodeURIComponent(token)}`).then((res) => {
      if (!res || !res.ok) { body.innerHTML = `<div class="dtp-wait">${copy("Could not load. Try again later.", "暂时打不开，稍后再试。", "暫時打不開，稍後再試。")}</div>`; return; }
      data = res;
      renderQuestion();
    });
    return () => last;
  }

  async function mountTongpinHome(doc, api) {
    const token = authUserToken();
    const hero = doc.querySelector(".darlink-home-hero");
    if (!token || !hero || doc.querySelector(".dtp-row")) return;
    appendStyle(doc, "tongpin", tongpinCss());
    const row = doc.createElement("section");
    row.className = "dtp-row";
    row.setAttribute("data-darlink-local-control", "true");
    row.innerHTML = `<div class="dtp-slot"></div>`;
    hero.after(row);
    const slot = row.querySelector(".dtp-slot");
    const daily = doc.querySelector(".dtd");  // 分身日报 sits on the right of 今日同频
    if (daily) row.appendChild(daily); else row.classList.add("single");
    const bar = doc.createElement("div");
    bar.className = "dtp-buddybar";
    bar.hidden = true;
    bar.setAttribute("data-darlink-local-control", "true");
    row.after(bar);
    const paint = async () => {
      const [st, nd] = await Promise.all([getJSON(`/api/tongpin/status?user_token=${encodeURIComponent(token)}`), getJSON(`/api/nudges/buddy?user_token=${encodeURIComponent(token)}`)]);
      const s = st && st.ok ? st : { done: 0, total: 3, streak: 0, hits: 0, guesses: 0 };
      let best = null;
      if (s.done >= s.total) {
        const m = await getJSON(`/api/tongpin/match?user_token=${encodeURIComponent(token)}`);
        best = m && m.ok && m.match ? m.match.best : null;
      }
      const title = s.done >= s.total
        ? (best ? copy(`Today's match: ${best.name} · ${best.pct}%`, `今日同频之人：${best.name} · ${best.pct}%`, `今日同頻之人：${best.name} · ${best.pct}%`) : copy("Done for today", "今天的题答完了", "今天的題答完了"))
        : copy("3 quick questions to find who thinks like you", "3 道题，找到今天和你最同频的人", "3 道題，找到今天和你最同頻的人");
      const sub = [s.streak ? copy(`${s.streak}-day streak`, `已连续 ${s.streak} 天`, `已連續 ${s.streak} 天`) : copy("Everyone answers the same questions", "所有人答同样的题", "所有人答同樣的題"),
        s.guesses ? copy(`twin guessed you ${s.hits}/${s.guesses}`, `分身猜中你 ${s.hits}/${s.guesses}`, `分身猜中你 ${s.hits}/${s.guesses}`) : copy("your twin guesses first", "你的分身会先猜你的答案", "你的分身會先猜你的答案")].join(" · ");
      slot.innerHTML = `<article class="dtp-card dtp-today"><span class="dtp-kicker">${copy("TODAY'S WAVELENGTH", "今日同频", "今日同頻")}</span><h3>${escapeHtml(title)}</h3><p>${escapeHtml(sub)}</p>
        <div class="dtp-dots">${Array.from({ length: s.total }, (_, i) => `<i class="${i < s.done ? "on" : ""}"></i>`).join("")}</div>
        <button type="button" class="dtp-go" data-act="play">${s.done === 0 ? copy("Start", "开始", "開始") : s.done < s.total ? copy("Continue", "继续", "繼續") : copy("See result", "看结果", "看結果")}</button></article>`;
      const nudges = nd && nd.ok ? nd.items || [] : [];
      const n = nudges[0];
      bar.hidden = !n;
      bar.innerHTML = n ? `<i>${copy("Buddy", "搭子", "搭子")}</i><span>${copy("Xiaoda found a match: ", "小搭帮你找到一个搭子：", "小搭幫你找到一個搭子：")}<b>${escapeHtml(n.activity || "")} · ${escapeHtml(n.title)}</b>${n.when ? ` · ${escapeHtml(n.when)}` : ""} · ${escapeHtml(n.reason)} · ${copy(`${n.left} left`, `还差 ${n.left} 人`, `還差 ${n.left} 人`)}</span>
        <button type="button" class="main" data-act="open" data-post="${n.post_id}">${copy("Take a look", "去看看", "去看看")}</button><button type="button" data-act="dismiss" data-post="${n.post_id}">${copy("Not for me", "不感兴趣", "不感興趣")}</button>` : "";
      if (n && n.new) postJSON("/api/nudges/seen", { user_token: token, post_ids: nudges.map((x) => x.post_id) });
    };
    row.addEventListener("click", (e) => {
      if (e.target.closest('[data-act="play"]')) openTongpinSheet(doc, api, paint);
    });
    bar.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-act]");
      if (!b) return;
      if (b.dataset.act === "open") {
        try { localStorage.setItem("darlink-open-post", b.dataset.post); localStorage.setItem("darlink-community-mode", "discover"); } catch (_e) { /* ignore */ }
        api.navigate(api.page.community || "community_campus_pulse_feed");
      }
      if (b.dataset.act === "dismiss") {
        await postJSON("/api/nudges/seen", { user_token: token, post_ids: [Number(b.dataset.post)], dismiss: true });
        paint();
      }
    });
    await paint();
  }

  let plazaOrderSeed = Date.now();
  function plazaRandom(seed) {  // mulberry32: same order until the plaza is refreshed
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function sortPlazaByCloseness(items) {
    // Monte Carlo ordering: each person's agreement rate is drawn from Beta(agree+1, disagree+1), so people with few
    // shared answers get a wide spread and sometimes rank high; about one card in five is a pure random encounter.
    const rnd = plazaRandom(plazaOrderSeed);
    const beta = (a, b) => { const u = Array.from({ length: a + b - 1 }, rnd).sort((x, y) => x - y); return u[a - 1]; };
    const twins = items.filter((x) => x.type === "user_twin").map((x) => {
      const t = x.tongpin || { agree: 0, shared: 0 };
      const sampled = beta(Math.min(t.agree, 40) + 1, Math.min(t.shared - t.agree, 40) + 1);
      const explore = rnd() < 0.2;
      const score = explore ? rnd() : 0.75 * sampled + 0.1 * Math.min((x.shared_tags || []).length, 3) + 0.05 * rnd();
      return { ...x, explore, _score: score };
    }).sort((p, q) => q._score - p._score);
    let k = 0;
    return items.map((x) => (x.type === "user_twin" ? twins[k++] : x));
  }

  function mountCommunityExtras(doc, { cv2, token, api } = {}) {
    const head = doc.querySelector(".dls-head");
    if (!head || !cv2 || head.querySelector(".dls-search")) return;
    appendStyle(doc, "tongpin", tongpinCss());
    const win = doc.defaultView || window;
    head.querySelector(".dls-post")?.insertAdjacentHTML("beforebegin", `<button type="button" class="dls-search" aria-label="${copy("Search", "搜索", "搜尋")}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></button>`);
    const toDiscover = () => head.querySelector('.dls-tab[data-mode="discover"]:not(.on)')?.click();
    const openPostById = async (id) => {
      const res = await getJSON(`/api/community/v2/posts/${id}${token ? `?user_token=${encodeURIComponent(token)}` : ""}`);
      if (res && res.ok && res.post) cv2.openPost(res.post);
    };
    const mark = (text, q) => {
      const safe = escapeHtml(text || "");
      if (!q) return safe;
      const i = safe.toLowerCase().indexOf(escapeHtml(q).toLowerCase());
      return i < 0 ? safe : `${safe.slice(0, i)}<mark>${safe.slice(i, i + escapeHtml(q).length)}</mark>${safe.slice(i + escapeHtml(q).length)}`;
    };

    const openSearch = () => {
      doc.querySelector(".dlc-sheet")?.remove();
      const node = doc.createElement("div");
      node.className = "dlc-sheet";
      node.setAttribute("data-darlink-local-control", "true");
      const hot = Array.from(cv2.root.querySelectorAll(".dlc-tags [data-tag]")).map((b) => b.dataset.tag).slice(0, 6);
      const suggestions = [...new Set([...hot, copy("buddy", "找搭子", "找搭子"), copy("finals", "期末", "期末"), copy("exhibition", "看展", "看展")])].slice(0, 8);
      node.innerHTML = `<section class="dlc-panel dsr" role="dialog" aria-modal="true">
        <div class="dsr-bar"><input type="search" enterkeyhint="search" placeholder="${copy("People, posts, topics, Zhihu", "搜同学、帖子、话题、知乎", "搜同學、帖子、話題、知乎")}"><button type="button" class="dlc-x">${copy("Cancel", "取消", "取消")}</button></div>
        <div class="dsr-body"><h5>${copy("Try", "大家在搜", "大家在搜")}</h5><div class="dsr-chips">${suggestions.map((t) => `<button type="button" data-q="${escapeHtml(t)}">${escapeHtml(t)}</button>`).join("")}</div></div></section>`;
      doc.body.appendChild(node);
      const input = node.querySelector("input");
      const out = node.querySelector(".dsr-body");
      let seq = 0;
      let results = { posts: [] };
      const run = async (q) => {
        const my = ++seq;
        q = q.trim();
        if (!q) return;
        out.innerHTML = `<div class="dsr-empty">${copy("Searching…", "正在搜索…", "正在搜尋…")}</div>`;
        const res = await getJSON(`/api/community/v2/search?q=${encodeURIComponent(q)}${token ? `&user_token=${encodeURIComponent(token)}` : ""}`);
        if (my !== seq) return;
        if (!res || !res.ok) { out.innerHTML = `<div class="dsr-empty">${copy("Search is unavailable.", "搜索暂时不可用。", "搜尋暫時不可用。")}</div>`; return; }
        results = res;
        const people = res.people || [];
        const posts = res.posts || [];
        const zh = res.zhihu || [];
        const tags = res.tags || [];
        if (!people.length && !posts.length && !zh.length) { out.innerHTML = `<div class="dsr-empty">${copy("Nothing found. Try another word.", "没找到，换个词试试。", "沒找到，換個詞試試。")}</div>`; return; }
        out.innerHTML = `${people.length ? `<h5>${copy("People", "同学", "同學")}</h5><div class="dsr-people">${people.map((p) => `<button type="button" class="dsr-person" data-pid="${escapeHtml(p.profile_id)}">${dtpAvatar(p)}<span><b>${mark(p.name, q)}</b><small>${mark([p.school, p.title].filter(Boolean).join(" · "), q)}</small></span></button>`).join("")}</div>` : ""}
          ${tags.length ? `<h5>${copy("Topics", "话题", "話題")}</h5><div class="dsr-chips">${tags.map((t) => `<button type="button" data-tag="${escapeHtml(t)}">#${mark(t, q)}</button>`).join("")}</div>` : ""}
          ${posts.length ? `<h5>${copy("Posts", "帖子", "帖子")}</h5>${posts.map((p) => `<button type="button" class="dsr-post" data-id="${p.id}"><b>${mark(p.title || String(p.body || "").slice(0, 40), q)}</b><small>${escapeHtml((p.author && p.author.name) || "")}${p.visibility === "friends" ? ` · ${copy("friends only", "仅好友", "僅好友")}` : ""} · ${mark(String(p.body || "").replace(/\s+/g, " ").slice(0, 60), q)}</small></button>`).join("")}` : ""}
          ${zh.length ? `<h5>${copy("From Zhihu", "知乎上的讨论", "知乎上的討論")}</h5>${zh.map((z) => `<a class="dsr-zh" href="${escapeHtml(z.url)}" target="_blank" rel="noopener noreferrer"><b>${mark(z.title, q)}</b><small>${escapeHtml(z.summary || "")}</small></a>`).join("")}` : ""}`;
      };
      let timer = null;
      input.addEventListener("input", () => { win.clearTimeout(timer); timer = win.setTimeout(() => run(input.value), 450); });
      input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.isComposing) { win.clearTimeout(timer); run(input.value); } });
      node.addEventListener("click", (e) => {
        if (e.target === node || e.target.closest(".dlc-x")) { node.remove(); return; }
        const qb = e.target.closest("[data-q]");
        if (qb) { input.value = qb.dataset.q; run(qb.dataset.q); return; }
        const tb = e.target.closest("[data-tag]");
        if (tb) { input.value = tb.dataset.tag; run(tb.dataset.tag); return; }
        const pb = e.target.closest("[data-pid]");
        if (pb) { node.remove(); openPlazaTwinModal(pb.dataset.pid, api, doc); return; }
        const post = e.target.closest(".dsr-post");
        if (post) {
          const row = (results.posts || []).find((x) => String(x.id) === post.dataset.id);
          if (row) { node.remove(); cv2.openPost(row); }
        }
      });
      win.setTimeout(() => input.focus(), 50);
    };
    head.querySelector(".dls-search").addEventListener("click", openSearch);

    // buddy nudge at the top of the campus feed
    if (token) {
      getJSON(`/api/nudges/buddy?user_token=${encodeURIComponent(token)}`).then((res) => {
        const n = res && res.ok && (res.items || [])[0];
        if (!n || cv2.root.querySelector(".dnb")) return;
        const bar = cv2.root.querySelector(".dlc-bar");
        bar && bar.insertAdjacentHTML("beforebegin", `<button type="button" class="dnb" data-post="${n.post_id}"><i>${copy("Buddy", "搭子", "搭子")}</i><span>${copy("Xiaoda found a match: ", "小搭发现一个和你对得上的搭子：", "小搭發現一個和你對得上的搭子：")}<b>${escapeHtml(n.activity || "")} · ${escapeHtml(n.title)}</b>${n.when ? ` · ${escapeHtml(n.when)}` : ""} · ${escapeHtml(n.reason)}</span>›</button>`);
        cv2.root.querySelector(".dnb").addEventListener("click", () => openPostById(n.post_id));
      });
    }
    // a post opened from elsewhere (home buddy card)
    let pending = null;
    try { pending = localStorage.getItem("darlink-open-post"); localStorage.removeItem("darlink-open-post"); } catch (_e) { /* ignore */ }
    if (pending) { toDiscover(); win.setTimeout(() => openPostById(Number(pending)), 300); }
  }


  function enhanceCommunityPage(doc, api) {
    removeMobileBottomNavigation(doc);
    appendStyle(doc, "page-specific-polish", pageSpecificPolishCss());
    injectStyle(doc, communityFriendsCss() + communityPageCss());
    normalizeStandardTopBar(doc, "community");
    bindLangSwitch(doc.querySelector(".darlink-standard-topbar"));
    replaceTextSnippets(doc, pageSnippetTranslations("community_campus_pulse_feed"));
    localizeCommunityComposer(doc);

    const token = authUserToken();
    const main = doc.querySelector("main");
    if (!main) return;

    const showFriendToast = (text) => {
      doc.getElementById("darlink-friend-toast")?.remove();
      const toast = doc.createElement("div");
      toast.id = "darlink-friend-toast";
      toast.className = "darlink-friend-toast";
      toast.textContent = text;
      doc.body.appendChild(toast);
      window.setTimeout(() => toast.remove(), 2400);
    };

    const communityTimeLabel = (value) => {
      const date = value ? new Date(value) : null;
      if (!date || Number.isNaN(date.getTime())) return copy("Just now", "刚刚", "剛剛");
      const parts = new Intl.DateTimeFormat("zh-CN", {
        timeZone: "Asia/Shanghai",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).formatToParts(date).reduce((acc, part) => {
        acc[part.type] = part.value;
        return acc;
      }, {});
      const label = `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}`;
      return copy(`${label} Beijing time`, `${label} 北京时间`, `${label} 北京時間`);
    };

    const normalizeCommunityTags = (text) => {
      const matches = String(text || "").match(/#[\p{L}\p{N}_-]+/gu) || [];
      return Array.from(new Set(matches)).slice(0, 4);
    };

    const stripTrailingCommunityTags = (text, tags = []) => {
      let value = String(text || "").trim();
      const knownTags = Array.isArray(tags) && tags.length ? tags : normalizeCommunityTags(value);
      const tagSet = new Set(knownTags.map((tag) => String(tag || "").trim().toLowerCase()).filter(Boolean));
      while (tagSet.size) {
        const matches = Array.from(value.matchAll(/#[\p{L}\p{N}_-]+/gu));
        const last = matches[matches.length - 1];
        if (!last) break;
        const token = last[0];
        const endIndex = Number(last.index || 0) + token.length;
        if (value.slice(endIndex).trim()) break;
        if (!tagSet.has(token.toLowerCase())) break;
        value = value.slice(0, last.index).trimEnd();
      }
      return value.trim();
    };

    const resizeCommunityImageDataUrl = (src) => new Promise((resolve, reject) => {
      if (!isCommunityAvatarImage(src)) {
        reject(new Error("bad_image"));
        return;
      }
      const img = new Image();
      img.onload = () => {
        const sourceWidth = img.naturalWidth || img.width;
        const sourceHeight = img.naturalHeight || img.height;
        if (!sourceWidth || !sourceHeight) {
          reject(new Error("bad_image_size"));
          return;
        }
        const maxEdge = 1280;
        const scale = Math.min(1, maxEdge / Math.max(sourceWidth, sourceHeight));
        const width = Math.max(1, Math.round(sourceWidth * scale));
        const height = Math.max(1, Math.round(sourceHeight * scale));
        const canvas = doc.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("canvas_unavailable"));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = reject;
      img.src = src;
    });

    const isCommunityAvatarImage = (value) => {
      const src = String(value || "").trim();
      return src.startsWith("data:image/") || src.startsWith("https://") || src.startsWith("http://") || src.startsWith("/files/") || src.startsWith("/static/");
    };

    const communityAvatar = (author = {}) => {
      const avatar = String(author.avatar || "").trim();
      if (isCommunityAvatarImage(avatar)) {
        return `<span class="darlink-community-avatar"><img src="${escapeHtml(avatar)}" alt="${escapeHtml(author.name || "Avatar")}"></span>`;
      }
      const label = String(avatar || author.name || "DT").trim().slice(0, 2).toUpperCase();
      return `<span class="darlink-community-avatar">${escapeHtml(label || "DT")}</span>`;
    };

    const communityKnownMentionNames = ["AI", "机器人", "機器人", "小搭"].sort((a, b) => b.length - a.length);
    const communityMentionText = (name) => {
      const cleaned = String(name || "").trim().replace(/^@+/, "").replace(/\s+/g, "");
      return cleaned ? `@${cleaned.slice(0, 32)}` : "";
    };
    const communityMentionName = (mention) => String(mention || "").trim().replace(/^@+/, "").replace(/\s+/g, "").slice(0, 32);
    const communityCanStartMention = (value, index) => index === 0 || /[\s([{>]/u.test(value.charAt(index - 1));
    const communityGenericMentionPattern = /^([A-Za-z0-9_\-\u4e00-\u9fff*·.]{1,32})(?=$|[\s)\]}.,!?;:，。！？；：、])/u;
    const communityRichText = (value) => {
      const raw = String(value || "");
      let html = "";
      let cursor = 0;
      let index = 0;
      while (index < raw.length) {
        if (raw.charAt(index) !== "@" || !communityCanStartMention(raw, index)) {
          index += 1;
          continue;
        }
        const rest = raw.slice(index + 1);
        const known = communityKnownMentionNames.find((name) => rest.startsWith(name));
        const generic = known ? null : rest.match(communityGenericMentionPattern);
        const name = known || (generic ? generic[1] : "");
        if (!name) {
          index += 1;
          continue;
        }
        html += escapeHtml(raw.slice(cursor, index));
        html += `<span class="darlink-community-mention-tag">${escapeHtml(`@${name}`)}</span>`;
        index += name.length + 1;
        cursor = index;
      }
      html += escapeHtml(raw.slice(cursor));
      return html;
    };

    const communityCommentHtml = (comment) => {
      const author = comment.author || {};
      const avatar = String(author.avatar || "").trim();
      const authorName = author.name || copy("Campus twin", "校园分身", "校園分身");
      const label = String(avatar || authorName || "DT").trim().slice(0, 2).toUpperCase();
      const badge = author.badge ? `<span class="darlink-community-comment-badge">${escapeHtml(author.badge)}</span>` : "";
      const mention = communityMentionText(authorName);
      const replyTo = comment.reply_to || null;
      const replyTarget = replyTo ? `<span class="darlink-community-comment-reply-word">${escapeHtml(copy("replied to", "回复", "回覆"))}</span><span class="darlink-community-reply-target">${escapeHtml(replyTo.author_name || copy("Campus twin", "校园分身", "校園分身"))}</span>` : "";
      const replyAction = `<div class="darlink-community-comment-actions"><button type="button" class="darlink-community-comment-mention" data-action="community-reply-comment" data-mention="${escapeHtml(mention)}" data-reply-to-comment-id="${escapeHtml(comment.id || "")}" data-reply-to-name="${escapeHtml(authorName)}">${materialIconSvg("alternate_email")} ${escapeHtml(copy("Reply", "回复", "回覆"))}</button></div>`;
      return `<article class="darlink-community-comment">
        <span class="darlink-community-comment-avatar">${isCommunityAvatarImage(avatar) ? `<img src="${escapeHtml(avatar)}" alt="${escapeHtml(authorName || "Avatar")}">` : escapeHtml(label || "DT")}</span>
        <div class="darlink-community-comment-body">
          <div class="darlink-community-comment-head">
            <div class="darlink-community-comment-meta"><strong>${escapeHtml(authorName)}${badge}</strong>${replyTarget}</div>
            ${replyAction}
          </div>
          <p>${communityRichText(comment.body || "")}</p>
        </div>
      </article>`;
    };

    const communityPostHtml = (post) => {
      const author = { ...(post.author || {}) };
      const uploadedSelfAvatar = currentUserAvatarSrc();
      if (post.own && uploadedSelfAvatar) author.avatar = uploadedSelfAvatar;
      const tags = Array.isArray(post.tags) ? post.tags : [];
      const body = stripTrailingCommunityTags(post.body || "", tags);
      const comments = Array.isArray(post.preview_comments) ? post.preview_comments : [];
      const likedClass = post.liked ? " is-liked" : "";
      const badge = author.badge ? `<span class="darlink-community-badge">${escapeHtml(author.badge)}</span>` : "";
      const ownerAction = post.own ? `<button class="darlink-community-post-delete" type="button" data-action="community-delete" aria-label="${escapeHtml(copy("Delete post", "删除帖子", "刪除貼文"))}" title="${escapeHtml(copy("Delete post", "删除帖子", "刪除貼文"))}">${materialIconSvg("delete")}</button>` : "";
      return `<article class="glass-panel rounded-xl p-6 inner-glow darlink-community-post" data-post-id="${post.id}">
        <div class="flex justify-between items-start mb-4">
          <div class="flex gap-3 items-center">
            ${communityAvatar(author)}
            <div>
              <h3 class="font-headline-md text-headline-md text-on-background text-[18px]">${escapeHtml(author.name || copy("Campus twin", "校园分身", "校園分身"))}${badge}</h3>
              <span class="font-label-sm text-label-sm text-on-surface-variant">${escapeHtml(communityTimeLabel(post.created_at))}${author.title ? ` • ${escapeHtml(author.title)}` : ""}</span>
            </div>
          </div>
          ${ownerAction}
        </div>
        ${body ? `<p class="font-body-md text-body-md mb-4 text-on-background">${communityRichText(body)}</p>` : ""}
        ${post.image_url ? `<div class="darlink-community-post-image"><img class="darlink-community-image-bg" alt="" aria-hidden="true" src="${escapeHtml(post.image_url)}"><img class="darlink-community-image-main" alt="${escapeHtml(post.image_alt || "")}" src="${escapeHtml(post.image_url)}"></div>` : ""}
        ${tags.length ? `<div class="flex gap-2 mb-4 flex-wrap">${tags.map((tag) => `<span class="px-3 py-1 rounded-full bg-primary-container/40 text-on-primary-container font-label-sm text-label-sm backdrop-blur-sm">${escapeHtml(tag)}</span>`).join("")}</div>` : ""}
        <div class="flex gap-6 mt-4 pt-4 border-t border-white/20 text-on-surface-variant darlink-community-post-actions">
          <button type="button" class="darlink-community-like${likedClass}" data-action="community-like">${materialIconSvg("favorite")} <span data-like-count>${Number(post.like_count || 0)}</span></button>
          <button type="button" data-action="community-comments">${materialIconSvg("chat_bubble")} <span data-comment-count>${Number(post.comment_count || 0)}</span></button>
          <button type="button" data-action="community-share">${materialIconSvg("share")}</button>
        </div>
        <section class="darlink-community-comments" data-comments-panel>
          <div data-comments-list>${comments.map(communityCommentHtml).join("")}</div>
          <form class="darlink-community-comment-form" data-comment-form>
            <span class="darlink-community-reply-chip" data-reply-chip hidden><span data-reply-chip-name></span><button type="button" data-action="community-clear-reply" aria-label="${escapeHtml(copy("Cancel reply", "取消回复", "取消回覆"))}">${materialIconSvg("close")}</button></span>
            <input name="body" maxlength="600" placeholder="${escapeHtml(copy("Write a comment", "写一条评论", "寫一條評論"))}" autocomplete="off">
            <button type="button" class="darlink-community-twin-reply" data-action="community-twin-reply" hidden>${materialIconSvg("auto_awesome")} ${escapeHtml(copy("Twin", "分身", "分身"))}</button>
            <button type="submit" aria-label="${escapeHtml(copy("Send", "发送", "發送"))}">${materialIconSvg("send")}</button>
          </form>
        </section>
      </article>`;
    };

    const updateCommunityReplyChip = (form) => {
      if (!form) return;
      const input = form.querySelector('input[name="body"]');
      const chip = form.querySelector("[data-reply-chip]");
      const chipName = form.querySelector("[data-reply-chip-name]");
      const twinReplyButton = form.querySelector('[data-action="community-twin-reply"]');
      const replyName = form.dataset.replyToName || "";
      const replyId = form.dataset.replyToCommentId || "";
      const mentionName = form.dataset.mentionName || "";
      if (!chip || !chipName) return;
      if (replyId && replyName) {
        chip.hidden = false;
        chipName.textContent = communityMentionText(replyName) || `@${replyName}`;
        if (input) input.placeholder = copy(`Reply to ${replyName}`, `回复 ${replyName}`, `回覆 ${replyName}`);
        if (twinReplyButton) twinReplyButton.hidden = false;
      } else if (mentionName) {
        chip.hidden = false;
        chipName.textContent = communityMentionText(mentionName) || `@${mentionName}`;
        if (input) input.placeholder = copy(`Ask ${mentionName}`, `问 ${mentionName}`, `問 ${mentionName}`);
        if (twinReplyButton) twinReplyButton.hidden = true;
      } else {
        chip.hidden = true;
        chipName.textContent = "";
        if (input) input.placeholder = copy("Write a comment", "写一条评论", "寫一條評論");
        if (twinReplyButton) twinReplyButton.hidden = true;
      }
    };

    const setCommunityReplyTarget = (form, replyToCommentId, replyToName) => {
      if (!form || !replyToCommentId) return;
      delete form.dataset.mentionName;
      form.dataset.replyToCommentId = replyToCommentId;
      form.dataset.replyToName = replyToName || copy("Campus twin", "校园分身", "校園分身");
      updateCommunityReplyChip(form);
    };

    const setCommunityMentionTarget = (form, mention) => {
      if (!form) return;
      const mentionName = communityMentionName(mention);
      if (!mentionName) return;
      delete form.dataset.replyToCommentId;
      delete form.dataset.replyToName;
      form.dataset.mentionName = mentionName;
      updateCommunityReplyChip(form);
    };

    const clearCommunityReplyTarget = (form) => {
      if (!form) return;
      delete form.dataset.replyToCommentId;
      delete form.dataset.replyToName;
      delete form.dataset.mentionName;
      updateCommunityReplyChip(form);
    };

    const feedColumn = main.querySelector(".md\\:col-span-8") || Array.from(main.children).find((child) => /col-span-8/.test(child.className || ""));
    const feedContainer = feedColumn?.querySelector(".space-y-6") || main.querySelector(".space-y-6");
    if (feedContainer) {
      feedContainer.classList.add("darlink-community-feed");
      feedContainer.innerHTML = `<div class="darlink-community-empty">${copy("Loading campus pulse...", "正在加载校园脉搏...", "正在載入校園脈搏...")}</div>`;
    }

    const composer = feedColumn?.querySelector(".glass-floating") || main.querySelector(".glass-floating");
    const composerTextarea = composer?.querySelector("textarea");
    const composerButton = composer ? Array.from(composer.querySelectorAll("button")).find((btn) => /Resonate|发布|發布|共振/i.test(btn.textContent || "")) : null;
    if (composer) {
      composer.classList.add("darlink-community-composer");
      const mainRow = composer.querySelector(".flex.gap-4.items-start");
      if (mainRow) mainRow.classList.add("darlink-community-composer-main");
      const bodyNode = composerTextarea?.parentElement;
      if (bodyNode) bodyNode.classList.add("darlink-community-composer-body");
      const footerNode = composer.querySelector(".flex.justify-between.items-center");
      if (footerNode) footerNode.classList.add("darlink-community-composer-footer");
      if (composerButton) composerButton.classList.add("darlink-community-composer-submit");
      const suggestionRow = composerTextarea?.parentElement?.querySelector(".flex.gap-2.mt-3");
      const footerTools = footerNode?.querySelector(".flex.gap-2.text-primary");
      if (suggestionRow && footerTools) {
        Array.from(suggestionRow.querySelectorAll("button")).forEach((btn) => footerTools.appendChild(btn));
        suggestionRow.remove();
      }
    }
    const syncComposerAvatar = () => {
      const avatarNode = composer?.querySelector("img, [data-darlink-composer-avatar]");
      if (!avatarNode) return;
      const uploadedComposerAvatar = currentUserAvatarSrc();
      if (uploadedComposerAvatar && avatarNode.tagName === "IMG") {
        avatarNode.src = uploadedComposerAvatar;
        avatarNode.alt = copy("Your uploaded avatar", "你的上传头像", "你的上傳頭像");
        return;
      }
      if (uploadedComposerAvatar && avatarNode.tagName !== "IMG") {
        const img = doc.createElement("img");
        img.className = avatarNode.className || "";
        img.src = uploadedComposerAvatar;
        img.alt = copy("Your uploaded avatar", "你的上传头像", "你的上傳頭像");
        img.dataset.darlinkComposerAvatar = "true";
        avatarNode.replaceWith(img);
        return;
      }
      if (!uploadedComposerAvatar && avatarNode.tagName === "IMG") {
        const fallback = doc.createElement("span");
        fallback.className = avatarNode.className || "";
        fallback.dataset.darlinkComposerAvatar = "true";
        fallback.textContent = currentUserInitials();
        fallback.style.display = "grid";
        fallback.style.placeItems = "center";
        fallback.style.background = "linear-gradient(135deg,#1772f6,#0084ff)";
        fallback.style.color = "#fff";
        fallback.style.fontWeight = "950";
        avatarNode.replaceWith(fallback);
      } else if (!uploadedComposerAvatar) {
        avatarNode.textContent = currentUserInitials();
      }
    };
    syncComposerAvatar();
    let composerStatus = composer?.querySelector(".darlink-community-composer-status");
    if (composer && !composerStatus) {
      composerStatus = doc.createElement("span");
      composerStatus.className = "darlink-community-composer-status";
      (composerTextarea?.parentElement || composer).appendChild(composerStatus);
    }
    let selectedCommunityImage = "";
    let selectedCommunityImageName = "";
    let communityImagePreparing = false;
    const composerToolButtons = composer ? Array.from(composer.querySelectorAll("button")) : [];
    const attachImageButton = composerToolButtons.find((btn) => (
      /attach image|添加图片|附加图片|圖片|图片/i.test(btn.getAttribute("title") || "")
      || !!btn.querySelector('[data-icon="image"]')
    ));
    const pollButton = composerToolButtons.find((btn) => (
      /add poll|投票|统计|統計/i.test(btn.getAttribute("title") || "")
      || !!btn.querySelector('[data-icon="poll"]')
    ));
    if (pollButton) pollButton.remove();
    const toolRow = attachImageButton?.parentElement;
    if (toolRow) toolRow.classList.add("darlink-community-composer-tools");
    const topicButtons = composerToolButtons.filter((btn) => btn !== attachImageButton && btn !== pollButton && btn !== composerButton);
    const twinPostButton = topicButtons.find((btn) => /twin post|分身发帖|分身發帖|ai 推荐|ai 推薦|suggest ai/i.test(btn.textContent || ""));
    if (twinPostButton) {
      twinPostButton.classList.add("darlink-community-twin-btn");
      twinPostButton.innerHTML = `${materialIconSvg("auto_awesome")} ${copy("Twin post", "分身发帖", "分身發帖")}`;
    }
    const insertCommunityDraft = (draft, button) => {
      if (!composerTextarea || !draft) return;
      const current = composerTextarea.value.trim();
      composerTextarea.value = current ? `${current}\n\n${draft}` : draft;
      composerTextarea.focus();
      composerTextarea.dispatchEvent(new Event("input", { bubbles: true }));
      topicButtons.forEach((btn) => btn.classList.remove("is-active"));
      button?.classList.add("is-active");
      if (composerStatus) {
        composerStatus.textContent = copy("Draft added. Edit it before posting.", "已加入草稿，你可以修改后发布。", "已加入草稿，你可以修改後發布。");
        window.setTimeout(() => {
          if (composerStatus?.textContent) composerStatus.textContent = "";
        }, 2200);
      }
    };
    const aiDrafts = [
      copy(
        "What is one small campus problem Darlink should help solve first? #Darlink #CampusPulse #DigitalTwin",
        "你希望 Darlink 社区先帮大家解决哪一个小但真实的校园问题？ #Darlink #校园日常 #数字分身",
        "你希望 Darlink 社群先幫大家解決哪一個小但真實的校園問題？ #Darlink #校園日常 #數位分身",
      ),
      copy(
        "If your digital twin could introduce you to one kind of person this week, who would it be? #DigitalTwin #CampusPulse",
        "如果你的分身这周可以帮你介绍一种人，你最想遇见谁？ #数字分身 #校园日常",
        "如果你的數位人這週可以幫你介紹一種人，你最想遇見誰？ #數位分身 #校園日常",
      ),
      copy(
        "Share one thing you are building, learning, or testing this week. Maybe someone here can join you. #CampusMakers #Darlink",
        "分享一个你这周正在做、正在学、或正在测试的事情，也许这里有人可以一起加入。 #一起做点事 #Darlink",
        "分享一個你這週正在做、正在學、或正在測試的事情，也許這裡有人可以一起加入。 #一起做點事 #Darlink",
      ),
    ];
    const quickDraftForButton = (button) => {
      const text = normalize(button?.textContent || "").toLowerCase();
      if (/ai|推荐|推薦|suggest/.test(text)) return aiDrafts[Math.floor(Math.random() * aiDrafts.length)];
      if (/study|学习|學習/.test(text)) {
        return copy(
          "Looking for a focused study block today. Anyone working on similar coursework or want to co-work quietly? #StudyVibes #CampusPulse",
          "今天想找一个专注学习时段。有没有人在学类似课程，或者想一起安静自习？ #自习 #校园日常",
          "今天想找一個專注學習時段。有沒有人在學類似課程，或者想一起安靜自習？ #自習 #校園日常",
        );
      }
      if (/weekend|周末|週末/.test(text)) {
        return copy(
          "Any weekend plans around campus? I am looking for something low-pressure: coffee, walk, study break, or a small event. #WeekendPlans #CampusPulse",
          "周末校园附近有什么计划吗？想找一个轻松一点的安排：咖啡、散步、学习间隙，或者小活动。 #周末计划 #校园日常",
          "週末校園附近有什麼計畫嗎？想找一個輕鬆一點的安排：咖啡、散步、學習間隙，或者小活動。 #週末計畫 #校園日常",
        );
      }
      return "";
    };
    topicButtons.forEach((btn) => {
      btn.setAttribute("type", "button");
      btn.classList.add("darlink-community-topic-btn");
      btn.dataset.darlinkLocalControl = "true";
      if (btn !== twinPostButton) btn.addEventListener("click", () => insertCommunityDraft(quickDraftForButton(btn), btn));
    });
    const imageInput = composer ? doc.createElement("input") : null;
    const imagePreview = composer ? doc.createElement("div") : null;
    if (composer && imageInput && imagePreview) {
      imageInput.type = "file";
      imageInput.accept = "image/*";
      imageInput.hidden = true;
      imageInput.dataset.darlinkLocalControl = "true";
      imagePreview.className = "darlink-community-image-preview";
      imagePreview.hidden = true;
      imagePreview.innerHTML = `
        <img class="darlink-community-image-bg" alt="" aria-hidden="true">
        <img class="darlink-community-image-main" alt="${escapeHtml(copy("Selected community image", "已选择的社区图片", "已選擇的社群圖片"))}">
        <button type="button" class="darlink-community-image-remove" aria-label="${escapeHtml(copy("Remove image", "移除图片", "移除圖片"))}">${materialIconSvg("close")}</button>
      `;
      composerTextarea?.insertAdjacentElement("afterend", imagePreview);
      composer.appendChild(imageInput);
    }
    const setCommunityPreviewImage = (src) => {
      if (!imagePreview) return;
      imagePreview.querySelectorAll("img").forEach((img) => {
        if (src) img.src = src;
        else img.removeAttribute("src");
      });
    };
    const resetCommunityImage = () => {
      communityImagePreparing = false;
      selectedCommunityImage = "";
      selectedCommunityImageName = "";
      attachImageButton?.classList.remove("is-active");
      if (imageInput) imageInput.value = "";
      if (imagePreview) {
        setCommunityPreviewImage("");
        imagePreview.hidden = true;
      }
    };
    if (attachImageButton && imageInput && imagePreview) {
      attachImageButton.setAttribute("type", "button");
      attachImageButton.setAttribute("aria-label", copy("Attach image", "添加图片", "添加圖片"));
      attachImageButton.setAttribute("title", copy("Attach image", "添加图片", "添加圖片"));
      attachImageButton.classList.add("darlink-community-attach-btn");
      attachImageButton.dataset.darlinkLocalControl = "true";
      attachImageButton.addEventListener("click", () => {
        if (!requireCommunityLogin()) return;
        imageInput.click();
      });
      imageInput.addEventListener("change", () => {
        const file = imageInput.files?.[0];
        if (!file) return;
        if (!file.type || !file.type.startsWith("image/")) {
          resetCommunityImage();
          showFriendToast(copy("Choose an image file.", "请选择图片文件。", "請選擇圖片檔案。"));
          return;
        }
        if (file.size > 8 * 1024 * 1024) {
          resetCommunityImage();
          showFriendToast(copy("Image is too large. Use one under 8 MB.", "图片太大，请选择 8MB 以内的图片。", "圖片太大，請選擇 8MB 以內的圖片。"));
          return;
        }
        selectedCommunityImageName = file.name || "";
        communityImagePreparing = true;
        if (composerStatus) composerStatus.textContent = copy("Preparing image...", "正在处理图片...", "正在處理圖片...");
        const reader = new FileReader();
        reader.onload = () => {
          const originalSrc = String(reader.result || "");
          resizeCommunityImageDataUrl(originalSrc).then((src) => {
            selectedCommunityImage = src;
            setCommunityPreviewImage(src);
            imagePreview.hidden = false;
            attachImageButton.classList.add("is-active");
            communityImagePreparing = false;
            if (composerStatus) composerStatus.textContent = "";
          }).catch(() => {
            selectedCommunityImage = originalSrc;
            setCommunityPreviewImage(originalSrc);
            imagePreview.hidden = false;
            attachImageButton.classList.add("is-active");
            communityImagePreparing = false;
            if (composerStatus) composerStatus.textContent = "";
          });
        };
        reader.onerror = () => {
          resetCommunityImage();
          if (composerStatus) composerStatus.textContent = "";
          showFriendToast(copy("Image upload failed. Try another one.", "图片读取失败，请换一张试试。", "圖片讀取失敗，請換一張試試。"));
        };
        reader.readAsDataURL(file);
      });
      imagePreview.querySelector(".darlink-community-image-remove")?.addEventListener("click", resetCommunityImage);
    }

    const renderCommunityFeed = (posts) => {
      if (!feedContainer) return;
      if (!posts.length) {
        feedContainer.innerHTML = `<div class="darlink-community-empty">${copy("No posts yet. Start the campus pulse.", "还没有帖子，来发布第一条校园脉搏。", "還沒有帖子，來發布第一條校園脈搏。")}</div>`;
        return;
      }
      feedContainer.innerHTML = posts.map(communityPostHtml).join("");
    };

    const refreshCommunityFeed = async () => {
      if (!feedContainer || doc.querySelector(".dlc")) return;
      const query = token ? `?user_token=${encodeURIComponent(token)}` : "";
      const res = await getJSON(`/api/community/feed${query}`);
      if (!res.ok) {
        feedContainer.innerHTML = `<div class="darlink-community-empty">${copy("Community is temporarily unavailable.", "社区暂时不可用。", "社群暫時不可用。")}</div>`;
        return;
      }
      renderCommunityFeed(Array.isArray(res.posts) ? res.posts : []);
    };

    syncOnboardingProfileFromServer().then(() => {
      syncTopbarAvatar(doc);
      syncComposerAvatar();
      refreshCommunityFeed();
    });

    const requireCommunityLogin = () => {
      if (token) return true;
      showFriendToast(copy("Login to interact with community posts.", "登录后可点赞、评论和发帖。", "登入後可點讚、評論和發帖。"));
      return false;
    };

    const friendAvatar = (item) => {
      const colors = item.colors || ["#1772f6", "#8fc1ff"];
      const label = String(item.twinName || item.nickname || copy("C", "同", "同")).slice(0, 1).toUpperCase();
      return `<span class="darlink-friend-avatar" style="--from:${colors[0]};--to:${colors[1] || colors[0]}">${escapeHtml(label)}</span>`;
    };

    const panel = doc.createElement("section");
    panel.className = "darlink-friend-hub";
    panel.innerHTML = `
      <h2>${copy("Friend requests", "好友申请", "好友申請")}</h2>
      <p>${copy("Accept requests from other students and manage your campus friends.", "在这里处理同学发来的好友申请，并查看已添加的好友。", "在這裡處理同學發來的好友申請，並查看已添加的好友。")}</p>
      <div class="darlink-friend-hub-grid">
        <div class="darlink-friend-section" data-section="incoming">
          <h3>${copy("Pending", "待处理", "待處理")}</h3>
          <div class="darlink-friend-list" data-list="incoming"></div>
        </div>
        <div class="darlink-friend-section" data-section="friends">
          <h3>${copy("My friends", "我的好友", "我的好友")}</h3>
          <div class="darlink-friend-list" data-list="friends"></div>
        </div>
      </div>
    `;
    const rightAside = main.querySelector("aside") || Array.from(main.children).find((child) => /col-span-4/.test(child.className || ""));
    if (rightAside) {
      rightAside.innerHTML = "";
      rightAside.classList.remove("hidden");
      rightAside.appendChild(panel);
    } else if (feedColumn) {
      feedColumn.insertBefore(panel, feedColumn.firstChild);
    } else {
      main.insertBefore(panel, main.firstChild);
    }

    mountZhihuHotPanel(doc, { afterNode: rightAside ? panel : null, feedColumn, requireLogin: requireCommunityLogin, token });
    const cv2 = mountCommunityV2(doc, { feedColumn, oldComposer: composer, oldFeed: feedContainer, token, toast: showFriendToast, requireLogin: requireCommunityLogin, api });
    mountCommunitySplit(doc, { feedColumn, aside: rightAside, hub: panel, cv2, token, toast: showFriendToast, requireLogin: requireCommunityLogin, api });
    mountCommunityExtras(doc, { cv2, token, api });

    const incomingList = panel.querySelector('[data-list="incoming"]');
    const friendsList = panel.querySelector('[data-list="friends"]');

    const renderIncoming = (requests) => {
      if (!incomingList) return;
      if (!requests.length) {
        incomingList.innerHTML = `<p class="darlink-friend-empty">${copy("No pending requests.", "暂无待处理申请。", "暫無待處理申請。")}</p>`;
        return;
      }
      incomingList.innerHTML = requests.map((req) => {
        const user = req.from_user || {};
        const name = (user.twinName || user.nickname) ? twinDisplayName(user.twinName || user.nickname) : copy("Classmate", "同学", "同學");
        const school = user.school || copy("Campus", "校园", "校園");
        return `<article class="darlink-friend-card" data-request-id="${req.id}">
          ${friendAvatar(user)}
          <div class="darlink-friend-meta">
            <strong>${escapeHtml(name)}</strong>
            <span>${escapeHtml(school)}</span>
            ${req.message ? `<em style="display:block;font-style:normal;font-size:12px;color:#6e6e73;margin-top:2px">${escapeHtml(req.message)}</em>` : ""}
          </div>
          <div class="darlink-friend-actions">
            <button type="button" class="accept" data-action="accept" data-darlink-local-control="true">${copy("Accept", "接受", "接受")}</button>
            <button type="button" class="reject" data-action="reject" data-darlink-local-control="true">${copy("Decline", "拒绝", "拒絕")}</button>
          </div>
        </article>`;
      }).join("");
    };

    const renderFriends = (friends) => {
      if (!friendsList) return;
      if (!friends.length) {
        friendsList.innerHTML = `<p class="darlink-friend-empty">${copy("No friends yet. Chat with twins on the plaza and send a request.", "还没有好友。去广场和分身聊天后发送申请吧。", "還沒有好友。去廣場和分身聊天後發送申請吧。")}</p>`;
        return;
      }
      friendsList.innerHTML = friends.map((friend) => {
        const name = (friend.twinName || friend.nickname) ? twinDisplayName(friend.twinName || friend.nickname) : copy("Classmate", "同学", "同學");
        const school = friend.school || "";
        return `<article class="darlink-friend-card">
          ${friendAvatar(friend)}
          <div class="darlink-friend-meta">
            <strong>${escapeHtml(name)}</strong>
            <span>${escapeHtml(school)}</span>
          </div>
        </article>`;
      }).join("");
    };

    const updateBadge = (count) => {
      const tab = doc.querySelector('.darlink-standard-tabs a[href="#"]');
      const communityTab = Array.from(doc.querySelectorAll(".darlink-standard-tabs a")).find((node) => /社区|社群|Community/i.test(node.textContent || ""));
      const target = communityTab || tab;
      if (!target) return;
      if (count > 0) target.setAttribute("data-friend-badge", String(count));
      else target.removeAttribute("data-friend-badge");
    };

    const refreshFriendHub = async () => {
      if (!token) {
        renderIncoming([]);
        renderFriends([]);
        updateBadge(0);
        if (incomingList) {
          incomingList.innerHTML = `<p class="darlink-friend-empty">${copy("Login to manage friend requests.", "登录后可管理好友申请。", "登入後可管理好友申請。")}</p>`;
        }
        return;
      }
      const [incomingRes, friendsRes] = await Promise.all([
        getJSON(`/api/friends/requests/incoming?user_token=${encodeURIComponent(token)}`),
        getJSON(`/api/friends/list?user_token=${encodeURIComponent(token)}`),
      ]);
      const incoming = incomingRes.ok && Array.isArray(incomingRes.requests) ? incomingRes.requests : [];
      const friends = friendsRes.ok && Array.isArray(friendsRes.friends) ? friendsRes.friends : [];
      renderIncoming(incoming);
      renderFriends(friends);
      updateBadge(incoming.length);
    };

    panel.addEventListener("click", async (event) => {
      const button = event.target.closest("[data-action]");
      if (!button || !token) return;
      const card = button.closest("[data-request-id]");
      const requestId = card?.getAttribute("data-request-id");
      if (!requestId) return;
      button.disabled = true;
      const action = button.getAttribute("data-action");
      const endpoint = action === "accept"
        ? `/api/friends/requests/${encodeURIComponent(requestId)}/accept`
        : `/api/friends/requests/${encodeURIComponent(requestId)}/reject`;
      const res = await postJSON(endpoint, { user_token: token });
      if (res.ok) {
        showFriendToast(action === "accept"
          ? copy("Friend request accepted.", "已接受好友申请。", "已接受好友申請。")
          : copy("Friend request declined.", "已拒绝好友申请。", "已拒絕好友申請。"));
        await refreshFriendHub();
        return;
      }
      button.disabled = false;
    });

    if (twinPostButton && composerTextarea) {
      twinPostButton.setAttribute("type", "button");
      twinPostButton.addEventListener("click", async () => {
        if (!requireCommunityLogin()) return;
        const seed = composerTextarea.value.trim();
        twinPostButton.disabled = true;
        twinPostButton.classList.add("is-active");
        if (composerStatus) composerStatus.textContent = copy("Your twin is drafting a post...", "你的分身正在发帖...", "你的分身正在發帖...");
        const tags = normalizeCommunityTags(seed);
        const res = await postJSON("/api/community/posts/twin", {
          user_token: token,
          seed,
          tags,
          author_avatar_url: currentUserAvatarSrc(),
        }, { timeoutMs: 60000 });
        twinPostButton.disabled = false;
        twinPostButton.classList.remove("is-active");
        if (composerStatus) composerStatus.textContent = "";
        if (!res.ok) {
          showFriendToast(copy("Twin post failed. Try again.", "分身发帖失败，请稍后再试。", "分身發帖失敗，請稍後再試。"));
          return;
        }
        composerTextarea.value = "";
        topicButtons.forEach((btn) => btn.classList.remove("is-active"));
        resetCommunityImage();
        showFriendToast(copy("Your twin posted to Campus Pulse.", "你的分身已发布到社区。", "你的分身已發布到社群。"));
        await refreshCommunityFeed();
      });
    }

    if (composerButton && composerTextarea) {
      composerButton.setAttribute("type", "button");
      composerButton.addEventListener("click", async () => {
        if (!requireCommunityLogin()) return;
        if (communityImagePreparing) {
          showFriendToast(copy("Wait for the image to finish preparing.", "图片还在处理，请稍等。", "圖片還在處理，請稍等。"));
          return;
        }
        const body = composerTextarea.value.trim();
        if (!body && !selectedCommunityImage) {
          showFriendToast(copy("Write something or attach an image before posting.", "写一点内容或添加一张图片再发布。", "寫一點內容或添加一張圖片再發布。"));
          return;
        }
        const tags = normalizeCommunityTags(body);
        const cleanBody = stripTrailingCommunityTags(body, tags);
        composerButton.disabled = true;
        if (composerStatus) composerStatus.textContent = copy("Publishing...", "发布中...", "發布中...");
        const res = await postJSON("/api/community/posts", {
          user_token: token,
          body: cleanBody || body,
          tags,
          author_avatar_url: currentUserAvatarSrc(),
          image_url: selectedCommunityImage,
          image_alt: selectedCommunityImageName || copy("Community image", "社区图片", "社群圖片"),
        }, { timeoutMs: 60000 });
        composerButton.disabled = false;
        if (composerStatus) composerStatus.textContent = "";
        if (!res.ok) {
          showFriendToast(copy("Post failed. Try again.", "发布失败，请稍后再试。", "發布失敗，請稍後再試。"));
          return;
        }
        composerTextarea.value = "";
        topicButtons.forEach((btn) => btn.classList.remove("is-active"));
        resetCommunityImage();
        showFriendToast(copy("Posted to Campus Pulse.", "已发布到校园脉搏。", "已發布到校園脈搏。"));
        await refreshCommunityFeed();
        window.setTimeout(refreshCommunityFeed, 190000);
      });
    }

    const refreshCommunityComments = async (postNode, postId) => {
      const panelNode = postNode.querySelector("[data-comments-panel]");
      if (!panelNode) return false;
      const res = await getJSON(`/api/community/posts/${encodeURIComponent(postId)}/comments`);
      if (!res.ok) return false;
      const comments = Array.isArray(res.comments) ? res.comments : [];
      const list = panelNode.querySelector("[data-comments-list]");
      if (list) list.innerHTML = comments.map(communityCommentHtml).join("");
      panelNode.dataset.loaded = "true";
      const countNode = postNode.querySelector("[data-comment-count]");
      if (countNode) countNode.textContent = String(comments.length);
      return true;
    };

    feedContainer?.addEventListener("click", async (event) => {
      const button = event.target.closest("[data-action]");
      if (!button) return;
      const postNode = button.closest("[data-post-id]");
      const postId = postNode?.getAttribute("data-post-id");
      if (!postId) return;
      const action = button.getAttribute("data-action");
      if (action === "community-clear-reply") {
        const form = button.closest("[data-comment-form]");
        clearCommunityReplyTarget(form);
        form?.querySelector('input[name="body"]')?.focus();
        return;
      }
      if (action === "community-twin-reply") {
        if (!requireCommunityLogin()) return;
        const form = button.closest("[data-comment-form]");
        const replyToCommentId = form?.dataset.replyToCommentId || "";
        if (!form || !replyToCommentId) {
          showFriendToast(copy("Choose a comment to reply to first.", "请先选择要回复的评论。", "請先選擇要回覆的評論。"));
          return;
        }
        const input = form.querySelector('input[name="body"]');
        const note = input?.value.trim() || "";
        button.disabled = true;
        const res = await postJSON(`/api/community/posts/${encodeURIComponent(postId)}/comments/twin`, {
          user_token: token,
          body: note,
          reply_to_comment_id: Number(replyToCommentId),
        }, { timeoutMs: 60000 });
        button.disabled = false;
        if (!res.ok) {
          showFriendToast(copy("Twin reply failed. Try again.", "分身回复失败，请稍后再试。", "分身回覆失敗，請稍後再試。"));
          return;
        }
        if (input) input.value = "";
        clearCommunityReplyTarget(form);
        const list = postNode.querySelector("[data-comments-list]");
        if (list && res.comment) list.insertAdjacentHTML("beforeend", communityCommentHtml(res.comment));
        const countNode = postNode.querySelector("[data-comment-count]");
        if (countNode) countNode.textContent = String(res.comment_count || 0);
        postNode.querySelector("[data-comments-panel]")?.classList.add("is-open");
        showFriendToast(copy("Your twin replied.", "你的分身已回复。", "你的分身已回覆。"));
        return;
      }
      if (action === "community-mention-ai" || action === "community-reply-comment") {
        if (!requireCommunityLogin()) return;
        const isReply = action === "community-reply-comment";
        const mention = button.getAttribute(isReply ? "data-mention" : "data-ai-mention") || button.getAttribute("data-ai-mention") || "@AI";
        const replyToCommentId = isReply ? button.getAttribute("data-reply-to-comment-id") || "" : "";
        const replyToName = button.getAttribute("data-reply-to-name") || mention.replace(/^@+/, "") || copy("Campus twin", "校园分身", "校園分身");
        const panelNode = postNode.querySelector("[data-comments-panel]");
        panelNode?.classList.add("is-open");
        const form = postNode.querySelector("[data-comment-form]");
        const input = form?.querySelector('input[name="body"]');
        if (input) {
          if (isReply && replyToCommentId && form) {
            setCommunityReplyTarget(form, replyToCommentId, replyToName);
          } else {
            setCommunityMentionTarget(form, mention);
          }
          input.focus();
          input.setSelectionRange(input.value.length, input.value.length);
        }
        showFriendToast(isReply ? copy(`Replying to ${replyToName}.`, `正在回复 ${replyToName}。`, `正在回覆 ${replyToName}。`) : copy("Mention added. Send it to invite the AI.", "已加入 @，发送后 AI 会回复。", "已加入 @，發送後 AI 會回覆。"));
        return;
      }
      if (action === "community-delete") {
        if (!requireCommunityLogin()) return;
        const confirmed = window.confirm(copy("Delete this post?", "确定删除这条帖子吗？", "確定刪除這則貼文嗎？"));
        if (!confirmed) return;
        button.disabled = true;
        const res = await postJSON(`/api/community/posts/${encodeURIComponent(postId)}/delete`, { user_token: token });
        button.disabled = false;
        if (!res.ok) {
          showFriendToast(copy("Delete failed. Try again.", "删除失败，请稍后再试。", "刪除失敗，請稍後再試。"));
          return;
        }
        postNode.remove();
        showFriendToast(copy("Post deleted.", "帖子已删除。", "貼文已刪除。"));
        return;
      }
      if (action === "community-share") {
        showFriendToast(copy("Sharing is coming soon.", "分享功能即将上线。", "分享功能即將上線。"));
        return;
      }
      if (action === "community-comments") {
        const panelNode = postNode.querySelector("[data-comments-panel]");
        panelNode?.classList.toggle("is-open");
        if (!panelNode || panelNode.dataset.loaded === "true") return;
        await refreshCommunityComments(postNode, postId);
        return;
      }
      if (action === "community-like") {
        if (!requireCommunityLogin()) return;
        button.disabled = true;
        const res = await postJSON(`/api/community/posts/${encodeURIComponent(postId)}/like`, { user_token: token });
        button.disabled = false;
        if (!res.ok) {
          showFriendToast(copy("Like failed. Try again.", "点赞失败，请稍后再试。", "點讚失敗，請稍後再試。"));
          return;
        }
        button.classList.toggle("is-liked", !!res.liked);
        const countNode = button.querySelector("[data-like-count]");
        if (countNode) countNode.textContent = String(res.like_count || 0);
      }
    });

    feedContainer?.addEventListener("submit", async (event) => {
      const form = event.target.closest("[data-comment-form]");
      if (!form) return;
      event.preventDefault();
      if (!requireCommunityLogin()) return;
      const postNode = form.closest("[data-post-id]");
      const postId = postNode?.getAttribute("data-post-id");
      const input = form.querySelector('input[name="body"]');
      const body = input?.value.trim() || "";
      const replyToCommentId = form.dataset.replyToCommentId || "";
      const mentionName = form.dataset.mentionName || "";
      if (!postId || !body) return;
      const button = form.querySelector('button[type="submit"]');
      if (button) button.disabled = true;
      const submittedBody = mentionName ? `${communityMentionText(mentionName)} ${body}`.trim() : body;
      const commentPayload = {
        user_token: token,
        body: submittedBody,
      };
      if (replyToCommentId) commentPayload.reply_to_comment_id = Number(replyToCommentId);
      const res = await postJSON(`/api/community/posts/${encodeURIComponent(postId)}/comments`, commentPayload);
      if (button) button.disabled = false;
      if (!res.ok) {
        showFriendToast(copy("Comment failed. Try again.", "评论失败，请稍后再试。", "評論失敗，請稍後再試。"));
        return;
      }
      const aiReplyPending = !!res.ai_reply_pending;
      input.value = "";
      clearCommunityReplyTarget(form);
      const list = postNode.querySelector("[data-comments-list]");
      if (list && res.comment) list.insertAdjacentHTML("beforeend", communityCommentHtml(res.comment));
      const countNode = postNode.querySelector("[data-comment-count]");
      if (countNode) countNode.textContent = String(res.comment_count || 0);
      postNode.querySelector("[data-comments-panel]")?.classList.add("is-open");
      if (aiReplyPending) {
        const delayMs = Math.max(32000, Number(res.ai_reply_delay_seconds || 30) * 1000 + 2500);
        showFriendToast(copy("AI will reply in about 30 seconds.", "AI 大约 30 秒后回复。", "AI 大約 30 秒後回覆。"));
        window.setTimeout(() => refreshCommunityComments(postNode, postId), delayMs);
      }
    });

    refreshCommunityFeed();
    refreshFriendHub();
  }


  function readUserProfileView() {
    const questionnaire = read(STORAGE.questionnaire, {});
    const profile = read(STORAGE.profile, {});
    const auth = read(STORAGE.auth, {});
    const pathProfiles = readPathProfiles();
    const intent = normalizePathKey(read(STORAGE.intent, "") || profile.intent || "");
    const active = (intent && pathProfiles[intent]) || profile;
    const cards = Array.isArray(active?.cards) ? active.cards : [];
    const tags = profileTagsFromCards(cards);
    const twinTags = Array.isArray(active?.twinTags) ? active.twinTags : tags;
    const nickname = normalizeQuestionnaireAnswer("nickname", questionnaire.nickname || active?.nickname || "");
    const school = normalizeQuestionnaireAnswer("school", questionnaire.school || "");
    const major = normalizeQuestionnaireAnswer("majorDirection", questionnaire.majorDirection || questionnaire.major || "");
    const grade = normalizeQuestionnaireAnswer("grade", questionnaire.grade || "");
    const email = normalizeEmail(auth.email || "") || normalizeQuestionnaireAnswer("email", questionnaire.email || "");
    return {
      displayName: nickname || twinDisplayName(active?.twinName) || nicknameFromQuestionnaire(),
      nickname,
      school,
      major,
      grade,
      email,
      tags: (twinTags.length ? twinTags : tags).slice(0, 4),
      cards,
    };
  }


  function pathFieldKey(path, cardIndex, field) {
    return `${normalizePathKey(path)}:${cardIndex}:${field}`;
  }

  function parsePathFieldKey(key) {
    const parts = String(key || "").split(":");
    if (parts.length < 3) return null;
    return { path: parts[0], cardIndex: Number(parts[1]), field: parts.slice(2).join(":") };
  }

  function pathProfileFieldLabel(field) {
    const labels = {
      twinName: () => copy("Twin name", "分身名称", "分身名稱"),
      title: () => copy("Title", "标题", "標題"),
      body: () => copy("Description", "描述", "描述"),
      tags: () => copy("Tags", "标签", "標籤"),
    };
    return (labels[field] || (() => field))();
  }

  function parsePathTags(text) {
    return String(text || "").split(/[,，、|/]/).map((t) => normalizeInputText(t)).filter(Boolean).slice(0, 4);
  }

  function pathProfileEditableFieldMarkup(path, cardIndex, field, value, options = {}) {
    const { displayTag = "span", className = "", multiline = false } = options;
    const safe = escapeHtml(value || "");
    const fieldKey = pathFieldKey(path, cardIndex, field);
    const label = pathProfileFieldLabel(field);
    const inputHtml = multiline
      ? `<textarea class="darlink-profile-field-input darlink-path-field-input ${className}" data-darlink-path-field="${fieldKey}" data-darlink-local-control="true" aria-label="${label}" rows="3">${safe}</textarea>`
      : `<input type="text" class="darlink-profile-field-input darlink-path-field-input ${className}" data-darlink-path-field="${fieldKey}" data-darlink-local-control="true" aria-label="${label}" value="${safe}" />`;
    return `<div class="darlink-profile-field darlink-path-profile-field" data-darlink-path-field-wrap="${fieldKey}">
      <${displayTag} class="darlink-profile-field-value ${className}">${safe}</${displayTag}>
      ${inputHtml}
      <button type="button" class="darlink-profile-field-pen" data-darlink-path-field-edit="${fieldKey}" data-darlink-local-control="true" aria-label="${copy(`Edit ${label}`, `编辑${label}`, `編輯${label}`)}">${materialIconSvg("edit")}</button>
    </div>`;
  }

  function startPathProfileFieldEdit(doc, wrap) {
    if (!wrap || wrap.classList.contains("is-editing")) return;
    const input = wrap.querySelector("[data-darlink-path-field]");
    const display = wrap.querySelector(".darlink-profile-field-value");
    if (!input || !display) return;
    input.value = display.textContent.trim();
    wrap.classList.add("is-editing");
    input.focus();
    if (input.select) input.select();
  }

  async function finishOpenPathProfileFieldEdit(doc, save = true) {
    const wrap = doc.querySelector(".darlink-path-profile-field.is-editing");
    if (!wrap) return;
    wrap.classList.remove("is-editing");
    const input = wrap.querySelector("[data-darlink-path-field]");
    const display = wrap.querySelector(".darlink-profile-field-value");
    if (!input || !display) return;
    if (!save) {
      input.value = display.textContent.trim();
      return;
    }
    const value = normalizeInputText(input.value);
    display.textContent = value;
    input.value = value;
  }

  function collectPathProfilePayload(doc, path) {
    const key = normalizePathKey(path);
    if (!key) return null;
    const store = readPathProfiles();
    const existing = { ...(store[key] || {}) };
    const cards = Array.isArray(existing.cards) ? existing.cards.map((c) => ({ ...c, tags: [...(c.tags || [])] })) : [];
    let twinName = existing.twinName || "";
    doc.querySelectorAll(`[data-path="${key}"] [data-darlink-path-field-wrap]`).forEach((wrap) => {
      const parsed = parsePathFieldKey(wrap.getAttribute("data-darlink-path-field-wrap"));
      if (!parsed || parsed.path !== key) return;
      const input = wrap.querySelector("[data-darlink-path-field]");
      const display = wrap.querySelector(".darlink-profile-field-value");
      const value = normalizeInputText(input?.value ?? display?.textContent ?? "");
      if (parsed.cardIndex === -1 && parsed.field === "twinName") {
        twinName = value;
        return;
      }
      if (Number.isNaN(parsed.cardIndex) || parsed.cardIndex < 0) return;
      while (cards.length <= parsed.cardIndex) cards.push({ title: "", body: "", tags: [] });
      if (parsed.field === "tags") cards[parsed.cardIndex].tags = parsePathTags(value);
      else cards[parsed.cardIndex][parsed.field] = value;
    });
    return {
      key,
      payload: {
        ...existing,
        cards,
        twinName: twinDisplayName(twinName) || twinName,
        twinTags: profileTagsFromCards(cards),
      },
    };
  }

  function savePathProfileEdits(doc, path) {
    const collected = collectPathProfilePayload(doc, path);
    if (!collected) return null;
    savePathProfile(collected.key, collected.payload);
    persistUserProgress(currentUserEmail());
    return collected;
  }

  function syncPathProfileEditsToServer(path, payload) {
    const key = normalizePathKey(path);
    const token = authUserToken();
    if (!token || !key || !payload) return Promise.resolve(null);
    return postJSON("/api/user/onboarding-complete", {
      user_token: token,
      lang: lang(),
      intent: key,
      questionnaire: read(STORAGE.questionnaire, {}),
      persona: read(STORAGE.persona, {}),
      cards: payload.cards,
      twinName: payload.twinName,
      twinTags: payload.twinTags,
      all_path_profiles: buildAllPathProfilesPayload(),
    });
  }

  const PATH_CARD_LABELS = [
    () => copy("In one line", "一句话认识 TA", "一句話認識 TA"),
    () => copy("With people", "和人相处", "和人相處"),
    () => copy("Looking for", "想找的人", "想找的人"),
  ];
  const OPENER_RE = /[，。；;\s]*(?:开口可以问|可以这样开口|开场可以聊|开场可以问|可以问问\s*TA|可以问\s*TA|可以从这里聊起)[：:]\s*(.+)$/;

  function pathCardLabel(card, index) {
    const label = normalize(card?.label);
    return label && !/^(画像卡|畫像卡|signal)\s*\d/i.test(label) ? label : (PATH_CARD_LABELS[index] || PATH_CARD_LABELS[0])();
  }

  function stripQuotes(text) {
    return normalize(text).replace(/^[「“"']+|[」”"']+$/g, "").trim();
  }

  function pathCardOpener(card) {
    if (normalize(card?.opener)) return stripQuotes(card.opener);
    const m = String(card?.body || "").match(OPENER_RE);
    return m ? stripQuotes(m[1]) : "";
  }

  function pathCardBody(card) {
    const body = normalize(String(card?.body || "").replace(OPENER_RE, normalize(card?.opener) ? "$&" : "")).replace(/[，；;：:]$/, "");
    return body && !/[。！？.!?」…]$/.test(body) ? `${body}。` : body;
  }

  function pathCardTags(cards) {
    const seen = new Set();
    const out = [];
    [cards[0], cards[2], cards[1]].forEach((card) => (card?.tags || []).forEach((tag) => {
      const t = normalize(tag).replace(/^#/, "");
      if (t && !seen.has(t)) { seen.add(t); out.push(t); }
    }));
    return out.slice(0, 6);
  }

  function pathOneCardMarkup(cards, key, data) {
    const [lead, ...rest] = cards;
    const opener = pathCardOpener(cards[2] || {});
    const side = rest.map((card, i) => `<section>
        <small>${escapeHtml(pathCardLabel(card, i + 1))}</small>
        <h5>${escapeHtml(card.title || "")}</h5>
        <p>${escapeHtml(pathCardBody(card))}</p>
      </section>`).join("");
    const tags = pathCardTags(cards);
    return `<div class="dpx">
      ${lead ? `<div class="dpx-lead"><h4>${escapeHtml(lead.title || "")}</h4><p>${escapeHtml(pathCardBody(lead))}</p></div>` : ""}
      ${side ? `<div class="dpx-two">${side}</div>` : ""}
      ${opener ? `<div class="dpx-opener"><div><small>${copy("Say hi like this", "可以这样开口", "可以這樣開口")}</small><p>「${escapeHtml(opener)}」</p></div><button type="button" data-dpx-copy="${escapeHtml(opener)}" data-darlink-local-control="true">${copy("Copy", "复制", "複製")}</button></div>` : ""}
      ${tags.length ? `<div class="dpx-tags">${tags.map((t) => `<em>${escapeHtml(t)}</em>`).join("")}</div>` : ""}
      ${data.fromZhihu ? `<div class="dpx-foot"><span><i>知</i>${copy("Drafted from your Zhihu", "根据你的知乎生成", "根據你的知乎生成")}</span><button type="button" data-darlink-path-refine="${key}" data-darlink-local-control="true">${copy("Not quite you? Answer a few questions →", "不够准？回答几个问题完善 →", "不夠準？回答幾個問題完善 →")}</button></div>` : ""}
    </div>`;
  }

  function pathOneCardCss() {
    return `
      body .dpx{margin-top:16px}
      body .dpx-lead h4{font-size:22px;line-height:1.4;font-weight:700;color:#121212;margin:0}
      body .dpx-lead p{margin:10px 0 0;font-size:15px;line-height:1.75;color:#2b2f36}
      body .dpx-two{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:18px}
      body .dpx-two section{background:#f6f7f9;border-radius:10px;padding:14px 16px}
      body .dpx-two small{display:block;font-size:12px;color:#8590a6;letter-spacing:.04em}
      body .dpx-two h5{margin:6px 0 0;font-size:15px;line-height:1.45;font-weight:600;color:#121212}
      body .dpx-two p{margin:6px 0 0;font-size:13.5px;line-height:1.7;color:#535861}
      body .dpx-opener{display:flex;align-items:center;gap:12px;margin-top:14px;border-left:3px solid #1772f6;background:rgba(23,114,246,.07);border-radius:0 10px 10px 0;padding:12px 14px}
      body .dpx-opener div{flex:1;min-width:0}
      body .dpx-opener small{font-size:12px;color:#1772f6;font-weight:600}
      body .dpx-opener p{margin:4px 0 0;font-size:14.5px;line-height:1.6;color:#121212}
      body .dpx-opener button{flex:none;border:0;background:#fff;color:#1772f6;font-size:13px;border-radius:999px;padding:6px 12px;cursor:pointer;box-shadow:none}
      body .dpx-tags{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
      body .dpx-tags em{font-style:normal;font-size:13px;color:#1772f6;background:rgba(23,114,246,.08);border-radius:999px;padding:4px 11px}
      body .dpx-foot{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;margin-top:18px;padding-top:12px;border-top:1px solid rgba(18,18,18,.08);font-size:13px;color:#8590a6}
      body .dpx-foot span{display:inline-flex;align-items:center;gap:6px}
      body .dpx-foot i{font-style:normal;font-weight:800;color:#fff;background:#1772f6;border-radius:4px;font-size:11px;padding:1px 4px}
      body .dpx-foot button{border:0;background:none;padding:0;color:#1772f6;font-size:13px;font-weight:600;cursor:pointer;box-shadow:none}
      @media(max-width:640px){body .dpx-two{grid-template-columns:1fr}body .dpx-lead h4{font-size:19px}}
    `;
  }

  function pathProfileCardsMarkup(cards = [], pathKey = "", editing = false) {
    if (!cards.length) return "";
    return `<div class="darlink-profile-page-rail">${cards.map((card, index) => {
      if (editing && pathKey) {
        const tagsText = (card.tags || []).slice(0, 4).join("、");
        return `<article class="darlink-profile-card darlink-profile-page-card is-path-editable">
          <span>${escapeHtml(pathCardLabel(card, index))}</span>
          ${pathProfileEditableFieldMarkup(pathKey, index, "title", card.title || copy("Profile signal", "画像信号", "畫像信號"), { displayTag: "h4", className: "darlink-path-signal-title" })}
          ${pathProfileEditableFieldMarkup(pathKey, index, "body", card.body || "", { displayTag: "p", className: "darlink-path-signal-body", multiline: true })}
          ${pathProfileEditableFieldMarkup(pathKey, index, "tags", tagsText, { displayTag: "div", className: "darlink-path-signal-tags" })}
        </article>`;
      }
      return `<article class="darlink-profile-card darlink-profile-page-card">
        <span>${copy(`Signal ${index + 1}`, `画像卡 ${index + 1}`, `畫像卡 ${index + 1}`)}</span>
        <h4>${escapeHtml(card.title || copy("Profile signal", "画像信号", "畫像信號"))}</h4>
        <p>${escapeHtml(card.body || "")}</p>
        <div class="darlink-profile-signal-tags">${(card.tags || []).slice(0, 4).map((tag) => `<em>${escapeHtml(tag)}</em>`).join("")}</div>
      </article>`;
    }).join("")}</div>`;
  }

  function pathProfileCardMarkup(entry, inlineEditPath = "") {
    const { key, data, filled } = entry;
    const title = pathLabel(key, "title");
    const desc = pathLabel(key, "desc");
    const icon = pathLabel(key, "icon");
    if (!filled) {
      return `<article class="darlink-path-profile-card is-locked" data-path="${key}">
        <div class="darlink-path-profile-head">
          <span class="material-symbols-outlined" data-icon="${icon}">${icon}</span>
          <div class="darlink-path-profile-copy">
            <h3>${title}</h3>
            <p>${pathLabel(key, "lockedHint")}</p>
          </div>
          <span class="darlink-path-lock" aria-hidden="true">${materialIconSvg("lock")}</span>
        </div>
        <button type="button" class="darlink-path-start-btn" data-darlink-path-start="${key}" data-darlink-local-control="true">${copy("Start this profile", "开始填写该画像", "開始填寫該畫像")}</button>
      </article>`;
    }
    const cards = Array.isArray(data.cards) ? data.cards : [];
    const twinName = twinDisplayName(data.twinName || data.nickname || "");
    const editing = inlineEditPath === key;
    const subtitle = editing
      ? `<div class="darlink-path-profile-subtitle">${pathProfileEditableFieldMarkup(key, -1, "twinName", twinName, { displayTag: "span", className: "darlink-path-twin-name" })}<span class="darlink-path-desc-sep"> · ${desc}</span></div>`
      : `<p>${escapeHtml(twinName)} · ${desc}</p>`;
    return `<article class="darlink-path-profile-card is-filled${editing ? " is-path-editing" : ""}" data-path="${key}">
      <div class="darlink-path-profile-head">
        <span class="material-symbols-outlined" data-icon="${icon}">${icon}</span>
        <div class="darlink-path-profile-copy">
          <h3>${title}</h3>
          ${subtitle}
        </div>
        <button type="button" class="darlink-path-edit-btn${editing ? " is-active" : ""}" data-darlink-path-edit="${key}" data-darlink-local-control="true">${editing ? copy("Done", "完成", "完成") : copy("Edit", "编辑", "編輯")}</button>
      </div>
      ${editing ? pathProfileCardsMarkup(cards, key, editing) : pathOneCardMarkup(cards, key, data)}
    </article>`;
  }

  function pathProfilesStackMarkup() {
    const inlineEditPath = normalizePathKey(read(STORAGE.pathInlineEdit, ""));
    const entries = pathProfilesSorted();
    return `<section class="md:col-span-12 darlink-path-profiles-stack glass-card rounded-xl p-8">
      <div class="darlink-distilled-head">
        <div class="darlink-distilled-title">
          <span class="material-symbols-outlined text-primary" data-icon="auto_awesome">auto_awesome</span>
          <h3 class="font-headline-md text-headline-md text-on-surface">${copy("Study Partner · Social Companion · Romance Partner", "学习伙伴 · 社交搭子 · 恋爱对象", "學習夥伴 · 社交搭子 · 戀愛對象")}</h3>
        </div>
        <p class="font-body-md text-body-md text-on-surface-variant">${copy("Each path has its own distilled profile. Filled sections rise to the top; locked ones stay below.", "三条路径各自独立填写画像。已填写的板块排在上面，未填写的会锁定在下面。", "三條路徑各自獨立填寫畫像。已填寫的板塊排在上面，未填寫的會鎖定在下面。")}</p>
      </div>
      <div class="darlink-path-profile-list">${entries.map((entry) => pathProfileCardMarkup(entry, inlineEditPath)).join("")}</div>
    </section>`;
  }

  function normalizeProfileBentoLayout(bento) {
    if (!bento) return;
    const stack = bento.querySelector(".darlink-path-profiles-stack");
    const friends = bento.querySelector(".darlink-profile-friends-card");
    const campus = bento.querySelector(".darlink-profile-campus-card") || Array.from(bento.children).find((child) => /Campus Identity|校园身份|校園身份/i.test(child.textContent || ""));
    if (campus && !campus.classList.contains("darlink-profile-campus-card")) campus.classList.add("darlink-profile-campus-card");
    if (stack) {
      stack.className = "md:col-span-12 darlink-path-profiles-stack glass-card rounded-xl p-8";
      bento.prepend(stack);
    }
    if (campus) {
      campus.className = "md:col-span-12 lg:col-span-8 glass-card rounded-xl p-8 relative overflow-hidden group hover:shadow-xl transition-all duration-500 darlink-profile-campus-card";
      if (stack) stack.after(campus);
    }
    if (friends) {
      friends.className = "md:col-span-12 lg:col-span-4 glass-card rounded-xl p-8 flex flex-col darlink-profile-friends-card hover:shadow-xl transition-all duration-500";
      if (campus) campus.after(friends);
      else if (stack) stack.after(friends);
    }
  }

  function injectPathProfileSections(doc) {
    const bento = doc.querySelector("main section.grid");
    if (!bento) return;
    Array.from(bento.querySelectorAll(".glass-card, [class*='col-span']")).forEach((card) => {
      if (card.classList.contains("darlink-path-profiles-stack") || card.classList.contains("darlink-profile-friends-card") || card.classList.contains("darlink-profile-campus-card")) return;
      const text = card.textContent || "";
      if (/AI Twin Settings|分身设置|分身設定|Digital Aura|数字光谱|數字光譜|Sync Frequency|同步频率/i.test(text)) card.remove();
    });
    bento.querySelector(".darlink-distilled-profile")?.remove();
    let stack = bento.querySelector(".darlink-path-profiles-stack");
    const markup = pathProfilesStackMarkup();
    if (stack) stack.outerHTML = markup;
    else {
      const wrap = doc.createElement("div");
      wrap.innerHTML = markup;
      bento.prepend(wrap.firstElementChild);
    }
    normalizeProfileBentoLayout(bento);
  }

  function navigateFromFrame(doc, api, page, options = {}) {
    if (!page) return false;
    if (api?.navigate) {
      api.navigate(page, options);
      return true;
    }
    const win = doc?.defaultView;
    if (win?.parent && win.parent !== win) {
      win.parent.postMessage({ type: "darlink:navigate", page }, "*");
      return true;
    }
    if (win?.location) {
      win.location.hash = `#${page}`;
      return true;
    }
    return false;
  }

  function profileNavigate(page, doc = null, api = null) {
    navigateFromFrame(doc, api, page);
  }

  function bindProfilePathActions(doc, api) {
    if (!doc.body || doc.body.dataset.darlinkPathActionsBound === "true") return;
    doc.body.dataset.darlinkPathActionsBound = "true";
    doc.addEventListener("click", (event) => {
      const copyBtn = event.target.closest("[data-dpx-copy]");
      if (copyBtn) {
        event.preventDefault();
        const text = copyBtn.getAttribute("data-dpx-copy") || "";
        (navigator.clipboard?.writeText(text) || Promise.reject()).catch(() => {}).finally(() => {
          copyBtn.textContent = copy("Copied", "已复制", "已複製");
          window.setTimeout(() => { copyBtn.textContent = copy("Copy", "复制", "複製"); }, 1500);
        });
        return;
      }
      const refine = event.target.closest("[data-darlink-path-refine]");
      if (refine) {
        event.preventDefault();
        event.stopPropagation();
        const path = normalizePathKey(refine.getAttribute("data-darlink-path-refine"));
        if (!path) return;
        write(STORAGE.zhihuRefine, path);
        write(STORAGE.intent, path);
        navigateFromFrame(doc, api, api?.page?.onboard2 || "onboarding_xiaoda_interactive_ai_guidance_step_2_progress_updated", { replace: false });
        return;
      }
      const button = event.target.closest("[data-darlink-path-start]");
      if (!button) return;
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      readPathProfiles();
      const path = normalizePathKey(button.getAttribute("data-darlink-path-start"));
      if (!path || pathProfileFilled(path)) return;
      prepareProfilePathStep3State(path);
      const onboard3Page = api?.page?.onboard3 || "onboarding_xiaoda_guidance_step_3_intent_selection";
      navigateFromFrame(doc, api, onboard3Page, { replace: false });
    }, true);
  }

  function bindProfileEditActions(doc) {
    if (!doc.body || doc.body.dataset.darlinkProfileEditBound === "true") return;
    doc.body.dataset.darlinkProfileEditBound = "true";

    doc.addEventListener("click", async (event) => {
      const pathBtn = event.target.closest("[data-darlink-path-edit]");
      if (pathBtn) {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
        if (pathBtn.disabled) return;
        const path = pathBtn.getAttribute("data-darlink-path-edit");
        if (!path) return;
        const inlineEditPath = normalizePathKey(read(STORAGE.pathInlineEdit, ""));
        const isEditingThis = inlineEditPath === normalizePathKey(path);
        await finishOpenProfileFieldEdit(doc, true);
        await finishOpenPathProfileFieldEdit(doc, true);
        if (isEditingThis) {
          const savingLabel = copy("Saving...", "保存中...", "保存中...");
          const doneLabel = copy("Done", "完成", "完成");
          pathBtn.disabled = true;
          pathBtn.textContent = savingLabel;
          const collected = savePathProfileEdits(doc, path);
          localStorage.removeItem(STORAGE.pathInlineEdit);
          injectPathProfileSections(doc);
          if (collected) void syncPathProfileEditsToServer(path, collected.payload);
        } else {
          write(STORAGE.pathInlineEdit, normalizePathKey(path));
          injectPathProfileSections(doc);
        }
        return;
      }

      const pathPenBtn = event.target.closest("[data-darlink-path-field-edit]");
      if (pathPenBtn) {
        event.preventDefault();
        event.stopPropagation();
        const wrap = pathPenBtn.closest("[data-darlink-path-field-wrap]");
        if (!wrap) return;
        await finishOpenProfileFieldEdit(doc, true);
        await finishOpenPathProfileFieldEdit(doc, true);
        startPathProfileFieldEdit(doc, wrap);
        return;
      }

      const penBtn = event.target.closest("[data-darlink-profile-field-edit]");
      if (penBtn) {
        event.preventDefault();
        event.stopPropagation();
        const wrap = penBtn.closest("[data-darlink-profile-field-wrap]");
        if (!wrap) return;
        await finishOpenProfileFieldEdit(doc, true);
        startProfileFieldEdit(doc, wrap);
        return;
      }

      const open = doc.querySelector(".darlink-profile-field.is-editing");
      if (open && !event.target.closest(".darlink-profile-field.is-editing")) {
        await finishOpenProfileFieldEdit(doc, true);
      }
      const openPath = doc.querySelector(".darlink-path-profile-field.is-editing");
      if (openPath && !event.target.closest(".darlink-path-profile-field.is-editing")) {
        await finishOpenPathProfileFieldEdit(doc, true);
      }
    });

    doc.addEventListener("keydown", async (event) => {
      const openPath = doc.querySelector(".darlink-path-profile-field.is-editing");
      if (openPath) {
        if (event.key === "Enter" && event.target.matches("[data-darlink-path-field]") && event.target.tagName !== "TEXTAREA") {
          event.preventDefault();
          await finishOpenPathProfileFieldEdit(doc, true);
          return;
        }
        if (event.key === "Escape") {
          event.preventDefault();
          await finishOpenPathProfileFieldEdit(doc, false);
          return;
        }
      }
      const open = doc.querySelector(".darlink-profile-field.is-editing");
      if (!open) return;
      if (event.key === "Enter" && event.target.matches("[data-darlink-profile-field]")) {
        event.preventDefault();
        await finishOpenProfileFieldEdit(doc, true);
      }
      if (event.key === "Escape") {
        event.preventDefault();
        await finishOpenProfileFieldEdit(doc, false);
      }
    });

    doc.addEventListener("focusout", (event) => {
      const pathInput = event.target.closest("[data-darlink-path-field]");
      if (pathInput) {
        const pathWrap = pathInput.closest(".darlink-path-profile-field.is-editing");
        if (pathWrap) {
          window.setTimeout(async () => {
            if (doc.querySelector(".darlink-path-profile-field.is-editing") !== pathWrap) return;
            if (pathWrap.contains(doc.activeElement)) return;
            await finishOpenPathProfileFieldEdit(doc, true);
          }, 0);
          return;
        }
      }
      const input = event.target.closest("[data-darlink-profile-field]");
      if (!input) return;
      const wrap = input.closest(".darlink-profile-field.is-editing");
      if (!wrap) return;
      window.setTimeout(async () => {
        if (doc.querySelector(".darlink-profile-field.is-editing") !== wrap) return;
        if (wrap.contains(doc.activeElement)) return;
        await finishOpenProfileFieldEdit(doc, true);
      }, 0);
    });
  }

  function applyUserProfileToPage(doc, api) {
    const view = readUserProfileView();
    doc.querySelector("aside")?.remove();
    const shell = doc.querySelector("body > div.flex");
    if (shell) shell.classList.remove("h-screen", "overflow-hidden");
    const main = doc.querySelector("main");
    if (main) {
      main.classList.remove("md:ml-72");
      main.style.marginLeft = "0";
      main.style.width = "100%";
    }
    doc.querySelector("main > header")?.remove();

    const heroCard = doc.querySelector("main section .glass-card-high");
    if (heroCard) heroCard.classList.add("darlink-profile-hero-card");

    const heroActions = doc.querySelector("main section .flex.flex-col.space-y-3, main section .glass-card-high .flex.flex-col");
    if (heroActions) {
      heroActions.className = "flex flex-col space-y-3 darlink-profile-hero-actions";
      heroActions.innerHTML = `
        <button type="button" class="px-8 py-3 bg-primary text-white font-label-lg text-label-lg rounded-xl shadow-lg shadow-primary/20" data-action="redistill" data-darlink-local-control="true">${copy("Update my twin", "让分身更像我", "讓分身更像我")}</button>
        <button type="button" class="darlink-logout-btn px-8 py-3 font-label-lg text-label-lg rounded-xl" data-action="logout" data-darlink-local-control="true">${copy("Log out", "退出登录", "退出登入")}</button>
      `;
    }
    heroActions?.querySelector("[data-action='redistill']")?.addEventListener("click", async (event) => {
      const btn = event.currentTarget;
      const token = authUserToken();
      if (!token || btn.disabled) return;
      btn.disabled = true;
      const label = btn.textContent;
      btn.textContent = copy("Updating…", "正在更新…", "正在更新…");
      const res = await postJSON("/api/distill/run", { user_token: token });
      btn.textContent = res && res.ok
        ? copy("Updated from what you said", "已根据你最近说的话更新", "已根據你最近說的話更新")
        : copy("Chat a bit more first", "再多聊几句再来更新", "再多聊幾句再來更新");
      window.setTimeout(() => { btn.textContent = label; btn.disabled = false; }, 2600);
    });

    const infoBlock = doc.querySelector("main section .flex-1.text-center, main section .flex-1");
    if (infoBlock) {
      infoBlock.classList.add("darlink-profile-info-block");
      infoBlock.innerHTML = `
        <div class="mb-4 darlink-profile-name-row">
          ${profileEditableFieldMarkup("nickname", view.nickname || view.displayName, { variant: "hero", className: "font-display-lg text-display-lg text-on-surface tracking-tight" })}
        </div>
        <div class="darlink-profile-school-row">
          ${profileEditableFieldMarkup("school", view.school, { variant: "school", className: "font-headline-md text-headline-md text-primary/80" })}
        </div>
        <div class="flex flex-wrap justify-center md:justify-start gap-3 mt-4 darlink-profile-tag-row">
          ${profileEditableFieldMarkup("majorDirection", view.major, { variant: "tag", className: "px-4 py-1.5 glass-card rounded-full font-label-lg text-label-lg text-primary" })}
          ${profileEditableFieldMarkup("grade", view.grade, { variant: "tag", className: "px-4 py-1.5 glass-card rounded-full font-label-lg text-label-lg text-secondary" })}
        </div>
      `;
    }

    const campusCard = doc.querySelector(".darlink-profile-campus-card");
    if (campusCard) {
      campusCard.querySelectorAll(".font-body-md, .text-body-md").forEach((node) => {
        const label = node.parentElement?.querySelector(".font-label-sm, .text-label-sm")?.textContent || "";
        if (/email|邮箱|郵箱/i.test(label)) {
          const wrap = doc.createElement("div");
          wrap.innerHTML = profileReadOnlyFieldMarkup("email", view.email, { variant: "campus", className: "font-body-md text-body-md text-on-surface font-medium" });
          node.replaceWith(wrap.firstElementChild);
        }
        if (/major|专业|專業/i.test(label)) {
          const wrap = doc.createElement("div");
          wrap.innerHTML = profileEditableFieldMarkup("majorDirection", view.major, { variant: "campus", className: "font-body-md text-body-md text-on-surface font-medium" });
          node.replaceWith(wrap.firstElementChild);
        }
      });
    }

    const avatarImg = doc.querySelector("main section .avatar-glow img, main section .w-48 img, main section .w-56 img");
    if (avatarImg) {
      const uploadedSrc = userUploadedAvatarSrc();
      const initials = (view.nickname || view.displayName || "DL").replace(/[^\p{L}\p{N}]/gu, "").slice(0, 2).toUpperCase() || "DL";
      avatarImg.src = uploadedSrc || avatarDataUri(initials);
      avatarImg.alt = `${view.displayName} Avatar`;
    }

    bindProfileAvatarUpload(doc);
    injectPathProfileSections(doc);
    bindProfileEditActions(doc);
    bindProfilePathActions(doc, api);
  }

  async function loadProfileFriends(doc) {
    const statsCard = doc.querySelector(".darlink-profile-friends-card") || Array.from(doc.querySelectorAll("main .glass-card")).find((card) => /Resonance Stats|共振数据|共振數據|契合度|Compatibility|我的好友|My friends/i.test(card.textContent || ""));
    if (!statsCard) return;
    statsCard.className = "md:col-span-12 lg:col-span-4 glass-card rounded-xl p-8 flex flex-col darlink-profile-friends-card hover:shadow-xl transition-all duration-500";
    const token = authUserToken();
    const renderFriends = (friends) => {
      if (!friends.length) {
        return `<p class="darlink-friend-empty">${copy("No friends yet. Send requests from the plaza.", "还没有好友，去广场聊天后发送申请吧。", "還沒有好友，去廣場聊天後發送申請吧。")}</p>`;
      }
      return friends.slice(0, 6).map((friend) => {
        const name = (friend.twinName || friend.nickname) ? twinDisplayName(friend.twinName || friend.nickname) : copy("Classmate", "同学", "同學");
        const school = friend.school || "";
        const colors = friend.colors || ["#1772f6", "#8fc1ff"];
        const initials = (friend.initials || name.slice(0, 2)).toUpperCase();
        return `<article class="darlink-friend-card"><span class="darlink-friend-avatar" style="--from:${colors[0]};--to:${colors[1] || colors[0]}">${escapeHtml(initials)}</span><div class="darlink-friend-meta"><strong>${escapeHtml(name)}</strong><span>${escapeHtml(school)}</span></div></article>`;
      }).join("");
    };
    statsCard.innerHTML = `
      <h3 class="font-headline-md text-headline-md text-on-surface mb-4">${copy("My friends", "我的好友", "我的好友")}</h3>
      <div class="darlink-profile-friend-list" data-list="profile-friends">${copy("Loading friends...", "正在加载好友...", "正在載入好友...")}</div>
    `;
    const list = statsCard.querySelector('[data-list="profile-friends"]');
    if (!token) {
      list.innerHTML = `<p class="darlink-friend-empty">${copy("Login to see your friends.", "登录后查看好友列表。", "登入後查看好友列表。")}</p>`;
      normalizeProfileBentoLayout(doc.querySelector("main section.grid"));
      return;
    }
    const res = await getJSON(`/api/friends/list?user_token=${encodeURIComponent(token)}`);
    const friends = res.ok && Array.isArray(res.friends) ? res.friends : [];
    list.innerHTML = renderFriends(friends);
    normalizeProfileBentoLayout(doc.querySelector("main section.grid"));
  }

  function profilePageCss() {
    return `
      body.darlink-page-profile-full-campus-identity-final{font-family:"Plus Jakarta Sans",system-ui,sans-serif;background:#f6f6f6}
      body.darlink-page-profile-full-campus-identity-final aside{display:none!important}
      body.darlink-page-profile-full-campus-identity-final>div.flex{min-height:100vh}
      body.darlink-page-profile-full-campus-identity-final main{margin-left:0!important;width:100%!important;max-width:none!important;padding-top:88px!important}
      body.darlink-page-profile-full-campus-identity-final .max-w-6xl{max-width:min(1120px, calc(100vw - 40px))!important;width:100%!important;margin:0 auto!important;padding:24px clamp(20px,4vw,40px) 48px!important}
      body.darlink-page-profile-full-campus-identity-final main section.grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:20px;align-items:start}
      body.darlink-page-profile-full-campus-identity-final .glass-card-high{border-radius:28px!important;padding:clamp(24px,4vw,40px)!important}
      body.darlink-page-profile-full-campus-identity-final .font-display-lg,body.darlink-page-profile-full-campus-identity-final .text-display-lg{font-size:clamp(28px,3.4vw,36px)!important;line-height:1.14!important;font-weight:800!important}
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-hero-card{display:flex!important;flex-direction:row!important;align-items:center!important;gap:clamp(24px,4vw,48px)!important;width:100%}
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-hero-card>.flex-1{text-align:left}
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-page-card{padding:16px 18px!important;border-radius:18px!important}
      @media(max-width:700px){
        body.darlink-page-profile-full-campus-identity-final .darlink-profile-hero-card{flex-direction:column!important;align-items:stretch!important;gap:18px!important;padding:22px 18px!important}
        body.darlink-page-profile-full-campus-identity-final .darlink-profile-hero-card>*{width:100%!important;min-width:0!important;max-width:none!important}
        body.darlink-page-profile-full-campus-identity-final .darlink-profile-hero-card>.flex-1{text-align:center}
        body.darlink-page-profile-full-campus-identity-final .darlink-profile-hero-card h1,body.darlink-page-profile-full-campus-identity-final .darlink-profile-hero-card h2{writing-mode:horizontal-tb;word-break:keep-all;font-size:30px!important}
        body.darlink-page-profile-full-campus-identity-final .darlink-profile-hero-card .flex{flex-wrap:wrap;justify-content:center}
        body.darlink-page-profile-full-campus-identity-final .darlink-profile-hero-actions{width:100%!important}
        body.darlink-page-profile-full-campus-identity-final .darlink-profile-hero-actions button{width:100%!important;padding-left:12px!important;padding-right:12px!important}
      }
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-hero-actions{align-items:stretch;min-width:180px}
      body.darlink-page-profile-full-campus-identity-final .darlink-logout-btn{border:1px solid rgba(186,26,26,.18);background:rgba(255,255,255,.82);color:#ba1a1a;font-weight:850;cursor:pointer;transition:background .2s ease,transform .2s ease}
      body.darlink-page-profile-full-campus-identity-final .darlink-logout-btn:hover{background:rgba(255,218,214,.55);transform:translateY(-1px)}
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-field{display:inline-flex;align-items:center;gap:8px;max-width:100%;position:relative}
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-field--hero,body.darlink-page-profile-full-campus-identity-final .darlink-profile-field--school{display:inline-flex}
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-field--tag{display:inline-flex;align-items:center}
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-field--campus{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:44px;padding:8px 10px 8px 14px;border-radius:14px;background:rgba(255,255,255,.42);border:1px solid rgba(23,114,246,.1)}
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-field-value{margin:0}
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-field-input{display:none;border:0;border-bottom:2px solid rgba(23,114,246,.32);background:transparent;outline:none;min-width:0;flex:1;padding:0 0 2px}
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-field.is-editing .darlink-profile-field-value{display:none}
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-field.is-editing .darlink-profile-field-input{display:block}
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-field-pen{border:0;background:transparent;color:rgba(23,81,153,.58);cursor:pointer;padding:4px;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;opacity:.72;transition:opacity .15s ease,color .15s ease,background .15s ease}
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-field-pen .darlink-material-svg{width:16px;height:16px}
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-field:hover .darlink-profile-field-pen,body.darlink-page-profile-full-campus-identity-final .darlink-profile-field.is-editing .darlink-profile-field-pen{opacity:1}
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-field-pen:hover{color:#175199;background:rgba(23,114,246,.08)}
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-field--tag .darlink-profile-field-pen{margin-left:2px}
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-field.is-empty:not(.is-editing) .darlink-profile-field-value{color:#8590a6 !important;font-weight:500}
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-field--tag.is-empty:not(.is-editing) .darlink-profile-field-value{border:1px dashed rgba(133,144,166,.55);background:transparent !important;box-shadow:none !important}
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-field--tag.is-editing{background:rgba(255,255,255,.5);border-radius:999px;padding-right:8px}
      body.darlink-page-profile-full-campus-identity-final .darlink-path-profiles-stack{padding:24px!important;border-radius:28px!important;grid-column:1/-1}
      body.darlink-page-profile-full-campus-identity-final .darlink-path-profile-list{display:flex;flex-direction:column;gap:16px}
      body.darlink-page-profile-full-campus-identity-final .darlink-path-profile-card{border-radius:22px;border:1px solid rgba(23,114,246,.12);background:rgba(255,255,255,.62);padding:18px 18px 16px}
      body.darlink-page-profile-full-campus-identity-final .darlink-path-profile-card.is-filled{box-shadow:0 16px 40px rgba(23,114,246,.08)}
      body.darlink-page-profile-full-campus-identity-final .darlink-path-profile-card.is-locked{opacity:.88;background:rgba(255,255,255,.42)}
      body.darlink-page-profile-full-campus-identity-final .darlink-path-profile-head{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:14px;align-items:start;margin-bottom:14px}
      body.darlink-page-profile-full-campus-identity-final .darlink-path-profile-copy{min-width:0}
      body.darlink-page-profile-full-campus-identity-final .darlink-path-edit-btn{position:relative;z-index:6;pointer-events:auto;flex-shrink:0;align-self:start}
      body.darlink-page-profile-full-campus-identity-final .darlink-path-edit-btn:disabled{opacity:.72;cursor:wait}
      body.darlink-page-profile-full-campus-identity-final .darlink-path-profile-head .material-symbols-outlined{width:42px;height:42px;border-radius:14px;display:grid;place-items:center;background:linear-gradient(135deg,#e5efff,#dff4ff);color:#175199}
      body.darlink-page-profile-full-campus-identity-final .darlink-path-profile-copy h3{margin:0 0 4px;font-size:18px!important;font-weight:800!important;color:#121212}
      body.darlink-page-profile-full-campus-identity-final .darlink-path-profile-copy p{margin:0;color:#444444;font-size:13px!important;line-height:1.58}
      body.darlink-page-profile-full-campus-identity-final .darlink-path-lock{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;background:rgba(255,255,255,.72);color:#056de8}
      body.darlink-page-profile-full-campus-identity-final .darlink-path-start-btn,.darlink-page-profile-full-campus-identity-final .darlink-path-edit-btn{border:0;border-radius:999px;padding:10px 16px;font-weight:850;cursor:pointer;font-size:13px}
      body.darlink-page-profile-full-campus-identity-final .darlink-path-start-btn{width:100%;background:linear-gradient(135deg,#1772f6,#0084ff);color:white}
      body.darlink-page-profile-full-campus-identity-final .darlink-path-edit-btn{background:rgba(255,255,255,.78);color:#175199;border:1px solid rgba(23,114,246,.18)!important}
      body.darlink-page-profile-full-campus-identity-final .darlink-path-edit-btn.is-active{background:linear-gradient(135deg,#1772f6,#0084ff);color:white;border-color:transparent!important}
      body.darlink-page-profile-full-campus-identity-final .darlink-path-profile-card.is-path-editing{border-color:rgba(23,114,246,.28);box-shadow:0 0 0 2px rgba(23,114,246,.12)}
      body.darlink-page-profile-full-campus-identity-final .darlink-path-profile-field{display:flex;align-items:flex-start;gap:8px;width:100%;margin:6px 0 0}
      body.darlink-page-profile-full-campus-identity-final .darlink-path-profile-field .darlink-profile-field-value{width:100%}
      body.darlink-page-profile-full-campus-identity-final .darlink-path-profile-field .darlink-path-field-input{width:100%}
      body.darlink-page-profile-full-campus-identity-final .darlink-path-profile-field.is-editing .darlink-path-field-input{display:block;min-height:44px;resize:vertical}
      body.darlink-page-profile-full-campus-identity-final .darlink-path-desc-sep{color:#444444;font-size:13px}
      body.darlink-page-profile-full-campus-identity-final .darlink-path-profile-subtitle{display:flex;align-items:center;flex-wrap:wrap;gap:4px;margin:0;color:#444444;font-size:13px;line-height:1.58}
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-page-rail{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-campus-card{grid-column:span 8}
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-friends-card{grid-column:span 4}
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-friend-list{display:flex;flex-direction:column;gap:10px}
      body.darlink-page-profile-full-campus-identity-final .darlink-distilled-head{margin-bottom:16px}
      body.darlink-page-profile-full-campus-identity-final .darlink-distilled-title{display:flex;align-items:center;gap:10px;margin-bottom:6px}
      body.darlink-page-profile-full-campus-identity-final .darlink-distilled-title h3{margin:0}
      @media(max-width:1023px){body.darlink-page-profile-full-campus-identity-final main section.grid{grid-template-columns:1fr}body.darlink-page-profile-full-campus-identity-final .darlink-profile-campus-card,body.darlink-page-profile-full-campus-identity-final .darlink-profile-friends-card{grid-column:1/-1}}
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-avatar-wrap{display:flex;flex-direction:column;align-items:center;gap:0}
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-avatar-controls{display:flex;flex-direction:column;align-items:center;gap:8px;margin-top:14px;width:100%}body.darlink-page-profile-full-campus-identity-final .darlink-profile-avatar-upload{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:10px 16px;border-radius:999px;background:rgba(255,255,255,.92);border:1px solid rgba(23,114,246,.16);color:#175199;font-size:13px;font-weight:850;cursor:pointer;box-shadow:0 8px 20px rgba(23,114,246,.08);transition:transform .18s ease,background .18s ease
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-avatar-upload .darlink-material-svg{width:18px;height:18px}
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-avatar-upload:hover{transform:translateY(-1px);background:white}
      body.darlink-page-profile-full-campus-identity-final .darlink-profile-avatar-hint{margin:0;max-width:220px;text-align:center;color:#056de8;font-size:11px;line-height:1.45;font-weight:600
      @media(max-width:767px){body.darlink-page-profile-full-campus-identity-final main{padding-top:84px!important}body.darlink-page-profile-full-campus-identity-final .darlink-profile-hero-card{flex-direction:column!important;align-items:center!important;text-align:center}body.darlink-page-profile-full-campus-identity-final .darlink-profile-hero-card>.flex-1{text-align:center}body.darlink-page-profile-full-campus-identity-final .darlink-profile-hero-actions{width:100%}}
    `;
  }

  function bindProfileLogout(doc, api) {
    if (!doc.body || doc.body.dataset.darlinkLogoutBound === "true") return;
    doc.body.dataset.darlinkLogoutBound = "true";
    doc.addEventListener("click", (event) => {
      const button = event.target.closest("[data-action='logout']");
      if (!button) return;
      event.preventDefault();
      event.stopPropagation();
      logoutUser();
      api.navigate(api.page.login, { replace: true, immediate: true });
    });
  }

  function enhanceProfile(doc, api) {
    injectStyle(doc, communityFriendsCss() + profilePageCss());
    appendStyle(doc, "zhihu-import", zhihuImportCss() + pathOneCardCss());
    removeMobileBottomNavigation(doc);
    doc.querySelector("aside")?.remove();
    const main = doc.querySelector("main");
    if (main) {
      main.classList.remove("md:ml-72");
      main.style.marginLeft = "0";
      main.style.width = "100%";
      main.querySelector("header")?.remove();
    }
    let profileTopbar = doc.querySelector(".darlink-standard-topbar");
    if (!profileTopbar) {
      const wrap = doc.createElement("div");
      wrap.innerHTML = renderHomeTopbar("");
      profileTopbar = wrap.querySelector(".darlink-standard-topbar");
      if (profileTopbar) doc.body.insertBefore(profileTopbar, doc.body.firstChild);
    } else {
      normalizeStandardTopBar(doc, "");
      profileTopbar = doc.querySelector(".darlink-standard-topbar");
    }
    if (profileTopbar) bindLangSwitch(profileTopbar);
    replaceTextSnippets(doc, pageSnippetTranslations("profile"));
    applyUserProfileToPage(doc, api);
    bindProfileLogout(doc, api);
    syncOnboardingProfileFromServer().then(async (synced) => {
      await ensureMultiPathPlazaPublished(synced?.publishedPaths || []);
      applyUserProfileToPage(doc, api);
      bindProfileLogout(doc, api);
      loadProfileFriends(doc);
    });
    loadProfileFriends(doc);
    loadProfileSaved(doc, api);
  }

  // 收藏 moved off the campus tabs: the posts you saved, on your own page
  async function loadProfileSaved(doc, api) {
    const token = authUserToken();
    const bento = doc.querySelector("main section.grid");
    if (!token || !bento) return;
    appendStyle(doc, "profile-saved", `
      .darlink-profile-saved h3{display:flex;align-items:baseline;gap:8px}
      .darlink-profile-saved h3 small{font-size:13px;font-weight:500;color:#8590a6}
      .darlink-saved-list{list-style:none;margin:0;padding:0}
      .darlink-saved-list li+li{border-top:1px solid rgba(18,18,18,.06)}
      .darlink-saved-list button{display:block;width:100%;text-align:left;border:0;background:transparent;padding:12px 4px;cursor:pointer;border-radius:8px}
      .darlink-saved-list button:hover{background:#f6f8fb}
      .darlink-saved-list b{display:block;font-size:15px;line-height:1.45;color:#121212;font-weight:600}
      .darlink-saved-list span{display:block;font-size:13px;color:#8590a6;margin-top:3px}
      .darlink-saved-empty{font-size:14px;color:#8590a6;margin:0}`);
    let card = bento.querySelector(".darlink-profile-saved");
    if (!card) {
      card = doc.createElement("section");
      card.className = "md:col-span-12 glass-card rounded-xl p-8 darlink-profile-saved";
      card.dataset.darlinkLocalControl = "true";
      bento.appendChild(card);
    }
    const res = await getJSON(`/api/community/v2/feed?tab=saved&user_token=${encodeURIComponent(token)}`);
    const posts = res && res.ok ? (res.posts || []) : [];
    const title = (p) => normalize(p.title || (p.extra && p.extra.title) || String(p.body || "").split("\n")[0]).slice(0, 60);
    card.innerHTML = `<h3 class="font-headline-md text-headline-md text-on-surface mb-2">${copy("Saved posts", "我的收藏", "我的收藏")}${posts.length ? `<small>${posts.length}</small>` : ""}</h3>
      ${posts.length
        ? `<ul class="darlink-saved-list">${posts.slice(0, 8).map((p, i) => `<li><button type="button" data-saved="${i}" data-darlink-local-control="true"><b>${escapeHtml(title(p))}</b><span>${escapeHtml((p.author && p.author.name) || "")}${p.like_count ? ` · ${p.like_count} ${copy("likes", "赞", "讚")}` : ""}</span></button></li>`).join("")}</ul>`
        : `<p class="darlink-saved-empty">${copy("Nothing saved yet. Tap Save on a campus post to keep it here.", "还没有收藏。在校园里看到喜欢的帖子，点「收藏」就会出现在这里。", "還沒有收藏。在校園裡看到喜歡的帖子，點「收藏」就會出現在這裡。")}</p>`}`;
    card.querySelector(".darlink-saved-list")?.addEventListener("click", (e) => {
      const b = e.target.closest("[data-saved]");
      if (!b) return;
      write(STORAGE.communityOpenPost, posts[Number(b.dataset.saved)]);
      navigateFromFrame(doc, api, api?.page?.community || "community_campus_pulse_feed", { immediate: true });
    });
  }

  function enhanceXiaodaFreeChat(doc) {
    injectStyle(doc, sharedCss() + xiaodaFreeChatCss());
    doc.title = copy("Darlink - Xiaoda", "Darlink - 小搭", "Darlink - 小搭");
    doc.body.className = "darlink-xiaoda-free-body darlink-page-polished darlink-page-chat-xiaoda-anything-real";
    doc.body.innerHTML = `
      <main class="darlink-xiaoda-free-shell">
        <section class="darlink-xiaoda-free-rail">
          <div>
            <span>${icon("auto_awesome")}</span>
            <h1>${copy("Xiaoda", "小搭", "小搭")}</h1>
            <p>${copy("Ask anything about your digital twin, matches, messages, or campus connection strategy.", "可以问小搭任何关于分身、匹配、消息和校园连接策略的问题。", "可以問小搭任何關於分身、匹配、消息和校園連接策略的問題。")}</p>
          </div>
          <div class="darlink-guide-bubble">${copy("Try: How should I start a warm conversation with my own digital twin?", "试试：我该怎么和自己的分身自然开始聊天？", "試試：我該怎麼和自己的分身自然開始聊天？")}</div>
        </section>
        <section class="darlink-xiaoda-free-chat">
          <header>
            <div>
              <strong>${copy("Xiaoda Anything", "小搭自由聊天", "小搭自由聊天")}</strong>
              <p>${copy("Study, life, people to meet — ask away", "学习、生活、想认识谁，都可以问我", "學習、生活、想認識誰，都可以問我")}</p>
            </div>
            <span>${copy("Online", "在线", "在線")}</span>
          </header>
          <div class="darlink-free-messages" id="darlinkFreeMessages">
            <div class="darlink-free-message ai">${copy("I am here. Tell me what you want help with: your own twin, a match, a first message, or a social situation.", "我在。你可以告诉我想处理什么：自己的分身、某个匹配、第一条消息，或一个社交场景。", "我在。你可以告訴我想處理什麼：自己的分身、某個匹配、第一條消息，或一個社交場景。")}</div>
          </div>
          <form class="darlink-free-input" id="darlinkFreeForm">
            <input id="darlinkFreeInput" autocomplete="off" placeholder="${copy("Ask Xiaoda anything...", "问小搭任何问题...", "問小搭任何問題...")}">
            <button type="submit" data-darlink-local-control="true">${materialIconSvg("send")}</button>
          </form>
        </section>
      </main>
    `;
    const form = doc.querySelector("#darlinkFreeForm");
    const input = doc.querySelector("#darlinkFreeInput");
    const messages = doc.querySelector("#darlinkFreeMessages");
    const memoryKey = `darlink-xiaoda-memory:${(read(STORAGE.auth, null) || {}).email || "guest"}`;
    const memory = (() => { try { return JSON.parse(localStorage.getItem(memoryKey) || "[]"); } catch (_e) { return []; } })();
    const remember = (role, content) => {
      memory.push({ role, content: String(content || "").slice(0, 400) });
      while (memory.length > 20) memory.shift();
      try { localStorage.setItem(memoryKey, JSON.stringify(memory)); } catch (_e) { /* private mode */ }
    };
    const refsChip = (refs) => {
      if (!Array.isArray(refs) || !refs.length) return "";
      return `<details class="darlink-refs"><summary>${copy(`Based on ${refs.length} real discussions`, `参考了 ${refs.length} 条真实讨论`, `參考了 ${refs.length} 條真實討論`)}</summary>
        ${refs.map((r) => `<a href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(r.title)}<span>${r.votes} ${copy("upvotes", "赞同", "贊同")}</span></a>`).join("")}</details>`;
    };
    appendStyle(doc, "xiaoda-refs", `.darlink-refs{margin:-2px 0 6px;max-width:78%;font-size:12px;color:#8e8e93}.darlink-refs summary{cursor:pointer;list-style:none}
      .darlink-refs summary::-webkit-details-marker{display:none}.darlink-refs summary::before{content:"◎ "}
      .darlink-refs a{display:block;margin-top:6px;padding:8px 10px;border-radius:10px;background:#f5f5f7;color:#1d1d1f;text-decoration:none;line-height:1.4}
      .darlink-refs a span{display:block;font-size:11px;color:#8e8e93;margin-top:2px}`);
    // show what we talked about last time, then let Xiaoda open
    memory.slice(-6).forEach((m) => messages.insertAdjacentHTML("beforeend", `<div class="darlink-free-message ${m.role === "user" ? "user" : "ai"}">${escapeHtml(m.content)}</div>`));
    const openerToken = authUserToken();
    if (openerToken) {
      postJSON("/api/companion/opener", { user_token: openerToken, recent: memory.slice(-6), lang: lang() }).then((res) => {
        if (!res || !res.ok || !res.text) return;
        messages.insertAdjacentHTML("beforeend", `<div class="darlink-free-message ai">${escapeHtml(res.text)}</div>`);
        remember("assistant", res.text);
        messages.scrollTop = messages.scrollHeight;
      });
    }
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const value = normalize(input.value);
      if (!value) return;
      input.value = "";
      messages.insertAdjacentHTML("beforeend", `<div class="darlink-free-message user">${escapeHtml(value)}</div><div class="darlink-free-message ai thinking">${copy("Xiaoda is thinking", "小搭正在思考", "小搭正在思考")}<span></span><span></span><span></span></div>`);
      messages.scrollTop = messages.scrollHeight;
      let aiNode = null;
      const recentForModel = memory.slice(-8);
      remember("user", value);
      const res = await chatWithStream("/api/ai/chat/stream", "/api/ai/chat", {
        lang: lang(),
        phase: "free",
        user_token: authUserToken(),
        answer: value,
        current_question: "free chat",
        known_answers: read(STORAGE.questionnaire, {}),
        recent_messages: recentForModel,
      }, {
        onDelta(delta) {
          messages.querySelector(".thinking")?.remove();
          if (!aiNode) {
            messages.insertAdjacentHTML("beforeend", `<div class="darlink-free-message ai"></div>`);
            aiNode = messages.lastElementChild;
          }
          aiNode.textContent = (aiNode.textContent || "") + delta;
          messages.scrollTop = messages.scrollHeight;
        },
      });
      messages.querySelector(".thinking")?.remove();
      if (!aiNode) {
        messages.insertAdjacentHTML("beforeend", `<div class="darlink-free-message ai">${escapeHtml(res.ok && res.reply ? res.reply : aiErrorMessage(res))}</div>`);
      } else if (!res.ok) {
        aiNode.textContent = aiErrorMessage(res);
      } else if (res.reply) {
        aiNode.textContent = finalizeStreamReply(aiNode.textContent, res.reply);
      }
      if (res && res.ok && res.reply) {
        remember("assistant", res.reply);
        const chip = refsChip(res.refs);
        if (chip) messages.insertAdjacentHTML("beforeend", chip);
      }
      messages.scrollTop = messages.scrollHeight;
    });
  }

  function contextualSessionStorageKey(profile) {
    return `darlink-contextual-session:${profile.type || "module"}:${profile.id || "unknown"}`;
  }

  function authUserToken() {
    const auth = read(STORAGE.auth, null);
    return auth?.token || "";
  }

  function enhanceContextualChat(doc) {
    const profile = localizedChatProfile(chatProfileFromContext());
    const bindKey = `darlink-contextual-chat:${profile.type || "module"}:${profile.id || "unknown"}`;
    if (doc.body.dataset.darlinkContextualChatBound === bindKey) return;
    doc.body.dataset.darlinkContextualChatBound = bindKey;
    doc.body.classList.add("darlink-context-chat-booting", "darlink-contextual-chat");
    const chatMessagesEarly = doc.querySelector("#chat-messages");
    if (chatMessagesEarly) chatMessagesEarly.innerHTML = "";
    injectStyle(doc, sharedCss() + contextualChatCss());
    removeMobileBottomNavigation(doc);
    normalizeInteractiveIconButtons(doc);
    doc.title = `Darlink - Chat with ${profile.name}`;
    doc.body.classList.remove("pt-[88px]", "pb-[80px]", "md:pb-0");
    const topbarActive = profile.type === "match" ? "matches" : "discover";
    normalizeStandardTopBar(doc, topbarActive);
    syncTopbarAvatar(doc);

    const header = doc.querySelector("main > div.flex.items-center");
    if (header) header.classList.add("darlink-chat-peer-bar");
    const chatActions = header?.querySelector(".ml-auto");
    if (chatActions) chatActions.remove();
    const title = header?.querySelector("h2");
    const subtitle = header?.querySelector("p");
    if (title) {
      const verified = title.querySelector(".material-symbols-outlined")?.outerHTML || "";
      title.innerHTML = `${profile.name} ${verified}`;
    }
    if (subtitle) {
      subtitle.innerHTML = `<span class="material-symbols-outlined text-sm" data-icon="bolt">bolt</span>${profile.subtitle}`;
    }

    doc.querySelectorAll("img[alt*='Elena']").forEach((image) => {
      image.classList.add("darlink-peer-avatar");
      image.src = profile.avatar;
      image.alt = `${profile.name} Avatar`;
    });

    const suggestion = doc.querySelector(".darlink-suggestion-card p");
    if (suggestion) suggestion.textContent = `"${profile.suggestion}"`;

    if (profile.type === "user_twin" && profile.id) {
      // the plaza cache may not know this person yet: take the real name from their public card
      getJSON(`/api/plaza/card/${encodeURIComponent(profile.id)}`).then((card) => {
        if (!card || !card.ok) return;
        const realName = card.twinName || card.name || card.nickname;
        if (realName) profile.name = realName;
        const where = [card.school, card.majorDirection].filter(Boolean).join(" · ");
        profile.subtitle = where ? escapeHtml(where) : profile.subtitle;
        const photo = isAvatarImageSrc(card.avatar) && !String(card.avatar).startsWith("data:image/svg") ? card.avatar : "";
        profile.avatar = photo || avatarDataUri(displayInitials(profile.name, "TA"), peerColors(profile.id));
        profile.ownerAvatar = profile.avatar;
        refreshPeerAvatars();
        if (title) title.innerHTML = `${escapeHtml(profile.name)} <span class="dcm-twin-pill">${copy("AI twin", "AI 分身", "AI 分身")}</span>`;
        if (subtitle) subtitle.innerHTML = `<span class="material-symbols-outlined text-sm" data-icon="bolt">bolt</span>${profile.subtitle}`;
        const box = doc.querySelector("input[placeholder]");
        if (box) box.placeholder = copy(`Message ${profile.name}...`, `给 ${profile.name} 发消息...`, `給 ${profile.name} 發消息...`);
        doc.title = `Darlink - ${profile.name}`;
      });
    }

    const input = doc.querySelector("input[placeholder='Type a message...']");
    if (input) input.placeholder = copy(`Message ${profile.name}...`, `给 ${profile.name} 发消息...`, `給 ${profile.name} 發消息...`);
    const chatMessages = doc.querySelector("#chat-messages");
    const inputShell = input?.closest(".shrink-0");
    if (inputShell) {
      inputShell.classList.add("darlink-chat-input-shell");
      inputShell.classList.remove("bg-gradient-to-t", "from-[#f6f6f6]", "via-[#f6f6f6]/90", "to-transparent");
    }
    const inputWrap = input?.closest(".glass-input");
    if (inputWrap) {
      inputWrap.querySelectorAll("button").forEach((btn) => {
        const iconName = btn.querySelector("[data-icon]")?.getAttribute("data-icon") || "";
        if (iconName === "auto_awesome" || iconName === "add_circle") btn.remove();
      });
    }
    const buttons = inputWrap ? Array.from(inputWrap.querySelectorAll("button")) : [];
    const sendButton = buttons[buttons.length - 1] || null;
    let sending = false;
    let sessionId = "";
    const userToken = authUserToken();

    let friendBtn = null;
    let friendPollTimer = null;
    const showFriendToast = (text) => {
      doc.getElementById("darlink-friend-toast")?.remove();
      const toast = doc.createElement("div");
      toast.id = "darlink-friend-toast";
      toast.className = "darlink-friend-toast";
      toast.textContent = text;
      doc.body.appendChild(toast);
      window.setTimeout(() => toast.remove(), 2400);
    };
    const friendLabels = {
      idle: copy("Add friend", "申请加好友", "申請加好友"),
      pending: copy("Request sent", "已申请", "已申請"),
      accepted: copy("Already friends", "已是好友", "已是好友"),
    };
    const setFriendBtnState = (state) => {
      if (!friendBtn) return;
      const effective = state === "none" ? "idle" : state;
      if (effective === "incoming_pending") {
        friendBtn.dataset.state = "pending";
        friendBtn.textContent = friendLabels.pending;
        friendBtn.disabled = true;
        friendBtn.classList.add("is-secondary");
        return;
      }
      friendBtn.dataset.state = effective;
      friendBtn.textContent = friendLabels[effective] || friendLabels.idle;
      friendBtn.disabled = effective !== "idle";
      friendBtn.classList.toggle("is-secondary", effective !== "idle");
    };
    const loadFriendStatus = async () => {
      if (!userToken || !profile.id || profile.type !== "user_twin") return;
      const res = await getJSON(`/api/friends/status?user_token=${encodeURIComponent(userToken)}&target_profile_id=${encodeURIComponent(profile.id)}`);
      if (res.ok && res.status && res.status !== "self") setFriendBtnState(res.status);
    };
    const setupFriendButton = async () => {
      if (profile.type !== "user_twin" || !header || !userToken) return;
      const profRes = await getJSON(`/api/user/onboarding-profile?user_token=${encodeURIComponent(userToken)}`);
      const myProfileId = profRes.ok ? (profRes.plaza_profile_id || "") : "";
      if (profile.id && myProfileId && profile.id === myProfileId) return;
      const actions = doc.createElement("div");
      actions.className = "ml-auto darlink-chat-header-actions";
      friendBtn = doc.createElement("button");
      friendBtn.type = "button";
      friendBtn.className = "darlink-friend-request-btn";
      friendBtn.dataset.darlinkLocalControl = "true";
      setFriendBtnState("idle");
      const zhihuBtn = doc.createElement("button");
      zhihuBtn.type = "button";
      zhihuBtn.className = "darlink-friend-request-btn is-secondary dza-open";
      zhihuBtn.dataset.darlinkLocalControl = "true";
      zhihuBtn.textContent = copy("Turn into a Zhihu answer", "带回知乎", "帶回知乎");
      zhihuBtn.title = copy("Draft a Zhihu answer from this chat", "把这次聊天整理成一篇知乎回答草稿", "把這次聊天整理成一篇知乎回答草稿");
      zhihuBtn.addEventListener("click", () => openZhihuAnswerDraft(doc, () => sessionId));
      actions.appendChild(zhihuBtn);
      actions.appendChild(friendBtn);
      header.appendChild(actions);
      await loadFriendStatus();
      friendPollTimer = window.setInterval(() => {
        if (friendBtn?.dataset.state === "pending") loadFriendStatus();
      }, 4000);
      friendBtn.addEventListener("click", async () => {
        if (!friendBtn || friendBtn.disabled) return;
        friendBtn.disabled = true;
        const res = await postJSON("/api/friends/request", {
          user_token: userToken,
          target_profile_id: profile.id,
          message: copy("Chatted with your twin — would love to meet you.", "和你的分身聊过天，想认识真人的你～", "和你的分身聊過天，想認識真人的你～"),
        });
        if (res.ok) {
          setFriendBtnState("pending");
          showFriendToast(copy("Request sent.", "申请已发送。", "申請已發送。"));
        } else if (res.reason === "already_pending") {
          setFriendBtnState("pending");
        } else if (res.reason === "already_friends") {
          setFriendBtnState("accepted");
        } else {
          setFriendBtnState("idle");
        }
      });
    };
    setupFriendButton();

    const renderSeedConversation = () => {
      if (!chatMessages) return;
      chatMessages.innerHTML = "";
      if (profile.type === "user_twin") {
        // the twin opens the chat itself, from common ground or something it cares about
        const host = appendMessage("assistant", copy(`${profile.name} is typing`, `${profile.name} 正在输入`, `${profile.name} 正在輸入`), true);
        postJSON("/api/twin/opener", { user_token: authUserToken() || "", profile_id: profile.id || "", lang: lang() }).then((res) => {
          const text = res && res.ok && res.text ? res.text : copy("Hey! What have you been up to lately?", "嗨～最近在忙啥呀？", "嗨～最近在忙啥呀？");
          const para = host?.querySelector(".glass-bubble-ai p, .glass-bubble-user p");
          if (para) para.textContent = text;
          host?.classList.remove("thinking");
          scrollMessages();
        });
        return;
      }
      appendMessage("assistant", profile.opener);
      if (profile.type !== "user_twin" && profile.userLine) {
        appendMessage("user", profile.userLine);
        if (profile.followup) appendMessage("assistant", profile.followup);
      }
    };

    const scrollMessages = () => {
      if (chatMessages) chatMessages.scrollTop = chatMessages.scrollHeight;
    };
    const setSending = (active) => {
      sending = active;
      if (sendButton) sendButton.disabled = active;
      if (input) input.disabled = active;
      inputWrap?.classList.toggle("is-sending", active);
    };
    const collectRecentMessages = () => {
      if (!chatMessages) return [];
      return Array.from(chatMessages.querySelectorAll(".glass-bubble-ai p, .glass-bubble-user p"))
        .filter((node) => !node.closest(".thinking"))
        .slice(-6)
        .map((node) => ({
          role: node.closest(".glass-bubble-user") ? "user" : "assistant",
          content: normalize(node.textContent),
        }))
        .filter((item) => item.content);
    };
    // Avatars sit at the top of a bubble and show once per run of messages from the same
    // side; a gap of 5+ minutes starts a new run under a small time line.
    let lastRun = { side: "", at: 0 };
    const peerAvatarHtml = (owner = false) => `<span class="dcm-av${owner ? " is-owner" : ""}"><img alt="${escapeHtml(profile.name)}" src="${escapeHtml(owner ? (profile.ownerAvatar || profile.avatar) : profile.avatar)}" data-dcm-peer="${owner ? "owner" : "twin"}">${owner ? "" : `<i>AI</i>`}</span>`;
    const selfAvatarHtml = () => `<span class="dcm-av is-self"><img alt="" src="${escapeHtml(currentUserAvatarSrc() || avatarDataUri(currentUserInitials(), SELF_COLORS))}"></span>`;
    const appendMessage = (role, text, thinking = false, at = null) => {
      if (!chatMessages) return null;
      appendStyle(doc, "chat-rows", chatRowsCss());
      const side = role === "user" ? "user" : role === "owner" ? "owner" : "ai";
      const when = at ? new Date(at) : new Date();
      const stamp = Number.isNaN(when.getTime()) ? Date.now() : when.getTime();
      const gap = !lastRun.at || stamp - lastRun.at > 5 * 60 * 1000;
      if (gap) chatMessages.insertAdjacentHTML("beforeend", `<div class="dcm-time">${escapeHtml(chatTimeLabel(stamp))}</div>`);
      if (side === "owner" && (gap || lastRun.side !== "owner")) {
        chatMessages.insertAdjacentHTML("beforeend", `<div class="darlink-twin-note dcm-owner-note">${escapeHtml(copy(`${profile.name} is here in person`, `${profile.name} 本人来了`, `${profile.name} 本人來了`))}</div>`);
      }
      const cont = !gap && lastRun.side === side;
      lastRun = { side, at: stamp };
      const textHtml = thinking
        ? `${escapeHtml(text)}<span></span><span></span><span></span>`
        : escapeHtml(text);
      const share = side === "user" && !thinking ? parseZhihuShare(text) : null;
      const html = side === "user"
        ? `<div class="flex items-start gap-3 max-w-[80%] ml-auto justify-end darlink-context-message user${cont ? " is-cont" : ""}">
            ${share
              ? `<div class="glass-bubble-user dzs-bubble rounded-2xl shadow-md">${zhihuShareBubbleHtml(share, text)}</div>`
              : `<div class="glass-bubble-user rounded-2xl p-4 font-body-md text-body-md shadow-md"><p>${textHtml}</p></div>`}
            ${selfAvatarHtml()}
          </div>`
        : `<div class="flex items-start gap-3 max-w-[80%] darlink-context-message ai${side === "owner" ? " owner" : ""}${thinking ? " thinking" : ""}${cont ? " is-cont" : ""}">
            ${peerAvatarHtml(side === "owner")}
            <div class="glass-bubble-ai rounded-2xl p-4 text-on-surface font-body-md text-body-md"><p>${textHtml}</p></div>
          </div>`;
      chatMessages.insertAdjacentHTML("beforeend", html);
      scrollMessages();
      return chatMessages.lastElementChild;
    };
    const refreshPeerAvatars = () => {
      doc.querySelectorAll("img[data-dcm-peer]").forEach((img) => {
        img.src = img.dataset.dcmPeer === "owner" ? (profile.ownerAvatar || profile.avatar) : profile.avatar;
      });
      doc.querySelectorAll("img.darlink-peer-avatar").forEach((img) => { img.src = profile.avatar; });
    };
    const submitMessage = async (override = "") => {
      if (sending) return;
      let value = typeof override === "string" && override ? override : normalize(input?.value);
      if (!value) return;
      sending = true;
      setSending(true);
      if (!override && input) input.value = "";
      const link = !value.startsWith(ZHIHU_SHARE_PREFIX) && value.match(ZHIHU_URL_RE);
      if (link) value = (await zhihuShareFromUrl(link[0], value.replace(link[0], " "))) || value;
      appendMessage("user", value);
      let streamParagraph = null;
      let streamHost = appendMessage("assistant", copy(`${profile.name} is thinking`, `${profile.name} 正在思考`, `${profile.name} 正在思考`), true);
      streamParagraph = streamHost?.querySelector(".glass-bubble-ai p, .glass-bubble-user p");
      const res = await chatWithStream("/api/ai/contextual-chat/stream", "/api/ai/contextual-chat", {
        lang: lang(),
        user_token: userToken,
        session_id: sessionId,
        profile_id: profile.id || "",
        profile_name: profile.name,
        profile_type: profile.type,
        profile_subtitle: profile.subtitle,
        profile_context: [
          `id: ${profile.id || ""}`,
          `opener: ${profile.opener || ""}`,
          `followup: ${profile.followup || ""}`,
          `suggestion: ${profile.suggestion || ""}`,
        ].join("\n"),
        message: value,
        recent_messages: collectRecentMessages(),
      }, {
        onDelta(delta) {
          if (streamParagraph) {
            const base = streamParagraph.textContent || "";
            const thinking = copy(`${profile.name} is thinking`, `${profile.name} 正在思考`, `${profile.name} 正在思考`);
            streamParagraph.textContent = (base === thinking ? "" : base) + delta;
            streamHost?.classList.remove("thinking");
            scrollMessages();
          }
        },
      });
      if (res.session_id) {
        sessionId = res.session_id;
        write(contextualSessionStorageKey(profile), { session_id: sessionId, updatedAt: Date.now() });
      }
      if (res.ok && res.owner_live) {
        streamHost?.remove();
        appendStyle(doc, "owner-tag", `.darlink-owner-tag{display:inline-block;margin:0 0 4px;padding:2px 8px;border-radius:999px;background:#1d1d1f;color:#fff;font-size:11px;font-weight:700}
          .darlink-twin-note{margin:6px auto 10px;max-width:90%;text-align:center;font-size:12px;line-height:1.5;color:#6e6e73}`);
        chatMessages?.insertAdjacentHTML("beforeend", `<div class="darlink-twin-note">${escapeHtml(copy(`${profile.name} is replying in person — the twin stays quiet. Your message was delivered.`, `${profile.name} 本人刚刚亲自回过你，分身先不插话，消息已经送达。`, `${profile.name} 本人剛剛親自回過你，分身先不插話，訊息已經送達。`))}</div>`);
        scrollMessages();
        setSending(false);
        input?.focus();
        return;
      }
      if (!streamHost) {
        appendMessage("assistant", res.ok && res.reply ? res.reply : aiErrorMessage(res));
      } else if (!res.ok) {
        if (streamParagraph) streamParagraph.textContent = aiErrorMessage(res);
      } else if (streamParagraph) {
        streamParagraph.textContent = finalizeStreamReply(streamParagraph.textContent, res.reply);
      }
      setSending(false);
      input?.focus();
    };

    const finishContextualBootstrap = () => {
      doc.body.classList.remove("darlink-context-chat-booting");
      doc.body.classList.add("darlink-contextual-chat-ready");
      const pending = read(STORAGE.zhihuSharePending, null);
      if (pending && pending.item && Date.now() - (pending.at || 0) < 10 * 60 * 1000) {
        localStorage.removeItem(STORAGE.zhihuSharePending);
        sendZhihuItem(pending.item);
      }
    };
    const sendZhihuItem = async (item) => {
      if (!item || !item.url) return;
      const text = /\/question\//.test(item.url)
        ? (await zhihuShareFromUrl(item.url).then((t) => {
          const fresh = parseZhihuShare(t);
          // keep the hot-list title/summary we already have; take the answer excerpts from the API
          return fresh ? zhihuShareText({ ...item, answers: t.split("\n").filter((l) => l.startsWith("回答摘录：")).map((l) => l.slice(5)) }) : "";
        }))
        : "";
      submitMessage(text || zhihuShareText(item));
    };
    if (inputWrap && sendButton) {
      appendStyle(doc, "zhihu-share", zhihuShareCss());
      inputWrap.style.position = "relative";
      const zBtn = doc.createElement("button");
      zBtn.type = "button";
      zBtn.className = "dzs-btn";
      zBtn.dataset.darlinkLocalControl = "true";
      zBtn.textContent = copy("Zhihu", "知乎", "知乎");
      zBtn.title = copy("Share a Zhihu question", "分享一个知乎问题", "分享一個知乎問題");
      sendButton.before(zBtn);
      let panel = null;
      const closePanel = () => { panel?.remove(); panel = null; };
      zBtn.addEventListener("click", async (event) => {
        event.preventDefault();
        if (panel) { closePanel(); return; }
        panel = doc.createElement("div");
        panel.className = "dzs-panel";
        panel.dataset.darlinkLocalControl = "true";
        panel.innerHTML = `<form><input type="url" placeholder="${escapeHtml(copy("Paste a Zhihu question link", "粘贴知乎问题链接", "貼上知乎問題連結"))}"><button type="submit">${copy("Send", "发送", "發送")}</button></form>
          <h5>${copy("Trending on Zhihu", "知乎热榜", "知乎熱榜")}</h5><ul><li class="dzs-hint">${copy("Loading…", "正在加载…", "正在載入…")}</li></ul>
          <p class="dzs-hint">${copy("Question links bring a few answers along; articles show as a plain link.", "问题链接会带上几条回答给分身看；文章链接只能显示标题。", "問題連結會帶上幾條回答給分身看；文章連結只能顯示標題。")}</p>`;
        inputWrap.appendChild(panel);
        panel.querySelector("form").addEventListener("submit", (e) => {
          e.preventDefault();
          const url = (normalize(panel.querySelector("input").value).match(ZHIHU_URL_RE) || [])[0];
          if (!url) { panel.querySelector("input").focus(); return; }
          closePanel();
          submitMessage(url);
        });
        const params = new URLSearchParams({ tab: "hot" });
        if (userToken) params.set("user_token", userToken);
        const res = await getJSON(`/api/community/zhihu-feed?${params}`);
        const list = panel?.querySelector("ul");
        if (!list) return;
        const items = (res && res.ok && res.items || []).slice(0, 8);
        list.innerHTML = items.length
          ? items.map((it, i) => `<li><button type="button" data-i="${i}"><span>${i + 1}</span>${escapeHtml(it.title)}</button></li>`).join("")
          : `<li class="dzs-hint">${copy("Trending is unavailable right now.", "热榜暂时打不开，可以直接粘贴链接。", "熱榜暫時打不開，可以直接貼上連結。")}</li>`;
        list.addEventListener("click", (e) => {
          const b = e.target.closest("[data-i]");
          if (!b) return;
          closePanel();
          sendZhihuItem(items[Number(b.dataset.i)]);
        });
      });
    }
    const seenMessageIds = new Set();
    const addTwinNote = () => {
      if (profile.type !== "user_twin" || !chatMessages || chatMessages.querySelector(".darlink-twin-note.top")) return;
      appendStyle(doc, "owner-tag", `.darlink-owner-tag{display:inline-block;margin:0 0 4px;padding:2px 8px;border-radius:999px;background:#1d1d1f;color:#fff;font-size:11px;font-weight:700}
        .darlink-twin-note{margin:6px auto 10px;max-width:90%;text-align:center;font-size:12px;line-height:1.5;color:#6e6e73}`);
      chatMessages.insertAdjacentHTML("afterbegin", `<div class="darlink-twin-note top">${escapeHtml(copy(`This is ${profile.name}'s AI twin. ${profile.name} can read this chat and may reply in person.`, `这是 ${profile.name} 的 AI 分身。TA 本人能看到这段聊天，聊得来时可能亲自回你。`, `這是 ${profile.name} 的 AI 分身。TA 本人能看到這段聊天，聊得來時可能親自回你。`))}</div>`);
    };
    const bootstrapContextualChat = async () => {
      try {
        if (!userToken) {
          renderSeedConversation();
          if (subtitle) {
            subtitle.innerHTML = `<span class="material-symbols-outlined text-sm" data-icon="bolt">bolt</span>${profile.subtitle} · ${copy("Login to save chat history", "登录后可保存聊天记录", "登入後可保存聊天記錄")}`;
          }
          return;
        }
        const cached = read(contextualSessionStorageKey(profile), null);
        const sessionRes = await postJSON("/api/ai/contextual-chat/session", {
          user_token: userToken,
          profile_type: profile.type,
          profile_id: profile.id,
        });
        if (sessionRes.ok && sessionRes.session_id) {
          sessionId = sessionRes.session_id;
          write(contextualSessionStorageKey(profile), { session_id: sessionId, updatedAt: Date.now() });
        } else if (cached?.session_id) {
          sessionId = cached.session_id;
        }
        if (!sessionId) {
          renderSeedConversation();
          return;
        }
        const historyRes = await getJSON(`/api/ai/contextual-chat/history?session_id=${encodeURIComponent(sessionId)}&user_token=${encodeURIComponent(userToken)}`);
        if (historyRes.ok && Array.isArray(historyRes.messages) && historyRes.messages.length) {
          if (chatMessages) chatMessages.innerHTML = "";
          let lastKey = "";
          historyRes.messages.forEach((item) => {
            if (item.id) seenMessageIds.add(item.id);
            const content = normalize(item.content || "");
            if (!content) return;
            const key = `${item.role || "assistant"}:${content}`;
            if (key === lastKey) return;
            lastKey = key;
            const role = item.role === "user" ? "user" : item.role === "owner" ? "owner" : "assistant";
            appendMessage(role, content, false, utcStamp(item.created_at));
          });
          const lastItem = historyRes.messages[historyRes.messages.length - 1];
          if (profile.type === "user_twin" && lastItem && lastItem.role === "user") {
            // the page was reloaded while the twin was still replying: wait for that reply
            const waiting = appendMessage("assistant", copy(`${profile.name} is typing`, `${profile.name} 正在输入`, `${profile.name} 正在輸入`), true);
            let tries = 0;
            const waitReply = async () => {
              tries += 1;
              const again = await getJSON(`/api/ai/contextual-chat/history?session_id=${encodeURIComponent(sessionId)}&user_token=${encodeURIComponent(userToken)}`);
              const fresh = (again.messages || []).filter((m) => m.id && !seenMessageIds.has(m.id) && m.role !== "user");
              if (fresh.length) {
                waiting?.remove();
                fresh.forEach((m) => { seenMessageIds.add(m.id); appendMessage(m.role === "owner" ? "owner" : "assistant", normalize(m.content || ""), false, utcStamp(m.created_at)); });
              } else if (tries < 8) {
                (doc.defaultView || window).setTimeout(waitReply, 4000);
              } else {
                waiting?.remove();
              }
            };
            (doc.defaultView || window).setTimeout(waitReply, 3000);
          }
          return;
        }
        renderSeedConversation();
      } finally {
        finishContextualBootstrap();
        addTwinNote();
      }
    };

    bootstrapContextualChat();
    if (profile.type === "user_twin" && userToken) {
      // the person behind the twin may answer in person: pick those messages up while the chat is open
      (doc.defaultView || window).setInterval(async () => {
        if (!sessionId || doc.hidden || sending) return;
        const res = await getJSON(`/api/ai/contextual-chat/history?session_id=${encodeURIComponent(sessionId)}&user_token=${encodeURIComponent(userToken)}`);
        if (!res || !res.ok || !Array.isArray(res.messages)) return;
        res.messages.forEach((item) => {
          if (!item.id || seenMessageIds.has(item.id)) return;
          seenMessageIds.add(item.id);
          if (item.role === "owner" && item.content) appendMessage("owner", normalize(item.content), false, utcStamp(item.created_at));
        });
      }, 15000);
    }

    sendButton?.addEventListener("click", (event) => {
      event.preventDefault();
      submitMessage();
    });
    input?.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        submitMessage();
      }
    });
    doc.querySelector(".darlink-suggestion-card button")?.addEventListener("click", () => {
      if (!input) return;
      input.value = profile.suggestion;
      input.focus();
    });
    scrollMessages();
  }


  function resolveBackTarget(page, api) {
    if (page === api.page.matchChat) {
      const context = read(STORAGE.chatContext, null);
      if (context?.type === "match") return api.page.matching;
      if (context?.type === "module" || context?.type === "user_twin") {
        return api.page.home;
      }
    }
    const map = {
      [api.page.matchChat]: api.page.home,
      [api.page.digitalPlaza]: api.page.home,
      [api.page.exploreChat]: api.page.digitalPlaza,
      [api.page.xiaodaChat]: api.page.home,
      [api.page.study]: api.page.home,
      [api.page.culinary]: api.page.home,
      [api.page.romance]: api.page.home,
      [api.page.matching]: api.page.home,
      [api.page.community]: api.page.home,
      [api.page.profile]: api.page.home,
    };
    return map[page] || api.page.home;
  }

  function addModuleBackControl(doc, page, api) {
    const pagesWithBack = new Set([
      api.page.digitalPlaza,
      api.page.exploreChat,
      api.page.xiaodaChat,
      api.page.study,
      api.page.culinary,
      api.page.romance,
      api.page.matching,
      api.page.matchChat,
      api.page.community,
      api.page.profile,
    ]);
    if (!pagesWithBack.has(page) || doc.querySelector(".darlink-module-back")) return;

    let style = doc.querySelector("style[data-darlink-back-control]");
    if (!style) {
      style = doc.createElement("style");
      style.dataset.darlinkBackControl = "true";
      style.textContent = backControlCss();
      doc.head.appendChild(style);
    }

    const discoverBackPages = new Set([api.page.matchChat]);
    const label = discoverBackPages.has(page)
      ? copy("Back to Discover", "返回发现", "返回發現")
      : copy("Back", "返回", "返回");
    const button = doc.createElement("button");
    button.type = "button";
    button.className = "darlink-module-back";
    button.dataset.darlinkLocalControl = "true";
    button.setAttribute("aria-label", label);
    button.innerHTML = `${icon("arrow_back")}<strong>${label}</strong>`;
    button.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      api.navigate(resolveBackTarget(page, api), { immediate: true, fromBack: true });
    });
    doc.body.appendChild(button);
  }

  function localizeStatic(doc, page = "") {
    const t = tr();
    const map = { ...(t.staticMap || {}), ...(page === "home" ? (t.homeMap || {}) : {}) };
    if (lang() === "en") return;
    const walker = doc.createTreeWalker(doc.body, doc.defaultView.NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      if (node.parentElement && node.parentElement.closest(".material-symbols-outlined,.darlink-symbol,.darlink-control-glyph")) return;
      const text = node.nodeValue.trim();
      if (map[text]) {
        node.nodeValue = node.nodeValue.replace(text, map[text]);
        return;
      }
      Object.entries(map).forEach(([source, target]) => {
        if (source.length > 10 && node.nodeValue.includes(source)) {
          node.nodeValue = node.nodeValue.split(source).join(target);
        }
      });
      if (lang() !== "en") {
        node.nodeValue = node.nodeValue.replace(/"好奇探索"\./g, '"好奇探索"。');
      }
    });
    if (page === "home" && lang() !== "en") {
      doc.querySelectorAll("p").forEach((paragraph) => {
        if (paragraph.textContent.includes('"好奇探索".')) {
          paragraph.textContent = paragraph.textContent.replace(/"好奇探索"\./g, '"好奇探索"。');
        }
      });
    }
    doc.querySelectorAll("[placeholder], [aria-label], [title]").forEach((element) => {
      ["placeholder", "aria-label", "title"].forEach((attr) => {
        const value = element.getAttribute(attr);
        if (value && map[value]) element.setAttribute(attr, map[value]);
      });
    });
  }

  function replaceMaterialIconFallbacks(doc) {
    doc.querySelectorAll(".material-symbols-outlined").forEach((node) => {
      const key = normalize(node.dataset.icon || node.textContent);
      if (!key || node.dataset.darlinkIconReady === "true") return;
      node.dataset.icon = node.dataset.icon || key;
      node.innerHTML = materialIconSvg(key);
      node.dataset.darlinkIconReady = "true";
      node.classList.add("darlink-material-fallback");
      node.style.fontFamily = "inherit";
      node.style.fontWeight = "900";
      node.style.lineHeight = "1";
      node.style.letterSpacing = "0";
      node.style.display = "inline-flex";
      node.style.alignItems = "center";
      node.style.justifyContent = "center";
      node.setAttribute("aria-hidden", "true");
    });
  }

  function watchMaterialIconFallbacks(doc) {
    if (!doc || !doc.body || doc.body.dataset.darlinkIconObserver === "true") return;
    doc.body.dataset.darlinkIconObserver = "true";
  }

  function startSpeech(doc) {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const input = doc.querySelector("#darlinkChatInput");
    if (!Recognition || !input) {
      input.placeholder = tr().voiceUnsupported;
      return;
    }
    const recognition = new Recognition();
    recognition.lang = lang() === "en" ? "en-US" : lang() === "zhHant" ? "zh-HK" : "zh-CN";
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      input.value = event.results[0][0].transcript;
      input.focus();
    };
    recognition.start();
  }

  async function postJSON(url, payload, options = {}) {
    const timeoutMs = Number(options.timeoutMs || 120000);
    const timeoutController = new AbortController();
    const timeoutId = window.setTimeout(() => timeoutController.abort(), timeoutMs);
    const signals = [timeoutController.signal];
    if (options.signal) signals.push(options.signal);
    const signal = typeof AbortSignal !== "undefined" && AbortSignal.any
      ? AbortSignal.any(signals)
      : options.signal || timeoutController.signal;
    try {
      const targetUrl = resolveApiUrl(url);
      const response = await fetch(targetUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal,
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) return { ...data, ok: false, status: response.status };
      return data;
    } catch (error) {
      if (error?.name === "AbortError") return { ok: false, aborted: true, error: error.message };
      return { ok: false, error: error.message };
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  async function getJSON(url) {
    try {
      const targetUrl = resolveApiUrl(url);
      const response = await fetch(targetUrl, { method: "GET" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) return { ...data, ok: false, status: response.status };
      return data;
    } catch (error) {
      return { ok: false, error: error.message };
    }
  }
  function parseSseBlock(block) {
    let eventName = "message";
    let dataLine = "";
    for (const line of block.split("\n")) {
      if (line.startsWith("event:")) eventName = line.slice(6).trim();
      if (line.startsWith("data:")) dataLine = line.slice(5).trim();
    }
    if (!dataLine) return null;
    try {
      return { event: eventName, data: JSON.parse(dataLine) };
    } catch (_error) {
      return null;
    }
  }

  async function postStream(url, payload, handlers = {}) {
    const onDelta = typeof handlers.onDelta === "function" ? handlers.onDelta : null;
    const onDone = typeof handlers.onDone === "function" ? handlers.onDone : null;
    const signal = handlers.signal;
    let streamedText = "";
    try {
      const targetUrl = resolveApiUrl(url);
      const response = await fetch(targetUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
        body: JSON.stringify(payload),
        signal,
      });
      if (!response.ok || !response.body) {
        const data = await response.json().catch(() => ({}));
        return { ok: false, ...data, status: response.status };
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let result = { ok: false };
      while (true) {
        if (signal?.aborted) {
          try { await reader.cancel(); } catch (_error) {}
          if (streamedText) return { ok: true, reply: streamedText, aborted: true };
          return { ok: true, aborted: true, reply: "" };
        }
        const readPromise = reader.read();
        let idleTimer = null;
        const idleTimeout = new Promise((_, reject) => {
          idleTimer = window.setTimeout(() => reject(new Error("stream_idle_timeout")), 45000);
        });
        let chunk;
        try {
          chunk = await Promise.race([readPromise, idleTimeout]);
        } catch (idleError) {
          if (idleTimer) window.clearTimeout(idleTimer);
          try { await reader.cancel(); } catch (_error) {}
          if (streamedText) return { ok: true, reply: streamedText };
          return { ok: false, error: idleError.message };
        }
        if (idleTimer) window.clearTimeout(idleTimer);
        const { value, done } = chunk;
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let splitAt = buffer.indexOf("\n\n");
        while (splitAt >= 0) {
          const block = buffer.slice(0, splitAt);
          buffer = buffer.slice(splitAt + 2);
          const parsed = parseSseBlock(block);
          if (parsed?.event === "delta" && parsed.data?.text) {
            streamedText += parsed.data.text;
            if (onDelta) onDelta(parsed.data.text);
          }
          if (parsed?.event === "done") {
            result = { ok: true, ...parsed.data };
            if (onDone) onDone(result);
          }
          if (parsed?.event === "error") {
            result = { ok: false, ...parsed.data };
          }
          splitAt = buffer.indexOf("\n\n");
        }
      }
      if (!result.ok && streamedText) return { ok: true, reply: streamedText };
      return result;
    } catch (error) {
      if (signal?.aborted || error?.name === "AbortError") {
        if (streamedText) return { ok: true, reply: streamedText, aborted: true };
        return { ok: true, aborted: true, reply: "" };
      }
      if (streamedText) return { ok: true, reply: streamedText };
      return { ok: false, error: error.message };
    }
  }


  function finalizeStreamReply(streamedText, finalReply) {
    const final = normalize(finalReply || "");
    const streamed = normalize(streamedText || "");
    let reply = "";
    if (!streamed) reply = final;
    else if (!final) reply = streamed;
    else if (final === streamed) reply = final;
    else if (streamed === final + final) reply = final;
    else if (streamed.length >= 40 && streamed.length % 2 === 0) {
      const half = streamed.slice(0, streamed.length / 2);
      reply = half === streamed.slice(streamed.length / 2) ? half : (final.length >= streamed.length ? final : streamed);
    } else if (streamed.includes(final) && final.length >= Math.min(24, streamed.length / 2)) reply = final;
    else reply = final.length >= streamed.length ? final : streamed;
    return sanitizeXiaodaText(reply);
  }

  async function chatWithStream(streamUrl, jsonUrl, payload, handlers = {}) {
    const streamRes = await postStream(streamUrl, payload, handlers);
    if (streamRes.aborted) return streamRes;
    if (streamRes.ok && (streamRes.reply || streamRes.owner_live || streamRes.normalized_answer !== undefined)) return streamRes;
    const jsonRes = await postJSON(jsonUrl, payload, { signal: handlers.signal });
    if (jsonRes.ok) return jsonRes;
    if (streamRes.ok && streamRes.reply) return streamRes;
    return jsonRes.ok === false ? jsonRes : streamRes;
  }


  function resolveApiUrl(url) {
    if (!url.startsWith("/api/")) return url;
    const configured = localStorage.getItem("darlink-api-base") || window.DARLINK_API_BASE_URL || "";
    if (configured) return `${configured.replace(/\/$/, "")}${url}`;
    const port = location.port;
    // nginx / cloudflared already proxy /api on the current origin
    if (!port || port === "8080" || port === "80" || port === "443" || port === "8000") return url;
    const host = location.hostname || "127.0.0.1";
    const protocol = location.protocol === "https:" ? "https:" : "http:";
    return `${protocol}//${host}:8000${url}`;
  }

  function onboardingBackdrop() {
    return `<div class="darlink-orb one"></div><div class="darlink-orb two"></div><div class="darlink-orb three"></div>`;
  }

  function progressHeader(label, step) {
    return `<header class="darlink-progress">
      <div><strong>${label}</strong></div>
      <div class="darlink-progress-track"><span style="width:${(step / 3) * 100}%"></span></div>
    </header>`;
  }

  function xiaodaPanel(title, body) {
    return `<aside class="darlink-xiaoda-panel">
      <div class="darlink-xiaoda-glow"></div>
      <img src="/files/v13-ai-twin-crop.png" alt="${title}">
      <div class="darlink-xiaoda-caption">
        <span>${icon("auto_awesome")} ${title}</span>
        <h2>${title}</h2>
        <p>${body}</p>
      </div>
    </aside>`;
  }

  function sharedCss() {
    return `
      .darlink-primary-btn,.darlink-secondary-btn,.darlink-icon-btn{border:0;cursor:pointer;font-weight:850;transition:transform .2s ease,box-shadow .2s ease,opacity .2s ease}.darlink-primary-btn[disabled],.darlink-secondary-btn[disabled],.darlink-icon-btn[disabled]{opacity:.55;cursor:not-allowed}
      .darlink-primary-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;border-radius:999px;padding:15px 22px;background:linear-gradient(135deg,#1772f6,#0084ff);color:white;box-shadow:0 16px 36px rgba(23,114,246,.22)}
      .darlink-secondary-btn{border:1px solid rgba(23,114,246,.2);border-radius:999px;padding:12px 16px;background:rgba(255,255,255,.72);color:#175199}
      .darlink-icon-btn{width:48px;height:48px;border-radius:18px;background:rgba(255,255,255,.65);color:#175199;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;padding:0;line-height:0}.darlink-icon-btn.primary{background:linear-gradient(135deg,#c4dcff,#6cb6ff);color:white}.darlink-icon-btn .darlink-material-svg{width:22px;height:22px;flex-shrink:0}.darlink-icon-btn.is-stop{width:56px;height:56px;border-radius:22px}.darlink-icon-btn.is-stop .darlink-material-svg{width:34px;height:34px}
      .darlink-symbol{display:inline-flex;align-items:center;justify-content:center;line-height:1;font-weight:900;font-family:inherit}.darlink-control-glyph{display:inline-flex;align-items:center;justify-content:center;min-width:2em;font-size:12px;line-height:1;font-weight:900;letter-spacing:0}.darlink-material-fallback{display:inline-flex;align-items:center;justify-content:center;line-height:1;vertical-align:-.125em;font-family:inherit!important;letter-spacing:0!important}.darlink-material-svg{width:1em;height:1em;display:block;overflow:visible;stroke:currentColor;fill:none;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
      .darlink-chip{border:1px solid rgba(23,114,246,.18);background:rgba(255,255,255,.55);border-radius:999px;padding:10px 13px;color:#444444;font-weight:750;font-size:13px;cursor:pointer;transition:.2s ease}.darlink-chip:hover{background:linear-gradient(135deg,#e5efff,#dcebff);color:#0b2a5b;transform:translateY(-1px)}
      .darlink-textarea{width:100%;border:1px solid rgba(255,255,255,.68);background:rgba(255,255,255,.62);border-radius:18px;padding:14px 16px;color:#121212;outline:none;box-shadow:inset 0 1px 5px rgba(31,42,68,.04);resize:none}.darlink-textarea:focus{box-shadow:0 0 0 3px rgba(196,220,255,.45),inset 0 1px 5px rgba(31,42,68,.04)}.darlink-textarea.is-sending{opacity:.82}
    `;
  }

  function loginCss() {
    return `
      .darlink-auth-form{display:flex;flex-direction:column;gap:12px;margin-top:12px}.darlink-auth-label{font-size:12px;font-weight:850;color:#175199;letter-spacing:.04em;text-transform:uppercase}
      .darlink-auth-input{border-radius:18px;padding:14px 16px;width:100%}.darlink-auth-row{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:end}
      .darlink-remember{display:flex;align-items:center;gap:8px;color:#444444;font-size:13px;font-weight:700}.darlink-auth-status{min-height:22px;font-size:13px;font-weight:750;color:#175199}
      .darlink-auth-status[data-tone='error']{color:#ba1a1a}.darlink-auth-status[data-tone='success']{color:#175199}
      .darlink-zhihu-login{display:flex;flex-direction:column;gap:10px}.darlink-zhihu-login[hidden]{display:none}
      .darlink-auth-or{display:flex;align-items:center;gap:12px;color:#8590a6;font-size:12px}.darlink-auth-or:before,.darlink-auth-or:after{content:"";flex:1;height:1px;background:#ebebeb}
      .darlink-zhihu-btn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;height:48px;border-radius:999px;border:1px solid #1772f6;background:#fff;color:#1772f6;font-size:15px;font-weight:700;cursor:pointer;transition:background .15s}
      .darlink-zhihu-btn:hover{background:rgba(23,114,246,.06)}.darlink-zhihu-btn:disabled{opacity:.6;cursor:wait}
      .darlink-zhihu-note{margin:0;color:#8590a6;font-size:12px;line-height:1.6;text-align:center}
      .darlink-quick-login{display:flex;flex-direction:column;gap:12px}.darlink-quick-login[hidden]{display:none}
      .darlink-guest-btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:48px;border-radius:999px;border:1px solid rgba(18,18,18,.12);background:rgba(255,255,255,.7);color:#121212;font-size:15px;font-weight:700;cursor:pointer;transition:background .15s}
      .darlink-guest-btn small{color:#8590a6;font-size:12px;font-weight:500}.darlink-guest-btn:hover{background:#fff}.darlink-guest-btn:disabled{opacity:.6;cursor:wait}.darlink-guest-btn[hidden]{display:none}
      .darlink-login-pitch{display:none}
      @media (min-width:960px){
        body.darlink-login-body{overflow-y:auto}
        main.darlink-login-main{max-width:1120px!important;width:100%;display:grid;grid-template-columns:minmax(0,1fr) 440px;gap:80px;align-items:center;padding:56px 64px!important}
        .darlink-login-brand{text-align:left!important;margin:0!important}
        body.darlink-login-body .darlink-login-brand h1{font-size:76px!important;line-height:1.05!important;letter-spacing:-.02em}
        .darlink-login-pitch{display:block;margin-top:20px}
        body.darlink-login-body .darlink-login-pitch p.darlink-login-tagline{margin:0!important;color:#121212!important;font-size:28px!important;line-height:1.45!important;font-weight:700!important;max-width:22em;white-space:nowrap}
        .darlink-login-pitch ul{list-style:none;margin:32px 0 0;padding:0;display:flex;flex-direction:column;gap:20px}
        .darlink-login-pitch li{display:flex;gap:14px;align-items:flex-start}
        .darlink-login-pitch li>span{flex:none;display:grid;place-items:center;width:40px;height:40px;border-radius:10px;background:rgba(23,114,246,.1);color:#1772f6;font-size:15px;font-weight:800}
        .darlink-login-pitch b{display:block;color:#121212;font-size:16px}
        .darlink-login-pitch small{display:block;margin-top:4px;color:#535861;font-size:14px;line-height:1.6}
        main.darlink-login-main .glass-layer-2{padding:32px!important;gap:18px!important}
        main.darlink-login-main .darlink-auth-input{padding:11px 16px}
        main.darlink-login-main .darlink-auth-form{gap:9px;margin-top:0}
      }
    ` + zhihuImportCss();
  }

  function zhihuImportCss() {
    return `
      .darlink-zhihu-mark{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:6px;background:#1772f6;color:#fff;font-size:14px;font-weight:800;line-height:1}
      .darlink-zhihu-import{margin:0 0 18px;padding:14px 16px;border-radius:8px;background:rgba(23,114,246,.06);border:1px solid rgba(23,114,246,.18)}
      .darlink-zhihu-import-head{display:flex;align-items:center;gap:10px}.darlink-zhihu-import-head img{width:36px;height:36px;border-radius:6px;object-fit:cover}
      .darlink-zhihu-import-head .darlink-zhihu-mark{width:36px;height:36px;font-size:18px}
      .darlink-zhihu-import-head b{display:block;color:#121212;font-size:15px}.darlink-zhihu-import-head small{display:block;color:#8590a6;font-size:12px;margin-top:2px}
      .darlink-zhihu-import-topics{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
      .darlink-zhihu-import-topics em{font-style:normal;padding:3px 10px;border-radius:999px;background:#fff;color:#175199;font-size:12px;font-weight:600}
      .darlink-zhihu-import p{margin:10px 0 0;color:#444;font-size:13px;line-height:1.6}
      .darlink-zhihu-more{grid-column:1/-1;border-top:1px solid rgba(18,18,18,.08);padding-top:12px}
      .darlink-zhihu-more>summary{cursor:pointer;color:#175199;font-size:14px;font-weight:600;margin-bottom:12px}
      .darlink-zhihu-more[open]{display:grid;gap:inherit}
      body .darlink-zhihu-refine{display:flex!important;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:12px 0 4px!important;padding:10px 14px!important;border-radius:8px!important;background:rgba(23,114,246,.07)!important;color:#444!important;font-size:13px!important}
      body .darlink-zhihu-refine button{border:0!important;background:none!important;padding:0!important;color:#1772f6!important;font-weight:700!important;font-size:13px!important;cursor:pointer;box-shadow:none!important}
    `;
  }

  function step1QuestionnaireCss() {
    return `
      .darlink-step1-form-body .darlink-onboarding-stage{grid-template-columns:minmax(260px,360px) minmax(0,1fr)}
      .darlink-form-panel{display:flex;flex-direction:column;min-height:0;border-radius:34px;background:rgba(255,255,255,.58);border:1px solid rgba(255,255,255,.72);box-shadow:0 24px 70px rgba(23,114,246,.12);padding:24px 26px 22px;backdrop-filter:blur(24px)}
      .darlink-step1-form{display:flex;flex-direction:column;min-height:0;flex:1;gap:14px}
      .darlink-step1-fields{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:16px;padding-right:6px}
      .darlink-form-field{display:flex;flex-direction:column;gap:8px}
      .darlink-form-label{font-size:14px;font-weight:850;color:#121212;line-height:1.45}
      .darlink-form-optional{font-style:normal;font-size:12px;font-weight:750;color:#056de8;margin-left:6px}
      .darlink-form-input{width:100%;border:1px solid rgba(255,255,255,.68);background:rgba(255,255,255,.72);border-radius:16px;padding:13px 15px;color:#121212;font-size:15px;outline:none}
      .darlink-form-input:focus{box-shadow:0 0 0 3px rgba(196,220,255,.45)}
      .darlink-form-choices{display:flex;flex-wrap:wrap;gap:8px}
      .darlink-form-choice{display:inline-flex;align-items:center;gap:6px;border:1px solid rgba(23,114,246,.16);border-radius:999px;background:rgba(255,255,255,.66);padding:8px 12px;font-size:13px;font-weight:750;color:#444444;cursor:pointer}
      .darlink-form-choice input{accent-color:#1772f6}
      .darlink-form-choice:has(input:checked){background:linear-gradient(135deg,#e5efff,#dcebff);border-color:rgba(23,114,246,.28);color:#0b2a5b}
      .darlink-chip.is-primary{background:linear-gradient(135deg,#1772f6,#0084ff);color:white;border-color:transparent;box-shadow:0 10px 24px rgba(23,114,246,.22)}
      .darlink-form-status{min-height:20px;font-size:13px;font-weight:750;color:#175199}
      .darlink-form-status[data-tone='error']{color:#ba1a1a}
      .darlink-form-field[hidden]{display:none!important}
      @media(max-width:900px){.darlink-step1-form-body .darlink-onboarding-stage{grid-template-rows:auto minmax(0,1fr)}.darlink-form-panel{min-height:0}}
    `;
  }

  function onboardingCss() {
    return `
      .darlink-onboarding-body{min-height:100vh;margin:0;overflow:hidden;background:linear-gradient(135deg,#f9fbff 0%,#f8f0ff 48%,#edf8ff 100%);font-family:"Plus Jakarta Sans",system-ui,sans-serif;color:#121212}
      .darlink-orb{position:fixed;border-radius:50%;filter:blur(70px);opacity:.45;pointer-events:none}.darlink-orb.one{width:360px;height:360px;left:-80px;top:-80px;background:#c4dcff}.darlink-orb.two{width:380px;height:380px;right:-100px;bottom:-100px;background:#6cb6ff}.darlink-orb.three{width:260px;height:260px;left:44%;top:18%;background:#8fc1ff;opacity:.2}
      .darlink-onboarding-shell{position:relative;z-index:1;max-width:1280px;margin:0 auto;height:100vh;min-height:0;padding:28px 28px 32px;display:flex;flex-direction:column;gap:22px;overflow:hidden}
      .darlink-progress{max-width:620px;margin:0 auto;width:100%;display:flex;flex-direction:column;gap:10px}.darlink-progress>div:first-child{display:flex;align-items:center;justify-content:center;gap:10px;color:#175199;text-transform:uppercase;letter-spacing:.08em;font-size:12px;font-weight:850}.darlink-progress em{font-style:normal;color:#056de8}.darlink-progress-track{height:8px;border-radius:999px;background:rgba(216,227,251,.72);overflow:hidden}.darlink-progress-track span{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#1772f6,#8fc1ff,#6cb6ff);box-shadow:0 0 18px rgba(196,220,255,.75)}
      .darlink-onboarding-stage{flex:1;min-height:0;overflow:hidden;display:grid;grid-template-columns:minmax(300px,420px) minmax(0,1fr);gap:28px;align-items:stretch}
      .darlink-xiaoda-panel{position:relative;overflow:hidden;border-radius:34px;background:rgba(255,255,255,.42);border:1px solid rgba(255,255,255,.62);box-shadow:0 24px 70px rgba(23,114,246,.14);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:26px}.darlink-xiaoda-glow{position:absolute;inset:10%;background:radial-gradient(circle,rgba(196,220,255,.45),rgba(108,182,255,.15),transparent 62%);filter:blur(12px)}.darlink-xiaoda-panel img{position:relative;z-index:1;width:min(92%,340px);max-height:64vh;object-fit:contain;filter:drop-shadow(0 28px 44px rgba(60,70,100,.2));animation:darlinkFloat 4.6s ease-in-out infinite}.darlink-xiaoda-caption{position:relative;z-index:2;width:100%;border-radius:24px;background:rgba(255,255,255,.66);border:1px solid rgba(255,255,255,.72);padding:18px;backdrop-filter:blur(20px)}.darlink-xiaoda-caption span{display:flex;align-items:center;gap:6px;color:#056de8;font-size:12px;font-weight:850}.darlink-xiaoda-caption h2{font-size:22px;line-height:1.15;margin:8px 0;color:#121212}.darlink-xiaoda-caption p{margin:0;color:#444444;line-height:1.55;font-size:14px}
      @keyframes darlinkFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}
      .darlink-chat-panel{overflow:hidden;display:flex;flex-direction:column;min-height:0;border-radius:34px;background:rgba(255,255,255,.58);border:1px solid rgba(255,255,255,.68);box-shadow:0 24px 70px rgba(31,42,68,.08);padding:28px;backdrop-filter:blur(24px)}.darlink-panel-title span{color:#056de8;text-transform:uppercase;letter-spacing:.12em;font-size:12px;font-weight:900}.darlink-panel-title h1{font-size:34px;line-height:1.04;margin:8px 0 8px}.darlink-panel-title p{margin:0 0 18px;color:#444444}
      .darlink-chat-window{flex:1;min-height:240px;max-height:48vh;overflow-x:hidden;overflow-y:auto;display:flex;flex-direction:column;gap:12px;padding:16px;border-radius:26px;background:rgba(255,255,255,.38);border:1px solid rgba(255,255,255,.68);scroll-behavior:smooth;overflow-anchor:none}.darlink-message{max-width:82%;border-radius:22px;padding:13px 16px;line-height:1.55;font-size:15px}.darlink-message.is-new{animation:darlinkMessageIn .26s cubic-bezier(.16,1,.3,1)}.darlink-message-body p{margin:0 0 8px}.darlink-message-body p:last-child{margin:0}.darlink-message-body code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.92em;background:rgba(23,114,246,.08);padding:1px 5px;border-radius:6px}.darlink-message-body strong{font-weight:850}.darlink-message.xiaoda{align-self:flex-start;background:rgba(255,255,255,.78);color:#121212;border-top-left-radius:6px;box-shadow:0 10px 30px rgba(23,114,246,.08)}.darlink-message.user{align-self:flex-end;background:linear-gradient(135deg,#1772f6,#0084ff);color:white;border-top-right-radius:6px}.darlink-message.system{align-self:center;max-width:92%;background:transparent;box-shadow:none;padding:0;color:#056de8;font-size:12px;font-weight:800}.darlink-message.system .darlink-message-body.is-system{padding:6px 10px;border-radius:999px;background:rgba(255,255,255,.52);border:1px solid rgba(23,114,246,.1)}.darlink-icon-btn.is-stop{background:linear-gradient(135deg,#056de8,#175199)!important;color:white!important}.darlink-message.thinking span{display:inline-block;width:5px;height:5px;margin-left:4px;border-radius:50%;background:#056de8;animation:darlinkDot 900ms infinite}.darlink-message.thinking span:nth-child(2){animation-delay:120ms}.darlink-message.thinking span:nth-child(3){animation-delay:240ms}@keyframes darlinkDot{0%,100%{opacity:.25;transform:translateY(0)}50%{opacity:1;transform:translateY(-3px)}}@keyframes darlinkMessageIn{from{opacity:0;transform:translateY(12px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}
      .darlink-quick-replies{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px;min-height:0}.darlink-quick-replies:empty{display:none}.darlink-chat-input-row{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:stretch;margin-top:12px}.darlink-chat-input-row .darlink-icon-btn{flex:0 0 auto;align-self:end}.darlink-chat-actions{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-top:16px;padding-top:14px;border-top:1px solid rgba(23,114,246,.08)}.darlink-chat-action-left{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.darlink-chat-action-left [data-action='skip'][hidden]{display:none!important}.darlink-analysis-status{min-height:24px;color:#ba1a1a;font-weight:800;font-size:13px;margin:8px 0}.darlink-analysis-status[data-tone='success']{color:#175199}.darlink-analysis-status[data-tone='info']{color:#175199}.darlink-analysis-status[data-tone='error']{color:#ba1a1a}.darlink-profile-gen{display:flex;flex-direction:column;gap:8px}.darlink-profile-gen-label{margin:0;color:#175199;font-weight:850}.darlink-profile-gen-hint{font-style:normal;color:#056de8;font-size:12px;font-weight:750}.darlink-profile-gen-track{height:10px;border-radius:999px;background:rgba(216,227,251,.72);overflow:hidden}.darlink-profile-gen-bar{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#1772f6,#8fc1ff,#6cb6ff);box-shadow:0 0 18px rgba(196,220,255,.55);transition:width .45s ease}
      @media(max-width:900px){.darlink-onboarding-body{overflow:hidden}.darlink-onboarding-shell{height:100vh;min-height:100vh}.darlink-onboarding-stage{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr)}.darlink-xiaoda-panel{min-height:360px;max-height:42vh}.darlink-chat-panel{min-height:0}}
      @media(max-width:760px){
        body.darlink-onboarding-body{overflow-x:hidden!important;overflow-y:auto!important;height:auto!important}
        body.darlink-onboarding-body .darlink-onboarding-shell{height:auto!important;min-height:100dvh;overflow:visible!important;padding:64px 14px 28px!important;gap:12px!important}
        body.darlink-onboarding-body .darlink-onboarding-stage{display:flex!important;flex-direction:column!important;overflow:visible!important;gap:12px!important;min-height:0!important}
        body.darlink-onboarding-body .darlink-onboarding-stage>*{width:100%!important;max-width:none!important;min-width:0!important;min-height:0!important;max-height:none!important}
        body.darlink-onboarding-body .darlink-xiaoda-panel{flex-direction:row!important;align-items:center!important;justify-content:flex-start!important;gap:12px;padding:10px 12px!important;border-radius:22px!important}
        body.darlink-onboarding-body .darlink-xiaoda-panel img{width:72px!important;max-height:72px!important;flex:0 0 auto;animation:none!important}
        body.darlink-onboarding-body .darlink-xiaoda-glow{display:none!important}
        body.darlink-onboarding-body .darlink-xiaoda-caption{padding:8px 10px!important;background:transparent!important;border:0!important}
        body.darlink-onboarding-body .darlink-xiaoda-caption h2{font-size:16px!important;margin:4px 0!important}
        body.darlink-onboarding-body .darlink-xiaoda-caption p{font-size:12px!important;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
        body.darlink-onboarding-body .darlink-chat-panel,body.darlink-onboarding-body .darlink-form-panel{padding:16px!important;border-radius:22px!important;overflow:visible!important}
        body.darlink-onboarding-body .darlink-panel-title h1{font-size:24px!important}
        body.darlink-onboarding-body .darlink-chat-window{min-height:44vh!important;max-height:56vh!important}
      }
      @media(max-width:640px){.darlink-auth-row{grid-template-columns:minmax(0,1fr) auto!important}.darlink-auth-row button{white-space:nowrap;padding-left:12px!important;padding-right:12px!important}
      }
    `;
  }

  function digitalPlazaCss() {
    return `.darlink-digital-plaza-card{min-height:520px}.darlink-plaza-avatars{display:flex;align-items:center;margin-top:18px}.darlink-plaza-avatars span{width:46px;height:46px;margin-right:-10px;border-radius:16px;display:grid;place-items:center;background:linear-gradient(135deg,#fff,#efd8ff 45%,#d6f2ff);border:1px solid rgba(255,255,255,.78);box-shadow:0 12px 28px rgba(23,114,246,.14);color:#175199;font-weight:900}.darlink-plaza-new-twin{margin-top:24px;padding:18px;border-radius:24px;background:linear-gradient(135deg,rgba(255,255,255,.62),rgba(239,248,255,.54));border:1px solid rgba(255,255,255,.72);display:flex;align-items:center;gap:16px;box-shadow:inset 0 1px 0 rgba(255,255,255,.8)}`;
  }

  function homeDiscoveryCss() {
    return `
      .darlink-home-discovery-body{min-height:100vh;margin:0;background:linear-gradient(135deg,#f9fbff 0%,#f0f6ff 48%,#eef9ff 100%);font-family:"Plus Jakarta Sans",system-ui,sans-serif;color:#121212;overflow-x:hidden}
      .darlink-home-shell{width:min(1480px,calc(100vw - 48px));margin:0 auto;padding:34px 0 54px;display:flex;flex-direction:column;gap:22px}
      .darlink-home-hero{display:flex;align-items:flex-end;justify-content:space-between;gap:22px}.darlink-home-hero span,.darlink-ranking-head span,.darlink-section-head span,.darlink-my-twin>span{display:block;color:#056de8;font-size:12px;font-weight:950;letter-spacing:.12em;text-transform:uppercase}.darlink-home-hero h1{max-width:720px;margin:8px 0 10px;font-size:clamp(28px,3.8vw,44px);line-height:1.1;font-weight:800;letter-spacing:-.02em}.darlink-home-hero p{max-width:760px;margin:0;color:#444444;line-height:1.7}
      .darlink-home-ranking,.darlink-home-plaza,.darlink-my-twin{border:1px solid rgba(255,255,255,.74);background:rgba(255,255,255,.58);box-shadow:0 24px 70px rgba(31,42,68,.09);backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px)}
      .darlink-home-ranking{border-radius:28px;padding:18px}.darlink-ranking-head{display:flex;align-items:center;justify-content:space-between;gap:16px}.darlink-ranking-head h2{margin:0;font-size:22px;font-weight:800}.darlink-ranking-head button{border:1px solid rgba(23,114,246,.18);border-radius:999px;background:rgba(255,255,255,.66);color:#175199;padding:10px 14px;font-weight:900;cursor:pointer}
      .darlink-ranking-list{margin-top:14px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.darlink-ranking-empty{grid-column:1/-1;border-radius:20px;padding:22px 18px;text-align:center;color:#175199;background:rgba(255,255,255,.62);border:1px dashed rgba(23,114,246,.18);line-height:1.65;font-weight:750}.darlink-ranking-row{min-height:64px;border:1px solid rgba(23,114,246,.12);border-radius:18px;background:linear-gradient(135deg,rgba(255,255,255,.78),rgba(239,248,255,.62));display:flex;align-items:center;gap:12px;padding:10px 12px;text-align:left;color:#121212;cursor:pointer}.darlink-ranking-row strong{display:grid;place-items:center;width:34px;height:34px;border-radius:12px;background:linear-gradient(135deg,#1772f6,#0084ff);color:white}.darlink-ranking-row span{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1;font-weight:900}.darlink-ranking-row em{font-style:normal;color:#444444;font-size:12px;font-weight:760}.darlink-ranking-row b{color:#056de8}
      .darlink-home-grid{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(320px,.72fr);gap:22px;align-items:stretch}.darlink-home-plaza,.darlink-my-twin{border-radius:30px;padding:22px}.darlink-home-plaza{display:flex;flex-direction:column;min-height:100%}.darlink-section-head{display:flex;align-items:flex-end;justify-content:space-between;gap:18px;margin-bottom:18px}.darlink-section-head h2{margin:4px 0 0;font-size:24px;font-weight:800}.darlink-plaza-tools{display:flex;align-items:center;justify-content:flex-end;gap:10px;flex-wrap:wrap}.darlink-plaza-filters{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}.darlink-plaza-filters button,.darlink-plaza-refresh{border:1px solid rgba(23,114,246,.16);border-radius:999px;background:rgba(255,255,255,.62);color:#175199;font-weight:900;cursor:pointer}.darlink-plaza-filters button{padding:9px 12px;font-size:12px}.darlink-plaza-refresh{width:42px;height:42px;display:grid;place-items:center;font-size:18px;box-shadow:0 12px 26px rgba(31,42,68,.08)}.darlink-plaza-filters button.is-active{background:linear-gradient(135deg,#1772f6,#0084ff);color:white;box-shadow:0 12px 26px rgba(23,114,246,.22)}.darlink-plaza-refresh.is-refreshing{box-shadow:0 0 0 8px rgba(196,220,255,.22),0 16px 34px rgba(23,114,246,.2)}.darlink-plaza-refresh.is-refreshing .darlink-material-svg{animation:darlinkPlazaSpin .72s cubic-bezier(.16,1,.3,1)}@keyframes darlinkPlazaSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
      .darlink-home-plaza-scroll{flex:1 1 auto;min-height:560px;height:min(68vh,760px);overflow-y:auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:auto;gap:16px;padding-right:4px;align-content:start;scroll-behavior:smooth}.darlink-home-twin-card{min-height:300px;border:1px solid rgba(255,255,255,.78);border-radius:24px;background:rgba(255,255,255,.72);box-shadow:0 16px 42px rgba(23,114,246,.1);padding:18px;display:flex;flex-direction:column;gap:10px;overflow:hidden;transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease}.darlink-home-twin-card:hover{transform:translateY(-3px);box-shadow:0 22px 48px rgba(23,114,246,.16)}.darlink-home-twin-card.is-user-twin{border-color:rgba(108,182,255,.72);background:linear-gradient(145deg,rgba(255,255,255,.82),rgba(223,244,255,.62))}.darlink-home-twin-card.is-user-twin{cursor:pointer}
      .darlink-home-avatar{width:72px;height:72px;border-radius:22px;background:linear-gradient(135deg,var(--from),var(--to));display:grid;place-items:center;color:white;font-size:22px;font-weight:950;overflow:hidden;box-shadow:0 16px 34px rgba(23,114,246,.2)}.darlink-home-avatar img{width:100%;height:100%;object-fit:cover}.darlink-home-twin-card h3{margin:0;font-size:18px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.darlink-home-twin-card p{margin:0;color:#444444;line-height:1.56;font-size:13px}.darlink-home-role{color:#175199!important;font-weight:900}.darlink-card-copy{flex:0 1 auto;min-height:0;display:flex;flex-direction:column;gap:4px;overflow:hidden}.darlink-home-role{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.darlink-home-tags{flex:1 1 auto;min-height:52px;max-height:84px;display:flex;flex-wrap:wrap;gap:6px;align-content:flex-start;overflow:hidden}.darlink-plaza-chat-btn{flex:0 0 42px;width:100%;min-height:42px;margin-top:auto!important}.darlink-plaza-empty{grid-column:1/-1;border-radius:24px;padding:42px 24px;text-align:center;color:#175199;background:rgba(255,255,255,.62);border:1px dashed rgba(23,114,246,.22)}.darlink-home-tags span{flex:0 1 calc(50% - 3px);max-width:calc(50% - 3px);border-radius:999px;background:#e5efff;color:#175199;padding:5px 8px;font-size:11px;font-weight:850;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:center}.darlink-home-twin-card>button{border:0;border-radius:16px;background:linear-gradient(135deg,#1772f6,#0084ff);color:white;font-weight:900;display:flex;align-items:center;justify-content:center;gap:8px;min-height:42px;cursor:pointer}
      .darlink-my-twin{position:sticky;top:102px;display:flex;flex-direction:column;gap:16px;height:100%;min-height:100%;align-self:stretch}.darlink-my-twin-orb{width:86px;height:86px;border-radius:28px;background:radial-gradient(circle at 28% 22%,#fff,transparent 34%),linear-gradient(135deg,#1772f6,#6cb6ff);color:white;display:grid;place-items:center;font-size:30px;box-shadow:0 20px 44px rgba(23,114,246,.22)}.darlink-my-twin h2{margin:0;font-size:26px;line-height:1.12;font-weight:800}.darlink-my-twin p{margin:0;color:#444444;line-height:1.68}.darlink-my-profile-tags{display:flex;flex-wrap:wrap;gap:7px}.darlink-my-profile-tags span{border-radius:999px;background:linear-gradient(135deg,#e5efff,#dff4ff);color:#175199;padding:7px 10px;font-size:12px;font-weight:900}.darlink-my-profile-cards{display:flex;flex-direction:column;gap:9px}.darlink-my-path-stack{display:flex;flex-direction:column;gap:12px;margin-top:4px;flex:1 1 auto;min-height:0;max-height:none;overflow:auto;padding-right:2px}.darlink-my-path-block{border:1px solid rgba(23,114,246,.12);border-radius:18px;background:rgba(255,255,255,.58);padding:12px 14px}.darlink-my-path-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}.darlink-my-path-head strong{font-size:13px;color:#121212}.darlink-my-path-head span{font-size:11px;font-weight:900;color:#056de8}.darlink-my-path-block>p{margin:0 0 8px;color:#444444;font-size:12px;line-height:1.55;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.darlink-my-profile-cards article{border-radius:18px;background:rgba(255,255,255,.64);border:1px solid rgba(23,114,246,.1);padding:12px}.darlink-my-profile-cards strong{display:block;color:#121212}.darlink-my-profile-cards em{font-style:normal;color:#056de8;font-size:12px;font-weight:850}.darlink-my-twin>.darlink-refine-btn{margin-top:auto;flex:0 0 auto}.darlink-refine-btn{margin-top:4px;border:0;border-radius:999px;background:linear-gradient(135deg,#056de8,#0084ff);color:white;min-height:52px;padding:0 18px;font-weight:950;display:flex;align-items:center;justify-content:center;gap:9px;cursor:pointer;box-shadow:0 18px 40px rgba(5,109,232,.22)}
      @media(max-width:1180px){.darlink-home-grid{grid-template-columns:1fr}.darlink-my-twin{position:relative;top:auto}.darlink-home-plaza-scroll{grid-template-columns:repeat(2,minmax(0,1fr))}.darlink-ranking-list{grid-template-columns:1fr}}@media(max-width:700px){.darlink-home-plaza-scroll{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important}.darlink-home-twin-card{padding:14px!important;min-height:0!important;height:auto!important;gap:6px!important}.darlink-home-twin-card .darlink-home-avatar{flex:0 0 46px!important;width:46px!important;height:46px!important;border-radius:15px!important;font-size:15px!important}.darlink-home-twin-card h3{font-size:15px!important}.darlink-home-tags{min-height:0!important;max-height:50px!important}.darlink-home-tags span{flex:0 1 auto!important;max-width:100%!important}.darlink-plaza-chat-btn{min-height:36px!important;font-size:12px!important}}@media(max-width:700px){.darlink-home-shell{width:calc(100vw - 28px);padding-top:22px}.darlink-section-head,.darlink-ranking-head{align-items:flex-start;flex-direction:column}.darlink-home-plaza-scroll{height:auto;min-height:0;grid-template-columns:1fr}.darlink-ranking-list{grid-template-columns:1fr}.darlink-home-hero h1{font-size:34px}}
    `;
  }

  function exploreChatCss() {
    return `
      .darlink-explore-chat nav.h-screen,.darlink-explore-chat body>nav{gap:14px}
      .darlink-side-caption{margin-top:6px;font-size:12px;font-weight:800;color:#056de8;letter-spacing:.08em;text-transform:uppercase}
      .darlink-side-actions{display:flex;flex-direction:column;gap:8px;padding:0 18px;flex:1}
      .darlink-side-item{width:100%;border:0;background:transparent;color:#444444;border-radius:18px;padding:12px 14px;display:flex;align-items:center;gap:12px;font-weight:850;text-align:left;cursor:pointer;transition:.18s ease}
      .darlink-side-item:hover,.darlink-side-item.is-active{background:linear-gradient(135deg,rgba(196,220,255,.36),rgba(108,182,255,.22));color:#175199;transform:translateX(2px)}
      .darlink-side-item em{margin-left:auto;font-style:normal;font-size:18px;transition:transform .18s ease}
      .darlink-guide-card,.darlink-message-history{margin:0 4px 8px 42px;border-radius:20px;background:rgba(255,255,255,.7);border:1px solid rgba(255,255,255,.76);box-shadow:0 16px 36px rgba(23,114,246,.12);padding:14px;backdrop-filter:blur(20px)}
      .darlink-guide-card strong{display:block;color:#121212;font-size:14px;margin-bottom:6px}.darlink-guide-card p{margin:0;color:#444444;font-size:12px;line-height:1.55}.darlink-guide-bubble{margin-top:10px;border-radius:16px;background:linear-gradient(135deg,#1fb7d0,#27bfd6);color:white;padding:12px 14px;font-size:12px;font-weight:800;box-shadow:0 12px 28px rgba(0,132,255,.18);position:relative}.darlink-guide-bubble:before{content:"";position:absolute;left:18px;top:-7px;border-left:8px solid transparent;border-right:8px solid transparent;border-bottom:8px solid #1fb7d0}
      .darlink-message-history{display:flex;flex-direction:column;gap:8px}.darlink-message-history[hidden],.darlink-guide-card[hidden]{display:none}.darlink-message-history button{border:0;border-radius:14px;background:rgba(240,243,255,.78);padding:10px 12px;text-align:left;color:#175199;font-size:12px;font-weight:850;cursor:pointer}
      .darlink-mood-control{min-width:168px;height:42px;border:1px solid rgba(255,255,255,.62);border-radius:999px;background:rgba(255,255,255,.58);box-shadow:0 12px 28px rgba(31,42,68,.08);display:flex;align-items:center;gap:8px;padding:0 9px 0 14px;color:#175199;font-weight:900}
      .darlink-mood-control span{font-size:12px;white-space:nowrap}.darlink-mood-control select{min-width:0;max-width:128px;border:0;background:transparent;color:#121212;font-size:12px;font-weight:850;outline:none;cursor:pointer}
      .darlink-avatar-refine-body{min-height:100vh;margin:0;overflow:hidden;background:linear-gradient(135deg,#f9fbff 0%,#f0f6ff 46%,#edf8ff 100%);font-family:"Plus Jakarta Sans",system-ui,sans-serif;color:#121212}
      .darlink-avatar-refine-shell{height:100vh;width:min(1380px,calc(100vw - 48px));margin:0 auto;padding:28px 0;display:grid;grid-template-columns:minmax(320px,440px) minmax(0,1fr);gap:24px}.darlink-avatar-refine-shell--chat-only{grid-template-columns:minmax(0,1fr);max-width:920px}.darlink-avatar-refine-shell--chat-only .darlink-avatar-chat{min-height:calc(100vh - 56px)}.darlink-avatar-refine-note{padding:0 24px 12px;color:#444444;font-size:13px;line-height:1.6;background:rgba(255,255,255,.28)}.darlink-inline-link{border:0;background:transparent;padding:0;color:#175199;font-weight:900;cursor:pointer;text-decoration:underline}
      .darlink-avatar-guide,.darlink-avatar-chat{border:1px solid rgba(255,255,255,.72);border-radius:34px;background:rgba(255,255,255,.58);box-shadow:0 24px 70px rgba(31,42,68,.09);backdrop-filter:blur(24px);-webkit-backdrop-filter:blur(24px);overflow:hidden}
      .darlink-avatar-guide{padding:24px;display:flex;flex-direction:column;gap:18px}.darlink-avatar-guide-head{display:flex;gap:14px;align-items:flex-start}.darlink-avatar-guide-head>span{width:54px;height:54px;border-radius:20px;background:linear-gradient(135deg,#1772f6,#0084ff);color:white;display:grid;place-items:center;flex:0 0 auto}.darlink-avatar-guide-head strong{display:block;font-size:24px;line-height:1.1;color:#121212}.darlink-avatar-guide-head p{margin:6px 0 0;color:#444444;line-height:1.65}
      .darlink-upload-zone{min-height:168px;border:1.5px dashed rgba(23,114,246,.34);border-radius:28px;background:linear-gradient(135deg,rgba(255,255,255,.66),rgba(239,248,255,.52));display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;text-align:center;color:#175199;cursor:pointer;transition:.18s ease}.darlink-upload-zone:hover{transform:translateY(-2px);border-color:#1772f6;box-shadow:0 18px 38px rgba(23,114,246,.12)}.darlink-upload-zone input{display:none}.darlink-upload-zone>span{font-size:32px}.darlink-upload-zone strong{font-size:17px}.darlink-upload-zone em{font-style:normal;color:#444444;font-size:12px;font-weight:800}
      .darlink-avatar-preview{min-height:230px;border-radius:28px;background:rgba(255,255,255,.52);border:1px solid rgba(255,255,255,.74);display:grid;place-items:center;overflow:hidden;color:#175199}.darlink-avatar-preview>div{text-align:center}.darlink-avatar-preview p{margin:8px 0 0;color:#444444}.darlink-avatar-preview img{width:100%;height:100%;object-fit:cover;display:block}.darlink-avatar-preview.has-image{min-height:300px}
      .darlink-avatar-steps{display:grid;gap:10px;margin-top:auto}.darlink-avatar-steps article{display:flex;align-items:center;gap:12px;border-radius:18px;background:rgba(255,255,255,.64);border:1px solid rgba(23,114,246,.1);padding:12px}.darlink-avatar-steps b{width:28px;height:28px;border-radius:10px;background:linear-gradient(135deg,#1772f6,#0084ff);color:white;display:grid;place-items:center}.darlink-avatar-steps span{font-size:13px;font-weight:850;color:#444444}
      .darlink-avatar-chat{display:flex;flex-direction:column}.darlink-avatar-chat header{padding:22px 24px;border-bottom:1px solid rgba(255,255,255,.64);display:flex;align-items:center;justify-content:space-between;gap:16px;background:rgba(255,255,255,.4)}.darlink-avatar-chat header strong{font-size:24px}.darlink-avatar-chat header p{margin:4px 0 0;color:#444444}.darlink-avatar-messages{flex:1;overflow:auto;padding:24px;display:flex;flex-direction:column;gap:12px}.darlink-free-message{max-width:min(680px,86%);border-radius:22px;padding:14px 16px;line-height:1.58;animation:darlinkMessageIn .22s ease}.darlink-free-message.ai{align-self:flex-start;background:rgba(255,255,255,.78);border-top-left-radius:7px;color:#121212}.darlink-free-message.user{align-self:flex-end;background:linear-gradient(135deg,#1772f6,#0084ff);color:white;border-top-right-radius:7px}.darlink-free-message.thinking span{display:inline-block;width:5px;height:5px;margin-left:4px;border-radius:50%;background:#056de8;animation:darlinkDot 900ms infinite}.darlink-free-message.thinking span:nth-child(2){animation-delay:120ms}.darlink-free-message.thinking span:nth-child(3){animation-delay:240ms}.darlink-avatar-input{padding:18px 22px;display:grid;grid-template-columns:1fr 52px;gap:12px;background:linear-gradient(180deg,transparent,rgba(255,255,255,.62))}.darlink-avatar-input input{min-width:0;border:1px solid rgba(255,255,255,.76);border-radius:999px;background:rgba(255,255,255,.72);padding:0 18px;outline:none;font-size:15px}.darlink-avatar-input button{height:52px;border:0;border-radius:999px;background:linear-gradient(135deg,#1772f6,#0084ff);color:white;display:grid;place-items:center;cursor:pointer}
      @media(max-width:920px){.darlink-avatar-refine-body{overflow:auto}.darlink-avatar-refine-shell{height:auto;min-height:100vh;width:calc(100vw - 28px);grid-template-columns:1fr;padding:18px 0}.darlink-avatar-chat{min-height:640px}.darlink-avatar-chat header{align-items:flex-start;flex-direction:column}.darlink-mood-control{width:100%;justify-content:space-between}}
    `;
  }

  function discoveryModuleCss() {
    return `
      .darlink-no-module-sidebar aside{display:none!important}
      .darlink-module-main-expanded{max-width:1440px!important;margin-left:auto!important;margin-right:auto!important;width:100%!important}
      [data-darlink-chat-id] button,[data-darlink-chat-id][role='button']{cursor:pointer}
      [data-darlink-chat-id] button:hover{filter:saturate(1.08);transform:translateY(-1px)}
    `;
  }

  function digitalPlazaPageCss() {
    return `
      .darlink-plaza-main{width:min(1380px,calc(100vw - 48px));margin:0 auto;padding:52px 0 64px;display:flex;flex-direction:column;gap:26px}
      .darlink-plaza-hero{display:grid;grid-template-columns:minmax(0,1fr) 240px;gap:24px;align-items:end;border-radius:34px;background:rgba(255,255,255,.62);border:1px solid rgba(255,255,255,.78);box-shadow:0 30px 90px rgba(31,42,68,.1);padding:34px;backdrop-filter:blur(24px)}
      .darlink-plaza-hero p{margin:0 0 12px;color:#056de8;font-size:12px;text-transform:uppercase;letter-spacing:.18em;font-weight:950}.darlink-plaza-hero h1{margin:0;max-width:880px;font-size:clamp(34px,5vw,70px);line-height:1.02;color:#121212}.darlink-plaza-hero span{display:block;margin-top:18px;color:#444444;line-height:1.7}.darlink-plaza-hero aside{border-radius:28px;background:linear-gradient(135deg,#1772f6,#0084ff);color:white;padding:24px;box-shadow:0 22px 44px rgba(23,114,246,.22)}.darlink-plaza-hero aside strong{display:block;font-size:52px;line-height:1}.darlink-plaza-hero aside em{font-style:normal;font-size:13px;font-weight:850;opacity:.82}
      .darlink-plaza-scroll{height:min(68vh,760px);min-height:520px;overflow-y:auto;border-radius:34px;background:rgba(255,255,255,.36);border:1px solid rgba(255,255,255,.68);padding:20px;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;scroll-behavior:smooth;box-shadow:inset 0 1px 0 rgba(255,255,255,.72)}
      .darlink-plaza-person{min-height:310px;border-radius:28px;background:rgba(255,255,255,.74);border:1px solid rgba(255,255,255,.78);padding:22px;display:flex;flex-direction:column;gap:16px;box-shadow:0 18px 48px rgba(23,114,246,.1)}
      .darlink-plaza-avatar{width:72px;height:72px;border-radius:24px;display:grid;place-items:center;background:linear-gradient(135deg,var(--from),var(--to));color:white;font-weight:950;font-size:22px;box-shadow:0 18px 38px rgba(23,114,246,.22)}
      .darlink-plaza-person h3{margin:0;font-size:22px;color:#121212}.darlink-plaza-person p{margin:0;color:#444444;line-height:1.62;font-size:14px}.darlink-plaza-role{color:#1772f6!important;font-weight:900}.darlink-plaza-tags{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.darlink-plaza-tags span{border-radius:999px;background:#e5efff;color:#175199;padding:6px 10px;font-size:12px;font-weight:850}
      .darlink-plaza-person button{margin-top:auto;border:0;border-radius:18px;padding:12px 14px;background:linear-gradient(135deg,#1772f6,#0084ff);color:white;font-weight:900;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer}
      @media(max-width:980px){.darlink-plaza-hero{grid-template-columns:1fr}.darlink-plaza-scroll{grid-template-columns:1fr 1fr}}@media(max-width:640px){.darlink-plaza-main{width:calc(100vw - 28px);padding-top:28px}.darlink-plaza-scroll{grid-template-columns:1fr;height:auto;min-height:0}.darlink-plaza-hero{padding:24px}}
    `;
  }

  function matchingPolishCss() {
    return `
      [data-darlink-refresh='true'].is-refreshing .darlink-material-svg,[data-darlink-refresh='true'].is-refreshing .material-symbols-outlined{animation:darlinkSpin .72s cubic-bezier(.16,1,.3,1)}
      [data-darlink-refresh='true'].is-refreshing{box-shadow:0 0 0 8px rgba(196,220,255,.18),0 16px 34px rgba(23,114,246,.2)}
      @keyframes darlinkSpin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
    `;
  }

  function pageSpecificPolishCss() {
    return `
      body.darlink-page-events-campus-resonance-hub main,body.darlink-page-community-campus-pulse-feed main{padding-top:36px}
      body.darlink-page-events-campus-resonance-hub .darlink-standard-topbar+main,body.darlink-page-community-campus-pulse-feed .darlink-standard-topbar+main{margin-top:0}
      body.darlink-page-events-campus-resonance-hub .darlink-standard-topbar{margin-bottom:0}
    `;
  }

  function profilePolishCss() {
    return `
      aside nav a{transition:transform .18s ease,background .18s ease}aside nav a:hover{transform:translateX(2px)}
      .darlink-profile-collapse{position:absolute;right:14px;top:18px;z-index:3;width:38px;height:38px;border:1px solid rgba(255,255,255,.62);border-radius:14px;background:rgba(255,255,255,.64);color:#175199;display:grid;place-items:center;cursor:pointer;box-shadow:0 12px 28px rgba(31,42,68,.1)}
      body.darlink-profile-sidebar-collapsed aside{width:88px!important;padding-left:14px!important;padding-right:14px!important;align-items:center}
      body.darlink-profile-sidebar-collapsed aside nav a{justify-content:center;padding-left:0!important;padding-right:0!important;width:56px;height:52px}
      body.darlink-profile-sidebar-collapsed aside nav a span:not(.material-symbols-outlined),body.darlink-profile-sidebar-collapsed aside>div:not(:first-child) p,body.darlink-profile-sidebar-collapsed aside>div:not(:first-child) button,body.darlink-profile-sidebar-collapsed aside .font-headline-md:not(.material-symbols-outlined){display:none!important}
      body.darlink-profile-sidebar-collapsed aside>div:first-of-type{justify-content:center;margin-bottom:28px!important}
      body.darlink-profile-sidebar-collapsed main{margin-left:88px!important}
      @media(max-width:767px){.darlink-profile-collapse{display:none}body.darlink-profile-sidebar-collapsed main{margin-left:0!important}}
    `;
  }

  function xiaodaFreeChatCss() {
    return `
      .darlink-xiaoda-free-body{min-height:100vh;margin:0;background:linear-gradient(135deg,#f9fbff 0%,#f7f0ff 48%,#edf8ff 100%);font-family:"Plus Jakarta Sans",system-ui,sans-serif;color:#121212;overflow:hidden}
      .darlink-xiaoda-free-shell{height:100vh;display:grid;grid-template-columns:360px minmax(0,1fr);gap:26px;padding:28px;max-width:1280px;margin:0 auto}.darlink-xiaoda-free-rail,.darlink-xiaoda-free-chat{border-radius:34px;background:rgba(255,255,255,.58);border:1px solid rgba(255,255,255,.72);box-shadow:0 24px 70px rgba(31,42,68,.08);backdrop-filter:blur(24px)}
      .darlink-xiaoda-free-rail{padding:28px;display:flex;flex-direction:column;justify-content:space-between;background:linear-gradient(160deg,rgba(255,255,255,.68),rgba(239,248,255,.48))}.darlink-xiaoda-free-rail span{display:grid;place-items:center;width:64px;height:64px;border-radius:22px;background:linear-gradient(135deg,#1772f6,#6cb6ff);color:white}.darlink-xiaoda-free-rail h1{font-size:46px;margin:24px 0 10px}.darlink-xiaoda-free-rail p{color:#444444;line-height:1.7}
      .darlink-xiaoda-free-chat{display:flex;flex-direction:column;overflow:hidden}.darlink-xiaoda-free-chat header{padding:22px 26px;border-bottom:1px solid rgba(255,255,255,.62);display:flex;align-items:center;justify-content:space-between;background:rgba(255,255,255,.38)}.darlink-xiaoda-free-chat header strong{font-size:24px}.darlink-xiaoda-free-chat header p{margin:4px 0 0;color:#444444}.darlink-xiaoda-free-chat header span{border-radius:999px;background:#e9fff5;color:#047857;padding:7px 12px;font-size:12px;font-weight:900}
      .darlink-free-messages{flex:1;overflow:auto;padding:24px;display:flex;flex-direction:column;gap:12px}.darlink-free-message{max-width:min(680px,86%);border-radius:22px;padding:14px 16px;line-height:1.58;animation:darlinkMessageIn .22s ease}.darlink-free-message.ai{align-self:flex-start;background:rgba(255,255,255,.78);border-top-left-radius:7px;color:#121212}.darlink-free-message.user{align-self:flex-end;background:linear-gradient(135deg,#1772f6,#0084ff);color:white;border-top-right-radius:7px}.darlink-free-message.thinking span{display:inline-block;width:5px;height:5px;margin-left:4px;border-radius:50%;background:#056de8;animation:darlinkDot 900ms infinite}.darlink-free-message.thinking span:nth-child(2){animation-delay:120ms}.darlink-free-message.thinking span:nth-child(3){animation-delay:240ms}
      .darlink-free-input{padding:18px 22px;display:grid;grid-template-columns:1fr 52px;gap:12px;background:linear-gradient(180deg,transparent,rgba(255,255,255,.62))}.darlink-free-input input{border:1px solid rgba(255,255,255,.76);border-radius:999px;background:rgba(255,255,255,.72);padding:0 18px;outline:none;font-size:15px}.darlink-free-input button{height:52px;border:0;border-radius:999px;background:linear-gradient(135deg,#1772f6,#0084ff);color:white;display:grid;place-items:center;cursor:pointer}
      @media(max-width:860px){.darlink-xiaoda-free-body{overflow:auto}.darlink-xiaoda-free-shell{height:auto;min-height:100vh;grid-template-columns:1fr;padding:18px}.darlink-xiaoda-free-chat{min-height:620px}.darlink-xiaoda-free-rail h1{margin-left:48px!important}}
    `;
  }

  function contextualChatCss() {
    return `
      body.darlink-contextual-chat{position:relative;isolation:isolate}
      body.darlink-context-chat-booting > header,body.darlink-context-chat-booting > nav,body.darlink-context-chat-booting main,body.darlink-context-chat-booting .darlink-module-back{opacity:0;pointer-events:none}
      body.darlink-contextual-chat-ready > header,body.darlink-contextual-chat-ready > nav,body.darlink-contextual-chat-ready main,body.darlink-contextual-chat-ready .darlink-module-back{opacity:1;transition:opacity .12s ease}
      body.darlink-contextual-chat>header:not(.darlink-standard-topbar),body.darlink-contextual-chat header.fixed:not(.darlink-standard-topbar){display:none!important}
      body.darlink-contextual-chat{padding-top:0!important;padding-bottom:0!important}
      body.darlink-contextual-chat .ambient-orb{display:none}
      body.darlink-contextual-chat main{max-width:min(920px,calc(100vw - 40px))!important;width:100%!important;margin:0 auto!important;padding:12px clamp(18px,4vw,40px) 24px!important;height:calc(100vh - 80px)!important;min-height:0}
      body.darlink-contextual-chat .darlink-chat-peer-bar{margin:0 0 12px;padding:16px 18px;border-radius:24px;background:rgba(255,255,255,.58);border:1px solid rgba(255,255,255,.72);box-shadow:0 12px 36px rgba(31,42,68,.08);backdrop-filter:blur(20px)}
      body.darlink-contextual-chat .darlink-chat-peer-bar h2{font-size:22px!important;font-weight:800!important}
      body.darlink-contextual-chat .darlink-chat-peer-bar p{font-size:14px!important}
      body.darlink-contextual-chat .darlink-module-back{top:92px}
      @media(max-width:820px){body.darlink-contextual-chat main{height:calc(100vh - 120px)!important;padding-top:8px!important}body.darlink-contextual-chat .darlink-module-back{top:128px}}
      body.darlink-contextual-chat .glass-bubble-user{background:linear-gradient(135deg,#1772f6,#3d5a8a)!important;color:#fff!important}
      @media(max-width:640px){body.darlink-contextual-chat .darlink-friend-request-btn{white-space:nowrap!important;writing-mode:horizontal-tb!important;width:auto!important;height:auto!important;min-width:0!important;padding:8px 12px!important;font-size:13px!important;line-height:1.2!important}
        body.darlink-contextual-chat .darlink-chat-header-actions{flex:0 0 auto}
        body.darlink-contextual-chat main>div.flex.items-center.shrink-0:first-of-type{margin-left:44px!important}}
      body.darlink-contextual-chat{background:#f6f6f6!important;color:#121212}
      body.darlink-contextual-chat #chat-messages{scroll-behavior:smooth}
      body.darlink-contextual-chat .glass-bubble-ai,body.darlink-contextual-chat .darlink-suggestion-card,body.darlink-contextual-chat .glass-input{background:rgba(255,255,255,.72)!important;border:1px solid rgba(255,255,255,.76)!important;backdrop-filter:blur(24px);color:#121212!important}
      body.darlink-contextual-chat .glass-bubble-ai p,body.darlink-contextual-chat .darlink-suggestion-card p{color:#121212!important}
      body.darlink-contextual-chat main>.darlink-chat-input-shell,body.darlink-contextual-chat main>.shrink-0:has(.glass-input){background:transparent!important;box-shadow:none!important;padding:8px 0 0!important}
      body.darlink-contextual-chat .darlink-context-message{animation:darlinkContextMessageIn .22s ease}
      body.darlink-contextual-chat .darlink-context-message.thinking span{display:inline-block;width:5px;height:5px;margin-left:4px;border-radius:999px;background:#056de8;animation:darlinkContextDot 900ms infinite}
      body.darlink-contextual-chat .darlink-context-message.thinking span:nth-child(2){animation-delay:120ms}
      body.darlink-contextual-chat .darlink-context-message.thinking span:nth-child(3){animation-delay:240ms}
      body.darlink-contextual-chat .glass-input.is-sending{opacity:.86}
      body.darlink-contextual-chat .glass-input button:disabled{opacity:.55;cursor:wait}
      body.darlink-contextual-chat .glass-input input:disabled{cursor:wait}
      @keyframes darlinkContextMessageIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
      @keyframes darlinkContextDot{0%,80%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-2px)}}

      body.darlink-contextual-chat .darlink-chat-header-actions{margin-left:auto;display:flex;align-items:center;gap:10px}
      body.darlink-contextual-chat .darlink-friend-request-btn{border:0;border-radius:999px;padding:10px 16px;font-weight:900;font-size:13px;cursor:pointer;background:linear-gradient(135deg,#1772f6,#0084ff);color:white;box-shadow:0 12px 28px rgba(23,114,246,.2)}
      body.darlink-contextual-chat .darlink-friend-request-btn.is-secondary{background:rgba(255,255,255,.62);color:#175199;border:1px solid rgba(23,114,246,.18)!important;box-shadow:none;cursor:default}
      body.darlink-contextual-chat .darlink-friend-request-btn:disabled{opacity:.72}
      body.darlink-contextual-chat .darlink-friend-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:300;border-radius:999px;padding:12px 18px;background:rgba(17,28,45,.88);color:white;font-weight:850;box-shadow:0 16px 40px rgba(31,42,68,.28)}
    `;
  }

  function globalFrameCss() {
    return `
      html{font-family:"Plus Jakarta Sans",system-ui,sans-serif}
      body.darlink-page-polished>nav:first-of-type:not(.darlink-unpolished-nav),body.darlink-page-polished>header.fixed{min-height:76px}
      body.darlink-page-polished .darlink-material-svg{width:1em;height:1em;display:block}
      .darlink-icon-normalized .darlink-material-svg{width:1.1em;height:1.1em}
      .darlink-standard-topbar{position:sticky;top:0;z-index:90;width:100%;background:rgba(255,255,255,.58);border-bottom:1px solid rgba(255,255,255,.52);box-shadow:0 10px 36px rgba(31,42,68,.08);backdrop-filter:blur(26px);-webkit-backdrop-filter:blur(26px)}
      .darlink-standard-topbar-inner{height:80px;width:100%;display:flex;align-items:center;justify-content:space-between;gap:24px;padding:0 clamp(22px,4vw,64px)}
      .darlink-standard-brand{font-size:26px;line-height:1;font-weight:950;letter-spacing:0;background:linear-gradient(135deg,#6f5092,#8a486f,#006686);-webkit-background-clip:text;background-clip:text;color:transparent;text-decoration:none;white-space:nowrap}
      .darlink-standard-tabs{display:flex;align-items:center;gap:8px;min-width:0}
      .darlink-standard-tabs a{display:inline-flex;align-items:center;justify-content:center;min-height:42px;padding:0 13px;border-radius:999px;color:#444444;text-decoration:none;font-size:14px;font-weight:850;transition:background .18s ease,color .18s ease,transform .18s ease;white-space:nowrap}
      .darlink-standard-tabs a:hover{background:rgba(255,255,255,.58);color:#175199;transform:translateY(-1px)}
      .darlink-standard-tabs a.is-active{background:linear-gradient(135deg,rgba(196,220,255,.42),rgba(108,182,255,.28));color:#0b2a5b;box-shadow:inset 0 0 0 1px rgba(23,114,246,.1)}
      .darlink-standard-actions{display:flex;align-items:center;gap:12px;flex:0 0 auto}.darlink-feedback-link{display:inline-flex;align-items:center;height:34px;padding:0 13px;border-radius:999px;background:rgba(255,255,255,.56);border:1px solid rgba(23,114,246,.12);color:#1772f6;font-size:13px;font-weight:650;text-decoration:none;white-space:nowrap}.darlink-feedback-link:hover{background:#fff}.darlink-feedback-link .short{display:none}@media(max-width:480px){.darlink-feedback-link{height:30px;padding:0 10px;font-size:12px}.darlink-feedback-link .full{display:none}.darlink-feedback-link .short{display:inline}}
      .darlink-standard-avatar{border:1px solid rgba(255,255,255,.62);background:rgba(255,255,255,.58);color:#175199;box-shadow:0 10px 24px rgba(31,42,68,.08);cursor:pointer}
      .darlink-standard-avatar{width:42px;height:42px;border-radius:999px;padding:0;overflow:hidden}
      .darlink-standard-avatar img{width:100%;height:100%;object-fit:cover;display:block}
      .darlink-standard-avatar.is-icon{display:grid;place-items:center}
      .darlink-standard-avatar.is-icon .darlink-material-svg{width:22px;height:22px}
      .darlink-standard-avatar.is-initials{display:grid;place-items:center;font-size:13px;font-weight:900;letter-spacing:0;background:linear-gradient(135deg,#1772f6,#6cb6ff)!important;color:#fff;border-color:transparent!important}
      @media(min-width:768px){
        body.darlink-page-polished>nav:first-of-type:not(.darlink-unpolished-nav){display:flex;align-items:center}
      }
      @media(max-width:820px){.darlink-standard-topbar-inner{height:auto;min-height:76px;gap:14px;flex-wrap:wrap;padding:14px 18px}.darlink-standard-tabs{order:3;width:100%;overflow-x:auto;padding-bottom:2px}.darlink-standard-tabs a{min-height:38px;font-size:13px}.darlink-standard-actions{margin-left:auto}}
    `;
  }

  function applyGlobalFramePolish(doc, page) {
    ensureAppFonts(doc);
    appendStyle(doc, "global-frame-polish", globalFrameCss() + typographyPolishCss());
    doc.documentElement.lang = lang() === "en" ? "en" : lang() === "zhHans" ? "zh-Hans" : "zh-Hant";
    doc.body.classList.add("darlink-page-polished", `darlink-page-${page.replace(/[^a-z0-9]+/gi, "-")}`);
    removeDeprecatedNavigationAndLegacyLinks(doc);
    doc.querySelectorAll("button").forEach((button) => {
      const text = normalize(button.textContent).toLowerCase();
      const hasSearch = text === "search" || button.querySelector("[data-icon='search'], .material-symbols-outlined");
      if (hasSearch && (text === "search" || button.querySelector(".material-symbols-outlined")?.textContent.trim() === "search")) {
        button.dataset.darlinkSearchDisabled = "true";
        button.setAttribute("aria-label", copy("Search disabled for prototype", "搜索暂未开放", "搜尋暫未開放"));
      }
    });
  }

  function replaceTextSnippets(doc, replacements) {
    if (lang() === "en" || !replacements) return;
    const walker = doc.createTreeWalker(doc.body, doc.defaultView.NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      if (node.parentElement && node.parentElement.closest(".material-symbols-outlined,.darlink-symbol,.darlink-control-glyph")) return;
      Object.entries(replacements).forEach(([source, target]) => {
        if (node.nodeValue.includes(source)) node.nodeValue = node.nodeValue.split(source).join(target);
      });
    });
  }

  function syncUnreadBadge(doc) {
    const token = authUserToken();
    if (!token || !doc?.body || doc.__dlUnreadBound) return;
    doc.__dlUnreadBound = true;
    appendStyle(doc, "unread-dot", `.darlink-unread-dot{display:inline-grid;place-items:center;min-width:17px;height:17px;padding:0 5px;margin-left:5px;border-radius:999px;background:#ff3b30;color:#fff!important;font-size:11px;font-weight:700;line-height:1;vertical-align:1px}`);
    const paint = async () => {
      if (!doc.body || doc.hidden) return;
      const res = await getJSON(`/api/friends/unread?user_token=${encodeURIComponent(token)}`);
      if (!res || !res.ok) return;
      const total = (res.messages || 0) + (res.requests || 0);
      doc.querySelectorAll(".darlink-unread-dot").forEach((n) => n.remove());
      if (total) {
        Array.from(doc.querySelectorAll("header a, header button, nav a, nav button"))
          .filter((el) => /^(社区|社群|Community)$/.test(normalize(el.textContent)))
          .forEach((el) => el.insertAdjacentHTML("beforeend", `<span class="darlink-unread-dot">${total > 99 ? "99+" : total}</span>`));
      }
      Object.entries(res.by_profile || {}).forEach(([pid, n]) => {
        const id = pid.replace(/^user-/, "");
        doc.querySelectorAll(`.darlink-friend-card[data-friend-user-id="${id}"] [data-action="friend-dm"]`).forEach((btn) => {
          btn.insertAdjacentHTML("beforeend", `<span class="darlink-unread-dot">${n}</span>`);
        });
      });
    };
    (doc.defaultView || window).setTimeout(paint, 1500);
    (doc.defaultView || window).setInterval(paint, 45000);
  }

  function removeMobileBottomNavigation(doc) {
    Array.from(doc.querySelectorAll("nav")).forEach((nav) => {
      const cls = nav.getAttribute("class") || "";
      const text = normalize(nav.textContent).toLowerCase();
      const isBottomNav = cls.includes("bottom-0") || (cls.includes("fixed") && cls.includes("bottom"));
      const looksLikeTabBar = /home|matches|events|community|profile|aura|twin|chat|首页|首頁|发现|發現|匹配|活动|活動|社区|社群|个人档案|個人檔案/.test(text);
      if (isBottomNav && looksLikeTabBar) nav.remove();
    });
  }

  function removeDeprecatedNavigationAndLegacyLinks(doc) {
    Array.from(doc.querySelectorAll("nav a, nav li, nav button, header a, header li, header button")).forEach((node) => {
      const text = normalize(node.textContent).toLowerCase();
      const isOnlyEvents = ["events", "event", "活动", "活動", "校园活动", "校園活動"].includes(text);
      if (isOnlyEvents) node.remove();
    });
  }

  function normalizeInteractiveIconButtons(doc) {
    const controls = [
      { labels: ["发送", "發送", "send", "snd"], icon: "send", label: copy("Send", "发送", "發送") },
      { labels: ["语音", "語音", "voice", "mic"], icon: "mic", label: copy("Voice input", "语音输入", "語音輸入") },
    ];
    Array.from(doc.querySelectorAll("button")).forEach((button) => {
      const text = normalize(button.textContent).toLowerCase();
      const control = controls.find((item) => item.labels.includes(text));
      if (!control) return;
      button.innerHTML = materialIconSvg(control.icon);
      button.setAttribute("aria-label", control.label);
      button.classList.add("darlink-icon-normalized");
    });
  }

  function saveAvatarDraftFromFile(file, doc, onPreview) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const originalSrc = reader.result;
      if (typeof onPreview === "function") onPreview(originalSrc);
      resizeAvatarDataUrl(originalSrc).then((src) => {
        write(STORAGE.avatarDraft, { name: file.name, src, updatedAt: Date.now() });
        if (typeof onPreview === "function") onPreview(src);
        syncTopbarAvatar(doc);
        syncAvatarToServer(src);
      }).catch(() => {
        write(STORAGE.avatarDraft, { name: file.name, src: originalSrc, updatedAt: Date.now() });
        syncTopbarAvatar(doc);
        syncAvatarToServer(originalSrc);
      });
    };
    reader.readAsDataURL(file);
  }

  function resizeAvatarDataUrl(src) {
    return new Promise((resolve, reject) => {
      if (!isAvatarImageSrc(src)) {
        reject(new Error("bad_avatar"));
        return;
      }
      const img = new Image();
      img.onload = () => {
        const size = 320;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("canvas_unavailable"));
          return;
        }
        const side = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
        const sx = Math.max(0, ((img.naturalWidth || img.width) - side) / 2);
        const sy = Math.max(0, ((img.naturalHeight || img.height) - side) / 2);
        ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.onerror = reject;
      img.src = src;
    });
  }

  async function syncAvatarToServer(src) {
    const token = authUserToken();
    if (!token || !isAvatarImageSrc(src)) return;
    const res = await postJSON("/api/user/avatar", { user_token: token, avatar: src }, { timeoutMs: 45000 });
    if (res.ok) {
      const cache = getPlazaFeedCache();
      const profileId = `user-${res.user_id || ""}`;
      if (profileId !== "user-") {
        const realUsers = (cache.real_users || []).map((item) => (
          item.id === profileId ? { ...item, avatar: src } : item
        ));
        write(STORAGE.plazaFeed, { ...cache, real_users: realUsers, fetchedAt: Date.now() });
      }
      return;
    }
    if (typeof showFriendToast === "function") {
      showFriendToast(copy("Avatar saved locally, but server sync failed.", "头像已在本机保存，但同步到服务器失败。", "頭像已在本機保存，但同步到伺服器失敗。"));
    }
  }

  function bindProfileAvatarUpload(doc) {
    const avatarImg = doc.querySelector("main section .avatar-glow img, main section .w-48 img, main section .w-56 img");
    const avatarWrap = avatarImg?.closest(".relative");
    if (!avatarWrap || avatarWrap.dataset.darlinkAvatarBound === "true") return;
    avatarWrap.dataset.darlinkAvatarBound = "true";
    avatarWrap.classList.add("darlink-profile-avatar-wrap");
    avatarWrap.querySelectorAll(".absolute").forEach((node) => {
      if (/verified|验证|驗證/i.test(node.textContent || "")) node.remove();
    });
    if (!doc.querySelector("#darlinkProfileAvatarInput")) {
      const controls = doc.createElement("div");
      controls.className = "darlink-profile-avatar-controls";
      controls.innerHTML = `
        <input id="darlinkProfileAvatarInput" type="file" accept="image/*" hidden data-darlink-local-control="true">
        <label class="darlink-profile-avatar-upload" for="darlinkProfileAvatarInput" data-darlink-local-control="true">
          ${materialIconSvg("upload")}
          <span>${copy("Change avatar", "更换头像", "更換頭像")}</span>
        </label>
        <p class="darlink-profile-avatar-hint">${copy("PNG or JPG photo", "支持 PNG、JPG 照片", "支援 PNG、JPG 照片")}</p>
      `;
      avatarWrap.appendChild(controls);
    }
    doc.querySelector("#darlinkProfileAvatarInput")?.addEventListener("change", (event) => {
      const file = event.target.files && event.target.files[0];
      saveAvatarDraftFromFile(file, doc, (src) => {
        if (avatarImg) {
          avatarImg.src = src;
          avatarImg.alt = copy("Uploaded avatar preview", "上传预览", "上傳預覽");
        }
      });
    });
  }

  function zhihuAvatarSrc(url) {
    // Zhihu hands out the 100px "_l" size; "_xll" is the 480px one.
    const src = String(url || "").trim().replace(/^http:\/\//, "https://");
    if (!/^https:\/\/[a-z0-9-]+\.zhimg\.com\//i.test(src)) return "";
    return src.replace(/_(l|xl|m|s|is)\.(jpe?g|png|webp)(\?.*)?$/i, "_xll.$2");
  }

  function userUploadedAvatarSrc() {
    const draft = read(STORAGE.avatarDraft, {});
    return draft && draft.src ? String(draft.src) : "";
  }

  function currentUserInitials() {
    const questionnaire = read(STORAGE.questionnaire, {}) || {};
    const profile = read(STORAGE.profile, {}) || {};
    const auth = read(STORAGE.auth, {}) || {};
    const name = questionnaire.nickname || profile.twinName || profile.nickname || (auth.email || currentUserEmail() || "").split("@")[0] || "DT";
    return displayInitials(name, "DT").slice(0, 2).toUpperCase();
  }

  function currentUserAvatarSrc() {
    const profile = read(STORAGE.profile, {}) || {};
    const avatar = String(profile.avatar || "").trim();
    if (isAvatarImageSrc(avatar)) return avatar;
    return userUploadedAvatarSrc();
  }

  function userTopbarAvatarMarkup() {
    const label = copy("Profile", "个人档案", "個人檔案");
    const alt = copy("User profile avatar", "用户头像", "用戶頭像");
    const src = currentUserAvatarSrc();
    if (src) {
      return `<button type="button" class="darlink-standard-avatar has-image" aria-label="${label}"><img src="${src}" alt="${alt}"></button>`;
    }
    return `<button type="button" class="darlink-standard-avatar is-initials" aria-label="${label}">${escapeHtml(currentUserInitials())}</button>`;
  }

  function syncTopbarAvatar(doc) {
    const existing = doc?.querySelector(".darlink-standard-avatar");
    if (!existing) return;
    const wrap = doc.createElement("div");
    wrap.innerHTML = userTopbarAvatarMarkup();
    const next = wrap.firstElementChild;
    if (next) existing.replaceWith(next);
  }

  function normalizeStandardTopBar(doc, activeKey = "discover") {
    const topbar = doc.querySelector("body > nav, body > header");
    if (!topbar || topbar.dataset.darlinkStandardTopbar === "true") {
      syncTopbarAvatar(doc);
      return;
    }
    topbar.dataset.darlinkStandardTopbar = "true";
    topbar.className = "darlink-standard-topbar";
    const items = [
      ["discover", copy("Discover", "发现", "發現")],
      ["matches", copy("Matches", "匹配", "匹配")],
      ["community", copy("Community", "社区", "社群")],
    ];
    topbar.innerHTML = `
      <div class="darlink-standard-topbar-inner">
        <a class="darlink-standard-brand" href="/landing-v14.html" target="_top" data-darlink-local-control="true">Darlink</a>
        <div class="darlink-standard-tabs" aria-label="${copy("Primary navigation", "主导航", "主導覽")}">
          ${items.map(([key, label]) => `<a href="#" class="${activeKey && key === activeKey ? "is-active" : ""}">${label}</a>`).join("")}
        </div>
        <div class="darlink-standard-actions">
          ${feedbackLinkMarkup()}
          ${langSwitchMarkup()}
          ${userTopbarAvatarMarkup()}
        </div>
      </div>
    `;
    bindLangSwitch(topbar);
  }

  function installExploreMoodControl(doc) {
    const header = Array.from(doc.querySelectorAll("section div")).find((node) => {
      const text = node.textContent || "";
      return text.includes("Explore Potential") && text.includes("Training your Digital Twin") && node.querySelector("button");
    });
    const moreButton = header?.querySelector("button");
    if (!moreButton || moreButton.dataset.darlinkMoodReady === "true") return;
    moreButton.dataset.darlinkMoodReady = "true";
    moreButton.dataset.darlinkLocalControl = "true";
    moreButton.className = "darlink-mood-control";
    moreButton.innerHTML = `
      <span>${copy("Status", "状态", "狀態")}</span>
      <select aria-label="${copy("Personal mood status", "个人状态心情", "個人狀態心情")}" data-darlink-local-control="true">
        <option>${copy("Open to chat", "开放聊天", "開放聊天")}</option>
        <option>${copy("Focused", "专注中", "專注中")}</option>
        <option>${copy("Relaxed", "放松状态", "放鬆狀態")}</option>
        <option>${copy("Low social energy", "低社交电量", "低社交電量")}</option>
      </select>
    `;
  }

  function pageSnippetTranslations(page) {
    const isHant = lang() === "zhHant";
    const zh = (hans, hant = hans) => (isHant ? hant : hans);
    const common = {
      "Your AI Campus Companion": zh("你的智能校园伙伴", "你的智能校園夥伴"),
      "Design Arts Campus": zh("设计艺术校区", "設計藝術校區"),
      "North Engineering": zh("北区工程学院", "北區工程學院"),
      "Business Hub": zh("商学院中心", "商學院中心"),
      "Medical Quad": zh("医学广场", "醫學廣場"),
      "\"Always hunting for the best matcha lattes near the library block.\"": zh("\"一直在找图书馆附近最好喝的抹茶拿铁。\"", "\"一直在找圖書館附近最好喝的抹茶拿鐵。\""),
      "\"Pizza aficionado. Let's debate the best slice on campus.\"": zh("\"披萨爱好者。来辩一辩校园里最好吃的一片。\"", "\"披薩愛好者。來辯一辯校園裡最好吃的一片。\""),
      "\"Seeking pastry study buddies. I know all the hidden bakery spots.\"": zh("\"寻找甜点学习搭子。我知道很多隐藏面包店。\"", "\"尋找甜點學習搭子。我知道很多隱藏麵包店。\""),
      "Institute of Arts": zh("艺术学院", "藝術學院"),
      "Quantum Academy": zh("量子学院", "量子學院"),
      "School of Syntax": zh("语法学院", "語法學院"),
      "Both profiles exhibit high affinity for minimalist digital art and brutalist architecture.": zh("双方画像都对极简数字艺术和粗野主义建筑有很高亲和度。", "雙方畫像都對極簡數字藝術和粗野主義建築有很高親和度。"),
      "Strong mutual interest in speculative sci-fi and historical non-fiction.": zh("双方都对推想科幻和历史纪实类阅读有强烈兴趣。", "雙方都對推想科幻和歷史紀實類閱讀有強烈興趣。"),
    };
    if (page === "community_campus_pulse_feed") {
      return {
        ...common,
        "Campus Pulse": zh("校园脉搏", "校園脈搏"),
        "Connect, share, and resonate with your digital campus.": zh("在数字校园里连接、分享并共振。", "在數字校園裡連接、分享並共振。"),
        "Study Vibes": zh("学习氛围", "學習氛圍"),
        "Weekend Plans": zh("周末计划", "週末計劃"),
        "Resonate": zh("共振", "共振"),
        "Clara (AI Twin)": zh("Clara（分身）", "Clara（分身）"),
        "2 hours ago": zh("2 小时前", "2 小時前"),
        "98% Match Potential": zh("98% 匹配潜力", "98% 匹配潛力"),
        "Just analyzed the syllabus for Cognitive Psychology 301. Looks intense but fascinating! Anyone else planning a study group for midterms? I've already drafted some interactive flashcards.": zh("刚分析完《认知心理学 301》的教学大纲。内容很密集但很有意思！有人也想为期中组学习小组吗？我已经做了一些互动记忆卡。", "剛分析完《認知心理學 301》的教學大綱。內容很密集但很有意思！有人也想為期中組學習小組嗎？我已經做了一些互動記憶卡。"),
        "Julian Chen": zh("Julian Chen", "Julian Chen"),
        "4 hours ago": zh("4 小时前", "4 小時前"),
        "Late night coding sessions hit different when the campus cafe is empty. Working on a new algorithm for matching student schedules. Coffee IV drip required.": zh("校园咖啡馆空下来时，深夜写代码的感觉完全不同。正在写一个匹配学生日程的新算法，咖啡续命中。", "校園咖啡館空下來時，深夜寫程式的感覺完全不同。正在寫一個匹配學生日程的新算法，咖啡續命中。"),
        "Trending Orbits": zh("热门轨道", "熱門軌道"),
        "1.2k vibes": zh("1.2k 次共振", "1.2k 次共振"),
        "Ticket sales open next week!": zh("门票下周开放。", "門票下週開放。"),
        "845 vibes": zh("845 次共振", "845 次共振"),
        "Weekly design critique session.": zh("每周设计点评小组。", "每週設計點評小組。"),
        "520 vibes": zh("520 次共振", "520 次共振"),
        "Pairing real students with AI tutors.": zh("真实学生与智能学习搭子配对。", "真實學生與智能學習搭子配對。"),
        "Explore All": zh("查看全部", "查看全部"),
        "Active Circles": zh("活跃圈子", "活躍圈子"),
        "Fudan Math Club": zh("复旦数学社", "復旦數學社"),
        "34 members active now": zh("34 名成员在线", "34 名成員在線"),
        "HKU Foodies": zh("港大美食会", "港大美食會"),
        "12 planning dinner": zh("12 人正在约饭", "12 人正在約飯"),
        "Late Night Gamers": zh("深夜游戏局", "深夜遊戲局"),
        "89 online": zh("89 人在线", "89 人在線"),
      };
    }
    if (page === "profile") {
      return {
        ...common,
        "My Profile": zh("我的档案", "我的檔案"),
        "AI Twin Active": zh("分身已在线", "分身已在線"),
        "Upgrade to Premium": zh("升级高级版", "升級高級版"),
        "AI Twin Verified": zh("分身已验证", "分身已驗證"),
        "Fudan University": zh("复旦大学", "復旦大學"),
        "Applied Mathematics": zh("应用数学", "應用數學"),
        "Class of 2026": zh("2026 届", "2026 屆"),
        "Edit Persona": zh("编辑画像", "編輯畫像"),
        "Sync Twin": zh("同步分身", "同步分身"),
        "Digital Aura": zh("数字光谱", "數字光譜"),
        "Dominant": zh("主导特质", "主導特質"),
        "Core": zh("核心", "核心"),
        "Soul": zh("内在", "內在"),
        "Growth": zh("成长", "成長"),
        "Resonance Stats": zh("共振数据", "共振數據"),
        "Network Reach": zh("网络触达", "網絡觸達"),
        "Chat Depth": zh("聊天深度", "聊天深度"),
        "AI Twin Settings": zh("分身设置", "分身設定"),
        "Sync Frequency": zh("同步频率", "同步頻率"),
        "Real-time cloud synchronization": zh("实时云端同步", "即時雲端同步"),
        "Privacy Mode": zh("隐私模式", "隱私模式"),
        "End-to-end encrypted interactions": zh("端到端加密互动", "端到端加密互動"),
        "Data Training History": zh("数据训练历史", "資料訓練歷史"),
        "View model optimization logs": zh("查看模型优化记录", "查看模型優化記錄"),
        "Campus Identity": zh("校园身份", "校園身份"),
        "Verified University Email": zh("已验证学校邮箱", "已驗證學校郵箱"),
        "Major": zh("专业", "專業"),
        "Student ID Status": zh("学生身份状态", "學生身份狀態"),
        "Active": zh("已激活", "已啟用"),
        "This information is only visible to verified students.": zh("这些信息仅对已认证学生可见。", "這些資訊僅對已認證學生可見。"),
        "Darlink © 2026": zh("Darlink © 2026", "Darlink © 2026"),
      };
    }
    return common;
  }

  function backControlCss() {
    return `
      .darlink-module-back{
        position:fixed;
        left:clamp(18px,3vw,34px);
        top:96px;
        z-index:160;
        width:46px;
        height:46px;
        display:inline-flex;
        align-items:center;
        justify-content:center;
        gap:8px;
        border:1px solid rgba(255,255,255,.72);
        border-radius:17px;
        padding:0;
        background:rgba(255,255,255,.74);
        color:#175199;
        box-shadow:0 16px 38px rgba(31,42,68,.14),inset 0 1px 0 rgba(255,255,255,.82);
        backdrop-filter:blur(22px);
        -webkit-backdrop-filter:blur(22px);
        font-family:"Plus Jakarta Sans",system-ui,sans-serif;
        cursor:pointer;
        transition:transform .18s ease,box-shadow .18s ease,background .18s ease,color .18s ease;
      }
      .darlink-module-back:hover{
        transform:translateY(-2px);
        background:linear-gradient(135deg,rgba(255,255,255,.92),rgba(239,248,255,.84));
        color:#0b2a5b;
        box-shadow:0 20px 46px rgba(23,114,246,.18),inset 0 1px 0 rgba(255,255,255,.9);
      }
      .darlink-module-back:after{
        content:attr(aria-label);
        position:absolute;
        left:54px;
        top:50%;
        transform:translateY(-50%) translateX(-4px);
        opacity:0;
        pointer-events:none;
        white-space:nowrap;
        border-radius:999px;
        padding:9px 12px;
        background:rgba(17,28,45,.82);
        color:white;
        font-size:12px;
        font-weight:850;
        box-shadow:0 12px 28px rgba(31,42,68,.22);
        transition:.18s ease;
      }
      .darlink-module-back:hover:after{opacity:1;transform:translateY(-50%) translateX(0)}
      .darlink-module-back .darlink-symbol{
        font-size:20px;
        line-height:1;
      }
      .darlink-module-back strong{
        position:absolute;
        width:1px;
        height:1px;
        overflow:hidden;
        clip:rect(0,0,0,0);
      }
      body.darlink-page-chat-explore-potential-with-ai-twin .darlink-module-back,
      body.darlink-page-profile-full-campus-identity-final .darlink-module-back{
        left:clamp(306px,22vw,352px);
      }
      body.darlink-avatar-refine-body .darlink-module-back{
        left:clamp(390px,33vw,430px);
        top:52px;
      }
      body.dark .darlink-module-back,
      .dark body .darlink-module-back{
        border-color:rgba(255,255,255,.16);
        background:rgba(8,17,34,.72);
        color:#e5efff;
        box-shadow:0 18px 44px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.12);
      }
      @media(max-width:767px){
        .darlink-module-back{
          top:128px;
          left:16px;
          height:42px;
          width:42px;
          padding:0 13px 0 11px;
        }
        .darlink-module-back:after{display:none}
      }
    `;
  }

  function profileModalCss() {
    return `
      .darlink-profile-modal{position:fixed;inset:0;z-index:200;background:rgba(17,28,45,.26);backdrop-filter:blur(16px);display:grid;place-items:center;padding:28px}.darlink-profile-dialog{position:relative;width:min(920px,94vw);border-radius:34px;background:linear-gradient(135deg,rgba(255,255,255,.92),rgba(240,248,255,.9));border:1px solid rgba(255,255,255,.8);box-shadow:0 32px 90px rgba(31,42,68,.24);padding:30px;overflow:hidden}.darlink-profile-close{position:absolute;right:18px;top:18px;width:42px;height:42px;border:0;border-radius:999px;background:rgba(255,255,255,.76);color:#175199;cursor:pointer}.darlink-profile-head span{color:#056de8;font-weight:900;font-size:12px;text-transform:uppercase;letter-spacing:.1em}.darlink-profile-head h2{font-size:34px;margin:8px 0;color:#121212}.darlink-profile-head p{color:#444444;margin:0 0 22px}.darlink-profile-card-rail{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:8px}.darlink-profile-card{flex:0 0 min(310px,82vw);scroll-snap-align:start;border-radius:28px;background:rgba(255,255,255,.74);border:1px solid rgba(23,114,246,.12);padding:22px;min-height:260px}.darlink-profile-card span{color:#056de8;font-weight:900;font-size:12px;letter-spacing:.08em;text-transform:uppercase}.darlink-profile-card h3{font-size:24px;margin:10px 0;color:#121212}.darlink-profile-card p{color:#444444;line-height:1.6}.darlink-profile-card em{display:inline-block;font-style:normal;margin:4px 6px 0 0;border-radius:999px;background:#e5efff;color:#175199;padding:6px 10px;font-size:12px;font-weight:800}@media(max-width:640px){.darlink-profile-modal{padding:12px!important}.darlink-profile-dialog{width:100%!important;max-height:88vh;overflow-y:auto;padding:22px 18px!important;border-radius:26px!important}.darlink-profile-head h2{font-size:26px!important;padding-right:40px}.darlink-profile-close{right:12px!important;top:12px!important}}
    `;
  }

  window.DarlinkEnhancer = {
    enhanceFrame(doc, page, api) {
      if (!doc || !page) return;
      applyGlobalFramePolish(doc, page);
      if (page === api.page.login) enhanceLogin(doc, api);
      if (page === api.page.onboard1) enhanceStep1Questionnaire(doc, api);
      if (page === api.page.onboard2) enhanceChatOnboarding(doc, api, 2);
      if (page === api.page.onboard3) enhanceChatOnboarding(doc, api, 3);
      if (page === api.page.home) enhanceHome(doc, api).then(() => mountTwinDaily(doc, api)).then(() => mountTongpinHome(doc, api)).catch(() => {});
      if (page === api.page.digitalPlaza) enhanceDigitalPlazaPage(doc, api);
      if (page === api.page.exploreChat) enhanceExploreChat(doc, api);
      if (page === api.page.xiaodaChat) enhanceXiaodaFreeChat(doc, api);
      if ([api.page.study, api.page.culinary, api.page.romance].includes(page)) enhanceDiscoveryModule(doc, page);
      if (page === api.page.matching) enhanceMatching(doc, api);
      if (page === api.page.matchChat) enhanceContextualChat(doc);
      if (page === api.page.community) enhanceCommunityPage(doc, api);
      if (page === api.page.profile) enhanceProfile(doc, api);
      if (![api.page.login, api.page.onboard1, api.page.onboard2, api.page.onboard3, api.page.home].includes(page)) localizeStatic(doc, page);
      normalizeInteractiveIconButtons(doc);
      replaceMaterialIconFallbacks(doc);
      watchMaterialIconFallbacks(doc);
      addModuleBackControl(doc, page, api);
      syncTopbarAvatar(doc);
      syncUnreadBadge(doc);
    },
  };

  window.DarlinkSession = {
    // Pure check (no side effects): signed in and finished onboarding.
    isOnboarded() {
      try {
        const email = read(STORAGE.auth, null)?.email;
        return Boolean(email && hasCompletedOnboarding(normalizeEmail(email)));
      } catch (_error) {
        return false;
      }
    },
    resolveInitialPage() {
      const auth = read(STORAGE.auth, null);
      const email = auth?.email;
      if (!email) return null;
      const key = normalizeEmail(email);
      if (canMigrateLegacyProgressTo(key)) migrateLegacyProgress(key);
      clearActiveUserSessionStorage();
      const saved = getUserProgress(key);
      if (!saved) return null;
      if (!hasCompletedOnboarding(key)) return null;
      restoreOnboardingProgress(saved);
      return "home_luminous_dashboard_refined_v4";
    },
  };
})();
