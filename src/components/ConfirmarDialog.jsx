import { useEffect, useRef } from "react";

/** Janela de confirmação (usa o <dialog> nativo: Esc e clique fora fecham). */
export function ConfirmarDialog({ aberto, titulo, descricao, textoConfirmar = "Confirmar", perigo, carregando, onConfirmar, onFechar }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (aberto && !dialog.open) dialog.showModal();
    if (!aberto && dialog.open) dialog.close();
  }, [aberto]);

  return (
    <dialog ref={ref} className="dialog" onClose={onFechar} onClick={(e) => e.target === ref.current && !carregando && onFechar()}>
      <div className="dialog-corpo">
        <h2 className="display">{titulo}</h2>
        <p className="muted">{descricao}</p>
        <div className="dialog-acoes">
          <button type="button" className="btn btn-secundario" onClick={onFechar} disabled={carregando}>
            Cancelar
          </button>
          <button type="button" className={`btn ${perigo ? "btn-perigo" : "btn-primario"}`} onClick={onConfirmar} disabled={carregando}>
            {carregando ? "Aguarde..." : textoConfirmar}
          </button>
        </div>
      </div>
    </dialog>
  );
}
