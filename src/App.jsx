import { useState, useEffect } from "react";

const PLAYERS_DEFAULT = ["Manuel", "Vanina", "Hugo", "Ariel"];
const WIN_SCORE = 200;

const INITIAL_STATE = {
  players: PLAYERS_DEFAULT,
  partidos: [
    {
      n: 1,
      scores: { Manuel: 223, Vanina: 194, Hugo: 165, Ariel: 148 },
      winner: "Manuel"
    }
  ]
};

function computeTable(players, partidos) {
  const pts = {};
  const acum = {};
  players.forEach(p => { pts[p] = 0; acum[p] = 0; });
  partidos.forEach(partido => {
    if (partido.winner) pts[partido.winner] = (pts[partido.winner] || 0) + 1;
    players.forEach(p => { acum[p] = (acum[p] || 0) + (partido.scores[p] || 0); });
  });
  return { pts, acum };
}

export default function Flip7Torneo() {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem("flip7_torneo");
      return saved ? JSON.parse(saved) : INITIAL_STATE;
    } catch {
      return INITIAL_STATE;
    }
  });

  const [view, setView] = useState("tabla");
  const [newScores, setNewScores] = useState({});
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem("flip7_torneo", JSON.stringify(state));
    } catch {}
  }, [state]);

  const { pts: tabla, acum } = computeTable(state.players, state.partidos);
  const ranking = [...state.players].sort((a, b) => tabla[b] - tabla[a]);

  function startNewPartido() {
    const scores = {};
    state.players.forEach(p => (scores[p] = ""));
    setNewScores(scores);
    setView("nuevo");
  }

  function savePartido() {
    const parsed = {};
    let valid = true;
    state.players.forEach(p => {
      const v = parseInt(newScores[p]);
      if (isNaN(v)) { valid = false; return; }
      parsed[p] = v;
    });
    if (!valid) return;

    const eligible = Object.entries(parsed).filter(([, v]) => v >= WIN_SCORE);
    const maxScore = eligible.length > 0 ? Math.max(...eligible.map(([, v]) => v)) : null;
    const winners = eligible.filter(([, v]) => v === maxScore);
    const winner = winners.length === 1 ? winners[0][0] : null;

    setState(s => ({
      ...s,
      partidos: [...s.partidos, { n: s.partidos.length + 1, scores: parsed, winner }]
    }));
    setView("tabla");
  }

  function resetTorneo() {
    setState({ players: state.players, partidos: [] });
    setConfirmReset(false);
    setView("tabla");
  }

  const medal = ["🥇", "🥈", "🥉", ""];

  const card = {
    background: "#1a1a2e",
    border: "1px solid #2d2d4e",
    borderRadius: 16,
    padding: "16px 20px",
    marginBottom: 12,
  };

  const btn = (color = "#7c3aed") => ({
    background: color,
    color: "#fff",
    border: "none",
    borderRadius: 10,
    padding: "11px 20px",
    fontSize: 15,
    fontWeight: 600,
    cursor: "pointer",
    flex: 1,
  });

  const input = {
    background: "#0f0f1a",
    border: "1px solid #2d2d4e",
    borderRadius: 8,
    color: "#e2e8f0",
    padding: "10px 14px",
    fontSize: 16,
    width: "100%",
    outline: "none",
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0f0f1a",
      color: "#e2e8f0",
      fontFamily: "'Inter', system-ui, sans-serif",
      maxWidth: 420,
      margin: "0 auto",
      padding: "24px 16px 40px",
    }}>

      {/* Header */}
      <div style={{ textAlign: "center", marginBottom: 28 }}>
        <div style={{ fontSize: 13, letterSpacing: 4, color: "#7c3aed", fontWeight: 700, marginBottom: 4 }}>
          TORNEO
        </div>
        <div style={{ fontSize: 34, fontWeight: 800, letterSpacing: -1 }}>
          FLIP <span style={{ color: "#7c3aed" }}>7</span>
        </div>
        <div style={{ fontSize: 13, color: "#64748b", marginTop: 2 }}>
          Partidos a {WIN_SCORE} pts · {state.partidos.length} jugado{state.partidos.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Nav tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {["tabla", "historial"].map(v => (
          <button key={v} onClick={() => setView(v)} style={{
            flex: 1,
            padding: "9px 0",
            borderRadius: 10,
            border: "none",
            background: view === v ? "#7c3aed" : "#1a1a2e",
            color: view === v ? "#fff" : "#64748b",
            fontWeight: 600,
            fontSize: 14,
            cursor: "pointer",
          }}>
            {v === "tabla" ? "Tabla" : "Historial"}
          </button>
        ))}
      </div>

      {/* TABLA VIEW */}
      {view === "tabla" && (
        <>
          {ranking.map((player, i) => (
            <div key={player} style={{
              ...card,
              display: "flex",
              alignItems: "center",
              gap: 14,
              borderColor: i === 0 && tabla[player] > 0 ? "#7c3aed" : "#2d2d4e",
            }}>
              <div style={{ fontSize: 24, width: 32, textAlign: "center" }}>
                {medal[Math.min(i, 3)]}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 17, fontWeight: 700 }}>{player}</div>
                <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
                  {acum[player]} pts acumulados
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{
                  fontSize: 36,
                  fontWeight: 800,
                  color: i === 0 && tabla[player] > 0 ? "#7c3aed" : "#e2e8f0",
                  lineHeight: 1,
                }}>
                  {tabla[player]}
                </div>
                <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>
                  {tabla[player] === 1 ? "victoria" : "victorias"}
                </div>
              </div>
            </div>
          ))}

          <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
            <button onClick={startNewPartido} style={btn()}>
              + Partido {state.partidos.length + 1}
            </button>
            <button onClick={() => setConfirmReset(true)} style={{
              ...btn("#1a1a2e"),
              border: "1px solid #2d2d4e",
              color: "#64748b",
              flex: 0,
              padding: "11px 16px",
            }}>
              ↺
            </button>
          </div>

          {confirmReset && (
            <div style={{ ...card, marginTop: 12, textAlign: "center" }}>
              <div style={{ fontSize: 14, color: "#94a3b8", marginBottom: 14 }}>
                ¿Reiniciar el torneo? Se borran todos los datos.
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => setConfirmReset(false)} style={btn("#2d2d4e")}>Cancelar</button>
                <button onClick={resetTorneo} style={btn("#dc2626")}>Reiniciar</button>
              </div>
            </div>
          )}
        </>
      )}

      {/* HISTORIAL VIEW */}
      {view === "historial" && (
        <>
          {state.partidos.length === 0 && (
            <div style={{ textAlign: "center", color: "#64748b", marginTop: 40, fontSize: 15 }}>
              Todavía no hay partidos jugados.
            </div>
          )}
          {[...state.partidos].reverse().map(partido => (
            <div key={partido.n} style={card}>
              <div style={{ fontSize: 12, color: "#7c3aed", fontWeight: 700, letterSpacing: 2, marginBottom: 10 }}>
                PARTIDO {partido.n}
              </div>
              {[...state.players]
                .sort((a, b) => (partido.scores[b] || 0) - (partido.scores[a] || 0))
                .map((player, i) => (
                  <div key={player} style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "7px 0",
                    borderBottom: i < state.players.length - 1 ? "1px solid #2d2d4e" : "none",
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontSize: 16, width: 20 }}>
                        {partido.winner === player ? "🏆" : ""}
                      </span>
                      <span style={{
                        fontSize: 15,
                        fontWeight: partido.winner === player ? 700 : 400,
                        color: partido.winner === player ? "#e2e8f0" : "#94a3b8",
                      }}>
                        {player}
                      </span>
                    </div>
                    <span style={{
                      fontSize: 18,
                      fontWeight: 700,
                      color: (partido.scores[player] || 0) >= WIN_SCORE ? "#7c3aed" : "#64748b",
                    }}>
                      {partido.scores[player] ?? "-"}
                    </span>
                  </div>
                ))}
              {!partido.winner && (
                <div style={{ fontSize: 12, color: "#f59e0b", marginTop: 8 }}>
                  Nadie llegó a {WIN_SCORE} pts
                </div>
              )}
            </div>
          ))}
        </>
      )}

      {/* NUEVO PARTIDO VIEW */}
      {view === "nuevo" && (
        <>
          <div style={{ fontSize: 13, color: "#7c3aed", fontWeight: 700, letterSpacing: 2, marginBottom: 16 }}>
            PARTIDO {state.partidos.length + 1}
          </div>
          {state.players.map(player => (
            <div key={player} style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 13, color: "#94a3b8", marginBottom: 6, fontWeight: 600 }}>
                {player}
              </div>
              <input
                type="number"
                inputMode="numeric"
                placeholder="Puntos"
                value={newScores[player] || ""}
                onChange={e => setNewScores(s => ({ ...s, [player]: e.target.value }))}
                style={input}
              />
            </div>
          ))}
          <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
            <button onClick={() => setView("tabla")} style={btn("#1a1a2e")}>
              Cancelar
            </button>
            <button
              onClick={savePartido}
              disabled={state.players.some(p => newScores[p] === "" || newScores[p] === undefined)}
              style={{
                ...btn(),
                opacity: state.players.some(p => newScores[p] === "" || newScores[p] === undefined) ? 0.4 : 1,
              }}
            >
              Guardar
            </button>
          </div>
        </>
      )}
    </div>
  );
}
