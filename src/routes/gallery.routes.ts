import express from 'express';
import { prisma } from '../../prisma/prisma-client';
import { upload } from '../config/multer';
import path from 'path';
import fs from 'fs';

const router = express.Router();

//addFileGaleryById
router.post('/gallery/:id/file', upload.array('file'), async (req, res) => {
  const galleryId = parseInt(req.params.id);
  const { description, title } = req.body;

  const gallery = await prisma.gallery.findUnique({
    where: { id: galleryId },
  });
  if (!gallery) {
    return res.status(404).json({ error: 'Galeria não encontrada' });
  }

  if (!req.files) {
    return res.status(400).json({ error: 'Nenhum arquivo enviado.' });
  }

  const imageUrls = Array.isArray(req.files)
    ? req.files.map((file: Express.Multer.File) => {
        return `${req.protocol}://${req.get('host')}/uploads/${file.filename}`;
      })
    : [];

  for (const imageUrl of imageUrls) {
    await prisma.file.create({
      data: {
        title,
        description,
        fileUrl: imageUrl,
        galleryId,
      },
    });
  }

  res.status(200).json({
    erro: false,
    mensagem: 'Auth sucesso',
  });
});

// Listar imagens pelo id da galeria
router.get('/gallery/:id/files', async (req, res) => {
  const galleryId = parseInt(req.params.id);
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const skip = (page - 1) * limit;

  const gallery = await prisma.gallery.findUnique({
    where: { id: galleryId },
  });

  if (!gallery) {
    return res.status(404).json({ error: 'Galeria não encontrada' });
  }

  const files = await prisma.file.findMany({
    where: { galleryId },
    skip,
    take: limit,
    orderBy: { createdAt: 'desc' },
  });

  const totalFiles = await prisma.file.count({
    where: { galleryId },
  });

  return res.json({
    ...gallery,
    files,
    filePagination: {
      total: totalFiles,
      page,
      limit,
      totalPages: Math.ceil(totalFiles / limit),
    },
  });
});

router.get('/gallery', async (req, res) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const skip = (page - 1) * limit;

  const gallery = await prisma.gallery.findMany({
    skip,
    take: limit,
    orderBy: { date: 'desc' },
    select: {
      id: true,
      title: true,
      description: true,
      date: true,
      slug: true,
      _count: {
        select: { files: true },
      },
    },
  });

  if (!gallery) {
    return res.status(404).json({ error: 'Galeria não encontrada' });
  }

  const totalGallery = await prisma.gallery.count();

  return res.json({
    data: gallery,
    pagination: {
      total: totalGallery,
      page,
      limit,
      totalPages: Math.ceil(totalGallery / limit),
    },
  });
});

router.delete('/gallery/:id', async (req, res) => {
  const galleryId = parseInt(req.params.id);

  const files = await prisma.file.findMany({
    where: { galleryId },
  });

  for (const file of files) {
    const filePath = path.join(
      __dirname,
      '..',
      'uploads',
      path.basename(file.fileUrl)
    );
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  await prisma.file.deleteMany({
    where: { galleryId },
  });

  const gallery = await prisma.gallery.delete({ where: { id: galleryId } });

  if (!gallery) {
    return res.status(404).json({ error: 'Galeria não encontrada' });
  }

  return res.json({
    data: gallery,
    message: 'Galeria e arquivos removidos com sucesso',
  });
});

router.post('/gallery', async (req, res) => {
  const { title, description, date, slug, location } = req.body;

  const gallery = await prisma.gallery.create({
    data: {
      title,
      description,
      date,
      slug,
      location,
    },
  });

  return res.json({
    ...gallery,
  });
});

router.put('/gallery/:id', async (req, res) => {
  const { title, description, date, slug, location } = req.body;
  const galleryId = parseInt(req.params.id);

  const existingGallery = await prisma.gallery.findUnique({
    where: { id: galleryId },
  });

  if (!existingGallery) {
    return res.status(404).json({ error: 'Galeria não encontrada' });
  }

  const gallery = await prisma.gallery.update({
    where: { id: galleryId },
    data: {
      title,
      description,
      date,
      slug,
      location,
    },
  });

  return res.json({
    ...gallery,
  });
});

export default router;
