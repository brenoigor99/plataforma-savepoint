// Cria o Pool de conexão com o PostgreSQL

import { Pool } from 'pg';
import { env } from './env';

export const pool = new Pool({
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.database,
});

// Loga erros inesperados em conexões ociosas do pool
pool.on('error', (err) => {
  console.error('Erro inesperado no pool do PostgreSQL:', err);
});