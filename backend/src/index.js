import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { connectDB, isConnected } from './config/db.js';
import routes from './routes/index.js';
import { setupSocket } from './socket/index.js';

const app = express();
const httpServer = createServer(app);

const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
const io = new Server(httpServer, {
  cors: { origin: clientUrl, credentials: true },
});
app.set('io', io);

connectDB();

app.use(cors({ origin: clientUrl, credentials: true }));
app.use(express.json());

app.use('/api', (req, res, next) => {
  if (!isConnected()) {
    return res.status(503).json({
      message: 'Database unavailable. Please start MongoDB (e.g. run: docker-compose up -d).',
    });
  }
  next();
});

app.use('/api', routes);

app.get('/health', (_, res) => res.json({ status: 'ok', database: isConnected() ? 'connected' : 'disconnected' }));

setupSocket(io);

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ message: err.message || 'Something went wrong' });
});

const PORT = process.env.PORT || 5000;
httpServer.listen(PORT, () => console.log(`Server running on port ${PORT}`));
