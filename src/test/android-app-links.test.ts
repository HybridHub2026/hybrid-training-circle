import { describe, expect, it } from "vitest";
import { androidAppLinkFallback, androidAppLinkPaths } from "../lib/android-app-links";
import assetLinks from "../../public/.well-known/assetlinks.json";

describe("Android App Links", () => {
  it("associates only the Play signing certificate with the Android app", () => {
    expect(assetLinks).toEqual([{
      relation: ["delegate_permission/common.handle_all_urls"],
      target: {
        namespace: "android_app",
        package_name: "com.hybridhub.app",
        sha256_cert_fingerprints: ["2E:47:C6:4A:08:25:D3:47:E7:47:1A:7A:34:02:88:93:50:B0:08:1F:C6:88:91:16:C5:1D:1E:49:18:86:A4:45"],
      },
    }]);
  });
  it("uses the app page as fallback without forwarding private identifiers or redirect parameters", () => {
    for (const path of androidAppLinkPaths) {
      const response = androidAppLinkFallback(new Request(`https://hybridhub.pt${path}?id=private&redirect=https://example.com`));
      expect(response?.status).toBe(302);
      expect(response?.headers.get("Location")).toBe("/app");
      expect(response?.headers.get("Cache-Control")).toBe("no-store");
    }
  });
  it("preserves website, OAuth, account, admin and similarly named routes", () => {
    for (const path of ["/", "/app", "/faq", "/.well-known/assetlinks.json", "/__/auth/handler", "/admin-dashboard", "/delete-account", "/infoProvaPage/other"]) {
      expect(androidAppLinkFallback(new Request(`https://hybridhub.pt${path}`))).toBeNull();
    }
  });
  it("does not redirect submitted forms or API requests", () => {
    expect(androidAppLinkFallback(new Request("https://hybridhub.pt/infoProvaPage", {method: "POST"}))).toBeNull();
    expect(androidAppLinkFallback(new Request("https://hybridhub.pt/infoProvaPage", {method: "HEAD"}))?.status).toBe(302);
  });
});
