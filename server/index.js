const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const http = require('http');
const { WebSocketServer } = require('ws');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-change-me';

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const users = [
  { id: 1, name: 'Admin', email: 'admin@support.local', password: 'admin123', role: 'admin' }
];

const channels = [
  {
    id: 'email',
    name: 'E-Mail',
    icon: '📧',
    color: '#06B6D4',
    enabled: true,
    open: 18,
    closed: 45,
    avgResponseMinutes: 12.3,
    avgResolutionHours: 3.2
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    icon: '💬',
    color: '#10B981',
    enabled: true,
    open: 12,
    closed: 38,
    avgResponseMinutes: 5.1,
    avgResolutionHours: 1.8
  },
  {
    id: 'instagram',
    name: 'Instagram',
    icon: '📷',
    color: '#EC4899',
    enabled: true,
    open: 8,
    closed: 22,
    avgResponseMinutes: 8.7,
    avgResolutionHours: 2.1
  },
  {
    id: 'facebook',
    name: 'Facebook',
    icon: '👍',
    color: '#3B82F6',
    enabled: true,
    open: 6,
    closed: 19,
    avgResponseMinutes: 10.2,
    avgResolutionHours: 2.5
  },
  {
    id: 'sms',
    name: 'SMS',
    icon: '💬',
    color: '#F59E0B',
    enabled: true,
    open: 3,
    closed: 10,
    avgResponseMinutes: 6.8,
    avgResolutionHours: 1.5
  }
];

let tickets = [
  {
    id: 'T-1247',
    channel: 'email',
    subject: 'Rückerstattung Bestellung #8423',
    status: 'open',
    priority: 'high',
    waitMinutes: 45,
    assignee: 'Sarah M.',
    customer: 'Lukas H.',
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString()
  },
  {
    id: 'T-1246',
    channel: 'whatsapp',
    subject: 'Lieferstatus Anfrage',
    status: 'progress',
    priority: 'medium',
    waitMinutes: 12,
    assignee: 'Tom K.',
    customer: 'Mona E.',
    createdAt: new Date(Date.now() - 1000 * 60 * 12).toISOString()
  },
  {
    id: 'T-1245',
    channel: 'instagram',
    subject: 'Produktfrage Artikelnummer 4521',
    status: 'open',
    priority: 'low',
    waitMinutes: 23,
    assignee: 'Anna L.',
    customer: 'Jana B.',
    createdAt: new Date(Date.now() - 1000 * 60 * 23).toISOString()
  },
  {
    id: 'T-1244',
    channel: 'facebook',
    subject: 'Beschwerdemanagement',
    status: 'progress',
    priority: 'high',
    waitMinutes: 72,
    assignee: 'Mike R.',
    customer: 'Aron G.',
    createdAt: new Date(Date.now() - 1000 * 60 * 72).toISOString()
  },
  {
    id: 'T-1243',
    channel: 'sms',
    subject: 'Terminbestätigung',
    status: 'closed',
    priority: 'medium',
    waitMinutes: 8,
    assignee: 'Lisa P.',
    customer: 'Martha S.',
    createdAt: new Date(Date.now() - 1000 * 60 * 8).toISOString()
  },
  {
    id: 'T-1242',
    channel: 'email',
    subject: 'Technisches Problem Website',
    status: 'open',
    priority: 'high',
    waitMinutes: 126,
    assignee: 'Sarah M.',
    customer: 'Patrick W.',
    createdAt: new Date(Date.now() - 1000 * 60 * 126).toISOString()
  },
  {
    id: 'T-1241',
    channel: 'whatsapp',
    subject: 'Zahlungsproblem',
    status: 'progress',
    priority: 'high',
    waitMinutes: 34,
    assignee: 'Tom K.',
    customer: 'Nina A.',
    createdAt: new Date(Date.now() - 1000 * 60 * 34).toISOString()
  }
];

const teamMembers = [
  { id: 1, name: 'Sarah M.', avatar: 'SM', resolvedToday: 23, avgResolutionHours: 2.1, satisfaction: 94 },
  { id: 2, name: 'Tom K.', avatar: 'TK', resolvedToday: 19, avgResolutionHours: 1.8, satisfaction: 97 },
  { id: 3, name: 'Anna L.', avatar: 'AL', resolvedToday: 17, avgResolutionHours: 2.4, satisfaction: 91 },
  { id: 4, name: 'Mike R.', avatar: 'MR', resolvedToday: 15, avgResolutionHours: 2.7, satisfaction: 89 }
];

const kpiHistory = [
  { day: 'Mo', responseMinutes: 12, resolutionHours: 3.1, closed: 120 },
  { day: 'Di', responseMinutes: 9, resolutionHours: 2.8, closed: 134 },
  { day: 'Mi', responseMinutes: 11, resolutionHours: 2.6, closed: 118 },
  { day: 'Do', responseMinutes: 8, resolutionHours: 2.4, closed: 140 },
  { day: 'Fr', responseMinutes: 10, resolutionHours: 2.7, closed: 126 }
];

function computeOverview() {
  const openTickets = tickets.filter((ticket) => ticket.status !== 'closed').length;
  const resolvedToday = tickets.filter((ticket) => ticket.status === 'closed').length;
  const avgResponse = channels.reduce((sum, channel) => sum + channel.avgResponseMinutes, 0) / channels.length;
  const avgResolution = channels.reduce((sum, channel) => sum + channel.avgResolutionHours, 0) / channels.length;

  return {
    openTickets,
    resolvedToday,
    avgResponseMinutes: Number(avgResponse.toFixed(1)),
    avgResolutionHours: Number(avgResolution.toFixed(1))
  };
}

function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: 'Missing authorization header' });
  }
  const token = authHeader.replace('Bearer ', '');
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    return next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

function broadcast(type, payload) {
  const message = JSON.stringify({ type, payload });
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(message);
    }
  });
}

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find((entry) => entry.email === email && entry.password === password);
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = jwt.sign({ id: user.id, name: user.name, role: user.role }, JWT_SECRET, {
    expiresIn: '8h'
  });
  return res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.get('/api/overview', authMiddleware, (req, res) => {
  res.json({ overview: computeOverview(), kpiHistory });
});

app.get('/api/channels', authMiddleware, (req, res) => {
  res.json({ channels });
});

app.patch('/api/channels/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  const { enabled } = req.body;
  const channel = channels.find((entry) => entry.id === id);
  if (!channel) {
    return res.status(404).json({ error: 'Channel not found' });
  }
  channel.enabled = Boolean(enabled);
  broadcast('channel:update', channel);
  return res.json({ channel });
});

app.get('/api/tickets', authMiddleware, (req, res) => {
  res.json({ tickets });
});

app.post('/api/tickets', authMiddleware, (req, res) => {
  const { channel, subject, priority, assignee, customer } = req.body;
  const id = `T-${Math.floor(1000 + Math.random() * 9000)}`;
  const newTicket = {
    id,
    channel,
    subject,
    status: 'open',
    priority,
    waitMinutes: 0,
    assignee,
    customer,
    createdAt: new Date().toISOString()
  };
  tickets = [newTicket, ...tickets];
  broadcast('ticket:new', newTicket);
  res.status(201).json({ ticket: newTicket });
});

app.patch('/api/tickets/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  const { status, assignee } = req.body;
  const ticket = tickets.find((entry) => entry.id === id);
  if (!ticket) {
    return res.status(404).json({ error: 'Ticket not found' });
  }
  if (status) {
    ticket.status = status;
  }
  if (assignee) {
    ticket.assignee = assignee;
  }
  broadcast('ticket:update', ticket);
  return res.json({ ticket });
});

app.get('/api/team', authMiddleware, (req, res) => {
  res.json({ team: teamMembers });
});

wss.on('connection', (socket, req) => {
  const params = new URLSearchParams(req.url.replace('/ws?', ''));
  const token = params.get('token');
  if (!token) {
    socket.close();
    return;
  }
  try {
    jwt.verify(token, JWT_SECRET);
    socket.send(JSON.stringify({ type: 'hello', payload: { time: new Date().toISOString() } }));
  } catch (error) {
    socket.close();
  }
});

setInterval(() => {
  const overview = computeOverview();
  broadcast('overview:update', overview);
}, 30000);

server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
