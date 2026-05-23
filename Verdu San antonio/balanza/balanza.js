const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');

let currentWeight = 0;
let ioServer = null;

function initBalanza(io) {
    ioServer = io;

    // Abrir directamente COM3
    const portName = 'COM3';
    console.log(`Intentando conectar a ${portName}...`);

    const puerto = new SerialPort({
        path: portName,
        baudRate: 9600,
        dataBits: 8,
        stopBits: 1,
        parity: 'none',
    });

    const parser = puerto.pipe(new ReadlineParser({ delimiter: '\r' }));

    puerto.on('open', () => {
        console.log(`✅ Puerto abierto. Conectado a Systel Croma 30 V2 en ${portName}.`);

        setInterval(() => {
            puerto.write('P');
        }, 500);
    });

    parser.on('data', (trama) => {
        const extraccion = trama.match(/[\d.]+/);
        if (extraccion) {
            currentWeight = parseFloat(extraccion[0]);
            console.log(`Peso leído: ${currentWeight} kg`);

            if (ioServer) {
                // Emitir a TODOS los clientes conectados
                ioServer.emit('peso_balanza', currentWeight);
            }
        }
    });

    puerto.on('error', (err) => {
        console.error('❌ Error en el puerto RS-232:', err.message);
        console.error('Código de error:', err.code);
    });

    puerto.on('close', () => {
        console.log('⚠️ Conexión serial cerrada');
    });
}

module.exports = {
    initBalanza,
    getCurrentWeight: () => currentWeight,
};