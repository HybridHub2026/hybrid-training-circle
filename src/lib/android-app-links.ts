// These paths match the Android manifest. Website pages keep their own routes.
export const androidAppLinkPaths = new Set([
  "/infoProvaPage",
  "/opportunityDetailsPage",
  "/communityDetailsPage",
  "/publicUserProfilePage",
  "/professionalProfilePage",
  "/training-suggestion-details",
  "/ticket-details",
]);

export function androidAppLinkFallback(request: Request): Response | null {
  const url = new URL(request.url);
  if ((request.method !== "GET" && request.method !== "HEAD") ||
      !androidAppLinkPaths.has(url.pathname)) return null;
  // Android opens verified links before requesting the website. Visitors without
  // the app see the existing app page; identifiers and query strings stay private.
  return new Response(null, {
    status: 302,
    headers: { Location: "/app", "Cache-Control": "no-store" },
  });
}
