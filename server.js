const http = require('http');
const fs = require('fs');
const path = require('path');

const DEFAULT_PORT = Number(process.env.PORT) || 8000;
const HOST = process.env.HOST || '0.0.0.0';
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8'
};

const createServer = () => http.createServer((req, res) => {
  const file = req.url === '/' ? './index.html' : `.${req.url.split('?')[0]}`;
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('404: Страница не найдена');
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'text/plain' });
    res.end(data, 'utf-8');
  });
});

let currentPort = DEFAULT_PORT;

const listen = () => {
  const server = createServer();
  server.listen(currentPort, HOST);
  server.on('listening', () => {
    const address = server.address();
    const host = address.address === '0.0.0.0' ? 'localhost' : address.address;
    console.clear();
    console.log('✅ Aura Framework запущен');
    console.log(`🌐 Открыть: http://${host}:${address.port}`);
    console.log('📂 Готово к тестированию. Нажмите Ctrl+C для выхода.\n');
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.warn(`⚠️ Порт ${currentPort} занят, пробую следующий...`);
      currentPort += 1;
      listen();
    } else {
      console.error('❌ Ошибка сервера:', err.message);
      process.exit(1);
    }
  });
};

listen();