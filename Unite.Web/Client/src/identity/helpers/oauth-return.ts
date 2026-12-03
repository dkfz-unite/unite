import type { LocationQuery } from "vue-router";

export function getOAuthReturn(query: LocationQuery): string | undefined {
  const path = query.oauth_return;
  if (typeof path === 'string' && path.startsWith('/api/identity/oauth/authorize?')) {
    return path;
  }

  return undefined;
}

export default {
  getOAuthReturn
}
