import { Router } from 'express';
import type { Request, Response } from 'express';
import { pool } from '../config/db';
import { requireAuth } from '../middlewares/auth';

export const bibliotecaRouter = Router();

bibliotecaRouter.get('/', requireAuth, async (_req: Request, res: Response) => {

  const result = await pool.query(`
    SELECT
        titulojogo AS titulo,
        data_compra::text AS "dataCompra",
        horas_jogadas AS "horasJogadas",
        status_jogo AS status
    FROM vw_biblioteca_usuario
    WHERE idusuario = $1
    `,
    [res.locals.usuarioId]
    )
    
  res.json(result.rows);
});