import { betterFetch } from "@better-fetch/fetch";
import { NextRequest, NextResponse } from "next/server";

type Session = {
  user: {
    id: string;
    email: string;
    emailVerified: boolean;
    name: string;
    createdAt: Date;
    updatedAt: Date;
    image?: string | null;
    role: string;
    banned: boolean;
  };
  session: {
    id: string;
    userId: string;
    expiresAt: Date;
    token: string;
    createdAt: Date;
    updatedAt: Date;
    ipAddress?: string | null;
    userAgent?: string | null;
  };
};

export async function middleware(request: NextRequest) {
  const { data: session } = await betterFetch<Session>(
    "/api/auth/get-session",
    {
      baseURL: request.nextUrl.origin,
      headers: {
        cookie: request.headers.get("cookie") || "",
      },
    }
  );

  const path = request.nextUrl.pathname;

  // Protect Admin Routes
  if (path.startsWith("/admin")) {
    if (!session) {
      return NextResponse.redirect(new URL("/auth/sign-in", request.url));
    }
    if (session.user.role !== "admin") {
      return NextResponse.redirect(new URL("/tickets", request.url)); // Redirect unauthorized to dashboard
    }
  }

  // Protect Tech Routes
  if (path.startsWith("/tickets/assigned")) {
     if (!session) {
      return NextResponse.redirect(new URL("/auth/sign-in", request.url));
    }
    if (session.user.role !== "tech" && session.user.role !== "admin") {
         return NextResponse.redirect(new URL("/tickets", request.url));
    }
  }
  
  // Protect Generic Ticket Routes (authenticated users)
  // Exclude /tickets/edit which might be public via code, but we'll handle that logic inside the page/action
  if (path.startsWith("/tickets") && !path.startsWith("/tickets/edit")) { 
      if (!session) {
           return NextResponse.redirect(new URL("/auth/sign-in", request.url));
      }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/tickets/:path*"],
};

