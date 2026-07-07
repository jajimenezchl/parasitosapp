import { useState, useEffect, useRef, useCallback } from "react";

const DURATIONS = [15, 30, 60] as const;
type Duration = (typeof DURATIONS)[number];

function rollD66(): number {
  return Math.floor(Math.random() * 66) + 1;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return m > 0 ? `${m}:${s.toString().padStart(2, "0")}` : `${s}`;
}

function useGlitch(active: boolean) {
  const [offset, setOffset] = useState(0);
  useEffect(() => {
    if (!active) { setOffset(0); return; }
    const id = setInterval(() => setOffset(Math.random() > 0.8 ? (Math.random() - 0.5) * 6 : 0), 120);
    return () => clearInterval(id);
  }, [active]);
  return offset;
}

function ScanLines() {
  return (
    <div
      className="pointer-events-none absolute inset-0 rounded"
      style={{
        background: "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.08) 2px, rgba(0,0,0,0.08) 4px)",
        zIndex: 10,
      }}
    />
  );
}

function ParasiteIcon() {
  return (
    <svg viewBox="0 0 48 48" className="w-10 h-10" aria-hidden>
      <circle cx="24" cy="24" r="8" fill="none" stroke="#00ff88" strokeWidth="1.5" opacity="0.8" />
      <circle cx="24" cy="24" r="3" fill="#00ff88" opacity="0.6" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => {
        const rad = (deg * Math.PI) / 180;
        const x1 = 24 + 8 * Math.cos(rad);
        const y1 = 24 + 8 * Math.sin(rad);
        const x2 = 24 + 20 * Math.cos(rad);
        const y2 = 24 + 20 * Math.sin(rad);
        return (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
            stroke="#00ff88" strokeWidth="1" opacity="0.5" strokeLinecap="round" />
        );
      })}
      {[22, 26, 0, 45, 90, 135].map((deg, i) => {
        const rad = (deg * Math.PI) / 180;
        const x = 24 + 22 * Math.cos(rad);
        const y = 24 + 22 * Math.sin(rad);
        return <circle key={i} cx={x} cy={y} r="1.5" fill="#00ff88" opacity="0.7" />;
      })}
    </svg>
  );
}

function CornerBrackets() {
  const s = "rgba(0,255,136,0.5)";
  const style = { position: "absolute" as const, width: 16, height: 16 };
  return (
    <>
      <span style={{ ...style, top: 0, left: 0, borderTop: `1px solid ${s}`, borderLeft: `1px solid ${s}` }} />
      <span style={{ ...style, top: 0, right: 0, borderTop: `1px solid ${s}`, borderRight: `1px solid ${s}` }} />
      <span style={{ ...style, bottom: 0, left: 0, borderBottom: `1px solid ${s}`, borderLeft: `1px solid ${s}` }} />
      <span style={{ ...style, bottom: 0, right: 0, borderBottom: `1px solid ${s}`, borderRight: `1px solid ${s}` }} />
    </>
  );
}

function TimerDisplay({ seconds, total }: { seconds: number; total: number }) {
  const pct = total > 0 ? seconds / total : 0;
  const urgent = pct <= 0.25 && seconds > 0 && total > 0;
  const done = seconds === 0 && total > 0;
  const idle = total === 0;

  const color = done ? "#ff3a3a" : urgent ? "#ff8c00" : "#00ff88";
  const circumference = 2 * Math.PI * 46;
  const offset = circumference * (1 - pct);

  return (
    <div className="relative flex items-center justify-center" style={{ width: 140, height: 140 }}>
      <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100" aria-hidden>
        <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(0,255,136,0.08)" strokeWidth="2" />
        {!idle && (
          <circle
            cx="50" cy="50" r="46" fill="none"
            stroke={color}
            strokeWidth="2"
            strokeLinecap="butt"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset 1s linear, stroke 0.4s", filter: `drop-shadow(0 0 4px ${color})` }}
          />
        )}
      </svg>
      <span
        className="relative z-10 tabular-nums"
        style={{
          fontFamily: "'Orbitron', monospace",
          fontWeight: 700,
          fontSize: idle ? "1.4rem" : seconds >= 10 ? "2.6rem" : "3rem",
          color,
          textShadow: `0 0 20px ${color}88, 0 0 40px ${color}44`,
          letterSpacing: "0.05em",
          transition: "color 0.4s",
        }}
      >
        {idle ? "- - -" : formatTime(seconds)}
      </span>
    </div>
  );
}

export default function App() {
  const [number, setNumber] = useState<number | null>(null);
  const [rolling, setRolling] = useState(false);
  const [rolled, setRolled] = useState(false);
  const rollInterval = useRef<ReturnType<typeof setInterval> | null>(null);
  const glitchOffset = useGlitch(rolling);

  const [activeDuration, setActiveDuration] = useState<Duration | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [running, setRunning] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null; }
  }, []);

  const startTimer = useCallback((duration: Duration) => {
    clearTimer();
    setActiveDuration(duration);
    setTimeLeft(duration);
    setRunning(true);
  }, [clearTimer]);

  useEffect(() => {
    if (!running) return;
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearTimer(); setRunning(false); return 0; }
        return t - 1;
      });
    }, 1000);
    return clearTimer;
  }, [running, clearTimer]);

  const handleRoll = () => {
    if (rolling) return;
    setRolling(true);
    setRolled(false);
    let count = 0;
    const max = 16;
    rollInterval.current = setInterval(() => {
      setNumber(rollD66());
      count++;
      if (count >= max) {
        clearInterval(rollInterval.current!);
        setRolling(false);
        setRolled(true);
      }
    }, 55);
  };

  useEffect(() => () => {
    if (rollInterval.current) clearInterval(rollInterval.current);
    clearTimer();
  }, [clearTimer]);

  const done = activeDuration !== null && timeLeft === 0 && !running;
  const urgent = activeDuration !== null && running && timeLeft / activeDuration <= 0.25;

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 overflow-hidden"
      style={{
        background: "#030a06",
        fontFamily: "'Share Tech Mono', monospace",
      }}
    >
      {/* Background grid */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0,255,136,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,255,136,0.03) 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative w-full max-w-xs flex flex-col gap-1" style={{ zIndex: 1 }}>

        {/* Header panel */}
        <div
          className="relative border border-border bg-card px-4 py-3 overflow-hidden"
          style={{ boxShadow: "0 0 30px rgba(0,255,136,0.06), inset 0 0 20px rgba(0,0,0,0.5)" }}
        >
          <ScanLines />
          <CornerBrackets />
          <div className="relative z-10 flex flex-col items-center gap-1">
            <div className="flex items-center gap-2">
              <div className="h-px flex-1" style={{ background: "rgba(0,255,136,0.3)" }} />
              {/* <ParasiteIcon /> */}
              <div className="h-px flex-1" style={{ background: "rgba(0,255,136,0.3)" }} />
            </div>
            <div style={{ fontFamily: "'Orbitron', monospace", fontWeight: 900, fontSize: "1.1rem", color: "#00ff88", letterSpacing: "0.15em", textShadow: "0 0 16px #00ff8866" }}>
              PROTOCOLO PARÁSITO
            </div>
            <div style={{ fontSize: "0.6rem", color: "#2a6644", letterSpacing: "0.3em" }}>
              MÓDULO DE SELECCIÓN // CLASIFICADO
            </div>
          </div>
        </div>

        {/* Number generator panel */}
        <div
          className="relative border border-border bg-card px-4 py-4 overflow-hidden flex flex-col gap-3"
          style={{ boxShadow: "0 0 30px rgba(0,255,136,0.06), inset 0 0 20px rgba(0,0,0,0.5)" }}
        >
          <ScanLines />
          <CornerBrackets />

          <div className="relative z-10 flex flex-col items-center gap-3">
            <div className="flex items-center gap-2 w-full">
              <span style={{ fontSize: "0.55rem", color: "#2a6644", letterSpacing: "0.25em" }}>▶ SELECTOR DE ACCION</span>
              <div className="flex-1 h-px" style={{ background: "rgba(0,255,136,0.15)" }} />
              <span style={{ fontSize: "0.55rem", color: "#2a6644" }}>SYS.A1</span>
            </div>

            {/* Number display */}
            <div
              className="relative flex items-center justify-center w-full"
              style={{
                height: 110,
                background: "#000a04",
                border: "1px solid rgba(0,255,136,0.2)",
                boxShadow: rolled && !rolling ? "inset 0 0 30px rgba(0,255,136,0.12), 0 0 20px rgba(0,255,136,0.08)" : "inset 0 0 20px rgba(0,0,0,0.5)",
                transform: `translateX(${glitchOffset}px)`,
                transition: rolling ? "none" : "transform 0.1s",
              }}
            >
              <div
                className="pointer-events-none absolute inset-0"
                style={{ background: "repeating-linear-gradient(0deg, transparent, transparent 3px, rgba(0,255,136,0.015) 3px, rgba(0,255,136,0.015) 4px)" }}
              />
              <span
                style={{
                  fontFamily: "'Orbitron', monospace",
                  fontWeight: 900,
                  fontSize: number !== null ? "4.5rem" : "2rem",
                  color: rolling ? "#00ff88" : rolled ? "#00ff88" : "#0d3320",
                  textShadow: (rolling || rolled) ? "0 0 30px #00ff8899, 0 0 60px #00ff8833" : "none",
                  letterSpacing: "0.05em",
                  lineHeight: 1,
                  transition: "color 0.1s",
                }}
              >
                {number !== null ? String(number).padStart(2, "0") : "??"}
              </span>

              {rolled && !rolling && (
                <span
                  className="absolute bottom-2 right-3"
                  style={{ fontSize: "0.5rem", color: "#2a6644", letterSpacing: "0.2em" }}
                >
                  OBJETIVO ASIGNADO
                </span>
              )}
            </div>

            <button
              onClick={handleRoll}
              disabled={rolling}
              className="w-full py-3 relative overflow-hidden transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                fontFamily: "'Orbitron', monospace",
                fontWeight: 700,
                fontSize: "0.7rem",
                letterSpacing: "0.2em",
                background: rolling
                  ? "rgba(0,255,136,0.05)"
                  : "linear-gradient(180deg, rgba(0,180,80,0.15) 0%, rgba(0,100,40,0.25) 100%)",
                border: `1px solid ${rolling ? "rgba(0,255,136,0.3)" : "rgba(0,255,136,0.5)"}`,
                color: "#00ff88",
                textShadow: "0 0 10px #00ff8866",
                boxShadow: rolling ? "none" : "0 0 12px rgba(0,255,136,0.15)",
              }}
            >
              {rolling ? "[ BUSCANDO... ]" : "[ SELECTOR DE ACCION ]"}
            </button>

            <div style={{ fontSize: "0.5rem", color: "#1a4d2e", letterSpacing: "0.15em", textAlign: "center" }}>
              {/* RANGO: 001 — 066 // PROTOCOLO MANUAL v2.4 */}
            </div>
          </div>
        </div>

        {/* Timer panel */}
        <div
          className="relative border border-border bg-card px-4 py-4 overflow-hidden flex flex-col gap-3"
          style={{
            boxShadow: urgent
              ? "0 0 40px rgba(255,58,58,0.15), inset 0 0 20px rgba(0,0,0,0.5)"
              : "0 0 30px rgba(0,255,136,0.06), inset 0 0 20px rgba(0,0,0,0.5)",
            borderColor: urgent ? "rgba(255,58,58,0.4)" : undefined,
            transition: "box-shadow 0.4s, border-color 0.4s",
          }}
        >
          <ScanLines />
          <CornerBrackets />

          <div className="relative z-10 flex flex-col items-center gap-3">
            <div className="flex items-center gap-2 w-full">
              <span style={{ fontSize: "0.55rem", color: "#2a6644", letterSpacing: "0.25em" }}>▶ CUENTA REGRESIVA</span>
              <div className="flex-1 h-px" style={{ background: "rgba(0,255,136,0.15)" }} />
              <span
                style={{
                  fontSize: "0.55rem",
                  color: running ? "#00ff88" : "#2a6644",
                  letterSpacing: "0.2em",
                  textShadow: running ? "0 0 8px #00ff88" : "none",
                }}
              >
                {running ? "● ACTIVO" : done ? "■ FIN" : "○ STANDBY"}
              </span>
            </div>

            <TimerDisplay seconds={timeLeft} total={activeDuration ?? 0} />

            {done && (
              <div
                className="w-full text-center py-1"
                style={{
                  fontFamily: "'Orbitron', monospace",
                  fontSize: "0.65rem",
                  letterSpacing: "0.3em",
                  color: "#ff3a3a",
                  textShadow: "0 0 12px #ff3a3a",
                  animation: "pulse 0.8s ease-in-out infinite",
                  border: "1px solid rgba(255,58,58,0.3)",
                  background: "rgba(255,58,58,0.05)",
                }}
              >
                ⚠ TIEMPO AGOTADO ⚠
              </div>
            )}

            {/* Duration buttons */}
            <div className="flex gap-2 w-full">
              {DURATIONS.map((d) => {
                const isActive = activeDuration === d && running;
                return (
                  <button
                    key={d}
                    onClick={() => startTimer(d)}
                    className="flex-1 py-3 flex flex-col items-center gap-0.5 transition-all duration-150"
                    style={{
                      fontFamily: "'Orbitron', monospace",
                      background: isActive
                        ? "rgba(0,255,136,0.1)"
                        : "rgba(0,255,136,0.03)",
                      border: `1px solid ${isActive ? "rgba(0,255,136,0.6)" : "rgba(0,255,136,0.15)"}`,
                      boxShadow: isActive ? "0 0 16px rgba(0,255,136,0.2), inset 0 0 8px rgba(0,255,136,0.05)" : "none",
                      color: isActive ? "#00ff88" : "#2a6644",
                      cursor: "pointer",
                    }}
                    aria-label={`${d} segundos`}
                  >
                    <span style={{ fontWeight: 700, fontSize: "1.4rem", lineHeight: 1, textShadow: isActive ? "0 0 10px #00ff88" : "none" }}>
                      {d}
                    </span>
                    <span style={{ fontSize: "0.45rem", letterSpacing: "0.2em", opacity: 0.6 }}>SEG</span>
                  </button>
                );
              })}
            </div>

            {running && (
              <button
                onClick={() => { clearTimer(); setRunning(false); setTimeLeft(0); setActiveDuration(null); }}
                className="w-full py-1.5 transition-colors duration-150"
                style={{
                  fontFamily: "'Orbitron', monospace",
                  fontSize: "0.55rem",
                  letterSpacing: "0.2em",
                  color: "#ff3a3a",
                  border: "1px solid rgba(255,58,58,0.25)",
                  background: "rgba(255,58,58,0.04)",
                }}
              >
                [ ABORTAR PROTOCOLO ]
              </button>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-between items-center px-1">
          <span style={{ fontSize: "0.5rem", color: "#1a4d2e", letterSpacing: "0.15em" }}>NAVE: EREBUS-7</span>
          <span style={{ fontSize: "0.5rem", color: "#1a4d2e", letterSpacing: "0.15em" }}>PARÁSITO ACTIVO</span>
          <span style={{ fontSize: "0.5rem", color: "#1a4d2e", letterSpacing: "0.15em" }}>SEC.NIV.5</span>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Share+Tech+Mono&family=Orbitron:wght@400;600;700;900&display=swap');
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  );
}
