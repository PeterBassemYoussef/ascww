import { createSign } from 'node:crypto';

export const INSPECTED_URL = 'https://ascww.org/';
const SEARCH_CONSOLE_PROPERTY = 'https://ascww.org/';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const INSPECTION_URL = 'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect';

const encodeBase64Url = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');

export class InspectionError extends Error {
  constructor(status, code, message) {
    super(message);
    this.name = 'InspectionError';
    this.status = status;
    this.code = code;
  }
}

const getServiceAccountCredentials = (env) => {
  const clientEmail = env.GSC_SERVICE_ACCOUNT_EMAIL?.trim();
  const privateKey = env.GSC_PRIVATE_KEY?.replace(/\\n/g, '\n').trim();

  if (!clientEmail || !privateKey) {
    throw new InspectionError(
      503,
      'not_configured',
      'لم يتم إعداد اتصال Google Search Console على الخادم بعد.',
    );
  }

  return { clientEmail, privateKey };
};

const requestAccessToken = async ({ clientEmail, privateKey }, fetchImpl) => {
  const issuedAt = Math.floor(Date.now() / 1000);
  const unsignedAssertion = [
    encodeBase64Url({ alg: 'RS256', typ: 'JWT' }),
    encodeBase64Url({
      iss: clientEmail,
      scope: 'https://www.googleapis.com/auth/webmasters.readonly',
      aud: TOKEN_URL,
      iat: issuedAt,
      exp: issuedAt + 3600,
    }),
  ].join('.');
  const signature = createSign('RSA-SHA256')
    .update(unsignedAssertion)
    .end()
    .sign(privateKey, 'base64url');
  const assertion = `${unsignedAssertion}.${signature}`;
  const response = await fetchImpl(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  const payload = await response.json().catch(() => null);

  if (!response.ok || typeof payload?.access_token !== 'string') {
    throw new InspectionError(
      503,
      'authentication_failed',
      'تعذر تسجيل الدخول إلى Google. يجب على مسؤول Google Cloud التحقق من إعداد حساب الخدمة ومفتاحه.',
    );
  }

  return payload.access_token;
};

const getGoogleErrorReasons = (payload) => {
  const errors = payload?.error?.errors;
  return Array.isArray(errors)
    ? errors.map((error) => String(error?.reason || '').toLowerCase())
    : [];
};

const throwInspectionApiError = (response, payload) => {
  const reasons = getGoogleErrorReasons(payload);
  const statusText = String(payload?.error?.status || '').toLowerCase();
  const isQuotaError = response.status === 429
    || reasons.some((reason) => reason.includes('ratelimit') || reason.includes('quota'))
    || statusText.includes('resource_exhausted');

  if (isQuotaError) {
    throw new InspectionError(
      429,
      'quota_exceeded',
      'تم تجاوز حصة طلبات Google مؤقتاً. انتظر قليلاً ثم أعد المحاولة.',
    );
  }

  if (response.status === 401) {
    throw new InspectionError(
      503,
      'authentication_failed',
      'رفضت Google بيانات المصادقة. يجب على مسؤول Google Cloud مراجعة حساب الخدمة ومفتاحه.',
    );
  }

  if (response.status === 403) {
    throw new InspectionError(
      403,
      'property_access_denied',
      'لا يملك حساب الخدمة صلاحية الوصول إلى خاصية https://ascww.org/ أو لم يتم تفعيل URL Inspection API.',
    );
  }

  throw new InspectionError(
    502,
    'google_api_error',
    'تعذر إكمال الفحص لدى Google حالياً. أعد المحاولة لاحقاً.',
  );
};

const selectIndexStatusFields = (result) => {
  const fields = [
    'verdict',
    'coverageState',
    'robotsTxtState',
    'indexingState',
    'lastCrawlTime',
    'pageFetchState',
    'googleCanonical',
    'userCanonical',
    'crawledAs',
  ];
  const selected = {};

  for (const field of fields) {
    if (typeof result[field] === 'string') selected[field] = result[field];
  }

  for (const field of ['sitemap', 'referringUrls']) {
    if (Array.isArray(result[field])) {
      selected[field] = result[field].filter((value) => typeof value === 'string');
    }
  }

  return selected;
};

export async function inspectHomepage({
  env = process.env,
  fetchImpl = fetch,
} = {}) {
  const credentials = getServiceAccountCredentials(env);
  const accessToken = await requestAccessToken(credentials, fetchImpl);
  const response = await fetchImpl(INSPECTION_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      inspectionUrl: INSPECTED_URL,
      siteUrl: SEARCH_CONSOLE_PROPERTY,
      languageCode: 'ar',
    }),
    signal: AbortSignal.timeout(15_000),
  });
  const payload = await response.json().catch(() => null);

  if (!response.ok) throwInspectionApiError(response, payload);

  const indexStatusResult = payload?.inspectionResult?.indexStatusResult;
  if (!indexStatusResult || typeof indexStatusResult !== 'object' || Array.isArray(indexStatusResult)) {
    throw new InspectionError(
      502,
      'invalid_google_response',
      'لم تُرجع Google بيانات فهرسة قابلة للعرض لهذا الفحص.',
    );
  }

  return {
    inspectedUrl: INSPECTED_URL,
    inspectedAt: new Date().toISOString(),
    indexStatusResult: selectIndexStatusFields(indexStatusResult),
  };
}

