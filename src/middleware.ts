import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Route protection middleware to secure dashboard paths
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function middleware(_request: NextRequest) {
  // Under a full firebase integration, we'd check authorization cookies or session tokens:
  // const token = request.cookies.get("autoglow_session")?.value;
  // if (pathname.startsWith("/dashboard") && !token) {
  //   return NextResponse.redirect(new URL("/login", request.url));
  // }

  return NextResponse.next();
}

// Config to specify matching route paths
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
