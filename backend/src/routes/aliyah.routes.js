const router = require('express').Router();
const aliyahController = require('../controllers/aliyah.controller');
const { requireAuth } = require('../middleware/auth.middleware');

router.use(requireAuth);

router.get('/', aliyahController.getAliyot);
router.post('/', aliyahController.createAliyah);
router.delete('/:id', aliyahController.deleteAliyah);

module.exports = router;
