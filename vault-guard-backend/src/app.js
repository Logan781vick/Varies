import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimiter from './middleware/rateLimiter.js';
import authRoutes from './routes/authRoutes.js';
import tellerRoutes from './routes/tellerRoutes.js';
import errorHandler from './middleware/errorHandler.js';

const app = express();

app.use(helmet());

const allowedOrigins = (process.env.CORS_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
app.use(cors({ origin: allowedOrigins.length ? allowedOrigins : true, credentials: true }));

app.use(express.json({ limit: '10kb' }));
app.use(rateLimiter);

app.use('/api', authRoutes);
app.use('/api/teller', tellerRoutes);

app.get('/', (req, res) => res.json({ service: 'VAULT-GUARD-BACKEND', status: 'ok' }));

app.use(errorHandler);

export default app;
