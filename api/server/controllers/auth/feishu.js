const { logger } = require('@librechat/data-schemas');
const {
  createFeishuSsoEntryController,
  createFeishuSsoCallbackController,
} = require('@librechat/api');
const { setAuthTokens } = require('~/server/services/AuthService');
const { getAppConfig } = require('~/server/services/Config');
const { checkBan } = require('~/server/middleware');
const { findUser, createUser, updateUser, getUserById } = require('~/models');

const deps = {
  logger,
  findUser,
  createUser,
  updateUser,
  getUserById,
  getAppConfig,
  setAuthTokens,
  checkBan,
};

module.exports = {
  feishuSsoEntryController: createFeishuSsoEntryController(deps),
  feishuSsoCallbackController: createFeishuSsoCallbackController(deps),
};
