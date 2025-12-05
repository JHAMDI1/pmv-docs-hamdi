import { NextRequest, NextResponse } from 'next/server';

const LOCALES = ['fr', 'en'];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  for (const locale of LOCALES) {
    const prefix = `/${locale}`;
    if (pathname === prefix || pathname.startsWith(prefix + '/')) {
      const newPath = pathname.slice(prefix.length) || '/';
      const url = req.nextUrl.clone();
      url.pathname = newPath;
      return NextResponse.rewrite(url);
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
