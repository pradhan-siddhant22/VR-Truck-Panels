import { useState, useEffect, useRef } from "react";

const PI = Math.PI;

// ─── Colour palette ───────────────────────────────────────────────────────────
const C = {
  panelBg:    "#f0f2f5",
  panelBdr:   "#b0bec5",
  cardBg:     "#e4e8ec",
  cardBdr:    "#c8d0d8",
  textPri:    "#1a2030",
  textSec:    "#4a6070",
  green:      "#2dcc6e",
  greenDark:  "#1a7a44",
  greenBg:    "#c8ecc8",
  greenBdr:   "#a8d4a8",
  amber:      "#ffe600",
  amberText:  "#3a2800",
  red:        "#cc2222",
  routeGreen: "#22cc66",
};

// ─── Google Maps style map ────────────────────────────────────────────────────
function MapPanel({ alertState }) {
  const showAlt = alertState === "route";
  return (
    <div style={{ position: "relative", borderRadius: 6, border: `1px solid ${C.cardBdr}`, overflow: "hidden" }}>
      <svg viewBox="0 0 200 130" width="100%" style={{ display: "block" }}>

        {/* ── Land base ── */}
        <rect width={200} height={130} fill="#e8ead3" />

        {/* ── Water body (river / lake top-left) ── */}
        <path d="M 0,0 Q 18,8 14,22 Q 10,36 0,40 Z" fill="#aad4f0" />
        <path d="M 0,40 Q 12,44 10,56 Q 8,64 0,66 Z" fill="#aad4f0" />

        {/* ── Parks / green areas ── */}
        <rect x={120} y={70}  width={50} height={40} rx={3} fill="#c8e6b8" />
        <rect x={0}   y={80}  width={30} height={50} rx={3} fill="#d0eac0" />
        <rect x={60}  y={100} width={32} height={30} rx={2} fill="#c8e6b8" />
        {/* tree dots */}
        {[[128,78],[138,82],[148,76],[132,88],[144,90],[158,82],[126,96],[140,98]].map(([tx,ty],i)=>(
          <circle key={i} cx={tx} cy={ty} r={3.5} fill="#9ac87a" opacity={0.7} />
        ))}

        {/* ── City blocks ── */}
        {/* left quarter */}
        <rect x={18}  y={0}   width={20} height={22} rx={1} fill="#e8e4d8" />
        <rect x={18}  y={26}  width={20} height={18} rx={1} fill="#e8e4d8" />
        <rect x={18}  y={48}  width={20} height={22} rx={1} fill="#e8e4d8" />
        {/* centre-left */}
        <rect x={50}  y={0}   width={18} height={30} rx={1} fill="#e8e4d8" />
        <rect x={50}  y={34}  width={18} height={26} rx={1} fill="#e8e4d8" />
        <rect x={50}  y={64}  width={18} height={28} rx={1} fill="#e8e4d8" />
        {/* centre-right */}
        <rect x={82}  y={0}   width={24} height={20} rx={1} fill="#e8e4d8" />
        <rect x={82}  y={24}  width={24} height={24} rx={1} fill="#e8e4d8" />
        <rect x={82}  y={52}  width={24} height={28} rx={1} fill="#e8e4d8" />
        {/* right */}
        <rect x={122} y={0}   width={36} height={38} rx={1} fill="#e8e4d8" />
        <rect x={162} y={0}   width={38} height={28} rx={1} fill="#e8e4d8" />
        <rect x={162} y={32}  width={38} height={28} rx={1} fill="#e8e4d8" />
        <rect x={122} y={42}  width={36} height={24} rx={1} fill="#e8e4d8" />

        {/* ── Roads — minor (grey) ── */}
        {/* verticals */}
        <rect x={44}  y={0}  width={4} height={130} fill="#f4f2ec" />
        <rect x={76}  y={0}  width={4} height={130} fill="#f4f2ec" />
        <rect x={110} y={0}  width={3} height={130} fill="#f4f2ec" />
        <rect x={158} y={0}  width={3} height={130} fill="#f4f2ec" />
        {/* horizontals */}
        <rect x={0} y={22}  width={200} height={3} fill="#f4f2ec" />
        <rect x={0} y={44}  width={200} height={3} fill="#f4f2ec" />
        <rect x={0} y={72}  width={200} height={3} fill="#f4f2ec" />
        <rect x={0} y={98}  width={200} height={3} fill="#f4f2ec" />

        {/* ── Roads — arterial (white, wider) ── */}
        <rect x={16}  y={0}  width={6}   height={130} fill="#ffffff" />
        <rect x={0}   y={60} width={200} height={8}   fill="#ffffff" />

        {/* ── Highway — prominent yellow ── */}
        <rect x={0} y={56} width={200} height={12} fill="#fce98a" />
        <rect x={0} y={60} width={200} height={4}  fill="#f9d84a" opacity={0.6} />
        {/* Highway label shield */}
        <rect x={6} y={57} width={22} height={10} rx={2} fill="#2266bb" />
        <text x={17} y={64.5} textAnchor="middle" fontSize={5.5} fontWeight="bold" fill="#fff" fontFamily="sans-serif">I-40</text>

        {/* Road centre-line dashes on arterial */}
        {[10,30,50,70,90,110,130,150,170,190].map(x => (
          <line key={x} x1={x} y1={63} x2={x+8} y2={63} stroke="#e8d060" strokeWidth={0.8} strokeDasharray="0" opacity={0.5} />
        ))}

        {/* ── Active route — Google blue with casing ── */}
        <polyline points="19,125 19,100 19,64 50,64 76,64 110,64 140,55 160,40 180,20"
                  fill="none" stroke="#1a56c4" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" opacity={0.25} />
        <polyline points="19,125 19,100 19,64 50,64 76,64 110,64 140,55 160,40 180,20"
                  fill="none" stroke="#4285f4" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />

        {/* ── Alternate route (green) ── */}
        {showAlt && (
          <>
            <polyline points="110,64 118,46 132,32 155,22 180,14"
                      fill="none" stroke="#1a7a3a" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={0.2} />
            <polyline points="110,64 118,46 132,32 155,22 180,14"
                      fill="none" stroke="#1db954" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" opacity={0.92} />
            <rect x={106} y={54} width={34} height={12} rx={3} fill="#1db954" />
            <text x={123} y={62} textAnchor="middle" fontSize={6} fontWeight="bold" fill="#fff" fontFamily="sans-serif">−6 min</text>
          </>
        )}

        {/* Turn arrow on current route */}
        <circle cx={110} cy={64} r={5} fill="#4285f4" stroke="#fff" strokeWidth={1.5} />
        <text x={110} y={67} textAnchor="middle" fontSize={6} fill="#fff" fontWeight="bold" fontFamily="sans-serif">↑</text>

        {/* ── Destination pin ── */}
        <circle cx={180} cy={20} r={8} fill="#ea4335" />
        <circle cx={180} cy={20} r={3.5} fill="#fff" />
        <path d="M 176 26 L 180 34 L 184 26" fill="#ea4335" />

        {/* ── Truck position (blue arrow dot) ── */}
        <circle cx={19} cy={118} r={8}  fill="#4285f4" stroke="#fff" strokeWidth={2} />
        <polygon points="19,110 15,120 19,117 23,120" fill="#fff" />

        {/* ── ETA chip ── */}
        <rect x={3} y={3} width={62} height={15} rx={3} fill="rgba(255,255,255,0.95)" />
        <text x={7}  y={12} fontSize={6.5} fontWeight="bold" fill="#1a1a1a" fontFamily="sans-serif">12 min</text>
        <text x={34} y={12} fontSize={5.5} fill="#666" fontFamily="sans-serif">· 8.4 mi</text>

        {/* ── Speed limit badge ── */}
        <rect  x={3}  y={112} width={18} height={15} rx={2} fill="#fff" stroke="#ccc" strokeWidth={0.8} />
        <rect  x={4}  y={113} width={16} height={6}  rx={1} fill="#cc2222" />
        <text  x={12} y={118} textAnchor="middle" fontSize={5} fontWeight="bold" fill="#fff" fontFamily="sans-serif">SPEED</text>
        <text  x={12} y={124} textAnchor="middle" fontSize={6} fontWeight="bold" fill="#1a1a1a" fontFamily="sans-serif">65</text>

        {/* ── Compass rose ── */}
        <circle cx={187} cy={118} r={9} fill="rgba(255,255,255,0.92)" stroke="#ddd" strokeWidth={0.8} />
        <text x={187} y={114} textAnchor="middle" fontSize={5.5} fontWeight="bold" fill="#ea4335" fontFamily="sans-serif">N</text>
        <text x={187} y={125} textAnchor="middle" fontSize={4.5} fill="#999" fontFamily="sans-serif">S</text>
        <text x={180} y={120} textAnchor="middle" fontSize={4.5} fill="#999" fontFamily="sans-serif">W</text>
        <text x={194} y={120} textAnchor="middle" fontSize={4.5} fill="#999" fontFamily="sans-serif">E</text>
        <line x1={187} y1={111} x2={187} y2={116} stroke="#ea4335" strokeWidth={1} />
        <line x1={187} y1={120} x2={187} y2={125} stroke="#bbb" strokeWidth={0.8} />

        {/* ── Zoom controls ── */}
        <rect x={185} y={46} width={12} height={24} rx={2} fill="rgba(255,255,255,0.92)" stroke="#ddd" strokeWidth={0.8} />
        <text x={191} y={57} textAnchor="middle" fontSize={9} fill="#555" fontFamily="sans-serif">+</text>
        <line x1={186} y1={58} x2={196} y2={58} stroke="#ddd" strokeWidth={0.8} />
        <text x={191} y={67} textAnchor="middle" fontSize={9} fill="#555" fontFamily="sans-serif">−</text>

      </svg>
    </div>
  );
}

// ─── Weather radar (car-screen NEXRAD style) ─────────────────────────────────
function RadarPanel() {
  const rafRef   = useRef(null);
  const startRef = useRef(null);
  const [angle, setAngle] = useState(0);

  useEffect(() => {
    const tick = (ts) => {
      if (!startRef.current) startRef.current = ts;
      setAngle(((ts - startRef.current) / 4000) * 360 % 360);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const cx = 100, cy = 68, R = 56;
  const toRad = (d) => (d * Math.PI) / 180;
  const sweepX = cx + R * Math.cos(toRad(angle - 90));
  const sweepY = cy + R * Math.sin(toRad(angle - 90));

  // Trail arc — 60° behind sweep
  const trail = 60;
  const trailStart = angle - 90 - trail;
  const ts2 = { x: cx + R * Math.cos(toRad(trailStart)), y: cy + R * Math.sin(toRad(trailStart)) };

  return (
    <div style={{ borderRadius: 6, overflow: "hidden", background: "#060e1c" }}>
      <svg viewBox="0 0 200 130" width="100%" style={{ display: "block" }}>

        {/* ── Dark background with subtle geography ── */}
        <rect width={200} height={130} fill="#060e1c" />

        {/* Faint state/county grid */}
        <path d="M 0,48 Q 60,42 100,50 Q 140,58 200,46" fill="none" stroke="#0c2240" strokeWidth={1} />
        <path d="M 0,85 Q 50,80 100,88 Q 150,96 200,82" fill="none" stroke="#0c2240" strokeWidth={1} />
        <line x1={70}  y1={0} x2={65}  y2={130} stroke="#0c2240" strokeWidth={0.8} />
        <line x1={130} y1={0} x2={135} y2={130} stroke="#0c2240" strokeWidth={0.8} />

        {/* ── Precipitation cells (NWS colour scale) ── */}
        {/* Light rain — green */}
        <ellipse cx={142} cy={44} rx={26} ry={16} fill="rgba(0,196,0,0.5)"  />
        <ellipse cx={155} cy={38} rx={16} ry={10} fill="rgba(0,228,0,0.55)" />
        {/* Moderate — yellow */}
        <ellipse cx={160} cy={33} rx={11} ry={7}  fill="rgba(228,228,0,0.6)" />
        {/* Heavy — orange */}
        <ellipse cx={164} cy={28} rx={8}  ry={5}  fill="rgba(228,100,0,0.68)" />
        {/* Severe — red */}
        <ellipse cx={167} cy={24} rx={5}  ry={3.5} fill="rgba(210,20,20,0.78)" />
        {/* Extreme — magenta */}
        <ellipse cx={169} cy={21} rx={3}  ry={2.5} fill="rgba(200,0,200,0.72)" />

        {/* Second lighter cell cluster */}
        <ellipse cx={52}  cy={32} rx={14} ry={9}  fill="rgba(0,180,0,0.38)"  />
        <ellipse cx={58}  cy={27} rx={8}  ry={5}  fill="rgba(180,180,0,0.42)" />
        <ellipse cx={62}  cy={23} rx={5}  ry={3}  fill="rgba(220,90,0,0.45)"  />

        {/* Third distant cell */}
        <ellipse cx={170} cy={90} rx={10} ry={6}  fill="rgba(0,160,0,0.3)"   />
        <ellipse cx={175} cy={86} rx={6}  ry={4}  fill="rgba(160,160,0,0.32)" />

        {/* ── Radar range rings ── */}
        {[18, 36, 56].map(r => (
          <circle key={r} cx={cx} cy={cy} r={r}
                  fill="none" stroke="#0e2e4a" strokeWidth={0.8} strokeDasharray="3,4" />
        ))}
        {/* Cardinal spokes */}
        {[0, 90, 180, 270].map(d => (
          <line key={d}
            x1={cx + 4  * Math.cos(toRad(d))} y1={cy + 4  * Math.sin(toRad(d))}
            x2={cx + 56 * Math.cos(toRad(d))} y2={cy + 56 * Math.sin(toRad(d))}
            stroke="#0e2e4a" strokeWidth={0.6}
          />
        ))}

        {/* ── Sweep trail (fading green sector) ── */}
        <path
          d={`M ${cx} ${cy} L ${ts2.x} ${ts2.y} A ${R} ${R} 0 0 1 ${sweepX} ${sweepY} Z`}
          fill="rgba(0,255,80,0.07)"
        />
        {/* Sweep line */}
        <line x1={cx} y1={cy} x2={sweepX} y2={sweepY}
              stroke="rgba(0,255,100,0.55)" strokeWidth={1.4} strokeLinecap="round" />
        {/* Bright tip glow */}
        <circle cx={sweepX} cy={sweepY} r={2.5} fill="rgba(0,255,100,0.5)" />

        {/* ── Own position ── */}
        <circle cx={cx} cy={cy} r={4.5} fill="#4285f4" stroke="#7ab3ff" strokeWidth={1.2} />
        <circle cx={cx} cy={cy} r={1.8} fill="#fff" />

        {/* ── Header bar ── */}
        <rect x={0} y={0} width={200} height={14} fill="rgba(4,10,24,0.9)" />
        <text x={4}   y={9.5} fontSize={6}   fill="#4a9aee" fontFamily="monospace" fontWeight="bold" letterSpacing="0.5">NEXRAD</text>
        <text x={54}  y={9.5} fontSize={5.5} fill="#2a6a4a" fontFamily="monospace">BASE REF  0.5°</text>
        <text x={152} y={9.5} fontSize={5.5} fill="#3a7a5a" fontFamily="monospace">14:32Z</text>

        {/* ── dBZ colour scale bar ── */}
        {[
          { x: 3,  col: "rgba(90,90,90,0.8)",   dbz: "ND"  },
          { x: 16, col: "rgba(0,196,0,0.9)",     dbz: "20"  },
          { x: 29, col: "rgba(0,228,0,0.9)",     dbz: "30"  },
          { x: 42, col: "rgba(228,228,0,0.9)",   dbz: "40"  },
          { x: 55, col: "rgba(228,100,0,0.9)",   dbz: "50"  },
          { x: 68, col: "rgba(210,20,20,0.9)",   dbz: "60"  },
          { x: 81, col: "rgba(200,0,200,0.9)",   dbz: "65+" },
        ].map(({ x, col, dbz }) => (
          <g key={x}>
            <rect x={x} y={117} width={11} height={7} rx={1} fill={col} />
            <text x={x + 5.5} y={128} textAnchor="middle" fontSize={4.5} fill="#4a7a9a" fontFamily="monospace">{dbz}</text>
          </g>
        ))}
        <text x={100} y={128} fontSize={4.5} fill="#2a5a7a" fontFamily="monospace">dBZ</text>

        {/* ── Distance rings labels ── */}
        <text x={cx + 19} y={cy - 1} fontSize={4.5} fill="#1e4a6a" fontFamily="monospace">25nm</text>
        <text x={cx + 37} y={cy - 1} fontSize={4.5} fill="#1e4a6a" fontFamily="monospace">50nm</text>

        {/* ── Storm track arrow ── */}
        <line x1={158} y1={36} x2={172} y2={18}
              stroke="rgba(255,200,0,0.6)" strokeWidth={1} strokeDasharray="3,2" />
        <polygon points="172,18 167,24 174,23" fill="rgba(255,200,0,0.7)" />

      </svg>
    </div>
  );
}

// ─── Tyre pressure grid ───────────────────────────────────────────────────────
function TyreGrid({ tyreData }) {
  // tyreData: array of axle rows, each row is array of { val, warn }
  // Default: steer(2 singles), drive1(4 duals), drive2(4 duals w/ warn), trailer1(4), trailer2(4)
  const defaultAxles = [
    { label: "STR", singles: true, tyres: [{ val: 95 }, { val: 95 }] },
    { label: "DRV1", tyres: [{ val: 95 }, { val: 95 }, { val: 95 }, { val: 95 }] },
    { label: "DRV2", tyres: [{ val: 95 }, { val: 95 }, { val: 63, warn: true }, { val: 95 }] },
    { label: "TRL1", tyres: [{ val: 95 }, { val: 95 }, { val: 95 }, { val: 95 }] },
    { label: "TRL2", tyres: [{ val: 95 }, { val: 95 }, { val: 95 }, { val: 95 }] },
  ];
  const axles = tyreData ?? defaultAxles;

  return (
    <div style={{ background: "#e8e8e8", borderRadius: 6, padding: "6px 4px 4px", fontFamily: "'Rajdhani', monospace" }}>
      <div style={{ fontSize: 9, color: "#666", textAlign: "center", marginBottom: 4, letterSpacing: "0.1em" }}>PSI</div>
      {axles.map((axle, ai) => (
        <div key={ai}>
          {/* Dashed divider before trailer axles */}
          {ai === 3 && (
            <div style={{ borderTop: "1px dashed #aaa", margin: "3px 6px", marginBottom: 4 }} />
          )}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 3, marginBottom: 3 }}>
            {axle.singles ? (
              // Steer axle — single tyres
              <>
                <TyreCell val={axle.tyres[0].val} warn={axle.tyres[0].warn} />
                <div style={{ width: 28 }} />
                <TyreCell val={axle.tyres[1].val} warn={axle.tyres[1].warn} />
              </>
            ) : (
              // Dual axles — pair left, gap, pair right
              <>
                <TyreCell val={axle.tyres[0].val} warn={axle.tyres[0].warn} />
                <TyreCell val={axle.tyres[1].val} warn={axle.tyres[1].warn} />
                <div style={{ width: 10 }} />
                <TyreCell val={axle.tyres[2].val} warn={axle.tyres[2].warn} />
                <TyreCell val={axle.tyres[3].val} warn={axle.tyres[3].warn} />
              </>
            )}
          </div>
        </div>
      ))}
      <div style={{ fontSize: 7.5, color: "#3a7a4a", marginTop: 3, paddingLeft: 4 }}>OK = 90–100 PSI</div>
      <div style={{ fontSize: 7.5, color: "#aa3333", paddingLeft: 4 }}>Red = Low PSI</div>
    </div>
  );
}

function TyreCell({ val, warn }) {
  return (
    <div style={{
      width: 22, height: 20,
      borderRadius: 3,
      background: warn ? C.red : "#ffffff",
      border: `1.5px solid ${warn ? "#aa1111" : "#999"}`,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: 8.5,
      fontWeight: warn ? 700 : 400,
      color: warn ? "#fff" : "#333",
      fontFamily: "'Rajdhani', monospace",
    }}>
      {val}
    </div>
  );
}

// ─── Info row card ────────────────────────────────────────────────────────────
function InfoCard({ label, value, highlight }) {
  const bg = highlight === "amber" ? C.amber
           : highlight === "green" ? C.greenBg
           : C.cardBg;
  const bdr = highlight === "amber" ? "#ccaa00"
            : highlight === "green" ? C.greenBdr
            : C.cardBdr;
  const textColor = highlight === "amber" ? C.amberText
                  : highlight === "green" ? C.greenDark
                  : C.textSec;

  return (
    <div style={{
      background: bg,
      border: `1px solid ${bdr}`,
      borderRadius: 8,
      padding: "4px 10px",
      textAlign: "center",
    }}>
      <div style={{ fontSize: 8, color: textColor, fontWeight: 500 }}>{label}</div>
      <div style={{ fontSize: 10, fontWeight: 700, color: textColor }}>{value}</div>
    </div>
  );
}

// ─── Action button ────────────────────────────────────────────────────────────
function ActionBtn({ label, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: C.cardBg,
        border: `1px solid ${C.cardBdr}`,
        borderRadius: 6,
        padding: "5px 8px",
        textAlign: "center",
        fontSize: 9,
        color: C.textPri,
        cursor: "pointer",
        userSelect: "none",
        fontFamily: "'Rajdhani', monospace",
        fontWeight: 600,
        letterSpacing: "0.04em",
        transition: "background 0.15s",
      }}
      onMouseDown={e => e.currentTarget.style.background = "#d0d8e0"}
      onMouseUp={e => e.currentTarget.style.background = C.cardBg}
      onMouseLeave={e => e.currentTarget.style.background = C.cardBg}
    >
      {label}
    </div>
  );
}

// ─── Alert overlay ────────────────────────────────────────────────────────────
function AlertOverlay({ alertState }) {
  const configs = {
    consider: { title: "Uncertain Obstacle",   cta: "CONSIDER MANUAL CONTROL", bg: C.amber,  text: "#111" },
    takeover: { title: "Rough weather ahead",  cta: "TAKE MANUAL CONTROL",     bg: "#dd1111", text: "#fff" },
    emergency:{ title: "Emergency Vehicle",    cta: "CONSIDER MANUAL CONTROL", bg: C.amber,  text: "#111" },
  };
  const cfg = configs[alertState];
  if (!cfg) return null;

  const [vis, setVis] = useState(true);
  const rafRef = useRef(null);
  const startRef = useRef(null);
  const speed = alertState === "takeover" ? 600 : 1400;

  useEffect(() => {
    const tick = (ts) => {
      if (!startRef.current) startRef.current = ts;
      const t = ((ts - startRef.current) % speed) / speed;
      setVis(t < 0.6);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [alertState]);

  return (
    <div style={{
      position: "absolute", inset: 0,
      background: cfg.bg,
      borderRadius: 12,
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      padding: 20, gap: 14,
      zIndex: 10,
    }}>
      <div style={{ fontSize: 16, color: cfg.text, fontWeight: 600, fontFamily: "'Rajdhani', monospace", letterSpacing: "0.05em" }}>
        {cfg.title}
      </div>
      <div style={{
        fontSize: 26, fontWeight: 900, color: cfg.text,
        fontFamily: "'Rajdhani', monospace",
        textDecoration: "underline",
        textAlign: "center", lineHeight: 1.1,
        opacity: vis ? 1 : 0.25,
        transition: "opacity 0.1s",
      }}>
        {cfg.cta}
      </div>
      <div style={{ fontSize: 10, color: cfg.text, opacity: 0.7, fontFamily: "'Rajdhani', monospace", textAlign: "center" }}>
        Message will disappear after automation disengaged
      </div>
    </div>
  );
}

// ─── Route planning overlay ───────────────────────────────────────────────────
function RouteOverlay({ onReturn }) {
  const [countdown, setCountdown] = useState(10);
  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  return (
    <div style={{
      position: "absolute", inset: 0,
      background: C.panelBg,
      borderRadius: 12,
      display: "flex", flexDirection: "column",
      padding: 12, gap: 10,
      zIndex: 10,
    }}>
      <div style={{ display: "flex", gap: 8, flex: 1 }}>
        {/* Current route */}
        <div style={{ flex: 1, background: "#d0d8d0", borderRadius: 8, display: "flex", flexDirection: "column", alignItems: "center", padding: 8, gap: 6 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: C.textPri, fontFamily: "'Rajdhani', monospace" }}>Current Route</div>
          <div style={{ fontSize: 11, color: C.red, fontWeight: 700, fontFamily: "'Rajdhani', monospace" }}>ETA: <span style={{ fontSize: 14 }}>10 Mins</span></div>
          <svg viewBox="0 0 80 80" width={80} height={80}>
            <path d="M 40 70 Q 20 40 35 20 Q 45 10 55 5" fill="none" stroke={C.red} strokeWidth={3} strokeLinecap="round" />
            <polygon points="55,5 48,14 62,12" fill={C.red} />
          </svg>
        </div>
        {/* Alt route */}
        <div style={{ flex: 1, background: "#d0dcd0", borderRadius: 8, display: "flex", flexDirection: "column", alignItems: "center", padding: 8, gap: 6 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: C.textPri, fontFamily: "'Rajdhani', monospace" }}>Alternate Route</div>
          <div style={{ fontSize: 11, color: C.routeGreen, fontWeight: 700, fontFamily: "'Rajdhani', monospace" }}>ETA: <span style={{ fontSize: 14 }}>4 mins</span></div>
          <svg viewBox="0 0 80 80" width={80} height={80}>
            <path d="M 40 70 Q 50 45 45 25 Q 42 15 38 5" fill="none" stroke={C.routeGreen} strokeWidth={3} strokeLinecap="round" />
            <polygon points="38,5 31,14 45,15" fill={C.routeGreen} />
          </svg>
        </div>
      </div>

      {/* Countdown bar */}
      <div style={{
        background: "#b0c0cc", borderRadius: 6, padding: "5px 10px",
        textAlign: "center", fontSize: 9, color: C.textPri,
        fontFamily: "'Rajdhani', monospace", fontWeight: 600,
      }}>
        {countdown > 0
          ? `Selecting Alternate Route in ${countdown}s`
          : "Alternate Route Selected"}
      </div>

      <ActionBtn label="Find additional routes" />
      <ActionBtn label="Return to main screen" onClick={onReturn} />
    </div>
  );
}

// ─── Panel C ──────────────────────────────────────────────────────────────────
/**
 * Props:
 *   remainingTime   {string}  default "30 mins"
 *   deliveryTime    {string}  default "15 mins"
 *   messages        {number}  default 2
 *   alertState      {string}  "normal"|"consider"|"takeover"|"emergency"|"route"
 *   tyreData        {array}   optional custom axle data
 *   onFeedback      {fn}
 *   onDocuments     {fn}
 *   onCameras       {fn}
 *   onOther         {fn}
 */
export default function PanelC({
  remainingTime = "30 mins",
  deliveryTime  = "15 mins",
  messages      = 2,
  alertState    = "normal",
  tyreData,
  onFeedback    = () => {},
  onDocuments   = () => {},
  onCameras     = () => {},
  onOther       = () => {},
}) {
  const [showRoute, setShowRoute] = useState(false);

  useEffect(() => {
    if (alertState === "route") setShowRoute(true);
    else setShowRoute(false);
  }, [alertState]);

  const showAlert = ["consider", "takeover", "emergency"].includes(alertState);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;600;700;900&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: transparent; }
      `}</style>

      <div style={{
        display: "inline-flex",
        flexDirection: "column",
        gap: 6,
        background: C.panelBg,
        border: `2px solid ${C.panelBdr}`,
        borderRadius: 14,
        padding: 10,
        fontFamily: "'Rajdhani', monospace",
        position: "relative",
        width: 220,
      }}>

        {/* Alert overlay */}
        {showAlert && <AlertOverlay alertState={alertState} />}
        {showRoute  && <RouteOverlay onReturn={() => setShowRoute(false)} />}

        {/* Map + Radar */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 7 }}>
          <MapPanel alertState={alertState} />
          <RadarPanel />
        </div>

        {/* Info cards */}
        <InfoCard label="Remaining Time:"        value={remainingTime} highlight="amber" />
        <InfoCard label="Scheduled Delivery Time:" value={deliveryTime}  highlight="green" />
        <InfoCard label={`Company Messages: ${messages}`} value="" />

        {/* Actions + Tyre grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 5, alignItems: "start" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            <ActionBtn label="Documents"     onClick={onDocuments} />
            <ActionBtn label="Check Cameras" onClick={onCameras}   />
            <ActionBtn label="Other"         onClick={onOther}     />
          </div>
          <TyreGrid tyreData={tyreData} />
        </div>

        {/* Feedback bar */}
        <div
          onClick={onFeedback}
          style={{
            background: C.cardBg,
            border: `1px solid ${C.cardBdr}`,
            borderRadius: 8,
            padding: "6px 10px",
            textAlign: "center",
            fontSize: 10,
            color: C.textPri,
            cursor: "pointer",
            fontWeight: 600,
            letterSpacing: "0.05em",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
            userSelect: "none",
          }}
        >
          Feedback
          <svg width="9" height="13" viewBox="0 0 9 13">
            <rect x="2.5" y="0" width="4" height="8" rx="2" fill="#555" />
            <path d="M0.5 6 Q0.5 10 4.5 10 Q8.5 10 8.5 6" fill="none" stroke="#555" strokeWidth="1" />
            <line x1="4.5" y1="10" x2="4.5" y2="12.5" stroke="#555" strokeWidth="1" />
          </svg>
        </div>

      </div>
    </>
  );
}
