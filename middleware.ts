import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  // 1. Public booking host: rewrite to /book, skip auth entirely.
  const host = request.headers.get("host") ?? "";
  if (host.startsWith("book.")) {
    const url = request.nextUrl.clone();
    if (!url.pathname.startsWith("/book")
        && !url.pathname.startsWith("/_next")) {
      url.pathname = "/book" + url.pathname;
      return NextResponse.rewrite(url);
    }
    return NextResponse.next({ request });
  }

  // 2. Session refresh for everyone else.
  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) =>
            request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options));
        },
      },
    },
  );
  const { data: { user } } = await supabase.auth.getUser();

  // 3. Auth gate (portal + local dev). /book stays open for
  //    localhost testing, where the host isn't book.*
  const path = request.nextUrl.pathname;
  const open = path === "/login"
    || path.startsWith("/va-setup")
    || path.startsWith("/book");
  if (!user && !open) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return response;
}

export const config =
  { matcher: ["/((?!_next/static|_next/image|favicon.ico|api).*)"] };