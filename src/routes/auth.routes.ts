import express,{ Request, Response,NextFunction } from 'express';
import { prisma } from '../../prisma/prisma-client';
import bcrypt from 'bcryptjs';
const router = express.Router();
import jwt from 'jsonwebtoken';
import { authMiddleware } from '../middlewares/auth';

router.post('/sign-up', async (req, res) => {
  const { name, email, password } = req.body;
  console.log(req.body);

  const user = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (user) {
    return res.json({
      error: true,
      mensagem: 'Usuário já cadastrado encontrado',
    });
  }

  const salt = bcrypt.genSaltSync(8);

  const cryptPassword = bcrypt.hashSync(password, salt);

  await prisma.user.create({
    data: {
      name,
      email,
      password: cryptPassword,
    },
  });

  return res.json({
    error: false,
    mensagem: 'Usuário criado com sucesso',
  });
});

router.post('/sign-in', async (req, res) => {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (!user) {
    return res.status(422).json({
      error: true,
      mensagem: 'Usuário não encontrado',
    });
  }

  const isCorrectPassword = bcrypt.compareSync(password, user.password);

  if (!isCorrectPassword) {
    return res.status(422).json({
      error: true,
      mensagem: 'Password errado',
    });
  }

  if (!process.env.SECRET_KEY) {
    throw new Error('JWT secret key is not defined');
  }

  const token = jwt.sign(
    {
      id: user.id,
    },
    process.env.SECRET_KEY,
    {
      expiresIn: '1h',
    }
  );

  res.status(200).json({
    erro: false,
    mensagem: 'Auth sucesso',
    token,
  });
});

router.get('/user', authMiddleware, async (req, res) => {
  res.status(200).json({
    erro: false,
    mensagem: 'Auth sucesso',
  });
});


export default router