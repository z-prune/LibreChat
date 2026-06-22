import { Types } from 'mongoose';
import type { AppConfig, IUser } from '@librechat/data-schemas';
import {
  FEISHU_DEFAULT_LOGIN_PATH,
  FEISHU_DEFAULT_SUCCESS_REDIRECT,
  FEISHU_REDIRECT_COOKIE,
  buildFeishuGatewayLoginUrl,
  createFeishuSsoCallbackController,
  createFeishuSsoEntryController,
  findOrCreateFeishuUser,
  getGatewayUserInfo,
  getFeishuSsoConfig,
  isFeishuSsoLoginEnabled,
  normalizeGatewayUserInfo,
  normalizeRedirectTarget,
  validateGatewayToken,
} from './feishu';

type ExpressRequest = import('express').Request;
type ExpressResponse = import('express').Response;
type ExpressNext = import('express').NextFunction;

const baseConfig = {
  enabled: true,
  gatewayBaseUrl: 'https://gateway.example.com/base',
  loginUrl: 'https://gateway.example.com/sso/login',
  successRedirect: '/',
  authHeaderPrefix: 'Goertek',
  buttonLabel: 'Feishu SSO',
  autoRedirect: false,
  requireState: false,
  timeoutMs: 1000,
};

function user(overrides: Partial<IUser> = {}): IUser {
  return {
    _id: new Types.ObjectId(),
    id: overrides._id?.toString() ?? new Types.ObjectId().toString(),
    email: 'old@example.com',
    username: 'old',
    provider: 'local',
    emailVerified: false,
    ...overrides,
  } as IUser;
}

const originalFetch = global.fetch;

afterEach(() => {
  global.fetch = originalFetch;
  delete process.env.FEISHU_SSO_ENABLED;
  delete process.env.FEISHU_SSO_GATEWAY_BASE_URL;
  delete process.env.FEISHU_SSO_LOGIN_URL;
  delete process.env.FEISHU_SSO_SUCCESS_REDIRECT;
});

describe('Feishu SSO helpers', () => {
  it('normalizes gateway user info with emaila and enabled fields', () => {
    const result = normalizeGatewayUserInfo({
      id: 'plat-1',
      name: 'Alice Zhang',
      userCode: 'AZHANG',
      userNo: '0088',
      gender: '2',
      emaila: 'Alice.Zhang@GoerOptics.com',
      telephone: '13800000000',
      enabled: 1,
    });

    expect(result).toEqual({
      feishuId: 'plat-1',
      name: 'Alice Zhang',
      userCode: 'azhang',
      username: 'azhang',
      userNo: '0088',
      gender: '2',
      email: 'alice.zhang@goeroptics.com',
      telephone: '13800000000',
      enabled: true,
    });
  });

  it('rejects unsafe redirects and accepts relative business paths', () => {
    expect(normalizeRedirectTarget('https://evil.example.com')).toBeNull();
    expect(normalizeRedirectTarget('//evil.example.com')).toBeNull();
    expect(normalizeRedirectTarget('/login?redirect_to=/c/new')).toBeNull();
    expect(normalizeRedirectTarget('/auth/feishu')).toBeNull();
    expect(normalizeRedirectTarget('/c/new?skillId=abc')).toBe('/c/new?skillId=abc');
  });

  it('builds gateway login URL with callback, appId, redirect, and state', () => {
    const url = new URL(
      buildFeishuGatewayLoginUrl({
        config: {
          ...baseConfig,
          appId: 'agentweb',
          callbackUrl: 'https://app.example.com/auth/feishu/callback',
        },
        redirect: '/c/new',
        state: 'state-1',
      }),
    );

    expect(url.origin + url.pathname).toBe('https://gateway.example.com/sso/login');
    expect(url.searchParams.get('redirect_uri')).toBe(
      'https://app.example.com/auth/feishu/callback',
    );
    expect(url.searchParams.get('appId')).toBe('agentweb');
    expect(url.searchParams.get('redirect')).toBe('/c/new');
    expect(url.searchParams.get('state')).toBe('state-1');
  });

  it('derives the default gateway login URL from the gateway base URL', () => {
    const config = getFeishuSsoConfig({
      FEISHU_SSO_ENABLED: 'true',
      FEISHU_SSO_GATEWAY_BASE_URL: 'https://gateway.example.com',
      FEISHU_SSO_SUCCESS_REDIRECT: 'https://evil.example.com',
    });

    expect(config.successRedirect).toBe(FEISHU_DEFAULT_SUCCESS_REDIRECT);
    expect(config.loginUrl).toBe(`https://gateway.example.com${FEISHU_DEFAULT_LOGIN_PATH}`);
    expect(isFeishuSsoLoginEnabled(config)).toBe(true);
  });

  it('replaces an accidental gateway root login URL with the SSO token path', () => {
    const config = getFeishuSsoConfig({
      FEISHU_SSO_ENABLED: 'true',
      FEISHU_SSO_GATEWAY_BASE_URL: 'http://gateway.gitp.goeroptics.com',
      FEISHU_SSO_LOGIN_URL: 'http://gateway.gitp.goeroptics.com/',
      FEISHU_SSO_APP_ID: 'cli_aaa6417370f85ccd',
    });
    const url = new URL(buildFeishuGatewayLoginUrl({ config, state: 'state-1' }));

    expect(url.origin + url.pathname).toBe(
      `http://gateway.gitp.goeroptics.com${FEISHU_DEFAULT_LOGIN_PATH}`,
    );
    expect(url.searchParams.get('redirect_uri')).toBe(
      'http://localhost:3080/auth/feishu/callback',
    );
    expect(url.searchParams.get('appId')).toBe('cli_aaa6417370f85ccd');
    expect(url.searchParams.get('state')).toBe('state-1');
  });

  it('fetches gateway user info with the configured Authorization prefix', async () => {
    const fetchFn = jest.fn().mockResolvedValue(
      new Response(JSON.stringify({ userCode: 'u1', emaila: 'u1@example.com' }), {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }),
    );

    const result = await getGatewayUserInfo('token-1', baseConfig, fetchFn);

    expect(result).toEqual({ userCode: 'u1', emaila: 'u1@example.com' });
    expect(fetchFn).toHaveBeenCalledWith(
      'https://gateway.example.com/base/system/userApi/getLoginUser',
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Goertek token-1' }),
      }),
    );
  });

  it('unwraps gateway user info from a response data envelope', async () => {
    const fetchFn = jest.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          code: 200,
          data: { userCode: 'U1', userNo: '1125586', emaila: 'u1@example.com' },
        }),
        {
          status: 200,
          headers: { 'content-type': 'application/json' },
        },
      ),
    );

    const result = await getGatewayUserInfo('token-1', baseConfig, fetchFn);

    expect(result).toEqual({ userCode: 'U1', userNo: '1125586', emaila: 'u1@example.com' });
  });

  it('returns null when gateway user lookup fails', async () => {
    const failedResponse = new Response('bad gateway', { status: 502 });
    await expect(
      getGatewayUserInfo('token-1', baseConfig, jest.fn().mockResolvedValue(failedResponse)),
    ).resolves.toBeNull();
    await expect(
      getGatewayUserInfo('token-1', baseConfig, jest.fn().mockRejectedValue(new Error('timeout'))),
    ).resolves.toBeNull();
  });

  it('validates gateway token using the checkLogin response text', async () => {
    const fetchFn = jest.fn().mockResolvedValue(new Response(' true ', { status: 200 }));

    await expect(validateGatewayToken('token-1', baseConfig, fetchFn)).resolves.toBe(true);
    expect(fetchFn).toHaveBeenCalledWith(
      'https://gateway.example.com/base/system/userApi/checkLogin',
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Goertek token-1' }),
      }),
    );
  });
});

describe('findOrCreateFeishuUser', () => {
  it('updates an existing user found by userCode', async () => {
    const existing = user({ _id: new Types.ObjectId(), username: 'azhang' });
    const updated = { ...existing, provider: 'feishu', emailVerified: true } as IUser;
    const deps = {
      findUser: jest.fn().mockResolvedValueOnce(existing).mockResolvedValueOnce(null),
      createUser: jest.fn(),
      updateUser: jest.fn().mockResolvedValue(updated),
      getUserById: jest.fn(),
      getAppConfig: jest.fn().mockResolvedValue({} as AppConfig),
    };

    const result = await findOrCreateFeishuUser(deps, {
      id: 'plat-1',
      name: 'Alice Zhang',
      userCode: 'azhang',
      emaila: 'alice@example.com',
      enabled: 1,
    });

    expect(result).toBe(updated);
    expect(deps.updateUser).toHaveBeenCalledWith(
      existing._id.toString(),
      expect.objectContaining({
        provider: 'feishu',
        feishuId: 'plat-1',
        idOnTheSource: 'plat-1',
        userCode: 'azhang',
        username: 'azhang',
        email: 'alice@example.com',
        emailVerified: true,
      }),
    );
    expect(deps.createUser).not.toHaveBeenCalled();
  });

  it('updates an existing user found by userNo when userCode or email changed', async () => {
    const existing = user({
      _id: new Types.ObjectId(),
      username: 'old-code',
      userCode: 'old-code',
      userNo: '1125586',
      email: 'old@example.com',
    });
    const updated = { ...existing, username: 'new-code', email: 'new@example.com' } as IUser;
    const deps = {
      findUser: jest
        .fn()
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(existing)
        .mockResolvedValueOnce(null),
      createUser: jest.fn(),
      updateUser: jest.fn().mockResolvedValue(updated),
      getUserById: jest.fn(),
      getAppConfig: jest.fn().mockResolvedValue({} as AppConfig),
    };

    const result = await findOrCreateFeishuUser(deps, {
      id: 'plat-1',
      name: 'Alice Zhang',
      userCode: 'NEW-CODE',
      userNo: '1125586',
      emaila: 'new@example.com',
      enabled: 1,
    });

    expect(result).toBe(updated);
    expect(deps.updateUser).toHaveBeenCalledWith(
      existing._id.toString(),
      expect.objectContaining({
        userCode: 'new-code',
        userNo: '1125586',
        username: 'new-code',
        email: 'new@example.com',
      }),
    );
    expect(deps.createUser).not.toHaveBeenCalled();
  });

  it('creates a default USER account when no local user matches', async () => {
    const createdId = new Types.ObjectId();
    const created = user({ _id: createdId, username: 'azhang', provider: 'feishu' });
    const deps = {
      findUser: jest.fn().mockResolvedValue(null),
      createUser: jest.fn().mockResolvedValue({ _id: createdId }),
      updateUser: jest.fn(),
      getUserById: jest.fn().mockResolvedValue(created),
      getAppConfig: jest.fn().mockResolvedValue({} as AppConfig),
    };

    const result = await findOrCreateFeishuUser(deps, {
      id: 'plat-1',
      name: 'Alice Zhang',
      userCode: 'azhang',
      userNo: '1125586',
      emaila: 'alice@example.com',
      enabled: 1,
    });

    expect(result).toBe(created);
    expect(deps.createUser).toHaveBeenCalledWith(
      expect.objectContaining({
        provider: 'feishu',
        role: 'USER',
        emailVerified: true,
        userCode: 'azhang',
        userNo: '1125586',
      }),
      expect.objectContaining({ enabled: false }),
      true,
      true,
    );
  });
});

describe('Feishu SSO callback controller', () => {
  it('returns 400 when callback has no supported gateway token', async () => {
    process.env.FEISHU_SSO_ENABLED = 'true';
    process.env.FEISHU_SSO_GATEWAY_BASE_URL = 'https://gateway.example.com/base';
    const fetchFn = jest.fn();
    global.fetch = fetchFn as unknown as typeof fetch;

    const deps = {
      findUser: jest.fn(),
      createUser: jest.fn(),
      updateUser: jest.fn(),
      getUserById: jest.fn(),
      getAppConfig: jest.fn().mockResolvedValue({} as AppConfig),
      setAuthTokens: jest.fn(),
    };
    const req = {
      query: {},
      headers: {},
      cookies: {},
    } as unknown as ExpressRequest;
    const res = createResponse();

    await createFeishuSsoCallbackController(deps)(
      req,
      res as unknown as ExpressResponse,
      jest.fn() as ExpressNext,
    );

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      message: 'Missing authentication parameter: bpmToken, ssoToken, gitpToken, or code',
    });
    expect(fetchFn).not.toHaveBeenCalled();
    expect(deps.setAuthTokens).not.toHaveBeenCalled();
  });

  it('accepts ssoToken callbacks from the SSO gateway', async () => {
    process.env.FEISHU_SSO_ENABLED = 'true';
    process.env.FEISHU_SSO_GATEWAY_BASE_URL = 'https://gateway.example.com/base';

    const createdId = new Types.ObjectId();
    const created = user({ _id: createdId, username: 'azhang', provider: 'feishu' });
    const fetchFn = jest.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          id: 'plat-1',
          name: 'Alice Zhang',
          userCode: 'azhang',
          emaila: 'alice@example.com',
          enabled: 1,
        }),
        { status: 200 },
      ),
    );
    global.fetch = fetchFn as unknown as typeof fetch;

    const logger = {
      info: jest.fn(),
      warn: jest.fn(),
      error: jest.fn(),
    };
    const deps = {
      findUser: jest.fn().mockResolvedValue(null),
      createUser: jest.fn().mockResolvedValue({ _id: createdId }),
      updateUser: jest.fn(),
      getUserById: jest.fn().mockResolvedValue(created),
      getAppConfig: jest.fn().mockResolvedValue({} as AppConfig),
      setAuthTokens: jest.fn().mockResolvedValue('jwt'),
      logger,
    };
    const req = {
      method: 'GET',
      path: '/auth/feishu/callback',
      params: { tenant: 'goer' },
      query: { ssoToken: 'sso-token-1' },
      body: { gitpToken: 'body-token-1', nested: { message: 'ok' } },
      headers: {},
      cookies: {},
    } as unknown as ExpressRequest;
    const res = createResponse();

    await createFeishuSsoCallbackController(deps)(
      req,
      res as unknown as ExpressResponse,
      jest.fn() as ExpressNext,
    );

    expect(fetchFn).toHaveBeenCalledWith(
      'https://gateway.example.com/base/system/userApi/getLoginUser',
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Goertek sso-token-1' }),
      }),
    );
    expect(logger.info).toHaveBeenCalledWith(
      '[Feishu SSO] Callback request payload (RAW)',
      expect.objectContaining({
        method: 'GET',
        path: '/auth/feishu/callback',
        params: { tenant: 'goer' },
        query: { ssoToken: 'sso-token-1' },
        body: { gitpToken: 'body-token-1', nested: { message: 'ok' } },
      }),
    );
    expect(res.redirect).toHaveBeenCalledWith(303, FEISHU_DEFAULT_SUCCESS_REDIRECT);
  });

  it('accepts gitpToken and redirect from POST callback body', async () => {
    process.env.FEISHU_SSO_ENABLED = 'true';
    process.env.FEISHU_SSO_GATEWAY_BASE_URL = 'https://gateway.example.com/base';

    const createdId = new Types.ObjectId();
    const created = user({ _id: createdId, username: 'azhang', provider: 'feishu' });
    const fetchFn = jest.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          data: {
            id: 'plat-1',
            name: 'Alice Zhang',
            userCode: 'azhang',
            userNo: '1125586',
            emaila: 'alice@example.com',
            enabled: 1,
          },
        }),
        { status: 200 },
      ),
    );
    global.fetch = fetchFn as unknown as typeof fetch;

    const deps = {
      findUser: jest.fn().mockResolvedValue(null),
      createUser: jest.fn().mockResolvedValue({ _id: createdId }),
      updateUser: jest.fn(),
      getUserById: jest.fn().mockResolvedValue(created),
      getAppConfig: jest.fn().mockResolvedValue({} as AppConfig),
      setAuthTokens: jest.fn().mockResolvedValue('jwt'),
    };
    const req = {
      method: 'POST',
      path: '/auth/feishu/callback',
      params: {},
      query: {},
      body: { gitpToken: 'body-token-1', redirect: '/c/new?skillId=abc' },
      headers: {},
      cookies: {},
    } as unknown as ExpressRequest;
    const res = createResponse();

    await createFeishuSsoCallbackController(deps)(
      req,
      res as unknown as ExpressResponse,
      jest.fn() as ExpressNext,
    );

    expect(fetchFn).toHaveBeenCalledWith(
      'https://gateway.example.com/base/system/userApi/getLoginUser',
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Goertek body-token-1' }),
      }),
    );
    expect(deps.createUser).toHaveBeenCalledWith(
      expect.objectContaining({
        userCode: 'azhang',
        userNo: '1125586',
      }),
      expect.objectContaining({ enabled: false }),
      true,
      true,
    );
    expect(res.redirect).toHaveBeenCalledWith(303, '/c/new?skillId=abc');
  });

  it('stores safe entry redirects so callback can recover them if the gateway drops redirect', () => {
    process.env.FEISHU_SSO_ENABLED = 'true';
    process.env.FEISHU_SSO_GATEWAY_BASE_URL = 'https://gateway.example.com/base';
    process.env.FEISHU_SSO_LOGIN_URL = 'https://gateway.example.com/sso/login';

    const req = { query: { redirect: '/c/new?skillId=abc' } } as unknown as ExpressRequest;
    const res = createResponse();

    createFeishuSsoEntryController({})(req, res as unknown as ExpressResponse);

    expect(res.cookie).toHaveBeenCalledWith(
      FEISHU_REDIRECT_COOKIE,
      '/c/new?skillId=abc',
      expect.objectContaining({ httpOnly: true, sameSite: 'lax' }),
    );
    expect(res.redirect).toHaveBeenCalledWith(
      302,
      expect.stringContaining('redirect=%2Fc%2Fnew%3FskillId%3Dabc'),
    );
  });

  it('provisions a gateway user, sets auth tokens, and redirects to a safe target', async () => {
    process.env.FEISHU_SSO_ENABLED = 'true';
    process.env.FEISHU_SSO_GATEWAY_BASE_URL = 'https://gateway.example.com/base';
    process.env.FEISHU_SSO_SUCCESS_REDIRECT = '/home';

    const createdId = new Types.ObjectId();
    const created = user({ _id: createdId, username: 'azhang', provider: 'feishu' });
    const fetchFn = jest.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          id: 'plat-1',
          name: 'Alice Zhang',
          userCode: 'azhang',
          emaila: 'alice@example.com',
          enabled: 1,
        }),
        { status: 200 },
      ),
    );
    global.fetch = fetchFn as unknown as typeof fetch;

    const deps = {
      findUser: jest.fn().mockResolvedValue(null),
      createUser: jest.fn().mockResolvedValue({ _id: createdId }),
      updateUser: jest.fn(),
      getUserById: jest.fn().mockResolvedValue(created),
      getAppConfig: jest.fn().mockResolvedValue({} as AppConfig),
      setAuthTokens: jest.fn().mockResolvedValue('jwt'),
    };
    const req = {
      query: { bpmToken: 'token-1', redirect: '/c/new?skillId=abc' },
      headers: { 'user-agent': 'jest' },
      cookies: {},
    } as unknown as ExpressRequest;
    const res = createResponse();
    const next = jest.fn() as ExpressNext;

    await createFeishuSsoCallbackController(deps)(req, res as unknown as ExpressResponse, next);

    expect(next).not.toHaveBeenCalled();
    expect(fetchFn).toHaveBeenCalledWith(
      'https://gateway.example.com/base/system/userApi/getLoginUser',
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Goertek token-1' }),
      }),
    );
    expect(deps.setAuthTokens).toHaveBeenCalledWith(createdId.toString(), res, null, req);
    expect(res.redirect).toHaveBeenCalledWith(303, '/c/new?skillId=abc');
  });

  it('falls back to the stored entry redirect when callback has no redirect query', async () => {
    process.env.FEISHU_SSO_ENABLED = 'true';
    process.env.FEISHU_SSO_GATEWAY_BASE_URL = 'https://gateway.example.com/base';

    const createdId = new Types.ObjectId();
    const created = user({ _id: createdId, username: 'azhang', provider: 'feishu' });
    global.fetch = jest.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          id: 'plat-1',
          name: 'Alice Zhang',
          userCode: 'azhang',
          emaila: 'alice@example.com',
          enabled: 1,
        }),
        { status: 200 },
      ),
    ) as unknown as typeof fetch;

    const deps = {
      findUser: jest.fn().mockResolvedValue(null),
      createUser: jest.fn().mockResolvedValue({ _id: createdId }),
      updateUser: jest.fn(),
      getUserById: jest.fn().mockResolvedValue(created),
      getAppConfig: jest.fn().mockResolvedValue({} as AppConfig),
      setAuthTokens: jest.fn().mockResolvedValue('jwt'),
    };
    const req = {
      query: { bpmToken: 'token-1' },
      headers: {},
      cookies: { [FEISHU_REDIRECT_COOKIE]: '/c/new?skillId=abc' },
    } as unknown as ExpressRequest;
    const res = createResponse();

    await createFeishuSsoCallbackController(deps)(
      req,
      res as unknown as ExpressResponse,
      jest.fn() as ExpressNext,
    );

    expect(res.clearCookie).toHaveBeenCalledWith(FEISHU_REDIRECT_COOKIE);
    expect(res.redirect).toHaveBeenCalledWith(303, '/c/new?skillId=abc');
  });

  it('redirects to the default chat page when callback has no redirect target', async () => {
    process.env.FEISHU_SSO_ENABLED = 'true';
    process.env.FEISHU_SSO_GATEWAY_BASE_URL = 'https://gateway.example.com/base';

    const createdId = new Types.ObjectId();
    const created = user({ _id: createdId, username: 'azhang', provider: 'feishu' });
    global.fetch = jest.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          id: 'plat-1',
          name: 'Alice Zhang',
          userCode: 'azhang',
          emaila: 'alice@example.com',
          enabled: 1,
        }),
        { status: 200 },
      ),
    ) as unknown as typeof fetch;

    const deps = {
      findUser: jest.fn().mockResolvedValue(null),
      createUser: jest.fn().mockResolvedValue({ _id: createdId }),
      updateUser: jest.fn(),
      getUserById: jest.fn().mockResolvedValue(created),
      getAppConfig: jest.fn().mockResolvedValue({} as AppConfig),
      setAuthTokens: jest.fn().mockResolvedValue('jwt'),
    };
    const req = {
      query: { bpmToken: 'token-1' },
      headers: {},
      cookies: {},
    } as unknown as ExpressRequest;
    const res = createResponse();

    await createFeishuSsoCallbackController(deps)(
      req,
      res as unknown as ExpressResponse,
      jest.fn() as ExpressNext,
    );

    expect(res.redirect).toHaveBeenCalledWith(303, FEISHU_DEFAULT_SUCCESS_REDIRECT);
  });

  it('ignores unsafe stored redirects and uses the configured success redirect', async () => {
    process.env.FEISHU_SSO_ENABLED = 'true';
    process.env.FEISHU_SSO_GATEWAY_BASE_URL = 'https://gateway.example.com/base';
    process.env.FEISHU_SSO_SUCCESS_REDIRECT = '/home';

    const createdId = new Types.ObjectId();
    const created = user({ _id: createdId, username: 'azhang', provider: 'feishu' });
    global.fetch = jest.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          id: 'plat-1',
          name: 'Alice Zhang',
          userCode: 'azhang',
          emaila: 'alice@example.com',
          enabled: 1,
        }),
        { status: 200 },
      ),
    ) as unknown as typeof fetch;

    const deps = {
      findUser: jest.fn().mockResolvedValue(null),
      createUser: jest.fn().mockResolvedValue({ _id: createdId }),
      updateUser: jest.fn(),
      getUserById: jest.fn().mockResolvedValue(created),
      getAppConfig: jest.fn().mockResolvedValue({} as AppConfig),
      setAuthTokens: jest.fn().mockResolvedValue('jwt'),
    };
    const req = {
      query: { bpmToken: 'token-1' },
      headers: {},
      cookies: { [FEISHU_REDIRECT_COOKIE]: 'https://evil.example.com' },
    } as unknown as ExpressRequest;
    const res = createResponse();

    await createFeishuSsoCallbackController(deps)(
      req,
      res as unknown as ExpressResponse,
      jest.fn() as ExpressNext,
    );

    expect(res.clearCookie).toHaveBeenCalledWith(FEISHU_REDIRECT_COOKIE);
    expect(res.redirect).toHaveBeenCalledWith(303, '/home');
  });

  it('rejects disabled gateway users before provisioning', async () => {
    process.env.FEISHU_SSO_ENABLED = 'true';
    process.env.FEISHU_SSO_GATEWAY_BASE_URL = 'https://gateway.example.com/base';

    global.fetch = jest.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ userCode: 'azhang', emaila: 'alice@example.com', enabled: 0 }),
        {
          status: 200,
        },
      ),
    ) as unknown as typeof fetch;

    const deps = {
      findUser: jest.fn(),
      createUser: jest.fn(),
      updateUser: jest.fn(),
      getUserById: jest.fn(),
      getAppConfig: jest.fn().mockResolvedValue({} as AppConfig),
      setAuthTokens: jest.fn(),
    };
    const req = {
      query: { bpmToken: 'token-1' },
      headers: {},
      cookies: {},
    } as unknown as ExpressRequest;
    const res = createResponse();

    await createFeishuSsoCallbackController(deps)(
      req,
      res as unknown as ExpressResponse,
      jest.fn() as ExpressNext,
    );

    expect(res.status).toHaveBeenCalledWith(403);
    expect(res.json).toHaveBeenCalledWith({ message: 'Feishu SSO account is disabled' });
    expect(deps.createUser).not.toHaveBeenCalled();
    expect(deps.setAuthTokens).not.toHaveBeenCalled();
  });
});

function createResponse() {
  const res = {
    headersSent: false,
    status: jest.fn(),
    json: jest.fn(),
    redirect: jest.fn(),
    cookie: jest.fn(),
    clearCookie: jest.fn(),
  };
  res.status.mockReturnValue(res);
  res.json.mockReturnValue(res);
  res.redirect.mockReturnValue(res);
  res.cookie.mockReturnValue(res);
  res.clearCookie.mockReturnValue(res);
  return res;
}
