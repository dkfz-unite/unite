import settings from "@/settings";
import tokenHelpers from "@/_shared/helpers/token-helpers";
import ApiClient from "@/_shared/api/api-client";

const client = new ApiClient();
const providersUrl = `${settings.urls.identity}/providers`;
const availabilityUrl = `${settings.urls.identity}/availability`;
const oauthUrl = `${settings.urls.identity}/oauth`;
const accountUrl = `${settings.urls.identity}/account`;
const identityUrl = `${settings.urls.identity}/realm`;
const datasetsUrl = `${settings.urls.composer}/data/datasets`;
const analysesUrl = `${settings.urls.analysis}/analyses`;

function getIdentityProvider() {
  const token = tokenHelpers.get();
  return token.data.authmethod;
}

function getIdentityUrl(provider, action) {
  return `${identityUrl}/${provider}/${action}`;
}

export async function getProviders() {
  var url = providersUrl;

  return await client.get(url);
}

export async function getPasswordResetAvailability() {
  return await client.get(`${availabilityUrl}/password-reset`);
}

export async function getAccount() {
  const url = accountUrl;

  return await client.get(url);
}

export async function createAccount(email, password, passwordRepeat) {
  const url = accountUrl;

  const data = {
    Email: email,
    Password: password,
    PasswordRepeat: passwordRepeat
  };

  return await client.post(url, data);
}

export async function deleteAccount(email) {
  const url = accountUrl;
  await client.delete(datasetsUrl);
  await client.delete(`${analysesUrl}?userId=${email}`);
  await client.delete(url);
  tokenHelpers.remove();
}

export async function changePassword(oldPassword, newPassword, newPasswordRepeat) {
  const url = `${accountUrl}/password`;

  const data = {
    OldPassword: oldPassword,
    NewPassword: newPassword,
    NewPasswordRepeat: newPasswordRepeat
  };

  return await client.put(url, data);
}

export async function requestPasswordReset(email) {
  const url = `${accountUrl}/password-reset`;

  const data = {
    Email: email
  };

  return await client.post(url, data);
}

export async function confirmPasswordReset(token, password, passwordRepeat) {
  const url = `${accountUrl}/password-reset-confirm`;

  const data = {
    Token: token,
    Password: password,
    PasswordRepeat: passwordRepeat
  };

  return await client.post(url, data);
}

// export async function checkAccess(email) {
//   const provider = getIdentityProvider();
//   const accessUrl = getIdentityUrl(provider, "access");
//   const url = `${accessUrl}?email=${email}`;

//   return await client.get(url);
// }

export async function logIn(email, password, provider) {
  const url = getIdentityUrl(provider, "login");

  const data = {
    Email: email,
    Password: password
  };

  const token = await client.post(url, data);
  tokenHelpers.set(token);
}

export async function logOut() {
  tokenHelpers.remove();
  
  const provider = getIdentityProvider();
  const url = getIdentityUrl(provider, "logout");

  await client.post(url, null);
}

async function getConsent(query) {
  const response = await fetch(`${oauthUrl}/consent${query}`, { redirect: 'error' });

  if (!response.ok)
    throw response;

  return response.json();
}

function getConnections() {
  return client.get(`${oauthUrl}/connections`);
}

function disconnect(id) {
  return client.delete(`${oauthUrl}/connections/${encodeURIComponent(id)}`);
}

export default {
  getProviders,
  getPasswordResetAvailability,
  getAccount,
  createAccount,
  deleteAccount,
  changePassword,
  requestPasswordReset,
  confirmPasswordReset,
  logIn,
  logOut,
  getConsent,
  getConnections,
  disconnect
}
