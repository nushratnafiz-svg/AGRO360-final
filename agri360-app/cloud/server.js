const WebSocket = require('ws');
const { v4: uuidv4 } = require('uuid');

const PORT = process.env.PORT || 10000;
const wss = new WebSocket.Server({ port: PORT });

const hubs = new Map();
const mobiles = new Map();

console.log(`\n🌾 Agri360 Cloud Server running on port ${PORT}\n`);

wss.on('connection', (ws) => {
  const id = uuidv4();
  console.log(`➕ Client connected: ${id}`);

  ws.on('message', (msg) => {
    try {
      const m = JSON.parse(msg);

      // Hub Registration
      if (m.type === 'register_hub') {
        const hubId = m.hubId || id.substring(0, 8).toUpperCase();
        hubs.set(hubId, { ws, info: { id: hubId, name: m.name, password: m.password, sensors: {} }, mobiles: new Set() });
        ws.hubId = hubId;
        ws.send(JSON.stringify({ type: 'registered', hubId }));
        console.log(`✅ Hub registered: ${hubId}`);
        broadcastHubList();
      }

      // Mobile Registration
      if (m.type === 'register_mobile') {
        if (m.hubId && hubs.has(m.hubId)) {
          const hub = hubs.get(m.hubId);
          if (hub.ws.readyState === WebSocket.OPEN) {
            hub.mobiles.add(id);
            ws.hubId = m.hubId;
            ws.mobileId = id;
            mobiles.set(id, { ws, hubId: m.hubId });
            ws.send(JSON.stringify({ type: 'connected', hubId: m.hubId }));
            hub.ws.send(JSON.stringify({ type: 'mobile_connected', mobileId: id }));
            console.log(`✅ Mobile connected to hub: ${m.hubId}`);
          }
        } else {
          ws.send(JSON.stringify({ type: 'error', message: 'Hub not found' }));
        }
      }

      // Sensor Data from Hub → Forward to Mobiles
      if (m.type === 'sensor_data' && ws.hubId && hubs.has(ws.hubId)) {
        const hub = hubs.get(ws.hubId);
        hub.mobiles.forEach(mobileId => {
          const mobile = mobiles.get(mobileId);
          if (mobile && mobile.ws.readyState === WebSocket.OPEN) {
            mobile.ws.send(JSON.stringify({ type: 'sensor_data', data: m.data }));
          }
        });
      }

    } catch (e) { console.log('Error:', e.message); }
  });

  ws.on('close', () => {
    if (ws.hubId && hubs.has(ws.hubId)) {
      const hub = hubs.get(ws.hubId);
      hub.mobiles.forEach(mobileId => {
        const mobile = mobiles.get(mobileId);
        if (mobile) mobile.ws.send(JSON.stringify({ type: 'hub_offline' }));
      });
      hubs.delete(ws.hubId);
      console.log(`❌ Hub disconnected: ${ws.hubId}`);
      broadcastHubList();
    }
    if (ws.mobileId && mobiles.has(ws.mobileId)) {
      const mobile = mobiles.get(ws.mobileId);
      if (mobile && mobile.hubId && hubs.has(mobile.hubId)) {
        const hub = hubs.get(mobile.hubId);
        hub.mobiles.delete(ws.mobileId);
        hub.ws.send(JSON.stringify({ type: 'mobile_disconnected', mobileId: ws.mobileId }));
      }
      mobiles.delete(ws.mobileId);
    }
    console.log(`➖ Client disconnected: ${id}`);
  });
});

function broadcastHubList() {
  const list = Array.from(hubs.values()).map(h => ({ id: h.info.id, name: h.info.name }));
  mobiles.forEach(m => {
    if (m.ws.readyState === WebSocket.OPEN) {
      m.ws.send(JSON.stringify({ type: 'hub_list', hubs: list }));
    }
  });
}

console.log(`\n📡 Waiting for connections...\n`);
