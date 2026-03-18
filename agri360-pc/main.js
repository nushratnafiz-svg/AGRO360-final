const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const os = require('os');
const http = require('http');
const WebSocket = require('ws');
const { SerialPort } = require('serialport');
const { ReadlineParser } = require('@serialport/parser-readline');
const { v4: uuidv4 } = require('uuid');
const QRCode = require('qrcode');

let mainWindow;
let serialPort = null;
let parser = null;
let arduinoConnected = false;

// Cloud connection - Use localhost if running locally, or set CLOUD_SERVER env var
let cloudWs = null;
let cloudConnected = false;
let cloudServerUrl = process.env.CLOUD_SERVER;
if (!cloudServerUrl) {
  // Try to detect - if running locally, use localhost
  cloudServerUrl = 'ws://localhost:10000'; // Change to your cloud server URL for production
}

const HUB_CONFIG = {
  id: uuidv4().substring(0, 8).toUpperCase(),
  password: Math.random().toString(36).substring(2, 8).toUpperCase(),
  port: 8765,
  name: 'Agri360 Hub'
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
          broadcastToLocal(lastSensorData);
          broadcastToCloud(lastSensorData);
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

// Cloud connection functions
function connectToCloud() {
  try {
    cloudWs = new WebSocket(cloudServerUrl);

    cloudWs.on('open', () => {
      cloudConnected = true;
      console.log('☁️ Connected to cloud server');
      
      // Register as hub
      cloudWs.send(JSON.stringify({
        type: 'register_hub',
        hubId: HUB_CONFIG.id,
        name: HUB_CONFIG.name,
        password: HUB_CONFIG.password,
        sensors: lastSensorData
      }));

      if (mainWindow) {
        mainWindow.webContents.send('cloud-status', true);
      }
    });

    cloudWs.on('message', (data) => {
      try {
        const msg = JSON.parse(data);
        
        if (msg.type === 'mobile_connected') {
          console.log('📱 Mobile connected via cloud');
          if (mainWindow) {
            mainWindow.webContents.send('cloud-device-count', connectedDevices.size + 1);
          }
        }

        if (msg.type === 'mobile_disconnected') {
          if (mainWindow) {
            mainWindow.webContents.send('cloud-device-count', connectedDevices.size);
          }
        }

        if (msg.type === 'command') {
          console.log('📨 Command from mobile:', msg.command);
        }
      } catch (e) {}
    });

    cloudWs.on('close', () => {
      cloudConnected = false;
      console.log('☁️ Cloud disconnected');
      if (mainWindow) {
        mainWindow.webContents.send('cloud-status', false);
      }
      // Reconnect after 5 seconds
      setTimeout(connectToCloud, 5000);
    });

    cloudWs.on('error', (err) => {
      console.log('☁️ Cloud error:', err.message);
    });

  } catch (err) {
    console.log('☁️ Cloud connection failed:', err.message);
  }
}

function broadcastToCloud(data) {
  if (cloudWs && cloudConnected) {
    cloudWs.send(JSON.stringify({
      type: 'sensor_data',
      data
    }));
  }
}

function broadcastToLocal(data) {
  connectedDevices.forEach((info, ws) => {
    if (ws.readyState === 1) {
      try {
        ws.send(JSON.stringify({ type: 'sensor_data', data }));
      } catch (e) {}
    }
  });
}

// Local WebSocket Server
const wss = new WebSocket.Server({ port: HUB_CONFIG.port });

wss.on('connection', (ws) => {
  const deviceId = uuidv4().substring(0, 8);
  console.log(`📱 Local device ${deviceId} connected`);
  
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
            hubName: HUB_CONFIG.name
          }));
          console.log(`✅ ${deviceInfo.name} authenticated (local)`);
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
    broadcastToLocal(lastSensorData);
    broadcastToCloud(lastSensorData);
    if (mainWindow) {
      mainWindow.webContents.send('sensor-data', lastSensorData);
    }
  }, 2000);

  // Connect to cloud
  connectToCloud();
  
  setTimeout(() => {
    if (mainWindow) {
      mainWindow.webContents.send('hub-config', {
        ...HUB_CONFIG,
        ip: getLocalIP(),
        cloudServer: cloudServerUrl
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
  if (cloudWs) {
    cloudWs.close();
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
    port: HUB_CONFIG.port,
    cloud: cloudServerUrl
  });
  
  let qrCode = '';
  try {
    qrCode = await QRCode.toDataURL(qrData);
  } catch (e) {}
  
  return {
    hubId: HUB_CONFIG.id,
    password: HUB_CONFIG.password,
    name: HUB_CONFIG.name,
    localIP,
    port: HUB_CONFIG.port,
    cloudServer: cloudServerUrl,
    cloudConnected,
    arduinoConnected,
    localDevices: connectedDevices.size,
    qrCode
  };
});

ipcMain.handle('connect-arduino', (event, port) => {
  connectArduino(port);
  return { success: true };
});

ipcMain.handle('disconnect-arduino', () => {
  if (serialPort && serialPort.isOpen) {
    serialPort.close();
  }
  return { success: true };
});

ipcMain.handle('get-sensor-data', () => {
  return lastSensorData;
});

ipcMain.handle('get-status', () => {
  return {
    arduino: arduinoConnected,
    cloud: cloudConnected,
    localDevices: connectedDevices.size,
    ip: getLocalIP()
  };
});

console.log(`
╔═══════════════════════════════════════════════════════╗
║          🌾 Agri360 - PC Hub Starting...            ║
╠═══════════════════════════════════════════════════════╣
║  Local Port:   ${HUB_CONFIG.port.toString().padEnd(40)}║
║  Hub ID:       ${HUB_CONFIG.id.padEnd(50)}║
║  Password:     ${HUB_CONFIG.password.padEnd(43)}║
║  Cloud:        ${cloudServerUrl.substring(0, 40).padEnd(45)}║
╚═══════════════════════════════════════════════════════╝
`);
