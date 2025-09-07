import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const protectedPaths = ['/dashboard','/leads','/customers','/tasks'];

export function middleware(req: NextRequest) {
  if (protectedPaths.some(p => req.nextUrl.pathname.startsWith(p))) {
    const hasAccess = req.cookies.get('accessToken');
    if (!hasAccess) {
      const url = req.nextUrl.clone();
      url.pathname = '/login';
      return NextResponse.redirect(url);
    }
  }
  return NextResponse.next();
}
