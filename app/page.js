"use client";

import { useState } from "react";

function formatDate(pubDate) {
  if (!pubDate) return "—";
  const d = new Date(pubDate);
  if (isNaN(d.getTime())) return pubDate;
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function toCsv(rows) {
  const header = ["Tanggal", "Sumber", "Judul", "Link"];
  const lines = [header.join(",")];
  for (const r of rows) {
    const cells = [formatDate(r.pubDate), r.source, r.title, r.link].map(
      (c) => `"${String(c || "").replace(/"/g, '""')}"`
    );
    lines.push(cells.join(","));
  }
  return lines.join("\n");
}

export default function Page() {
  const [keyword, setKeyword] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState(null);

  async function handleSearch(e) {
    e.preventDefault();
    if (!keyword.trim()) {
      setError("Isi kata kunci terlebih dahulu.");
      return;
    }
    setLoading(true);
    setError("");
    setResults(null);
    try {
      const params = new URLSearchParams({ q: keyword.trim() });
      if (startDate) params.set("start", startDate);
      if (endDate) params.set("end", endDate);
      const res = await fetch(`/api/scrape?${params.toString()}`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengambil data.");
      } else {
        setResults(data.results);
      }
    } catch (err) {
      setError(`Gagal terhubung: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  function handleExport() {
    if (!results || results.length === 0) return;
    const csv = toCsv(results);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `hasil-${keyword.trim().replace(/\s+/g, "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <header className="masthead">
        <p className="masthead-title">
          <span className="live-dot" aria-hidden="true" />
          Wire Cari
        </p>
        <span className="masthead-sub">FEED · MEDIA ONLINE INDONESIA</span>
      </header>

      <main>
        <section className="hero">
          <h2>Telusuri pemberitaan media Indonesia berdasarkan kata kunci.</h2>
          <p>
            Ketik kata kunci, atur rentang tanggal, dan dapatkan daftar berita dari
            media online berbahasa Indonesia — diambil langsung dari jaringan
            pemberitaan yang diindeks Google News.
          </p>
        </section>

        <form className="telex" onSubmit={handleSearch}>
          <div className="field">
            <label htmlFor="keyword">Kata kunci</label>
            <input
              id="keyword"
              type="text"
              placeholder="mis. banjir jakarta"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="start">Dari tanggal</label>
            <input
              id="start"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="end">Sampai tanggal</label>
            <input
              id="end"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>
          <button className="btn-run" type="submit" disabled={loading}>
            {loading ? "Mencari…" : "Jalankan"}
          </button>
        </form>

        <p className={`status-line ${error ? "error" : ""}`} role="status">
          {error
            ? error
            : loading
            ? "Mengambil data dari feed…"
            : results
            ? `${results.length} berita ditemukan.`
            : ""}
        </p>

        <div className="results-head">
          <h3>Hasil</h3>
          <button
            className="btn-export"
            onClick={handleExport}
            disabled={!results || results.length === 0}
          >
            Unduh CSV
          </button>
        </div>

        {results && results.length === 0 && (
          <div className="empty-state">
            Tidak ada berita yang cocok untuk kata kunci dan rentang tanggal ini.
          </div>
        )}

        {results && results.length > 0 && (
          <div className="ticker">
            {results.map((item, i) => (
              <article className="ticker-item" key={i}>
                <div className="ticker-meta">
                  {formatDate(item.pubDate)}
                  <span className="src">{item.source}</span>
                </div>
                <div className="ticker-body">
                  <a href={item.link} target="_blank" rel="noopener noreferrer">
                    {item.title}
                  </a>
                  {item.snippet && <p className="ticker-snippet">{item.snippet}</p>}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
