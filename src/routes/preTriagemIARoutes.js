const { Router } = require('express');
const controller = require('../controllers/PreTriagemIAController');

const router = Router();

router.get('/', controller.buscar);
router.post('/', controller.criar);

module.exports = router;