import { useRef, useState } from "react";
import { Camera, LoaderCircle, Trash2 } from "lucide-react";
import { Avatar } from "./ui";

const TAMANHO_MAX = 5 * 1024 * 1024; // 5 MB

/**
 * Diminui a imagem (lado maior até `max` px) e devolve como texto (data URL).
 * O backend guarda a foto como texto no campo `foto`, então ela vai junto com os dados.
 */
function reduzirImagem(arquivo, max = 320) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const escala = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * escala);
      canvas.height = Math.round(img.height * escala);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(img.src);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => reject(new Error("Não foi possível ler a imagem."));
    img.src = URL.createObjectURL(arquivo);
  });
}

/** Escolhe uma foto, diminui e devolve em onChange. */
<<<<<<< HEAD
export function UploadFoto({ nome, valor, onChange, rotulo = "Foto" }) {
=======
export function UploadFoto({ nome, valor, onChange }) {
>>>>>>> cd915d2d7b697618502deb17ede171dc3a77ff6d
  const input = useRef(null);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");

  async function escolher(e) {
    const arquivo = e.target.files[0];
    e.target.value = ""; // permite escolher o mesmo arquivo de novo
    if (!arquivo) return;
    if (!arquivo.type.startsWith("image/")) return setErro("Escolha um arquivo de imagem (JPG, PNG...).");
    if (arquivo.size > TAMANHO_MAX) return setErro("A imagem deve ter no máximo 5 MB.");

    setErro("");
    setEnviando(true);
    try {
      onChange(await reduzirImagem(arquivo));
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="upload">
      <button type="button" className="upload-foto" onClick={() => input.current.click()} aria-label="Escolher foto" disabled={enviando}>
        <Avatar nome={nome || "?"} foto={valor} tamanho={96} />
        <span className="upload-camera" aria-hidden="true">
          {enviando ? <LoaderCircle className="girando" /> : <Camera />}
        </span>
      </button>
      <div className="upload-info">
<<<<<<< HEAD
        <strong>{rotulo}</strong>
=======
        <strong>Foto</strong>
>>>>>>> cd915d2d7b697618502deb17ede171dc3a77ff6d
        <span className="muted pequeno">JPG ou PNG, até 5 MB.</span>
        <div className="linha">
          <button type="button" className="btn btn-secundario btn-sm" onClick={() => input.current.click()} disabled={enviando}>
            <Camera aria-hidden="true" /> {valor ? "Trocar foto" : "Enviar foto"}
          </button>
          {valor && (
            <button type="button" className="btn btn-fantasma-perigo btn-sm" onClick={() => onChange(null)} disabled={enviando}>
              <Trash2 aria-hidden="true" /> Remover
            </button>
          )}
        </div>
        {erro && (
          <span className="campo-erro" role="alert">
            {erro}
          </span>
        )}
      </div>
      <input ref={input} type="file" accept="image/*" hidden onChange={escolher} />
    </div>
  );
}
