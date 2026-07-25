import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  const tokenCookie = request.cookies.get("access_token");
  const token = tokenCookie?.value;

  let user = null;
  if (token) {
    try {
      const parts = token.split(".");
      if (parts.length === 3) {
        const payloadJson = atob(parts[1].replace(/-/g, "+").replace(/_/g, "/"));
        const payload = JSON.parse(payloadJson);
        const exp = payload.exp;
        const now = Math.floor(Date.now() / 1000);
        if (exp && exp > now) {
          user = payload;
        }
      }
    } catch (e) {
      console.error("Failed to decode token cookie in middleware:", e);
    }
  }

  const url = request.nextUrl.clone();
  const path = url.pathname;

  // Protected paths regex or prefix
  const isDashboardPath = path.startsWith("/dashboard") || 
                          path.startsWith("/scan") || 
                          path.startsWith("/reports") || 
                          path.startsWith("/history") || 
                          path.startsWith("/chat") || 
                          path.startsWith("/settings");
  
  const isDoctorPath = path.startsWith("/doctor");
  const isAdminPath = path.startsWith("/admin");
  const isAuthPath = path.startsWith("/login") || path.startsWith("/register");

  // Redirect logic
  if (!user && (isDashboardPath || isDoctorPath || isAdminPath)) {
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }



  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
