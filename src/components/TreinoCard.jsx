import { Dumbbell } from "lucide-react";
import { resumoSeries } from "../utils";

/** Cartão de um treino: nome, objetivo e a lista de exercícios com as séries. `acoes` = botões opcionais no topo. */
export function TreinoCard({ treino, acoes }) {
  return (
    <section className="card pilha-sm">
      <div className="entre">
        <div>
          <h3 className="card-titulo">{treino.nome}</h3>
          <span className="muted pequeno">{treino.objetivo}</span>
        </div>
        {acoes && <div className="linha">{acoes}</div>}
      </div>
      {treino.descricao && <p className="muted pequeno">{treino.descricao}</p>}

      {treino.exercicios.length ? (
        <ul className="treino-exercicios">
          {treino.exercicios.map((item) => (
            <li key={item.id} className="treino-exercicio">
              <ImagemExercicio exercicio={item.exercicio} />
              <span className="treino-exercicio-texto">
                <strong>{item.exercicio.nome}</strong>
                <span className="muted pequeno">
                  {item.exercicio.grupo} · {resumoSeries(item.series)}
                </span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted pequeno">Nenhum exercício neste treino.</p>
      )}
    </section>
  );
}

/** Foto do exercício ou, se não houver, um ícone de halter. */
export function ImagemExercicio({ exercicio, className = "" }) {
  return exercicio.imagem ? (
    <img src={exercicio.imagem} alt="" className={className} />
  ) : (
    <span className={`sem-imagem ${className}`} aria-hidden="true">
      <Dumbbell />
    </span>
  );
}
