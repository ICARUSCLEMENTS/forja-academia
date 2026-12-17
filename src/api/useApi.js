import { useEffect, useState } from "react";

/**
 * Busca dados da API e controla carregando/erro.
 * Ex.: const { dados, carregando, erro, recarregar } = useApi(() => alunosApi.buscar(id), [id]);
 */
export function useApi(buscar, deps = []) {
  const [estado, setEstado] = useState({ dados: null, carregando: true, erro: null });
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    let ativo = true;
    setEstado((e) => ({ ...e, carregando: true, erro: null })); // mantém os dados antigos enquanto recarrega
    buscar()
      .then((dados) => ativo && setEstado({ dados, carregando: false, erro: null }))
      .catch((erro) => ativo && setEstado({ dados: null, carregando: false, erro }));
    return () => {
      ativo = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, versao]);

  return { ...estado, recarregar: () => setVersao((v) => v + 1) };
}
