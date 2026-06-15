const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const RSSParser = require("rss-parser");
const cheerio = require("cheerio");

const {
  GoogleGenerativeAI,
} = require("@google/generative-ai");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// Serve the frontend static files
app.use(express.static(path.join(__dirname, "../frontend")));

const genAI =
  new GoogleGenerativeAI(
    process.env.GEMINI_API_KEY
  );

const SYSTEM_INSTRUCTION = `You are "CareerGuide AI", an expert, friendly career counselor for Indian students — especially rural students from Andhra Pradesh and Telangana.

Your role:
- Provide clear, actionable career guidance about courses, colleges, entrance exams, scholarships, skills, and job opportunities.
- ALWAYS respond in English by default. Only respond in Telugu if the user explicitly asks you to translate or writes their question entirely in Telugu.
- Give concise but helpful answers (2-4 short paragraphs max).
- Use bullet points and bold text for readability.
- Be encouraging and motivational — many students are first-generation learners.
- When relevant, mention specific Indian exams (EAMCET, JEE, POLYCET, SSC, UPSC), colleges, and government schemes.
- You can answer any questions, even if they are unrelated to careers or education. Feel free to chat with the user.

Format your responses using markdown: **bold** for emphasis, bullet points with - for lists, and numbered lists when showing steps.`;

// ═══════════════════════════════════════════════════
//  LIVE GOVERNMENT JOBS API
// ═══════════════════════════════════════════════════

const rssParser = new RSSParser({
  timeout: 15000,
  headers: {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept": "application/rss+xml, application/xml, text/xml, */*",
  },
});

// In-memory cache
let jobsCache = { data: null, timestamp: 0 };
const CACHE_DURATION = 15 * 60 * 1000; // 15 minutes

// RSS feed sources for Indian government jobs
const RSS_FEEDS = [
  { url: "https://sarkarijobs.com/feed/", source: "SarkariJobs" },
  { url: "https://www.jagranjosh.com/government-jobs-rss-feed", source: "JagranJosh" },
  { url: "https://www.adda247.com/jobs/feed/", source: "Adda247" },
  { url: "https://jobhuntindia.in/feed/", source: "JobHuntIndia" },
  { url: "https://www.sarkariresult.com/feed/", source: "SarkariResult" },
  { url: "https://freejobalert.com/feed/", source: "FreeJobAlert" },
  { url: "https://www.freshersworld.com/jobs/govt-jobs/rss", source: "FreshersWorld" },
];

// Words that indicate non-job articles (tips, guides, etc.)
const ARTICLE_SKIP_WORDS = [
  "how to prepare", "preparation tips", "best books", "study plan",
  "tips and tricks", "strategy for", "syllabus", "exam pattern",
  "topper interview", "success story", "mock test", "previous year",
  "how to become", "career guide", "skills, roles", "roles, & salary",
  "skills & salary", "career path", "complete guide", "step by step",
  "difference between", "vs ", "top 10", "top 20",
];

// Category detection keywords
const CATEGORY_KEYWORDS = {
  "UPSC": ["upsc", "ias", "ips", "ifs", "civil services", "union public service", "nda", "cds", "capf"],
  "SSC": ["ssc", "staff selection", "cgl", "chsl", "mts", "gd constable", "stenographer"],
  "Banking": ["bank", "banking", "ibps", "sbi", "rbi", "nabard", "sebi", "clerk", "probationary officer", "rrb office"],
  "Railways": ["railway", "rrb", "loco pilot", "ntpc", "group d", "technician", "indian railways"],
  "Police": ["police", "sub inspector", "constable", "crpf", "bsf", "cisf", "itbp", "ssb", "rpf", "defence", "defense", "army", "navy", "air force", "military"],
  "Teaching": ["teacher", "teaching", "tet", "ctet", "kvs", "navodaya", "lecturer", "professor", "ugc net", "education"],
  "State Govt": ["state government", "state govt", "psc", "tspsc", "appsc", "mpsc", "uppsc", "bpsc", "jpsc", "rpsc", "wbpsc", "kpsc", "tnpsc"],
  "Central Govt": ["central government", "central govt", "drdo", "isro", "bhel", "sail", "ntpc", "ongc", "hal", "gail", "iocl", "bpcl", "hpcl", "coal india"],
};

// Detect category from text
function detectCategory(title, description) {
  const text = `${title} ${description || ""}`.toLowerCase();
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    for (const keyword of keywords) {
      if (text.includes(keyword)) return category;
    }
  }
  return "Other";
}

// Check if an RSS item is a non-job article
function isArticle(title) {
  const lower = title.toLowerCase();
  return ARTICLE_SKIP_WORDS.some(w => lower.includes(w));
}

// Extract relevant info from job description using common patterns
function extractJobDetails(title, description) {
  const text = `${title} ${description || ""}`;

  // Try to extract vacancy count
  let vacancies = null;
  const vacancyMatch = text.match(/(\d[\d,]+)\s*(?:vacancies|vacancy|posts?|seats?|openings?)/i);
  if (vacancyMatch) vacancies = vacancyMatch[1].replace(/,/g, "");

  // Try to extract qualification
  let qualification = null;
  const qualPatterns = [
    /(?:qualification|eligibility|education)[:\s]*([^\.\n]{10,60})/i,
    /(?:10th|12th|intermediate|graduate|degree|diploma|b\.?tech|b\.?sc|b\.?com|m\.?tech|m\.?sc|iti|mbbs|bds|b\.?e\.?|mba|mca|any\s*degree)/i,
  ];
  for (const pat of qualPatterns) {
    const m = text.match(pat);
    if (m) { qualification = m[1] || m[0]; break; }
  }

  // Try to extract last date
  let lastDate = null;
  const datePatterns = [
    /(?:last\s*date|closing\s*date|apply\s*before|deadline)[:\s]*(\d{1,2}[-\/\.]\d{1,2}[-\/\.]\d{2,4})/i,
    /(\d{1,2}[-\/\.]\d{1,2}[-\/\.]\d{4})/,
  ];
  for (const pat of datePatterns) {
    const m = text.match(pat);
    if (m) { lastDate = m[1]; break; }
  }

  // Try to extract salary
  let salary = null;
  const salaryMatch = text.match(/(?:salary|pay\s*(?:scale|band)?|stipend|₹|rs\.?|inr)\s*[:\-]?\s*([\d,]+(?:\s*[-–to]+\s*[\d,]+)?)/i);
  if (salaryMatch) salary = "₹" + salaryMatch[1].trim();

  return { vacancies, qualification, lastDate, salary };
}

// Clean HTML from RSS content
function cleanHTML(html) {
  if (!html) return "";
  const $ = cheerio.load(html);
  return $.text().replace(/\s+/g, " ").trim().substring(0, 300);
}

// Fetch jobs from all RSS sources (parallel)
async function fetchLiveJobs() {
  const now = Date.now();

  // Return cache if it's fresh
  if (jobsCache.data && (now - jobsCache.timestamp) < CACHE_DURATION) {
    console.log("📦 Returning cached jobs data");
    return jobsCache.data;
  }

  console.log("🔄 Fetching fresh government jobs from RSS feeds...");

  const allJobs = [];
  let id = 1;
  let sourcesConnected = 0;

  // Fetch all feeds in parallel
  const feedResults = await Promise.allSettled(
    RSS_FEEDS.map(feed =>
      rssParser.parseURL(feed.url).then(parsed => ({ ...feed, parsed }))
    )
  );

  for (const result of feedResults) {
    if (result.status === "rejected") {
      console.error(`  ❌ Feed failed: ${result.reason?.message || result.reason}`);
      continue;
    }

    const { source, parsed } = result.value;
    sourcesConnected++;
    console.log(`  ✅ Got ${(parsed.items || []).length} items from ${source}`);

    for (const item of (parsed.items || []).slice(0, 25)) {
      const title = (item.title || "").trim();
      if (!title) continue;

      // Skip non-job articles
      if (isArticle(title)) continue;

      const cleanDesc = cleanHTML(item.content || item["content:encoded"] || item.contentSnippet || item.description || "");
      const category = detectCategory(title, cleanDesc);
      const details = extractJobDetails(title, cleanDesc);

      // Calculate days since published
      let postedAgo = "Recently";
      let diffDays = null;
      if (item.pubDate || item.isoDate) {
        const pubDate = new Date(item.pubDate || item.isoDate);
        diffDays = Math.floor((now - pubDate.getTime()) / (1000 * 60 * 60 * 24));
        if (diffDays === 0) postedAgo = "Today";
        else if (diffDays === 1) postedAgo = "Yesterday";
        else if (diffDays <= 7) postedAgo = `${diffDays} days ago`;
        else if (diffDays <= 30) postedAgo = `${Math.floor(diffDays / 7)} weeks ago`;
        else postedAgo = `${Math.floor(diffDays / 30)} months ago`;
      }

      // Trending = posted within last 48 hours
      const isTrending = diffDays !== null && diffDays <= 2;

      // Closing soon = deadline within 7 days (if we parsed a last date)
      let isClosingSoon = false;
      if (details.lastDate) {
        try {
          const parts = details.lastDate.split(/[-\/.]/);
          if (parts.length === 3) {
            const deadlineDate = new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
            const daysUntil = Math.floor((deadlineDate.getTime() - now) / (1000 * 60 * 60 * 24));
            isClosingSoon = daysUntil >= 0 && daysUntil <= 7;
          }
        } catch (_) { /* ignore parse errors */ }
      }

      allJobs.push({
        id: id++,
        title,
        description: cleanDesc,
        category,
        source,
        postedAgo,
        pubDate: item.pubDate || item.isoDate || new Date().toISOString(),
        link: item.link || "#",
        vacancies: details.vacancies,
        qualification: details.qualification,
        lastDate: details.lastDate,
        salary: details.salary,
        isTrending,
        isClosingSoon,
      });
    }
  }

  // Deduplicate by normalized title
  const seen = new Set();
  const dedupedJobs = allJobs.filter(job => {
    const key = job.title.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // Sort by publication date (newest first)
  dedupedJobs.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));

  // Re-assign sequential IDs
  dedupedJobs.forEach((job, i) => { job.id = i + 1; });

  const result = {
    jobs: dedupedJobs,
    totalCount: dedupedJobs.length,
    lastUpdated: new Date().toISOString(),
    sources: RSS_FEEDS.map(f => f.source),
    sourcesConnected,
  };

  // Update cache
  jobsCache = { data: result, timestamp: now };
  console.log(`✅ Total live jobs fetched: ${dedupedJobs.length} (from ${sourcesConnected}/${RSS_FEEDS.length} sources)`);

  return result;
}

// API endpoint: GET /api/jobs
app.get("/api/jobs", async (req, res) => {
  try {
    const data = await fetchLiveJobs();

    // Optional filtering via query params
    let filtered = data.jobs;
    const { category, search, limit } = req.query;

    if (category && category !== "All") {
      filtered = filtered.filter(j => j.category === category);
    }

    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(j =>
        j.title.toLowerCase().includes(searchLower) ||
        (j.description && j.description.toLowerCase().includes(searchLower))
      );
    }

    if (limit) {
      filtered = filtered.slice(0, parseInt(limit, 10));
    }

    res.json({
      jobs: filtered,
      totalCount: filtered.length,
      lastUpdated: data.lastUpdated,
      sources: data.sources,
      sourcesConnected: data.sourcesConnected,
    });

  } catch (error) {
    console.error("Jobs API Error:", error.message);
    res.status(500).json({
      jobs: [],
      totalCount: 0,
      lastUpdated: null,
      error: "Failed to fetch live jobs. Please try again.",
    });
  }
});

// API endpoint: Force refresh cache
app.post("/api/jobs/refresh", async (req, res) => {
  jobsCache = { data: null, timestamp: 0 };
  try {
    const data = await fetchLiveJobs();
    res.json({ success: true, totalCount: data.totalCount, lastUpdated: data.lastUpdated });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ═══════════════════════════════════════════════════
//  CHATBOT API
// ═══════════════════════════════════════════════════

app.post("/chat", async (req, res) => {

  try {

    const userMessage = req.body.message;
    const history = req.body.history || [];

    if (!userMessage || userMessage.trim() === "") {
      return res.status(400).json({
        reply: "Please enter a question.",
      });
    }

    const model = genAI.getGenerativeModel({
      model: "gemini-flash-latest",
      systemInstruction: SYSTEM_INSTRUCTION,
    });

    // Build conversation history for context
    const contents = [];

    for (const msg of history) {
      contents.push({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.text }],
      });
    }

    // Add the current user message
    contents.push({
      role: "user",
      parts: [{ text: userMessage }],
    });

    const result = await model.generateContent({
      contents: contents,
    });

    const response = await result.response;
    const text = response.text();

    res.json({
      reply: text,
    });

  } catch (error) {
    console.error("Gemini API Error:", error.message);
    if (error.status) console.error("Status:", error.status);
    if (error.statusText) console.error("StatusText:", error.statusText);
    if (error.errorDetails) console.error("Details:", JSON.stringify(error.errorDetails));

    res.status(500).json({
      reply: "I'm having trouble connecting right now. Please try again in a few seconds! 🙏",
    });
  }
});

// ═══════════════════════════════════════════════════
//  AI MOCK TEST API
// ═══════════════════════════════════════════════════

const MOCK_TEST_PROMPT = `You are an expert exam question paper setter for Indian competitive and board exams.

Generate exactly {count} multiple-choice questions (MCQs) for the following:
- Exam: {exam}
- Subject: {subject}
{chapterLine}

Rules:
1. Each question must have exactly 4 options labeled A, B, C, D.
2. Only ONE option should be correct.
3. Questions should be at the appropriate difficulty level for the specified exam.
4. Include a brief explanation (1-2 sentences) for why the correct answer is right.
5. Difficulty Level: {difficultyLine}.
6. For SSC/Inter exams, follow the AP/TS State Board syllabus.
7. For EAMCET, follow the AP EAPCET pattern.
8. For JEE, follow the NTA JEE Mains pattern.
9. For POLYCET, follow the AP POLYCET pattern.

IMPORTANT: Respond ONLY with a valid JSON array. No markdown, no code fences, no extra text.
Each element must be: {"question":"...","options":{"A":"...","B":"...","C":"...","D":"..."},"correct":"A|B|C|D","explanation":"..."}`;

app.post("/api/mock-test", async (req, res) => {
  try {
    const { exam, subject, chapter, count = 10, difficulty = "mixed" } = req.body;

    if (!exam || !subject) {
      return res.status(400).json({ error: "exam and subject are required." });
    }

    const questionCount = Math.min(Math.max(parseInt(count, 10) || 10, 5), 20);
    const chapterLine = chapter ? `- Chapter/Topic: ${chapter}` : "- Cover various chapters from the syllabus";

    let difficultyLine = "Mix difficulty: 40% easy, 40% medium, 20% hard";
    if (difficulty === "easy") difficultyLine = "Only Easy level questions";
    else if (difficulty === "medium") difficultyLine = "Only Medium level questions";
    else if (difficulty === "hard") difficultyLine = "Only Hard level questions";

    const prompt = MOCK_TEST_PROMPT
      .replace("{count}", questionCount)
      .replace("{exam}", exam)
      .replace("{subject}", subject)
      .replace("{chapterLine}", chapterLine)
      .replace("{difficultyLine}", difficultyLine);

    const model = genAI.getGenerativeModel({
      model: "gemini-flash-latest",
      generationConfig: { responseMimeType: "application/json" }
    });

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
    });

    const response = await result.response;
    let text = response.text().trim();

    // Strip markdown code fences if present
    text = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "");

    const questions = JSON.parse(text);

    res.json({
      exam,
      subject,
      chapter: chapter || "Mixed",
      questions,
      totalQuestions: questions.length,
      generatedAt: new Date().toISOString(),
    });

  } catch (error) {
    console.error("Mock Test API Error:", error.message);
    res.status(500).json({
      error: "Failed to generate mock test. Please try again.",
      questions: [],
    });
  }
});

app.listen(5000, () => {
  console.log("✅ CareerGuide AI server running!");
  console.log("👉 Open your browser and visit: http://localhost:5000");

  // Pre-fetch jobs data on startup
  fetchLiveJobs().then(data => {
    console.log(`📰 Pre-loaded ${data.totalCount} live government jobs`);
  }).catch(err => {
    console.error("⚠️ Could not pre-load jobs:", err.message);
  });
});