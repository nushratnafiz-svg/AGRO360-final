const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const PORT = process.env.PORT || 10000;

// Store connected hubs and mobile devices
const hubs = new Map();  // hubId -> { ws, info }
const mobiles = new Map();  // mobileId -> { ws, hubId }

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', hubs: hubs.size, mobiles: mobiles.size });
});

app.get('/status', (req, res) => {
  const hubList = [];
  hubs.forEach((data, id) => {
    hubList.push({ id, ...data.info });
  });
  res.json({
    hubs: hubList,
    mobileCount: mobiles.size,
    serverTime: new Date().toISOString()
  });
});

// WebSocket handling
wss.on('connection', (ws, req) => {
  const clientId = uuidv4();
  let clientType = null;
  let hubId = null;

  console.log(`📱 Client connected: ${clientId}`);

  ws.on('message', (message) => {
    try {
      const msg = JSON.parse(message);

      // Hub registration
      if (msg.type === 'register_hub') {
        clientType = 'hub';
        hubId = msg.hubId || clientId.substring(0, 8).toUpperCase();
        
        hubs.set(hubId, {
          ws,
          info: {
            id: hubId,
            name: msg.name || 'Agri360 Hub',
            password: msg.password,
            sensors: msg.sensors || {},
            ip: req.socket.remoteAddress,
            connectedAt: new Date().toISOString()
          }
        });

        ws.send(JSON.stringify({ type: 'registered', hubId, message: 'Hub registered successfully' }));
        console.log(`✅ Hub registered: ${hubId}`);
        
        // Notify mobiles about new hub
        broadcastHubs();
      }

      // Mobile registration
      else if (msg.type === 'register_mobile') {
        clientType = 'mobile';
        
        // If trying to connect to specific hub
        if (msg.hubId) {
          const hub = hubs.get(msg.hubId);
          if (hub && hub.ws.readyState === WebSocket.OPEN) {
            hubId = msg.hubId;
            mobiles.set(clientId, { ws, hubId });
            
            ws.send(JSON.stringify({ 
              type: 'connected', 
              hubId,
              message: 'Connected to hub successfully',
              hubInfo: hub.info
            }));
            
            // Forward connection info to hub
            hub.ws.send(JSON.stringify({ 
              type: 'mobile_connected', 
              mobileId: clientId 
            }));
            
            console.log(`✅ Mobile connected to hub: ${hubId}`);
          } else {
            ws.send(JSON.stringify({ 
              type: 'error', 
              message: 'Hub not found or offline' 
            }));
          }
        } else {
          // Just browsing available hubs
          mobiles.set(clientId, { ws, hubId: null });
          ws.send(JSON.stringify({ type: 'hub_list', hubs: getHubList() }));
        }
      }

      // Sensor data from hub
      else if (msg.type === 'sensor_data' && clientType === 'hub' && hubId) {
        // Broadcast to connected mobile
        mobiles.forEach((data, mobileId) => {
          if (data.hubId === hubId && data.ws.readyState === WebSocket.OPEN) {
            data.ws.send(JSON.stringify({ type: 'sensor_data', data: msg.data }));
          }
        });
      }

      // Command from mobile to hub
      else if (msg.type === 'command' && clientType === 'mobile') {
        const mobileData = mobiles.get(clientId);
        if (mobileData && mobileData.hubId) {
          const hub = hubs.get(mobileData.hubId);
          if (hub && hub.ws.readyState === WebSocket.OPEN) {
            hub.ws.send(JSON.stringify({ type: 'command', command: msg.command }));
          }
        }
      }

    } catch (e) {
      console.log('Error parsing message:', e.message);
    }
  });

  ws.on('close', () => {
    if (clientType === 'hub' && hubId) {
      hubs.delete(hubId);
      console.log(`❌ Hub disconnected: ${hubId}`);
      
      // Notify mobiles
      mobiles.forEach((data) => {
        if (data.hubId === hubId) {
          data.ws.send(JSON.stringify({ type: 'hub_offline', hubId }));
        }
      });
      broadcastHubs();
    }
    
    if (clientType === 'mobile') {
      const mobileData = mobiles.get(clientId);
      if (mobileData && mobileData.hubId) {
        const hub = hubs.get(mobileData.hubId);
        if (hub) {
          hub.ws.send(JSON.stringify({ type: 'mobile_disconnected', mobileId: clientId }));
        }
      }
      mobiles.delete(clientId);
      console.log(`📴 Mobile disconnected: ${clientId}`);
    }
  });
});

function getHubList() {
  const list = [];
  hubs.forEach((data, id) => {
    list.push({
      id,
      name: data.info.name,
      sensors: data.info.sensors,
      online: data.ws.readyState === WebSocket.OPEN
    });
  });
  return list;
}

function broadcastHubs() {
  const list = getHubList();
  mobiles.forEach((data) => {
    if (data.ws.readyState === WebSocket.OPEN) {
      data.ws.send(JSON.stringify({ type: 'hub_list', hubs: list }));
    }
  });
}

server.listen(PORT, '0.0.0.0', () => {
  console.log(`
╔═══════════════════════════════════════════════════════╗
║     🌾 Agri360 Cloud Relay Server                    ║
╠═══════════════════════════════════════════════════════╣
║  Server running on port: ${PORT.toString().padEnd(38)}║
║  Status endpoint: /status                             ║
╚═══════════════════════════════════════════════════════╝
  `);
});
