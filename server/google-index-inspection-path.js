const MAX_DECODE_PASSES = 32;
const GOOGLE_INDEX_INSPECTION_PATH = /^\/api\/google-index-inspection(?:\/|[;?#\u0000]|$)/;

const normalizePath = (pathname) => {
  const segments = [];
  const normalized = pathname.replace(/\\/g, '/').replace(/\/+/g, '/');

  for (const segment of normalized.split('/')) {
    if (!segment || segment === '.') continue;
    if (segment === '..') {
      segments.pop();
      continue;
    }
    segments.push(segment);
  }

  return `/${segments.join('/')}`.toLowerCase();
};

const decodePercentOctets = (pathname) => pathname.replace(
  /%([0-9a-f]{2})/gi,
  (_, hex) => String.fromCharCode(Number.parseInt(hex, 16)),
);

export const isGoogleIndexInspectionPath = (pathname) => {
  let candidate = pathname.split(/[?#]/, 1)[0];

  for (let pass = 0; pass <= MAX_DECODE_PASSES; pass += 1) {
    candidate = normalizePath(candidate);
    if (GOOGLE_INDEX_INSPECTION_PATH.test(candidate)) return true;

    const decoded = decodePercentOctets(candidate);
    if (decoded === candidate) return false;
    if (pass === MAX_DECODE_PASSES) {
      return candidate.startsWith('/api/') && /%[0-9a-f]{2}/i.test(candidate);
    }

    candidate = decoded;
  }

  return false;
};
