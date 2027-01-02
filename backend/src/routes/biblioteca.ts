import { Router } from 'express';
import type { Request, Response } from 'express';
import { pool } from '../config/db';
import { requireAuth } from '../middlewares/auth';

export const bibliotecaRouter = Router();

bibliotecaRouter.get('/', requireAuth, async (_req: Request, res: Response) => {

  const result = await pool.query(`
    SELECT
        j.idjogo as "jogoId",
        j.titulojogo AS titulo,
        b.data_compra::text AS "dataCompra",
        b.horas_jogadas AS "horasJogadas",
        b.status_jogo AS status
    FROM biblioteca b
    JOIN jogo j ON b.jogo_idjogo = j.idjogo
    WHERE b.usuario_idusuario = $1
    `,
    [res.locals.usuarioId]
    )

  res.json(result.rows);
});