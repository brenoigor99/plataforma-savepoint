import { afterAll, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';
import { pool } from '../src/config/db';

afterAll(async () => {
  await pool.end();
});

it('GET /jogos lista o catálogo', async () => {
  const res = await request(app).get('/jogos');
  expect(res.status).toBe(200);
  expect(res.body).toContainEqual(
    expect.objectContaining({ titulo: 'Hades', preco: '79.90' })
  );
});

it('GET /jogos/999 responde 404', async () => {
  const res = await request(app).get('/jogos/999');
  expect(res.status).toBe(404);
});

it('GET /jogos/2 responde 200', async () => {
  const res = await request(app).get('/jogos/2');
  expect(res.status).toBe(200);
  expect(res.body).toEqual(
    expect.objectContaining({ titulo: 'Hades', preco: '79.90' })
  );
});

it('GET /jogos/abc responde 400', async () =>{
  const res = await request(app).get('/jogos/abc');
  expect(res.status).toBe(400);
});