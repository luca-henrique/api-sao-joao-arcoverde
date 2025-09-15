import express from 'express';
import { prisma } from '../../prisma/prisma-client';
import path from 'path';
import fs from 'fs';
import { upload } from '../config/multer';

const router = express.Router();

router.delete('/file/:id', async (req, res) => {
  const id = parseInt(req.params.id);

  const file = await prisma.file.findFirst({
    where: { id },
  });

  if (!file) {
    return res.status(404).json({ error: 'File não encontrada' });
  }

  const filePath = path.join(
    __dirname,
    '../../',
    'uploads',
    path.basename(file.fileUrl)
  );
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }

  await prisma.file.deleteMany({
    where: { id },
  });

  return res.json({
    data: file,
    message: 'Galeria e arquivos removidos com sucesso',
  });
});

router.post('/file', upload.array('file'), async (req, res) => {
  const { description, date, galleryId } = req.body;

  if (!req.files) {
    return res.status(400).json({ error: 'Nenhum arquivo enviado.' });
  }

  const imageUrls = Array.isArray(req.files)
    ? req.files.map((file: Express.Multer.File) => {
        return `${req.protocol}://${req.get('host')}/uploads/${file.filename}`;
      })
    : [];

  //Exemplo: salvar cada imagem no banco (descomente e adapte conforme seu modelo)
  for (const imageUrl of imageUrls) {
    await prisma.file.create({
      data: {
        description,
        fileUrl: imageUrl,
        date,
        galleryId,
      },
    });
  }

  res.status(200).json({
    erro: false,
    mensagem: 'Auth sucesso',
  });
});

router.put('/file/:id', upload.single('file'), async (req, res) => {
  const id = parseInt(req.params.id);
  const { description, title, isCover } = req.body;

  const file = await prisma.file.findUnique({ where: { id } });

  if (!file) {
    return res.status(404).json({ error: 'Arquivo não encontrado' });
  }

  let fileUrl = file.fileUrl;

  // Se um novo arquivo foi enviado, remove o antigo e atualiza o fileUrl
  if (req.file) {
    // Remove o arquivo antigo
    const oldFilePath = path.join(
      __dirname,
      '../../',
      'uploads',
      path.basename(file.fileUrl)
    );
    if (fs.existsSync(oldFilePath)) {
      fs.unlinkSync(oldFilePath);
    }
    // Atualiza o fileUrl para o novo arquivo
    fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  }

  if (isCover === true) {
    await prisma.file.updateMany({
      where: {
        galleryId: file.galleryId,
        id: { not: id },
        isCover: true,
      },
      data: { isCover: false },
    });
  }

  const updatedFile = await prisma.file.update({
    where: { id },
    data: {
      description,
      title,
      isCover: isCover === 'true',
      fileUrl,
    },
  });

  return res.json({
    erro: false,
    mensagem: 'Arquivo atualizado com sucesso',
    data: updatedFile,
  });
});

export default router;
