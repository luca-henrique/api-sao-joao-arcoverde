

import dotenv from 'dotenv';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import cors from 'cors';
import multer from 'multer'; // Adicione esta linha
import path from 'path'; // Adicione esta linha
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';

dotenv.config();



import userRoutes from './routes/product-routes';
import swaggerDocument from './docs/swagger.json';
import errorHandler from './middlewares/error-handle';
import rateLimiterMiddleware from './middlewares/rate-limit';
import { initDB } from './config/init-db';

const app = express();
app.use(cors());
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

initDB();

// Configuração do multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const filename = `img-${uuidv4()}${ext}`;
    cb(null, filename);
  }
});
const upload = multer({ storage });

app.post('/upload', upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Nenhum arquivo enviado.' });
  }
  // Retorna o link público da imagem
  const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  res.json({ imageUrl });
});

app.use(express.json());
app.use('/product', userRoutes);
app.use(errorHandler);
app.use(rateLimiterMiddleware);

export default app;
