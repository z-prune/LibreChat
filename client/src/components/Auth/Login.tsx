import { useEffect, useState } from 'react';
import { ErrorTypes, registerPage } from 'librechat-data-provider';
import { OpenIDIcon, useToastContext } from '@librechat/client';
import { useOutletContext, useSearchParams, useLocation } from 'react-router-dom';
import type { TLoginLayoutContext } from '~/common';
import { REDIRECT_PARAM, getLoginError, persistRedirectToSession } from '~/utils';
import { ErrorMessage } from '~/components/Auth/ErrorMessage';
import SocialButton from '~/components/Auth/SocialButton';
import { useAuthContext } from '~/hooks/AuthContext';
import { useLocalize } from '~/hooks';
import { buildFeishuSsoHref } from './feishu';
import LoginForm from './LoginForm';

interface LoginLocationState {
  redirect_to?: string;
}

function Login() {
  const localize = useLocalize();
  const { showToast } = useToastContext();
  const { error, setError, login } = useAuthContext();
  const { startupConfig } = useOutletContext<TLoginLayoutContext>();

  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const locationState = location.state as LoginLocationState | null;
  const disableAutoRedirect = searchParams.get('redirect') === 'false';
  const redirectTo = searchParams.get(REDIRECT_PARAM) ?? locationState?.redirect_to ?? null;
  const feishuHref = startupConfig?.serverDomain
    ? buildFeishuSsoHref({ serverDomain: startupConfig.serverDomain, redirectTo })
    : undefined;

  const [isAutoRedirectDisabled, setIsAutoRedirectDisabled] = useState(disableAutoRedirect);

  useEffect(() => {
    const redirect = searchParams.get(REDIRECT_PARAM);
    if (redirect) {
      persistRedirectToSession(redirect);
    } else {
      if (locationState?.redirect_to) {
        persistRedirectToSession(locationState.redirect_to);
      }
    }

    const oauthError = searchParams?.get('error');
    if (oauthError && oauthError === ErrorTypes.AUTH_FAILED) {
      showToast({
        message: localize('com_auth_error_oauth_failed'),
        status: 'error',
      });
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('error');
      setSearchParams(newParams, { replace: true });
    }
  }, [searchParams, setSearchParams, showToast, localize, locationState]);

  useEffect(() => {
    if (disableAutoRedirect) {
      setIsAutoRedirectDisabled(true);
      const newParams = new URLSearchParams(searchParams);
      newParams.delete('redirect');
      setSearchParams(newParams, { replace: true });
    }
  }, [disableAutoRedirect, searchParams, setSearchParams]);

  const shouldOpenIdAutoRedirect = Boolean(
    startupConfig?.openidLoginEnabled &&
      startupConfig?.openidAutoRedirect &&
      startupConfig?.serverDomain &&
      !isAutoRedirectDisabled,
  );
  const shouldFeishuAutoRedirect = Boolean(
    !shouldOpenIdAutoRedirect &&
      startupConfig?.feishuLoginEnabled &&
      startupConfig?.feishuAutoRedirect &&
      startupConfig?.serverDomain &&
      !isAutoRedirectDisabled,
  );
  const shouldAutoRedirect = shouldOpenIdAutoRedirect || shouldFeishuAutoRedirect;

  useEffect(() => {
    if (shouldOpenIdAutoRedirect && startupConfig) {
      console.log('Auto-redirecting to OpenID provider...');
      window.location.href = `${startupConfig.serverDomain}/oauth/openid`;
      return;
    }
    if (shouldFeishuAutoRedirect && feishuHref) {
      console.log('Auto-redirecting to Feishu SSO provider...');
      window.location.href = feishuHref;
    }
  }, [shouldOpenIdAutoRedirect, shouldFeishuAutoRedirect, startupConfig, feishuHref]);

  if (shouldAutoRedirect && startupConfig) {
    const redirectLabel = shouldFeishuAutoRedirect
      ? startupConfig.feishuLabel
      : startupConfig.openidLabel;
    const redirectHref = shouldFeishuAutoRedirect ? feishuHref : undefined;
    return (
      <div className="flex min-h-screen flex-col items-center justify-center p-4">
        <p className="text-lg font-semibold">
          {localize('com_ui_redirecting_to_provider', { 0: redirectLabel })}
        </p>
        <div className="mt-4">
          <SocialButton
            key={shouldFeishuAutoRedirect ? 'feishu' : 'openid'}
            enabled={true}
            serverDomain={startupConfig.serverDomain}
            oauthPath={shouldFeishuAutoRedirect ? undefined : 'openid'}
            href={redirectHref}
            Icon={() =>
              !shouldFeishuAutoRedirect && startupConfig.openidImageUrl ? (
                <img src={startupConfig.openidImageUrl} alt="OpenID Logo" className="h-5 w-5" />
              ) : (
                <OpenIDIcon />
              )
            }
            label={redirectLabel}
            id={shouldFeishuAutoRedirect ? 'feishu' : 'openid'}
          />
        </div>
      </div>
    );
  }

  return (
    <>
      {error != null && <ErrorMessage>{localize(getLoginError(error))}</ErrorMessage>}
      {startupConfig?.emailLoginEnabled === true && (
        <LoginForm
          onSubmit={login}
          startupConfig={startupConfig}
          error={error}
          setError={setError}
        />
      )}
      {startupConfig?.registrationEnabled === true && (
        <p className="my-4 text-center text-sm font-light text-gray-700 dark:text-white">
          {' '}
          {localize('com_auth_no_account')}{' '}
          <a
            href={registerPage()}
            className="inline-flex p-1 text-sm font-medium text-green-600 underline decoration-transparent transition-all duration-200 hover:text-green-700 hover:decoration-green-700 focus:text-green-700 focus:decoration-green-700 dark:text-green-500 dark:hover:text-green-400 dark:hover:decoration-green-400 dark:focus:text-green-400 dark:focus:decoration-green-400"
          >
            {localize('com_auth_sign_up')}
          </a>
        </p>
      )}
    </>
  );
}

export default Login;
