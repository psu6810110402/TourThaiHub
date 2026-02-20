import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

// Get the secret from environment variable (ensure it matches the NestJS backend JWT secret)
// Note: Since this is edge runtime, we must encode the secret.
const secretKey = new TextEncoder().encode(
  process.env.JWT_SECRET || 'super-secret-key-please-change-in-production' 
);

export async function middleware(request: NextRequest) {
  // --- TEMPORARILY DISABLED FOR DEVELOPMENT ---
  return NextResponse.next();
  /*
  // 1. Get the access token from cookies
  const token = request.cookies.get('access_token')?.value;

  // 2. Unauthenticated user trying to access /admin
  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  try {
    // 3. Verify JWT using jose (JSON Web Signature)
    const { payload } = await jwtVerify(token, secretKey);

    // 4. Role-based access control checking
    if (payload.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/', request.url));
    }

    // 5. Authorized! Let them proceed
    return NextResponse.next();
  } catch (error) {
    // 6. Token is invalid or expired
    return NextResponse.redirect(new URL('/login', request.url));
  }
  */
}

// Ensure middleware only runs on /admin routes
export const config = {
  matcher: ['/admin/:path*'],
};
