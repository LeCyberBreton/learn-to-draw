// Ouvre la page de calibrage du score, sur ce poste seulement : npm run calibrate
// SPDX-License-Identifier: AGPL-3.0-only
import { createServer } from 'node:http';
import { answer } from './files.mjs';

const HOST = '127.0.0.1', PORT = 8001; // cette adresse n'est pas joignable depuis un autre appareil

createServer((request, response) => {
  const { status, headers, body } = answer(request.method, request.url);
  response.writeHead(status, headers).end(body);
}).on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? `Le port ${PORT} est déjà pris : la page est peut-être ouverte dans un autre terminal.` : error.message);
  process.exitCode = 1;
}).listen(PORT, HOST, () => console.log(`Page de calibrage : http://${HOST}:${PORT}/ (Ctrl+C pour arrêter)`));
