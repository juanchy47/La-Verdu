const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const { initBalanza } = require('./balanza/balanza.js');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});
const port = 3001;

// Servir archivos estáticos desde el directorio actual
app.use(express.static(__dirname));

// Ruta raíz redirige a index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

io.on('connection', (socket) => {
    console.log('🔌 Cliente Socket.IO conectado:', socket.id);
});

initBalanza(io);

server.listen(port, () => {
    console.log(`🚀 Servidor corriendo en http://localhost:${port}`);
    console.log(`👉 Abre http://localhost:${port} para iniciar sesión`);
});