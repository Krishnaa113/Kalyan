import dotenv from 'dotenv';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import http from 'http';
import { Server } from 'socket.io';
import cluster from 'node:cluster';
import os from 'node:os';
import process from 'node:process';
import path from 'path';
import { fileURLToPath } from 'url';


//========================== Routes ==========================
import userRoutes from './src/routes/user.routes.js';
import adminRoutes from './src/routes/admin.routes.js';
import walletRoutes from './src/routes/wallet.routes.js';
import marketRoutes from './src/routes/market.routes.js';
import gameRoutes from './src/routes/game.routes.js';
import betRoutes from './src/routes/bet.routes.js';
import resultRoutes from './src/routes/result.routes.js';
import referralRoutes from './src/routes/referral.routes.js';
import chatRoutes from './src/routes/chat.routes.js';
import leaderboardRoutes from './src/routes/leaderboard.routes.js';
import bankAccountRoutes from './src/routes/bankAccount.routes.js';
import companyRoutes from './src/routes/company.routes.js';
import notificationRoutes from './src/routes/notification.routes.js';
import bannerRoutes from './src/routes/banner.routes.js';
import noticeRoutes from './src/routes/notice.routes.js';


//========================= MongoDB Connection Function ==========================
async function connectToMongo() {
  if (mongoose.connection.readyState === 1) {
    console.log(`MongoDB already connected (pid: ${process.pid})`);
    return;
  }

  try {
    await mongoose.connect(process.env.MONGO_URI,  {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 10000 
    });
    console.log(`MongoDB connected (pid: ${process.pid})`);
  } catch (err) {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  }
}


//========================== Shared Express Setup Function ==========================
function createExpressApp() {
  const app = express();
  const __filename = fileURLToPath(import.meta.url);
  const __dirname = path.dirname(__filename);

  app.use(cors({ origin: '*' }));
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.get('/api/v1', (req, res) => { res.json({ success: true, message: 'API is running', version: 'v1' }); });
  app.use('/', express.static(path.join(__dirname, 'components')));

  //========================== Routes ==========================
  userRoutes(app);
  adminRoutes(app);
  walletRoutes(app);
  marketRoutes(app);
  gameRoutes(app);
  betRoutes(app);
  resultRoutes(app);
  referralRoutes(app);
  chatRoutes(app);
  leaderboardRoutes(app);
  bankAccountRoutes(app);
  companyRoutes(app);
  notificationRoutes(app);
  bannerRoutes(app);
  noticeRoutes(app);

  return app;
}

//========================== Cluster Setup ==========================
const numCPUs = os.cpus().length;
console.log(`Detected ${numCPUs} CPUs`);

const isPrimary = cluster.isPrimary;

(async () => {
  await connectToMongo();

  if (isPrimary) {
    console.log(`Primary process running (pid ${process.pid})`);

    // Primary process handles Socket Server + API
    const app = createExpressApp();
    const server = http.createServer(app);
    
    // Socket.io Setup
    const io = new Server(server, {
        cors: {
            origin: "*",
            methods: ["GET", "POST", "PUT", "DELETE"]
        }
    });
    
    // Store io in app to access in controllers
    app.set('io', io);

    io.on('connection', (socket) => {
        console.log(`New client connected: ${socket.id}`);

        socket.on('join', (roomId) => {
            if (roomId) {
                socket.join(String(roomId));
            }
        });

        socket.on('joinRoom', (roomId) => {
            if (roomId) {
                socket.join(String(roomId));
            }
        });

        socket.on('disconnect', () => {
            console.log(`Client disconnected: ${socket.id}`);
        });
    });

    // Start Cron Jobs
    import('./src/cron/cron.js').then(module => module.default());

    const PORT = process.env.PORT || 5001;
    const HOST = process.env.HOST || '0.0.0.0';

    server.listen(PORT, HOST, () => {
      console.log(`Primary ${process.pid} running Socket Server + API on ${HOST}:${PORT}`);
    });

    // Fork worker processes for API only (no socket server)
    for (let i = 0; i < Math.max(1, numCPUs - 1); i++) {
      cluster.fork();
    }

    cluster.on('exit', (worker) => {
      console.error(`Worker ${worker.process.pid} died. Restarting...`);
      cluster.fork();
    });

  } else {
    // Worker processes serve API only (no socket server)
    const app = createExpressApp();
    const PORT = process.env.WORKER_PORT || 5002; // Different port for workers
    const HOST = process.env.HOST || '0.0.0.0';

    app.listen(PORT, HOST, () => {
      console.log(`Worker ${process.pid} serving API at ${HOST}:${PORT}`);
    });

    process.on('SIGINT', () => process.exit(0));
    process.on('SIGTERM', () => process.exit(0));
  }
})();