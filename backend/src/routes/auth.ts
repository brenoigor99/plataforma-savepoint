import { Router } from 'express';
import type { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { DatabaseError } from 'pg';
import { z } from 'zod';
import { pool } from '../config/db';

export const authRouter = Router();

const cadastroSchema = z.object({
  nickname: z.string().trim().min(3).max(50),
  email: z.email().max(150),
  senha: z.string().min(8).max(72),
});

authRouter.post('/register', async (req: Request, res: Response) => {
  const dados = cadastroSchema.safeParse(req.body);

  if (!dados.success) {
    return res.status(400).json({
      message: 'Dados inválidos',
      campos: dados.error.issues.map((erro) => erro.path.join('.')),
    });
  }

  const { nickname, email, senha } = dados.data;
  const hash = await bcrypt.hash(senha, 10); // protege a senha

  try {
    const result = await pool.query(
      `INSERT INTO usuario (nicknameusuario, emailusuario, senhausuario)
       VALUES ($1, $2, $3)
       RETURNING idusuario AS id, nicknameusuario AS nickname, emailusuario AS email`,
      [nickname, email, hash]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error instanceof DatabaseError && error.code === '23505') {
      return res.status(409).json({ message: 'E-mail ou nickname já cadastrado' });
    }
    throw error;
  }
});