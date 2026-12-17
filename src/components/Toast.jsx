import { createContext, useContext, useEffect, useState } from "react";
import { CheckCircle2, Info } from "lucide-react";

const ToastContext = createContext(() => {});

/** Aviso rápido no canto da tela. Uso: const avisar = useToast(); avisar("Aluno salvo"). */
export function ToastProvider({ children }) {
  const [aviso, setAviso] = useState(null);

  useEffect(() => {
    if (!aviso) return;
    const t = setTimeout(() => setAviso(null), 3500);
    return () => clearTimeout(t);
  }, [aviso]);

  const avisar = (texto, tipo = "sucesso") => setAviso({ texto, tipo, id: Date.now() });

  return (
    <ToastContext.Provider value={avisar}>
      {children}
      <div className="toast-area" role="status" aria-live="polite">
        {aviso && (
          <div key={aviso.id} className={`toast toast-${aviso.tipo}`}>
            {aviso.tipo === "sucesso" ? <CheckCircle2 aria-hidden="true" /> : <Info aria-hidden="true" />}
            {aviso.texto}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
