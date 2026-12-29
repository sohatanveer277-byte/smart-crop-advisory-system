(function (global) {
  const DEMO_TOKEN = "demo-mode-token";
  const DEMO_USERS_KEY = "smartcropDemoUsers";
  const DEMO_POSTS_KEY = "smartcropDemoForumPosts";

  const staticMeta = document.querySelector('meta[name="smartcrop-mode"]');
  const isStaticMode =
    window.location.protocol === "file:" ||
    window.location.hostname.endsWith(".github.io") ||
    /\.html$/i.test(window.location.pathname) ||
    staticMeta?.content === "static";

  const queryApi = new URLSearchParams(window.location.search).get("api");
  if (queryApi) {
    localStorage.setItem("smartcropApiBase", queryApi.replace(/\/+$/, ""));
  }

  const apiBase = isStaticMode
    ? localStorage.getItem("smartcropApiBase") || "http://127.0.0.1:5000"
    : window.location.origin;

  function appRoute(page) {
    if (!isStaticMode) {
      return `/${page}`;
    }
    const baseUrl = new URL(window.location.href);
    if (!baseUrl.pathname.endsWith("/") && !/\.html$/i.test(baseUrl.pathname)) {
      baseUrl.pathname += "/";
    }
    return new URL(`${page}.html`, baseUrl.href).href;
  }

  function isDemoSession() {
    return isStaticMode && localStorage.getItem("token") === DEMO_TOKEN;
  }

  function startDemoSession(farmer) {
    const profile = farmer || {
      name: "Demo Farmer",
      phone: "+91 98765 43210",
      village: "Hyderabad",
    };
    localStorage.setItem("token", DEMO_TOKEN);
    localStorage.setItem("farmerPhone", profile.phone);
    localStorage.setItem("farmerName", profile.name);
    localStorage.setItem("farmerVillage", profile.village);
  }

  const SUPPORTED_CROPS = [
    "rice",
    "wheat",
    "maize",
    "potato",
    "tomato",
    "cotton",
    "soybean",
    "sugarcane",
  ];

  const CROP_PROFILES = {
    rice: { temperature: 28, humidity: 80, soil_ph: 6.0 },
    wheat: { temperature: 22, humidity: 55, soil_ph: 6.5 },
    maize: { temperature: 26, humidity: 65, soil_ph: 6.2 },
    potato: { temperature: 20, humidity: 70, soil_ph: 5.8 },
    tomato: { temperature: 24, humidity: 60, soil_ph: 6.4 },
    cotton: { temperature: 30, humidity: 50, soil_ph: 6.8 },
    soybean: { temperature: 25, humidity: 60, soil_ph: 6.3 },
    sugarcane: { temperature: 29, humidity: 75, soil_ph: 6.5 },
  };

  const CROP_CALENDARS = {
    rice: [
      { day: 0, event: "Land preparation & sowing", icon: "🌱" },
      { day: 7, event: "Germination check & gap filling", icon: "🔍" },
      { day: 21, event: "1st Weeding & thinning", icon: "🌿" },
      { day: 30, event: "1st Nitrogen top dressing (Urea)", icon: "💊" },
      { day: 45, event: "Irrigation scheduling review", icon: "💧" },
      { day: 55, event: "Pest & disease scouting", icon: "🐛" },
      { day: 60, event: "2nd Nitrogen top dressing", icon: "💊" },
      { day: 75, event: "Panicle initiation – stop weeding", icon: "🌾" },
      { day: 90, event: "Flowering / pollination phase", icon: "🌸" },
      { day: 105, event: "Grain filling – reduce irrigation", icon: "🌾" },
      { day: 120, event: "Harvesting", icon: "🚜" },
    ],
    wheat: [
      { day: 0, event: "Land preparation & sowing", icon: "🌱" },
      { day: 10, event: "Germination & emergence check", icon: "🔍" },
      { day: 25, event: "1st Irrigation (Crown Root Initiation)", icon: "💧" },
      { day: 35, event: "1st Nitrogen top dressing", icon: "💊" },
      { day: 45, event: "2nd Irrigation (Tillering stage)", icon: "💧" },
      { day: 60, event: "Rust & aphid scouting", icon: "🐛" },
      { day: 70, event: "3rd Irrigation (Jointing)", icon: "💧" },
      { day: 80, event: "Herbicide application if needed", icon: "🧪" },
      { day: 95, event: "Flowering phase – avoid waterlogging", icon: "🌸" },
      { day: 110, event: "Grain filling stage", icon: "🌾" },
      { day: 135, event: "Harvesting", icon: "🚜" },
    ],
    maize: [
      { day: 0, event: "Land preparation & sowing", icon: "🌱" },
      { day: 7, event: "Germination check", icon: "🔍" },
      { day: 20, event: "1st Weeding & thinning", icon: "🌿" },
      { day: 30, event: "1st Nitrogen top dressing", icon: "💊" },
      { day: 40, event: "2nd Irrigation", icon: "💧" },
      { day: 50, event: "Stem borer scouting", icon: "🐛" },
      { day: 60, event: "2nd Nitrogen top dressing", icon: "💊" },
      { day: 70, event: "Tasseling / Silking phase", icon: "🌸" },
      { day: 85, event: "Grain filling", icon: "🌽" },
      { day: 100, event: "Harvesting", icon: "🚜" },
    ],
    tomato: [
      { day: 0, event: "Nursery sowing", icon: "🌱" },
      { day: 25, event: "Transplanting to main field", icon: "🏡" },
      { day: 35, event: "Staking & training", icon: "🪵" },
      { day: 40, event: "1st Fertilizer application", icon: "💊" },
      { day: 50, event: "Pest & disease check (blight, whitefly)", icon: "🐛" },
      { day: 60, event: "Flowering – foliar spray", icon: "🌸" },
      { day: 70, event: "Fruit set – potassium application", icon: "🍅" },
      { day: 80, event: "1st Harvest (continues for 4–6 weeks)", icon: "🚜" },
    ],
    cotton: [
      { day: 0, event: "Soil preparation & sowing", icon: "🌱" },
      { day: 15, event: "Germination check & gap filling", icon: "🔍" },
      { day: 30, event: "1st Weeding & thinning", icon: "🌿" },
      { day: 45, event: "Nitrogen top dressing", icon: "💊" },
      { day: 60, event: "Bollworm scouting & pheromone traps", icon: "🐛" },
      { day: 75, event: "Squaring stage – potassium application", icon: "💊" },
      { day: 90, event: "Flowering phase", icon: "🌸" },
      { day: 110, event: "Boll development", icon: "☁️" },
      { day: 140, event: "1st Picking (hand harvest)", icon: "🚜" },
      { day: 160, event: "2nd Picking", icon: "🚜" },
    ],
    potato: [
      { day: 0, event: "Seed preparation & planting", icon: "🌱" },
      { day: 15, event: "Emergence check", icon: "🔍" },
      { day: 25, event: "Earthing up & 1st fertilizer", icon: "⛏️" },
      { day: 35, event: "2nd Irrigation", icon: "💧" },
      { day: 45, event: "Late blight spray", icon: "🧪" },
      { day: 60, event: "Tuber bulking – stop nitrogen", icon: "🥔" },
      { day: 75, event: "Haulm cutting (if needed)", icon: "✂️" },
      { day: 90, event: "Harvesting", icon: "🚜" },
    ],
    soybean: [
      { day: 0, event: "Seed inoculation & sowing", icon: "🌱" },
      { day: 10, event: "Germination check", icon: "🔍" },
      { day: 20, event: "Weeding", icon: "🌿" },
      { day: 35, event: "Foliar micro-nutrient spray", icon: "🧪" },
      { day: 50, event: "Flowering – avoid stress", icon: "🌸" },
      { day: 65, event: "Pod filling stage", icon: "🫘" },
      { day: 90, event: "Harvesting", icon: "🚜" },
    ],
    sugarcane: [
      { day: 0, event: "Planting setts", icon: "🌱" },
      { day: 20, event: "Germination check & gap filling", icon: "🔍" },
      { day: 45, event: "1st Weeding & earthing up", icon: "🌿" },
      { day: 60, event: "Nitrogen top dressing", icon: "💊" },
      { day: 90, event: "De-trashing & irrigation", icon: "💧" },
      { day: 120, event: "Grand growth phase – fertilizer", icon: "💊" },
      { day: 180, event: "Maturity assessment – stop irrigation", icon: "🔍" },
      { day: 330, event: "Harvesting", icon: "🚜" },
    ],
  };

  function buildJsonResponse(payload, status = 200, isDemo = true) {
    return {
      ok: status >= 200 && status < 300,
      status,
      isDemo,
      async json() {
        return payload;
      },
    };
  }

  function readDemoUsers() {
    try {
      return JSON.parse(localStorage.getItem(DEMO_USERS_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function readDemoPosts() {
    try {
      const existing = localStorage.getItem(DEMO_POSTS_KEY);
      if (existing) return JSON.parse(existing);
    } catch {
      // ignore parse errors and return defaults
    }
    const seed = [
      {
        id: 1,
        title: "Yellow leaves on early-stage wheat crop?",
        body: "Noticed mild yellowing on lower leaves 25 days after sowing. Soil pH is around 6.8. Should I apply first urea top dressing now?",
        photo_b64: null,
        tags: "wheat, fertilizer, irrigation",
        created_at: "2026-09-20 09:30:00",
        author: "Ramesh Kumar",
        village: "Warangal",
        replies: [
          {
            id: 1,
            body: "Yes, Crown Root Initiation (around day 21–25) is the right window for first irrigation followed by nitrogen top dressing.",
            is_expert: 1,
            created_at: "2026-09-20 11:00:00",
            author: "Dr. Ananya Rao",
            village: "AgriAI Extension",
          },
        ],
      },
      {
        id: 2,
        title: "Best mulching material for tomato in dry weather",
        body: "Humidity dropped below 40% this week in our village. Looking for practical mulching options.",
        photo_b64: null,
        tags: "tomato, irrigation",
        created_at: "2026-09-22 14:15:00",
        author: "Suresh Patel",
        village: "Nizamabad",
        replies: [],
      },
    ];
    localStorage.setItem(DEMO_POSTS_KEY, JSON.stringify(seed));
    return seed;
  }

  function formatYmd(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, "0");
    const d = String(dateObj.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function formatTimestamp(dateObj) {
    return `${formatYmd(dateObj)} ${String(dateObj.getHours()).padStart(2, "0")}:${String(
      dateObj.getMinutes()
    ).padStart(2, "0")}:00`;
  }

  function handleDemoRequest(path, options = {}) {
    const method = (options.method || "GET").toUpperCase();
    let body = {};
    if (options.body) {
      try {
        body = JSON.parse(options.body);
      } catch {
        return buildJsonResponse({ error: "Invalid JSON body" }, 400);
      }
    }

    const url = new URL(path, "https://demo.local");
    const pathname = url.pathname;

    if (pathname === "/api/verify") {
      return buildJsonResponse({ valid: false, demo: true }, 200);
    }

    if (pathname === "/api/crops") {
      return buildJsonResponse({ supported_crops: SUPPORTED_CROPS }, 200);
    }

    if (pathname === "/api/register" && method === "POST") {
      const name = String(body.name || "").trim();
      const phone = String(body.phone || "").trim();
      const village = String(body.village || "").trim();
      const password = String(body.password || "");
      if (!name || !phone || !village || !password) {
        return buildJsonResponse({ error: "All fields are required" }, 400);
      }
      if (password.length < 6) {
        return buildJsonResponse({ error: "Password must be at least 6 characters" }, 400);
      }
      const users = readDemoUsers();
      if (users.some((u) => u.phone === phone)) {
        return buildJsonResponse({ error: "Phone number already registered" }, 409);
      }
      users.push({ name, phone, village, password });
      localStorage.setItem(DEMO_USERS_KEY, JSON.stringify(users));
      return buildJsonResponse({
        success: true,
        demo: true,
        message: "Account created in Static Demo Mode",
      });
    }

    if (pathname === "/api/login" && method === "POST") {
      const phone = String(body.phone || "").trim();
      const password = String(body.password || "");
      const users = readDemoUsers();
      const matched = users.find((u) => u.phone === phone && u.password === password);
      if (matched) {
        return buildJsonResponse({
          success: true,
          demo: true,
          token: DEMO_TOKEN,
          farmer: {
            name: matched.name,
            phone: matched.phone,
            village: matched.village,
          },
        });
      }
      return buildJsonResponse(
        {
          error:
            "Backend server is offline. Register a demo account or click 'Continue in Demo Mode' below.",
        },
        401
      );
    }

    if (pathname === "/api/recommend" && method === "POST") {
      const temperature = Number(body.temperature);
      const humidity = Number(body.humidity);
      const soilPh = Number(body.soil_ph);
      if ([temperature, humidity, soilPh].some((v) => Number.isNaN(v))) {
        return buildJsonResponse({ error: "Invalid numeric inputs" }, 400);
      }
      const recommendations = Object.entries(CROP_PROFILES)
        .map(([crop, profile]) => {
          const tempScore = Math.max(0, 4 - Math.abs(temperature - profile.temperature) / 5);
          const humScore = Math.max(0, 3 - Math.abs(humidity - profile.humidity) / 15);
          const phScore = Math.max(0, 3 - Math.abs(soilPh - profile.soil_ph) / 0.7);
          const matchScore = Math.round((tempScore + humScore + phScore) * 10) / 10;
          return { crop, match_score: matchScore, max_score: 10 };
        })
        .sort((a, b) => b.match_score - a.match_score)
        .slice(0, 5);
      return buildJsonResponse({ recommendations }, 200);
    }

    if (pathname === "/api/advisory" && method === "POST") {
      const temp = Number(body.temperature);
      const humidity = Number(body.humidity);
      const soilPh = Number(body.soil_ph);
      const issues = [];
      const suggestions = [];
      if (temp > 35) {
        issues.push("Temperature too high");
        suggestions.push("Irrigate more frequently and avoid midday watering");
      } else if (temp < 15) {
        issues.push("Temperature too low");
        suggestions.push("Reduce watering and monitor for slow growth");
      }
      if (humidity < 40) {
        issues.push("Low humidity");
        suggestions.push("Use mulching to retain moisture");
      }
      if (soilPh < 5.5) {
        issues.push("Soil too acidic");
        suggestions.push("Add lime gradually after checking dosage");
      } else if (soilPh > 7.5) {
        issues.push("Soil too alkaline");
        suggestions.push("Add compost or organic matter");
      }
      return buildJsonResponse({
        status: issues.length ? "Needs Attention" : "Optimal",
        issues,
        suggestions,
      });
    }

    if (pathname === "/api/ai-advisory" && method === "POST") {
      const crop = body.crop || "crop";
      const location = body.location || "your area";
      const question = (body.question || "Give practical farming advice.").trim();
      const temp = Number(body.temperature);
      const humidity = Number(body.humidity);
      const soilPh = Number(body.soil_ph);
      const notes = [`For ${crop} in ${location}, here is a practical answer to: ${question}`];
      if (!Number.isNaN(temp)) {
        if (temp > 35) {
          notes.push("Temperature is high, so irrigate in the early morning and reduce heat stress.");
        } else if (temp < 15) {
          notes.push("Temperature is on the lower side, so avoid overwatering and watch for slow growth.");
        }
      }
      if (!Number.isNaN(humidity) && humidity < 40) {
        notes.push("Humidity is low, so mulching can help retain soil moisture.");
      }
      if (!Number.isNaN(soilPh)) {
        if (soilPh < 5.5) {
          notes.push("Soil is acidic, so lime can help correct pH over time.");
        } else if (soilPh > 7.5) {
          notes.push("Soil is alkaline, so compost and organic matter can improve nutrient uptake.");
        }
      }
      notes.push("Inspect the field twice a week for pests, leaf discoloration, and water stress.");
      return buildJsonResponse({ advisory: notes.join(" "), provider: "static-demo-fallback" });
    }

    if (pathname === "/api/crop-calendar" && method === "POST") {
      const crop = String(body.crop || "").trim().toLowerCase();
      if (!CROP_CALENDARS[crop]) {
        return buildJsonResponse({ error: `Crop '${crop}' not supported.` }, 400);
      }
      let sowingDate = new Date();
      if (body.sowing_date) {
        const parts = String(body.sowing_date).split("-").map(Number);
        if (parts.length !== 3 || parts.some(Number.isNaN)) {
          return buildJsonResponse({ error: "Invalid sowing_date format. Use YYYY-MM-DD." }, 400);
        }
        sowingDate = new Date(parts[0], parts[1] - 1, parts[2]);
      }
      const timeline = CROP_CALENDARS[crop].map((entry) => {
        const target = new Date(sowingDate.getTime());
        target.setDate(target.getDate() + entry.day);
        return {
          day: entry.day,
          date: formatYmd(target),
          week: Math.floor(entry.day / 7) + 1,
          event: entry.event,
          icon: entry.icon,
        };
      });
      return buildJsonResponse({
        crop,
        sowing_date: formatYmd(sowingDate),
        harvest_date: timeline[timeline.length - 1].date,
        total_days: timeline[timeline.length - 1].day,
        timeline,
      });
    }

    if (pathname === "/api/community/posts" && method === "GET") {
      const tag = (url.searchParams.get("tag") || "").trim().toLowerCase();
      const posts = readDemoPosts()
        .filter((p) => !tag || (p.tags || "").toLowerCase().includes(tag))
        .map((p) => ({
          id: p.id,
          title: p.title,
          body: p.body,
          photo_b64: p.photo_b64,
          tags: p.tags,
          created_at: p.created_at,
          author: p.author,
          village: p.village,
          reply_count: (p.replies || []).length,
        }));
      return buildJsonResponse(posts, 200);
    }

    if (pathname === "/api/community/posts" && method === "POST") {
      if (!body.title || !body.body) {
        return buildJsonResponse({ error: "title and body are required" }, 400);
      }
      const posts = readDemoPosts();
      const nextId = posts.reduce((m, p) => Math.max(m, p.id), 0) + 1;
      posts.unshift({
        id: nextId,
        title: String(body.title).trim(),
        body: String(body.body).trim(),
        photo_b64: body.photo_b64 || null,
        tags: String(body.tags || "").trim(),
        created_at: formatTimestamp(new Date()),
        author: localStorage.getItem("farmerName") || "Demo Farmer",
        village: localStorage.getItem("farmerVillage") || "Local Farm",
        replies: [],
      });
      localStorage.setItem(DEMO_POSTS_KEY, JSON.stringify(posts));
      return buildJsonResponse({ id: nextId, message: "Post created (Demo Mode)" }, 201);
    }

    const postDetailMatch = pathname.match(/^\/api\/community\/posts\/(\d+)$/);
    if (postDetailMatch && method === "GET") {
      const postId = Number(postDetailMatch[1]);
      const post = readDemoPosts().find((p) => p.id === postId);
      if (!post) return buildJsonResponse({ error: "Post not found" }, 404);
      return buildJsonResponse({ post, replies: post.replies || [] }, 200);
    }

    const replyMatch = pathname.match(/^\/api\/community\/posts\/(\d+)\/replies$/);
    if (replyMatch && method === "POST") {
      const postId = Number(replyMatch[1]);
      if (!String(body.body || "").trim()) {
        return buildJsonResponse({ error: "body is required" }, 400);
      }
      const posts = readDemoPosts();
      const post = posts.find((p) => p.id === postId);
      if (!post) return buildJsonResponse({ error: "Post not found" }, 404);
      post.replies = post.replies || [];
      const replyId = post.replies.reduce((m, r) => Math.max(m, r.id), 0) + 1;
      post.replies.push({
        id: replyId,
        body: String(body.body).trim(),
        is_expert: 0,
        created_at: formatTimestamp(new Date()),
        author: localStorage.getItem("farmerName") || "Demo Farmer",
        village: localStorage.getItem("farmerVillage") || "Local Farm",
      });
      localStorage.setItem(DEMO_POSTS_KEY, JSON.stringify(posts));
      return buildJsonResponse({ id: replyId, message: "Reply added (Demo Mode)" }, 201);
    }

    if (pathname === "/api/weather" || pathname === "/api/disease") {
      return buildJsonResponse(
        {
          error:
            "This live API requires the Flask server running locally (python3 app.py) with API keys configured in .env.",
        },
        503
      );
    }

    return buildJsonResponse({ error: "Endpoint unavailable in Static Demo Mode" }, 503);
  }

  async function apiFetch(path, options) {
    if (isDemoSession()) {
      return handleDemoRequest(path, options);
    }
    try {
      const response = await fetch(`${apiBase}${path}`, options);
      response.isDemo = false;
      return response;
    } catch (err) {
      if (isStaticMode) {
        return handleDemoRequest(path, options);
      }
      throw err;
    }
  }

  global.SmartCropClient = {
    DEMO_TOKEN,
    isStaticMode,
    apiBase,
    appRoute,
    isDemoSession,
    startDemoSession,
    apiFetch,
  };
})(window);
