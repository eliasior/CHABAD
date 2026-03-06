const router = require('express').Router();
const yahrzeitController = require('../controllers/yahrzeit.controller');
const { requireAuth } = require('../middleware/auth.middleware');

router.use(requireAuth);

router.get('/', yahrzeitController.getYahrzeits);
router.post('/', yahrzeitController.createYahrzeit);
router.delete('/:id', yahrzeitController.deleteYahrzeit);

module.exports = router;
