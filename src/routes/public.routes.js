const express = require('express');
const router = express.Router();
const { getMenu } = require('../controllers/public.controller');

router.get('/:slug', getMenu);

module.exports = router;