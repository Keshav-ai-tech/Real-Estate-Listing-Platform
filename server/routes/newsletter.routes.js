const express = require('express');
const { subscribeNewsletter } = require('../controllers/inquiry.controller');

const router = express.Router();

router.post('/', subscribeNewsletter);

module.exports = router;

