import dotenv from 'dotenv';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import cors from 'cors';

//routes
import galleryRoutes from './routes/gallery.routes';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/product-routes';
import fileRoutes from './routes/file.routes';

import path from 'path';
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

dotenv.config();

import swaggerDocument from './docs/swagger.json';
import errorHandler from './middlewares/error-handle';
import rateLimiterMiddleware from './middlewares/rate-limit';

app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use(express.json());
app.use('/product', userRoutes);
app.use('', galleryRoutes);
app.use('', authRoutes);
app.use('', fileRoutes);
app.use(errorHandler);
app.use(rateLimiterMiddleware);

export default app;
