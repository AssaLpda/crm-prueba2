import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { ChatSession, Message, SessionStatus } from './src/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Increased limits for Base64 image and PDF uploads
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Ensure uploads directory exists
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve uploaded files statically
app.use('/uploads', express.static(uploadsDir));

// Local database persistence file path
const DB_FILE = path.join(process.cwd(), 'chats-database.json');

// Memory storage for sessions
let sessions: Record<string, ChatSession> = {};

// Load sessions from disk or initialize with rich seed data
function loadDatabase() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const fileContent = fs.readFileSync(DB_FILE, 'utf-8');
      sessions = JSON.parse(fileContent);
      console.log(`Database loaded successfully with ${Object.keys(sessions).length} sessions.`);
    } else {
      initializeSeedData();
    }
  } catch (err) {
    console.error('Error loading database, initializing blank/seed:', err);
    initializeSeedData();
  }
}

function saveDatabase() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(sessions, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving database:', err);
  }
}

function initializeSeedData() {
  console.log('No database found. Seeding initial interactive chats...');
  const seedSessions: ChatSession[] = [
    {
      id: "cli-992",
      clientName: "Sofía Ramos",
      casinoUsername: "Sofia_Slots",
      avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
      status: "nuevo",
      lastMessageText: "Hola, ya envié el comprobante de depósito para cargar mis fichas",
      lastMessageTime: new Date(Date.now() - 5 * 60 * 1000).toISOString(), // 5 mins ago
      unreadCount: 1,
      isClientTyping: false,
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      messages: [
        {
          id: "m1",
          sender: "client",
          text: "Buenas tardes, quiero recargar mi saldo de casino por favor",
          timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        },
        {
          id: "m2",
          sender: "agent",
          text: "Hola Sofía! Claro que sí, con gusto. Recuerda que el mínimo de recarga es $10 USD. Puedes realizar transferencia o depósito. ¿Qué método prefieres?",
          timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
        },
        {
          id: "m3",
          sender: "client",
          text: "Genial, prefiero transferencia. Pásame los datos por favor.",
          timestamp: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
        },
        {
          id: "m4",
          sender: "agent",
          text: "Perfecto. Te comparto la cuenta del Casino:\nBanco: Continental\nCuenta: 191-4829302-3\nBeneficiario: Royal Casino S.A.",
          timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
        },
        {
          id: "m5",
          sender: "client",
          text: "Hola, ya envié el comprobante de depósito para cargar mis fichas",
          timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
        }
      ]
    },
    {
      id: "cli-104",
      clientName: "Alejandro Gómez",
      casinoUsername: "AleGomez88",
      avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      status: "nuevo",
      lastMessageText: "¿Podrían revisarlo por favor? El retiro de ayer aún figura pendiente",
      lastMessageTime: new Date(Date.now() - 12 * 60 * 1000).toISOString(), // 12 mins ago
      unreadCount: 1,
      isClientTyping: false,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      messages: [
        {
          id: "m6",
          sender: "client",
          text: "Hola, tengo una duda sobre mi retiro de ayer",
          timestamp: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
        },
        {
          id: "m7",
          sender: "agent",
          text: "Hola Alejandro! Con mucho gusto revisamos. ¿Nos podrías indicar tu nombre de usuario y el monto solicitado?",
          timestamp: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
        },
        {
          id: "m8",
          sender: "client",
          text: "Mi usuario es AleGomez88, retiré $150 USD por transferencia bancaria.",
          timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        },
        {
          id: "m9",
          sender: "client",
          text: "¿Podrían revisarlo por favor? El retiro de ayer aún figura pendiente",
          timestamp: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
        }
      ]
    },
    {
      id: "cli-751",
      clientName: "Marta Ruiz",
      casinoUsername: "Marta_VIP",
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      status: "cerrado",
      lastMessageText: "Excelente servicio! Saldo acreditado. Muchas gracias.",
      lastMessageTime: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hrs ago
      unreadCount: 0,
      isClientTyping: false,
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      messages: [
        {
          id: "m10",
          sender: "client",
          text: "Hola, me registré ayer y quería saber si hay bono de bienvenida",
          timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: "m11",
          sender: "agent",
          text: "Hola Marta! Sí, contamos con un súper bono de bienvenida del 100% sobre tu primer depósito hasta $200 USD. ¿Ya realizaste tu primera carga?",
          timestamp: new Date(Date.now() - 2.8 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: "m12",
          sender: "client",
          text: "Sí, acabo de depositar $50 USD. ¿Me activan el bono?",
          timestamp: new Date(Date.now() - 2.5 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: "m13",
          sender: "agent",
          text: "Bono de bienvenida cargado con éxito! Tienes $100 USD en total para jugar. ¡Muchos éxitos!",
          timestamp: new Date(Date.now() - 2.2 * 60 * 60 * 1000).toISOString(),
        },
        {
          id: "m14",
          sender: "client",
          text: "Excelente servicio! Saldo acreditado. Muchas gracias.",
          timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        }
      ]
    }
  ];

  seedSessions.forEach(sess => {
    sessions[sess.id] = sess;
  });
  saveDatabase();
}

// Load database initially
loadDatabase();

// SSE Active client connections mapping
interface SSEConnection {
  id: string; // socket session tracker id
  userId?: string; // If client, what is their registered userId
  isAgent: boolean; // Is this an agent dashboard client?
  res: any;
}
let activeSseClients: SSEConnection[] = [];

// Broadcast system helper
function broadcastSse(event: string, data: any, filter?: (conn: SSEConnection) => boolean) {
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  activeSseClients.forEach(conn => {
    if (!filter || filter(conn)) {
      try {
        conn.res.write(payload);
      } catch (err) {
        console.error('SSE send failed, connection might be dead:', err);
      }
    }
  });
}

// Real-Time Events SSE streaming route
app.get('/api/stream', (req, res) => {
  const userId = req.query.userId as string;
  const isAgent = req.query.agent === 'true';
  const connectionId = Math.random().toString(36).substring(2, 11);

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const newConn: SSEConnection = { id: connectionId, userId, isAgent, res };
  activeSseClients.push(newConn);

  // Send registration metadata
  res.write(`event: connected\ndata: ${JSON.stringify({ connectionId, status: 'ok' })}\n\n`);

  // Keep-alive interval to prevent proxies from dropping the connection
  const pingInterval = setInterval(() => {
    try {
      res.write(': keep-alive\n\n');
    } catch (err) {
      clearInterval(pingInterval);
    }
  }, 30000);

  req.on('close', () => {
    clearInterval(pingInterval);
    activeSseClients = activeSseClients.filter(c => c.id !== connectionId);
    console.log(`SSE connection closed: ${connectionId} (Agent: ${isAgent}, User: ${userId})`);
  });
});

// GET all active sessions (For CRM dashboard)
app.get('/api/sessions', (req, res) => {
  const sessionsList = Object.values(sessions).sort((a, b) => {
    return new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime();
  });
  res.json(sessionsList);
});

// GET unique session info (For specific client or single-chat CRM pane)
app.get('/api/sessions/:id', (req, res) => {
  const { id } = req.params;
  const session = sessions[id];
  if (!session) {
    return res.status(404).json({ error: 'Sesión no encontrada' });
  }
  res.json(session);
});

// POST to Register a brand new customer (Client First-Time Onboarding)
app.post('/api/sessions/register', (req, res) => {
  const { name, avatarUrl, referredBy, deviceFingerprint } = req.body;
  if (!name || name.trim() === '') {
    return res.status(400).json({ error: 'El nombre es obligatorio' });
  }

  // Generate unique User ID
  const customerId = 'cli-' + Math.floor(100000 + Math.random() * 900000);

  const defaultAvatar = avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`;

  // Anti-multi-account checking
  let sameDeviceWarning = false;
  let originalDeviceUser: string | undefined = undefined;

  if (deviceFingerprint) {
    const existingSessions = Object.values(sessions);
    const sameDeviceSession = existingSessions.find(s => s.deviceFingerprint === deviceFingerprint);
    if (sameDeviceSession) {
      sameDeviceWarning = true;
      originalDeviceUser = sameDeviceSession.clientName;
    }
  }

  // Referral tracking
  let refId: string | undefined = undefined;
  let refName: string | undefined = undefined;

  if (referredBy && sessions[referredBy]) {
    refId = referredBy;
    refName = sessions[referredBy].clientName;
  }

  const newSession: ChatSession = {
    id: customerId,
    clientName: name.trim(),
    avatarUrl: defaultAvatar,
    status: 'nuevo',
    lastMessageText: 'Te damos la bienvenida al Casino. ¿En qué podemos ayudarte hoy?',
    lastMessageTime: new Date().toISOString(),
    unreadCount: 0,
    isClientTyping: false,
    createdAt: new Date().toISOString(),
    messages: [
      {
        id: 'welcome-m',
        sender: 'agent',
        text: `¡Hola ${name}! Te damos la bienvenida a la plataforma centralizada de atención. Estás conectado directamente con nuestros agentes del Casino. ¿Cómo te podemos ayudar hoy?`,
        timestamp: new Date().toISOString()
      }
    ],
    referredBy: refId,
    referredByName: refName,
    deviceFingerprint,
    sameDeviceWarning,
    originalDeviceUser
  };

  sessions[customerId] = newSession;
  saveDatabase();

  // Notify agents about a brand new client registered
  broadcastSse('session_update', { session: newSession, isNewRegistration: true }, c => c.isAgent);

  res.json({ success: true, session: newSession });
});

// POST Update session metadata (Casino username, display name, status toggle)
app.post('/api/sessions/:id/update', (req, res) => {
  const { id } = req.params;
  const { casinoUsername, clientName, status, unreadCount } = req.body;

  const session = sessions[id];
  if (!session) {
    return res.status(404).json({ error: 'Sesión no encontrada' });
  }

  if (casinoUsername !== undefined) {
    session.casinoUsername = casinoUsername;
  }
  if (clientName !== undefined && clientName.trim() !== '') {
    session.clientName = clientName.trim();
  }
  if (status !== undefined) {
    session.status = status as SessionStatus;
  }
  if (unreadCount !== undefined) {
    session.unreadCount = Number(unreadCount);
  }

  saveDatabase();

  // Broadcast full updated session info to all listeners (both agents and the specific client)
  broadcastSse('session_update', { session }, c => c.isAgent || c.userId === id);

  res.json({ success: true, session });
});

// POST Send a message (Agent or Client)
app.post('/api/sessions/:id/messages', (req, res) => {
  const { id } = req.params;
  const { sender, text, fileUrl, fileName, fileType } = req.body;

  if (!sender || (!text && !fileUrl)) {
    return res.status(400).json({ error: 'Cuerpo de mensaje inválido' });
  }

  const session = sessions[id];
  if (!session) {
    return res.status(404).json({ error: 'Sesión no encontrada' });
  }

  const newMessage: Message = {
    id: 'msg-' + Math.random().toString(36).substring(2, 11),
    sender: sender as any,
    text: text || '',
    timestamp: new Date().toISOString(),
    fileUrl,
    fileName,
    fileType
  };

  session.messages.push(newMessage);
  session.lastMessageText = text ? text : `[${fileName || 'Archivo enviado'}]`;
  session.lastMessageTime = newMessage.timestamp;

  // Increment unread count if client is sending to agent
  if (sender === 'client') {
    session.unreadCount += 1;
    session.isClientTyping = false; // reset typing status on actual message send

    // Keyword detection for withdrawals
    const lowerText = (text || '').toLowerCase();
    const keywords = ["retirar", "cobrar", "retiro", "quiero retirar", "me pagas"];
    const hasKeyword = keywords.some(kw => lowerText.includes(kw));

    if (hasKeyword) {
      session.status = 'retiro';
    } else {
      // Automatically reopen closed cases when a client sends a message
      if (session.status === 'cerrado') {
        session.status = 'nuevo';
      }
    }
  } else {
    // If agent is replying, clear unread count for this channel
    session.unreadCount = 0;
  }

  saveDatabase();

  // Broadcast message event immediately
  const eventPayload = {
    sessionId: id,
    message: newMessage,
    session: session
  };

  // Broadcast to all agents and the specific user connected
  broadcastSse('message', eventPayload, c => c.isAgent || c.userId === id);

  res.json({ success: true, message: newMessage, session });
});

// POST Typing Status signaling
app.post('/api/sessions/:id/typing', (req, res) => {
  const { id } = req.params;
  const { sender, isTyping } = req.body;

  const session = sessions[id];
  if (!session) {
    return res.status(404).json({ error: 'Sesión no encontrada' });
  }

  if (sender === 'client') {
    session.isClientTyping = !!isTyping;
  } else {
    session.isAgentTyping = !!isTyping;
  }

  // Broadcast typing event
  broadcastSse('typing', {
    sessionId: id,
    sender,
    isTyping: !!isTyping
  }, c => c.isAgent || c.userId === id);

  res.sendStatus(200);
});

// POST Upload base64 encoded document/image/pdf
app.post('/api/upload', (req, res) => {
  const { fileName, fileType, base64Content } = req.body;
  if (!fileName || !base64Content) {
    return res.status(400).json({ error: 'Faltan parámetros del archivo' });
  }

  try {
    // Strip header from data url if present (e.g. "data:image/png;base64,...")
    const cleanedBase64 = base64Content.replace(/^data:.*?;base64,/, "");
    const buffer = Buffer.from(cleanedBase64, 'base64');

    const sanitizedFileName = `${Date.now()}_${fileName.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const targetPath = path.join(uploadsDir, sanitizedFileName);

    fs.writeFileSync(targetPath, buffer);

    const publicUrl = `/uploads/${sanitizedFileName}`;
    res.json({ success: true, url: publicUrl, fileName: sanitizedFileName });
  } catch (err: any) {
    console.error('File upload error:', err);
    res.status(500).json({ error: 'Error al procesar el archivo: ' + err.message });
  }
});

// Setup Vite Dev server or Serve build files
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[CRM Back] Server running on http://localhost:${PORT} under ${process.env.NODE_ENV || 'development'} mode.`);
  });
}

startServer();
