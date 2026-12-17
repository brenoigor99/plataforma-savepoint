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

const compraDlcSchema = z.object({
  dlcId: z.number().int().positive(),
  metodoPagamento: z.enum(['PIX', 'Cartão de Crédito']),
});

comprasRouter.post('/dlc', requireAuth, async (req: Request, res: Response) => {
  const dados = compraDlcSchema.safeParse(req.body);
  if (!dados.success) {
    return res.status(400).json({ message: 'Dados inválidos' });
  }
  const { dlcId, metodoPagamento } = dados.data;
  
  const usuarioId = res.locals.usuarioId; // guardado numa variável, para usar duas vezes

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // já comprou essa DLC? (cruza compra e item_compra pelo número da compra)
    const repetida = await client.query(
      `SELECT 1
       FROM item_compra ic
       JOIN compra c ON c.idcompra = ic.compra_idcompra
       WHERE c.usuario_idusuario = $1 AND ic.dlc_iddlc = $2`,
      [usuarioId, dlcId]
    );
    if (repetida.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(409).json({ message: 'Você já tem essa DLC' });
    }

    const compra = await client.query(
      `INSERT INTO compra (usuario_idusuario, datacompra, valorcompra, metodo_pagamentocompra)
       VALUES ($1, NOW(), 0, $2)
       RETURNING idcompra AS id`,
      [usuarioId, metodoPagamento]
    );
    const compraId = compra.rows[0].id;

    // o trigger confere o jogo base neste INSERT
    const item = await client.query(
      `INSERT INTO item_compra (compra_idcompra, dlc_iddlc, preco_pago)
       SELECT $1, iddlc, precodlc FROM dlc WHERE iddlc = $2`,
      [compraId, dlcId]
    );
    if (item.rowCount === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'DLC não encontrada' });
    }

    const total = await client.query(
      'SELECT valorcompra AS valor FROM compra WHERE idcompra = $1',
      [compraId]
    );
    await client.query('COMMIT');
    res.status(201).json({ compraId, valor: total.rows[0].valor });

      } catch (error) {
    await client.query('ROLLBACK');
    // P0001 = o trigger deu RAISE EXCEPTION (falta o jogo base)
    if (error instanceof DatabaseError && error.code === 'P0001') {
      return res.status(422).json({ message: 'Para comprar a DLC você precisa ter o jogo base' });
    }
    throw error;
  } finally {
    client.release();
  }
});