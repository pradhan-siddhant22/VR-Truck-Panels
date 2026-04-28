import { useState, useEffect, useRef } from "react";

// ─── Animated dashed lane marker ─────────────────────────────────────────────
function LaneMarkers({ W, H }) {
  const [offset, setOffset] = useState(0);
  const rafRef   = useRef(null);
  const startRef = useRef(null);

  useEffect(() => {
    const tick = (ts) => {
      if (!startRef.current) startRef.current = ts;
      // scroll downward at ~40px/sec
      setOffset(((ts - startRef.current) * 0.04) % 23);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const marks = [];
  for (let y = -23 + offset; y < H; y += 23) {
    marks.push(
      <rect key={y} x={W / 2 - 1.5} y={y} width={3} height={14}
            rx={1.5} fill="#2a3a2a" opacity={0.9} />
    );
  }
  return <g>{marks}</g>;
}

// ─── Animated trajectory arc ──────────────────────────────────────────────────
function TrajectoryArc({ W, H, alertState }) {
  const color  = alertState === "consider"  ? "#ffe600"
               : alertState === "takeover"  ? "#ff2222"
               : alertState === "emergency" ? "#ffe600"
               : "#3a7abf";

  // Pulse opacity for alert states
  const [opacity, setOpacity] = useState(1);
  const rafRef   = useRef(null);
  const startRef = useRef(null);
  const pulse = alertState === "consider" || alertState === "takeover" || alertState === "emergency";

  useEffect(() => {
    cancelAnimationFrame(rafRef.current);
    startRef.current = null;
    if (!pulse) { setOpacity(1); return; }
    const speed = alertState === "takeover" ? 600 : 1300;
    const tick = (ts) => {
      if (!startRef.current) startRef.current = ts;
      const t = ((ts - startRef.current) % speed) / speed;
      const v = t < 0.5 ? t * 2 : 2 - t * 2;
      setOpacity(0.3 + v * 0.7);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [pulse, alertState]);

  const cx = W / 2;
  const arrowTip = 40;

  return (
    <g opacity={opacity}>
      {/* Dashed trajectory line */}
      <line
        x1={cx} y1={H - 35}
        x2={cx} y2={arrowTip + 20}
        stroke={color} strokeWidth={2.5}
        strokeDasharray="9,6" strokeLinecap="round"
      />
      {/* Arrow head */}
      <polygon
        points={`${cx},${arrowTip} ${cx - 10},${arrowTip + 22} ${cx + 10},${arrowTip + 22}`}
        fill={color}
      />
      {/* Soft glow */}
      <line
        x1={cx} y1={H - 35}
        x2={cx} y2={arrowTip + 20}
        stroke={color} strokeWidth={8}
        strokeDasharray="9,6" strokeLinecap="round"
        opacity={0.12}
      />
    </g>
  );
}

// ─── Truck top-down SVG ───────────────────────────────────────────────────────
function TruckTopDown({ cx, ty, alertState }) {
  const cabColor    = alertState !== "normal" ? "#2a3a7a" : "#2a4a7a";
  const bodyColor   = alertState !== "normal" ? "#1e2e5a" : "#2a4a7a";
  const borderColor = alertState !== "normal" ? "#4a6acc" : "#3a6aaa";

  const tx = cx - 14, tw = 28, th = 48;

  return (
    <g>
      {/* Trailer body */}
      <rect x={tx} y={ty} width={tw} height={th} rx={5}
            fill={bodyColor} stroke={borderColor} strokeWidth={1.5} />
      {/* Cab */}
      <rect x={tx + 3} y={ty + 2} width={tw - 6} height={11} rx={2}
            fill="#0d1e3a" />
      {/* Cab / trailer divider line */}
      <line x1={tx} y1={ty + 15} x2={tx + tw} y2={ty + 15}
            stroke={borderColor} strokeWidth={1} />

      {/* Wheels — 3 axles, 2 sides */}
      {[ty + 4, ty + 22, ty + 34].map((wy) => (
        [tx - 5, tx + tw - 2].map((wx) => (
          <rect key={`${wx}-${wy}`} x={wx} y={wy} width={4} height={9} rx={1}
                fill="#0d0d0d" stroke="#1a1a1a" strokeWidth={0.5} />
        ))
      ))}
    </g>
  );
}

// ─── Roadside trees ───────────────────────────────────────────────────────────
function RoadsideTrees({ W, H }) {
  const leftTrees  = [];
  const rightTrees = [];
  const spacing = 48;

  for (let y = 10; y < H; y += spacing) {
    // Large tree left
    leftTrees.push(
      <rect key={`la${y}`} x={4}  y={y}      width={16} height={30} rx={3} fill="#1a3a1a" />
    );
    // Small tree left
    if (y + 18 < H) leftTrees.push(
      <rect key={`lb${y}`} x={20} y={y + 18} width={11} height={22} rx={3} fill="#162e16" />
    );
    // Large tree right
    rightTrees.push(
      <rect key={`ra${y}`} x={W - 20} y={y}      width={16} height={30} rx={3} fill="#1a3a1a" />
    );
    // Small tree right
    if (y + 18 < H) rightTrees.push(
      <rect key={`rb${y}`} x={W - 31} y={y + 18} width={11} height={22} rx={3} fill="#162e16" />
    );
  }
  return <g>{leftTrees}{rightTrees}</g>;
}

// ─── Hazard object (Task 3 / Task 6) ─────────────────────────────────────────
function HazardObject({ W, alertState }) {
  if (alertState === "consider") {
    // Unknown obstacle — yellow square ahead-left
    return (
      <g>
        <rect x={W / 2 - 28} y={28} width={13} height={13} rx={2}
              fill="#ffe600" opacity={0.9} />
        <text x={W / 2 - 21} y={37} textAnchor="middle"
              fontSize={7} fontWeight="bold" fill="#1a1a00" fontFamily="monospace">?</text>
      </g>
    );
  }
  if (alertState === "emergency") {
    // Emergency vehicle — blue rectangle with siren dot, ahead or behind
    return (
      <g>
        <rect x={W / 2 - 11} y={14} width={22} height={14} rx={2}
              fill="#1a3acc" stroke="#4a6aff" strokeWidth={1} />
        <circle cx={W / 2} cy={13} r={3} fill="#ff3333" />
        <text x={W / 2} y={23} textAnchor="middle"
              fontSize={5} fontWeight="bold" fill="#ffffff" fontFamily="monospace">EV</text>
      </g>
    );
  }
  return null;
}

// ─── Speed badge ──────────────────────────────────────────────────────────────
function SpeedBadge({ W, H, speed, alertState }) {
  const color = alertState === "takeover"  ? "#ff2222"
              : alertState === "consider"  ? "#ffe600"
              : alertState === "emergency" ? "#ffe600"
              : "#2dcc6e";
  const bg    = alertState === "takeover"  ? "#2a0000"
              : alertState === "consider"  ? "#2a2200"
              : alertState === "emergency" ? "#2a2200"
              : "#091809";
  const bdr   = alertState === "takeover"  ? "#551111"
              : alertState === "consider"  ? "#554400"
              : alertState === "emergency" ? "#554400"
              : "#1a4a28";

  return (
    <g>
      <rect x={W / 2 - 26} y={H - 20} width={52} height={16} rx={3}
            fill={bg} stroke={bdr} strokeWidth={1} />
      <text x={W / 2} y={H - 11} textAnchor="middle" dominantBaseline="middle"
            fontSize={9} fontWeight="bold" fill={color}
            fontFamily="'Rajdhani', monospace">
        {speed} mph
      </text>
    </g>
  );
}

// ─── Panel E ──────────────────────────────────────────────────────────────────
/**
 * Props:
 *   speed      {number}  current speed mph, default 57
 *   alertState {string}  "normal"|"consider"|"takeover"|"emergency"
 */
export default function PanelE({
  speed      = 57,
  alertState = "normal",
}) {
  const W = 80, H = 200;
  const cx = W / 2;
  const truckTop = H - 75;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: transparent; }
      `}</style>

      <div style={{ display: "inline-block" }}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width={W}
          height={H}
          style={{ display: "block", background: "transparent" }}
        >
          {/* ── Road surface ── */}
          <rect x={0}           y={0} width={W}           height={H} fill="#09090f" />
          <rect x={W * 0.22}    y={0} width={W * 0.56}    height={H} fill="#161616" />

          {/* Road edges */}
          <rect x={W * 0.22}        y={0} width={4} height={H} fill="#1e1e1e" />
          <rect x={W * 0.78 - 4}    y={0} width={4} height={H} fill="#1e1e1e" />

          {/* ── Trees ── */}
          <RoadsideTrees W={W} H={H} />

          {/* ── Animated centre lane markers ── */}
          <LaneMarkers W={W} H={H} />

          {/* ── Hazard / emergency object ── */}
          <HazardObject W={W} alertState={alertState} />

          {/* ── Trajectory arc ── */}
          <TrajectoryArc W={W} H={H} alertState={alertState} />

          {/* ── Truck top-down ── */}
          <TruckTopDown cx={cx} ty={truckTop} alertState={alertState} />

          {/* ── Speed badge ── */}
          <SpeedBadge W={W} H={H} speed={speed} alertState={alertState} />
        </svg>
      </div>
    </>
  );
}
