import Link from "next/link";

// El template no traía pantalla 404. Con rutas dinámicas un id inválido es
// alcanzable escribiendo la URL, así que la maqueta la necesita.
//
// Reusa el marco CRT del reproductor: el mismo monitor que dice SEÑAL OK
// mientras jugás, acá sin señal.
export default function NotFound() {
  return (
    <div
      className="fade-in"
      style={{
        maxWidth: 640,
        margin: "0 auto",
        padding: "56px 24px 96px",
        textAlign: "center",
      }}
    >
      <div className="crt">
        <div className="crt-screen">
          <div className="crt-content">
            <div>
              <div
                className="pixel flicker neon-magenta"
                style={{ fontSize: 48, letterSpacing: "0.12em" }}
              >
                404
              </div>
              <div
                className="pixel"
                style={{
                  fontSize: 10,
                  marginTop: 18,
                  color: "var(--ink-faint)",
                  letterSpacing: "0.24em",
                }}
              >
                SIN SEÑAL
              </div>
            </div>
          </div>
        </div>
        <div className="crt-bottom">
          <span className="led dead">SEÑAL PERDIDA</span>
          <span>ERR_404</span>
        </div>
      </div>

      <h2
        className="pixel neon-cyan"
        style={{ fontSize: 16, margin: "36px 0 0" }}
      >
        CARTUCHO NO ENCONTRADO
      </h2>
      <p
        style={{
          color: "var(--ink-dim)",
          fontSize: 14,
          lineHeight: 1.7,
          margin: "14px auto 32px",
          maxWidth: 420,
        }}
      >
        Esta ranura está vacía. El juego que buscás no existe o cambió de nombre.
      </p>

      <Link className="btn xl" href="/">
        VOLVER A LA BIBLIOTECA
      </Link>
    </div>
  );
}
