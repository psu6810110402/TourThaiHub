import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const secretKey = new TextEncoder().encode(
  process.env.JWT_SECRET || 'super-secret-key-please-change-in-production'
);

export async function middleware(request: NextRequest) {
  // --- TEMPORARILY DISABLED FOR DEVELOPMENT ---
  return NextResponse.next();
  /*
  // 1. Get the access token from cookies
  const token = request.cookies.get('access_token')?.value;

  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  try {
    const { payload } = await jwtVerify(token, secretKey);

    if (payload.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/', request.url));
    }

    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  */
}

export const config = {
  matcher: ['/admin/:path*'],
};
