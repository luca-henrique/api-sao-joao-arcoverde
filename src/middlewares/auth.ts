const jwtService = require('jsonwebtoken');

export const authMiddleware = (req, res, next) => {
  const jwt = req.headers['authorization'];

  if (!process.env.SECRET_KEY) {
    throw new Error('JWT secret key is not defined');
  }

  console.log(jwt);

  // Efetuando a validação do JWT:
  jwtService.verify(jwt, process.env.SECRET_KEY, (err, userInfo) => {
    console.log(userInfo);

    if (err) {
      res.status(403).end();
      return;
    }

    // O objeto "req" é alterado abaixo
    // recebendo uma nova propriedade userInfo.
    // Este mesmo objeto chegará na rota
    // podendo acessar o req.userInfo
    req.userInfo = userInfo;
    next();
  });
};
