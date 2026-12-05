const path = require('path');
const express = require('express');
const { PORT, NODE_ENV } = require('./config');
const eventoRoutes = require('./routes/eventoRoutes');
const inscricaoRoutes = require('./routes/inscricaoRoutes');

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/api/saude', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/eventos', eventoRoutes);
app.use('/api/inscricoes', inscricaoRoutes);

app.use('/api', (req, res) => {
  res.status(404).json({ erro: 'Rota não encontrada' });
});

app.use((err, req, res, next) => {
  console.error(err);
  const mensagem =
    NODE_ENV === 'production'
      ? 'Erro interno do servidor'
      : err.message || 'Erro interno do servidor';
  res.status(500).json({ erro: mensagem });
});

app.listen(PORT, () => {
  console.log(`EventUni rodando em http://localhost:${PORT}`);
});
