import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"

export function middleware(request: NextRequest) {
  // Get token from cookie
  const token = request.cookies.get("auth-token")?.value

  // Protected routes
  const protectedPaths = ["/dashboard", "/live-classes/schedule"]
  const isProtectedPath = protectedPaths.some((path) => request.nextUrl.pathname.startsWith(path))

  if (isProtectedPath) {
    if (!token) {
      return NextResponse.redirect(new URL("/auth/login", request.url))
    }

    try {
      jwt.verify(token, process.env.JWT_SECRET!)
    } catch (error) {
      return NextResponse.redirect(new URL("/auth/login", request.url))
    }
  }

  // API routes authentication
  if (request.nextUrl.pathname.startsWith("/api/")) {
    // Skip auth routes
    if (request.nextUrl.pathname.startsWith("/api/auth/")) {
      return NextResponse.next()
    }

    // For other API routes, add user info to headers if authenticated
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as any
        const requestHeaders = new Headers(request.headers)
        requestHeaders.set("x-user-id", decoded.userId)
        requestHeaders.set("x-user-role", decoded.role)

        return NextResponse.next({
          request: {
            headers: requestHeaders,
          },
        })
      } catch (error) {
        // Invalid token, continue without user info
      }
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*", "/live-classes/schedule", "/api/:path*"],
}
