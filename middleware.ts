import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token;
    const path = req.nextUrl.pathname;

    // Redirect authenticated users from / or /dashboard to their role home
    if ((path === "/" || path === "/dashboard") && token) {
      const role = token.role;
      if (role === "ADMIN") return NextResponse.redirect(new URL("/admin/users", req.url));
      if (role === "PETUGAS") return NextResponse.redirect(new URL("/petugas/approvals", req.url));
      return NextResponse.redirect(new URL("/peminjam/alat", req.url));
    }

    // Role-based protection
    if (path.startsWith("/admin") && token?.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    if (path.startsWith("/petugas") && (token?.role !== "ADMIN" && token?.role !== "PETUGAS")) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    if (path.startsWith("/peminjam") && token?.role !== "PEMINJAM") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: {
      signIn: "/login",
    },
  }
);

export const config = {
  matcher: ["/", "/dashboard/:path*", "/admin/:path*", "/petugas/:path*", "/peminjam/:path*"],
};
