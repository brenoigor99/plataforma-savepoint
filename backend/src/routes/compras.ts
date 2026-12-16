import { Router } from 'express';
import type { Request, Response } from 'express';
import { DatabaseError } from 'pg';
import { z } from 'zod';
import { pool } from '../config/db';
import { requireAuth } from '../middlewares/auth';

export const comprasRouter = Router();

const compraSchema = z.object({
  jogoId: z.number().int().positive(), // número inteiro maior que zero
  metodoPagamento: z.enum(['PIX', 'Cartão de Crédito']), // só um destes
});

comprasRouter.post('/', requireAuth, async (req: Request, res: Response) => {
  const dados = compraSchema.safeParse(req.body);
  if (!dados.success) {
    return res.status(400).json({ message: 'Dados inválidos' });
  }
  const { jogoId, metodoPagamento } = dados.data;

  const client = await pool.connect(); // reserva UMA conexão

    try {
    await client.query('BEGIN');

    // 1. cria a compra com valor 0; o trigger vai recalcular
    const compra = await client.query(
      `INSERT INTO compra (usuario_idusuario, datacompra, valorcompra, metodo_pagamentocompra)
       VALUES ($1, NOW(), 0, $2)
       RETURNING idcompra AS id`,
      [res.locals.usuarioId, metodoPagamento] // usuário vem do token
    );
    const compraId = compra.rows[0].id;

    // 2. cria o item, copiando o preço direto da tabela jogo
    const item = await client.query(
      `INSERT INTO item_compra (compra_idcompra, jogo_idjogo, preco_pago)
       SELECT $1, idjogo, precojogo FROM jogo WHERE idjogo = $2`,
      [compraId, jogoId]
    );
    if (item.rowCount === 0) { // nenhuma linha inserida: jogo não existe
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Jogo não encontrado' });
    }

    // 3. lê o total que o trigger calculou
    const total = await client.query(
      'SELECT valorcompra AS valor FROM compra WHERE idcompra = $1',
      [compraId]
    );

    await client.query('COMMIT'); // confirma tudo
    res.status(201).json({ compraId, valor: total.rows[0].valor });
  } catch (error) {
    await client.query('ROLLBACK'); // desfaz tudo
    // 23505: o trigger tentou repetir o jogo na biblioteca
    if (error instanceof DatabaseError && error.code === '23505') {
      return res.status(409).json({ message: 'Você já tem esse jogo' });
    }
    throw error;
  } finally {
    client.release(); // devolve a conexão, dando certo ou errado
  }
});