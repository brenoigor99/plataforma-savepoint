# SavePoint

Plataforma de distribuição digital de jogos, com catálogo, sistema de compras transacional, biblioteca de usuários, conquistas, avaliações e monitoramento de servidores.

## Stack

- **Banco de Dados:** PostgreSQL 18
- **Back-end:** Node.js, Express, TypeScript, `pg`, Zod, JWT, bcrypt
- **Front-end:** React, Vite, TypeScript, Tailwind CSS, React Router, Axios, TanStack Query
- **Infraestrutura local:** Docker e Docker Compose

## Pré-requisitos

- Docker e Docker Compose
- Node.js (LTS) e npm

## Configuração do ambiente

1. Crie o arquivo de variáveis de ambiente a partir do modelo:
   ```bash
   cp .env.example .env
   ```
2. Ajuste as credenciais no `.env`.
3. Suba os serviços de banco de dados:
   ```bash
   docker compose up -d
   ```

O banco é criado automaticamente na primeira execução, com os scripts da pasta `database/`. Esses scripts só rodam com o volume vazio; para recriar o banco (apagando os dados), use `docker compose down -v`.

## Executando a API (Back-end)

1. Entre na pasta `backend/` e instale as dependências:
   ```bash
   cd backend
   npm install
   ```
2. Configure o ambiente:
   ```bash
   cp .env.example .env
   ```
3. Gere um segredo para o JWT e coloque-o em `JWT_SECRET` no `backend/.env`:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
4. Inicie em modo de desenvolvimento:
   ```bash
   npm run dev
   ```

## Executando o front-end

1. Em outro terminal, entre na pasta `frontend/` e instale as dependências:
   ```bash
   cd frontend
   npm install
   ```
2. Inicie em modo de desenvolvimento:
   ```bash
   npm run dev
   ```
3. Abra `http://localhost:5173` (e não `127.0.0.1`, que o CORS da API não libera).

A API precisa estar rodando em `http://localhost:3000`.

## Endpoints

| Método e rota | O que faz |
|---|---|
| GET /health | situação da API e do banco |
| GET /jogos | catálogo |
| GET /jogos/:id | um jogo (404 se não existir) |
| GET /jogos/:id/dlcs | DLCs |
| GET /jogos/:id/generos | gêneros |
| GET /jogos/:id/conquistas | conquistas |
| GET /jogos/:id/servidores | servidores |
| GET /jogos/:id/avaliacoes | avaliações de um jogo |
| POST /jogos/:id/avaliacoes | avalia um jogo que o usuário possui (exige token) |
| POST /auth/register | cria a conta |
| POST /auth/login | devolve o token |
| GET /auth/me | dados do usuário logado (exige token) |
| POST /compras | compra um jogo (exige token) |
| POST /compras/dlc | compra uma DLC (exige token e o jogo base) |
| GET /biblioteca | jogos do usuário logado (exige token) |
| POST /conquistas/:id/desbloqueio | desbloqueia uma conquista do jogo que o usuário possui (exige token) |

## Rotas do front-end

| Caminho | O que exibe |
|---|---|
| `/` | Catálogo de jogos |
| `/jogos/:id` | Detalhes do jogo (gêneros, DLCs, conquistas, servidores e avaliações) |
| `/login` | Autenticação do usuário |
| `/cadastro` | Criação de conta |
| `/biblioteca` | Área autenticada (redireciona para `/login` se não estiver logado) |

## Decisões

- Preços vêm sempre do banco, nunca do cliente.
- O usuário de cada pedido vem do token, nunca do que o cliente envia.
- DLC repetida é barrada no backend (o banco não impede).
- `avaliacao.votosutilavaliacao` guarda "recomenda o jogo?" (sim/não); a API expõe como `recomenda`.
- Só avalia quem tem o jogo na biblioteca (conferido no backend, o banco não impede).
- Cada pessoa avalia cada jogo uma vez (garantido pela chave primária da tabela).
- Só desbloqueia conquista quem tem o jogo na biblioteca (conferido no backend). A API confia no pedido do usuário: não verifica se ele cumpriu a conquista.
- O front-end armazena o JWT no `localStorage` (`savepoint_token`) e o envia no cabeçalho `Authorization: Bearer ...` via `api.ts`.
- Rotas privadas do front-end usam o componente `RotaProtegida`; se o `/auth/me` rejeitar o token (ex.: expirado), a sessão local é limpa e o usuário é redirecionado para `/login`.

## Melhorias futuras

- Responder 404 nas listas de um jogo inexistente (hoje devolvem `[]`).
- Usar um banco separado para os testes (hoje eles deixam usuários `teste...` no banco de desenvolvimento).
- Acabamento visual (identidade, navegação e telas responsivas).

## Testes

O projeto inclui testes de integração no diretório `backend/tests/`. Eles usam o banco real, então o Docker precisa estar ligado.

```bash
cd backend
npm test
```

Cada arquivo de teste cria o próprio usuário, com e-mail único, para os testes serem independentes.