import { NextRequest, NextResponse } from 'next/server';

/** Seller dashboards are hosted on the main Koombo frontend. */
export function proxy(request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: ['/sellers/:path*'],
};
