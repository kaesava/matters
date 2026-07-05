import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';

/**
 * Server-side middleware for Clerk authentication.
 *
 * This file protects UI routes and tRPC endpoints, keeping the landing page,
 * webhooks, and authentication pages public.
 */

// Define routes that do not require authentication.
const isPublicRoute = createRouteMatcher([
  '/',
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/api/webhooks(.*)',
]);

export default clerkMiddleware(async (auth, request) => {
  // Allow bypassing auth during E2E testing
  if (
    request.headers.get('x-playwright-test') === 'true' ||
    process.env.PLAYWRIGHT_TEST === 'true'
  ) {
    return;
  }
  if (!isPublicRoute(request)) {
    await auth.protect();
  }
});

export const config = {
  // Protect all app routes except static assets and public files.
  // Also protect API and tRPC endpoints.
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
