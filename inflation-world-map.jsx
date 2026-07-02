import { useState, useEffect, useRef } from "react";
import * as d3 from "d3";
import * as topojson from "topojson-client";

// ── Numeric (UN M49) → ISO A2 map (world-atlas uses these numeric IDs) ───────
const NUM_TO_ISO2 = {
  4:"AF",8:"AL",12:"DZ",24:"AO",32:"AR",36:"AU",40:"AT",50:"BD",56:"BE",
  64:"BT",68:"BO",76:"BR",100:"BG",104:"MM",120:"CM",124:"CA",144:"LK",
  152:"CL",156:"CN",170:"CO",180:"CD",188:"CR",191:"HR",192:"CU",203:"CZ",
  208:"DK",218:"EC",818:"EG",222:"SV",231:"ET",246:"FI",250:"FR",276:"DE",
  288:"GH",300:"GR",320:"GT",332:"HT",340:"HN",348:"HU",356:"IN",360:"ID",
  364:"IR",368:"IQ",372:"IE",376:"IL",380:"IT",388:"JM",392:"JP",400:"JO",
  398:"KZ",404:"KE",408:"KP",410:"KR",414:"KW",418:"LA",422:"LB",430:"LR",
  434:"LY",484:"MX",504:"MA",508:"MZ",516:"NA",524:"NP",528:"NL",554:"NZ",
  558:"NI",562:"NE",566:"NG",578:"NO",586:"PK",591:"PA",598:"PG",600:"PY",
  604:"PE",608:"PH",616:"PL",620:"PT",630:"PR",634:"QA",642:"RO",643:"RU",
  682:"SA",686:"SN",706:"SO",710:"ZA",724:"ES",729:"SD",752:"SE",756:"CH",
  760:"SY",158:"TW",762:"TJ",764:"TH",792:"TR",800:"UG",804:"UA",784:"AE",
  826:"GB",840:"US",858:"UY",860:"UZ",862:"VE",704:"VN",887:"YE",894:"ZM",
  716:"ZW",702:"SG",458:"MY",784:"AE",51:"AM",31:"AZ",112:"BY",268:"GE",
  496:"MN",807:"MK",688:"RS",703:"SK",705:"SI",100:"BG",191:"HR",
  440:"LT",428:"LV",233:"EE",643:"RU",616:"PL",203:"CZ",348:"HU",642:"RO",
};

// ── Inflation data (ISO A2 → rate) ───────────────────────────────────────────
const YEAR_META = {
  "2026":{ tag:"📈 Forecast",   note:"IMF WEO projection" },
  "2025":{ tag:"📈 Projection", note:"IMF WEO projection" },
  "2024":{ tag:"🔄 Estimate",   note:"IMF estimate" },
  "2023":{ tag:"✓ Actual",      note:"World Bank actual" },
  "2022":{ tag:"✓ Actual",      note:"World Bank actual" },
  "2021":{ tag:"✓ Actual",      note:"World Bank actual" },
  "2020":{ tag:"✓ Actual",      note:"World Bank actual" },
};

const DATA = {
  "2026":{US:2.1,CA:2.0,MX:3.5,BR:4.5,AR:25.0,CL:3.5,CO:4.5,PE:3.0,VE:200.0,GB:2.2,DE:2.1,FR:1.5,IT:1.9,ES:2.0,PT:2.0,NL:2.5,BE:2.3,SE:1.8,NO:2.5,DK:2.2,FI:2.0,PL:3.5,CZ:2.8,HU:4.5,RO:4.0,GR:2.5,AT:2.5,CH:1.0,IE:2.0,RU:5.5,UA:8.0,TR:17.0,PK:7.5,IN:4.0,CN:1.5,JP:2.0,KR:2.0,AU:2.7,NZ:2.5,ID:3.0,TH:1.5,VN:3.5,MY:2.5,PH:3.5,SG:1.8,BD:6.0,LK:7.0,SA:2.1,AE:2.1,QA:2.0,KW:2.0,EG:12.0,NG:17.0,ZA:4.5,KE:5.5,ET:18.0,GH:15.0,DZ:5.0,MA:3.5,TN:7.0,ZM:12.0,MZ:8.0,TZ:5.0,UG:6.0,IL:3.0,IQ:3.5,IR:35.0,AF:15.0,MM:10.0,NP:7.0,KZ:7.0,UZ:9.0},
  "2025":{US:2.3,CA:1.9,MX:3.9,BR:5.5,AR:50.0,CL:4.5,CO:5.5,PE:3.5,VE:350.0,GB:2.6,DE:2.3,FR:1.3,IT:1.7,ES:2.5,PT:2.5,NL:3.2,BE:2.8,SE:1.5,NO:2.8,DK:2.3,FI:2.0,PL:4.5,CZ:3.2,HU:5.5,RO:5.5,GR:3.0,AT:3.0,CH:0.8,IE:2.5,RU:7.5,UA:12.0,TR:28.0,PK:7.9,IN:4.1,CN:1.0,JP:2.4,KR:1.9,AU:3.0,NZ:2.5,ID:2.8,TH:1.2,VN:3.5,MY:2.5,PH:3.5,SG:1.8,BD:7.0,LK:8.0,SA:2.0,AE:2.0,QA:2.5,KW:2.5,EG:15.0,NG:22.0,ZA:4.5,KE:6.0,ET:22.0,GH:18.0,DZ:6.5,MA:4.0,TN:8.0,ZM:15.0,MZ:10.0,TZ:6.0,UG:7.5,IL:3.5,IQ:4.0,IR:40.0,AF:18.0,MM:12.0,NP:8.0,KZ:9.0,UZ:10.0},
  "2024":{US:2.9,CA:2.4,MX:5.5,BR:4.8,AR:209.4,CL:4.4,CO:6.5,PE:3.3,VE:1800.0,GB:2.6,DE:2.5,FR:2.3,IT:1.1,ES:2.9,PT:2.8,NL:2.9,BE:4.2,SE:2.3,NO:3.1,DK:1.9,FI:1.5,PL:3.6,CZ:2.5,HU:3.7,RO:5.8,GR:3.0,AT:3.0,CH:1.1,IE:2.0,RU:7.9,UA:15.0,TR:58.5,PK:23.4,IN:4.7,CN:0.2,JP:2.7,KR:2.3,AU:3.8,NZ:3.3,ID:2.5,TH:0.4,VN:3.6,MY:1.8,PH:3.2,SG:2.4,BD:9.0,LK:5.0,SA:1.7,AE:2.3,QA:1.0,KW:3.0,EG:29.5,NG:33.2,ZA:4.6,KE:5.2,ET:25.0,GH:22.0,DZ:4.5,MA:1.8,TN:7.3,ZM:13.8,MZ:3.1,TZ:4.0,UG:3.8,IL:3.2,IQ:4.0,IR:42.0,AF:20.0,MM:25.0,NP:5.5,KZ:8.0,UZ:10.0},
  "2023":{US:4.1,CA:3.9,MX:5.5,BR:4.6,AR:133.5,CL:7.6,CO:11.7,PE:6.3,VE:360.0,GB:7.3,DE:5.9,FR:5.7,IT:5.9,ES:3.4,PT:5.3,NL:4.1,BE:2.3,SE:8.5,NO:5.5,DK:3.3,FI:4.2,PL:11.4,CZ:10.7,HU:17.6,RO:9.7,GR:3.5,AT:7.8,CH:2.1,IE:5.2,RU:5.9,UA:12.9,TR:53.9,PK:28.3,IN:5.4,CN:0.2,JP:3.3,KR:3.6,AU:5.6,NZ:5.7,ID:3.7,TH:1.2,VN:3.3,MY:2.5,PH:6.0,SG:4.8,BD:9.9,LK:16.5,SA:2.3,AE:1.6,QA:3.0,KW:3.6,EG:33.9,NG:24.7,ZA:6.0,KE:7.7,ET:28.0,GH:40.2,DZ:9.3,MA:6.1,TN:9.3,ZM:13.1,MZ:7.1,TZ:4.9,UG:5.4,IL:4.2,IQ:4.0,IR:44.0,AF:20.0,MM:8.8,NP:7.8,KZ:14.7,UZ:10.8},
  "2022":{US:8.0,CA:6.8,MX:7.9,BR:9.3,AR:72.4,CL:11.6,CO:10.2,PE:8.3,VE:200.0,GB:9.1,DE:8.7,FR:5.9,IT:8.7,ES:8.3,PT:8.1,NL:11.6,BE:9.3,SE:8.4,NO:5.8,DK:8.5,FI:7.2,PL:14.4,CZ:14.8,HU:14.5,RO:13.8,GR:9.3,AT:8.6,CH:2.8,IE:8.3,RU:13.7,UA:20.2,TR:72.3,PK:19.9,IN:6.7,CN:2.0,JP:2.5,KR:5.1,AU:6.6,NZ:7.2,ID:4.2,TH:6.1,VN:3.2,MY:3.4,PH:5.8,SG:6.1,BD:7.7,LK:49.7,SA:2.5,AE:4.8,QA:5.0,KW:4.0,EG:13.9,NG:18.8,ZA:6.9,KE:7.6,ET:33.0,GH:31.5,DZ:9.3,MA:6.6,TN:8.3,ZM:19.0,MZ:10.8,TZ:4.4,UG:7.2,IL:4.4,IQ:5.0,IR:45.0,AF:18.0,MM:18.0,NP:8.5,KZ:15.0,UZ:11.4},
  "2021":{US:4.7,CA:3.4,MX:5.7,BR:8.3,AR:48.4,CL:4.5,CO:3.5,PE:4.0,VE:1589.0,GB:2.6,DE:3.2,FR:2.1,IT:1.9,ES:3.1,PT:1.3,NL:2.8,BE:3.2,SE:2.7,NO:3.5,DK:1.9,FI:2.2,PL:5.1,CZ:3.8,HU:5.1,RO:5.0,GR:0.6,AT:2.8,CH:0.6,IE:2.4,RU:6.7,UA:9.4,TR:19.6,PK:8.9,IN:5.5,CN:0.9,JP:-0.2,KR:2.5,AU:2.8,NZ:3.9,ID:1.6,TH:1.2,VN:1.8,MY:2.5,PH:3.9,SG:2.3,BD:5.6,LK:6.0,SA:3.1,AE:0.0,QA:2.3,KW:3.4,EG:4.5,NG:17.0,ZA:4.6,KE:6.1,ET:26.8,GH:10.0,DZ:9.2,MA:1.4,TN:5.7,ZM:22.0,MZ:5.7,TZ:3.7,UG:2.2,IL:1.5,IQ:6.0,IR:43.4,AF:5.6,MM:3.6,NP:3.6,KZ:8.0,UZ:10.8},
  "2020":{US:1.2,CA:0.7,MX:3.4,BR:3.2,AR:42.0,CL:3.0,CO:1.9,PE:1.8,VE:2355.0,GB:0.9,DE:0.4,FR:0.5,IT:-0.1,ES:-0.3,PT:-0.1,NL:1.1,BE:0.7,SE:0.7,NO:1.3,DK:0.3,FI:0.4,PL:3.7,CZ:3.2,HU:3.4,RO:2.3,GR:-1.3,AT:1.4,CH:-0.7,IE:-0.5,RU:3.4,UA:2.7,TR:12.3,PK:10.7,IN:6.2,CN:2.4,JP:0.0,KR:0.5,AU:0.9,NZ:1.7,ID:2.0,TH:-0.8,VN:3.2,MY:-1.1,PH:2.4,SG:-0.2,BD:5.7,LK:6.2,SA:3.4,AE:-2.1,QA:-2.7,KW:2.1,EG:5.7,NG:13.2,ZA:3.3,KE:5.4,ET:20.4,GH:9.9,DZ:2.4,MA:0.7,TN:5.7,ZM:15.7,MZ:3.0,TZ:3.3,UG:2.8,IL:-0.6,IQ:0.6,IR:30.5,AF:5.6,MM:5.7,NP:6.2,KZ:6.8,UZ:12.9},
};

const YEARS = Object.keys(DATA).sort((a, b) => b - a);

const COUNTRY_NAMES = {
  US:"United States",CA:"Canada",MX:"Mexico",BR:"Brazil",AR:"Argentina",CL:"Chile",CO:"Colombia",PE:"Peru",VE:"Venezuela",
  GB:"United Kingdom",DE:"Germany",FR:"France",IT:"Italy",ES:"Spain",PT:"Portugal",NL:"Netherlands",BE:"Belgium",SE:"Sweden",NO:"Norway",
  DK:"Denmark",FI:"Finland",PL:"Poland",CZ:"Czech Republic",HU:"Hungary",RO:"Romania",GR:"Greece",AT:"Austria",CH:"Switzerland",IE:"Ireland",
  RU:"Russia",UA:"Ukraine",TR:"Turkey",PK:"Pakistan",IN:"India",CN:"China",JP:"Japan",KR:"South Korea",AU:"Australia",NZ:"New Zealand",
  ID:"Indonesia",TH:"Thailand",VN:"Vietnam",MY:"Malaysia",PH:"Philippines",SG:"Singapore",BD:"Bangladesh",LK:"Sri Lanka",
  SA:"Saudi Arabia",AE:"UAE",QA:"Qatar",KW:"Kuwait",EG:"Egypt",NG:"Nigeria",ZA:"South Africa",KE:"Kenya",ET:"Ethiopia",GH:"Ghana",
  DZ:"Algeria",MA:"Morocco",TN:"Tunisia",ZM:"Zambia",MZ:"Mozambique",TZ:"Tanzania",UG:"Uganda",
  IL:"Israel",IQ:"Iraq",IR:"Iran",AF:"Afghanistan",MM:"Myanmar",NP:"Nepal",KZ:"Kazakhstan",UZ:"Uzbekistan",
};

const FLAGS = {
  US:"🇺🇸",CA:"🇨🇦",MX:"🇲🇽",BR:"🇧🇷",AR:"🇦🇷",CL:"🇨🇱",CO:"🇨🇴",PE:"🇵🇪",VE:"🇻🇪",
  GB:"🇬🇧",DE:"🇩🇪",FR:"🇫🇷",IT:"🇮🇹",ES:"🇪🇸",PT:"🇵🇹",NL:"🇳🇱",BE:"🇧🇪",SE:"🇸🇪",NO:"🇳🇴",
  DK:"🇩🇰",FI:"🇫🇮",PL:"🇵🇱",CZ:"🇨🇿",HU:"🇭🇺",RO:"🇷🇴",GR:"🇬🇷",AT:"🇦🇹",CH:"🇨🇭",IE:"🇮🇪",
  RU:"🇷🇺",UA:"🇺🇦",TR:"🇹🇷",PK:"🇵🇰",IN:"🇮🇳",CN:"🇨🇳",JP:"🇯🇵",KR:"🇰🇷",AU:"🇦🇺",NZ:"🇳🇿",
  ID:"🇮🇩",TH:"🇹🇭",VN:"🇻🇳",MY:"🇲🇾",PH:"🇵🇭",SG:"🇸🇬",BD:"🇧🇩",LK:"🇱🇰",
  SA:"🇸🇦",AE:"🇦🇪",QA:"🇶🇦",KW:"🇰🇼",EG:"🇪🇬",NG:"🇳🇬",ZA:"🇿🇦",KE:"🇰🇪",ET:"🇪🇹",GH:"🇬🇭",
  DZ:"🇩🇿",MA:"🇲🇦",TN:"🇹🇳",ZM:"🇿🇲",MZ:"🇲🇿",TZ:"🇹🇿",UG:"🇺🇬",
  IL:"🇮🇱",IQ:"🇮🇶",IR:"🇮🇷",AF:"🇦🇫",MM:"🇲🇲",NP:"🇳🇵",KZ:"🇰🇿",UZ:"🇺🇿",
};

// ── Color helpers ─────────────────────────────────────────────────────────────
function getColor(rate) {
  if (rate == null) return "#1e293b";
  if (rate < 0)    return "#1d4ed8";
  if (rate <= 2)   return "#15803d";
  if (rate <= 4)   return "#22c55e";
  if (rate <= 6)   return "#86efac";
  if (rate <= 9)   return "#fde047";
  if (rate <= 15)  return "#f97316";
  if (rate <= 30)  return "#dc2626";
  return "#7f1d1d";
}

function getRateLabel(rate) {
  if (rate == null) return "No data";
  if (rate < 0)    return "Deflation";
  if (rate <= 2)   return "Low";
  if (rate <= 4)   return "Moderate";
  if (rate <= 6)   return "Mild";
  if (rate <= 9)   return "Elevated";
  if (rate <= 15)  return "High";
  if (rate <= 30)  return "Very High";
  return "Extreme";
}

const LEGEND = [
  { label:"Deflation (<0%)",    color:"#1d4ed8" },
  { label:"Low (0–2%)",         color:"#15803d" },
  { label:"Moderate (2–4%)",    color:"#22c55e" },
  { label:"Mild (4–6%)",        color:"#86efac" },
  { label:"Elevated (6–9%)",    color:"#fde047" },
  { label:"High (9–15%)",       color:"#f97316" },
  { label:"Very High (15–30%)", color:"#dc2626" },
  { label:"Extreme (>30%)",     color:"#7f1d1d" },
  { label:"No data",            color:"#1e293b" },
];

// ── Component ─────────────────────────────────────────────────────────────────
export default function InflationWorldMap() {
  const svgRef    = useRef(null);
  const pathsRef  = useRef(null); // holds d3 selection of all country <path>s
  const zoomRef   = useRef(null);
  const [year, setYear]       = useState("2024");
  const [tooltip, setTooltip] = useState(null);
  const [ready, setReady]     = useState(false);

  // ── Build map once ──────────────────────────────────────────────────────────
  useEffect(() => {
    const svgEl = svgRef.current;
    const W = svgEl.clientWidth || 960;
    const H = Math.round(W * 0.5);

    const svg = d3.select(svgEl).attr("viewBox", `0 0 ${W} ${H}`);

    const projection = d3.geoNaturalEarth1()
      .scale(W / 6.28)
      .translate([W / 2, H / 2]);

    const pathGen = d3.geoPath().projection(projection);

    // Zoom
    const zoom = d3.zoom()
      .scaleExtent([1, 8])
      .on("zoom", e => g.attr("transform", e.transform));
    svg.call(zoom);
    zoomRef.current = zoom;

    const g = svg.append("g");

    // Graticule (grid lines)
    g.append("path")
      .datum(d3.geoGraticule()())
      .attr("d", pathGen)
      .attr("fill", "none")
      .attr("stroke", "#1e3a5f")
      .attr("stroke-width", 0.3);

    // Fetch world TopoJSON — uses numeric IDs we map to ISO2
    fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json")
      .then(r => r.json())
      .then(world => {
        const countries = topojson.feature(world, world.objects.countries);
        const borders   = topojson.mesh(world, world.objects.countries, (a, b) => a !== b);

        // Draw countries
        const paths = g.selectAll(".country")
          .data(countries.features)
          .join("path")
          .attr("class", "country")
          .attr("d", pathGen)
          .attr("stroke", "#0f172a")
          .attr("stroke-width", 0.4)
          .on("mousemove", (event, d) => {
            const iso2 = NUM_TO_ISO2[+d.id];
            setTooltip({ iso2, x: event.clientX, y: event.clientY });
          })
          .on("mouseleave", () => setTooltip(null));

        // Draw borders overlay
        g.append("path")
          .datum(borders)
          .attr("d", pathGen)
          .attr("fill", "none")
          .attr("stroke", "#0f172a")
          .attr("stroke-width", 0.5);

        pathsRef.current = paths;
        setReady(true);
      })
      .catch(err => console.error("Map load failed:", err));

    return () => { svg.selectAll("*").remove(); pathsRef.current = null; };
  }, []);

  // ── Recolor whenever year changes ───────────────────────────────────────────
  useEffect(() => {
    if (!ready || !pathsRef.current) return;
    pathsRef.current
      .transition().duration(450)
      .attr("fill", d => {
        const iso2 = NUM_TO_ISO2[+d.id];
        return getColor(DATA[year]?.[iso2]);
      });
  }, [year, ready]);

  // Summary stats
  const yearData = DATA[year] || {};
  const rates    = Object.values(yearData).filter(v => v != null);
  const avg      = rates.length ? (rates.reduce((a, b) => a + b, 0) / rates.length).toFixed(1) : "—";
  const highest  = Object.entries(yearData).sort((a, b) => b[1] - a[1])[0];
  const lowest   = Object.entries(yearData).sort((a, b) => a[1] - b[1])[0];
  const meta     = YEAR_META[year];

  // Tooltip data
  const tipISO  = tooltip?.iso2;
  const tipRate = tipISO ? DATA[year]?.[tipISO] : null;

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col select-none">

      {/* Header */}
      <div className="px-5 pt-5 pb-2 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">🌍 Inflation World Map</h1>
          <p className="text-gray-400 text-sm">CPI annual inflation · hover a country for details</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {YEARS.map(y => (
            <button key={y} onClick={() => setYear(y)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-all ${
                year === y ? "bg-blue-600 text-white shadow" : "bg-gray-800 text-gray-400 hover:bg-gray-700"
              }`}>
              {y}
            </button>
          ))}
        </div>
      </div>

      {/* Data label */}
      <div className="px-5 pb-2 flex items-center gap-2 text-xs text-gray-400">
        <span>{meta?.tag} — {meta?.note}</span>
        {["2025","2026"].includes(year) && (
          <span className="bg-yellow-900 text-yellow-300 border border-yellow-700 px-2 py-0.5 rounded-full">
            Forecasts subject to revision
          </span>
        )}
        <span className="ml-2 text-gray-600">Scroll to zoom · Drag to pan</span>
      </div>

      {/* Stats */}
      <div className="px-5 pb-3 grid grid-cols-3 gap-3">
        {[
          { label:"Global Avg", value:`${avg}%`,                                                         color:"text-blue-300" },
          { label:"Highest",    value: highest ? `${FLAGS[highest[0]]||""} ${highest[1].toFixed(1)}%` : "—", color:"text-red-400"   },
          { label:"Lowest",     value: lowest  ? `${FLAGS[lowest[0]]||""}  ${lowest[1].toFixed(1)}%`  : "—", color:"text-green-400" },
        ].map(s => (
          <div key={s.label} className="bg-gray-900 rounded-xl px-4 py-2 border border-gray-800 flex items-center justify-between">
            <span className="text-gray-500 text-xs">{s.label}</span>
            <span className={`font-bold text-sm ${s.color}`}>{s.value}</span>
          </div>
        ))}
      </div>

      {/* Map */}
      <div className="flex-1 px-3 pb-3 relative">
        <div className="rounded-2xl overflow-hidden border border-gray-800 bg-gray-900 relative" style={{ minHeight: 380 }}>
          <svg ref={svgRef} width="100%" style={{ display:"block", cursor:"grab", background:"#0d1929" }} />

          {/* Zoom buttons */}
          <div className="absolute top-3 right-3 flex flex-col gap-1 z-10">
            {[["＋", () => d3.select(svgRef.current).transition().duration(300).call(zoomRef.current.scaleBy, 1.6)],
              ["－", () => d3.select(svgRef.current).transition().duration(300).call(zoomRef.current.scaleBy, 0.625)],
              ["⌂",  () => d3.select(svgRef.current).transition().duration(500).call(zoomRef.current.transform, d3.zoomIdentity)],
            ].map(([label, fn]) => (
              <button key={label} onClick={fn}
                className="w-8 h-8 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg text-gray-300 text-sm font-bold flex items-center justify-center">
                {label}
              </button>
            ))}
          </div>

          {!ready && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900 rounded-2xl">
              <div className="text-center">
                <div className="text-3xl mb-3 animate-spin">⟳</div>
                <div className="text-gray-400 text-sm">Loading world map…</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="px-5 pb-4 flex flex-wrap gap-2">
        {LEGEND.map(l => (
          <div key={l.label} className="flex items-center gap-1.5 text-xs text-gray-400">
            <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background:l.color, border:"1px solid #374151" }} />
            {l.label}
          </div>
        ))}
      </div>

      {/* Tooltip */}
      {tooltip && tipISO && COUNTRY_NAMES[tipISO] && (
        <div className="fixed z-50 pointer-events-none bg-gray-900 border border-gray-700 rounded-xl px-3 py-2 shadow-2xl text-sm"
          style={{ left: tooltip.x + 14, top: tooltip.y - 10, transform:"translateY(-100%)" }}>
          <div className="font-semibold text-white mb-0.5">
            {FLAGS[tipISO] || ""} {COUNTRY_NAMES[tipISO]}
          </div>
          {tipRate != null ? (
            <>
              <div className="text-2xl font-bold" style={{ color: getColor(tipRate) }}>
                {tipRate > 0 ? "+" : ""}{tipRate.toFixed(1)}%
              </div>
              <div className="text-gray-400 text-xs mt-0.5">{getRateLabel(tipRate)} · {year}</div>
            </>
          ) : (
            <div className="text-gray-500 text-xs">No data for {year}</div>
          )}
        </div>
      )}

      <div className="text-center text-xs text-gray-700 pb-3">
        2020–2023: World Bank actuals · 2024: IMF estimate · 2025–2026: IMF WEO projections
      </div>
    </div>
  );
}
