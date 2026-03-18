const express = require('express');
const { WebSocketServer } = require('ws');
const http = require('http');
const os = require('os');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const QRCode = require('qrcode');
const path = require('path');

const PORT = process.env.PORT || 8080;
const ARDUINO_PORT = process.env.ARDUINO_PORT || 'COM3';

let serialPort = null;
let parser = null;
let arduinoConnected = false;

const HUB_CONFIG = {
  id: uuidv4().substring(0, 8).toUpperCase(),
  password: Math.random().toString(36).substring(2, 8).toUpperCase(),
  name: 'AgriAI Hub'
};

let lastSensorData = {
  temperature: 28.5,
  humidity: 65,
  soilMoisture: 45,
  light: 500,
  ph: 7.0,
  nitrogen: 50,
  phosphorus: 40,
  potassium: 60,
  timestamp: Date.now()
};

let connectedDevices = new Map();

function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return '127.0.0.1';
}

async function connectArduino() {
  try {
    const { SerialPort } = require('serialport');
    const { ReadlineParser } = require('@serialport/parser-readline');
    
    serialPort = new SerialPort({ 
      path: ARDUINO_PORT, 
      baudRate: 9600 
    });
    
    parser = serialPort.pipe(new ReadlineParser({ delimiter: '\r\n' }));
    
    parser.on('data', (data) => {
      try {
        const parsed = JSON.parse(data);
        if (parsed.temperature !== undefined) {
          lastSensorData = {
            ...parsed,
            timestamp: Date.now()
          };
          broadcastToAll(lastSensorData);
          console.log('📡 Arduino:', lastSensorData);
        }
      } catch (e) {
        console.log('Raw:', data);
      }
    });
    
    serialPort.on('open', () => {
      arduinoConnected = true;
      console.log(`✅ Arduino: ${ARDUINO_PORT}`);
    });
    
    serialPort.on('error', () => { arduinoConnected = false; });
    serialPort.on('close', () => { arduinoConnected = false; });
    
  } catch (err) {
    console.log('⚠️ Arduino: Not connected (Demo mode)');
  }
}

function broadcastToAll(data) {
  connectedDevices.forEach((info, ws) => {
    if (ws.readyState === 1) {
      try {
        ws.send(JSON.stringify({ type: 'sensor', data }));
      } catch (e) {}
    }
  });
}

function startSimulation() {
  setInterval(() => {
    lastSensorData = {
      temperature: 24 + Math.random() * 8,
      humidity: 45 + Math.random() * 35,
      soilMoisture: 25 + Math.random() * 50,
      light: Math.floor(Math.random() * 800) + 200,
      ph: 6.0 + Math.random() * 2,
      nitrogen: Math.floor(Math.random() * 100),
      phosphorus: Math.floor(Math.random() * 100),
      potassium: Math.floor(Math.random() * 100),
      timestamp: Date.now()
    };
    broadcastToAll(lastSensorData);
  }, 2000);
}

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

wss.on('connection', (ws, req) => {
  const deviceId = uuidv4().substring(0, 8);
  console.log(`📱 Device ${deviceId} connected`);
  
  connectedDevices.set(ws, { id: deviceId, authenticated: false });
  
  ws.send(JSON.stringify({ 
    type: 'hello',
    hubId: HUB_CONFIG.id,
    message: 'Enter password to connect'
  }));
  
  ws.on('message', (message) => {
    try {
      const msg = JSON.parse(message);
      const deviceInfo = connectedDevices.get(ws);
      
      if (msg.type === 'auth') {
        if (msg.password === HUB_CONFIG.password) {
          deviceInfo.authenticated = true;
          deviceInfo.name = msg.name || 'Mobile';
          ws.send(JSON.stringify({ 
            type: 'auth_success', 
            data: lastSensorData,
            hubName: HUB_CONFIG.name,
            arduinoConnected 
          }));
          console.log(`✅ ${deviceInfo.name} authenticated`);
        } else {
          ws.send(JSON.stringify({ type: 'auth_failed', message: 'Wrong password' }));
        }
      }
      
      if (deviceInfo.authenticated && msg.type === 'sensor') {
        broadcastToAll(msg.data);
      }
    } catch (e) {}
  });
  
  ws.on('close', () => {
    connectedDevices.delete(ws);
    console.log(`📴 Device ${deviceId} disconnected`);
  });
});

app.get('/api/hub-info', async (req, res) => {
  const localIP = getLocalIP();
  const qrData = JSON.stringify({
    id: HUB_CONFIG.id,
    password: HUB_CONFIG.password,
    ip: localIP,
    port: PORT
  });
  
  let qrCode = '';
  try {
    qrCode = await QRCode.toDataURL(qrData);
  } catch (e) {}
  
  res.json({
    hubId: HUB_CONFIG.id,
    hubName: HUB_CONFIG.name,
    password: HUB_CONFIG.password,
    localIP,
    publicIP: req.ip,
    port: PORT,
    arduinoConnected,
    devices: Array.from(connectedDevices.values()).filter(d => d.authenticated).length,
    qrCode
  });
});

app.get('/api/sensors', (req, res) => {
  res.json(lastSensorData);
});

app.get('/api/config', (req, res) => {
  res.json({
    id: HUB_CONFIG.id,
    name: HUB_CONFIG.name,
    password: HUB_CONFIG.password
  });
});

app.post('/api/config', (req, res) => {
  if (req.body.password) HUB_CONFIG.password = req.body.password;
  if (req.body.name) HUB_CONFIG.name = req.body.name;
  res.json({ success: true, config: HUB_CONFIG });
});

app.get('/api/status', (req, res) => {
  res.json({
    arduino: arduinoConnected,
    devices: Array.from(connectedDevices.values()).filter(d => d.authenticated).length,
    ip: getLocalIP()
  });
});

const localIP = getLocalIP();

server.listen(PORT, '0.0.0.0', async () => {
  console.log('\n╔═══════════════════════════════════════════════════════╗');
  console.log('║     🌾 AgriAI PC Hub - Server Started             ║');
  console.log('╠═══════════════════════════════════════════════════════╣');
  console.log(`║  Hub ID:     ${HUB_CONFIG.id.padEnd(40)}║`);
  console.log(`║  Password:   ${HUB_CONFIG.password.padEnd(40)}║`);
  console.log(`║  Local IP:   ${localIP}:${PORT.toString().padEnd(37)}║`);
  console.log('╠═══════════════════════════════════════════════════════╣');
  console.log('║  For Mobile App:                                     ║');
  console.log('║    1. Enter Hub ID and Password                      ║');
  console.log('║    2. Or scan QR code                               ║');
  console.log('╚═══════════════════════════════════════════════════════╝\n');
  
  connectArduino();
  startSimulation();
});
