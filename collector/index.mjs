import { pipeline } from "@huggingface/transformers";
import { writeFile } from "node:fs/promises";
const env = process.env,
  day = 86400000,
  since = Date.now() - day * 30;
const clean = (x) =>
  String(x || "")
    .replace(/<[^>]*>|https?:\/\/\S+|\S+@\S+|\[ \].*|^\s*#+.*$/gm, " ")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
async function get(url, headers = {}, extra = {}) {
  const r = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(30000),
    ...extra,
  });
  if (!r.ok) throw Error(new URL(url).hostname + " " + r.status);
  return r.status === 204 ? null : r.json();
}
async function github() {
  let pool = [];
  for (const phrase of [
    '"willing to pay"',
    '"manual workaround"',
    '"switching to"',
    '"costing us"',
    '"hours every"',
  ]) {
    let q =
      "is:issue is:open archived:false reactions:>1 in:body " +
      phrase +
      " created:>=" +
      new Date(since).toISOString().slice(0, 10);
    let { items } = await get(
      "https://api.github.com/search/issues?per_page=35&sort=comments&q=" +
        encodeURIComponent(q),
      env.GH_TOKEN ? { Authorization: "Bearer " + env.GH_TOKEN } : {},
    );
    pool.push(
      ...items.map((x) => ({
        source: "GitHub",
        url: x.html_url,
        title: x.title,
        body: x.body,
        created: x.created_at,
        comments: x.comments,
        votes: x.reactions["+1"],
      })),
    );
  }
  return pool;
}
async function hacker() {
  const { hits } = await get(
    "https://hn.algolia.com/api/v1/search?tags=ask_hn&numericFilters=created_at_i%3E" +
      Math.floor(since / 1000) +
      "&hitsPerPage=150",
  );
  return hits
    .filter((x) => /^Ask HN:/i.test(x.title))
    .map((x) => ({
      source: "Hacker News",
      url: "https://news.ycombinator.com/item?id=" + x.objectID,
      title: x.title,
      body: x.story_text,
      created: x.created_at,
      comments: x.num_comments,
      votes: x.points,
    }));
}
async function reddit() {
  const h = { "User-Agent": env.REDDIT_USER_AGENT };
  const { access_token } = await get(
    "https://www.reddit.com/api/v1/access_token",
    {
      ...h,
      Authorization:
        "Basic " +
        Buffer.from(
          env.REDDIT_CLIENT_ID + ":" + env.REDDIT_CLIENT_SECRET,
        ).toString("base64"),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    { method: "POST", body: "grant_type=client_credentials" },
  );
  const { data } = await get(
    "https://oauth.reddit.com/r/SaaS+smallbusiness+Entrepreneur/search?restrict_sr=true&sort=new&t=month&limit=100&q=" +
      encodeURIComponent(
        '"looking for" OR "willing to pay" OR "alternative to"',
      ),
    { ...h, Authorization: "Bearer " + access_token },
  );
  return data.children
    .map(({ data: x }) => x)
    .filter((x) => !x.over_18 && x.selftext && !x.removed_by_category)
    .map((x) => ({
      source: "Reddit",
      url: "https://www.reddit.com" + x.permalink,
      title: x.title,
      body: x.selftext,
      created: new Date(x.created_utc * 1000).toISOString(),
      comments: x.num_comments,
      votes: x.score,
    }));
}
const anchors = [
  [
    "A customer with a budget offers to pay for a subscription or sponsor a feature",
    "Someone wants a free hobby project without spending money",
  ],
  [
    "A recurring manual business process wastes hours every week and needs automation",
    "An isolated question about a one time event or personal opinion",
  ],
  [
    "An employer, business team or professional needs software to do their job",
    "Entertainment, politics, personal life or a general discussion",
  ],
  [
    "A simple plugin, report, integration or workflow tool could solve this problem",
    "Building costly physical infrastructure, specialized hardware or a foundation model",
  ],
  [
    "What tool should I buy to replace my current software? I am looking for alternatives",
    "I built my own product and want to promote my launch",
  ],
];
const embed = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2", {
  dtype: "q8",
});
const encode = async (t) =>
  (await embed(t, { pooling: "mean", normalize: true })).tolist();
const vectors = await encode(anchors.flat());
const clamp = (n) => Math.min(1, Math.max(0, n));
async function rank(x) {
  const text = clean(x.title + " " + (x.body || x.idea)).slice(0, 1300);
  const [v] = await encode([text]);
  const sim = vectors.map((a) => a.reduce((s, e, i) => s + e * v[i], 0));
  const [cash, pain, buyer, ease, need] = anchors.map((_, i) =>
    clamp(0.39 + 2.6 * (sim[i * 2] - sim[i * 2 + 1])),
  );
  const pay =
    /\b(i|we)(?: would|.d| am| are|.m)? (?:be )?(?:happy|willing|ready) to (?:pay|sponsor)|\b(i|we)(?: would|.d) pay\b/i.test(
      text,
    ) && !/(not|never|nobody) (?:be )?willing to pay/i.test(text);
  const switching =
    /switching (?:to|from)|migrating (to|from)|alternative to/i.test(text);
  const channel =
    x.channel ||
    (pay ? "Intent Radar" : switching ? "Churn Hunter" : "Pain Radar");
  const topics = [
    [/monitor|observab|alerting/i, "Monitoring", "an alert prototype"],
    [
      /sync|integrat|connect|import|export|migrat/i,
      "Integration",
      "a one-way data connector",
    ],
    [/report|dashboard|analytic/i, "Reporting", "a sample report"],
    [
      /code|git|developer|editor/i,
      "Developer tools",
      "a small editor extension",
    ],
    [/billing|cost|subscription/i, "Cost control", "a spending forecast"],
    [/workflow|manual|automat/i, "Automation", "a single automated task"],
  ];
  const [, topic, test] = topics.find(([r]) => r.test(text)) || [
    null,
    "Software",
    "a clickable prototype",
  ];
  const parts = [
    Math.round(30 * (pay ? 1 : cash * 0.78)),
    Math.round(pain * 20),
    Math.round(buyer * 20),
    Math.round(ease * 15),
    Math.round(
      10 *
        clamp(
          Math.log1p(Math.max(0, x.comments) + Math.max(0, x.votes)) /
            Math.log(201),
        ),
    ),
    Math.round(
      5 * clamp(1 - (Date.now() - Date.parse(x.created)) / (day * 60)),
    ),
  ];
  const name =
    x.name ||
    clean(x.title)
      .replace(/^(Ask HN:|\[[^\]]+\]|feature request:|bug:)\s*/gi, "")
      .slice(0, 135);
  const idea =
    x.idea ||
    topic +
      " · " +
      (pay
        ? "The discussion mentions willingness to pay. Verify the budget directly."
        : switching
          ? "Check what would justify changing tools."
          : "Ask about the last time this problem cost time or money.") +
      " Test " +
      test +
      " with three potential buyers before committing to development.";
  return {
    source: x.source || "GitHub",
    name,
    idea,
    url: x.url,
    title: clean(x.title).slice(0, 220),
    created: x.created.slice(0, 10),
    votes: x.votes || 0,
    comments: x.comments || 0,
    channel,
    parts,
    score: parts.reduce((a, b) => a + b),
    need,
  };
}
if (env.PRIVATE_NOTES === "yes") {
  let raw = "";
  for await (const chunk of process.stdin) raw += chunk;
  const input = JSON.parse(raw);
  for (const { title, body } of input)
    console.log(
      await rank({
        title,
        body,
        created: new Date().toISOString(),
        source: "Personal notes",
        votes: 0,
        comments: 0,
      }),
    );
} else {
  const jobs = { GitHub: github, "Hacker News": hacker };
  if (
    env.REDDIT_APPROVED === "true" &&
    env.REDDIT_CLIENT_ID &&
    env.REDDIT_CLIENT_SECRET &&
    env.REDDIT_USER_AGENT
  )
    jobs.Reddit = reddit;
  const rows = [],
    status = { Reddit: "disabled" };
  for (const [source, job] of Object.entries(jobs)) {
    try {
      const results = [];
      for (const x of new Map((await job()).map((x) => [x.url, x])).values()) {
        const t = clean(x.body);
        if (
          t.length < 45 ||
          !x.title ||
          /\b(hiring|who wants to be hired|job interview|job search|i built|show hn|my startup|politics|how old|how do you feel|bitcoin|casino|crypto)\b/i.test(
            x.title,
          ) ||
          /\bwho is hiring/i.test(t)
        )
          continue;
        if (
          source === "GitHub" &&
          !/willing to pay|manual workaround|switching (to|from)/i.test(t)
        )
          continue;
        if (
          source === "Hacker News" &&
          (!/how (do|can|to)|recommend|looking for|alternative|best .* for|tool for|what .* (for |to )|any .* for|workflow/i.test(
            x.title,
          ) ||
            /unemploy|career|\bIDE\b|finding work|i lost|layoff/i.test(x.title))
        )
          continue;
        if (
          source === "GitHub" &&
          /\b(APK|unattended|inventory:|bounty|agent task|milestone)\b/i.test(
            x.title,
          )
        )
          continue;
        if (
          source !== "GitHub" &&
          !/alternative|recommend|looking for|workflow|tool[s]?\b|software|manual|automat|how (do|are) you (handle|manage|track|monitor)/i.test(
            x.title + " " + t,
          )
        )
          continue;
        const r = await rank(x);
        if (r.name.length >= 10 && r.score >= 49 && r.need > 0.19)
          results.push(r);
      }
      const best = results.sort((a, b) => b.score - a.score).slice(0, 7);
      status[source] = best.length;
      rows.push(...best);
    } catch (e) {
      console.error(source, e.message);
      status[source] = "error";
      process.exitCode = 1;
    }
  }
  console.log(status);
  if (env.DB_URL) {
    const api = env.DB_URL + "/rest/v1/",
      headers = { apikey: env.DB_KEY };
    for (const x of await get(api + "signals?score=is.null&limit=100", headers))
      rows.push(await rank(x));
    if (env.IMPORT_SECRET)
      await get(
        api + "rpc/import_signals",
        { ...headers, "Content-Type": "application/json" },
        {
          method: "POST",
          body: JSON.stringify({
            token: env.IMPORT_SECRET,
            batch: rows,
            stats: status,
          }),
        },
      );
  }
  if (!env.IMPORT_SECRET) await writeFile("sample.json", JSON.stringify(rows));
  if (env.GITHUB_ACTIONS && !env.IMPORT_SECRET)
    throw Error("Missing import credentials");
}
