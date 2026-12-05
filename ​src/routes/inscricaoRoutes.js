const express = require('express');
const inscricaoController = require('../controllers/inscricaoController');

const router = express.Router();

router.delete('/:id', inscricaoController.remover);

module.exports = router;
