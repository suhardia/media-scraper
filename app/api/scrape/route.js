import { XMLParser } from "fast-xml-parser";

export const dynamic = "force-dynamic";

function toGoogleDate(dateStr) {
  // expects YYYY-MM-DD, returns same (Google News accepts this format directly)
  return dateStr;
}

function cleanTitle(rawTitle, sourceName) {
  // Google News formats titles as "Headline - Source Name"
  if (sourceName && rawTitle.endsWith(` - ${sourceName}`)) {
    return rawTitle.slice(0, rawTitle.length - ` - ${sourceName}`.length).trim();
  }
  return rawTitle;
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const keyword = (searchParams.get("q") || "").trim();
  const startDate = searchParams.get("start") || "";
  const endDate = searchParams.get("end") || "";

  if (!keyword) {
    return Response.json({ error: "Parameter 'q' (kata kunci) wajib diisi." }, { status: 400 });
  }

  let query = keyword;
  if (startDate) query += ` after:${toGoogleDate(startDate)}`;
  if (endDate) query += ` before:${toGoogleDate(endDate)}`;

  const rssUrl = `https://news.google.com/rss/search?q=${encodeURIComponent(
    query
  )}&hl=id&gl=ID&ceid=ID:id`;

  try {
    const res = await fetch(rssUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
      },
      // Google News RSS can be slow occasionally
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) {
      return Response.json(
        { error: `Gagal mengambil data dari Google News (status ${res.status}).` },
        { status: 502 }
      );
    }

    const xml = await res.text();
    const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_" });
    const parsed = parser.parse(xml);

    const rawItems = parsed?.rss?.channel?.item;
    const items = Array.isArray(rawItems) ? rawItems : rawItems ? [rawItems] : [];

    const results = items.map((item) => {
      const sourceName =
        typeof item.source === "object" ? item.source?.["#text"] : item.source || "";
      return {
        title: cleanTitle(item.title || "", sourceName),
        link: item.link || "",
        source: sourceName || "",
        pubDate: item.pubDate || "",
        snippet: (item.description || "").replace(/<[^>]+>/g, "").trim(),
      };
    });

    return Response.json({
      query: { keyword, startDate, endDate },
      count: results.length,
      results,
    });
  } catch (err) {
    return Response.json(
      { error: `Terjadi kesalahan saat scraping: ${err.message}` },
      { status: 500 }
    );
  }
}
