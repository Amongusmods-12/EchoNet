const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] }
});

app.use(cors());
app.use(express.json());

// In-memory data
const servers = [];
const channels = [];
const messages = [];

let nextServerId = 1;
let nextChannelId = 1;
let nextMessageId = 1;

// Create server
app.post('/servers', (req, res) => {
  const { name } = req.body;
  const serverObj = { id: nextServerId++, name };
  servers.push(serverObj);
  res.json(serverObj);
});

// List servers
app.get('/servers', (req, res) => {
  res.json(servers);
});

// Create channel
app.post('/servers/:serverId/channels', (req, res) => {
  const serverId = Number(req.params.serverId);
  const { name } = req.body;
  const channel = { id: nextChannelId++, serverId, name };
  channels.push(channel);
  res.json(channel);
});

// List channels
app.get('/servers/:serverId/channels', (req, res) => {
  const serverId = Number(req.params.serverId);
  res.json(channels.filter(c => c.serverId === serverId));
});

// List messages
app.get('/channels/:channelId/messages', (req, res) => {
  const channelId = Number(req.params.channelId);
  res.json(messages.filter(m => m.channelId === channelId));
});

// Realtime
io.on('connection', (socket) => {
  console.log('user connected', socket.id);

  socket.on('join_channel', (channelId) => {
    socket.join(String(channelId));
  });

  socket.on('send_message', ({ channelId, author, content }) => {
    const msg = {
      id: nextMessageId++,
      channelId,
      author,
      content,
      createdAt: new Date().toISOString()
    };
    messages.push(msg);
    io.to(String(channelId)).emit('new_message', msg);
  });
});

server.listen(3000, () => {
  console.log('OpenCord backend running on 3000');
});
