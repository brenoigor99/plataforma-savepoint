// Inicia o servidor HTTP

import { app } from './app';
import { env } from './config/env';

app.listen(env.port, () => {
  console.log(`SavePoint API rodando em http://localhost:${env.port}`);
});