import { isSafeRedirect } from '~/utils';

type BuildFeishuSsoHrefOptions = {
  serverDomain: string;
  redirectTo?: string | null;
};

export function buildFeishuSsoHref({
  serverDomain,
  redirectTo,
}: BuildFeishuSsoHrefOptions): string {
  const baseHref = `${serverDomain.replace(/\/+$/, '')}/auth/feishu`;
  if (!redirectTo || !isSafeRedirect(redirectTo)) {
    return baseHref;
  }

  return `${baseHref}?redirect=${encodeURIComponent(redirectTo)}`;
}
