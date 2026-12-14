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