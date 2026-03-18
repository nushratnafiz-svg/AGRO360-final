const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const os = require('os');
const WebSocket = require('ws');
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const { v4: uuidv4 } = require('uuid');

let mainWindow;
let serialPort = null;
let parser = null;
let arduinoConnected = false;

// App Mode: 'host' (create server) or 'connect' (join existing)
let appMode = 'host'; 
let cloudWs = null;
let cloudConnected = false;

// Configuration
let CLOUD_SERVER = process.env.CLOUD_SERVER || 'ws://localhost:10000';
let HUB_CONFIG = {
  id: uuidv4().substring(0, 8).toUpperCase(),
  password: Math.random().toString(36).substring(2, 8).toUpperCase(),
  name: 'Agri360 Station',
  port: 8765
};

// Sensor Data
let lastSensorData = {
  temperature: 28.5, humidity: 65, soilMoisture: 45, light: 500,
  ph: 7.0, nitrogen: 50, phosphorus: 40, potassium: 60, timestamp: Date.now()
};

let connectedDevices = new Map();
let isHosting = false;

function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) return iface.address;
    }
  }
  return '127.0.0.1';
}

// ==================== ARDUINO ====================
function connectArduino(portName = 'COM3') {
  try {
    if (serialPort && serialPort.isOpen) serialPort.close();
    serialPort = new SerialPort({ path: portName, baudRate: 9600 });
    parser = serialPort.pipe(new ReadlineParser({ delimiter: '\r\n' }));

    parser.on('data', (data) => {
      try {
        const parsed = JSON.parse(data);
        if (parsed.temperature !== undefined) {
          lastSensorData = { ...parsed, timestamp: Date.now() };
          broadcastData(lastSensorData);
          if (mainWindow) mainWindow.webContents.send('sensor-data', lastSensorData);
        }
      } catch (e) {}
    });

    serialPort.on('open', () => {
      arduinoConnected = true;
      if (mainWindow) mainWindow.webContents.send('arduino-status', true);
    });

    serialPort.on('error', () => {
      arduinoConnected = false;
      if (mainWindow) mainWindow.webContents.send('arduino-status', false);
    });

    serialPort.on('close', () => {
      arduinoConnected = false;
      if (mainWindow) mainWindow.webContents.send('arduino-status', false);
    });
  } catch (err) {
    if (mainWindow) mainWindow.webContents.send('arduino-status', false);
  }
}

// ==================== WEBSOCKET HOST ====================
let wss = null;

function startHosting() {
  if (wss) wss.close();
  
  wss = new WebSocket.Server({ port: HUB_CONFIG.port });
  isHosting = true;
  
  wss.on('connection', (ws) => {
    const deviceId = uuidv4().substring(0, 8);
    connectedDevices.set(ws, { id: deviceId, authenticated: false });
    
    ws.send(JSON.stringify({ type: 'hello', hubId: HUB_CONFIG.id, message: 'Enter password' }));
    
    ws.on('message', (msg) => {
      try {
        const m = JSON.parse(msg);
        const info = connectedDevices.get(ws);
        if (m.type === 'auth' && m.password === HUB_CONFIG.password) {
          info.authenticated = true;
          info.name = m.name || 'Mobile';
          ws.send(JSON.stringify({ type: 'auth_success', data: lastSensorData, hubName: HUB_CONFIG.name }));
        }
      } catch (e) {}
    });
    
    ws.on('close', () => { connectedDevices.delete(ws); });
  });
}

function stopHosting() {
  if (wss) { wss.close(); wss = null; }
  isHosting = false;
  connectedDevices.clear();
}

// ==================== CLOUD CONNECTION ====================
function connectToCloud(serverUrl) {
  if (cloudWs) cloudWs.close();
  CLOUD_SERVER = serverUrl || CLOUD_SERVER;
  
  cloudWs = new WebSocket(CLOUD_SERVER);
  
  cloudWs.on('open', () => {
    cloudConnected = true;
    cloudWs.send(JSON.stringify({
      type: 'register_hub',
      hubId: HUB_CONFIG.id,
      name: HUB_CONFIG.name,
      password: HUB_CONFIG.password,
      sensors: lastSensorData
    }));
    if (mainWindow) mainWindow.webContents.send('cloud-status', true);
  });
  
  cloudWs.on('message', (data) => {
    try {
      const msg = JSON.parse(data);
      if (msg.type === 'mobile_connected' || msg.type === 'mobile_disconnected') {
        if (mainWindow) mainWindow.webContents.send('cloud-devices', msg);
      }
    } catch (e) {}
  });
  
  cloudWs.on('close', () => {
    cloudConnected = false;
    if (mainWindow) mainWindow.webContents.send('cloud-status', false);
    setTimeout(() => connectToCloud(CLOUD_SERVER), 5000);
  });
  
  cloudWs.on('error', () => {
    cloudConnected = false;
    if (mainWindow) mainWindow.webContents.send('cloud-status', false);
  });
}

function disconnectFromCloud() {
  if (cloudWs) { cloudWs.close(); cloudWs = null; }
  cloudConnected = false;
}

// ==================== DATA BROADCAST ====================
function broadcastData(data) {
  // Local devices
  connectedDevices.forEach((info, ws) => {
    if (ws.readyState === 1) try { ws.send(JSON.stringify({ type: 'sensor_data', data })); } catch (e) {}
  });
  
  // Cloud
  if (cloudWs && cloudConnected) {
    try { cloudWs.send(JSON.stringify({ type: 'sensor_data', data })); } catch (e) {}
  }
}

// ==================== ELECTRON ====================
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1000, height: 750,
    minWidth: 800, minHeight: 600,
    backgroundColor: '#0f172a',
    title: 'Agri360 - Smart Agriculture',
    webPreferences: { nodeIntegration: false, contextIsolation: true }
  });
  mainWindow.loadFile('index.html');
}

app.whenReady().then(() => {
  createWindow();
  
  // Start simulation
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
    broadcastData(lastSensorData);
    if (mainWindow) mainWindow.webContents.send('sensor-data', lastSensorData);
  }, 2000);
  
  // Auto start hosting by default
  startHosting();
  
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', () => {
  stopHosting();
  disconnectFromCloud();
  if (serialPort && serialPort.isOpen) serialPort.close();
  if (process.platform !== 'darwin') app.quit();
});

// ==================== IPC HANDLERS ====================
ipcMain.handle('get-config', () => ({
  mode: appMode,
  hubId: HUB_CONFIG.id,
  password: HUB_CONFIG.password,
  name: HUB_CONFIG.name,
  port: HUB_CONFIG.port,
  localIP: getLocalIP(),
  cloudServer: CLOUD_SERVER,
  isHosting,
  cloudConnected,
  arduinoConnected
}));

ipcMain.handle('set-mode', (e, mode) => {
  appMode = mode;
  if (mode === 'host') {
    stopHosting();
    disconnectFromCloud();
    startHosting();
  } else {
    stopHosting();
  }
  return { success: true, mode };
});

ipcMain.handle('set-hub-config', (e, config) => {
  if (config.id) HUB_CONFIG.id = config.id;
  if (config.password) HUB_CONFIG.password = config.password;
  if (config.name) HUB_CONFIG.name = config.name;
  if (config.port) HUB_CONFIG.port = config.port;
  return { success: true, config: HUB_CONFIG };
});

ipcMain.handle('connect-arduino', (e, port) => { connectArduino(port); return { success: true }; });
ipcMain.handle('disconnect-arduino', () => { if (serialPort && serialPort.isOpen) serialPort.close(); return { success: true }; });
ipcMain.handle('connect-cloud', (e, url) => { connectToCloud(url); return { success: true }; });
ipcMain.handle('disconnect-cloud', () => { disconnectFromCloud(); return { success: true }; });
ipcMain.handle('start-hosting', () => { startHosting(); return { success: true }; });
ipcMain.handle('stop-hosting', () => { stopHosting(); return { success: true }; });
ipcMain.handle('get-sensors', () => lastSensorData);
ipcMain.handle('get-devices', () => connectedDevices.size);
