/**
 * Public origin for the seller dashboard, for example https://seller.koombo.com.
 * Leave unset to keep seller pages on the current host during local development.
 */
export function getSellerAppUrl(path: string): string {
  const [pathname, hash] = path.split('#', 2);
  const mapped = pathname.startsWith('/sellers/')
    ? pathname.replace(/^\/sellers\//, '/seller/dashboard/')
    : pathname;
  const normalizedPath = mapped.startsWith('/') ? mapped : `/${mapped}`;
  return hash ? `${normalizedPath}#${hash}` : normalizedPath;
}
