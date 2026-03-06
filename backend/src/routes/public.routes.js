const express = require('express');
const router = express.Router();
const { getBoardData } = require('../controllers/public.controller');

router.get('/board/:synagogueId', getBoardData);

module.exports = router;
