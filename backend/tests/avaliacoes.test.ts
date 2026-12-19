import { afterAll, beforeAll, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';
import { pool } from '../src/config/db';

let token = '';

beforeAll(async () => {
  const sufixo = Date.now();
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

it('POST avaliação sem token responde 401', async () => {
  const res = await request(app)
    .post('/jogos/2/avaliacoes')
    .send({ comentario: 'ótimo', recomenda: true });
  expect(res.status).toBe(401);
});

it('avaliar um jogo que não se possui responde 403', async () => {
  const res = await request(app)
    .post('/jogos/1/avaliacoes')
    .set('Authorization', `Bearer ${token}`)
    .send({ comentario: 'Parece bom', recomenda: true });
  expect(res.status).toBe(403);
});

it('avaliar um jogo que se possui responde 201', async () => {
  // 1. compra o jogo
  await request(app)
  .post('/compras')
  .set('Authorization', `Bearer ${token}`)
  .send({ jogoId: 2, metodoPagamento: 'PIX' });
  
  // 2. avalia
  const res = await request(app)
    .post('/jogos/2/avaliacoes')
    .set('Authorization', `Bearer ${token}`)
    .send({ comentario: 'muito bom', recomenda: true });

  // 3. espera 201
  expect(res.status).toBe(201);
});

it('avaliar o mesmo jogo de novo responde 409', async () => {
  const res = await request(app)
    .post('/jogos/2/avaliacoes')
    .set('Authorization', `Bearer ${token}`)
    .send({ comentario: 'muito bom', recomenda: true });
  expect(res.status).toBe(409);
});

it('GET /jogos/2/avaliacoes responde 200', async () => {
  const res = await request(app)
    .get('/jogos/2/avaliacoes');
  expect(res.status).toBe(200);
  expect(res.body).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ comentario: 'muito bom', recomenda: true }),
    ])
  );
});

it('GET /jogos/abc/avaliacoes responde 400', async () => {
  const res = await request(app).get('/jogos/abc/avaliacoes');
  expect(res.status).toBe(400);
});