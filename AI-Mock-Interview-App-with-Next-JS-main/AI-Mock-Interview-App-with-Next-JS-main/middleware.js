// Middleware disabled - removing Clerk authentication
export default function middleware(request) {
  // No authentication required
}

export const config = {
  matcher: ["/((?!.*\\..*|_next).*)", "/", "/(api|trpc)(.*)"],
};