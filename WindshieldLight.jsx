import { useState, useEffect, useRef } from "react";

const STATES = {
  normal:   { color: "#00e5ff", glow: "rgba(0,229,255,0.5)"  },
  consider: { color: "#ffe600", glow: "rgba(255,230,0,0.5)"  },
  takeover: { color: "#ff2222", glow: "rgba(255,34,34,0.6)"  },
  route:    { color: "#22ff88", glow: "rgba(34,255,136,0.5)" },
  off:      { color: "#0a1520", glow: "rgba(0,0,0,0)"        },
};

const STRIP_W = 6;
const CORNER  = 48;

export default function WindshieldLight({ stateKey = "normal" }) {
  const cfg = STATES[stateKey] ?? STATES.normal;
  const pulse = stateKey === "consider" || stateKey === "takeover";

  const [opacity, setOpacity] = useState(1);
  const rafRef   = useRef(null);
  const startRef = useRef(null);

  useEffect(() => {
    cancelAnimationFrame(rafRef.current);
    startRef.current = null;
    if (!pulse) { setOpacity(1); return; }
    const speed = stateKey === "takeover" ? 600 : 1400;
    const tick = (ts) => {
      if (!startRef.current) startRef.current = ts;
      const t = ((ts - startRef.current) % speed) / speed;
      const v = t < 0.5 ? t * 2 : 2 - t * 2;
      setOpacity(0.35 + v * 0.65);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [pulse, stateKey]);

  const filterId = `glow-${stateKey}`;

  return (
    <div style={{
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      opacity,
    }}>
      <svg
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}
        viewBox="0 0 900 420"
        preserveAspectRatio="none"
      >
        <defs>
          <filter id={filterId} x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Outer bloom */}
        <rect
          x={1} y={1} width={898} height={418}
          rx={CORNER} ry={CORNER}
          fill="none"
          stroke={cfg.glow}
          strokeWidth={STRIP_W * 6}
          filter={`url(#${filterId})`}
          style={{ transition: "stroke 0.5s ease" }}
        />

        {/* Sharp strip */}
        <rect
          x={1} y={1} width={898} height={418}
          rx={CORNER} ry={CORNER}
          fill="none"
          stroke={cfg.color}
          strokeWidth={STRIP_W}
          style={{ transition: "stroke 0.5s ease" }}
        />
      </svg>
    </div>
  );
}
