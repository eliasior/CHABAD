const router = require('express').Router();
const { exportData, importData, resetData } = require('../controllers/data.controller');
const { requireAuth } = require('../middleware/auth.middleware');

router.use(requireAuth);

router.get('/export', exportData);
router.post('/import', importData);
router.delete('/reset', resetData);

module.exports = router;
