export function getConnectorAppUrl(path: string): string {
  const configuredOrigin = (
    process.env.NEXT_PUBLIC_CONNECTOR_APP_URL ||
    (process.env.NODE_ENV === 'development' ? 'http://localhost:3001' : '')
  ).trim();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  if (!configuredOrigin) return normalizedPath;

  try {
    return new URL(normalizedPath, configuredOrigin).toString();
  } catch {
    return normalizedPath;
  }
}
