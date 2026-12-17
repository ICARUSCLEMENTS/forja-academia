import { AlertTriangle, Dumbbell, Inbox, LoaderCircle } from "lucide-react";
import { STATUS, iniciais } from "../utils";

/** Logotipo FORJA. */
export function Marca({ compacta }) {
  return (
    <span className="marca">
      <span className="marca-icone" aria-hidden="true">
        <Dumbbell />
      </span>
      {!compacta && <span className="marca-texto">FORJA</span>}
    </span>
  );
}

/** Foto da pessoa ou, se não houver, as iniciais do nome. */
export function Avatar({ nome, foto, tamanho = 44 }) {
  return (
    <span className="avatar" style={{ width: tamanho, height: tamanho, fontSize: tamanho * 0.38 }} aria-hidden="true">
      {foto ? <img src={foto} alt="" /> : iniciais(nome)}
    </span>
  );
}

export function StatusBadge({ status }) {
  const s = STATUS[status] ?? STATUS.ativo;
  return <span className={`badge badge-${s.cor}`}>{s.rotulo}</span>;
}

/** Rótulo + campo + mensagem de erro. */
export function Campo({ rotulo, erro, obrigatorio, dica, children }) {
  return (
    <label className="campo">
      <span className="campo-rotulo">
        {rotulo}
        {obrigatorio && <span className="obrigatorio"> *</span>}
      </span>
      {children}
      {dica && !erro && <span className="campo-dica">{dica}</span>}
      {erro && (
        <span className="campo-erro" role="alert">
          <AlertTriangle aria-hidden="true" /> {erro}
        </span>
      )}
    </label>
  );
}

export function Carregando({ texto = "Carregando..." }) {
  return (
    <div className="estado" role="status">
      <LoaderCircle className="girando" aria-hidden="true" />
      <p>{texto}</p>
    </div>
  );
}

export function Vazio({ titulo, children, acao }) {
  return (
    <div className="estado">
      <Inbox aria-hidden="true" />
      <h3>{titulo}</h3>
      {children && <p>{children}</p>}
      {acao}
    </div>
  );
}

export function Erro({ erro, onTentar }) {
  return (
    <div className="estado estado-erro" role="alert">
      <AlertTriangle aria-hidden="true" />
      <h3>Não foi possível carregar</h3>
      <p>{erro?.message ?? "Tente novamente em instantes."}</p>
      {onTentar && (
        <button type="button" className="btn btn-secundario" onClick={onTentar}>
          Tentar de novo
        </button>
      )}
    </div>
  );
}

/** Linha "rótulo: valor" de uma lista de informações (<dl>). */
export function Info({ rotulo, children }) {
  return (
    <div className="info">
      <dt>{rotulo}</dt>
      <dd>{children || "—"}</dd>
    </div>
  );
}
