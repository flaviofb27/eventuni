const eventoModel = require('../models/eventoModel');
const inscricaoModel = require('../models/inscricaoModel');

function validarId(idParam) {
  const id = Number(idParam);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

function emailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

const inscricaoController = {
  listarPorEvento(req, res, next) {
    try {
      const eventoId = validarId(req.params.id);
      if (!eventoId) {
        return res.status(400).json({ erro: 'ID do evento inválido.' });
      }

      const evento = eventoModel.buscarPorId(eventoId);
      if (!evento) {
        return res.status(404).json({ erro: 'Evento não encontrado.' });
      }

      const inscricoes = inscricaoModel.listarPorEvento(eventoId);
      return res.status(200).json(inscricoes);
    } catch (err) {
      return next(err);
    }
  },

  criar(req, res, next) {
    try {
      const eventoId = validarId(req.params.id);
      if (!eventoId) {
        return res.status(400).json({ erro: 'ID do evento inválido.' });
      }

      const evento = eventoModel.buscarPorId(eventoId);
      if (!evento) {
        return res.status(404).json({ erro: 'Evento não encontrado.' });
      }

      const nome = typeof req.body?.nome === 'string' ? req.body.nome.trim() : '';
      const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';

      if (!nome) {
        return res.status(400).json({ erro: 'O nome do participante é obrigatório.' });
      }

      if (!email || !emailValido(email)) {
        return res.status(400).json({ erro: 'Informe um e-mail válido.' });
      }

      const jaInscrito = inscricaoModel.buscarPorEventoEEmail(eventoId, email);
      if (jaInscrito) {
        return res.status(409).json({ erro: 'Participante já inscrito' });
      }

      if (evento.vagasRestantes <= 0) {
        return res.status(409).json({ erro: 'Evento lotado' });
      }

      const novaInscricao = inscricaoModel.criar({ eventoId, nome, email });
      return res.status(201).json(novaInscricao);
    } catch (err) {
      if (err && err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
        return res.status(409).json({ erro: 'Participante já inscrito' });
      }
      return next(err);
    }
  },

  remover(req, res, next) {
    try {
      const id = validarId(req.params.id);
      if (!id) {
        return res.status(400).json({ erro: 'ID da inscrição inválido.' });
      }

      const removida = inscricaoModel.remover(id);
      if (!removida) {
        return res.status(404).json({ erro: 'Inscrição não encontrada.' });
      }

      return res.status(204).send();
    } catch (err) {
      return next(err);
    }
  }
};

module.exports = inscricaoController;
