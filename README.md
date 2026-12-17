# Forja Academia

Sistema web de gestão de academia em React + Vite + React Router, com o visual do Habitus Academia (tema escuro, amarelo, Bebas Neue e Barlow).

O backend é a API **Forja0.1** (FastAPI), publicada em https://projeto-academia-0-2-3.onrender.com (documentação em `/docs`).

## Como rodar

```bash
npm install
cp .env.example .env
npm run dev
```

Em desenvolvimento, o front chama `/api/...` e o Vite repassa para o backend no Render (`vite.config.js`). Isso é necessário porque o backend ainda não libera CORS para outros endereços.

> O plano gratuito do Render desliga o servidor quando ninguém usa. O primeiro acesso pode levar até 1 minuto.

## Perfis

| Perfil        | No backend                          | O que vê                                              |
| ------------- | ----------------------------------- | ----------------------------------------------------- |
| Administrador | `instrutor` com `administrador=true` | Tudo, inclusive planos, receita e exclusão de alunos |
| Professor     | `instrutor`                          | Painel da academia, alunos, matrículas e renovações  |
| Aluno         | `usuario`                            | Só o próprio painel (plano e vencimento) e o perfil  |

Na tela de login a pessoa escolhe **Sou aluno** ou **Sou da equipe**, porque o backend tem um login para cada.
Não existe cadastro público: a equipe cria a conta do aluno (com senha inicial) e a matrícula em **Novo aluno**.

## Telas

| Rota           | Tela                                                      | Acesso   |
| -------------- | --------------------------------------------------------- | -------- |
| `/login`       | Login (aluno ou equipe)                                   | pública  |
| `/`            | Painel: totais (equipe) ou matrícula (aluno)              | logado   |
| `/alunos`      | Listagem com busca, filtros e ordenação                   | equipe   |
| `/alunos/novo` | Cadastro de aluno (com foto) e da matrícula               | equipe   |
| `/alunos/:id`  | Detalhes do aluno: renovar, cancelar, matricular, excluir | equipe   |
| `/planos`      | Planos, alunos por plano e receita                        | só admin |
| `/perfil`      | Meu perfil (dados, foto do aluno, perfil de acesso)       | logado   |

## Estrutura

```
src/
├── api/
│   ├── api.js        # cliente HTTP (axios): tokens, erros, chamadas e tradução dos dados do backend
│   └── useApi.js     # hook para carregar dados (carregando / erro / recarregar)
├── components/       # Layout, Pagina, RotasProtegidas, UploadFoto, Toast, ui...
├── context/
│   └── AuthContext.jsx  # usuário logado, entrar, sair
├── pages/            # uma tela por arquivo
├── utils.js          # formatação (moeda, datas, duração, telefone, CPF...)
├── index.css         # tokens de design e componentes visuais
└── App.css           # layout e telas
```

## Autenticação

- O login (`POST /usuario/login` ou `POST /instrutor/login`, formulário `username` + `password`) devolve `access_token` e `refresh_token`. Os dois ficam no `localStorage` (`forja.token` e `forja.refresh`). O de acesso vai em toda requisição como `Authorization: Bearer <token>`.
- As chamadas usam uma instância do **axios** (`axios.create` com `baseURL = VITE_API_URL`). Um interceptor de requisição põe o token em todas as chamadas. Um interceptor de resposta cuida do `401`: tenta `POST /refresh` uma vez e repete a chamada; se não der, apaga os tokens e volta para o login. Ele também transforma o erro do FastAPI (`detail`) na mensagem mostrada na tela.
- O backend não tem rota "quem sou eu". O tipo da conta vem do próprio token (`tipo`), e os dados vêm da edição de perfil sem nenhuma alteração (`PATCH` com `{}`).
- `RotaPrivada` bloqueia quem não está logado e, com `perfis`, restringe por perfil.
- **Sair** só apaga os tokens, porque o backend não tem rota de logout.

## Rotas do backend usadas

| Método | Rota                                                     | Usada para                              |
| ------ | -------------------------------------------------------- | --------------------------------------- |
| POST   | `/usuario/login`, `/instrutor/login`                     | login                                   |
| POST   | `/refresh`                                               | renovar a sessão                        |
| PATCH  | `/usuario/perfil`                                        | dados e edição do perfil do aluno       |
| PATCH  | `/instrutor/{instrutor.id}/editarperfil` (texto literal) | dados e edição do perfil da equipe      |
| GET    | `/usuarios`, `/matriculations`, `/plans`                 | listagem, detalhes, painel e planos     |
| GET    | `/matriculation/{id_usuario}`                            | matrícula do aluno logado               |
| POST   | `/usuario` e depois `/matriculation`                     | cadastrar aluno e matrícula             |
| PATCH  | `/matriculation/{id}`                                    | renovar o plano                         |
| POST   | `/matriculation/{matricula.id_usuario}/Destativar?id=`   | cancelar a matrícula                    |
| DELETE | `/usuario/{id}/deletarperfil`                            | excluir aluno (só admin)                |

O `api.js` junta alunos, matrículas e planos e calcula a situação pelo vencimento: `ativo`, `vencendo` (até 5 dias, como no backend), `vencido`, `cancelado` ou `sem` (sem matrícula). A busca, os filtros, os totais e a receita são calculados no navegador.

## Limitações do backend atual

- **CORS:** sem `CORSMiddleware`, o navegador só acessa a API pelo proxy do Vite. Para publicar o front em outro endereço, o backend precisa liberar a origem dele.
- **Cadastro público:** não existe, porque `POST /usuario` exige login de instrutor.
- **Edição de aluno:** a equipe não consegue editar dados de um aluno já cadastrado, só ele mesmo pelo perfil.
- **Reativação:** não dá para reativar uma matrícula cancelada.
- **Foto:** a foto do aluno é guardada como texto (imagem reduzida em base64) no campo `foto`. Instrutores não têm foto.
- **Senha nas respostas:** as respostas trazem o campo `senha` (hash). O front descarta esse campo, mas o ideal é o backend não enviá-lo.
