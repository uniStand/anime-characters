// api/characters.js — Vercel serverless function (Kevin Lemus)
// The Anime Characters Database API sends no CORS header, so the browser can't
// call it directly. This function runs on Vercel, calls the API server-side,
// and returns the JSON to our pages at /api/characters?character_q=NAME

module.exports = async (req, res) => {
  const q = String(req.query.character_q || "").trim();

  if (!q || q.length > 60) {
    return res.status(400).json({ error: "Missing or invalid character_q" });
  }

  const url =
    "https://www.animecharactersdatabase.com/api_series_characters.php?character_q=" +
    encodeURIComponent(q);

  try {
    const apiRes = await fetch(url, {
      headers: { "User-Agent": "KevinLemus-AnimeSPA/1.0 (student project)" } // API requires a User-Agent
    });
    if (!apiRes.ok) throw new Error(`ACDB responded ${apiRes.status}`);

    const text = await apiRes.text();
    let data = null;
    try { data = JSON.parse(text); } catch {}
    if (!data || !Array.isArray(data.search_results)) data = { search_term: q, search_results: [] }; // no matches → empty list

    res.setHeader("Cache-Control", "s-maxage=86400, stale-while-revalidate"); // cache 1 day on Vercel's CDN
    return res.status(200).json(data);
  } catch (err) {
    return res.status(502).json({ error: "Could not reach Anime Characters Database" });
  }
};
