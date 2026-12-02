export default function Toast({ avisos, onFechar }) {
  return (
    <aside
      className="avisos"
      aria-label="Notificações das consultas"
      aria-live="polite"
      aria-relevant="additions"
    >
      {avisos.map((aviso) => (
        <div
          key={aviso.id}
          className={`toast show aviso aviso-${aviso.tipo}`}
          role={aviso.tipo === "erro" ? "alert" : "status"}
          aria-live={aviso.tipo === "erro" ? "assertive" : "polite"}
          aria-atomic="true"
        >
          <div className="toast-header">
            <span className="aviso-icone" aria-hidden="true">
              {aviso.tipo === "erro" ? "!" : "✓"}
            </span>
            <strong className="me-auto">{aviso.titulo}</strong>
            <button
              type="button"
              className="btn-close"
              aria-label={`Fechar notificação: ${aviso.titulo}`}
              onClick={() => onFechar(aviso.id)}
            />
          </div>
          <div className="toast-body">{aviso.mensagem}</div>
        </div>
      ))}
    </aside>
  );
}
