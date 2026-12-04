// api/characters.js — Vercel serverless function (Kevin Lemus)
// The Anime Characters Database API sends no CORS header, so the browser can't
// call it directly. This function runs on Vercel, calls the API server-side,
// and returns the JSON to our pages at /api/characters?character_q=NAME
// Add &debug=1 to see what each attempt returned (useful in case the site blocks Vercel).

const ENDPOINTS = [
  "https://www.animecharactersdatabase.com/api_series_characters.php",
  "https://animecharactersdatabase.com/api_series_characters.php",
  "http://www.animecharactersdatabase.com/api_series_characters.php"
];

// Look like a normal browser request — some sites reject unknown/bot user agents
const HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
  "Accept": "application/json, text/plain, */*",
  "Accept-Language": "en-US,en;q=0.9",
  "Referer": "https://www.animecharactersdatabase.com/index.php"
};

module.exports = async (req, res) => {
  const q = String(req.query.character_q || "").trim();
  const debug = req.query.debug === "1";

  if (!q || q.length > 60) {
    return res.status(400).json({ error: "Missing or invalid character_q" });
  }

  const attempts = [];
  for (const base of ENDPOINTS) {
    const url = `${base}?character_q=${encodeURIComponent(q)}`;
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const apiRes = await fetch(url, { headers: HEADERS, signal: controller.signal });
      clearTimeout(timer);
      const text = await apiRes.text();
      attempts.push({ url, status: apiRes.status, preview: text.slice(0, 150) });

      if (!apiRes.ok || text.trim().startsWith("<")) continue;   // error or HTML block page

      let data = null;
      try { data = JSON.parse(text); } catch {}
      if (!data || !Array.isArray(data.search_results)) data = { search_term: q, search_results: [] };

      res.setHeader("Cache-Control", "s-maxage=86400, stale-while-revalidate");
      return res.status(200).json(debug ? { ...data, attempts } : data);
    } catch (err) {
      attempts.push({ url, error: err.name + ": " + err.message });
    }
  }

  console.error("ACDB unreachable from Vercel:", JSON.stringify(attempts));
  return res.status(502).json({
    error: "Could not reach Anime Characters Database",
    ...(debug ? { attempts } : {})
  });
};
