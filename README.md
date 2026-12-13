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
3. Inicie em modo de desenvolvimento:
   ```bash
   npm run dev
   ```

## Endpoints disponíveis

- `GET /health` — Verifica o status da API e a conexão com o banco `plataforma_jogos`.