import { Router } from 'express';
import type { Request, Response } from 'express';
import bcrypt from 'bcrypt';
import { DatabaseError } from 'pg';
import { z } from 'zod';
import { pool } from '../config/db';
import jwt from 'jsonwebtoken';      // cria e confere tokens
import { env } from '../config/env'; // onde está o segredo
import { requireAuth } from '../middlewares/auth';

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

const loginSchema = z.object({
  // o banco salvou o e-mail em minúsculas, então buscamos igual
  email: z.string().trim().toLowerCase(),
  senha: z.string().min(1).max(72),
});

authRouter.post('/login', async (req: Request, res: Response) => {
  const dados = loginSchema.safeParse(req.body);
  if (!dados.success) {
    return res.status(400).json({ message: 'Dados inválidos' });
  }

  const { email, senha } = dados.data;

  // busca o hash salvo para esse e-mail
  const result = await pool.query(
    `SELECT idusuario AS id, senhausuario AS hash
     FROM usuario
     WHERE emailusuario = $1`,
    [email]
  );
  const usuario = result.rows[0]; // undefined se não achar

  // mesma mensagem nos dois casos: não revela quais e-mails existem
  if (!usuario || !(await bcrypt.compare(senha, usuario.hash))) {
    return res.status(401).json({ message: 'E-mail ou senha incorretos' });
  }

  // "sub" diz de quem é o token; vale por 1 hora
  const token = jwt.sign({ sub: String(usuario.id) }, env.jwtSecret, {
    expiresIn: '1h',
  });
  res.json({ token });
});

// requireAuth roda antes; só chega na função quem tem token válido
authRouter.get('/me', requireAuth, async (_req: Request, res: Response) => {
  const result = await pool.query(
    `SELECT idusuario AS id, nicknameusuario AS nickname, emailusuario AS email
     FROM usuario
     WHERE idusuario = $1`,
    [res.locals.usuarioId] // o ID vem do token, não do cliente
  );
  res.json(result.rows[0]);
});