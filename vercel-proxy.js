import { isGoogleIndexInspectionPath } from './server/google-index-inspection-path.js';

export default function googleIndexInspectionGuard(request) {
  const { pathname } = new URL(request.url);
  if (!isGoogleIndexInspectionPath(pathname)) return;

  return new Response('Not Found', {
    status: 404,
    headers: {
      'Cache-Control': 'no-store',
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}
