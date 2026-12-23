import { defineMiddleware } from "astro:middleware";
import { createClient } from "@/lib/supabase";

const PROTECTED_ROUTES = ["/dashboard"];

export const onRequest = defineMiddleware(async (context, next) => {
  const supabase = createClient(context.request.headers, context.cookies);

  if (supabase) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    context.locals.user = user ?? null;
  } else {
    context.locals.user = null;
  }

  const isProtectedRoute = PROTECTED_ROUTES.some((route) => context.url.pathname.startsWith(route));
  const response = isProtectedRoute && !context.locals.user ? context.redirect("/auth/signin") : await next();

  if (
    isProtectedRoute ||
    context.locals.user ||
    context.url.pathname.startsWith("/auth/") ||
    context.url.pathname.startsWith("/api/auth/")
  ) {
    response.headers.set("Cache-Control", "private, no-store");
  }

  return response;
});
