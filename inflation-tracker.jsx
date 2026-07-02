import { useState, useEffect, useCallback } from "react";

const COUNTRIES = [
  { code: "US", name: "United States", flag: "🇺🇸", region: "Americas" },
  { code: "CN", name: "China", flag: "🇨🇳", region: "Asia" },
  { code: "JP", name: "Japan", flag: "🇯🇵", region: "Asia" },
  { code: "DE", name: "Germany", flag: "🇩🇪", region: "Europe" },
  { code: "IN", name: "India", flag: "🇮🇳", region: "Asia" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧", region: "Europe" },
  { code: "FR", name: "France", flag: "🇫🇷", region: "Europe" },
  { code: "BR", name: "Brazil", flag: "🇧🇷", region: "Americas" },
  { code: "IT", name: "Italy", flag: "🇮🇹", region: "Europe" },
  { code: "CA", name: "Canada", flag: "🇨🇦", region: "Americas" },
  { code: "KR", name: "South Korea", flag: "🇰🇷", region: "Asia" },
  { code: "RU", name: "Russia", flag: "🇷🇺", region: "Europe" },
  { code: "AU", name: "Australia", flag: "🇦🇺", region: "Oceania" },
  { code: "ES", name: "Spain", flag: "🇪🇸", region: "Europe" },
  { code: "MX", name: "Mexico", flag: "🇲🇽", region: "Americas" },
  { code: "ID", name: "Indonesia", flag: "🇮🇩", region: "Asia" },
  { code: "SA", name: "Saudi Arabia", flag: "🇸🇦", region: "Middle East" },
  { code: "TR", name: "Turkey", flag: "🇹🇷", region: "Europe" },
  { code: "PK", name: "Pakistan", flag: "🇵🇰", region: "Asia" },
  { code: "AR", name: "Argentina", flag: "🇦🇷", region: "Americas" },
  { code: "NG", name: "Nigeria", flag: "🇳🇬", region: "Africa" },
  { code: "ZA", name: "South Africa", flag: "🇿🇦", region: "Africa" },
  { code: "EG", name: "Egypt", flag: "🇪🇬", region: "Africa" },
  { code: "TH", name: "Thailand", flag: "🇹🇭", region: "Asia" },
  { code: "PL", name: "Poland", flag: "🇵🇱", region: "Europe" },
  { code: "NL", name: "Netherlands", flag: "🇳🇱", region: "Europe" },
  { code: "SE", name: "Sweden", flag: "🇸🇪", region: "Europe" },
  { code: "CH", name: "Switzerland", flag: "🇨🇭", region: "Europe" },
  { code: "AE", name: "UAE", flag: "🇦🇪", region: "Middle East" },
  { code: "VN", name: "Vietnam", flag: "🇻🇳", region: "Asia" },
];

const REGIONS = ["All", "Americas", "Europe", "Asia", "Africa", "Middle East", "Oceania"];

// Metadata about each year's data quality
const YEAR_META = {
  "2026": { label: "2026", note: "IMF forecast", tag: "📈 Forecast" },
  "2025": { label: "2025", note: "IMF projection", tag: "📈 Projection" },
  "2024": { label: "2024", note: "IMF estimate", tag: "🔄 Estimate" },
  "2023": { label: "2023", note: "World Bank actual", tag: "✓ Actual" },
  "2022": { label: "2022", note: "World Bank actual", tag: "✓ Actual" },
  "2021": { label: "2021", note: "World Bank actual", tag: "✓ Actual" },
  "2020": { label: "2020", note: "World Bank actual", tag: "✓ Actual" },
};

// Cached real data — World Bank actuals + IMF WEO 2025 projections
const FALLBACK_DATA = {
  "2026": { US: 2.1, CN: 1.5, JP: 2.0, DE: 2.1, IN: 4.0, GB: 2.2, FR: 1.5, BR: 4.5, IT: 1.9, CA: 2.0, KR: 2.0, RU: 5.5, AU: 2.7, ES: 2.0, MX: 3.5, ID: 3.0, SA: 2.1, TR: 17.0, PK: 7.5, AR: 25.0, NG: 17.0, ZA: 4.5, EG: 12.0, TH: 1.5, PL: 3.5, NL: 2.5, SE: 1.8, CH: 1.0, AE: 2.1, VN: 3.5 },
  "2025": { US: 2.3, CN: 1.0, JP: 2.4, DE: 2.3, IN: 4.1, GB: 2.6, FR: 1.3, BR: 5.5, IT: 1.7, CA: 1.9, KR: 1.9, RU: 7.5, AU: 3.0, ES: 2.5, MX: 3.9, ID: 2.8, SA: 2.0, TR: 28.0, PK: 7.9, AR: 50.0, NG: 22.0, ZA: 4.5, EG: 15.0, TH: 1.2, PL: 4.5, NL: 3.2, SE: 1.5, CH: 0.8, AE: 2.0, VN: 3.5 },
  "2024": { US: 2.9, CN: 0.2, JP: 2.7, DE: 2.5, IN: 4.7, GB: 2.6, FR: 2.3, BR: 4.8, IT: 1.1, CA: 2.4, KR: 2.3, RU: 7.9, AU: 3.8, ES: 2.9, MX: 5.5, ID: 2.5, SA: 1.7, TR: 58.5, PK: 23.4, AR: 209.4, NG: 33.2, ZA: 4.6, EG: 29.5, TH: 0.4, PL: 3.6, NL: 2.9, SE: 2.3, CH: 1.1, AE: 2.3, VN: 3.6 },
  "2023": { US: 4.1, CN: 0.2, JP: 3.3, DE: 5.9, IN: 5.4, GB: 7.3, FR: 5.7, BR: 4.6, IT: 5.9, CA: 3.9, KR: 3.6, RU: 5.9, AU: 5.6, ES: 3.4, MX: 5.5, ID: 3.7, SA: 2.3, TR: 53.9, PK: 28.3, AR: 133.5, NG: 24.7, ZA: 6.0, EG: 33.9, TH: 1.2, PL: 11.4, NL: 4.1, SE: 8.5, CH: 2.1, AE: 1.6, VN: 3.3 },
  "2022": { US: 8.0, CN: 2.0, JP: 2.5, DE: 8.7, IN: 6.7, GB: 9.1, FR: 5.9, BR: 9.3, IT: 8.7, CA: 6.8, KR: 5.1, RU: 13.7, AU: 6.6, ES: 8.3, MX: 7.9, ID: 4.2, SA: 2.5, TR: 72.3, PK: 19.9, AR: 72.4, NG: 18.8, ZA: 6.9, EG: 13.9, TH: 6.1, PL: 14.4, NL: 11.6, SE: 8.4, CH: 2.8, AE: 4.8, VN: 3.2 },
  "2021": { US: 4.7, CN: 0.9, JP: -0.2, DE: 3.2, IN: 5.5, GB: 2.6, FR: 2.1, BR: 8.3, IT: 1.9, CA: 3.4, KR: 2.5, RU: 6.7, AU: 2.8, ES: 3.1, MX: 5.7, ID: 1.6, SA: 3.1, TR: 19.6, PK: 8.9, AR: 48.4, NG: 17.0, ZA: 4.6, EG: 4.5, TH: 1.2, PL: 5.1, NL: 2.8, SE: 2.7, CH: 0.6, AE: 0.0, VN: 1.8 },
  "2020": { US: 1.2, CN: 2.4, JP: 0.0, DE: 0.4, IN: 6.2, GB: 0.9, FR: 0.5, BR: 3.2, IT: -0.1, CA: 0.7, KR: 0.5, RU: 3.4, AU: 0.9, ES: -0.3, MX: 3.4, ID: 2.0, SA: 3.4, TR: 12.3, PK: 10.7, AR: 42.0, NG: 13.2, ZA: 3.3, EG: 5.7, TH: -0.8, PL: 3.7, NL: 1.1, SE: 0.7, CH: -0.7, AE: -2.1, VN: 3.2 },
};

function getRateColor(rate) {
  if (rate == null) return { bg: "bg-gray-100", text: "text-gray-500", badge: "bg-gray-200 text-gray-600" };
  if (rate < 0)   return { bg: "bg-blue-50",   text: "text-blue-600",   badge: "bg-blue-100 text-blue-700" };
  if (rate <= 2)  return { bg: "bg-green-50",  text: "text-green-600",  badge: "bg-green-100 text-green-700" };
  if (rate <= 4)  return { bg: "bg-yellow-50", text: "text-yellow-600", badge: "bg-yellow-100 text-yellow-700" };
  if (rate <= 8)  return { bg: "bg-orange-50", text: "text-orange-600", badge: "bg-orange-100 text-orange-700" };
  return { bg: "bg-red-50", text: "text-red-600", badge: "bg-red-100 text-red-700" };
}

function getRateLabel(rate) {
  if (rate == null) return "No data";
  if (rate < 0)   return "Deflation";
  if (rate <= 2)  return "Low";
  if (rate <= 4)  return "Moderate";
  if (rate <= 8)  return "High";
  return "Very High";
}

function InflationBar({ rate }) {
  if (rate == null) return null;
  const pct = Math.min((Math.abs(rate) / 20) * 100, 100);
  return (
    <div className="w-full bg-gray-100 rounded-full h-1.5 mt-2">
      <div
        className={`h-1.5 rounded-full transition-all duration-700 ${
          rate < 0 ? "bg-blue-400" : rate <= 2 ? "bg-green-400" : rate <= 4 ? "bg-yellow-400" : rate <= 8 ? "bg-orange-400" : "bg-red-400"
        }`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function CountryCard({ country, dataByYear, selectedYear, prevYear }) {
  const rate = dataByYear[selectedYear]?.[country.code];
  const prevRate = prevYear ? dataByYear[prevYear]?.[country.code] : null;
  const colors = getRateColor(rate);
  const trend = rate != null && prevRate != null
    ? rate > prevRate ? "▲" : rate < prevRate ? "▼" : "—"
    : null;
  const trendColor = trend === "▲" ? "text-red-500" : trend === "▼" ? "text-green-500" : "text-gray-400";

  return (
    <div className={`rounded-2xl border border-gray-100 p-4 shadow-sm hover:shadow-md transition-shadow ${colors.bg}`}>
      <div className="flex items-start justify-between mb-2">
        <div>
          <div className="text-2xl mb-1">{country.flag}</div>
          <div className="font-semibold text-gray-800 text-sm leading-tight">{country.name}</div>
          <div className="text-xs text-gray-400">{country.region}</div>
        </div>
        {rate != null ? (
          <div className="text-right">
            <div className={`text-2xl font-bold ${colors.text}`}>
              {rate > 0 ? "+" : ""}{rate.toFixed(1)}%
            </div>
            {trend && (
              <div className={`text-xs font-medium ${trendColor}`}>
                {trend} vs {prevYear}
              </div>
            )}
          </div>
        ) : (
          <div className="text-gray-400 text-sm mt-1">N/A</div>
        )}
      </div>
      <InflationBar rate={rate} />
      <div className={`inline-flex items-center mt-2 px-2 py-0.5 rounded-full text-xs font-medium ${colors.badge}`}>
        {getRateLabel(rate)}
      </div>
    </div>
  );
}

function Legend() {
  const items = [
    { label: "Deflation", color: "bg-blue-400" },
    { label: "Low (≤2%)", color: "bg-green-400" },
    { label: "Moderate (≤4%)", color: "bg-yellow-400" },
    { label: "High (≤8%)", color: "bg-orange-400" },
    { label: "Very High (>8%)", color: "bg-red-400" },
  ];
  return (
    <div className="flex flex-wrap gap-3 text-xs text-gray-600">
      {items.map(i => (
        <div key={i.label} className="flex items-center gap-1.5">
          <div className={`w-2.5 h-2.5 rounded-full ${i.color}`} />
          {i.label}
        </div>
      ))}
    </div>
  );
}

export default function InflationTracker() {
  const defaultYears = Object.keys(FALLBACK_DATA).sort((a, b) => b - a);
  const [dataByYear, setDataByYear] = useState(FALLBACK_DATA);
  const [availableYears, setAvailableYears] = useState(defaultYears);
  const [selectedYear, setSelectedYear] = useState(defaultYears[0]);
  const [dataSource, setDataSource] = useState("fallback");
  const [search, setSearch] = useState("");
  const [region, setRegion] = useState("All");
  const [sortBy, setSortBy] = useState("rate-desc");

  const fetchLive = useCallback(async () => {
    setDataSource("loading");
    try {
      const codes = COUNTRIES.map(c => c.code).join(";");
      const url = `https://api.worldbank.org/v2/country/${codes}/indicator/FP.CPI.TOTL.ZG?format=json&mrv=5&per_page=200`;
      const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const json = await res.json();
      const records = json[1] || [];
      if (!records.length) throw new Error("Empty response");

      const byYear = {};
      records.forEach(r => {
        if (r.value === null) return;
        if (!byYear[r.date]) byYear[r.date] = {};
        byYear[r.date][r.country?.id] = r.value;
      });

      // Merge with fallback so IMF 2025 & 2026 forecasts are always present
      const merged = { ...FALLBACK_DATA, ...byYear };
      const years = Object.keys(merged).sort((a, b) => b - a);
      setDataByYear(merged);
      setAvailableYears(years);
      setSelectedYear(years[0]);
      setDataSource("live");
    } catch {
      setDataSource("fallback");
    }
  }, []);

  useEffect(() => { fetchLive(); }, [fetchLive]);

  const prevYear = availableYears[availableYears.indexOf(selectedYear) + 1] ?? null;

  const filtered = COUNTRIES
    .filter(c => region === "All" || c.region === region)
    .filter(c => c.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      const rA = dataByYear[selectedYear]?.[a.code];
      const rB = dataByYear[selectedYear]?.[b.code];
      if (sortBy === "rate-desc") { if (rA == null) return 1; if (rB == null) return -1; return rB - rA; }
      if (sortBy === "rate-asc")  { if (rA == null) return 1; if (rB == null) return -1; return rA - rB; }
      return a.name.localeCompare(b.name);
    });

  const rates = COUNTRIES.map(c => dataByYear[selectedYear]?.[c.code]).filter(r => r != null);
  const avg  = rates.length ? rates.reduce((a, b) => a + b, 0) / rates.length : null;
  const maxR = rates.length ? Math.max(...rates) : null;
  const minR = rates.length ? Math.min(...rates) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-1">🌍 Global Inflation Tracker</h1>
            <p className="text-gray-500 text-sm">Consumer Price Index (CPI) — annual inflation rate by country</p>
          </div>
          <div className="flex items-center gap-2">
            {dataSource === "loading" && (
              <span className="text-xs text-blue-500 bg-blue-50 border border-blue-200 px-3 py-1 rounded-full animate-pulse">
                ⟳ Fetching live data…
              </span>
            )}
            {dataSource === "live" && (
              <span className="text-xs text-green-600 bg-green-50 border border-green-200 px-3 py-1 rounded-full">
                ✓ Live — World Bank
              </span>
            )}
            {dataSource === "fallback" && (
              <span className="text-xs text-yellow-600 bg-yellow-50 border border-yellow-200 px-3 py-1 rounded-full">
                ⚠ Offline mode — cached 2020–2023 data
              </span>
            )}
            <button
              onClick={fetchLive}
              className="px-3 py-1 rounded-full text-xs text-gray-500 border border-gray-200 bg-white hover:bg-gray-50"
            >
              ↻ Refresh
            </button>
          </div>
        </div>

        {/* Year tabs */}
        <div className="flex flex-wrap gap-2 mb-2">
          {availableYears.map(yr => (
            <button
              key={yr}
              onClick={() => setSelectedYear(yr)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
                selectedYear === yr
                  ? "bg-blue-600 text-white shadow"
                  : "bg-white text-gray-600 border border-gray-200 hover:border-blue-300"
              }`}
            >
              {yr}
            </button>
          ))}
        </div>
        {selectedYear && YEAR_META[selectedYear] && (
          <div className="mb-5 text-xs text-gray-500 flex items-center gap-1.5">
            <span>{YEAR_META[selectedYear].tag}</span>
            <span>—</span>
            <span>{YEAR_META[selectedYear].note}</span>
            {["2025","2026"].includes(selectedYear) && (
              <span className="ml-1 text-yellow-600 bg-yellow-50 border border-yellow-200 px-2 py-0.5 rounded-full">
                Forecasts may change. Source: IMF World Economic Outlook 2025.
              </span>
            )}
          </div>
        )}

        {/* Summary stats */}
        {avg !== null && (
          <div className="grid grid-cols-3 gap-4 mb-6">
            {[
              { label: "Global Average", value: avg, icon: "📊" },
              { label: "Highest Rate",   value: maxR, icon: "🔴" },
              { label: "Lowest Rate",    value: minR, icon: "🟢" },
            ].map(s => (
              <div key={s.label} className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                <div className="text-xs text-gray-400 mb-1">{s.icon} {s.label}</div>
                <div className={`text-xl font-bold ${getRateColor(s.value).text}`}>
                  {s.value > 0 ? "+" : ""}{s.value.toFixed(1)}%
                </div>
                <div className="text-xs text-gray-400 mt-0.5">{selectedYear}</div>
              </div>
            ))}
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6 items-center">
          <input
            type="text"
            placeholder="🔍 Search country..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="px-4 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-300 w-44"
          />
          <select value={region} onChange={e => setRegion(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-300">
            {REGIONS.map(r => <option key={r}>{r}</option>)}
          </select>
          <select value={sortBy} onChange={e => setSortBy(e.target.value)}
            className="px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-300">
            <option value="rate-desc">Highest first</option>
            <option value="rate-asc">Lowest first</option>
            <option value="name">A–Z</option>
          </select>
          <div className="ml-auto"><Legend /></div>
        </div>

        {/* Country grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {filtered.map(c => (
            <CountryCard key={c.code} country={c} dataByYear={dataByYear}
              selectedYear={selectedYear} prevYear={prevYear} />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-16 text-gray-400">No countries match your filters.</div>
        )}

        <div className="mt-8 text-center text-xs text-gray-400">
          2020–2023: World Bank actuals (FP.CPI.TOTL.ZG) · 2024: IMF estimate · 2025–2026: IMF WEO projections · Annual CPI inflation (%)
        </div>
      </div>
    </div>
  );
}
