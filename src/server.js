import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: resolve(__dirname, '../.env') });

import express from 'express';
import cors from 'cors';

// Dynamic imports after dotenv is configured
const { router: twoFactorRoutes } = await import('./routes/twoFactor.js');
const { router: authRoutes } = await import('./routes/auth.js');
const { errorHandler } = await import('./middleware/errorHandler.js');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
// Allow common local dev origins (localhost and 127.0.0.1) and the configured FRONTEND_URL
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (curl, server-to-server)
    if (!origin) return callback(null, true);

    // Allow configured frontend URL and any localhost or 127.0.0.1 with any port (development)
    const configured = process.env.FRONTEND_URL;
    const localhostRegex = /^https?:\/\/localhost(:\d+)?$/i;
    const loopbackRegex = /^https?:\/\/127\.0\.0\.1(:\d+)?$/i;

    if (configured && origin === configured) return callback(null, true);
    if (localhostRegex.test(origin) || loopbackRegex.test(origin)) return callback(null, true);

    console.warn(`Blocked CORS origin: ${origin}`);
    return callback(new Error('Not allowed by CORS'), false);
  },
  credentials: true
}));
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/2fa', twoFactorRoutes);
app.use('/api/auth', authRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 2FA Backend running on http://localhost:${PORT}`);
  console.log(`📧 Gmail: ${process.env.GMAIL_USER}`);
  console.log(`🔗 Frontend URL: ${process.env.FRONTEND_URL}`);
});
