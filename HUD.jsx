import { useState, useEffect, useRef } from "react";

const AUTOMATION_STATES = {
  on:  { label: "AUTOMATION ON",  bg: "#0a2e15", border: "#2dcc6e", color: "#2dcc6e" },
  off: { label: "MANUAL CONTROL", bg: "#2e1a0a", border: "#cc7722", color: "#cc7722" },
};

const ALERT_STATES = {
  normal:   null,
  consider: { label: "CONSIDER MANUAL", color: "#ffe600" },
  takeover: { label: "TAKE CONTROL NOW", color: "#ff2222" },
  route:    { label: "ALT ROUTE FOUND",  color: "#22ff88" },
};

function Divider() {
  return (
    <div style={{
      width: 1,
      alignSelf: "stretch",
      background: "#1a2a3a",
      margin: "0 14px",
      flexShrink: 0,
    }} />
  );
}

function SpeedLimit({ limit = 60 }) {
  return (
    <div style={{
      width: 44,
      height: 44,
      borderRadius: "50%",
      border: "3px solid #cc2222",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
    }}>
      <span style={{ fontSize: 19, fontWeight: 700, color: "#eeeeee", lineHeight: 1 }}>
        {limit}
      </span>
    </div>
  );
}

function GapBars({ color = "#2dcc6e" }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5, flexShrink: 0 }}>
      {[0, 1, 2].map(i => (
        <div key={i} style={{ width: 24, height: 3, borderRadius: 1.5, background: color }} />
      ))}
    </div>
  );
}

function NavInfo({ distance = "12 mi", exit = "Exit 31" }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
      <svg width="20" height="26" viewBox="0 0 20 26" fill="none">
        <line x1="9" y1="2"  x2="9"  y2="16" stroke="#e8f4ff" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="9" y1="16" x2="18" y2="7"  stroke="#e8f4ff" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="9" y1="20" x2="9"  y2="24" stroke="#e8f4ff" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ fontSize: 17, fontWeight: 700, color: "#e8f4ff", lineHeight: 1.1 }}>{distance}</span>
        <span style={{ fontSize: 11, color: "#5a8aaa", lineHeight: 1.2 }}>{exit}</span>
      </div>
    </div>
  );
}

function AutoBadge({ mode = "on", alertState = "normal" }) {
  const auto  = AUTOMATION_STATES[mode];
  const alert = ALERT_STATES[alertState];
  const pulse = alertState === "consider" || alertState === "takeover";

  const [opacity, setOpacity] = useState(1);
  const rafRef   = useRef(null);
  const startRef = useRef(null);

  useEffect(() => {
    cancelAnimationFrame(rafRef.current);
    startRef.current = null;
    if (!pulse) { setOpacity(1); return; }
    const speed = alertState === "takeover" ? 500 : 1200;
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

  const src = alert ?? auto;

  return (
    <div style={{
      padding: "6px 18px",
      borderRadius: 6,
      background: alert ? `${alert.color}18` : auto.bg,
      border: `1px solid ${src.border ?? src.color}`,
      flexShrink: 0,
      opacity,
    }}>
      <span style={{
        fontSize: 13,
        fontWeight: 700,
        letterSpacing: "0.1em",
        color: src.color,
        whiteSpace: "nowrap",
      }}>
        {src.label}
      </span>
    </div>
  );
}

export default function HUD({
  speedLimit   = 60,
  setSpeed     = 58,
  currentSpeed = 57,
  distance     = "12 mi",
  exit         = "Exit 31",
  autoMode     = "on",
  alertState   = "normal",
}) {
  const autoColor = autoMode === "on" ? "#2dcc6e" : "#cc7722";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: transparent; }
      `}</style>

      <div style={{
        display: "inline-flex",
        alignItems: "center",
        background: "rgba(13,17,24,0.82)",
        backdropFilter: "blur(8px)",
        border: "1px solid #0d1a2a",
        borderRadius: 0,
        padding: "8px 18px",
        fontFamily: "'Rajdhani', monospace",
        whiteSpace: "nowrap",
        gap: 0,
      }}>

        <SpeedLimit limit={speedLimit} />
        <Divider />

        <div style={{ display: "flex", flexDirection: "column", flexShrink: 0 }}>
          <span style={{ fontSize: 11, color: autoColor, lineHeight: 1 }}>SET</span>
          <span style={{ fontSize: 19, fontWeight: 700, color: autoColor, lineHeight: 1.1 }}>{setSpeed}</span>
        </div>

        <div style={{ width: 16 }} />

        <div style={{ display: "flex", alignItems: "baseline", gap: 6, flexShrink: 0 }}>
          <span style={{ fontSize: 34, fontWeight: 700, color: "#e8f4ff", lineHeight: 1 }}>{currentSpeed}</span>
          <span style={{ fontSize: 13, color: "#7aaabf", lineHeight: 1 }}>mph</span>
        </div>

        <Divider />

        <AutoBadge mode={autoMode} alertState={alertState} />

        <div style={{ width: 14 }} />
        <GapBars color={autoColor} />

        <Divider />

        <NavInfo distance={distance} exit={exit} />

      </div>
    </>
  );
}
