import { randomBytes } from 'node:crypto';
import type { NextFunction, Request, Response as ExpressResponse } from 'express';
import { Types, type FilterQuery } from 'mongoose';
import { SystemRoles } from 'librechat-data-provider';
import type { AppConfig, BalanceConfig, CreateUserRequest, IUser } from '@librechat/data-schemas';
import { getBalanceConfig } from '~/app';
import { shouldUseSecureCookie } from '~/oauth';
import { isEnabled } from '~/utils';

export const FEISHU_PROVIDER = 'feishu';
export const FEISHU_STATE_COOKIE = 'feishu_sso_state';
export const FEISHU_REDIRECT_COOKIE = 'feishu_sso_redirect';
export const FEISHU_DEFAULT_SUCCESS_REDIRECT = '/c/new';
export const FEISHU_DEFAULT_LOGIN_PATH = '/auth/lark/goeroptics/ssoToken';
export const FEISHU_DEFAULT_HEADER_PREFIX = 'Goertek';
export const FEISHU_DEFAULT_BUTTON_LABEL = '飞书 SSO 登录';
export const FEISHU_DEFAULT_TIMEOUT_MS = 10_000;

const FEISHU_GET_LOGIN_USER_PATH = '/system/userApi/getLoginUser';
const FEISHU_CHECK_LOGIN_PATH = '/system/userApi/checkLogin';
const LOGIN_OR_AUTH_PATH_RE = /(?:^|\/)(?:login|auth)(?:\/|$)/;

type FeishuField = string | number | boolean | null | undefined;
type FeishuCallbackTokens = {
  bpmToken?: string;
  ssoToken?: string;
  gitpToken?: string;
  legacyCode?: string;
};

export interface FeishuGatewayUserInfo {
  id?: FeishuField;
  name?: FeishuField;
  userCode?: FeishuField;
  userNo?: FeishuField;
  gender?: FeishuField;
  emaila?: FeishuField;
  email?: FeishuField;
  telephone?: FeishuField;
  enabled?: FeishuField;
}

export interface NormalizedFeishuUser {
  feishuId?: string;
  name?: string;
  userCode?: string;
  username: string;
  userNo?: string;
  gender?: '1' | '2';
  email: string;
  telephone?: string;
  enabled: boolean;
}

export interface FeishuSsoConfig {
  enabled: boolean;
  gatewayBaseUrl?: string;
  loginUrl?: string;
  callbackUrl?: string;
  successRedirect: string;
  appId?: string;
  authHeaderPrefix: string;
  buttonLabel: string;
  autoRedirect: boolean;
  requireState: boolean;
  timeoutMs: number;
}

export interface FeishuUserDeps {
  findUser: (
    searchCriteria: FilterQuery<IUser>,
    fieldsToSelect?: string | string[] | null,
  ) => Promise<IUser | null>;
  createUser: (
    data: CreateUserRequest,
    balanceConfig?: BalanceConfig,
    disableTTL?: boolean,
    returnUser?: boolean,
  ) => Promise<Types.ObjectId | Partial<IUser>>;
  updateUser: (userId: string, updateData: Partial<IUser>) => Promise<IUser | null>;
  getUserById: (userId: string, fieldsToSelect?: string | string[] | null) => Promise<IUser | null>;
  getAppConfig: (opts: {
    role?: string;
    userId?: string;
    tenantId?: string;
    baseOnly?: boolean;
  }) => Promise<AppConfig>;
  logger?: FeishuLogger;
}

export interface FeishuSsoControllerDeps extends FeishuUserDeps {
  setAuthTokens: (
    userId: string,
    res: ExpressResponse,
    session?: unknown,
    req?: Request,
  ) => Promise<string>;
  checkBan?: (req: Request, res: ExpressResponse, next: NextFunction) => Promise<void>;
}

export interface FeishuLogger {
  info: (message: string, meta?: object) => void;
  warn: (message: string, meta?: object) => void;
  error: (message: string, meta?: object) => void;
}

export function getFeishuSsoConfig(env: NodeJS.ProcessEnv = process.env): FeishuSsoConfig {
  const timeout = Number(env.FEISHU_SSO_TIMEOUT_MS);
  const gatewayBaseUrl = trimToUndefined(env.FEISHU_SSO_GATEWAY_BASE_URL);
  const loginUrl = normalizeFeishuLoginUrl(
    trimToUndefined(env.FEISHU_SSO_LOGIN_URL),
    gatewayBaseUrl,
  );
  return {
    enabled: isEnabled(env.FEISHU_SSO_ENABLED),
    gatewayBaseUrl,
    loginUrl,
    callbackUrl: trimToUndefined(env.FEISHU_SSO_CALLBACK_URL),
    successRedirect:
      normalizeRedirectTarget(env.FEISHU_SSO_SUCCESS_REDIRECT) ?? FEISHU_DEFAULT_SUCCESS_REDIRECT,
    appId: trimToUndefined(env.FEISHU_SSO_APP_ID),
    authHeaderPrefix:
      trimToUndefined(env.FEISHU_SSO_AUTH_HEADER_PREFIX) ?? FEISHU_DEFAULT_HEADER_PREFIX,
    buttonLabel: trimToUndefined(env.FEISHU_SSO_BUTTON_LABEL) ?? FEISHU_DEFAULT_BUTTON_LABEL,
    autoRedirect: isEnabled(env.FEISHU_SSO_AUTO_REDIRECT),
    requireState: isEnabled(env.FEISHU_SSO_REQUIRE_STATE),
    timeoutMs: Number.isFinite(timeout) && timeout > 0 ? timeout : FEISHU_DEFAULT_TIMEOUT_MS,
  };
}

function normalizeFeishuLoginUrl(
  loginUrl?: string,
  gatewayBaseUrl?: string,
): string | undefined {
  if (!gatewayBaseUrl) {
    return loginUrl;
  }
  if (!loginUrl || pointsToGatewayRoot(loginUrl, gatewayBaseUrl)) {
    return buildGatewayUrl(gatewayBaseUrl, FEISHU_DEFAULT_LOGIN_PATH);
  }
  return loginUrl;
}

function pointsToGatewayRoot(loginUrl: string, gatewayBaseUrl: string): boolean {
  try {
    const login = new URL(loginUrl);
    const gateway = new URL(gatewayBaseUrl);
    return (
      login.origin === gateway.origin &&
      trimUrlPath(login.pathname) === trimUrlPath(gateway.pathname)
    );
  } catch {
    return false;
  }
}

function trimUrlPath(pathname: string): string {
  return pathname.replace(/\/+$/, '');
}

export function isFeishuSsoCallbackEnabled(
  config: FeishuSsoConfig = getFeishuSsoConfig(),
): boolean {
  return config.enabled && !!config.gatewayBaseUrl;
}

export function isFeishuSsoLoginEnabled(config: FeishuSsoConfig = getFeishuSsoConfig()): boolean {
  return isFeishuSsoCallbackEnabled(config) && !!config.loginUrl;
}

export function normalizeRedirectTarget(value?: string | null): string | null {
  const target = trimToUndefined(value);
  if (!target || !target.startsWith('/') || target.startsWith('//')) {
    return null;
  }
  const path = target.split('?')[0]?.split('#')[0] ?? '';
  if (LOGIN_OR_AUTH_PATH_RE.test(path)) {
    return null;
  }
  return target;
}

export function buildFeishuCallbackUrl(config: FeishuSsoConfig): string {
  if (config.callbackUrl) {
    return config.callbackUrl;
  }
  const serverDomain = trimToUndefined(process.env.DOMAIN_SERVER) ?? 'http://localhost:3080';
  return `${serverDomain.replace(/\/+$/, '')}/auth/feishu/callback`;
}

export function buildFeishuGatewayLoginUrl({
  config,
  redirect,
  state,
}: {
  config: FeishuSsoConfig;
  redirect?: string | null;
  state?: string;
}): string {
  if (!config.loginUrl) {
    throw new Error('FEISHU_SSO_LOGIN_URL is required');
  }

  const url = new URL(config.loginUrl);
  if (config.appId) {
    url.searchParams.set('appId', config.appId);
  }
  url.searchParams.set('redirect_uri', buildFeishuCallbackUrl(config));
  const safeRedirect = normalizeRedirectTarget(redirect);
  if (safeRedirect) {
    url.searchParams.set('redirect', safeRedirect);
  }
  if (state) {
    url.searchParams.set('state', state);
  }
  return url.toString();
}

export async function getGatewayUserInfo(
  token: string,
  config: FeishuSsoConfig = getFeishuSsoConfig(),
  fetchFn: typeof fetch = fetch,
): Promise<FeishuGatewayUserInfo | null> {
  if (!config.gatewayBaseUrl) {
    throw new Error('FEISHU_SSO_GATEWAY_BASE_URL is required');
  }

  try {
    const response = await fetchGateway(config, FEISHU_GET_LOGIN_USER_PATH, token, fetchFn);
    if (!response.ok) {
      return null;
    }

    return extractGatewayUserInfo(await response.json());
  } catch {
    return null;
  }
}

export async function validateGatewayToken(
  token: string,
  config: FeishuSsoConfig = getFeishuSsoConfig(),
  fetchFn: typeof fetch = fetch,
): Promise<boolean> {
  if (!config.gatewayBaseUrl) {
    throw new Error('FEISHU_SSO_GATEWAY_BASE_URL is required');
  }

  try {
    const response = await fetchGateway(config, FEISHU_CHECK_LOGIN_PATH, token, fetchFn);
    if (!response.ok) {
      return false;
    }
    const text = await response.text();
    return text.trim().toLowerCase() === 'true';
  } catch {
    return false;
  }
}

function extractGatewayUserInfo(payload: unknown): FeishuGatewayUserInfo | null {
  const direct = toGatewayUserInfo(payload);
  if (direct) {
    return direct;
  }
  if (!isObjectRecord(payload) || !('data' in payload)) {
    return null;
  }
  return toGatewayUserInfo(payload.data);
}

function toGatewayUserInfo(payload: unknown): FeishuGatewayUserInfo | null {
  if (!isObjectRecord(payload)) {
    return null;
  }

  const id = toFeishuField(payload.id);
  const name = toFeishuField(payload.name);
  const userCode = toFeishuField(payload.userCode);
  const userNo = toFeishuField(payload.userNo);
  const gender = toFeishuField(payload.gender);
  const emaila = toFeishuField(payload.emaila);
  const email = toFeishuField(payload.email);
  const telephone = toFeishuField(payload.telephone);
  const enabled = toFeishuField(payload.enabled);
  const info: FeishuGatewayUserInfo = {
    ...(id !== undefined ? { id } : {}),
    ...(name !== undefined ? { name } : {}),
    ...(userCode !== undefined ? { userCode } : {}),
    ...(userNo !== undefined ? { userNo } : {}),
    ...(gender !== undefined ? { gender } : {}),
    ...(emaila !== undefined ? { emaila } : {}),
    ...(email !== undefined ? { email } : {}),
    ...(telephone !== undefined ? { telephone } : {}),
    ...(enabled !== undefined ? { enabled } : {}),
  };

  return hasGatewayUserIdentity(info) ? info : null;
}

function hasGatewayUserIdentity(info: FeishuGatewayUserInfo): boolean {
  return Boolean(
    normalizeUserCode(stringValue(info.userCode)) ||
      normalizeUserNo(stringValue(info.userNo)) ||
      stringValue(info.id),
  );
}

export function normalizeGatewayUserInfo(info: FeishuGatewayUserInfo): NormalizedFeishuUser | null {
  const feishuId = stringValue(info.id);
  const userCode = normalizeUserCode(stringValue(info.userCode));
  const name = stringValue(info.name);
  const userNo = normalizeUserNo(stringValue(info.userNo));
  const username = buildUsername({ userCode, userNo, feishuId });
  const email =
    normalizeEmail(stringValue(info.emaila)) ??
    normalizeEmail(stringValue(info.email)) ??
    buildFallbackEmail(username);
  const gender = normalizeGender(stringValue(info.gender));
  const telephone = stringValue(info.telephone);

  if ((!userCode && !userNo && !feishuId) || !username || !email) {
    return null;
  }

  return {
    username,
    email,
    enabled: normalizeEnabled(info.enabled),
    ...(feishuId ? { feishuId } : {}),
    ...(name ? { name } : {}),
    ...(userCode ? { userCode } : {}),
    ...(userNo ? { userNo } : {}),
    ...(gender ? { gender } : {}),
    ...(telephone ? { telephone } : {}),
  };
}

export async function findOrCreateFeishuUser(
  deps: FeishuUserDeps,
  gatewayInfo: FeishuGatewayUserInfo,
): Promise<IUser | null> {
  const userInfo = normalizeGatewayUserInfo(gatewayInfo);
  if (!userInfo) {
    deps.logger?.warn('[Feishu SSO] Gateway user info cannot be normalized');
    return null;
  }

  const existing = await findMatchingFeishuUser(deps, userInfo);
  if (existing) {
    return updateFeishuUser(deps, existing, userInfo);
  }

  return createFeishuUser(deps, userInfo);
}

export function createFeishuSsoEntryController(deps: Pick<FeishuSsoControllerDeps, 'logger'>) {
  return (req: Request, res: ExpressResponse): void => {
    const config = getFeishuSsoConfig();
    if (!isFeishuSsoLoginEnabled(config)) {
      res.status(404).json({ message: 'Feishu SSO login is not enabled' });
      return;
    }

    const state = randomBytes(24).toString('hex');
    res.cookie(FEISHU_STATE_COOKIE, state, {
      httpOnly: true,
      secure: shouldUseSecureCookie(),
      sameSite: 'lax',
      maxAge: 10 * 60 * 1000,
    });

    const redirect = readQueryString(req.query.redirect) ?? readQueryString(req.query.redirect_to);
    const safeRedirect = normalizeRedirectTarget(redirect);
    if (safeRedirect) {
      res.cookie(FEISHU_REDIRECT_COOKIE, safeRedirect, {
        httpOnly: true,
        secure: shouldUseSecureCookie(),
        sameSite: 'lax',
        maxAge: 10 * 60 * 1000,
      });
    }

    const location = buildFeishuGatewayLoginUrl({ config, redirect: safeRedirect, state });
    deps.logger?.info('[Feishu SSO] Redirecting to gateway login', {
      has_redirect: Boolean(safeRedirect),
    });
    res.redirect(302, location);
  };
}

export function createFeishuSsoCallbackController(deps: FeishuSsoControllerDeps) {
  return async (req: Request, res: ExpressResponse, next: NextFunction): Promise<void> => {
    try {
      logFeishuCallbackRequest(deps, req);
      const config = getFeishuSsoConfig();
      if (!isFeishuSsoCallbackEnabled(config)) {
        res.status(404).json({ message: 'Feishu SSO callback is not enabled' });
        return;
      }

      if (!validateCallbackState(req, res, config)) {
        return;
      }
      const storedRedirect = getStoredRedirect(req, res);

      const { bpmToken, ssoToken, gitpToken, legacyCode } = readFeishuCallbackTokens(req);
      const token = bpmToken ?? ssoToken ?? gitpToken ?? legacyCode;
      if (!token) {
        res.status(400).json({
          message: 'Missing authentication parameter: bpmToken, ssoToken, gitpToken, or code',
        });
        return;
      }

      deps.logger?.info('[Feishu SSO] Callback received', {
        mode: getFeishuCallbackMode({ bpmToken, ssoToken, gitpToken }),
        username_hint: readRequestString(req, 'userName') ?? readRequestString(req, 'username'),
        redirect_present: Boolean(
          readRequestString(req, 'redirect') ?? readRequestString(req, 'redirect_to'),
        ),
        user_agent: req.headers['user-agent'],
      });

      const gatewayInfo = await getGatewayUserInfo(token, config);
      if (!gatewayInfo) {
        deps.logger?.warn('[Feishu SSO] Gateway user lookup failed');
        res.status(401).json({ message: 'Feishu SSO authentication failed' });
        return;
      }

      const normalized = normalizeGatewayUserInfo(gatewayInfo);
      if (!normalized) {
        deps.logger?.warn('[Feishu SSO] Gateway user info missing unique identity', {
          has_user_code: Boolean(stringValue(gatewayInfo.userCode)),
          has_user_no: Boolean(stringValue(gatewayInfo.userNo)),
          has_id: Boolean(stringValue(gatewayInfo.id)),
        });
        res.status(401).json({ message: 'Feishu SSO authentication failed' });
        return;
      }
      if (!normalized.enabled) {
        res.status(403).json({ message: 'Feishu SSO account is disabled' });
        return;
      }

      const user = await findOrCreateFeishuUser(deps, gatewayInfo);
      if (!user) {
        res.status(500).json({ message: 'Feishu SSO user provisioning failed' });
        return;
      }

      assignRequestUser(req, user);
      if (deps.checkBan) {
        let banError: Error | undefined;
        const nextForBan: NextFunction = (err?: unknown) => {
          if (err instanceof Error) {
            banError = err;
            return;
          }
          if (err) {
            banError = new Error(String(err));
          }
        };
        await deps.checkBan(req, res, nextForBan);
        if (banError) {
          throw banError;
        }
        if (res.headersSent || isRequestBanned(req)) {
          return;
        }
      }

      await deps.setAuthTokens(user._id.toString(), res, null, req);
      deps.logger?.info('[Feishu SSO] Login succeeded', {
        user_id: user._id.toString(),
        email: user.email,
        username: user.username,
      });

      const redirect =
        normalizeRedirectTarget(
          readRequestString(req, 'redirect') ?? readRequestString(req, 'redirect_to'),
        ) ??
        storedRedirect ??
        config.successRedirect;
      res.redirect(303, redirect);
    } catch (error) {
      deps.logger?.error('[Feishu SSO] Callback failed', {
        message: error instanceof Error ? error.message : 'Unknown error',
      });
      next(error);
    }
  };
}

function logFeishuCallbackRequest(deps: Pick<FeishuSsoControllerDeps, 'logger'>, req: Request) {
  const requestPayload = req as Request & {
    body?: unknown;
    cookies?: unknown;
    originalUrl?: string;
  };
  deps.logger?.info('[Feishu SSO] Callback request payload (RAW)', {
    method: req.method,
    path: req.path,
    originalUrl: requestPayload.originalUrl,
    ip: req.ip,
    params: req.params,
    query: req.query,
    body: requestPayload.body ?? null,
    cookies: requestPayload.cookies ?? null,
    headers: req.headers,
  });
}

function getFeishuCallbackMode({
  bpmToken,
  ssoToken,
  gitpToken,
}: {
  bpmToken?: string;
  ssoToken?: string;
  gitpToken?: string;
}): string {
  if (bpmToken) {
    return 'bpm_token';
  }
  if (ssoToken) {
    return 'sso_token';
  }
  if (gitpToken) {
    return 'gitp_token';
  }
  return 'legacy_code';
}

function readFeishuCallbackTokens(req: Request): FeishuCallbackTokens {
  return {
    bpmToken: readRequestString(req, 'bpmToken'),
    ssoToken: readRequestString(req, 'ssoToken'),
    gitpToken: readRequestString(req, 'gitpToken'),
    legacyCode: readRequestString(req, 'code'),
  };
}

function readRequestString(req: Request, key: string): string | undefined {
  const queryValue = readQueryString(req.query[key]);
  if (queryValue) {
    return queryValue;
  }
  const body = (req as Request & { body?: unknown }).body;
  if (!isObjectRecord(body)) {
    return undefined;
  }
  return readQueryString(body[key]);
}

async function fetchGateway(
  config: FeishuSsoConfig,
  path: string,
  token: string,
  fetchFn: typeof fetch,
): Promise<globalThis.Response> {
  if (!config.gatewayBaseUrl) {
    throw new Error('FEISHU_SSO_GATEWAY_BASE_URL is required');
  }
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), config.timeoutMs);
  try {
    return await fetchFn(buildGatewayUrl(config.gatewayBaseUrl, path), {
      method: 'GET',
      headers: {
        Authorization: buildAuthorizationHeader(config.authHeaderPrefix, token),
        Accept: 'application/json,text/plain',
      },
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeout);
  }
}

function buildGatewayUrl(baseUrl: string, path: string): string {
  const url = new URL(baseUrl);
  const basePath = url.pathname.replace(/\/+$/, '');
  url.pathname = `${basePath}${path.startsWith('/') ? path : `/${path}`}`;
  return url.toString();
}

function buildAuthorizationHeader(prefix: string, token: string): string {
  const safePrefix = prefix.trim();
  return safePrefix ? `${safePrefix} ${token}` : token;
}

async function findMatchingFeishuUser(
  deps: FeishuUserDeps,
  userInfo: NormalizedFeishuUser,
): Promise<IUser | null> {
  const filters: FilterQuery<IUser>[] = [];
  if (userInfo.userCode) {
    filters.push({ userCode: userInfo.userCode }, { username: userInfo.userCode });
  } else {
    filters.push({ username: userInfo.username });
  }
  if (userInfo.userNo) {
    filters.push({ userNo: userInfo.userNo });
  }
  if (userInfo.feishuId) {
    filters.push(
      { feishuId: userInfo.feishuId },
      { idOnTheSource: userInfo.feishuId, provider: FEISHU_PROVIDER },
    );
  }
  filters.push({ email: userInfo.email });

  for (const filter of filters) {
    const user = await deps.findUser(filter);
    if (user) {
      return user;
    }
  }
  return null;
}

async function updateFeishuUser(
  deps: FeishuUserDeps,
  existing: IUser,
  userInfo: NormalizedFeishuUser,
): Promise<IUser | null> {
  const update = await buildFeishuUserUpdate(deps, existing, userInfo);
  const updated = await deps.updateUser(existing._id.toString(), update);
  return updated ?? deps.getUserById(existing._id.toString());
}

async function createFeishuUser(
  deps: FeishuUserDeps,
  userInfo: NormalizedFeishuUser,
): Promise<IUser | null> {
  const appConfig = await deps.getAppConfig({ baseOnly: true });
  const balanceConfig = (getBalanceConfig(appConfig) ?? undefined) as BalanceConfig | undefined;
  const data: CreateUserRequest = {
    ...buildFeishuUserBase(userInfo),
    email: userInfo.email,
    username: userInfo.username,
    provider: FEISHU_PROVIDER,
    emailVerified: true,
    role: SystemRoles.USER,
    avatar: null,
  };

  try {
    const created = await deps.createUser(data, balanceConfig, true, true);
    if (created instanceof Types.ObjectId) {
      return deps.getUserById(created.toString());
    }
    if ('_id' in created && created._id) {
      return deps.getUserById(created._id.toString());
    }
    return null;
  } catch (error) {
    if (!isDuplicateKeyError(error)) {
      throw error;
    }
    deps.logger?.warn('[Feishu SSO] Duplicate user detected during create; retrying lookup', {
      user_code: userInfo.userCode,
      user_no: userInfo.userNo,
      username: userInfo.username,
      email: userInfo.email,
      feishu_id: userInfo.feishuId,
    });
    return findMatchingFeishuUser(deps, userInfo);
  }
}

async function buildFeishuUserUpdate(
  deps: FeishuUserDeps,
  existing: IUser,
  userInfo: NormalizedFeishuUser,
): Promise<Partial<IUser>> {
  const update = buildFeishuUserBase(userInfo);
  const allowedEmail = await resolveSafeEmailUpdate(deps, existing, userInfo.email);
  if (allowedEmail) {
    update.email = allowedEmail;
  } else {
    delete update.email;
  }

  if (!existing.role) {
    update.role = SystemRoles.USER;
  }

  return update;
}

function buildFeishuUserBase(userInfo: NormalizedFeishuUser): Partial<IUser> {
  return {
    provider: FEISHU_PROVIDER,
    username: userInfo.username,
    email: userInfo.email,
    emailVerified: true,
    feishuEnabled: userInfo.enabled,
    ...(userInfo.name ? { name: userInfo.name } : {}),
    ...(userInfo.feishuId ? { feishuId: userInfo.feishuId, idOnTheSource: userInfo.feishuId } : {}),
    ...(userInfo.userCode ? { userCode: userInfo.userCode } : {}),
    ...(userInfo.userNo ? { userNo: userInfo.userNo } : {}),
    ...(userInfo.gender ? { gender: userInfo.gender } : {}),
    ...(userInfo.telephone ? { telephone: userInfo.telephone } : {}),
  };
}

async function resolveSafeEmailUpdate(
  deps: FeishuUserDeps,
  existing: IUser,
  nextEmail: string,
): Promise<string | undefined> {
  if (existing.email?.toLowerCase() === nextEmail.toLowerCase()) {
    return nextEmail;
  }

  const owner = await deps.findUser({ email: nextEmail }, '_id email');
  if (!owner || owner._id.toString() === existing._id.toString()) {
    return nextEmail;
  }

  deps.logger?.warn('[Feishu SSO] Email update skipped because it belongs to another user', {
    user_id: existing._id.toString(),
    email: nextEmail,
  });
  return undefined;
}

function normalizeEnabled(value: FeishuField): boolean {
  if (value == null) {
    return true;
  }
  if (typeof value === 'boolean') {
    return value;
  }
  if (typeof value === 'number') {
    return value !== 0;
  }
  const normalized = value.trim().toLowerCase();
  return normalized !== '0' && normalized !== 'false' && normalized !== 'disabled';
}

function normalizeGender(value?: string): '1' | '2' | undefined {
  return value === '1' || value === '2' ? value : undefined;
}

function normalizeUserCode(value?: string): string | undefined {
  return trimToUndefined(value)?.toLowerCase();
}

function normalizeUserNo(value?: string): string | undefined {
  if (!value || value === '0') {
    return undefined;
  }
  return value;
}

function normalizeEmail(value?: string): string | undefined {
  const email = trimToUndefined(value)?.toLowerCase();
  if (!email || !/\S+@\S+\.\S+/.test(email)) {
    return undefined;
  }
  return email;
}

function buildUsername({
  userCode,
  userNo,
  feishuId,
}: {
  userCode?: string;
  userNo?: string;
  feishuId?: string;
}): string {
  const source = userCode ?? (userNo ? `sso_${userNo}` : undefined) ?? '';
  const username = trimToUndefined(source);
  if (username) {
    return username.toLowerCase();
  }
  return feishuId ? `sso_${feishuId}`.toLowerCase() : '';
}

function buildFallbackEmail(username: string): string {
  const localPart = username.replace(/[^a-z0-9._-]/gi, '_').replace(/^_+|_+$/g, '');
  return `${localPart || 'sso_user'}@goeroptics.com`.toLowerCase();
}

function stringValue(value: FeishuField): string | undefined {
  if (value == null || typeof value === 'boolean') {
    return undefined;
  }
  return trimToUndefined(String(value));
}

function toFeishuField(value: unknown): FeishuField {
  if (
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean' ||
    value == null
  ) {
    return value;
  }
  return undefined;
}

function isObjectRecord(value: unknown): value is { [key: string]: unknown } {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function trimToUndefined(value?: string | null): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function readQueryString(value: unknown): string | undefined {
  const first = Array.isArray(value) ? value[0] : value;
  return typeof first === 'string' ? trimToUndefined(first) : undefined;
}

function validateCallbackState(
  req: Request,
  res: ExpressResponse,
  config: FeishuSsoConfig,
): boolean {
  const returnedState = readQueryString(req.query.state);
  const cookieState = getRequestCookies(req)[FEISHU_STATE_COOKIE];
  if (cookieState) {
    res.clearCookie(FEISHU_STATE_COOKIE);
  }

  if (config.requireState && (!returnedState || !cookieState || returnedState !== cookieState)) {
    res.status(400).json({ message: 'Invalid Feishu SSO state' });
    return false;
  }

  if (returnedState && cookieState && returnedState !== cookieState) {
    res.status(400).json({ message: 'Invalid Feishu SSO state' });
    return false;
  }

  return true;
}

function getStoredRedirect(req: Request, res: ExpressResponse): string | null {
  const redirect = getRequestCookies(req)[FEISHU_REDIRECT_COOKIE];
  if (redirect) {
    res.clearCookie(FEISHU_REDIRECT_COOKIE);
  }
  return normalizeRedirectTarget(redirect);
}

function getRequestCookies(req: Request): Record<string, string | undefined> {
  const cookies = (req as Request & { cookies?: Record<string, string | undefined> }).cookies;
  return cookies ?? {};
}

function assignRequestUser(req: Request, user: IUser): void {
  (req as Request & { user?: IUser }).user = user;
}

function isRequestBanned(req: Request): boolean {
  return Boolean((req as Request & { banned?: boolean }).banned);
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: number }).code === 11000
  );
}
