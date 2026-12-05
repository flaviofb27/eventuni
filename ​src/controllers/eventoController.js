const eventoModel = require('../models/eventoModel');

function validarId(idParam) {
  const id = Number(idParam);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

function validarDadosEvento(body) {
  const titulo = typeof body.titulo === 'string' ? body.titulo.trim() : '';
  const descricao = typeof body.descricao === 'string' ? body.descricao.trim() : '';
  const data = typeof body.data === 'string' ? body.data.trim() : '';
  const local = typeof body.local === 'string' ? body.local.trim() : '';
  const vagas = Number(body.vagas);

  if (titulo.length < 3) {
    return { erro: 'O título do evento deve ter no mínimo 3 caracteres.' };
  }

  if (!data || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    return { erro: 'A data do evento é obrigatória no formato AAAA-MM-DD.' };
  }

  if (!local) {
    return { erro: 'O local do evento é obrigatório.' };
  }

  if (!Number.isInteger(vagas) || vagas <= 0) {
    return { erro: 'A quantidade de vagas deve ser um número inteiro maior que zero.' };
  }

  return {
    dados: { titulo, descricao, data, local, vagas }
  };
}

const eventoController = {
  listar(req, res, next) {
    try {
      const eventos = eventoModel.listarTodos();
      return res.status(200).json(eventos);
    } catch (err) {
      return next(err);
    }
  },

  detalhar(req, res, next) {
    try {
      const id = validarId(req.params.id);
      if (!id) {
        return res.status(400).json({ erro: 'ID do evento inválido.' });
      }

      const evento = eventoModel.buscarPorId(id);
      if (!evento) {
        return res.status(404).json({ erro: 'Evento não encontrado.' });
      }

      return res.status(200).json(evento);
    } catch (err) {
      return next(err);
    }
  },

  criar(req, res, next) {
    try {
      const { erro, dados } = validarDadosEvento(req.body || {});
      if (erro) {
        return res.status(400).json({ erro });
      }

      const novoEvento = eventoModel.criar(dados);
      return res.status(201).json(novoEvento);
    } catch (err) {
      return next(err);
    }
  },

  atualizar(req, res, next) {
    try {
      const id = validarId(req.params.id);
      if (!id) {
        return res.status(400).json({ erro: 'ID do evento inválido.' });
      }

      const eventoExistente = eventoModel.buscarPorId(id);
      if (!eventoExistente) {
        return res.status(404).json({ erro: 'Evento não encontrado.' });
      }

      const { erro, dados } = validarDadosEvento(req.body || {});
      if (erro) {
        return res.status(400).json({ erro });
      }

      if (dados.vagas < eventoExistente.inscritos) {
        return res.status(409).json({
          erro: 'Não é possível reduzir as vagas para menos do que o número de inscritos.'
        });
      }

      const eventoAtualizado = eventoModel.atualizar(id, dados);
      return res.status(200).json(eventoAtualizado);
    } catch (err) {
      return next(err);
    }
  },

  remover(req, res, next) {
    try {
      const id = validarId(req.params.id);
      if (!id) {
        return res.status(400).json({ erro: 'ID do evento inválido.' });
      }

      const removido = eventoModel.remover(id);
      if (!removido) {
        return res.status(404).json({ erro: 'Evento não encontrado.' });
      }

      return res.status(204).send();
    } catch (err) {
      return next(err);
    }
  }
};

module.exports = eventoController;
