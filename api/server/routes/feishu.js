const express = require('express');
const { loginLimiter, logHeaders } = require('~/server/middleware');
const {
  feishuSsoEntryController,
  feishuSsoCallbackController,
} = require('~/server/controllers/auth/feishu');

const router = express.Router();

router.use(logHeaders);
router.use(loginLimiter);

router.get('/', feishuSsoEntryController);
router.get('/callback', feishuSsoCallbackController);

module.exports = router;
