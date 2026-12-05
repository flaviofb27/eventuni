const express = require('express');
const eventoController = require('../controllers/eventoController');
const inscricaoController = require('../controllers/inscricaoController');

const router = express.Router();

router.get('/', eventoController.listar);
router.get('/:id', eventoController.detalhar);
router.post('/', eventoController.criar);
router.put('/:id', eventoController.atualizar);
router.delete('/:id', eventoController.remover);

router.get('/:id/inscricoes', inscricaoController.listarPorEvento);
router.post('/:id/inscricoes', inscricaoController.criar);

module.exports = router;
