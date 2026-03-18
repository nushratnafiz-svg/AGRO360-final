const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const os = require('os');
const http = require('http');
const { WebSocketServer } = require('ws');
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const { v4: uuidv4 } = require('uuid');
const QRCode = require('qrcode');
const express = require('express');
const cors = require('cors');

let mainWindow;
let serialPort = null;
let parser = null;
let arduinoConnected = false;

const HUB_CONFIG = {
  id: uuidv4().substring(0, 8).toUpperCase(),
  password: Math.random().toString(36).substring(2, 8).toUpperCase(),
  port: 8765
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

function connectArduino(portName = 'COM3') {
  try {
    if (serialPort && serialPort.isOpen) {
      serialPort.close();
    }

    serialPort = new SerialPort({ path: portName, baudRate: 9600 });
    parser = serialPort.pipe(new ReadlineParser({ delimiter: '\r\n' }));

    parser.on('data', (data) => {
      try {
        const parsed = JSON.parse(data);
        if (parsed.temperature !== undefined) {
          lastSensorData = { ...parsed, timestamp: Date.now() };
          broadcastToAll(lastSensorData);
          if (mainWindow) {
            mainWindow.webContents.send('sensor-data', lastSensorData);
            mainWindow.webContents.send('arduino-status', true);
          }
          console.log('📡 Arduino:', lastSensorData);
        }
      } catch (e) {}
    });

    serialPort.on('open', () => {
      arduinoConnected = true;
      console.log('✅ Arduino connected on', portName);
      if (mainWindow) {
        mainWindow.webContents.send('arduino-status', true);
      }
    });

    serialPort.on('error', (err) => {
      arduinoConnected = false;
      console.log('❌ Arduino error:', err.message);
      if (mainWindow) {
        mainWindow.webContents.send('arduino-status', false);
      }
    });

    serialPort.on('close', () => {
      arduinoConnected = false;
      if (mainWindow) {
        mainWindow.webContents.send('arduino-status', false);
      }
    });

  } catch (err) {
    console.log('⚠️ Arduino not connected:', err.message);
    if (mainWindow) {
      mainWindow.webContents.send('arduino-status', false);
    }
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
    if (mainWindow) {
      mainWindow.webContents.send('sensor-data', lastSensorData);
    }
  }, 2000);
}

// WebSocket Server
const wss = new WebSocketServer({ port: HUB_CONFIG.port });

wss.on('connection', (ws) => {
  const deviceId = uuidv4().substring(0, 8);
  console.log(`📱 Device ${deviceId} connected`);
  
  connectedDevices.set(ws, { id: deviceId, authenticated: false });
  
  ws.send(JSON.stringify({ 
    type: 'hello',
    hubId: HUB_CONFIG.id,
    message: 'Enter password to connect'
  }));

  if (mainWindow) {
    mainWindow.webContents.send('device-count', connectedDevices.size);
  }
  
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
            hubName: 'Agri360 Hub'
          }));
          console.log(`✅ ${deviceInfo.name} authenticated`);
          if (mainWindow) {
            mainWindow.webContents.send('device-count', connectedDevices.size);
          }
        } else {
          ws.send(JSON.stringify({ type: 'auth_failed', message: 'Wrong password' }));
        }
      }
    } catch (e) {}
  });
  
  ws.on('close', () => {
    connectedDevices.delete(ws);
    if (mainWindow) {
      mainWindow.webContents.send('device-count', connectedDevices.size);
    }
  });
});

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 700,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    },
    icon: path.join(__dirname, 'icon.png'),
    backgroundColor: '#0f172a',
    title: 'Agri360 - Smart Agriculture Hub'
  });

  mainWindow.loadFile('index.html');

  // Open DevTools in development
  // mainWindow.webContents.openDevTools();
}

app.whenReady().then(() => {
  createWindow();
  startSimulation();
  
  // Start demo mode initially
  setTimeout(() => {
    if (mainWindow) {
      mainWindow.webContents.send('hub-config', {
        ...HUB_CONFIG,
        ip: getLocalIP()
      });
    }
  }, 1000);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (serialPort && serialPort.isOpen) {
    serialPort.close();
  }
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC Handlers
ipcMain.handle('get-hub-info', async () => {
  const localIP = getLocalIP();
  const qrData = JSON.stringify({
    id: HUB_CONFIG.id,
    password: HUB_CONFIG.password,
    ip: localIP,
    port: HUB_CONFIG.port
  });
  
  let qrCode = '';
  try {
    qrCode = await QRCode.toDataURL(qrData);
  } catch (e) {}
  
  return {
    hubId: HUB_CONFIG.id,
    password: HUB_CONFIG.password,
    localIP,
    port: HUB_CONFIG.port,
    arduinoConnected,
    devices: connectedDevices.size,
    qrCode
  };
});

ipcMain.handle('connect-arduino', (event, port) => {
  connectArduino(port);
  return { success: true };
});

ipcMain.handle('get-sensor-data', () => {
  return lastSensorData;
});

ipcMain.handle('get-status', () => {
  return {
    arduino: arduinoConnected,
    devices: connectedDevices.size,
    ip: getLocalIP()
  };
});

ipcMain.handle('disconnect-arduino', () => {
  if (serialPort && serialPort.isOpen) {
    serialPort.close();
  }
  return { success: true };
});

console.log(`
╔═══════════════════════════════════════════════════════╗
║          🌾 Agri360 - PC Hub Starting...            ║
╠═══════════════════════════════════════════════════════╣
║  WebSocket Port: ${HUB_CONFIG.port.toString().padEnd(40)}║
║  Hub ID: ${HUB_CONFIG.id.padEnd(50)}║
║  Password: ${HUB_CONFIG.password.padEnd(43)}║
╚═══════════════════════════════════════════════════════╝
`);
