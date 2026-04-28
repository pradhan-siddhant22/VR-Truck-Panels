import { useState } from "react";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const PI  = Math.PI;
const rad = (d) => (d * PI) / 180;
const px  = (cx, cy, r, deg) => ({ x: cx + r * Math.cos(rad(deg)), y: cy + r * Math.sin(rad(deg)) });

// ─── Control pod button ───────────────────────────────────────────────────────
function PodButton({ x, y, w, h, label, red = false, onClick }) {
  const [pressed, setPressed] = useState(false);
  const bg     = red ? (pressed ? "#441414" : "#1e0a0a") : (pressed ? "#1e4a2e" : "#0d2215");
  const border = red ? "#441414" : "#1e4428";
  const color  = red ? "#cc3333" : "#2dcc6e";

  return (
    <g
      style={{ cursor: "pointer" }}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => { setPressed(false); onClick?.(); }}
      onMouseLeave={() => setPressed(false)}
    >
      <rect x={x} y={y} width={w} height={h} rx={5} fill={bg} stroke={border} strokeWidth={1} />
      <text
        x={x + w / 2} y={y + h / 2}
        textAnchor="middle" dominantBaseline="middle"
        fontSize={14} fontWeight="bold" fontFamily="'Rajdhani', monospace"
        fill={color}
      >
        {label}
      </text>
    </g>
  );
}

// ─── Control pod container ────────────────────────────────────────────────────
function Pod({ x, y, w, h, buttons, onPress }) {
  const btnH = (h - 16) / buttons.length - 5;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={10} fill="#111111" stroke="#1e1e1e" strokeWidth={1} />
      {buttons.map((b, i) => (
        <PodButton
          key={i}
          x={x + 7}
          y={y + 8 + i * (btnH + 5)}
          w={w - 14}
          h={btnH}
          label={b.label}
          red={b.red}
          onClick={() => onPress?.(b.label)}
        />
      ))}
    </g>
  );
}

// ─── Auto hub button ──────────────────────────────────────────────────────────
function AutoHub({ cx, cy, autoOn, onToggle }) {
  const color  = autoOn ? "#4a9aee" : "#cc5533";
  const bg     = autoOn ? "#0a1e38" : "#2a0e08";
  const border = autoOn ? "#1a4a88" : "#661a0a";

  return (
    <g style={{ cursor: "pointer" }} onClick={onToggle}>
      <rect x={cx - 52} y={cy - 28} width={104} height={56} rx={10} fill={bg} stroke={border} strokeWidth={1.5} />
      <text x={cx} y={cy - 9}  textAnchor="middle" dominantBaseline="middle"
            fontSize={18} fontWeight="bold" fontFamily="'Rajdhani', monospace" fill={color}>
        AUTO
      </text>
      <text x={cx} y={cy + 12} textAnchor="middle" dominantBaseline="middle"
            fontSize={14} fontFamily="'Rajdhani', monospace" fill={color}>
        {autoOn ? "ON" : "OFF"}
      </text>
    </g>
  );
}

// ─── Steering Wheel (Panel A) ─────────────────────────────────────────────────
/**
 * Props:
 *   autoOn    {boolean}  automation engaged, default true
 *   onAutoToggle {fn}   called when hub clicked
 *   onButtonPress {fn}  called with button label string
 */
export default function SteeringWheel({
  autoOn       = true,
  onAutoToggle = () => {},
  onButtonPress = () => {},
}) {
  const W = 480, H = 480;
  const cx = 240, cy = 240, R = 210;

  // Grip texture segments — alternating dark bands around the rim
  const gripSegs = Array.from({ length: 24 }, (_, i) => {
    const a1 = (i * 360) / 24;
    const a2 = a1 + 360 / 24;
    const p1 = px(cx, cy, R, a1);
    const p2 = px(cx, cy, R, a2);
    const large = a2 - a1 > 180 ? 1 : 0;
    return {
      d: `M ${p1.x} ${p1.y} A ${R} ${R} 0 ${large} 1 ${p2.x} ${p2.y}`,
      fill: i % 2 === 0 ? "#2a2a2a" : "#1c1c1c",
    };
  });

  // Three spokes at 270°, 30°, 150°
  const spokes = [270, 30, 150];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@400;600;700&display=swap');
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
          {/* ── Outer rim base ── */}
          <circle cx={cx} cy={cy} r={R} fill="none" stroke="#1e1e1e" strokeWidth={32} />
          <circle cx={cx} cy={cy} r={R} fill="none" stroke="#252525" strokeWidth={26} />

          {/* ── Grip texture ── */}
          {gripSegs.map((s, i) => (
            <path key={i} d={s.d} fill="none" stroke={s.fill} strokeWidth={22} />
          ))}

          {/* ── Blue accent arc (bottom of rim, ~210°–330°) ── */}
          {(() => {
            const s = px(cx, cy, R, 210), e = px(cx, cy, R, 330);
            return (
              <>
                {/* Glow */}
                <path
                  d={`M ${s.x} ${s.y} A ${R} ${R} 0 0 1 ${e.x} ${e.y}`}
                  fill="none" stroke="rgba(80,130,255,0.25)" strokeWidth={12} strokeLinecap="round"
                />
                {/* Core */}
                <path
                  d={`M ${s.x} ${s.y} A ${R} ${R} 0 0 1 ${e.x} ${e.y}`}
                  fill="none" stroke="#1a55ee" strokeWidth={7} strokeLinecap="round"
                />
              </>
            );
          })()}

          {/* ── Spokes ── */}
          {spokes.map((deg) => {
            const end = px(cx, cy, R - 16, deg);
            return (
              <line
                key={deg}
                x1={cx} y1={cy}
                x2={end.x} y2={end.y}
                stroke="#1a1a1a" strokeWidth={26} strokeLinecap="round"
              />
            );
          })}

          {/* ── Centre hub disk ── */}
          <circle cx={cx} cy={cy} r={95} fill="#0f0f0f" stroke="#1a1a1a" strokeWidth={1} />

          {/* ── Left pod: SET+, SET–, RES, CANCEL ── */}
          <Pod
            x={22} y={150} w={100} h={160}
            buttons={[
              { label: "SET +" },
              { label: "SET –" },
              { label: "RES"   },
              { label: "CANCEL", red: true },
            ]}
            onPress={onButtonPress}
          />

          {/* ── Right pod label ── */}
          <text x={408} y={148} textAnchor="middle" dominantBaseline="middle"
                fontSize={13} fontFamily="'Rajdhani', monospace" fill="#5a8aaa">
            GAP
          </text>

          {/* ── Right pod: GAP+, GAP– ── */}
          <Pod
            x={358} y={158} w={100} h={120}
            buttons={[
              { label: "GAP +" },
              { label: "GAP –" },
            ]}
            onPress={onButtonPress}
          />

          {/* ── Column paddles (left & right of rim bottom) ── */}
          {[[0, 218], [462, 218]].map(([px2, py2]) => (
            <rect key={px2} x={px2} y={py2} width={18} height={46} rx={6}
                  fill="#141414" stroke="#222222" strokeWidth={1} />
          ))}

          {/* ── AUTO hub ── */}
          <AutoHub cx={cx} cy={cy} autoOn={autoOn} onToggle={onAutoToggle} />
        </svg>
      </div>
    </>
  );
}
