import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import apiRoutes from './routes/index.js';
import ApiError from './utils/ApiError.js';

const app = express();

app.set('trust proxy', 1);

app.use(helmet());

app.use(
  cors({
    origin(origin, callback) {
      // Allow server-to-server requests (curl, Postman, health checks)
      if (!origin) return callback(null, true);
      if (env.clientUrls.includes(origin)) {
        return callback(null, true);
      }
      return callback(new ApiError(403, `CORS blocked for origin: ${origin}`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

if (!env.isProd) {
  app.use(morgan('dev'));
}

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

app.use('/api/v1', apiLimiter, apiRoutes);

app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Megthiran Internship Management Portal API (26T-M2-FSWD-P01)',
    docs: '/api/v1/health',
  });
});

app.use(notFound);
app.use(errorHandler);

export default app;
