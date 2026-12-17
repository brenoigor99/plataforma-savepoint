import { afterAll, beforeAll, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';
import { pool } from '../src/config/db';

let token = ''; // fica disponível para todos os testes

// beforeAll roda UMA vez, antes de todos os testes
beforeAll(async () => {
  const sufixo = Date.now(); // o relógio em milissegundos: nunca repete
  const email = `teste${sufixo}@example.com`;
  await request(app)
    .post('/auth/register')
    .send({ nickname: `teste${sufixo}`, email, senha: '12345678' });
  const login = await request(app)
    .post('/auth/login')
    .send({ email, senha: '12345678' });
  token = login.body.token;
});

afterAll(async () => {
  await pool.end();
});

it('POST /compras sem token responde 401', async () => {
  const res = await request(app).post('/compras').send({ jogoId: 2, metodoPagamento: 'PIX' });
  expect(res.status).toBe(401);
});

it('comprar um jogo responde 201 e cobra o preço do banco', async () => {
  const res = await request(app)
    .post('/compras')
    .set('Authorization', `Bearer ${token}`)
    .send({ jogoId: 2, metodoPagamento: 'PIX' });
  expect(res.status).toBe(201);
  expect(res.body.valor).toBe('79.90');
});

it('comprar o mesmo jogo de novo responde 409', async () => {
  const res = await request(app)
    .post('/compras')
    .set('Authorization', `Bearer ${token}`)
    .send({ jogoId: 2, metodoPagamento: 'PIX' });
  expect(res.status).toBe(409);
});

it('comprar DLC sem ter o jogo base responde 422', async () => {
  const res = await request(app)
    .post('/compras/dlc')
    .set('Authorization', `Bearer ${token}`)
    .send({ dlcId: 1, metodoPagamento: 'PIX' });
  expect(res.status).toBe(422);
});