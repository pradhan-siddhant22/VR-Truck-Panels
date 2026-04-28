import { useRef, useEffect, useState } from "react";

// ─── Geometry helpers ─────────────────────────────────────────────────────────
const PI  = Math.PI;
const rad = (d) => (d * PI) / 180;

function polarX(cx, cy, r, angleDeg) { return cx + r * Math.cos(rad(angleDeg)); }
function polarY(cx, cy, r, angleDeg) { return cy + r * Math.sin(rad(angleDeg)); }

// Map a value onto a sweep arc
function valToAngle(val, min, max, startDeg = 150, endDeg = 390) {
  const t = Math.max(0, Math.min(1, (val - min) / (max - min)));
  return startDeg + t * (endDeg - startDeg);
}

// Build SVG arc path string
function arcPath(cx, cy, r, startDeg, endDeg) {
  const s = { x: polarX(cx, cy, r, startDeg), y: polarY(cx, cy, r, startDeg) };
  const e = { x: polarX(cx, cy, r, endDeg),   y: polarY(cx, cy, r, endDeg)   };
  const large = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
}

// ─── Single gauge ─────────────────────────────────────────────────────────────
function Gauge({
  cx, cy, r,
  min, max,
  value,
  majorStep,
  minorStep,
  label,
  sublabel,
  unit,
  odo,
  face = "dark",      // "dark" | "white" | "chrome"
  accentColor = "#cc5533",
  startDeg = 150,
  endDeg   = 390,
}) {
  const sweepDeg  = endDeg - startDeg;
  const needleAng = valToAngle(value, min, max, startDeg, endDeg);

  // Tick marks
  const ticks = [];
  for (let v = min; v <= max + 1e-9; v += minorStep) {
    const isMajor = Math.abs(Math.round(v / majorStep) * majorStep - v) < 1e-6;
    const ang     = valToAngle(v, min, max, startDeg, endDeg);
    const ro      = r - 4;
    const ri      = isMajor ? r - 16 : r - 10;
    ticks.push({
      x1: polarX(cx, cy, ro, ang), y1: polarY(cx, cy, ro, ang),
      x2: polarX(cx, cy, ri, ang), y2: polarY(cx, cy, ri, ang),
      major: isMajor,
      label: isMajor ? (Number.isInteger(v) ? String(v) : v.toFixed(1)) : null,
      lx: polarX(cx, cy, r - 28, ang),
      ly: polarY(cx, cy, r - 28, ang),
    });
  }

  const faceFill   = face === "white" ? "#f0f0f0" : "#111111";
  const bezelFill  = face === "chrome" ? "#a0a0a0" : "#1a1a1a";
  const bezelStroke= face === "chrome" ? "#888888" : "#080808";
  const tickColor  = face === "white"  ? "#333333" : (accentColor ?? "#cccccc");
  const labelColor = face === "white"  ? "#111111" : (accentColor ?? "#aaaaaa");
  const textColor  = face === "white"  ? "#111111" : "#cccccc";

  return (
    <g>
      {/* Bezel */}
      <circle cx={cx} cy={cy} r={r + 10} fill={bezelFill} stroke={bezelStroke} strokeWidth={2} />
      {/* Face */}
      <circle cx={cx} cy={cy} r={r}      fill={faceFill} />
      {/* Track arc */}
      <path d={arcPath(cx, cy, r - 7, startDeg, endDeg)}
            fill="none" stroke={face === "white" ? "#dddddd" : "#1e1e1e"} strokeWidth={9} strokeLinecap="round" />

      {/* Ticks */}
      {ticks.map((t, i) => (
        <g key={i}>
          <line x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2}
                stroke={tickColor} strokeWidth={t.major ? 2 : 1} strokeLinecap="round" />
          {t.major && t.label !== null && (
            <text x={t.lx} y={t.ly} textAnchor="middle" dominantBaseline="middle"
                  fontSize={r < 70 ? 10 : 12} fontWeight="bold"
                  fill={labelColor} fontFamily="'Rajdhani', monospace">
              {t.label}
            </text>
          )}
        </g>
      ))}

      {/* Odometer box */}
      {odo && (
        <>
          <rect x={cx - 36} y={cy + r * 0.3} width={72} height={18} rx={3} fill="#111" />
          <text x={cx} y={cy + r * 0.3 + 9} textAnchor="middle" dominantBaseline="middle"
                fontSize={11} fontFamily="monospace" fill="#cccccc">
            {odo}
          </text>
        </>
      )}

      {/* Label */}
      {label && (
        <text x={cx} y={cy + r * 0.63} textAnchor="middle" dominantBaseline="middle"
              fontSize={r < 70 ? 11 : 14} fontWeight="bold"
              fill={labelColor} fontFamily="'Rajdhani', monospace">
          {label}
        </text>
      )}
      {sublabel && (
        <text x={cx} y={cy + r * 0.63 + 15} textAnchor="middle" dominantBaseline="middle"
              fontSize={9} fill={face === "white" ? "#666" : "#888"} fontFamily="'Rajdhani', monospace">
          {sublabel}
        </text>
      )}

      {/* Needle */}
      <line
        x1={cx} y1={cy}
        x2={polarX(cx, cy, r - 14, needleAng)}
        y2={polarY(cx, cy, r - 14, needleAng)}
        stroke="#cc2222" strokeWidth={r < 70 ? 2 : 3} strokeLinecap="round"
      />
      {/* Hub */}
      <circle cx={cx} cy={cy} r={r < 70 ? 5 : 8}  fill="#2a2a2a" />
      <circle cx={cx} cy={cy} r={r < 70 ? 3 : 5}  fill="#555555" />
    </g>
  );
}

// ─── Auto On/Off buttons ──────────────────────────────────────────────────────
function AutoButtons({ autoOn, onToggle }) {
  return (
    <div style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 8 }}>
      {[
        { key: true,  label: "Auto On",  bg: autoOn  ? "#2e7d3a" : "#1a2a1a", color: autoOn  ? "#ffffff" : "#3a5a3a", border: autoOn  ? "#2e7d3a" : "#223322" },
        { key: false, label: "Auto Off", bg: !autoOn ? "#7d3a2e" : "#2a1a1a", color: !autoOn ? "#ffffff" : "#5a3a3a", border: !autoOn ? "#7d3a2e" : "#332222" },
      ].map(({ key, label, bg, color, border }) => (
        <div
          key={String(key)}
          onClick={() => onToggle(key)}
          style={{
            background: bg,
            border: `1px solid ${border}`,
            borderRadius: 9,
            padding: "5px 16px",
            fontSize: 11,
            fontWeight: 600,
            color,
            cursor: "pointer",
            fontFamily: "'Rajdhani', monospace",
            letterSpacing: "0.05em",
            userSelect: "none",
            transition: "all 0.2s",
          }}
        >
          {label}
        </div>
      ))}
    </div>
  );
}

// ─── Alert banner ─────────────────────────────────────────────────────────────
function AlertBanner({ alertState }) {
  const alerts = {
    consider: { label: "CONSIDER MANUAL TAKEOVER", bg: "#ffff00", color: "#111111" },
    takeover: { label: "TAKE MANUAL CONTROL NOW",  bg: "#ff2222", color: "#111111" },
  };
  const a = alerts[alertState];
  if (!a) return null;

  const [vis, setVis] = useState(true);
  const rafRef = useRef(null);
  const startRef = useRef(null);
  useEffect(() => {
    const speed = alertState === "takeover" ? 600 : 1400;
    const tick = (ts) => {
      if (!startRef.current) startRef.current = ts;
      const t = ((ts - startRef.current) % speed) / speed;
      setVis(t < 0.5);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [alertState]);

  return (
    <div style={{
      background: a.bg,
      borderRadius: 8,
      padding: "6px 20px",
      textAlign: "center",
      fontFamily: "'Rajdhani', monospace",
      fontSize: 15,
      fontWeight: 700,
      color: a.color,
      letterSpacing: "0.08em",
      opacity: vis ? 1 : 0.2,
      transition: "opacity 0.1s",
      marginBottom: 8,
    }}>
      {a.label}
    </div>
  );
}

// ─── Dashboard (Panel B) ──────────────────────────────────────────────────────
/**
 * Props:
 *   speed      {number}  current speed mph,  default 57
 *   rpm        {number}  current RPM ×1000,  default 1.4
 *   fuel       {number}  0–1 fraction,       default 0.1
 *   temp       {number}  0–1 fraction,       default 0.55
 *   odo        {string}  odometer string,    default "000247"
 *   autoOn     {boolean} automation engaged, default true
 *   alertState {string}  "normal"|"consider"|"takeover"
 *   onAutoToggle {fn}    called with bool when buttons clicked
 */
export default function Dashboard({
  speed      = 57,
  rpm        = 1.4,
  fuel       = 0.1,
  temp       = 0.55,
  odo        = "000247",
  autoOn     = true,
  alertState = "normal",
  onAutoToggle = () => {},
}) {
  // SVG canvas dimensions
  const W = 800, H = 220;
  const cy = 110;
  const fuelCX = 80, speedoCX = 270, rpmCX = 500, tempCX = 700;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: transparent; }
      `}</style>

      <div style={{
        display: "inline-flex",
        flexDirection: "column",
        background: "#1c1c1c",
        border: "1px solid #1e2d3d",
        padding: "10px 8px 8px",
        fontFamily: "'Rajdhani', monospace",
      }}>
        <AutoButtons autoOn={autoOn} onToggle={onAutoToggle} />
        <AlertBanner alertState={alertState} />

        <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{ display: "block" }}>
          {/* Fuel — small dark gauge */}
          <Gauge
            cx={fuelCX} cy={cy} r={62}
            min={0} max={1} value={fuel}
            majorStep={0.25} minorStep={0.125}
            label="FUEL" sublabel="LEVEL"
            face="dark" accentColor="#cc5533"
          />

          {/* Speedometer — large white gauge */}
          <Gauge
            cx={speedoCX} cy={cy} r={92}
            min={0} max={120} value={speed}
            majorStep={20} minorStep={10}
            label="MPH" odo={odo}
            face="white" accentColor="#222222"
          />

          {/* RPM — large chrome gauge */}
          <Gauge
            cx={rpmCX} cy={cy} r={92}
            min={0} max={14} value={rpm}
            majorStep={2} minorStep={1}
            label="RPM" sublabel="×1000"
            face="chrome" accentColor="#e8a030"
          />

          {/* Temp — small chrome gauge */}
          <Gauge
            cx={tempCX} cy={cy} r={62}
            min={0} max={1} value={temp}
            majorStep={0.5} minorStep={0.125}
            label="TEMP"
            face="chrome" accentColor="#4a9abf"
          />
        </svg>
      </div>
    </>
  );
}
