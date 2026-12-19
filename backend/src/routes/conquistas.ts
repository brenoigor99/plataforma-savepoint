import { Router } from 'express';
import type { Request, Response } from 'express';
import { DatabaseError } from 'pg';
import { pool } from '../config/db';
import { requireAuth } from '../middlewares/auth';

export const conquistaRouter = Router();

conquistaRouter.post('/:id/desbloqueio', requireAuth, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ message: 'ID inválido' });
  }
  const usuarioId = res.locals.usuarioId;

  const conquista = await pool.query(
    'SELECT jogo_idjogo FROM conquista WHERE idconquista = $1',
    [id]
  );
  if (conquista.rows.length === 0) {
    return res.status(404).json({ message: 'Conquista não encontrada' });
  }
  const conquistaJogoId = conquista.rows[0].jogo_idjogo;

  // o usuário tem o jogo dessa conquista?
  const possui = await pool.query(
    'SELECT 1 FROM biblioteca WHERE usuario_idusuario = $1 AND jogo_idjogo = $2',
    [usuarioId, conquistaJogoId]
  );
  if (possui.rows.length === 0) {
    return res.status(403).json({ message: 'Você precisa ter o jogo para desbloquear' });
  }

  try {
    await pool.query(
      `INSERT INTO conquista_usuario (usuario_idusuario, conquista_idconquista, data_hora_desbloqueio)
       VALUES ($1, $2, NOW())`,
      [usuarioId, id]
    );
    res.status(201).json({ message: 'Conquista desbloqueada' });
  } catch (error) {
    if (error instanceof DatabaseError && error.code === '23505') {
      return res.status(409).json({ message: 'Você já desbloqueou essa conquista' });
    }
    throw error;
  }
});