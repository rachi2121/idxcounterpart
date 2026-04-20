import Head from "next/head";
import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  Loader2,
  Star,
  X,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  RefreshCw,
  Search,
} from "lucide-react";
import type { Announcement } from "@/lib/data";
import { CATEGORIES } from "@/lib/data";

// ─── Watchlist persistence ────────────────────────────────────────────────────

const WATCHLIST_KEY = "idx_watchlist_v1";
function loadWatchlist(): string[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem(WATCHLIST_KEY) ?? "[]"); }
  catch { return []; }
}
function saveWatchlist(tickers: string[]) {
  localStorage.setItem(WATCHLIST_KEY, JSON.stringify(tickers));
}

// ─── Category Pill ────────────────────────────────────────────────────────────

function CategoryPill({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1 text-xs font-semibold rounded-sm border transition-all duration-100 font-mono tracking-wide ${
        active
          ? "bg-slate-900 text-white border-slate-900"
          : "bg-white text-slate-500 border-slate-200 hover:border-slate-400 hover:text-slate-800"
      }`}
    >
      {label}
    </button>
  );
}

// ─── Category badge ───────────────────────────────────────────────────────────

const CATEGORY_COLORS: Record<string, string> = {
  "Aksi Korporasi": "bg-blue-50 text-blue-700 border-blue-100",
  "Laporan Keuangan": "bg-emerald-50 text-emerald-700 border-emerald-100",
  "RUPS": "bg-violet-50 text-violet-700 border-violet-100",
  "Bursa": "bg-amber-50 text-amber-700 border-amber-100",
  "Lainnya": "bg-slate-100 text-slate-600 border-slate-200",
};

function CategoryBadge({ label }: { label: string }) {
  return (
    <span className={`inline-block text-[10px] font-semibold font-mono px-2 py-0.5 rounded-sm border ${CATEGORY_COLORS[label] ?? CATEGORY_COLORS["Lainnya"]}`}>
      {label}
    </span>
  );
}

// ─── Announcement Row ─────────────────────────────────────────────────────────

function AnnouncementRow({
  item, isExpanded, onToggle, isWatched, onToggleWatch,
}: {
  item: Announcement;
  isExpanded: boolean;
  onToggle: () => void;
  isWatched: boolean;
  onToggleWatch: (t: string) => void;
}) {
  const hasTicker = item.ticker !== "-";

  return (
    <div
      className={`border-b border-slate-100 last:border-b-0 transition-colors duration-100 ${
        isExpanded ? "bg-slate-50/80" : "hover:bg-slate-50/50"
      }`}
    >
      {/* Row header */}
      <div
        className="flex items-start gap-4 px-5 py-3.5 cursor-pointer select-none"
        onClick={onToggle}
      >
        {/* Ticker */}
        <div className="w-[52px] shrink-0 pt-px">
          {hasTicker ? (
            <span className="font-mono text-xs font-bold text-slate-900 tracking-widest">
              {item.ticker}
            </span>
          ) : (
            <span className="font-mono text-[10px] font-bold text-slate-400 tracking-widest uppercase">
              BEI
            </span>
          )}
        </div>

        {/* Title + company */}
        <div className="flex-1 min-w-0">
          <p className="text-sm text-slate-800 leading-snug">{item.title}</p>
          {hasTicker && (
            <p className="text-xs text-slate-400 mt-0.5 truncate">{item.companyName}</p>
          )}
        </div>

        {/* Right side meta */}
        <div className="shrink-0 flex items-center gap-3 pt-px">
          <span className="text-xs text-slate-400 hidden sm:block whitespace-nowrap tabular-nums">
            {item.date}
          </span>
          <span className="hidden lg:block">
            <CategoryBadge label={item.category} />
          </span>
          {hasTicker && (
            <button
              onClick={(e) => { e.stopPropagation(); onToggleWatch(item.ticker); }}
              className="text-slate-300 hover:text-amber-400 transition-colors"
              title={isWatched ? "Hapus dari watchlist" : "Tambah ke watchlist"}
            >
              <Star className={`w-3.5 h-3.5 ${isWatched ? "fill-amber-400 text-amber-400" : ""}`} />
            </button>
          )}
          <span className="text-slate-300">
            {isExpanded
              ? <ChevronUp className="w-4 h-4" />
              : <ChevronDown className="w-4 h-4" />
            }
          </span>
        </div>
      </div>

      {/* Expanded detail panel */}
      {isExpanded && (
        <div className="px-5 pb-5 pt-2 border-t border-slate-100 ml-[68px] animate-in fade-in duration-150">
          <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-2 mb-4">
            <div>
              <dt className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest font-mono">Emiten</dt>
              <dd className="text-sm text-slate-800 mt-0.5">{hasTicker ? item.companyName : "Bursa Efek Indonesia"}</dd>
            </div>
            {hasTicker && (
              <div>
                <dt className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest font-mono">Kode</dt>
                <dd className="text-sm font-mono font-bold text-slate-900 mt-0.5">{item.ticker}</dd>
              </div>
            )}
            <div>
              <dt className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest font-mono">Tanggal</dt>
              <dd className="text-sm text-slate-800 mt-0.5">{item.date}</dd>
            </div>
            <div>
              <dt className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest font-mono">Kategori</dt>
              <dd className="mt-1"><CategoryBadge label={item.category} /></dd>
            </div>
          </dl>
          <div className="pt-3 border-t border-slate-100">
            <a
              href="https://www.idx.co.id/id/berita/pengumuman"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-800 transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink className="w-3 h-3" />
              Lihat pengumuman di idx.co.id
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function Home() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState<string>("Semua");

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [showWatchlistOnly, setShowWatchlistOnly] = useState(false);

  // Load watchlist client-side only
  useEffect(() => { setWatchlist(loadWatchlist()); }, []);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 350);
    return () => clearTimeout(t);
  }, [search]);

  // Fetch data
  const fetchData = useCallback(async (pageNum: number, append: boolean) => {
    if (append) setIsLoadingMore(true);
    else setIsLoading(true);

    try {
      const params = new URLSearchParams({
        page: String(pageNum),
        search: debouncedSearch,
        category: category === "Semua" ? "" : category,
      });
      const res = await fetch(`/api/announcements?${params}`);
      const data = await res.json();
      setAnnouncements((prev) =>
        append ? [...prev, ...data.announcements] : data.announcements
      );
      setTotal(data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  }, [debouncedSearch, category]);

  // Reset on filter change
  useEffect(() => {
    setPage(1);
    setExpandedId(null);
    fetchData(1, false);
  }, [debouncedSearch, category]);

  const displayed = useMemo(() => {
    if (!showWatchlistOnly) return announcements;
    return announcements.filter(
      (a) => a.ticker !== "-" && watchlist.includes(a.ticker)
    );
  }, [announcements, showWatchlistOnly, watchlist]);

  const toggleExpand = useCallback((id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  }, []);

  const toggleWatch = useCallback((ticker: string) => {
    setWatchlist((prev) => {
      const next = prev.includes(ticker)
        ? prev.filter((t) => t !== ticker)
        : [...prev, ticker];
      saveWatchlist(next);
      return next;
    });
  }, []);

  const todayStr = new Date().toLocaleDateString("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });

  const hasMore = !showWatchlistOnly && displayed.length < total && announcements.length < total;

  return (
    <>
      <Head>
        <title>The Counterparty — IDX Monitor</title>
        <meta name="description" content="Pantau pengumuman terbaru dari Bursa Efek Indonesia" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div className="min-h-screen bg-white">
        {/* ── Header ──────────────────────────────────────────────────────── */}
        <header className="border-b border-slate-200 sticky top-0 bg-white/95 backdrop-blur-sm z-10">
          <div className="max-w-5xl mx-auto px-5 sm:px-6 py-4 flex items-center justify-between gap-4">
            <div>
              <h1 className="text-sm font-bold tracking-tight font-mono uppercase text-slate-900">
                The Counterparty
              </h1>
              <p className="text-xs text-slate-400 mt-0.5 font-sans">{todayStr}</p>
            </div>
            <a
              href="https://www.idx.co.id/id/berita/pengumuman"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-700 transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              <span className="hidden sm:inline">idx.co.id</span>
            </a>
          </div>
        </header>

        {/* ── Main ────────────────────────────────────────────────────────── */}
        <main className="max-w-5xl mx-auto px-5 sm:px-6 py-6">

          {/* Controls */}
          <div className="flex flex-col sm:flex-row gap-2 mb-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari kode saham atau kata kunci..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-sm focus:outline-none focus:ring-1 focus:ring-slate-400 placeholder-slate-400 bg-white"
              />
            </div>

            {/* Refresh */}
            <button
              onClick={() => fetchData(page, false)}
              disabled={isLoading}
              className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold font-mono border border-slate-200 rounded-sm hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
              Refresh
            </button>

            {/* Watchlist toggle */}
            <button
              onClick={() => setShowWatchlistOnly((v) => !v)}
              className={`flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold font-mono border rounded-sm whitespace-nowrap transition-colors ${
                showWatchlistOnly
                  ? "bg-amber-50 border-amber-300 text-amber-800"
                  : "border-slate-200 hover:bg-slate-50 text-slate-600"
              }`}
            >
              <Star className={`w-3.5 h-3.5 ${showWatchlistOnly ? "fill-amber-400 text-amber-400" : ""}`} />
              Watchlist{watchlist.length > 0 ? ` (${watchlist.length})` : ""}
            </button>
          </div>

          {/* Category pills */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {CATEGORIES.map((cat) => (
              <CategoryPill
                key={cat}
                label={cat}
                active={category === cat}
                onClick={() => setCategory(cat)}
              />
            ))}
          </div>

          {/* Watchlist chips */}
          {watchlist.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-4 items-center">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest font-mono">
                Watchlist:
              </span>
              {watchlist.map((ticker) => (
                <span
                  key={ticker}
                  className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 border border-amber-200 rounded-sm text-xs font-mono font-bold text-amber-800"
                >
                  {ticker}
                  <button
                    onClick={() => toggleWatch(ticker)}
                    className="text-amber-400 hover:text-amber-700 ml-0.5"
                  >
                    <X className="w-2.5 h-2.5" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Count bar */}
          <div className="flex items-center justify-between mb-1 text-xs text-slate-400 font-mono">
            <span>{displayed.length} pengumuman{total > displayed.length && !showWatchlistOnly ? ` dari ${total}` : ""}</span>
            <span>{category !== "Semua" ? category : ""}</span>
          </div>

          {/* Table */}
          <div className="border border-slate-200 rounded-sm overflow-hidden">
            {/* Table header */}
            <div className="flex items-center gap-4 px-5 py-2 bg-slate-50 border-b border-slate-200">
              <span className="w-[52px] shrink-0 text-[10px] font-semibold text-slate-400 uppercase tracking-widest font-mono">Emiten</span>
              <span className="flex-1 text-[10px] font-semibold text-slate-400 uppercase tracking-widest font-mono">Judul Pengumuman</span>
              <span className="hidden sm:block text-[10px] font-semibold text-slate-400 uppercase tracking-widest font-mono whitespace-nowrap">Tanggal</span>
              <span className="hidden lg:block text-[10px] font-semibold text-slate-400 uppercase tracking-widest font-mono w-36 text-right">Kategori</span>
              <span className="w-16" />
            </div>

            {/* Rows */}
            {isLoading ? (
              <div className="flex items-center justify-center gap-2 py-20 text-slate-400 text-sm">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Memuat data...</span>
              </div>
            ) : displayed.length === 0 ? (
              <div className="py-20 text-center text-sm text-slate-400">
                {showWatchlistOnly
                  ? "Tidak ada pengumuman dari emiten di watchlist Anda."
                  : "Tidak ada pengumuman yang cocok."}
              </div>
            ) : (
              displayed.map((item) => (
                <AnnouncementRow
                  key={item.id}
                  item={item}
                  isExpanded={expandedId === item.id}
                  onToggle={() => toggleExpand(item.id)}
                  isWatched={watchlist.includes(item.ticker)}
                  onToggleWatch={toggleWatch}
                />
              ))
            )}
          </div>

          {/* Load more */}
          {hasMore && (
            <div className="mt-4 text-center">
              <button
                disabled={isLoadingMore}
                onClick={() => {
                  const next = page + 1;
                  setPage(next);
                  fetchData(next, true);
                }}
                className="inline-flex items-center gap-2 text-xs font-semibold font-mono text-slate-500 hover:text-slate-900 disabled:opacity-40 border border-slate-200 rounded-sm px-5 py-2 hover:bg-slate-50 transition-colors"
              >
                {isLoadingMore
                  ? <><Loader2 className="w-3 h-3 animate-spin" />Memuat...</>
                  : `Muat lebih banyak — tersisa ${total - announcements.length}`
                }
              </button>
            </div>
          )}

          {/* Footer */}
          <div className="mt-10 pt-6 border-t border-slate-100 text-xs text-slate-400 flex flex-col sm:flex-row justify-between gap-2 font-mono">
            <span>
              Pengumuman bersumber dari{" "}
              <a
                href="https://www.idx.co.id/id/berita/pengumuman"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2 hover:text-slate-600 transition-colors"
              >
                idx.co.id
              </a>
            </span>
            <span>The Counterparty</span>
          </div>
        </main>
      </div>
    </>
  );
}
