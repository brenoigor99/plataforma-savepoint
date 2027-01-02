import { afterAll, beforeAll, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';
import { pool } from '../src/config/db';

let token = ''; // vale para todos os testes do arquivo

// roda uma vez, antes dos testes: cria um usuário novo e faz login
beforeAll(async () => {
  const sufixo = `${Date.now()}${Math.floor(Math.random() * 10000)}`; // número que muda a cada execução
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

it('GET /biblioteca sem token responde 401', async () => {
  const res = await request(app).get('/biblioteca');
  expect(res.status).toBe(401);
});

it('biblioteca de usuário sem compras responde 200 e lista vazia', async () => {
  const res = await request(app)
    .get('/biblioteca')
    .set('Authorization', `Bearer ${token}`); // mostra o token
  expect(res.status).toBe(200);
  expect(res.body).toEqual([]);
});

it('depois de comprar o Hades, ele aparece na biblioteca', async () => {
  // 1. compra o Hades (jogoId 2)
  await request(app)
    .post('/compras')
    .set('Authorization', `Bearer ${token}`)
    .send({ jogoId: 2, metodoPagamento: 'PIX' });

  // 2. consulta a biblioteca
  const res = await request(app)
    .get('/biblioteca')
    .set('Authorization', `Bearer ${token}`);

  expect(res.status).toBe(200);
  expect(res.body).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ jogoId: 2, titulo: 'Hades' }),
    ])
  );
});