// Configura o Express e as rotas

import express, { Request, Response } from 'express';
import { pool } from './config/db';
import { notFound, errorHandler } from './middlewares/errors';
import { jogosRouter } from './routes/jogos';
import { authRouter } from './routes/auth';
import { comprasRouter } from './routes/compras';
import { bibliotecaRouter } from './routes/biblioteca';
import { conquistaRouter } from './routes/conquistas';
import cors from 'cors';

export const app = express();

app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'] }));

// Permite que o Express leia corpos JSON enviados nas requisições
app.use(express.json());

// Verifica se a API e o PostgreSQL estão respondendo
app.get('/health', async (_req: Request, res: Response) => {
  try {
    const result = await pool.query(
      'SELECT current_database() AS database, NOW() AS server_time'
    );

    res.status(200).json({
      status: 'ok',
      service: 'savepoint-api',
      database: result.rows[0].database,
      serverTime: result.rows[0].server_time,
    });
  } catch (error) {
    console.error('Falha no health check:', error);
    res.status(503).json({
      status: 'error',
      service: 'savepoint-api',
      message: 'Não foi possível conectar ao banco de dados',
    });
  }
});

app.use('/jogos', jogosRouter);
app.use('/auth', authRouter);
app.use('/compras', comprasRouter);
app.use('/biblioteca', bibliotecaRouter);
app.use('/conquistas', conquistaRouter);

app.use(notFound);
app.use(errorHandler);