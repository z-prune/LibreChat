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
router.route('/callback').get(feishuSsoCallbackController).post(feishuSsoCallbackController);

module.exports = router;
